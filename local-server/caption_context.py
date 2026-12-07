"""Review-only Korean candidates from the same authored and observed data as the site."""

from functools import lru_cache
import json
from math import log2
from pathlib import Path
import re
import unicodedata

from caption_orthography import _glossary, _quotes, _span_is_protected


_DATA_PATH = Path(__file__).resolve().parent.parent / "dist" / "data" / "caption-context.v2.json"
_HANGUL = re.compile(r"[가-힣]+")
_STOP = re.compile(r"[.!?。！？…][”’\"')\]」』]*$")
_TOKEN = re.compile(r"[^\W_]+|[^\w\s]")
_NAMED_ROLE = re.compile(r"(?<!\S)(?:[가-힣]{2,12}[ \t]+(?:씨|님|작가|기자|대표|교수|팀장|박사|의원)|[가-힣]{2,4}(?:씨|님))(?:은|는|이|가|을|를|에게|께|과|와|의|도)?(?=\W|$)")
_NUMBER = re.compile(r"\d|[₩$€%％]|(?:[영공일이삼사오육칠팔구십백천만억조]{2,}|한|두|세|네)\s*(?:원|명|점|회|년|월|층|개|초|분)")
_POLARITY = re.compile(r"(?<!\S)(?:안|못|아니[가-힣]*|아닌[가-힣]*|않[가-힣]*|없[가-힣]*)(?!\w)|[가-힣]+(?:않습니다|않았다|없습니다|못했습니다)")
_DISMISSAL_CAUSE = re.compile(r"사유(?:가|는|를|에|로|에요|입니다|이다|예요|인지|라고)?\Z")
_VERIFIED_QUESTION = re.compile(r"(?<!\S)제\s*명대\s+사유가\s+없는\s+것\s+아닌가요(?:[?？.]|$)")
_PROTECTED_FLAGS = re.compile(r"proper[ _-]?term|proper[ _-]?name|number[ _-]?or[ _-]?unit|고유\s*명사|인명|숫자·단위")
_MANUAL_TIMING = {"manual", "imported", "approved"}
_ONSET = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
_VOWEL = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"
_CODA = ("", *"ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ")
_SOUND_GROUPS = (("ㄱㅋㄲ", "ㄷㅌㄸ", "ㅂㅍㅃㅁ", "ㅈㅊㅉ", "ㅅㅆ"),
                 ("ㅏㅓ", "ㅗㅜ", "ㅐㅔㅚㅙㅞ", "ㅑㅕ", "ㅛㅠ", "ㅣㅡ"),
                 ("ㄱㄲㅋㄳㄺ", "ㄷㅌㅅㅆㅈㅊㅎ", "ㅂㅍㅄㄿ", "ㄴㄵㄶ", "ㄹㄼㄽㄾㅀ", "ㅁㄻ"))


