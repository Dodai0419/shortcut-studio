import assert from "node:assert/strict";
import test from "node:test";
import {rankCaptionAlternatives} from "../dist/caption-context-ranker.mjs";
import {applyContextRanking} from "../dist/caption-correction-policy.mjs";

class WorkerFixture extends EventTarget {
  sizes = [];
  ended = false;
  constructor(rejectAt) { super(); this.rejectAt = rejectAt; }
  postMessage({requestId,pairs}) {
    this.sizes.push(pairs.length);
    if (this.sizes.length === this.rejectAt) return;
    queueMicrotask(() => {
      this.dispatchEvent(new MessageEvent("message",{data:{requestId:"stale",scores:[]}}));
      const scores = pairs.map(() => ({before:-2,after:-1}));
      this.dispatchEvent(new MessageEvent("message",{data:{requestId,scores}}));
    });
  }
  terminate() { this.ended = true; }
}

const candidates = Array.from({length:17},(_,i) => ({proposalId:`p-${i}`,before:"첫 원문",after:"둘째 후보"}));

test("ranker evaluates subsequent batches and ignores stale messages",async () => {
  const worker = new WorkerFixture();
  const result = await rankCaptionAlternatives(candidates,{createWorker:() => worker,transcriptRevision:9});
  assert.equal(result.state,"ok");
  assert.equal(result.evaluated,17);
  assert.equal(result.remaining,0);
  assert.equal(result.transcriptRevision,9);
  assert.deepEqual(worker.sizes,[8,8,1]);
  assert.equal(worker.ended,true);
});

test("ranker reports partial timeout and preserves earlier valid scores",async () => {
  const worker = new WorkerFixture(2);
  const result = await rankCaptionAlternatives(candidates,{createWorker:() => worker,timeout:30});
  assert.equal(result.state,"timeout");
  assert.equal(result.evaluated,8);
  assert.equal(result.remaining,9);
  assert.equal(result.scores[0].margin,1);
  assert.equal(result.scores[8].margin,null);
});

test("language-only score can withhold corpus candidates without modifying approved words",() => {
  const learned = {status:"pending",text:"후보",evidence:{source:"corpus-collocation",observedAsr:{count:5}}};
  assert.equal(applyContextRanking(learned,{margin:-1}),"withheld");
  assert.equal(learned.evidence.source,"corpus-collocation");
  const approved = {status:"approved",text:"확정 문구",evidence:{source:"corpus-collocation"}};
  assert.equal(applyContextRanking(approved,{margin:-50}),"unscored");
  assert.equal(approved.text,"확정 문구");
  assert.equal(approved.evidence.languageModel,undefined);
});
