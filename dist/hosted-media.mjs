import {
  ALL_FORMATS, AudioBufferSink, AudioSample, AudioSampleSink, AudioSampleSource, BlobSource, BufferTarget, CanvasSink, CanvasSource,
  EncodedAudioPacketSource, EncodedPacketSink, Input, Mp4OutputFormat, Output, canEncodeAudio, canEncodeVideo,
} from "./mediabunny.min.mjs";
import {approveCaptionCues, captionMeasurer, captionPhrases, captionWordTiming, drawCaption, reconcileCaptionWords, splitKoreanCaptionLines} from "./caption-layout.mjs";
import {suggestClipHeadline} from "./clip-headline.mjs";
import {headlineReady, headlineRevisions, invalidateHeadline, setInitialHeadline} from "./headline-state.mjs";
import {selectHighlights} from "./highlight-selection.mjs";
import {highlightEvidence} from "./highlight-evidence.mjs";
import {placeSourceSpeech, planSourceSpeech} from "./source-speech-scan.mjs";
import {BACKGROUND_MUSIC_TRACKS, createBackgroundMixer} from "./background-music.mjs";
import {portraitPanel, portraitPresets as formats} from "./portrait-layout.mjs";
import {proposeContextRepairs} from "./caption-context.mjs";
import {proposePhoneticContextRepairs} from "./caption-context-candidates.mjs";
import {applyContextRanking} from "./caption-correction-policy.mjs";
import {clipSpeech, createTranscriptDocument, ensureTranscriptView, sourceSpeech, speechCoverage, transcriptRef} from "./transcript-model.mjs";
import {loadTranscriptDocument, loadTranscriptWindows, saveTranscriptDocument, saveTranscriptReview, saveTranscriptWindow, transcriptCacheKey} from "./transcript-store.mjs";
import {sourceContentDigest} from "./source-identity.mjs";
import {applyTranscriptRefinement, planTranscriptRefinement} from "./transcript-refinement.mjs";

const CANVAS_HEIGHT = 1920;
const HEADLINE_TOP = 110;
const HEADLINE_BOTTOM = 438;
const HEADLINE_CENTER = 286;
const HEADLINE_INK_BOTTOM = 430;
const OUTPUT_FPS = 30;
const MAX_ANALYSIS_POINTS = 180;
const SPEECH_SAMPLE_RATE = 16000;
const sourceFingerprints = new WeakMap();
const selectionReasons = {
  "question-and-answer":"질문과 답변으로 보이는 대사가 이어지는 구간",
  "completed-thought":"발화의 시작과 마무리를 비교해 고른 구간",
  "transcript-context":"대사 문맥과 발화 경계를 비교해 고른 구간",
  "active-moment":"장면 또는 소리 변화가 뚜렷한 구간",
  "bounded-fallback":"선택한 길이에 맞춰 나눈 구간",
};

const captionTokens = text => String(text || "").trim().split(/\s+/u).filter(Boolean);

/** Keep the original anchors that still describe the same words. */
export function contextualCaptionWords(cue, text) {
  return reconcileCaptionWords(cue,text);
}

function matchedSourceUtterance(cue, segments) {
  const text = ` ${captionTokens(cue.text).join(" ")} `;
  const index = segments.findIndex(item => item.start <= cue.start + .000001 && item.end >= cue.end - .000001 &&
    ` ${captionTokens(item.text).join(" ")} `.includes(text));
  if (index < 0) return cue;
  const speaker = segments[index].speakerId ?? segments[index].speaker;
  return {...cue,sourceUtterance:segments[index].id ?? `asr-${index}`,
    segmentIds:segments[index].id ? [segments[index].id] : [], ...(speaker == null ? {} : {speakerId:speaker})};
}

function adjacentSourceWords(cue, sourceSpeech, direction) {
  const tokens = captionTokens(cue.text);
  if (!tokens.length) return null;
  for (const context of sourceSpeech) {
    if (context.start >= cue.end || context.end <= cue.start || !Array.isArray(context.words)) continue;
    const speaker = context.speakerId ?? context.speaker ?? null;
    if (speaker !== (cue.speakerId ?? cue.speaker ?? null)) continue;
    const words = context.words;
    const match = words.findIndex((word,index) => Math.abs(word.start - cue.start) <= .35 &&
      Math.abs(words[index + tokens.length - 1]?.end - cue.end) <= .35 &&
      tokens.every((token,offset) => words[index + offset]?.text === token));
    if (match < 0) continue;
    const after = match + tokens.length;
    const nearby = direction === "before" ? words.slice(Math.max(0,match - 6),match) : words.slice(after,after + 6);
    if (!nearby.length || !nearby.every(word => typeof word.text === "string" &&
        Number.isFinite(word.start) && Number.isFinite(word.end) && word.start < word.end)) continue;
    const start = nearby[0].start, end = nearby.at(-1).end;
    const gap = direction === "before" ? cue.start - end : start - cue.end;
    if (gap >= 0 && gap <= .35 && end - start <= 3) return {
      id:`source-${direction}:${cue.id}`,start,end,text:nearby.map(word => word.text).join(" "),
      sourceUtterance:cue.sourceUtterance,speakerId:speaker,
    };
  }
  return null;
}

/** Run once across a clip's ASR speech; previously saved cues can get proposals only. */
export function contextualizeCaptionCues(cues, {glossary, duration, metrics, fresh = false, originals = [],
  sourceSpeech = [], sourceOffset = 0} = {}) {
  if (!Array.isArray(cues) || !cues.length) return cues;
  const baseline = new Map((Array.isArray(originals) ? originals : []).map(cue => [cue.id,cue]));
  const timeline = cues.map((cue,index) => ({...cue,start:cue.start + sourceOffset,end:cue.end + sourceOffset,clipIndex:index}));
  const before = sourceSpeech.length && adjacentSourceWords(timeline[0],sourceSpeech,"before");
  const after = sourceSpeech.length && adjacentSourceWords(timeline.at(-1),sourceSpeech,"after");
  if (before) timeline.unshift(before);
  if (after) timeline.push(after);
  const proposals = new Map();
  for (const edit of [...proposeContextRepairs(timeline,{glossary}), ...proposePhoneticContextRepairs(timeline,{glossary})]) {
    const index = timeline[edit.cueIndex]?.clipIndex;
    if (!Number.isInteger(index)) continue;
    const previous = proposals.get(index);
    // Keep proven phrase rules and prefer a confirmed correction over a suggestion.
    if (!previous || (edit.evidence?.autoEligible && !previous.evidence?.autoEligible)) proposals.set(index,edit);
  }
  if (!proposals.size) return cues;
  return cues.map((cue,index) => {
    const edit = proposals.get(index);
    const original = baseline.get(cue.id);
    if (!edit || edit.original !== cue.text || edit.cueId !== cue.id || cue.timing === "manual" ||
        (!fresh && (!original || original.text !== cue.text || original.start !== cue.start || original.end !== cue.end))) return cue;
    const corrections = Array.isArray(cue.corrections) ? cue.corrections : [];
    let text = edit.replacement;
    let fits = false;
    try {
      const [approved] = approveCaptionCues([{...cue,text}],duration,metrics);
      text = approved.text;
      fits = true;
    } catch { /* Leave text that needs reflow as a review proposal. */ }
    if (corrections.some(existing => existing.kind === "context" && existing.expectedText === cue.text && existing.text === text)) return cue;
    const context = (edit.evidence?.contextCueIndices || []).map(at => timeline[at]).filter(Boolean);
    const internal = context.flatMap(item => Number.isInteger(item.clipIndex) ? [item.clipIndex] : []);
    const external = context.filter(item => item.clipIndex == null).map(({start,end}) => ({start,end}));
    const automatic = Boolean(fresh && fits && edit.evidence?.autoEligible && context.length === 1 && internal[0] === index);
    const proposal = {id:`${cue.id}-context-${edit.evidence?.rule || "phrase"}`,kind:"context",text,expectedText:cue.text,
      reason:edit.reason,evidence:{...edit.evidence,contextCueIndices:internal, ...(external.length ? {sourceWindows:external} : {})},
      automatic,status:automatic ? "applied" : "pending",
      start:Math.min(cue.start,...internal.map(at => cues[at].start)),end:Math.max(cue.end,...internal.map(at => cues[at].end))};
    if (automatic && cue.words?.length) proposal.priorTiming = {
      text:cue.text,start:cue.start,end:cue.end,timing:cue.timing,words:structuredClone(cue.words),
    };
    const words = automatic ? contextualCaptionWords(cue,text) : cue.words;
    return {...cue,corrections:[...corrections,proposal],...(automatic ? {
      text,originalText:cue.originalText ?? cue.text,words,timing:captionWordTiming(words),
    } : {})};
  });
}

export async function checkContextAlternatives(clips,onProgress,{transcriptRevision,signal,ranker} = {}) {
  const candidates = clips.flatMap(clip => clip.cues.flatMap((cue,index) => (cue.corrections || [])
    .filter(proposal => proposal.kind === "context" && Number.isFinite(proposal.evidence?.distance))
    .map(proposal => {
      const indices = [...new Set([index,...(proposal.evidence.contextCueIndices || [])])].sort((a,b) => a - b);
      const sentence = value => indices.map(at => at === index ? value : clip.cues[at]?.text || "").join(" ");
      return {cue,proposal,proposalId:`${clip.id}:${proposal.id}`,before:sentence(proposal.expectedText),after:sentence(proposal.text)};
    })));
  if (!candidates.length) return {state:"not-needed",candidates:0,eligible:0,evaluated:0,remaining:0};
  onProgress("context",99);
  const compare = ranker ?? (await import("./caption-context-ranker.mjs")).rankCaptionAlternatives;
  const result = await compare(candidates.map(({proposalId,before,after}) => ({proposalId,before,after})),{transcriptRevision,signal});
  if (result.state !== "cancelled" && result.transcriptRevision === transcriptRevision) {
    const scores = new Map(result.scores.map(score => [score.proposalId,score]));
    for (const {cue,proposal,proposalId} of candidates) {
      if (applyContextRanking(proposal,scores.get(proposalId)) === "withheld") {
        proposal.status = "withheld";
        cue.withheldCorrections = (cue.withheldCorrections || 0) + 1;
      }
    }
  }
  const {scores, ...summary} = result;
  return summary;
}

