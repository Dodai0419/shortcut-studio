import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";

const [fixturePath,runtimePath,revision] = process.argv.slice(2);
if (!fixturePath) throw new Error("Usage: node scripts/evaluate-asr-runtime.mjs <fixture.json> [dist-directory] [release-revision]");
const runtime = runtimePath ? resolve(runtimePath) : fileURLToPath(new URL("../dist/",import.meta.url));
const load = name => import(pathToFileURL(join(runtime,name)).href);
const input = await readFile(fixturePath);
const fixture = JSON.parse(input.toString("utf8"));
const [hosted,orthography,layout,wasm,candidates] = await Promise.all([
  load("hosted-media.mjs"),load("caption-orthography.mjs"),load("caption-layout.mjs"),
  load("vendor/geullint/geullint_wasm.mjs"),load("caption-context-candidates.mjs"),
]);
const lintBinary = await readFile(join(runtime,"vendor/geullint/geullint_wasm_bg.wasm"));
wasm.initSync({module:lintBinary});

// The fixture isolates the text-review stages. Cue wrapping and neural ASR have
// their own end-to-end tests, so allow a whole frozen utterance in one cue here.
const metrics = {width:10_000,measure:text => [...text].length * 16};

function evaluatedCue(row) {
  const supplied = row.cue;
  const duration = row.durationSeconds ?? supplied?.end ?? 1;
  return {duration,cue:{id:row.id,start:supplied?.start ?? 0,end:supplied?.end ?? duration,text:row.raw,
    sourceUtterance:row.id,speakerId:row.speaker ?? null,words:supplied?.words || [],
    ...(supplied?.timing ? {timing:supplied.timing} : {}),...(supplied?.approved ? {approved:true} : {})}};
}

function evaluate(row) {
  if (!row.raw.trim()) return {id:row.id,text:row.raw,pending:0,applied:0};
  const {cue,duration} = evaluatedCue(row);
  const checked = orthography.reviewKoreanCue(cue,row.glossary || [],{lint:wasm.lint_context_json,canApply(text) {
    try { layout.approveCaptionCues([{...cue,text}],duration,metrics); return true; }
    catch { return false; }
  }});
  const [result] = hosted.contextualizeCaptionCues([checked],{glossary:row.glossary || [],duration,metrics,fresh:true});
  const corrections = result.corrections || [];
  const timing = !row.cue ? undefined : [{id:cue.id,start:result.start,end:result.end},...(result.words || [])
    .filter(word => word.id && Number.isFinite(word.start) && Number.isFinite(word.end))
    .map(({id,start,end}) => ({id,start,end}))];
  return {id:row.id,text:result.text,pending:corrections.filter(item => item.status === "pending").length,
    applied:(result.orthography || []).length + corrections.filter(item => item.status === "applied").length,
    ...(timing ? {timing} : {})};
}

const diagnostics = candidates.compileCaptionDictionary?.().diagnostics;
process.stdout.write(JSON.stringify({version:1,fixtureSha256:createHash("sha256").update(input).digest("hex"),
  runtime:{mode:"frozen-utterance-text-review",orthography:"vendored-wasm",neuralContext:{status:"not-run",reason:"fixed-text-fixture"},
    activeLearnedCandidates:diagnostics?.activeLearnedCandidates ?? null},rows:fixture.rows.map(evaluate),
  ...(revision ? {revision} : {})}));
