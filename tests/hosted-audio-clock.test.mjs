import test from "node:test";
import assert from "node:assert/strict";
import {audioFrameBounds, copyAudio} from "../dist/hosted-media.mjs";
import {
  BlobSource, BufferTarget, EncodedAudioPacketSource, EncodedPacket, Input, MP4, Mp4OutputFormat, Output,
} from "../dist/mediabunny.min.mjs";

const sampleRate = 48_000;
const packetSeconds = 1024 / sampleRate;

test("decoded samples preserve frames on both sides of a cut, without exceeding it", () => {
  const sample = {timestamp: 3, sampleRate, numberOfFrames: 1024};
  assert.deepEqual(audioFrameBounds(sample, 3 + 60 / sampleRate, 3 + 960 / sampleRate), [60, 960]);
  assert.deepEqual(audioFrameBounds(sample, 2.5, 4), [0, 1024]);
  assert.equal(audioFrameBounds(sample, 4, 5), null);
  assert.equal(audioFrameBounds(sample, 2, 3), null);
});

test("packet copy preserves an audio track's delayed start and last complete packet", async () => {
  const target = new BufferTarget();
  const output = new Output({format: new Mp4OutputFormat({fastStart: "in-memory"}), target});
  const audio = new EncodedAudioPacketSource("aac");
  const decoderConfig = {
    codec: "mp4a.40.2", sampleRate, numberOfChannels: 1, description: Uint8Array.of(0x11, 0x88),
  };
  output.addAudioTrack(audio);
  await output.start();
  for (let index = 0; index < 4; index++) {
    const silence = Uint8Array.of(0x01, 0x18, 0x20, 0x07);
    await audio.add(new EncodedPacket(silence, "key", 1 + index * packetSeconds, packetSeconds),
      index === 0 ? {decoderConfig} : undefined);
  }
  audio.close();
  await output.finalize();

  const input = new Input({formats: [MP4], source: new BlobSource(new Blob([target.buffer]))});
  try {
    const track = await input.getPrimaryAudioTrack();
    const collected = [];
    const sink = {add(packet, metadata) {
      collected.push([Math.round(packet.timestamp * sampleRate), Boolean(metadata)]);
    }};
    await copyAudio(track, sink, {decoderConfig}, 1 - packetSeconds / 2, 1 + packetSeconds * 5);
    assert.deepEqual(collected, [[512, true], [1536, false], [2560, false], [3584, false]]);

    collected.length = 0;
    await copyAudio(track, sink, {decoderConfig}, 1 + packetSeconds / 2, 1 + packetSeconds * 2.5);
    assert.deepEqual(collected, [[512, true]]);
  } finally {
    input.dispose();
  }
});
