#!/usr/bin/env python3
"""Run local Korean Whisper snapshots on a pinned, independently transcribed audio panel."""

import argparse
from collections import defaultdict
from hashlib import file_digest, sha256
from importlib.metadata import version
import json
from pathlib import Path
import re
from statistics import median
import subprocess
from tempfile import NamedTemporaryFile
from time import perf_counter
import unicodedata
from urllib.request import Request, urlopen

from faster_whisper import WhisperModel
import jiwer
import numpy as np
import pyarrow.parquet as parquet


DEFAULT_MANIFEST = Path(__file__).with_name("fixtures") / "asr-external-audio.v1.json"
METRIC_FIELDS = ("hits", "substitutions", "deletions", "insertions")


def normalized(text):
    return " ".join(unicodedata.normalize("NFC", text).split())


def lexical(text):
    return "".join(char.casefold() for char in normalized(text) if char.isalnum())


def checked_path(source, cache, fetch):
    path = cache / source["file"]
    if not path.exists() and fetch:
        digest = sha256()
        with NamedTemporaryFile(dir=cache, delete=False) as temporary:
            scratch = Path(temporary.name)
            try:
                request = Request(source["download"], headers={"User-Agent": "ShortcutStudioPublicCorpusValidation/1.0 (research audio evaluation)"})
                with urlopen(request, timeout=45) as remote:
                    for block in iter(lambda: remote.read(1_048_576), b""):
                        temporary.write(block)
                        digest.update(block)
                temporary.close()
                if digest.hexdigest() != source["sha256"]:
                    raise ValueError(f"Downloaded source checksum mismatch for {source['id']}")
                scratch.replace(path)
            finally:
                scratch.unlink(missing_ok=True)
    with path.open("rb") as item:
        actual = file_digest(item, "sha256").hexdigest()
    if actual != source["sha256"]:
        raise ValueError(f"Audio source checksum mismatch for {source['id']}")
    return path


def verified_case(case, audio, written, spoken, duration, held_scripts, calibration_scripts):
    written, spoken = normalized(written), normalized(spoken)
    script_hash = sha256(lexical(written).encode()).hexdigest()
    if not written or script_hash in held_scripts or script_hash in calibration_scripts:
        raise ValueError(f"Empty, duplicate or calibration-overlapping script in {case['id']}")
    if sha256(audio).hexdigest() != case["audioSha256"] or sha256(written.encode()).hexdigest() != case["writtenSha256"]:
        raise ValueError(f"Fixture content checksum mismatch for {case['id']}")
    held_scripts.add(script_hash)
    return case, audio, written, spoken, duration


def srt_seconds(timestamp):
    hours, minutes, seconds = timestamp.replace(",", ".").split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def archive_cases(path, subtitle_path, cases):
    captions = {}
    for block in re.split(r"\r?\n\s*\r?\n", subtitle_path.read_text(encoding="utf-8-sig").strip()):
        lines = block.splitlines()
        if len(lines) < 3:
            continue
        start, end = lines[1].split(" --> ")
        captions[int(lines[0])] = (srt_seconds(start), srt_seconds(end), " ".join(lines[2:]))
    audio = path.read_bytes()
    for case in cases:
        start, end = case["startSeconds"], case["endSeconds"]
        declared = case["subtitleIds"]
        inside = [index for index, (left, right, _) in captions.items() if left < end and right > start]
        if inside != declared or any(captions[index][0] < start or captions[index][1] > end for index in inside):
            raise ValueError(f"Archive fixture must contain exactly the declared full subtitle cues: {case['id']}")
        text = " ".join(captions[index][2] for index in declared)
        yield case, audio, text, text, end - start


def source_rows(manifest, cache, fetch):
    output = []
    registered_ids = {source["id"] for source in manifest["sources"]}
    case_ids = [(case["sourceId"], case["id"]) for case in manifest["cases"]]
    if len(case_ids) != len(set(case_ids)) or any(source not in registered_ids for source, _ in case_ids):
        raise ValueError("Audio fixture IDs must be unique within an attributed source")
    held_scripts = set()
    excluded_scripts = set(manifest.get("calibrationScriptSha256", []))
    for source in manifest["sources"]:
        path = checked_path(source, cache, fetch)
        expected = {case["id"]: case for case in manifest["cases"] if case["sourceId"] == source["id"]}
        if source.get("format") == "paired-srt":
            subtitles = checked_path({**source["transcript"], "id": source["id"] + "-subtitles"}, cache, fetch)
            output.extend(verified_case(*case, held_scripts, excluded_scripts) for case in archive_cases(path, subtitles, expected.values()))
            continue
        columns = list(dict.fromkeys(["audio", source["idField"], source["writtenField"], source["spokenField"], source["durationField"]]))
        for batch in parquet.ParquetFile(path).iter_batches(batch_size=16, columns=columns):
            for row in batch.to_pylist():
                if row[source["idField"]] not in expected:
                    continue
                case = expected.pop(row[source["idField"]])
                output.append(verified_case(case, row["audio"]["bytes"], row[source["writtenField"]], row[source["spokenField"]],
                                            row[source["durationField"]], held_scripts, excluded_scripts))
            if not expected:
                break
        if expected:
            raise ValueError(f"Missing fixture IDs: {sorted(expected)}")
    return output


def edits(reference, hypothesis, *, characters=True):
    output = (jiwer.process_characters if characters else jiwer.process_words)(reference, hypothesis)
    stats = {key: int(getattr(output, key)) for key in METRIC_FIELDS}
    return {**stats, "reference_units": stats["hits"] + stats["substitutions"] + stats["deletions"],
            "errors": stats["substitutions"] + stats["deletions"] + stats["insertions"]}


