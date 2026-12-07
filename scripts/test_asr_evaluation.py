from hashlib import sha256
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import unittest


SPEC = spec_from_file_location("evaluate_asr", Path(__file__).with_name("evaluate-asr.py"))
EVAL = module_from_spec(SPEC)
SPEC.loader.exec_module(EVAL)


class AsrEvaluationTest(unittest.TestCase):
    def test_whitespace_regressions_are_visible_and_empty_reference_counts_insertions(self):
        scores = EVAL.scores("계산에 실수 있어요.", "계산에 실 수 있어요.")
        self.assertEqual(scores["cer_with_spaces"]["insertions"], 1)
        self.assertEqual(scores["cer_without_spaces"]["errors"], 0)
        self.assertEqual(scores["wer"]["errors"], 2)
        self.assertEqual(EVAL.scores("", "제대로 된")["wer"]["insertions"], 2)
        self.assertIsNone(EVAL.scores("", "")["cer_with_spaces"]["rate"])
        self.assertTrue(EVAL.has_literal("조건은 1 2순위입니다", "number", "2"))
        self.assertFalse(EVAL.has_literal("조건은 12순위입니다", "number", "2"))
        self.assertTrue(EVAL.has_literal("철수 씨의 책", "name", "철수 씨"))
        self.assertFalse(EVAL.has_literal("주철수 씨의 책", "name", "철수 씨"))

    def test_timing_requires_explicit_gold_and_counts_missing_invalid_and_reversed(self):
        guessed = [{"id": "one", "start": 0.25, "end": 0.40}, {"id": "two", "start": 0.10, "end": 0.55},
                   {"id": "bad", "start": 0.65, "end": 0.60}]
        self.assertIsNone(EVAL.timing_errors([], guessed))
        gold = [{"id": key, "kind": "word", "start": start, "end": end}
                for key, start, end in (("one", .2, .45), ("two", .4, .5), ("bad", .6, .7), ("miss", .7, .8))]
        results = EVAL.timing_summary(EVAL.timing_errors(gold, guessed, .85))["word"]
        self.assertEqual({key: results[key] for key in ("measured", "missing", "invalid", "out_of_order")},
                         {"measured": 2, "missing": 1, "invalid": 1, "out_of_order": 1})
        self.assertEqual(results["start"], {"median_ms": 175.0, "p95_ms": 300.0})

    def test_regression_rates_and_baseline_are_bound_to_same_fixture(self):
        rows = [{"id": "protected", "split": "regression", "cohort": "synthetic-text-control", "mustPreserve": True,
                 "reference": "실수", "raw": "실수"},
                {"id": "silence", "split": "holdout", "cohort": "synthetic-no-speech", "reference": "", "raw": ""}]
        fixture = {"version": 1, "rows": rows}
        blob = json.dumps(fixture).encode()
        output = {"version": 1, "fixtureSha256": sha256(blob).hexdigest(),
                  "rows": [{"id": "protected", "text": "실 수"}, {"id": "silence", "text": "인식 오류"}]}
        baseline = {**output, "rows": [{"id": "protected", "text": "실수"}, {"id": "silence", "text": ""}]}
        report = EVAL.evaluate(fixture, blob, output, baseline)
        self.assertEqual([item["reason"] for item in report["guard_failures"]],
                         ["protected-text-changed", "visible-text-without-speech"])
        group = report["groups"]["regression/synthetic-text-control"]
        self.assertEqual(group["changes"]["baseline_to_current"]["new_error"], 1)
        self.assertEqual(group["changes"]["raw_to_current"]["wrong_on_previously_exact_rate"], 1)
        self.assertIsNone(group["stages"]["current"]["timing"])
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            EVAL.evaluate(fixture, blob, output, {**baseline, "fixtureSha256": "unrelated"})


if __name__ == "__main__":
    unittest.main()
