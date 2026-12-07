import {browserSourceKey} from "./source-identity.mjs";

export const TRANSCRIPT_SCHEMA_VERSION = 2;
export const TRANSCRIPT_TIMEBASE = "source-seconds";
const EPSILON = .000001;
const round = seconds => Math.round(seconds * 1_000_000) / 1_000_000;
const clean = value => String(value ?? "").trim().replace(/\s+/gu, " ");
const statuses = new Set(["pending", "approved", "manual"]);

function span(start, end, duration) {
  return Number.isFinite(start) && Number.isFinite(end) && start >= -EPSILON && end > start && end <= duration + EPSILON;
}

export function createTranscriptDocument(source, {rawAsrRef = null, cues = [], origin = "asr", revision = 1, alignmentRevision = 0} = {}) {
  if (!source?.fingerprint || !Number.isFinite(source.duration) || source.duration <= 0) {
    throw new TypeError("전사에 연결된 원본을 확인할 수 없어요.");
  }
  const selectedAudioTrack = source.selectedAudioTrack ?? null;
  const sourceId = browserSourceKey(source);
  const sourceRevision = `${sourceId}:${selectedAudioTrack ?? "none"}`;
  const seen = new Set();
  const segments = cues.flatMap((cue, index) => {
    if (!span(cue.start, cue.end, source.duration) || typeof cue.text !== "string" || !cue.text.trim()) return [];
    let id = typeof cue.id === "string" && cue.id ? cue.id : `seg-${index + 1}`;
    if (seen.has(id)) id = `seg-${index + 1}:${id}`;
    seen.add(id);
    let lastEnd = cue.start;
    const words = (cue.words ?? []).flatMap((word, at) => {
      if (!clean(word.text)) return [];
      const valid = span(word.start, word.end, cue.end) && word.start >= lastEnd - EPSILON &&
        !["estimated", "invalidated"].includes(word.alignmentState ?? word.timing);
      if (valid) lastEnd = word.end;
      return [{id:word.id ?? `${id}:w${at + 1}`, text:word.text,
        sourceStart:valid ? round(word.start) : null, sourceEnd:valid ? round(word.end) : null,
        alignmentState:valid ? word.alignmentState ?? (word.timing === "manual" ? "manual" : "aligned")
          : word.alignmentState === "invalidated" ? "invalidated" : "estimated",
        usesTranscriptRevision:revision, origin:word.origin ?? origin,
        ...(Number.isFinite(word.probability) ? {probability:word.probability} : {})}];
    });
    return [{id, sourceStart:round(Math.max(0, cue.start)), sourceEnd:round(Math.min(source.duration, cue.end)),
      text:cue.text, origin:cue.origin ?? origin, reviewStatus:statuses.has(cue.reviewStatus) ? cue.reviewStatus : "pending",
      words, alignmentState:cue.alignmentState ?? (origin === "imported" ? "manual"
        : words.length && words.every(word => word.sourceStart !== null) ? "aligned" : "estimated"),
      ...(cue.speakerId == null ? {} : {speakerId:cue.speakerId}),
      ...(cue.windowId ? {windowId:cue.windowId} : {}),
      ...(cue.refinementCandidate ? {refinementCandidate:cue.refinementCandidate} : {}),
      ...(cue.boundaryAlternatives?.length ? {boundaryAlternatives:cue.boundaryAlternatives} : {}),
      ...(cue.timingReview?.checked ? {timingReview:cue.timingReview} : {}),
      ...(cue.flags?.length ? {flags:cue.flags} : {})}];
  }).sort((left, right) => left.sourceStart - right.sourceStart || left.sourceEnd - right.sourceEnd);
  return {schemaVersion:TRANSCRIPT_SCHEMA_VERSION, sourceId, sourceRevision,
    transcriptRevision:revision, alignmentRevision, timebase:TRANSCRIPT_TIMEBASE,
    source:{duration:source.duration, videoStart:source.videoStart ?? null, selectedAudioTrack}, rawAsrRef, segments};
}

export function transcriptRef(document, revisionId) {
  const {schemaVersion, sourceId, sourceRevision, rawAsrRef, transcriptRevision, alignmentRevision, timebase} = document;
  return {schemaVersion, sourceId, sourceRevision, rawAsrRef, transcriptRevision, alignmentRevision, timebase, revisionId};
}

