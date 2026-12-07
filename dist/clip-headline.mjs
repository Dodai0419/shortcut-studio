export const HEADLINE_POLICY_VERSION = "headline-policy-v2";
export const headlineBounds = Object.freeze({minChars:8,maxChars:42,maxCandidates:3,joinGapSeconds:.85,qualifierGapSeconds:3.5});
const spokenEnding = /(?:[.!?。！？]+[”’"')）]*|(?:습니다|입니다|겁니다|했죠|했어요|거예요|이에요|예요|였죠|하세요|된다|했다|있다|없다|아니다|다네요))$/u;
const openAttribution = /^(?:라고|이라고|라는|라며|이렇게\s+주장|고\s+(?:말|설명|주장|답변))/u;
const standaloneQuote = /^[“‘"']/u;
const attribution = /(?:라고|이라는|라는|라며)[\s”’"']*(?:이렇게\s+)?(?:말|얘기|주장|설명|밝|답|전)/u;
const aside = /^(?:\[(?:음악|박수|웃음|효과음|잡음|무음|music|applause)[^\]]*\]|\((?:음악|박수|웃음|music|applause)[^)]*\))$/iu;
const editorialMeta = /안녕하세요|반갑습니다|(?:구독|좋아요|알림\s*설정)(?:과|와|랑|도|을|를|\s*(?:부탁|눌러|해\s*주|잊지|해\s*주세요))|시청(?:해|해\s*주셔서|에\s*감사|\s*감사)|다음\s*영상에서\s*(?:뵙|만나)|(?:댓글|영상\s*설명란)에\s*(?:남겨|링크|확인)|(?:welcome\s+(?:back|to)|thanks?\s+for\s+watching|please\s+subscribe|like\s+and\s+subscribe)/iu;
const outro = /(?:끝까지|마지막까지|오늘도|여기까지|지금까지|잘)\s*(?:들어|봐|보아|지켜봐|읽어|함께해)\s*주셔서|(?:들어|봐|보아|지켜봐|읽어|함께해)\s*주셔서\s*(?:(?:너무|정말|진심으로)\s*)?(?:감사|고맙)|^(?:(?:자|네|그럼|그리고|오늘은|오늘도|오늘의\s*이야기는|지금까지|이것으로|이걸로)[,，]?\s+)*(?:이상입니다|마치(?:겠|도록\s*하겠)습니다|다음에\s*뵙겠습니다|고맙습니다|감사합니다|수고하셨습니다|고생하셨습니다)[.!?。！？]*$/u;
const closing = /^(?:이상으로\s+.*(?:마치|마무리)|(?:오늘|이번)(?:의)?\s*(?:영상|발표|이야기|내용)(?:은|는|을|를)?\s*(?:여기(?:서|까지)|이상으로))/u;
const intro = /^(?:(?:오늘은|이번(?:에는|\s*영상에서는|\s*시간에는)|지금부터|이번\s*쇼츠에서는)\s+.*(?:알아보|살펴보|소개하|공유하|말씀드리|얘기해|다뤄보|시작하)|(?:제\s*이름은|저는\s+오늘|처음\s*오신\s*분)|today\s+(?:i|we)(?:'ll|\s+will)\s+(?:look|talk|show|cover))/iu;
const speechSetup = /(?:^|\s)(?:얘기|이야기|말씀|말|설명|주장)(?:을|를)?\s*(?:합니다|했습니다|했어요|했죠|하셨습니다|해요)$/u;
const fillerLead = /^(?:(?:음|어|자|네|예|그러니까|어쨌든|아\s*그리고)[,，]?\s+)+/u;
const referenceLead = /^(?:이건|저건|그건|이게|그게|이거|그거|그렇죠|그랬더니|그렇게|이렇게|본인이|본인은|이런\s*부분|이\s*부분|이\s*사람|그\s*사람)(?=[,\s]|$)/u;
const caveatLead = /^(?:다만|단[,，]|그렇다고|하지만|그런데|반면|예외는|단서가|주의할\s*점은|however\b|except\b|but\b)/iu;
const condition = /(?:경우에만|한해[\s,.?!]|조건에서만|때만\s+(?:가능|적용|해당|인정)|only\s+(?:if|when)\b)/iu;
const retraction = /(?:측정|집계|계산|통계)\s*오류|(?:결과|수치|발언|발표|주장)(?:을|를|은|는)?\s*(?:정정|취소|철회)|(?:앞서|방금|아까)\s+.{0,32}(?:잘못|틀렸|정정|철회)/u;
const topicQuestion = /(?:^|\s)([\p{L}\p{N}·-]+(?:은|는|이|가|을|를)\s+(?:왜|어떻게|언제|어디서|얼마나)\s+[^,;.?!。！？]{1,29}?(?:는지|인지|할지|됐는지|했는지|될지))(?=\s|[,.?]|$)/u;
const lightFrame = /^(?:\s*(?:핵심은|가장\s*큰\s*게|제일\s*큰\s*게|중요한\s*건|도대체|뭐냐면|그러니까|정말로|그\s*누구도|아무도)\s+)*$/u;
const protectedMeaning = /(?:\d+(?:[.,]\d+)*\s*(?:%p?|배|원|명|초|분|시간|주년|년|월|일|점|개|회|킬로|km|kg|cm|mm|GB|MB)?|(?:만약|만일|아직|일부|오직|대략|전부|최대|최소|이상|미만|이하|초과|한해|경우|때만|전혀|않\S*|못\S*|없\S*|아니\S*))/giu;
const unitNumber = /\d+(?:[.,]\d+)*\s*(?:%p?|배|원|명|초|분|시간|점|골|세트|승|패|회|개|킬로|km|kg|cm|mm|GB|MB)(?![A-Za-z])/iu;
const outcome = /(?:줄(?:이|였|었|어)|늘(?:어|었|렸)|낮아|높아|감소|증가|상승|하락|단축|절약|해결|실패|돌파|성공|뒤집|막았|남겼|바뀌|달라|회복|기록했|가능해졌|못 했|없다는|해봤더니|결과적으로|결론은|reduced|increased|failed|solved|saved|result)/iu;
const usefulTip = /(?:부터\s*(?:읽|보|바꾸|시작|확인)|순서|바꾸세요|줄이세요|피해야|챙기세요|확인하세요|먼저\s*(?:읽|해|확인|열|보)|(?:하는|하는 데|푸는|막는|피하는|줄이는)\s*(?:법|방법)|해야만|하면\s*됩니다|(?:first|start)\s+(?:check|use|read)|instead)/iu;
const stakes = /(?:직접적인\s*원인|왜\s|원인|차이|이유|놓치|막으려|문제점|위험|주의|핵심|실수|포인트|손해|수수료|관건|풀리지|미스터리|cause|reason|risk|difference)/iu;
const incomplete = /(?:[,:;，：；]|\b(?:and|or|because|if)|(?:아직도|뚜렷하게|명백하게|그다음에|그렇다면|그래서|그런데|못해서|하면서|는데|이라면|다면서|한다면|된다면|라서|이니까|라고|이라는|에\s*한해|처럼|사람이|것을|것이))$/iu;
const genericTokens = new Set(["다시", "그래서", "제가", "그것", "이것", "정말", "지금", "지금까지", "이렇게", "그렇게", "어떤", "오늘은", "이번", "여러분", "했습니다", "있습니다", "말씀", "부분"]);
const formatSignal = {
  lecture: /공식|그래프|개념|원리|정의|실험|비교|오차|계산|복습|시험|먼저|정답/u,
  review: /가격|배송|크기|무게|배터리|사용|써\s*보|버튼|불편|편했|내구|환불|대비/u,
  sports: /골|세트|리바운드|막았|경기|기록|스코어|득점|실점|랠리|교체|수비|샷|역전/u,
  creator: /조회|시청|업로드|촬영|구성|제목|리듬|첫\s*화면|원칙|바뀌|배운/u,
  interview: /결정|깨달|바뀌|배운|되돌|처음\s*실패|전환점|배경|계기|경험/u,
  gaming: /공략|보스|클리어|스킬|딜|피해량|빌드|패턴|실드|쿨다운|아이템|랭크/u,
  brand: /유지비|보증|내구|수수료|가격|포장|재활용|배합|원료|교환|환불|비교|구매/u,
};

function clean(value) {
  return typeof value === "string" ? value.normalize("NFC").replace(/\s+/gu, " ").trim() : "";
}

function isMetaSpeech(text) {
  return editorialMeta.test(text) || intro.test(text) || outro.test(text) || closing.test(text);
}

function sameSpeaker(left, right) {
  const leftId = left.speakerId ?? left.speaker;
  const rightId = right.speakerId ?? right.speaker;
  return leftId == null || rightId == null || leftId === rightId;
}

function isAdjacent(left, right) {
  const gap = right.start - left.end;
  return gap >= -.12 && gap <= headlineBounds.joinGapSeconds && sameSpeaker(left, right);
}

function quoteOpen(text) {
  const count = pattern => (text.match(pattern) || []).length;
  return count(/[“]/gu) !== count(/[”]/gu) || count(/[‘]/gu) !== count(/[’]/gu) || count(/"/gu) % 2 !== 0;
}

function splitRun(run, sentences) {
  if (!run.length) return;
  let joined = "";
  const positions = [];
  for (const cue of run) {
    if (joined) joined += " ";
    const from = joined.length;
    joined += cue.text;
    positions.push({...cue, from, to: joined.length});
  }
  let from = 0;
  function addSentence(to) {
    const text = joined.slice(from, to).trim();
    const bounds = positions.filter(cue => cue.from < to && cue.to > from);
    if (text && bounds.length) {
      const speakers = new Set(bounds.map(cue => cue.speaker ?? null));
      sentences.push({text, start: bounds[0].start, end: bounds.at(-1).end,
        speaker: speakers.size === 1 ? bounds[0].speaker : null,
        segmentIds: [...new Set(bounds.flatMap(cue => cue.segmentIds))],
        wordIds: [...new Set(bounds.flatMap(cue => cue.wordIds))]});
    }
    from = to;
  }
  for (const mark of joined.matchAll(/[.!?。！？]+[”’"')）]*(?=\s|$)/gu)) {
    const to = mark.index + mark[0].length;
    if (quoteOpen(joined.slice(from, to)) || openAttribution.test(joined.slice(to).trimStart())) continue;
    addSentence(to);
  }
  addSentence(joined.length);
}

function collectSentences(cues, allowOutside = false) {
  const sentences = [];
  let run = [];
  for (const cue of cues) {
    const text = clean(cue?.text);
    if (!text || aside.test(text) || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) ||
      (!allowOutside && (cue.clipped || cue.start < 0 || cue.flags?.some?.(flag => /쇼츠 경계에서 잘린/u.test(flag)))) ||
      cue.end <= cue.start) {
      splitRun(run, sentences);
      run = [];
      continue;
    }
    const previous = run.at(-1);
    if (previous && (!isAdjacent(previous, cue) ||
      (spokenEnding.test(previous.text) && !openAttribution.test(text) && !quoteOpen(run.map(part => part.text).join(" "))))) {
      splitRun(run, sentences);
      run = [];
    }
    const segmentIds = Array.isArray(cue.segmentIds) && cue.segmentIds.length ? cue.segmentIds : cue.id ? [cue.id] : [];
    const wordIds = Array.isArray(cue.words) ? cue.words.filter(word => word.id && Number.isFinite(word.start) &&
      Number.isFinite(word.end) && (word.alignmentState === "aligned" || word.timing === "aligned")).map(word => word.id) : [];
    run.push({text, start: cue.start, end: cue.end, speaker: cue.speakerId ?? cue.speaker, segmentIds, wordIds});
  }
  splitRun(run, sentences);
  return sentences;
}

function thematicTokens(text) {
  return new Set((text.match(/[가-힣A-Za-z]{2,}/gu) || []).map(token =>
    token.length > 2 ? token.toLowerCase().replace(/(?:에게서|에게|으로|에서|에도|은|는|이|가|을|를|과|와)$/u, "") : token.toLowerCase(),
  ).filter(token => token.length >= 2 && !genericTokens.has(token)));
}

function preservedMeaning(original, shorter) {
  const longerProperties = original.match(protectedMeaning) || [];
  return longerProperties.every(part => shorter.includes(part.trim()));
}

function headlineForms(sentence) {
  const whole = sentence.replace(fillerLead, "").replace(/[.。]+$/u, "").trim();
  const forms = [{text: whole, compacted: false}];
  if (standaloneQuote.test(whole) || attribution.test(whole)) return forms;
  const question = topicQuestion.exec(whole);
  if (!question) return forms;
  const topical = question[1];
  const at = question.index + question[0].indexOf(topical);
  const prefix = whole.slice(0, at);
  if (!lightFrame.test(prefix)) return forms;
  for (const text of [whole.slice(at), topical]) {
    if (text === whole || !preservedMeaning(whole, text)) continue;
    if (/(?:누구도|아무도)/u.test(prefix) && !/(?:없|않|못|아니)/u.test(text)) continue;
    forms.push({text, compacted: true});
  }
  return forms;
}

function rank(candidate, evidence, preset, frequencies, maxChars) {
  const {text, compacted} = candidate;
  const length = [...text].length;
  if (length < headlineBounds.minChars || length > maxChars || isMetaSpeech(text) || aside.test(text) ||
    incomplete.test(text) || quoteOpen(text) || (standaloneQuote.test(text) && !attribution.test(text))) return -Infinity;
  if (referenceLead.test(text) || (speechSetup.test(text) && !/(?:다고|라고|라는|라며)/u.test(text))) return -Infinity;
  const tokens = thematicTokens(text);
  if (tokens.size < 2) return -Infinity;
  const hasOutcome = outcome.test(text), hasTip = usefulTip.test(text), hasStakes = stakes.test(text);
  const hasNumber = unitNumber.test(text), relevantFormat = Object.hasOwn(formatSignal, preset) && formatSignal[preset].test(text);
  const finished = spokenEnding.test(evidence.text) || /[?!？！]$/u.test(text);
  if (!finished && !hasOutcome && !hasTip && !hasStakes && !hasNumber) return -Infinity;
  const topicBoost = Math.min(3, Math.max(0, ...Array.from(tokens, token => (frequencies.get(token) || 1) - 1)));
  return (hasOutcome ? 6 : 0) + (hasTip ? 6 : 0) + (hasStakes ? 4 : 0) + (hasNumber ? 3 : 0) +
    (hasNumber && (hasOutcome || hasTip) ? 2 : 0) + (relevantFormat ? 4 : 0) + topicBoost +
    (finished ? 2 : 0) + (compacted ? .5 : 1) + (length >= 14 && length <= 34 ? 1 : 0);
}

function attachEvidence(sentence, sourceOffset) {
  return {...sentence, sourceStart:sourceOffset + sentence.start, sourceEnd:sourceOffset + sentence.end};
}

function nearbyQualifier(sentence, next) {
  return next && next.end >= sentence.end && next.start - sentence.end <= headlineBounds.qualifierGapSeconds &&
    (caveatLead.test(next.text) || condition.test(next.text) || retraction.test(next.text));
}

/** Rank extractive titles and describe the grounds and rejections without modifying any transcript. */
export function rankClipHeadlines(cues, {preset = "lecture", maxChars = headlineBounds.maxChars, fitCandidate, context = [],
  reasonHint, sourceOffset = 0, duration = Infinity, evidenceLevel = "draft"} = {}) {
  const timeline = Array.isArray(cues) ? cues : [];
  const sentences = collectSentences(timeline.filter(cue => cue?.end <= duration));
  const contextSentences = collectSentences(context, true).filter(item => item.end > duration)
    .map(item => ({...item, outside:true}));
  const windows = [...sentences, ...contextSentences].sort((left,right) => left.start - right.start);
  const rejected = [];
  const reasons = new Set();
  function reject(reasonCode, sentence, required = []) {
    reasons.add(reasonCode);
    if (rejected.length < 8) rejected.push({reasonCode,evidenceSegmentIds:sentence?.segmentIds || [],
      requiredContextSegmentIds:required.flatMap(item => item.segmentIds)});
  }
  const frequencies = new Map();
  for (const {text} of sentences) {
    if (isMetaSpeech(text)) continue;
    for (const token of thematicTokens(text)) frequencies.set(token, (frequencies.get(token) || 0) + 1);
  }
  const candidates = [];
  for (const [index, sentence] of windows.entries()) {
    if (sentence.outside) continue;
    if (isMetaSpeech(sentence.text)) {
      reject("no-substantive-candidate",sentence);
      continue;
    }
    if (caveatLead.test(sentence.text) || retraction.test(sentence.text)) {
      reject("semantic-risk",sentence);
      continue;
    }
    const following = windows.slice(index + 1,index + 3).find(next => nearbyQualifier(sentence,next));
    const subsequent = following && windows.slice(index + 1,index + 3).find(next =>
      next !== following && nearbyQualifier(sentence,next));
    const required = [following, subsequent].filter(Boolean);
    if (required.some(item => item.outside || retraction.test(item.text) || !sameSpeaker(sentence,item))) {
      reject("semantic-risk",sentence,required);
      continue;
    }
    const evidence = required.length
      ? {...sentence,end:required.at(-1).end,text:[sentence,...required].map(item => item.text).join(" "),
        segmentIds:[...new Set([sentence,...required].flatMap(item => item.segmentIds))],
        wordIds:[...new Set([sentence,...required].flatMap(item => item.wordIds))]}
      : sentence;
    const forms = required.length
      ? [{text: evidence.text.replace(/[.。]+$/u, "").trim(), compacted: false}]
      : headlineForms(sentence.text);
    for (const candidate of forms) {
      const length = [...candidate.text].length;
      if (length < headlineBounds.minChars || length > maxChars) {
        reject(required.length ? "semantic-risk" : length < headlineBounds.minChars ? "too-short" : "too-long",sentence,required);
        continue;
      }
      const score = rank(candidate, evidence, preset, frequencies, maxChars);
      if (!Number.isFinite(score)) {
        reject(quoteOpen(candidate.text) || standaloneQuote.test(candidate.text) ? "semantic-risk" :
          "no-substantive-candidate",sentence,required);
        continue;
      }
      if (fitCandidate && !fitCandidate(candidate.text)) {
        reject("layout-overflow",sentence,required);
        continue;
      }
      candidates.push({text:candidate.text,evidence:attachEvidence(evidence,sourceOffset),score,
        method:candidate.compacted ? "extractive-compact" : "extractive",
        requiredContextSegmentIds:required.flatMap(item => item.segmentIds),
        validation:{sourceMatch:"pass",numbers:"pass",polarity:"pass",conditions:"pass",layout:"pass",
          speakers:required.length && evidence.speaker == null ? "unverified" : "unchanged"}});
    }
  }
  candidates.sort((left, right) => right.score - left.score || right.evidence.start - left.evidence.start);
  const seen = new Set();
  const distinct = candidates.filter(candidate => {
    if (seen.has(candidate.text)) return false;
    seen.add(candidate.text);
    return true;
  }).slice(0,headlineBounds.maxCandidates)
    .map((candidate,index) => ({...candidate,candidateId:`h${index + 1}`,evidenceLevel,
      evidenceSegmentIds:candidate.evidence.segmentIds}));
  const winner = distinct[0];
  const cut = timeline.some(cue => cue?.clipped || cue?.flags?.some?.(flag => /쇼츠 경계에서 잘린/u.test(flag)));
  const reasonCode = winner ? null : ["semantic-risk","layout-overflow","too-long","too-short","no-substantive-candidate"]
    .find(reason => reasons.has(reason)) || (cut ? "source-boundary-cut" : reasonHint || "no-speech");
  return {text:winner?.text || "",evidence:winner?.evidence || null,candidates:distinct,rejected,reasonCode,
    policyVersion:HEADLINE_POLICY_VERSION};
}

function relativeSourceSpan(cue, offset) {
  return {...cue,start:cue.start - offset,end:cue.end - offset};
}

/** Build a title from the display timeline; prior speech supplies provenance and outside caveats. */
export function suggestClipHeadline(clip, {useCueTimeline = true, context = [], ...options} = {}) {
  const offset = clip.start;
  const duration = clip.end - offset;
  const spans = Array.isArray(clip.transcriptSegments) ? clip.transcriptSegments : [];
  const relative = spans.map(span => relativeSourceSpan(span,offset));
  const inside = relative.filter(span => span.start >= -.000001 && span.end <= duration + .000001);
  const rendered = (clip.cues || []).map(cue => {
    const covered = inside.filter(span => span.start < cue.end && span.end > cue.start &&
      (!cue.segmentIds?.length || cue.segmentIds.includes(span.id)));
    return {...cue,segmentIds:cue.segmentIds?.length ? cue.segmentIds : covered.map(span => span.id).filter(Boolean),
      speakerId:cue.speakerId ?? (covered.length && covered.every(span => span.speakerId === covered[0].speakerId)
        ? covered[0].speakerId : null)};
  });
  const cues = useCueTimeline ? rendered : relative;
  const sourceSpans = new Map();
  for (const span of [...spans,...context]) sourceSpans.set(`${span.id ?? span.text}:${span.start}:${span.end}`,span);
  const reasonHint = {
    unreadable:"asr-unavailable", "recognition-error":"asr-unavailable", "recognition-partial":"asr-unavailable",
    "recognition-cancelled":"asr-unavailable", "srt-gap":"no-speech", captioned:"no-speech",
  }[options.reasonHint] ?? options.reasonHint;
  return rankClipHeadlines(cues,{...options,reasonHint,sourceOffset:offset,duration,
    evidenceLevel:clip.reviewed && useCueTimeline ? "approved" : "draft",
    context:[...sourceSpans.values()].sort((left,right) => left.start - right.start)
      .map(span => relativeSourceSpan(span,offset))});
}

/** Backwards-compatible single-candidate facade used by older clients. */
export function selectClipHeadline(cues, options = {}) {
  if (!Array.isArray(cues) || (options.maxChars !== undefined &&
      (!Number.isInteger(options.maxChars) || options.maxChars < headlineBounds.minChars))) return null;
  const {text,evidence} = rankClipHeadlines(cues,options);
  if (evidence) {
    const {start,end,text:sourceText} = evidence;
    return {text,evidence:{start,end,text:sourceText}};
  }
  return null;
}
