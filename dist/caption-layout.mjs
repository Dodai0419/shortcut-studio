import {captionAnchor} from "./portrait-layout.mjs";

const captionFonts = {
  sans: 'Pretendard, "Noto Sans CJK KR", sans-serif',
  serif: '"Noto Serif KR", "Noto Serif CJK KR", "Batang", serif',
  mono: '"D2Coding", "DejaVu Sans Mono", "Noto Sans CJK KR", monospace',
};
const captionSizes = {small: .044, medium: .055, large: .066};
const FRAME = 1 / 30;
const clean = text => String(text ?? "").normalize("NFC").replace(/\s+/gu, " ").trim();
const atMicroseconds = time => Math.round(time * 1_000_000) / 1_000_000;
const tokenWeight = text => [...text].length;

function captionFont(width, style) {
  const size = width * (captionSizes[style.size] || captionSizes.medium);
  return {size, font:`700 ${size}px ${captionFonts[style.font] || captionFonts.sans}`};
}

export function captionMeasurer(width, style) {
  const context = document.createElement("canvas").getContext("2d");
  context.font = captionFont(width, style).font;
  return {width:width * .79, measure:text => context.measureText(text).width};
}

const particle = /^(?:은|는|이|가|을|를|와|과|의|에|에서|에게|께서|부터|까지|밖에|만|도|처럼|으로|로)$/u;
const dependentNoun = /^(?:수|것|데|바|지|줄|만큼|뿐|듯|체|채|탓|리|셈|법|터)(?:이|가|은|는|을|를|도|만|에|인지|처럼|으로|로)?$/u;
const quantity = /^(?:[+−-]?\d+(?:[.,:/~–-]\d+)*(?:[백천만억조]\d*)*|[영공일이삼사오육칠팔구십백천만억조]+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|첫|둘|셋|넷)$/u;
const unit = /^(?:퍼센트|킬로그램|킬로미터|센티미터|밀리미터|번째|개월|시간|분기|배럴|제곱미터|억|만|천|백|원|달러|유로|명|개|건|번|회|인|점|쪽|장|권|톤|분|초|시|일|년|월|주|달|살|세|배|도|층|호|mL|Hz|MB|GB|TB|kg|km|cm|mm|mg|ms|ml|g|m|s|%|‰|℃|°C)(?:은|는|이|가|을|를|에|에서|으로|부터|까지|씩|이다|입니다|이었어요|이었습니다|이에요|예요|이고|이며)?$/u;
const opener = /^(?:그리고|그래서|그러나|그런데|하지만|따라서|만약|만약에|그렇지만|반면에|그러니까|다만|즉|또한)$/u;
const nominalModifier = /^(?:모든|어떤|그런|이런|저런|같은|다른|해당|전체|일부|기본|추가|별도|다음|지난|신규|필수|총|각|첫|몇|새|헌)$/u;
const punctuationBefore = /^[\p{Pe}\p{Pf},.;:!?、。·…%‰]/u;
const punctuationAfter = /[\p{Ps}\p{Pi}]$/u;

