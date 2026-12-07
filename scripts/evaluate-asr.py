#!/usr/bin/env python3
"""Compare frozen raw ASR, a recorded release, and the current text-review path."""

import argparse
from collections import defaultdict
from hashlib import sha256
from importlib.metadata import version
import json
import math
from pathlib import Path
import re
from statistics import median
import subprocess
import unicodedata

import jiwer


SCRIPTS = Path(__file__).resolve().parent
PUBLIC_FIXTURE = SCRIPTS / "fixtures" / "asr-eval-public.v1.json"
PUBLIC_BASELINE = SCRIPTS / "fixtures" / "asr-eval-baseline.v1.json"
METRICS = ("cer_with_spaces", "cer_without_spaces", "wer")
CRITICAL_KINDS = ("name", "number", "negation")
NAME_ENDINGS = r"(?:은|는|이|가|을|를|에게|께|과|와|의|도|부터|까지|에서|으로)?"


def normalized(text):
    return " ".join(unicodedata.normalize("NFC", text).split())


def compact(text):
    return "".join(normalized(text).split())


def script_key(text):
    return "".join(char.casefold() for char in normalized(text) if char.isalnum())


def metric(output):
    details = {name: getattr(output, name) for name in ("hits", "substitutions", "deletions", "insertions")}
    errors = details["substitutions"] + details["deletions"] + details["insertions"]
    units = details["hits"] + details["substitutions"] + details["deletions"]
    return {**details, "errors": errors, "reference_units": units, "rate": round(errors / units, 6) if units else None}


def scores(reference, text):
    reference, text = normalized(reference), normalized(text)
    return {
        "cer_with_spaces": metric(jiwer.process_characters(reference, text)),
        "cer_without_spaces": metric(jiwer.process_characters(compact(reference), compact(text))),
        "wer": metric(jiwer.process_words(reference, text)),
    }


def has_literal(text, kind, term):
    canonical = compact(term)
    if not canonical:
        return False
    if kind == "number":
        # Spaces between separately annotated numbers remain number boundaries.
        pattern = re.escape(canonical) if canonical.isdigit() else r"\s*".join(map(re.escape, canonical))
        return bool(re.search(rf"(?<!\d){pattern}(?!\d)", normalized(text)))
    if kind == "name":
        spaced = r"\s*".join(map(re.escape, canonical))
        return bool(re.search(rf"(?<![\w]){spaced}{NAME_ENDINGS}(?![\w])", normalized(text)))
    return canonical in compact(text)


def release_rows(data, input_hash):
    if data.get("version") != 1 or data.get("fixtureSha256") != input_hash:
        raise ValueError("Saved output does not match this fixture's version and SHA-256")
    rows = {row["id"]: row for row in data["rows"]}
    if len(rows) != len(data["rows"]):
        raise ValueError("Saved output has duplicate fixture IDs")
    return rows


def partition(rows):
    ids = set()
    calibration = [row for row in rows if row["split"] == "calibration" and row["cohort"] == "public-read-speech"]
    known_speakers = {row["speaker"] for row in calibration}
    known_scripts = {script_key(row["reference"]) for row in calibration}
    included, excluded = [], []
    for row in rows:
        if not row["id"] or row["id"] in ids:
            raise ValueError(f"Invalid or duplicate fixture ID: {row['id']}")
        ids.add(row["id"])
        for term in row.get("critical", []):
            if term["kind"] not in CRITICAL_KINDS or not has_literal(row["reference"], term["kind"], term["text"]):
                raise ValueError(f"Critical literal not found in reference for {row['id']}: {term}")
        reasons = []
        if row["split"] == "holdout" and row["cohort"] in ("public-read-speech", "synthetic-music-mix"):
            if row["speaker"] in known_speakers:
                reasons.append("speaker-in-calibration")
            if script_key(row["reference"]) in known_scripts:
                reasons.append("script-in-calibration")
        if reasons:
            excluded.append({"id": row["id"], "reasons": reasons})
        else:
            included.append(row)
    return included, excluded


def timing_valid(timing):
    values = (timing.get("start"), timing.get("end"))
    return all(type(value) in (int, float) and math.isfinite(value) for value in values) and 0 <= values[0] < values[1]


def timing_errors(truth, prediction, duration=None):
    if not truth:
        return None
    indexed = {item["id"]: item for item in prediction or []}
    records = []
    last_start = {}
    for item in truth:
        if not timing_valid(item) or item["kind"] not in ("cue", "word"):
            raise ValueError(f"Invalid gold timing {item}")
        guess = indexed.get(item["id"])
        result = {"id": item["id"], "kind": item["kind"]}
        if guess is None:
            result["status"] = "missing"
        elif not timing_valid(guess) or (duration is not None and guess["end"] > duration + 1e-6):
            result["status"] = "invalid"
        else:
            out_of_order = guess["start"] < last_start.get(item["kind"], -math.inf)
            last_start[item["kind"]] = guess["start"]
            result.update({"status": "measured", "out_of_order": out_of_order,
                           "start_abs_ms": abs(guess["start"] - item["start"]) * 1000,
                           "end_abs_ms": abs(guess["end"] - item["end"]) * 1000})
        records.append(result)
    return records


