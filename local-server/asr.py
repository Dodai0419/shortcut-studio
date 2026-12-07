"""Local Whisper transcription, windowed to bound memory on long recordings."""

from __future__ import annotations

import math
import os
import re
import subprocess
import unicodedata
from hashlib import sha256
from functools import lru_cache
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
from time import monotonic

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
DECODER_SETTINGS = {"beam_size":3, "word_timestamps":True, "condition_on_previous_text":False}
VAD_SETTINGS = {"min_silence_duration_ms":380, "min_speech_duration_ms":0, "speech_pad_ms":400}
PREPROCESSING_VERSION = "ffmpeg-pcm16k-mono-preserve-origin-v1"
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


class _AsrCancelled(Exception):
    pass


@lru_cache(maxsize=1)
def _load_model(model, threads, device="cpu", compute_type="int8", device_index=0, revision=None, identity=None):
    from faster_whisper import WhisperModel

    revision = revision or MODEL_REVISIONS.get(model)
    return WhisperModel(model, device=device, device_index=device_index, compute_type=compute_type, cpu_threads=threads,
                        revision=revision, use_auth_token=False if revision else None)


def _configured_model(default, variable):
    model = os.environ.get(variable) or default
    try:
        threads = max(1, int(os.environ.get("SHORTS_WHISPER_THREADS", "4")))
    except ValueError as error:
        raise AsrUnavailable("음성 인식 CPU 스레드 설정을 확인해 주세요.") from error
    return model, threads


def load_model(profile=DEFAULT_PROFILE, *, language=None):
    """Legacy loader for callers requesting an in-process model, without decoding."""
    settings, model, threads, identity = _recognition_settings(profile, language, None, None)
    runtimes, _ = _available_runtimes(settings)
    for index, runtime in enumerate(runtimes):
        try:
            return _load_model(model, threads, *runtime, settings["modelRevision"], identity)
        except (ImportError, OSError, RuntimeError, ValueError):
            if index == len(runtimes) - 1:
                raise


def _model_config(profile, language):
    if not isinstance(profile, str) or profile not in ASR_PROFILES:
        raise AsrUnavailable("표준 또는 고정밀 음성 인식 모드를 선택해 주세요.")
    default, variable = ASR_PROFILES[profile]
    if profile == "quality" and language == "ko" and os.environ.get(KOREAN_QUALITY_MODEL_ENV):
        variable = KOREAN_QUALITY_MODEL_ENV
    model, threads = _configured_model(default, variable)
    revision = os.environ.get(f"{variable}_REVISION") or MODEL_REVISIONS.get(model)
    if revision and not re.fullmatch(r"[a-fA-F0-9]{40}", revision):
        raise AsrUnavailable("음성 모델 리비전은 40자리 커밋 해시로 지정해 주세요.")
    return model, threads, revision


def _local_model_identity(model):
    path = Path(model)
    model_binary = path / "model.bin"
    if not model_binary.is_file():
        return None
    identity = sha256(str(path.resolve()).encode())
    for name in ("model.bin", "config.json", "tokenizer.json", "vocabulary.json", "preprocessor_config.json"):
        try:
            stat = (path / name).stat()
        except FileNotFoundError:
            continue
        identity.update(f"\n{name}:{stat.st_dev}:{stat.st_ino}:{stat.st_size}:{stat.st_mtime_ns}:{stat.st_ctime_ns}".encode())
    return identity.hexdigest()


def _package_version(name):
    try:
        return version(name)
    except PackageNotFoundError:
        return None


