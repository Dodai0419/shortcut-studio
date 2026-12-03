"""Import a single public YouTube video using yt-dlp's documented Python API."""

from __future__ import annotations

import re
import shutil
import time
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

HOSTS = {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtu.be"}
VIDEO_ID = re.compile(r"[A-Za-z0-9_-]{11}\Z")
INVALID_URL = "YouTube 영상 한 편의 링크를 입력해 주세요."
DOWNLOAD_TIMEOUT = 45 * 60


class YouTubeError(RuntimeError):
    pass


def youtube_url(value):
    if not isinstance(value, str) or not value.strip() or len(value) > 2048:
        raise ValueError(INVALID_URL)
    value = value.strip()
    if "://" not in value:
        value = "https://" + value
    try:
        url = urlsplit(value)
        if (url.scheme not in {"http", "https"} or url.hostname not in HOSTS
                or url.username is not None or url.password is not None or url.port is not None):
            raise ValueError(INVALID_URL)
        parts = url.path.strip("/").split("/")
        if url.hostname in {"youtu.be", "www.youtu.be"} and len(parts) == 1:
            video_id = parts[0]
        elif parts == ["watch"]:
            values = parse_qs(url.query, max_num_fields=40).get("v", [])
            video_id = values[0] if len(values) == 1 else ""
        elif len(parts) == 2 and parts[0] in {"shorts", "live", "embed"}:
            video_id = parts[1]
        else:
            video_id = ""
        if not VIDEO_ID.fullmatch(video_id):
            raise ValueError(INVALID_URL)
    except ValueError as error:
        raise ValueError(INVALID_URL) from error
    return f"https://www.youtube.com/watch?v={video_id}"


class DownloadLogger:
    def __init__(self):
        self.warnings = []

    def debug(self, message):
        if "max-filesize" in message.lower():
            self.warnings.append(message)

    def warning(self, message):
        self.warnings.append(message)

    def error(self, message):
        self.warnings.append(message)


def explain_download_error(message):
    error = message.lower()
    if "tunnel connection failed" in error or "proxyerror" in error or "proxy error" in error:
        return "이 실행 환경에서 YouTube에 연결할 수 없습니다. 영상 파일을 올리거나 YouTube에 연결할 수 있는 컴퓨터에서 실행해 주세요."
    if "429" in error or "too many requests" in error:
        return "YouTube가 요청을 일시적으로 제한했습니다. 잠시 후 다시 시도해 주세요."
    if any(term in error for term in ("sign in", "not a bot", "age-restricted", "members-only", "private video", "login required")):
        return "이 영상은 접근 확인이 필요합니다. 공개 영상 링크를 선택하거나 사용 권한이 있는 영상 파일을 올려 주세요."
    if any(term in error for term in ("js challenge", "javascript runtime", "no supported javascript", "n challenge")):
        return "YouTube 영상 정보를 읽을 수 없습니다. Node.js 22 이상 또는 Deno 2.3 이상과 설치 안내의 yt-dlp 버전을 확인해 주세요."
    if "403" in error or "forbidden" in error:
        return "YouTube가 이 영상에 대한 연결을 거부했습니다. 다른 공개 영상이나 사용 권한이 있는 영상 파일을 선택해 주세요."
    if any(term in error for term in ("timeout", "timed out", "connection refused", "network is unreachable")):
        return "YouTube 연결이 지연되고 있습니다. 인터넷 연결을 확인하고 다시 시도해 주세요."
    return "YouTube에서 사용 가능한 영상 스트림을 찾지 못했습니다. 링크를 확인하거나 영상 파일을 올려 주세요."


def download_youtube(url, directory, *, max_bytes, on_progress):
    try:
        from yt_dlp import YoutubeDL
        from yt_dlp.utils import DownloadError
    except ImportError as error:
        raise YouTubeError("YouTube 가져오기 도구가 필요합니다. 설치 안내의 requirements.txt를 설치해 주세요.") from error

    runtimes = {name: {} for name in ("deno", "node") if shutil.which(name)}
    if not runtimes:
        raise YouTubeError("YouTube 가져오기에는 Node.js 22 이상 또는 Deno 2.3 이상이 필요합니다.")
    canonical_url = youtube_url(url)
    directory = Path(directory).resolve()
    directory.mkdir(mode=0o700)
    logger = DownloadLogger()
    violations = []
    progress_bytes = {}
    reported = 0
    deadline = time.monotonic() + DOWNLOAD_TIMEOUT

    def match_video(info, *, incomplete=False):
        if info.get("live_status") in {"is_live", "is_upcoming", "post_live"}:
            violations.append("진행 중이거나 처리 중인 라이브 영상입니다. 다시보기가 준비된 후 시도해 주세요.")
        elif info.get("availability") in {"private", "premium_only", "subscriber_only", "needs_auth"}:
            violations.append("접근 권한이 필요한 영상입니다. 공개 링크나 사용 권한이 있는 영상 파일을 올려 주세요.")
        return violations[-1] if violations else None

    def download_progress(event):
        nonlocal reported
        if time.monotonic() > deadline:
            raise YouTubeError("YouTube 영상 다운로드 시간이 초과됐습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.")
        filename = event.get("filename")
        received = event.get("downloaded_bytes")
        if filename and isinstance(received, (float, int)):
            progress_bytes[filename] = max(received, progress_bytes.get(filename, 0))
            if sum(progress_bytes.values()) > max_bytes:
                raise YouTubeError("가져올 수 있는 원본 영상 크기는 최대 2GB입니다.")
        info = event.get("info_dict") or {}
        tracks = info.get("requested_formats") or []
        totals = [item.get("filesize") or item.get("filesize_approx") for item in tracks]
        total = sum(totals) if totals and all(totals) else event.get("total_bytes") or event.get("total_bytes_estimate")
        if total and received:
            numerator = sum(progress_bytes.values()) if totals and all(totals) else received
            percentage = min(92, round(numerator * 92 / total))
            if percentage > reported:
                reported = percentage
                on_progress(percentage)

    options = {
        "allowed_extractors": ["youtube"],
        "noplaylist": True,
        "quiet": True,
        "noprogress": True,
        "logger": logger,
        "cachedir": False,
        "js_runtimes": runtimes,
        "remote_components": set(),
        "format": "bv[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/bv[height<=1080]+ba/b[height<=1080]",
        "merge_output_format": "mp4/mkv",
        "outtmpl": str(directory / "source.%(ext)s"),
        "max_filesize": max_bytes,
        "socket_timeout": 12,
        "extractor_retries": 1,
        "retries": 2,
        "fragment_retries": 2,
        "skip_unavailable_fragments": False,
        "match_filter": match_video,
        "progress_hooks": [download_progress],
    }
    try:
        with YoutubeDL(options) as downloader:
            info = downloader.extract_info(canonical_url, download=True, ie_key="Youtube")
    except DownloadError as error:
        reason = "\n".join([*logger.warnings[-6:], str(error)])
        raise YouTubeError(explain_download_error(reason)) from error
    if violations:
        raise YouTubeError(violations[-1])
    for extension in (".mp4", ".mkv", ".webm"):
        source = directory / ("source" + extension)
        if source.is_file():
            if not 0 < source.stat().st_size <= max_bytes:
                raise YouTubeError("가져올 수 있는 원본 영상 크기는 최대 2GB입니다.")
            on_progress(100)
            name = " ".join(str((info or {}).get("title") or "YouTube 영상").split())[:180]
            return source, name
    if any("max-filesize" in warning.lower() for warning in logger.warnings):
        raise YouTubeError("가져올 수 있는 원본 영상 크기는 최대 2GB입니다.")
    raise YouTubeError(explain_download_error("\n".join(logger.warnings[-6:])))
