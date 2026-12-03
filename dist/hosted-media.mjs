import {
  ALL_FORMATS, AudioSampleSink, AudioSampleSource, BlobSource, BufferTarget, CanvasSink, CanvasSource,
  EncodedAudioPacketSource, EncodedPacketSink, Input, Mp4OutputFormat, Output, canEncodeAudio, canEncodeVideo,
} from "./mediabunny.min.mjs";

const formats = {
  lecture: { name: "강의·교육", layout: "panel", color: "#101513", top: .242, height: .432 },
  review: { name: "제품·리뷰", layout: "blur", color: "#101922", top: .266, height: .385 },
  sports: { name: "스포츠", layout: "panel", color: "#081c39", top: .253, height: .416 },
  creator: { name: "크리에이터", layout: "fill", color: "#091310" },
  interview: { name: "인터뷰", layout: "fill", color: "#171212" },
  gaming: { name: "게임·콘텐츠", layout: "panel", color: "#151023", top: .245, height: .427 },
  brand: { name: "브랜드", layout: "blur", color: "#1a1219", top: .229, height: .458 },
};

function fit(ctx, frame, x, y, width, height, mode) {
  const ratio = (mode === "fill" ? Math.max : Math.min)(width / frame.width, height / frame.height);
  const drawW = frame.width * ratio;
  const drawH = frame.height * ratio;
  ctx.drawImage(frame, x + (width - drawW) / 2, y + (height - drawH) / 2, drawW, drawH);
}

function drawFrame(ctx, canvas, frame, preset, caption) {
  const {width, height} = canvas;
  ctx.fillStyle = preset.color;
  ctx.fillRect(0, 0, width, height);
  if (preset.layout === "fill") {
    fit(ctx, frame, 0, 0, width, height, "fill");
  } else {
    if (preset.layout === "blur") {
      ctx.save();
      ctx.filter = "blur(18px) brightness(0.37)";
      fit(ctx, frame, -20, -20, width + 40, height + 40, "fill");
      ctx.restore();
    }
    fit(ctx, frame, 0, height * preset.top, width, height * preset.height, "contain");
  }
  if (caption?.text) {
    ctx.save();
    const fontSize = width * ({small: .044, medium: .055, large: .066}[caption.size] || .055);
    const font = {serif: "serif", mono: "monospace"}[caption.font] || "sans-serif";
    ctx.font = `700 ${fontSize}px "${font}", sans-serif`;
    ctx.fillStyle = "white";
    ctx.strokeStyle = "rgba(0,0,0,.88)";
    ctx.lineWidth = fontSize * .11;
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const y = height * ({upper: .28, center: .53, lower: .75}[caption.position] || (preset.layout === "fill" ? .65 : .74));
    const lines = caption.text.split("\n").slice(0, 2);
    for (const [index, line] of lines.entries()) {
      const baseline = y + (index - (lines.length - 1)/2) * fontSize * 1.2;
      if (caption.accent && index > 0) ctx.fillStyle = caption.accent;
      ctx.strokeText(line, width * .485, baseline, width * .79);
      ctx.fillText(line, width * .485, baseline, width * .79);
    }
    ctx.restore();
  }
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

async function encodeAudio(track, outTrack, start, end) {
  for await (const sample of new AudioSampleSink(track).samples(start, end)) {
    try {
      if (sample.timestamp >= start && sample.timestamp < end) {
        sample.setTimestamp(sample.timestamp - start);
        await outTrack.add(sample);
      }
    } finally {
      sample.close();
    }
  }
}

function* ticks(start, end, step) {
  for (let index = 0; index * step < end - start - 1e-9; index++) {
    yield start + index * step;
  }
}

async function renderClip({track, audio, plan, preset, width, height, captions, captionStyle, origin, start, end, onProgress}) {
  const target = new BufferTarget();
  const output = new Output({format: new Mp4OutputFormat({fastStart: "in-memory"}), target});
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", {alpha:false});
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
  try {
    const mediaAudio = audioStream && (async () => {
      if (plan.mode === "copy") await copyAudio(audio, audioStream, plan, origin + start, origin + end);
      else await encodeAudio(audio, audioStream, origin + start, origin + end);
      audioStream.close();
    })();
    const mediaVideo = (async () => {
      let index = 0;
      let hasFrame = false;
      for await (const wrapped of frames.canvasesAtTimestamps(ticks(origin + start, origin + end, step))) {
        const at = index * step;
        if (wrapped) {
          const cue = captions.find(item => start + at >= item.start && start + at < item.end);
          drawFrame(context, canvas, wrapped.canvas, preset, cue ? {...captionStyle, ...cue} : null);
          hasFrame = true;
        }
        if (hasFrame) {
          if (!poster && (at >= Math.min(.7, duration / 3) || at + step >= duration)) {
            poster = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", .85));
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
    return {file, poster, start, end, duration, width, height};
  } catch (error) {
    await output.cancel();
    throw error;
  }
}

/** Process user-provided local video without uploading it. */
export async function renderLocalShorts(source, {
  count, preset = "lecture", duration = 35, resolution = 720, captions = [],
  captionStyle = {}, onProgress = () => {},
} = {}) {
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new Error("쇼츠 개수는 0~20개입니다.");
  if (!count) return {clips:[], warnings:[], captions:false, selection:"skipped"};
  if (!(source instanceof Blob)) throw new Error("원본 동영상을 선택해 주세요.");
  if (!formats[preset] || ![720, 1080].includes(resolution) || !Number.isFinite(duration) || duration <= 0) {
    throw new Error("동영상 출력 설정을 확인해 주세요.");
  }
  const width = resolution;
  const height = width * 16 / 9;
  if (!await canEncodeVideo("avc", {width, height, bitrate: 2_900_000})) {
    throw new Error("이 브라우저에서 H.264 MP4를 만들 수 없습니다. 최신 Chrome에서 다시 시도해 주세요.");
  }
  const input = new Input({formats:ALL_FORMATS, source:new BlobSource(source)});
  try {
    onProgress("analyzing", 5);
    const track = await input.getPrimaryVideoTrack();
    if (!track || !await track.canDecode()) throw new Error("브라우저에서 읽을 수 있는 동영상 파일을 선택해 주세요.");
    const audio = await input.getPrimaryAudioTrack();
    const plan = await audioPlan(audio, new Mp4OutputFormat());
    const origin = await track.getFirstTimestamp();
    const total = await track.computeDuration() - origin;
    if (!Number.isFinite(total) || total <= 0) throw new Error("영상 길이를 확인할 수 없습니다.");
    const windows = planWindows(total, count, duration);
    const clips = [];
    for (const [index, [start, end]] of windows.entries()) {
      const clip = await renderClip({track, audio, plan, preset:formats[preset], width, height, captions, captionStyle, origin, start, end,
        onProgress: progress => onProgress("rendering", Math.min(99, 6 + Math.ceil((index + progress) / count * 93))),
      });
      const number = String(index + 1).padStart(2, "0");
      clips.push({...clip, filename:`clip-${number}.mp4`, title:`${formats[preset].name} 쇼츠 ${number}`});
    }
    const warnings = [];
    if (windows.some(([start,end]) => end - start < duration - .03)) warnings.push("원본 길이에 맞춰 쇼츠 길이를 조정했습니다.");
    if (windows.some(([start], index) => index > 0 && start < windows[index - 1][1] - .03)) warnings.push("원본이 짧아 일부 쇼츠의 영상 구간이 겹칩니다.");
    onProgress("done", 100);
    return {clips, warnings, captions:captions.length > 0, selection:"uniform", source:{duration:total}};
  } finally {
    input.dispose();
  }
}
