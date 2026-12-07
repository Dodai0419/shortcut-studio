"""Conservative Korean caption spacing and evidence-backed review suggestions."""

from __future__ import annotations

import math
import re
import unicodedata
from functools import lru_cache


_HANGUL = re.compile(r"[가-힣]")
_PROTECTED_CHARACTERS = re.compile(r"[0-9A-Za-z₩%$€±]")
_LITERAL_NOUNS = re.compile(r"(?<![가-힣])(?:실수|홀수|짝수|철수)(?![가-힣])")
_NAME_BEFORE_TITLE = re.compile(r"[가-힣]{2,16}(?=[ \t]*(?:씨|님|작가|기자|대표|교수|팀장|박사|브랜드)"
                                r"(?:은|는|이|가|께|과|의|와|에게|를|을|도)?(?![가-힣]))")
_NUMBER_OR_UNIT = re.compile(r"[+−-]?\d+(?:[.,:/~−–-]\d+)*(?:[백천만억조]\d*)*"
                            r"(?:[ \t]*(?:퍼센트|원|달러|유로|명|개|건|번|회|분|초|시|일|년|월|주|배|kg|km|mL|%|％|‰|℃))?"
                            r"|(?<![가-힣])(?:[영공일이삼사오육칠팔구십백천만억조]+|한|두|세|네)[ \t]*"
                            r"(?:억원|만원|원|명|분|초|회|건|년|%|％)(?![가-힣])")
_FOREIGN_WORD = re.compile(r"[A-Za-z][A-Za-z0-9]*(?:['’_-][A-Za-z0-9]+)*")
_MEANING_SPAN = re.compile(r"(?<![가-힣])(?:(?:안|못)[ \t]+[가-힣]+|(?:아니|아닌|않|없)[가-힣]*|"
                           r"[가-힣]*(?:다면|라면|으면|되면|한다면)|[가-힣]+지[ \t]+않[가-힣]*)(?![가-힣])")
_NEGATION = {"안", "못", "않", "없", "아니", "말", "아니다", "못하", "안되"}
_QUOTATIONS = {"‘": "’", "“": "”", "「": "」", "『": "』", "《": "》", "〈": "〉", "'": "'", '"': '"'}
_BOUND_NOUNS = {"데", "것", "수", "줄", "바", "지", "때", "대로", "만큼", "뿐"}
_PARTICLE_END = r"(?:은|는|이|가|을|를|에|도|만|부터|까지|이면|인데|입니까|입니다|인가요|이죠)?(?![가-힣A-Za-z0-9])"
_SPELLING_RULES = (
    (re.compile(r"(?<![가-힣A-Za-z0-9])몇[ \t]*일" + _PARTICLE_END),
     "며칠", "hangul-27", "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&qna_seq=325880"),
    (re.compile(r"(?<![가-힣A-Za-z0-9])할께요(?![가-힣A-Za-z0-9])"),
     "할게요", "hangul-53", "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&qna_seq=314870"),
)
_SPELLING_SUFFIX = re.compile(r"^(몇[ \t]*일|할께요)")
_NEGATION_FORM = re.compile(r"(?:^|\s)(?:안|못)(?=\s|[가-힣]|$)|않|없|아니|하지\s*말")
_APPROVED_PARTICLE = re.compile(r"(?:에서부터|으로부터|에서|에게|께서|으로|까지|부터|은|는|이|가|을|를|의|에|로|과|와|도|만)")


@lru_cache(maxsize=1)
def _kiwi():
    try:
        from kiwipiepy import Kiwi

        return Kiwi(num_workers=1)
    except (ImportError, OSError, RuntimeError, ValueError):
        return None


def _letters(text):
    return "".join(char for char in unicodedata.normalize("NFC", text) if not char.isspace())


def _space_map(line):
    core = []
    spaces = set()
    prefix = [0]
    for char in line:
        if char.isspace():
            spaces.add(len(core))
        else:
            core.append(char)
        prefix.append(len(core))
    return "".join(core), {index for index in spaces if 0 < index < len(core)}, prefix


def _glossary(glossary):
    if isinstance(glossary, str):
        glossary = re.split(r"[,;\n]+", glossary)
    if not isinstance(glossary, (list, tuple)):
        return ()
    return tuple(dict.fromkeys(_letters(value) for value in glossary[:60]
                               if isinstance(value, str) and _letters(value)))


def _quotes(text):
    stack = []
    spans = []
    close_marks = set(_QUOTATIONS.values()) - set(_QUOTATIONS)
    for index, char in enumerate(text):
        if char == "'" and 0 < index < len(text) - 1 and text[index - 1].isascii() and text[index + 1].isascii():
            if text[index - 1].isalnum() and text[index + 1].isalnum():
                continue
        if stack and char == stack[-1][1]:
            start, _ = stack.pop()
            if not stack:
                spans.append((start, index + 1))
        elif char in _QUOTATIONS:
            stack.append((index, _QUOTATIONS[char]))
        elif char in close_marks and not stack:
            spans.append((0, index + 1))
    if stack:
        spans.append((stack[0][0], len(text)))
    return spans