export async function sourceFingerprint(source) {
  if (!sourceFingerprints.has(source)) {
    const hash = (async () => {
      const edge = 128 * 1024;
      const sample = await new Blob([
        `${source.size}\n${source.type}\n`, source.slice(0,edge), source.slice(-edge),
      ]).arrayBuffer();
      const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256",sample));
      return [...bytes].map(byte => byte.toString(16).padStart(2,"0")).join("");
    })();
    sourceFingerprints.set(source,hash);
  }
  return sourceFingerprints.get(source);
}

export async function verifyBrowserSource(source, stored) {
  if (!(source instanceof Blob) || !stored?.fingerprint) return false;
  return stored.contentDigest ? stored.contentDigest === await sourceContentDigest(source)
    : stored.fingerprint === await sourceFingerprint(source);
}

export async function restoreSourceVideoStart(source, draft) {
  if (!await verifyBrowserSource(source,draft?.source)) {
    throw new Error("검수한 원본과 같은 파일을 선택해 주세요.");
  }
  if (Number.isFinite(draft.source.videoStart)) return ensureTranscriptView(draft);
  const input = new Input({formats:ALL_FORMATS, source:new BlobSource(source)});
  try {
    const track = await input.getPrimaryVideoTrack();
    const videoStart = await track?.getFirstTimestamp();
    if (!Number.isFinite(videoStart)) throw new Error("원본 영상의 시작 시간을 확인할 수 없습니다.");
    return ensureTranscriptView({...draft,source:{...draft.source,videoStart}});
  } finally {
    input.dispose();
  }
}

function fit(ctx, frame, x, y, width, height, mode) {
  const fill = mode === "fill";
  const frameWidth = frame.videoWidth ?? frame.width;
  const frameHeight = frame.videoHeight ?? frame.height;
  const ratio = (fill ? Math.max : Math.min)(width / frameWidth, height / frameHeight);
  const drawW = frameWidth * ratio;
  const drawH = frameHeight * ratio;
  const imageTop = fill ? y + (height - drawH) / 2 : y;
  ctx.drawImage(frame, x + (width - drawW) / 2, imageTop, drawW, drawH);
}

function headlineMetrics(ctx, width, scale = 1) {
  const size = Math.round(82 * width / 1080 * scale);
  const font = `800 ${size}px Pretendard, "Noto Sans CJK KR", sans-serif`;
  ctx.font = font;
  return {size,font,width:width * .81,measure:value => ctx.measureText(value).width};
}

function naturalHeadline(ctx, width, text) {
  for (const scale of [1, .92, .84]) {
    const metrics = headlineMetrics(ctx, width, scale);
    const lines = splitKoreanCaptionLines(text, metrics);
    if (lines.length && lines.length <= 2 && lines.every(line => metrics.measure(line) <= metrics.width)) {
      return {font:metrics.font,size:metrics.size,maxWidth:metrics.width,lines,
        inkDescent:ctx.measureText(lines.at(-1)).actualBoundingBoxDescent};
    }
  }
  return null;
}

function layoutHeadline(ctx, width, text) {
  if (!text) return null;
  const natural = naturalHeadline(ctx, width, text);
  if (natural) return natural;
  const metrics = headlineMetrics(ctx, width);
  const {font, size, width: maxWidth} = metrics;
  // Long hand-written titles from existing drafts still use the renderer's overflow fallback.
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const joined = line ? `${line} ${word}` : word;
    if (ctx.measureText(joined).width <= maxWidth) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const letter of word) {
      if (line && ctx.measureText(line + letter).width > maxWidth) {
        lines.push(line);
        line = "";
      }
      line += letter;
    }
  }
  if (line) lines.push(line);
  if (lines.length > 2) {
    const letters = [...lines[1]];
    while (letters.length && ctx.measureText(letters.join("") + "…").width > maxWidth) letters.pop();
    lines[1] = letters.join("").trimEnd() + "…";
  }
  const visible = lines.slice(0, 2);
  const inkDescent = ctx.measureText(visible.at(-1)).actualBoundingBoxDescent;
  return {font, size, maxWidth, lines:visible, inkDescent};
}

function drawHeadline(ctx, width, height, preset, title) {
  const scale = height / CANVAS_HEIGHT;
  const cover = preset.layout === "fill";
  ctx.save();
  if (cover) {
    ctx.fillStyle = "rgba(0,0,0,.43)";
    ctx.fillRect(0, 0, width, HEADLINE_BOTTOM * scale);
  }
  ctx.beginPath();
  ctx.rect(0, HEADLINE_TOP * scale, width, (HEADLINE_BOTTOM - HEADLINE_TOP) * scale);
  ctx.clip();
  ctx.font = title.font;
  ctx.textAlign = "center";
  ctx.textBaseline = cover ? "middle" : "alphabetic";
  ctx.strokeStyle = "#0a0a0a";
  ctx.lineWidth = 5 * scale;
  ctx.lineJoin = "round";
  const lineHeight = title.size * 1.15;
  const lastBaseline = cover
    ? HEADLINE_CENTER * scale + (title.lines.length - 1) * lineHeight / 2
    : HEADLINE_INK_BOTTOM * scale - title.inkDescent;
  for (const [index, line] of title.lines.entries()) {
    const y = lastBaseline - (title.lines.length - 1 - index) * lineHeight;
    ctx.fillStyle = title.lines.length === 1 || index === 1 ? preset.accent : "#ffffff";
    ctx.strokeText(line, width * .482, y, title.maxWidth);
    ctx.fillText(line, width * .482, y, title.maxWidth);
  }
  ctx.restore();
}

function drawFrame(ctx, canvas, frame, preset, caption, captionStyle, at, title) {
  const {width, height} = canvas;
  const layout = {showTitle:Boolean(title),sourceAspect:(frame.videoWidth ?? frame.width) / (frame.videoHeight ?? frame.height)};
  ctx.fillStyle = preset.color;
  ctx.fillRect(0, 0, width, height);
  if (preset.layout === "fill") {
    fit(ctx, frame, 0, 0, width, height, "fill");
  } else {
    const panel = portraitPanel(preset,layout);
    const panelTop = Math.round(height * panel.top);
    const panelBottom = Math.round(height * panel.bottom);
    const panelHeight = panelBottom - panelTop;
    if (preset.layout === "blur") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, panelTop, width, panelHeight);
      ctx.clip();
      ctx.filter = "blur(18px) brightness(0.37)";
      fit(ctx, frame, -20, -20, width + 40, height + 40, "fill");
      ctx.restore();
    }
    fit(ctx, frame, 0, panelTop, width, panelHeight, "contain");
  }
  if (title) drawHeadline(ctx, width, height, preset, title);
  if (caption) drawCaption(ctx, canvas, caption, at, captionStyle, preset, layout);
}

/** Paint the same portrait composition used by the MP4 at the review playhead. */
export function createPortraitPreview(canvas, {preset, width = 720, captionStyle = {}} = {}) {
  const format = formats[preset];
  const context = canvas?.getContext("2d",{alpha:false});
  if (!format || !context) return null;
  canvas.width = width;
  canvas.height = width * 16 / 9;
  let previousHeadline;
  let title;
  return (video,caption,at,headline) => {
    if (video.readyState < 2 || video.seeking || !video.videoWidth || !video.videoHeight) return;
    if (headline !== previousHeadline) {
      previousHeadline = headline;
      title = layoutHeadline(context,width,String(headline || "").replace(/\s+/gu," ").trim().slice(0,110));
    }
    drawFrame(context,canvas,video,format,caption,captionStyle,at,title);
  };
}

function planWindows(total, count, desired) {
  const cell = total / count;
  const length = Math.min(desired, Math.max(cell, Math.min(3, total * .7)));
  if (length > cell && count > 1) {
    return Array.from({length: count}, (_, index) => {
      const start = (total - length) * index / (count - 1);
      return [start, start + length];
    });
  }
  return Array.from({length: count}, (_, index) => {
    const start = cell * index + (cell - length) / 2;
    return [start, start + length];
  });
}

async function sampleMotion(track, times) {
  const sink = new CanvasSink(track, {width:36, height:20, fit:"fill", poolSize:2});
  const changes = [];
  let previous = null;
  for await (const frame of sink.canvasesAtTimestamps(times)) {
    if (!frame) {
      changes.push(0);
      continue;
    }
    const context = frame.canvas.getContext("2d");
    const pixels = context.getImageData(0, 0, 36, 20).data;
    let difference = 0;
    if (previous) {
      for (let index = 0; index < pixels.length; index += 4) {
        difference += Math.abs(pixels[index] - previous[index]);
        difference += Math.abs(pixels[index + 1] - previous[index + 1]);
        difference += Math.abs(pixels[index + 2] - previous[index + 2]);
      }
    }
    changes.push(difference / (36 * 20 * 3 * 255));
    previous = pixels;
  }
  return changes;
}

async function sampleAudioLevels(track, times) {
  if (!track || !await track.canDecode()) return [];
  const levels = [];
  const sink = new AudioSampleSink(track);
  for await (const sample of sink.samplesAtTimestamps(times)) {
    let level = 0;
    if (sample) {
      try {
        const time = times[levels.length];
        const frame = Math.max(0, Math.round((time - sample.timestamp) * sample.sampleRate));
        const samples = new Float32Array(Math.max(0, Math.min(sample.numberOfFrames - frame, 2048)));
        if (samples.length) {
          for (let channel = 0; channel < Math.min(2, sample.numberOfChannels); channel++) {
            sample.copyTo(samples, {planeIndex:channel, frameOffset:frame, frameCount:samples.length, format:"f32-planar"});
            const energy = samples.reduce((sum, value) => sum + value * value, 0);
            level = Math.max(level, Math.sqrt(energy / samples.length));
          }
        }
      } finally {
        sample.close();
      }
    }
    levels.push(level);
  }
  return levels;
}

