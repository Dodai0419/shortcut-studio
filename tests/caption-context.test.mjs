import {deepStrictEqual, equal, match} from "node:assert/strict";
import test from "node:test";
import {proposeContextRepairs} from "../dist/caption-context.mjs";

function cue(id, text, start, end, metadata = {}) {
  return Object.freeze({id, text, start, end, ...metadata});
}

test("the literal Korean example gets a narrow repair without mutating cues or word timing", () => {
  const word = Object.freeze({text: "물뿌리", start: 1.25, end: 1.65, timing: "model"});
  const input = Object.freeze([
    cue("first", "모인 사람들을 봤습니다.", 0, 1),
    cue("example", "국회의원들이 다 물뿌리 흩어져", 1, 3, {words: Object.freeze([word])}),
  ]);

  const [repair] = proposeContextRepairs(input);
  deepStrictEqual({...repair, reason: undefined}, {
    cueIndex: 1,
    cueId: "example",
    original: "국회의원들이 다 물뿌리 흩어져",
    replacement: "국회의원들이 다 뿔뿔이 흩어져",
    reason: undefined,
    safety: "suggestion",
    evidence: {
      rule: "scatter-bbulbburi", contextCueIndices: [1], matched: "물뿌리", correction: "뿔뿔이", span:{from:9,to:12},autoEligible: true,
    },
  });
  match(repair.reason, /흩어지/u);
  equal(input[1].text, repair.original);
  equal(input[1].words[0], word);
  equal(input[1].start, 1);
  equal(input[1].end, 3);
});

test("an uninterrupted phrase can cross cue boundaries but stays a suggestion", () => {
  const source = {speakerId: "speaker-a", sourceUtterance: "speech-8"};
  const input = [
    cue("subject", "국회의원들이 다", 0, 1, source),
    cue("adverb", "물 뿌리", 1.15, 1.48, source),
    cue("verb", "흩어졌습니다.", 1.52, 2.8, source),
  ];

  const repairs = proposeContextRepairs(input);
  equal(repairs.length, 1);
  deepStrictEqual(repairs[0].evidence.contextCueIndices, [0, 1, 2]);
  equal(repairs[0].cueId, "adverb");
  equal(repairs[0].replacement, "뿔뿔이");
  equal(repairs[0].evidence.autoEligible, false);
});

test("cue splits without labels are reviewable from a close subject and verb", () => {
  const input = [cue("a", "의원들이 모두 물뿌리", 0, 2), cue("b", "흩어져서 보이지 않았어요.", 2.14, 3)];
  const [repair] = proposeContextRepairs(input);
  equal(repair.replacement, "의원들이 모두 뿔뿔이");
  deepStrictEqual(repair.evidence.contextCueIndices, [0, 1]);
  equal(repair.evidence.autoEligible, false);
});

test("speaker changes, source utterance changes, gaps, overlaps, and sentence ends cut off context", () => {
  const prefix = cue("a", "국회의원들이 다", 0, 2);
  const tail = "물뿌리 흩어졌습니다.";
  const barriers = [
    [prefix, cue("b", tail, 3.2, 4)],
    [prefix, cue("b", tail, 1.8, 4)],
    [prefix, cue("b", tail, undefined, undefined)],
    [cue("a", `${prefix.text}.`, 0, 2), cue("b", tail, 2.1, 4)],
    [{...prefix, speaker: "첫 화자"}, cue("b", tail, 2.1, 4, {speaker: "다른 화자"})],
    [{...prefix, speakerId: "a"}, cue("b", tail, 2.1, 4)],
    [{...prefix, sourceUtterance: "first"}, cue("b", tail, 2.1, 4, {sourceUtterance: "second"})],
  ];

  for (const input of barriers) deepStrictEqual(proposeContextRepairs(input), []);
});

test("literal water, quotation, incomplete evidence, and an already correct phrase are left alone", () => {
  const unchanged = [
    "국회의원들이 다 물뿌리 흩어져도 물방울을 피했습니다.",
    "사람들이 다 물 뿌리 다음에 흩어졌어요.",
    "국회의원들이 다 흩어졌어요.",
    "국회의원들이 다 뿔뿔이 흩어졌어요.",
    "국회의원들이 다 ‘물뿌리 흩어져’라고 들었어요.",
    "새 별명은 ‘ 물뿌리 ’라고 정했어요.",
    "가게 뒤에 있는 물뿌리 흩어져도 괜찮습니다.",
    "입이 달도록 사탕을 먹었어요.",
    "눈코 틀 새 없이 정문에 도착했어요.",
  ];

  for (const text of unchanged) deepStrictEqual(proposeContextRepairs([cue("one", text, 0, 2)]), []);
});

