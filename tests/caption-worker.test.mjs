import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {runInNewContext} from "node:vm";

const worker = readFileSync(new URL("../dist/caption-worker.mjs", import.meta.url), "utf8");
const {blockCues, speechBlocks} = runInNewContext(`${worker}\n({blockCues, speechBlocks});`, {self: {addEventListener() {}}});
const sampleRate = 16_000;
const offset = 3;
const duration = 5;
const pcm = new Float32Array(duration * sampleRate);
const speech = [[offset * sampleRate, (offset + duration) * sampleRate]];
const aloud = "오늘 계엄 뒤 발표를 확인했습니다.";
const wordChunks = [
  {text: "오늘", timestamp: [0, .4]},
  {text: "계엄", timestamp: [.4, null]},
  {text: "뒤", timestamp: [.9, 1.2]},
  {text: "발표를", timestamp: [1.4, 2.2]},
  {text: "확인했습니다.", timestamp: [2.2, 2.7]},
];
const phraseChunks = [
  {text: "오늘 계엄 뒤", timestamp: [0, 1.35]},
  {text: "발표를 확인했습니다.", timestamp: [1.35, 3]},
];

async function decode(outputs, wordTiming = true) {
  const requests = [];
  const model = async (_, options) => {
    const next = outputs[requests.length];
    requests.push(options.return_timestamps);
    if (next instanceof Error) throw next;
    assert(next, "Unexpected additional decode");
    return next;
  };
  const cues = JSON.parse(JSON.stringify(await blockCues(model, pcm, {}, offset, speech, wordTiming)));
  return {cues, requests};
}

test("complete word timing keeps the first transcription and requires no second decode", async () => {
  const chunks = wordChunks.map(word => word.text === "계엄" ? {...word, timestamp: [.4, .9]} : word);
  const {cues, requests} = await decode([{text: aloud, chunks}]);
  assert.deepEqual(requests, ["word"]);
  assert.equal(cues.map(cue => cue.text).join(" "), aloud);
  assert.equal(cues.flatMap(cue => cue.words).length, chunks.length);
  assert.equal(cues[0].words[1].timing, "model");
});

test("a missing word time preserves its text in a neutral segment, keeping an independent aligned segment", async () => {
  const {cues, requests} = await decode([
    {text: aloud, chunks: wordChunks},
    {text: aloud, chunks: phraseChunks},
  ]);
  assert.deepEqual(requests, ["word", true]);
  assert.deepEqual(cues[0], {start: 3, end: 4.35, text: "오늘 계엄 뒤"});
  assert.equal(cues[1].text, "발표를 확인했습니다.");
  assert.deepEqual(cues[1].words.map(({text, timing}) => ({text, timing})), [
    {text: "발표를", timing: "model"},
    {text: "확인했습니다.", timing: "model"},
  ]);
});

test("a different segment transcript cannot remove or replace words from the first result", async () => {
  const {cues} = await decode([
    {text: aloud, chunks: wordChunks},
    {chunks: [{text: "오늘 개헌 뒤 발표했습니다.", timestamp: [0, 2.8]}]},
  ]);
  assert.deepEqual(cues, [{start: 3, end: 8, text: aloud, flags: ["자막 구간 시간 확인"]}]);
});

test("a failed secondary decode still preserves the full first transcript", async () => {
  const {cues} = await decode([{text: aloud, chunks: wordChunks}, new Error("Secondary decode failed.")]);
  assert.deepEqual(cues, [{start: 3, end: 8, text: aloud, flags: ["자막 구간 시간 확인"]}]);
});

test("finite but invalid or incomplete chunk times cannot silently drop text", async () => {
  const {cues} = await decode([
    {text: aloud, chunks: [{text: aloud, timestamp: [1, 1]}]},
    {chunks: [phraseChunks[0], {text: "발표를 확인했습니다.", timestamp: [null, 3]}]},
  ]);
  assert.deepEqual(cues, [{start: 3, end: 8, text: aloud, flags: ["자막 구간 시간 확인"]}]);
});

test("segment-only recognition preserves missing cue text and keeps non-speech descriptions suppressed", async () => {
  const {cues, requests} = await decode([{text: aloud, chunks: [phraseChunks[0]]}], false);
  assert.deepEqual(requests, [true]);
  assert.deepEqual(cues, [{start: 3, end: 8, text: aloud, flags: ["자막 구간 시간 확인"]}]);
  const noise = await decode([{text: "[박수]", chunks: [{text: "[박수]", timestamp: [0, 1]}]}]);
  assert.deepEqual(noise.cues, []);
});

test("a long passage is split at a detected pause without decoding shared padding twice", () => {
  const blocks = speechBlocks([[0, 12], [12.25, 23.75], [24, 34]].map(span => span.map(t => t * sampleRate)), 35 * sampleRate);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0][1], blocks[1][0]);
  assert.ok(blocks[0][1] > 23.75 * sampleRate && blocks[1][0] < 24 * sampleRate);
});

test("word timing in silence is not treated as aligned and loose timing stays inside detected speech", async () => {
  const result = await blockCues(async (_, {return_timestamps}) => return_timestamps === "word"
    ? {text: "확인했습니다.", chunks: [{text: "확인했습니다.", timestamp: [.1, .5]}]}
    : {text: "확인했습니다.", chunks: []}, pcm, {}, offset, [[4 * sampleRate, 6 * sampleRate]], true);
  assert.equal(result[0].text, "확인했습니다.");
  assert.equal(result[0].start, 3.92);
  assert.equal(result[0].end, 6.08);
  assert.equal(result[0].words, undefined);
});
