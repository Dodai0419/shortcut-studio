import unittest

from caption_context import context_suggestions
from pipeline import (CaptionWord, PRESETS, _caption_anchor, _caption_rows, _caption_text, _clip_cues, _video_title,
                      _review_cues, _wrap, approved_caption_cues)


class CaptionEditorialTest(unittest.TestCase):
    def test_rows_keep_number_and_unit_together_without_losing_word_evidence(self):
        words = tuple(CaptionWord(i / 3, (i + 1) / 3, token, str(i))
                      for i, token in enumerate("실전에서는 결과가 30 퍼센트 향상됩니다".split()))
        rows = _caption_rows(words, 22)
        self.assertEqual([_caption_text(row) for row in rows], ["실전에서는 결과가", "30 퍼센트 향상됩니다"])
        self.assertEqual(sum(rows, ()), words)
        cues = _clip_cues([(0, 2, _caption_text(words), words)], 0, 2, 22)
        self.assertEqual(tuple(word for cue in cues for word in cue.words), words)

    def test_approved_rows_and_times_take_precedence_over_automatic_wrap(self):
        cues = approved_caption_cues([{"start": 0.012, "end": 1.744,
                                       "text": "실전에서는 결과가 30\n퍼센트 향상됩니다"}], 2, 22)
        self.assertEqual(cues[0].text, "실전에서는 결과가 30\n퍼센트 향상됩니다")
        self.assertEqual((cues[0].start, cues[0].end), (0.012, 1.744))

    def test_title_selects_a_later_takeaway_inside_clip(self):
        segments = [
            (0, 2, "안녕하세요 여러분 오늘도 와주셔서 감사해요.", ()),
            (2, 4, "편집 시간을 줄이는 방법부터 볼게요.", ()),
            (4, 6, "자막 검수는 10분이면 끝납니다!", ()),
            (6, 7, "자막 검수 시간을 확인했습니다.", ()),
            (8, 10, "핵심 결과가 300배 차이납니다!", ()),
        ]
        self.assertEqual(_video_title(segments, 0, 7, "강의", 1), "자막 검수는 10분이면 끝납니다!")

    def test_clipped_speech_only_contributes_fully_contained_timed_words(self):
        words = (CaptionWord(0.3, 1.1, "안녕하세요", "0"), CaptionWord(1.2, 1.8, "자막은", "1"),
                 CaptionWord(1.8, 2.5, "검수합니다.", "2"), CaptionWord(2.7, 3.2, "꼭", "3"))
        segment = (0, 4, "안녕하세요 자막은 검수합니다. 꼭 다음 설명을 들으세요", words)
        self.assertEqual(_video_title([segment], 1, 3, "강의", 1), "자막은 검수합니다")
        self.assertEqual(_video_title([(0, 4, segment[2], ())], 1, 3, "강의", 1), "강의 하이라이트 01")

    def test_long_title_is_still_an_excerpt_and_fits_two_rows(self):
        original = "자막 검수를 빠르게 끝내기 위해 정말 중요한 설정을 여기서 전부 상세하게 설명드리겠습니다"
        title = _video_title([(0, 5, original, ())], 0, 5, "강의", 1)
        self.assertTrue(title.endswith("…"))
        self.assertTrue(original.startswith(title[:-1]))
        self.assertLessEqual(len(_wrap(title, 22)), 2)

    def test_automatic_caption_anchor_follows_panel_media_bottom(self):
        lecture = PRESETS["lecture"]
        self.assertEqual(_caption_anchor(lecture, "auto", 16 / 9, True), 1182)
        self.assertEqual(_caption_anchor(lecture, "auto", 16 / 9, False), 1062)
        self.assertEqual(_caption_anchor(lecture, "auto", 9 / 16, True), 1330)
        self.assertEqual(_caption_anchor(PRESETS["creator"], "auto", 16 / 9, False), 1240)

    def test_manual_caption_anchors_preserve_aliases_and_ignore_geometry(self):
        for preset in (PRESETS["lecture"], PRESETS["interview"]):
            for position, alias, expected in (("upper", "top", 538), ("center", "middle", 1037),
                                               ("lower", "bottom", 1440)):
                self.assertEqual(_caption_anchor(preset, position, 16 / 9, True), expected)
                self.assertEqual(_caption_anchor(preset, alias, 9 / 16, False), expected)


class CaptionContextTest(unittest.TestCase):
    def test_shared_context_adds_a_pending_candidate_to_new_asr_rows(self):
        words = tuple(CaptionWord(index * .4, (index + 1) * .4, token, str(index))
                      for index, token in enumerate("제 명대 사유".split()))
        cues = _clip_cues([(0, 2, _caption_text(words), words)], 0, 2, 23)
        draft = _review_cues(cues, use_context=True)[0]
        self.assertEqual(draft["text"], "제 명대 사유")
        self.assertEqual([(word["start"], word["end"]) for word in draft["words"]],
                         [(word.start, word.end) for word in words])
        candidate = next(item for item in draft["corrections"] if item["kind"] == "context")
        self.assertEqual((candidate["suggested_text"], candidate["status"]), ("제명될 사유", "unreviewed"))
        self.assertFalse(any(item["kind"] == "context" for item in _review_cues(cues)[0].get("corrections", [])))

    def test_adjacent_cue_is_evidence_and_keeps_its_own_text_and_times(self):
        cues = [{"start": 0.1, "end": 1.25, "text": "제 명대", "timing": "aligned"},
                {"start": 1.37, "end": 2.5, "text": "사유를 검토합니다.", "timing": "aligned"}]
        [(index, result)] = context_suggestions(cues)
        self.assertEqual((index, result["suggested_text"], result["end"]), (0, "제명될", 2.5))
        self.assertEqual((cues[1]["text"], cues[1]["start"]), ("사유를 검토합니다.", 1.37))
        self.assertEqual(list(context_suggestions([cues[0], {**cues[1], "start": 1.95}])), [])
        self.assertEqual(list(context_suggestions([cues[0], {**cues[1], "speaker": "다른 화자"}])), [])

    def test_context_suggestions_respect_user_words_and_protected_content(self):
        cue = {"start": 0.1, "end": 2, "text": "제 명대 사유", "timing": "aligned"}
        self.assertEqual(list(context_suggestions([cue], ["명대"])), [])
        for text in ("제 명대 사유가 아니다", "홍길동 의원의 제 명대 사유", "제 명대 사유 3가지",
                     "‘제 명대 사유’", "대학교의 제 명대 사유", "제명될 사유"):
            self.assertEqual(list(context_suggestions([{**cue, "text": text}])), [], text)
        self.assertEqual(list(context_suggestions([{**cue, "timing": "manual"}])), [])


if __name__ == "__main__":
    unittest.main()