async function analyzeActivity(video, audio, origin, frameCount) {
  const interval = Math.max(24, Math.ceil(frameCount / MAX_ANALYSIS_POINTS));
  const frames = Array.from({length:Math.ceil(frameCount / interval)}, (_, index) => index * interval);
  const times = frames.map(frame => origin + frame / OUTPUT_FPS);
  const [motion, levels] = await Promise.all([
    sampleMotion(video, times).catch(() => []),
    sampleAudioLevels(audio, times).catch(() => []),
  ]);
  const normal = values => [...values].sort((a,b) => a - b).at(Math.floor(Math.max(0,values.length - 1) * .9)) ?? 0;
  const typicalMotion = normal(motion);
  const typicalAudio = normal(levels);
  const strongMotion = Math.max(0, ...motion) >= .04;
  const variableAudio = levels.length > 1 && typicalAudio >= .012 && typicalAudio - Math.min(...levels) >= .009;
  if (!strongMotion && !variableAudio) return null;
  const points = frames.map((frame, index) => ({
    frame,
    weight: (strongMotion ? .65 * Math.min(1, (motion[index] || 0) / Math.max(.09,typicalMotion)) : 0)
      + (variableAudio ? Math.min(1, (levels[index] || 0) / Math.max(.025,typicalAudio)) : 0),
  }));
  const quietLevel = Math.max(.006, typicalAudio * .16);
  const boundaries = frames.filter((_, index) => {
    if (!index) return false;
    const neighborhood = [motion[index - 1],motion[index + 1]].filter(Number.isFinite);
    const surrounding = neighborhood.reduce((sum,value) => sum + value,0) / (neighborhood.length || 1);
    const sceneCut = strongMotion && motion[index] >= Math.max(.065, surrounding * 1.85);
    const speechGap = variableAudio && (levels[index] < quietLevel) !== (levels[index - 1] < quietLevel);
    return sceneCut || speechGap;
  });
  return {points, boundaries, interval};
}

function musicSettings(value) {
  const track = BACKGROUND_MUSIC_TRACKS.some(item => item.id === value?.track) ? value.track : BACKGROUND_MUSIC_TRACKS[0].id;
  const mode = value?.mode === "manual" ? "manual" : "auto";
  const volume = typeof value?.volume === "number" && Number.isFinite(value.volume) ? Math.max(0, Math.min(100, value.volume)) : 18;
  return {enabled:value?.enabled === true,track,mode,volume};
}

async function audioPlan(track, format, backgroundMusic) {
  const wantsMix = backgroundMusic.enabled && (backgroundMusic.mode === "auto" || backgroundMusic.volume > 0);
  if (wantsMix) {
    if (track && !await track.canDecode()) throw new Error("원본 음성을 읽을 수 없어 배경음악을 합칠 수 없습니다.");
    const numberOfChannels = track ? await track.getNumberOfChannels() : 2;
    const originalRate = track ? await track.getSampleRate() : 48_000;
    const rateOptions = [{codec:"aac",sampleRate:originalRate},{codec:"opus",sampleRate:originalRate}];
    if (originalRate !== 48_000) rateOptions.push({codec:"opus",sampleRate:48_000});
    for (const {codec,sampleRate} of rateOptions) {
      if (format.getSupportedCodecs().includes(codec) && await canEncodeAudio(codec,{numberOfChannels,sampleRate,bitrate:128000})) {
        return {mode:"mix",codec,numberOfChannels,sampleRate,backgroundMusic};
      }
    }
    throw new Error("이 브라우저에서는 원본 음성을 보존하며 배경음악을 내보낼 수 없습니다.");
  }
  if (!track) return null;
  const codec = await track.getCodec();
  const decoderConfig = await track.getDecoderConfig();
  if (codec && decoderConfig && format.getSupportedCodecs().includes(codec)) {
    return { mode: "copy", codec, decoderConfig };
  }
  const numberOfChannels = await track.getNumberOfChannels();
  const sampleRate = await track.getSampleRate();
  const codecOptions = {numberOfChannels, sampleRate, bitrate: 128000};
  for (const fallback of ["aac", "opus"]) {
    if (await track.canDecode() && await canEncodeAudio(fallback, codecOptions)) {
      return { mode: "encode", codec: fallback };
    }
  }
  throw new Error("이 브라우저에서 원본 오디오 형식을 내보낼 수 없습니다.");
}

export async function copyAudio(track, outTrack, plan, start, end) {
  const sink = new EncodedPacketSink(track);
  const first = await sink.getPacket(start) ?? await sink.getFirstPacket();
  if (!first) return;
  let metadata = {decoderConfig:plan.decoderConfig};
  for await (const packet of sink.packets(first)) {
    if (packet.timestamp >= end) break;
    // Encoded packets cannot be split at a sample boundary without re-encoding.
    if (packet.timestamp < start - 1e-7 || packet.timestamp + packet.duration > end + 1e-7) continue;
    await outTrack.add(packet.clone({timestamp: Math.max(0, packet.timestamp - start)}), metadata);
    metadata = undefined;
  }
}

export function audioFrameBounds(sample, start, end) {
  const first = Math.max(0, Math.ceil((start - sample.timestamp) * sample.sampleRate - 1e-6));
  const last = Math.min(sample.numberOfFrames, Math.floor((end - sample.timestamp) * sample.sampleRate + 1e-6));
  return first < last ? [first, last] : null;
}

async function encodeAudio(track, outTrack, start, end) {
  for await (const sample of new AudioSampleSink(track).samples(start, end)) {
    try {
      const bounds = audioFrameBounds(sample, start, end);
      if (!bounds) continue;
      const [first, last] = bounds;
      const section = first === 0 && last === sample.numberOfFrames ? sample : sample.trim(first, last);
      try {
        section.setTimestamp(Math.max(0, section.timestamp - start));
        await outTrack.add(section);
      } finally {
        if (section !== sample) section.close();
      }
    } finally {
      sample.close();
    }
  }
}

async function mixClipAudio(track, outTrack, plan, start, end) {
  const {sampleRate,numberOfChannels,backgroundMusic} = plan;
  const totalFrames = Math.round((end - start) * sampleRate);
  const mixer = createBackgroundMixer({trackId:backgroundMusic.track,sampleRate,channels:numberOfChannels,
    duration:end - start,level:(backgroundMusic.mode === "auto" ? 18 : backgroundMusic.volume) / 100,
    ducking:backgroundMusic.mode === "auto"});

  async function write(planes, frames) {
    const timestamp = mixer.samplePosition / sampleRate;
    const output = mixer.mix(planes,frames);
    const data = new Float32Array(frames * numberOfChannels);
    for (const [channel, values] of output.entries()) data.set(values, channel * frames);
    const sample = new AudioSample({data,format:"f32-planar",sampleRate,numberOfChannels,timestamp});
    try { await outTrack.add(sample); }
    finally { sample.close(); }
  }

  async function fill(target) {
    const stop = Math.min(target, totalFrames);
    while (mixer.samplePosition < stop) await write(null, Math.min(4096,stop - mixer.samplePosition));
  }

  if (track) {
    for await (const sample of new AudioSampleSink(track).samples(start,end)) {
      try {
        const bounds = audioFrameBounds(sample,start,end);
        if (!bounds) continue;
        if (sample.numberOfChannels !== numberOfChannels) {
          throw new Error("영상 중간에 원본 음성 형식이 바뀌어 배경음악을 합칠 수 없습니다.");
        }
        const [first,last] = bounds;
        const relative = sample.timestamp - start;
        const position = Math.max(0,Math.round((relative + first / sample.sampleRate) * sampleRate));
        const stop = Math.min(totalFrames,Math.round((relative + last / sample.sampleRate) * sampleRate));
        await fill(position);
        const cursor = mixer.samplePosition;
        const frames = stop - cursor;
        if (frames <= 0) continue;
        const planes = Array.from({length:numberOfChannels}, (_, channel) => {
          const values = new Float32Array(frames);
          if (sample.sampleRate === sampleRate && frames <= last - first - (cursor - position)) {
            sample.copyTo(values,{format:"f32-planar",planeIndex:channel,frameOffset:first + cursor - position,frameCount:frames});
          } else {
            const original = new Float32Array(last - first);
            sample.copyTo(original,{format:"f32-planar",planeIndex:channel,frameOffset:first,frameCount:original.length});
            for (let i = 0; i < frames; i++) {
              const offset = Math.max(0,Math.min(original.length - 1,((cursor + i) / sampleRate - relative) * sample.sampleRate - first));
              const index = Math.floor(offset);
              const fraction = offset - index;
              values[i] = original[index] + ((original[index + 1] ?? original[index]) - original[index]) * fraction;
            }
          }
          return values;
        });
        await write(planes,frames);
      } finally { sample.close(); }
    }
  }
  await fill(totalFrames);
}

