import assert from "node:assert/strict";
import test from "node:test";
import {contextualizeCaptionCues} from "../dist/hosted-media.mjs";

const metrics = {width:140,measure:text => text.length * 6};
const text = "저는 제 명대 사유가 없는 것 아닌가요?";
const corrected = "저는 제명될 사유가 없는 것 아닌가요?";
const normalize = value => value.replace(/\s+/gu," ");

function cue(value = text, extra = {}) {
  return {id:"c1",start:.4,end:3.2,text:value,originalText:value,timing:"aligned",words:[],...extra};
}

test("fresh Korean ASR fixes the confirmed expulsion phrase and preserves double negation and cue times", () => {
  const tokens = text.split(" ");
  const input = cue(text,{words:tokens.map((text,index) => ({text,start:.4 + index * .33,end:.65 + index * .33,timing:"aligned"}))});
  const [output] = contextualizeCaptionCues([input],{duration:4,metrics,fresh:true});
  assert.equal(normalize(output.text),corrected);
  assert.equal(output.originalText,text);
  assert.equal(output.start,input.start);
  assert.equal(output.end,input.end);
  assert.equal(output.timing,"partial");
  assert.deepEqual(output.words.map(({text,start,end,alignmentState}) => ({text,start,end,alignmentState})),[
    {...input.words[0],alignmentState:"aligned"},
    {text:"제명될",start:null,end:null,alignmentState:"invalidated"},
    ...input.words.slice(3).map(({text,start,end}) => ({text,start,end,alignmentState:"aligned"})),
  ].map(({timing,...word}) => word));
  assert.equal(output.corrections[0].status,"applied");
  assert.equal(output.corrections[0].expectedText,text);
  assert.deepEqual(output.corrections[0].priorTiming.words,input.words);
});

test("saved unedited speech gets a suggestion and manual or quoted wording stays as entered", () => {
  const input = cue();
  const [saved] = contextualizeCaptionCues([input],{duration:4,metrics,originals:[input]});
  assert.equal(saved.text,text);
  assert.equal(normalize(saved.corrections[0].text),corrected);
  assert.equal(saved.corrections[0].status,"pending");

  const manual = cue(text,{timing:"manual"});
  const quoted = cue("‘제 명대 사유’라고 인용했습니다.");
  assert.deepEqual(contextualizeCaptionCues([manual],{duration:4,metrics,fresh:true}),[manual]);
  assert.deepEqual(contextualizeCaptionCues([quoted],{duration:4,metrics,fresh:true}),[quoted]);
});
