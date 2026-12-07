import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {clipSpeech,createTranscriptDocument,ensureTranscriptView,markTranscriptEdit,sourceSpeech,speechCoverage} from "../dist/transcript-model.mjs";
import {createTranscriptClient} from "../dist/transcript-client.mjs";
import {placeSourceSpeech} from "../dist/source-speech-scan.mjs";
import {highlightEvidence} from "../dist/highlight-evidence.mjs";

const {source,clip,segment,relative,manualRevision} = JSON.parse(readFileSync(new URL("fixtures/transcript-contract.json",import.meta.url)));

test("source, selected media offset, and clip-local clocks stay separate",() => {
  const raw = {...segment,start:segment.sourceStart,end:segment.sourceEnd,
    words:segment.words.map(word => ({...word,start:word.sourceStart,end:word.sourceEnd}))};
  const document = createTranscriptDocument(source,{cues:[raw]});
  assert.equal(document.source.videoStart,2.4);
  assert.equal(document.timebase,"source-seconds");
  assert.equal(document.segments[0].text,segment.text);
  assert.equal(document.segments[0].words[1].sourceStart,null);
  assert.equal(document.segments[0].words[1].alignmentState,"invalidated");
  const [view] = clipSpeech(sourceSpeech(document),clip.start,clip.end);
  assert.equal(view.start,relative.start);
  assert.equal(view.end,relative.end);
  assert.equal(view.words[0].start,relative.firstWordStart);
  assert.equal(view.words[1].start,null);
  assert.equal(view.words[2].end,relative.lastWordEnd);
  assert.deepEqual(placeSourceSpeech([{start:12,end:16,from:12,until:16}],[[view]])[0].words[1].start,null);
});

test("legacy views open, approved states stay intact, and late edits are rejected",() => {
  const draft = {schemaVersion:1,source,clips:[{...clip,reviewed:true},{id:"clip-02",reviewed:true}]};
  ensureTranscriptView(draft);
  assert.equal(draft.clips[0].reviewed,true);
  const options = {expectedRevision:manualRevision.staleExpectedRevision,before:manualRevision.before,after:manualRevision.after};
  assert.equal(markTranscriptEdit(draft,draft.clips[0],options),true);
  assert.equal(draft.transcriptRef.transcriptRevision,manualRevision.currentRevision);
  assert.equal(draft.clips[1].usesTranscriptRevision,1);
  assert.equal(markTranscriptEdit(draft,draft.clips[0],options),false);
  assert.equal(draft.correctionEvents.length,1);
});

test("coverage uses only accepted source windows and flags incomplete meaning",() => {
  const coverage = speechCoverage([{from:0,until:18,status:"succeeded"},{from:15,until:30,status:"no-speech"},
    {from:30,until:90,status:"failed"}],120);
  assert.equal(coverage.coveredSeconds,30);
  assert.equal(coverage.percent,25);
  const evidence = highlightEvidence([12,18],[{id:"q",start:12.2,end:14,text:"그런데 신청은 언제 되나요?"},
    {id:"r",start:19,end:20,text:"다만 신청 조건은 달라요."}],{reason:"question-and-answer",coverage:25});
  assert.deepEqual(evidence.riskCodes,["needs-prior-context","answer-not-confirmed","exception-or-correction-nearby"]);
  assert.equal(evidence.evidenceLevel,"speech-heuristics");
  assert.equal(evidence.reasonCode,"transcript-context");
});

test("optional source API restricts identifiers and reports revision conflict",async () => {
  const transcript = createTranscriptClient({fetch:async (path,options) => {
    assert.equal(path,"/api/transcripts/episode_1");
    assert.equal(options.method,"PATCH");
    assert.deepEqual(JSON.parse(options.body),{expectedRevision:1});
    return Response.json({transcriptRevision:2},{status:409});
  }});
  await assert.rejects(transcript.edit("episode_1",{expectedRevision:1}),error => error.status === 409 && error.latestRevision === 2);
  await assert.rejects(transcript.load("../source"),TypeError);
});