async function speechAudio(track, start, end, {inspectChannels = false, signal} = {}) {
  signal?.throwIfAborted();
  const sampleRate = await track.getSampleRate();
  const length = Math.max(1, Math.ceil((end - start) * sampleRate));
  const outputLength = Math.max(1, Math.ceil((end - start) * SPEECH_SAMPLE_RATE));
  const context = new OfflineAudioContext(1, outputLength, SPEECH_SAMPLE_RATE);
  const mono = context.createBuffer(1, length, sampleRate);
  const samples = mono.getChannelData(0);
  const diagnosticLength = Math.min(length,sampleRate * 6);
  let diagnosticChannels;
  for await (const {buffer, timestamp} of new AudioBufferSink(track).buffers(start - .1, end)) {
    signal?.throwIfAborted();
    const offset = Math.round((timestamp - start) * sampleRate);
    const first = Math.max(0, -offset);
    const stop = Math.min(buffer.length, length - offset);
    const channels = Array.from({length:buffer.numberOfChannels}, (_, index) => buffer.getChannelData(index));
    if (inspectChannels && channels.length > 1 && !diagnosticChannels) {
      diagnosticChannels = channels.slice(0,2).map(() => new Float32Array(diagnosticLength));
    }
    for (const [channelIndex,channel] of channels.entries()) {
      for (let index = first; index < stop; index++) {
        samples[offset + index] += channel[index] / channels.length;
      }
      const diagnostic = diagnosticChannels?.[channelIndex];
      if (diagnostic) {
        for (let index = first; index < Math.min(stop,diagnosticLength - offset); index++) diagnostic[offset + index] = channel[index];
      }
    }
  }
  const source = context.createBufferSource();
  source.buffer = mono;
  source.connect(context.destination);
  source.start();
  const pcm = (await context.startRendering()).getChannelData(0);
  signal?.throwIfAborted();
  return diagnosticChannels ? {pcm,sampleRate:SPEECH_SAMPLE_RATE,channels:diagnosticChannels,diagnosticSampleRate:sampleRate} : pcm;
}

async function readSpeechWindows(audio, source, reads, {
  profile,backend = "auto",language,glossary = [],asrGlossaryMode,signal,purpose,forceNewAsr,rawAsrRef:priorRef,
  onWarning,onProgress,onSamples,allowFallback = true,
} = {}) {
  if (!reads.length) return {status:"completed",windows:[],rawAsrRef:null};
  const started = performance.now();
  const pcmReads = new Map();
  const {transcribeWindows, ASR_EXECUTION_REVISION = "asr-window-v2"} = await import("./caption-transcribe.mjs");
  const descriptors = reads.map((range,index) => ({...range,id:range.id ?? `${range.from}-${range.until}:${range.start}-${range.end}`,
    async read(readSignal) {
      const startedReading = performance.now();
      const input = await speechAudio(audio,source.videoStart + range.start,source.videoStart + range.end,{inspectChannels:true,signal:readSignal});
      pcmReads.set(range.id ?? `${range.from}-${range.until}:${range.start}-${range.end}`,Math.round(performance.now() - startedReading));
      onSamples?.(input.pcm || input,index);
      return input;
    }}));
  const config = {execution:ASR_EXECUTION_REVISION,pcm:"mono-16000-v1",purpose,profile,language,
    glossary:Array.isArray(glossary) ? [...glossary] : [],asrGlossaryMode,backend,allowFallback};
  const rawAsrRef = priorRef || await transcriptCacheKey(source,forceNewAsr ? {...config,request:crypto.randomUUID()} : config);
  let previousWindows = [];
  if (!forceNewAsr) {
    try { previousWindows = await loadTranscriptWindows(rawAsrRef,descriptors); }
    catch { /* A blocked local cache must not block media processing. */ }
  }
  const report = await transcribeWindows(descriptors,{profile,backend,language,glossary,asrGlossaryMode,signal,purpose,onWarning,onProgress,allowFallback,
    previousWindows,onWindow(result) { return saveTranscriptWindow(rawAsrRef,result).catch(() => {}); }});
  const reused = new Set(previousWindows.map(window => `${window.id}:${window.start}:${window.end}`));
  const windows = report.windows.map((result,i) => {
    const {read,...range} = descriptors[i];
    return {...range,...result,rawAsrRef,cached:reused.has(`${result.id}:${result.start}:${result.end}`),
      pcmReadMs:pcmReads.get(range.id) ?? null};
  });
  const fresh = windows.filter(window => !window.cached);
  const attemptedAudioSeconds = fresh.filter(window => window.pcmReadMs != null).reduce((seconds,window) => seconds + window.end - window.start,0);
  const processingMs = fresh.flatMap(window => window.provenance?.attempts || [])
    .reduce((ms,attempt) => ms + (Number.isFinite(attempt.durationMs) ? attempt.durationMs : 0),0);
  return {...report,rawAsrRef,windows,metrics:{wallMs:Math.round(performance.now() - started),cacheHits:windows.length - fresh.length,
    pcmReadMs:fresh.reduce((ms,window) => ms + (window.pcmReadMs ?? 0),0),attemptedAudioSeconds:Number(attemptedAudioSeconds.toFixed(3)),
    processingMs,processingRtf:attemptedAudioSeconds > 0 && processingMs ? Number((processingMs / 1000 / attemptedAudioSeconds).toFixed(3)) : null}};
}

function reportSpeech(report, {includePadding = false} = {}) {
  const reads = includePadding ? report.windows.map(window => ({...window,from:window.start,until:window.end})) : report.windows;
  return placeSourceSpeech(reads,report.windows.map(window => (window.cues ?? []).map((cue,index) => ({...cue,
    id:`${window.id}:seg-${index + 1}`,windowId:window.id}))));
}

function publicRecognitionReport(report) {
  const {status,rawAsrRef,windows,metrics} = report;
  return {status,rawAsrRef,metrics,windows:windows.map(({cues, ...window}) => window)};
}

async function refineSelectedSourceSpeech(audio, source, speech, windows, options) {
  if (options.signal?.aborted) return {speech,summary:null};
  const {termsForAudioCue} = options.glossary?.length ? await import("./caption-orthography.mjs") : {};
  const reads = planTranscriptRefinement(speech,windows,source.duration, cue =>
    termsForAudioCue?.(cue.text,options.glossary) ?? []);
  if (!reads.length) return {speech,summary:{status:"not-needed",windows:[],decisions:[],recoveredWords:0}};
  try {
    const report = await readSpeechWindows(audio,source,reads,{...options,purpose:"refinement",allowFallback:false});
    const reviewed = applyTranscriptRefinement(speech,report.windows.map(window => ({...window,
      cues:reportSpeech({windows:[window]},{includePadding:true})})));
    return {speech:reviewed.speech,summary:{...publicRecognitionReport(report),
      decisions:reviewed.decisions,recoveredWords:reviewed.recoveredWords,coverage:speechCoverage(report.windows,source.duration)}};
  } catch (error) {
    if (error?.name === "AbortError") return {speech,summary:{status:"cancelled",windows:[],decisions:[],recoveredWords:0}};
    return {speech,summary:{status:"unavailable",windows:[],decisions:[],recoveredWords:0}};
  }
}

function* ticks(start, end, step) {
  for (let index = 0; index * step < end - start - 1e-9; index++) {
    yield start + index * step;
  }
}

async function renderClip({track, audio, plan, preset, width, height, captions, captionStyle, headline, origin, start, end, strictBounds, onProgress}) {
  const target = new BufferTarget();
  const output = new Output({format: new Mp4OutputFormat({fastStart: "in-memory"}), target});
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", {alpha:false});
  const title = layoutHeadline(context, width, headline);
  const stream = new CanvasSource(canvas, {codec:"avc", bitrate:width >= 1080 ? 5_000_000 : 2_900_000, latencyMode:"quality"});
  output.addVideoTrack(stream, {frameRate:30});
  const audioStream = plan?.mode === "copy"
    ? new EncodedAudioPacketSource(plan.codec)
    : plan ? new AudioSampleSource({codec:plan.codec, bitrate:128000}) : null;
  if (audioStream) output.addAudioTrack(audioStream);
  await output.start();
  const frames = new CanvasSink(track, {poolSize:3});
  const duration = end - start;
  const step = 1/30;
  let poster = null;
  let capturedCaption = false;
  try {
    const mediaAudio = audioStream && (async () => {
      if (plan.mode === "copy") await copyAudio(audio, audioStream, plan, origin + start, origin + end);
      else if (plan.mode === "mix") await mixClipAudio(audio,audioStream,plan,origin + start,origin + end);
      else await encodeAudio(audio, audioStream, origin + start, origin + end);
      audioStream.close();
    })();
    const mediaVideo = (async () => {
      let index = 0;
      let hasFrame = false;
      let cueIndex = 0;
      for await (const wrapped of frames.canvasesAtTimestamps(ticks(origin + start, origin + end, step))) {
        const at = index * step;
        while (cueIndex < captions.length && at >= captions[cueIndex].end) cueIndex++;
        const nextCue = captions[cueIndex];
        const cue = nextCue && at >= nextCue.start ? nextCue : null;
        if (wrapped) {
          drawFrame(context, canvas, wrapped.canvas, preset, cue, captionStyle, at, title);
          hasFrame = true;
        }
        if (hasFrame) {
          if ((wrapped && cue && !capturedCaption) || (!poster && (at >= Math.min(.7, duration / 3) || at + step >= duration))) {
            poster = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", .85));
            capturedCaption ||= Boolean(wrapped && cue && poster);
          }
          await stream.add(at, Math.min(step, duration - at), {keyFrame:index % 60 === 0});
        }
        if ((index++ % 15) === 0) onProgress(Math.min(.98, at / duration));
      }
      stream.close();
      if (!hasFrame) throw new Error("선택한 구간에서 영상 프레임을 읽을 수 없습니다.");
    })();
    await Promise.all([mediaVideo, mediaAudio]);
    await output.finalize();
    const file = new Blob([target.buffer], {type:"video/mp4"});
    return {file, poster, start, end, duration:strictBounds ? Number(duration.toFixed(6)) : duration, width, height};
  } catch (error) {
    await output.cancel();
    throw error;
  }
}

function waveformPeaks(samples) {
  const bins = 120;
  return Array.from({length:bins},(_, index) => {
    const from = Math.floor(index * samples.length / bins);
    const to = Math.floor((index + 1) * samples.length / bins);
    let peak = 0;
    for (let i = from; i < to; i++) peak = Math.max(peak,Math.abs(samples[i]));
    return Math.min(1,peak);
  });
}

