"""Exercise shared full-source transcription with real browser audio and scripted ASR."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


SCRIPTED_RECOGNIZER = """
export const ASR_EXECUTION_REVISION = "qa-full-transcript";

export async function transcribeWindows(reads, options) {
  const {mode, calls} = globalThis.qa;
  const isRetry = calls.length > 0;
  const {purpose, profile, glossary, asrGlossaryMode, signal} = options;
  const call = {purpose, profile, glossary, asrGlossaryMode, reads:[]};
  calls.push(call);
  const windows = [];
  for (const [index, read] of reads.entries()) {
    const prior = options.previousWindows?.find(window => window.id === read.id);
    if (prior) {
      windows.push(prior);
      continue;
    }
    const window = {id:read.id, start:read.start, end:read.end, cues:[], status:"no-speech"};
    if (signal?.aborted) {
      windows.push({...window, status:"cancelled"});
      continue;
    }
    const input = await read.read(signal);
    const pcm = input.pcm ?? input;
    const sampleRate = input.sampleRate ?? 16000;
    const firstActiveSample = pcm.findIndex(value => Math.abs(value) > .2);
    const onset = firstActiveSample < 0 ? null : firstActiveSample / sampleRate;
    call.reads.push({id:read.id, from:read.from, until:read.until, start:read.start, sampleRate, onset});
    if (mode === "refine" && onset !== null && purpose === "selection") {
      const text = read.from < 24 ? "핵심 비율은 올랐습니다." : "예산은 30만 원이었습니다.";
      window.status = "succeeded";
      window.cues.push({start:onset,end:onset + 1.5,text});
    } else if (mode === "refine" && onset !== null && purpose === "refinement") {
      const text = read.from < 24 ? "핵심 비율은 올랐습니다." : "예산은 13만 원이었습니다.";
      window.status = "succeeded";
      window.cues.push({start:onset,end:onset + 1.45,text,words:text.split(" ").map((word,index) =>
        ({text:word,start:onset + .05 + index * .4,end:onset + .38 + index * .4,timing:"model"}))});
    } else if (mode === "retry" && !isRetry && read.from === 24) {
      window.status = "failed";
    } else if (onset !== null) {
      const text = read.from === 0 ? "First marker" : "Second marker";
      window.status = "succeeded";
      window.cues.push({start:onset, end:onset + .5, text,
        words:text.split(" ").map((word, index) => ({text:word, start:onset + index * .25,
          end:onset + (index + 1) * .25, timing:"model"}))});
      if (mode === "retry" && isRetry && read.from === 24) {
        // Recovery spans both clips. The first waveform marker comes from actual PCM.
        for (let second = 25; second < read.until - 1; second += 2) {
          window.cues.push({start:second - read.start, end:second - read.start + .5,
            text:`Recovered ${second}.`});
        }
      }
    }
    windows.push(window);
    await options.onWindow?.(window);
    if (mode === "cancel" && index === 0) globalThis.qa.cancel();
  }
  const status = windows.some(window => window.status === "cancelled") ? "cancelled"
    : windows.some(window => window.status === "failed") ? "partial" : "completed";
  return {jobId:`qa-${calls.length}`, status, windows};
}
"""

EXERCISE = """async () => {
  const {prepareLocalShorts, retryBrowserCaptions} = await import("/hosted-media.mjs");
  const {loadTranscriptDocument} = await import("/transcript-store.mjs");
  const source = new File([await (await fetch("/__qa/clock.mp4")).blob()], "clock.mp4", {type:"video/mp4"});
  const options = {count:4, minDuration:10, maxDuration:10, preset:"lecture", resolution:720,
    selectionStrategy:"full", profile:"precise", glossary:["법령"], asrGlossaryMode:"decoder",
    autoCaptions:true, showHeadline:false};
  globalThis.qa = {mode:"retry", calls:[]};
  const initial = await prepareLocalShorts(source, options);
  const failed = initial.clips.filter(clip => clip.retryWindowIds.length);
  const authored = initial.clips.find(clip => !clip.retryWindowIds.length && clip.cues.length);
  if (!authored || !failed.length) throw new Error(`Unexpected initial recognition: ${JSON.stringify(initial.recognition)}`);
  authored.cues[0].text = "Reviewed first marker.";
  authored.reviewed = true;
  const previousDocument = await loadTranscriptDocument(initial.transcriptRef);
  const updated = await retryBrowserCaptions(source, initial, {clipId:failed[0].id});
  const updatedDocument = await loadTranscriptDocument(updated.transcriptRef);
  const calls = qa.calls;

  const controller = new AbortController();
  globalThis.qa = {mode:"cancel", calls:[], cancel:() => controller.abort()};
  const cancelled = await prepareLocalShorts(source, {...options, forceNewAsr:true,
    showHeadline:true, signal:controller.signal});
  const cancelledCalls = qa.calls;

  globalThis.qa = {mode:"refine",calls:[]};
  const refined = await prepareLocalShorts(source,{...options,glossary:[],forceNewAsr:true});
  const refinedDocument = await loadTranscriptDocument(refined.transcriptRef);

  const clipData = ({id,start,end,retryWindowIds,cues,audioStatus,reviewed}) =>
    ({id,start,end,retryWindowIds,cues:cues.map(({start,end,text}) => ({start,end,text})),audioStatus,reviewed});
  const documentData = document => ({revision:document.transcriptRevision,alignmentRevision:document.alignmentRevision,segments:document.segments});
  return {calls, source:initial.source, authoredId:authored.id,
    initial:initial.clips.map(clipData), updated:updated.clips.map(clipData),
    previousDocument:documentData(previousDocument), updatedDocument:documentData(updatedDocument),
    initialRecognition:initial.recognition, updatedRecognition:updated.recognition,
    cancelled:cancelled.clips.map(clipData), cancelledRecognition:cancelled.recognition,cancelledCalls,
    refinement:refined.recognition.refinement,refinementCalls:qa.calls,refinedDocument:documentData(refinedDocument)};
}"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def synthesize_fixture(path):
    # Video starts 2s after zero; AAC starts around 0.978s after encoder priming.
    # Tone 1 begins at absolute 7.35s, and tone 2 at absolute 32.25s.
    audio = r"aevalsrc=0.5*sin(2*PI*440*t)*(between(t\,6.35\,7.0)+between(t\,31.25\,32.0)):s=48000:d=49"
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=navy:s=256x144:r=30:d=49",
        "-f", "lavfi", "-i", audio, "-vf", "setpts=PTS+2/TB", "-af", "asetpts=PTS+1/TB", "-c:v", "libx264",
        "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-threads:v", "1", "-c:a", "aac", "-b:a", "64k",
        "-movflags", "+faststart", path,
    ], check=True, timeout=30)


