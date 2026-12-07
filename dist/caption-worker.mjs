import {ASR_PROFILES,ASR_SAMPLE_RATE as SAMPLE_RATE,ASR_RUNTIME_VERSION} from "./asr-profiles.mjs";
import {probeAsrCapabilities} from "./asr-capabilities.mjs";
import {VAD_VERSION,VAD_FRAME_SAMPLES as VAD_STEP,segmentSpeech,speechBlocks,shortSpeechRetry} from "./vad-policy.mjs";
import {decodeWhisperBlock} from "./whisper-decode-adapter.mjs";

const TRANSFORMERS = `https://cdn.jsdelivr.net/npm/@huggingface/transformers@${ASR_RUNTIME_VERSION}/dist/`;
const ONNX_RUNTIME = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0-dev.20250409-89f8206ba4/dist/ort.webgpu.min.mjs";
const SILERO = "https://cdn.jsdelivr.net/gh/snakers4/silero-vad@63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01/src/silero_vad/data/silero_vad.onnx";
const VAD_CONTEXT = 64;

let vadPromise;
let speechModelPromise;
let speechBackend = "wasm";
let active;

function send(type,fields) {
  if (active) {
    const {jobId,windowId,attemptId} = active;
    self.postMessage({type,jobId,windowId,attemptId,...fields});
  }
}

function progress(stage, fields = {}) {
  if (active) active.stage = stage;
  send("progress",{stage,...fields});
}

function loadVAD() {
  vadPromise ??= (async () => {
    const {env, InferenceSession, Tensor} = await import(ONNX_RUNTIME);
    env.wasm.numThreads = 1;
    env.wasm.wasmPaths = TRANSFORMERS;
    const session = await InferenceSession.create(SILERO, {executionProviders: ["wasm"]});
    return {session, Tensor};
  })();
  return vadPromise;
}

export async function detectSpeech(pcm) {
  progress("detecting-speech",{progress:0,work:0});
  const {session, Tensor} = await loadVAD();
  const frame = new Float32Array(VAD_CONTEXT + VAD_STEP);
  const input = new Tensor("float32",frame,[1,frame.length]);
  const sr = new Tensor("int64",BigInt64Array.of(BigInt(SAMPLE_RATE)),[]);
  let state = new Tensor("float32",new Float32Array(256),[2,1,128]);
  const frames = [];
  try {
    for (let offset = 0; offset < pcm.length; offset += VAD_STEP) {
      const end = Math.min(pcm.length,offset + VAD_STEP);
      frame.copyWithin(0,VAD_STEP);
      frame.fill(0,VAD_CONTEXT);
      const values = pcm.subarray(offset,end);
      frame.set(values,VAD_CONTEXT);
      const {output,stateN} = await session.run({input,sr,state});
      state.dispose();
      state = stateN;
      const probability = output.data[0];
      output.dispose();
      let energy = 0;
      for (const value of values) energy += value * value;
      frames.push({probability,rms:Math.sqrt(energy / values.length)});
      if (offset && offset % (VAD_STEP * 96) === 0) {
        progress("detecting-speech",{progress:Math.floor(offset / pcm.length * 100),work:offset});
      }
    }
    progress("detecting-speech",{progress:100,work:pcm.length});
    return {...segmentSpeech(frames,{length:pcm.length}),frames};
  } finally {
    state.dispose();
    input.dispose();
    sr.dispose();
  }
}

export function hasWhisperWordTiming(heads, outputNames) {
  return Array.isArray(heads) && heads.length > 0 && heads.every(head => Array.isArray(head) &&
    Number.isInteger(head[0]) && outputNames.includes(`cross_attentions.${head[0]}`));
}

function webGpuError(reasonCodes) {
  return Object.assign(new Error("The requested WebGPU model is unavailable."),{code:"webgpu-unavailable",reasonCodes});
}

