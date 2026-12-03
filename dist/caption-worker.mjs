const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/";
const ONNX_RUNTIME = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0-dev.20250409-89f8206ba4/dist/ort.webgpu.min.mjs";
const SILERO = "https://cdn.jsdelivr.net/gh/snakers4/silero-vad@63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01/src/silero_vad/data/silero_vad.onnx";
const PROFILES = {
  precise: {id: "Xenova/whisper-small", revision: "2d67713f236afa48a18992566e7647f6ca848e13", bytes: 251_500_000},
  quality: {id: "Xenova/whisper-base", revision: "64da57285918e20ea79ea5c88eed7197933abaa8", bytes: 79_800_000},
  fast: {id: "Xenova/whisper-tiny", revision: "5332fcc35e32a33b86612b9a57a89be7906102b1", bytes: 43_700_000},
};
const GPU_DTYPE = {encoder_model: "fp32", decoder_model_merged: "q4"};
const GPU_BYTES = 209_500_000;
const SAMPLE_RATE = 16_000;
const VAD_STEP = 512;
const VAD_CONTEXT = 64;
const VAD_END_GAP = .24 * SAMPLE_RATE;
const VAD_MIN_CONFIDENT = .256 * SAMPLE_RATE;
const SPEECH_BLOCK_LIMIT = 24 * SAMPLE_RATE;

let vadPromise;
let speechModelPromise;
let speechBackend = "wasm";

