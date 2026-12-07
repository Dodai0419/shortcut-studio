import assert from "node:assert/strict";
import test from "node:test";
import {approveCaptionCues, captionPhrases, drawCaption, isConfirmedCaptionWord, preferredCaptionBreak,
  reconcileCaptionWords, splitKoreanCaptionLines} from "../dist/caption-layout.mjs";
import {approvedSrt} from "../dist/hosted-media.mjs";

const metrics = {width:16,measure:text => [...text].length};
const textOf = cues => cues.flatMap(cue => cue.text.split(/\s+/u)).join(" ");

test("a third row is moved to a new cue without losing the conditional phrase", () => {
  const original = "만약에 정말로 부정선거가 의심이 된다면 선관위의 조직을 다 동원해서";
  const tokens = original.split(" ");
  const words = tokens.map((text,index) => ({text,start:index * .4,end:index * .4 + .3,timing:"model"}));
  const draft = captionPhrases([{start:0,end:4,text:original,words}],5,metrics);
  const approved = approveCaptionCues(draft,5,metrics,draft);
  assert.ok(draft.length > 1);
  assert.deepEqual(approved.flatMap(cue => cue.words.map(word => word.text)),tokens);
  assert.equal(textOf(approved),original);
  assert.match(approvedSrt(approved),/된다면/);
  assert.ok(approved.every(cue => cue.rows.length <= 2));
});

test("a short verb suffix can join its preceding caption", () => {
  const draft = captionPhrases([
    {start:1,end:2.4,text:"친한 친구를 임명"},
    {start:2.4,end:2.6,text:"했습니다."},
  ],3,metrics);
  assert.equal(draft.length,1);
  assert.equal(textOf(draft),"친한 친구를 임명 했습니다.");
  assert.equal(draft[0].end,2.6);
});

test("Korean typography keeps particles, dependent nouns, and numbered units with their phrase", () => {
  const withWidth = width => ({...metrics, width});
  const source = "이번에 제출할 수 있는 보고서 세 개가 남았습니다";
  assert.deepEqual(splitKoreanCaptionLines(source, withWidth(12)), ["이번에 제출할 수 있는", "보고서 세 개가", "남았습니다"]);
  const numbers = "가입자 수가 1,250 명 늘었고 연 3.5 % 증가했습니다.";
  const grouped = splitKoreanCaptionLines(numbers, withWidth(13));
  assert.equal(grouped.join(" "), numbers);
  assert.ok(grouped.some(line => line.includes("1,250 명")));
  assert.ok(grouped.some(line => line.includes("3.5 %")));
  const amount = "구매 가격은 30만 원입니다.";
  assert.deepEqual(splitKoreanCaptionLines(amount, withWidth(11)), ["구매 가격은", "30만 원입니다."]);
  const cost = "총비용은 1,500만 원으로 정했습니다.";
  assert.ok(captionPhrases([{start:0,end:3,text:cost}], 4, withWidth(11))
    .some(cue => cue.text.split("\n").some(line => line.includes("1,500만 원으로"))));
  assert.deepEqual(splitKoreanCaptionLines("전체 예산은 30만 원이며 추가 결제를 하지 않아도 됩니다.", withWidth(18)),
    ["전체 예산은 30만 원이며", "추가 결제를 하지 않아도 됩니다."]);
  const particle = "민수 에게 이 자료를 먼저 전달했습니다";
  const rows = splitKoreanCaptionLines(particle, withWidth(11));
  assert.ok(rows[0].startsWith("민수 에게"));
  assert.equal(rows.join(" "), particle);
});

test("breaks favor clauses, keep punctuation and ordinals together, and use textarea coordinates", () => {
  assert.deepEqual(splitKoreanCaptionLines("오늘 좋은 결과를 냈지만 그래서 다시 계획했습니다.", {...metrics, width:15}),
    ["오늘 좋은 결과를 냈지만", "그래서 다시 계획했습니다."]);
  assert.deepEqual(splitKoreanCaptionLines("계산 순서를 바꾸면 풀이 시간이 30초 줄어요.", {...metrics, width:17}),
    ["계산 순서를 바꾸면", "풀이 시간이 30초 줄어요."]);
  const bracketed = "제목 ( 첫 번째 규칙 ) 다음 내용입니다";
  const rows = splitKoreanCaptionLines(bracketed, {...metrics, width:10});
  assert.equal(rows.join(" "), bracketed);
  assert.ok(rows.some(line => line.includes("첫 번째")));
  assert.ok(rows.every(line => !line.startsWith(")") && !line.endsWith("(")));
  const text = "📚 제출할 수 있다면 같이 갈 수도 있어요";
  assert.equal(preferredCaptionBreak(text, metrics), text.indexOf("같이"));
  assert.equal(preferredCaptionBreak("한단어", metrics), -1);
});

