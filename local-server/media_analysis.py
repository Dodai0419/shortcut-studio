"""Local scene, audio activity, and portrait framing analysis."""

from __future__ import annotations

import io
import logging
import math
import re
import statistics
import subprocess
import tempfile
from pathlib import Path
from typing import Literal, TypedDict


LOGGER = logging.getLogger(__name__)
FACE_MODEL = Path(__file__).parent / "models" / "face_detection_yunet_2023mar.onnx"
MAX_REFRAME_SAMPLES = 7
VISUAL_SIZE = "160:90"


class Activity(TypedDict):
    points: list[tuple[float, float]]
    method: Literal["activity", "scenes"]
    boundaries: list[float]


def _ffmpeg(command: list[str], timeout: float) -> bytes:
    result = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "error", *command],
        capture_output=True,
        check=True,
        timeout=timeout,
    )
    return result.stdout


def _ppm_images(raw: bytes):
    """Read the bounded sequence of binary PPM frames emitted by FFmpeg."""
    stream = io.BytesIO(raw)
    while stream.readline() == b"P6\n":
        width, height = map(int, stream.readline().split())
        if stream.readline().strip() != b"255":
            return
        byte_count = width * height * 3
        pixels = stream.read(byte_count)
        if len(pixels) != byte_count:
            return
        yield width, height, pixels


def _face_detector(cv2):
    size = (384, 384)
    options = {"score_threshold": 0.72, "nms_threshold": 0.3, "top_k": 30}
    try:
        # Adapted from AutoClip's framing.py. See models/AutoClip-LICENSE.txt.
        return cv2.FaceDetectorYN.create("onnx", FACE_MODEL.read_bytes(), b"", size, **options)
    except TypeError:
        return cv2.FaceDetectorYN.create(str(FACE_MODEL), "", size, **options)


def _face_priority(row) -> float:
    width, height = map(float, row[2:4])
    left_eye, right_eye = sorted((float(row[4]), float(row[6])))
    nose = float(row[8])
    eye_span = right_eye - left_eye
    looking_ahead = eye_span >= 0.17 * width and left_eye - 0.07 * width <= nose <= right_eye + 0.07 * width
    pose_weight = 1.0 if looking_ahead else 0.55
    return (width * height) ** 0.6 * float(row[-1]) * pose_weight


def detect_reframe(source: Path, start: float, duration: float) -> tuple[float, float] | None:
    """Return a stable normalized face center for a clip, if one is visible."""
    if duration <= 0 or not FACE_MODEL.is_file():
        return None
    try:
        import cv2
        import numpy as np
    except ImportError:
        return None

    rate = min(8, MAX_REFRAME_SAMPLES / duration)
    try:
        raw = _ffmpeg(
            [
                "-filter_threads", "1", "-threads", "2", "-ss", f"{start:.4f}",
                "-i", str(source), "-t", f"{duration:.4f}", "-map", "0:v:0",
                "-vf", f"fps={rate:.8f}:start_time=0,scale=384:384:force_original_aspect_ratio=decrease",
                "-frames:v", str(MAX_REFRAME_SAMPLES), "-c:v", "ppm", "-f", "image2pipe", "-",
            ],
            timeout=max(16, duration * 0.8 + 5),
        )
        detector = _face_detector(cv2)
        locations = []
        sampled = 0
        for width, height, pixels in _ppm_images(raw):
            sampled += 1
            rgb = np.frombuffer(pixels, dtype=np.uint8).reshape(height, width, 3)
            detector.setInputSize((width, height))
            _, faces = detector.detect(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR))
            if faces is None:
                continue
            face = max(faces, key=_face_priority)
            left, top, box_width, box_height = map(float, face[:4])
            center_x = (left + box_width / 2) / width
            center_y = (top + box_height * 0.62) / height
            if 0 <= center_x <= 1 and 0 <= center_y <= 1:
                locations.append((center_x, center_y, float(face[-1])))
    except (OSError, ValueError, subprocess.SubprocessError, cv2.error) as error:
        LOGGER.debug("Portrait analysis skipped: %s", error)
        return None

    if not locations:
        return None
    # Choose the largest cluster so two faces on opposite sides never average to the empty center.
    clusters = [
        [other for other in locations if math.hypot(x - other[0], y - other[1]) <= 0.2]
        for x, y, _ in locations
    ]
    cluster = max(clusters, key=lambda group: (len(group), sum(point[2] for point in group)))
    if len(cluster) < min(2, sampled):
        return None
    return statistics.median(point[0] for point in cluster), statistics.median(point[1] for point in cluster)


def _metadata_values(raw: bytes, key: str) -> list[tuple[float, float]]:
    time = None
    values = []
    prefix = f"{key}="
    for line in raw.decode("utf-8", errors="replace").splitlines():
        if match := re.search(r"\bpts_time:([-+eE.\d]+)", line):
            time = float(match[1])
        elif time is not None and line.startswith(prefix):
            values.append((time, float(line[len(prefix):])))
    return values


def _activity_timeout(duration: float) -> float:
    return max(35, min(240, 18 + duration / 12))


