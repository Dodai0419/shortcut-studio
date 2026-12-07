const BATCH_SIZE = 8;
const MAX_CONTEXT_LENGTH = 720;
const REQUEST_DEADLINE_MS = 20000;

function sendBatch(worker, pairs, requestId, signal, limit) {
  return new Promise(resolve => {
    const settle = (state, scores = []) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      worker.removeEventListener("message", message);
      worker.removeEventListener("error", failed);
      worker.removeEventListener("messageerror", failed);
      resolve({state,scores});
    };
    const abort = () => settle("cancelled");
    const failed = event => { event?.preventDefault(); settle("unavailable"); };
    const message = event => {
      if (event.data?.requestId !== requestId) return;
      const scores = event.data.scores;
      if (!Array.isArray(scores) || scores.length !== pairs.length) settle("unavailable");
      else settle("ok",scores.map(score => Number.isFinite(score?.before) && Number.isFinite(score?.after) ? score : null));
    };
    const timer = setTimeout(() => settle("timeout"),limit);
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort",abort,{once:true});
    worker.addEventListener("message",message);
    worker.addEventListener("error",failed);
    worker.addEventListener("messageerror",failed);
    try { worker.postMessage({requestId,pairs}); }
    catch { failed(); }
  });
}

/** Compare already-guarded proposals in the browser. Scores are not probabilities of correct speech. */
export async function rankCaptionAlternatives(pairs, {transcriptRevision = 1, signal, timeout = REQUEST_DEADLINE_MS,
  createWorker = () => new Worker(new URL("./caption-context-ranker-worker.mjs",import.meta.url),{type:"module"})} = {}) {
  const requestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-context`;
  const valid = pairs.flatMap((pair,index) => [pair.before,pair.after].every(text =>
    typeof text === "string" && text.trim() && text.length <= MAX_CONTEXT_LENGTH) ? [{index,pair}] : []);
  const scores = pairs.map(({proposalId}) => ({proposalId,margin:null}));
  const result = {requestId,transcriptRevision,state:valid.length ? "unavailable" : "not-needed", scores,
    candidates:pairs.length,eligible:valid.length,processed:0,evaluated:0,remaining:valid.length};
  if (signal?.aborted) return {...result,state:"cancelled"};
  if (!valid.length) return result;
  let worker;
  try {
    worker = createWorker();
    const deadline = performance.now() + timeout;
    for (let at = 0; at < valid.length; at += BATCH_SIZE) {
      const wait = deadline - performance.now();
      if (wait <= 0) return {...result,state:"timeout"};
      const batch = valid.slice(at,at + BATCH_SIZE);
      const answer = await sendBatch(worker,batch.map(({pair:{before,after}}) => ({before,after})),`${requestId}:${at}`,signal,wait);
      result.state = answer.state;
      if (answer.state !== "ok") break;
      result.processed += batch.length;
      result.remaining -= batch.length;
      answer.scores.forEach((score,index) => {
        if (!score) return;
        const position = batch[index].index;
        scores[position] = {...scores[position],...score,margin:score.after - score.before};
        result.evaluated++;
      });
    }
    return result;
  } catch {
    return {...result,state:"unavailable"};
  } finally {
    worker?.terminate();
  }
}

export async function scoreCaptionAlternatives(pairs) {
  if (!Array.isArray(pairs) || pairs.length > BATCH_SIZE) return null;
  if (!pairs.length) return [];
  const result = await rankCaptionAlternatives(pairs);
  return result.state === "ok" ? result.scores.map(score => Number.isFinite(score.margin)
    ? {before:score.before,after:score.after} : null) : null;
}
