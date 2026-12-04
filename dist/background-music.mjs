export const BACKGROUND_MUSIC_TRACKS = Object.freeze([
  Object.freeze({id: "calm-keys", label: "잔잔한 건반"}),
  Object.freeze({id: "soft-pulse", label: "가벼운 리듬"}),
]);

const bedRate = 24_000;
const tau = 2 * Math.PI;
const arrangements = {
  "calm-keys": {
    bpm: 80,
    chords: [
      [48, [60, 64, 67, 71]], [45, [57, 60, 64, 67]],
      [41, [57, 60, 64, 69]], [43, [55, 59, 62, 67]],
    ],
    notes: [[.25, 0], [1.25, 2], [2, 1], [3, 3], [3.65, 2]],
  },
  "soft-pulse": {
    bpm: 104,
    chords: [
      [50, [57, 62, 65, 69]], [46, [58, 62, 65, 72]],
      [41, [57, 60, 65, 67]], [48, [55, 60, 64, 67]],
    ],
    notes: [[.5, 0], [1.5, 1], [2.25, 3], [3, 2], [3.5, 1]],
  },
};
const beds = new Map();

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
function smoothstep(value) {
  const limited = clamp(value, 0, 1);
  return limited * limited * (3 - 2 * limited);
}

function addTone(bed, start, length, midi, gain, pan, voice) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  const first = Math.round(start * bedRate);
  const frames = Math.round(length * bedRate);
  const attack = voice === "pad" ? .19 : .012;
  const release = voice === "pad" ? .30 : .09;
  const leftGain = gain * Math.sqrt((1 - pan) / 2);
  const rightGain = gain * Math.sqrt((1 + pan) / 2);
  for (let i = 0; i < frames; i++) {
    const time = i / bedRate;
    const phase = tau * frequency * time;
    const taper = smoothstep(time / attack) * smoothstep((length - time) / release);
    let tone = Math.sin(phase);
    if (voice === "keys") {
      tone = (tone + .21 * Math.sin(2 * phase) * Math.exp(-time * 3) + .08 * Math.sin(3 * phase)) * Math.exp(-time * 2.6);
    } else if (voice === "pad") {
      tone += .13 * Math.sin(2 * phase) + .06 * Math.sin(phase * 1.004);
    }
    const position = (first + i) % bed[0].length;
    bed[0][position] += tone * taper * leftGain;
    bed[1][position] += tone * taper * rightGain;
  }
}

function addPulse(bed, start, accent) {
  const first = Math.round(start * bedRate);
  const duration = accent ? .12 : .061;
  let seed = 18473 + first;
  let filtered = 0;
  for (let i = 0; i < duration * bedRate; i++) {
    const time = i / bedRate;
    let tone;
    if (accent) {
      const phase = tau * (48 * time + 1.4 * (1 - Math.exp(-time / .028)));
      tone = Math.sin(phase) * .105 * Math.exp(-time / .030);
    } else {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      filtered += .18 * (seed / 2147483648 - 1 - filtered);
      tone = filtered * .059 * Math.exp(-time / .014);
    }
    const value = tone * smoothstep(time / .004) * smoothstep((duration - time) / .013);
    const position = (first + i) % bed[0].length;
    bed[0][position] += value;
    bed[1][position] += value * (accent ? 1 : .73);
  }
}

