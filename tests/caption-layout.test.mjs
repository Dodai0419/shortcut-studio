import assert from "node:assert/strict";
import test from "node:test";
import {approveCaptionCues, captionPhrases, drawCaption} from "../dist/caption-layout.mjs";
import {approvedSrt} from "../dist/hosted-media.mjs";

const metrics = {width:16,measure:text => [...text].length};
const textOf = cues => cues.flatMap(cue => cue.text.split(/\s+/u)).join(" ");

test("a third row is moved to a new cue without losing the conditional phrase", () => {
  const original = "만약에 정말로 부정선거가 의심이 된다면 선관위의 조직을 다 동원해서";
  const tokens = original.split(" ");
  const words = tokens.map((text,index) => ({text,start:index * .4,end:index * .4 + .3,timing:"model"}));
  const draft = captionPhrases([{start:0,end:4,text:original,words}],5,metrics);
  const approved = approveCaptionCues(draft,5,metrics,draft);
  assert.ok(draft.length > 1);
  assert.deepEqual(approved.flatMap(cue => cue.words.map(word => word.text)),tokens);
  assert.equal(textOf(approved),original);
  assert.match(approvedSrt(approved),/된다면/);
  assert.ok(approved.every(cue => cue.rows.length <= 2));
});

test("a short verb suffix can join its preceding caption", () => {
  const draft = captionPhrases([
    {start:1,end:2.4,text:"친한 친구를 임명"},
    {start:2.4,end:2.6,text:"했습니다."},
  ],3,metrics);
  assert.equal(draft.length,1);
  assert.equal(textOf(draft),"친한 친구를 임명 했습니다.");
  assert.equal(draft[0].end,2.6);
});

test("review edits preserve the approved text and invalidate old word alignment", () => {
  const original = [{id:"cue-1",start:0,end:2,text:"개음 선포",words:[
    {text:"개음",start:.2,end:.5,timing:"aligned"},{text:"선포",start:1,end:1.3,timing:"aligned"},
  ]}];
  const revised = [{...original[0],text:"계엄 선포"}];
  const result = approveCaptionCues(revised,3,metrics,original);
  assert.deepEqual(result[0].words,[]);
  assert.equal(original[0].text,"개음 선포");
  assert.match(approvedSrt(result),/00:00:00,000 --> 00:00:02,000\n계엄 선포/);
});

test("caption export rejects a missing, out-of-bounds or overlapping time", () => {
  assert.throws(() => approveCaptionCues([{text:"첫째",start:null,end:1}],3,metrics),/시간/);
  assert.throws(() => approveCaptionCues([{text:"첫째",start:1,end:4}],3,metrics),/시간/);
  assert.throws(() => approveCaptionCues([{text:"첫째",start:0,end:2},{text:"둘째",start:1,end:3}],3,metrics),/시간/);
});

test("highlight follows a timed word, with no highlight in pauses or estimates", () => {
  const writes = [];
  const ctx = {
    save(){}, restore(){}, translate(){}, scale(){}, strokeText(){},
    measureText(text){ return {width:text.length}; },
    fillText(text){ writes.push([text,this.fillStyle]); },
  };
  const cue = {start:0,end:2,rows:[["먼저","말한다"]],words:[
    {text:"먼저",start:.5,end:.8},{text:"말한다",start:1.3,end:1.6},
  ]};
  const canvas = {width:720,height:1280};
  const style = {accent:"#58e3d2",highlight:true};
  drawCaption(ctx,canvas,cue,.6,style,{layout:"panel"});
  assert.deepEqual(writes.splice(0),[["먼저","#58e3d2"],["말한다","#fff"]]);
  drawCaption(ctx,canvas,cue,1,style,{layout:"panel"});
  assert.deepEqual(writes.splice(0),[["먼저","#fff"],["말한다","#fff"]]);
  drawCaption(ctx,canvas,{...cue,words:[]},1.45,style,{layout:"panel"});
  assert.deepEqual(writes,[["먼저","#fff"],["말한다","#fff"]]);
});
