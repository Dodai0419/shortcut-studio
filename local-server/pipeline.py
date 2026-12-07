"""Select highlights and render portrait clips using local media tools."""

from __future__ import annotations

from bisect import bisect_left, bisect_right
from collections import Counter
from dataclasses import dataclass
from html import unescape
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from typing import NamedTuple
import unicodedata


class PipelineError(RuntimeError):
    """A video or the local renderer could not be used."""


class CaptionWord(NamedTuple):
    start: float | None
    end: float | None
    text: str
    id: str
    timing: str = "aligned"
    confidence: float | None = None
    join_left: bool = False
    review_flags: tuple[str, ...] = ()
    segment_id: str | None = None


@dataclass(frozen=True)
class CaptionCue:
    start: float
    end: float
    rows: tuple[tuple[CaptionWord, ...], ...]
    flags: tuple[str, ...] = ()

    @property
    def text(self):
        return "\n".join(_caption_text(row) for row in self.rows)

    @property
    def words(self):
        return tuple(word for row in self.rows for word in row)


@dataclass(frozen=True)
class Preset:
    label: str
    layout: str
    background: str
    accent: str
    panel_top: int
    panel_height: int
    font: str = "sans"


_TITLE_TOP = 110
_TITLE_BOTTOM = 438
_TITLE_CENTER = 286
_TITLE_PANEL_ANCHOR = 438
_NO_TITLE_SHIFT = 120
_PANEL_CAPTION_MAX_Y = 1330
_PANEL_CAPTION_GAP = 56
_FILL_CAPTION_Y = 1240
_DEFAULT_DISPLAY_ASPECT = 16 / 9
_CAPTION_POSITION = {"upper": .28, "top": .28, "center": .54, "middle": .54, "lower": .75, "bottom": .75}


PRESETS = {
    "lecture": Preset("강의 · 교육", "panel", "101513", "A6F36C", 518, 842),
    "review": Preset("제품 · 리뷰", "blur-panel", "101922", "8BDDFA", 536, 824),
    "sports": Preset("스포츠", "panel", "081C39", "FFD548", 518, 842),
    "creator": Preset("크리에이터", "fill", "091310", "58E3D2", 0, 1920),
    "interview": Preset("인터뷰", "fill", "171212", "FFD0AB", 0, 1920, "serif"),
    "gaming": Preset("게임 · 콘텐츠", "panel", "151023", "BBA1FF", 518, 842),
    "brand": Preset("브랜드", "blur-panel", "1A1219", "FF9F84", 526, 834),
}
_CAPTION_FONTS = {"sans": "Noto Sans CJK KR", "serif": "Noto Serif CJK KR", "mono": "DejaVu Sans Mono"}
_CAPTION_SIZES = {"small": 50, "medium": 61, "large": 72}

_HOOK = re.compile(
    r"비밀|핵심|가장|왜\s|방법|실수|원인|진짜|처음|결과|한\s*가지|단\s*하나|"
    r"\b(?:how|why|mistake|secret|instead|never|first|number|result|difference)\b",
    re.IGNORECASE,
)
_SENTENCE_END = re.compile(r"[.!?。！？…]+[”’\"'\)\]」』]*$")
_DEPENDENT_OPENING = re.compile(r"^(?:그런데|그래서|그리고|그러면|그러니까|이어서|앞서|아까|하지만|\b(?:and|but|then|therefore)\b)", re.I)
_CLIP_PAYOFF = re.compile(r"(?:결론|결과적으로|결과는|정답|바로\s+이|이유는|덕분에|해결했|달라졌|성공했|절약했|그래서\s+핵심|\b(?:answer|conclusion|ended up|as a result|that is why)\b)", re.I)
_CLIP_QUESTION = re.compile(r"(?:[?？][\"'”’)]*$|(?:할까요|일까요|됩니까|인가요|되나요|어떨까요)[.。]?$)")
_TIMECODE = r"(?:\d{1,3}:)?\d{1,2}:\d{2}[,.]\d{1,3}"
_VTT_CUE = re.compile(rf"^\s*({_TIMECODE})\s*-->\s*({_TIMECODE}).*$", re.MULTILINE)
_HEX = re.compile(r"#?[0-9a-fA-F]{6}\Z")
_VIDEO_FORMATS = "mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,avi,mpegts,mpeg,ogg,flv,asf,mxf"
_LOCAL_VIDEO = ["-protocol_whitelist", "file", "-format_whitelist", _VIDEO_FORMATS]
_FFMPEG_INPUT = [*_LOCAL_VIDEO, "-threads", "2"]


def _program(name):
    binary = shutil.which(name)
    if binary is None:
        raise PipelineError(f"{name}을 찾을 수 없습니다. FFmpeg를 설치해 주세요.")
    return binary


def _positive(value, default=0.0):
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return default
    return number if math.isfinite(number) and number > 0 else default


def _frame_rate(value):
    numerator, _, denominator = (value or "0/1").partition("/")
    return _positive(numerator) / _positive(denominator, 1)


def probe_media(path):
    """Read enough metadata to validate an upload and determine exact clip ranges."""
    command = [
        _program("ffprobe"), "-v", "error", *_LOCAL_VIDEO,
        "-show_streams", "-show_format", "-of", "json", str(Path(path).resolve()),
    ]
    try:
        result = subprocess.run(command, capture_output=True, timeout=30, check=True)
        info = json.loads(result.stdout)
    except (subprocess.SubprocessError, json.JSONDecodeError) as exception:
        raise PipelineError("동영상을 읽을 수 없습니다. 영상 파일을 확인해 주세요.") from exception

    streams = info.get("streams", [])
    video = next(
        (item for item in streams if item.get("codec_type") == "video"
         and not item.get("disposition", {}).get("attached_pic")),
        None,
    )
    if video is None:
        raise PipelineError("영상 트랙이 있는 파일을 선택해 주세요.")
    duration = _positive(video.get("duration"), _positive(info.get("format", {}).get("duration")))
    width, height = video.get("width", 0), video.get("height", 0)
    if not duration or not width or not height:
        raise PipelineError("영상 길이 또는 해상도를 확인할 수 없습니다.")
    sample_aspect = _frame_rate(str(video.get("sample_aspect_ratio") or "").replace(":", "/")) or 1
    display_aspect = width * sample_aspect / height
    rotation = next((item["rotation"] for item in video.get("side_data_list", []) if "rotation" in item), 0)
    if abs(rotation) % 180 == 90:
        width, height = height, width
        display_aspect = 1 / display_aspect
    audio = next((item for item in streams if item.get("codec_type") == "audio"), None)
    fps = _frame_rate(video.get("avg_frame_rate")) or _frame_rate(video.get("r_frame_rate")) or 30.0
    return {
        "duration": duration,
        "width": width,
        "height": height,
        "display_aspect": display_aspect,
        "video_start": _finite(video.get("start_time")) or 0,
        "fps": fps,
        "frame_count": int(_positive(video.get("nb_frames"), max(1, round(duration * fps)))),
        "has_audio": audio is not None,
        "video_index": video["index"],
        "audio_index": audio["index"] if audio is not None else None,
    }


def _timestamp(value):
    seconds = 0.0
    for part in value.replace(",", ".").split(":"):
        seconds = seconds * 60 + float(part)
    return seconds


def _subtitle_file(path):
    payload = Path(path).read_bytes()
    for encoding in ("utf-8-sig", "cp949"):
        try:
            text = payload.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise PipelineError("자막 파일을 UTF-8 형식으로 저장해 주세요.")

    if Path(path).suffix.lower() == ".json":
        data = json.loads(text)
        return data.get("segments", []) if isinstance(data, dict) else data

    normalized = text.replace("\r\n", "\n").replace("\r", "\n")
    segments = []
    for cue in re.split(r"\n[ \t]*\n", normalized):
        match = _VTT_CUE.search(cue)
        if not match:
            continue
        segments.append({
            "start": _timestamp(match[1]),
            "end": _timestamp(match[2]),
            "text": cue[match.end():].strip(),
        })
    return segments


def _clean_text(value):
    plain = unescape(re.sub(r"<[^>]*>", "", str(value or "")))
    return " ".join(plain.split())


def _finite(value):
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return number if math.isfinite(number) else None


def _flag_names(value):
    if not isinstance(value, (list, tuple)):
        return ()
    return tuple(flag for flag in value if isinstance(flag, str) and flag)