def percentile(sorted_values, pct):
    return sorted_values[max(0, math.ceil(pct * len(sorted_values)) - 1)]


def timing_summary(records):
    if not records:
        return None
    summary = {}
    for kind in ("cue", "word"):
        items = [record for record in records if record["kind"] == kind]
        measured = [record for record in items if record["status"] == "measured"]
        result = {"gold_items": len(items), "measured": len(measured),
                  "missing": sum(record["status"] == "missing" for record in items),
                  "invalid": sum(record["status"] == "invalid" for record in items),
                  "out_of_order": sum(record["out_of_order"] for record in measured)}
        if measured:
            for boundary in ("start", "end"):
                values = sorted(record[f"{boundary}_abs_ms"] for record in measured)
                result[boundary] = {"median_ms": round(median(values), 3), "p95_ms": round(percentile(values, .95), 3)}
        if items:
            summary[kind] = result
    return summary


def stage(row, result, include_text):
    text = result["text"]
    compared = scores(row["reference"], text)
    critical = [{"kind": term["kind"], "present": has_literal(text, term["kind"], term["text"]),
                 **({"literal": term["text"]} if include_text else {})} for term in row.get("critical", [])]
    return {"scores": compared, "critical": critical, "pending": result.get("pending", 0), "applied": result.get("applied", 0),
            "negative_visible_text": bool(normalized(text)) if not normalized(row["reference"]) else None,
            "timing": timing_errors(row.get("referenceTiming"), result.get("timing"), row.get("durationSeconds")),
            **({"text": text} if include_text else {})}


def raw_result(row):
    supplied = row.get("cue")
    timing = row.get("rawTiming")
    if timing is None and supplied is not None:
        timing = [{"id": row["id"], "start": supplied.get("start"), "end": supplied.get("end")}]
        timing.extend(word for word in supplied.get("words", []) if word.get("id"))
    return {"text": row["raw"], "timing": timing}


def compare(before, after, before_text, after_text):
    changed = normalized(before_text) != normalized(after_text)
    starting = before["scores"]["cer_with_spaces"]["errors"]
    final = after["scores"]["cer_with_spaces"]["errors"]
    return {"changed": changed, "worse": final > starting, "improved": final < starting,
            "new_error": starting == 0 and final > 0, "recovered": starting > 0 and final == 0,
            "unchanged_with_review": not changed and after["pending"] > 0, "started_exact": starting == 0,
            "delta_errors": {key: after["scores"][key]["errors"] - before["scores"][key]["errors"] for key in METRICS},
            "critical_lost": [original["kind"] for original, revised in zip(before["critical"], after["critical"])
                              if original["present"] and not revised["present"]]}


def aggregate(stages):
    metrics = {}
    for key in METRICS:
        reference_units = sum(stage["scores"][key]["reference_units"] for stage in stages)
        details = {field: sum(stage["scores"][key][field] for stage in stages)
                   for field in ("hits", "substitutions", "deletions", "insertions", "errors")}
        metrics[key] = {**details, "reference_units": reference_units,
                        "rate": round(details["errors"] / reference_units, 6) if reference_units else None}
    critical = {}
    for kind in CRITICAL_KINDS:
        items = [term for stage in stages for term in stage["critical"] if term["kind"] == kind]
        critical[kind] = {"total": len(items), "missed": sum(not term["present"] for term in items)}
    negatives = [stage["negative_visible_text"] for stage in stages if stage["negative_visible_text"] is not None]
    return {"scores": metrics, "critical": critical, "negative": {"total": len(negatives), "visible_text": sum(negatives)},
            "pending": sum(stage["pending"] for stage in stages), "applied": sum(stage["applied"] for stage in stages),
            "timing": timing_summary([record for item in stages for record in (item["timing"] or [])])}


def summarize_comparisons(comparisons, from_scores, to_scores):
    fields = ("changed", "worse", "improved", "new_error", "recovered", "unchanged_with_review", "started_exact")
    totals = {field: sum(item[field] for item in comparisons) for field in fields}
    started_wrong = len(comparisons) - totals["started_exact"]
    return {**totals, "started_wrong": started_wrong,
            "wrong_on_previously_exact_rate": totals["new_error"] / totals["started_exact"] if totals["started_exact"] else None,
            "recover_originally_wrong_rate": totals["recovered"] / started_wrong if started_wrong else None,
            "delta_errors": {key: sum(item["delta_errors"][key] for item in comparisons) for key in METRICS},
            "delta_rate": {key: round(to_scores[key]["rate"] - from_scores[key]["rate"], 6)
                           if to_scores[key]["rate"] is not None and from_scores[key]["rate"] is not None else None for key in METRICS},
            "critical_lost": {kind: sum(item["critical_lost"].count(kind) for item in comparisons) for kind in CRITICAL_KINDS}}


