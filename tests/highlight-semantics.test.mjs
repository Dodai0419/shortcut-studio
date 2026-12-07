import assert from "node:assert/strict";
import test from "node:test";
import {
  createHighlightTopicIndex, highlightContextRisks, linkHighlightAnswer,
} from "../dist/highlight-semantics.mjs";

const cue = (start, end, text, speaker) => ({ start, end, text, ...(speaker ? {speaker} : {}) });

test("duplicate comparison rewards a repeated Korean or mixed-language topic and preserves other topics", () => {
  const index = createHighlightTopicIndex([
    "USB-C 충전기의 냉각 장치가 배터리 충전 시간을 줄입니다.",
    "고출력 전력 제한과 전압 제어도 비교했습니다.",
    "카메라 렌즈의 조리개 설정은 사진 색상에 영향을 줍니다.",
    "USB C 충전기는 냉각 장치의 영향을 받아 배터리 충전 시간이 줄어듭니다.",
    "고출력 전력 제한의 전압 제어도 확인했습니다.",
  ]);
  assert.ok(index.similarity(index.range(0, 2), index.range(3, 5)) > .65);
  assert.equal(index.similarity(index.range(0, 2), index.range(2, 3)), 0);
  assert.equal(index.similarity(index.range(0, 0), index.range(3, 5)), 0);
});

test("high lexical similarity cannot suppress numeric, directional or negated contrast", () => {
  const base = "이 장비를 바꾸면 배터리 충전 시간이 15분 늘어납니다.";
  const index = createHighlightTopicIndex([
    base, base,
    "이 장비를 바꾸면 배터리 충전 시간이 25분 늘어납니다.",
    "이 장비를 바꾸면 배터리 충전 시간이 15분 줄어듭니다.",
    "이 장비를 바꾸면 배터리 충전 시간이 15분 늘어나지 않습니다.",
    "이 장비를 바꾸면 배터리 충전 시간이 늘어납니다.",
  ]);
  const reference = index.range(0, 1);
  assert.equal(index.similarity(reference, index.range(1, 2)), 1);
  for (let indexOfContrast = 2; indexOfContrast <= 5; indexOfContrast++) {
    assert.equal(index.similarity(reference, index.range(indexOfContrast, indexOfContrast + 1)), 0);
  }
});

test("explicit response markers and topical overlap grade stronger than adjacency alone", () => {
  const question = "왜 배터리 충전 시간이 길어질까요?";
  assert.equal(linkHighlightAnswer(question, "핵심은 배터리 온도 때문에 충전 시간이 길어집니다."), 2);
  assert.equal(linkHighlightAnswer(question, "카메라 렌즈 구매는 다음 달에 가능합니다."), 0);
  assert.equal(linkHighlightAnswer(question, "실제로 카메라 렌즈를 교체했습니다."), 0);
  assert.equal(linkHighlightAnswer(question, "배터리 충전 시간이 길어지는 이유는"), 0);
  assert.equal(linkHighlightAnswer(question, "그 이유는 센서 냉각이 부족해서입니다."), 1);
  assert.equal(linkHighlightAnswer("왜 같은 모델인데 다를까요?", "실제로 냉각 방식을 바꿨습니다. 결론은 온도에 따라 속도가 달라집니다.", {sameCue:true}), 1);
  assert.equal(linkHighlightAnswer("Why does USB-C charging time increase?", "Because USB C charging firmware reduces voltage."), 2);
});

test("nested speech that crosses the cut is flagged, however small frame rounding is tolerated", () => {
  const inside = [
    cue(2, 4, "그렇다면 우리는 배터리 온도를 어떻게 관리할까요?"),
    cue(3, 12, "배터리 충전 설명이 길게 이어집니다."),
    cue(6, 10.015, "충전 속도가 증가합니다."),
  ];
  assert.deepEqual(highlightContextRisks({inside, start:2, end:10}), [
    "speech-crosses-cut", "needs-prior-context", "answer-not-confirmed",
  ]);
  assert.deepEqual(highlightContextRisks({inside:[inside[2]], start:6, end:10}), []);
});

test("an observed answer clears the question risk and nearby corrections require context", () => {
  const question = cue(1, 2, "왜 충전 시간을 줄일 수 있나요?");
  const answer = cue(2.1, 5, "결론은 냉각으로 충전 시간을 줄이는 겁니다.");
  const inside = [question, answer];
  const opts = {inside, start:1, end:5, answerLinked:true};
  assert.deepEqual(highlightContextRisks({...opts, after:cue(5.1, 7, "다만 충전 시간이 줄어드는 건 실내 테스트뿐입니다.")}),
    ["exception-or-correction-nearby"]);
  assert.deepEqual(highlightContextRisks({...opts, after:cue(5.1, 7, "다만 사진 조리개는 직접 따로 설정합니다.")}), []);
  assert.deepEqual(highlightContextRisks({...opts, after:cue(9, 11, "다만 충전 시간이 줄어드는 건 실내 테스트뿐입니다.")}), []);
  assert.deepEqual(highlightContextRisks({...opts, inside:[question],end:2}), ["answer-not-confirmed"]);
});

test("reported speech with missing speaker metadata flags uncertain attribution", () => {
  const quote = "“배터리는 안전하다”라고 전했습니다.";
  assert.deepEqual(highlightContextRisks({inside:[cue(0,2,quote)],start:0,end:2}), ["attribution-uncertain"]);
  assert.deepEqual(highlightContextRisks({inside:[cue(0,2,quote,"speaker-a")],start:0,end:2}), []);
  assert.deepEqual(highlightContextRisks({inside:[],start:0,end:2}), []);
});
