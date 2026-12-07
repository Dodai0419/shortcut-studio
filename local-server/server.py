"""Single-machine upload, rendering queue, and video delivery for Framecut."""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import math
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import uuid
import zipfile
from concurrent.futures import ThreadPoolExecutor
from http import HTTPStatus
from http.cookies import CookieError, SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

from youtube import download_youtube, youtube_url
from transcript_store import TranscriptError, TranscriptStore, source_fingerprint

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
JOB_ROOT = Path(os.environ.get("SHORTS_JOB_DIR", ROOT / ".jobs")).resolve()
MAX_UPLOAD = 2 * 1024**3
BUFFER_SIZE = 1024 * 1024
PRESETS = {"lecture", "review", "sports", "creator", "interview", "gaming", "brand"}
VIDEO_TYPES = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"}
FILE_TYPES = {".mp4", ".jpg", ".jpeg", ".png", ".webp", ".srt", ".vtt"}
JOB_PATH = re.compile(r"/api/jobs/([a-f0-9]{32})(?:/(download|files/[^/]+|review|source|headline))?/?$")
TRANSCRIPT_PATH = re.compile(r"/api/transcripts/([a-f0-9]{32})(?:/(retry|cancel|align))?/?$")
INTERRUPTED = "서버가 다시 시작되어 작업이 중단됐습니다. 다시 생성해 주세요."
STAGES = {"probe": "analyzing", "transcribe": "transcribing", "select": "analyzing", "render": "rendering"}


class JobError(ValueError):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def choices(query, key, default, accepted):
    value = query.get(key, [default])[0]
    if value not in accepted:
        raise JobError("지원하는 설정값을 선택해 주세요.")
    return value


def number(query, key, default, low, high, message):
    try:
        value = int(query.get(key, [str(default)])[0])
    except ValueError as error:
        raise JobError(message) from error
    if not low <= value <= high:
        raise JobError(message)
    return value


def duration_settings(query):
    has_minimum, has_maximum = "duration_min" in query, "duration_max" in query
    if not has_minimum and not has_maximum:
        return {"duration": number(query, "duration", 35, 10, 90, "클립 길이를 10~90초 사이로 선택해 주세요.")}
    if not (has_minimum and has_maximum):
        raise JobError("최소 길이와 최대 길이를 모두 입력해 주세요.")
    minimum = number(query, "duration_min", 20, 5, 90, "최소 길이를 5~90초 사이로 입력해 주세요.")
    maximum = number(query, "duration_max", 35, 5, 90, "최대 길이를 5~90초 사이로 입력해 주세요.")
    if minimum > maximum:
        raise JobError("최소 길이는 최대 길이 이하로 설정해 주세요.")
    return {"duration_min": minimum, "duration_max": maximum}


def selection_settings(config):
    return {key: config[key] for key in ("count", "preset", "duration_min", "duration_max", "backgroundMusic") if key in config}


def parse_settings(query):
    name = query.get("name", ["영상.mp4"])[0].replace("\\", "/").rsplit("/", 1)[-1][:240]
    extension = Path(name).suffix.lower()
    if extension not in VIDEO_TYPES:
        raise JobError("MP4, MOV, M4V, MKV, WebM 또는 AVI 영상을 선택해 주세요.", 415)
    accent = query.get("accent", [""])[0]
    if accent and not re.fullmatch(r"#[a-fA-F0-9]{6}", accent):
        raise JobError("자막 색상은 6자리 HEX 값으로 지정해 주세요.")
    language = choices(query, "language", "auto", {"auto", "ko", "en", "ja", "zh"})
    appearance = choices(query, "caption_style", "outline", {"outline", "boxed"})
    headline = " ".join(query.get("headline", [""])[0].split())[:110]
    headline_mode = choices(query, "headline_mode", "legacy", {"legacy", "automatic", "manual", "none", "disabled"})
    headline_provider = choices(query, "headline_provider", "false", {"true", "false"}) == "true"
    glossary = query.get("glossary", [""])[0].strip()
    if len(glossary) > 700:
        raise JobError("확인할 이름이나 용어는 700자 이내로 입력해 주세요.")
    return name, extension, {
        "preset": choices(query, "preset", "lecture", PRESETS),
        "count": number(query, "count", 3, 0, 20, "쇼츠 개수를 0~20개 사이로 입력해 주세요."),
        **duration_settings(query),
        "captions": choices(query, "captions", "true", {"true", "false"}) == "true",
        "headline": headline or None,
        "headline_mode": None if headline_mode == "legacy" else headline_mode,
        "headline_provider": headline_provider,
        "language": None if language == "auto" else language,
        "asr_profile": choices(query, "asr_profile", "standard", {"standard", "quality"}),
        "glossary": glossary or None,
        "resolution": int(choices(query, "resolution", "1080", {"720", "1080"})),
        "backgroundMusic": {
            "enabled": choices(query, "bgm_enabled", "false", {"true", "false"}) == "true",
            "track": choices(query, "bgm_track", "calm-keys", {"calm-keys", "soft-pulse"}),
            "mode": choices(query, "bgm_mode", "auto", {"auto", "manual"}),
            "volume": number(query, "bgm_volume", 18, 0, 100, "배경음악 음량은 0~100 사이로 입력해 주세요."),
        },
        "caption_settings": {
            **({"accent": accent} if accent else {}),
            "position": choices(query, "caption_position", "auto", {"auto", "upper", "center", "lower", "top", "middle", "bottom"}),
            "font": choices(query, "caption_font", "sans", {"sans", "serif", "mono"}),
            "size": choices(query, "caption_size", "medium", {"small", "medium", "large"}),
            "highlight": choices(query, "caption_highlight", "true", {"true", "false"}) == "true",
            **({"style": "boxed"} if appearance == "boxed" else {}),
        },
    }


def is_video_header(header: bytes) -> bool:
    return (
        header[4:8] in {b"ftyp", b"moov", b"mdat", b"wide", b"free", b"skip", b"pnot"}
        or header.startswith(b"\x1a\x45\xdf\xa3")
        or (header.startswith(b"RIFF") and header[8:12] == b"AVI ")
    )


def write_json(path, data):
    temporary = path.with_suffix(".pending")
    temporary.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    temporary.replace(path)