function loadSpeechModel(profile, backendPreference) {
  speechModelPromise ??= (async () => {
    const modelSpec = ASR_PROFILES[profile];
    const {id,revision,bytes} = modelSpec;
    progress("initializing-model",{progress:0});
    let adapter;
    const capability = await probeAsrCapabilities({modelSpec,preference:backendPreference,onWebGpuAdapter(value) { adapter = value; }});
    const {backend,dtype} = capability;
    speechBackend = backend;
    if (backendPreference === "webgpu" && speechBackend !== "webgpu") {
      throw webGpuError(capability.reasonCodes);
    }
    const files = new Map();
    const received = new Set();
    progress("loading-model", {progress: 0, backend: speechBackend});
    const {env, pipeline, Tensor} = await import(`${TRANSFORMERS}transformers.min.js`);
    env.allowLocalModels = false;
    env.useBrowserCache = typeof caches !== "undefined";
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = TRANSFORMERS;
    if (adapter) env.backends.onnx.webgpu.adapter = adapter;
    const total = speechBackend === "webgpu" ? modelSpec.webgpu.bytes : bytes;
    const model = await pipeline("automatic-speech-recognition", id, {
      revision,
      device: speechBackend,
      dtype,
      progress_callback(event) {
        if (event.status === "done" && /(?:encoder_model|decoder_model_merged).*\.onnx$/u.test(event.file || "")) {
          received.add(event.file.includes("encoder_model") ? "encoder" : "decoder");
          if (received.size === 2) progress("initializing-model",{progress:98,backend:speechBackend});
        }
        if (event.status !== "progress" || !Number.isFinite(event.loaded)) return;
        files.set(event.file, event.loaded);
        const loaded = [...files.values()].reduce((total, value) => total + value, 0);
        progress("loading-model", {
          file:event.file,backend:speechBackend,loaded,progress: Math.min(97, Math.floor(loaded / total * 97)),
        });
      },
    });
    const outputNames = model.model.sessions.decoder_model_merged?.outputNames || [];
    const wordTiming = modelSpec.wordTiming && hasWhisperWordTiming(model.model.configs.generation_config?.alignment_heads,outputNames);
    if (speechBackend === "webgpu" && modelSpec.webgpu.optIn && modelSpec.wordTiming && !wordTiming) {
      await model.dispose().catch(() => {});
      throw webGpuError(["webgpu-word-timing-unavailable"]);
    }
    const provenance = {actualProfile:profile,actualModel:id,modelRevision:revision,backend,dtype,wordTiming,
      runtimeVersion:ASR_RUNTIME_VERSION,capabilityReasons:capability.reasonCodes,
      ...(backend === "webgpu" && modelSpec.webgpu.files ? {expectedModelFiles:modelSpec.webgpu.files} : {})};
    if (active) active.provenance = provenance;
    progress("initializing-model",{progress:100,wordTiming,backend:speechBackend,provenance});
    return {model,Tensor,wordTiming,provenance};
  })();
  return speechModelPromise;
}

async function detectLanguage(model, Tensor, pcm) {
  // Whisper predicts a language token immediately after its start token.
  const {decoder_start_token_id: startToken, lang_to_id: languages} = model.model.configs.generation_config;
  const {input_features: features} = await model.processor(pcm.subarray(0, 30 * SAMPLE_RATE));
  const start = new Tensor("int64", BigInt64Array.of(BigInt(startToken)), [1, 1]);
  let output;
  try {
    output = await model.model({input_features: features, decoder_input_ids: start});
    const scores = output.logits.data;
    let language = "ko";
    let highest = -Infinity;
    for (const [token, id] of Object.entries(languages)) {
      if (scores[id] > highest) {
        highest = scores[id];
        language = token.slice(2, -2);
      }
    }
    return language;
  } finally {
    features.dispose();
    start.dispose();
    for (const tensor of Object.values(output ?? {})) tensor.dispose?.();
  }
}

function normalizeText(value) {
  const text = String(value || "").replace(/\s+/gu, " ").trim();
  // Whisper can output non-speech descriptions even when transcription is requested.
  return /^(?:(?:\[[^\[\]]+\]|\([^()]+\)|【[^【】]+】)\s*)+[.!。]?$/u.test(text) ? "" : text;
}

function overlapsSpeech(start, end, spans) {
  const left = start * SAMPLE_RATE;
  const right = end * SAMPLE_RATE;
  return spans.some(([from, to]) => Math.min(to, right) - Math.max(from, left) >= Math.min(.13 * SAMPLE_RATE, (right - left) * .45));
}

