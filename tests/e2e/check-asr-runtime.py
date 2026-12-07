"""Run the pinned browser ASR and Silero VAD on bundled public Korean audio and noise controls."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
import json

from playwright.sync_api import sync_playwright


EXECUTE_ASR = """async ({backend,vadOnly}) => {
  const {detectSpeech} = await import("/caption-worker.mjs");
  const {segmentSpeech,shortSpeechRetry} = await import("/vad-policy.mjs");
  const {ASR_PROFILES} = await import("/asr-profiles.mjs");
  const {probeAsrCapabilities} = await import("/asr-capabilities.mjs");
  const {createBackgroundMixer} = await import("/background-music.mjs");
  const rate = 16000;
  const voice = new Float32Array(await (await fetch("/__qa/voice.f32")).arrayBuffer());
  const silent = new Float32Array(rate * 6);
  const music = createBackgroundMixer({trackId:"soft-pulse",sampleRate:rate,channels:1,duration:6}).mix(null,silent.length)[0];
  let seed = 21;
  const noise = Float32Array.from(silent, () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return .027 * (seed / 2147483648 - 1);
  });
  async function compare(pcm) {
    const detected = await detectSpeech(pcm);
    const normal = segmentSpeech(detected.frames,{length:pcm.length,shortSpeechRecovery:false});
    const retry = shortSpeechRetry(detected,pcm.length);
    return {baseline:normal.spans.length,retained:detected.spans.length,retry:retry !== null};
  }
  const controls = [];
  for (const [id,pcm] of Object.entries({silent,music,noise})) controls.push({id,...await compare(pcm)});
  const complete = await compare(voice);
  const cuts = [];
  let borderline;
  // These are cropped bits of a longer utterance. They probe VAD survival, not word recognition.
  for (const start of [0.45,0.68,0.92,1.32,2.41,2.82,3.2,3.66,4.95,5.48,6.08,6.73]) {
    for (const duration of [.16,.224,.288]) {
      const speech = voice.subarray(Math.round(start * rate),Math.round((start + duration) * rate));
      const pcm = new Float32Array(rate * 2);
      pcm.set(speech,rate / 2);
      const observed = await compare(pcm);
      if (observed.retry && !observed.retained) borderline ??= pcm;
      cuts.push({start,duration,...observed});
    }
  }
  const capability = await probeAsrCapabilities({modelSpec:ASR_PROFILES.precise,preference:backend});
  const evidence = {capability,controls,complete,cuts};
  if (vadOnly) return evidence;
  const {transcribeWindows} = await import("/caption-transcribe.mjs");
  const warnings = [];
  const fixtures = {silent,music,noise,voice};
  if (borderline) fixtures.borderline = borderline;
  const result = await transcribeWindows(Object.entries(fixtures).map(([id,pcm]) => ({id,pcm})),{
    profile:"precise",backend,language:"ko",allowFallback:false,onWarning:event => warnings.push(event),
    deadlineOverrides:{job:240000,attempt:180000},
  });
  return {...evidence,warnings,result};
}"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def run_browser(dist, pcm_path, options):
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=dist)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser_choice = {"executable_path": str(options.chromium_executable)} if options.chromium_executable else {"channel": "chrome"}
                browser = playwright.chromium.launch(**browser_choice, args=["--no-sandbox", "--disable-dev-shm-usage"])
                page = browser.new_page(ignore_https_errors=options.ignore_https_errors)
                page.route(origin + "/__qa/voice.f32", lambda route: route.fulfill(path=pcm_path, content_type="application/octet-stream"))
                page.goto(origin + "/licenses/README.txt")
                data = page.evaluate(EXECUTE_ASR, {"backend": options.backend, "vadOnly": options.vad_only})
                browser.close()
                return data
        finally:
            server.shutdown()
            thread.join()


def check_results(data, backend):
    assert data["complete"]["retained"] >= data["complete"]["baseline"] > 0, data["complete"]
    assert all(not item["retained"] and not item["retry"] for item in data["controls"]), data["controls"]
    assert all(item["retained"] >= item["baseline"] for item in data["cuts"]), data["cuts"]
    print(json.dumps({"speech_cuts": len(data["cuts"]),
                      "retained_by_256ms_gate": sum(bool(item["baseline"]) for item in data["cuts"]),
                      "retained_with_short_speech_gate": sum(bool(item["retained"]) for item in data["cuts"]),
                      "candidate_for_wider_check": sum(item["retry"] and not item["retained"] for item in data["cuts"]),
                      "no_speech_controls": len(data["controls"])}, ensure_ascii=False))
    if "result" not in data:
        return
    silent, music, noise, spoken, *borderline = data["result"]["windows"]
    assert all(window["status"] == "no-speech" and not window["cues"] for window in [silent, noise]), data["result"]
    assert music["status"] in {"no-speech", "uncertain"} and not music["cues"], music
    assert spoken["status"] == "succeeded", spoken
    metadata = spoken["provenance"]
    assert metadata["actualModel"] == "Xenova/whisper-small" and metadata["requestedBackend"] == backend, metadata
    if backend == "webgpu" and metadata["backend"] == "wasm":
        assert [attempt["backend"] for attempt in metadata["attempts"]] == ["webgpu", "wasm"], metadata
        assert any(item["code"] == "asr-backend-fallback" for item in data["warnings"]), data["warnings"]
    words = [word for cue in spoken["cues"] for word in cue.get("words", [])]
    assert len(words) >= 5 and all(0 <= word["start"] < word["end"] <= 9 for word in words), words
    assert "습관" in " ".join(cue["text"] for cue in spoken["cues"]), spoken["cues"]
    phase_times = metadata["attempts"][-1]["stageMs"]
    assert all(phase_times.get(stage, 0) > 0 for stage in ["detecting-speech", "loading-model", "initializing-model", "encoding"]), phase_times
    if borderline:
        (short,) = borderline
        recovery = short["provenance"].get("shortSpeechRecovery")
        assert recovery in {"recovered", "unconfirmed"}, short
        if recovery == "unconfirmed":
            assert short["status"] == "uncertain" and not short["cues"], short
        else:
            (cue,) = short["cues"]
            assert short["status"] == "succeeded" and "짧은 발화 · 원음 확인" in cue["flags"], short
        print(json.dumps({"bounded_short_speech_check": recovery}, ensure_ascii=False))
    print(json.dumps({"requested_backend":backend, "actual_backend":metadata["backend"],
                      "capability":data["capability"], "audio_read_ms":metadata["audioReadMs"],
                      "timed_words":len(words), "music_status":music["status"], "attempts":metadata["attempts"]}, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path(__file__).resolve().parents[2] / "dist")
    parser.add_argument("--chromium-executable", type=Path, help="Override Playwright's Chrome channel")
    parser.add_argument("--backend", choices=("wasm", "webgpu"), default="webgpu")
    parser.add_argument("--vad-only", action="store_true", help="Skip Whisper model download and inference")
    parser.add_argument("--ignore-https-errors", action="store_true", help="Use for a local test browser behind an intercepting proxy")
    options = parser.parse_args()
    dist = options.dist.resolve()
    with TemporaryDirectory(prefix="shortcut-actual-asr-") as directory:
        pcm_path = Path(directory) / "voice.f32"
        # See dist/assets/samples/ko-20261205/manifest.json for the source cue and license.
        run(["ffmpeg", "-v", "error", "-ss", "1.1", "-i", dist / "assets/sample-ko.mp4", "-t", "9",
             "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", pcm_path], check=True, timeout=30)
        check_results(run_browser(dist, pcm_path, options), options.backend)


if __name__ == "__main__":
    main()