def _cue_signature(cues):
    return hashlib.sha256(json.dumps([(item["id"], round(item["start"], 3), round(item["end"], 3),
                                       " ".join(item["text"].split())) for item in cues],
                                     ensure_ascii=False, separators=(",", ":")).encode("utf-8")).hexdigest()


def _draft_headline(clip, cues, provider=None):
    from pipeline import _speech_segments, select_headline

    offset = clip["start"]
    source_cues = [{**cue, "start": offset + cue["start"], "end": offset + cue["end"],
                    "words": [{**word, "start": offset + word["start"], "end": offset + word["end"]}
                              for word in cue.get("words", []) if word.get("start") is not None and word.get("end") is not None]}
                   for cue in cues]
    segments = _speech_segments(source_cues, clip["end"])
    proposal = select_headline(segments, clip["start"], clip["end"], transcript_revision=clip.get("usesTranscriptRevision"),
                               provider=provider)
    proposal["headlineRevision"] = (clip.get("headlineState") or {}).get("headlineRevision", 0) + 1
    proposal["clipRevision"] = clip.get("clipRevision", 1)
    proposal["captionRevision"] = 1 + int(_cue_signature(cues) != _cue_signature(clip["cues"]))
    return proposal


def approved_clips(proposed, draft, *, propose_title=False, provider=None, read_headline_proposal=None):
    if not isinstance(proposed, list) or len(proposed) != len(draft):
        raise JobError("검수할 쇼츠 목록이 바뀌었습니다. 작업을 다시 열어 주세요.")
    result = []
    for incoming, original in zip(proposed, draft):
        if not isinstance(incoming, dict) or incoming.get("id") != original["id"] or incoming.get("reviewed") is not True:
            raise JobError("모든 쇼츠의 자막을 확인한 뒤 승인해 주세요.")
        title = incoming.get("title")
        if not isinstance(title, str) or len(title) > 110:
            raise JobError("제목은 최대 110자까지 입력해 주세요.")
        cues = incoming.get("cues")
        if not isinstance(cues, list) or len(cues) > 500:
            raise JobError("쇼츠마다 자막을 최대 500개까지 검수할 수 있습니다.")
        if not cues and original["cues"] and incoming.get("allow_empty") is not True:
            raise JobError("자막 없이 내보낼 쇼츠를 다시 확인해 주세요.")
        duration = original["end"] - original["start"]
        before = {cue["id"]: cue for cue in original["cues"]}
        normalized, seen = [], set()
        previous = 0.0
        for cue in cues:
            if not isinstance(cue, dict):
                raise JobError("자막 구간을 확인해 주세요.")
            cue_id = cue.get("id")
            if not isinstance(cue_id, str) or not cue_id or len(cue_id) > 100 or cue_id in seen:
                raise JobError("자막 구간을 확인해 주세요.")
            seen.add(cue_id)
            start, end = cue.get("start"), cue.get("end")
            if any(type(value) not in {int, float} or not math.isfinite(value) for value in (start, end)):
                raise JobError("자막 시간을 숫자로 입력해 주세요.")
            start, end = round(start, 3), round(end, 3)
            if start < previous or end - start < .033 - 1e-9 or end > duration + .000501:
                raise JobError("자막 시간을 쇼츠 범위 안에서 겹치지 않게 설정해 주세요.")
            previous = min(end, duration)
            text = cue.get("text")
            if not isinstance(text, str) or len(text) > 240 or any(ord(char) < 32 and char not in "\n\r\t" for char in text):
                raise JobError("자막 문구는 240자 이내로 입력해 주세요.")
            lines = [" ".join(line.split()) for line in text.replace("\r\n", "\n").replace("\r", "\n").strip().split("\n")]
            if len(lines) > 2 or not all(lines):
                raise JobError("자막마다 빈 줄 없이 한 줄 또는 두 줄을 입력해 주세요.")
            text = "\n".join(lines)
            clean = {"id": cue_id, "start": start, "end": previous, "text": text, "timing": "manual", "words": []}
            base = before.get(cue_id)
            if base and (start, end, text) == (round(base["start"], 3), round(base["end"], 3), base["text"]):
                clean.update(timing=base.get("timing", "estimated"), words=base.get("words", []))
            elif base and (start, end) == (round(base["start"], 3), round(base["end"], 3)):
                from transcript_store import _preserve_word_times

                evidence = [{**word, "sourceStart": word.get("start"), "sourceEnd": word.get("end"),
                             "alignmentState": word.get("timing", "estimated")} for word in base.get("words", [])]
                kept = _preserve_word_times(evidence, text, original.get("usesTranscriptRevision") or 0)
                clean["words"] = [{**word, "start": word["sourceStart"], "end": word["sourceEnd"],
                                   "timing": word["alignmentState"]} for word in kept]
            normalized.append(clean)
        title = " ".join(title.split())
        original_state = original.get("headlineState")
        if original_state:
            mode = incoming.get("headlineMode") or (original_state["mode"] if title in {original["title"], original_state["text"]}
                                                    else "manual" if title else "none")
            if mode not in ("automatic", "manual", "none", "disabled"):
                raise JobError("제목 표시 방식을 확인해 주세요.")
            signature = _cue_signature(normalized)
            changed = signature != _cue_signature(original["cues"])
            if propose_title:
                new_state = _draft_headline(original, normalized, provider)
                new_state["signature"] = signature
            elif mode == "automatic" and (changed or incoming.get("headlineRefresh")):
                proposal_id = incoming.get("headlineProposalId")
                if proposal_id is None:
                    new_state = _draft_headline(original, normalized)
                else:
                    new_state = read_headline_proposal(original["id"], proposal_id) if read_headline_proposal else None
                    if not new_state or new_state.get("signature") != signature:
                        raise JobError("제목 제안이 바뀌었습니다. 현재 자막으로 다시 제안해 주세요.", 409)
                if incoming.get("headlineRefresh") != signature or title != new_state["text"]:
                    raise JobError("자막이 바뀌었습니다. 현재 자막으로 제목을 다시 제안하거나 직접 입력해 주세요.", 409)
            elif mode == "automatic":
                new_state = original_state
            else:
                new_state = {**original_state, "mode": mode, "text": title if mode == "manual" else "",
                             "reasonCode": "disabled-by-user" if mode == "disabled" else "user-cleared" if mode == "none" else None,
                             "evidence": None if mode != "manual" or title != original_state["text"] else original_state.get("evidence"),
                             "captionRevision": 1 + int(changed), "stale": False,
                             "headlineRevision": original_state.get("headlineRevision", 0) + int(mode != original_state["mode"] or
                                                                                                title != original_state["text"])}
                for key in ("method", "provider", "proposalId", "signature"):
                    new_state.pop(key, None)
            headline = new_state["text"]
            title = headline or original.get("displayName") or (original["title"] if not original.get("headline") else "")
            result.append({**original, "title": title, "headline": headline, "headlineState": new_state,
                           "reviewed": True, "cues": normalized})
        else:
            headline = original.get("headline", title) if title == original["title"] else title
            result.append({**original, "title": title, "headline": headline, "reviewed": True, "cues": normalized})
    return result


