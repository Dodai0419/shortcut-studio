const finished = new Set(["succeeded","no-speech"]);
export const ASR_ERROR_MESSAGES = {
  "vad-unavailable":"음성 구간 감지 모델을 실행하지 못했어요.",
  "asr-download-failed":"음성 인식 모델을 내려받지 못했어요. 연결을 확인해 주세요.",
  "asr-download-timeout":"음성 인식 모델 다운로드가 멈췄어요.",
  "asr-unavailable":"음성 인식 모델을 불러오거나 실행할 수 없어요.",
  "webgpu-unavailable":"이 기기에서 그래픽 가속 음성 인식을 실행하지 못했어요.",
  "model-memory":"이 기기에는 선택한 음성 모델을 실행할 메모리가 부족해요.",
  "decode-timeout":"이 구간의 음성 인식 시간 제한을 넘겼어요.",
  "job-timeout":"전체 음성 인식 시간이 제한을 넘겼어요. 완료한 결과를 제외하고 다시 시도할 수 있어요.",
  "source-audio-unreadable":"이 구간의 원본 음성을 읽지 못했어요.",
  "asr-decode-failed":"이 구간의 음성을 인식하지 못했어요.",
  "runtime-unavailable":"이 브라우저에서는 기기 내 음성 인식을 사용할 수 없어요.",
};

export class AsrWindowError extends Error {
  constructor(code, {stage, shared = false, retryable = true, provenance} = {}) {
    super(ASR_ERROR_MESSAGES[code] || ASR_ERROR_MESSAGES["asr-decode-failed"]);
    this.name = "AsrWindowError";
    this.code = code;
    this.stage = stage;
    this.shared = shared;
    this.retryable = retryable;
    this.provenance = provenance;
  }
}

export function asyncDeadline(run,{signal,timeout,timeoutError} = {}) {
  return new Promise((resolve,reject) => {
    let timer;
    function finish(handler,value) {
      clearTimeout(timer);
      signal?.removeEventListener("abort",abort);
      handler(value);
    }
    function abort() { finish(reject,signal.reason ?? new DOMException("음성 인식이 취소됐습니다.","AbortError")); }
    if (signal?.aborted) { abort(); return; }
    signal?.addEventListener("abort",abort,{once:true});
    if (timeout) timer = setTimeout(() => finish(reject,timeoutError),timeout);
    Promise.resolve().then(run).then(value => finish(resolve,value),error => finish(reject,error));
  });
}

function descriptor(item,index) {
  if (typeof item === "function" || !item || !Object.hasOwn(item,"id")) {
    return {id:`window-${index + 1}`,read:typeof item === "function" ? item : () => item};
  }
  const {id,start,end} = item;
  if (typeof id !== "string" || !id) throw new TypeError("음성 구간에 고유 ID가 필요합니다.");
  return {id,start,end,read:typeof item.read === "function" ? item.read : () => item.pcm === undefined ? null : item};
}

export async function runAsrJob(inputs,{jobId,signal,execute,onWindow,onWarning,previousWindows = [],retryWindowIds,baseProvenance} = {}) {
  const windows = inputs.map(descriptor);
  if (new Set(windows.map(({id}) => id)).size !== windows.length) throw new TypeError("음성 구간 ID가 중복됐어요.");
  const previous = new Map(previousWindows.map(item => [item.id,item]));
  const retry = retryWindowIds === undefined ? null : new Set(retryWindowIds);
  const outcomes = [];
  let blocked;
  const timedOut = () => signal?.reason?.name === "TimeoutError";
  const timeout = {code:"job-timeout",message:ASR_ERROR_MESSAGES["job-timeout"],retryable:true};
  for (const [index,window] of windows.entries()) {
    const candidate = previous.get(window.id);
    const existing = candidate && (window.start === undefined || candidate.start === window.start) &&
      (window.end === undefined || candidate.end === window.end) ? candidate : undefined;
    if (existing && (finished.has(existing.status) || (retry && !retry.has(window.id)))) { outcomes.push(existing); continue; }
    const base = {id:window.id,start:window.start,end:window.end,cues:[],provenance:baseProvenance};
    let item;
    if (timedOut()) item = {...base,status:"blocked",error:timeout};
    else if (signal?.aborted) item = {...base,status:"cancelled"};
    else if (retry && !retry.has(window.id)) item = {...base,status:"blocked"};
    else if (blocked) item = {...base,status:"blocked",error:blocked};
    else {
      try {
        const result = await execute(window,{index,count:windows.length,jobId});
        signal?.throwIfAborted();
        item = {...base,...result};
      } catch (failure) {
        if (timedOut()) item = {...base,status:"failed",error:timeout,provenance:failure?.provenance ?? baseProvenance};
        else if (signal?.aborted || failure?.name === "AbortError") item = {...base,status:"cancelled",provenance:failure?.provenance ?? baseProvenance};
        else {
          const code = Object.hasOwn(ASR_ERROR_MESSAGES,failure?.code) ? failure.code : "asr-decode-failed";
          const error = {code,message:ASR_ERROR_MESSAGES[code],stage:failure?.stage,retryable:failure?.retryable !== false};
          if (failure?.shared) blocked = error;
          item = {...base,status:"failed",error,provenance:failure?.provenance ?? baseProvenance};
        }
      }
    }
    outcomes.push(item);
    try { if (onWindow) await asyncDeadline(() => onWindow(item),{timeout:6_000}); }
    catch { onWarning?.({code:"asr-window-save-failed",windowId:item.id,message:"이 구간을 저장하지 못했어요. 현재 편집에는 결과가 남아 있어요."}); }
  }
  const completed = outcomes.filter(item => finished.has(item.status)).length;
  const uncertain = outcomes.some(item => item.status === "uncertain");
  const status = (signal?.aborted && !timedOut()) || outcomes.some(item => item.status === "cancelled") ? "cancelled"
    : completed === outcomes.length ? "completed" : completed || uncertain ? "partial" : "failed";
  return {jobId,status,windows:outcomes};
}
