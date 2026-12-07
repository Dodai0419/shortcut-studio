from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from aligner import _alignment_token, _map_words
from alignment_review import apply_review_alignment, review_alignment_candidates
from pipeline import _caption_events, _write_srt, approved_caption_cues
from transcript_store import TranscriptError, TranscriptStore


class AlignmentReviewTest(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.source = self.root / "fixture.mp4"
        self.source.write_bytes(b"a fixed fingerprint for a transcript unit test")
        self.store = TranscriptStore(self.root / "transcripts")
        media = {"duration": 20, "audio_index": 1, "video_start": 2.4}
        self.identifier = self.store.begin("owner", self.source, media, {"profile": "standard"})["id"]
        self.store.reserve("owner", self.identifier)

        def recognizer(source, **options):
            return {"status": "succeeded", "windows": [{"id": "window-0001", "sourceStart": 0, "sourceEnd": 20,
                     "status": "succeeded", "rawAsr": [{"text": "원본 문장.", "start": 5, "end": 8,
                     "words": [{"text": "원본", "start": 5.1, "end": 6}]}]}]}

        result = self.store.run("owner", self.identifier, self.source, recognition=recognizer)
        self.segment_id = result["document"]["segments"][0]["id"]
        self.clip = {"id": "clip-01", "start": 4.25, "end": 9, "cues": [
            {"id": "cue-001", "start": .75, "end": 1.85, "text": "원본", "segmentIds": [self.segment_id]},
            {"id": "cue-002", "start": 1.85, "end": 3.75, "text": "문장.", "segmentIds": [self.segment_id]},
        ]}
        self.draft = {"result": {"transcript": {"id": self.identifier, "transcriptRevision": 1}, "clips": [self.clip]}}

    def test_approved_edit_uses_source_clock_once_and_keeps_srt_and_ass_word_events_consistent(self):
        changed = self.store.patch("owner", self.identifier, 1, [{"segmentId": self.segment_id, "text": "원본 자막."}])
        self.assertEqual(changed["transcriptRevision"], 2)
        ticket, [segment] = self.store.begin_alignment("owner", self.identifier, 2, [self.segment_id])
        old_anchor, new_anchor = segment["words"]
        aligned_word = {**new_anchor, "sourceStart": 6.2, "sourceEnd": 7.35, "origin": "forced-aligner",
                        "alignmentState": "aligned", "usesTranscriptRevision": 2}
        self.store.finish_alignment("owner", self.identifier, ticket,
                                    {"status": "aligned", "segments": [{**segment, "words": [old_anchor, aligned_word]}]})
        current = self.store.view("owner", self.identifier)
        first, second = current["document"]["segments"][0]["words"]
        self.assertEqual((first["origin"], first["sourceStart"], second["origin"]), ("asr", 5.1, "forced-aligner"))
        self.assertEqual((current["transcriptRevision"], current["document"]["alignmentRevision"]), (2, 1))
        reviewed = deepcopy(self.clip)
        reviewed["cues"][1]["text"] = "자막."
        existing = approved_caption_cues(reviewed["cues"], reviewed["end"] - reviewed["start"], 24)
        reference = {"transcriptRevision": 2, "alignmentRevision": 1,
                     "selections": [{"clipId": reviewed["id"], "segmentId": self.segment_id}]}
        summary = apply_review_alignment(reference, self.draft, [reviewed], store=self.store, owner="owner", source=self.source)
        self.assertEqual(summary, {"transcriptRevision": 2, "alignmentRevision": 1, "wordCount": 1})
        after = approved_caption_cues(reviewed["cues"], reviewed["end"] - reviewed["start"], 24)
        active = [(start, end) for start, end, ids in _caption_events(after[1], True) if ids]
        self.assertEqual(active, [(1.95, 3.1)])
        baseline = self.root / "baseline.srt"
        rendered = self.root / "aligned.srt"
        _write_srt(baseline, existing)
        _write_srt(rendered, after)
        self.assertEqual(baseline.read_bytes(), rendered.read_bytes())
        stale = {**reference, "alignmentRevision": 2}
        with self.assertRaises(TranscriptError) as error:
            apply_review_alignment(stale, self.draft, [reviewed], store=self.store, owner="owner", source=self.source)
        self.assertEqual(error.exception.status, 409)
        reviewed["cues"][1]["text"] = "다른 자막."
        with self.assertRaises(TranscriptError) as error:
            apply_review_alignment(reference, self.draft, [reviewed], store=self.store, owner="owner", source=self.source)
        self.assertEqual(error.exception.status, 409)

    def test_only_a_complete_unambiguous_utterance_can_be_matched_to_the_draft(self):
        document = self.store.view("owner", self.identifier)["document"]
        [candidate] = review_alignment_candidates(self.clip, document)
        self.assertEqual(candidate["cueIds"], ["cue-001", "cue-002"])
        self.assertEqual(review_alignment_candidates({**self.clip, "start": 5.25}, document), [])
        mixed = deepcopy(self.clip)
        mixed["cues"][1]["segmentIds"].append("other-source-segment")
        self.assertEqual(review_alignment_candidates(mixed, document), [])

    def test_punctuation_is_approved_text_and_wildcards_do_not_claim_word_timing(self):
        text = '“안녕.” 3.5% API 한-글'
        tokens = [_alignment_token(token) for token in text.split()]
        self.assertEqual(tokens, ["안녕", "3.5%", "API", "한-글"])
        segment = {"id": "speech", "text": text, "sourceStart": 5, "sourceEnd": 9}
        model = [{"word": word, "start": .25 + index, "end": .75 + index} for index, word in enumerate(tokens)]
        words, mapped = _map_words(segment, model, set("안녕한글"), 5, 3)
        self.assertEqual(mapped, 1)
        self.assertEqual([word["text"] for word in words], text.split())
        self.assertEqual([word["sourceStart"] for word in words], [5.25, None, None, None])
