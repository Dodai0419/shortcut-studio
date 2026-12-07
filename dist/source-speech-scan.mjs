const FULL_STEP_SECONDS = 24;
const CONTEXT_SECONDS = .65;
const SMART_WINDOW_SECONDS = 18;

/** Use bounded local PCM reads. Smart mode represents each region of the timeline. */
export function planSourceSpeech(duration, count, strategy, activity, fps) {
  if (!(duration > 0) || strategy === "activity") return [];
  if (strategy === "full" || duration <= 48) {
    return Array.from({length:Math.ceil(duration / FULL_STEP_SECONDS)}, (_, index) => {
      const from = index * FULL_STEP_SECONDS;
      const until = Math.min(duration, from + FULL_STEP_SECONDS);
      return {start:Math.max(0, from - CONTEXT_SECONDS), end:Math.min(duration, until + CONTEXT_SECONDS), from, until};
    });
  }

  const number = Math.min(Math.max(5, Math.min(10, count * 2 + 2)), Math.ceil(duration / SMART_WINDOW_SECONDS));
  const points = activity?.points ?? [];
  return Array.from({length:number}, (_, index) => {
    const left = duration * index / number;
    const right = duration * (index + 1) / number;
    const length = Math.min(SMART_WINDOW_SECONDS, right - left);
    const middle = (right + left) / 2;
    let center = middle;
    let score = -Infinity;
    for (const [pointIndex, point] of points.entries()) {
      const time = point.frame / fps;
      if (time < left || time >= right) continue;
      const neighbors = points.slice(Math.max(0, pointIndex - 1), pointIndex + 2);
      const average = neighbors.reduce((sum, item) => sum + item.weight, 0) / neighbors.length;
      const rank = average * .8 + point.weight * .2 - .14 * Math.abs(time - middle) / (right - left);
      if (rank > score) {
        center = time;
        score = rank;
      }
    }
    const start = Math.max(left, Math.min(right - length, center - length / 2));
    return {start, end:start + length, from:start, until:start + length};
  });
}

/** Deduplicate reads at padded boundaries and translate local cue/word clocks once. */
export function placeSourceSpeech(reads, batches) {
  const positioned = reads.flatMap(({start, end, from, until}, index) => (batches[index] ?? []).flatMap(cue => {
    const cueStart = Math.max(start, start + cue.start);
    const cueEnd = Math.min(end, start + cue.end);
    const middle = (cueStart + cueEnd) / 2;
    if (!(cueEnd > cueStart) || middle < from || middle >= until) return [];
    const words = cue.words?.map(word => ({...word,
      start:Number.isFinite(word.start) ? start + word.start : null,
      end:Number.isFinite(word.end) ? start + word.end : null}));
    return [{read:index,inset:Math.min(middle - start,end - middle),cue:{...cue,start:cueStart,end:cueEnd,words}}];
  })).sort((a,b) => a.cue.start - b.cue.start || a.cue.end - b.cue.end);

  const cues = [];
  const comparableText = text => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const critical = cue => [cue.text.match(/\d+(?:[.,]\d+)?(?:\s?[%％])?/gu)?.join("|") || "",
    /(?:^|\s)(?:안|못)\s|(?:없|않|아니|불가|철회|금지)|\b(?:not|never|cannot)\b/iu.test(cue.text)];
  const aligned = cue => (cue.words || []).filter(word => Number.isFinite(word.start) && Number.isFinite(word.end)).length;
  for (const item of positioned) {
    const previous = cues.at(-1);
    if (previous && previous.read !== item.read) {
      const overlap = Math.min(previous.cue.end,item.cue.end) - item.cue.start;
      const shorter = Math.min(previous.cue.end - previous.cue.start,item.cue.end - item.cue.start);
      const one = previous.cue.speakerId ?? previous.cue.speaker;
      const two = item.cue.speakerId ?? item.cue.speaker;
      if (overlap >= .7 * shorter && (one == null || two == null || one === two)) {
        const first = comparableText(previous.cue.text);
        const second = comparableText(item.cue.text);
        const facts = critical(previous.cue);
        const equivalent = critical(item.cue).every((part,i) => part === facts[i]);
        if (equivalent && first && second && (first.includes(second) || second.includes(first))) {
          const rank = aligned(item.cue) - aligned(previous.cue);
          const decision = rank > 0 || (rank === 0 && (second.length > first.length ||
            (second === first && item.cue.end > previous.cue.end)));
          const chosen = decision ? item : previous;
          const other = decision ? previous : item;
          cues[cues.length - 1] = {...chosen,cue:{...chosen.cue,alternativeWindowId:other.cue.windowId}};
          continue;
        }
        const mark = cue => ({...cue,flags:[...new Set([...(cue.flags || []), "전사 창 경계에서 인식이 다름 · 원음 확인"])]});
        const longer = Math.max(previous.cue.end - previous.cue.start,item.cue.end - item.cue.start);
        if (overlap >= .8 * longer) {
          // These reads disagree about the same interval. Keep both readings without overlapping subtitle cards.
          const firstSupport = aligned(previous.cue);
          const secondSupport = aligned(item.cue);
          const preferThis = secondSupport > firstSupport || (secondSupport === firstSupport && item.inset > previous.inset);
          const chosen = preferThis ? item : previous;
          const other = preferThis ? previous : item;
          const {text,start,end,windowId} = other.cue;
          const boundaryAlternatives = [...(chosen.cue.boundaryAlternatives || []),{text,sourceStart:start,sourceEnd:end,windowId}];
          cues[cues.length - 1] = {...chosen,cue:{...mark(chosen.cue),boundaryAlternatives}};
          continue;
        }
        previous.cue = mark(previous.cue);
        item.cue = mark(item.cue);
      }
    }
    cues.push(item);
  }
  return cues.map(item => item.cue);
}
