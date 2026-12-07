import assert from "node:assert/strict";
import test from "node:test";
import {placeSourceSpeech, planSourceSpeech} from "../dist/source-speech-scan.mjs";

test("smart scan represents early, middle, and late regions within a bounded budget", () => {
  const reads = planSourceSpeech(600, 3, "smart", {points:[{frame:540,weight:1},{frame:9000,weight:.7},{frame:17250,weight:.8}]}, 30);
  assert.equal(reads.length, 8);
  assert.ok(reads[0].start < 45 && reads.at(-1).end > 550);
  assert.ok(reads.every(({start,end}, index) => end - start <= 18.000001 && (!index || start >= reads[index-1].end)));
  assert.deepEqual(planSourceSpeech(600, 3, "activity", null, 30), []);
});

test("full scan covers every second with bounded, overlapping source blocks", () => {
  const reads = planSourceSpeech(74, 2, "full", null, 30);
  assert.equal(reads[0].from, 0);
  assert.equal(reads.at(-1).until, 74);
  assert.ok(reads.every((read, index) => read.end-read.start < 26 && (!index || (read.from === reads[index-1].until && read.start < reads[index-1].end))));
});

test("a sentence and its word times are placed on the original clock only once", () => {
  const reads = planSourceSpeech(40, 2, "full", null, 30);
  const boundaryCue = {start:23.8,end:24.5,text:"뒤쪽 핵심"};
  const fromSecond = {...boundaryCue,start:boundaryCue.start-reads[1].start,end:boundaryCue.end-reads[1].start,
    words:[{text:"뒤쪽",start:24.1-reads[1].start,end:24.5-reads[1].start}]};
  const cues = placeSourceSpeech(reads, [[boundaryCue],[fromSecond]]);
  assert.equal(cues.length, 1);
  assert.equal(cues[0].start, 23.8);
  assert.equal(cues[0].words[0].start, 24.1);
});

test("adjacent reads keep the more complete overlapping phrase", () => {
  const reads = planSourceSpeech(40, 1, "full", null, 30);
  const speech = placeSourceSpeech(reads, [
    [{start:23.2,end:24.4,text:"원인이 여기에 있습니다."}],
    [{start:.02,end:1.6,text:"핵심 원인이 여기에 있습니다."}],
  ]);
  assert.equal(speech.length, 1);
  assert.equal(speech[0].text, "핵심 원인이 여기에 있습니다.");
});

test("overlapping reads preserve a changed number as a distinct reviewable reading", () => {
  const reads = planSourceSpeech(40,1,"full",null,30);
  const speech = placeSourceSpeech(reads,[
    [{start:23.4,end:24.5,text:"성장률은 3.5%였습니다.",windowId:"left"}],
    [{start:.17,end:1.25,text:"성장률은 35%였습니다.",windowId:"right"}],
  ]);
  assert.equal(speech.length,1);
  assert.deepEqual(new Set([speech[0].text,speech[0].boundaryAlternatives[0].text]),
    new Set(["성장률은 3.5%였습니다.","성장률은 35%였습니다."]));
  assert.notEqual(speech[0].windowId,speech[0].boundaryAlternatives[0].windowId);
});
