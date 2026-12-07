import {highlightContextRisks,linkHighlightAnswer} from "./highlight-semantics.mjs";

export function highlightEvidence(window, speech, {reason, revision = 1, coverage = null} = {}) {
  const [start,end] = window;
  const inside = speech.filter(cue => cue.end > start && cue.start < end);
  const before = speech.findLast(cue => cue.end <= start && cue.end >= start - 3);
  const after = speech.find(cue => cue.start >= end && cue.start <= end + 3);
  let answerEvidence = 0;
  const complete = inside.filter(cue => cue.start >= start - .07 && cue.end <= end + .07);
  for (const [index,question] of complete.entries()) {
    const questionEnd = question.text.search(/[?？]/u);
    if (questionEnd >= 0) answerEvidence = Math.max(answerEvidence,linkHighlightAnswer(question.text.slice(0,questionEnd + 1),
      question.text.slice(questionEnd + 1),{sameCue:true}));
    for (const answer of complete.slice(index + 1,index + 6)) {
      if (answer.start - question.end > 5) break;
      answerEvidence = Math.max(answerEvidence,linkHighlightAnswer(question.text,answer.text));
    }
  }
  const risks = highlightContextRisks({inside,before,after,start,end,answerLinked:answerEvidence > 0});
  const reasonCode = reason === "question-and-answer" && !answerEvidence ? "transcript-context" : reason || "bounded-fallback";
  return {reasonCode, evidenceLevel:inside.length ? "speech-heuristics" : "activity-only", answerEvidence,
    transcriptRevision:revision,segmentIds:inside.map(cue => cue.id).filter(Boolean),
    sourceStart:start,sourceEnd:end,riskCodes:risks, coverage,
    ...(before?.id ? {priorSegmentId:before.id} : {}), ...(after?.id ? {followingSegmentId:after.id} : {})};
}
