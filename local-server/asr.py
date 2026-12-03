"""Local Whisper transcription, windowed to bound memory on long recordings."""

from __future__ import annotations

import math
import os
import re
import subprocess
import unicodedata
from functools import lru_cache

SAMPLE_RATE = 16_000
WINDOW_SECONDS = 300
OVERLAP_SECONDS = 1.5
DEFAULT_PROFILE = "standard"
KOREAN_QUALITY_MODEL_ENV = "SHORTS_WHISPER_KOREAN_QUALITY_MODEL"
ASR_PROFILES = {
    "standard": ("small", "SHORTS_WHISPER_MODEL"),
    "quality": ("turbo", "SHORTS_WHISPER_QUALITY_MODEL"),
}
MODEL_REVISIONS = {
    "small": "536b0662742c02347bc0e980a01041f333bce120",
    "turbo": "0a363e9161cbc7ed1431c9597a8ceaf0c4f78fcf",
    "large-v3-turbo": "0a363e9161cbc7ed1431c9597a8ceaf0c4f78fcf",
    "large-v3": "edaa852ec7e145841d8ffdb056a99866b5f0a478",
    "tellang/whisper-large-v3-turbo-ko": "9d73bdead1cc3e33ddedd953020d6d386a7a1c47",
    "SiliconDioxide/faster-whisper-buzzasr-korean": "1a2782487237f652b119c4b9e8b0c8825c873a86",
}
LOW_WORD_CONFIDENCE = 0.55
MAX_TERM_CHECKS = 3
TERM_CHECK_MARGIN = 1.35
_NUMBER_OR_UNIT = re.compile(
    r"\d|(?<![가-힣])(?:[영공일이삼사오육칠팔구십백천만억조한두세네열]+\s+|"
    r"[영공일이삼사오육칠팔구십백천만억조]{2,})(?:퍼센트|프로|달러|원|년|개월|월|일|분|초|킬로|미터|명|개|층|번)"
)
_LATIN_TERM = re.compile(
    r"(?<![A-Za-z0-9])(?:[A-Z]{2,}[A-Z0-9-]*|[A-Z][a-z]+(?:[A-Z][a-z0-9-]+)+)(?![A-Za-z0-9])"
)
_KOREAN_PARTICLE = re.compile(
    r"(?:으로부터|에서부터|에게서|으로는|으로도|으로|에게|에서|까지|부터|보다|처럼|께서|은|는|이|가|을|를|의|에|로|과|와|도|만|께)"
)


class AsrUnavailable(RuntimeError):
    pass


@lru_cache(maxsize=1)
def _load_model(model, threads):
    from faster_whisper import WhisperModel

    revision = MODEL_REVISIONS.get(model)
    return WhisperModel(model, device="cpu", compute_type="int8", cpu_threads=threads,
                        revision=revision, use_auth_token=False if revision else None)


def _configured_model(default, variable):
    model = os.environ.get(variable) or default
    threads = max(1, int(os.environ.get("SHORTS_WHISPER_THREADS", "4")))
    return model, threads


def load_model(profile=DEFAULT_PROFILE, *, language=None):
    default, variable = ASR_PROFILES[profile]
    if profile == "quality" and language == "ko" and os.environ.get(KOREAN_QUALITY_MODEL_ENV):
        variable = KOREAN_QUALITY_MODEL_ENV
    return _load_model(*_configured_model(default, variable))


def duration_seconds(source):
    value = subprocess.check_output(
        ["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-show_entries", "format=duration", "-of", "csv=p=0", str(source)],
        timeout=20,
    )
    return float(value)


def audio_samples(source, start, length):
    import numpy as np

    command = [
        "ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-ss", str(start), "-i", str(source),
        "-map", "0:a:0", "-vn", "-t", str(length),
        # Raw PCM has no timestamps. Keep leading silence when audio starts after the seek point.
        "-af", f"aresample={SAMPLE_RATE}:async=1:first_pts=0",
        "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "s16le", "pipe:1",
    ]
    raw = subprocess.check_output(command, stderr=subprocess.PIPE, timeout=120)
    return np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0


def _term_key(text):
    return "".join(character for character in unicodedata.normalize("NFC", text).casefold()
                   if character.isalnum())


def _glossary_terms(glossary):
    if isinstance(glossary, str):
        glossary = re.split(r"[,\n]", glossary)
    if glossary is None:
        return ()
    if not isinstance(glossary, (list, tuple)):
        raise ValueError("확인할 이름이나 전문 용어는 글자 목록으로 지정해 주세요.")
    terms = {}
    for text in glossary:
        if isinstance(text, str):
            cleaned = " ".join(text.split())[:55]
            if _term_key(cleaned):
                terms[cleaned] = None
        if len(terms) == 20:
            break
    return tuple(terms)