function captionTime(seconds) {
  const milliseconds = Math.round(seconds * 1000);
  const parts = [Math.floor(milliseconds / 3_600_000),Math.floor(milliseconds / 60_000) % 60,Math.floor(milliseconds / 1000) % 60];
  return parts.map(value => String(value).padStart(2,"0")).join(":") + "," + String(milliseconds % 1000).padStart(3,"0");
}

export function approvedSrt(cues) {
  return cues.map(({start,end,text},index) => `${index + 1}\n${captionTime(start)} --> ${captionTime(end)}\n${text}\n`).join("\n");
}

async function loadCaptionFont(cues, captionStyle) {
  if (!document.fonts || ["serif","mono"].includes(captionStyle.font)) return;
  const letters = new Set();
  for (const cue of cues) for (const letter of cue.text) letters.add(letter);
  if (letters.size) await document.fonts.load("700 48px Pretendard",[...letters].join("")).catch(() => {});
}

function captionCutChecker(captions) {
  const sorted = [...captions].sort((left,right) => left.start - right.start);
  let furthest = -Infinity;
  const ends = sorted.map(cue => furthest = Math.max(furthest,cue.end));
  return cut => {
    let lower = 0, upper = sorted.length;
    while (lower < upper) {
      const middle = (lower + upper) >>> 1;
      if (sorted[middle].start < cut - 1 / OUTPUT_FPS) lower = middle + 1;
      else upper = middle;
    }
    return ends[lower - 1] > cut + 1 / OUTPUT_FPS;
  };
}

/** Move a proposed cut off an imported caption when a nearby complete sentence fits. */
export function useSourceCaptionEdges(windows, captions, {minimum, maximum, total, perClipSpeech, readBounds, maxShift = 1}) {
  const indexed = speech => ({crosses:captionCutChecker(speech),edges:speech.flatMap(cue => [
    Math.floor(cue.start * OUTPUT_FPS + 1e-7) / OUTPUT_FPS,
    Math.ceil(cue.end * OUTPUT_FPS - 1e-7) / OUTPUT_FPS,
  ])});
  const common = perClipSpeech ? null : indexed(captions);
  const result = [];
  for (const [index,[start,end]] of windows.entries()) {
    const {crosses,edges} = common ?? indexed(perClipSpeech[index] ?? []);
    const nearby = edge => [...new Set([edge, ...edges.filter(value => Math.abs(value - edge) <= maxShift)])]
      .map(value => ({value,loss:Math.abs(value - edge) + (crosses(value) ? 3 : 0)}));
    const lower = Math.max(result.at(-1)?.[1] ?? 0,readBounds?.[index]?.start ?? 0);
    const upper = Math.min(windows[index + 1]?.[0] ?? total,readBounds?.[index]?.end ?? total);
    let chosen = [start,end];
    let best = Infinity;
    const ends = nearby(end);
    for (const left of nearby(start)) {
      if (left.value < lower) continue;
      for (const right of ends) {
        if (right.value > upper || right.value - left.value < minimum - 1e-7 || right.value - left.value > maximum + 1e-7) continue;
        const cost = left.loss + right.loss;
        if (cost < best) {
          chosen = [left.value,right.value];
          best = cost;
        }
      }
    }
    result.push(chosen);
  }
  return result;
}

export async function suggestBrowserHeadline(draft, clip, {signal,useCueTimeline = draft.settings?.autoCaptions !== false} = {}) {
  signal?.throwIfAborted();
  const {preset,width} = draft.settings;
  await document.fonts?.load("800 48px Pretendard", "쇼트컷 Aa").catch(() => {});
  signal?.throwIfAborted();
  const context = document.createElement("canvas").getContext("2d");
  return suggestClipHeadline(clip,{preset,fitCandidate:text => Boolean(naturalHeadline(context,width,text)),
    useCueTimeline,reasonHint:clip.audioStatus,context:clip.neighborSegments ?? []});
}

async function koreanDraftChecker(segments, settings, warnings, onProgress) {
  if (!segments.some(cue => /[가-힣]/u.test(cue.text))) return null;
  onProgress("orthography",98);
  try {
    const orthography = await import("./caption-orthography.mjs");
    const lint = await orthography.prepareOrthography();
    if (!lint) warnings.push("맞춤법 검사 모델을 불러오지 못해 제한된 띄어쓰기 규칙과 용어 확인만 적용했어요.");
    return (cue, duration, metrics) => orthography.reviewKoreanCue(cue,settings.glossary,{lint,
      canApply(text) {
        try { approveCaptionCues([{...cue,text}],duration,metrics); return true; }
        catch { return false; }
      },
    });
  } catch {
    warnings.push("맞춤법 검사기를 불러오지 못했어요. 원문 초안을 직접 확인할 수 있어요.");
    return null;
  }
}

function buildClipCues(segments, {origin, metrics, start, end, glossary, check, speech}) {
  if (origin === "imported") return segments.map((cue,index) => ({
    id:`srt-${index + 1}`,start:cue.start,end:cue.end,text:cue.text,originalText:cue.text,timing:"manual",
    words:[],flags:cue.flags || [],segmentIds:[cue.id],origin:"imported",
  }));
  const duration = end - start;
  const cues = captionPhrases(segments,duration,metrics).map(cue => {
    const matched = matchedSourceUtterance(cue,segments);
    const related = matched.segmentIds?.length ? matched : {...matched,segmentIds:segments
      .filter(segment => segment.end > cue.start && segment.start < cue.end).map(segment => segment.id)};
    const verified = check ? check(related,duration,metrics) : related;
    const base = segments.find(segment => related.segmentIds?.includes(segment.id) &&
      (segment.refinementCandidate || segment.boundaryAlternatives?.length));
    if (!base) return verified;
    const candidate = base.refinementCandidate ?? {...base.boundaryAlternatives[0],
      baseText:base.text,segmentId:base.id,reasonCode:"boundary-disagreement"};
    const mayApply = !base.clipped && captionTokens(verified.text).join(" ") === captionTokens(candidate.baseText).join(" ") &&
      candidate.sourceStart >= start && candidate.sourceEnd <= end;
    return {...verified,refinementCandidate:{...candidate,mayApply}};
  });
  return contextualizeCaptionCues(cues,{glossary,duration,metrics,fresh:true,sourceSpeech:speech,sourceOffset:start});
}

function clipHeadMode({headlineMode, headline, showHeadline, portraitAutoHeadline, format}) {
  if (showHeadline === false || headlineMode === "disabled") return "disabled";
  if (headlineMode === "manual" || headline) return "manual";
  if (headlineMode === "none") return "none";
  if (showHeadline !== true && headlineMode !== "automatic") return "none";
  return format.layout === "fill" && !portraitAutoHeadline ? "none" : "automatic";
}

function recognitionProblem(report, read, shared) {
  const intersecting = report?.windows.filter(window => shared ? window.from < read.end && window.until > read.start : window.clipId === read.clipId) ?? [];
  const retryWindowIds = intersecting.filter(window => ["blocked", "cancelled", "failed", "uncertain"].includes(window.status)).map(window => window.id);
  return {retryWindowIds, hasCancelled:intersecting.some(window => window.status === "cancelled")};
}

