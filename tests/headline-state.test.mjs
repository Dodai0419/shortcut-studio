import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {HEADLINE_POLICY_VERSION, headlineBounds, rankClipHeadlines, suggestClipHeadline} from "../dist/clip-headline.mjs";
import {applyHeadlineSuggestion, captureHeadlineRequest, changeHeadlineMode, headlineEvidenceTime, headlineReady,
  headlineRequestMatches, headlineRevisions, invalidateHeadline, setInitialHeadline, upgradeHeadlineState} from "../dist/headline-state.mjs";
import {ensureTranscriptView, markTranscriptEdit} from "../dist/transcript-model.mjs";

const json = async path => JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
const grounding = await json("./fixtures/headline-grounding.json");
const policy = await json("../shared/headline-policy-v2.json");

for (const {caseId,cues,expect} of grounding) {
  test(`factual title safeguard: ${caseId}`,() => {
    const result = rankClipHeadlines(cues,{maxChars:70});
    for (const candidate of result.candidates) {
      assert.ok(!expect.forbidAutomaticText.includes(candidate.text));
      for (const expression of expect.mustPreserveWhenProposed || []) assert.ok(candidate.text.includes(expression));
    }
    if (expect.reasonCode) assert.equal(result.reasonCode,expect.reasonCode);
  });
}

test("browser policy uses the shared version and limits",() => {
  assert.equal(HEADLINE_POLICY_VERSION,policy.version);
  assert.deepEqual(headlineBounds,policy.bounds);
});

test("a condition outside the cut vetoes an extract without borrowing evidence past the cut",() => {
  const clip = {start:12,end:16,cues:[{start:0,end:2,text:"할인율이 30% 증가했습니다.",segmentIds:["s1"]}]};
  const result = suggestClipHeadline(clip,{context:[
    {id:"s2",start:15.8,end:17,text:"다만 10일 이상 계약한 경우에만 가능합니다."},
  ]});
  assert.equal(result.text,"");
  assert.equal(result.reasonCode,"semantic-risk");
  assert.deepEqual(result.rejected[0].requiredContextSegmentIds,["s2"]);
});

test("a stale request cannot replace the corrected title, which keeps original media coordinates",() => {
  const clip = {id:"clip-1",start:598,end:626,clipRevision:3,usesTranscriptRevision:1,reviewed:true,
    cues:[{id:"cue-1",start:2.4,end:5.2,text:"저는 제 명대 사유가 없는 것 아닌가요?",segmentIds:["seg-104"]}]};
  const other = {id:"clip-2",start:626,end:650,clipRevision:2,usesTranscriptRevision:1,cues:[]};
  const draft = ensureTranscriptView({source:{fingerprint:"sample-source",duration:900,videoStart:2.25},clips:[clip,other]});
  setInitialHeadline(clip,{suggestion:suggestClipHeadline(clip),revision:headlineRevisions(draft,clip)});
  setInitialHeadline(other,{suggestion:{reasonCode:"no-speech"},revision:headlineRevisions(draft,other)});
  const request = captureHeadlineRequest(draft,clip);
  const unaffectedRequest = captureHeadlineRequest(draft,other);
  clip.headline.approved = true;
  clip.cues[0].text = "저는 제명될 사유가 없는 것 아닌가요?";
  markTranscriptEdit(draft,clip,{cueId:"cue-1",segmentIds:["seg-104"],reason:"apply-correction"});
  invalidateHeadline(clip,clip.usesTranscriptRevision,"apply-correction");
  assert.equal(headlineRequestMatches(draft,clip,request),false);
  assert.equal(headlineRequestMatches(draft,other,unaffectedRequest),true);
  assert.equal(headlineReady(clip),false);
  assert.equal(headlineRequestMatches(draft,clip,captureHeadlineRequest(draft,clip)),true);
  applyHeadlineSuggestion(clip,suggestClipHeadline(clip),headlineRevisions(draft,clip));
  assert.equal(clip.title,"저는 제명될 사유가 없는 것 아닌가요?");
  assert.equal(clip.headline.transcriptRevision,2);
  assert.deepEqual(clip.headline.evidence.segmentIds,["seg-104"]);
  assert.deepEqual(headlineEvidenceTime(clip.headline.evidence,clip),{start:2.4,end:5.2});
  assert.deepEqual(headlineEvidenceTime(clip.headline.evidence,{...clip,start:599}),{start:1.4,end:4.2});
  assert.deepEqual(clip.cues[0].start,2.4);
  assert.equal(draft.source.videoStart,2.25);
  assert.equal(headlineReady(clip),false);
  clip.headline.approved = true;
  assert.equal(headlineReady(clip),true);
});

test("manual edits retain historical evidence only and explicit hidden titles stay hidden",() => {
  const clip = {id:"clip-1",start:0,end:10,cues:[{start:1,end:4,text:"배터리는 20시간을 넘지 못했습니다."}]};
  setInitialHeadline(clip,{suggestion:suggestClipHeadline(clip)});
  const draft = {clips:[clip]};
  const request = captureHeadlineRequest(draft,clip);
  changeHeadlineMode(clip,"manual","시승하며 확인한 배터리 시간");
  invalidateHeadline(clip,2);
  assert.equal(clip.title,"시승하며 확인한 배터리 시간");
  assert.equal(clip.headline.evidence,null);
  assert.equal(clip.headline.provenance.previousEvidence.sourceStart,1);
  assert.equal(clip.headline.provenance.evidenceStatus,"stale");
  assert.equal(headlineRequestMatches(draft,clip,request),false);
  changeHeadlineMode(clip,"none","");
  invalidateHeadline(clip,3);
  assert.equal(clip.title,"");
  assert.equal(clip.headline.mode,"none");
  assert.equal(headlineReady(clip),true);
});

test("an untimed legacy draft also rejects responses after a local edit",() => {
  const clip = {id:"legacy",start:0,end:10,title:"제목",headlineMode:"automatic",reviewed:true};
  upgradeHeadlineState(clip);
  const draft = {clips:[clip]};
  const request = captureHeadlineRequest(draft,clip);
  invalidateHeadline(clip,undefined);
  assert.equal(headlineRequestMatches(draft,clip,request),false);
});