function musicBed(trackId) {
  if (beds.has(trackId)) return beds.get(trackId);
  const song = arrangements[trackId];
  const beat = 60 / song.bpm;
  const length = Math.round(song.chords.length * 4 * beat * bedRate);
  const bed = [new Float32Array(length), new Float32Array(length)];
  const pulse = trackId === "soft-pulse";
  for (const [bar, [bass, chord]] of song.chords.entries()) {
    const start = bar * 4 * beat;
    for (const [index, note] of chord.slice(0, 3).entries()) {
      addTone(bed, start + .1 * beat, 4.35 * beat, note, pulse ? .020 : .033, (index - 1) * .31, "pad");
    }
    addTone(bed, start, (pulse ? .92 : 2.2) * beat, bass, pulse ? .108 : .086, -.04, "bass");
    addTone(bed, start + 2 * beat, 1.3 * beat, bass + (bar % 2 ? 12 : 0), .066, .05, "bass");
    for (const [index, [position, tone]] of song.notes.entries()) {
      const note = chord[tone] + (pulse && index % 2 === 0 ? 12 : 0);
      addTone(bed, start + position * beat, (pulse ? .70 : 1.45) * beat, note,
        index % 2 ? .116 : .156, index % 2 ? .33 : -.3, "keys");
    }
    if (pulse) {
      for (const index of [0, 2, 2.75]) addPulse(bed, start + index * beat, true);
      for (const index of [.5, 1, 1.75, 2.5, 3, 3.5]) addPulse(bed, start + index * beat, false);
    }
  }
  let peak = 0;
  for (const channel of bed) for (const value of channel) peak = Math.max(peak, Math.abs(value));
  const gain = .72 / peak;
  for (const channel of bed) for (let i = 0; i < channel.length; i++) channel[i] *= gain;
  beds.set(trackId, bed);
  return bed;
}

function coefficient(seconds, rate) {
  return Math.exp(-1 / (seconds * rate));
}

/** A sample-aligned, local mix. Feed consecutive original PCM blocks, or feed null plus a frame
 * count for a silent section. The off mode returns the supplied PCM unchanged. */
export function createBackgroundMixer({
  trackId = "off", sampleRate, channels, duration, level = .18, ducking = true,
} = {}) {
  if (!Number.isSafeInteger(sampleRate) || sampleRate < 8_000 || sampleRate > 384_000 ||
    !Number.isSafeInteger(channels) || channels < 1 || channels > 32 ||
    !Number.isFinite(duration) || duration < 0 || !Number.isSafeInteger(Math.round(duration * sampleRate)) ||
    !Number.isFinite(level) || level < 0 || level > 1) {
    throw new RangeError("배경음의 길이, 채널 또는 음량을 확인해 주세요.");
  }
  if (trackId !== "off" && !Object.hasOwn(arrangements, trackId)) throw new Error("사용할 배경음을 선택해 주세요.");
  const bed = trackId === "off" || level === 0 ? null : musicBed(trackId);
  const frameCount = Math.round(duration * sampleRate);
  const step = bedRate / sampleRate;
  const fadeIn = Math.max(1, Math.min(.22 * sampleRate, frameCount / 3));
  const fadeOut = Math.max(1, Math.min(.46 * sampleRate, frameCount / 3));
  const bandLow = 1 - Math.exp(-tau * 115 / sampleRate);
  const bandHigh = 1 - Math.exp(-tau * 3400 / sampleRate);
  const bandFloor = new Float64Array(channels);
  const bandSignal = new Float64Array(channels);
  const rmsDecay = coefficient(.019, sampleRate);
  const peakDecay = coefficient(.045, sampleRate);
  const duckAttack = coefficient(.032, sampleRate);
  const duckRelease = coefficient(.34, sampleRate);
  const headroomRelease = coefficient(.055, sampleRate);
  const holdFrames = Math.round(.16 * sampleRate);
  let position = 0;
  let phase = 0;
  let energy = 0;
  let peak = 0;
  let held = 0;
  let hold = 0;
  let duckGain = 1;
  let headroomGain = 1;

  function updateDucking(power, transient) {
    energy = rmsDecay * energy + (1 - rmsDecay) * power;
    peak = Math.max(transient, peak * peakDecay);
    const activity = Math.max(
      smoothstep((Math.sqrt(energy) - .008) / .043),
      .88 * smoothstep((peak - .065) / .18),
    );
    if (activity >= held || activity >= .58) hold = holdFrames;
    else if (hold > 0) hold--;
    held = hold > 0 ? Math.max(held, activity) : activity;
    const target = 1 - .82 * held;
    const curve = target < duckGain ? duckAttack : duckRelease;
    duckGain = target + (duckGain - target) * curve;
  }

  function mix(planes, length = planes?.[0]?.length) {
    if (!Number.isSafeInteger(length) || length < 0 || (planes != null &&
      (!Array.isArray(planes) || planes.length !== channels ||
        planes.some(plane => !(plane instanceof Float32Array) || plane.length !== length)))) {
      throw new TypeError("같은 길이의 오디오 채널을 입력해 주세요.");
    }
    if (!bed && planes) {
      position += length;
      return planes;
    }
    const output = Array.from({length: channels}, () => new Float32Array(length));
    if (!bed) {
      position += length;
      return output;
    }
    const original = new Float64Array(channels);
    const music = new Float64Array(channels);
    for (let frame = 0; frame < length; frame++, position++) {
      let power = 0;
      let transient = 0;
      for (let channel = 0; channel < channels; channel++) {
        const value = planes?.[channel][frame];
        const dry = Number.isFinite(value) ? clamp(value, -1, 1) : 0;
        original[channel] = dry;
        if (ducking) {
          bandFloor[channel] += bandLow * (dry - bandFloor[channel]);
          bandSignal[channel] += bandHigh * (dry - bandFloor[channel] - bandSignal[channel]);
          power = Math.max(power, bandSignal[channel] ** 2);
          transient = Math.max(transient, Math.abs(bandSignal[channel]));
        }
      }
      if (ducking) updateDucking(power, transient);
      const first = Math.floor(phase);
      const after = (first + 1) % bed[0].length;
      const fraction = phase - first;
      const fade = smoothstep(Math.min(position / fadeIn, (frameCount - 1 - position) / fadeOut));
      const gain = level * fade * duckGain;
      const left = (bed[0][first] + (bed[0][after] - bed[0][first]) * fraction) * gain;
      const right = (bed[1][first] + (bed[1][after] - bed[1][first]) * fraction) * gain;
      phase += step;
      if (phase >= bed[0].length) phase -= bed[0].length;

      music[0] = channels === 1 ? (left + right) / 2 : left;
      if (channels > 1) music[1] = right;
      let limit = 1;
      for (let channel = 0; channel < Math.min(2, channels); channel++) {
        const wet = music[channel];
        // Limit added music only, leaving headroom for the original signal.
        if (wet > 0) limit = Math.min(limit, (1 - original[channel]) / wet);
        if (wet < 0) limit = Math.min(limit, (-1 - original[channel]) / wet);
      }
      headroomGain = Math.min(limit, 1 - (1 - headroomGain) * headroomRelease);
      for (let channel = 0; channel < channels; channel++) {
        output[channel][frame] = clamp(original[channel] + music[channel] * headroomGain, -1, 1);
      }
    }
    return output;
  }

  return {mix, frameCount, get samplePosition() { return position; }};
}

