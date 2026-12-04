"""Original instrumental loops and local FFmpeg voice-priority mixing."""

from array import array
from math import exp, pi, sin
import wave


TRACKS = {
    "calm-keys": (0.72, (60, 64, 67, 71, 57, 60, 64, 67, 53, 57, 60, 64, 55, 59, 62, 67)),
    "soft-pulse": (0.52, (48, 55, 60, 55, 45, 52, 57, 52, 41, 48, 53, 48, 43, 50, 55, 50)),
}
_RATE = 24_000


def write_loop(path, track):
    """Write a short, seamlessly repeatable bed without assets or dependencies."""
    interval, notes = TRACKS[track]
    length = round(_RATE * interval)
    frames = array("h")
    for note in notes:
        frequency = 440 * 2 ** ((note - 69) / 12)
        for index in range(length):
            time = index / _RATE
            phase = 2 * pi * frequency * time
            envelope = min(1, time / 0.045, (length - index - 1) / (_RATE * 0.125)) * exp(-2.1 * time)
            overtone = 0.14 * sin(2 * phase) + 0.07 * sin(3 * phase)
            frames.append(round(11000 * envelope * (sin(phase) + overtone)))
    with wave.open(str(path), "wb") as output:
        output.setparams((1, 2, _RATE, len(frames), "NONE", "not compressed"))
        output.writeframes(frames.tobytes())


def music_filter(settings, audio_index, length):
    fade_in = min(0.15, length / 3)
    fade_out = min(0.35, length / 3)
    volume = settings["volume"] / 100
    audio_format = "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo"
    packet = "asetnsamples=n=1024:p=1"
    bed = (f"[1:a:0]aresample=48000,{audio_format},volume={volume:.4f},"
           f"afade=t=in:d={fade_in:.6f},afade=t=out:st={length-fade_out:.6f}:d={fade_out:.6f},{packet}")
    limiter = f"alimiter=limit=0.93:level=0:latency=1,atrim=duration={length:.6f}[mixed]"
    if audio_index is None:
        return f"{bed},{limiter}"
    source = (f"[0:{audio_index}]aresample=48000:async=1:first_pts=0,{audio_format},apad,{packet}")
    final = f"[voice][music]amix=inputs=2:duration=first:normalize=0,{limiter}"
    if settings["mode"] == "manual":
        return f"{source}[voice];{bed}[music];{final}"
    duck = "[bed][detect]sidechaincompress=threshold=0.018:ratio=8:attack=28:release=420:detection=rms[music]"
    return f"{source},asplit=2[voice][detect];{bed}[bed];{duck};{final}"
