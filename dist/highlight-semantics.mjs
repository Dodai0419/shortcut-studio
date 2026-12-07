const STOPWORDS = new Set(
  ("그리고 그래서 하지만 그런데 그러니까 따라서 합니다 했습니다 됩니다 말입니다 있어요 없어요 있어 없는 있는 이런 저런 하는 해서 우리가 여러분 정말 지금 이제 바로 " +
  "어떻게 왜 무엇 실제로 이유 원인 결론 결과 핵심 먼저 이번 다음 것은 이것 그것 대해 경우 따라 때문에 비교 정리 방법 설명 " +
  "the and are was were this you that for with from what why how can will could would should have has had been does did its " +
  "about these those your our their into because therefore example actually result then here there when which where more less " +
  "is of a an to in it or by as be at on if so we i").split(" ")
);
const KOREAN_PARTICLE = /(?<=[가-힣]{2})(?:에게서는|에서는|에게는|으로는|부터는|까지는|에서|으로|에게|까지|부터|마다|처럼|조차|마저|라도|이나|하고|은|는|이|가|을|를|도|의|과|와)$/u;
const NUMBER = /(?:[+-]?\d(?:[\d.,]*\d)?)(?:\s*(?:%|초|분|시간|일|월|년|원|개|명|회|배|점|세|kg|km|cm|mm|hz))?/giu;
const NEGATION = /(?<![\p{L}])(?:안|못|아니[가-힣]*|아닌[가-힣]*|않[가-힣]*|없[가-힣]*)(?![\p{L}])|[가-힣]+(?:않습니다|않았다|없습니다|못했습니다)|\b(?:not|no|never|without|cannot|\w+n['’]t)\b/iu;
const ASCENDING = /(?:증가|상승|늘었|늘어|높아|올랐)|\b(?:increase\w*|rise|rose|higher|grew)\b/iu;
const DESCENDING = /(?:감소|하락|줄었|줄어|낮아|내렸)|\b(?:decrease\w*|drop\w*|fall|fell|lower|declin\w*)\b/iu;
const QUESTION_END = /(?:[?？]|(?:나요|까요|습니까|는가|을까|일까)[.!。]?)["'”’」』)]*$/u;
const ANSWER_SIGNAL = /(?:때문|으므로|이유는|원인은|그 이유|결론은|핵심은|답은|정답은|방법은|실제로|결국|그래서|비결은|하면 됩니다|할 수 있)|\b(?:because|the reason|the answer|the solution|therefore|this means|in fact|turns out|to do that)\b/iu;
const ANSWER_REFERENCE = /^(?:(?:그|이) (?:이유|원인|질문|답)(?:은|는|이|가)?|답은|정답은|이유는|원인은|왜냐하면|실제로|결국|비결은|결론은|핵심은)(?=$|[\s,:：])|^(?:because|the (?:answer|reason|solution)|that's because|to do that|here's how|in fact)\b/iu;
const DIRECT_RESPONSE = /^(?:(?:그|이) (?:이유|원인|질문|답)(?:은|는|이|가)?|왜냐하면|답은|정답은)(?=$|[\s,:：])|^(?:because|that's because|to do that|the answer)\b/iu;
const DECLARATIVE_END = /[.!。！]["'”’」』)]*$|(?:니다|세요|어요|아요|해요|되죠|했죠|했다|한다|된다|였다|이다)["'”’」』)]*$/u;
const NEEDS_PRIOR = /^(?:그런데|그래서|그것은|그거는|그렇다면|반면에|반대로|하지만|다만|그러나|앞서|그 경우|이 경우|이는|이것은)(?=$|[\s,:：])|^(?:however|so|then|that being said|on the other hand|as (?:i|we) said|(?:that|this) (?:means|is why))\b/iu;
const FOLLOWUP = /^(?:다만|하지만|조건은|예외는|그러나|정정하[가-힣]*|실제로는|반대로|그 경우에만)(?=$|[\s,:：])|^(?:however|but|except(?: for)?|only if|unless|correction|actually|to clarify)\b/iu;
const CONTINUATION = /^(?:그|이|저)\s|^(?:그것|이것|해당[\s])|^(?:that|this|it|they|those|these)\b/iu;
const REPORTED_SPEECH = /["“「『][^"”」』]+["”」』]|(?:라고|라고는)\s*(?:말했|밝혔|주장했|전했)|\b(?:according to|reportedly|was quoted as)\b/iu;
const MAX_TERMS_PER_CUE = 128;

function normalize(text) {
  return String(text ?? "").normalize("NFKC").toLowerCase().replace(/\s+/gu, " ").trim();
}

function lexicalTerms(text) {
  const normalized = normalize(text).replace(/\busb[\s-]+c\b/gu, "usbc");
  const words = normalized.match(/[\p{L}\p{N}]+/gu) || [];
  const terms = new Set();
  for (const word of words) {
    if (word.length < 2 || STOPWORDS.has(word) || !/\p{L}/u.test(word)) continue;
    const stem = word.replace(KOREAN_PARTICLE, "");
    if (!STOPWORDS.has(stem)) terms.add(stem);
    if (terms.size >= MAX_TERMS_PER_CUE) break;
  }
  return terms;
}

function countShared(left, right) {
  const smaller = left.size < right.size ? left : right;
  const larger = smaller === left ? right : left;
  let shared = 0;
  for (const term of smaller) shared += Number(larger.has(term));
  return shared;
}

function claimMarkers(text) {
  const normalized = normalize(text);
  return {
    numbers: new Set((normalized.match(NUMBER) || []).map(value =>
      value.replace(/(?<=\d),(?=\d{3}(?:\D|$))/gu, "").replace(/\s/gu, ""))),
    negated: NEGATION.test(normalized),
    direction: Number(ASCENDING.test(normalized)) - Number(DESCENDING.test(normalized)),
  };
}

function contradictory(left, right) {
  return left.negated !== right.negated ||
    left.direction * right.direction < 0 ||
    left.numbers.size !== right.numbers.size || countShared(left.numbers, right.numbers) !== left.numbers.size;
}

/** Prepare reusable lexical fingerprints. Cue spans use an exclusive last index. */
export function createHighlightTopicIndex(cues) {
  const text = cues.map(cue => typeof cue === "string" ? cue : cue?.text || "");
  const terms = text.map(lexicalTerms);
  const frequency = new Map();
  for (const cue of terms) {
    for (const term of cue) frequency.set(term, 1 + (frequency.get(term) || 0));
  }
  const weight = term => 1 + Math.log((1 + terms.length) / (1 + frequency.get(term)));
  function range(first, last) {
    const vocabulary = new Set();
    for (const termSet of terms.slice(first, last)) for (const term of termSet) vocabulary.add(term);
    const mass = [...vocabulary].reduce((sum, term) => sum + weight(term), 0);
    const markers = claimMarkers(text.slice(first, last).join(" "));
    return { vocabulary, mass, markers };
  }
  function similarity(left, right) {
    if (Math.min(left.vocabulary.size, right.vocabulary.size) < 4 || contradictory(left.markers, right.markers)) return 0;
    let shared = 0;
    let sharedMass = 0;
    for (const term of left.vocabulary) {
      if (!right.vocabulary.has(term)) continue;
      shared++;
      sharedMass += weight(term);
    }
    if (shared < 3) return 0;
    const jaccard = sharedMass / (left.mass + right.mass - sharedMass);
    const containment = sharedMass / Math.min(left.mass, right.mass);
    return Math.min(1, Math.max(jaccard, containment >= .76 ? containment * .95 : 0));
  }
  return { range, similarity };
}

/** 0 means unlinked, 1 suggestive, and 2 a topic-linked answer marker. */
export function linkHighlightAnswer(questionText, answerText, { sameCue = false } = {}) {
  const question = normalize(questionText);
  const answer = normalize(answerText);
  if (!question || !answer || !QUESTION_END.test(question) || QUESTION_END.test(answer) || !DECLARATIVE_END.test(answer)) return 0;
  const reference = ANSWER_REFERENCE.test(answer);
  if (!ANSWER_SIGNAL.test(answer) && !reference) return 0;
  const shared = countShared(lexicalTerms(question), lexicalTerms(answer));
  if (shared >= 2 || (shared === 1 && reference)) return 2;
  return (sameCue && reference) || DIRECT_RESPONSE.test(answer) ? 1 : 0;
}

function nearbyQualification(last, after, end) {
  const text = normalize(after?.text || "");
  if (!last || !Number.isFinite(after?.start) || after.start < end || after.start > end + 3 || !FOLLOWUP.test(text)) return false;
  const shared = countShared(lexicalTerms(last.text), lexicalTerms(text));
  const clause = text.replace(FOLLOWUP, "").replace(/^[\s,:：]+/gu, "");
  return shared > 0 || CONTINUATION.test(clause) || (after.start - end < 1.15 &&
    /^(?:조건은|예외는|정정하|실제로는|correction\b|to clarify\b|only if\b|unless\b)/iu.test(text));
}

/** Report observable cut risks. Nearby markers and lexical overlap do not establish facts. */
export function highlightContextRisks({ inside = [], before, after, start, end, answerLinked = false, edgeTolerance = .07 }) {
  const first = inside[0];
  const last = inside.at(-1);
  if (!first) return [];
  const risks = [];
  if (inside.some(cue => cue.start < start - edgeTolerance || cue.end > end + edgeTolerance)) risks.push("speech-crosses-cut");
  if (NEEDS_PRIOR.test(normalize(first.text)) && (!before || before.end <= start)) risks.push("needs-prior-context");
  if (QUESTION_END.test(normalize(last.text)) ||
    (!answerLinked && inside.some(cue => /[?？]/u.test(normalize(cue.text)) || QUESTION_END.test(normalize(cue.text))))) {
    risks.push("answer-not-confirmed");
  }
  if (nearbyQualification(last, after, end)) risks.push("exception-or-correction-nearby");
  if (inside.some(cue => !cue.speaker && !cue.speakerId && REPORTED_SPEECH.test(normalize(cue.text)))) risks.push("attribution-uncertain");
  return risks;
}