def _caption_word(word, identity, *, clean=_clean_text):
    if not isinstance(word, dict):
        return None
    text = clean(word.get("word", word.get("text", "")))
    if not text:
        return None
    start, end = _finite(word.get("start")), _finite(word.get("end"))
    explicit = word.get("timing", word.get("timing_source", word.get("timingSource")))
    has_evidence = start is not None and end is not None and 0 <= start < end
    if not has_evidence or explicit in ("estimated", "approximate", "segment", "interpolated", "unknown", "none", "invalidated"):
        timing = "invalidated" if explicit == "invalidated" else "estimated"
        start = end = None
    else:
        timing = "manual" if explicit in ("manual", "verified", "reviewed") else "aligned"
    confidence = _finite(word.get("confidence", word.get("probability")))
    return CaptionWord(start if has_evidence else None, end if has_evidence else None, text,
                       str(word.get("id") or identity), timing, confidence, word.get("join_left") is True,
                       _flag_names(word.get("review_flags", word.get("flags"))), word.get("segmentId"))


def _sentences(start, end, text, words):
    groups = []
    group = []
    for word in sorted(words, key=lambda token: token.start if token.start is not None else start):
        group.append(word)
        if _SENTENCE_END.search(word[2]):
            groups.append(group)
            group = []
    if group:
        groups.append(group)
    if len(groups) <= 1 or any(word.start is None for word in words):
        return [(start, end, text, words)]
    return [(group[0][0], group[-1][1], " ".join(word[2] for word in group), group)
            for group in groups]


def _speech_segments(transcript, duration):
    if isinstance(transcript, (str, os.PathLike)):
        transcript = _subtitle_file(transcript)
    if isinstance(transcript, dict):
        transcript = transcript.get("segments", [])
    if not isinstance(transcript, (list, tuple)):
        raise PipelineError("시간 정보가 있는 자막 구간을 확인해 주세요.")

    segments = []
    for segment_index, item in enumerate(transcript):
        if not isinstance(item, dict):
            continue
        text = _clean_text(item.get("text"))
        start = min(duration, _positive(item.get("start")))
        end = min(duration, _positive(item.get("end")))
        if text and end > start:
            words = []
            segment_flags = _flag_names(item.get("review_flags"))
            segment_id = item.get("id") if isinstance(item.get("id"), str) else None
            for word_index, word in enumerate(item.get("words") or []):
                token = _caption_word(word, f"w{segment_index}:{word_index}")
                if token:
                    token = token._replace(segment_id=segment_id or token.segment_id)
                    if segment_flags:
                        token = token._replace(review_flags=tuple(dict.fromkeys((*token.review_flags, *segment_flags))))
                    if token.start is not None and token.end is not None:
                        word_start, word_end = max(start, token.start), min(end, token.end)
                        if word_end > word_start:
                            token = token._replace(start=word_start, end=word_end)
                        else:
                            token = token._replace(start=None, end=None, timing="estimated")
                    words.append(token)
            # CTC/Whisper word evidence can be partial. Never replace the complete segment text with surviving timings.
            if words and "".join(text.split()) != "".join(_caption_text(words).split()):
                from transcript_store import _preserve_word_times

                prior = {word.id: word for word in words}
                evidence = [{"id": word.id, "text": word.text, "sourceStart": word.start,
                             "sourceEnd": word.end, "alignmentState": word.timing} for word in words]
                recovered = _preserve_word_times(evidence, text, 0)
                words = [prior.get(part["id"]) or CaptionWord(None, None, part["text"], f"{part['id']}:{segment_index}",
                         part["alignmentState"], review_flags=segment_flags, segment_id=segment_id) for part in recovered]
            if not words and segment_id:
                words = [CaptionWord(None, None, token, f"{segment_id}:word-{i + 1}", "estimated",
                                     review_flags=segment_flags, segment_id=segment_id) for i, token in enumerate(text.split())]
            segments.extend(_sentences(start, end, text, words))
    return sorted(segments, key=lambda segment: (segment[0], segment[1]))


def _selection_topics(segments):
    from caption_orthography import _kiwi

    texts = [item[2] for item in segments]
    kiwi = _kiwi() if any(re.search(r"[가-힣]", text) for text in texts) else None
    if kiwi is not None:
        try:
            return [{token.form.lower() for token in tokens if token.tag in {"NNG", "NNP", "SL", "SN"}
                     and (len(token.form) >= 2 or token.tag == "SN") and token.form.lower() not in _TITLE_TOPIC_IGNORE}
                    for tokens in kiwi.tokenize(texts)]
        except (RuntimeError, ValueError, OSError):
            pass
    return [_title_topics(text) for text in texts]


def _window_scorer(segments, activity, marks):
    """Factor speech arc, cut safety, and visual/audio evidence into each candidate."""
    starts = [item[0] for item in segments]
    longest = max((right - left for left, right, _, _ in segments), default=0)
    profiles = [(topics, bool(_HOOK.search(text)), bool(_CLIP_PAYOFF.search(text)),
                 bool(_CLIP_QUESTION.search(text)), bool(_TITLE_ENDING.search(text.rstrip(" .。"))),
                 bool(_TITLE_GREETING.search(text) or _TITLE_FILLER.search(text) or _DEPENDENT_OPENING.search(text)),
                 bool(_CONNECTIVE_END.search(text.rstrip(" .,。"))))
                for (_, _, text, _), topics in zip(segments, _selection_topics(segments))]
    activity_times = []
    cumulative = [0.0]
    for second, weight in sorted(activity):
        activity_times.append(second)
        cumulative.append(cumulative[-1] + weight)

    def score(start, end):
        length = end - start
        first, last = bisect_left(starts, start - longest), bisect_left(starts, end)
        indices = [idx for idx in range(first, last) if segments[idx][1] > start]
        low, high = bisect_left(activity_times, start), bisect_left(activity_times, end)
        intensity = (cumulative[high] - cumulative[low]) / length
        near_start = bisect_left(marks, start - 0.25) != bisect_right(marks, start + 0.25)
        near_end = bisect_left(marks, end - 0.25) != bisect_right(marks, end + 0.25)
        ranking = intensity + 0.36 * (near_start + near_end)
        if not indices:
            return ranking - 2.0 if segments else ranking

        first_start = segments[indices[0]][0]
        last_end = max(segments[idx][1] for idx in indices)
        cuts_open = any(segments[idx][0] < start - 0.16 and segments[idx][1] > start + 0.16 for idx in indices)
        cuts_close = any(segments[idx][0] < end - 0.13 and segments[idx][1] > end + 0.135 for idx in indices)
        complete_open = start - 0.14 <= first_start <= start + 0.65
        complete_close = end - 0.65 <= last_end <= end + 0.10
        cursor, spoken, pauses = start, 0.0, 0.0
        for idx in indices:
            left, right = segments[idx][:2]
            pauses += max(0, left - cursor - 1.05)
            spoken += max(0, min(end, right) - max(cursor, left))
            cursor = max(cursor, min(end, right))
        tail = max(0, end - last_end - 0.45)
        early = [idx for idx in indices if start - 0.14 <= starts[idx] <= start + min(5, length / 3)]
        later = [idx for idx in indices if segments[idx][1] <= end + 0.10 and segments[idx][1] >= start + 0.40 * length]
        hook = any((profiles[idx][1] or profiles[idx][3]) and not profiles[idx][5] for idx in early)
        payoff = any(profiles[idx][2] and not profiles[idx][6] for idx in later)
        first_topics = set().union(*(profiles[idx][0] for idx in indices[:2]))
        late_topics = set().union(*(profiles[idx][0] for idx in later[-2:]))
        closure = complete_close and not (profiles[indices[-1]][3] or profiles[indices[-1]][6])
        ending = closure and profiles[indices[-1]][4]
        concordance = min(1.0, len(first_topics & late_topics) / max(1, min(len(first_topics), len(late_topics))))
        return (ranking + 5.3 * spoken / length + 1.35 * complete_open + 1.3 * complete_close
                + 0.85 * hook + 1.2 * payoff + 0.85 * ending + 0.75 * concordance
                - 3.35 * cuts_open - 3.2 * cuts_close - 0.48 * min(8, pauses + tail)
                - 1.20 * profiles[indices[0]][5] - 0.9 * (complete_close and not closure))

    return score