def _close_to_term(word, term):
    """Flag one-edit matches for supplied longer terms without replacing the speech."""
    if len(word) > len(term):
        for boundary in (len(term), len(term) + 1, len(term) - 1):
            if _KOREAN_PARTICLE.fullmatch(word[boundary:]):
                word = word[:boundary]
                break
    if word == term or min(len(word), len(term)) < 3 or abs(len(word) - len(term)) > 1:
        return False
    if len(word) == len(term):
        return sum(left != right for left, right in zip(word, term)) == 1
    shorter, longer = sorted((word, term), key=len)
    return any(longer[:index] + longer[index + 1:] == shorter for index in range(len(longer)))


def _word_record(word, offset, terms):
    text = word.word
    probability = getattr(word, "probability", None)
    flags = []
    if probability is not None and probability < LOW_WORD_CONFIDENCE:
        flags.append("low_confidence")
    if _NUMBER_OR_UNIT.search(text):
        flags.append("number_or_unit")
    if _LATIN_TERM.search(text):
        flags.append("proper_term")
    key = _term_key(text)
    if terms and any(_close_to_term(key, term) for term in terms):
        flags.append("possible_glossary_mismatch")
    return {"start": offset + word.start, "end": offset + word.end, "word": text,
            "probability": probability, "review_flags": flags}


def _segment_record(segment, start, end, text, words, terms, profile):
    avg_logprob = getattr(segment, "avg_logprob", None)
    no_speech_prob = getattr(segment, "no_speech_prob", None)
    compression_ratio = getattr(segment, "compression_ratio", None)
    flags = {flag for word in words for flag in word["review_flags"]}
    if _NUMBER_OR_UNIT.search(text):
        flags.add("number_or_unit")
    if _LATIN_TERM.search(text):
        flags.add("proper_term")
    if terms:
        key = _term_key(text)
        if any(term in key for term in terms):
            flags.add("glossary_term")
    if no_speech_prob is not None and avg_logprob is not None and no_speech_prob >= 0.60 and avg_logprob <= -0.75:
        flags.add("possible_nonspeech")
    if compression_ratio is not None and compression_ratio >= 2.4:
        flags.add("possible_repetition")
    return {"start": start, "end": end, "text": text, "words": words, "profile": profile,
            "avg_logprob": avg_logprob, "no_speech_prob": no_speech_prob,
            "compression_ratio": compression_ratio, "review_flags": sorted(flags)}


def recognize(source, language, *, profile=DEFAULT_PROFILE, glossary=None):
    glossary = _glossary_terms(glossary)
    terms = tuple(_term_key(term) for term in glossary)
    duration = duration_seconds(source)
    if not math.isfinite(duration) or duration <= 0:
        return
    model = load_model(profile, language=language)
    for boundary in range(0, math.ceil(duration), WINDOW_SECONDS):
        start = max(0.0, boundary - OVERLAP_SECONDS)
        end = min(duration, boundary + WINDOW_SECONDS + OVERLAP_SECONDS)
        audio = audio_samples(source, start, end - start)
        if not len(audio):
            continue
        segments, info = model.transcribe(
            audio,
            language=language,
            beam_size=3,
            word_timestamps=True,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 380},
            condition_on_previous_text=False,
            hotwords=", ".join(glossary) if glossary else None,
        )
        for segment in segments:
            words = [
                _word_record(word, start, terms)
                for word in (segment.words or [])
                if word.word and boundary <= start + (word.start + word.end) / 2 < boundary + WINDOW_SECONDS
            ]
            if words:
                text = "".join(word["word"] for word in words).strip()
                yield _segment_record(segment, words[0]["start"], words[-1]["end"], text, words, terms, profile)
            elif not segment.words and segment.text.strip() and boundary <= start + (segment.start + segment.end) / 2 < boundary + WINDOW_SECONDS:
                yield _segment_record(segment, start + segment.start, start + segment.end,
                                      segment.text.strip(), [], terms, profile)
            if language is None and info.language_probability >= 0.65:
                language = info.language