def _token_key(tokens):
    return tuple((token.form, token.tag) for token in tokens)


def _protected_surface(line):
    patterns = (_LITERAL_NOUNS, _NAME_BEFORE_TITLE, _NUMBER_OR_UNIT, _FOREIGN_WORD, _MEANING_SPAN)
    return [match.span() for pattern in patterns for match in pattern.finditer(line)]


def _token_bounds(line, tokens):
    _, _, positions = _space_map(line)
    return [(token, positions[token.start], positions[token.start + token.len])
            for token in tokens if 0 <= token.start <= token.start + token.len < len(positions)]


def _protected_spans(line, tokens, glossary):
    core, gaps, _ = _space_map(line)
    breaks = [0, *sorted(gaps), len(core)]
    spans = []
    for token, start, end in tokens:
        tag = token.tag.split("-", 1)[0]
        if tag in {"NNP", "SN", "SL", "NR", "SW", "W_URL", "W_EMAIL", "W_HASHTAG"} or token.form in _NEGATION:
            left = max(boundary for boundary in breaks if boundary <= start)
            right = min(boundary for boundary in breaks if boundary >= end)
            spans.append((left, right))
    for term in glossary:
        index = core.find(term)
        while index >= 0:
            spans.append((index, index + len(term)))
            index = core.find(term, index + 1)
    for match in _PROTECTED_CHARACTERS.finditer(core):
        spans.append((match.start(), match.end()))
    return spans


def _boundary_rule(left, right, inserted):
    if not left or not right or any(getattr(token, "oov", False) for token in (*left, *right)):
        return None
    if not inserted:
        # Kiwi tokens can share a surface extent. An ending at the same offset
        # as an independent verb is not evidence that the space can disappear.
        if any(token.tag.startswith(("V", "N", "M", "XR")) for token in right):
            return None
        if any(token.tag.startswith("J") for token in right):
            return "particle-attach"
        if any(token.tag.startswith(("E", "XS")) for token in right):
            return "ending-attach"
        return None
    if any(token.tag == "NNB" and token.form in _BOUND_NOUNS for token in right):
        if any(token.tag == "ETM" for token in left):
            return "bound-noun-separate"
    if any(token.tag == "NNB" and token.form in _BOUND_NOUNS for token in left):
        if any(token.form in {"있", "되", "하"} and token.tag.startswith("V") for token in right):
            return "bound-noun-separate"
    if any(token.tag == "VX" for token in right) and any(token.tag.startswith("E") for token in left):
        return "auxiliary-separate"
    if any(token.tag == "NNG" for token in right) and any(token.tag == "ETM" for token in left):
        return "modifier-separate"
    return None


def _render_spacing(core, spaces):
    return "".join((" " if index in spaces else "") + char for index, char in enumerate(core))


def _safe_line_spacing(line, kiwi, glossary, quoted):
    if not kiwi or not _HANGUL.search(line) or len(line) > 240:
        return line, []
    guess = kiwi.space(line, reset_whitespace=True)
    if guess == line:
        return line, []
    core, original_gaps, positions = _space_map(line)
    new_core, guessed_gaps, _ = _space_map(guess)
    if core != new_core:
        return line, []
    old_tokens, new_tokens = kiwi.tokenize(line), kiwi.tokenize(guess)
    if _token_key(old_tokens) != _token_key(new_tokens):
        return line, []

    bounds = _token_bounds(guess, new_tokens)
    blocked = _protected_spans(guess, bounds, glossary)
    blocked.extend((positions[start], positions[end]) for start, end in _protected_surface(line))
    blocked.extend((positions[a], positions[b]) for a, b in quoted)
    allowed = []
    for boundary in sorted(original_gaps ^ guessed_gaps):
        if any(left <= boundary <= right for left, right in blocked):
            continue
        left = [token for token, _, end in bounds if end == boundary]
        right = [token for token, start, _ in bounds if start == boundary]
        space = boundary in guessed_gaps
        rule = _boundary_rule(left, right, space)
        if rule:
            allowed.append({"offset": boundary, "space": space, "rule": rule})
    if not allowed:
        return line, []
    result_gaps = set(original_gaps)
    for edit in allowed:
        if edit["space"]:
            result_gaps.add(edit["offset"])
        else:
            result_gaps.discard(edit["offset"])
    result = _render_spacing(core, result_gaps)
    if _token_key(kiwi.tokenize(result)) != _token_key(old_tokens):
        return line, []
    return result, allowed


def _span_is_protected(text, start, end, glossary):
    if any(start < right and end > left for left, right in _quotes(text) + _protected_surface(text)):
        return True
    _, _, offsets = _space_map(text)
    index, stop = offsets[start], offsets[end]
    core = _letters(text)
    for term in glossary:
        at = core.find(term)
        while at >= 0:
            if index < at + len(term) and stop > at:
                return True
            at = core.find(term, at + 1)
    return False


