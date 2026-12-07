import {HEADLINE_POLICY_VERSION} from "./clip-headline.mjs";

export function headlineRevisions(draft, clip) {
  const transcript = draft.transcriptRef || {};
  return {
    sourceId:transcript.sourceId ?? draft.source?.fingerprint ?? null,
    sourceRevision:transcript.sourceRevision ?? null,
    transcriptRevision:clip.usesTranscriptRevision ?? transcript.transcriptRevision ?? null,
    clipRevision:clip.clipRevision ?? null,
  };
}

function apply(clip, headline) {
  clip.headline = headline;
  clip.title = headline.text;
  clip.headlineMode = headline.mode;
  clip.headlineEvidence = headline.evidence ?? null;
  return clip;
}

export function setInitialHeadline(clip, {mode = "automatic", text = "", suggestion, revision = {}} = {}) {
  const hidden = mode === "none" || mode === "disabled";
  const evidence = mode === "automatic" ? suggestion?.evidence || null : null;
  const candidates = mode === "automatic" ? suggestion?.candidates || [] : [];
  return apply(clip, {
    mode,text:hidden ? "" : mode === "automatic" ? suggestion?.text ?? text : text,
    headlineRevision:1,...revision,approved:hidden,stale:false,
    evidence,evidenceStatus:evidence ? "source-linked" : "unavailable", candidates,
    selectedCandidateId:candidates[0]?.candidateId || null, rejected:suggestion?.rejected || [],
    reasonCode:mode === "disabled" ? "disabled-by-user" : suggestion?.reasonCode || null,
    policyVersion:suggestion?.policyVersion || HEADLINE_POLICY_VERSION,
  });
}

export function upgradeHeadlineState(clip) {
  if (clip.headline) return clip.headline;
  const mode = clip.headlineMode || (clip.title ? "manual" : "none");
  const evidence = clip.headlineEvidence || null;
  apply(clip,{
    mode,text:clip.title || "",headlineRevision:0,approved:Boolean(clip.reviewed),
    stale:false,legacy:true,evidence,evidenceStatus:evidence ? "legacy-unverified" : "unavailable",
    candidates:[],selectedCandidateId:null,reasonCode:mode === "disabled" ? "disabled-by-user" : null,
  });
  return clip.headline;
}

export function invalidateHeadline(clip, nextRevision, reason = "transcript-edited") {
  const headline = upgradeHeadlineState(clip);
  if (headline.mode !== "automatic") {
    if (headline.provenance?.previousEvidence) {
      headline.provenance.evidenceStatus = "stale";
    }
    return headline;
  }
  apply(clip,{
    ...headline,approved:false,stale:true,staleReason:reason,reasonCode:"stale-evidence",
    editEpoch:(headline.editEpoch || 0) + 1,
    staleForTranscriptRevision:nextRevision,needsSuggestion:true,evidenceStatus:"stale",
  });
  return clip.headline;
}

export function changeHeadlineMode(clip, mode, text = clip.title || "") {
  const previous = upgradeHeadlineState(clip);
  if (mode === previous.mode && text === previous.text) return previous;
  const hidden = mode === "none" || mode === "disabled";
  const provenance = previous.mode === "automatic" && previous.evidence
    ? {originalSuggestionId:previous.selectedCandidateId,previousEvidence:previous.evidence,evidenceStatus:previous.evidenceStatus}
    : previous.provenance;
  apply(clip,{
    mode,text:hidden ? "" : text,headlineRevision:(previous.headlineRevision || 0) + 1,
    approved:hidden,stale:mode === "automatic",needsSuggestion:mode === "automatic",
    reasonCode:mode === "disabled" ? "disabled-by-user" : mode === "automatic" ? "stale-evidence" : null,
    evidence:null,evidenceStatus:"unavailable",candidates:[],selectedCandidateId:null,provenance,
  });
  return clip.headline;
}

export function captureHeadlineRequest(draft, clip) {
  return {...headlineRevisions(draft,clip),headlineRevision:clip.headline?.headlineRevision ?? 0,
    editEpoch:clip.headline?.editEpoch ?? 0,clipId:clip.id};
}

export function headlineRequestMatches(draft, clip, ticket) {
  const current = captureHeadlineRequest(draft,clip);
  return clip.headline?.mode === "automatic" && Object.keys(current).every(key => current[key] === ticket[key]);
}

export function applyHeadlineSuggestion(clip, suggestion, revision, candidateId) {
  const previous = upgradeHeadlineState(clip);
  const chosen = candidateId ? suggestion.candidates?.find(candidate => candidate.candidateId === candidateId) : null;
  if (candidateId && !chosen) return previous;
  const proposed = chosen ? {...suggestion,text:chosen.text,evidence:chosen.evidence} : suggestion;
  setInitialHeadline(clip,{mode:"automatic",suggestion:proposed,revision});
  clip.headline.headlineRevision = (previous.headlineRevision || 0) + 1;
  if (chosen) clip.headline.selectedCandidateId = chosen.candidateId;
  return clip.headline;
}

export function headlineReady(clip) {
  const headline = clip.headline;
  return !headline || headline.mode === "none" || headline.mode === "disabled" ||
    (headline.approved && !headline.stale);
}

export function headlineEvidenceTime(evidence, clip) {
  if (!evidence) return null;
  if (Number.isFinite(evidence.sourceStart) && Number.isFinite(evidence.sourceEnd)) {
    const clipTime = sourceTime => Math.round((sourceTime - clip.start) * 1_000_000) / 1_000_000;
    return {start:clipTime(evidence.sourceStart),end:clipTime(evidence.sourceEnd)};
  }
  return {start:evidence.start,end:evidence.end};
}
