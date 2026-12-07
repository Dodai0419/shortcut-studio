import {disassembleCompleteCharacter} from "./vendor/es-hangul/index.mjs";
import {koreanGlossary,overlapsCaptionRanges,protectedCaptionRanges} from "./caption-orthography.mjs";
import {CONTEXT_TRAINED} from "./caption-context-trained.mjs";

export const PHONETIC_CONTEXT_SEEDS = CONTEXT_TRAINED.seeds;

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

function matchingAnchor(anchors, words, boundary, side, exact) {
  for (const phrase of anchors) {
    const from = side === "left" ? boundary - phrase.length : boundary;
    if (from >= 0 && phrase.every((term, i) => exact ? words[from + i]?.term === term : matches(words[from + i]?.term,term))) {
      return {from,to:from + phrase.length,phrase:phrase.join(" ")};
    }
  }
  return null;
}

const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const safeTokens = (tokens,minimum = 1) => Array.isArray(tokens) && tokens.length >= 1 && tokens.length <= 2 &&
  tokens.every(token => typeof token === "string" && /^[가-힣]+$/u.test(token)) &&
  tokens.join("").length >= minimum && tokens.join("").length <= 14;

function validAsrPair(pair, sources) {
  return safeTokens(pair?.heardTokens) && [pair.count,pair.speakers,pair.utterances].every(positiveInteger) &&
    pair.speakers <= pair.utterances && pair.utterances <= pair.count &&
    [pair.sourceId,pair.modelId,pair.revision].every(value => typeof value === "string" && value.length > 0) &&
    sources.get(pair.sourceId)?.modelId === pair.modelId && sources.get(pair.sourceId)?.revision === pair.revision;
}

function qualifyEntry(entry, curatedKeys, policy, sources) {
  const target = safeTokens(entry?.targetTokens) ? entry.targetTokens.join(" ") : "";
  const anchors = side => (entry?.contexts?.[side] || []).filter(item => safeTokens(item?.tokens,2) &&
    positiveInteger(item.count) && item.count >= (policy.minimumContextCount ?? 3)).map(item => item.tokens.join(" "));
  const left = anchors("left"), right = anchors("right");
  const reasonCodes = [];
  if (!target || typeof entry.entryId !== "string" || !entry.entryId) reasonCodes.push("invalid-target");
  else if (key(target).length === 1) reasonCodes.push("standalone-syllable-risk");
  if (target && curatedKeys.has(key(target))) reasonCodes.push("already-curated-target");
  const count = entry?.counts?.phrase;
  if (!positiveInteger(count) || count < (policy.minimumPhraseCount ?? 2)) reasonCodes.push("insufficient-phrase-observations");
  if (!left.length || !right.length) reasonCodes.push("insufficient-bilateral-context");
  const pairs = entry?.observedAsrPairs || [];
  if (!pairs.length) reasonCodes.push("no-observed-asr");
  let validPairs = 0;
  const observed = new Map();
  const pairDecisions = pairs.map(pair => {
    const reasons = [];
    if (!validAsrPair(pair,sources) || pair.heardTokens.join("") === key(target)) reasons.push("invalid-asr-provenance");
    else {
      validPairs++;
      if (pair.heardTokens.join("").length === 1) reasons.push("standalone-syllable-risk");
      if (pair.count < (policy.minimumAsrCount ?? 2) || pair.speakers < (policy.minimumAsrSpeakers ?? 2) ||
          pair.utterances < (policy.minimumAsrUtterances ?? 2)) reasons.push("insufficient-independent-asr");
      if (!reasons.length) observed.set(pair.heardTokens.join(" "),pair);
    }
    return {heardTokens:pair?.heardTokens || [],reasonCodes:reasons};
  });
  if (pairs.length && !observed.size) reasonCodes.push(...pairDecisions.flatMap(pair => pair.reasonCodes));
  const reasons = [...new Set(reasonCodes)];
  return {target,left,right,observed,validPairs,diagnosis:{entryId:entry?.entryId,targetTokens:entry?.targetTokens || [],
    eligible:!reasons.length,reasonCodes:reasons,pairs:pairDecisions}};
}

/** Return both the searchable rows and the policy decisions behind them. */
export function compileCaptionDictionary(data = CONTEXT_TRAINED, {seeds} = {}) {
  const trained = data?.version === 2 ? data : {};
  const entries = trained.entries || [];
  const authored = seeds ?? trained.seeds ?? [];
  const curated = (Array.isArray(authored) ? authored : []).filter(seed => safeText(seed?.target) &&
    typeof seed.id === "string" && seed.id && (phrases(seed.left).length || phrases(seed.right).length));
  const curatedKeys = new Set(curated.map(entry => key(entry.target)));
  const corpusByTarget = new Map(entries.filter(entry => safeTokens(entry?.targetTokens))
    .map(entry => [entry.targetTokens.join(" "),entry]));
  const sources = new Map((trained.sources || []).map(source => [source.id,source]));
  const diagnostics = {candidateEntries:entries.length,curatedSeedCount:curated.length,
    validObservedAsrPairs:0,activeLearnedCandidates:0,exclusionReasonCounts:{},entries:[]};
  const rows = curated.map(seed => ({...seed,corpus:corpusByTarget.get(normalized(seed.target))}));
  for (const entry of entries) {
    const {target,left,right,observed,validPairs,diagnosis} = qualifyEntry(entry,curatedKeys,trained.policy || {},sources);
    diagnostics.validObservedAsrPairs += validPairs;
    diagnostics.entries.push(diagnosis);
    for (const reason of diagnosis.reasonCodes) {
      diagnostics.exclusionReasonCounts[reason] = (diagnostics.exclusionReasonCounts[reason] || 0) + 1;
    }
    if (diagnosis.eligible) {
      diagnostics.activeLearnedCandidates++;
      rows.push({id:entry.entryId,target,left,right,source:"corpus-collocation",corpus:entry,observed,learned:true});
    }
  }
  const leftIndex = new Map(), rightIndex = new Map();
  for (const entry of rows) {
    const left = phrases(entry.left), right = phrases(entry.right);
    const target = normalized(entry.target);
    const aliases = new Set(phrases(entry.aliases).map(phrase => phrase.join("")));
    const row = {id:entry.id,target,targetKey:key(target),sounds:phonemes(key(target)), aliases,left,right,
      observed:entry.observed || new Map(), blockers:phrases(entry.blockers).map(phrase => phrase.join(" ")),
      source:entry.learned ? "corpus-collocation" : "curated-context", learned:Boolean(entry.learned),corpus:entry.corpus};
    const index = right.length ? rightIndex : leftIndex;
    for (const prefix of new Set((right.length ? right : left).map(phrase => (right.length ? phrase[0] : phrase.at(-1))[0]))) {
      if (!index.has(prefix)) index.set(prefix,[]);
      index.get(prefix).push(row);
    }
  }
  return {dictionary:{leftIndex,rightIndex},diagnostics};
}

