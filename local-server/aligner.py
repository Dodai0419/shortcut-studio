"""Optional, local-only WhisperX alignment of a selected approved Korean passage."""

from copy import deepcopy
from functools import lru_cache
from hashlib import sha256
from importlib.metadata import PackageNotFoundError, version
import logging
import math
import os
from pathlib import Path
import re
import subprocess

from asr import SAMPLE_RATE, audio_samples


MODEL_ENV = "SHORTS_WHISPERX_KOREAN_MODEL"
MODEL_NAME = "kresnik/wav2vec2-large-xlsr-korean"
MODEL_REVISION = "629c9a3501c10ba128bf3fa1eebb12af3be03f61"
MAX_ALIGNMENT_SECONDS = 45
_MODEL_DIGESTS = {
    "config.json":"51dc5f213d247606740afc690711e9880349d2e2ff29c922c657e2116b660ffa",
    "preprocessor_config.json":"60ca5a31e13f69ee2fbf147504c8676db5f6398fd7a6b12294341dff838edfcf",
    "tokenizer_config.json":"739a1c535c79132847eba6488d1160638450012037d9114ea2f9b01bcd64cbb1",
    "vocab.json":"4db1411162e9603b3b555a7dbc08807256b885ea0beb60ab110b283c338cfc85",
    "model.safetensors":"29be111b9247cfc2c72f125c1b1f50021ecfded8f0d947bbfb7e31dc7f0ddd07",
}
_KOREAN_WORD = re.compile(r"[^\w]*([가-힣]+)[^\w]*\Z")


def _redact_alignment_failure(record):
    # WhisperX includes the entire approved sentence in these warnings.
    return not record.getMessage().startswith("Failed to align segment")


def _file_stamp(path):
    stat = path.stat()
    return stat.st_ino, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns


@lru_cache(maxsize=1)
def _load_verified_aligner(path, snapshot):
    import nltk
    import whisperx

    # WhisperX otherwise downloads its sentence-splitter data on first use.
    nltk.data.find("tokenizers/punkt_tab/english/")
    for name, digest in _MODEL_DIGESTS.items():
        actual = sha256()
        with (path / name).open("rb") as model_file:
            while chunk := model_file.read(1024 * 1024):
                actual.update(chunk)
        if actual.hexdigest() != digest:
            raise ValueError("한국어 정렬 모델의 버전을 확인해 주세요.")
    if snapshot != tuple(_file_stamp(path / name) for name in _MODEL_DIGESTS):
        raise ValueError("한국어 정렬 모델을 확인하는 중 파일이 변경되었어요.")
    model, settings = whisperx.load_align_model("ko", "cpu", model_name=str(path), model_cache_only=True)
    logging.getLogger("whisperx.alignment").addFilter(_redact_alignment_failure)
    return whisperx.align, model, settings


def _validate_selection(segments):
    if not isinstance(segments, list) or not 1 <= len(segments) <= 12:
        raise ValueError("재정렬할 문단의 승인된 발화를 선택해 주세요.")
    previous = 0
    for segment in segments:
        if not isinstance(segment, dict) or not isinstance(segment.get("id"), str) or segment.get("reviewStatus") != "approved":
            raise ValueError("문구를 승인한 발화만 원음에 다시 맞출 수 있어요.")
        start, end, text = segment.get("sourceStart"), segment.get("sourceEnd"), segment.get("text")
        if (any(type(value) not in {float, int} or not math.isfinite(value) for value in (start, end))
                or not previous <= start < end or not isinstance(text, str) or not 1 <= len(text.strip()) <= 3000):
            raise ValueError("재정렬할 원본 시각과 문구를 확인해 주세요.")
        previous = end
    if segments[-1]["sourceEnd"] - segments[0]["sourceStart"] > MAX_ALIGNMENT_SECONDS:
        raise ValueError(f"한 번에 {MAX_ALIGNMENT_SECONDS}초 이내의 승인 문단을 선택해 주세요.")


def _alignment_token(token):
    match = _KOREAN_WORD.fullmatch(token)
    return match[1] if match else token