function sentenceCues(chunks, offset, duration, spans) {
  const cues = [];
  for (const [index, chunk] of chunks.entries()) {
    const text = normalizeText(chunk.text);
    if (!text || !Number.isFinite(chunk.timestamp?.[0])) continue;
    const start = offset + Math.max(0, Math.min(duration, chunk.timestamp[0]));
    const following = chunks[index + 1]?.timestamp?.[0];
    const end = offset + Math.min(duration, chunk.timestamp[1] ?? following ?? duration);
    if (Number.isFinite(end) && end - start >= .04 && overlapsSpeech(start, end, spans)) {
      cues.push({start, end, text});
    }
  }
  return cues;
}

function modelWords(chunks, offset, duration, spans) {
  const words = [];
  for (const chunk of chunks) {
    if (!Array.isArray(chunk.timestamp) || chunk.timestamp.length !== 2 ||
        !chunk.timestamp.every(Number.isFinite)) continue;
    const text = normalizeText(chunk.text);
    const start = offset + Math.max(0, chunk.timestamp[0]);
    const end = offset + Math.min(duration, chunk.timestamp[1]);
    if (text && end > start && (!/[\p{L}\p{N}]/u.test(text) || overlapsSpeech(start, end, spans))) {
      words.push({text, start, end, timing: "model"});
    }
  }
  return words;
}

function wordCues(words, spans) {
  const cues = [];
  let phrase = [];
  let characters = 0;
  function finishPhrase() {
    if (!phrase.length) return;
    const start = phrase[0].start;
    const end = phrase.at(-1).end;
    const text = normalizeText(phrase.map(word => word.text).join(" "));
    if (text && overlapsSpeech(start, end, spans)) cues.push({start, end, text, words: phrase});
    phrase = [];
    characters = 0;
  }
  for (const word of words) {
    if (phrase.length && (characters + word.text.length > 33 || phrase.length >= 7 ||
      word.start - phrase.at(-1).end > .55 || word.end - phrase[0].start > 3.6)) finishPhrase();
    phrase.push(word);
    characters += word.text.length + 1;
  }
  finishPhrase();
  return cues;
}

function recognizedText(result) {
  if (String(result.text ?? "").trim()) return normalizeText(result.text);
  return normalizeText((result.chunks || []).map(chunk => chunk.text).join(" "));
}

const compactText = text => text.normalize("NFC").replace(/\s+/gu, "");

function coversTranscript(cues, transcript) {
  return compactText(cues.map(cue => cue.text).join(" ")) === compactText(transcript) &&
    cues.every((cue, index) => !index || cue.start >= cues[index - 1].end);
}

async function blockCues(model, audio, options, offset, spans, wordTiming, decode = (samples, mode) =>
  model(samples,{...options,return_timestamps:mode})) {
  const duration = audio.length / SAMPLE_RATE;
  const result = await decode(audio,wordTiming ? "word" : true);
  const transcript = recognizedText(result);
  if (!transcript) return [];
  const blockEnd = offset + duration;
  const blockSpeech = spans.filter(([start, end]) => start / SAMPLE_RATE < blockEnd && end / SAMPLE_RATE > offset);
  const start = blockSpeech.length ? Math.max(offset, blockSpeech[0][0] / SAMPLE_RATE - .08) : offset;
  const end = blockSpeech.length ? Math.min(blockEnd, blockSpeech.at(-1)[1] / SAMPLE_RATE + .08) : blockEnd;
  const audioCue = {start, end, text: transcript, flags: ["자막 구간 시간 확인"]};

  if (!wordTiming) {
    const segments = sentenceCues(result.chunks || [], offset, duration, spans);
    return coversTranscript(segments, transcript) ? segments : [audioCue];
  }

  const words = modelWords(result.chunks || [], offset, duration, spans);
  const aligned = wordCues(words, spans);
  if (coversTranscript(words, transcript) && coversTranscript(aligned, transcript)) return aligned;

  // A second decode can provide phrase boundaries, but must not replace the first transcript.
  let segments;
  try {
    const segmented = await decode(audio,true);
    segments = sentenceCues(segmented.chunks || [], offset, duration, spans);
  } catch {
    return [audioCue];
  }
  if (!coversTranscript(segments, transcript)) return [audioCue];

  return segments.map(cue => {
    const inside = words.filter(word => word.start >= cue.start && word.end <= cue.end);
    return coversTranscript(inside, cue.text) ? {...cue, words: inside} : cue;
  });
}

