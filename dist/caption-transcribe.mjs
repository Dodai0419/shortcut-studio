import {ASR_RUNTIME_VERSION,ASR_SAMPLE_RATE as SAMPLE_RATE,resolveAsrPlan} from "./asr-profiles.mjs";
import {AsrWindowError,asyncDeadline,runAsrJob} from "./asr-job-controller.mjs";
import {normalizeGlossary} from "./asr-glossary.mjs";
import {inspectAudioWindow} from "./asr-audio.mjs";
import {VAD_VERSION} from "./vad-policy.mjs";

const GPU_WORKER_AUDIO_LIMIT = 105 * SAMPLE_RATE;
const SELECTIVE_AUDIO_LIMIT = 12 * SAMPLE_RATE;
const DEADLINES = {source:120_000,starting:90_000,"detecting-speech":120_000,
  "loading-model":120_000,"initializing-model":180_000,encoding:150_000,
  transcribing:150_000,"gpu-transcribing":70_000,postprocessing:60_000,attempt:900_000,job:3_600_000};
let jobSequence = 0;
export const ASR_EXECUTION_REVISION = "asr-window-v3-3.7.2-silero-r3";

function prepareAudio(input) {
  if (input == null) return new Float32Array();
  const pcm = input instanceof Float32Array ? input : input.pcm;
  const sampleRate = input.sampleRate ?? SAMPLE_RATE;
  if (!(pcm instanceof Float32Array) || !Number.isFinite(sampleRate) || sampleRate <= 0 || pcm.some(value => !Number.isFinite(value))) {
    throw new AsrWindowError("source-audio-unreadable",{stage:"source",retryable:false});
  }
  if (sampleRate === SAMPLE_RATE) return pcm;
  const ratio = sampleRate / SAMPLE_RATE;
  const samples = new Float32Array(Math.floor(pcm.length / ratio));
  for (let index = 0; index < samples.length; index++) {
    const position = index * ratio;
    const left = Math.floor(position);
    samples[index] = pcm[left] + ((pcm[left + 1] ?? pcm[left]) - pcm[left]) * (position - left);
  }
  return samples;
}

function defaultWorker() {
  return new Worker(new URL("./caption-worker.mjs",import.meta.url),{type:"module"});
}

function readAttempt(worker,pcm,request,{signal,deadlines,notify}) {
  return new Promise((resolve,reject) => {
    let stage = "starting", actualBackend = request.backend, progress = -Infinity, idle, ceiling;
    let settled = false;
    function finish(handler,value) {
      if (settled) return;
      settled = true;
      clearTimeout(idle);
      clearTimeout(ceiling);
      worker.removeEventListener("message",message);
      worker.removeEventListener("error",failure);
      signal?.removeEventListener("abort",abort);
      handler(value);
    }
    function stopError() {
      if (stage === "detecting-speech") return new AsrWindowError("vad-unavailable",{stage,shared:true});
      if (stage === "loading-model") return new AsrWindowError("asr-download-timeout",{stage,shared:true});
      if (actualBackend === "webgpu") return new AsrWindowError("webgpu-unavailable",{stage});
      return new AsrWindowError("decode-timeout",{stage});
    }
    function refresh() {
      clearTimeout(idle);
      const phase = stage === "transcribing" && actualBackend === "webgpu" ? "gpu-transcribing" : stage;
      idle = setTimeout(() => finish(reject,stopError()),deadlines[phase] ?? deadlines.starting);
    }
    function message({data}) {
      if (!data || data.jobId !== request.jobId || data.windowId !== request.windowId || data.attemptId !== request.attemptId) return;
      if (data.type === "result") finish(resolve,data);
      if (data.type === "failed") finish(reject,new AsrWindowError(data.code,{stage:data.stage ?? stage,shared:data.shared,provenance:data.provenance}));
      if (data.type !== "progress") return;
      const step = data.loaded ?? data.work ?? data.progress;
      actualBackend = data.backend ?? actualBackend;
      if (data.stage !== stage || (Number.isFinite(step) && step > progress)) {
        progress = Number.isFinite(step) ? step : -Infinity;
        stage = data.stage;
        refresh();
      }
      notify(data);
    }
    function failure(event) {
      event.preventDefault?.();
      finish(reject,new AsrWindowError(actualBackend === "webgpu" ? "webgpu-unavailable" : "asr-unavailable",{stage,shared:stage === "starting"}));
    }
    function abort() { finish(reject,signal.reason ?? new DOMException("음성 인식이 취소됐습니다.","AbortError")); }
    if (signal?.aborted) { abort(); return; }
    worker.addEventListener("message",message);
    worker.addEventListener("error",failure);
    signal?.addEventListener("abort",abort,{once:true});
    refresh();
    ceiling = setTimeout(() => finish(reject,stopError()),deadlines.attempt);
    try { worker.postMessage({type:"transcribe",pcm,...request},[pcm.buffer]); }
    catch { finish(reject,new AsrWindowError("asr-unavailable",{stage,shared:true})); }
  });
}

