import {
  ALL_FORMATS, AudioBufferSink, AudioSampleSink, AudioSampleSource, BlobSource, BufferTarget, CanvasSink, CanvasSource,
  EncodedAudioPacketSource, EncodedPacketSink, Input, Mp4OutputFormat, Output, canEncodeAudio, canEncodeVideo,
} from "./mediabunny.min.mjs";
import {captionPhrases, drawCaption, spokenHeadline} from "./caption-layout.mjs";

const formats = {
  lecture: { name: "강의·교육", layout: "panel", color: "#101513", accent: "#a6f36c", top: 518, height: 842 },
  review: { name: "제품·리뷰", layout: "blur", color: "#101922", accent: "#8bddfa", top: 536, height: 824 },
  sports: { name: "스포츠", layout: "panel", color: "#081c39", accent: "#ffd548", top: 518, height: 842 },
  creator: { name: "크리에이터", layout: "fill", color: "#091310", accent: "#58e3d2" },
  interview: { name: "인터뷰", layout: "fill", color: "#171212", accent: "#ffd0ab" },
  gaming: { name: "게임·콘텐츠", layout: "panel", color: "#151023", accent: "#bba1ff", top: 518, height: 842 },
  brand: { name: "브랜드", layout: "blur", color: "#1a1219", accent: "#ff9f84", top: 526, height: 834 },
};
const CANVAS_HEIGHT = 1920;
const HEADLINE_TOP = 110;
const HEADLINE_BOTTOM = 438;
const HEADLINE_CENTER = 286;
const HEADLINE_INK_BOTTOM = 430;
const HEADSPACE_RECLAIM = 120;
const OUTPUT_FPS = 30;
const MAX_ANALYSIS_POINTS = 100;
const SPEECH_SAMPLE_RATE = 16000;

function fit(ctx, frame, x, y, width, height, mode) {
  const fill = mode === "fill";
  const ratio = (fill ? Math.max : Math.min)(width / frame.width, height / frame.height);
  const drawW = frame.width * ratio;
  const drawH = frame.height * ratio;
  const imageTop = fill ? y + (height - drawH) / 2 : y;
  ctx.drawImage(frame, x + (width - drawW) / 2, imageTop, drawW, drawH);
}