def evaluate(fixture, raw_blob, current, baseline=None, include_text=False):
    if fixture.get("version") != 1:
        raise ValueError("Unsupported fixture version")
    input_hash = sha256(raw_blob).hexdigest()
    included, excluded = partition(fixture["rows"])
    current_rows = release_rows(current, input_hash)
    baseline_rows = release_rows(baseline, input_hash) if baseline else None
    expected_ids = {row["id"] for row in fixture["rows"]}
    if set(current_rows) != expected_ids or (baseline_rows is not None and set(baseline_rows) != expected_ids):
        raise ValueError("Saved output IDs must exactly match fixture IDs")
    fixtures = []
    groups = defaultdict(list)
    failures = []
    stage_names = ("raw", "baseline", "current") if baseline_rows is not None else ("raw", "current")
    comparison_names = [("raw", "current")] + ([("baseline", "current")] if baseline_rows is not None else [])
    for row in included:
        result = {"raw": raw_result(row), "current": current_rows[row["id"]]}
        if baseline_rows is not None:
            result["baseline"] = baseline_rows[row["id"]]
        stages = {key: stage(row, result[key], include_text) for key in stage_names}
        deltas = {f"{before}_to_{after}": compare(stages[before], stages[after], result[before]["text"], result[after]["text"])
                  for before, after in comparison_names}
        entry = {"id": row["id"], "split": row["split"], "cohort": row["cohort"],
                 "category": row.get("category"), "speaker": row.get("speaker"), "stages": stages, "changes": deltas,
                 **({"reference": row["reference"]} if include_text else {})}
        fixtures.append(entry)
        groups[f"{row['split']}/{row['cohort']}"].append(entry)
        if row.get("mustPreserve") and result["current"]["text"] != row["raw"]:
            failures.append({"id": row["id"], "reason": "protected-text-changed"})
        if row["cohort"] == "synthetic-no-speech" and stages["current"]["negative_visible_text"]:
            failures.append({"id": row["id"], "reason": "visible-text-without-speech"})
    group_report = {}
    for name, entries in sorted(groups.items()):
        stages = {key: aggregate([entry["stages"][key] for entry in entries]) for key in stage_names}
        group_report[name] = {"fixtures": len(entries), "speakers": len({entry["speaker"] for entry in entries if entry["speaker"] is not None}),
                              "stages": stages, "changes": {f"{before}_to_{after}": summarize_comparisons(
                                  [entry["changes"][f"{before}_to_{after}"] for entry in entries], stages[before]["scores"], stages[after]["scores"])
                                  for before, after in comparison_names}}
    return {"version": 1, "fixture_sha256": input_hash, "jiwer_version": version("jiwer"),
            "normalization": "NFC; collapse internal whitespace; keep punctuation and case; no-space CER additionally removes all spaces",
            "timing_policy": "Boundary errors only where referenceTiming supplies gold; 95th percentile uses nearest rank",
            "provenance": fixture.get("provenance"), "current_runtime": current.get("runtime"),
            "baseline_runtime": {"revision": baseline.get("revision"), **baseline.get("runtime", {})} if baseline else None,
            "excluded": excluded, "groups": group_report, "fixtures": fixtures, "guard_failures": failures}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    fixtures = parser.add_mutually_exclusive_group(required=True)
    fixtures.add_argument("--public-fixture", action="store_true", help="Use the checked-in public ASR and release snapshots")
    fixtures.add_argument("--fixture", type=Path, help="Use an independent fixture with frozen raw ASR")
    parser.add_argument("--baseline", type=Path, help="Compare to Node runtime output for the exact same fixture")
    parser.add_argument("--dist", type=Path, help="Evaluate an isolated dist directory using the same review driver")
    parser.add_argument("--output", type=Path, help="Save the full JSON report")
    parser.add_argument("--summary", action="store_true", help="Omit per-fixture records from stdout")
    parser.add_argument("--include-text", action="store_true", help="Include full reference and output strings in the report")
    parser.add_argument("--check", action="store_true", help="Fail if protected text changes or no-speech produces a caption")
    args = parser.parse_args()

    path = PUBLIC_FIXTURE if args.public_fixture else args.fixture
    baseline_path = args.baseline or (PUBLIC_BASELINE if args.public_fixture else None)
    raw_blob = path.read_bytes()
    fixture = json.loads(raw_blob)
    runner = ["node", str(SCRIPTS / "evaluate-asr-runtime.mjs"), str(path)]
    if args.dist:
        runner.append(str(args.dist))
    current = json.loads(subprocess.run(runner, check=True, stdout=subprocess.PIPE, timeout=60).stdout)
    baseline = json.loads(baseline_path.read_bytes()) if baseline_path else None
    report = evaluate(fixture, raw_blob, current, baseline, args.include_text)
    if args.output:
        args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    printable = {key: value for key, value in report.items() if not args.summary or key != "fixtures"}
    print(json.dumps(printable, ensure_ascii=False, indent=2))
    return int(args.check and bool(report["guard_failures"]))


if __name__ == "__main__":
    raise SystemExit(main())
