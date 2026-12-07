#!/usr/bin/env python3
"""Estimate compact Korean caption evidence from pinned, attributed sources."""

import argparse
from collections import Counter, defaultdict
from csv import DictReader
from difflib import SequenceMatcher
import hashlib
import json
from pathlib import Path
import re
import sys
import unicodedata
from urllib.request import urlopen

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "local-server"))
from caption_context import compile_caption_dictionary


UGT_REV = "ef0d5a09c2ea1874c7206020f875cbd9cfea2f54"
IPA_REV = "89430482089cb919503f3268a70ed67c815f8a02"
CHATBOT_REV = "a2b2f8e0544c2bdb948677c355cf092bb48e8c2e"
MODEL_REV = "536b0662742c02347bc0e980a01041f333bce120"
DEFAULT_PILOT = Path(__file__).with_name("fixtures") / "caption-context-zeroth.json"
AUTHORED_SEEDS = Path(__file__).with_name("fixtures") / "caption-context-seeds.json"
LEARNED_POLICY = {
    "minimumPhraseCount": 2,
    "minimumContextCount": 3,
    "minimumAsrCount": 2,
    "minimumAsrSpeakers": 2,
    "minimumAsrUtterances": 2,
}
PUBLIC_SHA256 = {
    "ugt-train.json": "5fed8ec6f01bc5c0af19355b4c883c9333acb047a2d21b9a36add17fc5e5875e",
    "ugt-dev.json": "8a27047ff59cb57b80302fda95e5d4ba385e5678774098a332e06360432d4df1",
    "ugt-test.json": "74da9b6c973ebf573732cb336f57f476ce8b078d404ef183c489523d90c88bed",
    "ipa-ko.txt": "369f0c900841e9314c7c8b903a64775f22470b24dc5d59820255e7c077bee87a",
    "chatbot-ko.csv": "1475b6cd400587629532a037bab0e5cfe1966970f593be5f6711f81d1669a790",
}
LEGAL_EXCERPTS = (
    # Each excerpt is independently attested. Do not create training neighbors across them.
    ("assembly-163", "제명"),
    ("assembly-163", "제명이 의결되지 아니하였을 때에는 본회의는 다른 징계의 종류를 의결할 수 있다"),
    ("assembly-163", "징계의 종류는 다음과 같다"),
    ("assembly-164", "징계로 제명된 사람은"),
    ("local-government", "징계에 따라 제명될 때"),
    ("local-government", "징계의 사유"),
    ("local-government", "지방의회는 지방의회의원이 이 법이나 자치법규에 위배되는 행위를 하면 윤리특별위원회의 심사를 거쳐 의결로써 징계할 수 있다"),
)
SOURCES = (
    {"id": "ugtphon-ko", "url": "https://github.com/naver-ai/UGTPHON/tree/" + UGT_REV + "/ko",
     "revision": UGT_REV, "license": "Apache-2.0"},
    {"id": "ipa-dict-ko", "url": "https://github.com/open-dict-data/ipa-dict/blob/" + IPA_REV + "/data/ko.txt",
     "revision": IPA_REV, "license": "CC-BY-SA-4.0"},
    {"id": "songys-chatbot", "url": "https://huggingface.co/datasets/songys/ChatbotData/tree/" + CHATBOT_REV,
     "revision": CHATBOT_REV, "license": "CC-BY-SA-4.0"},
    {"id": "zeroth-small", "url": "https://www.openslr.org/40/",
     "revision": MODEL_REV, "license": "CC-BY-4.0"},
    {"id": "assembly-163", "url": "https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1024573529",
     "revision": "국회법 제163조, 법률 21883", "license": "Korean Copyright Act Article 7 (Korean statute text)"},
    {"id": "assembly-164", "url": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=251467",
     "revision": "국회법 제164조, lsiSeq 251467", "license": "Korean Copyright Act Article 7 (Korean statute text)"},
    {"id": "local-government", "url": "https://www.law.go.kr/lsInfoP.do?lsiSeq=276357",
     "revision": "지방자치법 제90조·제98조, lsiSeq 276357", "license": "Korean Copyright Act Article 7 (Korean statute text)"},
)
HANGUL = re.compile(r"[가-힣]+")
TEXT_TOKENS = re.compile(r"[가-힣]+|[A-Za-z\d]+|[^\w\s]")
WORD_TOKENS = re.compile(r"[가-힣]+|[A-Za-z\d]+")
HANGUL_PHRASE = re.compile(r"[가-힣]+(?:\s[가-힣]+){0,1}\Z")
PARTICLE = re.compile(r"(?:에게|에서|으로|이랑|은|는|이|가|을|를|과|와|에|의|도|로|뿐|만)$")
TOKEN_LIMIT = 600
NEIGHBORS_PER_SIDE = 3


