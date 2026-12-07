import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {
  createResultBackup, readResultBackup, RESULT_BACKUP_EXTENSION, RESULT_BACKUP_TYPE,
} from "../dist/result-backup.mjs";

const videoBytes = readFileSync(new URL("../dist/assets/samples/clip-01.mp4", import.meta.url));
const posterBytes = readFileSync(new URL("../dist/assets/samples/clip-01.jpg", import.meta.url));
const captionText = "\uFEFF1\r\n00:00:00,120 --> 00:00:03,450\r\n확정한 자막, 12.4%\r\n";
const mp4 = new Blob([videoBytes], {type: "video/mp4"});
const poster = new Blob([posterBytes], {type: "image/jpeg"});
const captions = new Blob([captionText], {type: "application/x-subrip;charset=utf-8"});
const sourceContext = "https://example.test/source-video?private=discard";
const baseJob = {
  id: "completed-korean-clip-2026",
  createdAt: 1_795_920_000_000,
  name: "한국어 강의 원본.mp4",
  count: 2,
  captions: true,
  reviewed: true,
  warnings: ["원본 SRT를 사용했어요."],
  selection: "distributed",
  source: {url: sourceContext},
  settings: {glossary: ["외부 작업 컨텍스트"]},
  clips: [
    {filename: "clip-01.mp4", title: "한국어 강의", start: 4.125, end: 14.25, duration: 10.125,
      width: 720, height: 1280, blob: mp4, thumbnail: poster, srt: captions},
    {filename: "clip-02.mp4", title: "둘째 쇼츠", start: 30, end: 36, duration: 6,
      width: 720, height: 1280, blob: mp4, srt: null, thumbnail: null},
  ],
};
const utf8 = new TextEncoder();
const magicSize = utf8.encode("SHORTCUT-RESULT\n").length;
const prefixSize = magicSize + 8;

async function bytes(blob) {
  return new Uint8Array(await blob.arrayBuffer());
}

