const MAX_READS = 4;
const MAX_AUDIO_SECONDS = 24;
const MAX_CUE_SECONDS = 6;
const CONTEXT = .6;
const token = value => String(value ?? "").normalize("NFC").trim().replace(/^[“‘"'(]+|[“”‘’"')?!.,。！？]+$/gu, "");
const tokens = value => String(value ?? "").trim().split(/\s+/u).map(token).filter(Boolean);
const overlap = (a,b) => Math.max(0,Math.min(a.end,b.end) - Math.max(a.start,b.start));
const timed = word => !["estimated","invalidated"].includes(word?.alignmentState ?? word?.timing) &&
  Number.isFinite(word?.start) && Number.isFinite(word?.end) && word.end > word.start;

/** Choose a bounded set of genuinely uncertain utterances, leaving reviewed and imported text alone. */
export function planTranscriptRefinement(speech, clips, duration, termsForCue = () => []) {
  const ranges = clips.map(([start,end]) => ({start,end}));
  const candidates = [];
  for (const cue of speech) {
    if (!cue.id || !cue.text || cue.origin === "imported" || cue.timing === "manual" ||
        ["approved","manual"].includes(cue.reviewStatus) || cue.end - cue.start < 1 || cue.end - cue.start > MAX_CUE_SECONDS) continue;
    const relevant = ranges.filter(clip => overlap(clip,cue) > .3);
    if (!relevant.length) continue;
    const words = cue.words ?? [];
    const wordCount = tokens(cue.text).length;
    const count = words.filter(timed).length;
    const crosses = relevant.some(clip => (cue.start + .15 < clip.start && cue.end - .15 > clip.start) ||
      (cue.start + .15 < clip.end && cue.end - .15 > clip.end));
    const marks = (cue.flags || []).join(" ");
    const disputed = Boolean(cue.boundaryAlternatives?.length || /인식이 다름|경계에서 인식/u.test(marks));
    const terms = termsForCue(cue);
    const reasonCode = disputed ? "boundary-disagreement" : terms.length ? "uncertain-term" :
      crosses && count < wordCount ? "cut-boundary" : wordCount >= 3 && count < Math.ceil(wordCount * .7) ? "missing-word-time" : null;
    if (!reasonCode) continue;
    const priority = {"boundary-disagreement":4,"uncertain-term":3,"cut-boundary":2,"missing-word-time":1}[reasonCode];
    candidates.push({id:`refine:${cue.id}`,segmentId:cue.id,reasonCode,priority,terms,from:cue.start,until:cue.end,
      start:Math.max(0,cue.start - CONTEXT),end:Math.min(duration,cue.end + CONTEXT)});
  }
  candidates.sort((left,right) => right.priority - left.priority || left.from - right.from);
  const chosen = [];
  let seconds = 0;
  for (const item of candidates) {
    if (chosen.length >= MAX_READS) break;
    const length = item.end - item.start;
    if (seconds + length > MAX_AUDIO_SECONDS || chosen.some(existing => overlap(item,existing) > .15)) continue;
    seconds += length;
    chosen.push(item);
  }
  return chosen.sort((left,right) => left.start - right.start);
}

function matchingWords(cue, reading) {
  const expected = tokens(cue.text);
  const newer = reading.words ?? [];
  const old = cue.words ?? [];
  if (!expected.length || expected.length !== newer.length || expected.some((text,i) => text !== token(newer[i].text))) return null;
  let end = cue.start;
  let filled = 0;
  const words = expected.map((text,index) => {
    const prior = old.length === expected.length && token(old[index].text) === text ? old[index] : null;
    if (timed(prior)) {
      end = prior.end;
      return prior;
    }
    const fresh = newer[index];
    const nextPrior = old.length === expected.length ? old.slice(index + 1).find((word,n) =>
      timed(word) && token(word.text) === expected[index + n + 1]) : null;
    const upper = nextPrior?.start ?? cue.end;
    if (!timed(fresh) || fresh.start < end - .000001 || fresh.end > upper + .000001) {
      return prior ?? {text:fresh.text,start:null,end:null,timing:"estimated",alignmentState:"estimated"};
    }
    filled++;
    end = fresh.end;
    return {...fresh,text:prior?.text ?? String(cue.text).trim().split(/\s+/u)[index],origin:"asr-refinement",timing:"aligned",alignmentState:"aligned"};
  });
  return filled ? {words,filled} : null;
}

/** Improve timing for matching speech. Different readings are evidence for the editor only. */
export function applyTranscriptRefinement(speech, reads) {
  const byTarget = new Map(reads.map(read => [read.segmentId,read]));
  const decisions = [];
  const result = speech.map(cue => {
    const read = byTarget.get(cue.id);
    if (!read || cue.origin === "imported" || ["approved","manual"].includes(cue.reviewStatus)) return cue;
    const best = (read.cues || []).filter(candidate => candidate.text?.trim() && overlap(candidate,cue) >= (cue.end - cue.start) * .55 &&
      overlap(candidate,cue) >= (candidate.end - candidate.start) * .65)
      .sort((a,b) => overlap(b,cue) - overlap(a,cue))[0];
    const decision = {segmentId:cue.id,windowId:read.id,reasonCode:read.reasonCode,
      status:best ? "same-text" : read.status === "succeeded" ? "no-matching-span" : read.status};
    decisions.push(decision);
    if (!best) return cue;
    if (tokens(cue.text).join(" ") !== tokens(best.text).join(" ")) {
      decision.status = "wording-review";
      return {...cue,refinementCandidate:{text:best.text,sourceStart:best.start,sourceEnd:best.end,
        reasonCode:read.reasonCode,baseText:cue.text,segmentId:cue.id,windowId:read.id}};
    }
    const recovered = matchingWords(cue,best);
    if (!recovered) return cue;
    decision.status = "timing-recovered";
    decision.restoredWords = recovered.filled;
    return {...cue,words:recovered.words,alignmentState:recovered.words.every(timed) ? "aligned" : "estimated"};
  });
  return {speech:result,decisions,recoveredWords:decisions.reduce((total,decision) => total + (decision.restoredWords ?? 0),0)};
}