def normalized(text):
    return " ".join(unicodedata.normalize("NFC", text).split())


def strings(value):
    return (value,) if isinstance(value, str) else value or ()


def ordered_counts(counter, limit):
    return sorted(counter.items(), key=lambda item: (-item[1], item[0]))[:limit]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read_pinned(directory, name, url):
    file = directory / name
    if file.exists():
        data = file.read_bytes()
    else:
        with urlopen(url, timeout=45) as response:
            data = response.read()
    if digest(data) != PUBLIC_SHA256[name]:
        raise ValueError(f"Unexpected SHA-256 for {name}")
    if not file.exists():
        file.write_bytes(data)
    return data


def add_context(text, frequencies, neighbors):
    tokens = TEXT_TOKENS.findall(normalized(text))
    for start in range(len(tokens)):
        for end in range(start + 1, min(start + 2, len(tokens)) + 1):
            phrase = tokens[start:end]
            if not all(HANGUL.fullmatch(token) and len(token) <= 8 for token in phrase):
                continue
            target = " ".join(phrase)
            frequencies[target] += 1
            for side, adjacent in (("left", start - 1), ("right", end)):
                if 0 <= adjacent < len(tokens) and HANGUL.fullmatch(tokens[adjacent]):
                    neighbors[target][side, tokens[adjacent]] += 1


def character_distance(left, right):
    row = list(range(len(right) + 1))
    for index, char in enumerate(left, 1):
        next_row = [index]
        for offset, other in enumerate(right, 1):
            next_row.append(min(row[offset] + 1, next_row[-1] + 1, row[offset - 1] + (char != other)))
        row = next_row
    return row[-1]


def near_hangul(left, right):
    left = unicodedata.normalize("NFD", left.replace(" ", ""))
    right = unicodedata.normalize("NFD", right.replace(" ", ""))
    return left != right and character_distance(left, right) <= 3


def likely_confusions(row, dictionary):
    reference = WORD_TOKENS.findall(normalized(row["written_reference"]))
    recognized = WORD_TOKENS.findall(normalized(row["hypothesis"]))
    for kind, start, end, target_start, target_end in SequenceMatcher(None, recognized, reference, autojunk=False).get_opcodes():
        if kind != "replace" or end - start > 2 or target_end - target_start > 2:
            continue
        source = " ".join(recognized[start:end])
        target_words = reference[target_start:target_end]
        target = " ".join(target_words)
        if not HANGUL_PHRASE.fullmatch(source) or not HANGUL_PHRASE.fullmatch(target) or len(target) > 9:
            continue
        if any(critical and (critical in target or critical in source) for critical in row["critical"]):
            continue
        if all(word in dictionary or PARTICLE.sub("", word) in dictionary for word in target_words) and near_hangul(source, target):
            yield source, target


def pilot_report(rows, confusions, dictionary):
    report = {}
    for split in ("calibration", "holdout"):
        split_rows = [row for row in rows if row["split"] == split]
        differences = [list(likely_confusions(row, dictionary)) for row in split_rows]
        targets = [pair for pairs in differences for pair in pairs]
        unchanged = sum(
            HANGUL.findall(row["written_reference"]) == HANGUL.findall(row["hypothesis"])
            for row in split_rows
        )
        report[split] = {"utterances": len(split_rows), "speakers": len({row["speaker_id"] for row in split_rows}),
                         "unchangedHangulUtterances": unchanged,
                         "utterancesWithEligibleSpans": sum(bool(pairs) for pairs in differences),
                         "eligibleReplacementSpans": len(targets),
                         "exactPairMatches": sum(pair in confusions for pair in targets)}
    return report


def chat_partition(chat):
    rows = list(DictReader(chat.decode("utf-8-sig").splitlines()))
    sentences = sorted({normalized(row[column]) for row in rows for column in ("Q", "A") if row[column].strip()})
    partitions = defaultdict(list)
    for sentence in sentences:
        bucket = int(digest(sentence.encode())[:8], 16) % 10
        partitions["holdout" if bucket == 0 else "train"].append(sentence)
    return len(rows), partitions


def heldout_context(sentences, candidates):
    targets = 0
    observed_pairs = 0
    for sentence in sentences:
        tokens = TEXT_TOKENS.findall(normalized(sentence))
        for index, token in enumerate(tokens):
            if token not in candidates:
                continue
            targets += 1
            observed_pairs += any(
                0 <= index + offset < len(tokens) and tokens[index + offset] == neighbor
                for side, neighbor, _ in candidates[token]["neighbors"]
                for offset in (-1 if side == "left" else 1,)
            )
    return {"candidateWordOccurrences": targets, "occurrencesWithAnObservedNeighbor": observed_pairs}