def assess(written, spoken, text):
    no_spaces = lambda item: "".join(item.split())
    return {"written_cer_spaces": edits(written, text), "written_cer_no_spaces": edits(no_spaces(written), no_spaces(text)),
            "spoken_lexical_cer": edits(lexical(spoken), lexical(text)), "written_wer": edits(written, text, characters=False)}


def summarize(rows):
    aggregate = {}
    for key in rows[0]["scores"]:
        total = {field: sum(row["scores"][key][field] for row in rows) for field in (*METRIC_FIELDS, "reference_units", "errors")}
        aggregate[key] = {**total, "rate": round(total["errors"] / total["reference_units"], 6) if total["reference_units"] else None}
    raw_seconds = sum(row["audio_seconds"] for row in rows)
    decode_seconds = sum(row["decode_seconds"] for row in rows)
    return {"utterances": len(rows), "audio_seconds": round(raw_seconds, 3), "decode_seconds": round(decode_seconds, 3),
            "median_decode_seconds": round(median(row["decode_seconds"] for row in rows), 3),
            "real_time_factor": round(decode_seconds / raw_seconds, 6), "blank": sum(not row["text"] for row in rows),
            "timing_out_of_clip_segments": sum(row["timing_out_of_clip_segments"] for row in rows),
            "alignment_error": None, "scores": aggregate}


def audio_waveform(audio, case):
    start = case.get("startSeconds")
    window = [] if start is None else ["-ss", str(start), "-t", str(case["endSeconds"] - start)]
    pcm = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-i", "pipe:0", *window,
                          "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1"],
                         input=audio, stdout=subprocess.PIPE, check=True, timeout=30)
    return np.frombuffer(pcm.stdout, dtype="<f4").copy()


def run(manifest, samples, model_path, profile, threads):
    with (model_path / "model.bin").open("rb") as item:
        model_hash = file_digest(item, "sha256").hexdigest()
    if model_hash != manifest["models"][profile]["sha256"]:
        raise ValueError(f"Model checksum does not match the pinned {profile} snapshot")
    before = perf_counter()
    model = WhisperModel(str(model_path), device="cpu", compute_type="int8", cpu_threads=threads, local_files_only=True)
    load_seconds = perf_counter() - before
    result = []
    cohorts = defaultdict(list)
    for case, audio, written, spoken, duration in samples:
        pcm = audio_waveform(audio, case)
        if not pcm.size or abs(pcm.size / 16000 - duration) > .08:
            raise ValueError(f"Audio duration does not match source metadata for {case['id']}")
        start = perf_counter()
        decoded, _ = model.transcribe(pcm, **manifest["decodeOptions"])
        segments = list(decoded)
        elapsed = perf_counter() - start
        text = normalized(" ".join(segment.text for segment in segments))
        row = {**case, "audio_seconds": round(duration, 5), "decode_seconds": round(elapsed, 5),
               "timing_out_of_clip_segments": sum(int(segment.start < 0 or segment.end < segment.start or segment.end > duration + .02)
                                                   for segment in segments),
               "text": text, "written_reference": written, "spoken_reference": spoken, "scores": assess(written, spoken, text)}
        result.append(row)
        cohorts[case["sourceId"]].append(row)
        print(f"{profile} {case['id']}: {elapsed:.2f}s", flush=True)
    return {"version": 1, "model": manifest["models"][profile], "profile": profile, "cpu_threads": threads,
            "device": "cpu", "compute_type": "int8", "decode_options": manifest["decodeOptions"],
            "package_versions": {name: version(name) for name in ("faster-whisper", "ctranslate2", "pyarrow", "jiwer", "numpy")},
            "ffmpeg": subprocess.check_output(["ffmpeg", "-version"], text=True, timeout=10).splitlines()[0],
            "load_seconds": round(load_seconds, 3), "summary": summarize(result),
            "by_source": {source: summarize(rows) for source, rows in cohorts.items()}, "rows": result}


def review_fixture(report):
    return {"version": 1, "provenance": {"manifest_sha256": report["manifest_sha256"], "model": report["model"],
                                         "decode_options": report["decode_options"]},
            "rows": [{"id": row["id"], "split": row["split"], "cohort": row["sourceId"],
                      "category": row["genre"], "durationSeconds": row["audio_seconds"], "speaker": row.get("speaker"),
                      "reference": row["written_reference"], "spokenReference": row["spoken_reference"], "raw": row["text"],
                      "critical": []} for row in report["rows"]]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--model-dir", type=Path, required=True)
    parser.add_argument("--profile", choices=("small", "turbo"), required=True)
    parser.add_argument("--threads", type=int, default=2)
    parser.add_argument("--fetch", action="store_true", help="Fetch missing pinned public Parquet sources")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--text-fixture", type=Path, help="Write the raw results in evaluate-asr.py input format")
    args = parser.parse_args()
    if not 1 <= args.threads <= 32:
        parser.error("--threads must be between 1 and 32")
    manifest_bytes = args.manifest.read_bytes()
    manifest = json.loads(manifest_bytes)
    if manifest.get("version") != 1:
        raise ValueError("Unsupported audio panel manifest version")
    args.cache.mkdir(parents=True, exist_ok=True)
    samples = source_rows(manifest, args.cache, args.fetch)
    report = run(manifest, samples, args.model_dir, args.profile, args.threads)
    report["manifest_sha256"] = sha256(manifest_bytes).hexdigest()
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if args.text_fixture:
        args.text_fixture.write_text(json.dumps(review_fixture(report), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
