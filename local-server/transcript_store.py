"""Owner-scoped source-clock transcript revisions and a restart-safe window cache."""

from copy import deepcopy
import hashlib
import json
import math
from pathlib import Path
import re
import threading
from uuid import uuid4


_ID = re.compile(r"[a-f0-9]{32}\Z")
_WINDOW = re.compile(r"window-[0-9]{4,8}\Z")
_ACTIVE = {"queued", "running"}
_GOOD = {"succeeded", "no-speech"}


class TranscriptError(ValueError):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def _load(path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def _write(path, value):
    temporary = path.with_name(f".{path.name}.{uuid4().hex}.pending")
    try:
        temporary.write_text(json.dumps(value, ensure_ascii=False, allow_nan=False), encoding="utf-8")
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


def source_fingerprint(path):
    checksum = hashlib.sha256()
    with Path(path).open("rb") as media:
        while block := media.read(1024 * 1024):
            checksum.update(block)
    return "sha256:" + checksum.hexdigest()


def _digest(*parts):
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
                          .encode("utf-8")).hexdigest()


def _seconds(value):
    return value if type(value) in {int, float} and math.isfinite(value) else None


def _bounded_words(items, start, end, segment_id, revision):
    words = []
    for index, item in enumerate(items):
        text = str(item.get("text") or item.get("word") or "").strip()
        if not text:
            continue
        first, last = _seconds(item.get("start")), _seconds(item.get("end"))
        aligned = (first is not None and last is not None and start <= first < last <= end
                   and item.get("timing") not in {"estimated", "unaligned", "invalidated"})
        words.append({"id": f"{segment_id}:word-{index + 1}", "text": text,
                      "sourceStart": first if aligned else None, "sourceEnd": last if aligned else None,
                      "alignmentState": "aligned" if aligned else "estimated", "origin": "asr",
                      "usesTranscriptRevision": revision,
                      **({"probability": item["probability"]} if _seconds(item.get("probability")) is not None else {})})
    return words


def speech_from_transcript(document):
    """Convert source seconds into the legacy pipeline adapter without clip subtraction."""
    if document.get("schemaVersion") != 2 or document.get("timebase") != "source-seconds":
        raise TranscriptError("지원하는 원본 전사 형식을 선택해 주세요.")
    return [{"id": segment["id"], "start": segment["sourceStart"], "end": segment["sourceEnd"],
             "text": segment["text"], "words": [{**word, "start": word["sourceStart"], "end": word["sourceEnd"],
                                                  "timing": word["alignmentState"]} for word in segment["words"]]}
            for segment in document["segments"]]


