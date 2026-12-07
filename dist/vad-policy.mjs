import {ASR_SAMPLE_RATE} from "./asr-profiles.mjs";

export const VAD_VERSION = "silero-6.3-hysteresis-r3";
export const VAD_FRAME_SAMPLES = 512;

export function segmentSpeech(frames, {sampleRate = ASR_SAMPLE_RATE,frameSamples = VAD_FRAME_SAMPLES,length = frames.length * frameSamples,
  enterThreshold = .58,exitThreshold = .35,minConfidentMs = 256,minSilenceMs = 240,shortSpeechRecovery = true} = {}) {
  const spans = [], shortSpans = [], rejectedSpans = [];
  let start = -1, lastSpeech = 0, strong = 0, peak = 0, speechRms = 0, firstFrame = 0, lastFrame = 0;
  const samples = ms => ms * sampleRate / 1000;
  const energy = index => Number.isFinite(frames[index]?.rms) ? frames[index].rms : 0;
  function close() {
    if (start < 0) return;
    const background = [];
    for (let index = firstFrame - 4; index < firstFrame; index++) if (index >= 0) background.push(energy(index));
    for (let index = lastFrame + 1; index <= lastFrame + 4 && index < frames.length; index++) background.push(energy(index));
    const backgroundRms = background.reduce((sum,value) => sum + value,0) / Math.max(1,background.length);
    const recover = shortSpeechRecovery && strong >= samples(128) && peak >= .88 &&
      speechRms >= .004 && speechRms >= Math.max(.004,backgroundRms * 1.65);
    if (strong >= samples(minConfidentMs) || recover) spans.push([start,lastSpeech]);
    const evidence = {start,end:lastSpeech,peak,speechRms,backgroundRms,confidentSamples:strong};
    if (strong < samples(minConfidentMs)) {
      if (recover) shortSpans.push(evidence);
      else rejectedSpans.push({...evidence,reason:"short-or-weak"});
    }
    start = -1;
    strong = peak = speechRms = 0;
  }
  for (let index = 0; index < frames.length; index++) {
    const probability = typeof frames[index] === "number" ? frames[index] : frames[index]?.probability;
    const offset = index * frameSamples;
    const end = Math.min(length,offset + frameSamples);
    if (end <= offset) break;
    if (probability >= enterThreshold) {
      if (start < 0) { start = offset; firstFrame = index; }
      strong += end - offset;
      peak = Math.max(peak,probability);
      speechRms = Math.max(speechRms,energy(index));
      lastSpeech = end;
      lastFrame = index;
    } else if (start >= 0 && probability >= exitThreshold) {
      lastSpeech = end;
      lastFrame = index;
    } else if (start >= 0 && end - lastSpeech >= samples(minSilenceMs)) close();
  }
  close();
  return {spans,shortSpans,rejectedSpans,coverage:spans.reduce((sum,[from,to]) => sum + to - from,0) / Math.max(1,length)};
}

/** Select one isolated short response for a wider-context second decode. */
export function shortSpeechRetry({shortSpans,rejectedSpans},length) {
  const rate = ASR_SAMPLE_RATE;
  const candidates = shortSpans.concat(rejectedSpans).filter(span => span.confidentSamples >= .096 * rate &&
    span.end - span.start <= .45 * rate && span.peak >= .90 && span.speechRms >= Math.max(.006,2 * span.backgroundRms));
  const focus = candidates.sort((left,right) => right.peak - left.peak || right.confidentSamples - left.confidentSamples)[0];
  if (!focus) return null;
  return {from:Math.max(0,focus.start - .48 * rate),until:Math.min(length,focus.end + .70 * rate),start:focus.start,end:focus.end};
}

/** Add recognition padding, preferring a nearby pause before a hard block bound. */
export function speechBlocks(spans,length,frames = []) {
  const rate = ASR_SAMPLE_RATE;
  const cap = 24 * rate;
  const groups = [];
  for (const [from,to] of spans) {
    const start = Math.max(0,from - .16 * rate);
    const end = Math.min(length,to + .20 * rate);
    const previous = groups.at(-1);
    if (previous && start - previous[1] <= 1.5 * rate && end - previous[0] <= cap) previous[1] = end;
    else if (previous && start < previous[1]) {
      const boundary = Math.round((start + previous[1]) / 2);
      previous[1] = boundary;
      groups.push([boundary,end]);
    } else groups.push([start,end]);
  }
  return groups.flatMap(([from,to]) => {
    const blocks = [];
    while (to - from > cap) {
      let boundary = from + cap;
      let lowest = .35;
      const frame = Math.floor(boundary / VAD_FRAME_SAMPLES);
      for (let index = frame; index >= Math.max(0,frame - 20); index--) {
        const probability = frames[index]?.probability;
        if (probability < lowest) {
          lowest = probability;
          boundary = index * VAD_FRAME_SAMPLES;
        }
      }
      blocks.push([from,boundary]);
      from = boundary;
    }
    if (from < to) blocks.push([from,to]);
    return blocks;
  });
}
