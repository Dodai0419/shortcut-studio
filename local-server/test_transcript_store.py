from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from transcript_store import TranscriptError, TranscriptStore


def window(index, status, text=""):
    start = (index - 1) * 10
    chunks = [{"start": start + 1, "end": start + 4, "text": text, "words": [
        {"start": start + 1, "end": start + 2, "word": text.split()[0]},
    ]}] if text else []
    return {"id": f"window-{index:04d}", "sourceStart": start, "sourceEnd": start + 10,
            "rawAsr": chunks, "status": status, "provenance": {"model": "fixture", "device": "cpu"}}


class TranscriptStoreTest(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.source = self.root / "original.mp4"
        self.source.write_bytes(b"candidate video bytes; no audio models necessary")
        self.store = TranscriptStore(self.root / "transcripts")
        self.media = {"duration": 20, "audio_index": 1, "video_start": 2.4}
        self.options = {"profile": "standard", "language": "ko", "cacheable": True}
        self.id = self.store.begin("owner", self.source, self.media, self.options)["id"]

    @staticmethod
    def initial(source, *, on_window, **options):
        first = window(1, "succeeded", "원본 자막")
        second = window(2, "failed")
        on_window(first)
        on_window(second)
        return {"status": "partial", "windows": [first, second]}

    def test_partial_repeat_skips_completed_windows_and_keeps_revisions(self):
        self.assertTrue(self.store.reserve("owner", self.id))
        before = self.store.run("owner", self.id, self.source, recognition=self.initial)
        self.assertEqual((before["status"], before["retryableWindowIds"]), ("partial", ["window-0002"]))
        edit = {"segmentId": before["document"]["segments"][0]["id"], "text": "원본 발화"}
        self.store.patch("owner", self.id, 1, [edit])
        with self.assertRaises(TranscriptError) as conflict:
            self.store.patch("owner", self.id, 1, [edit])
        self.assertEqual(conflict.exception.status, 409)

        def retry(source, *, window_ids, skip_window_ids, **options):
            self.assertEqual(window_ids, ["window-0002"])
            self.assertEqual(skip_window_ids, ["window-0001"])
            return {"status": "succeeded", "windows": [window(2, "succeeded", "다른 발화")]}

        self.assertTrue(self.store.reserve("owner", self.id, retry=["window-0002"]))
        latest = self.store.run("owner", self.id, self.source, recognition=retry, retry=["window-0002"])
        self.assertEqual((latest["status"], latest["transcriptRevision"]), ("succeeded", 3))
        before = self.store.view("owner", self.id, 1)
        self.assertEqual(before["document"]["segments"][0]["text"], "원본 자막")
        first, second = latest["document"]["segments"]
        self.assertEqual((first["text"], second["text"]), ("원본 발화", "다른 발화"))
        self.assertEqual((first["words"][0]["sourceStart"], first["words"][1]["sourceStart"]), (1, None))

    def test_cache_identity_owner_track_and_file(self):
        self.assertEqual(self.store.begin("owner", self.source, self.media, self.options)["id"], self.id)
        self.assertNotEqual(self.store.begin("second", self.source, self.media, self.options)["id"], self.id)
        self.assertNotEqual(self.store.begin("owner", self.source, {**self.media, "audio_index": 2}, self.options)["id"], self.id)
        self.assertNotEqual(self.store.begin("owner", self.source, self.media, {**self.options, "language": "auto"})["id"], self.id)
        with self.assertRaises(TranscriptError):
            self.store.view("second", self.id)
        self.store.reserve("owner", self.id)
        self.store.run("owner", self.id, self.source, recognition=self.initial)
        self.source.write_bytes(b"replaced original")
        with self.assertRaises(TranscriptError):
            self.store.verify_source("owner", self.id, self.source, 1, 1)

    def test_approval_without_text_change_does_not_increment_revision_and_alignment_cannot_replace_words(self):
        self.store.reserve("owner", self.id)
        self.store.run("owner", self.id, self.source, recognition=self.initial)
        first = self.store.view("owner", self.id)["document"]["segments"][0]
        result = self.store.patch("owner", self.id, 1, [{"segmentId": first["id"], "reviewStatus": "approved"}])
        self.assertEqual(result["transcriptRevision"], 1)
        task, [original] = self.store.begin_alignment("owner", self.id, 1, [first["id"]])
        self.assertEqual(original["reviewStatus"], "approved")
        self.store.finish_alignment("owner", self.id, task, {"status": "aligned", "segments": [{**original, "text": "다른 문장"}]})
        after = self.store.view("owner", self.id)["document"]
        self.assertEqual((after["segments"][0]["text"], after["alignmentRevision"]), ("원본 자막", 0))

    def test_restart_marks_only_pending_state_interrupted(self):
        self.store.reserve("owner", self.id)
        restarted = TranscriptStore(self.root / "transcripts")
        self.assertEqual(restarted.view("owner", self.id)["status"], "interrupted")
