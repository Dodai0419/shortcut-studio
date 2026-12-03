const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/";
const MODEL = "Xenova/whisper-tiny";
const MODEL_REVISION = "5332fcc35e32a33b86612b9a57a89be7906102b1";
const MODEL_BYTES = 43_700_000;
const SAMPLE_RATE = 16_000;

let modelPromise;
let detectedLanguage;

function loadModel() {
  if (modelPromise) return modelPromise;
  modelPromise = (async () => {
    const files = new Map();
    self.postMessage({type: "progress", stage: "loading-model", progress: 0});
    const {env, pipeline, Tensor} = await import(`${TRANSFORMERS}transformers.min.js`);
    env.allowLocalModels = false;
    env.useBrowserCache = typeof caches !== "undefined";
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = TRANSFORMERS;

    const model = await pipeline("automatic-speech-recognition", MODEL, {
      revision: MODEL_REVISION,
      device: "wasm",
      dtype: "q8",
      progress_callback(event) {
        if (event.status !== "progress" || !Number.isFinite(event.loaded)) return;
        files.set(event.file, event.loaded);
        const bytes = [...files.values()].reduce((total, value) => total + value, 0);
        self.postMessage({
          type: "progress", stage: "loading-model", file: event.file,
          progress: Math.min(97, Math.floor(bytes / MODEL_BYTES * 97)),
        });
      },
    });
    self.postMessage({type: "progress", stage: "loading-model", progress: 100});
    return {model, Tensor};
  })();
  return modelPromise;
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

function toCues(result, duration) {
  const chunks = Array.isArray(result.chunks) && result.chunks.length
    ? result.chunks : [{timestamp: [0, duration], text: result.text}];
  const cues = [];
  for (const [index, chunk] of chunks.entries()) {
    const text = String(chunk.text || "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const start = Math.max(0, Math.min(duration, chunk.timestamp?.[0] ?? 0));
    const following = chunks[index + 1]?.timestamp?.[0];
    const end = Math.min(duration, chunk.timestamp?.[1] ?? following ?? duration);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end - start < 0.04) continue;
    cues.push({start, end, text});
  }
  return cues.sort((left, right) => left.start - right.start);
}

self.addEventListener("message", async ({data}) => {
  const {type, pcm, language} = data;
  if (type !== "transcribe") return;
  try {
    if (pcm.length < SAMPLE_RATE / 6 || !pcm.some(value => Math.abs(value) > 0.00005)) {
      self.postMessage({type: "result", cues: []});
      return;
    }
    const {model, Tensor} = await loadModel();
    self.postMessage({type: "progress", stage: "transcribing"});
    const selected = language && language !== "auto"
      ? language : (detectedLanguage ??= await detectLanguage(model, Tensor, pcm));
    const result = await model(pcm, {
      task: "transcribe",
      language: selected,
      return_timestamps: true,
      chunk_length_s: 25,
      stride_length_s: 4,
    });
    self.postMessage({type: "result", cues: toCues(result, pcm.length / SAMPLE_RATE)});
  } catch (error) {
    self.postMessage({type: "failed", detail: String(error?.message || error)});
  }
});
