import assert from "node:assert/strict";
import test from "node:test";
import {transcribeWindows} from "../dist/caption-transcribe.mjs";

const original = [{start:0,end:.7,text:"앞서 들린 말"}];
const windows = ["first","second","third"].map((id,index) => ({id,start:index,end:index + 1,read:() => new Float32Array(16_000)}));

function fixtures(handle) {
  const requests = [];
  const workers = [];
  const workerFactory = () => {
    const target = new EventTarget();
    const worker = {open:true,addEventListener:target.addEventListener.bind(target),removeEventListener:target.removeEventListener.bind(target),
      terminate() { this.open = false; },
      postMessage(request) {
        requests.push(request);
        const {jobId,windowId,attemptId} = request;
        queueMicrotask(() => handle(request, fields => target.dispatchEvent(new MessageEvent("message",{
          data:{jobId,windowId,attemptId,...fields},
        }))));
      }};
    workers.push(worker);
    return worker;
  };
  return {requests,workers,workerFactory};
}

test("keep the first success through shared VAD failure and retry just the missing windows", async () => {
  const first = fixtures((request,send) => request.windowId === "first"
    ? send({type:"result",status:"succeeded",cues:original,provenance:{actualModel:"Xenova/whisper-base",backend:"wasm",dtype:"q8"}})
    : send({type:"failed",code:"vad-unavailable",shared:true,stage:"detecting-speech"}));
  const stored = [];
  const report = await transcribeWindows(windows,{workerFactory:first.workerFactory,onWindow:item => stored.push(item)});
  assert.equal(report.status,"partial");
  assert.deepEqual(report.windows.map(item => item.status),["succeeded","failed","blocked"]);
  assert.deepEqual(report.windows[0].cues,original);
  assert.equal(report.windows[0].provenance.actualModel,"Xenova/whisper-base");
  assert.equal(report.windows[2].provenance.requestedModel,"Xenova/whisper-base");
  assert.equal(first.requests.length,2);
  assert.equal(stored.length,3);
  const recovered = fixtures((_,send) => send({type:"result",status:"no-speech",cues:[]}));
  const next = await transcribeWindows(windows,{workerFactory:recovered.workerFactory,previousWindows:report.windows,retryWindowIds:["second","third"]});
  assert.equal(next.status,"completed");
  assert.deepEqual(recovered.requests.map(item => item.windowId),["second","third"]);
  assert.equal(next.windows[0],report.windows[0]);
});

test("retry a transient download once and turn GPU failure into a same-model CPU attempt", async () => {
  let tries = 0;
  const task = fixtures((request,send) => {
    if (++tries === 1) send({type:"failed",code:"asr-download-failed",shared:true});
    else if (tries === 2) send({type:"failed",code:"webgpu-unavailable"});
    else send({type:"result",status:"succeeded",cues:original,provenance:{actualProfile:request.profile,backend:request.backend}});
  });
  const feedback = [];
  const report = await transcribeWindows(windows.slice(0,1),{workerFactory:task.workerFactory,onWarning:warning => feedback.push(warning.code),backend:"webgpu"});
  assert.deepEqual(task.requests.map(r => [r.profile,r.backend]),[["quality","webgpu"],["quality","webgpu"],["quality","wasm"]]);
  assert.deepEqual(feedback,["asr-download-retry","asr-backend-fallback"]);
  const provenance = report.windows[0].provenance;
  assert.equal(provenance.backend,"wasm");
  assert.equal(provenance.attemptCount,3);
  assert.equal(provenance.fallbackReason,"webgpu-unavailable");
});

test("precision priority never silently substitutes a smaller model", async () => {
  const task = fixtures((_,send) => send({type:"failed",code:"model-memory",shared:true}));
  const {windows:result,status} = await transcribeWindows(windows,{profile:"precise",workerFactory:task.workerFactory});
  assert.equal(status,"failed");
  assert.deepEqual(task.requests.map(item => item.profile),["precise"]);
  assert.equal(result[0].error.code,"model-memory");
  assert.deepEqual(result.map(item => item.status),["failed","blocked","blocked"]);
});

test("cancellation retains committed windows and rejects stale worker messages", async () => {
  const abort = new AbortController();
  const task = fixtures((request,send) => {
    if (request.windowId === "first") {
      send({type:"result",windowId:"old-window",cues:[{text:"stale"}]});
      send({type:"result",status:"succeeded",cues:original});
    } else {
      abort.abort();
      send({type:"result",status:"succeeded",cues:[{text:"late"}]});
    }
  });
  const report = await transcribeWindows(windows,{workerFactory:task.workerFactory,signal:abort.signal});
  assert.equal(report.status,"cancelled");
  assert.deepEqual(report.windows[0].cues,original);
  assert.deepEqual(report.windows.map(item => item.status),["succeeded","cancelled","cancelled"]);
  assert.equal(task.requests.length,2);
  assert.ok(task.workers.every(worker => !worker.open));
});

test("qualifying hint IDs reach first-pass windows only under the decoder gate", async () => {
  const mock = fixtures((_,send) => send({type:"result",status:"succeeded",cues:original}));
  const glossary = ["선관위","<|endoftext|>","  AI ","ai"];
  const options = {workerFactory:mock.workerFactory,glossary};
  await transcribeWindows(windows.slice(0,1),options);
  await transcribeWindows(windows.slice(0,1),{...options,asrGlossaryMode:"decoder"});
  assert.deepEqual(mock.requests[0].glossary,[]);
  assert.deepEqual(mock.requests[1].glossary.map(({id,writtenForm}) => [id,writtenForm]),[["hint-1","선관위"],["hint-3","AI"]]);
});

test("the job deadline preserves successful work and marks an unfinished window separately from silence", async () => {
  const task = fixtures((request,send) => {
    if (request.windowId === "first") send({type:"result",status:"succeeded",cues:original});
    else send({type:"progress",stage:"encoding",progress:0});
  });
  const report = await transcribeWindows(windows,{workerFactory:task.workerFactory,deadlineOverrides:{job:100,encoding:1000}});
  assert.equal(report.status,"partial");
  assert.equal(report.windows[1].error.code,"job-timeout");
  assert.deepEqual(report.windows.map(item => item.status),["succeeded","failed","blocked"]);
  assert.deepEqual(report.windows[0].cues,original);
  assert.ok(task.workers.every(worker => !worker.open));
});
