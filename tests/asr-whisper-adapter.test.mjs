import assert from "node:assert/strict";
import test from "node:test";
import {normalizeGlossary,buildWhisperPrompt} from "../dist/asr-glossary.mjs";
import {decodeWhisperBlock,stripWhisperPrompt} from "../dist/whisper-decode-adapter.mjs";
import {probeAsrCapabilities} from "../dist/asr-capabilities.mjs";
import {ASR_PROFILES,resolveAsrPlan} from "../dist/asr-profiles.mjs";
import {inspectAudioWindow} from "../dist/asr-audio.mjs";
import {segmentSpeech,speechBlocks,shortSpeechRetry} from "../dist/vad-policy.mjs";

const generationConfig = {decoder_start_token_id:11,lang_to_id:{"<|ko|>":12},task_to_id:{transcribe:13},no_timestamps_token_id:14};
const tokenizer = {
  all_special_ids:[10,11,12,13,14,15],timestamp_begin:500,
  encode(value) {
    if (value === "<|startofprev|>") return [10];
    if (value.includes("unsafe")) return [15];
    return [...value].map((_,index) => 21 + index);
  },
};

test("glossary normalization removes controls, duplicates and model delimiters and keeps stable IDs", () => {
  assert.deepEqual(normalizeGlossary(["선관위", "AI", " ai ", "<|ko|>", "한\u200b글"]),[
    {id:"hint-1",writtenForm:"선관위",source:"user"},
    {id:"hint-2",writtenForm:"AI",source:"user"},
    {id:"hint-5",writtenForm:"한 글",source:"user"},
  ]);
  const terms = normalizeGlossary(["용어","too much text","unsafe"]);
  const prompt = buildWhisperPrompt({tokenizer,generationConfig,terms,language:"ko",timestampMode:true,tokenBudget:4});
  assert.deepEqual(prompt.termsUsed,["hint-1"]);
  assert.deepEqual(prompt.termsOmitted,["hint-2","hint-3"]);
  assert.deepEqual(prompt.decoderInputIds.slice(-3),[11,12,13]);
  assert.ok(!prompt.decoderInputIds.includes(14));
  assert.equal(prompt.historyTokenCount,4);
});

test("decoder hint tokens are excluded from both timestamp decoding modes", async () => {
  const audio = new Float32Array(16_000);
  const terms = normalizeGlossary(["선관위"]);
  const generatorCalls = [];
  const decodingCalls = [];
  const processor = async () => ({input_features:{dispose(){}}});
  processor.feature_extractor = {config:{hop_length:160,chunk_length:30}};
  function tensor(items) { return {tolist:() => [items],dispose(){}}; }
  const model = Object.assign(() => { throw new Error("Expected the controlled decoder."); },{
    processor,
    tokenizer:{...tokenizer,_decode_asr(chunks,options) {
      decodingCalls.push([chunks[0],options]);
      return ["들린 말",{chunks:[{text:"들린 말",timestamp:[.12,.42]}]}];
    }},
    model:{configs:{generation_config:generationConfig},config:{max_source_positions:1500},
      async generate(options) {
        generatorCalls.push(options);
        const sequence = [...options.decoder_input_ids,42,43,15].map(BigInt);
        const timestamps = [...options.decoder_input_ids.map(() => 0),.12,.31,.42];
        return options.return_token_timestamps ? {sequences:tensor(sequence),token_timestamps:tensor(timestamps)} : tensor(sequence);
      }},
  });
  for (const mode of ["word",true]) {
    const result = await decodeWhisperBlock({model,audio,options:{language:"ko"},terms,timestampMode:mode});
    assert.equal(result.text,"들린 말");
    assert.deepEqual(result.promptUsage.termsUsed,["hint-1"]);
  }
  assert.equal(generatorCalls[0].return_timestamps,false);
  assert.equal(generatorCalls[0].return_token_timestamps,true);
  assert.equal(generatorCalls[1].return_timestamps,true);
  assert.equal(generatorCalls[0].num_frames,100);
  assert.deepEqual(decodingCalls[0][0].tokens,[11n,12n,13n,14n,42n,43n,15n]);
  assert.deepEqual(decodingCalls[0][0].token_timestamps,[0,0,0,0,.12,.31,.42]);
  assert.equal(decodingCalls[0][1].force_full_sequences,false);
  assert.deepEqual(decodingCalls[1][0].tokens,[11n,12n,13n,42n,43n,15n]);
  assert.throws(() => stripWhisperPrompt([10,999,15],null,{prefixTokenCount:2,historyTokenCount:1,decoderInputIds:[10,21]}),/prefix/);
});

