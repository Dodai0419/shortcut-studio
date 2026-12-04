import assert from "node:assert/strict";
import test from "node:test";
import {selectClipHeadline} from "../dist/clip-headline.mjs";

const cue = (start, end, text, other = {}) => ({start, end, text, ...other});

test("the later complete tip outranks greetings, the topic introduction and the call to action", () => {
  const speech = [
    cue(0, 1.2, "안녕하세요, 여러분 반갑습니다."),
    cue(1.3, 3, "오늘은 공식 풀이를 살펴보겠습니다."),
    cue(4, 5.35, "공식이 생각나지 않을 때는"),
    cue(5.5, 7.25, "그래프부터 읽으세요."),
    cue(8.1, 10.2, "구독과 좋아요 부탁드립니다."),
  ];
  assert.deepEqual(selectClipHeadline(speech, {preset: "lecture"}), {
    text: "공식이 생각나지 않을 때는 그래프부터 읽으세요",
    evidence: {start: 4, end: 7.25, text: "공식이 생각나지 않을 때는 그래프부터 읽으세요."},
  });
});

test("a substantive sentence with a measured effect preserves its value, unit and polarity", () => {
  const speech = [
    cue(0, 2, "안녕하세요, 이번 영상을 시작하겠습니다."),
    cue(3, 6.75, "운영 비용은 12.5% 줄어들지 않았습니다."),
    cue(8, 9.8, "오늘도 봐 주셔서 감사합니다."),
  ];
  assert.equal(selectClipHeadline(speech, {preset: "brand"}).text, "운영 비용은 12.5% 줄어들지 않았습니다");
  assert.equal(selectClipHeadline(speech, {preset: "brand", maxChars: 17}), null);
});

test("guesses never join different speakers, long gaps or cut caption edges", () => {
  const speech = [
    cue(0, 1.5, "고객이 지불하는", {speaker: "A"}),
    cue(1.6, 3.75, "보증 기간은 3개월입니다.", {speaker: "B"}),
    cue(4, 5, "배송료 이후에는"),
    cue(7.2, 12, "배송 시간은 5분 줄었습니다.", {flags: ["쇼츠 경계에서 잘린 원본 자막 · 원음 확인"]}),
  ];
  const title = selectClipHeadline(speech, {preset: "review"});
  assert.equal(title.text, "보증 기간은 3개월입니다");
  assert.deepEqual(title.evidence, {start: 1.6, end: 3.75, text: "보증 기간은 3개월입니다."});
});

test("an outcome with an immediate qualification can't lose the qualification to fit", () => {
  const speech = [
    cue(2, 5, "할인율이 30% 증가했습니다."),
    cue(5.15, 8.9, "다만 10일 이상 계약한 경우에만 가능합니다."),
  ];
  const result = selectClipHeadline(speech, {
    preset: "review",
    fitCandidate: text => text.split(" ").length < 8,
  });
  assert(!result?.text.startsWith("할인율이 30% 증가했습니다"));
  const complete = selectClipHeadline(speech, {preset: "review", maxChars: 60});
  assert.equal(complete.text, "할인율이 30% 증가했습니다. 다만 10일 이상 계약한 경우에만 가능합니다");
  assert.deepEqual(complete.evidence, {start: 2, end: 8.9, text: "할인율이 30% 증가했습니다. 다만 10일 이상 계약한 경우에만 가능합니다."});
  const sameCue = [cue(2, 8.9, complete.evidence.text)];
  const reflow = selectClipHeadline(sameCue, {preset: "review", fitCandidate: text => !text.includes("경우에만")});
  assert.equal(reflow, null);
});

test("a quotation stays attributed, and bare narration setup is excluded", () => {
  const speech = [
    cue(0, 3, "회사 대표는 이야기합니다."),
    cue(4, 8, "“비용이 20% 줄었다”라고 주장했습니다."),
  ];
  const result = selectClipHeadline(speech, {preset: "review"});
  assert.equal(result.text, "“비용이 20% 줄었다”라고 주장했습니다");
  assert.equal(selectClipHeadline(speech, {preset: "review", maxChars: 16}), null);
  assert.equal(selectClipHeadline([cue(0, 2, "“비용이 20% 줄었습니다.”")]), null);
});

test("Korean closings stay out when all substantive candidates fail the paint fit", () => {
  const speech = [
    cue(0, 2, "오늘은 직접 해 본 결과를 알아보겠습니다."),
    cue(3, 7, "버튼 배치를 바꾸자 처리 시간이 45초 줄었습니다."),
    cue(8, 10, "끝까지 들어 주셔서 감사합니다."),
    cue(10.2, 12.4, "오늘도 봐 주셔서 고맙습니다."),
    cue(13, 14.5, "네, 이상입니다."),
    cue(15, 17.5, "이상으로 오늘의 발표를 마치겠습니다."),
  ];
  const tried = [];
  assert.equal(selectClipHeadline(speech, {
    preset: "review",
    fitCandidate(text) {
      tried.push(text);
      return !text.includes("45초");
    },
  }), null);
  assert.deepEqual(tried, ["버튼 배치를 바꾸자 처리 시간이 45초 줄었습니다"]);
});

test("format preference selects a different observed fact without changing the claim text", () => {
  const speech = [
    cue(1, 4, "이 제품은 배터리 사용 시간이 3시간 늘었습니다."),
    cue(5, 8, "후반에 3골을 기록하며 점수 차를 뒤집었습니다."),
  ];
  assert.equal(selectClipHeadline(speech, {preset: "review"}).text, "이 제품은 배터리 사용 시간이 3시간 늘었습니다");
  assert.equal(selectClipHeadline(speech, {preset: "sports"}).text, "후반에 3골을 기록하며 점수 차를 뒤집었습니다");
});

test("an extractive later passage from actual Korean interview phrasing retains negation and cue provenance", () => {
  const speech = [
    cue(.05, 3.86, "오늘 계엄 2주년인데 지금까지도"),
    cue(3.86, 6.23, "풀리지 않는 미스터리가 적지 않습니다."),
    cue(6.54, 8.52, "가장 큰 게 그 누구도"),
    cue(8.52, 12.62, "도대체 계엄을 왜 했는지 아직도 뚜렷하게"),
    cue(12.62, 15.41, "명백하게 설명해주는 사람이 없다는 겁니다."),
  ];
  assert.deepEqual(selectClipHeadline(speech, {preset: "lecture"}), {
    text: "계엄을 왜 했는지 아직도 뚜렷하게 명백하게 설명해주는 사람이 없다는 겁니다",
    evidence: {start: 6.54, end: 15.41,
      text: "가장 큰 게 그 누구도 도대체 계엄을 왜 했는지 아직도 뚜렷하게 명백하게 설명해주는 사람이 없다는 겁니다."},
  });
});