def _select_windows(media, count, desired_length, segments, activity, boundaries=()):
    horizon = media["duration"]
    if count == 1 and horizon <= desired_length:
        return [(0.0, horizon)]
    slice_length = horizon / count
    if count > 1 and slice_length < 3 and desired_length > slice_length:
        # Preserve useful durations and distinct starts for very short inputs.
        frame_time = min(1 / media["fps"], slice_length)
        length = min(desired_length, max(3, horizon / 2), horizon - (count - 1) * frame_time)
        return [(index * (horizon - length) / (count - 1),
                 index * (horizon - length) / (count - 1) + length)
                for index in range(count)]

    length = min(desired_length, slice_length)
    bins = [(index * slice_length + (slice_length - length) / 2,
             index * slice_length + (slice_length + length) / 2)
            for index in range(count)]
    if not segments and not activity and not boundaries:
        return bins

    segment_starts = [segment[0] for segment in segments]
    marks = sorted(set(boundaries) | {0, horizon})
    segment_boundaries = sorted(set(marks) | {min(horizon, stop + 0.12) for _, stop, _, _ in segments})
    evidence_score = _window_scorer(segments, activity, marks)

    def rank(start, end):
        slice_midpoint = (int((start + end) / 2 / slice_length) + 0.5) * slice_length
        balance = 0.025 * (1 - min(1, abs((start + end) / 2 - slice_midpoint) / (slice_length / 2)))
        length_penalty = 2.5 * abs(end - start - length) / length
        return evidence_score(start, end) + balance - length_penalty

    max_start = max(0, horizon - length)
    step = max(0.3, min(3, length / 7), max_start / 1800)
    starts = {min(max_start, index * step) for index in range(math.ceil(max_start / step) + 1)}
    starts.update(_sample_times([max(0, start - 0.10) for start in segment_starts if start <= horizon - 0.82 * length], 1600))
    starts.update(_sample_times([mark for mark in marks if mark <= horizon - 0.82 * length], 1000))
    starts.update(start for start, _ in bins)
    candidates = []
    for start in starts:
        end = min(horizon, start + length)
        candidates.append((start, end, rank(start, end)))
        earliest_end = bisect_left(segment_boundaries, start + length * 0.82)
        latest_end = bisect_right(segment_boundaries, end + min(1.6, length * 0.15))
        for boundary in _sample_times(segment_boundaries[earliest_end:latest_end], 10):
            if abs(boundary - end) > 0.03:
                candidates.append((start, boundary, rank(start, boundary)))

    return _ranked_nonoverlapping(candidates, count, bins)


def _ranked_nonoverlapping(candidates, count, fallback):
    # Weighted interval scheduling chooses the best exact-size non-overlapping set.
    candidates.sort(key=lambda candidate: (candidate[1], candidate[0]))
    ends = [end for _, end, _ in candidates]
    predecessors = [bisect_right(ends, start + 1e-7, hi=index)
                    for index, (start, _, _) in enumerate(candidates)]
    unreachable = float("-inf")
    previous = [0.0] * (len(candidates) + 1)
    choices = []
    for _ in range(count):
        scores = [unreachable]
        choose = [False]
        for index, (candidate, predecessor) in enumerate(zip(candidates, predecessors)):
            added = previous[predecessor] + candidate[2]
            selected = added > scores[index] + 1e-9
            choose.append(selected)
            scores.append(added if selected else scores[index])
        choices.append(choose)
        previous = scores
    if previous[-1] == unreachable:
        return fallback

    selected = []
    left, column = count, len(candidates)
    while left and column:
        if choices[left - 1][column]:
            start, end, _ = candidates[column - 1]
            selected.append((start, end))
            column = predecessors[column - 1]
            left -= 1
        else:
            column -= 1
    return list(reversed(selected))


def _sample_times(times, limit):
    if len(times) <= limit:
        return times
    return [times[round(index * (len(times) - 1) / (limit - 1))] for index in range(limit)]


