const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/";
const ONNX_RUNTIME = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0-dev.20250409-89f8206ba4/dist/ort.webgpu.min.mjs";
const MODEL_NAME = "caption-context-lassl-v1";
const MODEL_ROOT = new URL("/assets/models/", self.location.origin);
const MAX_PAIRS = 8;
const MAX_CONTEXT_LENGTH = 720;
const MAX_SEQUENCE_LENGTH = 160;
const MAX_CHANGED_TOKENS = 8;

function changedTokenSpans(before, after) {
  const sharedLength = Math.min(before.length, after.length);
  let first = 0;
  while (first < sharedLength && before[first] === after[first]) first++;
  let sharedSuffix = 0;
  while (sharedSuffix < sharedLength - first &&
    before[before.length - 1 - sharedSuffix] === after[after.length - 1 - sharedSuffix]) {
    sharedSuffix++;
  }
  return [before.length - sharedSuffix, after.length - sharedSuffix].map(end =>
    Array.from({ length: end - first }, (_, index) => first + index));
}

async function scoreTokens(ids, span, maskToken, model, Tensor) {
  const width = ids.length;
  const tokens = new BigInt64Array(width * span.length);
  const unmasked = BigInt64Array.from(ids, id => BigInt(id));
  for (const [row, position] of span.entries()) {
    tokens.set(unmasked, row * width);
    tokens[row * width + position] = BigInt(maskToken);
  }
  const dimensions = [span.length, width];
  const { log_prob: scores } = await model.run({
    input_ids: new Tensor("int64", tokens, dimensions),
    attention_mask: new Tensor("int64", new BigInt64Array(tokens.length).fill(1n), dimensions),
    positions: new Tensor("int64", BigInt64Array.from(span, position => BigInt(position)), [span.length]),
    targets: new Tensor("int64", BigInt64Array.from(span, position => BigInt(ids[position])), [span.length]),
  });
  return scores.data.reduce((sum, value) => sum + value, 0) / span.length;
}

let resources;
let session;

async function prepare() {
  const [ort, { AutoTokenizer, env }] = await Promise.all([
    import(ONNX_RUNTIME),
    import(TRANSFORMERS + "transformers.min.js"),
  ]);

  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = TRANSFORMERS;
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = MODEL_ROOT.href;

  const tokenizer = await AutoTokenizer.from_pretrained(MODEL_NAME, { local_files_only: true });
  if (!Number.isInteger(tokenizer.mask_token_id)) throw new Error("Unusable tokenizer");
  return {ort,tokenizer};
}

async function scorePairs(pairs) {
  if (!Array.isArray(pairs) || !pairs.length || pairs.length > MAX_PAIRS) return null;
  const {ort,tokenizer} = await (resources ??= prepare());

  const eligible = pairs.map(pair => {
    if (!pair || !["before", "after"].every(key => typeof pair[key] === "string" &&
      pair[key].length && pair[key].length <= MAX_CONTEXT_LENGTH)) return null;

    const sentences = [pair.before, pair.after].map(value => value.replace(/\s+/gu, " ").trim());
    if (sentences.some(value => !value)) return null;
    const ids = sentences.map(value => tokenizer.encode(value));
    if (ids.some(tokens => tokens.length > MAX_SEQUENCE_LENGTH || !tokens.every(Number.isInteger))) return null;

    const spans = changedTokenSpans(...ids);
    if (spans.some((span, index) => !span.length || span.length > MAX_CHANGED_TOKENS ||
      span.some(position => ids[index][position] === tokenizer.unk_token_id))) return null;
    return { ids, spans };
  });
  if (!eligible.some(Boolean)) return eligible;

  const model = await (session ??= ort.InferenceSession.create(new URL(MODEL_NAME + "/model.onnx", MODEL_ROOT).href, {
    executionProviders: ["wasm"],
  }));
  const scores = [];
  for (const pair of eligible) {
    if (!pair) {
      scores.push(null);
      continue;
    }
    const before = await scoreTokens(pair.ids[0], pair.spans[0], tokenizer.mask_token_id, model, ort.Tensor);
    const after = await scoreTokens(pair.ids[1], pair.spans[1], tokenizer.mask_token_id, model, ort.Tensor);
    scores.push({ before, after });
  }
  return scores;
}

self.addEventListener("message", async ({data}) => {
  if (!data?.requestId) return;
  try {
    self.postMessage({requestId:data.requestId,scores:await scorePairs(data.pairs)});
  } catch {
    self.postMessage({requestId:data.requestId,scores:null});
  }
});
