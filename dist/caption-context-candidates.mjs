import {disassembleCompleteCharacter} from "./vendor/es-hangul/index.mjs";
import {koreanGlossary} from "./caption-orthography.mjs";
import {CONTEXT_TRAINED} from "./caption-context-trained.mjs";

// The server reads this data as JSON as well. Inferred collocations come from
// a separate lexicon. These anchors and observed examples are already reviewed.
export const PHONETIC_CONTEXT_SEEDS = [
  {"id":"dismissal-cause","target":"제명될","aliases":["제 명대"],"right":["사유"],"blockers":["대학교","대학명","명대사","작품","책 제목"],"source":"curated-context"},
  {"id":"scatter-phrase","target":"뿔뿔이","aliases":["물뿌리","뿔뿌리"],"left":["국회의원들이 다","의원들이 모두","의원들이 다","사람들이 다","사람들이","학생들이","시민들이","관중이"],"right":["흩어"],"blockers":["호스","물총","분무","물뿌리개","화분","스프링클러"],"source":"curated-context"},
  {"id":"negotiation-phrase","target":"이견을","aliases":["이경을"],"left":["협상에서","협의에서","회담에서","양측의","서로의"],"right":["좁혀","좁혔","좁히"],"blockers":["카메라","화각","렌즈","촬영"],"source":"curated-context"},
  {"id":"outline-phrase","target":"윤곽이","aliases":["윤각이"],"left":["사건의","계획의","사업의","정책의","전체적인","구체적인"],"right":["드러나","드러났","드러난"],"source":"curated-context"},
  {"id":"help-phrase","target":"벗고","aliases":["벋고"],"left":["발"],"right":["나서","나섰"],"blockers":["발을 뻗","신발","발가락"],"source":"curated-context"},
  {"id":"joint-discussion","target":"맞대고","aliases":["맞데고"],"left":["머리를"],"right":["논의","의논","상의","토론"],"source":"curated-context"}
];