def exercise_browser(dist, fixture, launch_options):
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=dist)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f"http://127.0.0.1:{server.server_port}"
        outside = []
        page_errors = []

        def route_request(route):
            request = route.request
            path = urlsplit(request.url).path
            if not request.url.startswith(origin + "/"):
                outside.append((request.method, request.url))
                route.abort()
            elif path == "/__qa/":
                route.fulfill(body="<title>Source transcript test</title>", content_type="text/html")
            elif path == "/__qa/clock.mp4":
                route.fulfill(path=fixture, content_type="video/mp4")
            elif path == "/caption-transcribe.mjs":
                route.fulfill(body=SCRIPTED_RECOGNIZER, content_type="text/javascript")
            else:
                route.continue_()

        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(**launch_options, args=["--no-sandbox", "--disable-dev-shm-usage"])
                page = browser.new_page()
                page.route("**/*", route_request)
                page.on("pageerror", lambda error: page_errors.append(str(error)))
                page.goto(origin + "/__qa/")
                result = page.evaluate(EXERCISE)
                browser.close()
        finally:
            server.shutdown()
            thread.join()

    assert not page_errors, page_errors
    assert not outside, outside
    return result


def assert_source_clock(result):
    assert abs(result["source"]["videoStart"] - 2) < .001, result["source"]
    initial, retry = result["calls"]
    expected_configuration = {"purpose":"selection", "profile":"precise", "glossary":["법령"], "asrGlossaryMode":"decoder"}
    for call in (initial, retry):
        assert {key:call[key] for key in expected_configuration} == expected_configuration, call
    first, failed, last = initial["reads"]
    assert [item["from"] for item in (first, failed, last)] == [0, 24, 48], initial
    assert abs(last["until"] - result["source"]["duration"]) < .000001, last
    assert all(item["sampleRate"] == 16000 for item in initial["reads"]), initial
    assert abs(first["onset"] - 5.35) < .015, first
    assert abs(failed["onset"] - 6.90) < .015, failed
    assert abs(failed["start"] + failed["onset"] - 30.25) < .015, failed
    assert last["onset"] is None, last
    assert retry["reads"] == [failed], retry
    print("PASS source clock, full-source reuse, precise profile and failed-window-only retry")