def _audio_activity(source: Path, duration: float) -> tuple[dict[int, float], set[float]]:
    key = "lavfi.astats.Overall.RMS_level"
    result = _ffmpeg(
        [
            "-threads", "2", "-i", str(source), "-map", "0:a:0", "-vn", "-t", f"{duration:.4f}",
            "-af", "aresample=8000:async=1:first_pts=0,aformat=channel_layouts=mono,"
            "silencedetect=noise=-43dB:d=0.45,"
            "ametadata=mode=print:key=lavfi.silence_start:file=-,"
            "ametadata=mode=print:key=lavfi.silence_end:file=-,asetnsamples=n=8000:p=0,"
            f"astats=metadata=1:reset=1,ametadata=mode=print:key={key}:file=-", "-f", "null", "-",
        ],
        timeout=_activity_timeout(duration),
    )
    quiet_edges = {float(value) for value in re.findall(rb"lavfi\.silence_(?:start|end)=([\d.+eE-]+)", result)}
    levels = _metadata_values(result, key)
    audible = sorted(level for _, level in levels if math.isfinite(level) and level >= -55)
    if not audible:
        return {}, quiet_edges
    low = max(-55, audible[len(audible) // 5] - 6)
    high = audible[(len(audible) * 9) // 10]
    span = max(high - low, 12)
    return {int(time): min(1, max(0, (level - low) / span)) for time, level in levels if time >= 0}, quiet_edges


def _scenedetect_activity(source: Path, duration: float, rate: float):
    from scenedetect import ContentDetector, SceneManager, StatsManager, open_video

    with tempfile.TemporaryDirectory(prefix="shorts-analysis-") as folder:
        proxy = Path(folder) / "scenes.mp4"
        _ffmpeg(
            [
                "-y", "-threads", "2", "-filter_threads", "1", "-i", str(source),
                "-map", "0:v:0", "-an", "-t", f"{duration:.4f}",
                "-vf", f"fps={rate:.8f}:start_time=0,scale={VISUAL_SIZE}:flags=fast_bilinear,setsar=1",
                "-c:v", "libx264", "-threads", "2", "-preset", "ultrafast", "-crf", "30", str(proxy),
            ],
            timeout=_activity_timeout(duration),
        )
        video = open_video(str(proxy))
        stats = StatsManager()
        manager = SceneManager(stats_manager=stats)
        manager.add_detector(ContentDetector(threshold=24, min_scene_len=0.8))
        frame_count = manager.detect_scenes(video)
        cuts = [start.seconds for start, _ in manager.get_scene_list()[1:]]
        scores = [
            (float(index / video.frame_rate), float(stats.get_metrics(index, ["content_val"])[0] or 0) / 35)
            for index in range(1, frame_count)
        ]
        return scores, cuts


def _ffmpeg_activity(source: Path, duration: float, rate: float):
    key = "lavfi.scene_score"
    result = _ffmpeg(
        [
            "-threads", "2", "-filter_threads", "1", "-i", str(source), "-map", "0:v:0", "-an",
            "-t", f"{duration:.4f}", "-vf",
            f"fps={rate:.8f}:start_time=0,scale={VISUAL_SIZE}:flags=fast_bilinear,"
            f"select='gte(scene,0)',metadata=mode=print:key={key}:file=-", "-f", "null", "-",
        ],
        timeout=_activity_timeout(duration),
    )
    scores = _metadata_values(result, key)
    return [(time, score * 2.5) for time, score in scores], [time for time, score in scores if score >= 0.4]


def analyze_activity(source: Path, duration: float, *, has_audio: bool, prefer_motion: bool) -> Activity:
    """Score one-second windows with relative loudness, motion, and visual cut signals."""
    if duration <= 0:
        return {"points": [], "method": "activity", "boundaries": []}

    audio, quiet_edges = {}, set()
    if has_audio:
        try:
            audio, quiet_edges = _audio_activity(source, duration)
        except (OSError, ValueError, subprocess.SubprocessError) as error:
            LOGGER.debug("Audio activity analysis skipped: %s", error)

    # At most 6000 frames are compared, even when the source is many hours long.
    rate = min(3.0, 6000 / duration)
    try:
        scores, cuts = _scenedetect_activity(source, duration, rate)
    except subprocess.TimeoutExpired as error:
        LOGGER.debug("Scene analysis timed out: %s", error)
        scores, cuts = [], []
    except Exception as error:
        LOGGER.debug("PySceneDetect unavailable, using FFmpeg scene scores: %s", error)
        try:
            scores, cuts = _ffmpeg_activity(source, duration, rate)
        except (OSError, ValueError, subprocess.SubprocessError) as fallback_error:
            LOGGER.debug("Visual activity analysis skipped: %s", fallback_error)
            scores, cuts = [], []

    visual: dict[int, float] = {}
    for time, score in scores:
        second = int(time)
        visual[second] = max(visual.get(second, 0), min(1, score))
    for time in cuts:
        visual[int(time)] = 1

    if audio and any(visual.values()):
        audio_weight = 0.35 if prefer_motion else 0.75
        combined = {
            second: audio_weight * audio.get(second, 0) + (1 - audio_weight) * visual.get(second, 0)
            for second in audio.keys() | visual.keys()
        }
    else:
        combined = audio if audio else visual
    points = [(min(second + 0.5, duration), value) for second, value in sorted(combined.items()) if value > 0.01]
    active = {second for second, weight in audio.items() if weight >= 0.18}
    boundaries = set(cuts) | quiet_edges
    boundaries.update(second for second in active if second - 1 not in active)
    boundaries.update(second + 1 for second in active if second + 1 not in active)
    return {"points": points, "method": "scenes" if cuts else "activity",
            "boundaries": sorted(time for time in boundaries if 0 < time < duration)}