test("a glossary term is protected and unrelated names and numbers are preserved", () => {
  const unqualified = "김영수 대표가 말한 2026년 국회의원들이 다 물뿌리 흩어져";
  const instance = cue("case", unqualified, 0, 5);
  deepStrictEqual(proposeContextRepairs([instance], {glossary: ["물뿌리"]}), []);
  const [repair] = proposeContextRepairs([instance]);
  equal(repair.replacement, "김영수 대표가 말한 2026년 국회의원들이 다 뿔뿔이 흩어져");
  equal(repair.evidence.autoEligible, false);

  const [termInContext] = proposeContextRepairs([cue("case", "국회의원들이 다 물뿌리 흩어져", 0, 4)],
    {glossary: ["국회의원들"]});
  equal(termInContext.evidence.autoEligible, false);
});

test("other exact idioms give wording suggestions only and preserve the surrounding text", () => {
  const input = [
    cue("busy", "눈코 틀 새 없이 바빴어요.", 0, 2),
    cue("speech", "입이 달도록 말했어요.", 3, 6),
  ];
  const repairs = proposeContextRepairs(input);
  deepStrictEqual(repairs.map(repair => repair.replacement), ["눈코 뜰 새 없이 바빴어요.", "입이 닳도록 말했어요."]);
  deepStrictEqual(repairs.map(repair => repair.evidence.autoEligible), [false, false]);
});

test("a multi-candidate cue isn't automatically rewritten", () => {
  const text = "입이 달도록 말했어요. 눈코 틀 새 없이 바빴어요.";
  deepStrictEqual(proposeContextRepairs([cue("many", text, 0, 4)]), []);
});

test("five narrow collocations preserve the rest of the cue and stay review-only", () => {
  const samples = [
    ["박민수 대표는 협상에서 양측의 이경을 좁혔습니다.", "박민수 대표는 협상에서 양측의 이견을 좁혔습니다."],
    ["2026년 계획의 윤각이 드러났어요.", "2026년 계획의 윤곽이 드러났어요."],
    ["피해 복구에 발 벋고 나섰습니다.", "피해 복구에 발 벗고 나섰습니다."],
    ["머리를 맞데고 논의했습니다.", "머리를 맞대고 논의했습니다."],
    ["사업 추진에 박자를 가하고 있습니다.", "사업 추진에 박차를 가하고 있습니다."],
  ];
  const input = samples.map(([text], index) => cue(`new-${index}`, text, index * 3, index * 3 + 2));
  const repairs = proposeContextRepairs(input);

  deepStrictEqual(repairs.map(item => item.replacement), samples.map(([, expected]) => expected));
  for (const repair of repairs) {
    equal(repair.safety, "suggestion");
    equal(repair.evidence.autoEligible, false);
  }
});

test("additional repairs need their exact context and protect literal words and names", () => {
  const unchanged = [
    "배우 이경을 좁혀 찍었어요.",
    "배우 윤각이 드러나자 박수를 쳤습니다.",
    "무용수가 한쪽 발 벋고 나서 균형을 잡았습니다.",
    "머리를 맞데고 잠들었어요.",
    "악곡의 박자를 가볍게 바꿨어요.",
    "협상에서 이경을 좁혀 촬영했어요.",
    "협상에서 두 그룹의 차이를 좁혔습니다.",
    "김 교수가 ‘계획의 윤각이 드러났다’고 읽었습니다.",
  ];
  for (const text of unchanged) deepStrictEqual(proposeContextRepairs([cue("literal", text, 0, 3)]), []);

  const negotiation = cue("registered", "협상에서 이경을 좁혔어요.", 0, 3);
  deepStrictEqual(proposeContextRepairs([negotiation], {glossary: ["이경"]}), []);
});

test("a neighboring cue can supply the exact negotiation context", () => {
  const input = [cue("before", "회담에서 서로의", 0, 1), cue("after", "이경을 좁혔다고 설명했습니다.", 1.08, 3)];
  const [repair] = proposeContextRepairs(input);
  equal(repair.replacement, "이견을 좁혔다고 설명했습니다.");
  deepStrictEqual(repair.evidence.contextCueIndices, [0, 1]);
  equal(repair.evidence.autoEligible, false);
});