test("device presence probes do not claim a model exposes real word timing", async () => {
  const fake = {gpu:{requestAdapter:async () => ({limits:{maxStorageBufferBindingSize:128 * 1024 * 1024}})}};
  assert.equal((await probeAsrCapabilities({modelSpec:ASR_PROFILES.precise,navigator:fake})).backend,"wasm");
  const quality = await probeAsrCapabilities({modelSpec:ASR_PROFILES.quality,navigator:fake});
  assert.equal(quality.backend,"webgpu");
  assert.equal(quality.wordTiming,null);
});

test("Small GPU uses only explicit opt-in and a checked hardware adapter with sufficient limits", async () => {
  const mib = 1024 * 1024;
  const modelSpec = ASR_PROFILES.precise;
  const plan = backend => resolveAsrPlan({qualityMode:"precise",backend}).candidates.map(spec => [spec.profile,spec.backend]);
  assert.deepEqual(plan("auto"),[["precise","wasm"]]);
  assert.deepEqual(plan("webgpu"),[["precise","webgpu"]]);
  const hardware = {info:{architecture:"hardware"},limits:{maxStorageBufferBindingSize:512 * mib,maxBufferSize:512 * mib}};
  let supplied;
  const probe = (adapter,preference = "webgpu") => probeAsrCapabilities({modelSpec,preference,
    navigator:{gpu:{requestAdapter:async () => adapter}},onWebGpuAdapter(value) { supplied = value; }});
  assert.deepEqual((await probe(hardware,"auto")).reasonCodes,["webgpu-opt-in-required"]);
  assert.deepEqual((await probe({...hardware,info:{description:"SwiftShader"}})).reasonCodes,["webgpu-software-adapter"]);
  assert.deepEqual((await probe({...hardware,limits:{...hardware.limits,maxStorageBufferBindingSize:128 * mib}})).reasonCodes,["webgpu-buffer-limit"]);
  assert.deepEqual((await probe({...hardware,limits:{...hardware.limits,maxBufferSize:128 * mib}})).reasonCodes,["webgpu-buffer-limit"]);
  assert.equal(supplied,undefined);
  const eligible = await probe(hardware);
  assert.equal(supplied,hardware);
  assert.equal(eligible.backend,"webgpu");
  assert.equal(eligible.wordTiming,null);
  assert.deepEqual(eligible.dtype,{encoder_model:"fp32",decoder_model_merged:"q4"});
});

test("short high-confidence bursts can survive while steady background and low energy stay rejected", () => {
  const make = (rms,background) => Array.from({length:20},(_,index) => index >= 4 && index < 11
    ? {probability:.91,rms} : {probability:.1,rms:background});
  assert.deepEqual(segmentSpeech(make(.03,.002)).spans,[[2048,5632]]);
  assert.deepEqual(segmentSpeech(make(.03,.002),{shortSpeechRecovery:false}).spans,[]);
  assert.deepEqual(segmentSpeech(make(.03,.028)).spans,[]);
  assert.deepEqual(segmentSpeech(make(.001,.0001)).spans,[]);
  assert.deepEqual(segmentSpeech(Array(18).fill(.01)).spans,[]);
});

test("the widened check is limited to one high-confidence short burst plus bounded context", () => {
  const frames = Array.from({length:100},(_,index) => ({
    probability:index >= 35 && index < 38 ? .94 : index >= 70 && index < 74 ? .92 : .08,
    rms:index >= 35 && index < 38 || index >= 70 && index < 74 ? .03 : .002,
  }));
  const result = segmentSpeech(frames);
  assert.deepEqual(result.spans,[[35_840,37_888]]);
  assert.deepEqual(shortSpeechRetry(result,51_200),{from:10_240,until:30_656,start:17_920,end:19_456});
  const noisy = segmentSpeech(frames.map(frame => ({...frame,rms:.03})));
  assert.equal(shortSpeechRetry(noisy,51_200),null);
  assert.equal(shortSpeechRetry(segmentSpeech(Array(100).fill(.01)),51_200),null);
});

test("hard bounds split uninterrupted speech without duplicate padding", () => {
  const blocks = speechBlocks([[0,54 * 16_000]],54 * 16_000);
  assert.deepEqual(blocks,[[0,384000],[384000,768000],[768000,864000]]);
});

test("anti-phase channels are diagnosed without mutating the original samples", () => {
  const first = Float32Array.of(.1,-.1,.1,-.1);
  const second = Float32Array.from(first,value => -value);
  const info = inspectAudioWindow({channels:[first,second],sampleRate:48_000,sourceStart:2.4});
  assert.equal(info.monoRms,0);
  assert.equal(info.suspiciousSilence,true);
  assert.equal(info.sourceStart,2.4);
  assert.equal(info.correlation,-1);
  assert.deepEqual(first,Float32Array.of(.1,-.1,.1,-.1));
  assert.equal(inspectAudioWindow({channels:[first,new Float32Array(first.length)]}).suspiciousSilence,false);
});