def _known_spelling(text, glossary):
    for pattern, replacement, rule, url in _SPELLING_RULES:
        for match in pattern.finditer(text):
            before = _SPELLING_SUFFIX.match(match.group()).group()
            start, end = match.start(), match.start() + len(before)
            if _span_is_protected(text, start, end, glossary):
                continue
            after = text[:start] + replacement + text[end:]
            yield {"kind": "standard_spelling", "status": "unreviewed", "rule": rule,
                   "original": text, "suggested_text": after,
                   "expectedText": text, "range": {"start": start, "end": end}, "replacement": replacement,
                   "evidence": {"type": "orthography_rule", "authority": "국립국어원", "url": url,
                                "before": before, "after": replacement, "offset": start}}


def _seconds(value):
    return value if type(value) in {float, int} and math.isfinite(value) else None


def _paired_spelling(text, glossary, evidence):
    if not isinstance(evidence, (list, tuple)):
        return
    for item in evidence:
        if not isinstance(item, dict) or item.get("kind") != "glossary_second_opinion":
            continue
        before, after = item.get("original"), item.get("suggested_text")
        term = item.get("term")
        if (not isinstance(before, str) or not isinstance(after, str) or not before or not after
                or before == after or _NEGATION_FORM.search(before) or _NEGATION_FORM.search(after)
                or not isinstance(term, str)
                or re.search(r"\d", before + after) or not isinstance(item.get("evidence"), dict)):
            continue
        pair = item["evidence"]
        confidence = _seconds(pair.get("confidence"))
        start, end, alt_start, alt_end = map(_seconds, (item.get("start"), item.get("end"), pair.get("start"), pair.get("end")))
        term_key = _letters(term)
        after_key = _letters(after)
        if (any(value is None for value in (start, end, alt_start, alt_end, confidence))
                or not 0 <= start < end or not 0 <= alt_start < alt_end or not .5 <= confidence <= 1
                or min(end, alt_end) - max(start, alt_start) < .5 * min(end - start, alt_end - alt_start)
                or not isinstance(pair.get("model"), str) or not pair["model"]
                or term_key not in glossary or not after_key.startswith(term_key)):
            continue
        suffix = after_key[len(term_key):]
        if suffix and (not _APPROVED_PARTICLE.fullmatch(suffix) or not _letters(before).endswith(suffix)):
            continue
        matches = list(re.finditer(r"(?<!\w)" + re.escape(before) + r"(?!\w)", text))
        if len(matches) != 1 or _span_is_protected(text, matches[0].start(), matches[0].end(), glossary):
            continue
        match = matches[0]
        yield {"kind": "glossary_second_opinion", "status": "unreviewed", "rule": "paired-audio",
               "original": text, "suggested_text": text[:match.start()] + after + text[match.end():],
               "expectedText": text, "range": {"start": match.start(), "end": match.end()}, "replacement": after,
               "start": start, "end": end,
               "evidence": {"type": "overlapping_audio_model", "model": pair["model"], "start": alt_start,
                            "end": alt_end, "confidence": confidence, "before": before, "after": after}}


def review_orthography(text, *, glossary=None, evidence=(), transcript_revision=None):
    """Return safe whitespace edits and review-only proposals; never rewrite a claim."""
    if not isinstance(text, str):
        raise TypeError("Caption text must be a string.")
    terms = _glossary(glossary)
    normalized = unicodedata.normalize("NFC", text)
    quotes = _quotes(normalized)
    kiwi = _kiwi() if _HANGUL.search(normalized) else None
    lines = []
    edits = []
    offset = 0
    for index, line in enumerate(normalized.split("\n")):
        quoted = [(max(0, start - offset), min(len(line), end - offset)) for start, end in quotes
                  if start < offset + len(line) and end > offset]
        try:
            output, spacing = _safe_line_spacing(line, kiwi, terms, quoted)
        except (OSError, RuntimeError, ValueError, IndexError):
            output, spacing = line, []
        lines.append(output)
        edits.extend({"line": index, **item} for item in spacing)
        offset += len(line) + 1
    corrected = "\n".join(lines)
    changes = [{
        "kind": "spacing", "status": "applied", "rule": "identity-preserving-whitespace",
        "original": normalized, "suggested_text": corrected,
        "expectedText": normalized, "range": {"start": 0, "end": len(normalized)}, "replacement": corrected,
        "edits": edits,
        "evidence": {"type": "morphology_match", "tool": "Kiwi", "rules": sorted({edit["rule"] for edit in edits})},
    }] if edits else []
    changes.extend(_known_spelling(corrected, terms))
    changes.extend(_paired_spelling(corrected, terms, evidence))
    if type(transcript_revision) is int and transcript_revision >= 0:
        for change in changes:
            change["transcriptRevision"] = transcript_revision
    return {"text": corrected, "corrections": changes, "spacing_edits": edits}