def train(ugt, ipa, chat, pilot, seeds):
    frequencies = Counter()
    neighbors = defaultdict(Counter)
    spellings = defaultdict(Counter)
    attested = defaultdict(Counter)
    for row in ugt["train"]:
        add_context(row["canonical"], frequencies, neighbors)
        for token in row["tokens"]:
            source = normalized(token["text"])
            if not token["is_nc"] or not HANGUL_PHRASE.fullmatch(source):
                continue
            for raw_target in strings(token["canonical"]):
                target = normalized(raw_target)
                if HANGUL.fullmatch(target) and 2 <= len(target) <= 8 and near_hangul(source, target):
                    spellings[target][source] += 1

    legal_words = set()
    for source, excerpt in LEGAL_EXCERPTS:
        add_context(excerpt, frequencies, neighbors)
        for token in HANGUL.findall(excerpt):
            legal_words.add(token)
            attested[token][source] += 1

    chatbot_rows, chatbot_splits = chat_partition(chat)
    for sentence in chatbot_splits["train"]:
        add_context(sentence, frequencies, neighbors)

    dictionary = {}
    for line in ipa.decode("utf-8").splitlines():
        word, separator, pronunciation = line.partition("\t")
        if separator and HANGUL.fullmatch(word) and 1 <= len(word) <= 8:
            dictionary[word] = [variant.strip(" /") for variant in pronunciation.split(",")]

    clean_rows = [row for row in pilot["rows"] if row["category"] == "open_read_speech" and row["reviewed"]]
    calibration = [row for row in clean_rows if row["split"] == "calibration"]
    heldout = [row for row in clean_rows if row["split"] == "holdout"]
    if {row["speaker_id"] for row in calibration} & {row["speaker_id"] for row in heldout}:
        raise ValueError("Zeroth calibration and holdout speakers overlap")
    calibration_scripts = {"".join(WORD_TOKENS.findall(row["written_reference"])) for row in calibration}
    clean_holdout = [
        row for row in heldout
        if "".join(WORD_TOKENS.findall(row["written_reference"])) not in calibration_scripts
    ]
    confusions = Counter()
    pair_speakers = defaultdict(set)
    pair_utterances = defaultdict(set)
    for row in calibration:
        for pair in likely_confusions(row, dictionary):
            confusions[pair] += 1
            pair_speakers[pair].add(row["speaker_id"])
            pair_utterances[pair].add(row["id"])
        add_context(row["written_reference"], frequencies, neighbors)

    targets = {target for target in legal_words | set(spellings) if 2 <= len(target) <= 8}
    targets.update(target for _, target in confusions)
    targets.update(word for word, _ in ordered_counts({
        word: count for word, count in frequencies.items() if word in dictionary and len(word) >= 2 and count >= 2
    }, TOKEN_LIMIT))

    candidates = {}
    entries = []
    asr_pairs = defaultdict(list)
    for (heard, target), count in ordered_counts(confusions, len(confusions)):
        asr_pairs[target].append({"heardTokens": heard.split(), "count": count,
                                 "speakers": len(pair_speakers[heard, target]),
                                 "utterances": len(pair_utterances[heard, target]),
                                 "sourceId": "zeroth-small", "modelId": "Systran/faster-whisper-small", "revision": MODEL_REV})
    for target in sorted(targets):
        base = target[:-1] + "되다" if target.endswith("될") else ""
        contexts = {direction: [{"tokens": [word], "count": count}
                                 for word, count in ordered_counts({word: count for (side, word), count
                                                                   in neighbors[target].items() if side == direction},
                                                                  NEIGHBORS_PER_SIDE)]
                    for direction in ("left", "right")}
        pronunciations = {"ipa": dictionary.get(target, []), "sourceId": "ipa-dict-ko"}
        if base in dictionary:
            pronunciations.update({"lemma": base, "lemmaIpa": dictionary[base]})
        candidates[target] = {"neighbors": [[side, item["tokens"][0], item["count"]]
                                             for side, items in contexts.items() for item in items]}
        entries.append({
            "entryId": "corpus-" + "-".join(target.split()),
            "targetTokens": target.split(),
            "counts": {"phrase": frequencies[target]},
            "contexts": contexts,
            "pronunciations": pronunciations,
            "spellings": [{"heardTokens": heard.split(), "count": count, "sourceId": "ugtphon-ko"}
                          for heard, count in ordered_counts(spellings[target], 3)],
            "attestations": [{"sourceId": source, "count": count} for source, count in ordered_counts(attested[target], 4)],
            "observedAsrPairs": asr_pairs[target],
            "origin": "observed-asr" if asr_pairs[target] else "lexical-context",
        })

    report = {
        "ugtphonSentences": {split: len(rows) for split, rows in ugt.items()},
        "chatbotDialogRows": chatbot_rows,
        "chatbotUniqueSentences": {split: len(rows) for split, rows in chatbot_splits.items()},
        "chatbotHeldoutContext": heldout_context(chatbot_splits["holdout"], candidates),
        "observedTokens": sum(count for target, count in frequencies.items() if " " not in target),
        "distinctObservedTokens": sum(" " not in target for target in frequencies),
        "observedTwoTokenPhrases": sum(count for target, count in frequencies.items() if " " in target),
        "ipaHangulLookupKeys": len(dictionary),
        "ipaSourceLines": len(ipa.splitlines()),
        "legalExcerpts": len(LEGAL_EXCERPTS),
        "zeroth": {**pilot_report(calibration + clean_holdout, confusions, dictionary),
                   "repeatedScriptExcludedFromHoldout": len(heldout) - len(clean_holdout)},
        "candidateEntries": len(candidates),
        "observedAsrPairTypes": len(confusions),
        "ugtObservedSpellingTypes": sum(len(spellings[target]) for target in candidates),
    }
    sources = [dict(source) for source in SOURCES]
    speech_source = next(source for source in sources if source["id"] == "zeroth-small")
    speech_source.update({"modelId": "Systran/faster-whisper-small", "decodeOptions": pilot["meta"]["decode_options"],
                          "computeType": pilot["meta"]["compute_type"]})
    data = {"version": 2, "sources": sources, "policy": LEARNED_POLICY, "seeds": seeds, "entries": entries, "facts": report}
    _, diagnostics = compile_caption_dictionary(data)
    report["activeLearnedCandidates"] = diagnostics["activeLearnedCandidates"]
    report["activeCuratedSeeds"] = diagnostics["curatedSeedCount"]
    report["validObservedAsrPairs"] = diagnostics["validObservedAsrPairs"]
    report["exclusionReasonCounts"] = diagnostics["exclusionReasonCounts"]
    report["observedCandidateDecisions"] = [entry for entry in diagnostics["entries"] if entry["pairs"]]
    report["learnedActivationStatus"] = "active" if report["activeLearnedCandidates"] else "held-for-evidence"
    return data


