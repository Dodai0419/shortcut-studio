import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {audioTermProposal, koreanGlossary, reviewKoreanCue} from "../dist/caption-orthography.mjs";
import {initSync,lint_context_json} from "../dist/vendor/geullint/geullint_wasm.mjs";

const wasm = new URL("../dist/vendor/geullint/geullint_wasm_bg.wasm", import.meta.url);
initSync({module:await readFile(wasm)});
const lint = lint_context_json;
const run = (text, glossary = [], options = {}) => reviewKoreanCue({
  id:"cue-1",text,originalText:text,start:2.1,end:4.8,timing:"aligned",words:[{text,start:2.2,end:4.7}],
}, glossary, {lint,...options});

test("only approved spelling and spacing rules alter the draft; timing and source text survive", () => {
  const original = "🙂 몇일 뒤에 뵈요. 말씀드릴께요. 할수있습니다.";
  const cue = run(original);
  assert.equal(cue.text,"🙂 며칠 뒤에 봬요. 말씀드릴게요. 할 수 있습니다.");
  assert.equal(cue.originalText,original);
  assert.deepEqual([cue.start,cue.end],[2.1,4.8]);
  assert.equal(cue.orthography.length,4);
  assert.deepEqual(cue.words,[]);
});

test("context model spelling suggestions cannot replace correct content words", () => {
  const original = "부정선거가 의심이 된다면 선관위가 다 조사를 해야 됐습니다.";
  const cue = run(original,["부정선거","선관위"]);
  assert.equal(cue.text,original);
  assert.deepEqual(cue.corrections,[]);
  assert.equal(cue.words.length,1);
});

test("a known term with a Korean particle is suggested against its exact post-correction base", () => {
  const original = "할수있습니다. 성관위의 12월 3일 발표";
  const cue = run(original,["선관위"]);
  assert.equal(cue.text,"할 수 있습니다. 성관위의 12월 3일 발표");
  assert.deepEqual(cue.corrections.map(({kind,text,expectedText,status}) => ({kind,text,expectedText,status})),[{
    kind:"term",text:"할 수 있습니다. 선관위의 12월 3일 발표",expectedText:cue.text,status:"pending",
  }]);
});

test("quoted wording, registered names and measurement limits are protected", () => {
  const quote = run("그는 ‘몇일이면 된다’라고 말했다.");
  assert.equal(quote.text,quote.originalText);
  assert.equal(quote.corrections[0].text,"그는 ‘며칠이면 된다’라고 말했다.");
  const name = run("웬지 씨가 처음 뵈요.",["웬지"]);
  assert.equal(name.text,"웬지 씨가 처음 봬요.");
  const tooWide = run("할수있어요",[],{canApply:() => false});
  assert.equal(tooWide.text,"할수있어요");
  assert.equal(tooWide.corrections[0].text,"할 수 있어요");
});

test("a fallback cannot claim uncertain spelling as an automatic fix", () => {
  assert.equal(run("몇일 뒤에 할께요.",[],{lint:null}).text,"몇일 뒤에 할게요.");
  assert.deepEqual(koreanGlossary(["선관위","선관위","",null," 한   사람 "]),["선관위","한 사람"]);
});

test("a glossary-guided re-decode proposes only the heard term and preserves surrounding words", () => {
  const cue = {id:"cue-2",start:0,end:6.1,text:"오늘 개혐 2주년인데 지금까지도 풀리지 않는"};
  const suggestion = audioTermProposal(cue,["계엄"],"오늘 계엄 2주년이네 지금까지 못 풀었네요");
  assert.equal(suggestion.text,"오늘 계엄 2주년인데 지금까지도 풀리지 않는");
  assert.equal(suggestion.expectedText,cue.text);
  assert.equal(suggestion.status,"pending");
  assert.equal(audioTermProposal(cue,["계엄"],"오늘 개혐이네요"),null);
  assert.equal(audioTermProposal({...cue,text:"개혐 개혐"},["계엄"],"계엄"),null);
});
