import unittest

from pipeline import _select_range_windows, _select_windows, _window_scorer
from server import parse_settings


class ClipSelectionTest(unittest.TestCase):
    media = {"duration": 60, "fps": 30}
    transcript = [
        (0, 2.5, "안녕하세요 여러분, 오늘도 방문해 주셔서 감사합니다.", ()),
        (2.7, 5.7, "먼저 채널을 소개하고 다음 질문을 시작합니다.", ()),
        (6.0, 9.5, "그리고 다른 영상은 어떤가요?", ()),
        (29.9, 33.1, "자막 검수 시간을 줄이는 핵심 방법은 뭘까요?", ()),
        (33.3, 36.4, "전사 결과와 음성을 비교하고 고유명사를 확인합니다.", ()),
        (36.6, 39.5, "결론은 자막 검수 시간을 10분 줄였습니다.", ()),
        (39.95, 44.0, "그리고 영상 촬영 장비 소개를 시작합니다.", ()),
    ]
    boundaries = [0, 10, 29.8, 39.6, 44, 60]

    def test_both_selection_modes_keep_the_late_question_and_result(self):
        ranged = _select_range_windows(self.media, 1, 7, 13, self.transcript, [], self.boundaries)
        fixed = _select_windows(self.media, 1, 10, self.transcript, [], self.boundaries)
        for windows in (ranged, fixed):
            self.assertEqual(len(windows), 1)
            start, end = windows[0]
            self.assertAlmostEqual(start, 29.8)
            self.assertTrue(39.5 <= end < 39.95)

    def test_ranged_windows_are_disjoint_and_keep_the_requested_duration_bounds(self):
        windows = _select_range_windows(self.media, 2, 7, 13, self.transcript, [], self.boundaries)
        self.assertEqual(len(windows), 2)
        self.assertLessEqual(windows[0][1], windows[1][0])
        for start, end in windows:
            self.assertTrue(7 <= end - start <= 13)

    def test_full_answer_scores_above_an_unfinished_or_mixed_topic_clip(self):
        score = _window_scorer(self.transcript, [], self.boundaries)
        entire = score(29.8, 39.6)
        self.assertGreater(entire, score(29.8, 36.6))
        self.assertGreater(entire, score(29.8, 42.8))

    def test_default_and_enabled_music_settings(self):
        _, _, default = parse_settings({})
        self.assertFalse(default["backgroundMusic"]["enabled"])
        _, _, custom = parse_settings({"bgm_enabled": ["true"], "bgm_track": ["soft-pulse"],
                                       "bgm_mode": ["manual"], "bgm_volume": ["42"]})
        self.assertEqual(custom["backgroundMusic"], {"enabled": True, "track": "soft-pulse",
                                                     "mode": "manual", "volume": 42})


if __name__ == "__main__":
    unittest.main()
