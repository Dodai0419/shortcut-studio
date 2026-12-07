"""Apply an owned alignment snapshot to the exact, already approved clip cues."""

from transcript_store import TranscriptError


def review_alignment_candidates(clip, document):
    """Find complete utterances represented by unambiguous cues in the draft."""
    cues_by_segment = {}
    mixed = set()
    for cue in clip["cues"]:
        identifiers = cue.get("segmentIds", [])
        if len(identifiers) == 1:
            cues_by_segment.setdefault(identifiers[0], []).append(cue)
        else:
            mixed.update(identifiers)
    candidates = []
    for segment in document["segments"]:
        identifier = segment["id"]
        cues = cues_by_segment.get(identifier, [])
        start, end = segment["sourceStart"], segment["sourceEnd"]
        if (not cues or identifier in mixed or start < clip["start"] - .001
                or end > clip["end"] + .001 or end - start > 25):
            continue
        original = " ".join(cue.get("raw_text") or cue["text"] for cue in cues)
        if original.split() != segment["text"].split():
            continue
        candidates.append({"segmentId": identifier, "cueIds": [cue["id"] for cue in cues],
                           "sourceStart": start, "sourceEnd": end, "text": segment["text"]})
    return candidates


def _clip_word_times(cue, source_words, clip_start):
    # Confirmed words can supply highlights only within the approved cue range.
    # Keep displayed text and timing; do not move the cue to fit a new token.
    before = cue.get("words", [])
    tokens = cue["text"].split()
    by_index = before if [word["text"] for word in before] == tokens else [{} for _ in tokens]
    rows = []
    cursor = cue["start"]
    used = 0
    for index, (token, original, word) in enumerate(zip(tokens, by_index, source_words), 1):
        start, end = word.get("sourceStart"), word.get("sourceEnd")
        supported = word.get("origin") == "forced-aligner" and word.get("alignmentState") == "aligned"
        if original.get("timing") != "manual" and supported and start is not None and end is not None:
            local_start = round(start - clip_start, 6)
            local_end = round(end - clip_start, 6)
            if cursor - .001 <= local_start < local_end <= cue["end"] + .001:
                start = max(cursor, local_start)
                end = min(cue["end"], local_end)
                if start < end:
                    manual_conflict = any(start < later["end"] and end > later["start"]
                                          for later in by_index[index:] if later.get("timing") == "manual"
                                          and later.get("start") is not None and later.get("end") is not None)
                    if not manual_conflict:
                        rows.append({"id": original.get("id", word["id"]), "text": token, "start": start, "end": end,
                                     "timing": "aligned", "alignmentState": "aligned", "origin": "forced-aligner",
                                     "usesTranscriptRevision": word["usesTranscriptRevision"]})
                        cursor = end
                        used += 1
                        continue
        start, end = original.get("start"), original.get("end")
        if start is not None and end is not None and cursor <= start < end <= cue["end"]:
            rows.append(original)
            cursor = end
        else:
            rows.append({"id": original.get("id", f"{cue['id']}:word-{index}"), "text": token,
                         "start": None, "end": None, "timing": "invalidated", "alignmentState": "invalidated"})
    if used:
        cue["words"] = rows
        cue["timing"] = "aligned" if all(row["timing"] in {"manual", "aligned"} for row in rows) else "partial"
    return used


def apply_review_alignment(reference, draft, clips, *, store, owner, source):
    """Verify only server-issued references; existing approvals omit this field."""
    original_ref = draft["result"].get("transcript") or {}
    if (not isinstance(reference, dict) or not original_ref.get("id")
            or type(reference.get("transcriptRevision")) is not int or reference["transcriptRevision"] < 1
            or type(reference.get("alignmentRevision")) is not int or reference["alignmentRevision"] < 1
            or not isinstance(reference.get("selections"), list) or not 1 <= len(reference["selections"]) <= 160):
        raise TranscriptError("내보낼 단어 시간과 전사 버전을 확인해 주세요.")
    identifier = original_ref["id"]
    latest = store.view(owner, identifier)
    revision = reference["transcriptRevision"]
    document = latest["document"] or {}
    if (latest["transcriptRevision"] != revision or document.get("alignmentRevision") != reference["alignmentRevision"]):
        raise TranscriptError("단어 시간이나 전사가 바뀌었어요. 현재 자막에서 시간을 다시 맞춰 주세요.", 409)
    store.verify_source(owner, identifier, source, latest["source"]["selectedAudioTrack"], revision)
    original_doc = store.view(owner, identifier, original_ref["transcriptRevision"])["document"]
    originals = {clip["id"]: clip for clip in draft["result"]["clips"]}
    by_clip = {clip["id"]: clip for clip in clips}
    segments = {segment["id"]: segment for segment in document["segments"]}
    used = 0
    seen = set()
    for selection in reference["selections"]:
        if (not isinstance(selection, dict) or not isinstance(selection.get("clipId"), str)
                or not isinstance(selection.get("segmentId"), str)):
            raise TranscriptError("시간을 적용할 자막을 확인해 주세요.")
        clip_id, segment_id = selection["clipId"], selection["segmentId"]
        if (clip_id, segment_id) in seen or clip_id not in originals:
            raise TranscriptError("시간을 적용할 자막을 확인해 주세요.")
        seen.add((clip_id, segment_id))
        candidates = review_alignment_candidates(originals[clip_id], original_doc)
        candidate = next((row for row in candidates if row["segmentId"] == segment_id), None)
        segment = segments.get(segment_id)
        clip = by_clip[clip_id]
        cues = [cue for cue in clip["cues"] if candidate and cue["id"] in candidate["cueIds"]]
        if (not segment or segment["reviewStatus"] != "approved" or not candidate
                or [cue["id"] for cue in cues] != candidate["cueIds"]
                or " ".join(cue["text"] for cue in cues).split() != segment["text"].split()):
            raise TranscriptError("승인한 발화와 현재 자막 문구가 달라요. 시간을 다시 맞춰 주세요.", 409)
        words = segment["words"]
        if [word["text"] for word in words] != segment["text"].split():
            raise TranscriptError("이 발화의 확인된 단어 시간을 찾지 못했어요.", 409)
        cursor = 0
        for cue in cues:
            end = cursor + len(cue["text"].split())
            used += _clip_word_times(cue, words[cursor:end], clip["start"])
            cursor = end
    if not used:
        raise TranscriptError("현재 자막 범위에 사용할 수 있는 단어 시간을 찾지 못했어요.", 409)
    return {"transcriptRevision": revision, "alignmentRevision": reference["alignmentRevision"], "wordCount": used}