function layoutHeadline(ctx, width, text) {
  if (!text) return null;
  const size = Math.round(82 * width / 1080);
  const font = `800 ${size}px Pretendard, "Noto Sans CJK KR", sans-serif`;
  const maxWidth = width * .81;
  ctx.font = font;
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
  ctx.fillStyle = preset.color;
  ctx.fillRect(0, 0, width, height);
  if (preset.layout === "fill") {
    fit(ctx, frame, 0, 0, width, height, "fill");
  } else {
    const reclaim = title ? 0 : HEADSPACE_RECLAIM;
    const panelTop = Math.round(height * (preset.top - reclaim) / CANVAS_HEIGHT);
    const panelBottom = Math.round(height * (preset.top + preset.height) / CANVAS_HEIGHT);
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
  if (caption) drawCaption(ctx, canvas, caption, at, captionStyle, preset);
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
        const samples = new Float32Array(Math.min(sample.numberOfFrames, 2048));
        if (samples.length) {
          for (let channel = 0; channel < Math.min(2, sample.numberOfChannels); channel++) {
            sample.copyTo(samples, {planeIndex:channel, frameCount:samples.length, format:"f32-planar"});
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
  const peakMotion = Math.max(0, ...motion);
  const peakAudio = Math.max(0, ...levels);
  const strongMotion = peakMotion >= .04;
  const variableAudio = levels.length > 1 && peakAudio >= .025 && peakAudio - Math.min(...levels) >= .02;
  if (!strongMotion && !variableAudio) return null;
  const points = frames.map((frame, index) => ({
    frame,
    weight: (strongMotion ? Math.min(1, (motion[index] || 0) / .15) : 0)
      + (variableAudio ? Math.min(1, (levels[index] || 0) / Math.max(.06, peakAudio * .75)) : 0),
  }));
  const quietLevel = Math.max(.01, peakAudio * .18);
  const boundaries = frames.filter((_, index) => index > 0 && (
    (strongMotion && motion[index] >= Math.max(.075, peakMotion * .38))
    || (variableAudio && (levels[index] < quietLevel) !== (levels[index - 1] < quietLevel))
  ));
  return {points, boundaries, interval};
}

function lowerBound(items, wanted) {
  let lo = 0;
  let hi = items.length;
  while (lo < hi) {
    const middle = (lo + hi) >> 1;
    if (items[middle] < wanted) lo = middle + 1;
    else hi = middle;
  }
  return lo;
}

function planRangeWindows(frameCount, count, minFrames, maxFrames, activity) {
  const preferred = Math.min(Math.floor(frameCount / count), Math.round((minFrames + maxFrames) / 2));
  const distributed = Array.from({length:count}, (_, index) => {
    const left = Math.floor(frameCount * index / count);
    const right = Math.floor(frameCount * (index + 1) / count);
    const start = left + Math.floor((right - left - preferred) / 2);
    return [start, start + preferred];
  });
  if (!activity) return distributed;

  const { points, interval } = activity;
  const boundaries = [0, ...activity.boundaries, frameCount];
  const pointFrames = points.map(point => point.frame);
  const scoreTotals = [0];
  for (const point of points) scoreTotals.push(scoreTotals.at(-1) + point.weight);
  const maxStart = frameCount - minFrames;
  const starts = new Set([0, maxStart, ...distributed.map(([start]) => start)]);
  for (const point of points) {
    starts.add(Math.min(maxStart, point.frame));
    starts.add(Math.max(0, Math.min(maxStart, point.frame - Math.round(preferred / 2))));
  }
  const distanceToBoundary = frame => {
    const index = lowerBound(boundaries, frame);
    return Math.min(Math.abs(frame - (boundaries[index] ?? frameCount)), Math.abs(frame - (boundaries[index - 1] ?? 0)));
  };
  const range = Math.max(OUTPUT_FPS, maxFrames - minFrames);
  const candidates = [];
  for (const start of starts) {
    const endLimit = Math.min(frameCount, start + maxFrames);
    const nearestBoundaries = boundaries.slice(lowerBound(boundaries, start + minFrames), lowerBound(boundaries, endLimit + 1));
    const ends = new Set([start + minFrames, Math.min(endLimit, start + preferred), endLimit, ...nearestBoundaries]);
    for (const end of ends) {
      const sum = scoreTotals[lowerBound(pointFrames, end)] - scoreTotals[lowerBound(pointFrames, start)];
      const activityDensity = sum * interval / (end - start);
      const edgeScore = [start, end].reduce((score, frame) => score + Math.max(0, 1 - distanceToBoundary(frame) / (OUTPUT_FPS * 1.2)), 0);
      const lengthDifference = Math.abs(end - start - preferred) / range;
      candidates.push({start, end, score:activityDensity + .30 * edgeScore - .30 * lengthDifference});
    }
  }
  candidates.sort((first, second) => first.end - second.end || first.start - second.start);
  const endFrames = candidates.map(candidate => candidate.end);
  const predecessors = candidates.map(candidate => lowerBound(endFrames, candidate.start + 1));
  // Choose an exact-size maximum-score set of pairwise disjoint intervals.
  const columns = candidates.length + 1;
  const decisions = [];
  let previous = new Float64Array(columns);
  for (let selected = 0; selected < count; selected++) {
    const current = new Float64Array(columns);
    const take = new Uint8Array(columns);
    current[0] = -Infinity;
    for (let index = 0; index < candidates.length; index++) {
      const score = previous[predecessors[index]] + candidates[index].score;
      take[index + 1] = score > current[index] ? 1 : 0;
      current[index + 1] = take[index + 1] ? score : current[index];
    }
    previous = current;
    decisions.push(take);
  }
  if (!Number.isFinite(previous[columns - 1])) return distributed;
  const selected = [];
  let column = columns - 1;
  for (let remaining = count; remaining > 0 && column > 0;) {
    if (decisions[remaining - 1][column]) {
      const {start, end} = candidates[column - 1];
      selected.push([start, end]);
      column = predecessors[column - 1];
      remaining--;
    } else {
      column--;
    }
  }
  return selected.length === count ? selected.reverse() : distributed;
}

async function audioPlan(track, format) {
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

async function copyAudio(track, outTrack, plan, start, end) {
  const sink = new EncodedPacketSink(track);
  const first = await sink.getPacket(start) ?? await sink.getFirstPacket();
  const stop = await sink.getPacket(end);
  let metadata = {decoderConfig:plan.decoderConfig};
  for await (const packet of sink.packets(first ?? undefined, stop ?? undefined)) {
    if (packet.timestamp < start) continue;
    if (packet.timestamp >= end) break;
    await outTrack.add(packet.clone({timestamp: packet.timestamp - start}), metadata);
    metadata = undefined;
  }
}

async function encodeAudio(track, outTrack, start, end, strictBounds) {
  for await (const sample of new AudioSampleSink(track).samples(start, end)) {
    try {
      if (sample.timestamp >= start && sample.timestamp < end) {
        const framesToKeep = Math.floor((end - sample.timestamp) * sample.sampleRate + 1e-7);
        if (strictBounds && framesToKeep < sample.numberOfFrames) {
          if (framesToKeep < 1) continue;
          const trimmed = sample.trim(0, framesToKeep);
          try {
            trimmed.setTimestamp(trimmed.timestamp - start);
            await outTrack.add(trimmed);
          } finally {
            trimmed.close();
          }
        } else {
          sample.setTimestamp(sample.timestamp - start);
          await outTrack.add(sample);
        }
      }
    } finally {
      sample.close();
    }
  }
}

async function speechAudio(track, start, end) {
  const sampleRate = await track.getSampleRate();
  const length = Math.max(1, Math.ceil((end - start) * sampleRate));
  const outputLength = Math.max(1, Math.ceil((end - start) * SPEECH_SAMPLE_RATE));
  const context = new OfflineAudioContext(1, outputLength, SPEECH_SAMPLE_RATE);
  const mono = context.createBuffer(1, length, sampleRate);
  const samples = mono.getChannelData(0);
  for await (const {buffer, timestamp} of new AudioBufferSink(track).buffers(start - .1, end)) {
    const offset = Math.round((timestamp - start) * sampleRate);
    const first = Math.max(0, -offset);
    const stop = Math.min(buffer.length, length - offset);
    const channels = Array.from({length:buffer.numberOfChannels}, (_, index) => buffer.getChannelData(index));
    for (const channel of channels) {
      for (let index = first; index < stop; index++) {
        samples[offset + index] += channel[index] / channels.length;
      }
    }
  }
  const source = context.createBufferSource();
  source.buffer = mono;
  source.connect(context.destination);
  source.start();
  return (await context.startRendering()).getChannelData(0);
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
      else await encodeAudio(audio, audioStream, origin + start, origin + end, strictBounds);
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

/** Process user-provided local video without uploading it. */
export async function renderLocalShorts(source, {
  count, preset = "lecture", duration = 35, resolution = 720, captions = [],
  captionStyle = {}, headline = "", showHeadline, autoCaptions = false, language = "auto",
  minDuration, maxDuration, onProgress = () => {},
} = {}) {
  const hasRange = minDuration !== undefined || maxDuration !== undefined;
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error("쇼츠 개수는 0~20개입니다.");
  if (hasRange && (!Number.isInteger(minDuration) || !Number.isInteger(maxDuration)
      || minDuration < 5 || maxDuration > 90 || minDuration > maxDuration)) {
    throw new Error("쇼츠 길이는 5~90초 사이의 정수로 입력하고 최소 길이를 최대 길이 이하로 설정해 주세요.");
  }
  if (!count) return {clips:[], warnings:[], captions:false, selection:"skipped"};
  if (!(source instanceof Blob)) throw new Error("원본 동영상을 선택해 주세요.");
  if (!formats[preset] || ![720, 1080].includes(resolution) || (!hasRange && (!Number.isFinite(duration) || duration <= 0))) {
    throw new Error("동영상 출력 설정을 확인해 주세요.");
  }
  const width = resolution;
  const height = width * 16 / 9;
  headline = typeof headline === "string" ? headline.replace(/\s+/gu, " ").trim().slice(0, 110) : "";
  if (!await canEncodeVideo("avc", {width, height, bitrate: 2_900_000})) {
    throw new Error("이 브라우저에서 H.264 MP4를 만들 수 없습니다. 최신 Chrome에서 다시 시도해 주세요.");
  }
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
    let windows;
    let selection = "uniform";
    if (hasRange) {
      const frameCount = Math.floor(total * OUTPUT_FPS + 1e-7);
      const minFrames = minDuration * OUTPUT_FPS;
      const maxFrames = maxDuration * OUTPUT_FPS;
      const available = Math.min(count, Math.floor(frameCount / minFrames));
      if (!available) {
        warnings.push(`원본 영상이 최소 길이 ${minDuration}초보다 짧아 쇼츠를 만들 수 없습니다.`);
        onProgress("done", 100);
        return {clips:[], warnings, captions:false, selection:"distributed", source:{duration:total}};
      }
      if (available < count) warnings.push(`겹치지 않는 구간에서 ${available}개를 만들 수 있습니다. 요청은 ${count}개였습니다.`);
      const activity = await analyzeActivity(track, audio, origin, frameCount);
      selection = activity ? "activity" : "distributed";
      windows = planRangeWindows(frameCount, available, minFrames, maxFrames, activity)
        .map(([start, end]) => [start / OUTPUT_FPS, end / OUTPUT_FPS]);
    } else {
      windows = planWindows(total, count, duration);
    }
    const format = formats[preset];
    const plan = await audioPlan(audio, new Mp4OutputFormat());
    const automaticHeadline = showHeadline === true && !headline && format.layout !== "fill";
    let recognized = [];
    if ((autoCaptions || automaticHeadline) && !captions.length && audio && await audio.canDecode()) {
      onProgress("transcribing", 8);
      try {
        const {transcribeClips} = await import("./caption-transcribe.mjs");
        let progressBar = 8;
        recognized = await transcribeClips(windows.map(([start, end]) => () => speechAudio(audio, origin + start, origin + end)), {
          language,
          onProgress: ({stage, progress}) => {
            const advancing = stage === "loading-model" ? 8 + .12 * (progress ?? 0) : 20 + .18 * (progress ?? 0);
            progressBar = Math.max(progressBar, Math.round(advancing));
            onProgress("transcribing", progressBar);
          },
        });
      } catch (error) {
        if (autoCaptions) throw error;
        warnings.push("음성을 인식할 수 없어 포맷 이름을 제목으로 사용했습니다.");
      }
    }
    if (autoCaptions && !captions.length) {
      if (!recognized.length) {
        warnings.push(audio ? "이 브라우저에서 원본 음성을 읽을 수 없어 자막을 만들지 못했습니다." : "음성 트랙이 없어 자막을 만들지 못했습니다.");
      } else if (recognized.every(cues => !cues.length)) {
        warnings.push("선택한 구간에서 인식할 수 있는 음성을 찾지 못해 자막을 만들지 못했습니다.");
      } else if (recognized.some(cues => !cues.length)) {
        warnings.push("일부 구간에서 인식할 수 있는 음성을 찾지 못했습니다.");
      }
    }
    const clips = [];
    let hasCaptions = false;
    const fonts = document.fonts;
    const renderStart = recognized.length ? 39 : 6;
    for (const [index, [start, end]] of windows.entries()) {
      const number = String(index + 1).padStart(2, "0");
      const words = recognized[index] || captions.filter(cue => cue.end > start && cue.start < end)
        .map(cue => ({...cue, start:Math.max(0, cue.start - start), end:Math.min(end, cue.end) - start}));
      const title = showHeadline === false ? "" : headline || (automaticHeadline ? spokenHeadline(words, format.name) : "");
      const displayedCaptions = autoCaptions || captions.length ? captionPhrases(words) : [];
      hasCaptions ||= displayedCaptions.length > 0;
      if (fonts && title) await fonts.load("800 48px Pretendard", title).catch(() => {});
      if (fonts && displayedCaptions.length && !["serif", "mono"].includes(captionStyle.font)) {
        await fonts.load("700 48px Pretendard", displayedCaptions.map(cue => cue.words.join(" ")).join(" ")).catch(() => {});
      }
      const clip = await renderClip({track, audio, plan, preset:format, width, height, captions:displayedCaptions,
        captionStyle, headline:title, origin, start, end, strictBounds:hasRange,
        onProgress: progress => onProgress("rendering", Math.min(99, renderStart + Math.ceil((index + progress) / windows.length * (99 - renderStart)))),
      });
      clips.push({...clip, filename:`clip-${number}.mp4`, title:title || `${format.name} 쇼츠 ${number}`});
    }
    if (!hasRange && windows.some(([start,end]) => end - start < duration - .03)) warnings.push("원본 길이에 맞춰 쇼츠 길이를 조정했습니다.");
    if (!hasRange && windows.some(([start], index) => index > 0 && start < windows[index - 1][1] - .03)) warnings.push("원본이 짧아 일부 쇼츠의 영상 구간이 겹칩니다.");
    onProgress("done", 100);
    return {clips, warnings, captions:hasCaptions, selection, source:{duration:total}};
  } finally {
    input.dispose();
  }
}
