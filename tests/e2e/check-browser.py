"""Run the editor with public media, a scripted speech Worker and real WebCodecs export."""

import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from subprocess import check_output
from threading import Lock, Thread
from urllib.parse import parse_qs,urlsplit
import json
import shutil
from tempfile import TemporaryDirectory
import re

from playwright.sync_api import expect,sync_playwright

prior_srt=b"1\n00:00:00,500 --> 00:00:04,900\nPrevious reviewed caption.\n"
raw="저는 제 명대 사유가 없는 것 아닌가요?"
corrected="저는 제명될 사유가 없는 것 아닌가요?"
headline_original="영상의 여백을 30% 줄이면 글자가 더 잘 보입니다."
headline_revised="영상의 여백을 40% 줄이면 글자가 더 잘 보입니다."
protected_lines=(
    "제 명대 씨가 인터뷰에 답변했습니다.",
    "결제 금액은 3.5% 늘지 않았습니다.",
    "API call은 다시 하지 않았어요.",
)
calls=[]
attempts={}
call_lock=Lock()

worker="""const fixture = BUNDLE;
function segment([start,end,text,missing]) {
  const tokens=text.split(" "), step=(end-start)/tokens.length;
  const words=tokens.map((text,i)=>({text,start:text===missing?null:start+i*step,
    end:text===missing?null:start+(i+.85)*step,timing:"model"}));
  return {start,end,text,words,speakerId:"synthetic-reviewer"};
}
self.addEventListener("message",async ({data})=>{
  const {jobId,windowId,attemptId,purpose,profile,pcm,language}=data;
  const match={jobId,windowId,attemptId};
  const send=(type,fields)=>self.postMessage({type,...match,...fields});
  if (!(pcm instanceof Float32Array) || !pcm.length || !pcm.some(x=>Math.abs(x)>.01)) {
    send("failed",{code:"source-audio-unreadable",stage:"source"});
    return;
  }
  // The gate only captures synthetic request metadata; audio stays in the Worker.
  const query=new URLSearchParams({jobId,windowId,attemptId,purpose,profile,language,samples:pcm.length});
  const state=await (await fetch("/__qa/attempt?"+query)).json();
  send("progress",{stage:"transcribing",progress:50,backend:"wasm"});
  self.postMessage({type:"result",...match,attemptId:"superseded",status:"succeeded",
    cues:[{start:0,end:2,text:"Old request must never appear."}]});
  const provenance={actualModel:"qa-fixture-whisper",modelRevision:"frozen-test-only",backend:"wasm",dtype:"q8",
    actualProfile:profile,wordTiming:"partial",speechCoverage:.35};
  if (state.fail) return send("failed",{code:"asr-decode-failed",stage:"transcribing",shared:false,provenance});
  const clipStart=Number(/^caption:([0-9.]+)-/u.exec(windowId)?.[1] || 0);
  const right=fixture.second.map(([start,end,...text])=>[start+Math.min(2.5,clipStart),end+Math.min(2.5,clipStart),...text]);
  const pieces=(purpose==="selection"?fixture.selection:state.window===1?fixture.first:right)
    .filter(([,end])=>end<pcm.length/16000);
  send("result",{status:pieces.length?"succeeded":"no-speech",cues:pieces.map(segment),provenance});
});
""".replace("BUNDLE",json.dumps({
    "selection":[[1.0,3.1,"질문에 대답하겠습니다."],[3.2,7.3,headline_original],
                 [13.7,15.8,"다음 사례에서 확인한 결과입니다."],[16,21.6,"자막의 글자가 너무 작으면 이해하기 어렵습니다."]],
    "first":[[.9,1.75,"위원회에서 징계 절차를 확인했습니다."],[2.2,4.9,raw,"것"],
             [5.25,8.0,headline_original]],
    "second":[[.8,2.9,protected_lines[0]],[3.2,5.8,protected_lines[1]],[6.1,8.2,protected_lines[2]]],
},ensure_ascii=False))

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*_):
        pass

    def do_GET(self):
        url=urlsplit(self.path)
        if url.path!="/__qa/attempt":
            return super().do_GET()
        info={key:values[0] for key,values in parse_qs(url.query).items()}
        kind=(info["purpose"],info["windowId"])
        with call_lock:
            attempts[kind]=attempts.get(kind,0)+1
            window=[item for item in attempts if item[0]==info["purpose"]].index(kind)+1
            first_failure=info["purpose"]=="captions" and window==2 and attempts[kind]==1
            calls.append({**info,"window":window,"fail":first_failure})
        payload=json.dumps({"fail":first_failure,"window":window}).encode()
        self.send_response(200)
        self.send_header("Content-Type","application/json")
        self.send_header("Content-Length",str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

def normal(text):
    return " ".join(text.split())

def review_control(page,key):
    return page.locator(f'#caption-review [data-review="{key}"]')

def setup(page,source,count,minlength,maxlength,*,title=False,srt=None):
    page.locator("#source-tab-file").click()
    page.locator("#source-input").set_input_files(source)
    page.locator("#clip-count").fill(str(count))
    page.locator("#duration-min").fill(str(minlength))
    page.locator("#duration-max").fill(str(maxlength))
    page.locator("#captions").check()
    page.locator("#show-headline").set_checked(title)
    if title:
        page.locator("#headline-default-mode").select_option("automatic")
    if srt:
        page.locator("#source-srt-input").set_input_files({"name":"existing-review.srt","mimeType":"application/x-subrip","buffer":srt})
        expect(page.locator("#source-srt-status")).to_contain_text("자막 1개")
    page.locator("#generate").click()
    expect(page.locator("#caption-review")).to_be_visible(timeout=50000)

def save_draft(page):
    review_control(page,"save-draft").click()
    expect(review_control(page,"storage-status")).to_have_text("이 브라우저에 검토본을 저장했어요.",timeout=12000)
    return page.evaluate("""async ()=>{
      const script=document.querySelector("script[type=module][src]").src;
      const load=path=>import(new URL(path,script));
      const {fingerprintBrowserSource}=await load('./browser-render.js');
      const {loadCaptionDraft}=await load('./caption-review.mjs');
      const source=await (await fetch('/__qa/shifted.mp4')).blob();
      return (await loadCaptionDraft(await fingerprintBrowserSource(source))).draft;
    }""")

def result_snapshot(page):
    return page.evaluate("""async ()=>{
      const script=document.querySelector("script[type=module][src]").src;
      const {listResults,loadResult}=await import(new URL('./result-store.mjs',script));
      const sha=async blob=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
      return Promise.all((await listResults()).map(async ({id})=>{
        const job=await loadResult(id);
        return {id,revision:job.editRevision,clips:await Promise.all(job.clips.map(async ({blob,srt,title,start,end})=>({
          sha:await sha(blob),srt:srt ? await srt.text() : null,title,start,end
        })))};
      }));
    }""")

def focus_clip(page,index):
    review_control(page,"clip").select_option(str(index))

def cue_field(page,value):
    fields=page.locator('#caption-review .review-cues textarea')
    found=[node for node in fields.all() if normal(node.input_value())==value]
    assert len(found)==1,[node.input_value() for node in fields.all()]
    return found[0]

def confirm_clip(page):
    title=review_control(page,"headline-confirm")
    if title.is_visible():
        title.check()
    review_control(page,"approve").check()

def expect_finished(page):
    expect(page.locator("#result-storage-status")).to_contain_text("저장했어요",timeout=65000)

def persist_download(page, link, target):
    with page.expect_download(timeout=10000) as event:
        link.click()
    event.value.save_as(target)
    return target

def run(site, work, launch_options, artifacts):
    sample=site/"assets/sample-ko.mp4"
    prior_file=site/"assets/samples/clip-01.mp4"
    fixture=work/"shifted.mp4"
    # Shift real public A/V to exercise source, media and clip-relative timebases.
    check_output(["ffmpeg","-v","error","-i",sample,"-t","26","-vf","fps=30,scale=640:360",
                  "-c:v","libx264","-preset","ultrafast","-pix_fmt","yuv420p","-c:a","aac","-b:a","64k",
                  "-output_ts_offset","2.4",fixture])
    source_origin=float(check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=start_time",
                                     "-of","default=noprint_wrappers=1:nokey=1",fixture]))
    assert 2 < source_origin < 2.5,source_origin
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=site)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        origin=f"http://127.0.0.1:{server.server_port}"
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(**launch_options, args=["--no-sandbox","--disable-dev-shm-usage"])
            page=browser.new_page(viewport={"width":1280,"height":960},accept_downloads=True)
            page_errors=[]
            outside=[]
            page.on("pageerror",lambda error: page_errors.append(str(error)))
            def route_request(route):
                request=route.request
                path=urlsplit(request.url).path
                if not request.url.startswith(origin+"/"):
                    outside.append([request.method,request.url])
                    route.abort()
                elif path.endswith("/caption-worker.mjs"):
                    route.fulfill(body=worker,content_type="text/javascript")
                elif path=="/__qa/shifted.mp4":
                    route.fulfill(path=fixture,content_type="video/mp4")
                else:
                    route.continue_()
            page.route("**/*",route_request)
            page.goto(origin+"/youtube/")
            supported=page.evaluate('''async () => "VideoEncoder" in globalThis && "VideoDecoder" in globalThis &&
              (await VideoEncoder.isConfigSupported({codec:"avc1.42001f",width:720,height:1280,bitrate:2900000})).supported''')
            assert supported,"Google Chrome or Chromium with an H.264 WebCodecs encoder is required"
            setup(page,prior_file,1,5,6,srt=prior_srt)
            confirm_clip(page)
            review_control(page,"finalize").click()
            expect_finished(page)
            prior,=result_snapshot(page)
            prior_src=page.locator("#result-list video").get_attribute("src")
            print("PASS seeded existing reviewed browser MP4",prior["id"],flush=True)

            setup(page,fixture,2,9,9,title=True)
            expect(page.locator("#result-list video")).to_have_attribute("src",prior_src)
            first=save_draft(page)
            assert abs(first["source"]["videoStart"]-source_origin)<.000003,first["source"]
            assert first["recognition"]["clips"]["status"]=="partial",first["recognition"]
            assert [item["status"] for item in first["recognition"]["clips"]["windows"]]==["succeeded","failed"],first["recognition"]
            window_ids=[item["id"] for item in first["recognition"]["clips"]["windows"]]
            assert [item["windowId"] for item in calls if item["purpose"]=="captions"]==window_ids,calls
            assert all(int(item["samples"])>0 and item["jobId"] in item["attemptId"] for item in calls)
            exact=next(cue for cue in first["clips"][0]["cues"] if normal(cue["text"])==corrected)
            assert normal(exact["originalText"])==raw,exact
            merged=next(word for word in exact["words"] if word["text"]=="제명될")
            missing=next(word for word in exact["words"] if word["text"]=="것")
            anchors=[word for word in exact["words"] if word["start"] is not None]
            assert (merged["start"],merged["end"],merged["alignmentState"])==(None,None,"invalidated"),merged
            assert (missing["start"],missing["end"],missing["alignmentState"])==(None,None,"estimated"),missing
            assert len(anchors)==4 and [word["text"] for word in anchors]==["저는","사유가","없는","아닌가요?"],exact
            window=first["recognition"]["clips"]["windows"][0]
            expected_start=round(window["start"]+2.2-first["clips"][0]["start"],6)
            assert abs(exact["start"]-expected_start)<.000003,(exact,window)
            assert "Old request" not in json.dumps(first),first["recognition"]
            print("PASS failed second window retained first clip, prior result, exact corrected text and valid word anchors",flush=True)

            title=page.locator("#review-headline-input")
            expect(review_control(page,"headline-source")).to_contain_text("30%",timeout=5000)
            assert "30%" in title.input_value(), title.input_value()
            title_field=cue_field(page,headline_original)
            title_field.fill(headline_revised)
            expect(review_control(page,"headline-evidence-label")).to_contain_text("이전")
            expect(review_control(page,"headline-confirm")).to_be_disabled()
            review_control(page,"headline-regenerate").click()
            expect(title).to_have_value(re.compile("40%"),timeout=12000)
            expect(review_control(page,"headline-source")).to_contain_text("40%")
            confirm_clip(page)

            focus_clip(page,1)
            expect(review_control(page,"recognition-status")).to_contain_text("음성을 인식하지 못했어요")
            expect(review_control(page,"recognition-retry")).to_be_visible()
            review_control(page,"recognition-retry").click()
            expect(review_control(page,"recognition-status")).to_contain_text("다시 확인할 수 있어요",timeout=35000)
            expect(review_control(page,"recognition-retry")).not_to_be_visible()
            final=save_draft(page)
            assert [window["status"] for window in final["recognition"]["clips"]["windows"]]==["succeeded","succeeded"],final["recognition"]
            caption_calls=[item for item in calls if item["purpose"]=="captions"]
            assert [item["windowId"] for item in caption_calls]==[*window_ids,window_ids[1]],caption_calls
            assert len({item["attemptId"] for item in caption_calls})==3,caption_calls
            assert final["recognition"]["clips"]["windows"][0]==first["recognition"]["clips"]["windows"][0]
            assert any("40%" in cue["text"] for cue in final["clips"][0]["cues"])
            assert final["clips"][0]["reviewed"],final["clips"][0]
            assert tuple(normal(cue["text"]) for cue in final["clips"][1]["cues"])==protected_lines,final["clips"][1]["cues"]
            assert result_snapshot(page)==[prior]
            if review_control(page,"headline-confirm").is_visible() and not review_control(page,"headline-confirm").is_enabled():
                review_control(page,"headline-regenerate").click()
                expect(review_control(page,"headline-confirm")).to_be_enabled(timeout=12000)
            confirm_clip(page)
            expect(review_control(page,"finalize")).to_be_enabled()
            review_control(page,"finalize").click()
            expect(page.locator("#caption-review")).not_to_be_visible(timeout=65000)
            expect(page.locator("#result-list article")).to_have_count(2)
            expect_finished(page)
            latest,retained=result_snapshot(page)
            assert retained==prior and latest["revision"]["clips"][0]["reviewed"]
            assert len(latest["clips"])==2
            first_render=latest["clips"][0]
            assert corrected in normal(first_render["srt"]) and raw not in normal(first_render["srt"]),first_render
            assert "40%" in first_render["title"] and "40%" in first_render["srt"],first_render
            assert all(line in normal(latest["clips"][1]["srt"]) for line in protected_lines)
            links=page.locator("#result-list")
            mp4=persist_download(page,links.get_by_role("link",name="MP4 다운로드",exact=True).first,work/"approved-first.mp4")
            srt=persist_download(page,links.get_by_role("link",name="SRT 다운로드",exact=True).first,work/"approved-first.srt")
            assert sha256(mp4.read_bytes()).hexdigest()==first_render["sha"]
            assert srt.read_text()==first_render["srt"]
            streams=json.loads(check_output(["ffprobe","-v","error","-show_entries","stream=width,height,codec_name,codec_type,start_time,duration",
                                             "-of","json",mp4]))["streams"]
            video,=[stream for stream in streams if stream["codec_type"]=="video"]
            audio,=[stream for stream in streams if stream["codec_type"]=="audio"]
            assert (video["width"],video["height"],video["codec_name"],float(video["start_time"]),float(video["duration"]))==(720,1280,"h264",0,9)
            assert audio["codec_name"]=="aac" and 8.8<float(audio["duration"])<=9.05,audio
            assert not page_errors,page_errors
            assert all(method=="GET" for method,_ in outside),outside
            if artifacts:
                artifacts.mkdir(parents=True,exist_ok=True)
                for output in (mp4,srt):
                    shutil.copyfile(output,artifacts/output.name)
                at=(exact["start"]+exact["end"])/2
                check_output(["ffmpeg","-v","error","-y","-ss",str(at),"-i",mp4,"-frames:v","1","-c:v","png",
                              "-threads","1",artifacts/"corrected-frame.png"])
                (artifacts/"evidence.json").write_text(json.dumps({
                    "existing":prior,"first":first,"final":final,"stored":latest,"asr_calls":calls,
                    "asset_gets_blocked":outside,"mp4":streams,
                },ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
            print("ASR provenance:",json.dumps([{
                "id":window["id"],"status":window["status"],
                "model":window["provenance"]["actualModel"],"backend":window["provenance"]["backend"],
            } for window in final["recognition"]["clips"]["windows"]]),flush=True)
            print("PASS same approved Korean text in MP4/SRT with revised evidence, retry only failed window, old MP4 retained",flush=True)
            browser.close()
        server.shutdown()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist",type=Path,default=Path(__file__).resolve().parents[2]/"dist",
                        help="Standalone or staged Sites distribution")
    parser.add_argument("--chromium-executable",type=Path,help="Use a local Chromium with H.264 WebCodecs")
    parser.add_argument("--artifacts",type=Path,help="Keep the synthetic MP4, SRT, decoded frame and evidence")
    options=parser.parse_args()
    launch_options={"executable_path":str(options.chromium_executable)} if options.chromium_executable else {"channel":"chrome"}
    with TemporaryDirectory(prefix="shortcut-browser-qa-") as directory:
        run(options.dist.resolve(),Path(directory),launch_options,options.artifacts)


if __name__=="__main__":
    main()
