import init, {lint_context_json} from "./vendor/geullint/geullint_wasm.mjs";
import {captionWordTiming, reconcileCaptionWords} from "./caption-layout.mjs";

const automaticRules = new Map([
  ["spelling.lexical.myeochil", new Map([["몇일", "며칠"]])],
  ["spelling.confusable.wen-waen", new Map([["웬지", "왠지"], ["왠만", "웬만"]])],
  ["spelling.confusable.oraen-oraet", new Map([["오랫만에", "오랜만에"], ["오랫만", "오랜만"]])],
  ["spelling.conjugation.boe-bwae", new Map([["뵈요", "봬요"]])],
  ["spelling.conjugation.dwaet", new Map([["됬", "됐"]])],
  ["grammar.conjugation.doe-to-dwae", new Map([["되요", "돼요"], ["되서", "돼서"]])],
  ["grammar.conjugation.dwae-to-doe", new Map([["돼는", "되는"], ["돼고", "되고"], ["됀", "된"]])],
]);
const particles = /^(?:에게서|에서는|에게|에서|으로|부터|까지|보다|처럼|하고|이랑|라는|이라고|이라면|이나|이며|은|는|이|가|을|를|와|과|의|에|도|로|만|랑|나)?$/u;
const quotationMarks = new Map([["‘","’"],["“","”"],["「","」"],["『","』"],["《","》"],["〈","〉"],["«","»"],["‹","›"],["'","'"],['"','"']]);
const closingMarks = new Set([...quotationMarks.values()].filter(mark => !quotationMarks.has(mark)));
const nameBeforeTitle = /[가-힣]{2,16}(?=[ \t]*(?:씨|님|작가|기자|대표|교수|팀장|박사|브랜드)(?:은|는|이|가|께|과|의|와|에게|를|을|도)?(?![가-힣]))/gu;
const numberOrUnit = /[+−-]?\p{N}+(?:[.,:/~−–-]\p{N}+)*(?:[백천만억조]\p{N}*)*(?:[ \t]*(?:퍼센트|원|달러|유로|명|개|건|번|회|분|초|시|일|년|월|주|배|kg|km|mL|%|％|‰|℃))?|(?<!\p{L})(?:[영공일이삼사오육칠팔구십백천만억조]+|한|두|세|네)[ \t]*(?:억원|만원|원|명|분|초|회|건|년|%|％)(?![가-힣])/gu;
const foreignWord = /[A-Za-z][A-Za-z0-9]*(?:['’_-][A-Za-z0-9]+)*/gu;
const negationOrCondition = /(?<![가-힣])(?:(?:안|못)[ \t]+[가-힣]+|(?:아니|아닌|않|없)[가-힣]*|[가-힣]*(?:다면|라면|으면|되면|한다면)|[가-힣]+지[ \t]+않[가-힣]*)(?![가-힣])/gu;
let engine;

export function prepareOrthography() {
  engine ??= init().then(() => lint_context_json).catch(() => null);
  return engine;
}

export function koreanGlossary(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(term => typeof term === "string")
    .map(term => term.normalize("NFC").replace(/\s+/gu," ").trim())
    .filter(term => term.length >= 2 && term.length <= 30))].slice(0,20);
}

function byteOffsets(text) {
  const offsets = new Map([[0,0]]);
  const encoder = new TextEncoder();
  let bytes = 0;
  let units = 0;
  for (const char of text) {
    bytes += encoder.encode(char).length;
    units += char.length;
    offsets.set(bytes,units);
  }
  return offsets;
}

