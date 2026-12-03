const SAMPLE_RATE = 16_000;
const IDLE_TIMEOUT = 180_000;
const GPU_DECODE_IDLE_TIMEOUT = 45_000;
const GPU_WORKER_AUDIO_LIMIT = 105 * SAMPLE_RATE;
const RECHECK_AUDIO_LIMIT = 12 * SAMPLE_RATE;
const MODEL_ERROR = "음성 인식 모델을 불러오거나 실행할 수 없습니다. 인터넷 연결과 브라우저를 확인해 주세요.";
const VAD_ERROR = "음성 구간 감지 모델을 사용할 수 없어 자막을 만들 수 없습니다. 인터넷 연결과 브라우저를 확인해 주세요.";
const WEBGPU_FALLBACK = "그래픽 가속을 사용할 수 없어 Whisper Base를 CPU에서 계속 실행합니다.";
const PRECISE_DOWNGRADE = "Whisper Small을 실행할 수 없어 표준 인식 모델(Whisper Base)로 전환했습니다.";
const DOWNGRADE = "Whisper Base를 실행할 수 없어 빠른 인식 모델(Whisper Tiny)로 전환했습니다. 일부 한국어 표현의 인식 정확도가 낮아질 수 있습니다.";

class SpeechError extends Error {
  constructor(code, cause) {
    super(code === "vad-unavailable" ? VAD_ERROR : MODEL_ERROR, {cause});
    this.code = code;
  }
}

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

function readClip(worker, pcm, {language, profile, backend, glossary, signal, onProgress}) {
  return new Promise((resolve, reject) => {
    let timeout;
    let stage;
    let attemptedBackend;
    function finish(handler, value) {
      clearTimeout(timeout);
      worker.removeEventListener("message", message);
      worker.removeEventListener("error", failure);
      signal?.removeEventListener("abort", abort);
      handler(value);
    }
    function setDeadline() {
      clearTimeout(timeout);
      const limit = attemptedBackend === "webgpu" && stage === "transcribing" ? GPU_DECODE_IDLE_TIMEOUT : IDLE_TIMEOUT;
      timeout = setTimeout(() => {
        finish(reject, new SpeechError(interruptionCode(), "Voice processing stopped reporting progress."));
      }, limit);
    }
    function interruptionCode() {
      if (stage === "detecting-speech") return "vad-unavailable";
      return attemptedBackend === "webgpu" ? "webgpu-unavailable" : "asr-unavailable";
    }
    function message({data}) {
      if (data.type === "result") finish(resolve, data.cues ?? data.candidate);
      if (data.type === "failed") finish(reject, new SpeechError(data.code, data.detail));
      if (data.type === "progress") {
        stage = data.stage;
        attemptedBackend = data.backend ?? attemptedBackend;
        setDeadline();
        onProgress(data);
      }
    }
    function failure(event) {
      event.preventDefault();
      finish(reject, new SpeechError(interruptionCode(), event.message));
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
      worker.postMessage({type: "transcribe", pcm, language, profile, backend, glossary}, [pcm.buffer]);
    } catch (error) {
      finish(reject, new SpeechError("asr-unavailable", error));
    }
  });
}

function createWorker() {
  try {
    return new Worker(new URL("./caption-worker.mjs", import.meta.url), {type: "module"});
  } catch (error) {
    throw new SpeechError("asr-unavailable", error);
  }
}

