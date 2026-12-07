import assert from "node:assert/strict";
import test from "node:test";
import {captionReviewVariants} from "../dist/caption-review.mjs";

test("changes in newly recognized text may be compared one cue at a time",() => {
  const draftCue = {start:5,end:8,text:"정책 변경 후 20% 줄었습니다."};
  const previous = {start:4.9,end:8.1,text:"정책 변경 후 20% 줄지 않았습니다."};
  const clip = {cues:[draftCue],previousApprovedCues:[previous]};
  assert.deepEqual(captionReviewVariants(clip,draftCue),[
    {kind:"previous",text:previous.text},{kind:"asr",text:draftCue.text},
  ]);
  assert.equal(draftCue.start,5);
  assert.equal(draftCue.end,8);
});

test("an old caption crossing multiple new cues is not offered as a one-cue replacement",() => {
  const first = {start:1,end:2,text:"오늘은"};
  const second = {start:2,end:3,text:"장비를 선택하세요."};
  const clip = {cues:[first,second],previousApprovedCues:[{start:1,end:3,text:"먼저 장비를 선택하세요."}]};
  assert.deepEqual(captionReviewVariants(clip,first),[]);
  assert.deepEqual(captionReviewVariants(clip,second),[]);
});

test("a wording check needs permission, and a frozen old proposal is invalid outside its cue interval",() => {
  const refinementCandidate = {text:"비용이 줄지 않았습니다.",mayApply:false};
  const cue = {start:2,end:4,text:"비용이 줄었습니다.",refinementCandidate};
  const clip = {cues:[cue]};
  assert.deepEqual(captionReviewVariants(clip,cue),[]);
  refinementCandidate.mayApply = true;
  cue.reviewVariants = captionReviewVariants(clip,cue);
  cue.reviewVariantRange = {start:2,end:4};
  assert.equal(cue.reviewVariants[1].kind,"refinement");
  delete cue.refinementCandidate;
  cue.end = 3;
  assert.deepEqual(captionReviewVariants(clip,cue),[]);
});
