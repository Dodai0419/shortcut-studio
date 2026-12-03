const captionFonts = {
  sans: 'Pretendard, "Noto Sans CJK KR", sans-serif',
  serif: '"Noto Serif KR", "Noto Serif CJK KR", "Batang", serif',
  mono: '"D2Coding", "DejaVu Sans Mono", "Noto Sans CJK KR", monospace',
};
const captionSizes = {small: .044, medium: .055, large: .066};
const captionPositions = {upper: .28, center: .54, lower: .75};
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

function rowsOf(tokens, metrics) {
  const rows = [];
  let current = [];
  for (const token of tokens) {
    const expanded = [...current, token];
    if (current.length && metrics.measure(expanded.join(" ")) > metrics.width) {
      rows.push(current);
      current = [];
    }
    current.push(token);
  }
  if (current.length) rows.push(current);
  return rows;
}

function matchingTimes(tokens, words, start, end) {
  if (tokens.length !== words?.length) return [];
  let previous = start;
  const timings = [];
  for (const [index, word] of words.entries()) {
    if (clean(word.text ?? word.word) !== tokens[index] || !["aligned", "manual", "model"].includes(word.timing) ||
        !Number.isFinite(word.start) || !Number.isFinite(word.end) || word.end <= word.start ||
        word.start < previous - .015 || word.end > end + .015) return [];
    const from = Math.max(previous, word.start);
    const to = Math.min(end, word.end);
    if (to <= from) return [];
    timings.push({text:tokens[index], start:from, end:to, timing:word.timing});
    previous = to;
  }
  return timings;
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
        last.text += ` ${text}`;
        last.end = Math.max(last.end, end);
        last.words = [];
        last.flags = [...new Set([...last.flags, ...(cue.flags || []), "겹치는 발화 확인"])];
      }
    } else prepared.push({start,end,text,words:cue.words || [],flags:cue.flags || []});
  }
  const result = [];
  for (const cue of prepared) {
    const tokens = cue.text.split(" ");
    const allWords = matchingTimes(tokens, cue.words, cue.start, cue.end);
    const lines = rowsOf(tokens, metrics);
    const groups = [];
    for (let index = 0; index < lines.length; index += 2) groups.push(lines.slice(index, index + 2));
    if (groups.length > 1) {
      const last = groups.at(-1);
      const preceding = groups.at(-2);
      if (last.flat().length === 1 && preceding.length === 2 && preceding[1].length > 1) {
        const proposed = [preceding[1].at(-1), ...last[0]];
        if (metrics.measure(proposed.join(" ")) <= metrics.width) last[0] = [preceding[1].pop(), ...last[0]];
      }
    }
    const weights = groups.map(lines => tokenWeight(lines.flat().join(" ")));
    const sum = weights.reduce((total, weight) => total + weight, 0);
    let elapsed = 0;
    let wordIndex = 0;
    for (const [index, lines] of groups.entries()) {
      const length = lines.flat().length;
      const words = allWords.slice(wordIndex, wordIndex + length);
      const start = index === 0 ? cue.start : words[0]?.start ?? (cue.start + (cue.end - cue.start) * elapsed / sum);
      elapsed += weights[index];
      wordIndex += length;
      const end = index === groups.length - 1 ? cue.end : allWords[wordIndex]?.start ?? (cue.start + (cue.end - cue.start) * elapsed / sum);
      if (index > 0 && end - start < FRAME && result.length) {
        const last = result.at(-1);
        last.text += ` ${lines.flat().join(" ")}`;
        last.end = atMicroseconds(end);
        last.words.push(...words);
        last.flags = [...last.flags,"자막 줄 나누기 필요"];
        continue;
      }
      const text = lines.map(row => row.join(" ")).join("\n");
      result.push({start:atMicroseconds(start),end:atMicroseconds(end),text,words,
        timing:words.length ? "aligned" : "estimated",flags:[...cue.flags]});
    }
  }
  const joined = [];
  for (const cue of result) {
    const previous = joined.at(-1);
    if (previous && (cue.end - cue.start < .9 || previous.end - previous.start < .9) &&
        cue.start - previous.end <= .28 && cue.end - previous.start <= 3.8) {
      const lines = rowsOf(clean(`${previous.text} ${cue.text}`).split(" "), metrics);
      if (lines.length <= 2) {
        previous.text = lines.map(row => row.join(" ")).join("\n");
        previous.end = cue.end;
        const timed = previous.words.length && cue.words.length;
        previous.words = timed ? [...previous.words,...cue.words] : [];
        previous.timing = timed ? "aligned" : "estimated";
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
    const rows = rowsOf(tokens,metrics);
    if (rows.length > 2 || tokens.some(token => metrics.measure(token) > metrics.width * 1.25)) {
      throw new Error(`자막 ${index + 1}이 두 줄을 넘습니다. 문구를 줄이지 말고 ‘자막 나누기’를 사용해 주세요.`);
    }
    const original = originalCues.get(cue.id);
    const unchanged = original && clean(original.text) === text && original.start === start && original.end === end;
    const words = unchanged ? matchingTimes(tokens,original.words,start,end) : [];
    previous = end;
    return {start,end,text:rows.map(row => row.join(" ")).join("\n"),rows,words};
  });
}

export function drawCaption(ctx, {width, height}, cue, at, style, preset) {
  const {size,font} = captionFont(width,style);
  const centerX = width * .485;
  const centerY = height * (captionPositions[style.position] || (preset.layout === "fill" ? .646 : .78125));
  const maxWidth = width * .79;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const space = ctx.measureText(" ").width;
  const rows = cue.rows.map(row => row.map(text => ({text,width:ctx.measureText(text).width})));
  const active = cue.words.findIndex(word => word.start <= at && at < word.end);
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

export function spokenHeadline(cues, fallback) {
  const sentences = cues.flatMap(({text}) => text.split(/(?<=[.!?。！？])\s+/u));
  for (const sentence of sentences) {
    const phrase = sentence.replace(/^(?:그런데|그래서|그러니까|그리고|자|이제|음|어)[,，]?\s+/u, "")
      .replace(/[.。]+$/u, "").trim();
    if (phrase.length >= 10 && phrase.length <= 44) return phrase;
  }
  return fallback;
}
