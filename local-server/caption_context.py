"""Review-only Korean candidates from the same authored and observed data as the site."""

from functools import lru_cache
import json
from pathlib import Path
import re
import unicodedata

from caption_orthography import _NEGATION_FORM, _PROTECTED_CHARACTERS, _glossary, _quotes, _span_is_protected


_STATIC = Path(__file__).resolve().parent.parent / "dist"
_HANGUL = re.compile(r"[가-힣]+")
_STOP = re.compile(r"[.!?。！？…][”’\"')\]」』]*$")
_EDGE_PUNCTUATION = ".,!?。！？…，:;()[]"
_NAMED_ROLE = re.compile(r"(?<!\S)[가-힣]{2,12}[ \t]+(?:씨|님|작가|기자|대표|교수|팀장|박사|의원)(?:은|는|이|가|을|를|에게|께|과|와|의|도)?(?=\W|$)")


def _json_export(filename, name, fallback):
    """Read only a JSON export literal from the repository. No Node runtime is needed."""
    try:
        script = (_STATIC / filename).read_text(encoding="utf-8")
        marker = re.search(rf"^export const {name} =\s*", script, re.MULTILINE)
        return json.JSONDecoder().raw_decode(script[marker.end():])[0] if marker else fallback
    except (OSError, ValueError):
        return fallback


@lru_cache(maxsize=1)
def _context_data():
    seeds = _json_export("caption-context-candidates.mjs", "PHONETIC_CONTEXT_SEEDS", [])
    trained = _json_export("caption-context-trained.mjs", "CONTEXT_TRAINED", {})
    return seeds, trained.get("candidates", {}) if trained.get("version") == 1 else {}


def _jamo_distance(left, right):
    left = unicodedata.normalize("NFD", left)
    right = unicodedata.normalize("NFD", right)
    row = list(range(len(right) + 1))
    for index, char in enumerate(left, 1):
        next_row = [index]
        for column, other in enumerate(right, 1):
            next_row.append(min(row[column] + 1, next_row[-1] + 1, row[column - 1] + (char != other)))
        row = next_row
    return row[-1]


def _adjacent(left, right):
    return (left["timing"] != "manual" and right["timing"] != "manual"
            and 0 <= right["start"] - left["end"] <= .55 and not _STOP.search(left["text"].rstrip())
            and left.get("speakerId", left.get("speaker")) == right.get("speakerId", right.get("speaker"))
            and left.get("sourceUtterance") == right.get("sourceUtterance"))


def _anchor(tokens, forms, *, before=False):
    for form in forms:
        phrase = form.split()
        nearby = tokens[-len(phrase):] if before else tokens[:len(phrase)]
        if len(nearby) == len(phrase) and all(actual == term or (len(term) >= 2 and actual.startswith(term))
                                              for actual, term in zip(nearby, phrase)):
            return len(phrase)
    return 0


def context_suggestions(cues, glossary=None):
    """Yield single-cue replacements with optional supporting speech in adjacent cues."""
    seeds, observed = _context_data()
    if not seeds:
        return
    terms = _glossary(glossary)
    for index, cue in enumerate(cues):
        if cue["timing"] == "manual":
            continue
        text = cue["text"]
        tokens = list(re.finditer(r"\S+", text))
        before = cues[index - 1] if index > 0 and _adjacent(cues[index - 1], cue) else None
        after = cues[index + 1] if index + 1 < len(cues) and _adjacent(cue, cues[index + 1]) else None
        context = " ".join(item["text"] for item in (before, cue, after) if item)
        if (_PROTECTED_CHARACTERS.search(context) or _NEGATION_FORM.search(context) or _NAMED_ROLE.search(context)
                or _quotes(context) or {"number_or_unit", "proper_term"}.intersection(cue.get("flags", []))):
            continue
        left_edge = before["text"].split() if before else []
        right_edge = after["text"].split() if after else []
        words = [word.group().strip(_EDGE_PUNCTUATION) for word in tokens]
        left_words = [word.strip(_EDGE_PUNCTUATION) for word in left_edge] + words
        right_words = words + [word.strip(_EDGE_PUNCTUATION) for word in right_edge]
        offset = len(before["text"]) + 1 if before else 0
        proposals = {}
        for seed in seeds:
            target = seed["target"]
            if (not _HANGUL.fullmatch(target) or target in terms
                    or any(blocker in context for blocker in seed.get("blockers", []))):
                continue
            aliases = {"".join(alias.split()) for alias in seed.get("aliases", [])}
            count = observed.get(target, {}).get("observed", 0)
            left, right = seed.get("left", []), seed.get("right", [])
            if not (left or right):
                continue
            for first, token in enumerate(tokens):
                left_length = _anchor(left_words[:len(left_edge) + first], left, before=True)
                if left and not left_length:
                    continue
                for stop in range(first + 1, min(first + 3, len(tokens)) + 1):
                    right_length = _anchor(right_words[stop:], right)
                    if right and not right_length:
                        continue
                    begin, end = token.start(), tokens[stop - 1].end()
                    source = "".join(text[begin:end].split())
                    if (source == target or not _HANGUL.fullmatch(source)
                            or _span_is_protected(context, offset + begin, offset + end, terms)):
                        continue
                    if source not in aliases and (not count or len(source) < 3 or source[:2] != target[:2]):
                        continue
                    distance = _jamo_distance(source, target)
                    if not 0 < distance <= 2:
                        continue
                    replacement = text[:begin] + target + text[end:]
                    evidence_start = before["start"] if before and left_length > first else cue["start"]
                    evidence_end = after["end"] if after and right_length > len(tokens) - stop else cue["end"]
                    proposals[replacement] = {
                        "kind": "context", "status": "unreviewed", "rule": seed["id"],
                        "original": text, "suggested_text": replacement, "start": evidence_start, "end": evidence_end,
                        "cue_start": cue["start"], "cue_end": cue["end"],
                        "evidence": {"type": "context_phonetic", "before": text[begin:end], "after": target,
                                     "jamo_distance": distance, "source": seed.get("source"), "observed": count},
                    }
        if len(proposals) == 1:
            yield index, next(iter(proposals.values()))
