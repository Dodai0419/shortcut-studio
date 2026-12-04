import assert from "node:assert/strict";
import test from "node:test";
import {selectHighlights} from "../dist/highlight-selection.mjs";

function cues(rows, offset = 0) {
  return rows.map(([start,end,text]) => ({start:start + offset,end:end + offset,text}));
}

function checkBounds(windows, {duration,minDuration,maxDuration}) {
  for (const [index,[start,end]] of windows.entries()) {
    assert.ok(start >= 0 && end <= duration + 1e-7);
    assert.ok(end - start >= minDuration - 1e-7 && end - start <= maxDuration + 1e-7);
    if (index) assert.ok(windows[index - 1][1] <= start);
  }
}

test("a full Korean question, explanation, and payoff beat louder promotion and a dependent fragment", () => {
  const options = {duration:50,count:1,minDuration:8,maxDuration:13,cues:cues([
    [0,2,"안녕하세요. 오늘도 시청해 주셔서 감사합니다."],
    [3,6,"구독과 좋아요 부탁합니다."],
    [15,17.2,"왜 같은 가격인데 충전 시간이 다를까요?"],
    [17.7,20.5,"실제로 두 충전기의 전력 제한을 비교했습니다."],
    [20.7,24,"핵심은 출력이 아니라 온도이며 냉각하면 시간이 줄어듭니다."],
    [29,34,"그리고 앞에서 말한 이거는 이전에 말한 내용인데"],
    [40,43,"끝까지 시청해 주셔서 감사합니다. 알림 설정 부탁드립니다."],
  ]),activity:{points:[{time:4,weight:2},{time:40,weight:2}]}};
  const result = selectHighlights(options);
  assert.equal(result.mode,"transcript");
  assert.deepEqual(result.windows,[[15,24]]);
  assert.equal(result.details[0].reason,"question-and-answer");
  assert.match(result.details[0].excerpt,/전력 제한을 비교했습니다.*냉각하면 시간이 줄어듭니다/u);
  assert.doesNotMatch(result.details[0].excerpt,/구독|알림 설정/u);
  checkBounds(result.windows,options);
});

test("an answer in the same transcript cue remains a complete highlight", () => {
  const options = {duration:30,count:1,minDuration:5,maxDuration:9,cues:cues([
    [9,16,"왜 같은 모델인데 다를까요? 실제로 냉각 방식을 비교했습니다. 결론은 온도에 따라 속도가 달라집니다."],
  ])};
  const result = selectHighlights(options);
  assert.deepEqual(result.windows,[[9,16]]);
  assert.equal(result.details[0].reason,"question-and-answer");
});

test("distinct spoken topics win over repetitions without trimming a repeated clip to evade comparison", () => {
  const repeated = [0,24,48].flatMap(offset => cues([
    [0,2,"왜 배터리 충전 속도가 달라질까요?"],
    [2,5,"실제로 온도 제한과 전압 제어를 비교했습니다."],
    [5,8,"결국 냉각 장치가 배터리 충전 시간을 줄입니다."],
  ],offset));
  const alternative = cues([
    [72,74,"카메라 렌즈는 조리개 설정에 따라 색이 바뀝니다."],
    [74,77,"실제로 조리개 설정과 거리 측정을 비교했습니다."],
    [77,81,"결론은 렌즈 설정에 따라 색상 표현도 달라집니다."],
  ]);
  const options = {duration:100,count:2,minDuration:7,maxDuration:11,cues:[...repeated,...alternative]};
  assert.deepEqual(selectHighlights(options).windows,[[0,8],[72,81]]);
  const three = selectHighlights({...options,count:3});
  assert.deepEqual(three.windows,[[0,8],[24,32],[72,81]]);
  assert.ok(three.details.slice(0,2).every(item => item.excerpt.endsWith("시간을 줄입니다.")));
});

test("without speech, a visual or audio event beats quiet footage", () => {
  const options = {duration:90,count:1,minDuration:8,maxDuration:12,cues:cues([[34,46,"[음악]"]]),activity:{
    points:Array.from({length:90},(_,index) => ({frame:index * 30,weight:index >= 34 && index < 46 ? 1.8 : .04})),
    boundaries:[34 * 30,46 * 30],
  }};
  const result = selectHighlights(options);
  assert.equal(result.mode,"activity");
  assert.deepEqual(result.windows,[[34,46]]);
  assert.equal(result.details[0].reason,"active-moment");
});

test("selection preserves feasible exact count, fixed bounds, and deterministic chronological order", () => {
  const options = {duration:18.2,count:4,minDuration:6,maxDuration:6,cues:cues([
    [3,5,"왜 이런 일이 생길까요?"],[6,7,"아래에서 설명합니다."],
  ])};
  const result = selectHighlights(options);
  assert.equal(result.windows.length,3);
  assert.deepEqual(selectHighlights(options),result);
  checkBounds(result.windows,options);
  assert.deepEqual(selectHighlights({...options,count:0}).windows,[]);
  assert.deepEqual(selectHighlights({...options,duration:5.9}).windows,[]);
  const uniform = selectHighlights({...options,cues:[]});
  assert.equal(uniform.mode,"uniform");
  assert.equal(uniform.windows.length,3);
  checkBounds(uniform.windows,options);
});
