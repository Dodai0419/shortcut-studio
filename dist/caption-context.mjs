import {koreanGlossary} from "./caption-orthography.mjs";

const MAX_CUE_GAP = .65;
const sentenceEnd = /[.!?…。！？][”’"')\]」』]*\s*$/u;
const quotation = /["'“”‘’«»「」『』〈〉《》]/u;
const waterWords = /(?:물뿌리개|물을|물로|물방울|분무|스프레이|스프링클러|호스|화분|텃밭|물총|농약|노즐|살수)/u;
const protectedAuto = /[\p{N}%％₩$€]|[가-힣]{2,12}[ \t]*(?:씨|님|작가|기자|대표|교수|팀장|박사)(?:에게|께|은|는|이|가|과|와|도|를|을|의)?(?![\p{L}\p{M}])/u;

const group = /(?<!\S)(?:국회의원들|의원들|사람들|동료들|아이들|학생들|참가자들|직원들|팀원들|선수들|시민들|주민들|참석자들|친구들|관중|군중|인파)(?:이|은|도)/u.source;
const scatter = /흩어(?:져|졌|지|진)[가-힣]*(?![\p{L}\p{N}\p{M}_])/u.source;

const rules = [
  {
    id: "scatter-bbulbburi",
    pattern: new RegExp(`${group}(?:\\s+(?:다|모두|전부))?\\s+(?<heard>물\\s*뿌리|뿔뿌리)\\s+${scatter}`, "dgu"),
    replacement: "뿔뿔이",
    reason: "여러 사람이 흩어지는 문맥에서 ‘뿔뿔이 흩어지다’라는 표현으로 들었을 가능성이 있어요.",
    avoid: waterWords,
    auto: new RegExp(`(?<!\\S)(?:국회의원들이|의원들이)\\s+(?:다|모두|전부)\\s+물뿌리\\s+${scatter}`, "u"),
  },
  {
    id: "busy-nunko",
    pattern: /(?<!\S)눈코\s+(?<heard>틀)\s+새\s+없이\s+(?:바쁘|바빠|바빴|분주하|분주했|일하|일했)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "뜰",
    reason: "매우 바쁘다는 뜻을 담은 표현 ‘눈코 뜰 새 없이’와 주변 말이 이어져요.",
  },
  {
    id: "repeated-speech-mouth",
    pattern: /(?<!\S)입이\s+(?<heard>달도록|닳토록)\s+(?:말하|말했|얘기하|얘기했|이야기하|이야기했|설명하|설명했|당부하|당부했|강조하|강조했)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "닳도록",
    reason: "여러 번 말하거나 설명하는 문맥에서 ‘입이 닳도록’이라는 표현이 맞는지 확인해 보세요.",
  },
  {
    id: "negotiation-narrow-differences",
    pattern: /(?<!\S)(?:협상에서|협의에서|회담에서|논의\s+과정에서)\s+(?:(?:양측의|서로의)\s+)?(?<heard>이경을)\s+좁(?:혀|혔|히)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "이견을",
    reason: "협상이나 논의에서 의견의 차이를 줄인다는 ‘이견을 좁히다’라는 표현이 맞는지 확인해 보세요.",
    avoid: /촬영|카메라|화각|렌즈|줌인|줌아웃/u,
  },
  {
    id: "abstract-outline-revealed",
    pattern: /(?<!\S)(?:사건의|계획의|사업의|정책의|전체적인|구체적인)\s+(?<heard>윤각이)\s+드러(?:나|났|난)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "윤곽이",
    reason: "사건이나 계획의 모습이 명확해진다는 ‘윤곽이 드러나다’라는 표현이 맞는지 확인해 보세요.",
  },
  {
    id: "step-forward-to-help",
    pattern: /(?<!\S)(?:문제\s+해결에|피해\s+복구에|이재민\s+지원에|이웃을\s+돕기\s+위해)\s+발\s+(?<heard>벋고)\s+나(?:서|섰|선)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "벗고",
    reason: "해결이나 지원에 적극적으로 나선다는 ‘발 벗고 나서다’라는 표현이 맞는지 확인해 보세요.",
  },
  {
    id: "heads-together-to-discuss",
    pattern: /(?<!\S)머리를\s+(?<heard>맞데고)\s+(?:논의|의논|상의|토론)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "맞대고",
    reason: "함께 논의하는 문맥에서 ‘머리를 맞대고’라는 표현이 맞는지 확인해 보세요.",
  },
  {
    id: "spur-project-work",
    pattern: /(?<!\S)(?:사업\s+추진에|제품\s+개발에|피해\s+복구에|본격적인\s+수사에)\s+(?<heard>박자를)\s+가(?:하|했|한|할|해)[가-힣]*(?![\p{L}\p{N}\p{M}_])/dgu,
    replacement: "박차를",
    reason: "추진이나 개발에 속도를 낸다는 ‘박차를 가하다’라는 표현이 맞는지 확인해 보세요.",
    avoid: /악보|리듬|박동|장단|음악|악곡|타악기/u,
  },
];

function hasText(cue) {
  return typeof cue?.text === "string" && cue.text.trim() !== "";
}

function hasTiming(cue) {
  return Number.isFinite(cue?.start) && Number.isFinite(cue?.end) && cue.start >= 0 && cue.end > cue.start;
}

function canJoin(left, right) {
  if (!hasText(left) || !hasText(right) || !hasTiming(left) || !hasTiming(right)) return false;
  if (sentenceEnd.test(left.text)) return false;
  const gap = right.start - left.end;
  if (gap < 0 || gap > MAX_CUE_GAP) return false;
  const leftSpeaker = left.speakerId ?? left.speaker ?? null;
  const rightSpeaker = right.speakerId ?? right.speaker ?? null;
  return leftSpeaker === rightSpeaker && (left.sourceUtterance ?? null) === (right.sourceUtterance ?? null);
}

function cueContext(cues, index) {
  const cue = cues[index];
  const first = canJoin(cues[index - 1], cue) ? index - 1 : index;
  const last = canJoin(cue, cues[index + 1]) ? index + 1 : index;
  const parts = [];
  let text = "";
  for (let partIndex = first; partIndex <= last; partIndex++) {
    if (partIndex > first) text += " ";
    const start = text.length;
    text += cues[partIndex].text;
    parts.push({index: partIndex, start, end: text.length});
  }
  return {text, parts, current: parts[index - first]};
}

function glossaryPatterns(glossary) {
  return koreanGlossary(glossary).map(term => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    return new RegExp(escaped.replace(/ /gu, "\\s+"), "giu");
  });
}

function intersects(start, end, range) {
  return start < range.end && range.start < end;
}

/** Propose local lexical repairs that have direct evidence in the surrounding draft. */
export function proposeContextRepairs(cues, {glossary} = {}) {
  if (!Array.isArray(cues)) return [];
  const terms = glossaryPatterns(glossary);
  const proposals = [];

  for (const [cueIndex, cue] of cues.entries()) {
    if (!hasText(cue)) continue;
    const {text, parts, current} = cueContext(cues, cueIndex);
    if (quotation.test(text)) continue;
    const protectedRanges = terms.flatMap(term => [...text.matchAll(term)]
      .map(match => ({start: match.index, end: match.index + match[0].length})));
    const candidates = [];

    for (const rule of rules) {
      if (rule.avoid?.test(text)) continue;
      for (const match of text.matchAll(rule.pattern)) {
        const [start, end] = match.indices.groups.heard;
        if (start < current.start || end > current.end || protectedRanges.some(range => intersects(start, end, range))) continue;
        const [phraseStart, phraseEnd] = match.indices[0];
        const contextCueIndices = parts.filter(part => intersects(phraseStart, phraseEnd, part)).map(part => part.index);
        const autoEligible = Boolean(rule.auto && contextCueIndices.length === 1 && rule.auto.test(match[0]) &&
          !protectedAuto.test(cue.text) && !protectedRanges.some(range => intersects(phraseStart, phraseEnd, range)));

        candidates.push({
          cueIndex,
          cueId: cue.id ?? null,
          original: cue.text,
          replacement: cue.text.slice(0, start - current.start) + rule.replacement + cue.text.slice(end - current.start),
          reason: rule.reason,
          safety: "suggestion",
          evidence: {rule: rule.id, contextCueIndices, matched: match.groups.heard, correction: rule.replacement, autoEligible},
        });
      }
    }

    if (candidates.length === 1) proposals.push(candidates[0]);
  }
  return proposals;
}
