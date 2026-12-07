import unittest
from types import SimpleNamespace

from caption_orthography import _kiwi, _safe_line_spacing, review_orthography


class CaptionOrthographyTest(unittest.TestCase):
    def test_literal_nouns_stay_intact_even_if_the_analyzer_claims_a_bound_noun(self):
        class OverconfidentKiwi:
            def space(self, text, **kwargs):
                return text[0] + " " + text[1:]

            def tokenize(self, text):
                return [SimpleNamespace(form=text[0], tag="ETM", start=0, len=1),
                        SimpleNamespace(form="수", tag="NNB", start=text.index("수"), len=1)]

        for text in ("실수 있어요.", "홀수 있어요.", "철수 있어요?"):
            with self.subTest(text=text):
                self.assertEqual(_safe_line_spacing(text, OverconfidentKiwi(), (), ()), (text, []))

    def test_real_kiwi_only_changes_confirmed_bound_noun_boundaries(self):
        if _kiwi() is None:
            self.skipTest("Kiwi model unavailable")
        examples = ["계산에 실수 있어요.", "계산에 실수 없어요.", "이 배열에는 홀수 있어요.", "여기 철수 있어요?",
                    "정도대 대표의 The She’erit에는 30만 원, 3.5%, 2026년이 나옵니다.",
                    "안 된다면 하지 않았습니다.", "자료 ‘제 명대 사유’입니다."]
        for text in examples:
            with self.subTest(text=text):
                result = review_orthography(text, glossary=["정도 대", "The She’erit"])
                self.assertEqual(result["text"], text)
                self.assertEqual(result["spacing_edits"], [])
        result = review_orthography("할수있어요.", transcript_revision=4)
        self.assertEqual(result["text"], "할 수 있어요.")
        self.assertEqual(result["corrections"][0]["transcriptRevision"], 4)
        self.assertEqual(result["corrections"][0]["evidence"]["rules"], ["bound-noun-separate"])

    def test_spelling_proposals_keep_exact_source_range_and_never_overwrite_quotations_or_terms(self):
        text = "‘몇일’이라고 썼고 할께요."
        result = review_orthography(text, transcript_revision=7)
        self.assertEqual(result["text"], text)
        proposal, = result["corrections"]
        start, end = proposal["range"]["start"], proposal["range"]["end"]
        self.assertEqual((proposal["expectedText"], text[start:end], proposal["replacement"]), (text, "할께요", "할게요"))
        self.assertEqual((proposal["status"], proposal["transcriptRevision"]), ("unreviewed", 7))
        protected = review_orthography(text, glossary=["할 께요"])
        self.assertEqual(protected["corrections"], [])


if __name__ == "__main__":
    unittest.main()