export function shortResponseCue(result, {from,until,start,end}) {
  const [chunk] = result.chunks || [];
  const duration = (until - from) / SAMPLE_RATE;
  if (result.chunks?.length !== 1 || !Array.isArray(chunk.timestamp) || chunk.timestamp.length !== 2 ||
      !chunk.timestamp.every(Number.isFinite)) return null;
  const text = normalizeText(chunk.text);
  const windowStart = from / SAMPLE_RATE + chunk.timestamp[0];
  const windowEnd = from / SAMPLE_RATE + chunk.timestamp[1];
  const focusSeconds = (end - start) / SAMPLE_RATE;
  const characters = [...text.matchAll(/[\p{L}\p{N}]/gu)].length;
  if (!characters || characters > Math.max(2,Math.ceil(focusSeconds * 15)) || compactText(text) !== compactText(recognizedText(result)) ||
      chunk.timestamp[0] < 0 || chunk.timestamp[1] > duration || windowEnd - windowStart > focusSeconds + .26 ||
      Math.min(end / SAMPLE_RATE,windowEnd) - Math.max(start / SAMPLE_RATE,windowStart) < .06) return null;
  return {start:windowStart,end:windowEnd,text,flags:["짧은 발화 · 원음 확인"]};
}

async function recognize(pcm,vad,profile,language,backend,terms,glossaryMode,recovery) {
  const {spans,frames} = vad;
  const blocks = speechBlocks(spans,pcm.length,frames);
  const {model,Tensor,wordTiming,provenance} = await loadSpeechModel(profile,backend);
  if (active) active.provenance = provenance;
  let selected = language;
  if (!selected || selected === "auto") {
    const longest = blocks.reduce((best,block) => block[1] - block[0] > best[1] - best[0] ? block : best,
      blocks[0] ?? [recovery.from,recovery.until]);
    progress("encoding",{progress:0});
    selected = await detectLanguage(model,Tensor,pcm.subarray(...longest));
  }
  const cues = [];
  const promptUsage = [];
  let tokens = 0;
  function blockDecoder(audio,index,completed) {
    const streamer = {
      put() { if (++tokens % 8 === 0) progress("transcribing",{progress:completed,work:tokens}); },
      end() {},
    };
    const options = {task:"transcribe",language:selected,chunk_length_s:25,stride_length_s:4,
      no_repeat_ngram_size:4,max_new_tokens:Math.ceil(audio.length / SAMPLE_RATE * 10 + 20),streamer};
    const decode = async (samples,mode) => {
      progress("encoding",{progress:completed,work:index});
      if (glossaryMode !== "decoder" || !terms.length) return model(samples,{...options,return_timestamps:mode});
      try {
        const result = await decodeWhisperBlock({model,audio:samples,options,terms,timestampMode:mode});
        promptUsage.push(result.promptUsage);
        return result;
      } catch {
        promptUsage.push({mode:"fallback",termsUsed:[],termsOmitted:terms.map(term => term.id)});
        return model(samples,{...options,return_timestamps:mode});
      }
    };
    return {options,decode};
  }
  for (const [index,[start,end]] of blocks.entries()) {
    const audio = pcm.subarray(start,end);
    const completed = Math.round(index / blocks.length * 100);
    const {options,decode} = blockDecoder(audio,index,completed);
    cues.push(...await blockCues(model,audio,options,start / SAMPLE_RATE,spans,wordTiming,decode));
    progress("transcribing",{progress:Math.round((index + 1) / blocks.length * 100),work:tokens});
  }
  let shortSpeechRecovery = "not-needed";
  if (!cues.length && recovery) {
    const audio = pcm.subarray(recovery.from,recovery.until);
    const {decode} = blockDecoder(audio,blocks.length,95);
    const cue = shortResponseCue(await decode(audio,true),recovery);
    shortSpeechRecovery = cue ? "recovered" : "unconfirmed";
    if (cue) cues.push(cue);
  }
  progress("postprocessing",{progress:100});
  return {cues:cues.sort((left,right) => left.start - right.start),provenance:{...provenance,language:selected,promptUsage,shortSpeechRecovery}};
}