class TranscriptStore:
    def __init__(self, root):
        self.root = Path(root)
        self.root.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.lock = threading.RLock()
        self.cancelled = set()
        self.inflight = set()
        for path in self.root.glob("*/state.json"):
            try:
                record = _load(path, {})
            except (OSError, ValueError):
                continue
            if record.get("status") in _ACTIVE:
                record["status"] = "interrupted"
                if any(item["status"] in _GOOD for item in record.get("windows", {}).values()):
                    self._commit_observed(path.parent, record)
                _write(path, record)
            alignment = record.get("alignmentTask", {})
            if alignment.get("status") in _ACTIVE:
                alignment["status"] = "interrupted"
                _write(path, record)

    def _folder(self, identifier):
        if not isinstance(identifier, str) or not _ID.fullmatch(identifier):
            raise TranscriptError("전사를 찾을 수 없습니다.", 404)
        return self.root / identifier

    def _record(self, owner, identifier):
        folder = self._folder(identifier)
        record = _load(folder / "state.json")
        if not owner or not record or record["owner"] != owner:
            raise TranscriptError("전사를 찾을 수 없습니다.", 404)
        return folder, record

    def begin(self, owner, source, media, options, job_id=None):
        fingerprint = source_fingerprint(source)
        source_info = {"duration": media["duration"], "videoStart": media.get("video_start", 0),
                       "selectedAudioTrack": media.get("audio_index")}
        identity = None if options.get("cacheable", True) else job_id or uuid4().hex
        identifier = _digest(owner, fingerprint, source_info, options, identity)[:32]
        with self.lock:
            folder = self._folder(identifier)
            folder.mkdir(mode=0o700, exist_ok=True)
            existing = _load(folder / "state.json")
            if existing:
                return self.view(owner, identifier)
            record = {"id": identifier, "owner": owner, "jobId": job_id, "sourceId": "src-" + _digest(owner, fingerprint)[:32],
                      "sourceRevision": "sha256:" + _digest(fingerprint, source_info["selectedAudioTrack"]),
                      "sourceFingerprint": fingerprint, "source": source_info,
                      "options": options, "status": "waiting", "transcriptRevision": 0, "windows": {}}
            _write(folder / "state.json", record)
        return self.view(owner, identifier)

    def view(self, owner, identifier, revision=None):
        with self.lock:
            folder, record = self._record(owner, identifier)
            selected = record["transcriptRevision"] if revision is None else revision
            if type(selected) is not int or selected < 0:
                raise TranscriptError("전사 버전을 확인해 주세요.")
            document = self._document(folder, record, selected) if selected else None
            if revision is not None and document is None:
                raise TranscriptError("요청한 전사 버전을 찾을 수 없습니다.", 409)
            windows = sorted(record["windows"].values(), key=lambda item: item["sourceStart"])
            return {"id": identifier, "status": record["status"], "transcriptRevision": selected,
                    "latestTranscriptRevision": record["transcriptRevision"], "sourceId": record["sourceId"],
                    "sourceRevision": record["sourceRevision"], "sourceFingerprint": record["sourceFingerprint"],
                    "source": record["source"], "windows": deepcopy(windows), "document": document,
                    "alignmentTask": record.get("alignmentTask"),
                    "retryableWindowIds": [item["id"] for item in windows if item["status"] not in _GOOD]}

    def verify_source(self, owner, identifier, source, audio_index, revision):
        if type(revision) is not int or revision < 1:
            raise TranscriptError("사용할 전사 버전을 선택해 주세요.")
        result = self.view(owner, identifier, revision)
        if (result["sourceFingerprint"] != source_fingerprint(source)
                or result["source"]["selectedAudioTrack"] != audio_index):
            raise TranscriptError("전사를 만든 원본과 오디오 트랙을 다시 선택해 주세요.", 409)
        return result["document"]

    def source_job(self, owner, identifier):
        with self.lock:
            _, record = self._record(owner, identifier)
            return record.get("jobId")

    def settings(self, owner, identifier):
        with self.lock:
            _, record = self._record(owner, identifier)
            return deepcopy(record["options"])

    def view_window(self, owner, identifier, window_id):
        if not isinstance(window_id, str) or not _WINDOW.fullmatch(window_id):
            raise TranscriptError("전사 구간을 찾을 수 없습니다.", 404)
        with self.lock:
            folder, record = self._record(owner, identifier)
            if window_id not in record["windows"]:
                raise TranscriptError("전사 구간을 찾을 수 없습니다.", 404)
            return _load(folder / f"{window_id}.json")

    @staticmethod
    def _document(folder, record, revision):
        alignment = record.get("alignments", {}).get(str(revision))
        path = f"revision-{revision}.json" if alignment is None else f"alignment-{revision}-{alignment}.json"
        result = _load(folder / path)
        overrides = record.get("reviews", {}).get(str(revision), {})
        if result and overrides:
            for segment in result["segments"]:
                if segment["id"] in overrides:
                    segment["reviewStatus"] = overrides[segment["id"]]
        return result

    def reserve(self, owner, identifier, *, job_id=None, retry=None, reuse=True):
        with self.lock:
            folder, record = self._record(owner, identifier)
            if identifier in self.inflight or record["status"] in _ACTIVE or (reuse and record["status"] == "succeeded"):
                return False
            if retry is not None:
                if (not isinstance(retry, list) or not retry or len(retry) > 10000 or
                        any(not isinstance(item, str) or item not in record["windows"] or
                            record["windows"][item]["status"] in _GOOD for item in retry)):
                    raise TranscriptError("실패하거나 중단된 전사 구간만 다시 시도할 수 있습니다.")
            self.cancelled.discard(identifier)
            self.inflight.add(identifier)
            record.update(status="queued")
            if job_id:
                record["jobId"] = job_id
            _write(folder / "state.json", record)
            return True

    def cancel(self, owner, identifier):
        with self.lock:
            folder, record = self._record(owner, identifier)
            if record["status"] in _ACTIVE:
                self.cancelled.add(identifier)
                record["status"] = "cancelled"
                _write(folder / "state.json", record)
            return self.view(owner, identifier)

    def run(self, owner, identifier, source, *, recognition, retry=None):
        with self.lock:
            folder, record = self._record(owner, identifier)
            if identifier in self.cancelled:
                self.cancelled.discard(identifier)
                self.inflight.discard(identifier)
                return self.view(owner, identifier)
            record["status"] = "running"
            _write(folder / "state.json", record)
        options = record["options"]
        windows = sorted(record["windows"].values(), key=lambda item: item["sourceStart"], reverse=True)
        current_language = next((item["provenance"].get("detectedLanguage") for item in windows
                                 if item.get("provenance") and (item["provenance"].get("detectedLanguageProbability") or 0) >= .65), None)

        def record_window(window):
            window_id = window["id"]
            if not _WINDOW.fullmatch(window_id):
                raise TranscriptError("전사 구간 번호를 확인해 주세요.")
            with self.lock:
                _, current = self._record(owner, identifier)
                if identifier in self.cancelled and window["status"] in _GOOD:
                    return
                if current["windows"].get(window_id, {}).get("status") in _GOOD:
                    return
                _write(folder / f"{window_id}.json", window)
                current["windows"][window_id] = {key: value for key, value in window.items() if key != "rawAsr"}
                _write(folder / "state.json", current)

        try:
            report = recognition(source, language=options.get("language"), profile=options.get("profile", options.get("requestedProfile", "standard")),
                                 glossary=options.get("glossary"), audio_index=record["source"]["selectedAudioTrack"],
                                 source_end=record["source"]["duration"], cancel=lambda: identifier in self.cancelled,
                                 window_ids=retry, skip_window_ids=[item["id"] for item in record["windows"].values()
                                                                   if item["status"] in _GOOD], on_window=record_window,
                                 language_hint=current_language)
            for window in report["windows"]:
                record_window(window)
        except (ImportError, OSError, ValueError, RuntimeError):
            report = {"status": "failed", "windows": []}
        with self.lock:
            folder, current = self._record(owner, identifier)
            statuses = {item["status"] for item in current["windows"].values()}
            if identifier in self.cancelled or report["status"] == "cancelled":
                current["status"] = "cancelled"
            elif statuses and statuses <= _GOOD and report.get("status") == "succeeded":
                current["status"] = "succeeded"
            else:
                current["status"] = "partial" if statuses & _GOOD else "failed"
            if statuses & _GOOD:
                self._commit_observed(folder, current)
            _write(folder / "state.json", current)
            self.cancelled.discard(identifier)
            self.inflight.discard(identifier)
            return self.view(owner, identifier)

    def _commit_observed(self, folder, record):
        old = self._document(folder, record, record["transcriptRevision"]) or {}
        saved = {segment["id"]: segment for segment in old.get("segments", [])}
        revision = record["transcriptRevision"] + 1
        segments = []
        duration = record["source"]["duration"]
        for window_id, item in record["windows"].items():
            if item["status"] not in _GOOD:
                continue
            observed = _load(folder / f"{window_id}.json", {})
            for index, raw in enumerate(observed.get("rawAsr", [])):
                start, end = _seconds(raw.get("start")), _seconds(raw.get("end"))
                text = str(raw.get("text") or "").strip()
                if start is None or end is None or not 0 <= start < end <= duration + .000001 or not text:
                    continue
                segment_id = f"{window_id}:segment-{index + 1}"
                end = min(duration, end)
                if segment_id in saved:
                    segments.append(saved[segment_id])
                    continue
                words = _bounded_words(raw.get("words", []), start, end, segment_id, revision)
                if [word["text"] for word in words] != text.split():
                    words = _preserve_word_times(words, text, revision, segment_id)
                    for word in words:
                        if word["origin"] == "editor":
                            word.update(origin="asr", alignmentState="estimated")
                segments.append({"id": segment_id, "sourceStart": start, "sourceEnd": end, "text": text,
                                 "origin": "asr", "reviewStatus": "pending", "words": words,
                                 "alignmentState": "aligned" if words and all(word["alignmentState"] == "aligned" for word in words)
                                 else "estimated"})
        segments.sort(key=lambda item: (item["sourceStart"], item["sourceEnd"]))
        if old and segments == old["segments"]:
            return
        document = {key: record[key] for key in ("sourceId", "sourceRevision", "sourceFingerprint", "source")}
        document.update(schemaVersion=2, timebase="source-seconds", transcriptRevision=revision,
                        rawAsrRef="asr-" + record["id"], segments=segments,
                        alignmentRevision=old.get("alignmentRevision", 0), correctionEvents=old.get("correctionEvents", []))
        _write(folder / f"revision-{revision}.json", document)
        record["transcriptRevision"] = revision

    def patch(self, owner, identifier, expected, edits):
        with self.lock:
            folder, record = self._record(owner, identifier)
            if type(expected) is not int or expected < 1 or expected != record["transcriptRevision"]:
                raise TranscriptError("전사가 바뀌었습니다. 최신 검토본을 다시 열어 주세요.", 409)
            if not isinstance(edits, list) or not 1 <= len(edits) <= 500:
                raise TranscriptError("수정할 전사 문구를 확인해 주세요.")
            document = self._document(folder, record, expected)
            segments = {segment["id"]: segment for segment in document["segments"]}
            next_revision = expected + 1
            seen = set()
            changed = False
            review_changed = False
            for edit in edits:
                if not isinstance(edit, dict) or not isinstance(edit.get("segmentId"), str):
                    raise TranscriptError("전사 발화 번호를 확인해 주세요.")
                segment_id = edit["segmentId"]
                segment = segments.get(segment_id)
                text = edit.get("text", segment and segment["text"])
                if segment is None or segment_id in seen or not isinstance(text, str) or not 1 <= len(text.strip()) <= 3000:
                    raise TranscriptError("수정할 전사 문구를 확인해 주세요.")
                seen.add(segment_id)
                text = " ".join(text.split())
                if text == segment["text"]:
                    if edit.get("reviewStatus") == "approved" and segment["reviewStatus"] != "approved":
                        record.setdefault("reviews", {}).setdefault(str(expected), {})[segment_id] = "approved"
                        segment["reviewStatus"] = "approved"
                        review_changed = True
                    continue
                document["correctionEvents"].append({"segmentId": segment_id, "before": segment["text"], "after": text,
                                                      "origin": "editor", "previousRevision": expected})
                words = _preserve_word_times(segment["words"], text, next_revision, segment_id)
                segment.update(text=text, origin="editor", reviewStatus="approved", words=words,
                               alignmentState="aligned" if words and all(word["alignmentState"] == "aligned" for word in words)
                               else "invalidated")
                changed = True
            if changed:
                document["transcriptRevision"] = next_revision
                _write(folder / f"revision-{next_revision}.json", document)
                record["transcriptRevision"] = next_revision
            if changed or review_changed:
                _write(folder / "state.json", record)
            return self.view(owner, identifier)

    def begin_alignment(self, owner, identifier, expected, segment_ids):
        with self.lock:
            folder, record = self._record(owner, identifier)
            if type(expected) is not int or expected < 1 or expected != record["transcriptRevision"]:
                raise TranscriptError("전사가 바뀌었습니다. 최신 검토본에서 시간을 다시 맞춰 주세요.", 409)
            if record.get("alignmentTask", {}).get("status") in _ACTIVE:
                raise TranscriptError("이미 선택한 발화의 시간을 맞추고 있습니다.", 409)
            if (not isinstance(segment_ids, list) or not 1 <= len(segment_ids) <= 8 or
                    any(not isinstance(item, str) for item in segment_ids) or len(set(segment_ids)) != len(segment_ids)):
                raise TranscriptError("시간을 맞출 문단을 1~8개 선택해 주세요.")
            document = self._document(folder, record, expected)
            segments = [item for item in document["segments"] if item["id"] in segment_ids]
            if len(segments) != len(segment_ids) or any(item["reviewStatus"] != "approved" for item in segments):
                raise TranscriptError("문구를 확인한 발화만 시간 정렬을 요청할 수 있습니다.", 409)
            if segments[-1]["sourceEnd"] - segments[0]["sourceStart"] > 25:
                raise TranscriptError("한 번에 25초 이내의 문단을 선택해 주세요.")
            task_id = uuid4().hex
            record["alignmentTask"] = {"id": task_id, "status": "queued", "transcriptRevision": expected,
                                       "segmentIds": segment_ids}
            _write(folder / "state.json", record)
            return task_id, segments

    def finish_alignment(self, owner, identifier, task_id, result):
        with self.lock:
            folder, record = self._record(owner, identifier)
            task = record.get("alignmentTask", {})
            if task.get("id") != task_id or task.get("status") not in _ACTIVE:
                return
            expected = task["transcriptRevision"]
            task.update(status=result["status"], error=result.get("error"), provenance=result.get("provenance"))
            if expected != record["transcriptRevision"]:
                task["status"] = "stale"
            elif result["status"] in {"aligned", "partial"}:
                document = self._document(folder, record, expected)
                rows = {item["id"]: item for item in result.get("segments", []) if item["id"] in task["segmentIds"]}
                changed = False
                for segment in document["segments"]:
                    row = rows.get(segment["id"])
                    if not row or any(row.get(key) != segment[key] for key in ("text", "sourceStart", "sourceEnd")):
                        continue
                    words = row.get("words", [])
                    if not isinstance(words, list) or [word.get("text") for word in words] != segment["text"].split():
                        continue
                    previous = segment.get("words", [])
                    verified = []
                    cursor = segment["sourceStart"]
                    forced_count = 0
                    for index, word in enumerate(words):
                        start, end = _seconds(word.get("sourceStart")), _seconds(word.get("sourceEnd"))
                        base = previous[index] if len(previous) == len(words) and previous[index]["text"] == word["text"] else None
                        if (word.get("alignmentState") == "aligned" and word.get("origin") == "forced-aligner"
                                and word.get("usesTranscriptRevision") == expected
                                and (not base or base["alignmentState"] != "manual") and start is not None and end is not None
                                and cursor <= start < end <= segment["sourceEnd"]):
                            verified.append({"id": base["id"] if base else f"{segment['id']}:aligned-{index + 1}",
                                             "text": word["text"], "sourceStart": start, "sourceEnd": end,
                                             "alignmentState": "aligned", "origin": "forced-aligner", "usesTranscriptRevision": expected})
                            cursor = end
                            forced_count += 1
                        else:
                            if base and base["sourceStart"] is not None and base["sourceEnd"] is not None:
                                if cursor > base["sourceStart"]:
                                    if base["alignmentState"] == "manual":
                                        forced_count = 0
                                        break
                                    base = {**base, "sourceStart": None, "sourceEnd": None, "alignmentState": "invalidated"}
                                else:
                                    cursor = base["sourceEnd"]
                            verified.append(base or {"id": f"{segment['id']}:unaligned-{index + 1}", "text": word["text"],
                                                     "sourceStart": None, "sourceEnd": None, "alignmentState": "invalidated",
                                                     "origin": "editor", "usesTranscriptRevision": expected})
                    if forced_count:
                        segment.update(words=verified, alignmentState="aligned" if all(
                            item["alignmentState"] in {"aligned", "manual"} for item in verified) else "invalidated")
                        changed = True
                if changed:
                    alignment = document["alignmentRevision"] + 1
                    document["alignmentRevision"] = alignment
                    _write(folder / f"alignment-{expected}-{alignment}.json", document)
                    record.setdefault("alignments", {})[str(expected)] = alignment
                    task["alignmentRevision"] = alignment
                else:
                    task.update(status="failed", error={"code": "alignment-no-verified-words",
                                                        "message": "이 발화의 확인된 새 단어 시간을 찾지 못했어요."})
            _write(folder / "state.json", record)


def _preserve_word_times(original, text, revision, segment_id=""):
    """Retain unchanged unambiguous word evidence, never align new lexical tokens."""
    from difflib import SequenceMatcher

    tokens = text.split()
    before = [item["text"] for item in original]
    proven = {}
    for old, new, size in SequenceMatcher(a=before, b=tokens, autojunk=False).get_matching_blocks():
        for index in range(size):
            term = tokens[new + index]
            if (old == new or before.count(term) == tokens.count(term) == 1):
                proven[new + index] = deepcopy(original[old + index])
    prefix = f"{segment_id}:" if segment_id else ""
    return [proven.get(index, {"id": f"{prefix}edit-{revision}-{index + 1}", "text": token,
                               "sourceStart": None, "sourceEnd": None, "alignmentState": "invalidated",
                               "origin": "editor", "usesTranscriptRevision": revision}) for index, token in enumerate(tokens)]
