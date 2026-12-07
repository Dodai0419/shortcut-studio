"""Reproduce word-time stability for a published, approved Korean utterance."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from statistics import median
import sys
from tempfile import TemporaryDirectory
import wave

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "local-server"))

from aligner import align_approved_segments
from asr import SAMPLE_RATE, audio_samples


SOURCE = ROOT / "dist/assets/sample-ko.mp4"
SOURCE_HASH = "0c28a2ebf153811f237856aef02993f9ec87adbd50367df4becd919a5f4b55fe"
UTTERANCE = "112_003_1040"
APPROVED_TEXT = ("새로 길들이기 시작한 유익한 습관이 정착되기까지는 보통 시간이 걸리는데 "
                 "수 주에서 수개월이 걸리기도 합니다.")
SOURCE_START, SOURCE_END = 1.2, 10.1
# First and last speech envelope landmarks from the original signal, not a model.
# ffmpeg -i dist/assets/sample-ko.mp4 -t 12 -vn -af 'silencedetect=noise=-40dB:d=0.10' -f null -
ENERGY_ONSET, ENERGY_OFFSET = 1.699521, 9.794208
BASE_GAP = 7.2
NEW_START = 2.55
INSERTED_SILENCE = .48


def get_alignment(path, start, end, *, audio_index=None):
    source = {"id": UTTERANCE, "text": APPROVED_TEXT, "sourceStart": start, "sourceEnd": end,
              "reviewStatus": "approved", "words": []}
    result = align_approved_segments(path, [source], source_revision="sha256:" + sha256(path.read_bytes()).hexdigest(),
                                     transcript_revision=1, audio_index=audio_index)
    if result["status"] not in {"aligned", "partial"}:
        raise SystemExit(f"Alignment unavailable: {result['error']}")
    [segment] = result["segments"]
    if any(segment[key] != value for key, value in source.items() if key != "words"):
        raise SystemExit("Alignment changed the approved cue or source range")
    return segment["words"], result["provenance"]


def make_controlled_wav(path, pcm, added_pause):
    """Move the source and insert a sample-exact pause within its measured silence."""
    insert = round((BASE_GAP - SOURCE_START) * SAMPLE_RATE)
    shift_samples = round(NEW_START * SAMPLE_RATE)
    silence_samples = round(added_pause * SAMPLE_RATE)
    with wave.open(str(path), "wb") as writer:
        writer.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        writer.writeframesraw(b"\0\0" * shift_samples)
        writer.writeframesraw(pcm[:insert].tobytes())
        writer.writeframesraw(b"\0\0" * silence_samples)
        writer.writeframes(pcm[insert:].tobytes())
    return (shift_samples + len(pcm) + silence_samples) / SAMPLE_RATE


def measure_shift(reference, transformed, added_pause):
    if [word["text"] for word in reference] != [word["text"] for word in transformed]:
        raise SystemExit("The aligned token sequences differ")
    measurements = []
    for first, second in zip(reference, transformed):
        if not all(word["alignmentState"] == "aligned" and word["origin"] == "forced-aligner" for word in (first, second)):
            continue
        for field in ("sourceStart", "sourceEnd"):
            original_time = first[field]
            # A boundary physically after the insertion is expected to inherit both offsets.
            expected = original_time + NEW_START - SOURCE_START + (added_pause if original_time >= BASE_GAP else 0)
            measurements.append({"word": first["text"], "boundary": field, "original": original_time,
                                 "expected": round(expected, 6), "observed": second[field],
                                 "absoluteErrorMs": round(abs(second[field] - expected) * 1000, 2)})
    if not measurements:
        raise SystemExit("No shared confirmed word boundaries were available")
    errors = [point["absoluteErrorMs"] for point in measurements]
    return {"pairedWordBoundaries": len(measurements), "addedPauseSeconds": added_pause,
            "medianShiftErrorMs": median(errors), "maximumShiftErrorMs": max(errors),
            "boundariesWithin80Ms": sum(error <= 80 for error in errors), "measurements": measurements}


def evaluate():
    source_hash = sha256(SOURCE.read_bytes()).hexdigest()
    if source_hash != SOURCE_HASH:
        raise SystemExit("Public source checksum differs from this reference")
    reference, provenance = get_alignment(SOURCE, SOURCE_START, SOURCE_END, audio_index=1)
    audio = audio_samples(SOURCE, SOURCE_START, SOURCE_END - SOURCE_START, audio_index=1)
    pcm = (audio * 32768).astype("<i2")
    controls = {}
    with TemporaryDirectory(prefix="shortcut-alignment-evaluation-") as temporary:
        for name, added_pause in (("shiftOnly", 0), ("shiftAndPause", INSERTED_SILENCE)):
            fixture = Path(temporary) / f"{name}.wav"
            end = make_controlled_wav(fixture, pcm, added_pause)
            transformed, _ = get_alignment(fixture, NEW_START, end)
            controls[name] = measure_shift(reference, transformed, added_pause)
    return {"source": "dist/assets/sample-ko.mp4", "sourceSha256": source_hash, "utterance": UTTERANCE,
            "attribution": "Zeroth-Korean, Zeroth Project (Lucas Jo, Wonkyum Lee), CC BY 4.0, https://www.openslr.org/40/",
            "model": provenance, "expectedWordCount": len(APPROVED_TEXT.split()),
            "fixtureShiftSeconds": round(NEW_START - SOURCE_START, 6), "controls": controls,
            "measuredSpeechEnvelopeSeconds": [ENERGY_ONSET, ENERGY_OFFSET],
            "alignedSpeechEnvelopeSeconds": [reference[0]["sourceStart"], reference[-1]["sourceEnd"]],
            "scope": "Sample-exact offset and pause control, plus acoustic envelope landmarks. No human-labeled word boundaries."}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Write the reproducible report to this path")
    args = parser.parse_args()
    report = evaluate()
    payload = json.dumps(report, indent=2, ensure_ascii=False) + "\n"
    if args.output:
        args.output.write_text(payload, encoding="utf-8")
    else:
        print(payload, end="")