/** Analyze the source and create editable, clip-local caption times without encoding an MP4. */
export async function prepareLocalShorts(source, {
  count, preset = "lecture", duration = 35, resolution = 720, captions = [],
  captionStyle = {}, headline = "", showHeadline, headlineMode, portraitAutoHeadline = false, autoCaptions = false, language = "auto",
  profile = "quality", glossary = [], sourceCaptionSignature = "", minDuration, maxDuration, onProgress = () => {},
  selectionCaptions = [], selectionStrategy = "activity", backgroundMusic, signal, forceNewAsr = false,
  asrGlossaryMode = "review-only", asrBackend = "auto", sharedTranscript = true, fixedRanges,
} = {}) {
  const hasRange = minDuration !== undefined || maxDuration !== undefined;
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error("쇼츠 개수는 0~20개입니다.");
  if (hasRange && (!Number.isInteger(minDuration) || !Number.isInteger(maxDuration)
      || minDuration < 5 || maxDuration > 90 || minDuration > maxDuration)) {
    throw new Error("쇼츠 길이는 5~90초 사이의 정수로 입력하고 최소 길이를 최대 길이 이하로 설정해 주세요.");
  }
  if (!count) return {schemaVersion:1,clips:[],warnings:[],captions:false,selection:"skipped",source:null};
  if (!(source instanceof Blob)) throw new Error("원본 동영상을 선택해 주세요.");
  if (!formats[preset] || ![720, 1080].includes(resolution) || (!hasRange && (!Number.isFinite(duration) || duration <= 0))) {
    throw new Error("동영상 출력 설정을 확인해 주세요.");
  }
  const width = resolution;
  const height = width * 16 / 9;
  const format = formats[preset];
  headline = typeof headline === "string" ? headline.replace(/\s+/gu, " ").trim().slice(0, 110) : "";
  const input = new Input({formats:ALL_FORMATS, source:new BlobSource(source)});
  try {
    onProgress("analyzing", 5);
    const track = await input.getPrimaryVideoTrack();
    if (!track || !await track.canDecode()) throw new Error("브라우저에서 읽을 수 있는 동영상 파일을 선택해 주세요.");
    const audio = await input.getPrimaryAudioTrack();
    const origin = await track.getFirstTimestamp();
    const total = await track.computeDuration() - origin;
    if (!Number.isFinite(total) || total <= 0) throw new Error("영상 길이를 확인할 수 없습니다.");
    const warnings = [];
    const imported = Boolean((sourceCaptionSignature && captions.length) || selectionCaptions.length);
    const suppliedSpeech = selectionCaptions.length ? selectionCaptions : captions;
    if (imported && suppliedSpeech.some((cue,index) => !Number.isFinite(cue.start) || !Number.isFinite(cue.end) ||
      cue.start < 0 || cue.end > total + .5 || cue.end <= cue.start || (index > 0 && cue.start < suppliedSpeech[index - 1].end))) {
      throw new Error("원본 SRT의 시간 범위나 자막 겹침을 확인해 주세요.");
    }
    if (!["smart","full","activity"].includes(selectionStrategy)) throw new Error("구간 분석 방식을 확인해 주세요.");
    const requestedMode = clipHeadMode({headlineMode,headline,showHeadline,portraitAutoHeadline,format});
    if (!["auto","wasm","webgpu"].includes(asrBackend)) throw new Error("음성 인식 장치 설정을 확인해 주세요.");
    const settings = {preset,width,height,strictBounds:hasRange,captionStyle,autoCaptions,language,sourceCaptionSignature,showHeadline,
      headlineMode:headlineMode ?? requestedMode,portraitAutoHeadline,profile,asrGlossaryMode,asrBackend,sharedTranscript,
      selectionStrategy,backgroundMusic:musicSettings(backgroundMusic),
      glossary:Array.isArray(glossary) ? glossary.filter(term => typeof term === "string").slice(0,20) : []};
    const [fingerprint,contentDigest] = await Promise.all([sourceFingerprint(source),sourceContentDigest(source)]);
    const sourceInfo = {duration:total,videoStart:origin,fingerprint,contentDigest,
      selectedAudioTrack:audio ? String(audio.id ?? "primary") : null};
    let windows;
    let selection = "uniform";
    let selectionDetails = [];
    let selectionReport, clipReport;
    let selectionTranscript;
    const audioDecodable = audio && await audio.canDecode();
    const scanOptions = {language,glossary:settings.glossary,asrGlossaryMode,backend:asrBackend,signal,forceNewAsr,
      onWarning(warning) { if (warning.message && !warnings.includes(warning.message)) warnings.push(warning.message); }};
    const chosenProfile = selectionStrategy === "full" && sharedTranscript ? profile : selectionStrategy === "full" ? "quality" : "fast";
    const initialSpeech = suppliedSpeech.map(cue => ({...cue,end:Math.min(total,cue.end)}));
    let selectionSpeech = initialSpeech;
    if (fixedRanges) {
      if (!Array.isArray(fixedRanges) || fixedRanges.length !== count || fixedRanges.some(range => !Array.isArray(range) ||
          range.length !== 2 || !range.every(Number.isFinite) || range[0] < 0 || range[1] <= range[0] || range[1] > total + .000001)) {
        throw new Error("기존 쇼츠의 원본 구간을 확인할 수 없어요.");
      }
      windows = fixedRanges;
      selection = "stored-ranges";
    } else if (hasRange) {
      const frameCount = Math.floor(total * OUTPUT_FPS + 1e-7);
      const minFrames = minDuration * OUTPUT_FPS;
      const maxFrames = maxDuration * OUTPUT_FPS;
      const available = Math.min(count, Math.floor(frameCount / minFrames));
      if (!available) {
        warnings.push(`원본 영상이 최소 길이 ${minDuration}초보다 짧아 쇼츠를 만들 수 없습니다.`);
        onProgress("done", 100);
        return {schemaVersion:1,clips:[],warnings,captions:false,selection:"distributed",source:sourceInfo,settings};
      }
      if (available < count) warnings.push(`겹치지 않는 구간에서 ${available}개를 만들 수 있습니다. 요청은 ${count}개였습니다.`);
      const activity = await analyzeActivity(track, audio, origin, frameCount);
      signal?.throwIfAborted();
      if (!selectionSpeech.length && audioDecodable && selectionStrategy !== "activity") {
        const reads = planSourceSpeech(total,available,selectionStrategy,activity,OUTPUT_FPS);
        try {
          onProgress("scanning-speech",5);
          selectionReport = await readSpeechWindows(audio,sourceInfo,reads,{...scanOptions,profile:chosenProfile,purpose:"selection",
            onProgress({stage,progress}) {
              if (stage === "transcribing") onProgress("scanning-speech",5 + Math.round((progress ?? 0) * .35));
            },
          });
          selectionSpeech = reportSpeech(selectionReport);
          if (!selectionSpeech.length && selectionReport.status !== "completed") {
            warnings.push("구간 선택용 대사를 인식하지 못해 장면과 소리를 비교했어요.");
          }
        } catch (error) {
          if (error.name === "AbortError") throw error;
          warnings.push("구간 선택용 대사를 인식하지 못해 장면과 소리를 비교했어요.");
        }
      }
      selectionTranscript = createTranscriptDocument(sourceInfo,{rawAsrRef:selectionReport?.rawAsrRef,
        origin:imported ? "imported" : "asr",cues:selectionSpeech});
      selectionSpeech = sourceSpeech(selectionTranscript);
      onProgress("select", 44);
      const picked = selectHighlights({duration:total,count:available,minDuration,maxDuration,cues:selectionSpeech,activity,fps:OUTPUT_FPS});
      windows = selectionSpeech.length ? useSourceCaptionEdges(picked.windows,selectionSpeech,{
        minimum:minDuration,maximum:maxDuration,total:frameCount / OUTPUT_FPS,
      }) : picked.windows;
      selectionDetails = picked.details;
      selection = picked.mode === "uniform" ? "distributed" : picked.mode;
    } else {
      windows = planWindows(total, count, duration);
    }
    const useSharedSpeech = Boolean(selectionReport && selectionStrategy === "full" && sharedTranscript);
    const shouldRecognize = autoCaptions || requestedMode === "automatic";
    const contextPadding = hasRange && !fixedRanges && selectionStrategy === "smart" ? 2.5 : .65;
    const clipReads = windows.map(([start,end],i) => ({id:`caption:${start}-${end}`,clipId:`clip-${String(i + 1).padStart(2,"0")}`,
      from:start,until:end,start:Math.max(0,start - contextPadding),end:Math.min(total,end + contextPadding)}));
    const waveforms = [];
    if (shouldRecognize && !initialSpeech.length && !useSharedSpeech && audioDecodable && !signal?.aborted) {
      const begin = hasRange ? 45 : 8;
      onProgress("transcribing", begin);
      try {
        let progressBar = begin;
        clipReport = await readSpeechWindows(audio,sourceInfo,clipReads,{...scanOptions,profile,purpose:"captions",
          onSamples(pcm,index) {
            const {start,from,until} = clipReads[index];
            if (autoCaptions) waveforms[index] = waveformPeaks(pcm.subarray(Math.round((from - start) * SPEECH_SAMPLE_RATE),
              Math.round((until - start) * SPEECH_SAMPLE_RATE)));
          },
          onProgress: ({stage, progress}) => {
            const percent = (progress ?? 0) / 100;
            const weight = stage === "detecting-speech" ? .08 * percent
              : stage === "loading-model" ? .08 + .32 * percent
              : stage === "transcribing" ? .4 + .6 * percent : 0;
            const advancing = begin + (97 - begin) * weight;
            progressBar = Math.max(progressBar, Math.round(advancing));
            onProgress("transcribing", progressBar);
          },
        });
      } catch (error) {
        if (error.name === "AbortError") throw error;
        clipReport = {status:"failed",rawAsrRef:null,windows:clipReads.map(read => ({...read,cues:[],status:"failed"}))};
        warnings.push("음성 인식을 시작하지 못했어요. 실패한 구간만 다시 시도하거나 SRT를 가져올 수 있어요.");
      }
    }
    let refinement;
    let contextSpeech = [];
    if (clipReport && hasRange && !fixedRanges && selectionStrategy === "smart" && !signal?.aborted) {
      contextSpeech = clipReport.windows.map(window => reportSpeech({windows:[window]},{includePadding:true}));
      windows = useSourceCaptionEdges(windows,[],{minimum:minDuration,maximum:maxDuration,total,
        perClipSpeech:contextSpeech,readBounds:clipReads,maxShift:1.5});
      // The existing read covers the confirmed cuts. Move only the ownership boundary, never the audio clock.
      clipReport.windows = clipReport.windows.map((window,index) => ({...window,from:windows[index][0],until:windows[index][1]}));
    } else if (useSharedSpeech && shouldRecognize && audioDecodable && selectionSpeech.length && !signal?.aborted) {
      const reviewed = await refineSelectedSourceSpeech(audio,sourceInfo,selectionSpeech,windows,{...scanOptions,profile,
        onProgress:() => onProgress("refining-speech",96)});
      refinement = reviewed.summary;
      if (refinement?.windows.length) {
        selectionTranscript = createTranscriptDocument(sourceInfo,{rawAsrRef:selectionReport.rawAsrRef,cues:reviewed.speech,
          revision:selectionTranscript.transcriptRevision,alignmentRevision:Number(refinement.recoveredWords > 0)});
        selectionSpeech = sourceSpeech(selectionTranscript);
      }
    }
    const finalizedReport = useSharedSpeech ? selectionReport : clipReport;
    const transcript = useSharedSpeech ? selectionTranscript : createTranscriptDocument(sourceInfo,{rawAsrRef:finalizedReport?.rawAsrRef,
      origin:imported ? "imported" : "asr",cues:initialSpeech.length ? initialSpeech : useSharedSpeech ? selectionSpeech
        : clipReport ? reportSpeech(clipReport) : selectionSpeech});
    const revisionId = crypto.randomUUID();
    const speech = sourceSpeech(transcript);
    const coverage = speechCoverage(selectionReport?.windows || [],total);
    const recognition = {coverage,sharedTranscript:useSharedSpeech,selectedProfile:profile,
      selection:selectionReport && publicRecognitionReport(selectionReport),clips:clipReport && publicRecognitionReport(clipReport),refinement};
    const check = shouldRecognize && !imported ? await koreanDraftChecker(speech,settings,warnings,onProgress) : null;
    await loadCaptionFont(speech,captionStyle);
    const metrics = captionMeasurer(width,captionStyle);
    const clips = windows.map(([start,end],index) => {
      const number = String(index + 1).padStart(2, "0");
      const relevantSpeech = clipReport ? speech.filter(cue => cue.windowId === clipReads[index].id) : speech;
      const segments = clipSpeech(relevantSpeech,start,end);
      const cues = shouldRecognize || captions.length ? buildClipCues(segments,{origin:imported ? "imported" : "asr",
        metrics,start,end,glossary:settings.glossary,check,speech}) : [];
      const {retryWindowIds,hasCancelled} = recognitionProblem(finalizedReport,{...clipReads[index],start,end},useSharedSpeech);
      const audioStatus = retryWindowIds.length && cues.length ? "recognition-partial" : cues.length ? "captioned"
        : retryWindowIds.length ? hasCancelled ? "recognition-cancelled" : "recognition-error"
        : imported ? "srt-gap" : !audio ? "no-audio" : !audioDecodable ? "unreadable" : "no-speech";
      const selectionContext = contextSpeech[index]?.length ? contextSpeech[index] : useSharedSpeech || imported ? speech : selectionSpeech;
      const selectionEvidence = highlightEvidence([start,end],selectionContext,
        {reason:selectionDetails[index]?.reason, coverage:selectionReport ? coverage.percent : null,revision:transcript.transcriptRevision});
      const contextWindow = contextSpeech[index]?.length ? clipReport.windows[index] : null;
      if (contextWindow) selectionEvidence.contextCoverage = {sourceStart:contextWindow.start,sourceEnd:contextWindow.end};
      return {id:`clip-${number}`,start,end,clipRevision:1,usesTranscriptRevision:transcript.transcriptRevision,captionTimebase:"clip-seconds",
        selectionReason:selectionDetails[index] ? selectionReasons[selectionEvidence.reasonCode] || "" : "",
        selectionEvidence,transcriptSegments:relevantSpeech.filter(cue => cue.end > start && cue.start < end),
        neighborSegments:selectionContext.filter(cue =>
          (cue.end <= start && cue.end >= start - 3) || (cue.start >= end && cue.start <= end + 3)),
        cues,waveform:waveforms[index] || [],audioStatus,retryWindowIds,reviewed:false};
    });
    const draft = {schemaVersion:1,clips,warnings,selection,source:sourceInfo,settings,recognition,transcriptRef:transcriptRef(transcript,revisionId)};
    draft.contextRanking = await checkContextAlternatives(clips,onProgress,{transcriptRevision:transcript.transcriptRevision,signal});
    for (const clip of clips) {
      const suggestion = requestedMode === "automatic" && !signal?.aborted ? await suggestBrowserHeadline(draft,clip,{useCueTimeline:true}) : null;
      setInitialHeadline(clip,{mode:requestedMode,text:headline,suggestion,revision:headlineRevisions(draft,clip)});
      if (!autoCaptions && !captions.length) clip.cues = [];
      clip.originalCues = structuredClone(clip.cues);
    }
    const incomplete = clips.filter(clip => clip.retryWindowIds.length).length;
    if (incomplete) warnings.push(`쇼츠 ${clips.length}개 중 ${incomplete}개는 인식하지 못한 구간이 있어요. 성공한 자막은 남겼어요.`);
    if (!hasRange && windows.some(([start,end]) => end - start < duration - .03)) warnings.push("원본 길이에 맞춰 쇼츠 길이를 조정했습니다.");
    if (!hasRange && windows.some(([start], index) => index > 0 && start < windows[index - 1][1] - .03)) warnings.push("원본이 짧아 일부 쇼츠의 영상 구간이 겹칩니다.");
    if (imported && clips.some(clip => clip.audioStatus === "srt-gap")) warnings.push("가져온 SRT에 자막이 없는 쇼츠가 있어요. 원음을 확인하고 자막을 추가하거나 자막 없이 내보낼지 선택해 주세요.");
    onProgress("review", 100);
    await saveTranscriptDocument(revisionId,transcript).catch(() => {});
    await saveTranscriptReview(draft).catch(() => {});
    draft.captions = clips.some(clip => clip.cues.length);
    draft.captionProfile = imported ? "imported" : finalizedReport?.status === "failed" && !draft.captions ? "unavailable" : profile;
    return draft;
  } finally {
    input.dispose();
  }
}

