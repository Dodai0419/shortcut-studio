import assert from "node:assert/strict";
import test from "node:test";
import {applyTranscriptRefinement,planTranscriptRefinement} from "../dist/transcript-refinement.mjs";
import {sourceContentDigest} from "../dist/source-identity.mjs";
import {sourceFingerprint,verifyBrowserSource,useSourceCaptionEdges} from "../dist/hosted-media.mjs";
import {selectHighlights} from "../dist/highlight-selection.mjs";

const utterance = (id,start,end,text = "수치를 다시 확인했습니다.",extra = {}) => ({id,start,end,text,...extra});

test("reads uncertainty only inside the selected scope and keeps refinement audio bounded",() => {
  const wanted = Array.from({length:8},(_,index) => utterance(`u${index}`,index * 7,index * 7 + 5));
  const protectedCues = [utterance("old",1,6,undefined,{reviewStatus:"approved"}),utterance("srt",2,7,undefined,{origin:"imported"})];
  const reads = planTranscriptRefinement([...wanted,...protectedCues],[[0,60]],60);
  assert(reads.length > 1 && reads.length <= 4);
  assert(reads.reduce((length,{start,end}) => length + end - start,0) <= 24);
  assert(reads.every(({segmentId}) => segmentId.startsWith("u")));
  assert.deepEqual(planTranscriptRefinement(wanted,[[58,60]],60),[]);
});

test("identical re-decoding adds missing word anchors; numerical alternatives never replace text",() => {
  const cue = utterance("first",8,11,"예산은 30만 원이었습니다.",{words:[
    {text:"예산은",start:8.1,end:8.5,timing:"model"},
    {text:"30만",start:null,end:null,alignmentState:"invalidated"},
    {text:"원이었습니다.",start:9.6,end:10.8,timing:"model"},
  ]});
  const read = {id:"narrow",segmentId:cue.id,status:"succeeded",reasonCode:"missing-word-time",cues:[{...cue,words:[cue.words[0],
    {text:"30만",start:8.6,end:9.1,timing:"model"},cue.words[2]]}]};
  const adjusted = applyTranscriptRefinement([cue],[read]);
  assert.equal(adjusted.recoveredWords,1);
  assert.equal(adjusted.speech[0].words[0].start,8.1);
  assert.equal(adjusted.speech[0].words[1].start,8.6);
  assert.equal(adjusted.speech[0].words[1].origin,"asr-refinement");
  const changed = applyTranscriptRefinement([cue],[{...read,cues:[{...read.cues[0],text:"예산은 13만 원이었습니다."}]}]);
  assert.equal(changed.speech[0].text,cue.text);
  assert.equal(changed.speech[0].refinementCandidate.text,"예산은 13만 원이었습니다.");
  assert.equal(changed.recoveredWords,0);
  assert.equal(applyTranscriptRefinement([{...cue,reviewStatus:"approved"}],[read]).recoveredWords,0);
});

test("new original identity includes middle bytes while the legacy source reference remains usable",async () => {
  const left = new Uint8Array(128 * 1024);
  const first = new Blob([left,"A",left],{type:"video/mp4"});
  const second = new Blob([left,"B",left],{type:"video/mp4"});
  const fingerprint = await sourceFingerprint(first);
  const contentDigest = await sourceContentDigest(first);
  assert.equal(await sourceFingerprint(second),fingerprint);
  assert.equal(await verifyBrowserSource(second,{fingerprint}),true);
  assert.equal(await verifyBrowserSource(second,{fingerprint,contentDigest}),false);
  assert.equal(await verifyBrowserSource(first,{fingerprint,contentDigest}),true);
});

test("the highlight selector does not claim an unrelated next sentence answers the question",() => {
  const chosen = selectHighlights({duration:30,count:1,minDuration:8,maxDuration:10,
    cues:[utterance("q",9,12,"배터리 충전 속도가 왜 달라질까요?"),
      utterance("a",12,17,"카메라 렌즈 할인은 다음 주부터 시작합니다.")]});
  assert.equal(chosen.details[0].answerEvidence,0);
  assert.notEqual(chosen.details[0].reason,"question-and-answer");
});

test("cut checks see an earlier speech span under a later overlapping cue",() => {
  const ranges = useSourceCaptionEdges([[3,9]],[{start:2.3,end:4},{start:2.7,end:2.9}],
    {minimum:5,maximum:8,total:12});
  assert.notEqual(ranges[0][0],3);
  assert(ranges[0][1] - ranges[0][0] >= 5);
});
