const hookPattern = /[?？]|왜|어떻게|무엇|어째서|어떤 차이|핵심은|비결|결론부터|가장 중요한|한 가지|딱 하나|반드시|실수|\b(?:why|how|what if|the trick)\b/iu;
const contextPattern = /^(?:그리고|그러니까|그런데|근데|그래서|그러면|이어서|그러므로|어쨌든|앞서|앞에서|그것은|그거는|이것은|이거는|이렇게|그렇게)(?:[,.，]?\s|$)|^\s*(?:and|so|then|as I said)\b/iu;
const evidencePattern = /예를 들|왜냐하면|때문|실제로|비교|차이|원인은|방법|순서|첫째|먼저|대신|경우|반대로|하면|수치|\b(?:because|for example|instead|step|compare)\b/iu;
const payoffPattern = /결론|결과|핵심|요약|정리하면|기억하|바뀌|줄었|늘었|해결|이렇|하면 됩니다|할 수 있|\b(?:therefore|turns out|the result|this means)\b/iu;
const promotionPattern = /구독\s*(?:과|이랑|해|부탁|눌러)|좋아요\s*(?:와|도|부탁|눌러)|알림\s*설정|시청해\s*주셔서\s*감사|채널\s*가입|링크는\s*설명란|\b(?:like and subscribe|thanks for watching|link in the description)\b/iu;
const quietCue = /^\s*(?:[[(](?:음악|박수|웃음|무음|효과음|music|applause|laughter|silence)[\])]|[♪♫\s]+)\s*$/iu;
const closedEnding = /[.!?。！？]["'”’」』)]*$|(?:니다|세요|어요|아요|해요|되죠|했죠|맞죠|했다|한다|된다|였다|이다)["'”’」』)]*$/u;
const openEnding = /(?:이라서|어서|아서|해서|하면서|하면|라면|고|지만|인데|는데|니까|고요|위해|그리고|또는)[,，…]?$/u;
const stopwords = new Set("그리고 그래서 하지만 그런데 그러니까 따라서 합니다 했습니다 됩니다 말입니다 있어요 없어요 있어 없는 있는 이런 저런 하는 해서 우리가 여러분 정말 지금 이제 바로 the and are was this you that for with from what how".split(" "));

function lowerBound(values, target) {
  let first = 0;
  let last = values.length;
  while (first < last) {
    const middle = (first + last) >>> 1;
    if (values[middle] < target) first = middle + 1;
    else last = middle;
  }
  return first;
}

function transcript(cues, total, fps) {
  const normalized = (Array.isArray(cues) ? cues : []).flatMap(cue => {
    if (!Number.isFinite(cue?.start) || !Number.isFinite(cue.end)) return [];
    const text = String(cue.text || "").normalize("NFC").replace(/\s+/gu, " ").trim();
    const start = Math.max(0, Math.floor(cue.start * fps + 1e-7));
    const end = Math.min(total, Math.ceil(cue.end * fps - 1e-7));
    if (!text || quietCue.test(text) || end <= start) return [];
    const ending = closedEnding.test(text) ? 1 : openEnding.test(text) ? -1 : 0;
    const questionMark = text.search(/[?？]/u);
    const endsQuestion = /[?？]["'”’」』)]*$|(?:나요|까요|습니까)\s*$/u.test(text);
    const answer = questionMark >= 0 && !endsQuestion && ending === 1 &&
      (evidencePattern.test(text.slice(questionMark + 1)) || payoffPattern.test(text.slice(questionMark + 1)));
    return [{start,end,text,ending,hook:hookPattern.test(text),dependent:contextPattern.test(text),
      evidence:evidencePattern.test(text),payoff:payoffPattern.test(text),promotion:promotionPattern.test(text),
      question:questionMark >= 0 || endsQuestion,endsQuestion,answer}];
  }).sort((left,right) => left.start - right.start || left.end - right.end);
  const cuesByTime = [];
  const reach = [];
  for (const cue of normalized) {
    const previous = cuesByTime.at(-1);
    if (previous?.text === cue.text && cue.start < previous.end) previous.end = Math.max(previous.end, cue.end);
    else {
      cuesByTime.push(cue);
      reach.push(0);
    }
    reach[reach.length - 1] = Math.max(reach.at(-2) || 0, cuesByTime.at(-1).end);
  }
  return {cues:cuesByTime,reach};
}

function activityData(activity, total, fps) {
  const asFrame = point => Number.isFinite(point?.time) ? Math.round(point.time * fps) : Math.round(point?.frame ?? point);
  const points = new Map();
  for (const point of activity?.points || []) {
    const frame = asFrame(point);
    const weight = point?.weight ?? Math.max(point?.audio || 0, point?.motion || 0);
    if (!Number.isFinite(frame) || frame < 0 || frame >= total || !Number.isFinite(weight)) continue;
    points.set(frame, Math.max(points.get(frame) || 0, Math.min(2, weight)));
  }
  const frames = [...points.keys()].sort((a,b) => a - b);
  const sums = [0];
  for (const frame of frames) sums.push(sums.at(-1) + points.get(frame));
  const boundaries = [...new Set((activity?.boundaries || []).map(asFrame).filter(frame => frame > 0 && frame < total))].sort((a,b) => a - b);
  return {frames,sums,boundaries,points};
}

function nearbySpeech(cueData, start, end, fps) {
  const {cues,reach} = cueData;
  const first = lowerBound(reach, start + 1);
  let last = first;
  let speech = 0;
  let coveredUntil = start;
  let evidence = false;
  let payoff = false;
  let promotions = 0;
  let crossing = 0;
  let answer = false;
  let question = false;
  let opening = null;
  let closing = null;
  while (last < cues.length && cues[last].start < end) {
    const cue = cues[last++];
    if (cue.end <= start) continue;
    crossing += (cue.start < start - .07 * fps ? 1 : 0) + (cue.end > end + .07 * fps ? 1 : 0);
    const left = Math.max(start,cue.start);
    const right = Math.min(end,cue.end);
    speech += Math.max(0, right - Math.max(left,coveredUntil));
    coveredUntil = Math.max(coveredUntil,right);
    if (right - left < (cue.end - cue.start) * .55) continue;
    opening ||= cue;
    closing = cue;
    evidence ||= cue.evidence;
    payoff ||= cue.payoff;
    if (cue.promotion) promotions += right - left;
    answer ||= cue.answer || (question && !cue.endsQuestion && (cue.evidence || cue.payoff || cue.ending === 1));
    question ||= cue.question;
  }
  return {first,last,speech,evidence,payoff,promotions,crossing,answer,question,opening,closing};
}

function anchor(map, frame, quality) {
  map.set(frame, Math.max(map.get(frame) ?? -Infinity, quality));
}

function selectStartAnchors(starts, maxStart) {
  if (starts.size <= 1_400) return [...starts.keys()];
  const groups = Array.from({length:700}, () => []);
  for (const [frame,quality] of starts) groups[Math.min(699,Math.floor(frame / Math.max(1,maxStart) * 700))].push([frame,quality]);
  return groups.flatMap(group => group.sort((left,right) => right[1] - left[1] || left[0] - right[0]).slice(0,2).map(item => item[0]));
}

function bestIntervals(candidates, count, scores) {
  const columns = candidates.length + 1;
  const ends = candidates.map(item => item.end);
  const predecessors = candidates.map(item => lowerBound(ends, item.start + 1));
  const choices = [];
  let previous = new Float64Array(columns);
  for (let take = 1; take <= count; take++) {
    const current = new Float64Array(columns).fill(-Infinity);
    const chosen = new Uint8Array(columns);
    for (let column = 1; column < columns; column++) {
      const score = scores[column - 1] + previous[predecessors[column - 1]];
      if (score > current[column - 1] + 1e-7) {
        current[column] = score;
        chosen[column] = 1;
      } else current[column] = current[column - 1];
    }
    choices.push(chosen);
    previous = current;
  }
  const result = [];
  for (let column = columns - 1, take = count; column > 0 && take > 0;) {
    if (choices[take - 1][column]) {
      result.push(candidates[column - 1]);
      column = predecessors[column - 1];
      take--;
    } else column--;
  }
  return result.reverse();
}

function topicTokens(text) {
  return (text.toLocaleLowerCase("ko").match(/[\p{L}\p{N}]{2,}/gu) || []).flatMap(word => {
    if (stopwords.has(word)) return [];
    const stem = word.replace(/(?<=[가-힣]{2})(?:에서|으로|에게|까지|부터|은|는|이|가|을|를|도|의)$/u, "");
    return stem.length > 1 && !stopwords.has(stem) ? [stem] : [];
  });
}

function preferDistinct(candidates, selected, cueData, count) {
  if (selected.length < 2 || !cueData.cues.length) return selected;
  const cueTopics = cueData.cues.map(cue => topicTokens(cue.text));
  const candidateTopics = new Map();
  function topics(candidate) {
    if (!candidateTopics.has(candidate)) {
      candidateTopics.set(candidate, new Set(cueTopics.slice(candidate.first,candidate.last).flat()));
    }
    return candidateTopics.get(candidate);
  }
  function similarity(left, right) {
    const a = topics(left);
    const b = topics(right);
    if (Math.min(a.size,b.size) < 4) return 0;
    const shared = [...a].reduce((sum,term) => sum + Number(b.has(term)),0);
    const union = a.size + b.size - shared;
    const containment = shared / Math.min(a.size,b.size);
    const overlap = Math.max(shared / union, containment >= .76 ? containment * .95 : 0);
    return Math.max(0,overlap - .42) * 8;
  }
  function diversityScore(group) {
    return group.reduce((sum,item,index) => sum + item.score - group.slice(0,index).reduce((penalty,previous) => penalty + similarity(item,previous),0),0);
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const references = [...selected].sort((a,b) => b.score - a.score);
    const retained = references.filter((item,index) => !references.slice(0,index).some(previous => similarity(previous,item) > .7));
    if (retained.length === selected.length) break;
    const scores = candidates.map(item => item.score - retained.reduce((penalty,reference) =>
      item.start < reference.end && reference.start < item.end ? penalty : Math.max(penalty,similarity(item,reference)),0));
    const next = bestIntervals(candidates,count,scores);
    if (next.length !== selected.length || diversityScore(next) <= diversityScore(selected) + 1e-7) break;
    selected = next;
  }
  return selected;
}

/** Select source-relative, frame-bounded intervals with a content or activity signal when one is available. */
export function selectHighlights({duration, count, minDuration, maxDuration, cues = [], activity, fps = 30}) {
  if (![duration,minDuration,maxDuration,fps].every(Number.isFinite) || fps <= 0 || minDuration <= 0 || maxDuration < minDuration) {
    throw new RangeError("Invalid highlight timing bounds");
  }
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new RangeError("Invalid highlight count");
  const total = Math.max(0,Math.floor(duration * fps + 1e-7));
  const minimum = Math.max(1,Math.ceil(minDuration * fps - 1e-7));
  const maximum = Math.floor(maxDuration * fps + 1e-7);
  const available = Math.min(count,Math.floor(total / minimum));
  if (!available || maximum < minimum) return {windows:[],mode:"uniform",details:[]};
  const preferred = Math.min(Math.floor(total / available),Math.round((minimum + maximum) / 2));
  const baseline = Array.from({length:available}, (_,index) => {
    const midpoint = total * (index + .5) / available;
    const start = Math.floor(midpoint - preferred / 2);
    return [start,start + preferred];
  });
  const speech = transcript(cues,total,fps);
  const signal = activityData(activity,total,fps);
  const mode = speech.cues.length ? "transcript" : signal.sums.at(-1) > 0 || signal.boundaries.length ? "activity" : "uniform";
  if (mode === "uniform") return {windows:baseline.map(pair => pair.map(frame => frame / fps)),mode,
    details:baseline.map(() => ({score:0,reason:"bounded-fallback",excerpt:""}))};
  const starts = new Map();
  const ends = new Map();
  const maxStart = total - minimum;
  anchor(starts,0,0);
  anchor(starts,maxStart,0);
  anchor(ends,total,1);
  for (const frame of signal.boundaries) {
    if (frame <= maxStart) anchor(starts,frame,.5);
    anchor(ends,frame,.5);
  }
  for (const [frame,weight] of signal.points) {
    anchor(starts,Math.max(0,Math.min(maxStart,frame - Math.round(preferred / 3))),weight * .38);
  }
  const padding = Math.round(.12 * fps);
  for (const [index,cue] of speech.cues.entries()) {
    const before = speech.cues[index - 1];
    const after = speech.cues[index + 1];
    const startQuality = (cue.hook ? 2 : 0) + (before?.ending === 1 ? .5 : 0) - (cue.dependent ? .8 : 0) - (cue.promotion ? 2 : 0);
    const endQuality = cue.ending + Number(cue.payoff) + (after && after.start - cue.end >= .55 * fps ? .6 : 0) - (cue.endsQuestion ? .6 : 0) - (cue.promotion ? 2 : 0);
    const early = Math.min(cue.start,Math.max(before?.end || 0,cue.start - padding));
    const late = Math.max(cue.end,Math.min(after?.start ?? total,cue.end + padding));
    if (cue.start <= maxStart) anchor(starts,cue.start,startQuality);
    if (early <= maxStart) anchor(starts,early,startQuality + .08);
    if (cue.end >= minimum) {
      anchor(ends,cue.end,endQuality);
      anchor(ends,late,endQuality + .08);
      anchor(starts,cue.end - minimum,endQuality * .35);
    }
  }
  const endFrames = [...ends.keys()].sort((a,b) => a - b);
  const candidates = [];
  const keys = new Set();
  const endDistances = [0,...signal.boundaries,total];
  function edge(frame) {
    const index = lowerBound(endDistances,frame);
    return Math.max(0,1 - Math.min(Math.abs(frame - (endDistances[index] ?? total)),
      Math.abs(frame - (endDistances[index - 1] ?? 0))) / (fps * 1.2));
  }
  function add(start,end) {
    const length = end - start;
    const key = `${start}:${end}`;
    if (length < minimum || length > maximum || end > total || keys.has(key)) return;
    keys.add(key);
    const {first,last,speech:spoken,evidence,payoff,promotions,crossing,question,answer,opening,closing} = nearbySpeech(speech,start,end,fps);
    const from = lowerBound(signal.frames,start);
    const to = lowerBound(signal.frames,end);
    const activityScore = (signal.sums[to] - signal.sums[from]) / Math.max(1,to - from);
    const coverage = spoken / length;
    const lead = opening ? Math.max(0,opening.start - start) / fps : 0;
    const tail = closing ? Math.max(0,end - closing.end) / fps : 0;
    const completed = closing?.ending === 1 && !closing.endsQuestion && closing.end <= end + .07 * fps;
    const score = activityScore * (mode === "transcript" ? .60 : 2.2) + (edge(start) + edge(end)) * .23
      - Math.abs(length - preferred) / Math.max(fps,maximum - minimum) * .27
      + coverage * 2.15 - crossing * 1.75 - Math.min(3,lead + tail) * .62
      + (opening?.hook ? 1.35 : 0) - (opening?.dependent ? 1.25 : 0) - (opening?.promotion ? 2.1 : 0)
      + (evidence ? .55 : 0) + (payoff ? .85 : 0) + (completed ? 1.25 : 0)
      + (answer ? 1.45 : question ? -.85 : 0) - (closing?.ending === -1 ? .85 : 0)
      - promotions / length * 4 - (closing?.promotion ? 2.7 : 0);
    const reason = answer ? "question-and-answer" : completed ? "completed-thought" : opening ? "transcript-context"
      : activityScore > .1 ? "active-moment" : "bounded-fallback";
    candidates.push({start,end,first,last,score,reason});
  }
  for (const [start,end] of baseline) add(start,end);
  for (const start of selectStartAnchors(starts,maxStart)) {
    const low = start + minimum;
    const high = Math.min(total,start + maximum);
    const target = Math.min(high,start + preferred);
    add(start,low);
    add(start,target);
    add(start,high);
    const first = lowerBound(endFrames,low);
    const last = lowerBound(endFrames,high + 1);
    const ranked = endFrames.slice(first,last).sort((a,b) =>
      ends.get(b) - ends.get(a) + (Math.abs(a - target) - Math.abs(b - target)) / Math.max(fps,maximum - minimum));
    for (const end of ranked.slice(0,7)) add(start,end);
  }
  candidates.sort((a,b) => a.end - b.end || a.start - b.start);
  const initial = bestIntervals(candidates,available,candidates.map(item => item.score));
  const selected = preferDistinct(candidates,initial,speech,available);
  return {windows:selected.map(({start,end}) => [start / fps,end / fps]),mode,details:selected.map(item => ({
    score:item.score,reason:item.reason,excerpt:speech.cues.slice(item.first,item.last)
      .filter(cue => cue.end > item.start && cue.start < item.end).map(cue => cue.text).join(" ").slice(0,180),
  }))};
}