def assert_recovery(result):
    initial, updated = result["initialRecognition"], result["updatedRecognition"]
    assert initial["sharedTranscript"] is True and initial["clips"] is None, initial
    assert initial["selection"]["status"] == "partial", initial
    assert 50 < initial["coverage"]["percent"] < 52, initial["coverage"]
    assert updated["selection"]["status"] == "completed" and updated["coverage"]["percent"] == 100, updated
    prior = {clip["id"]:clip for clip in result["initial"]}
    latest = {clip["id"]:clip for clip in result["updated"]}
    assert len(prior) == len(latest) == 4
    authored_id = result["authoredId"]
    assert prior[authored_id] == latest[authored_id], latest[authored_id]
    assert latest[authored_id]["reviewed"] and latest[authored_id]["cues"][0]["text"] == "Reviewed first marker."
    first_marker = latest[authored_id]["cues"][0]
    assert abs(latest[authored_id]["start"] + first_marker["start"] - 5.35) < .015, first_marker
    (failed_window,) = result["calls"][1]["reads"]
    shared = [clip for clip in prior.values() if failed_window["id"] in clip["retryWindowIds"]]
    assert len(shared) >= 2, prior
    for clip in shared:
        after = latest[clip["id"]]
        assert not after["retryWindowIds"], after
        assert any("Recovered" in cue["text"] for cue in after["cues"]), after
    before, after = result["previousDocument"], result["updatedDocument"]
    assert (before["revision"], after["revision"]) == (1, 2), (before, after)
    source_text_at = {segment["text"]:segment["sourceStart"] for segment in after["segments"]}
    assert abs(source_text_at["First marker"] - 5.35) < .015, source_text_at
    assert abs(source_text_at["Second marker"] - 30.25) < .015, source_text_at
    assert any(text.startswith("Recovered ") for text in source_text_at), source_text_at
    print("PASS recovery updates both clips, preserves reviewed edits and persists canonical revision")


def assert_cancellation(result):
    recognition = result["cancelledRecognition"]
    assert recognition["selection"]["status"] == "cancelled", recognition
    assert [window["status"] for window in recognition["selection"]["windows"]] == ["succeeded", "cancelled", "cancelled"]
    (call,) = result["cancelledCalls"]
    assert [item["from"] for item in call["reads"]] == [0], call
    assert any(cue["text"] == "First marker" for clip in result["cancelled"] for cue in clip["cues"]), result["cancelled"]
    assert any(clip["audioStatus"] == "recognition-cancelled" and clip["retryWindowIds"] for clip in result["cancelled"])
    print("PASS cancellation leaves completed cues and later windows available for retry")


def assert_refinement(result):
    calls = result["refinementCalls"]
    assert [call["purpose"] for call in calls] == ["selection", "refinement"], calls
    assert len(calls[1]["reads"]) == 2, calls
    assert all(item["until"] - item["from"] < 2 for item in calls[1]["reads"]), calls
    refinement = result["refinement"]
    assert {item["status"] for item in refinement["decisions"]} == {"timing-recovered", "wording-review"}, refinement
    assert refinement["recoveredWords"] == 3, refinement
    doc = result["refinedDocument"]
    assert doc["revision"] == doc["alignmentRevision"] == 1, doc
    old_number = next(cue for cue in doc["segments"] if "30만" in cue["text"])
    assert "13만" in old_number["refinementCandidate"]["text"], old_number
    print("PASS bounded re-listening recovers word timing and leaves a changed number as a review proposal")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path(__file__).resolve().parents[2] / "dist",
                        help="Standalone or staged Sites distribution")
    parser.add_argument("--chromium-executable", type=Path, help="Override Playwright's Chrome channel")
    options = parser.parse_args()
    launch_options = {"executable_path":str(options.chromium_executable)} if options.chromium_executable else {"channel":"chrome"}
    with TemporaryDirectory(prefix="shortcut-full-transcript-") as directory:
        fixture = Path(directory) / "clock.mp4"
        synthesize_fixture(fixture)
        result = exercise_browser(options.dist.resolve(), fixture, launch_options)
        assert_source_clock(result)
        assert_recovery(result)
        assert_cancellation(result)
        assert_refinement(result)


if __name__ == "__main__":
    main()