def add_review_waveforms(source, clips):
    try:
        import numpy as np
        from asr import audio_samples
    except ImportError:
        return
    for clip in clips:
        try:
            waveform = np.abs(audio_samples(source, clip["start"], clip["end"] - clip["start"]))
        except (OSError, ValueError, subprocess.SubprocessError):
            continue
        if waveform.size >= 96:
            blocks = waveform[:waveform.size // 96 * 96].reshape(96, -1)
            peaks = np.max(blocks, axis=1)
            if np.max(peaks) > 0:
                clip["waveform"] = np.round(peaks / np.max(peaks), 3).tolist()


def add_term_suggestions(source, draft, config):
    from asr import AsrUnavailable, suggest_term_corrections

    remaining = 3
    for clip in draft["clips"]:
        if not remaining:
            break
        offset = clip["start"]
        cue_transcript = []
        for cue in clip["cues"]:
            words = [{"text": word["text"], "start": offset + word["start"], "end": offset + word["end"],
                      "confidence": word.get("confidence")}
                     for word in cue.get("words", []) if word.get("start") is not None and word.get("end") is not None]
            if words:
                cue_transcript.append({"words": words})
        if not cue_transcript:
            continue
        try:
            result = suggest_term_corrections(source, cue_transcript, clip_start=offset, clip_end=clip["end"],
                                              glossary=config["glossary"], language=config.get("language"),
                                              max_windows=remaining)
        except AsrUnavailable:
            logging.warning("Optional glossary verification could not be run", exc_info=True)
            draft["warnings"].append("추가 용어 인식을 실행하지 못했습니다. 기본 자막을 원음과 비교해 주세요.")
            break
        remaining -= min(remaining, max(0, result["attempted_windows"]))
        for suggestion in result["suggestions"]:
            start, end = suggestion["start"] - offset, suggestion["end"] - offset
            overlap = lambda cue: min(cue["end"], end) - max(cue["start"], start)
            closest = max(clip["cues"], key=overlap)
            if overlap(closest) > 0:
                closest.setdefault("suggestions", []).append(suggestion)


class Jobs:
    def __init__(self):
        JOB_ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.lock = threading.Lock()
        self.archive_lock = threading.Lock()
        self.capacity = threading.BoundedSemaphore(8)
        self.worker = ThreadPoolExecutor(max_workers=1, thread_name_prefix="render")
        self.transcripts = TranscriptStore(JOB_ROOT / ".transcripts")
        for file in JOB_ROOT.glob("*/job.json"):
            try:
                state = self.read(file.parent.name)
                if state and state["status"] in {"queued", "processing"}:
                    if (file.parent / "draft.json").is_file():
                        self.update(file.parent.name, status="review", stage="review", progress=100, error=INTERRUPTED)
                    else:
                        self.update(file.parent.name, status="failed", stage="failed", error=INTERRUPTED)
                        self.clear_source(file.parent)
            except (OSError, ValueError):
                logging.warning("Could not recover %s", file.parent.name)

    def read(self, job_id):
        try:
            return json.loads((JOB_ROOT / job_id / "job.json").read_text(encoding="utf-8"))
        except FileNotFoundError:
            return None

    def update(self, job_id, **fields):
        with self.lock:
            return self.update_locked(job_id, **fields)

    def update_locked(self, job_id, **fields):
        state = self.read(job_id) or {"id": job_id, "clips": [], "warnings": []}
        state.update(fields)
        write_json(JOB_ROOT / job_id / "job.json", state)
        return state

    @staticmethod
    def clear_source(folder):
        for upload in folder.glob("source.*"):
            upload.unlink(missing_ok=True)
        shutil.rmtree(folder / "import", ignore_errors=True)

    def read_draft(self, job_id):
        try:
            return json.loads((JOB_ROOT / job_id / "draft.json").read_text(encoding="utf-8"))
        except FileNotFoundError:
            raise JobError("자막 초안을 찾을 수 없습니다.", 404) from None

    def read_headline_proposal(self, job_id, draft_revision, clip_id, proposal_id):
        if (not re.fullmatch(r"clip-[0-9]{2}", clip_id) or not isinstance(proposal_id, str)
                or not re.fullmatch(r"[a-f0-9]{32}", proposal_id)):
            return None
        try:
            saved = json.loads((JOB_ROOT / job_id / f"{clip_id}-headline.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return None
        state = saved.get("state")
        if saved.get("draftRevision") == draft_revision and state and state.get("proposalId") == proposal_id:
            return state
        return None

    def transcript_source(self, owner, job_id):
        if not isinstance(job_id, str) or not re.fullmatch(r"[a-f0-9]{32}", job_id):
            raise JobError("원본 업로드 작업을 확인해 주세요.", 404)
        folder = (JOB_ROOT / job_id).resolve()
        if not folder.is_relative_to(JOB_ROOT):
            raise JobError("원본 업로드 작업을 확인해 주세요.", 404)
        try:
            marker = (folder / "transcript.owner").read_text(encoding="ascii")
        except FileNotFoundError:
            marker = ""
        if not owner or not marker or not secrets.compare_digest(marker, owner):
            raise JobError("원본을 올린 브라우저에서 다시 시도해 주세요.", 403)
        sources = list(folder.glob("source.*"))
        if not sources and (folder / "draft.json").is_file():
            sources = [folder / self.read_draft(job_id)["source_path"]]
        if len(sources) != 1 or not sources[0].resolve().is_relative_to(folder) or not sources[0].is_file():
            raise JobError("원본 영상이 연결되어 있어야 합니다. 같은 원본을 다시 올려 주세요.", 409)
        return sources[0].resolve()

    def begin_transcript(self, owner, job_id, source, media, config):
        from asr import recognition_cache_settings

        settings = recognition_cache_settings(profile=config.get("asr_profile", "standard"), language=config.get("language"),
                                              glossary=config.get("glossary"), audio_index=media.get("audio_index"))
        return self.transcripts.begin(owner, source, media, settings, job_id)

    def resolve_transcript(self, owner, job_id, source, media, config, reference):
        if reference:
            identifier, revision = reference
            self.transcripts.verify_source(owner, identifier, source, media.get("audio_index"), revision)
            return self.transcripts.view(owner, identifier, revision)
        from asr import transcribe_report

        transcript = self.begin_transcript(owner, job_id, source, media, config)
        identifier = transcript["id"]
        self.update(job_id, transcript={"id": identifier, "status": transcript["status"]})
        if self.transcripts.reserve(owner, identifier, job_id=job_id):
            return self.transcripts.run(owner, identifier, source, recognition=transcribe_report)
        return self.transcripts.view(owner, identifier)

    def queue_transcript(self, owner, identifier, job_id, source, retry=None):
        from asr import recognition_cache_settings, transcribe_report

        settings = self.transcripts.settings(owner, identifier)
        active = recognition_cache_settings(profile=settings["profile"], language=settings.get("language"),
                                            glossary=settings.get("glossary"), audio_index=settings.get("audioTrack"))
        if active != settings:
            raise JobError("인식 설정이 바뀌었습니다. 새 전사를 만들어 주세요.", 409)

        if not self.capacity.acquire(blocking=False):
            raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
        handed_off = False
        try:
            if self.transcripts.reserve(owner, identifier, job_id=job_id, retry=retry):
                self.worker.submit(self.run_transcript, owner, identifier, source, transcribe_report, retry)
                handed_off = True
            return self.transcripts.view(owner, identifier)
        finally:
            if not handed_off:
                self.capacity.release()

    def run_transcript(self, owner, identifier, source, recognize, retry):
        try:
            self.transcripts.run(owner, identifier, source, recognition=recognize, retry=retry)
        except (OSError, TranscriptError):
            logging.exception("Transcript run failed for %s", identifier)
        finally:
            self.capacity.release()

    def align_transcript(self, owner, identifier, source, payload):
        try:
            from aligner import align_approved_segments
        except ImportError:
            raise JobError("이 서버에 선택 구간 시간 정렬이 설정되지 않았습니다.", 503) from None
        if not os.environ.get("SHORTS_WHISPERX_KOREAN_MODEL"):
            raise JobError("한국어 시간 정렬 모델이 이 서버에 설정되지 않았습니다.", 503)
        expected = payload.get("expectedRevision")
        current = self.transcripts.view(owner, identifier)
        self.transcripts.verify_source(owner, identifier, source, current["source"]["selectedAudioTrack"], expected)
        if not self.capacity.acquire(blocking=False):
            raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
        handed_off = False
        try:
            task, segments = self.transcripts.begin_alignment(owner, identifier, expected, payload.get("segmentIds"))

            def execute():
                try:
                    try:
                        result = align_approved_segments(source, segments, source_revision=current["sourceRevision"],
                                                         transcript_revision=expected, audio_index=current["source"]["selectedAudioTrack"])
                    except (ImportError, ValueError, OSError, RuntimeError):
                        result = {"status": "failed", "error": "선택한 문단의 시간을 다시 맞추지 못했습니다."}
                    self.transcripts.finish_alignment(owner, identifier, task, result)
                finally:
                    self.capacity.release()

            self.worker.submit(execute)
            handed_off = True
            return self.transcripts.view(owner, identifier)
        finally:
            if not handed_off:
                self.capacity.release()

    def submit_approval(self, job_id, payload, owner=None):
        with self.lock:
            state = self.read(job_id)
            if not state or state["status"] != "review":
                raise JobError("현재 자막을 검수할 수 없는 작업입니다.", 409)
            draft = self.read_draft(job_id)
            if not isinstance(payload, dict) or payload.get("revision") != draft["revision"]:
                raise JobError("초안이 바뀌었습니다. 검수 화면을 다시 열어 주세요.", 409)
            confirmed = approved_clips(payload.get("clips"), draft["result"]["clips"], read_headline_proposal=lambda clip, proposal:
                                       self.read_headline_proposal(job_id, draft["revision"], clip, proposal))
            alignment = None
            if payload.get("alignment") is not None:
                from alignment_review import apply_review_alignment

                source = JOB_ROOT / job_id / draft["source_path"]
                with self.transcripts.lock:
                    alignment = apply_review_alignment(payload["alignment"], draft, confirmed,
                                                       store=self.transcripts, owner=owner, source=source)
            if not self.capacity.acquire(blocking=False):
                raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
            try:
                receipt = {"revision": secrets.token_hex(16), "draft": draft["revision"], "clips": confirmed}
                if alignment:
                    receipt["wordAlignment"] = alignment
                write_json(JOB_ROOT / job_id / f"approved-{receipt['revision']}.json", receipt)
                next_state = self.update_locked(job_id, status="queued", stage="queued", error=None, progress=0)
                self.worker.submit(self.render_approval, job_id, draft, receipt)
            except BaseException:
                self.capacity.release()
                self.update_locked(job_id, status="review", stage="review", progress=100)
                raise
        return next_state

    def render_approval(self, job_id, draft, receipt):
        folder = JOB_ROOT / job_id

        def progress(stage, percent):
            self.update(job_id, stage=STAGES.get(stage, stage), progress=min(int(percent), 99))

        try:
            from pipeline import run_pipeline

            source = folder / draft["source_path"]
            self.update(job_id, status="processing", stage="rendering", progress=1)
            result = run_pipeline(source, folder / "files", on_progress=progress,
                                  approved_clips=receipt["clips"], **draft["settings"])
            if isinstance(result.get("source"), dict):
                result["source"].pop("path", None)
            result["transcript"] = draft["result"].get("transcript")
            if receipt.get("wordAlignment"):
                result["wordAlignment"] = receipt["wordAlignment"]
            self.update(job_id, **result, reviewed=True, approved_revision=receipt["revision"],
                        status="completed", stage="done", progress=100)
            try:
                self.clear_source(folder)
            except OSError:
                logging.exception("Working source cleanup failed for %s", job_id)
        except Exception as error:
            logging.exception("Reviewed render failed for %s", job_id)
            message = str(error) if re.search(r"[가-힣]", str(error)) else "영상 출력이 중단됐습니다. 자막을 다시 확인하고 재시도해 주세요."
            self.update(job_id, status="review", stage="review", progress=100, error=message[:400])
        finally:
            self.capacity.release()

    def render(self, job_id, source, config, *, video_url=None, review=False, owner=None, transcript_reference=None):
        folder = JOB_ROOT / job_id
        imported = folder / "import"
        retain_source = False

        def downloaded(percent):
            self.update(job_id, progress=max(1, round(27 * percent / 100)))

        def progress(stage, percent):
            percent = 27 + round(percent * 0.72) if video_url else int(percent)
            self.update(job_id, stage=STAGES.get(stage, stage), progress=min(percent, 99))

        try:
            from pipeline import run_pipeline

            if video_url:
                self.update(job_id, status="processing", stage="downloading", progress=1)
                source, title = download_youtube(video_url, imported, max_bytes=MAX_UPLOAD, on_progress=downloaded)
                self.update(job_id, name=title, stage="analyzing", progress=27)
            else:
                self.update(job_id, status="processing", stage="analyzing", progress=1)
            resolver = None
            if owner:
                def resolver(path, media):
                    return self.resolve_transcript(owner, job_id, path, media, config, transcript_reference)

            result = run_pipeline(source, folder / "files", on_progress=progress, prepare_only=review,
                                  transcript_resolver=resolver, **config)
            if isinstance(result.get("source"), dict):
                result["source"].pop("path", None)
            if (result.get("transcript") or {}).get("status") == "cancelled":
                self.update(job_id, **result, status="cancelled", stage="cancelled", progress=100)
                return
            if review and result["clips"]:
                if (result.get("source") or {}).get("has_audio"):
                    add_review_waveforms(source, result["clips"])
                    if (config.get("asr_profile") == "quality" and config.get("glossary")
                            and os.environ.get("SHORTS_WHISPER_SECOND_OPINION_MODEL")):
                        progress("suggesting", 99)
                        add_term_suggestions(source, result, config)
                write_json(folder / "draft.json", {"revision": secrets.token_hex(16), "result": result,
                           "settings": config, "source_path": str(Path(source).relative_to(folder))})
                self.update(job_id, warnings=result["warnings"], transcript=result.get("transcript"),
                            status="review", stage="review", progress=100)
                retain_source = True
            else:
                self.update(job_id, **result, status="completed", stage="done", progress=100)
        except (RuntimeError, ValueError) as error:
            logging.exception("Render failed for %s", job_id)
            message = str(error) if re.search(r"[가-힣]", str(error)) else "영상을 처리할 수 없습니다. 재생 가능한 영상 파일인지 확인해 주세요."
            self.update(job_id, status="failed", stage="failed", error=message[:400])
        except Exception:
            logging.exception("Unexpected render issue for %s", job_id)
            self.update(job_id, status="failed", stage="failed", error="영상 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.")
        finally:
            try:
                if not retain_source:
                    self.clear_source(folder)
            finally:
                self.capacity.release()

    def archive(self, job_id, clips):
        folder = JOB_ROOT / job_id
        archive = folder / "shorts.zip"
        with self.archive_lock:
            if archive.exists():
                return archive
            temporary = folder / "shorts.partial"
            try:
                with zipfile.ZipFile(temporary, "w", compression=zipfile.ZIP_STORED) as output:
                    for clip in clips:
                        for key in ("filename", "subtitle"):
                            filename = clip.get(key)
                            if filename:
                                output.write(folder / "files" / filename, arcname=filename)
                temporary.replace(archive)
            finally:
                temporary.unlink(missing_ok=True)
        return archive


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, host, port):
        super().__init__((host, port), Handler)
        self.jobs = Jobs()


class Handler(BaseHTTPRequestHandler):
    server: Server
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        self.connection.settimeout(120)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        try:
            path = unquote(urlsplit(self.path).path)
            if path == "/api/health":
                from headline_provider import configured_endpoint

                self.reply_json({"status": "ok", "max_upload_bytes": MAX_UPLOAD, "max_clips": 20,
                                 "korean_quality_model": bool(os.environ.get("SHORTS_WHISPER_KOREAN_QUALITY_MODEL")),
                                 "word_alignment": bool(os.environ.get("SHORTS_WHISPERX_KOREAN_MODEL")),
                                 "headline_provider": configured_endpoint() is not None,
                                 "transcriptVersion": 2})
                return
            transcript = TRANSCRIPT_PATH.fullmatch(path)
            if transcript and transcript[2] is None:
                query = parse_qs(urlsplit(self.path).query)
                if "windowId" in query:
                    self.reply_json(self.server.jobs.transcripts.view_window(self.transcript_owner()[0], transcript[1], query["windowId"][0]))
                    return
                revision = number(query, "revision", 0, 1, 2**31 - 1, "전사 버전을 확인해 주세요.") if "revision" in query else None
                self.reply_json(self.server.jobs.transcripts.view(self.transcript_owner()[0], transcript[1], revision))
                return
            match = JOB_PATH.fullmatch(path)
            if match:
                self.deliver_job(*match.groups())
                return
            if path.startswith("/api/"):
                raise JobError("요청한 주소를 찾을 수 없습니다.", 404)
            page = "index.html" if path in {"/", "/youtube", "/youtube/"} else path.lstrip("/")
            static = (WEB / page).resolve()
            if not static.is_relative_to(WEB) or not static.is_file():
                raise JobError("페이지를 찾을 수 없습니다.", 404)
            self.reply_file(static, cache="public, max-age=86400" if static.parent.name == "assets" else "no-cache")
        except (JobError, TranscriptError) as error:
            self.reply_json({"error": str(error)}, error.status)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True

    def deliver_job(self, job_id, action):
        state = self.server.jobs.read(job_id)
        if not state:
            raise JobError("작업을 찾을 수 없습니다.", 404)
        if not action:
            self.reply_json(state)
            return
        if action in {"review", "source"}:
            self.authorize_review(job_id)
            if state["status"] != "review":
                raise JobError("자막 초안이 준비되면 검수할 수 있습니다.", 409)
            draft = self.server.jobs.read_draft(job_id)
            if action == "review":
                clips = draft["result"]["clips"]
                transcript = draft["result"].get("transcript")
                owner = self.transcript_owner()[0]
                if os.environ.get("SHORTS_WHISPERX_KOREAN_MODEL") and transcript and transcript.get("transcriptRevision") and owner:
                    from alignment_review import review_alignment_candidates

                    try:
                        document = self.server.jobs.transcripts.view(owner, transcript["id"], transcript["transcriptRevision"])["document"]
                        for clip in clips:
                            clip["alignmentCandidates"] = review_alignment_candidates(clip, document)
                    except TranscriptError:
                        pass
                for clip in clips:
                    for cue in clip["cues"]:
                        cue["originalText"] = cue.get("raw_text") or cue.get("originalText") or cue["text"]
                self.reply_json({"revision": draft["revision"], "clips": clips,
                                 "warnings": draft["result"]["warnings"], "transcript": transcript,
                                 "captionsEnabled": draft["settings"].get("captions", True),
                                 "error": state.get("error")})
            else:
                folder = JOB_ROOT / job_id
                source = (folder / draft["source_path"]).resolve()
                if not source.is_relative_to(folder) or source.suffix.lower() not in VIDEO_TYPES:
                    raise JobError("원본을 찾을 수 없습니다.", 404)
                self.reply_file(source)
            return
        if state["status"] != "completed":
            raise JobError("쇼츠가 준비되면 다운로드할 수 있습니다.", 409)
        clips = state["clips"]
        if action == "download":
            if not clips:
                raise JobError("다운로드할 쇼츠가 없습니다.", 404)
            self.reply_file(self.server.jobs.archive(job_id, clips), attachment="framecut-shorts.zip")
            return
        filename = action.removeprefix("files/")
        names = {clip.get(key) for clip in clips for key in ("filename", "subtitle", "thumbnail")}
        if filename not in names or Path(filename).suffix.lower() not in FILE_TYPES:
            raise JobError("파일을 찾을 수 없습니다.", 404)
        attachment = filename if "download" in parse_qs(urlsplit(self.path).query, keep_blank_values=True) else None
        self.reply_file(JOB_ROOT / job_id / "files" / filename, attachment=attachment)

    def do_POST(self):
        self.close_connection = True
        try:
            url = urlsplit(self.path)
            if self.headers.get("Sec-Fetch-Site") == "cross-site":
                raise JobError("이 페이지에서 다시 생성해 주세요.", 403)
            transcript = TRANSCRIPT_PATH.fullmatch(url.path)
            if url.path == "/api/transcripts" or transcript:
                self.accept_transcript(transcript)
                return
            match = JOB_PATH.fullmatch(url.path)
            if match and match[2] == "review":
                self.accept_review(match[1])
                return
            if match and match[2] == "headline":
                self.authorize_review(match[1])
                jobs = self.server.jobs
                payload = self.json_payload()
                job = jobs.read(match[1])
                draft = jobs.read_draft(match[1])
                if not job or job["status"] != "review" or payload.get("revision") != draft["revision"]:
                    raise JobError("초안이 바뀌었습니다. 검수 화면을 다시 열어 주세요.", 409)
                incoming = payload.get("clip")
                original = next((clip for clip in draft["result"]["clips"] if isinstance(incoming, dict)
                                 and clip["id"] == incoming.get("id")), None)
                if not original or "headlineState" not in original:
                    raise JobError("제목을 제안할 쇼츠를 확인해 주세요.", 404)
                provider = None
                if payload.get("provider") == "ollama-local":
                    from headline_provider import HeadlineProvider

                    provider = HeadlineProvider(cancelled=lambda: (jobs.read(match[1]) or {}).get("status") != "review")
                proposal = approved_clips([{**incoming, "reviewed": True, "allow_empty": True}], [original],
                                          propose_title=True, provider=provider)[0]["headlineState"]
                if provider is not None:
                    with jobs.lock:
                        current = jobs.read(match[1])
                        if not current or current["status"] != "review" or jobs.read_draft(match[1])["revision"] != draft["revision"]:
                            raise JobError("초안이 바뀌었습니다. 검수 화면을 다시 열어 주세요.", 409)
                        proposal["proposalId"] = secrets.token_hex(16)
                        path = JOB_ROOT / match[1] / f"{original['id']}-headline.json"
                        write_json(path, {"draftRevision": draft["revision"], "state": proposal})
                self.reply_json(proposal)
                return
            if url.path not in {"/api/jobs", "/api/jobs/youtube"}:
                raise JobError("요청한 주소를 찾을 수 없습니다.", 404)
            query = parse_qs(url.query)
            provided = parse_qs(url.query, keep_blank_values=True)
            query.update({key: provided[key] for key in ("duration_min", "duration_max") if key in provided})
            query["glossary"] = [unquote(self.headers.get("X-Framecut-Glossary", ""))]
            name, extension, config = parse_settings(query)
            review = config["captions"] and choices(query, "review", "false", {"true", "false"}) == "true"
            if config["headline_provider"] and (config["headline_mode"] == "automatic" or
                                                  (config["headline_mode"] is None and not config["headline"])):
                review = True
            transcript_reference = None
            if "transcript_id" in query or "transcript_revision" in query:
                identifier = query.get("transcript_id", [""])[0]
                revision = number(query, "transcript_revision", 0, 1, 2**31 - 1, "전사 버전을 확인해 주세요.")
                self.server.jobs.transcripts.view(self.transcript_owner()[0], identifier, revision)
                transcript_reference = (identifier, revision)
            if url.path == "/api/jobs/youtube":
                self.accept_youtube(config, review=review, transcript_reference=transcript_reference)
            else:
                self.accept_upload(name, extension, config, review=review, transcript_reference=transcript_reference)
        except (JobError, TranscriptError) as error:
            self.reply_json({"error": str(error)}, error.status)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            return
        except OSError:
            logging.exception("Upload failed")
            self.reply_json({"error": "영상을 저장할 공간을 확인해 주세요."}, 507)

    def content_length(self):
        try:
            return int(self.headers.get("Content-Length", "0"))
        except ValueError as error:
            raise JobError("파일 크기를 확인할 수 없습니다.", 411) from error

    def transcript_owner(self, create=False):
        try:
            token = SimpleCookie(self.headers.get("Cookie", ""))["framecut-transcripts"].value
        except (KeyError, CookieError):
            token = ""
        cookie = None
        if not re.fullmatch(r"[a-f0-9]{64}", token):
            if not create:
                return None, None
            token = secrets.token_hex(32)
            cookie = f"framecut-transcripts={token}; Path=/api/; HttpOnly; SameSite=Strict; Max-Age=2592000"
        return hashlib.sha256(token.encode("ascii")).hexdigest(), cookie

    def json_payload(self):
        size = self.content_length()
        if not 1 <= size <= 1024 * 1024:
            raise JobError("요청 형식이나 크기를 확인해 주세요.", 413)
        try:
            payload = json.loads(self.rfile.read(size))
        except (ValueError, RecursionError) as error:
            raise JobError("요청 형식을 확인해 주세요.") from error
        if not isinstance(payload, dict):
            raise JobError("요청 형식을 확인해 주세요.")
        return payload

    def do_PATCH(self):
        self.close_connection = True
        try:
            if self.headers.get("Sec-Fetch-Site") == "cross-site":
                raise JobError("이 페이지에서 다시 시도해 주세요.", 403)
            transcript = TRANSCRIPT_PATH.fullmatch(urlsplit(self.path).path)
            if not transcript or transcript[2]:
                raise JobError("요청한 주소를 찾을 수 없습니다.", 404)
            payload = self.json_payload()
            result = self.server.jobs.transcripts.patch(self.transcript_owner()[0], transcript[1],
                                                        payload.get("expectedRevision"), payload.get("edits"))
            self.reply_json(result)
        except (JobError, TranscriptError) as error:
            self.reply_json({"error": str(error)}, error.status)

    def accept_transcript(self, match):
        owner = self.transcript_owner()[0]
        jobs = self.server.jobs
        if not owner:
            raise JobError("원본을 올린 브라우저에서 다시 시도해 주세요.", 403)
        if match and match[2] == "cancel":
            self.reply_json(jobs.transcripts.cancel(owner, match[1]))
            return
        if match and match[2] not in {"retry", "align"}:
            raise JobError("요청한 주소를 찾을 수 없습니다.", 404)
        payload = self.json_payload()
        if match:
            job_id = payload.get("sourceJobId") or jobs.transcripts.source_job(owner, match[1])
            source = jobs.transcript_source(owner, job_id)
            if match[2] == "align":
                self.reply_json(jobs.align_transcript(owner, match[1], source, payload), 202)
                return
            current = jobs.transcripts.view(owner, match[1])
            if current["transcriptRevision"]:
                jobs.transcripts.verify_source(owner, match[1], source, current["source"]["selectedAudioTrack"],
                                                current["transcriptRevision"])
            elif source_fingerprint(source) != current["sourceFingerprint"]:
                raise JobError("전사를 만든 원본을 다시 올려 주세요.", 409)
            retry = payload.get("windowIds")
            self.reply_json(jobs.queue_transcript(owner, match[1], job_id, source, retry), 202)
            return
        job_id = payload.get("sourceJobId") or payload.get("sourceId")
        source = jobs.transcript_source(owner, job_id)
        profile, language, glossary = payload.get("profile", "standard"), payload.get("language", "auto"), payload.get("glossary", "")
        if profile not in ("standard", "quality") or language not in ("auto", "ko", "en", "ja", "zh"):
            raise JobError("인식 품질과 언어 설정을 확인해 주세요.")
        if isinstance(glossary, list) and all(isinstance(item, str) for item in glossary):
            glossary = ", ".join(glossary)
        if not isinstance(glossary, str) or len(glossary) > 700:
            raise JobError("확인할 이름이나 용어는 700자 이내로 입력해 주세요.")
        from pipeline import probe_media

        media = probe_media(source)
        if not media["has_audio"]:
            raise JobError("원본에 음성 트랙이 없습니다.", 422)
        config = {"asr_profile": profile, "language": None if language == "auto" else language, "glossary": glossary}
        started = jobs.begin_transcript(owner, job_id, source, media, config)
        self.reply_json(jobs.queue_transcript(owner, started["id"], job_id, source), 202)

    def finish_empty_job(self, name, config, source_type):
        job_id = uuid.uuid4().hex
        (JOB_ROOT / job_id).mkdir(mode=0o700)
        state = self.server.jobs.update(
            job_id, name=name, source_type=source_type, **selection_settings(config),
            status="completed", stage="done", progress=100, selection="skipped", captions=False,
        )
        self.reply_json(state, 201)

    @staticmethod
    def review_cookie(folder):
        token = secrets.token_hex(32)
        (folder / "review.key").write_text(token, encoding="ascii")
        return f"framecut-review={token}; Path=/api/jobs/{folder.name}; HttpOnly; SameSite=Strict"

    def authorize_review(self, job_id):
        try:
            cookies = SimpleCookie(self.headers.get("Cookie", ""))
            token = cookies["framecut-review"].value
            expected = (JOB_ROOT / job_id / "review.key").read_text(encoding="ascii")
        except (CookieError, FileNotFoundError, KeyError):
            raise JobError("원본을 올린 브라우저에서 작업을 다시 열어 주세요.", 403) from None
        if not re.fullmatch(r"[a-f0-9]{64}", token) or not secrets.compare_digest(token, expected):
            raise JobError("원본을 올린 브라우저에서 작업을 다시 열어 주세요.", 403)

    def accept_review(self, job_id):
        self.authorize_review(job_id)
        size = self.content_length()
        if not 1 <= size <= 1024 * 1024:
            raise JobError("검수한 자막이 없거나 업로드 한도를 넘었습니다.", 413)
        try:
            payload = json.loads(self.rfile.read(size))
        except (json.JSONDecodeError, UnicodeDecodeError, RecursionError) as error:
            raise JobError("검수한 자막 형식을 확인해 주세요.") from error
        self.reply_json(self.server.jobs.submit_approval(job_id, payload, self.transcript_owner()[0]), 202)

    def accept_youtube(self, config, *, review=False, transcript_reference=None):
        if config["count"] == 0:
            self.finish_empty_job("YouTube 영상", config, "youtube")
            return
        size = self.content_length()
        if not 0 < size <= 16 * 1024:
            raise JobError("YouTube 영상 링크를 입력해 주세요.")
        try:
            payload = json.loads(self.rfile.read(size))
            if not isinstance(payload, dict):
                raise ValueError("YouTube 영상 링크를 입력해 주세요.")
            video_url = youtube_url(payload.get("url"))
        except (json.JSONDecodeError, UnicodeDecodeError) as error:
            raise JobError("YouTube 영상 링크를 입력해 주세요.") from error
        except ValueError as error:
            raise JobError(str(error)) from error

        jobs = self.server.jobs
        if not jobs.capacity.acquire(blocking=False):
            raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
        job_id = uuid.uuid4().hex
        folder = JOB_ROOT / job_id
        try:
            folder.mkdir(mode=0o700)
            cookie = self.review_cookie(folder) if review else None
            owner, workspace_cookie = self.transcript_owner(create=True)
            (folder / "transcript.owner").write_text(owner, encoding="ascii")
            state = jobs.update(
                job_id, name="YouTube 영상", source_type="youtube", source_url=video_url, **selection_settings(config),
                status="queued", stage="queued", progress=0,
            )
            jobs.worker.submit(jobs.render, job_id, None, config, video_url=video_url, review=review,
                               owner=owner, transcript_reference=transcript_reference)
        except BaseException:
            shutil.rmtree(folder, ignore_errors=True)
            jobs.capacity.release()
            raise
        self.reply_json(state, 202, cookie=(cookie, workspace_cookie))

    def accept_upload(self, name, extension, config, *, review=False, transcript_reference=None):
        jobs = self.server.jobs
        if config["count"] == 0:
            self.finish_empty_job(name, config, "file")
            return
        size = self.content_length()
        if size < 12:
            raise JobError("업로드할 영상을 선택해 주세요.")
        if size > MAX_UPLOAD:
            raise JobError("한 번에 최대 2GB의 영상을 업로드할 수 있습니다.", 413)
        if not jobs.capacity.acquire(blocking=False):
            raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
        job_id = uuid.uuid4().hex
        folder = JOB_ROOT / job_id
        source = folder / ("source" + extension)
        try:
            header = self.rfile.read(12)
            if not is_video_header(header):
                raise JobError("지원하는 영상 파일인지 확인해 주세요.", 415)
            folder.mkdir(mode=0o700)
            cookie = self.review_cookie(folder) if review else None
            owner, workspace_cookie = self.transcript_owner(create=True)
            (folder / "transcript.owner").write_text(owner, encoding="ascii")
            with source.open("wb") as output:
                output.write(header)
                remaining = size - len(header)
                while remaining:
                    data = self.rfile.read(min(BUFFER_SIZE, remaining))
                    if not data:
                        raise JobError("업로드가 끝나기 전에 연결이 끊겼습니다.")
                    output.write(data)
                    remaining -= len(data)
            state = jobs.update(job_id, name=name, source_type="file", **selection_settings(config),
                                status="queued", stage="queued", progress=0)
            jobs.worker.submit(jobs.render, job_id, source, config, review=review,
                               owner=owner, transcript_reference=transcript_reference)
        except BaseException:
            shutil.rmtree(folder, ignore_errors=True)
            jobs.capacity.release()
            raise
        self.reply_json(state, 202, cookie=(cookie, workspace_cookie))

    def reply_json(self, payload, status=200, *, cookie=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for value in cookie if isinstance(cookie, tuple) else (cookie,):
            if value:
                self.send_header("Set-Cookie", value)
        if self.close_connection:
            self.send_header("Connection", "close")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def reply_file(self, path, *, attachment=None, cache="private, no-store"):
        try:
            file = path.open("rb")
        except FileNotFoundError as error:
            raise JobError("파일을 찾을 수 없습니다.", 404) from error
        with file:
            length = os.fstat(file.fileno()).st_size
            start, end = 0, length - 1
            status = HTTPStatus.OK
            byte_range = self.headers.get("Range")
            if byte_range:
                match = re.fullmatch(r"bytes=(\d*)-(\d*)", byte_range.strip())
                if match:
                    low, high = match.groups()
                    if low:
                        start = int(low)
                        end = min(int(high), end) if high else end
                    elif high:
                        start = max(0, length - int(high))
                    if (low or high) and start <= end:
                        status = HTTPStatus.PARTIAL_CONTENT
                if status != HTTPStatus.PARTIAL_CONTENT:
                    self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                    self.send_header("Content-Range", f"bytes */{length}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
            remaining = end - start + 1
            content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(remaining))
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Cache-Control", cache)
            self.send_header("X-Content-Type-Options", "nosniff")
            if status == HTTPStatus.PARTIAL_CONTENT:
                self.send_header("Content-Range", f"bytes {start}-{end}/{length}")
            if attachment:
                self.send_header("Content-Disposition", f'attachment; filename="{attachment}"')
            self.end_headers()
            if self.command == "HEAD":
                return
            file.seek(start)
            while remaining:
                data = file.read(min(BUFFER_SIZE, remaining))
                if not data:
                    break
                self.wfile.write(data)
                remaining -= len(data)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "3000")))
    parser.add_argument("--strictPort", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args()
    if not all(shutil.which(program) for program in ("ffmpeg", "ffprobe")):
        sys.exit("FFmpeg와 ffprobe를 설치한 뒤 다시 실행해 주세요.")
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    with Server(args.host, args.port) as server:
        print(f"Framecut Studio · http://{args.host}:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
