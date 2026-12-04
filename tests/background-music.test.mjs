import assert from "node:assert/strict";
import test from "node:test";
import {
  BACKGROUND_MUSIC_TRACKS, createBackgroundMixer, createBackgroundMusicPreview,
} from "../dist/background-music.mjs";

const sampleRate = 24_000;
const makeMixer = options => createBackgroundMixer({
  trackId: "calm-keys", sampleRate, channels: 1, duration: 5.5, ...options,
});

function rms(samples, start, end, subtract) {
  const first = Math.round(start * sampleRate);
  const last = Math.round(end * sampleRate);
  let power = 0;
  for (let i = first; i < last; i++) power += (samples[i] - (subtract?.[i] ?? 0)) ** 2;
  return Math.sqrt(power / (last - first));
}

function speechTone(duration, start, end, amplitude = .28) {
  return Float32Array.from({length: Math.round(duration * sampleRate)}, (_, index) => {
    const time = index / sampleRate;
    return time < start || time >= end ? 0 :
      amplitude * (.78 * Math.sin(time * 2 * Math.PI * 223) + .22 * Math.sin(time * 2 * Math.PI * 569));
  });
}

test("off is the default and zero volume leaves the source samples unchanged", () => {
  const planes = [Float32Array.of(.25, -.5), Float32Array.of(.75, -.1)];
  for (const options of [{}, {trackId: "soft-pulse", level: 0}]) {
    const mixer = createBackgroundMixer({sampleRate, channels: 2, duration: 1, ...options});
    assert.strictEqual(mixer.mix(planes), planes);
    assert.deepEqual(mixer.mix(null, 2), [new Float32Array(2), new Float32Array(2)]);
    assert.equal(mixer.samplePosition, 4);
  }
});

test("manual level is a real gain and both originals fade at the start and end", () => {
  for (const track of BACKGROUND_MUSIC_TRACKS) {
    const quiet = makeMixer({trackId: track.id, level: .24});
    const louder = makeMixer({trackId: track.id, level: .48});
    const [first] = quiet.mix(null, quiet.frameCount);
    const [second] = louder.mix(null, louder.frameCount);
    assert(rms(first, .8, 4.5) > .012);
    assert(Math.abs(rms(second, .8, 4.5) / rms(first, .8, 4.5) - 2) < .000001);
    assert.equal(Math.abs(first[0]), 0);
    assert.equal(Math.abs(first.at(-1)), 0);
    assert(rms(first, 0, .06) < rms(first, .45, .65) * .25);
    assert(rms(first, 5.43, 5.5) < rms(first, 4.55, 4.8) * .25);
  }
});

test("original speech attacks and releases on its actual waveform, without changing the dry channel", () => {
  const dry = speechTone(5.5, 1.2, 3);
  const withDucking = makeMixer({level: .6});
  const flat = makeMixer({level: .6, ducking: false});
  const [ducked] = withDucking.mix([dry]);
  const [constant] = flat.mix([dry]);
  const ratio = (start, end) => rms(ducked, start, end, dry) / rms(constant, start, end, dry);
  assert(ratio(.55, 1.05) > .99);
  assert(ratio(1.20, 1.225) > .48);
  assert(ratio(1.45, 2.8) < .23);
  assert(ratio(3.02, 3.12) < .35);
  assert(ratio(3.55, 3.85) > .57);
  assert(ratio(4.65, 5) > .97);
});

test("multichannel dialogue ducks the front bed and loud PCM never clips", () => {
  const dry = speechTone(3.4, .8, 2.2);
  const channels = 6;
  const planes = Array.from({length: channels}, (_, index) => index === 2 ? dry : new Float32Array(dry.length));
  const mixer = makeMixer({duration: 3.4, channels, level: .8});
  const output = mixer.mix(planes);
  const unattenuated = makeMixer({duration: 3.4, channels, level: .8, ducking: false}).mix(planes);
  assert.deepEqual(output[2], dry);
  assert(output[3].every(value => value === 0));
  assert(rms(output[0], 1.1, 2) < rms(unattenuated[0], 1.1, 2) * .25);

  const loud = new Float32Array(sampleRate * 2).fill(.998);
  for (let index = 0; index < loud.length; index += 2) loud[index] = -.999;
  const safety = makeMixer({duration: 2, level: 1, ducking: false});
  const [limited] = safety.mix([loud]);
  assert(limited.every(value => Number.isFinite(value) && Math.abs(value) <= 1));
  assert(limited.some((value, index) => value !== loud[index]));
});

test("stateful chunk mixing and the loop boundary are consistent", () => {
  const duration = 15;
  const dry = speechTone(duration, 2, 9, .20);
  const whole = makeMixer({duration, level: .72}).mix([dry])[0];
  const mixer = makeMixer({duration, level: .72});
  const output = new Float32Array(dry.length);
  for (let start = 0; start < dry.length; start += 1873) {
    const original = dry.subarray(start, Math.min(start + 1873, dry.length));
    const [mixed] = mixer.mix([original]);
    output.set(mixed, start);
  }
  assert.equal(mixer.samplePosition, dry.length);
  assert.deepEqual(output, whole);
  const boundary = 12 * sampleRate;
  assert(rms(output, 12.10, 13.9) > .02);
  assert(Math.abs(output[boundary] - output[boundary - 1]) < .04);
});

test("original auditions are distinct native stereo WAVs and require no source media", async () => {
  const files = await Promise.all(BACKGROUND_MUSIC_TRACKS.map(({id}) => createBackgroundMusicPreview(id).arrayBuffer()));
  for (const item of files) {
    const view = new DataView(item);
    assert.equal(new TextDecoder().decode(item.slice(0, 4)), "RIFF");
    assert.equal(view.getUint16(20, true), 1);
    assert.equal(view.getUint16(22, true), 2);
    assert.equal(view.getUint32(24, true), sampleRate);
    assert.equal(view.getUint32(40, true), sampleRate * 5 * 4);
  }
  assert.notDeepEqual(new Uint8Array(files[0]), new Uint8Array(files[1]));
  assert.throws(() => createBackgroundMusicPreview("unknown"), /배경음/);
});