export async function retranscribeBrowserDraft(source, previous, {profile,asrBackend,onProgress,signal} = {}) {
  if (!await verifyBrowserSource(source,previous?.source)) {
    throw new Error("이 작업에 사용한 원본을 다시 연결해 주세요.");
  }
  const settings = previous.settings;
  const chosen = ["precise","quality","fast"].includes(profile) ? profile :
    ["precise","quality","fast"].includes(settings.profile) ? settings.profile : "quality";
  const fixedRanges = previous.clips.map(clip => [clip.start,clip.end]);
  const updated = await prepareLocalShorts(source,{...settings, resolution:settings.width, count:fixedRanges.length,
    autoCaptions:true,sourceCaptionSignature:"",selectionStrategy:"activity",fixedRanges,forceNewAsr:true,
    profile:chosen,asrBackend:asrBackend ?? settings.asrBackend ?? "auto",onProgress,signal});
  const hasStoredTrack = previous.source.selectedAudioTrack != null;
  if (hasStoredTrack && previous.source.selectedAudioTrack !== updated.source.selectedAudioTrack) {
    throw new Error("저장된 작업과 같은 오디오 트랙을 사용해 주세요.");
  }
  updated.settings.strictBounds = settings.strictBounds;
  for (const [index, clip] of updated.clips.entries()) {
    const old = previous.clips[index];
    clip.clipRevision = old.clipRevision || 1;
    if (clip.headline) clip.headline.clipRevision = clip.clipRevision;
    clip.selectionReason = old.selectionReason;
    clip.previousApprovedCues = old.cues.map(({id,start,end,text}) => ({id,start,end,text}));
    if (["manual","none","disabled"].includes(old.headlineMode) || (!old.headlineMode && old.title)) {
      setInitialHeadline(clip,{mode:old.headlineMode || "manual",text:old.title,revision:headlineRevisions(updated,clip)});
    }
    const priorEdits = new Set((previous.correctionEvents ?? []).filter(event => event.clipId === old.id && event.actor === "editor")
      .map(event => event.cueId));
    const confirmed = old.cues.filter(cue => priorEdits.has(cue.id) ||
      (!cue.corrections?.some(proposal => proposal.automatic && proposal.status === "applied" && proposal.text === cue.text) &&
        cue.originalText != null && cue.text !== cue.originalText));
    for (const cue of confirmed) {
      const overlapping = clip.cues.filter(next => next.end > cue.start && next.start < cue.end);
      clip.cues = clip.cues.filter(next => !overlapping.includes(next));
      clip.cues.push({...structuredClone(cue),retainedUserEdit:true,
        ...(overlapping.length ? {retranscriptionAlternatives:overlapping.map(({start,end,text}) => ({start,end,text}))} : {})});
    }
    if (confirmed.length) {
      clip.cues.sort((left,right) => left.start - right.start);
      clip.originalCues = structuredClone(clip.cues);
      if (clip.headlineMode === "automatic") invalidateHeadline(clip,clip.usesTranscriptRevision);
    }
  }
  updated.captions = updated.clips.some(clip => clip.cues.length);
  await saveTranscriptReview(updated).catch(() => {});
  return updated;
}