// Independent bit-at-a-time implementation for forging well-checksummed headers.
function crc32(value) {
  let crc = 0xffffffff;
  for (const byte of value) {
    crc ^= byte;
    for (let step = 0; step < 8; step++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function rewriteHeader(blob, modify) {
  const prefix = await bytes(blob.slice(0, prefixSize));
  const layout = new DataView(prefix.buffer);
  const length = layout.getUint32(magicSize);
  const header = JSON.parse(await blob.slice(prefixSize, prefixSize + length).text());
  modify(header);
  const changed = utf8.encode(JSON.stringify(header));
  layout.setUint32(magicSize, changed.length);
  layout.setUint32(magicSize + 4, crc32(changed));
  return new Blob([prefix, changed, blob.slice(prefixSize + length)]);
}

test("backup round trips actual MP4, JPEG and UTF-8 SRT bytes and stable metadata", async () => {
  const backup = await createResultBackup(baseJob);
  assert.equal(backup.type, RESULT_BACKUP_TYPE);
  const file = new File([backup], "내 작업" + RESULT_BACKUP_EXTENSION, {type: "application/octet-stream"});
  const result = await readResultBackup(file);
  const {clips, source, settings, ...portableMetadata} = baseJob;
  assert.deepEqual({...result, clips: undefined}, {...portableMetadata, clips: undefined});
  assert(!("source" in result) && !("settings" in result));
  for (const [index, clip] of result.clips.entries()) {
    const {blob, srt, thumbnail, ...information} = clip;
    const {blob: oldBlob, srt: oldSrt, thumbnail: oldPoster, ...oldInformation} = clips[index];
    assert.deepEqual(information, oldInformation);
    assert.equal(blob.type, oldBlob.type);
    assert.deepEqual(await bytes(blob), await bytes(oldBlob));
    if (oldSrt) {
      assert.equal(srt.type, oldSrt.type);
      assert.deepEqual(await bytes(srt), await bytes(oldSrt));
    } else assert.equal(srt, undefined);
    if (oldPoster) assert.deepEqual(await bytes(thumbnail), await bytes(oldPoster));
    else assert.equal(thumbnail, undefined);
  }
  assert(!(await backup.slice(0, 12_000).text()).includes(sourceContext));
});

test("backup rejects wrong magic, damaged header, altered media, truncated media and trailing bytes", async () => {
  const backup = await createResultBackup(baseJob);
  for (const offset of [0, prefixSize + 5, backup.size - 20]) {
    const [value] = await bytes(backup.slice(offset, offset + 1));
    const corrupt = new Blob([backup.slice(0, offset), Uint8Array.of(value ^ 0xff), backup.slice(offset + 1)]);
    await assert.rejects(readResultBackup(corrupt), /백업/);
  }
  await assert.rejects(readResultBackup(backup.slice(0, backup.size - 1)), /백업/);
  await assert.rejects(readResultBackup(new Blob([backup, Uint8Array.of(0)])), /백업/);
});

test("valid checksums cannot smuggle external contexts, unsafe filenames or invalid dates", async () => {
  const backup = await createResultBackup(baseJob);
  const changes = [
    header => {header.job.source = {url: sourceContext};},
    header => {header.job.clips[0].files.blob.url = sourceContext;},
    header => {header.job.clips[0].filename = "../clip.mp4";},
    header => {header.job.clips[1].filename = "CLIP-01.MP4";},
    header => {header.job.createdAt = 8_640_000_000_000_001;},
    header => {header.job.clips[0].files.blob.size = 2 ** 53;},
    header => {header.job.clips[0].files.thumbnail.type = "image/svg+xml";},
    header => {delete header.job.clips[0].files.blob;},
  ];
  for (const change of changes) await assert.rejects(readResultBackup(await rewriteHeader(backup, change)), /백업/);
  await assert.rejects(readResultBackup(await rewriteHeader(backup, header => {header.version = 77;})), /버전/);
});

test("export rejects MIME disguises, invalid SRT text and invalid source timelines", async () => {
  const clip = baseJob.clips[0];
  const variants = [
    {...clip, blob: new Blob(["<html>fake video</html>"], {type: "video/mp4"})},
    {...clip, thumbnail: new Blob(["<svg/>"], {type: "image/svg+xml"})},
    {...clip, srt: new Blob(["<script>fake captions</script>"], {type: captions.type})},
    {...clip, srt: new Blob([Uint8Array.of(0xff,0x80)], {type: captions.type})},
    {...clip, start: 40, end: 1},
  ];
  for (const broken of variants) await assert.rejects(createResultBackup({...baseJob, clips:[broken]}), /백업/);
  const portable = await readResultBackup(await createResultBackup({...baseJob, name: "../원본?.mp4"}));
  assert(!/[\\/?]/u.test(portable.name));
});

test("v3 includes stronger source identity and caption text while v2 restores without either new field", async () => {
  const job = {...baseJob,editRevision:{
    source:{fingerprint:"a".repeat(64),contentDigest:"b".repeat(64),duration:120,videoStart:2.4,selectedAudioTrack:"audio-1",url:sourceContext},
    settings:{preset:"lecture",width:720,strictBounds:true,autoCaptions:true,serverUrl:sourceContext},
    transcriptRef:{transcriptRevision:4,rawAsrRef:"private-raw"},
    clips:baseJob.clips.map(({start,end,title},i) => ({id:`clip-${i + 1}`,start,end,title,reviewed:true,
      headlineMode:"manual",usesTranscriptRevision:4,clipRevision:2,cues:i ? [] : [{id:"edited-1",start:.12,end:3.45,
        text:"확정한 자막, 12.4%",originalText:"비공개 원시 전사",timing:"partial",words:[
          {text:"확정한",start:.12,end:.45,alignmentState:"aligned"},
          {text:"자막,",start:null,end:null,alignmentState:"invalidated"},
        ]}]})),
  }};
  const output = await createResultBackup(job);
  const header = await output.slice(0,5000).text();
  assert(header.includes('"version":3'));
  for (const forbidden of [sourceContext,"private-raw","비공개 원시 전사"]) assert(!header.includes(forbidden));
  const restored = await readResultBackup(output);
  assert.equal(restored.editRevision.source.videoStart,2.4);
  assert.equal(restored.editRevision.transcriptRef.sourceId,"b".repeat(64));
  assert.equal(restored.editRevision.transcriptRef.transcriptRevision,4);
  assert.equal(restored.editRevision.clips[0].cues[0].words[1].start,null);
  assert.equal(restored.editRevision.clips[0].cues[0].text,"확정한 자막, 12.4%");
  assert.equal(restored.editRevision.clips[0].title,"한국어 강의");
  const old = await rewriteHeader(output, root => {root.version = 2; delete root.edit.source.contentDigest;});
  assert.equal((await readResultBackup(old)).editRevision.transcriptRef.sourceId,"a".repeat(64));
  const invalid = await rewriteHeader(output, root => {root.edit.source.url = sourceContext;});
  await assert.rejects(readResultBackup(invalid),/백업/);
});
