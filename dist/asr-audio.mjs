/** Diagnose source channel energy without changing the speech or source clock. */
export function inspectAudioWindow({channels,sampleRate,sourceStart}) {
  if (!Array.isArray(channels) || !channels.length || !channels.every(channel => channel instanceof Float32Array && channel.length === channels[0].length)) return null;
  const length = channels[0].length;
  const step = Math.max(1,Math.floor(length / 32_000));
  const square = channels.map(() => 0);
  let samples = 0, clipped = 0, joinedSquare = 0, cross = 0;
  for (let index = 0; index < length; index += step) {
    let sum = 0;
    for (const [at,channel] of channels.entries()) {
      const value = channel[index];
      if (!Number.isFinite(value)) return null;
      square[at] += value * value;
      clipped += Number(Math.abs(value) >= .999);
      sum += value;
    }
    joinedSquare += (sum / channels.length) ** 2;
    if (channels.length >= 2) cross += channels[0][index] * channels[1][index];
    samples++;
  }
  const rmsByChannel = square.map(value => Math.sqrt(value / Math.max(1,samples)));
  const monoRms = Math.sqrt(joinedSquare / Math.max(1,samples));
  const divisor = Math.sqrt((square[0] || 0) * (square[1] || 0));
  const correlation = divisor ? Math.max(-1,Math.min(1,cross / divisor)) : null;
  const loudest = Math.max(...rmsByChannel);
  return {sampleRate,sourceStart,rmsByChannel,monoRms,correlation,clippingRatio:clipped / Math.max(1,samples * channels.length),
    suspiciousSilence:correlation != null && correlation < -.85 && loudest > .005 && monoRms < loudest * .2};
}