async function processSpeechWindows(clips, {
  onProgress, onWarning, signal, language = "ko", profile = "quality", backend = "auto", allowFallback = true,
} = {}, glossary) {
  if (signal?.aborted) throw abortReason(signal);
  if (!clips.length) return [];
  if (!["precise", "quality", "fast"].includes(profile)) throw new TypeError("지원하는 음성 인식 모델을 선택해 주세요.");
  if (!["auto", "wasm", "webgpu"].includes(backend)) throw new TypeError("지원하는 음성 인식 처리 방식을 선택해 주세요.");
  if (typeof Worker !== "function" || typeof WebAssembly !== "object") {
    throw new Error("이 브라우저에서는 기기 내 음성 인식을 사용할 수 없습니다.");
  }

  let worker = createWorker();
  let activeProfile = profile;
  let activeBackend = backend;
  let workerBackend;
  let workerSamples = 0;
  function resetWorker() {
    worker.terminate();
    worker = createWorker();
    workerBackend = undefined;
    workerSamples = 0;
  }
  const result = [];
  try {
    for (const [index, item] of clips.entries()) {
      if (signal?.aborted) throw abortReason(signal);
      const input = typeof item === "function" ? await item() : item;
      const clipIndex = index + 1;
      const clipCount = clips.length;
      const notify = ({stage, progress, file, wordTiming, backend: preferredDevice}) => {
        workerBackend = preferredDevice ?? workerBackend;
        const completion = stage === "transcribing" ? Math.floor((index + (progress ?? 0) / 100) / clipCount * 100) : progress;
        onProgress?.({stage, progress: completion, file, wordTiming, clipIndex, clipCount, profile: activeProfile, backend: preferredDevice});
      };
      const read = async () => {
        const pcm = prepareAudio(input);
        const samples = pcm.length;
        if (glossary && samples > RECHECK_AUDIO_LIMIT) throw new RangeError("다시 듣기는 한 번에 12초 이하의 구간을 선택해 주세요.");
        if (workerBackend === "webgpu" && workerSamples + samples > GPU_WORKER_AUDIO_LIMIT) resetWorker();
        const cues = await readClip(worker, pcm, {
          language, profile: activeProfile, backend: activeBackend, glossary, signal, onProgress: notify,
        });
        if (workerBackend === "webgpu") workerSamples += samples;
        return cues;
      };
      const announce = warning => {
        onWarning?.(warning);
        onProgress?.({...warning, stage: "fallback", progress: 0, clipIndex, clipCount});
      };
      let cues;
      while (true) {
        try {
          cues = await read();
          break;
        } catch (error) {
          if (signal?.aborted) throw error;
          if (error?.code === "webgpu-unavailable" && activeBackend !== "wasm") {
            activeBackend = "wasm";
            announce({code: "asr-backend-fallback", message: WEBGPU_FALLBACK, profile: activeProfile, backend: activeBackend});
          } else if (error?.code === "asr-unavailable" && activeProfile !== "fast" && allowFallback && (onWarning || onProgress)) {
            const isPrecise = activeProfile === "precise";
            activeProfile = isPrecise ? "quality" : "fast";
            activeBackend = "wasm";
            announce({code: "asr-profile-downgrade", message: isPrecise ? PRECISE_DOWNGRADE : DOWNGRADE,
              requestedProfile: profile, profile: activeProfile, backend: activeBackend});
          } else {
            throw error;
          }
          resetWorker();
        }
      }
      result.push(cues);
      onProgress?.({stage: "transcribing", progress: Math.floor(clipIndex / clipCount * 100), clipIndex, clipCount, profile: activeProfile});
    }
    return result;
  } finally {
    worker.terminate();
  }
}

/** Transcribe ordered mono PCM windows and return clip-relative cue and optional aligned word times. */
export function transcribeClips(clips, options) {
  return processSpeechWindows(clips, options);
}

/** Re-listen to one short PCM window with user-supplied terms. The returned candidate has no timings. */
export async function recheckCaptionAudio(audio, {glossary, language = "ko", ...options} = {}) {
  if (!Array.isArray(glossary)) throw new TypeError("다시 들을 용어를 배열로 입력해 주세요.");
  const terms = [...new Set(glossary.filter(term => typeof term === "string")
    .map(term => term.normalize("NFC").replace(/\s+/gu, " ").trim()).filter(term => /[\p{L}\p{N}]/u.test(term)))];
  if (!terms.length) throw new TypeError("다시 들을 용어를 한 개 이상 입력해 주세요.");
  if (terms.length > 12 || terms.join("").length > 120) throw new RangeError("용어는 12개와 총 120자까지 입력할 수 있습니다.");
  const [candidate] = await processSpeechWindows([audio], {...options, language, profile: "quality", allowFallback: false}, terms);
  return candidate;
}