/** Transcribe independent source windows, returning usable results even if later windows fail. */
export async function transcribeWindows(windows,{
  onProgress,onWarning,onWindow,signal,language = "ko",profile = "quality",backend = "auto",allowFallback = true,
  purpose = "captions",glossary,asrGlossaryMode = "review-only",previousWindows,retryWindowIds,
  workerFactory = defaultWorker,deadlineOverrides = {},jobId = `asr-${Date.now()}-${++jobSequence}`,
} = {}) {
  const plan = resolveAsrPlan({purpose,qualityMode:profile,language,backend,allowFallback});
  const deadlines = {...DEADLINES,...deadlineOverrides};
  const terms = normalizeGlossary(glossary,{maxTerms:purpose === "recheck" ? 12 : 20,maxCharacters:purpose === "recheck" ? 120 : 160});
  const glossaryMode = purpose === "recheck" ? "decoder" : asrGlossaryMode === "decoder" ? "decoder" : "review-only";
  const record = {requestedProfile:profile,requestedModel:plan.requestedModel,requestedBackend:backend,
    runtimeVersion:ASR_RUNTIME_VERSION,vadVersion:VAD_VERSION,language,purpose,glossaryMode};
  let worker, workerBackend, workerSamples = 0, candidateIndex = 0;
  let chosenBackend = plan.candidates[0].backend;
  let fallbackReason, fallbackCapabilityReasons;
  const callerSignal = signal;
  const taskController = new AbortController();
  const cancelTask = () => taskController.abort(callerSignal.reason);
  callerSignal?.addEventListener("abort",cancelTask,{once:true});
  if (callerSignal?.aborted) cancelTask();
  const timer = setTimeout(() => taskController.abort(new DOMException("ASR job deadline reached","TimeoutError")),deadlines.job);
  signal = taskController.signal;

  function stopWorker() {
    worker?.terminate();
    worker = workerBackend = undefined;
    workerSamples = 0;
  }
  function announce(code,message,windowId,spec,clipIndex,clipCount) {
    const warning = {code,message,windowId,requestedProfile:profile,profile:spec.profile,backend:chosenBackend};
    onWarning?.(warning);
    onProgress?.({...warning,stage:"fallback",progress:0,clipIndex,clipCount});
  }

  try {
    return await runAsrJob(windows,{jobId,signal,onWindow,onWarning,previousWindows,retryWindowIds,baseProvenance:record,
      async execute(window,{index,count}) {
        const clipIndex = index + 1, clipCount = count;
        if (workerFactory === defaultWorker && (typeof Worker !== "function" || typeof WebAssembly !== "object")) {
          throw new AsrWindowError("runtime-unavailable",{stage:"starting",shared:true,retryable:false,provenance:record});
        }
        let pcm, audioDiagnostics;
        const audioReadStart = performance.now();
        try {
          const input = await asyncDeadline(() => window.read(signal),{signal,timeout:deadlines.source,
            timeoutError:new AsrWindowError("source-audio-unreadable",{stage:"source"})});
          pcm = prepareAudio(input);
          audioDiagnostics = inspectAudioWindow({channels:input?.channels ?? [pcm],
            sampleRate:input?.channels ? input.diagnosticSampleRate ?? input.sampleRate ?? SAMPLE_RATE : SAMPLE_RATE,sourceStart:window.start});
        } catch (failure) {
          if (signal?.aborted || failure?.name === "AbortError") throw failure;
          throw new AsrWindowError("source-audio-unreadable",{stage:"source",retryable:failure?.retryable,provenance:record});
        }
        const audioReadMs = Math.round(performance.now() - audioReadStart);
        if (["recheck","refinement"].includes(purpose) && pcm.length > SELECTIVE_AUDIO_LIMIT) {
          throw new AsrWindowError("source-audio-unreadable",{stage:"source",retryable:false});
        }
        const attempts = [];
        let downloadRetries = 0;
        for (;;) {
          signal?.throwIfAborted();
          const spec = plan.candidates[candidateIndex];
          const attemptId = `${jobId}:${window.id}:${attempts.length + 1}`;
          const attemptStart = performance.now();
          const metadata = {...record,attemptId,plannedProfile:spec.profile,plannedModel:spec.id,plannedModelRevision:spec.revision,
            plannedBackend:chosenBackend,pcmSamples:pcm.length,inputSampleRate:SAMPLE_RATE,audioReadMs,audioDiagnostics,fallbackReason,fallbackCapabilityReasons};
          let currentStage = "starting", observedModel;
          let phaseStart = attemptStart;
          const phases = new Map();
          function endPhase(now) {
            phases.set(currentStage,(phases.get(currentStage) ?? 0) + now - phaseStart);
            phaseStart = now;
          }
          function elapsed() {
            const end = performance.now();
            endPhase(end);
            return {durationMs:Math.round(end - attemptStart),stageMs:Object.fromEntries([...phases].map(([stage,ms]) => [stage,Math.round(ms)]))};
          }
          const notify = data => {
            if (data.stage !== currentStage && typeof data.stage === "string") {
              endPhase(performance.now());
              currentStage = data.stage;
            }
            observedModel = data.provenance ?? observedModel;
            workerBackend = data.backend ?? workerBackend;
            const amount = data.progress ?? 0;
            const progress = data.stage === "transcribing" ? Math.floor((index + amount / 100) / clipCount * 100) : data.progress;
            onProgress?.({...data,progress,clipIndex,clipCount,windowId:window.id,profile:spec.profile});
          };
          try {
            if (workerBackend === "webgpu" && workerSamples + pcm.length > GPU_WORKER_AUDIO_LIMIT) stopWorker();
            try { worker ||= workerFactory(); }
            catch { throw new AsrWindowError("asr-unavailable",{stage:"starting",shared:true}); }
            const response = await readAttempt(worker,pcm.slice(),{
              jobId,windowId:window.id,attemptId,language,profile:spec.profile,backend:chosenBackend,purpose,
              glossary:glossaryMode === "decoder" ? terms : [],glossaryMode,
            },{signal,deadlines,notify});
            signal?.throwIfAborted();
            const actual = response.provenance || {};
            workerBackend = actual.backend ?? workerBackend;
            if (workerBackend === "webgpu") workerSamples += pcm.length;
            attempts.push({attemptId,status:"completed",backend:actual.backend,profile:spec.profile,...elapsed()});
            onProgress?.({stage:"transcribing",progress:Math.floor(clipIndex / clipCount * 100),clipIndex,clipCount,windowId:window.id,profile:spec.profile});
            return {status:response.status || (response.cues?.length || response.candidate ? "succeeded" : "no-speech"),
              cues:response.cues || [],candidate:response.candidate,
              provenance:{...metadata,...actual,attempts,attemptCount:attempts.length}};
          } catch (error) {
            const attemptedBackend = workerBackend || (error?.code === "webgpu-unavailable" ? "webgpu" : chosenBackend);
            stopWorker();
            if (signal?.aborted || error?.name === "AbortError") {
              const timedOut = signal.reason?.name === "TimeoutError";
              attempts.push({attemptId,status:timedOut ? "failed" : "cancelled",stage:currentStage,backend:attemptedBackend,
                profile:spec.profile,...elapsed()});
              throw new AsrWindowError(timedOut ? "job-timeout" : "asr-decode-failed",{stage:currentStage,
                provenance:{...metadata,...observedModel,attempts,attemptCount:attempts.length}});
            }
            const code = error?.code || "asr-decode-failed";
            const capabilityReasons = error?.provenance?.capabilityReasons;
            attempts.push({attemptId,status:"failed",code,stage:error?.stage,backend:attemptedBackend,profile:spec.profile,
              ...(capabilityReasons?.length ? {capabilityReasons} : {}),...elapsed()});
            if (code === "webgpu-unavailable" && chosenBackend !== "wasm") {
              chosenBackend = "wasm";
              fallbackReason = code;
              fallbackCapabilityReasons = capabilityReasons;
              announce("asr-backend-fallback","같은 음성 모델을 CPU에서 이어서 실행해요.",window.id,spec,clipIndex,clipCount);
            } else if (["asr-download-failed","asr-download-timeout"].includes(code) && downloadRetries < 1) {
              downloadRetries++;
              announce("asr-download-retry","같은 음성 모델의 다운로드를 한 번 더 시도해요.",window.id,spec,clipIndex,clipCount);
            } else if (["asr-unavailable","model-memory","asr-download-failed","asr-download-timeout"].includes(code) && candidateIndex + 1 < plan.candidates.length) {
              candidateIndex++;
              chosenBackend = plan.candidates[candidateIndex].backend;
              fallbackReason = code;
              downloadRetries = 0;
              announce("asr-profile-downgrade","Whisper Base를 실행할 수 없어 빠른 Whisper Tiny로 전환해요.",window.id,plan.candidates[candidateIndex],clipIndex,clipCount);
            } else throw new AsrWindowError(code,{stage:error?.stage,shared:error?.shared,retryable:error?.retryable,
              provenance:{...metadata,...error?.provenance,attempts,attemptCount:attempts.length}});
          }
        }
      },
    });
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener("abort",cancelTask);
    stopWorker();
  }
}