def _recognition_settings(profile, language, glossary, audio_index):
    language = None if language in {None, "auto", ""} else language
    model, threads, revision = _model_config(profile, language)
    identity = _local_model_identity(model)
    device = os.environ.get("SHORTS_WHISPER_DEVICE", "cpu").lower()
    if device not in {"cpu", "cuda", "auto"}:
        raise AsrUnavailable("음성 인식 장치는 cpu, cuda 또는 auto를 사용해 주세요.")
    compute = os.environ.get("SHORTS_WHISPER_COMPUTE_TYPE") or ("int8" if device == "cpu" else "float16")
    if (device == "cpu" and compute != "int8") or (device != "cpu" and compute not in {"float16", "int8_float16"}):
        raise AsrUnavailable("음성 인식 장치와 연산 형식 설정을 확인해 주세요.")
    try:
        device_index = int(os.environ.get("SHORTS_WHISPER_DEVICE_INDEX", "0"))
    except ValueError as error:
        raise AsrUnavailable("CUDA 장치 번호를 확인해 주세요.") from error
    if device_index < 0 or (audio_index is not None and (type(audio_index) is not int or audio_index < 0)):
        raise AsrUnavailable("CUDA 장치 또는 원본 오디오 트랙 번호를 확인해 주세요.")
    local_path = identity or Path(model).is_absolute() or model.startswith(".")
    settings = {"requestedProfile":profile, "profile":profile, "model":Path(model).name if local_path else model,
                "modelRevision":None if identity else revision, "localModelFingerprint":identity,
                "cacheable":bool(identity or revision), "language":language, "audioTrack":audio_index,
                "requestedDevice":device, "requestedComputeType":compute, "requestedDeviceIndex":device_index,
                "runtime":"faster-whisper", "runtimeVersion":_package_version("faster-whisper"),
                "ctranslate2Version":_package_version("ctranslate2"), "threads":threads,
                "decoder":dict(DECODER_SETTINGS), "vad":dict(VAD_SETTINGS),
                "glossary":list(_glossary_terms(glossary)), "preprocessingVersion":PREPROCESSING_VERSION,
                "windowSeconds":WINDOW_SECONDS, "overlapSeconds":OVERLAP_SECONDS}
    return settings, model, threads, identity


def recognition_cache_settings(*, profile=DEFAULT_PROFILE, language=None, glossary=None, audio_index=None):
    """Return stable, path-free inputs to the transcription cache before model loading."""
    return _recognition_settings(profile, language, glossary, audio_index)[0]


def _available_runtimes(settings):
    cpu = ("cpu", "int8", 0)
    if settings["requestedDevice"] == "cpu":
        return [cpu], None
    try:
        import ctranslate2

        index = settings["requestedDeviceIndex"]
        if index >= ctranslate2.get_cuda_device_count():
            return [cpu], "cuda-unavailable"
        compute = settings["requestedComputeType"]
        if compute in ctranslate2.get_supported_compute_types("cuda", index):
            return [("cuda", compute, index), cpu], None
        return [cpu], "cuda-compute-unsupported"
    except (ImportError, OSError, RuntimeError, ValueError):
        return [cpu], "cuda-probe-failed"


def duration_seconds(source):
    value = subprocess.check_output(
        ["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-show_entries", "format=duration", "-of", "csv=p=0", str(source)],
        timeout=20,
    )
    return float(value)