/** A short, local audition of an original bed at a fixed reference volume. */
export function createBackgroundMusicPreview(trackId) {
  if (!Object.hasOwn(arrangements, trackId)) throw new Error("미리 들을 배경음을 선택해 주세요.");
  const channelCount = 2;
  const sampleBytes = 2;
  const mixer = createBackgroundMixer({
    trackId, sampleRate: bedRate, channels: channelCount, duration: 5, level: .6, ducking: false,
  });
  const audio = mixer.mix(null, mixer.frameCount);
  const dataBytes = mixer.frameCount * channelCount * sampleBytes;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const header = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const text = new TextEncoder();
  bytes.set(text.encode("RIFF"), 0);
  header.setUint32(4, 36 + dataBytes, true);
  bytes.set(text.encode("WAVEfmt "), 8);
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, channelCount, true);
  header.setUint32(24, bedRate, true);
  header.setUint32(28, bedRate * channelCount * sampleBytes, true);
  header.setUint16(32, channelCount * sampleBytes, true);
  header.setUint16(34, sampleBytes * 8, true);
  bytes.set(text.encode("data"), 36);
  header.setUint32(40, dataBytes, true);
  for (let index = 0; index < mixer.frameCount; index++) {
    header.setInt16(44 + index * 4, Math.round(audio[0][index] * 32767), true);
    header.setInt16(46 + index * 4, Math.round(audio[1][index] * 32767), true);
  }
  return new Blob([buffer], {type: "audio/wav"});
}