def _map_words(segment, aligned, dictionary, offset, revision):
    tokens = segment["text"].split()
    if not isinstance(aligned, list) or [item.get("word") for item in aligned] != [_alignment_token(token) for token in tokens]:
        return None, 0
    original = segment.get("words", [])
    if [item.get("text") for item in original] != tokens:
        original = [{}] * len(tokens)
    words = []
    mapped = 0
    previous, segment_end = segment["sourceStart"], segment["sourceEnd"]
    for index, (token, evidence, prior) in enumerate(zip(tokens, aligned, original), 1):
        match = _KOREAN_WORD.fullmatch(token)
        word = {"id":f"{segment['id']}:aligned-{index}", "text":token, "sourceStart":None, "sourceEnd":None,
                "alignmentState":"invalidated", "origin":"forced-aligner", "usesTranscriptRevision":revision}
        if prior.get("alignmentState") == "manual":
            old_start, old_end = prior.get("sourceStart"), prior.get("sourceEnd")
            if (type(old_start) not in {int, float} or type(old_end) not in {int, float}
                    or not previous <= old_start < old_end <= segment_end):
                return None, 0
            words.append(deepcopy(prior))
            previous = old_end
            continue
        # Unknown, numeric or foreign characters can follow WhisperX's wildcard path.
        # They do not acquire confirmed time just because the engine emits a timestamp.
        if match and all(char in dictionary for char in match[1]):
            try:
                start, end = offset + float(evidence["start"]), offset + float(evidence["end"])
            except (KeyError, TypeError, ValueError):
                start = end = math.nan
            if math.isfinite(start) and math.isfinite(end) and previous - .001 <= start < end <= segment_end + .001:
                start, end = round(max(previous, start), 6), round(min(segment_end, end), 6)
                if start < end:
                    word.update(sourceStart=start, sourceEnd=end, alignmentState="aligned")
                    previous = end
                    mapped += 1
        if word["alignmentState"] != "aligned" and prior.get("alignmentState") == "aligned":
            old_start, old_end = prior.get("sourceStart"), prior.get("sourceEnd")
            if (type(old_start) in {int, float} and type(old_end) in {int, float}
                    and previous <= old_start < old_end <= segment_end):
                word = deepcopy(prior)
                previous = old_end
        words.append(word)
    return words, mapped


def align_approved_segments(source, segments, *, source_revision, transcript_revision, audio_index=None):
    """Return proposed absolute word times without changing the approved text or cue span."""
    _validate_selection(segments)
    if not isinstance(source_revision, str) or not source_revision or type(transcript_revision) is not int or transcript_revision < 1:
        raise ValueError("재정렬에 사용할 원본과 전사 버전을 확인해 주세요.")
    output = {"status":"unavailable", "segments":deepcopy(segments), "provenance":None, "error":None}
    configured = os.environ.get(MODEL_ENV)
    if not configured:
        output["error"] = {"code":"alignment-not-configured", "message":"한국어 단어 정렬 모델이 설치되어 있지 않아요."}
        return output
    try:
        path = Path(configured).resolve(strict=True)
        snapshot = tuple(_file_stamp(path / name) for name in _MODEL_DIGESTS)
        align, model, settings = _load_verified_aligner(path, snapshot)
    except (ImportError, LookupError, OSError, RuntimeError, TypeError, ValueError):
        output["error"] = {"code":"alignment-runtime-unavailable", "message":"검증된 한국어 정렬 모델과 실행 환경을 확인해 주세요."}
        return output
    try:
        runtime_version = version("whisperx")
    except PackageNotFoundError:
        runtime_version = None
    output["provenance"] = {"model":MODEL_NAME, "modelRevision":MODEL_REVISION, "runtime":"whisperx",
                            "runtimeVersion":runtime_version, "device":"cpu", "audioTrack":audio_index,
                            "sourceRevision":source_revision, "transcriptRevision":transcript_revision}
    offset, end = segments[0]["sourceStart"], segments[-1]["sourceEnd"]
    try:
        audio = audio_samples(source, offset, end - offset, audio_index=audio_index)
        actual_end = offset + len(audio) / SAMPLE_RATE
        mapped_count = timed_count = total = 0
        for segment in output["segments"]:
            total += len(segment["text"].split())
            if segment["sourceEnd"] > actual_end + .001:
                continue
            # Outer punctuation is editorial. A CTC wildcard for a full stop or quote
            # can otherwise extend the final word's interval into trailing silence.
            text_for_alignment = " ".join(_alignment_token(token) for token in segment["text"].split())
            paragraph = {"start":segment["sourceStart"] - offset, "end":min(actual_end,segment["sourceEnd"]) - offset,
                         "text":text_for_alignment}
            result = align([paragraph], model, settings, audio, "cpu", interpolate_method="ignore")
            words, mapped = _map_words(segment, result.get("word_segments"), settings["dictionary"], offset, transcript_revision)
            if mapped:
                timed = sum(word["alignmentState"] in {"aligned", "manual"} for word in words)
                segment.update(words=words, alignmentState="aligned" if timed == len(words) else "invalidated")
                mapped_count += mapped
                timed_count += timed
        if mapped_count:
            output.update(status="aligned" if timed_count == total else "partial")
            return output
    except (AttributeError, IndexError, KeyError, OSError, RuntimeError, TypeError, ValueError, subprocess.SubprocessError):
        pass
    output.update(status="failed", segments=deepcopy(segments),
                  error={"code":"alignment-failed", "message":"이 발화의 단어 시간을 확인하지 못했어요. 기존 자막 시간은 그대로예요."})
    return output