/** Retry just the failed windows that contributed to a clip. Keep every prior cue and title edit. */
export async function retryBrowserCaptions(source, previous, {clipId, profile, asrBackend, onProgress = () => {}, signal} = {}) {
  signal?.throwIfAborted();
  if (!await verifyBrowserSource(source,previous?.source)) {
    throw new Error("이 작업에 사용한 원본을 다시 연결해 주세요.");
  }
  const draft = ensureTranscriptView(structuredClone(previous));
  const clip = draft.clips.find(item => item.id === clipId);
  const shared = draft.recognition?.sharedTranscript;
  const slot = shared ? "selection" : "clips";
  const old = draft.recognition?.[slot];
  const windows = old?.windows.filter(window => clip?.retryWindowIds?.includes(window.id)) || [];
  if (!clip || !windows.length || clip.reviewed || draft.captionProfile === "imported") return draft;
  const input = new Input({formats:ALL_FORMATS,source:new BlobSource(source)});
  try {
    const audio = await input.getPrimaryAudioTrack();
    if (!audio || !await audio.canDecode()) throw new Error("이 원본의 음성을 읽을 수 없어요.");
    const {settings} = draft;
    const requestedProfile = settings.profile ?? draft.captionProfile;
    const backend = asrBackend ?? settings.asrBackend ?? "auto";
    const sameConfig = (profile == null || profile === requestedProfile) && backend === (settings.asrBackend ?? "auto");
    const report = await readSpeechWindows(audio,draft.source,windows,{
      language:settings.language,profile:profile ?? requestedProfile,backend,glossary:settings.glossary,
      asrGlossaryMode:settings.asrGlossaryMode,rawAsrRef:sameConfig ? old.rawAsrRef : null,signal,purpose:shared ? "selection" : "captions",
      onProgress:({progress}) => onProgress("transcribing",progress),
    });
    const revision = draft.transcriptRef.transcriptRevision + 1;
    const newSpeech = sourceSpeech(createTranscriptDocument(draft.source,{rawAsrRef:report.rawAsrRef,cues:reportSpeech(report),revision}));
    const replacements = new Map(publicRecognitionReport(report).windows.map(window => [window.id,window]));
    const summary = old.windows.map(window => replacements.get(window.id) ?? window);
    const done = summary.every(window => ["succeeded", "no-speech"].includes(window.status));
    draft.recognition[slot] = {...old,rawAsrRef:old.rawAsrRef || report.rawAsrRef,windows:summary,status:done ? "completed" : "partial"};
    if (shared) draft.recognition.coverage = speechCoverage(summary,draft.source.duration);
    const affected = draft.clips.filter(item => !item.reviewed && item.retryWindowIds?.some(id => replacements.has(id)));
    const check = !signal?.aborted && await koreanDraftChecker(newSpeech,settings,draft.warnings,onProgress);
    const metrics = captionMeasurer(settings.width,settings.captionStyle);
    for (const item of affected) {
      const {start,end} = item;
      const scoped = newSpeech.filter(cue => item.retryWindowIds.includes(cue.windowId));
      const candidates = clipSpeech(scoped,start,end);
      const recovered = buildClipCues(candidates,{origin:"asr",metrics,start,end,glossary:settings.glossary,check,speech:newSpeech})
        .filter(cue => !item.cues.some(prior => prior.end > cue.start && prior.start < cue.end))
        .map((cue,index) => ({...cue,id:`retry-${revision}-${index + 1}`}));
      const {retryWindowIds} = recognitionProblem(draft.recognition[slot],{...item,clipId:item.id},shared);
      item.retryWindowIds = retryWindowIds;
      if (recovered.length) {
        item.usesTranscriptRevision = revision;
        item.cues.push(...recovered);
        item.cues.sort((a,b) => a.start - b.start);
        item.originalCues = (item.originalCues || []).concat(structuredClone(recovered)).sort((a,b) => a.start - b.start);
        const allSegments = new Map((item.transcriptSegments || []).concat(scoped).map(cue => [cue.id,cue]));
        item.transcriptSegments = [...allSegments.values()].sort((a,b) => a.start - b.start);
        invalidateHeadline(item,revision);
      }
      item.audioStatus = item.cues.length ? retryWindowIds.length ? "recognition-partial" : "captioned"
        : retryWindowIds.length ? "recognition-error" : "no-speech";
    }
    if (newSpeech.length) {
      const previousDocument = await loadTranscriptDocument(draft.transcriptRef).catch(() => null);
      const previousSpeech = previousDocument ? sourceSpeech(previousDocument) : draft.clips.flatMap(item => item.transcriptSegments || []);
      const combined = [...new Map(previousSpeech.concat(newSpeech).map(cue => [cue.id,cue])).values()];
      const transcript = createTranscriptDocument(draft.source,{rawAsrRef:draft.recognition[slot].rawAsrRef,cues:combined,revision,
        alignmentRevision:draft.transcriptRef.alignmentRevision});
      draft.transcriptRef = transcriptRef(transcript,draft.transcriptRef.revisionId);
      if (draft.transcriptRef.revisionId) await saveTranscriptDocument(draft.transcriptRef.revisionId,transcript).catch(() => {});
    }
    draft.captions = draft.clips.some(item => item.cues.length);
    if (draft.captionProfile === "unavailable" && draft.captions) draft.captionProfile = settings.profile ?? "quality";
    await saveTranscriptReview(draft).catch(() => {});
    return draft;
  } finally {
    input.dispose();
  }
}

export async function recheckLocalCaption(source,draft,clip,cue,{onProgress,signal} = {}) {
  signal?.throwIfAborted();
  if (!await verifyBrowserSource(source,draft?.source)) {
    throw new Error("검수한 원본과 같은 파일을 선택해 주세요.");
  }
  const current = draft.clips?.find(item => item.id === clip?.id);
  const cueLength = Math.round((cue?.end - cue?.start) * 1_000_000) / 1_000_000;
  if (!current || !Number.isFinite(cue?.start) || !Number.isFinite(cue?.end) || cue.start < 0 ||
      cue.end > current.end - current.start + .000001 || cueLength < .5 || cueLength > 12) {
    throw new Error("0.5초에서 12초 사이의 자막 구간을 선택해 주세요.");
  }
  const {audioTermProposal,termsForAudioCue} = await import("./caption-orthography.mjs");
  const glossary = termsForAudioCue(cue.text,draft.settings?.glossary);
  if (!glossary.length) return null;
  const input = new Input({formats:ALL_FORMATS,source:new BlobSource(source)});
  try {
    const track = await input.getPrimaryVideoTrack();
    const audio = await input.getPrimaryAudioTrack();
    if (!track || !audio || !await audio.canDecode()) throw new Error("이 클립에서 음성을 읽을 수 없습니다.");
    const origin = await track.getFirstTimestamp();
    const from = origin + current.start + cue.start, to = origin + current.start + cue.end;
    const pcm = await speechAudio(audio,from,to);
    const {recheckCaptionAudio} = await import("./caption-transcribe.mjs");
    const decoded = await recheckCaptionAudio(pcm.subarray(0,12 * SPEECH_SAMPLE_RATE),{glossary,language:"ko",signal,onProgress});
    return audioTermProposal(cue,glossary,decoded);
  } finally {
    input.dispose();
  }
}

/** Render a saved caption revision. The approved path reads no speech-model output. */
export async function renderDraftShorts(source, revision, {requireReview = true, includeRevision = false, onProgress = () => {}} = {}) {
  const draft = ensureTranscriptView(structuredClone(revision));
  if (draft?.schemaVersion !== 1 || !Array.isArray(draft.clips) || draft.clips.length > 20) {
    throw new Error("자막 검수본을 다시 열어 주세요.");
  }
  const {clips, warnings, selection} = draft;
  const result = {clips:[],warnings:[...(warnings || [])],captions:false,selection,source:draft.source,reviewed:requireReview};
  if (!clips.length) {
    onProgress("done",100);
    return result;
  }
  if (!await verifyBrowserSource(source,draft.source)) {
    throw new Error("검수한 원본과 다른 파일입니다. 같은 원본을 선택해 주세요.");
  }
  const {preset,width,captionStyle,strictBounds} = draft.settings || {};
  const format = formats[preset];
  if (!format || ![720,1080].includes(width)) throw new Error("쇼츠 포맷 설정을 다시 확인해 주세요.");
  const height = width * 16 / 9;
  for (const [index,clip] of clips.entries()) {
    if (!Number.isFinite(clip.start) || !Number.isFinite(clip.end) || clip.start < 0 || clip.end <= clip.start || clip.end > draft.source?.duration + .000001) {
      throw new Error(`쇼츠 ${index + 1}의 원본 범위를 확인해 주세요.`);
    }
    if (requireReview && (!clip.reviewed || (!clip.cues?.length && !["no-audio","no-speech"].includes(clip.audioStatus) && !clip.allowEmpty))) {
      throw new Error(`쇼츠 ${index + 1}의 자막 검수를 완료해 주세요.`);
    }
    if (requireReview && !headlineReady(clip)) throw new Error(`쇼츠 ${index + 1}의 제목도 확인해 주세요.`);
  }
  await loadCaptionFont(clips.flatMap(clip => clip.cues),captionStyle);
  const metrics = captionMeasurer(width,captionStyle);
  const approved = clips.map((clip,index) => {
    try { return approveCaptionCues(clip.cues,clip.end - clip.start,metrics,clip.originalCues); }
    catch (error) { throw new Error(`쇼츠 ${index + 1} · ${error.message}`); }
  });
  if (!await canEncodeVideo("avc",{width,height,bitrate:2_900_000})) {
    throw new Error("이 브라우저에서 H.264 MP4를 만들 수 없습니다. 최신 Chrome에서 다시 시도해 주세요.");
  }
  const input = new Input({formats:ALL_FORMATS,source:new BlobSource(source)});
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !await track.canDecode()) throw new Error("동영상 원본을 다시 불러와 주세요.");
    const audio = await input.getPrimaryAudioTrack();
    const origin = await track.getFirstTimestamp();
    const total = await track.computeDuration() - origin;
    if (Math.abs(total - draft.source.duration) > 1 / OUTPUT_FPS) throw new Error("원본 길이가 검수본과 다릅니다.");
    const plan = await audioPlan(audio,new Mp4OutputFormat(),musicSettings(draft.settings.backgroundMusic));
    for (const [index,{start,end,title,selectionReason}] of clips.entries()) {
      const number = String(index + 1).padStart(2,"0");
      const captions = approved[index];
      const headline = String(title || "").replace(/\s+/gu," ").trim().slice(0,110);
      if (headline && document.fonts) await document.fonts.load("800 48px Pretendard",headline).catch(() => {});
      const clip = await renderClip({track,audio,plan,preset:format,width,height,captions,captionStyle,headline,origin,start,end,strictBounds,
        onProgress: progress => onProgress("rendering",Math.min(99,Math.ceil((index + progress) / clips.length * 99))),
      });
      const srt = captions.length ? new Blob([approvedSrt(captions)],{type:"application/x-subrip;charset=utf-8"}) : null;
      result.clips.push({...clip,srt,filename:`clip-${number}.mp4`,title:headline || `${format.name} 쇼츠 ${number}`,
        headlineText:headline,selectionReason});
      result.captions ||= Boolean(srt);
    }
    if (includeRevision) result.editRevision = draft;
    if (requireReview) await saveTranscriptReview(draft).catch(() => {});
    onProgress("done",100);
    return result;
  } finally {
    input.dispose();
  }
}

export async function renderLocalShorts(source, options = {}) {
  const update = options.onProgress || (() => {});
  const draft = await prepareLocalShorts(source,{...options,onProgress:(stage,percent) => update(stage,Math.floor(percent * .4))});
  if (!draft.clips.length) {
    update("done",100);
    return draft;
  }
  if (options.autoCaptions && draft.captionProfile === "unavailable") throw new Error(draft.warnings.at(-1));
  return renderDraftShorts(source,draft,{requireReview:false,includeRevision:options.includeRevision,
    onProgress:(stage,percent) => update(stage,40 + Math.floor(percent * .6))});
}