function quotedRanges(text) {
  const spans = [], stack = [];
  for (const match of text.matchAll(/[‘’“”「」『』《》〈〉«»‹›'"]/gu)) {
    const mark = match[0], start = match.index;
    if ((mark === "'" || mark === "’") && /[A-Za-z0-9]/u.test(text[start - 1] || "") &&
        /[A-Za-z0-9]/u.test(text[start + 1] || "")) continue;
    if (stack.at(-1)?.close === mark) {
      const opening = stack.pop();
      if (!stack.length) spans.push({start:opening.start,end:start + 1,kind:"quote"});
    } else if (quotationMarks.has(mark)) stack.push({start,close:quotationMarks.get(mark)});
    else if (closingMarks.has(mark) && !stack.length) spans.push({start:0,end:start + 1,kind:"quote"});
  }
  if (stack.length) spans.push({start:stack[0].start,end:text.length,kind:"quote"});
  return spans;
}

/** Offsets refer to the original JavaScript string, including multiword registered terms. */
export function protectedCaptionRanges(text, glossary) {
  const ranges = quotedRanges(text);
  const compact = [];
  let folded = "";
  for (const {0:part,index} of text.matchAll(/\S/gu)) {
    const lower = part.toLowerCase();
    folded += lower;
    for (let unit = 0; unit < lower.length; unit++) compact.push({start:index,end:index + part.length});
  }
  for (const term of koreanGlossary(glossary)) {
    const key = term.replace(/\s+/gu,"").toLowerCase();
    for (let at = folded.indexOf(key); at >= 0; at = folded.indexOf(key,at + 1)) {
      ranges.push({start:compact[at].start,end:compact[at + key.length - 1].end,kind:"glossary"});
    }
  }
  for (const [pattern,kind] of [[nameBeforeTitle,"name"],[numberOrUnit,"number"],[foreignWord,"foreign"],[negationOrCondition,"meaning"]]) {
    for (const match of text.matchAll(pattern)) ranges.push({start:match.index,end:match.index + match[0].length,kind});
  }
  return ranges;
}

export function overlapsCaptionRanges(edit, ranges) {
  return ranges.some(range => edit.start < range.end && range.start < edit.end);
}

function localRules(text) {
  const edits = [];
  for (const match of text.matchAll(/(?<![\p{L}\p{N}\p{M}])(할|드릴|볼|갈|올|먹을|읽을|알릴|받을|보낼|연락할|말씀드릴|기다릴)께요(?![가-힣])/gu)) {
    const start = match.index + match[1].length;
    edits.push({start,end:start + 2,original:"께요",replacement:"게요",kind:"spelling",rule:"ending-lgeyo",reason:"어미 ‘-ㄹ게요’의 표기를 다듬었어요."});
  }
  // In Korean, identical syllables can be a name or a noun. Only present known
  // modal forms for review, and never infer from a final consonant alone.
  for (const match of text.matchAll(/(?<![\p{L}\p{N}\p{M}])(할|될|갈|올|볼|쓸|먹을|읽을|만들|바꿀)[ \t]*수[ \t]*(있[가-힣]*|없[가-힣]*)(?![\p{L}\p{M}])/gu)) {
    const replacement = `${match[1]} 수 ${match[2]}`;
    if (match[0] !== replacement) edits.push({start:match.index,end:match.index + match[0].length,
      original:match[0],replacement,kind:"spacing",rule:"modal-su-spacing",reason:"‘수’가 가능성을 나타내는 의존 명사인지 확인해 주세요."});
  }
  return edits;
}

function lintEdits(text, lint) {
  if (!lint) return [];
  const input = JSON.stringify({text,sourceKind:"plain_text",config:{profile:"default"},includeReviewFixes:false});
  const offsets = byteOffsets(text);
  const edits = [];
  for (const issue of JSON.parse(lint(input)).diagnostics || []) {
    const rule = automaticRules.get(issue.ruleId);
    const start = offsets.get(issue.range?.start), end = offsets.get(issue.range?.end);
    const original = text.slice(start,end);
    const replacement = rule?.get(original);
    if (start === undefined || end === undefined || !replacement || issue.original !== original || issue.safety !== "safe" ||
        !issue.suggestions?.some(item => item.text === replacement && item.safety === "safe")) continue;
    edits.push({start,end,original,replacement,kind:"spelling",rule:issue.ruleId,reason:`‘${original}’의 표기 교정 후보는 ‘${replacement}’입니다.`});
  }
  return edits;
}

function oneSyllableApart(left, right) {
  if (left.length !== right.length || left === right) return false;
  const changes = [...left].filter((char,index) => char !== right[index]);
  if (changes.length !== 1) return false;
  const index = [...left].findIndex((char,i) => char !== right[i]);
  const from = left[index].normalize("NFD"), to = right[index].normalize("NFD");
  const shared = [...from].filter((char,i) => char === to[i]).length;
  return shared >= 1 && Math.max(from.length,to.length) - shared <= (left.length >= 3 ? 2 : 1);
}

function termEdit(text, glossary, protectedText) {
  const terms = glossary.filter(term => /^[가-힣]{2,12}$/u.test(term));
  for (const token of text.matchAll(/[가-힣]{2,18}/gu)) {
    const original = token[0], start = token.index, end = start + original.length;
    if (overlapsCaptionRanges({start,end},protectedText)) continue;
    const candidates = terms.filter(term => particles.test(original.slice(term.length)) && oneSyllableApart(original.slice(0,term.length),term));
    if (candidates.length !== 1) continue;
    const [term] = candidates;
    return {start,end,original,replacement:term + original.slice(term.length),kind:"term",
      rule:"glossary-pronunciation",reason:`등록 용어 ‘${term}’에 가까운 발음이에요. 원음을 듣고 확인하세요.`};
  }
  return null;
}

function hangulDistance(left, right) {
  const from = [...left.normalize("NFD")], to = [...right.normalize("NFD")];
  let row = Array.from({length:to.length + 1},(_,index) => index);
  for (const [index,char] of from.entries()) {
    const next = [index + 1];
    for (const [column,target] of to.entries()) {
      next.push(Math.min(next[column] + 1,row[column + 1] + 1,row[column] + Number(char !== target)));
    }
    row = next;
  }
  return row.at(-1);
}

export function termsForAudioCue(text, glossary) {
  const words = text.match(/[가-힣]{2,18}/gu) || [];
  const ranked = [];
  for (const term of koreanGlossary(glossary).filter(item => /^[가-힣]{2,12}$/u.test(item))) {
    let distance = Infinity;
    for (const word of words) {
      if (word.length < term.length || !particles.test(word.slice(term.length))) continue;
      const diff = hangulDistance(word.slice(0,term.length),term);
      if (diff > 0) distance = Math.min(distance,diff);
    }
    if (distance <= 3) ranked.push({term,distance});
  }
  const result = [];
  let length = 0;
  for (const {term} of ranked.sort((a,b) => a.distance - b.distance)) {
    if (result.length >= 12 || length + term.length > 120) break;
    result.push(term);
    length += term.length;
  }
  return result;
}

/** Keep the second decode's evidence focused on one previously registered term. */
export function audioTermProposal(cue, glossary, decoded) {
  const terms = koreanGlossary(glossary).filter(term => /^[가-힣]{2,12}$/u.test(term));
  const firstWords = [...cue.text.matchAll(/[가-힣]{2,18}/gu)];
  const secondWords = String(decoded || "").normalize("NFC").match(/[가-힣]{2,18}/gu) || [];
  const countTerm = (words,term) => words.filter(word => word.startsWith(term) && particles.test(word.slice(term.length))).length;
  const significant = terms.filter(term => countTerm(secondWords,term) > countTerm(firstWords.map(match => match[0]),term));
  const protectedText = protectedCaptionRanges(cue.text,terms);
  const picks = [];
  for (const token of firstWords) {
    const original = token[0], start = token.index, end = start + original.length;
    if (overlapsCaptionRanges({start,end},protectedText)) continue;
    for (const term of significant) {
      const suffix = original.slice(term.length);
      const stem = original.slice(0,term.length);
      if (stem.length !== term.length || !particles.test(suffix)) continue;
      const distance = hangulDistance(stem,term);
      if (distance > 0 && distance <= 3) picks.push({start,end,replacement:term + suffix,term,distance});
    }
  }
  picks.sort((a,b) => a.distance - b.distance);
  const match = picks[0];
  if (!match || picks[1]?.distance === match.distance) return null;
  return {id:`${cue.id}-audio`,text:patched(cue.text,[match]),expectedText:cue.text,kind:"audio",
    reason:`등록 용어 ‘${match.term}’ 정보를 참고해 같은 음성을 다시 인식했어요. 원음을 듣고 확인하세요.`,
    start:cue.start,end:cue.end,status:"pending",rule:"glossary-audio-recheck",
    range:{start:match.start,end:match.end},replacement:match.replacement,
    ...(Number.isSafeInteger(cue.transcriptRevision) ? {transcriptRevision:cue.transcriptRevision} : {})};
}

function patched(text, edits) {
  for (const edit of [...edits].sort((left,right) => right.start - left.start)) {
    text = `${text.slice(0,edit.start)}${edit.replacement}${text.slice(edit.end)}`;
  }
  return text;
}

/** Apply only small spelling/surface rules. Ambiguous terms and quotations are reviewable candidates. */
export function reviewKoreanCue(cue, glossary, {lint = null, allowAuto = true, canApply = () => true,
  transcriptRevision = cue?.transcriptRevision} = {}) {
  if (typeof cue?.text !== "string" || cue.reviewed || cue.approved || cue.timing === "manual") return cue;
  const source = cue.text.normalize("NFC");
  if (!/[가-힣]/u.test(source)) return cue;
  const terms = koreanGlossary(glossary);
  const protection = protectedCaptionRanges(source,terms);
  let modelEdits = [];
  try { modelEdits = lintEdits(source,lint); } catch { /* Keep the independent surface rules. */ }
  const edits = [...modelEdits,...localRules(source)];
  const accepted = [];
  const pending = [];
  const revision = Number.isSafeInteger(transcriptRevision) ? {transcriptRevision} : {};
  for (const edit of edits) {
    if (overlapsCaptionRanges(edit,protection.filter(range => range.kind !== "quote" && range.kind !== "meaning")) ||
        overlapsCaptionRanges(edit,accepted)) continue;
    if (edit.kind === "spelling" && allowAuto && !overlapsCaptionRanges(edit,protection) && accepted.length < 5 &&
        canApply(patched(source,[...accepted,edit]))) accepted.push(edit);
    else if (!overlapsCaptionRanges(edit,pending)) pending.push(edit);
  }
  const text = patched(source,accepted);
  const ambiguous = termEdit(text,terms,protectedCaptionRanges(text,terms));
  const reflow = pending.filter(edit => !overlapsCaptionRanges(edit,accepted)).map(review => {
    const delta = accepted.filter(edit => edit.end <= review.start)
      .reduce((sum,edit) => sum + edit.replacement.length - edit.original.length,0);
    return {...review,start:review.start + delta,end:review.end + delta};
  });
  const proposals = [...(ambiguous ? [ambiguous] : []),...reflow]
    .filter(edit => text.slice(edit.start,edit.end) === edit.original).slice(0,5)
    .map((edit,index) => ({id:`${cue.id}-ko-${index + 1}`,text:patched(text,[edit]),expectedText:text,kind:edit.kind,reason:edit.reason,
      start:cue.start,end:cue.end,status:"pending",rule:edit.rule,range:{start:edit.start,end:edit.end},replacement:edit.replacement,...revision}));
  const existing = Array.isArray(cue.corrections) ? cue.corrections : [];
  const corrections = [...existing,...proposals.filter(proposal => !existing.some(item => item.expectedText === proposal.expectedText && item.text === proposal.text))];
  if (!accepted.length && source === cue.text) return {...cue,corrections};
  const words = reconcileCaptionWords(cue,text,{preserveSurface:true});
  return {...cue,text,corrections,originalText:cue.originalText ?? cue.text,words,timing:captionWordTiming(words),
    orthography:[...(cue.orthography || []),...accepted.map(({start,end,original,replacement,kind,rule}) =>
      ({range:{start,end},original,replacement,kind,rule,status:"applied",...revision}))]};
}