async function recheck(pcm,terms,language,profile,backend) {
  const {model,Tensor,provenance} = await loadSpeechModel(profile,backend);
  if (active) active.provenance = provenance;
  progress("encoding",{progress:0});
  const selected = language === "auto" ? await detectLanguage(model,Tensor,pcm) : language;
  let tokens = 0;
  const options = {language:selected,task:"transcribe",no_repeat_ngram_size:4,
    max_new_tokens:Math.ceil(pcm.length / SAMPLE_RATE * 10 + 16),streamer:{
      put() { if (++tokens % 8 === 0) progress("transcribing",{progress:0,work:tokens}); },
      end() {},
    }};
  const result = await decodeWhisperBlock({model,audio:pcm,options,terms,timestampMode:false,tokenBudget:80});
  progress("postprocessing",{progress:100});
  return {candidate:normalizeText(result.text),provenance:{...provenance,language:selected,promptUsage:[result.promptUsage]}};
}

export {blockCues,speechBlocks};

globalThis.self?.addEventListener("message",async ({data}) => {
  const {type,pcm,language,profile,backend,purpose,glossary = [],glossaryMode,jobId,windowId,attemptId} = data || {};
  if (type !== "transcribe" || active) return;
  active = {jobId,windowId,attemptId,stage:"starting"};
  const base = {runtimeVersion:ASR_RUNTIME_VERSION,vadVersion:VAD_VERSION,actualModel:null,modelRevision:null,backend:null,dtype:null,wordTiming:false};
  try {
    if (pcm.length < VAD_STEP * 3 || !pcm.some(value => Math.abs(value) > .00005)) {
      send("result",{status:"no-speech",cues:[],candidate:"",provenance:base});
      return;
    }
    const vad = await detectSpeech(pcm);
    const recovery = purpose === "recheck" ? null : shortSpeechRetry(vad,pcm.length);
    const observed = {speechCoverage:vad.coverage,speechSpans:vad.spans.length,shortSpeechSpans:vad.shortSpans.length,
      rejectedShortSpans:vad.rejectedSpans.length};
    if (!vad.spans.length && !recovery) {
      const uncertain = vad.rejectedSpans.some(span => span.peak >= .78 && span.speechRms >= .004);
      send("result",{status:uncertain ? "uncertain" : "no-speech",cues:[],candidate:"",provenance:{...base,...observed}});
      return;
    }
    const result = purpose === "recheck" ? await recheck(pcm,glossary,language,profile,backend)
      : await recognize(pcm,vad,profile,language,backend,glossary,glossaryMode,recovery);
    send("result",{...result,status:result.cues?.length || result.candidate ? "succeeded" : "uncertain",
      provenance:{...base,...result.provenance,...observed}});
  } catch (error) {
    const stage = active.stage;
    const detail = String(error?.message || error);
    let code, shared;
    if (stage === "detecting-speech") { code = "vad-unavailable"; shared = true; }
    else if (speechBackend === "webgpu" || error?.code === "webgpu-unavailable") code = "webgpu-unavailable";
    else if (/out of memory|cannot allocate|allocation failed/i.test(detail)) { code = "model-memory"; shared = stage !== "transcribing"; }
    else if (stage === "loading-model" && /fetch|network|load.*file|http/i.test(detail)) { code = "asr-download-failed"; shared = true; }
    else if (["loading-model","initializing-model","starting"].includes(stage)) { code = "asr-unavailable"; shared = true; }
    else code = "asr-decode-failed";
    send("failed",{code,stage,shared,provenance:{...base,...active.provenance,
      ...(error?.reasonCodes?.length ? {capabilityReasons:error.reasonCodes} : {})}});
  } finally { active = null; }
});