def audio_samples(source, start, length, *, audio_index=None):
    import numpy as np

    stream = "0:a:0" if audio_index is None else f"0:{audio_index}"
    command = [
        "ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-ss", str(start), "-i", str(source),
        "-map", stream, "-vn", "-t", str(length),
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


def _asr_error(code):
    messages = {
        "dependency-unavailable":"음성 인식 구성 요소를 불러오지 못했어요.",
        "model-load-failed":"선택한 음성 인식 모델을 불러오지 못했어요.",
        "audio-read-failed":"원본의 이 오디오 구간을 읽지 못했어요.",
        "recognition-failed":"이 구간의 음성 인식을 완료하지 못했어요.",
        "cancelled":"이 구간의 음성 인식을 취소했어요.",
    }
    return {"code":code, "message":messages[code], "retryable":code != "dependency-unavailable"}


def _check_cancel(cancel):
    if cancel and cancel():
        raise _AsrCancelled


def _decode_window(model, audio, read_start, start, end, language, settings, cancel):
    glossary = settings["glossary"]
    terms = tuple(_term_key(term) for term in glossary)
    segments, info = model.transcribe(audio, language=language, vad_filter=True,
                                      vad_parameters=settings["vad"], hotwords=", ".join(glossary) or None,
                                      **settings["decoder"])
    _check_cancel(cancel)
    records = []
    for segment in segments:
        _check_cancel(cancel)
        words = [_word_record(word, read_start, terms) for word in (segment.words or [])
                 if word.word and start <= read_start + (word.start + word.end) / 2 < end]
        if words:
            text = "".join(word["word"] for word in words).strip()
            records.append(_segment_record(segment, words[0]["start"], words[-1]["end"], text, words, terms,
                                           settings["requestedProfile"]))
        elif not segment.words and segment.text.strip() and start <= read_start + (segment.start + segment.end) / 2 < end:
            records.append(_segment_record(segment, read_start + segment.start, read_start + segment.end,
                                           segment.text.strip(), [], terms, settings["requestedProfile"]))
    _check_cancel(cancel)
    detected = getattr(info, "language", None)
    probability = getattr(info, "language_probability", None)
    return records, detected, probability


def _window_result(source, window, read_start, read_end, language, settings, model_name, threads, identity,
                   runtimes, fallback_reason, cancel):
    """Handle a single window, retrying CUDA errors locally using the same model."""
    started = monotonic()
    provenance = {key:settings[key] for key in ("requestedProfile", "model", "modelRevision", "localModelFingerprint",
                  "runtime", "runtimeVersion", "ctranslate2Version", "decoder", "vad", "preprocessingVersion",
                  "requestedDevice", "requestedComputeType", "requestedDeviceIndex", "audioTrack")}
    provenance.update(actualProfile=None, device=None, deviceIndex=None, computeType=None,
                      language=language, detectedLanguage=None, detectedLanguageProbability=None, sourceReadStart=read_start,
                      sourceReadEnd=read_end, attempts=[], fallbackReason=fallback_reason)
    window.update(rawAsr=[], provenance=provenance, error=None, status="failed")
    try:
        _check_cancel(cancel)
        try:
            track = {"audio_index":settings["audioTrack"]} if settings["audioTrack"] is not None else {}
            audio = audio_samples(source, read_start, read_end - read_start, **track)
        except (ImportError, OSError, RuntimeError, ValueError, subprocess.SubprocessError):
            window["error"] = _asr_error("audio-read-failed")
            return window, language
        if not len(audio):
            window["error"] = _asr_error("audio-read-failed")
            return window, language
        for device, compute, index in list(runtimes):
            _check_cancel(cancel)
            attempt_start = monotonic()
            attempt = {"device":device, "computeType":compute, "deviceIndex":index}
            provenance["attempts"].append(attempt)
            loading = True
            try:
                model = _load_model(model_name, threads, device, compute, index, settings["modelRevision"], identity)
                loading = False
                _check_cancel(cancel)
                records, detected, probability = _decode_window(model, audio, read_start, window["sourceStart"],
                                                                  window["sourceEnd"], language, settings, cancel)
            except _AsrCancelled:
                attempt["status"] = "cancelled"
                raise
            except (ImportError, OSError, RuntimeError, ValueError) as error:
                code = "dependency-unavailable" if isinstance(error, ImportError) else (
                    "model-load-failed" if loading else "recognition-failed")
                attempt.update(status="failed", error=code)
                window["error"] = _asr_error(code)
                if device == "cpu" or code == "dependency-unavailable":
                    break
                fallback_reason = "cuda-load-failed" if loading else "cuda-recognition-failed"
                provenance["fallbackReason"] = fallback_reason
                runtimes.pop(0)
                _load_model.cache_clear()
                # Release the failed GPU model before attempting another backend.
                if not loading:
                    del model
            else:
                engine = getattr(model, "model", None)
                provenance.update(actualProfile=settings["requestedProfile"], device=getattr(engine, "device", device),
                                  computeType=getattr(engine, "compute_type", compute), deviceIndex=index,
                                  detectedLanguage=detected, detectedLanguageProbability=probability)
                attempt["status"] = "succeeded"
                window.update(rawAsr=records, status="succeeded" if records else "no-speech", error=None)
                if language is None and isinstance(probability, (int, float)) and probability >= .65:
                    language = detected
                break
            finally:
                attempt["elapsedMs"] = round((monotonic() - attempt_start) * 1000)
    except _AsrCancelled:
        window.update(status="cancelled", error=_asr_error("cancelled"))
    finally:
        provenance["elapsedMs"] = round((monotonic() - started) * 1000)
        provenance["attemptCount"] = len(provenance["attempts"])
    return window, language


def transcribe_report(source, *, language=None, profile=DEFAULT_PROFILE, glossary=None, audio_index=None,
                      source_start=0, source_end=None, cancel=None, window_ids=None, skip_window_ids=None,
                      on_window=None, language_hint=None):
    """Return terminal per-window outcomes, preserving successful windows after later errors."""
    settings, model, threads, identity = _recognition_settings(profile, language, glossary, audio_index)
    try:
        duration = duration_seconds(source) if source_end is None else source_end
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        raise AsrUnavailable("원본 오디오의 길이를 읽지 못했어요.") from error
    if (any(type(value) not in {int, float} or not math.isfinite(value) for value in (source_start, duration))
            or not 0 <= source_start < duration):
        raise AsrUnavailable("음성 인식의 원본 시작·끝을 확인해 주세요.")
    grid = []
    for index in range(math.ceil((duration - source_start) / WINDOW_SECONDS)):
        start = source_start + index * WINDOW_SECONDS
        end = min(duration, start + WINDOW_SECONDS)
        grid.append({"id":f"window-{index + 1:04d}", "sourceStart":start, "sourceEnd":end})
    grid_ids = {window["id"] for window in grid}
    for ids in (window_ids, skip_window_ids):
        if ids is None:
            continue
        if not isinstance(ids, (tuple, list, set)) or not all(isinstance(item, str) for item in ids):
            raise AsrUnavailable("다시 인식할 구간을 확인해 주세요.")
        if set(ids) - grid_ids:
            raise AsrUnavailable("원본에 없는 음성 인식 구간이에요.")
    selected = (grid_ids if window_ids is None else set(window_ids)) - set(skip_window_ids or ())
    grid = [window for window in grid if window["id"] in selected]

    runtimes, fallback_reason = _available_runtimes(settings)
    language = settings["language"] or language_hint
    windows = []
    unavailable = None
    cancelled = False
    for window in grid:
        if cancelled or (cancel and cancel()):
            cancelled = True
            window.update(status="cancelled", rawAsr=[], provenance=None, error=_asr_error("cancelled"))
        elif unavailable:
            window.update(status="failed", rawAsr=[], provenance=None, error=unavailable)
        else:
            read_start = max(source_start, window["sourceStart"] - OVERLAP_SECONDS)
            read_end = min(duration, window["sourceEnd"] + OVERLAP_SECONDS)
            window, language = _window_result(source, window, read_start, read_end, language, settings, model,
                                               threads, identity, runtimes, fallback_reason, cancel)
            fallback_reason = window["provenance"]["fallbackReason"]
            cancelled = window["status"] == "cancelled"
            if (window["error"] or {}).get("code") in {"dependency-unavailable", "model-load-failed"}:
                unavailable = window["error"]
        windows.append(window)
        if on_window:
            on_window(window)
    statuses = {window["status"] for window in windows}
    completed = bool(statuses & {"succeeded", "no-speech"})
    status = "cancelled" if cancelled else ("partial" if completed else "failed") if "failed" in statuses else "succeeded"
    return {"status":status, "windows":windows, "segments":[record for window in windows for record in window["rawAsr"]],
            "request":settings}


def recognize(source, language, *, profile=DEFAULT_PROFILE, glossary=None):
    yield from transcribe(source, language=language, profile=profile, glossary=glossary)


def transcribe(source, *, language=None, profile=DEFAULT_PROFILE, glossary=None):
    """Compatibility entry point for callers that consume only decoded segments."""
    report = transcribe_report(source, language=language, profile=profile, glossary=glossary)
    if report["status"] == "failed":
        raise AsrUnavailable(report["windows"][0]["error"]["message"])
    return report["segments"]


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