def transcribe(source, *, language=None, profile=DEFAULT_PROFILE, glossary=None):
    if not isinstance(profile, str) or profile not in ASR_PROFILES:
        raise AsrUnavailable("표준 또는 고정밀 음성 인식 모드를 선택해 주세요.")
    try:
        return list(recognize(source, language if language not in {"auto", ""} else None,
                              profile=profile, glossary=glossary))
    except (ImportError, OSError, RuntimeError, ValueError, subprocess.SubprocessError) as error:
        message = "고정밀 음성 인식을 실행할 수 없습니다." if profile == "quality" else "음성 인식을 실행할 수 없습니다."
        raise AsrUnavailable(message) from error


def _matches_term(word, term):
    return word.startswith(term) and (word == term or _KOREAN_PARTICLE.fullmatch(word[len(term):]) is not None)


def _suspect_words(transcript, terms, clip_start, clip_end):
    if isinstance(transcript, dict):
        transcript = transcript.get("segments", [])
    choices = []
    seen = set()
    for segment in transcript:
        for word in segment.get("words") or []:
            text = word.get("word") or word.get("text", "")
            start, end = word.get("start"), word.get("end")
            if not text or not isinstance(start, (int, float)) or not isinstance(end, (int, float)):
                continue
            if not (clip_start <= start < end <= clip_end and end - start <= 2.2):
                continue
            key = _term_key(text)
            if any(_matches_term(key, term) for term in terms):
                continue
            nearby = [term for term in terms if _close_to_term(key, term)]
            identity = (start, end, key)
            if nearby and identity not in seen:
                seen.add(identity)
                choices.append(({**word, "word": text}, nearby))
    return sorted(choices, key=lambda item: (item[0].get("probability", item[0].get("confidence")) or 0,
                                             item[0]["start"]))


def _alternative(model, audio, offset, origin, nearby, language):
    segments, _ = model.transcribe(
        audio, language=language, beam_size=3, word_timestamps=True,
        vad_filter=True, vad_parameters={"min_silence_duration_ms": 380}, condition_on_previous_text=False,
    )
    start, end = origin["start"], origin["end"]
    options = []
    for segment in segments:
        for word in segment.words or []:
            if word.probability < 0.50:
                continue
            left, right = offset + word.start, offset + word.end
            shared = min(end, right) - max(start, left)
            if not left < right or shared <= 0:
                continue
            key = _term_key(word.word)
            for term in nearby:
                if _matches_term(key, term):
                    options.append((shared, word.probability, word.word.strip(), left, right, term))
    return max(options) if options else None


def suggest_term_corrections(source, transcript, *, clip_start, clip_end, glossary, language=None,
                             max_windows=MAX_TERM_CHECKS):
    """Return provisional suggestions in source seconds and the number of windows decoded."""
    report = {"suggestions": [], "attempted_windows": 0}
    if not isinstance(max_windows, int) or max_windows <= 0:
        return report
    if not all(isinstance(value, (int, float)) and math.isfinite(value) for value in (clip_start, clip_end)):
        return report
    if not 0 <= clip_start < clip_end:
        return report
    terms = {_term_key(term): term for term in _glossary_terms(glossary)}
    if not terms:
        return report
    candidates = _suspect_words(transcript, terms, clip_start, clip_end)[:min(MAX_TERM_CHECKS, max_windows)]
    if not candidates:
        return report
    language = language if language not in {None, "auto", ""} else None
    model_name, threads = _configured_model("large-v3", "SHORTS_WHISPER_SECOND_OPINION_MODEL")
    try:
        model = _load_model(model_name, threads)
        model_label = os.path.basename(os.path.normpath(model_name))
        for original, nearby in candidates:
            start = max(clip_start, original["start"] - TERM_CHECK_MARGIN)
            end = min(clip_end, original["end"] + TERM_CHECK_MARGIN)
            audio = audio_samples(source, start, end - start)
            if not len(audio):
                continue
            report["attempted_windows"] += 1
            found = _alternative(model, audio, start, original, nearby, language)
            if found:
                _, probability, alternative, left, right, term = found
                report["suggestions"].append({
                    "status": "unreviewed", "kind": "glossary_second_opinion", "term": terms[term],
                    "original": original["word"].strip(), "suggested_text": alternative,
                    "start": original["start"], "end": original["end"],
                    "evidence": {"model": model_label, "start": left, "end": right,
                                 "confidence": probability, "window_start": start, "window_end": end},
                })
        report["suggestions"].sort(key=lambda item: item["start"])
        return report
    except (ImportError, OSError, RuntimeError, ValueError, subprocess.SubprocessError) as error:
        raise AsrUnavailable("용어 재검수용 음성 인식을 실행할 수 없습니다.") from error
