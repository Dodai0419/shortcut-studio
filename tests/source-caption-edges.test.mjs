import assert from "node:assert/strict";
import test from "node:test";
import {useSourceCaptionEdges} from "../dist/hosted-media.mjs";

test("an imported caption can move a cut out of the middle of a sentence", () => {
  const cues = [{start:4.5,end:5.6,text:"가능하면 문장 전체를 보존해요."}];
  assert.deepEqual(useSourceCaptionEdges([[5,10]],cues,{minimum:5,maximum:6,total:15}),[[4.5,10]]);
});

test("snapping never moves the clip outside its requested length or into its neighbor", () => {
  const windows = [[3,8],[8.3,13.3]];
  const cues = [{start:7.8,end:8.7,text:"경계 문장"},{start:12.8,end:14.3,text:"다음 문장"}];
  const result = useSourceCaptionEdges(windows,cues,{minimum:5,maximum:5,total:15});
  assert.deepEqual(result,windows);
  assert.ok(result[0][1] <= result[1][0]);
});

test("a clean cut stays fixed even when a subtitle edge is nearby", () => {
  const windows = [[0,6],[8,14]];
  const cues = [{start:.7,end:5.8,text:"첫째"},{start:8.8,end:13.7,text:"둘째"}];
  assert.deepEqual(useSourceCaptionEdges(windows,cues,{minimum:5,maximum:7,total:15}),windows);
});