const sentenceEnd = /[.!?…。！？][”’"')\]」』]*\s*$/u;
const quotation = /["'“”‘’«»「」『』〈〉《》]/u;
const protectedNumber = /\p{N}|[₩$€%％]|(?:[영공일이삼사오육칠팔구십백천만억조]{2,}|한|두|세|네)\s*(?:원|명|점|회|년|월|층|개|초|분)/u;
const protectedName = /(?:^|\s)(?:[가-힣]{2,12}[ \t]+(?:씨|님|작가|기자|대표|교수|팀장|박사|의원)|[가-힣]{2,4}(?:씨|님))(?:은|는|이|가|을|를|에게|께|과|와|의|도)?(?![\p{L}\p{N}])/u;
const protectedPolarity = /(?:^|\s)(?:안|못|아니[가-힣]*|아닌[가-힣]*|않[가-힣]*|없[가-힣]*)(?![\p{L}\p{N}])|[가-힣]+(?:않습니다|않았다|없습니다|못했습니다)/u;
const legal = /국회|국회의원|위원회|윤리위|의원|정당|당원|징계|의결|당헌|정관|규정|제명\s*처분|제재/u;
const dismissalCause = /^사유(?:가|는|를|에|로|에요|입니다|이다|예요|인지|라고)?$/u;
const verifiedDismissalQuestion = /(?:^|\s)제\s*명대\s+사유가\s+없는\s+것\s+아닌가요(?:[?？.]|$)/u;
const hangul = /^[가-힣 ]+$/u;
const protectedFlags = /proper[ _-]?term|proper[ _-]?name|number[ _-]?or[ _-]?unit|고유\s*명사|인명|숫자·단위/u;
const onsetGroups = ["ㄱㅋㄲ", "ㄷㅌㄸ", "ㅂㅍㅃㅁ", "ㅈㅊㅉ", "ㅅㅆ"];
const vowelGroups = ["ㅏㅓ", "ㅗㅜ", "ㅐㅔㅚㅙㅞ", "ㅑㅕ", "ㅛㅠ", "ㅣㅡ"];
const codaGroups = ["ㄱㄲㅋㄳㄺ", "ㄷㅌㅅㅆㅈㅊㅎ", "ㅂㅍㅄㄿ", "ㄴㄵㄶ", "ㄹㄼㄽㄾㅀ", "ㅁㄻ"];

const normalized = text => String(text ?? "").normalize("NFC").trim().replace(/\s+/gu, " ");
const key = text => normalized(text).replace(/ /gu, "");
const phonemes = text => [...text].map(disassembleCompleteCharacter);
const safeText = value => typeof value === "string" && hangul.test(normalized(value)) && key(value).length >= 2 && key(value).length <= 14;

function partCost(left, right, groups, related, different) {
  if (left === right) return 0;
  if (!left || !right) return .42;
  return groups.some(group => group.includes(left) && group.includes(right)) ? related : different;
}

function syllableDistance(left, right) {
  return partCost(left.choseong,right.choseong,onsetGroups,.24,.68) +
    partCost(left.jungseong,right.jungseong,vowelGroups,.27,.67) +
    partCost(left.jongseong,right.jongseong,codaGroups,.22,.48);
}

function distance(left, right) {
  let previous = right.map((_, index) => (index + 1) * .96);
  for (const [row,leftSound] of left.entries()) {
    const current = [];
    for (const [column,rightSound] of right.entries()) {
      const diagonal = column > 0 ? previous[column - 1] : row * .96;
      current.push(Math.min(previous[column] + .96,
        (current[column - 1] ?? (row + 1) * .96) + .96, diagonal + syllableDistance(leftSound,rightSound)));
    }
    previous = current;
  }
  return previous.at(-1) ?? left.length * .96;
}

function phrases(values) {
  return (Array.isArray(values) ? values : []).map(normalized).filter(value => value && hangul.test(value))
    .map(value => value.split(" "));
}

function matches(actual, expected) {
  return actual === expected || (expected.length >= 2 && actual?.startsWith(expected));
}

function matchingAnchor(anchors, words, boundary, side) {
  for (const phrase of anchors) {
    const from = side === "left" ? boundary - phrase.length : boundary;
    if (from >= 0 && phrase.every((term, i) => matches(words[from + i]?.term,term))) {
      return {from,to:from + phrase.length,phrase:phrase.join(" ")};
    }
  }
  return null;
}

function corpusRows(trained, alreadyCurated, observedPairs) {
  if (trained?.version !== 1) return [];
  return Object.entries(trained.candidates || {}).flatMap(([target, entry]) => {
    if (!safeText(target) || alreadyCurated.has(key(target)) || (entry.observed || 0) < 2 || !observedPairs.has(key(target))) return [];
    const anchors = side => (entry.neighbors || []).filter(([direction,term,count]) => direction === side &&
      safeText(term) && count >= 3).sort((a,b) => b[2] - a[2]).slice(0,5).map(([,term]) => term);
    const left = anchors("left"), right = anchors("right");
    if (!left.length || !right.length) return [];
    return [{id:`corpus-${target}`,target,left,right,source:"corpus-collocation"}];
  });
}

export function compilePhoneticDictionary(entries = PHONETIC_CONTEXT_SEEDS, trained = CONTEXT_TRAINED) {
  const curated = Array.isArray(entries) ? entries : [];
  const curatedKeys = new Set(curated.map(entry => key(entry?.target)));
  const observedPairs = new Map();
  for (const pair of trained?.confusions || []) {
    if (safeText(pair?.source) && safeText(pair?.target) && Number.isSafeInteger(pair.count) && pair.count > 0) {
      const target = key(pair.target);
      if (!observedPairs.has(target)) observedPairs.set(target,new Map());
      observedPairs.get(target).set(key(pair.source),pair.count);
    }
  }
  const leftIndex = new Map(), rightIndex = new Map();
  for (const entry of [...curated,...corpusRows(trained,curatedKeys,observedPairs)]) {
    if (!safeText(entry?.target) || typeof entry.id !== "string" || !entry.id) continue;
    const left = phrases(entry.left), right = phrases(entry.right);
    if (!left.length && !right.length) continue;
    const target = normalized(entry.target);
    const aliases = new Set(phrases(entry.aliases).map(phrase => phrase.join("")));
    const row = {id:entry.id,target,targetKey:key(target),sounds:phonemes(key(target)), aliases,left,right,
      observed:observedPairs.get(key(target)) || new Map(), blockers:phrases(entry.blockers).map(phrase => phrase.join(" ")),
      source:typeof entry.source === "string" ? entry.source : "curated-context",
      corpus:trained?.candidates?.[target]};
    const index = right.length ? rightIndex : leftIndex;
    for (const prefix of new Set((right.length ? right : left).map(phrase => (right.length ? phrase[0] : phrase.at(-1))[0]))) {
      if (!index.has(prefix)) index.set(prefix,[]);
      index.get(prefix).push(row);
    }
  }
  return {leftIndex,rightIndex};
}

function shareContext(left, right) {
  if (typeof left?.text !== "string" || typeof right?.text !== "string" || sentenceEnd.test(left.text)) return false;
  const gap = right.start - left.end;
  return Number.isFinite(gap) && gap >= 0 && gap <= .65 &&
    (left.speakerId ?? left.speaker ?? null) === (right.speakerId ?? right.speaker ?? null) &&
    (left.sourceUtterance ?? null) === (right.sourceUtterance ?? null);
}

function tokens(cue, index) {
  return [...cue.text.matchAll(/[\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}\s]/gu)].map(match => ({
    term:match[0].normalize("NFC"),from:match.index,to:match.index + match[0].length,owner:index,
  }));
}

function guarded(cue, context) {
  const flags = Array.isArray(cue.flags) ? cue.flags.join(" ") : "";
  return cue.reviewed === true || cue.approved === true || ["manual","imported","approved"].includes(cue.timing) ||
    quotation.test(context) || protectedName.test(context) || protectedNumber.test(context) || protectedFlags.test(flags);
}

function corpusSupport(row, words, start, end) {
  const neighbors = {left:words[start - 1]?.term, right:words[end]?.term};
  const relations = Array.isArray(row.corpus?.neighbors) ? row.corpus.neighbors : [];
  return relations.reduce((sum, [side,word,count]) => sum + (neighbors[side] === word ? count : 0),0);
}

function candidate(row, words, start, end, cue, cueIndex, context, registeredTerms) {
  const left = matchingAnchor(row.left,words,start,"left");
  const right = matchingAnchor(row.right,words,end,"right");
  if ((row.left.length && !left) || (row.right.length && !right) || row.blockers.some(word => context.includes(word))) return null;
  if (row.id === "dismissal-cause" && !dismissalCause.test(words[end]?.term)) return null;
  const from = words[start].from, to = words[end - 1].to;
  const heard = cue.text.slice(from,to);
  if (!safeText(heard) || protectedPolarity.test(heard) || protectedPolarity.test(row.target)) return null;
  const heardKey = key(heard);
  if (heardKey === row.targetKey || registeredTerms.some(term => heardKey.includes(term) || term === row.targetKey)) return null;
  const observedCount = row.observed.get(heardKey) || 0;
  if (row.source === "corpus-collocation" && !observedCount) return null;
  const known = row.aliases.has(heardKey) || observedCount > 0;
  const rawDistance = distance(phonemes(heardKey),row.sounds);
  const contextSupport = Number(Boolean(left)) + Number(Boolean(right));
  if (!known && (rawDistance > (contextSupport === 2 ? 1.12 : .88) || Math.abs(heardKey.length - row.targetKey.length) > 1)) return null;
  const contextCueIndices = [...new Set(words.slice(left?.from ?? start,right?.to ?? end).map(word => word.owner))];
  const exact = row.id === "dismissal-cause" && row.source === "curated-context" && row.targetKey === "제명될" && heardKey === "제명대";
  const verifiedQuestion = exact && verifiedDismissalQuestion.test(cue.text);
  if (!exact && protectedPolarity.test(context)) return null;
  const sameSentence = [cue.text.slice(0,from).split(/[.!?…。！？]/u).at(-1),
    cue.text.slice(from).split(/[.!?…。！？]/u)[0]].join("");
  const autoEligible = exact && known && contextCueIndices.length === 1 && dismissalCause.test(words[end]?.term) &&
    (verifiedQuestion || (!protectedPolarity.test(context) && legal.test(sameSentence)));
  const measured = corpusSupport(row,words,start,end);
  const lexicalSupport = Number.isSafeInteger(row.corpus?.observed) ? row.corpus.observed : 0;
  const evidence = {rule:row.id,source:observedCount ? "aligned-asr" : row.source,
    matched:heard,correction:row.target,distance:Number(rawDistance.toFixed(3)),contextSupport,
    corpusSupport:measured,lexicalSupport,observedCount,aliasMatch:known,contextCueIndices,span:{from,to},autoEligible};
  const anchors = [left?.phrase,right?.phrase].filter(Boolean).join(" · ");
  return {cueIndex, cueId:cue.id ?? null, original:cue.text,
    replacement:cue.text.slice(0,from) + row.target + cue.text.slice(to),
    reason:`‘${anchors}’와 이어지는 문맥에서 발음이 비슷한 ‘${row.target}’을 원음과 비교해 보세요.`,
    safety:"suggestion",evidence,score:(known ? .20 + rawDistance * .30 : rawDistance + .25) -
      contextSupport * .16 - Math.min(.20,measured / 100) - Math.min(.08,Math.log2(lexicalSupport + 1) / 100)};
}

/** Return a minimal edit in a single cue. Adjacent cues are evidence only. */
export function proposePhoneticContextRepairs(cues, {dictionary, glossary, trained} = {}) {
  if (!Array.isArray(cues)) return [];
  const compiled = dictionary?.leftIndex instanceof Map ? dictionary : compilePhoneticDictionary(dictionary,trained);
  const registeredTerms = koreanGlossary(glossary).map(key).filter(Boolean);
  const proposals = [];
  for (const [cueIndex,cue] of cues.entries()) {
    if (typeof cue?.text !== "string" || !cue.text.trim()) continue;
    const before = shareContext(cues[cueIndex - 1],cue) ? cues[cueIndex - 1] : null;
    const after = shareContext(cue,cues[cueIndex + 1]) ? cues[cueIndex + 1] : null;
    const context = [before?.text,cue.text,after?.text].filter(Boolean).join(" ");
    if (guarded(cue,context)) continue;
    const left = before ? tokens(before,cueIndex - 1) : [];
    const current = tokens(cue,cueIndex);
    const words = [...left,...current,...(after ? tokens(after,cueIndex + 1) : [])];
    const boundary = left.length + current.length;
    const nameFlags = Array.isArray(cue.words) ? cue.words.filter(word => protectedFlags.test(
      [word.reviewFlags,word.review_flags].flatMap(flags => Array.isArray(flags) ? flags : []).join(" ")))
      .map(word => key(word.text ?? word.word)).filter(Boolean) : [];
    const protectedTerms = [...registeredTerms,...nameFlags];
    const found = new Map();
    for (let start = left.length; start < boundary; start++) {
      for (let end = start + 1; end <= Math.min(start + 5,boundary); end++) {
        const rows = [...(compiled.leftIndex.get(words[start - 1]?.term[0]) || []),
          ...(compiled.rightIndex.get(words[end]?.term[0]) || [])];
        for (const row of rows) {
          const edit = candidate(row,words,start,end,cue,cueIndex,context,protectedTerms);
          if (edit && (!found.has(edit.replacement) || found.get(edit.replacement).score > edit.score)) found.set(edit.replacement,edit);
        }
      }
    }
    const ranked = [...found.values()].sort((a,b) => a.score - b.score);
    if (ranked.length && (ranked.length === 1 || ranked[1].score - ranked[0].score >= .18)) {
      const {score,...proposal} = ranked[0];
      proposals.push(proposal);
    }
  }
  return proposals;
}