test("auto paging pauses between spoken phrases and preserves every aligned word", () => {
  const original = "첫 문장이 여기서 끝납니다. 그래서 다음 이야기를 시작합니다.";
  const starts = [0, .25, .5, .8, 2.3, 2.65, 2.9, 3.3];
  const words = original.split(" ").map((text, index) => ({text, start:starts[index], end:starts[index] + .18, timing:"model"}));
  const draft = captionPhrases([{start:0, end:3.8, text:original, words}], 4, {...metrics, width:13});
  assert.equal(textOf(draft), original);
  assert.equal(draft.length, 2);
  assert.equal(draft[0].end, 1.16);
  assert.equal(draft[1].start, starts[4]);
  assert.ok(draft[1].text.startsWith("그래서"));
  assert.deepEqual(draft.flatMap(cue => cue.words),words.map(word => ({...word,alignmentState:"aligned",origin:"asr"})));
});

test("manual captions retain explicit layout and authored cue times", () => {
  const text = "제목은\n여기에 둡니다.";
  const manual = [{id:"source-1", start:.123456, end:2.234567, text}];
  const approved = approveCaptionCues(manual, 4, metrics, manual);
  assert.equal(approved[0].text, text);
  assert.deepEqual([approved[0].start, approved[0].end], [manual[0].start, manual[0].end]);
  assert.deepEqual(approved[0].rows, [["제목은"], ["여기에", "둡니다."]]);
  assert.deepEqual(splitKoreanCaptionLines(text, metrics), ["제목은", "여기에 둡니다."]);
  const imported = [{...manual[0], text:"세 줄을\n두 줄로\n고칩니다."}];
  const reflowed = approveCaptionCues(imported, 4, {...metrics, width:11}, imported);
  assert.equal(textOf(reflowed), "세 줄을 두 줄로 고칩니다.");
  assert.equal(reflowed[0].rows.length, 2);
  assert.deepEqual([reflowed[0].start, reflowed[0].end], [manual[0].start, manual[0].end]);
});

test("a dependent noun can rejoin its phrase across nearby draft segments", () => {
  const draft = captionPhrases([
    {start:0, end:1.3, text:"이 결과를 놓칠"},
    {start:1.4, end:2.6, text:"수 있어요"},
  ], 3, {...metrics, width:11});
  assert.equal(draft.length, 1);
  assert.equal(draft[0].text, "이 결과를\n놓칠 수 있어요");
  assert.equal(draft[0].start, 0);
  assert.equal(draft[0].end, 2.6);
});

test("review edits invalidate only the changed word and preserve the remaining anchor and cue bounds", () => {
  const original = [{id:"cue-1",start:0,end:2,text:"개음 선포",words:[
    {text:"개음",start:.2,end:.5,timing:"aligned"},{text:"선포",start:1,end:1.3,timing:"aligned"},
  ]}];
  const revised = [{...original[0],text:"계엄 선포"}];
  const result = approveCaptionCues(revised,3,metrics,original);
  assert.deepEqual(result[0].words,[
    {text:"계엄",start:null,end:null,timing:"invalidated",alignmentState:"invalidated",origin:"editor"},
    {text:"선포",start:1,end:1.3,timing:"aligned",alignmentState:"aligned",origin:"asr"},
  ]);
  assert.equal(original[0].text,"개음 선포");
  assert.match(approvedSrt(result),/00:00:00,000 --> 00:00:02,000\n계엄 선포/);
});

test("caption export rejects a missing, out-of-bounds or overlapping time", () => {
  assert.throws(() => approveCaptionCues([{text:"첫째",start:null,end:1}],3,metrics),/시간/);
  assert.throws(() => approveCaptionCues([{text:"첫째",start:1,end:4}],3,metrics),/시간/);
  assert.throws(() => approveCaptionCues([{text:"첫째",start:0,end:2},{text:"둘째",start:1,end:3}],3,metrics),/시간/);
});

