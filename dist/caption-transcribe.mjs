const SAMPLE_RATE = 16_000;
const IDLE_TIMEOUT = 180_000;
const MODEL_ERROR = "음성 인식 모델을 불러오거나 실행할 수 없습니다. 인터넷 연결과 브라우저를 확인해 주세요.";

function prepareAudio(input) {
  if (input == null) return new Float32Array();
  const pcm = input instanceof Float32Array ? input : input.pcm;
  const sampleRate = input.sampleRate ?? SAMPLE_RATE;
  if (!(pcm instanceof Float32Array) || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new TypeError("음성 인식에는 샘플 레이트가 있는 단일 채널 PCM이 필요합니다.");
  }
  if (sampleRate === SAMPLE_RATE) return pcm.slice();
  const ratio = sampleRate / SAMPLE_RATE;
  const samples = new Float32Array(Math.floor(pcm.length / ratio));
  for (let i = 0; i < samples.length; i += 1) {
    const position = i * ratio;
    const index = Math.floor(position);
    const mix = position - index;
    samples[i] = pcm[index] + ((pcm[index + 1] ?? pcm[index]) - pcm[index]) * mix;
  }
  return samples;
}

function abortReason(signal) {
  return signal?.reason ?? new DOMException("음성 인식이 취소됐습니다.", "AbortError");
}

function readClip(worker, pcm, language, signal, onProgress) {
  return new Promise((resolve, reject) => {
    let timeout;
    function finish(handler, value) {
      clearTimeout(timeout);
      worker.removeEventListener("message", message);
      worker.removeEventListener("error", failure);
      signal?.removeEventListener("abort", abort);
      handler(value);
    }
    function setDeadline() {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish(reject, new Error(MODEL_ERROR)), IDLE_TIMEOUT);
    }
    function message({data}) {
      if (data.type === "result") finish(resolve, data.cues);
      if (data.type === "failed") finish(reject, new Error(MODEL_ERROR, {cause: data.detail}));
      if (data.type === "progress") {
        setDeadline();
        onProgress(data);
      }
    }
    function failure(event) {
      event.preventDefault();
      finish(reject, new Error(MODEL_ERROR, {cause: event.message}));
    }
    function abort() {
      finish(reject, abortReason(signal));
    }
    if (signal?.aborted) {
      abort();
      return;
    }
    worker.addEventListener("message", message);
    worker.addEventListener("error", failure);
    signal?.addEventListener("abort", abort, {once: true});
    setDeadline();
    try {
      worker.postMessage({type: "transcribe", pcm, language}, [pcm.buffer]);
    } catch (error) {
      finish(reject, new Error(MODEL_ERROR, {cause: error}));
    }
  });
}

/** Transcribe ordered mono PCM windows using one local worker, returning clip-relative seconds. */
export async function transcribeClips(clips, {onProgress = () => {}, signal, language = "auto"} = {}) {
  if (signal?.aborted) throw abortReason(signal);
  if (!clips.length) return [];
  if (typeof Worker !== "function" || typeof WebAssembly !== "object") {
    throw new Error("이 브라우저에서는 기기 내 음성 인식을 사용할 수 없습니다.");
  }

  let worker;
  try {
    worker = new Worker(new URL("./caption-worker.mjs", import.meta.url), {type: "module"});
  } catch (error) {
    throw new Error(MODEL_ERROR, {cause: error});
  }

  const result = [];
  try {
    for (const [index, item] of clips.entries()) {
      if (signal?.aborted) throw abortReason(signal);
      const input = typeof item === "function" ? await item() : item;
      const pcm = prepareAudio(input);
      const clipIndex = index + 1;
      const clipCount = clips.length;
      const cues = await readClip(worker, pcm, language, signal, event => {
        const progress = event.stage === "loading-model" ? event.progress : Math.floor(index / clipCount * 100);
        onProgress({stage: event.stage, progress, file: event.file, clipIndex, clipCount});
      });
      result.push(cues);
      onProgress({stage: "transcribing", progress: Math.floor(clipIndex / clipCount * 100), clipIndex, clipCount});
    }
    return result;
  } finally {
    worker.terminate();
  }
}
