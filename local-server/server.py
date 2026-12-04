"""Single-machine upload, rendering queue, and video delivery for Framecut."""

from __future__ import annotations

import argparse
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

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
JOB_ROOT = Path(os.environ.get("SHORTS_JOB_DIR", ROOT / ".jobs")).resolve()
MAX_UPLOAD = 2 * 1024**3
BUFFER_SIZE = 1024 * 1024
PRESETS = {"lecture", "review", "sports", "creator", "interview", "gaming", "brand"}
VIDEO_TYPES = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"}
FILE_TYPES = {".mp4", ".jpg", ".jpeg", ".png", ".webp", ".srt", ".vtt"}
JOB_PATH = re.compile(r"/api/jobs/([a-f0-9]{32})(?:/(download|files/[^/]+|review|source))?/?$")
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
    glossary = query.get("glossary", [""])[0].strip()
    if len(glossary) > 700:
        raise JobError("확인할 이름이나 용어는 700자 이내로 입력해 주세요.")
    return name, extension, {
        "preset": choices(query, "preset", "lecture", PRESETS),
        "count": number(query, "count", 3, 0, 20, "쇼츠 개수를 0~20개 사이로 입력해 주세요."),
        **duration_settings(query),
        "captions": choices(query, "captions", "true", {"true", "false"}) == "true",
        "headline": headline or None,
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


def approved_clips(proposed, draft):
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
            normalized.append(clean)
        title = " ".join(title.split())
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

    def submit_approval(self, job_id, payload):
        with self.lock:
            state = self.read(job_id)
            if not state or state["status"] != "review":
                raise JobError("현재 자막을 검수할 수 없는 작업입니다.", 409)
            draft = self.read_draft(job_id)
            if not isinstance(payload, dict) or payload.get("revision") != draft["revision"]:
                raise JobError("초안이 바뀌었습니다. 검수 화면을 다시 열어 주세요.", 409)
            confirmed = approved_clips(payload.get("clips"), draft["result"]["clips"])
            if not self.capacity.acquire(blocking=False):
                raise JobError("대기 중인 작업이 많습니다. 잠시 후 다시 시도해 주세요.", 429)
            try:
                receipt = {"revision": secrets.token_hex(16), "draft": draft["revision"], "clips": confirmed}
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

    def render(self, job_id, source, config, *, video_url=None, review=False):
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
            if review:
                result = run_pipeline(source, folder / "files", on_progress=progress, prepare_only=True, **config)
            else:
                result = run_pipeline(source, folder / "files", on_progress=progress, **config)
            if isinstance(result.get("source"), dict):
                result["source"].pop("path", None)
            if review and result["clips"]:
                if (result.get("source") or {}).get("has_audio"):
                    add_review_waveforms(source, result["clips"])
                    if (config.get("asr_profile") == "quality" and config.get("glossary")
                            and os.environ.get("SHORTS_WHISPER_SECOND_OPINION_MODEL")):
                        progress("suggesting", 99)
                        add_term_suggestions(source, result, config)
                write_json(folder / "draft.json", {"revision": secrets.token_hex(16), "result": result,
                           "settings": config, "source_path": str(Path(source).relative_to(folder))})
                self.update(job_id, warnings=result["warnings"], status="review", stage="review", progress=100)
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
                self.reply_json({"status": "ok", "max_upload_bytes": MAX_UPLOAD, "max_clips": 20,
                                 "korean_quality_model": bool(os.environ.get("SHORTS_WHISPER_KOREAN_QUALITY_MODEL"))})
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
        except JobError as error:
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
                for clip in clips:
                    for cue in clip["cues"]:
                        cue["originalText"] = cue.get("raw_text") or cue.get("originalText") or cue["text"]
                self.reply_json({"revision": draft["revision"], "clips": clips,
                                 "warnings": draft["result"]["warnings"], "error": state.get("error")})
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
            match = JOB_PATH.fullmatch(url.path)
            if match and match[2] == "review":
                self.accept_review(match[1])
                return
            if url.path not in {"/api/jobs", "/api/jobs/youtube"}:
                raise JobError("요청한 주소를 찾을 수 없습니다.", 404)
            query = parse_qs(url.query)
            provided = parse_qs(url.query, keep_blank_values=True)
            query.update({key: provided[key] for key in ("duration_min", "duration_max") if key in provided})
            query["glossary"] = [unquote(self.headers.get("X-Framecut-Glossary", ""))]
            name, extension, config = parse_settings(query)
            review = config["captions"] and choices(query, "review", "false", {"true", "false"}) == "true"
            if url.path == "/api/jobs/youtube":
                self.accept_youtube(config, review=review)
            else:
                self.accept_upload(name, extension, config, review=review)
        except JobError as error:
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
        self.reply_json(self.server.jobs.submit_approval(job_id, payload), 202)

    def accept_youtube(self, config, *, review=False):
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
            state = jobs.update(
                job_id, name="YouTube 영상", source_type="youtube", source_url=video_url, **selection_settings(config),
                status="queued", stage="queued", progress=0,
            )
            jobs.worker.submit(jobs.render, job_id, None, config, video_url=video_url, review=review)
        except BaseException:
            shutil.rmtree(folder, ignore_errors=True)
            jobs.capacity.release()
            raise
        self.reply_json(state, 202, cookie=cookie)

    def accept_upload(self, name, extension, config, *, review=False):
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
            jobs.worker.submit(jobs.render, job_id, source, config, review=review)
        except BaseException:
            shutil.rmtree(folder, ignore_errors=True)
            jobs.capacity.release()
            raise
        self.reply_json(state, 202, cookie=cookie)

    def reply_json(self, payload, status=200, *, cookie=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if cookie:
            self.send_header("Set-Cookie", cookie)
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