export function compilePhoneticDictionary(entries = PHONETIC_CONTEXT_SEEDS, trained = CONTEXT_TRAINED) {
  return compileCaptionDictionary(trained,{seeds:entries}).dictionary;
}

const defaultDictionary = compileCaptionDictionary().dictionary;

function shareContext(left, right) {
  if (typeof left?.text !== "string" || typeof right?.text !== "string" || sentenceEnd.test(left.text)) return false;
  if ([left.timing,right.timing].some(timing => ["manual","imported","approved"].includes(timing))) return false;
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
  return ["left","right"].reduce((total,side) => total + (row.corpus?.contexts?.[side] || []).reduce((sum,item) =>
    sum + (matchingAnchor([item.tokens],words,side === "left" ? start : end,side,true) ? item.count : 0),0),0);
}

function candidate(row, words, start, end, cue, cueIndex, context, registeredTerms, protectedRanges) {
  const left = matchingAnchor(row.left,words,start,"left",row.learned);
  const right = matchingAnchor(row.right,words,end,"right",row.learned);
  if ((row.left.length && !left) || (row.right.length && !right) || row.blockers.some(word => context.includes(word))) return null;
  if (row.id === "dismissal-cause" && !dismissalCause.test(words[end]?.term)) return null;
  const from = words[start].from, to = words[end - 1].to;
  if (overlapsCaptionRanges({start:from,end:to},protectedRanges)) return null;
  const heard = cue.text.slice(from,to);
  if (!safeText(heard) || protectedPolarity.test(heard) || protectedPolarity.test(row.target)) return null;
  const heardKey = key(heard);
  if (heardKey === row.targetKey || registeredTerms.some(term => heardKey.includes(term) || term === row.targetKey)) return null;
  const observedAsr = row.observed.get(normalized(heard)) || null;
  if (row.learned && !observedAsr) return null;
  const aliasMatch = row.aliases.has(heardKey);
  const known = aliasMatch || Boolean(observedAsr);
  const rawDistance = distance(phonemes(heardKey),row.sounds);
  const contextSupport = Number(Boolean(left)) + Number(Boolean(right));
  if (!known && (rawDistance > (contextSupport === 2 ? 1.12 : .88) || Math.abs(heardKey.length - row.targetKey.length) > 1)) return null;
  const contextCueIndices = [...new Set(words.slice(left?.from ?? start,right?.to ?? end).map(word => word.owner))];
  const exact = row.id === "dismissal-cause" && row.source === "curated-context" && row.targetKey === "제명될" && heardKey === "제명대";
  const verifiedQuestion = exact && verifiedDismissalQuestion.test(context);
  if (!verifiedQuestion && protectedPolarity.test(context)) return null;
  const sameSentence = [cue.text.slice(0,from).split(/[.!?…。！？]/u).at(-1),
    cue.text.slice(from).split(/[.!?…。！？]/u)[0]].join("");
  const autoEligible = exact && known && contextCueIndices.length === 1 && dismissalCause.test(words[end]?.term) &&
    (verifiedQuestion || (!protectedPolarity.test(context) && legal.test(sameSentence)));
  const measured = corpusSupport(row,words,start,end);
  const lexicalSupport = row.corpus?.counts?.phrase || 0;
  const evidence = {rule:row.id,source:row.source,observedAsr,
    matched:heard,correction:row.target,distance:Number(rawDistance.toFixed(3)),contextSupport,
    corpusSupport:measured,lexicalSupport,observedCount:observedAsr?.count || 0,aliasMatch,contextCueIndices,span:{from,to},autoEligible};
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
  const compiled = dictionary?.leftIndex instanceof Map ? dictionary : dictionary === undefined && trained === undefined ?
    defaultDictionary : compilePhoneticDictionary(dictionary,trained);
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
    const protectedRanges = protectedCaptionRanges(cue.text,glossary);
    const found = new Map();
    for (let start = left.length; start < boundary; start++) {
      for (let end = start + 1; end <= Math.min(start + 5,boundary); end++) {
        const rows = [...(compiled.leftIndex.get(words[start - 1]?.term[0]) || []),
          ...(compiled.rightIndex.get(words[end]?.term[0]) || [])];
        for (const row of rows) {
          const edit = candidate(row,words,start,end,cue,cueIndex,context,protectedTerms,protectedRanges);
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