test("highlight follows a timed word, with no highlight in pauses or estimates", () => {
  const writes = [];
  const ctx = {
    save(){}, restore(){}, translate(){}, scale(){}, strokeText(){},
    measureText(text){ return {width:text.length}; },
    fillText(text){ writes.push([text,this.fillStyle]); },
  };
  const cue = {start:0,end:2,rows:[["먼저","말한다"]],words:[
    {text:"먼저",start:.5,end:.8,timing:"aligned"},{text:"말한다",start:1.3,end:1.6,timing:"aligned"},
  ]};
  const canvas = {width:720,height:1280};
  const style = {accent:"#58e3d2",highlight:true};
  drawCaption(ctx,canvas,cue,.6,style,{layout:"panel"});
  assert.deepEqual(writes.splice(0),[["먼저","#58e3d2"],["말한다","#fff"]]);
  drawCaption(ctx,canvas,cue,1,style,{layout:"panel"});
  assert.deepEqual(writes.splice(0),[["먼저","#fff"],["말한다","#fff"]]);
  drawCaption(ctx,canvas,{...cue,words:[]},1.45,style,{layout:"panel"});
  assert.deepEqual(writes,[["먼저","#fff"],["말한다","#fff"]]);
});

test("one missing or corrupt model time leaves the other real word ranges intact", () => {
  const original = {start:0,end:4,text:"나는 다시 아주 빨리 말합니다.",words:[
    {text:"나는",start:.1,end:.45,timing:"model"}, {text:"다시",start:.5,end:3.6,timing:"model"},
    {text:"아주",start:null,end:null,timing:"model"}, {text:"빨리",start:2.1,end:2.5,timing:"aligned",origin:"forced-aligner"},
    {text:"말합니다.",start:2.8,end:3.4,timing:"model"},
  ]};
  const [draft] = captionPhrases([original],4,{...metrics,width:40});
  assert.equal(draft.text,original.text);
  assert.equal(draft.timing,"partial");
  assert.deepEqual(draft.words.map(({start,end,alignmentState}) => [start,end,alignmentState]),[
    [.1,.45,"aligned"],[null,null,"estimated"],[null,null,"estimated"],[2.1,2.5,"aligned"],[2.8,3.4,"aligned"],
  ]);
  assert.equal(draft.words[3].origin,"forced-aligner");
  const [approved] = approveCaptionCues([draft],4,{...metrics,width:40},[draft]);
  assert.deepEqual(approved.words,draft.words);
  assert.deepEqual([draft.start,draft.end],[0,4]);
});

test("sparse words never attach a repeated, unindexed token to an arbitrary occurrence", () => {
  const cue = {start:0,end:4,text:"다시 왔고 다시 갑니다.",words:[
    {text:"다시",start:1.3,end:1.6,timing:"model"},{text:"갑니다.",start:2,end:2.5,timing:"model"},
  ]};
  const [draft] = captionPhrases([cue],4,{...metrics,width:40});
  assert.deepEqual(draft.words.map(word => word.start),[null,null,null,2]);
  cue.words[0].tokenIndex=2;
  const [indexed] = captionPhrases([cue],4,{...metrics,width:40});
  assert.deepEqual(indexed.words.map(word => word.start),[null,null,1.3,2]);
});

test("merging edited tokens leaves neighbors timed and does not highlight missing words", () => {
  const cue = {start:0,end:3,text:"저는 제 명대 사유가 없어요",words:["저는","제","명대","사유가","없어요"]
    .map((text,index) => ({text,start:index * .5,end:index * .5 + .3,timing:"model"}))};
  const revised = "저는 제명될 사유가 없어요";
  const words = reconcileCaptionWords(cue,revised);
  assert.deepEqual(words.map(word => word.start),[0,null,1.5,2]);
  assert.equal(words[1].alignmentState,"invalidated");
  const writes = [];
  const ctx = {save(){},restore(){},translate(){},scale(){},strokeText(){},measureText(text){return {width:text.length};},
    fillText(text){writes.push([text,this.fillStyle]);}};
  const caption = {rows:[revised.split(" ")],words};
  const canvas = {width:720,height:1280};
  const style = {accent:"#58e3d2",highlight:true};
  drawCaption(ctx,canvas,caption,.6,style,{layout:"panel"});
  assert.ok(writes.splice(0).every(([,color]) => color === "#fff"));
  drawCaption(ctx,canvas,caption,1.6,style,{layout:"panel"});
  assert.deepEqual(writes.filter(([,color]) => color !== "#fff"),[["사유가","#58e3d2"]]);
  assert.equal(isConfirmedCaptionWord({timing:"model",start:0,end:1,alignmentState:"invalidated"}),false);
});