/** Legacy ASR/title/selector compatibility. This view still uses the source clock. */
export function sourceSpeech(document) {
  return document.segments.map(({id,sourceStart,sourceEnd,text,words, ...evidence}) => ({
    ...evidence,id,start:sourceStart,end:sourceEnd,text,
    words:words.map(({sourceStart:start,sourceEnd:end, ...word}) => ({...word,start,end,timing:word.alignmentState})),
  }));
}

/** Derive the on-screen clock exactly once. Preserve incomplete text but expose boundary risk. */
export function clipSpeech(speech, start, end) {
  return speech.filter(cue => cue.end > start && cue.start < end).map(cue => {
    const clipped = cue.start < start - EPSILON || cue.end > end + EPSILON;
    const contained = (cue.words || []).filter(word => Number.isFinite(word.start) && Number.isFinite(word.end) &&
      word.start >= start - EPSILON && word.end <= end + EPSILON);
    const completeWordAlignment = cue.words?.length && cue.words.every(word => Number.isFinite(word.start) && Number.isFinite(word.end)) &&
      clean(cue.words.map(w => w.text).join(" ")).replaceAll(" ", "") === clean(cue.text).replaceAll(" ", "");
    const text = clipped && completeWordAlignment && contained.length ? contained.map(word => word.text).join(" ") : cue.text;
    const words = clipped ? contained : cue.words || [];
    return {...cue, clipped, text, sourceStart:cue.start, sourceEnd:cue.end, start:round(Math.max(0,cue.start - start)),
      end:round(Math.min(end,cue.end) - start), words:words.map(word => ({...word,
        start:Number.isFinite(word.start) ? round(Math.max(0,word.start - start)) : null,
        end:Number.isFinite(word.end) ? round(Math.min(end,word.end) - start) : null})),
      ...(clipped && (!completeWordAlignment || !contained.length)
        ? {flags:[...(cue.flags || []), "쇼츠 경계에서 잘린 발화 · 원음 확인"]} : {}),
    };
  });
}

/** Migrate the editable view on read. Rendering and completed results keep their existing wrapper. */
export function ensureTranscriptView(draft) {
  if (!draft?.source?.fingerprint || !Array.isArray(draft.clips)) return draft;
  if (draft.transcriptRef?.schemaVersion !== TRANSCRIPT_SCHEMA_VERSION) {
    draft.transcriptRef = transcriptRef(createTranscriptDocument(draft.source));
  }
  for (const clip of draft.clips) {
    clip.clipRevision ??= 1;
    clip.usesTranscriptRevision ??= draft.transcriptRef.transcriptRevision;
    clip.captionTimebase ??= "clip-seconds";
  }
  return draft;
}

export function markTranscriptEdit(draft, clip, {before, after, reason = "manual", cueId, segmentIds = [],
  expectedRevision = draft.transcriptRef?.transcriptRevision} = {}) {
  ensureTranscriptView(draft);
  const ref = draft.transcriptRef;
  if (!ref || (expectedRevision !== undefined && ref.transcriptRevision !== expectedRevision)) return false;
  const previousRevision = ref.transcriptRevision;
  ref.transcriptRevision++;
  clip.usesTranscriptRevision = ref.transcriptRevision;
  const events = draft.correctionEvents ??= [];
  events.push({clipId:clip.id, cueId, segmentIds, before, after, reason, actor:"editor",
    previousRevision, transcriptRevision:ref.transcriptRevision});
  return true;
}

export function speechCoverage(windows, total) {
  const complete = windows.filter(window => ["succeeded", "no-speech"].includes(window.status));
  const spans = complete.map(window => [window.from ?? window.start, window.until ?? window.end]).sort((a,b) => a[0] - b[0]);
  let coveredSeconds = 0;
  let last = 0;
  for (const [from,until] of spans) {
    if (!Number.isFinite(from) || !Number.isFinite(until)) continue;
    const right = Math.min(until,total);
    coveredSeconds += Math.max(0,right - Math.max(0,from,last));
    last = Math.max(last,right);
  }
  return {coveredSeconds:round(coveredSeconds), totalSeconds:round(total),
    percent:total > 0 ? Math.round(coveredSeconds / total * 1000) / 10 : 0,
    successfulWindows:complete.length, totalWindows:windows.length};
}