def _asset_data():
    try:
        return json.loads(_DATA_PATH.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _key(text):
    return "".join(unicodedata.normalize("NFC", text).split())


def _safe_text(text):
    return isinstance(text, str) and bool(_HANGUL.fullmatch(_key(text))) and 2 <= len(_key(text)) <= 14


def _safe_tokens(tokens, minimum=1):
    return (isinstance(tokens, list) and 1 <= len(tokens) <= 2
            and all(isinstance(token, str) and _HANGUL.fullmatch(token) for token in tokens)
            and minimum <= len("".join(tokens)) <= 14)


def _integer(value):
    return type(value) is int and 0 < value <= 9_007_199_254_740_991


def _valid_asr_pair(pair, sources):
    return (isinstance(pair, dict) and _safe_tokens(pair.get("heardTokens"))
            and all(_integer(pair.get(field)) for field in ("count", "speakers", "utterances"))
            and pair["speakers"] <= pair["utterances"] <= pair["count"]
            and all(isinstance(pair.get(field), str) and pair[field]
                    for field in ("sourceId", "modelId", "revision"))
            and sources.get(pair["sourceId"], {}).get("modelId") == pair["modelId"]
            and sources.get(pair["sourceId"], {}).get("revision") == pair["revision"])


def _context_anchors(entry, side, minimum):
    return [" ".join(item["tokens"]) for item in entry.get("contexts", {}).get(side, [])
            if _safe_tokens(item.get("tokens"), 2) and _integer(item.get("count")) and item["count"] >= minimum]


def compile_caption_dictionary(data, seeds=None):
    """Compile the shared v2 evidence and explain every learned eligibility decision."""
    if not isinstance(data, dict) or data.get("version") != 2:
        data = {}
    entries = data.get("entries", [])
    seeds = data.get("seeds", []) if seeds is None else seeds
    curated = [seed for seed in seeds if _safe_text(seed.get("target")) and seed.get("id")
               and (seed.get("left") or seed.get("right"))]
    curated_keys = {_key(seed["target"]) for seed in curated}
    lookup = {" ".join(entry["targetTokens"]): entry for entry in entries if _safe_tokens(entry.get("targetTokens"))}
    rows = [{**seed, "corpus": lookup.get(seed["target"], {}), "observedPairs": {}, "learned": False} for seed in curated]
    policy = data.get("policy", {})
    sources = {source["id"]: source for source in data.get("sources", [])}
    reasons = {}
    decisions = []
    valid_pairs = 0
    for entry in entries:
        target_tokens = entry.get("targetTokens")
        target = " ".join(target_tokens) if _safe_tokens(target_tokens) else ""
        context_limit = policy.get("minimumContextCount", 3)
        left = _context_anchors(entry, "left", context_limit)
        right = _context_anchors(entry, "right", context_limit)
        entry_reasons = []
        if not target or not isinstance(entry.get("entryId"), str) or not entry["entryId"]:
            entry_reasons.append("invalid-target")
        elif len(_key(target)) == 1:
            entry_reasons.append("standalone-syllable-risk")
        if target and _key(target) in curated_keys:
            entry_reasons.append("already-curated-target")
        phrase_count = entry.get("counts", {}).get("phrase", 0)
        if not _integer(phrase_count) or phrase_count < policy.get("minimumPhraseCount", 2):
            entry_reasons.append("insufficient-phrase-observations")
        if not left or not right:
            entry_reasons.append("insufficient-bilateral-context")
        pairs = entry.get("observedAsrPairs", [])
        if not pairs:
            entry_reasons.append("no-observed-asr")
        pair_decisions = []
        accepted_pairs = {}
        for pair in pairs:
            pair_reasons = []
            if not _valid_asr_pair(pair, sources) or "".join(pair["heardTokens"]) == _key(target):
                pair_reasons.append("invalid-asr-provenance")
            else:
                valid_pairs += 1
                if len("".join(pair["heardTokens"])) == 1:
                    pair_reasons.append("standalone-syllable-risk")
                if (pair["count"] < policy.get("minimumAsrCount", 2)
                        or pair["speakers"] < policy.get("minimumAsrSpeakers", 2)
                        or pair["utterances"] < policy.get("minimumAsrUtterances", 2)):
                    pair_reasons.append("insufficient-independent-asr")
                if not pair_reasons:
                    accepted_pairs[" ".join(pair["heardTokens"])] = pair
            pair_decisions.append({"heardTokens": pair.get("heardTokens", []), "reasonCodes": pair_reasons})
        if pairs and not accepted_pairs:
            entry_reasons.extend(reason for decision in pair_decisions for reason in decision["reasonCodes"])
        entry_reasons = list(dict.fromkeys(entry_reasons))
        eligible = not entry_reasons
        decisions.append({"entryId": entry.get("entryId"), "targetTokens": target_tokens or [],
                          "eligible": eligible, "reasonCodes": entry_reasons, "pairs": pair_decisions})
        for reason in entry_reasons:
            reasons[reason] = reasons.get(reason, 0) + 1
        if eligible:
            rows.append({"id": entry["entryId"], "target": target, "left": left, "right": right,
                         "source": "corpus-collocation", "corpus": entry,
                         "observedPairs": accepted_pairs, "learned": True})
    active_count = len(rows) - len(curated)
    return rows, {"candidateEntries": len(entries), "curatedSeedCount": len(curated),
                  "validObservedAsrPairs": valid_pairs, "activeLearnedCandidates": active_count,
                  "exclusionReasonCounts": reasons, "entries": decisions}


@lru_cache(maxsize=1)
def _context_data():
    return compile_caption_dictionary(_asset_data())


def _sounds(text):
    for char in text:
        order = ord(char) - 0xAC00
        yield _ONSET[order // 588], _VOWEL[order // 28 % 21], _CODA[order % 28]


def _part_cost(left, right, groups, related, different):
    if left == right:
        return 0
    if not left or not right:
        return .42
    return related if any(left in group and right in group for group in groups) else different


def _jamo_distance(left, right):
    left, right = list(_sounds(left)), list(_sounds(right))
    row = [index * .96 for index in range(len(right) + 1)]
    for index, sound in enumerate(left, 1):
        next_row = [index * .96]
        for column, other in enumerate(right, 1):
            cost = sum(_part_cost(a, b, groups, related, different) for a, b, groups, related, different in
                       zip(sound, other, _SOUND_GROUPS, (.24, .27, .22), (.68, .67, .48)))
            next_row.append(min(row[column] + .96, next_row[-1] + .96, row[column - 1] + cost))
        row = next_row
    return row[-1]


def _adjacent(left, right):
    return (left.get("timing") not in _MANUAL_TIMING and right.get("timing") not in _MANUAL_TIMING
            and 0 <= right["start"] - left["end"] <= .65 and not _STOP.search(left["text"].rstrip())
            and left.get("speakerId", left.get("speaker")) == right.get("speakerId", right.get("speaker"))
            and left.get("sourceUtterance") == right.get("sourceUtterance"))


def _anchor(words, forms, boundary, *, before=False, exact=False):
    for form in forms:
        phrase = form.split()
        start = boundary - len(phrase) if before else boundary
        if start < 0:
            continue
        nearby = words[start:start + len(phrase)]
        if len(nearby) == len(phrase) and all(actual[0] == term or (not exact and len(term) >= 2 and actual[0].startswith(term))
                                              for actual, term in zip(nearby, phrase)):
            return start, start + len(phrase), form
    return None


def _tokens(cue, owner):
    return [(unicodedata.normalize("NFC", word.group()), word.start(), word.end(), owner)
            for word in _TOKEN.finditer(cue["text"])] if cue else []


def _candidate(row, cue, words, first, stop, context, context_offset, terms):
    target = row["target"]
    target_key = _key(target)
    left_forms, right_forms = row.get("left", []), row.get("right", [])
    learned = row["learned"]
    if any(blocker in context for blocker in row.get("blockers", [])):
        return None
    left = _anchor(words, left_forms, first, before=True, exact=learned)
    right = _anchor(words, right_forms, stop, exact=learned)
    if (left_forms and left is None) or (right_forms and right is None):
        return None
    next_word = words[stop][0] if stop < len(words) else ""
    if row["id"] == "dismissal-cause" and not _DISMISSAL_CAUSE.fullmatch(next_word):
        return None
    start, end = words[first][1], words[stop - 1][2]
    heard = cue["text"][start:end]
    heard_key = _key(heard)
    if (not _safe_text(heard) or heard_key == target_key or target_key in terms
            or _POLARITY.search(heard) or _POLARITY.search(target)
            or _span_is_protected(context, context_offset + start, context_offset + end, terms)):
        return None
    exact = row["id"] == "dismissal-cause" and target_key == "제명될" and heard_key == "제명대"
    if _POLARITY.search(context) and not (exact and _VERIFIED_QUESTION.search(context)):
        return None
    asr_pair = row["observedPairs"].get(" ".join(unicodedata.normalize("NFC", heard).split()))
    if learned and asr_pair is None:
        return None
    alias = any(_key(item) == heard_key for item in row.get("aliases", []))
    known = alias or asr_pair is not None
    distance = _jamo_distance(heard_key, target_key)
    support = int(left is not None) + int(right is not None)
    if not known and (distance > (1.12 if support == 2 else .88) or abs(len(heard_key) - len(target_key)) > 1):
        return None
    contexts = row["corpus"].get("contexts", {})
    measured = sum(item["count"] for side, at in (("left", first), ("right", stop)) for item in contexts.get(side, [])
                   if _anchor(words, [" ".join(item["tokens"])], at, before=side == "left", exact=True))
    lexical = row["corpus"].get("counts", {}).get("phrase", 0)
    score = (.20 + distance * .30 if known else distance + .25) - support * .16 - min(.20, measured / 100) - min(.08, log2(lexical + 1) / 100)
    window = words[left[0] if left else first:right[1] if right else stop]
    anchors = " · ".join(anchor[2] for anchor in (left, right) if anchor is not None)
    return score, cue["text"][:start] + target + cue["text"][end:], anchors, {
        "type": "context_phonetic", "rule": row["id"],
        "source": "corpus-collocation" if learned else "curated-context", "observedAsr": asr_pair,
        "matched": heard, "correction": target, "distance": round(distance, 3), "contextSupport": support,
        "corpusSupport": measured, "lexicalSupport": lexical, "observedCount": asr_pair["count"] if asr_pair else 0,
        "aliasMatch": alias, "contextCueIndices": list(dict.fromkeys(word[3] for word in window)),
        "span": {"from": start, "to": end}, "autoEligible": False,
    }


def context_suggestions(cues, glossary=None, *, dictionary=None):
    """Yield single-cue replacements with optional supporting speech in adjacent cues."""
    rows = _context_data()[0] if dictionary is None else dictionary
    if not rows:
        return
    glossary_terms = _glossary(glossary)
    for index, cue in enumerate(cues):
        if cue.get("timing") in _MANUAL_TIMING or cue.get("reviewed") is True or cue.get("approved") is True:
            continue
        before = cues[index - 1] if index > 0 and _adjacent(cues[index - 1], cue) else None
        after = cues[index + 1] if index + 1 < len(cues) and _adjacent(cue, cues[index + 1]) else None
        context = " ".join(item["text"] for item in (before, cue, after) if item)
        if _NUMBER.search(context) or _NAMED_ROLE.search(context) or _quotes(context) or _PROTECTED_FLAGS.search(" ".join(cue.get("flags", []))):
            continue
        tagged = (word.get("text", word.get("word", "")) for word in cue.get("words", [])
                  if _PROTECTED_FLAGS.search(" ".join(word.get("review_flags", []) + word.get("reviewFlags", []))))
        terms = (*glossary_terms, *(_key(term) for term in tagged if term))
        left = _tokens(before, index - 1)
        current = _tokens(cue, index)
        words = left + current + _tokens(after, index + 1)
        boundary = len(left) + len(current)
        offset = len(before["text"]) + 1 if before else 0
        proposals = {}
        for first in range(len(left), boundary):
            for stop in range(first + 1, min(first + 5, boundary) + 1):
                for row in rows:
                    result = _candidate(row, cue, words, first, stop, context, offset, terms)
                    if result is not None:
                        score, replacement, _, _ = result
                        if replacement not in proposals or score < proposals[replacement][0]:
                            proposals[replacement] = result
        ranked = sorted(proposals.values(), key=lambda item: item[0])
        if not ranked or (len(ranked) > 1 and ranked[1][0] - ranked[0][0] < .18):
            continue
        _, replacement, anchors, evidence = ranked[0]
        owners = evidence["contextCueIndices"]
        yield index, {
            "kind": "context", "status": "unreviewed", "rule": evidence["rule"],
            "original": cue["text"], "suggested_text": replacement,
            "start": cues[owners[0]]["start"], "end": cues[owners[-1]]["end"],
            "cue_start": cue["start"], "cue_end": cue["end"],
            "reason": f"‘{anchors}’와 이어지는 문맥에서 발음이 비슷한 ‘{evidence['correction']}’을 원음과 비교해 보세요.",
            "evidence": evidence,
        }