def write_model(path, json_path, data):
    encoded = json.dumps(data, ensure_ascii=False, indent=2)
    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(encoded + "\n", encoding="utf-8")
    path.write_text("// Generated ES module replica of data/caption-context.v2.json. Attribution: vendor/caption-context/NOTICE.txt.\n"
                    f"export const CONTEXT_TRAINED = {encoded};\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scratch", type=Path, required=True, help="Cache licensed upstream downloads here")
    parser.add_argument("--zeroth-pilot", type=Path, default=DEFAULT_PILOT, help="Frozen public Zeroth ASR evaluation JSON")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--json-output", type=Path, help="Defaults to data/caption-context.v2.json beside --output")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()

    args.scratch.mkdir(parents=True, exist_ok=True)
    root = f"https://raw.githubusercontent.com/naver-ai/UGTPHON/{UGT_REV}/ko"
    ugt = {split: read_pinned(args.scratch, f"ugt-{split}.json", f"{root}/{split}.json")
           for split in ("train", "dev", "test")}
    ipa = read_pinned(args.scratch, "ipa-ko.txt", f"https://raw.githubusercontent.com/open-dict-data/ipa-dict/{IPA_REV}/data/ko.txt")
    zeroth = args.zeroth_pilot.read_bytes()
    pilot = json.loads(zeroth)
    if Path(pilot["meta"]["model_snapshot"]).name != MODEL_REV:
        raise ValueError("Zeroth pilot is not the pinned Whisper small baseline")
    chat = read_pinned(args.scratch, "chatbot-ko.csv", f"https://huggingface.co/datasets/songys/ChatbotData/resolve/{CHATBOT_REV}/ChatbotData.csv")
    seeds = json.loads(AUTHORED_SEEDS.read_text(encoding="utf-8"))
    model = train({split: json.loads(data) for split, data in ugt.items()}, ipa, chat, pilot, seeds)
    model["facts"]["publicInputSha256"] = {**{f"ugt-{split}": digest(data) for split, data in ugt.items()},
                                           "ipa-ko": digest(ipa), "chatbot-ko": digest(chat), "zeroth-pilot": digest(zeroth)}
    write_model(args.output, args.json_output or args.output.parent / "data" / "caption-context.v2.json", model)
    if args.report:
        args.report.write_text(json.dumps(model["facts"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(model["facts"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