/** Compatibility wrapper for independently embedded callers. */
export async function transcribeClips(clips,options) {
  const report = await transcribeWindows(clips,options);
  if (report.status === "cancelled") throw options?.signal?.reason ?? new DOMException("음성 인식이 취소됐습니다.","AbortError");
  if (report.status === "failed") throw new AsrWindowError(report.windows.find(item => item.error)?.error.code || "asr-unavailable");
  return report.windows.map(item => item.cues);
}

/** Re-listen without modifying original cues or claiming word timing. */
export async function recheckCaptionAudio(audio,{glossary,language = "ko",profile = "quality",...options} = {}) {
  if (!Array.isArray(glossary)) throw new TypeError("다시 들을 용어를 배열로 입력해 주세요.");
  if (!normalizeGlossary(glossary,{maxTerms:12,maxCharacters:120}).length) throw new TypeError("다시 들을 용어를 한 개 이상 입력해 주세요.");
  const report = await transcribeWindows([audio],{...options,language,profile,purpose:"recheck",allowFallback:false,glossary});
  if (report.status === "cancelled") throw options.signal?.reason ?? new DOMException("음성 인식이 취소됐습니다.","AbortError");
  if (report.status === "failed") throw new AsrWindowError(report.windows[0]?.error?.code || "asr-unavailable");
  return report.windows[0]?.candidate || "";
}

/** Produce a timed second opinion for one short window. Callers decide whether to apply it. */
export async function refineCaptionAudio(audio,{profile = "precise",...options} = {}) {
  const report = await transcribeWindows([audio],{...options,profile,purpose:"refinement",allowFallback:false});
  return report.windows[0];
}
