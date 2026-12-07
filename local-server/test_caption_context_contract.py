import json
from pathlib import Path
import unittest

from caption_context import compile_caption_dictionary, context_suggestions


ROOT = Path(__file__).resolve().parent.parent


def read_json(relative_path):
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


def cue(text, **details):
    return {"text": text, "start": 0, "end": 2, "timing": "aligned", **details}


class CaptionContextContractTest(unittest.TestCase):
    def test_public_asset_and_runtime_report_same_reasons_and_skip_public_probe_edits(self):
        data = read_json("dist/data/caption-context.v2.json")
        _, diagnostics = compile_caption_dictionary(data)
        self.assertEqual(diagnostics["candidateEntries"], data["facts"]["candidateEntries"])
        self.assertEqual(diagnostics["curatedSeedCount"], data["facts"]["activeCuratedSeeds"])
        self.assertEqual(diagnostics["validObservedAsrPairs"], 3)
        self.assertEqual(diagnostics["activeLearnedCandidates"], 0)
        self.assertEqual(diagnostics["exclusionReasonCounts"], data["facts"]["exclusionReasonCounts"])
        decisions = [entry for entry in diagnostics["entries"] if entry["pairs"]]
        self.assertEqual(decisions, data["facts"]["observedCandidateDecisions"])
        self.assertTrue(all("insufficient-independent-asr" in entry["reasonCodes"] for entry in decisions))
        self.assertIn("standalone-syllable-risk", next(entry for entry in decisions if entry["entryId"] == "corpus-푼")["reasonCodes"])
        for row in read_json("scripts/fixtures/caption-context-zeroth.json")["rows"]:
            self.assertEqual(list(context_suggestions([cue(row["hypothesis"])])), [], row["id"])

    def test_shared_synthetic_contract_proposes_only_the_observed_phrase_without_mutation(self):
        data = read_json("scripts/fixtures/caption-context-contract.synthetic.json")
        rows, diagnostics = compile_caption_dictionary(data)
        self.assertEqual(diagnostics["activeLearnedCandidates"], 1)
        original = cue(data["probe"]["before"])
        [(index, suggestion)] = context_suggestions([original], dictionary=rows)
        self.assertEqual(index, 0)
        self.assertEqual(original["text"], data["probe"]["before"])
        self.assertEqual(suggestion["suggested_text"], data["probe"]["after"])
        self.assertEqual(suggestion["status"], "unreviewed")
        evidence = suggestion["evidence"]
        self.assertEqual(evidence["source"], "corpus-collocation")
        self.assertEqual(evidence["observedAsr"], data["entries"][0]["observedAsrPairs"][0])
        self.assertEqual((evidence["contextSupport"], evidence["corpusSupport"]), (2, 7))
        self.assertFalse(evidence["aliasMatch"])
        self.assertFalse(evidence["autoEligible"])
        for wording in ("절차를 따지면 교육 보장관이 이미 설명했습니다.",
                        "절차를 따지면 교육보장관이 이미부터 설명했습니다.",
                        "교육보장관이 이미 설명했습니다.", f"‘{original['text']}’"):
            self.assertEqual(list(context_suggestions([cue(wording)], dictionary=rows)), [], wording)
        self.assertEqual(list(context_suggestions([original], ["교육보장관이"], dictionary=rows)), [])
        self.assertEqual(list(context_suggestions([cue(original["text"], approved=True)], dictionary=rows)), [])


if __name__ == "__main__":
    unittest.main()
