const NEEDS_LEAD = /^(?:그런데|그래서|그것은|그거는|그렇다면|반면에|반대로|하지만|다만|그러나|이(?:는|것은))\b|^(?:그런데|그래서|그것은|그거는|그렇다면|반면에|반대로|하지만|다만|그러나)\s/u;
const NEEDS_FOLLOWUP = /(?:다만|하지만|조건은|예외는|그렇다면|그러나|정정하|실제로는)/u;
const QUESTION_END = /[?？]|(?:나요|까요|습니까)(?:[.?!]|$)/u;

export function highlightEvidence(window, speech, {reason, revision = 1, coverage = null} = {}) {
  const [start,end] = window;
  const inside = speech.filter(cue => cue.end > start && cue.start < end);
  const before = speech.findLast(cue => cue.end <= start && cue.end >= start - 3);
  const after = speech.find(cue => cue.start >= end && cue.start <= end + 3);
  const first = inside[0], last = inside.at(-1);
  const risks = [];
  if (first?.start < start - .000001 || last?.end > end + .000001) risks.push("speech-crosses-cut");
  if (first && NEEDS_LEAD.test(first.text.trim())) risks.push("needs-prior-context");
  if (last && QUESTION_END.test(last.text.trim())) risks.push("answer-not-confirmed");
  if (after && NEEDS_FOLLOWUP.test(after.text.trim())) risks.push("exception-or-correction-nearby");
  return {reasonCode:reason || "bounded-fallback", evidenceLevel:inside.length ? "speech-heuristics" : "activity-only",
    transcriptRevision:revision,segmentIds:inside.map(cue => cue.id).filter(Boolean),
    sourceStart:start,sourceEnd:end,riskCodes:risks, coverage,
    ...(before?.id ? {priorSegmentId:before.id} : {}), ...(after?.id ? {followingSegmentId:after.id} : {})};
}
