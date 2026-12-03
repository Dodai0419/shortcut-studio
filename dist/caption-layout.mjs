const captionFonts = {
  sans: 'Pretendard, "Noto Sans CJK KR", sans-serif',
  serif: '"Noto Serif KR", "Noto Serif CJK KR", "Batang", serif',
  mono: '"D2Coding", "DejaVu Sans Mono", "Noto Sans CJK KR", monospace',
};
const captionSizes = {small: .044, medium: .055, large: .066};
const captionPositions = {upper: .28, center: .54, lower: .75};

export function captionPhrases(cues) {
  return cues.flatMap(({start, end, text}) => {
    const words = text.trim().split(/\s+/u).filter(Boolean);
    if (!words.length || end <= start) return [];
    const groups = [];
    let group = [];
    let length = 0;
    for (const word of words) {
      if (group.length && (length + word.length > 27 || group.length >= 7)) {
        groups.push(group);
        group = [];
        length = 0;
      }
      group.push(word);
      length += word.length + 1;
    }
    groups.push(group);
    const weights = groups.map(part => part.join(" ").length);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let elapsed = 0;
    return groups.map((part, index) => {
      const from = start + (end - start) * elapsed / total;
      elapsed += weights[index];
      return {start:from, end:start + (end - start) * elapsed / total, words:part};
    });
  });
}

export function drawCaption(ctx, {width, height}, cue, at, style, preset) {
  const size = width * (captionSizes[style.size] || captionSizes.medium);
  const centerX = width * .485;
  const centerY = height * (captionPositions[style.position] || (preset.layout === "fill" ? .646 : .78125));
  const maxWidth = width * .79;
  ctx.save();
  ctx.font = `700 ${size}px ${captionFonts[style.font] || captionFonts.sans}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const space = ctx.measureText(" ").width;
  const words = cue.words.map(text => ({text, width:ctx.measureText(text).width}));
  const rows = [[]];
  let rowWidth = 0;
  for (const word of words) {
    if (rows.length < 2 && rows.at(-1).length && rowWidth + space + word.width > maxWidth) {
      rows.push([]);
      rowWidth = 0;
    }
    rows.at(-1).push(word);
    rowWidth += word.width + space;
  }
  const progress = (at - cue.start) / (cue.end - cue.start);
  const active = Math.min(words.length - 1, Math.max(0, Math.floor(progress * words.length)));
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
