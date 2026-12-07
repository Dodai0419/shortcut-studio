import assert from "node:assert/strict";
import test from "node:test";
import {compilePhoneticDictionary, proposePhoneticContextRepairs as propose} from "../dist/caption-context-candidates.mjs";

function cue(text, details = {}) {
  return Object.freeze({id:"clip-cue",text,start:0,end:2,...details});
}

test("the confirmed exact phrase can qualify without changing either negative or an approved timeline", () => {
  const word = Object.freeze({text:"명대",start:.4,end:.8,timing:"model"});
  const original = cue("저는 제 명대 사유가 없는 것 아닌가요?", {words:Object.freeze([word])});
  const [proposal] = propose([original]);
  assert.equal(proposal.replacement,"저는 제명될 사유가 없는 것 아닌가요?");
  assert.equal(proposal.original,original.text);
  assert.equal(proposal.safety,"suggestion");
  assert.equal(proposal.evidence.autoEligible,true);
  assert.equal(proposal.evidence.source,"curated-context");
  assert.equal(proposal.evidence.contextSupport,1);
  assert.equal(proposal.evidence.corpusSupport,0);
  assert.ok(proposal.evidence.lexicalSupport > 0);
  assert.ok(proposal.evidence.distance > 0);
  assert.equal(original.text.slice(proposal.evidence.span.from,proposal.evidence.span.to),"제 명대");
  assert.equal(original.words[0],word);
});

test("nearby cues provide anchor evidence while the candidate owns exactly one cue", () => {
  const metadata = {speakerId:"speaker",sourceUtterance:"utterance"};
  const first = cue("저는 제 명대",metadata);
  const next = cue("사유가 없는 것 아닌가요?", {...metadata,id:"next",start:2.1,end:4});
  const [proposal] = propose([first,next]);
  assert.equal(proposal.replacement,"저는 제명될");
  assert.deepEqual(proposal.evidence.contextCueIndices,[0,1]);
  assert.equal(proposal.evidence.autoEligible,false);
  assert.equal(next.text,"사유가 없는 것 아닌가요?");
  for (const change of [{speakerId:"different"},{sourceUtterance:"different"},{start:2.9},{start:1.9}]) {
    assert.deepEqual(propose([first,cue(next.text,{...next,...change})]),[]);
  }
  assert.deepEqual(propose([cue("제",metadata),cue("명대 사유가 있습니다",{...next})]),[]);
});

test("bare meaning lookalikes, legitimate wording, quoted text, and protected spans remain unchanged", () => {
  const controls = [
    "이미 제명될 사유에 해당합니다.", "제명대 사유지 앞에 있습니다.", "제명대 사유지를 샀습니다.",
    "‘제 명대 사유가 없는 것 아닌가요?’라고 인용했어요.", "규정은 30만 원과 제 명대 사유를 다룹니다.",
    "홍길동 의원은 제 명대 사유를 질문했습니다.", "작품 설명에서 제 명대 사유가 나왔어요.",
    "화분에 물뿌리 호스가 흩어졌어요.", "정확한 계획의 윤곽이 드러났어요.",
  ];
  for (const text of controls) assert.deepEqual(propose([cue(text)]),[],text);
  const source = "협상에서 이경을 좁혔습니다.";
  assert.deepEqual(propose([cue(source)],{glossary:["이경"]}),[]);
  assert.deepEqual(propose([cue(source,{words:[{word:"이경을",review_flags:["proper_term"]}]})]),[]);
  assert.deepEqual(propose([cue(source,{timing:"manual"})]),[]);
  assert.deepEqual(propose([cue(source,{approved:true})]),[]);

  const dictionary = [{id:"negative",target:"한다",aliases:["안 한다"],right:["말씀"]}];
  assert.deepEqual(propose([cue("저는 안 한다 말씀을 드렸어요.")],{dictionary}),[]);
});

test("bounded weighted jamo search finds previously unlisted sound-alike spellings, pending only", () => {
  const cases = [
    ["징계위원회에서 제명댈 사유를 물었습니다.","징계위원회에서 제명될 사유를 물었습니다."],
    ["징계위원회에서 제 명댈 사유를 물었습니다.","징계위원회에서 제명될 사유를 물었습니다."],
    ["계획의 윤과기 드러났습니다.","계획의 윤곽이 드러났습니다."],
    ["머리를 맞대구 토론했습니다.","머리를 맞대고 토론했습니다."],
  ];
  const retrieved = cases.filter(([raw,expected]) => {
    const [candidate] = propose([cue(raw)]);
    assert.equal(candidate?.evidence.aliasMatch,false,raw);
    assert.equal(candidate?.evidence.autoEligible,false,raw);
    return candidate?.replacement === expected;
  });
  assert.equal(retrieved.length,cases.length);
  assert.deepEqual(propose([cue("상상도 사유가 부족했어요.")]),[]);
});

test("a learned-only candidate requires a recognized-to-gold pair plus matching collocations", () => {
  const candidates = {가결될:{observed:10,neighbors:[["left","안건이",3],["right","가능성이",4]]}};
  const trained = {version:1,candidates,confusions:[{source:"가결댈",target:"가결될",count:1}]};
  const original = cue("안건이 가결댈 가능성이 커졌어요.");
  const [candidate] = propose([original],{dictionary:compilePhoneticDictionary([],trained)});
  assert.equal(candidate.replacement,"안건이 가결될 가능성이 커졌어요.");
  assert.equal(candidate.evidence.source,"aligned-asr");
  assert.equal(candidate.evidence.observedCount,1);
  assert.equal(candidate.evidence.contextSupport,2);
  assert.equal(candidate.evidence.corpusSupport,7);
  assert.equal(candidate.evidence.autoEligible,false);
  assert.deepEqual(propose([original],{dictionary:[],trained:{...trained,confusions:[]}}),[]);
  assert.deepEqual(propose([cue("제가 가결댈 수 있어요.")],{dictionary:[],trained}),[]);
});
