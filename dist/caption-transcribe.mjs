const SAMPLE_RATE = 16_000;
const IDLE_TIMEOUT = 180_000;
const MODEL_ERROR = "음성 인식 모델을 불러오거나 실행할 수 없습니다. 인터넷 연결과 브라우저를 확인해 주세요.";
const VAD_ERROR = "음성 구간 감지 모델을 사용할 수 없어 자막을 만들 수 없습니다. 인터넷 연결과 브라우저를 확인해 주세요.";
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

function readClip(worker, pcm, {language, profile, signal, onProgress}) {
  return new Promise((resolve, reject) => {
    let timeout;
    let stage;
    function finish(handler, value) {
      clearTimeout(timeout);
      worker.removeEventListener("message", message);
      worker.removeEventListener("error", failure);
      signal?.removeEventListener("abort", abort);
      handler(value);
    }
    function setDeadline() {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const code = stage === "detecting-speech" ? "vad-unavailable" : "asr-unavailable";
        finish(reject, new SpeechError(code, "Voice processing stopped reporting progress."));
      }, IDLE_TIMEOUT);
    }
    function message({data}) {
      if (data.type === "result") finish(resolve, data.cues);
      if (data.type === "failed") finish(reject, new SpeechError(data.code, data.detail));
      if (data.type === "progress") {
        stage = data.stage;
        setDeadline();
        onProgress(data);
      }
    }
    function failure(event) {
      event.preventDefault();
      const code = stage === "detecting-speech" ? "vad-unavailable" : "asr-unavailable";
      finish(reject, new SpeechError(code, event.message));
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
      worker.postMessage({type: "transcribe", pcm, language, profile}, [pcm.buffer]);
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

/** Transcribe ordered mono PCM windows and return clip-relative cue and optional aligned word times. */
export async function transcribeClips(clips, {
  onProgress, onWarning, signal, language = "auto", profile = "fast", allowFallback = true,
} = {}) {
  if (signal?.aborted) throw abortReason(signal);
  if (!clips.length) return [];
  if (profile !== "quality" && profile !== "fast") throw new TypeError("지원하는 음성 인식 모델을 선택해 주세요.");
  if (typeof Worker !== "function" || typeof WebAssembly !== "object") {
    throw new Error("이 브라우저에서는 기기 내 음성 인식을 사용할 수 없습니다.");
  }

  let worker = createWorker();
  let activeProfile = profile;
  const result = [];
  try {
    for (const [index, item] of clips.entries()) {
      if (signal?.aborted) throw abortReason(signal);
      const input = typeof item === "function" ? await item() : item;
      const clipIndex = index + 1;
      const clipCount = clips.length;
      const notify = ({stage, progress, file, wordTiming}) => {
        const completion = stage === "transcribing" ? Math.floor((index + (progress ?? 0) / 100) / clipCount * 100) : progress;
        onProgress?.({stage, progress: completion, file, wordTiming, clipIndex, clipCount, profile: activeProfile});
      };
      const read = () => readClip(worker, prepareAudio(input), {language, profile: activeProfile, signal, onProgress: notify});
      let cues;
      try {
        cues = await read();
      } catch (error) {
        if (signal?.aborted || error?.code !== "asr-unavailable" || activeProfile !== "quality" ||
          !allowFallback || (!onWarning && !onProgress)) throw error;
        worker.terminate();
        activeProfile = "fast";
        const warning = {code: "asr-profile-downgrade", message: DOWNGRADE, requestedProfile: profile, profile: activeProfile};
        onWarning?.(warning);
        onProgress?.({...warning, stage: "fallback", progress: 0, clipIndex, clipCount});
        worker = createWorker();
        cues = await read();
      }
      result.push(cues);
      onProgress?.({stage: "transcribing", progress: Math.floor(clipIndex / clipCount * 100), clipIndex, clipCount, profile: activeProfile});
    }
    return result;
  } finally {
    worker.terminate();
  }
}