function boundaryPenalty(tokens, index) {
  const before = tokens[index - 1];
  const after = tokens[index];
  if (punctuationBefore.test(after) || punctuationAfter.test(before)) return 14;
  const left = before.replace(/[\p{P}]+$/u, "");
  const right = after.replace(/[\p{P}]+$/u, "") || after;
  if (/[\p{L}\p{N}]$/u.test(left) && (particle.test(right) || dependentNoun.test(right))) return 9;
  if (quantity.test(left) && unit.test(right)) return 12;
  if (/^(?:수|것|줄|듯|리)$/u.test(left) && /^(?:있|없|같|알|모르|밖에)/u.test(right)) return 9;
  if (/^(?:안|못)$/u.test(left) && /^[가-힣]/u.test(right)) return 9;
  if (opener.test(left)) return 7;
  if (/[.!?。！？…][\p{Pe}\p{Pf}'"]*$/u.test(before)) return -2.5;
  if (/[,;:，；：]$/u.test(before) || opener.test(right)) return -1.8;
  if (nominalModifier.test(left) && /[\p{L}\p{N}]/u.test(right)) return 5;
  if (/^(?:풀이|작업|대기|녹화|재생|처리|준비)$/u.test(left) && /^시간(?:은|는|이|가|을|를|도|만)?$/u.test(right)) return 5;
  if (/(?:다면|라면|으면|하면|되면|꾸면|주면|보면|르면|는데|아서|어서|해서|지만|므로|이며|이고|으며|하고|쓰고|읽고|말고|습니다|어요|세요|죠)$/u.test(left)) return -1.25;
  return 0;
}

function lineChoices(tokens, metrics) {
  return tokens.map((_, start) => {
    const rows = [];
    for (let end = start + 1; end <= tokens.length; end++) {
      const width = metrics.measure(tokens.slice(start, end).join(" "));
      if (width > metrics.width && rows.length) break;
      rows.push({end, width});
      if (width > metrics.width) break;
    }
    return rows;
  });
}

function pageLayout(tokens, metrics, boundaryTimes = [], words = []) {
  const size = tokens.length;
  const choices = lineChoices(tokens, metrics);
  const penalty = tokens.map((_, index) => index ? boundaryPenalty(tokens, index) : 0);
  const costs = Array(size + 1).fill(Infinity);
  const layout = Array(size);
  costs[size] = 0;
  for (let start = size - 1; start >= 0; start--) {
    const singleLineEnd = choices[start].at(-1).end;
    const consider = (first, second) => {
      const end = second?.end ?? first.end;
      const seconds = boundaryTimes[end] - boundaryTimes[start];
      const gap = isConfirmedCaptionWord(words[end]) && isConfirmedCaptionWord(words[end - 1])
        ? Math.max(0, words[end].start - words[end - 1].end) : 0;
      const width = metrics.width || 1;
      const gapReward = Math.min(3, gap * 10);
      const pageBreak = end < size ? penalty[end] - gapReward : 0;
      const lineBreak = second ? penalty[first.end] * .8 : 0;
      const shape = second ? (Math.abs(first.width - second.width) + Math.max(0, first.width - second.width) * .35) / width : 0;
      const shortLine = second && Math.min(first.width, second.width) < width * .27 ? 1.4 : 0;
      const shortPage = end - start === 1 && size > 1 ? 2 : 0;
      const timing = Number.isFinite(seconds)
        ? Math.max(0, .85 - seconds) * 5 + Math.max(0, seconds - 4.5) ** 2 * .45 + (seconds < FRAME ? 15 : 0)
        : 0;
      const cost = (boundaryTimes.length ? 7 : 40) + pageBreak + lineBreak + shape + shortLine + shortPage + timing + costs[end];
      if (cost < costs[start]) {
        costs[start] = cost;
        layout[start] = {middle: second ? first.end : end, end};
      }
    };
    for (const first of choices[start]) {
      consider(first);
      if (first.end === size) continue;
      for (const second of choices[first.end]) {
        if (second.end > singleLineEnd) consider(first, second);
      }
    }
  }
  const pages = [];
  for (let start = 0; start < size;) {
    const {middle, end} = layout[start];
    const rows = [tokens.slice(start, middle)];
    if (middle < end) rows.push(tokens.slice(middle, end));
    pages.push({start, end, rows});
    start = end;
  }
  return pages;
}

/** Wrap by measured width without changing or hyphenating an existing word. */
export function splitKoreanCaptionLines(text, metrics) {
  return String(text ?? "").split(/\r\n?|\n/u).map(clean).filter(Boolean).flatMap(line =>
    pageLayout(line.split(" "), metrics).flatMap(page => page.rows.map(row => row.join(" "))));
}

/** Select a word boundary in the original textarea's UTF-16 coordinates. */
export function preferredCaptionBreak(text, metrics) {
  if (typeof text !== "string") return -1;
  const matches = [...text.matchAll(/\S+/gu)];
  const tokens = matches.map(match => match[0]);
  let bestIndex = -1;
  let bestCost = Infinity;
  for (let index = 1; index < matches.length; index++) {
    const at = matches[index].index;
    const before = metrics.measure(clean(text.slice(0, at)));
    const after = metrics.measure(clean(text.slice(at)));
    const cost = Math.abs(before - after) / Math.max(1, metrics.width) * 2 + boundaryPenalty(tokens, index);
    if (cost < bestCost) {
      bestCost = cost;
      bestIndex = at;
    }
  }
  return bestIndex;
}

const confirmedTiming = new Set(["aligned", "manual", "model"]);
const wordOrigins = new Set(["asr", "forced-aligner", "editor", "interpolation"]);

export function isConfirmedCaptionWord(word) {
  return Boolean(word && confirmedTiming.has(word.timing) &&
    (word.alignmentState == null || ["aligned", "manual"].includes(word.alignmentState)) &&
    Number.isFinite(word.start) && Number.isFinite(word.end) && word.start >= 0 && word.start < word.end);
}

function unavailableWord(text, invalidated = false) {
  return {text,start:null,end:null,timing:invalidated ? "invalidated" : "missing",
    alignmentState:invalidated ? "invalidated" : "estimated",origin:invalidated ? "editor" : "asr"};
}

function uniqueWordIndices(tokens) {
  const indices = new Map();
  tokens.forEach((text,index) => indices.set(text,indices.has(text) ? null : index));
  return indices;
}

function matchingTimes(tokens, words, start, end) {
  const timings = tokens.map(text => unavailableWord(text));
  if (!Array.isArray(words) || !words.length || !Number.isFinite(start) || !Number.isFinite(end)) return timings;
  const dense = tokens.length === words.length;
  const tokenIndices = dense ? null : uniqueWordIndices(tokens);
  const wordIndices = dense ? null : uniqueWordIndices(words.map(word => clean(word?.text ?? word?.word)));
  const slots = new Map();
  for (const [position,word] of words.entries()) {
    if (!word) continue;
    const text = clean(word.text ?? word.word);
    const index = dense ? position : Number.isInteger(word.tokenIndex) ? word.tokenIndex
      : wordIndices.get(text) === position ? tokenIndices.get(text) : null;
    if (!Number.isInteger(index) || tokens[index] !== text) continue;
    // An ambiguous duplicate must not be used as an alignment anchor.
    if (slots.has(index)) slots.set(index,null);
    else slots.set(index,word);
  }
  const anchors = [];
  for (const [index,word] of [...slots].sort(([a],[b]) => a - b)) {
    if (word?.timing === "invalidated" || word?.alignmentState === "invalidated") timings[index] = unavailableWord(tokens[index],true);
    if (!isConfirmedCaptionWord(word) || word.start < start - .015 || word.end > end + .015) continue;
    const from = Math.max(start,word.start), to = Math.min(end,word.end);
    if (from < to) anchors.push({index,word,from,to,count:1,previous:-1});
  }
  // Keep the most compatible anchors when a corrupt range overlaps several real words.
  let best = -1;
  for (const [index,anchor] of anchors.entries()) {
    for (let candidate = 0; candidate < index; candidate++) {
      const before = anchors[candidate];
      if (before.to <= anchor.from + .015 && before.to < anchor.to && before.count + 1 > anchor.count) {
        anchor.previous = candidate;
        anchor.count = before.count + 1;
      }
    }
    if (best < 0 || anchor.count > anchors[best].count ||
        (anchor.count === anchors[best].count && anchor.to < anchors[best].to)) best = index;
  }
  const selected = [];
  for (; best >= 0; best = anchors[best].previous) selected.push(anchors[best]);
  let previous = start;
  for (const {index,word,from,to} of selected.reverse()) {
    timings[index] = {...word,text:tokens[index],start:Math.max(previous,from),end:to,
      alignmentState:word.timing === "manual" ? "manual" : "aligned",
      origin:wordOrigins.has(word.origin) ? word.origin : word.timing === "manual" ? "editor" : "asr"};
    delete timings[index].tokenIndex;
    previous = to;
  }
  return timings;
}

/** Keep exact anchors in unchanged parts of the same cue. Changed words have no confirmed clock. */
export function reconcileCaptionWords(cue, text, {preserveSurface = false} = {}) {
  const before = clean(cue?.text).split(" ").filter(Boolean);
  const after = clean(text).split(" ").filter(Boolean);
  const original = matchingTimes(before,cue?.words,cue?.start,cue?.end);
  const shared = Math.min(before.length,after.length);
  let head = 0;
  while (head < shared && before[head] === after[head]) head++;
  let tail = 0;
  while (tail < shared - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  return after.map((token,index) => {
    if (index < head) return original[index];
    if (index >= after.length - tail) return original[before.length - (after.length - index)];
    const word = original[index];
    if (preserveSurface && before.length === after.length && isConfirmedCaptionWord(word)) {
      return {...word,text:token,sourceText:word.sourceText ?? word.text};
    }
    return unavailableWord(token,true);
  });
}

export function captionWordTiming(words, fallback = "estimated") {
  return words.some(isConfirmedCaptionWord) ? (words.every(isConfirmedCaptionWord) ? "aligned" : "partial") : fallback;
}

function captionBoundaryTimes(tokens, words, start, end) {
  const boundaries = [start,...tokens.slice(1).map((_,index) => {
    const word = words[index + 1];
    return isConfirmedCaptionWord(word) ? word.start : null;
  }),end];
  let left = 0;
  for (let right = 1; right < boundaries.length; right++) {
    if (boundaries[right] === null) continue;
    if (right - left > 1) {
      const hasAnchor = isConfirmedCaptionWord(words[left]);
      const gap = tokens.slice(left,right).map(token => tokenWeight(token) + 1);
      if (hasAnchor) gap[0] = 0;
      const total = gap.reduce((sum,weight) => sum + weight,0);
      const from = hasAnchor ? Math.min(boundaries[right],words[left].end) : boundaries[left];
      let elapsed = 0;
      for (let offset = 1; offset < gap.length; offset++) {
        elapsed += gap[offset - 1];
        boundaries[left + offset] = from + (boundaries[right] - from) * elapsed / total;
      }
    }
    left = right;
  }
  return boundaries;
}

function captionFlags(cue) {
  const flags = new Set(cue.flags || []);
  const duration = cue.end - cue.start;
  if (/\d|(?:\d|[십백천만억])\s*(?:원|명|분|시|일|년|월|%)/u.test(cue.text)) flags.add("숫자·단위 확인");
  if (/(?:^|\s)(?:안|못|아니|아닌|않\S*|\S*다면|말\s*수\s*없\S*)(?:\s|$|[.,?!])/u.test(cue.text)) flags.add("부정·조건 표현 확인");
  if (duration < .9 || tokenWeight(clean(cue.text).replace(/\s/gu, "")) / duration > 14) flags.add("읽기 속도 확인");
  return [...flags];
}

/** Split draft cues without removing words. Estimates are draft timings and never drive highlights. */
export function captionPhrases(cues, duration, metrics) {
  const prepared = [];
  for (const cue of [...cues].sort((a,b) => a.start - b.start)) {
    const text = clean(cue.text);
    const start = Math.max(0, cue.start);
    const end = Math.min(duration, cue.end);
    if (!text || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const last = prepared.at(-1);
    if (last && start < last.end) {
      if (last.text === text) {
        last.end = Math.max(last.end, end);
      } else {
        const left = matchingTimes(last.text.split(" "),last.words,last.start,last.end);
        const right = matchingTimes(text.split(" "),cue.words,start,end);
        last.text += ` ${text}`;
        last.end = Math.max(last.end, end);
        last.words = [...left,...right];
        last.flags = [...new Set([...last.flags, ...(cue.flags || []), "겹치는 발화 확인"])];
      }
      continue;
    }
    const tokens = text.split(" ");
    if (last && start - last.end <= .22 && end - last.start <= 8 &&
        boundaryPenalty([last.text.split(" ").at(-1), tokens[0]], 1) >= 7) {
      const previousWords = matchingTimes(last.text.split(" "), last.words, last.start, last.end);
      const nextWords = matchingTimes(tokens, cue.words, start, end);
      last.text += ` ${text}`;
      last.end = end;
      last.words = [...previousWords, ...nextWords];
      last.flags = [...new Set([...last.flags, ...(cue.flags || [])])];
      continue;
    }
    prepared.push({start,end,text,words:cue.words || [],flags:cue.flags || []});
  }
  const result = [];
  for (const cue of prepared) {
    const tokens = cue.text.split(" ");
    const allWords = matchingTimes(tokens, cue.words, cue.start, cue.end);
    const times = captionBoundaryTimes(tokens,allWords,cue.start,cue.end);
    for (const page of pageLayout(tokens, metrics, times, allWords)) {
      const words = allWords.slice(page.start, page.end);
      const start = times[page.start];
      let end = times[page.end];
      const lastWord = words.at(-1);
      const spokenEnd = isConfirmedCaptionWord(lastWord) ? lastWord.end : null;
      if (spokenEnd !== null && isConfirmedCaptionWord(allWords[page.end]) && end - spokenEnd > .35) {
        end = Math.min(end, Math.max(start + .85, spokenEnd + .18));
      }
      const text = page.rows.map(row => row.join(" ")).join("\n");
      result.push({start:atMicroseconds(start),end:atMicroseconds(end),text,words,
        timing:captionWordTiming(words),flags:[...cue.flags]});
    }
  }
  const joined = [];
  for (const cue of result) {
    const previous = joined.at(-1);
    if (previous && (cue.end - cue.start < .9 || previous.end - previous.start < .9) &&
        cue.start - previous.end <= .28 && cue.end - previous.start <= 3.8) {
      const lines = splitKoreanCaptionLines(clean(`${previous.text} ${cue.text}`), metrics);
      if (lines.length <= 2) {
        previous.text = lines.join("\n");
        previous.end = cue.end;
        previous.words = [...previous.words,...cue.words];
        previous.timing = captionWordTiming(previous.words);
        previous.flags = [...new Set([...previous.flags,...cue.flags])];
        continue;
      }
    }
    joined.push(cue);
  }
  return joined.map((cue,index) => ({...cue,id:`cue-${index + 1}`,originalText:cue.text,flags:captionFlags(cue)}));
}

export function approveCaptionCues(cues, duration, metrics, originals = []) {
  if (!Array.isArray(cues) || cues.length > 700) throw new Error("자막 항목 수를 확인해 주세요.");
  const originalCues = new Map(originals.map(cue => [cue.id,cue]));
  let previous = 0;
  return cues.map((cue,index) => {
    const start = atMicroseconds(cue.start), end = atMicroseconds(cue.end);
    const text = clean(cue.text);
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || start < previous || end > duration + .000001 || end - start < FRAME - .000001) {
      throw new Error(`자막 ${index + 1}의 시간이 겹치거나 영상 구간을 벗어납니다. 시작·끝을 확인해 주세요.`);
    }
    if (!text) throw new Error(`자막 ${index + 1}의 문구를 입력하거나 항목을 삭제해 주세요.`);
    const tokens = text.split(" ");
    const explicit = String(cue.text).split(/\r\n?|\n/u).map(clean).filter(Boolean);
    const fits = line => metrics.measure(line) <= metrics.width * (line.includes(" ") ? 1 : 1.25);
    const lines = explicit.length === 2 && explicit.every(fits) ? explicit : splitKoreanCaptionLines(text, metrics);
    if (lines.length > 2 || !lines.every(fits)) {
      throw new Error(`자막 ${index + 1}이 두 줄을 넘습니다. 문구를 줄이지 말고 ‘자막 나누기’를 사용해 주세요.`);
    }
    const original = originalCues.get(cue.id);
    const sameBounds = original && original.start === start && original.end === end;
    const words = sameBounds ? reconcileCaptionWords(original,text) : matchingTimes(tokens,[],start,end);
    previous = end;
    return {start,end,text:lines.join("\n"),rows:lines.map(line => line.split(" ")),words};
  });
}

export function drawCaption(ctx, {width, height}, cue, at, style, preset, layout) {
  const {size,font} = captionFont(width,style);
  const centerX = width * .485;
  const centerY = height * captionAnchor(style.position,preset,layout);
  const maxWidth = width * .79;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const space = ctx.measureText(" ").width;
  const rows = cue.rows.map(row => row.map(text => ({text,width:ctx.measureText(text).width})));
  const active = cue.words.findIndex(word => isConfirmedCaptionWord(word) && word.start <= at && at < word.end);
  ctx.lineWidth = size * .12;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(0,0,0,.92)";
  let wordIndex = 0;
  for (const [index, row] of rows.entries()) {
    const measured = row.reduce((sum, word) => sum + word.width, space * (row.length - 1));
    const scale = Math.min(1, maxWidth / measured);
    const y = centerY + (index - (rows.length - 1) / 2) * (size * 1.31);
    if (style.style === "boxed") {
      ctx.fillStyle = "rgba(0,0,0,.78)";
      ctx.beginPath();
      ctx.roundRect(centerX - measured * scale / 2 - size * .26, y - size * .57,
        measured * scale + size * .52, size * 1.15, size * .14);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(centerX, y);
    ctx.scale(scale, 1);
    let x = -measured / 2;
    for (const word of row) {
      ctx.fillStyle = style.highlight !== false && wordIndex === active ? style.accent || preset.accent : "#fff";
      if (style.style !== "boxed") ctx.strokeText(word.text, x, 0);
      ctx.fillText(word.text, x, 0);
      x += word.width + space;
      wordIndex++;
    }
    ctx.restore();
  }
  ctx.restore();
}