def _select_range_windows(media, count, minimum, maximum, segments, activity, boundaries=()):
    """Prefer complete speech, then clean activity boundaries, inside a strict range."""
    horizon = media["duration"]
    feasible = min(count, int((horizon + 1e-7) // minimum))
    if not feasible:
        return []
    period = horizon / feasible
    baseline = [(period * index + (period - minimum) / 2,
                 period * index + (period + minimum) / 2) for index in range(feasible)]
    if not segments and not activity and not boundaries:
        return baseline

    starts = [start for start, _, _, _ in segments]
    speech_ends = [end for _, end, _, _ in segments]
    marks = sorted(set(boundaries) | {0, horizon})
    stops = sorted(set(marks) | {min(horizon, end + 0.10) for end in speech_ends})
    payoff_stops = sorted({min(horizon, right + 0.10) for _, right, text, _ in segments if _CLIP_PAYOFF.search(text)})
    usable_starts = {max(0, start - 0.10) for start in starts}
    usable_starts.update(_sample_times(marks, 1000))
    step = max(0.75, min(3, minimum / 4), horizon / 1600)
    usable_starts.update(index * step for index in range(math.floor(horizon / step) + 1))
    usable_starts = set(_sample_times(sorted(usable_starts), 3200))
    usable_starts.update(start for start, _ in baseline)
    usable_starts.add(max(0, horizon - minimum))
    hooks = [max(0, begin - 0.10) for begin, _, text, _ in segments if _HOOK.search(text)]
    usable_starts.update(_sample_times(hooks, 600))

    evidence_score = _window_scorer(segments, activity, marks)

    def rank(start, end):
        length = end - start
        midpoint = (start + end) / 2
        spread = 0.025 * (1 - min(1, abs(midpoint % period - period / 2) / (period / 2)))
        return evidence_score(start, end) + spread - 0.35 * (length - minimum) / max(maximum - minimum, 1)

    candidates = []
    for start in sorted(usable_starts):
        earliest = start + minimum
        latest = min(horizon, start + maximum)
        if earliest > latest + 1e-7:
            continue
        start_index, stop_index = bisect_left(stops, earliest), bisect_right(stops, latest)
        payoff_index, payoff_end = bisect_left(payoff_stops, earliest), bisect_right(payoff_stops, latest)
        endings = {min(latest, earliest), *_sample_times(stops[start_index:stop_index], 9),
                   *_sample_times(payoff_stops[payoff_index:payoff_end], 4)}
        candidates.extend((start, end, rank(start, end)) for end in endings)
    return _ranked_nonoverlapping(candidates, feasible, baseline)


def _cell_width(text):
    return sum(2 if unicodedata.east_asian_width(char) in "WFA" else 1 for char in text)


def _wrap(text, width):
    lines = []
    line = ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if _cell_width(candidate) <= width:
            line = candidate
            continue
        if line:
            lines.append(line)
        line = ""
        for char in word:
            if _cell_width(line + char) > width:
                lines.append(line)
                line = ""
            line += char
    if line:
        lines.append(line)
    return lines


_CAPTION_MIN_HOLD = 0.9
_CAPTION_MAX_PHRASE = 4.2
_CAPTION_BREAK_PAUSE = 0.55
_BOUND_START = re.compile(r"^(?:이|가|은|는|을|를|에|의|와|과|도|만|에서|으로|라는|이라는)[.,!?]?$")
_CONNECTIVE_END = re.compile(r"(?:지만|다면|는데|이자|어서|했고|하고|다는|라고|이라서|라며)$")
_CONDITION_END = re.compile(r"(?:다면|라면|으면|되면|으면요)[,，]?$")
_CONDITION_OPEN = re.compile(r"^(?:만약에?|가령|예컨대)[,，]?$")
_MODIFIER = re.compile(
    r"^(?:이|그|저|이런|그런|저런|어떤|모든|다른|다음|첫|새|가장|아주|매우|꼭|한|두|세|네|몇|각|큰|작은|많은|적은|빠른|느린|쉬운|어려운)$"
    r"|(?:적인|하던|했던|하는|되는|있는|없는|같은|높은|낮은|중요한|필요한|사용한|선택한)$"
)
_DEPENDENT_WORD = re.compile(r"^(?:것|수|데|때|때문|듯|만큼|대로|뿐|채|중|번|명|개|원|초|분|시간|년|개월|퍼센트)(?:이|가|은|는|을|를|도|에|의|만|까지)?[.,!?]?$", re.I)
_NUMBER = re.compile(r"[0-9][0-9,.:]*$")
_UNIT = re.compile(r"^(?:%|％|kg|km|cm|mm|m|GB|MB|fps|원|초|분|시간|일|주|개월|년|명|개|회|배|퍼센트)(?:이|가|은|는|을|를|도|에|의|만|까지)?[.,!?]?$", re.I)
_CLOSING_PUNCTUATION = tuple(",.;:!?，。！？、)]}”’」』")
_OPENING_PUNCTUATION = tuple("([{“‘「『")


def _caption_text(words):
    return "".join((" " if index and not word.join_left else "") + word.text for index, word in enumerate(words))


def _caption_width(words):
    return _cell_width(_caption_text(words))


def _phrase_break_cost(left, right):
    """Keep dependent Korean words and the words they modify on the same side."""
    if (right.join_left or _BOUND_START.fullmatch(right.text) or right.text.startswith(_CLOSING_PUNCTUATION)
            or left.text.endswith(_OPENING_PUNCTUATION)):
        return 8.0
    if _NUMBER.search(left.text) and _UNIT.fullmatch(right.text):
        return 7.0
    if _SENTENCE_END.search(left.text):
        return -2.5
    if _MODIFIER.search(left.text) or _DEPENDENT_WORD.fullmatch(right.text):
        return 4.0
    if left.text.endswith((",", "，", ";", "；")) or _CONDITION_END.search(left.text):
        return -1.5
    return 0.0


def _caption_rows(words, columns, *, allow_scale=False):
    if len(words) == 1 or _caption_width(words) <= columns:
        return (tuple(words),)
    total = _caption_width(words)
    width = 0
    choices = []
    for index, word in enumerate(words[:-1], 1):
        width += _cell_width(word.text) + (index > 1 and not word.join_left)
        right = total - width - (not words[index].join_left)
        overflow = max(0, width - columns) + max(0, right - columns)
        if not overflow or allow_scale:
            next_word = words[index]
            pause = next_word.start - word.end if next_word.start is not None and word.end is not None else 0
            balance = 0.24 * abs(width - right)
            orphan = 2.5 if min(width, right) < 7 else 0
            choices.append((overflow, balance + orphan + _phrase_break_cost(word, next_word)
                            - 4 * min(max(pause, 0), 0.35), index))
    if not choices:
        return None
    _, _, index = min(choices)
    return (tuple(words[:index]), tuple(words[index:]))


def _timed_caption_groups(words, columns):
    """Partition stable ordered word IDs at linguistic and display-safe boundaries."""
    best = [math.inf] * len(words) + [0.0]
    following = [None] * len(words)
    for first in range(len(words) - 1, -1, -1):
        onset = words[first].start
        for stop in range(first + 1, len(words) + 1):
            last = words[stop - 1]
            span = last.end - onset
            if stop > first + 1 and span > _CAPTION_MAX_PHRASE:
                break
            rows = _caption_rows(words[first:stop], columns)
            if rows is None:
                break
            gap = words[stop].start - last.end if stop < len(words) else 0.4
            hold = span + min(0.35, max(0, gap))
            short = max(0, _CAPTION_MIN_HOLD - hold)
            awkward = 0.0
            if stop < len(words):
                awkward = (0.17 * _phrase_break_cost(last, words[stop])
                           + 1.25 * any(_CONDITION_END.search(word.text) for word in words[stop:stop + 2])
                           + 1.25 * bool(_CONDITION_OPEN.fullmatch(last.text))
                           + 0.25 * bool(_CONNECTIVE_END.search(last.text) and not _CONDITION_END.search(last.text)))
            close = (0.3 * bool(_SENTENCE_END.search(last.text)) + 0.45 * bool(_CONDITION_END.search(last.text))
                     + 0.5 * min(max(gap, 0), 0.4))
            excess_speed = max(0, sum(_cell_width(word.text) for word in words[first:stop]) / max(span, 0.1) - 30)
            cost = best[stop] + 1 + 4 * short * short + awkward + min(1, excess_speed / 35) - close
            if cost < best[first]:
                best[first] = cost
                following[first] = (stop, rows)
    index = 0
    while index < len(words):
        stop, rows = following[index]
        yield rows
        index = stop


def _estimated_cues(words, start, end, columns):
    groups = []
    group = []
    for word in words:
        if group and _caption_rows([*group, word], columns) is None:
            groups.append(group)
            group = []
        group.append(word)
    if group:
        groups.append(group)
    total = sum(max(1, _caption_width(group)) for group in groups)
    elapsed = 0
    for group in groups:
        left = start + (end - start) * elapsed / total
        elapsed += max(1, _caption_width(group))
        right = start + (end - start) * elapsed / total
        aligned = [word for word in group if word.start is not None and word.end is not None]
        first = min([left, *(word.start for word in aligned)])
        last = max([right, *(word.end for word in aligned)])
        yield CaptionCue(first, last, _caption_rows(group, columns), ("estimated_timing",))


def _make_disjoint(cues):
    """Assign crowded adjacent draft cues display time without altering word evidence."""
    result = []
    index = 0
    while index < len(cues):
        first = cues[index]
        stop, end = index + 1, first.end
        while stop < len(cues) and cues[stop].start < end:
            end = max(end, cues[stop].end)
            stop += 1
        chunk = cues[index:stop]
        if len(chunk) == 1:
            result.append(first)
        else:
            durations = [cue.end - cue.start for cue in chunk]
            total = sum(durations)
            elapsed = 0.0
            for cue, duration in zip(chunk, durations):
                left = first.start + (end - first.start) * elapsed / total
                elapsed += duration
                right = first.start + (end - first.start) * elapsed / total
                result.append(CaptionCue(left, right, cue.rows, (*cue.flags, "overlapping_timing")))
        index = stop
    return [CaptionCue(cue.start, cue.end, cue.rows,
                       (*cue.flags, "short_duration") if cue.end - cue.start < _CAPTION_MIN_HOLD - 1e-6 else cue.flags)
            for cue in result]


def _clip_cues(segments, start, end, columns):
    timed = []
    cues = []
    for index, (left, right, text, words) in enumerate(segments):
        if right <= start or left >= end:
            continue
        if words and all(word.start is not None and word.end is not None for word in words):
            timed.extend(word._replace(start=max(start, word.start) - start, end=min(end, word.end) - start)
                         for word in words if word.end > start and word.start < end)
            continue
        tokens = tuple(
            word if word.start is None or word.end is None else
            word._replace(start=max(start, word.start) - start, end=min(end, word.end) - start)
            for word in words if word.start is None or word.end is None or (word.end > start and word.start < end)
        ) or tuple(CaptionWord(None, None, token, f"s{index}:{offset}", "estimated")
                   for offset, token in enumerate(text.split()))
        cues.extend(_estimated_cues(tokens, max(start, left) - start, min(end, right) - start, columns))

    timed.sort(key=lambda word: word.start)
    if timed:
        blocks = [[timed[0]]]
        for word in timed[1:]:
            if word.start - blocks[-1][-1].end > _CAPTION_BREAK_PAUSE:
                blocks.append([])
            elif _BOUND_START.fullmatch(word.text) and blocks[-1][-1].text.endswith(("’", "”", "」", "』", "\"")):
                word = word._replace(join_left=True)
            blocks[-1].append(word)
        groups = [rows for block in blocks for rows in _timed_caption_groups(block, columns)]
        for index, rows in enumerate(groups):
            onset = rows[0][0].start
            word_end = max(word.end for row in rows for word in row)
            following = groups[index + 1][0][0].start if index + 1 < len(groups) else end - start
            target = max(word_end + 0.09, min(onset + _CAPTION_MIN_HOLD, word_end + 0.35))
            stop = max(word_end, min(target, following))
            flags = ("estimated_timing",) if any(word.timing == "estimated" for row in rows for word in row) else ()
            cues.append(CaptionCue(onset, stop, rows, flags))

    cues.sort(key=lambda cue: cue.start)
    return _make_disjoint(cues)


def approved_caption_cues(cues, length, columns):
    """Reflow approved cue text only. Never derive, clamp, or combine approved times."""
    if not isinstance(cues, (list, tuple)):
        raise PipelineError("검수한 자막 목록을 확인해 주세요.")
    result = []
    tolerance = 1e-6
    for index, cue in enumerate(cues):
        if not isinstance(cue, dict):
            raise PipelineError("검수한 자막 형식을 확인해 주세요.")
        start, end = _finite(cue.get("start")), _finite(cue.get("end"))
        raw_text = cue.get("text")
        text = " ".join(raw_text.split()) if isinstance(raw_text, str) else ""
        if (start is None or end is None or not 0 <= start < end <= length + tolerance or not text
                or (result and start < result[-1].end - tolerance)):
            raise PipelineError("검수한 자막의 문구와 겹치지 않는 시작·종료 시간을 확인해 주세요.")
        supplied = cue.get("words") or []
        if not isinstance(supplied, (list, tuple)):
            raise PipelineError("검수한 자막의 단어 목록을 확인해 주세요.")
        words = tuple(word for offset, entry in enumerate(supplied)
                      if (word := _caption_word(entry, f"approved{index}:{offset}",
                                                clean=lambda value: " ".join(str(value or "").split()))))
        if text != _caption_text(words):
            words = tuple(CaptionWord(None, None, token, f"approved{index}:{offset}", "estimated")
                          for offset, token in enumerate(text.split()))
        entered = [" ".join(line.split()) for line in raw_text.splitlines() if line.strip()]
        rows = None
        if len(entered) == 2:
            for split in range(1, len(words)):
                candidate = (words[:split], words[split:])
                if [_caption_text(row) for row in candidate] == entered:
                    rows = candidate
                    break
        rows = rows or _caption_rows(words, columns, allow_scale=True)
        result.append(CaptionCue(start, end, rows))
    return result


def _orthography_rows(cue, result):
    """Reapply only spacing to each original timed word ID, keeping its span."""
    lines = result["text"].split("\n")
    if len(lines) != len(cue.rows):
        return cue
    rows = []
    for line, originals in zip(lines, cue.rows):
        surface = iter(line)
        next_char = next(surface, "")
        row = []
        for index, word in enumerate(originals):
            before_space = False
            while next_char and next_char.isspace():
                before_space = True
                next_char = next(surface, "")
            letters = [char for char in unicodedata.normalize("NFC", word.text) if not char.isspace()]
            output = []
            for letter in letters:
                while next_char and next_char.isspace():
                    output.append(next_char)
                    next_char = next(surface, "")
                if next_char != letter:
                    return cue
                output.append(next_char)
                next_char = next(surface, "")
            row.append(word._replace(text="".join(output), join_left=not before_space if index else word.join_left))
        if next_char:
            return cue
        rows.append(tuple(row))
    return CaptionCue(cue.start, cue.end, tuple(rows), cue.flags)


def _review_cues(cues, *, glossary=None, use_context=False):
    from caption_orthography import review_orthography

    drafts = []
    for index, cue in enumerate(cues, 1):
        orthography = review_orthography(cue.text, glossary=glossary)
        corrected = _orthography_rows(cue, orthography) if orthography["spacing_edits"] else cue
        corrections = [item for item in orthography["corrections"]
                       if (item["suggested_text"] if item["status"] == "applied" else item["original"]) == corrected.text]
        raw_text = {word.id: word.text for word in cue.words}
        words = [
            {"id": word.id, "start": word.start, "end": word.end, "text": word.text, "timing": word.timing,
             "alignmentState": word.timing,
             **({"segmentId": word.segment_id} if word.segment_id else {}),
             **({"source_text": raw_text[word.id]} if raw_text[word.id] != word.text else {}),
             **({"join_left": True} if word.join_left else {}),
             **({"review_flags": list(word.review_flags)} if word.review_flags else {}),
             **({"confidence": word.confidence} if word.confidence is not None else {})}
            for word in corrected.words
        ]
        timing = "aligned" if all(word["timing"] in ("aligned", "manual") for word in words) else "estimated"
        flags = list(dict.fromkeys((*corrected.flags, *(flag for word in corrected.words for flag in word.review_flags))))
        drafts.append({"id": f"cue-{index:03d}", "start": corrected.start, "end": corrected.end, "timebase": "clip-seconds",
                       "segmentIds": list(dict.fromkeys(word.segment_id for word in corrected.words if word.segment_id)),
                       "text": corrected.text, "words": words, "flags": flags, "timing": timing,
                       **({"raw_text": cue.text, "corrections": corrections} if corrections else {})})
    if use_context:
        from caption_context import context_suggestions

        for index, suggestion in context_suggestions(drafts, glossary):
            draft = drafts[index]
            draft.setdefault("raw_text", draft["text"])
            draft.setdefault("corrections", []).append(suggestion)
    return drafts


_TITLE_COLUMNS = 22
_TITLE_POLICY_VERSION = "headline-policy-v2"
_TITLE_MIN_CHARS = 8
_TITLE_MAX_CHARS = 42
_TITLE_QUALIFIER_GAP = 3.5
_TITLE_GREETING = re.compile(r"^(?:안녕하세요|반갑습니다|여러분\s+안녕|오늘도\s+시청|시청해\s+주셔서|구독과\s+좋아요|hello|hi\s+everyone|welcome|thanks\s+for\s+watching)\b", re.I)
_TITLE_FILLER = re.compile(r"^(?:여러분|그러니까|아무튼|어쨌든|그게|이게|그거|이거|그렇죠|물론|음|어|자|네|well|um|uh|okay)\b", re.I)
_TITLE_SENTENCE = re.compile(
    r"(?<=[.!?。！？…])\s+|(?<=[.!?。！？…][”’\"'」』])\s+"
    r"|(?<=(?:입니다|습니다|습니까|했어요|됐어요|되나요|잖아요|있어요|없어요))\s+"
)
_TITLE_ENDING = re.compile(r"(?:니다|니까|겠죠|어요|아요|지요|된다|한다|있다|없다|했다|이다|세요|[!?！？])$")
_TITLE_INSIGHT = re.compile(r"비밀|핵심|원인|실수|단\s*하나|왜\s|\b(?:why|mistake|secret)\b", re.I)
_TITLE_WORD = re.compile(r"[가-힣]{2,}|[A-Za-z]{3,}|\d+(?:[.,]\d+)*")
_TITLE_QUALIFIER = re.compile(r"^(?:다만|하지만|단[, ]|예외로|그런데|조건은|일부만|이 경우|(?:only|except|provided|however)\b)", re.I)
_TITLE_RETRACTION = re.compile(r"철회|정정|사실이\s*아니|측정\s*오류|잘못\s*(?:알|전달|말)|\b(?:retracted|correction|was wrong)\b", re.I)
_TITLE_QUOTE = re.compile(r"[‘’“”\"「」『』]|(?:라고|다고)\s*(?:말|전했|주장|밝혔)")
_TITLE_TOPIC_IGNORE = frozenset("안녕하세요 여러분 오늘 이제 그러니까 그리고 정말 가장 먼저 바로 있습니다 합니다 그래서 때문 때문에 이런 저런 그런 이것 그것 the this that with what when from have just your they will like".split())


def _title_topics(text):
    return {word for token in _TITLE_WORD.findall(text.lower())
            if (word := re.sub(r"(?<=[가-힣]{2})(?:은|는|이|가|을|를|의|도|만|에서|으로|까지|부터)$", "", token))
            not in _TITLE_TOPIC_IGNORE}


def select_headline(segments, start, end, *, transcript_revision=None, has_audio=True, failed=False, provider=None):
    """Read complete in-clip speech; decline where brevity would change meaning."""
    state = {"mode": "automatic", "text": "", "headlineRevision": 1, "clipRevision": 1,
             "transcriptRevision": transcript_revision, "policyVersion": _TITLE_POLICY_VERSION, "stale": False,
             "method": "extractive"}
    spoken = []
    crosses_boundary = False
    for left, right, text, words in segments:
        if right <= start or left >= end:
            continue
        if left < start - .000001 or right > end + .000001:
            crosses_boundary = True
            continue
        for phrase in _TITLE_SENTENCE.split(_clean_text(text)):
            phrase = phrase.strip(" .。,:;，；-–—")
            if phrase and _TITLE_WORD.search(phrase):
                spoken.append((left, right, phrase, words))
    topics_by_phrase = [_title_topics(item[2]) for item in spoken]
    support = Counter(term for topics in topics_by_phrase for term in topics)
    candidates = []
    provider_evidence = []
    semantic_risk = too_long = False
    for index, (left, right, phrase, words) in enumerate(spoken):
        if (_TITLE_GREETING.search(phrase) or _TITLE_FILLER.search(phrase) or _DEPENDENT_OPENING.search(phrase)
                or _TITLE_QUALIFIER.search(phrase) or _CONNECTIVE_END.search(phrase) or len(phrase) < _TITLE_MIN_CHARS):
            continue
        if _TITLE_QUOTE.search(phrase) or _TITLE_RETRACTION.search(phrase):
            semantic_risk = True
            continue
        nearby = [item for item in spoken[index + 1:index + 4] if item[0] - right <= _TITLE_QUALIFIER_GAP]
        if any(_TITLE_RETRACTION.search(item[2]) for item in nearby):
            semantic_risk = True
            continue
        excerpt, used_words = phrase, list(words)
        qualified = nearby and bool(_TITLE_QUALIFIER.search(nearby[0][2]))
        if qualified:
            excerpt = f"{phrase}. {nearby[0][2]}"
            right = max(right, nearby[0][1])
            used_words.extend(nearby[0][3])
        topics = topics_by_phrase[index]
        repeated = sum(min(2, support[term] - 1) for term in topics)
        score = (1.3 * bool(_TITLE_INSIGHT.search(excerpt)) + .65 * bool(_HOOK.search(excerpt))
                 + 2.2 * bool(re.search(r"\d", excerpt)) + 1.6 * bool(_TITLE_ENDING.search(excerpt))
                 + .75 * min(5, repeated) + .35 * min(6, len(topics)) - .1 * max(0, 19 - _cell_width(excerpt)))
        evidence = {"sourceStart": left, "sourceEnd": right, "text": excerpt,
                    "segmentIds": list(dict.fromkeys(word.segment_id for word in used_words if word.segment_id)),
                    "wordIds": list(dict.fromkeys(word.id for word in used_words))}
        if provider and not _TITLE_QUOTE.search(excerpt) and _TITLE_ENDING.search(excerpt):
            provider_evidence.append((score, evidence))
        if len(excerpt) > _TITLE_MAX_CHARS or len(_wrap(excerpt, _TITLE_COLUMNS)) > 2:
            semantic_risk |= bool(qualified)
            too_long = True
            continue
        candidates.append((score, excerpt, evidence))
    if not candidates:
        reason = ("semantic-risk" if semantic_risk else "too-long" if too_long else "no-substantive-candidate" if spoken
                  else "source-boundary-cut" if crosses_boundary else "no-audio" if not has_audio else
                  "asr-unavailable" if failed else "no-speech")
        state.update(reasonCode=reason, evidence=None)
    else:
        _, excerpt, evidence = max(candidates, key=lambda item: item[0])
        state.update(text=excerpt, reasonCode=None, evidence=evidence)
    if provider:
        ranked = [item[1] for item in sorted(provider_evidence, key=lambda item: item[0], reverse=True)]
        return provider.suggest(state, ranked, lambda title: len(_wrap(title, _TITLE_COLUMNS)) <= 2)
    return state


def _video_title(segments, start, end, label, index):
    return select_headline(segments, start, end)["text"] or f"{label} 하이라이트 {index:02d}"


def _title_render_rows(headline):
    """Keep manual wording intact and shrink the painted type to fit two rows."""
    columns = _TITLE_COLUMNS
    while len(lines := _wrap(headline, columns)) > 2:
        columns += 1
    return lines, round(82 * _TITLE_COLUMNS / columns)


def _ass_color(hex_color):
    red, green, blue = hex_color[:2], hex_color[2:4], hex_color[4:6]
    return f"&H00{blue}{green}{red}&"


def _ass_time(seconds):
    centiseconds = round(max(0, seconds) * 100)
    minutes, fraction = divmod(centiseconds, 6000)
    hours, minutes = divmod(minutes, 60)
    return f"{hours}:{minutes:02d}:{fraction // 100:02d}.{fraction % 100:02d}"


def _srt_time(seconds):
    milliseconds = round(max(0, seconds) * 1000)
    minutes, fraction = divmod(milliseconds, 60_000)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02d}:{minutes:02d}:{fraction // 1000:02d},{fraction % 1000:03d}"


def _ass_text(text):
    return text.replace("\\", "＼").replace("{", "｛").replace("}", "｝").replace("\n", r"\N")


def _ass_caption_rows(cue, active, columns, accent):
    rows = []
    for row in cue.rows:
        width = _caption_width(row)
        scale = min(100, max(1, math.floor(100 * columns / max(1, width))))
        spans = []
        for index, word in enumerate(row):
            safe = _ass_text(word.text)
            if word.id in active:
                safe = rf"{{\c{accent}}}{safe}{{\c&H00FFFFFF&}}"
            spans.append((" " if index and not word.join_left else "") + safe)
        rows.append(rf"{{\fscx{scale}}}" + "".join(spans))
    return r"\N".join(rows)


def _caption_events(cue, highlight):
    if not highlight:
        yield cue.start, cue.end, set()
        return
    aligned = [word for word in cue.words if word.timing in ("aligned", "manual")
               and word.start is not None and word.end is not None
               and word.start < cue.end and word.end > cue.start]
    boundaries = {cue.start, cue.end}
    for word in aligned:
        boundaries.update((max(cue.start, word.start), min(cue.end, word.end)))
    ordered = sorted(boundaries)
    for start, end in zip(ordered, ordered[1:]):
        active = {word.id for word in aligned if word.start < end and word.end > start}
        yield start, end, active


def _ass_style(name, font, size, color, bold, border_style, outline, shadow):
    return (f"Style: {name},{font},{size},{color},&H00FFFFFF,&H130A0A0A,&H98000000,"
            f"{bold},0,0,0,100,100,0,0,{border_style},{outline},{shadow},5,90,140,0,1")


def _panel_dimensions(preset, headline):
    reclaim = 0 if headline else _NO_TITLE_SHIFT
    return preset.panel_top - reclaim, preset.panel_height + reclaim


def _caption_anchor(preset, position, display_aspect, headline):
    manual = _CAPTION_POSITION.get(str(position).lower())
    if manual is not None:
        return round(1920 * manual)
    if preset.layout == "fill":
        return _FILL_CAPTION_Y
    top, height = _panel_dimensions(preset, headline)
    aspect = _positive(display_aspect, _DEFAULT_DISPLAY_ASPECT)
    return round(min(_PANEL_CAPTION_MAX_Y, top + min(height, 1080 / aspect) + _PANEL_CAPTION_GAP))


def _write_ass(path, cues, headline, length, preset, settings, font_size, columns, *, display_aspect=_DEFAULT_DISPLAY_ASPECT):
    selected_accent = str(settings.get("accent") or preset.accent)
    accent = _ass_color(selected_accent.lstrip("#") if _HEX.fullmatch(selected_accent) else preset.accent)
    font_type = str(settings.get("font") or preset.font).lower()
    font = _CAPTION_FONTS.get(font_type, _CAPTION_FONTS[preset.font])
    box = settings.get("style") == "boxed"
    highlight = settings.get("highlight", True)
    y = _caption_anchor(preset, settings.get("position"), display_aspect, bool(headline))
    definitions = [
        "[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2",
        "ScaledBorderAndShadow: yes", "YCbCr Matrix: TV.709", "", "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, "
        "Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        _ass_style("Caption", font, font_size, "&H00FFFFFF", -1,
                   3 if box else 1, 13 if box else round(font_size * 0.08), 0 if box else 2),
        _ass_style("Title", "Noto Sans CJK KR", 82, "&H00FFFFFF", -1, 1, 4, 2),
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    if headline:
        lines, title_size = _title_render_rows(headline)
        title = _ass_text("\n".join(lines))
        if r"\N" in title:
            title = title.replace(r"\N", rf"\N{{\c{accent}}}", 1)
        else:
            title = rf"{{\c{accent}}}" + title
        boundary = f"\\clip(0,{_TITLE_TOP},1080,{_TITLE_BOTTOM})"
        anchor = (f"\\pos(520,{_TITLE_CENTER})" if preset.layout == "fill"
                  else f"\\an2\\pos(520,{_TITLE_PANEL_ANCHOR})")
        definitions.append(
            f"Dialogue: 0,0:00:00.00,{_ass_time(length)},Title,,0,0,0,,"
            f"{{{anchor}{boundary}\\fs{title_size}}}{title}"
        )

    def append(start, end, contents):
        if _ass_time(start) != _ass_time(end):
            definitions.append(
                f"Dialogue: 1,{_ass_time(start)},{_ass_time(end)},Caption,,0,0,0,,{{\\pos(520,{y})}}{contents}"
            )

    for cue in cues:
        for start, end, active in _caption_events(cue, highlight):
            append(start, end, _ass_caption_rows(cue, active, columns, accent))
    path.write_text("\n".join(definitions) + "\n", encoding="utf-8")


def _write_srt(path, cues):
    captions = [
        f"{index}\n{_srt_time(cue.start)} --> {_srt_time(cue.end)}\n{cue.text}\n"
        for index, cue in enumerate(cues, 1)
    ]
    path.write_text("\n".join(captions), encoding="utf-8")


def _filter_graph(media, preset, width, subtitle_name, headline, focus):
    height = width * 16 // 9
    source = (f"[0:{media['video_index']}]setpts=PTS-STARTPTS,fps=30:start_time=0,"
              "scale='max(2,trunc(iw*if(gt(sar,0),sar,1)/2)*2)':ih,setsar=1")
    if preset.layout == "fill":
        x, y = focus or (0.5, 0.45)
        crop_x = f"max(0,min(iw-ow,iw*{x:.4f}-ow/2))"
        crop_y = f"max(0,min(ih-oh,ih*{y:.4f}-oh*0.43))"
        scale_fill = (f"scale={width}:{height}:force_original_aspect_ratio=increase:force_divisible_by=2,"
                      f"crop={width}:{height}:x='{crop_x}':y='{crop_y}',setsar=1")
        title_height = math.ceil(height * _TITLE_BOTTOM / 1920)
        head_backdrop = f",drawbox=y=0:h={title_height}:c=black@0.43:t=fill" if headline else ""
        filters = [f"{source},{scale_fill}{head_backdrop}[stage]"]
    else:
        anchor, box_height = _panel_dimensions(preset, bool(headline))
        panel_top = round(anchor * height / 1920 / 2) * 2
        panel_bottom = round((anchor + box_height) * height / 1920 / 2) * 2
        panel_height = panel_bottom - panel_top
        panel = f"scale={width}:{panel_height}:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1[panel]"
        if preset.layout == "blur-panel":
            backdrop = ("scale=108:192:force_original_aspect_ratio=increase:force_divisible_by=2,"
                        f"crop=108:192,gblur=sigma=11,scale={width}:{height},setsar=1,"
                        f"drawbox=c=0x{preset.background}@0.72:t=fill,"
                        f"crop={width}:{panel_height}:0:{panel_top},"
                        f"pad={width}:{height}:0:{panel_top}:color=0x{preset.background}")
            filters = [f"{source},split=2[base_source][panel_source]",
                       f"[base_source]{backdrop}[base]",
                       f"[panel_source]{panel}"]
        else:
            filters = [f"color=c=0x{preset.background}:s={width}x{height}:r=30[base]", f"{source},{panel}"]
        filters.append(f"[base][panel]overlay=x=(W-w)/2:y={panel_top}:shortest=1:eof_action=endall[stage]")
    if subtitle_name:
        filters.append(f"[stage]ass=filename={subtitle_name}[styled]")
    else:
        filters.append("[stage]null[styled]")
    return ";".join(filters)


def _render(source, working, filename, start, end, graph, media, report, music=None):
    length = max(1 / 30, end - start)
    ffmpeg = _program("ffmpeg")
    inputs = [
        ffmpeg, "-v", "error", "-nostdin", "-y", "-ss", f"{start:.6f}", *_FFMPEG_INPUT,
        "-i", str(source),
    ]
    if music:
        from background_music import music_filter

        inputs.extend(["-stream_loop", "-1", "-protocol_whitelist", "file", "-f", "wav", "-i", "background.wav"])
        graph = f"{graph};{music_filter(music, media['audio_index'], length)}"
    command = [
        *inputs, "-filter_complex_threads", "1", "-filter_complex", graph,
        "-map", "[styled]", "-t", f"{length:.6f}", "-c:v", "libx264", "-threads:v", "3",
        "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-map_metadata", "-1", "-map_chapters", "-1",
    ]
    if music or media["has_audio"]:
        audio = "[mixed]" if music else f"0:{media['audio_index']}?"
        command.extend(["-map", audio, "-c:a", "aac", "-b:a", "128k", "-ac", "2"])
    command.extend(["-progress", "pipe:1", "-nostats", filename])

    with tempfile.TemporaryFile(mode="w+b") as errors:
        with subprocess.Popen(command, cwd=working, stdout=subprocess.PIPE, stderr=errors, text=True) as process:
            for line in process.stdout:
                key, _, value = line.strip().partition("=")
                if key == "out_time_us" and value.isdigit():
                    report(min(0.98, int(value) / 1_000_000 / length))
            returncode = process.wait()
        if returncode or not (working / filename).is_file() or (working / filename).stat().st_size < 1024:
            errors.seek(0)
            detail = errors.read(1400).decode("utf-8", errors="replace").strip()
            raise PipelineError(f"영상 렌더링에 실패했습니다. {detail}")

    poster = filename.replace(".mp4", ".jpg")
    try:
        result = subprocess.run([
            ffmpeg, "-v", "error", "-nostdin", "-y", *_FFMPEG_INPUT, "-ss", f"{min(length * 0.26, 1.4):.6f}",
            "-i", filename, "-frames:v", "1", "-vf", "scale=360:-2", "-threads", "1", "-q:v", "3", poster,
        ], cwd=working, capture_output=True, timeout=30)
    except subprocess.TimeoutExpired:
        return None
    if result.returncode or not (working / poster).is_file():
        return None
    return poster


def _analyze_windows(source, media, count, preset, captions, transcript, language, asr_profile, glossary, target_length,
                     duration_range, progress, warnings, transcript_resolver=None):
    progress("transcribe", 12)
    asr_unavailable = False
    transcript_result = None
    if transcript is not None:
        try:
            segments = _speech_segments(transcript, media["duration"])
        except (OSError, ValueError, TypeError) as exception:
            raise PipelineError("자막 파일을 읽을 수 없습니다.") from exception
        if not segments:
            warnings.append("자막 파일에서 영상 범위 안의 문장을 찾지 못했습니다.")
    elif media["has_audio"] and transcript_resolver is not None:
        from transcript_store import speech_from_transcript

        transcript_result = transcript_resolver(source, media)
        transcript_document = transcript_result.get("document")
        segments = _speech_segments(speech_from_transcript(transcript_document), media["duration"]) if transcript_document else []
        status = transcript_result.get("status")
        asr_unavailable = not segments and status in {"failed", "interrupted", "cancelled"}
        if status in {"partial", "cancelled", "interrupted"}:
            warnings.append("전사를 마친 구간은 유지했습니다. 미완료 구간을 확인하고 필요한 경우 다시 인식해 주세요.")
        if status == "cancelled":
            return segments, [], "transcript-cancelled", transcript_result
    elif media["has_audio"]:
        try:
            from asr import transcribe

            segments = _speech_segments(transcribe(source, language=None if language == "auto" else language,
                                                    profile=asr_profile, glossary=glossary),
                                        media["duration"])
        except (ImportError, RuntimeError, OSError):
            segments = []
            asr_unavailable = True
    else:
        segments = []
    if captions and not segments and not asr_unavailable:
        warnings.append("인식된 문장이 없어 음성 자막 없이 내보냈습니다.")

    progress("select", 31)
    activity = []
    boundaries = []
    selection = "speech" if segments else "uniform"
    prefer_motion = preset in {"sports", "gaming"}
    try:
        from media_analysis import analyze_activity

        analysis = analyze_activity(source, media["duration"], has_audio=media["has_audio"],
                                    prefer_motion=prefer_motion or not media["has_audio"])
        activity = analysis["points"]
        boundaries = analysis.get("boundaries", [])
        if not segments and (activity or boundaries):
            selection = analysis["method"]
    except (ImportError, RuntimeError, OSError, subprocess.SubprocessError):
        pass
    if asr_unavailable:
        warnings.append("음성 인식 모델을 사용할 수 없어 " + (
            "음량과 장면 변화를 기준으로 구간을 골랐습니다." if activity
            else "원본 타임라인에서 구간을 나누어 골랐습니다."
        ))
    if duration_range is not None:
        minimum, maximum = duration_range
        windows = _select_range_windows(media, count, minimum, maximum, segments, activity, boundaries)
        if len(windows) < count:
            warnings.append(f"요청한 {count}개 중 {minimum:g}~{maximum:g}초 범위의 겹치지 않는 구간 {len(windows)}개를 만들었습니다.")
    else:
        windows = _select_windows(media, count, target_length, segments, activity, boundaries)
        if any(end - start < target_length * 0.77 for start, end in windows):
            warnings.append("원본 길이에 맞춰 쇼츠 길이를 조정했습니다.")
        if any(previous[1] - current[0] > 0.02 for previous, current in zip(windows, windows[1:])):
            warnings.append("원본이 짧아 일부 쇼츠의 영상 구간이 겹칩니다.")
    return segments, windows, selection, transcript_result


def _approved_clips(clips, count, length):
    if not isinstance(clips, (list, tuple)) or len(clips) > count:
        raise PipelineError("검수한 쇼츠 목록을 확인해 주세요.")
    result = []
    for clip in clips:
        if not isinstance(clip, dict):
            raise PipelineError("검수한 쇼츠 형식을 확인해 주세요.")
        start, end = _finite(clip.get("start")), _finite(clip.get("end"))
        if start is None or end is None or not 0 <= start < end <= length + 1e-6:
            raise PipelineError("검수한 쇼츠의 시작과 종료 시간을 확인해 주세요.")
        if not isinstance(clip.get("cues"), (list, tuple)):
            raise PipelineError("검수한 쇼츠의 자막을 확인해 주세요.")
        result.append({**clip, "start": start, "end": end})
    return result


def run_pipeline(source, output_dir, *, count, preset, captions=True, duration=35, duration_min=None,
                 duration_max=None, on_progress=None,
                 transcript=None, caption_settings=None, language=None, headline=None, resolution=None,
                 caption_style=None, prepare_only=False, approved_clips=None, asr_profile="standard", glossary=None,
                 backgroundMusic=None, headline_mode=None, transcript_resolver=None, headline_provider=False):
    """Prepare caption drafts, render reviewed snapshots, or render an automatic job."""
    if prepare_only and approved_clips is not None:
        raise PipelineError("초안 준비와 검수본 내보내기를 한 번에 실행할 수 없습니다.")
    if not isinstance(count, int) or isinstance(count, bool) or not 0 <= count <= 20:
        raise PipelineError("쇼츠 개수를 0~20개 사이의 정수로 입력해 주세요.")
    if preset not in PRESETS:
        raise PipelineError("사용 가능한 쇼츠 포맷을 선택해 주세요.")
    target_length = _positive(duration)
    has_range = duration_min is not None or duration_max is not None
    minimum, maximum = _positive(duration_min), _positive(duration_max)
    if has_range and not (5 <= minimum <= maximum <= 90 and minimum.is_integer() and maximum.is_integer()):
        raise PipelineError("클립 길이는 5~90초 사이의 정수로 입력하고 최소 길이는 최대 길이 이하로 설정해 주세요.")
    if not has_range and not 5 <= target_length <= 120:
        raise PipelineError("쇼츠 목표 길이는 5초에서 120초 사이로 선택해 주세요.")
    settings = caption_settings or caption_style or {}
    music = None
    if isinstance(backgroundMusic, dict) and backgroundMusic.get("enabled") is True:
        from background_music import TRACKS

        track = backgroundMusic.get("track", "calm-keys")
        mode = backgroundMusic.get("mode", "auto")
        volume = _finite(backgroundMusic.get("volume", 18))
        if not isinstance(track, str) or track not in TRACKS or mode not in ("auto", "manual") or volume is None or not 0 <= volume <= 100:
            raise PipelineError("배경음악, 음량 모드, 음량을 확인해 주세요.")
        if volume:
            music = {"track": track, "mode": mode, "volume": volume}
    width = resolution or 1080
    if width not in (720, 1080):
        raise PipelineError("720p 또는 1080p 해상도를 선택해 주세요.")
    source = Path(source).resolve()
    output_dir = Path(output_dir).resolve()
    progress = on_progress or (lambda _stage, _percent: None)
    warnings = []

    if not count:
        progress("done", 100)
        return {"clips": [], "warnings": warnings, "source": None, "selection": "skipped", "captions": False}

    progress("probe", 3)
    media = probe_media(source)
    if approved_clips is None and has_range and media["duration"] + 1e-7 < minimum:
        warnings.append(f"원본이 최소 길이인 {minimum:g}초보다 짧아 조건에 맞는 쇼츠를 만들 수 없습니다.")
        progress("done", 100)
        return {"clips": [], "warnings": warnings, "source": media, "selection": "uniform", "captions": False}
    if approved_clips is None and not has_range and count > media["frame_count"]:
        raise PipelineError(f"이 영상은 최대 {media['frame_count']}개의 서로 다른 쇼츠를 만들 수 있습니다.")
    transcript_result = None
    if approved_clips is None:
        segments, windows, selection, transcript_result = _analyze_windows(
            source, media, count, preset, captions, transcript, language, asr_profile, glossary, target_length,
            (minimum, maximum) if has_range else None, progress, warnings, transcript_resolver,
        )
        approved = None
    else:
        approved = _approved_clips(approved_clips, count, media["duration"])
        windows = [(item["start"], item["end"]) for item in approved]
        segments, selection = [], "reviewed"
    render_preset = PRESETS[preset]
    headlines_enabled = settings.get("show_headline", settings.get("show_title", True))
    supplied_headline = _clean_text(headline or settings.get("title"))[:110]
    mode = headline_mode or ("disabled" if not headlines_enabled else "manual" if supplied_headline else "automatic")
    if mode not in {"automatic", "manual", "none", "disabled"}:
        raise PipelineError("제목 표시 방식을 확인해 주세요.")
    provider = None
    if prepare_only and headline_provider is True and mode == "automatic":
        from headline_provider import HeadlineProvider

        provider = HeadlineProvider()
    transcript_ref = ({key: transcript_result[key] for key in ("id", "status", "sourceId", "sourceRevision", "transcriptRevision")}
                      if transcript_result else None)
    if transcript_ref:
        recognition_windows = transcript_result.get("windows", [])
        runtime = [item["provenance"] for item in recognition_windows if item.get("provenance") and
                   item["status"] in {"succeeded", "no-speech"}]
        transcript_ref.update(totalWindows=len(recognition_windows), completedWindows=sum(
            item["status"] in {"succeeded", "no-speech"} for item in recognition_windows),
            models=list(dict.fromkeys((item.get("model"), item.get("device"), item.get("computeType")) for item in runtime)))
    transcript_revision = transcript_ref["transcriptRevision"] if transcript_ref and transcript_ref["transcriptRevision"] else None
    font_size = _CAPTION_SIZES.get(str(settings.get("size")), _CAPTION_SIZES["medium"])
    columns = math.floor(795 / (font_size * 0.55))
    planned = []
    for index, (start, end) in enumerate(windows, 1):
        fallback_name = f"{render_preset.label} 하이라이트 {index:02d}"
        draft_cues = None
        if approved is not None:
            item = approved[index - 1]
            title = _clean_text(item.get("title"))[:110] or fallback_name
            headline_text = _clean_text(item.get("headline", title))[:110]
            printed_headline = headline_text if headlines_enabled else ""
            cues = approved_caption_cues(item["cues"], end - start, columns) if captions else []
            headline_state = item.get("headlineState") or {"mode": "manual" if printed_headline else "none", "text": printed_headline,
                                                          "evidenceStatus": "legacy-unverified"}
        else:
            cues = _clip_cues(segments, start, end, columns) if captions or provider else []
            if prepare_only:
                draft_cues = _review_cues(cues, glossary=glossary, use_context=transcript is None)
            if mode == "automatic":
                surface = {word["id"]: word["text"] for cue in draft_cues or [] for word in cue["words"]}
                title_rows = [(left, right, _caption_text([word._replace(text=surface.get(word.id, word.text)) for word in words])
                               if words and any(surface.get(word.id, word.text) != word.text for word in words) else text, words)
                              for left, right, text, words in segments]
                headline_state = select_headline(title_rows, start, end, transcript_revision=transcript_revision,
                                                 has_audio=media["has_audio"], failed=(transcript_ref or {}).get("status") == "failed",
                                                 provider=provider)
            else:
                headline_state = {"mode": mode, "text": supplied_headline if mode == "manual" else "", "reasonCode":
                                  "disabled-by-user" if mode == "disabled" else "user-cleared" if mode == "none" else None,
                                  "headlineRevision": 1, "clipRevision": 1, "transcriptRevision": transcript_revision,
                                  "policyVersion": _TITLE_POLICY_VERSION, "stale": False, "evidence": None}
            printed_headline = headline_state["text"]
            title = printed_headline or fallback_name
        planned.append((start, end, title, printed_headline, cues, draft_cues, headline_state))
    if captions and segments and not any(item[4] for item in planned):
        warnings.append("선택한 영상 구간에 표시할 자막이 없습니다.")

    if prepare_only:
        drafts = [{"id": f"clip-{index:02d}", "start": start, "end": end, "duration": end - start,
                   "title": title, "displayName": f"{render_preset.label} 하이라이트 {index:02d}",
                   "headline": printed, "headlineState": headline_state, "reviewed": False,
                   "clipRevision": 1, "usesTranscriptRevision": transcript_revision, "cues": draft_cues or []}
                  for index, (start, end, title, printed, _, draft_cues, headline_state) in enumerate(planned, 1)]
        progress("done", 100)
        return {"clips": drafts, "warnings": warnings, "source": media, "selection": selection,
                "captions": any(item["cues"] for item in drafts), "transcript": transcript_ref}

    output_dir.mkdir(parents=True, exist_ok=True)
    clips = []
    progress("render", 38)
    with tempfile.TemporaryDirectory(prefix=".render-", dir=output_dir) as folder:
        working = Path(folder)
        if music and planned:
            from background_music import write_loop

            write_loop(working / "background.wav", music["track"])
        for index, (start, end, title, printed_headline, cues, _, headline_state) in enumerate(planned, 1):
            stem = f"clip-{index:02d}"
            filename = f"{stem}.mp4"
            subtitle = f"{stem}.srt" if cues else None
            if subtitle:
                _write_srt(working / subtitle, cues)
            style_file = f"{stem}.ass" if cues or printed_headline else None
            if style_file:
                _write_ass(working / style_file, cues, printed_headline, end - start, render_preset, settings,
                           font_size, columns, display_aspect=media.get("display_aspect", _DEFAULT_DISPLAY_ASPECT))
            focus = None
            if render_preset.layout == "fill" and settings.get("auto_reframe", True):
                try:
                    from media_analysis import detect_reframe

                    focus = detect_reframe(source, start, end - start)
                except (ImportError, RuntimeError, OSError, subprocess.SubprocessError):
                    pass
            graph = _filter_graph(media, render_preset, width, style_file, printed_headline, focus)

            def report(fraction):
                progress("render", min(97, 38 + round(59 * (index - 1 + fraction) / len(windows))))

            thumbnail = _render(source, working, filename, start, end, graph, media, report, music)
            clips.append({
                "filename": filename, "thumbnail": thumbnail, "subtitle": subtitle, "title": title,
                "headlineState": headline_state,
                "start": round(start, 3), "end": round(end, 3), "duration": round(end - start, 3),
                "width": width, "height": width * 16 // 9,
            })

        for clip in clips:
            for item in (clip["filename"], clip["thumbnail"], clip["subtitle"]):
                if item:
                    (working / item).replace(output_dir / item)
    progress("done", 100)
    return {"clips": clips, "warnings": warnings, "source": media, "selection": selection,
            "captions": any(clip["subtitle"] for clip in clips), "transcript": transcript_ref}