function progress(stage, fields = {}) {
  self.postMessage({type: "progress", stage, ...fields});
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

async function detectSpeech(pcm) {
  progress("detecting-speech", {progress: 0});
  const {session, Tensor} = await loadVAD();
  const frame = new Float32Array(VAD_CONTEXT + VAD_STEP);
  const input = new Tensor("float32", frame, [1, frame.length]);
  const sr = new Tensor("int64", BigInt64Array.of(BigInt(SAMPLE_RATE)), []);
  let state = new Tensor("float32", new Float32Array(256), [2, 1, 128]);
  const spans = [];
  let start = -1;
  let lastSpeech = 0;
  let confident = 0;

  function closeSpan() {
    if (start >= 0 && confident >= VAD_MIN_CONFIDENT) spans.push([start, lastSpeech]);
    start = -1;
    confident = 0;
  }

  try {
    for (let offset = 0; offset < pcm.length; offset += VAD_STEP) {
      const end = Math.min(pcm.length, offset + VAD_STEP);
      frame.copyWithin(0, VAD_STEP);
      frame.fill(0, VAD_CONTEXT);
      frame.set(pcm.subarray(offset, end), VAD_CONTEXT);
      const {output, stateN} = await session.run({input, sr, state});
      state.dispose();
      state = stateN;
      const probability = output.data[0];
      output.dispose();
      if (probability >= .58) {
        if (start < 0) start = offset;
        confident += end - offset;
        lastSpeech = end;
      } else if (start >= 0 && probability >= .35) {
        lastSpeech = end;
      } else if (start >= 0 && end - lastSpeech >= VAD_END_GAP) {
        closeSpan();
      }
      if (offset && offset % (VAD_STEP * 96) === 0) {
        progress("detecting-speech", {progress: Math.floor(offset / pcm.length * 100)});
      }
    }
    closeSpan();
    progress("detecting-speech", {progress: 100});
    return spans;
  } finally {
    state.dispose();
    input.dispose();
    sr.dispose();
  }
}

function speechBlocks(spans, length) {
  const blocks = [];
  for (const [start, end] of spans) {
    const paddedStart = Math.max(0, start - .16 * SAMPLE_RATE);
    const paddedEnd = Math.min(length, end + .20 * SAMPLE_RATE);
    const previous = blocks.at(-1);
    if (previous && paddedStart - previous[1] <= 1.5 * SAMPLE_RATE && paddedEnd - previous[0] <= SPEECH_BLOCK_LIMIT) {
      previous[1] = paddedEnd;
      continue;
    }
    // Split long passages only between detected speech spans. Shared padding must
    // not transcribe the same audio twice when two neighboring blocks meet.
    if (previous && paddedStart < previous[1]) {
      const boundary = Math.round((paddedStart + previous[1]) / 2);
      previous[1] = boundary;
      blocks.push([boundary, paddedEnd]);
    } else {
      blocks.push([paddedStart, paddedEnd]);
    }
  }
  return blocks;
}

async function selectBackend(profile, preference) {
  if (profile !== "quality" || preference === "wasm") return "wasm";
  const gpu = self.navigator?.gpu;
  if (!gpu) return "wasm";
  let adapter;
  try {
    adapter = await gpu.requestAdapter({powerPreference: "high-performance"});
  } catch {
    return "wasm";
  }
  if (!adapter) return "wasm";
  const info = adapter.info;
  const software = adapter.isFallbackAdapter || info?.isFallbackAdapter ||
    /swiftshader|llvmpipe|software/i.test([info?.architecture, info?.device, info?.description].join(" "));
  if (preference === "auto" && (software || adapter.limits.maxStorageBufferBindingSize < 64 * 1024 * 1024)) return "wasm";
  return "webgpu";
}

function loadSpeechModel(profile, backendPreference) {
  speechModelPromise ??= (async () => {
    const {id, revision, bytes} = PROFILES[profile];
    progress("loading-model", {progress: 0});
    speechBackend = await selectBackend(profile, backendPreference);
    if (profile === "quality" && backendPreference === "webgpu" && speechBackend !== "webgpu") {
      const error = new Error("A WebGPU adapter is not available.");
      error.code = "webgpu-unavailable";
      throw error;
    }
    const files = new Map();
    progress("loading-model", {progress: 0, backend: speechBackend});
    const {env, pipeline, Tensor} = await import(`${TRANSFORMERS}transformers.min.js`);
    env.allowLocalModels = false;
    env.useBrowserCache = typeof caches !== "undefined";
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = TRANSFORMERS;
    const total = speechBackend === "webgpu" ? GPU_BYTES : bytes;
    const model = await pipeline("automatic-speech-recognition", id, {
      revision,
      device: speechBackend,
      dtype: speechBackend === "webgpu" ? GPU_DTYPE : "q8",
      progress_callback(event) {
        if (event.status !== "progress" || !Number.isFinite(event.loaded)) return;
        files.set(event.file, event.loaded);
        const loaded = [...files.values()].reduce((total, value) => total + value, 0);
        progress("loading-model", {
          file: event.file, backend: speechBackend, progress: Math.min(97, Math.floor(loaded / total * 97)),
        });
      },
    });
    const outputNames = model.model.sessions.decoder_model_merged.outputNames;
    const wordTiming = profile !== "fast" && outputNames.some(name => name.startsWith("cross_attentions."));
    progress("loading-model", {progress: 100, wordTiming, backend: speechBackend});
    return {model, Tensor, wordTiming};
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

async function blockCues(model, audio, options, offset, spans, wordTiming) {
  const duration = audio.length / SAMPLE_RATE;
  const result = await model(audio, {...options, return_timestamps: wordTiming ? "word" : true});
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
    const segmented = await model(audio, {...options, return_timestamps: true});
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

async function recognize(pcm, spans, profile, language, backend) {
  const blocks = speechBlocks(spans, pcm.length);
  const {model, Tensor, wordTiming} = await loadSpeechModel(profile, backend);
  progress("transcribing", {progress: 0});
  let selected = language;
  if (!selected || selected === "auto") {
    const longest = blocks.reduce((best, block) => block[1] - block[0] > best[1] - best[0] ? block : best);
    selected = await detectLanguage(model, Tensor, pcm.subarray(...longest));
  }
  const cues = [];
  for (const [index, [start, end]] of blocks.entries()) {
    const audio = pcm.subarray(start, end);
    const completed = Math.round(index / blocks.length * 100);
    let tokens = 0;
    const streamer = {
      put() {
        if (++tokens % 16 === 0) progress("transcribing", {progress: completed});
      },
      end() {},
    };
    const options = {
      task: "transcribe", language: selected, chunk_length_s: 25, stride_length_s: 4,
      no_repeat_ngram_size: 4, max_new_tokens: Math.ceil(Math.min(25, audio.length / SAMPLE_RATE) * 10 + 20),
      streamer,
    };
    cues.push(...await blockCues(model, audio, options, start / SAMPLE_RATE, spans, wordTiming));
    progress("transcribing", {progress: Math.round((index + 1) / blocks.length * 100)});
  }
  return cues.sort((left, right) => left.start - right.start);
}

async function recheck(pcm, glossary, language, backend) {
  const {model, Tensor} = await loadSpeechModel("quality", backend);
  progress("transcribing", {progress: 0});
  const config = model.model.configs.generation_config;
  const selected = language === "auto" ? await detectLanguage(model, Tensor, pcm) : language;
  const languageId = config.lang_to_id[`<|${selected}|>`];
  if (!Number.isInteger(languageId)) throw new Error("지원하는 음성 언어를 선택해 주세요.");
  const tokenizer = model.tokenizer;
  const special = new Set(tokenizer.all_special_ids);
  const tokenize = value => tokenizer.encode(value, {add_special_tokens: false});
  const terms = tokenize(" " + glossary.join(", ")).filter(id => !special.has(id)).slice(0, 80);
  const prefix = [
    ...tokenize("<|startofprev|>"), ...terms, config.decoder_start_token_id,
    languageId, config.task_to_id.transcribe, config.no_timestamps_token_id,
  ];
  const {input_features: features} = await model.processor(pcm);
  let output;
  let tokens = 0;
  try {
    output = await model.model.generate({
      inputs: features, decoder_input_ids: prefix, language: selected, task: "transcribe",
      return_timestamps: false, no_repeat_ngram_size: 4, max_new_tokens: Math.ceil(pcm.length / SAMPLE_RATE * 10 + 16),
      streamer: {
        put() { if (++tokens % 16 === 0) progress("transcribing", {progress: 0}); },
        end() {},
      },
    });
    const text = tokenizer.decode(output.tolist()[0].slice(prefix.length), {skip_special_tokens: true});
    progress("transcribing", {progress: 100});
    return normalizeText(text);
  } finally {
    features.dispose();
    output?.dispose();
  }
}

self.addEventListener("message", async ({data}) => {
  const {type, pcm, language, profile, backend, glossary} = data;
  if (type !== "transcribe") return;
  let code = "vad-unavailable";
  try {
    if (pcm.length < SAMPLE_RATE / 6 || !pcm.some(value => Math.abs(value) > .00005)) {
      self.postMessage(glossary ? {type: "result", candidate: ""} : {type: "result", cues: []});
      return;
    }
    const spans = await detectSpeech(pcm);
    code = "asr-unavailable";
    if (glossary) {
      const candidate = spans.length ? await recheck(pcm, glossary, language, backend) : "";
      self.postMessage({type: "result", candidate});
      return;
    }
    const cues = spans.length ? await recognize(pcm, spans, profile, language, backend) : [];
    self.postMessage({type: "result", cues});
  } catch (error) {
    if (code === "asr-unavailable" && (error?.code === "webgpu-unavailable" || speechBackend === "webgpu")) {
      code = "webgpu-unavailable";
    }
    self.postMessage({type: "failed", code, detail: String(error?.message || error)});
  }
});
