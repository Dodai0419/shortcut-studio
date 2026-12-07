import * as captionLayout from "./caption-layout.mjs";
import {contextualCaptionWords, contextualizeCaptionCues, createPortraitPreview} from "./hosted-media.mjs";
import {markTranscriptEdit} from "./transcript-model.mjs";
import {applyHeadlineSuggestion, captureHeadlineRequest, changeHeadlineMode, headlineEvidenceTime, headlineReady,
  headlineRequestMatches, headlineRevisions, invalidateHeadline, upgradeHeadlineState} from "./headline-state.mjs";

const {approveCaptionCues, captionMeasurer, splitKoreanCaptionLines, preferredCaptionBreak,
  reconcileCaptionWords, isConfirmedCaptionWord, captionWordTiming} = captionLayout;

const TIME_EPSILON = 0.000001;
const FRAME_SECONDS = 1 / 30;
const MAX_CUES = 700;
const MIN_RECHECK_SECONDS = .5;
const MAX_RECHECK_SECONDS = 12;
const profiles = {precise:"정밀 초안", quality:"표준 초안", fast:"빠른 초안"};
const headlineReasons = {
  "no-audio":"음성 트랙이 없어 자동 제목을 만들지 못했어요. 제목을 직접 입력할 수 있어요.",
  "asr-unavailable":"음성을 읽지 못했어요. 자막을 다시 인식하거나 SRT를 가져와 제목을 다시 제안받으세요.",
  "no-speech":"이 클립에서 제목에 쓸 발화를 찾지 못했어요.",
  "no-substantive-candidate":"인사말과 안내 문구를 제외하니 제목에 쓸 후보가 부족해요.",
  "too-short":"발화가 너무 짧아 자동 제목을 고르지 못했어요.",
  "too-long":"핵심 발화가 길어 의미가 유지되는 짧은 제목을 고르지 못했어요.",
  "layout-overflow":"제목 후보가 화면의 두 줄을 넘어요. 직접 짧게 수정할 수 있어요.",
  "semantic-risk":"조건이나 정정 내용을 원음과 함께 확인해 제목을 직접 정해 주세요.",
  "source-boundary-cut":"제목의 근거가 될 발화가 쇼츠 경계에서 잘렸어요.",
  "stale-evidence":"자막이 바뀌어 제목 근거를 다시 확인해야 해요.",
  "disabled-by-user":"작업의 기본 제목 표시를 꺼 두었어요.",
};

function roundedSeconds(value) {
  return Number.isFinite(value) ? Math.round(value * 1000000) / 1000000 : "";
}

function timeCode(seconds, forSrt = false) {
  const milliseconds = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(milliseconds / 3600000);
  const minutes = Math.floor(milliseconds / 60000) % 60;
  const wholeSeconds = Math.floor(milliseconds / 1000) % 60;
  const fraction = String(milliseconds % 1000).padStart(3, "0");
  const remainder = `${String(minutes).padStart(2, "0")}:${String(wholeSeconds).padStart(2, "0")}`;
  return forSrt || hours ? `${String(hours).padStart(2, "0")}:${remainder}${forSrt ? "," : "."}${fraction}`
    : `${remainder}.${fraction}`;
}

function clipDuration(clip) {
  return clip.end - clip.start;
}

function validCueTime(cue, duration) {
  return Number.isFinite(cue.start) && Number.isFinite(cue.end)
    && cue.start >= 0 && cue.end - cue.start >= FRAME_SECONDS - TIME_EPSILON && cue.end <= duration + TIME_EPSILON;
}

function shiftedCues(clip, offset) {
  const duration = clipDuration(clip);
  const cues = [];
  let edgeTrimmed = false;
  let previousEnd = 0;
  for (const cue of clip.cues) {
    const from = roundedSeconds(cue.start + offset);
    const to = roundedSeconds(cue.end + offset);
    const start = Math.max(0, from);
    const end = roundedSeconds(Math.min(duration, to));
    if (!validCueTime(cue, duration) || !validCueTime({start,end},duration) || start < previousEnd) return null;
    cues.push({...cue,start,end,words:[],timing:"manual"});
    edgeTrimmed ||= start !== from || end !== to;
    previousEnd = end;
  }
  return {cues,edgeTrimmed};
}

export function cueIssues(clip, metrics) {
  const issues = new Map();
  let lastEnd = 0;
  const duration = clipDuration(clip);
  for (const cue of clip.cues) {
    if (!validCueTime(cue, duration)) {
      issues.set(cue.id, "클립 안에서 시작과 끝 사이에 최소 한 프레임을 남겨 주세요.");
      continue;
    }
    if (roundedSeconds(cue.start) < lastEnd) issues.set(cue.id, "앞 자막과 시간이 겹치거나 자막 순서가 바뀌었어요.");
    else if (!cue.text.trim()) issues.set(cue.id, "자막 문구를 입력하거나 이 줄을 삭제해 주세요.");
    else if (metrics) {
      try {
        approveCaptionCues([cue], duration, metrics);
      } catch {
        issues.set(cue.id, "현재 스타일에서 자막이 두 줄을 넘어요. 문구를 빠뜨리지 않고 자막을 나눠 주세요.");
      }
    }
    lastEnd = Math.max(lastEnd, roundedSeconds(cue.end));
  }
  return issues;
}

function readSrtTime(value) {
  const groups = /^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(value);
  if (!groups) throw new Error("SRT 타임코드를 확인해 주세요.");
  const [, hours, minutes, seconds, milliseconds] = groups.map(Number);
  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
}

export function parseSrt(input, duration, {maxCues = MAX_CUES, stripMarkup = false} = {}) {
  const normalized = input.replace(/^\uFEFF/u, "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) throw new Error("SRT 파일에 자막이 없어요.");
  const blocks = normalized.split(/\n[ \t]*\n+/);
  if (blocks.length > maxCues) {
    throw new Error(maxCues === MAX_CUES ? "한 클립에는 자막을 최대 700개 넣을 수 있어요."
      : "원본 SRT에는 자막을 최대 " + maxCues.toLocaleString("ko-KR") + "개 넣을 수 있어요.");
  }
  const cues = blocks.map((block, index) => {
    const lines = block.split("\n");
    if (/^\d+$/u.test(lines[0].trim())) lines.shift();
    const span = /^(\S+)\s+-->\s+(\S+)\s*$/u.exec(lines.shift()?.trim() || "");
    if (!span) throw new Error(`SRT의 ${index + 1}번째 타임코드를 읽을 수 없어요.`);
    const plain = lines.join("\n");
    const text = (stripMarkup ? plain.replace(/<\/?(?:b|i|u|s)>|<\/font>|<font(?:\s+[^<>]*)?>|\{\\an[1-9]\}/giu, "") : plain).trim();
    return {id: crypto.randomUUID(), start: readSrtTime(span[1]), end: readSrtTime(span[2]), text,
      originalText: text, timing: "manual", words: [], flags: []};
  });
  const issues = cueIssues({start: 0, end: duration, cues});
  if (issues.size) throw new Error(`SRT를 가져오지 못했어요. ${issues.values().next().value}`);
  return cues;
}

export function writeSrt(cues) {
  return cues.map((cue, index) => `${index + 1}\n${timeCode(cue.start, true)} --> ${timeCode(cue.end, true)}\n${cue.text.trim().replace(/\n{2,}/g, "\n")}`)
    .join("\n\n") + "\n";
}

function openDraftDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("shortcut-caption-review", 1);
    request.addEventListener("upgradeneeded", () => request.result.createObjectStore("drafts"));
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
    request.addEventListener("blocked", () => reject(new Error("다른 탭의 쇼트컷을 닫은 뒤 다시 시도해 주세요.")));
  });
}

async function draftTransaction(mode, command) {
  const database = await openDraftDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("drafts", mode);
      let abortError;
      const request = command(transaction.objectStore("drafts"),error => {
        abortError = error;
        transaction.abort();
      });
      transaction.addEventListener("complete", () => resolve(request.result));
      transaction.addEventListener("abort", () => reject(abortError || transaction.error || new Error("브라우저 저장이 중단됐어요.")));
      transaction.addEventListener("error", () => reject(transaction.error));
    });
  } finally {
    database.close();
  }
}

export async function saveCaptionDraft(fingerprint, draft, options, expectedSaveNonce = null) {
  if (!fingerprint || draft.source?.fingerprint !== fingerprint) throw new Error("검토본의 원본을 확인하지 못했어요.");
  const saveNonce = crypto.randomUUID();
  await draftTransaction("readwrite", (store,abort) => {
    const request = store.get(fingerprint);
    request.addEventListener("success",() => {
      const previous = request.result;
      if (previous ? previous.saveNonce !== expectedSaveNonce : expectedSaveNonce !== null) {
        const conflict = new Error("같은 원본의 검토본이 다른 탭에서 바뀌었어요. 이 화면의 수정은 그대로 두었어요.");
        conflict.name = "DraftSaveConflict";
        abort(conflict);
        return;
      }
      store.put({draft,options,saveNonce},fingerprint);
    });
    return request;
  });
  return saveNonce;
}

async function readCaptionDraft(fingerprint) {
  return draftTransaction("readwrite",store => {
    const request = store.get(fingerprint);
    request.addEventListener("success",() => {
      if (!request.result || request.result.saveNonce) return;
      request.result.saveNonce = crypto.randomUUID();
      store.put(request.result,fingerprint);
    });
    return request;
  });
}

export async function captionDraftSaveNonce(fingerprint) {
  return (await readCaptionDraft(fingerprint))?.saveNonce ?? null;
}

export async function loadCaptionDraft(fingerprint) {
  const saved = await readCaptionDraft(fingerprint);
  if (saved?.draft?.schemaVersion !== 1 || saved.draft.source?.fingerprint !== fingerprint ||
    !Array.isArray(saved.draft.clips) || !saved.draft.clips.length || !saved.options?.captionStyle) return null;
  return saved;
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function labeledInput(text, input) {
  const label = makeElement("label", "", text);
  label.append(input);
  return label;
}

function updateManualCue(cue, key, value) {
  if (cue[key] === value) return;
  cue[key] = value;
  cue.words = [];
  cue.timing = "manual";
}

export function createCaptionReview(dialog, file, draft, onFinalize, onSave, requestedProfile, onRecheck,
  {onSuggestHeadline,onRetryCaptions} = {}) {
  const eventScope = new AbortController();
  const on = (node, name, callback) => node.addEventListener(name, callback, {signal: eventScope.signal});
  const ui = Object.fromEntries([...dialog.querySelectorAll("[data-review]")].map(node => [node.dataset.review, node]));
  const sync = {
    controls:ui["sync-controls"], step:ui["sync-step"], status:ui["sync-status"],
    earlier:ui["sync-earlier"], later:ui["sync-later"], undo:ui["sync-undo"],
  };
  // An open tab can load this module after the site is updated, with the older dialog still in place.
  const hasSyncControls = Object.values(sync).every(Boolean);
  const headline = {
    panel:ui["headline-panel"], input:ui["headline-input"], mode:ui["headline-mode"],
    evidence:ui["headline-evidence"], source:ui["headline-source"], listen:ui["headline-listen"],
  };
  const hasHeadlineControls = Object.values(headline).every(Boolean);
  const titleControls = {
    choice:ui["headline-choice"], status:ui["headline-status"], suggest:ui["headline-regenerate"],
    cancel:ui["headline-cancel"], candidates:ui["headline-candidates"], candidateWrap:ui["headline-candidate-wrap"],
    confirm:ui["headline-confirm"], confirmWrap:ui["headline-confirm-wrap"], confirmLabel:ui["headline-confirm-label"],
    evidenceLabel:ui["headline-evidence-label"],
  };
  const hasHeadlineWorkflow = hasHeadlineControls && Object.values(titleControls).every(Boolean);
  if (hasHeadlineWorkflow) for (const clip of draft.clips) upgradeHeadlineState(clip);
  const captionReviewEnabled = draft.settings?.autoCaptions !== false || draft.clips.some(clip => clip.cues.length);
  if (ui["caption-editor"]) ui["caption-editor"].hidden = !captionReviewEnabled;
  const videoUrl = URL.createObjectURL(file);
  const videoStart = Number.isFinite(draft.source?.videoStart) ? draft.source.videoStart : 0;
  const metrics = captionMeasurer(draft.settings?.width || 720, draft.settings?.captionStyle || {});
  if (!draft.transcriptRef && draft.settings?.autoCaptions && !draft.settings.sourceCaptionSignature && draft.captionProfile !== "imported") {
    for (const clip of draft.clips) {
      if (clip.captionProfile === "imported") continue;
      clip.cues = contextualizeCaptionCues(clip.cues,{
        glossary:draft.settings.glossary,duration:clipDuration(clip),metrics,originals:clip.originalCues || [],
      });
    }
  }
  const paintPortrait = ui["toggle-playback"] && createPortraitPreview(ui.portrait,draft.settings);
  if (paintPortrait) {
    ui.video.hidden = true;
    ui.video.controls = false;
    ui.portrait.hidden = false;
    ui["toggle-playback"].hidden = false;
    ui["toggle-playback"].disabled = false;
    ui["toggle-playback"].textContent = "재생";
  }
  let index = 0;
  let replayEnd = null;
  let frame = 0;
  let finalizing = false;
  let importing = false;
  let saving = false;
  let rechecking = null;
  let requestingHeadline = null;
  let retryingCaptions = null;
  const headlineFeedback = new WeakMap();
  const recognitionFeedback = new WeakMap();
  let revision = 0;
  let rows = [];
  let overlayText = null;
  let previewCaption;
  let previewCaptionKey;
  let lastPaint;
  const syncUndo = new WeakMap();
  const recheckMessages = new WeakMap();
  const canRecheck = typeof onRecheck === "function" && Array.isArray(draft.settings?.glossary) && draft.settings.glossary.length > 0;
  const current = () => draft.clips[index];

  function notifyError(message) {
    ui.error.textContent = message;
    ui.error.hidden = !message;
  }

  function clipTime(seconds) {
    return Math.max(0, Math.min(clipDuration(current()), seconds));
  }

  function playbackTime() {
    return ui.video.currentTime - (videoStart + current().start);
  }

  function updatePlayhead(time) {
    const label = timeCode(time);
    ui.seek.value = time;
    if (ui["seek-time"].textContent !== label) {
      ui["seek-time"].textContent = label;
      ui.seek.setAttribute("aria-valuetext", label);
    }
    showCaption(time);
  }

  function seekTo(seconds) {
    const time = clipTime(seconds);
    if (ui.video.readyState > 0) ui.video.currentTime = videoStart + current().start + time;
    updatePlayhead(time);
  }

  function showCaption(time) {
    const active = current().cues.find(cue => time >= cue.start && time < cue.end && cue.text.trim());
    const text = active?.text ?? "";
    if (paintPortrait) {
      if (ui.video.readyState < 2 || ui.video.seeking) return;
      const key = active ? `${index}:${revision}:${active.id}:${active.start}:${active.end}:${text}` : "";
      if (key !== previewCaptionKey) {
        previewCaptionKey = key;
        previewCaption = null;
        if (active) {
          try {
            [previewCaption] = approveCaptionCues([active],clipDuration(current()),metrics,current().originalCues);
          } catch {
            // While a cue is being edited, follow the playhead even if approval would reject it.
            previewCaption = {rows:splitKoreanCaptionLines(text,metrics).slice(0,2).map(line => line.split(" ")),words:[]};
          }
        }
      }
      const title = current().title || "";
      if (lastPaint?.index === index && lastPaint.key === key && lastPaint.title === title &&
          (ui.video.paused ? time === lastPaint.time : Math.abs(time - lastPaint.time) < FRAME_SECONDS)) return;
      paintPortrait(ui.video,previewCaption,time,title);
      lastPaint = {index,key,title,time};
      return;
    }
    if (text !== overlayText) {
      overlayText = text;
      ui.overlay.textContent = text && splitKoreanCaptionLines ? splitKoreanCaptionLines(text, metrics).join("\n") : text;
    }
    ui.overlay.hidden = !text;
  }

  function updateTime() {
    const elapsed = playbackTime();
    const duration = clipDuration(current());
    if (elapsed < -.001 || elapsed > duration + .001) {
      replayEnd = null;
      ui.video.pause();
      seekTo(elapsed);
      return;
    }
    if (!ui.video.paused && elapsed >= (replayEnd ?? duration) - TIME_EPSILON) {
      replayEnd = null;
      ui.video.pause();
    }
    updatePlayhead(clipTime(elapsed));
  }

  function updateWhilePlaying() {
    updateTime();
    if (!ui.video.paused) frame = requestAnimationFrame(updateWhilePlaying);
  }

  async function replay(cue) {
    if (!validCueTime(cue, clipDuration(current()))) return;
    replayEnd = Math.min(clipDuration(current()), cue.end + .35);
    seekTo(Math.max(0, cue.start - .35));
    try {
      await ui.video.play();
    } catch {
      ui["preview-error"].textContent = "이 브라우저에서 원본 영상을 재생하지 못했어요.";
      ui["preview-error"].hidden = false;
    }
  }

  function drawWaveform() {
    const peaks = current().waveform;
    ui.waveform.hidden = !Array.isArray(peaks) || !peaks.length;
    if (ui.waveform.hidden) return;
    const box = ui.waveform.getBoundingClientRect();
    if (!box.width) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    ui.waveform.width = Math.round(box.width * density);
    ui.waveform.height = Math.round(box.height * density);
    const context = ui.waveform.getContext("2d");
    const width = ui.waveform.width;
    const height = ui.waveform.height;
    const step = width / peaks.length;
    context.fillStyle = getComputedStyle(dialog).getPropertyValue("--purple").trim();
    for (const [i, peak] of peaks.entries()) {
      const amplitude = Math.max(1, Math.min(1, Math.max(0, Number(peak) || 0)) * height * .85);
      context.fillRect(i * step, (height - amplitude) / 2, Math.max(.5, step * .65), amplitude);
    }
  }

  function approvalState() {
    const clip = current();
    const issues = cueIssues(clip, metrics);
    if (issues.size) markChanged(clip);
    for (const {cue, row, error, text, updateRecheck, timingButtons} of rows) {
      const problem = issues.get(cue.id) || "";
      row.classList.toggle("has-error", Boolean(problem));
      error.textContent = problem;
      error.hidden = !problem;
      text.setAttribute("aria-invalid", String(Boolean(problem)));
      for (const button of timingButtons) button.disabled = ui.video.readyState === 0 || finalizing || importing;
      updateRecheck();
    }
    if (hasSyncControls) {
      const syncBusy = finalizing || importing || saving || Boolean(rechecking);
      sync.controls.hidden = !rows.length;
      sync.earlier.disabled = sync.later.disabled = sync.step.disabled = syncBusy;
      sync.undo.hidden = !syncUndo.has(clip);
      sync.undo.disabled = syncBusy;
    }
    if (hasHeadlineControls) headline.listen.disabled = ui.video.readyState === 0 || finalizing;
    if (hasHeadlineWorkflow) updateHeadlineApproval(clip);
    renderRecognition(clip);
    ui.approve.checked = Boolean(clip.reviewed);
    ui.approve.disabled = Boolean(issues.size) || finalizing || importing;
    ui["approve-label"].textContent = clip.cues.length ? "이 클립의 자막을 확인했어요." : "이 클립을 자막 없이 내보내는 데 동의해요.";
    ui["save-srt"].disabled = !clip.cues.length || Boolean(issues.size);
    const reviewed = draft.clips.filter(clipReady).length;
    ui.status.textContent = `${draft.clips.length}개 중 ${reviewed}개 검토 완료`;
    const working = finalizing || importing || saving || Boolean(rechecking || requestingHeadline || retryingCaptions);
    ui.finalize.disabled = reviewed !== draft.clips.length || working;
    ui["save-draft"].disabled = working;
    showCaption(clipTime(playbackTime()));
  }

  function clipReady(clip) {
    return (!captionReviewEnabled || clip.reviewed) && !cueIssues(clip,metrics).size &&
      (!hasHeadlineWorkflow || headlineReady(clip));
  }

  function markChanged(clip) {
    clip.reviewed = false;
    clip.allowEmpty = false;
  }

  function noteDraftChange() {
    revision += 1;
    ui["storage-status"].textContent = "";
  }

  function noteChange(clip = current()) {
    noteDraftChange();
    syncUndo.delete(clip);
    if (clip === current()) syncStatus("");
  }

  function noteCueChange(clip, change) {
    noteChange(clip);
    headlineFeedback.delete(clip);
    markTranscriptEdit(draft,clip,change);
    if (hasHeadlineWorkflow || clip.headline) {
      invalidateHeadline(clip,clip.usesTranscriptRevision,change.reason);
      if (clip === current()) renderHeadline(clip);
    }
  }

  function headlineModeLabel(clip) {
    if (clip.headlineMode === "automatic") return clip.title ? "자동 제안" : "자동 제안 없음";
    if (clip.headlineMode === "manual" && clip.title) return "직접 입력";
    return clip.headlineMode === "none" || clip.headlineMode === "manual" ? "제목 없음" : "";
  }

  function showHeadlineMode(clip) {
    const label = headlineModeLabel(clip);
    headline.mode.textContent = label;
    headline.mode.hidden = !label;
  }

  function renderHeadline(clip) {
    if (!hasHeadlineControls) return;
    headline.panel.hidden = !hasHeadlineWorkflow &&
      (clip.headlineMode === "disabled" || draft.settings?.showHeadline === false);
    headline.input.value = clip.title || "";
    showHeadlineMode(clip);
    const state = clip.headline;
    const evidence = state?.evidence || state?.provenance?.previousEvidence || clip.headlineEvidence;
    const text = typeof evidence?.text === "string" ? evidence.text.trim() : "";
    headline.source.textContent = text;
    headline.evidence.hidden = !text;
    headline.listen.hidden = !text || !validCueTime(headlineEvidenceTime(evidence,clip), clipDuration(clip));
    if (hasHeadlineWorkflow) {
      titleControls.choice.value = state.mode === "disabled" ? "none" : state.mode;
      headline.input.disabled = state.mode === "none" || state.mode === "disabled";
      titleControls.evidenceLabel.textContent = state.mode !== "automatic" || state.stale
        ? "이전 자동 제안 참고 구간" : state.evidenceStatus === "legacy-unverified"
          ? "이전 버전의 근거 · 확인 필요" : "자동 제목에 참고한 원문";
      titleControls.candidates.replaceChildren(...(state.candidates || []).map(candidate => {
        const option = makeElement("option","",candidate.text);
        option.value = candidate.candidateId;
        return option;
      }));
      titleControls.candidates.value = state.selectedCandidateId || "";
      updateHeadlineApproval(clip);
    }
  }

  function updateHeadlineApproval(clip) {
    const state = clip.headline;
    const requesting = requestingHeadline?.clip === clip;
    const status = requesting ? "현재 자막을 바탕으로 제목 후보를 찾는 중이에요."
      : headlineFeedback.get(clip) || headlineReasons[state.reasonCode] || "";
    titleControls.status.textContent = status;
    titleControls.status.hidden = !status;
    titleControls.status.classList.toggle("is-stale",state.stale);
    titleControls.suggest.hidden = state.mode !== "automatic" || typeof onSuggestHeadline !== "function";
    titleControls.suggest.disabled = Boolean(requestingHeadline || retryingCaptions) || finalizing || importing;
    titleControls.cancel.hidden = !requesting;
    titleControls.candidateWrap.hidden = state.mode !== "automatic" || state.stale || state.candidates.length < 2;
    titleControls.confirmWrap.hidden = state.mode === "none" || state.mode === "disabled";
    titleControls.confirm.checked = Boolean(state.approved);
    titleControls.confirm.disabled = state.stale || requesting || finalizing;
    titleControls.confirmLabel.textContent = (state.text || state.mode === "manual") ? "이 클립의 제목을 확인했어요."
      : "이 클립은 제목 없이 내보내요.";
  }

  function refreshHeadline(clip) {
    const position = draft.clips.indexOf(clip);
    ui.clip.options[position].textContent = `${position + 1}. ${clip.title || "쇼츠"}`;
    noteDraftChange();
    if (clip === current()) renderHeadline(clip);
    approvalState();
  }

  async function suggestHeadline() {
    const clip = current();
    if (clip.headline?.mode !== "automatic" || requestingHeadline || retryingCaptions ||
      typeof onSuggestHeadline !== "function" || finalizing || importing) return;
    const ticket = captureHeadlineRequest(draft,clip);
    const snapshot = structuredClone(clip);
    const controller = new AbortController();
    requestingHeadline = {clip,controller};
    headlineFeedback.delete(clip);
    approvalState();
    try {
      const suggestion = await onSuggestHeadline({...draft,transcriptRef:structuredClone(draft.transcriptRef),clips:[snapshot]},
        snapshot,{signal:controller.signal});
      if (controller.signal.aborted || eventScope.signal.aborted) return;
      if (!headlineRequestMatches(draft,clip,ticket)) {
        headlineFeedback.set(clip,"제안 중 자막이나 제목이 바뀌었어요. 현재 자막으로 다시 제안받을 수 있어요.");
        return;
      }
      applyHeadlineSuggestion(clip,suggestion || {reasonCode:"no-substantive-candidate"},headlineRevisions(draft,clip));
      refreshHeadline(clip);
    } catch {
      if (!controller.signal.aborted) headlineFeedback.set(clip,"제목 후보를 만들지 못했어요. 다시 시도하거나 직접 입력하세요.");
    } finally {
      requestingHeadline = null;
      if (!eventScope.signal.aborted) approvalState();
    }
  }

  function editHeadline() {
    const clip = current();
    const title = headline.input.value.trim();
    if (title === (clip.title || "")) return;
    if (hasHeadlineWorkflow) {
      changeHeadlineMode(clip,"manual",title);
      headlineFeedback.delete(clip);
      refreshHeadline(clip);
      return;
    }
    clip.title = title;
    clip.headlineMode = "manual";
    ui.clip.options[index].textContent = `${index + 1}. ${title || "쇼츠"}`;
    showHeadlineMode(clip);
    noteDraftChange();
    showCaption(clipTime(playbackTime()));
  }

  function syncStatus(message, error = false) {
    if (!hasSyncControls) return;
    sync.status.textContent = message;
    sync.status.hidden = !message;
    sync.status.classList.toggle("has-error", error);
  }

  function shiftCaptions(direction) {
    const input = sync.step;
    if (!input.validity.valid) {
      input.setAttribute("aria-invalid", "true");
      syncStatus("이동 간격은 0.01초부터 10초까지 입력해 주세요.", true);
      input.focus();
      return;
    }
    const clip = current();
    if (!clip.cues.length) return;
    const seconds = input.valueAsNumber;
    const updated = shiftedCues(clip, seconds * direction);
    if (!updated) {
      syncStatus("자막이 클립을 벗어나거나 시간이 겹쳐요. 더 작은 간격을 쓰거나 가장자리 자막의 시간을 확인하세요.", true);
      return;
    }
    ui.video.pause();
    const before = clip.cues;
    clip.cues = updated.cues;
    markChanged(clip);
    noteCueChange(clip,{reason:"caption-shift",before:before.map(cue => [cue.id,cue.start,cue.end]),
      after:updated.cues.map(cue => [cue.id,cue.start,cue.end])});
    syncUndo.set(clip, before);
    renderRows();
    const moved = `자막을 ${seconds}초 ${direction < 0 ? "앞당겼어요." : "늦췄어요."}`;
    syncStatus(updated.edgeTrimmed ? `${moved} 클립 경계에 닿은 자막의 표시 시간을 줄였어요.` : moved);
  }

  function undoShift() {
    const clip = current();
    const before = syncUndo.get(clip);
    if (!before) return;
    ui.video.pause();
    clip.cues = before;
    markChanged(clip);
    noteCueChange(clip,{reason:"undo-caption-shift"});
    renderRows();
    syncStatus("직전 싱크 이동을 취소했어요.");
    sync.step.focus();
  }

  function editCue(cue, key, value, preserveContextTiming = false, priorTiming) {
    const previous = cue[key];
    const clip = current();
    const baselineIndex = preserveContextTiming ? clip.originalCues?.findIndex(item =>
      item.id === cue.id && item.text === cue.text && item.start === cue.start && item.end === cue.end) ?? -1 : -1;
    const restoration = priorTiming?.text === value && priorTiming.start === cue.start && priorTiming.end === cue.end;
    const timing = restoration ? priorTiming.timing : cue.timing;
    const words = key === "text" && reconcileCaptionWords ? reconcileCaptionWords(restoration ? priorTiming : cue,value)
      : baselineIndex >= 0 ? contextualCaptionWords(restoration ? priorTiming : cue,value) : [];
    updateManualCue(cue, key, value);
    if (previous !== cue[key]) {
      if (words.length) {
        cue.words = words;
        cue.timing = captionWordTiming?.(words,timing === "aligned" || timing === "partial" ? "estimated" : timing) || timing;
        if (baselineIndex >= 0) {
          const original = clip.originalCues[baselineIndex];
          clip.originalCues[baselineIndex] = {...original,text:cue.text,words:structuredClone(words)};
        }
      }
      markChanged(clip);
      noteCueChange(clip,{reason:restoration ? "undo-correction" : preserveContextTiming ? "apply-correction" : `edit-${key}`,
        cueId:cue.id,segmentIds:cue.segmentIds,before:previous,after:value});
      if (rechecking?.cue !== cue) recheckMessages.delete(cue);
    }
    notifyError("");
    approvalState();
  }

  function splitCue(cue, rowIndex, caret) {
    if (current().cues.length >= MAX_CUES) {
      notifyError("한 클립에는 자막을 최대 700개 넣을 수 있어요.");
      return;
    }
    if (!validCueTime(cue, clipDuration(current())) || cue.end - cue.start < 2 * FRAME_SECONDS - TIME_EPSILON) {
      notifyError("자막을 나누려면 두 자막에 각각 한 프레임 이상의 시간이 필요해요.");
      return;
    }
    const breaks = [...cue.text.matchAll(/\s+/gu)].filter(match =>
      cue.text.slice(0, match.index).trim() && cue.text.slice(match.index + match[0].length).trim());
    if (!breaks.length) {
      notifyError("두 단어 이상 있는 자막을 단어 사이에서 나눌 수 있어요.");
      return;
    }
    const hasCaret = caret > 0 && caret < cue.text.length;
    const target = hasCaret ? caret : cue.text.length / 2;
    const preferred = hasCaret ? -1 : (preferredCaptionBreak?.(cue.text, metrics) ?? -1);
    const split = breaks.find(match => match.index <= preferred && preferred <= match.index + match[0].length)
      || breaks.reduce((nearest, match) => Math.abs(match.index - target) < Math.abs(nearest.index - target) ? match : nearest);
    const left = cue.text.slice(0, split.index).trim();
    const right = cue.text.slice(split.index + split[0].length).trim();
    const leftWords = left.split(/\s+/u).length;
    const timedWord = cue.words?.[leftWords];
    const timedStart = timedWord?.start;
    const hasBoundary = (isConfirmedCaptionWord?.(timedWord) ?? (cue.timing === "aligned" && Number.isFinite(timedStart)))
      && timedStart - cue.start >= FRAME_SECONDS && cue.end - timedStart >= FRAME_SECONDS;
    const estimate = cue.start + (cue.end - cue.start) * left.length / (left.length + right.length);
    const boundary = hasBoundary ? timedStart : Math.max(cue.start + FRAME_SECONDS, Math.min(cue.end - FRAME_SECONDS, estimate));
    const originalText = cue.text;
    const second = {...cue, id: crypto.randomUUID(), start: boundary, text: right,
      timing: hasBoundary ? "manual" : "estimated", words: hasBoundary ? cue.words.slice(leftWords) : [], corrections: []};
    cue.end = boundary;
    cue.text = left;
    cue.words = hasBoundary ? cue.words.slice(0,leftWords) : [];
    cue.timing = second.timing;
    current().cues.splice(rowIndex + 1, 0, second);
    markChanged(current());
    noteCueChange(current(),{reason:"split-cue",cueId:cue.id,segmentIds:cue.segmentIds,before:originalText,after:[left,right]});
    notifyError("");
    renderRows();
    rows[rowIndex + 1].text.focus();
  }

  function correctionPanel(cue, text, updateOriginal) {
    const suggestions = (Array.isArray(cue.corrections) ? cue.corrections : []).filter(proposal =>
      typeof proposal?.expectedText === "string" && typeof proposal.text === "string" &&
      proposal.text.trim() && proposal.text !== proposal.expectedText);
    if (!suggestions.length) return null;

    const panel = makeElement("details", "review-corrections");
    const captionContext = suggestions.some(proposal => proposal.kind === "context");
    const summary = makeElement("summary", "", `${captionContext ? "자막 교정" : "맞춤법 제안"} ${suggestions.length}개`);
    panel.append(summary);
    const refreshers = [];
    function refresh() {
      for (const update of refreshers) update();
    }
    for (const proposal of suggestions) {
      const item = makeElement("div", "review-correction");
      const comparison = makeElement("dl", "review-correction-compare");
      const raw = cue.originalText || proposal.expectedText;
      for (const [label, value] of [["인식 원문", raw], ["제안 문구", proposal.text]]) {
        const entry = makeElement("div");
        entry.append(makeElement("dt", "", label), makeElement("dd", "", value));
        comparison.append(entry);
      }
      item.append(comparison);
      if (raw !== proposal.expectedText) {
        const basis = makeElement("p", "input-note review-correction-basis", `비교 기준  ${proposal.expectedText}`);
        item.append(basis);
      }
      if (typeof proposal.reason === "string" && proposal.reason.trim()) {
        item.append(makeElement("p", "input-note review-correction-reason", proposal.reason));
      }
      const sourceWindows = Array.isArray(proposal.evidence?.sourceWindows) ? proposal.evidence.sourceWindows : [];
      const contextTimes = sourceWindows.filter(({start,end}) => Number.isFinite(start) && Number.isFinite(end))
        .map(({start,end}) => `${timeCode(start)}–${timeCode(end)}`);
      if (contextTimes.length) {
        item.append(makeElement("p", "input-note review-correction-basis", `참고한 원본 구간 · ${contextTimes.join(", ")}`));
      }

      const actions = makeElement("div", "review-correction-actions");
      const listen = makeElement("button", "text-button", "원음 듣기");
      const apply = makeElement("button", "secondary-button correction-apply", "제안 적용");
      const keep = makeElement("button", "secondary-button", "현재 문구 유지");
      const restore = proposal.automatic && proposal.kind === "context"
        ? makeElement("button", "secondary-button", "문맥 교정 전으로 되돌리기") : null;
      listen.type = apply.type = keep.type = "button";
      actions.append(listen);
      if (restore) {
        restore.type = "button";
        actions.append(restore);
      } else actions.append(apply,keep);
      const status = makeElement("p", "input-note review-correction-status");
      status.setAttribute("role", "status");
      item.append(actions, status);
      panel.append(item);

      refreshers.push(() => {
        const pending = proposal.status === "pending";
        const changed = cue.text !== proposal.expectedText;
        apply.disabled = !pending || changed;
        keep.disabled = !pending;
        if (restore) {
          restore.hidden = proposal.status !== "applied";
          restore.disabled = cue.text !== proposal.text;
        }
        let label = "";
        if (proposal.status === "applied") {
          label = cue.text === proposal.text ? (proposal.automatic ? "초안에서 문맥을 반영했어요." : "제안을 적용했어요.")
            : "제안을 적용한 뒤 문구가 수정됐어요.";
        } else if (proposal.status === "dismissed") {
          label = "기존 문구를 유지했어요.";
        } else if (pending && changed) {
          label = "초안 문구가 수정되어 이 제안을 바로 적용할 수 없어요.";
        }
        status.textContent = label;
        status.hidden = !label;
      });
      on(listen, "click", () => {
        const evidence = {start: proposal.start, end: proposal.end};
        const sourceCue = current().originalCues?.find(item => item.id === cue.id) || cue;
        replay(validCueTime(evidence, clipDuration(current())) ? evidence : sourceCue);
      });
      on(apply, "click", () => {
        if (proposal.status !== "pending" || cue.text !== proposal.expectedText) return;
        proposal.status = "applied";
        editCue(cue, "text", proposal.text, proposal.kind === "context");
        text.value = cue.text;
        updateOriginal();
        refresh();
        text.focus();
      });
      on(keep, "click", () => {
        if (proposal.status !== "pending") return;
        proposal.status = "dismissed";
        markChanged(current());
        noteChange();
        approvalState();
        refresh();
        summary.focus();
      });
      if (restore) on(restore,"click",() => {
        if (proposal.status !== "applied" || cue.text !== proposal.text) return;
        proposal.status = "dismissed";
        editCue(cue,"text",proposal.expectedText,true,proposal.priorTiming);
        text.value = cue.text;
        updateOriginal();
        refresh();
        text.focus();
      });
    }
    refresh();
    return {panel, refresh};
  }

  function recheckEligibility(cue, clip) {
    if (!validCueTime(cue, clipDuration(clip)) || !cue.text.trim()) return "자막 문구와 시간을 먼저 확인해 주세요.";
    const duration = cue.end - cue.start;
    if (duration > MAX_RECHECK_SECONDS + TIME_EPSILON) return "12초가 넘는 자막은 나눈 뒤 다시 들을 수 있어요.";
    if (duration < MIN_RECHECK_SECONDS - TIME_EPSILON) return "0.5초 이상 구간만 다시 들을 수 있어요.";
    return "";
  }

  async function recheckCue(cue) {
    const clip = current();
    if (!canRecheck || rechecking || finalizing || importing || saving || recheckEligibility(cue, clip)) return;
    const snapshot = structuredClone(cue);
    const controller = new AbortController();
    rechecking = {cue, controller};
    recheckMessages.set(cue, "원음을 다시 듣고 있어요.");
    approvalState();
    setProgress("AI가 원음을 다시 듣는 중", 0);
    try {
      const proposal = await onRecheck(clip, snapshot, {
        signal: controller.signal,
        onProgress({stage, progress} = {}) {
          if (controller.signal.aborted) return;
          setProgress(stage === "loading-model" ? "음성 인식 모델 준비 중" : "AI가 원음을 다시 듣는 중",
            Number.isFinite(progress) ? Math.min(99, Math.max(0, progress)) : 0);
        },
      });
      if (controller.signal.aborted || !clip.cues.includes(cue)) return;
      if (cue.text !== snapshot.text || cue.start !== snapshot.start || cue.end !== snapshot.end) {
        recheckMessages.set(cue, "다시 듣는 동안 자막이 수정되어 제안을 추가하지 않았어요.");
        return;
      }
      if (!proposal || proposal.expectedText !== snapshot.text || typeof proposal.text !== "string" ||
          !proposal.text.trim() || proposal.text === snapshot.text) {
        recheckMessages.set(cue, "다시 들어도 새로 확인된 용어 제안이 없어요.");
        return;
      }

      const next = {...proposal, status: "pending"};
      const proposals = Array.isArray(cue.corrections) ? cue.corrections : [];
      const matching = item => item.expectedText === next.expectedText && item.text === next.text;
      if (proposals.some(item => matching(item) && item.status !== "pending" && item.id === next.id)) {
        recheckMessages.set(cue, "이미 검토한 제안과 같아요.");
        return;
      }
      cue.corrections = proposals.filter(item => !(matching(item) && item.status === "pending"));
      cue.corrections.push(next);
      noteChange(clip);
      recheckMessages.set(cue, "원음을 바탕으로 새 제안을 추가했어요. 적용하기 전까지 문구는 그대로예요.");
      if (current() === clip) rows.find(row => row.cue === cue)?.updateCorrections(true);
    } catch {
      if (!controller.signal.aborted) {
        recheckMessages.set(cue, "원음을 다시 인식하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
      }
    } finally {
      if (controller.signal.aborted) recheckMessages.set(cue, "다시 듣기를 취소했어요.");
      rechecking = null;
      if (!eventScope.signal.aborted) {
        ui["progress-block"].hidden = true;
        approvalState();
      }
    }
  }

  function renderRecognition(clip) {
    if (!ui["recognition-info"]) return;
    const failed = ["recognition-error","recognition-partial","recognition-cancelled"].includes(clip.audioStatus);
    const windows = draft.recognition?.clips?.windows || draft.recognition?.selection?.windows || [];
    const relevant = windows.filter(window => window.id === clip.id || clip.retryWindowIds?.includes(window.id) ||
      (window.from ?? window.start) < clip.end && (window.until ?? window.end) > clip.start);
    const activeProfiles = [...new Set(relevant.map(window => window.provenance?.actualProfile).filter(Boolean))];
    const requestedProfile = draft.recognition?.selectedProfile;
    const coverage = draft.recognition?.coverage;
    const pieces = [];
    if (failed) pieces.push(clip.audioStatus === "recognition-partial" ? "일부 발화의 자막을 만들었어요. 빠진 구간을 다시 인식할 수 있어요."
      : clip.audioStatus === "recognition-cancelled" ? "이 구간의 인식이 중단됐어요."
      : "이 구간의 음성을 인식하지 못했어요. 다시 시도하거나 자막을 직접 입력할 수 있어요.");
    if (activeProfiles.length) {
      const modelLabels = activeProfiles.map(profile => profiles[profile] || profile).join(", ");
      pieces.push(activeProfiles.some(profile => requestedProfile && profile !== requestedProfile)
        ? `요청한 ${profiles[requestedProfile] || requestedProfile} 대신 사용한 초안: ${modelLabels}`
        : `기기 내 음성 인식 ${modelLabels}`);
    }
    if (Number.isFinite(coverage?.percent) && coverage.totalWindows > 0) {
      pieces.push(`원본 음성 분석 범위 ${coverage.percent}%`);
    }
    const progress = recognitionFeedback.get(clip);
    if (progress) pieces.unshift(progress);
    ui["recognition-info"].hidden = !pieces.length;
    ui["recognition-status"].textContent = pieces.join(" · ");
    ui["recognition-retry"].hidden = !clip.retryWindowIds?.length || typeof onRetryCaptions !== "function";
    ui["recognition-retry"].disabled = Boolean(retryingCaptions || rechecking || requestingHeadline) || finalizing || saving || importing;
    ui["recognition-cancel"].hidden = retryingCaptions?.clip !== clip;
  }

  async function retryCaptions() {
    const clip = current();
    if (!clip.retryWindowIds?.length || typeof onRetryCaptions !== "function" || retryingCaptions ||
      rechecking || requestingHeadline || finalizing || saving || importing) return;
    const controller = new AbortController();
    const baseline = revision;
    retryingCaptions = {clip,controller};
    recognitionFeedback.set(clip,"이 구간을 다시 인식하고 있어요.");
    approvalState();
    try {
      const snapshot = structuredClone(draft);
      const next = await onRetryCaptions(snapshot,snapshot.clips.find(item => item.id === clip.id),{
        signal:controller.signal,onProgress(stage,percent) {
          if (controller.signal.aborted) return;
          const value = typeof stage === "object" ? stage.progress : percent;
          if (!Number.isFinite(value)) return;
          recognitionFeedback.set(clip,`이 구간을 다시 인식하고 있어요 · ${Math.round(value)}%`);
          if (clip === current()) renderRecognition(clip);
        },
      });
      if (controller.signal.aborted || eventScope.signal.aborted) return;
      if (revision !== baseline) {
        recognitionFeedback.set(clip,"재인식 중 검토본이 바뀌었어요. 현재 검토본에서 다시 시도할 수 있어요.");
        return;
      }
      if (!next?.clips?.some(item => item.id === clip.id)) throw new Error("missing clip");
      const updatedClips = new Map(next.clips.map(item => [item.id,item]));
      for (const [position,previous] of draft.clips.entries()) {
        const updated = updatedClips.get(previous.id);
        if (!updated) continue;
        const changed = updated.usesTranscriptRevision !== previous.usesTranscriptRevision;
        Object.assign(previous,updated);
        if (changed && !previous.headline?.stale) invalidateHeadline(previous,previous.usesTranscriptRevision,"retranscription");
        ui.clip.options[position].textContent = `${position + 1}. ${previous.title || "쇼츠"}`;
      }
      for (const key of ["recognition","transcriptRef","contextRanking","warnings","correctionEvents","captions","captionProfile"]) {
        if (next[key] !== undefined) draft[key] = next[key];
      }
      recognitionFeedback.set(clip,clip.retryWindowIds?.length
        ? "완료된 자막을 유지했어요. 인식이 끝나지 않은 구간을 다시 시도할 수 있어요."
        : "이 구간의 자막을 다시 확인할 수 있어요.");
      noteDraftChange();
      renderHeadline(current());
      renderRows();
    } catch {
      if (!controller.signal.aborted) recognitionFeedback.set(clip,"이 구간을 다시 인식하지 못했어요. 이전 검토본을 유지했어요.");
    } finally {
      if (controller.signal.aborted) recognitionFeedback.set(clip,"재인식을 취소했어요.");
      retryingCaptions = null;
      if (!eventScope.signal.aborted) approvalState();
    }
  }

  function createCueRow(cue, rowIndex) {
    const row = makeElement("article", "review-cue");
    row.setAttribute("aria-label", `${rowIndex + 1}번째 자막`);
    const meta = makeElement("div", "review-cue-head");
    const name = makeElement("span", "review-cue-name", `자막 ${rowIndex + 1}`);
    const replayButton = makeElement("button", "text-button", "구간 듣기");
    const splitButton = makeElement("button", "text-button", "자막 나누기");
    const removeButton = makeElement("button", "text-button", "삭제");
    replayButton.type = splitButton.type = removeButton.type = "button";
    replayButton.setAttribute("aria-label", `자막 ${rowIndex + 1} 구간 듣기`);
    splitButton.setAttribute("aria-label", `자막 ${rowIndex + 1} 나누기`);
    removeButton.setAttribute("aria-label", `자막 ${rowIndex + 1} 삭제`);
    meta.append(name, replayButton, splitButton, removeButton);
    const recheck = canRecheck ? makeElement("button", "text-button", "AI로 다시 듣기") : null;
    const recheckStatus = makeElement("p", "input-note review-flag");
    recheckStatus.hidden = true;
    recheckStatus.setAttribute("role", "status");
    if (recheck) {
      recheck.type = "button";
      recheck.setAttribute("aria-label", `자막 ${rowIndex + 1} AI로 다시 듣기`);
      meta.append(recheck);
      on(recheck, "click", () => recheckCue(cue));
    }
    function updateRecheck() {
      if (!recheck) return;
      const unavailable = recheckEligibility(cue, current());
      recheck.hidden = Boolean(unavailable);
      recheck.disabled = Boolean(unavailable || rechecking || finalizing || importing || saving);
      const message = recheckMessages.get(cue) || unavailable;
      recheckStatus.textContent = message;
      recheckStatus.hidden = !message;
    }
    const times = makeElement("div", "review-cue-times");
    const timingButtons = [];
    for (const [key, label] of [["start", "시작 (초)"], ["end", "끝 (초)"]]) {
      const input = makeElement("input");
      input.type = "number";
      input.inputMode = "decimal";
      input.min = "0";
      input.max = String(clipDuration(current()));
      input.step = "any";
      input.value = roundedSeconds(cue[key]);
      input.setAttribute("aria-label", `자막 ${rowIndex + 1} ${label}`);
      on(input, "input", () => editCue(cue, key, input.valueAsNumber));
      const labeled = labeledInput(label, input);
      if (!hasSyncControls) {
        times.append(labeled);
        continue;
      }
      const field = makeElement("div", "review-cue-time");
      const usePlayhead = makeElement("button", "text-button", "현재 위치 적용");
      usePlayhead.type = "button";
      usePlayhead.setAttribute("aria-label", `자막 ${rowIndex + 1} ${key === "start" ? "시작" : "끝"}을 재생 위치에 맞추기`);
      field.append(labeled,usePlayhead);
      times.append(field);
      timingButtons.push(usePlayhead);
      on(usePlayhead, "click", () => {
        ui.video.pause();
        const time = roundedSeconds(clipTime(playbackTime()));
        editCue(cue, key, time);
        input.value = time;
      });
    }
    const text = makeElement("textarea");
    text.rows = 2;
    text.value = cue.text;
    text.setAttribute("aria-label", `자막 ${rowIndex + 1} 문구`);
    const original = makeElement("p", "input-note review-original");
    const previousApproved = makeElement("p", "input-note review-original");
    const orthography = makeElement("p", "input-note review-original");
    const context = makeElement("p", "input-note review-original");
    const surfaceEdits = (cue.orthography || []).map(edit => `${edit.original} → ${edit.replacement}`);
    orthography.hidden = surfaceEdits.length === 0;
    orthography.textContent = surfaceEdits.length ? `표기 교정 · ${surfaceEdits.join(", ")}` : "";
    const priorEdit = makeElement("p","input-note review-original");
    priorEdit.hidden = !cue.retainedUserEdit;
    if (cue.retainedUserEdit) {
      priorEdit.textContent = ["이전에 직접 고친 자막을 유지했어요.",
        ...(cue.retranscriptionAlternatives || []).map(alternative => `새 인식 참고: ${alternative.text}`)].join(" · ");
    }
    const flag = makeElement("p", "input-note review-flag");
    function updateTimingFlag() {
      const warnings = [...(cue.flags || [])];
      if (cue.timing === "estimated") warnings.push("타임코드를 추정했어요. 원본을 들어 확인하세요.");
      if (cue.timing === "partial") warnings.push("일부 단어의 시각만 확인됐어요. 나머지는 원본을 들어 확인하세요.");
      flag.textContent = warnings.join(" · ");
      flag.hidden = !warnings.length;
    }
    function updateOriginal() {
      const hasChange = cue.originalText && cue.originalText !== cue.text;
      original.hidden = !hasChange;
      const basis = draft.captionProfile === "imported" ? "가져온 원문" : "인식 원문";
      original.textContent = hasChange ? `${basis}  ${cue.originalText}` : "";
      const applied = cue.corrections?.find(item => item.kind === "context" && item.status === "applied" && item.text === cue.text);
      context.hidden = !applied;
      context.textContent = applied ? `문맥 교정 · ${applied.reason}` : "";
      const previous = (current().previousApprovedCues || []).filter(item => item.end > cue.start && item.start < cue.end)
        .map(item => item.text.trim()).join(" ");
      const changed = Boolean(previous && previous !== cue.text.trim());
      previousApproved.hidden = !changed;
      previousApproved.textContent = changed ? `이전 승인 자막 · ${previous}` : "";
    }
    updateOriginal();
    updateTimingFlag();
    const error = makeElement("p", "review-cue-error");
    error.hidden = true;
    error.id = `review-cue-error-${rowIndex}`;
    text.setAttribute("aria-describedby", error.id);
    row.append(meta, times, text, orthography, original, previousApproved, context, priorEdit, flag, recheckStatus, error);
    let corrections;
    function updateCorrections(open = false) {
      const shouldOpen = open || corrections?.panel.open;
      corrections?.panel.remove();
      corrections = correctionPanel(cue, text, updateOriginal);
      if (corrections) {
        row.insertBefore(corrections.panel, error);
        corrections.panel.open = Boolean(shouldOpen);
      }
    }
    updateCorrections(cue.corrections?.some(item => item.kind === "context" && item.automatic && item.status === "applied"));
    on(text, "input", () => {
      editCue(cue, "text", text.value);
      updateOriginal();
      updateTimingFlag();
      corrections?.refresh();
    });
    on(replayButton, "click", () => replay(cue));
    on(splitButton, "click", () => splitCue(cue, rowIndex, text.selectionStart));
    on(removeButton, "click", () => {
      current().cues.splice(rowIndex, 1);
      markChanged(current());
      noteCueChange(current(),{reason:"remove-cue",cueId:cue.id,segmentIds:cue.segmentIds,before:cue.text});
      renderRows();
      (rows[Math.min(rowIndex, rows.length - 1)]?.text || ui.add).focus();
    });
    return {cue, row, error, text, updateRecheck, updateCorrections, timingButtons};
  }

  function renderRows() {
    rows = current().cues.map(createCueRow);
    const captionStatus = {
      "no-speech": "이 구간에서 음성을 찾지 못했어요. 원본을 듣고 필요한 자막을 추가하세요.",
      "no-audio": "원본에 음성 트랙이 없어요. 필요하면 자막을 직접 추가할 수 있어요.",
      "srt-gap": "가져온 원본 SRT에 이 구간의 자막이 없어요. 원음을 확인하고 필요한 자막을 추가하세요.",
      "recognition-error": "음성 인식 결과를 읽지 못했어요. 자막을 직접 추가하거나 SRT를 가져오세요.",
      "recognition-partial": "이 구간에는 검토할 자막이 없어요. 음성을 다시 인식하거나 직접 입력해 주세요.",
      "recognition-cancelled": "이 구간의 음성 인식이 중단됐어요. 다시 시도할 수 있어요.",
      unreadable: "이 브라우저에서 원본 음성을 읽지 못했어요. SRT를 가져오거나 직접 입력할 수 있어요.",
    };
    const empty = makeElement("p", "input-note review-empty",
      captionStatus[current().audioStatus] || "표시할 자막이 없어요. 음성을 듣고 자막을 추가할 수 있어요.");
    ui.cues.replaceChildren(...(rows.length ? rows.map(({row}) => row) : [empty]));
    renderPreviousCues();
    approvalState();
  }

  function renderPreviousCues() {
    const panel = ui["previous-cue-panel"];
    if (!panel) return;
    const clip = current();
    const previous = clip.previousApprovedCues || [];
    panel.hidden = !previous.length;
    if (!panel.open || !previous.length) {
      ui["previous-cue-list"].replaceChildren();
      return;
    }
    ui["previous-cue-list"].replaceChildren(...previous.map(cue => {
      const item = makeElement("li");
      const listen = makeElement("button","text-button",`${timeCode(cue.start)} – ${timeCode(cue.end)} 듣기`);
      listen.type = "button";
      listen.disabled = !validCueTime(cue,clipDuration(clip));
      listen.addEventListener("click",() => { void replay(cue); });
      item.append(listen,makeElement("p","",cue.text));
      return item;
    }));
  }

  function selectClip() {
    index = Number(ui.clip.value);
    replayEnd = null;
    ui.video.pause();
    const clip = current();
    const actualProfile = clip.captionProfile || draft.captionProfile;
    const profileLabel = actualProfile === "imported" ? "자막 출처 · 원본 SRT"
      : actualProfile === "unavailable" ? "음성 인식을 완료하지 못했어요."
      : profiles[actualProfile] && profiles[requestedProfile] && actualProfile !== requestedProfile
        ? `인식 모드 · ${profiles[requestedProfile]} 대신 ${profiles[actualProfile]} 사용`
        : profiles[actualProfile] && clip.audioStatus === "captioned" ? `인식 모드 · ${profiles[actualProfile]}` : "";
    ui["caption-profile"].textContent = profileLabel;
    ui["caption-profile"].hidden = !profileLabel;
    ui["clip-time"].textContent = `원본 ${timeCode(clip.start)} – ${timeCode(clip.end)}`;
    const selection = ui["selection-reason"];
    if (selection) {
      const reason = typeof clip.selectionReason === "string" ? clip.selectionReason.trim() : "";
      selection.textContent = reason ? `선정 이유 · ${reason}` : "";
      selection.hidden = !reason;
    }
    ui.seek.max = clipDuration(clip);
    renderHeadline(clip);
    seekTo(0);
    notifyError("");
    syncStatus("");
    renderRows();
    drawWaveform();
  }

  function addCue() {
    const clip = current();
    if (clip.cues.length >= MAX_CUES) {
      notifyError("한 클립에는 자막을 최대 700개 넣을 수 있어요.");
      return;
    }
    const duration = clipDuration(clip);
    const lastEnd = clip.cues.at(-1)?.end;
    const playhead = clipTime(playbackTime());
    const start = Number.isFinite(lastEnd) && lastEnd < duration ? lastEnd : Math.min(playhead, Math.max(0, duration - .5));
    clip.cues.push({id: crypto.randomUUID(), start, end: Math.min(duration, start + 1.5), text: "",
      originalText: "", words: [], flags: [], timing: "manual"});
    markChanged(clip);
    noteCueChange(clip,{reason:"add-cue",cueId:clip.cues.at(-1).id});
    renderRows();
    rows.at(-1).text.focus();
  }

  function saveSrt() {
    const clip = current();
    if (cueIssues(clip, metrics).size || !clip.cues.length) return;
    const cues = approveCaptionCues(clip.cues, clipDuration(clip), metrics);
    const blob = new Blob(["\ufeff", writeSrt(cues)], {type: "application/x-subrip;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = makeElement("a");
    link.href = url;
    link.download = `clip-${String(index + 1).padStart(2, "0")}.srt`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function setProgress(label, progress) {
    ui["progress-block"].hidden = false;
    ui["progress-label"].textContent = label;
    ui.progress.value = progress;
  }

  async function saveDraft() {
    if (saving || finalizing || importing || rechecking || retryingCaptions || requestingHeadline) return;
    const savedRevision = revision;
    const snapshot = structuredClone(draft);
    saving = true;
    notifyError("");
    ui["storage-status"].textContent = "검토본 저장 중";
    approvalState();
    try {
      await onSave(snapshot);
      if (!eventScope.signal.aborted) {
        ui["storage-status"].textContent = revision === savedRevision
          ? "이 브라우저에 검토본을 저장했어요." : "이전 변경까지 저장했어요. 최근 수정 사항을 다시 저장해 주세요.";
      }
    } catch (error) {
      if (!eventScope.signal.aborted) {
        ui["storage-status"].textContent = "";
        notifyError(error.name === "DraftSaveConflict" ? error.message : "검토본을 저장하지 못했어요. SRT로 자막을 보관할 수 있어요.");
      }
    } finally {
      saving = false;
      if (!eventScope.signal.aborted) approvalState();
    }
  }

  function destroy() {
    eventScope.abort();
    rechecking?.controller.abort();
    requestingHeadline?.controller.abort();
    retryingCaptions?.controller.abort();
    window.cancelAnimationFrame(frame);
    ui.video.pause();
    if (dialog.open) dialog.close();
    ui.video.removeAttribute("src");
    ui.video.load();
    URL.revokeObjectURL(videoUrl);
  }

  async function finish() {
    if (finalizing || importing || saving || rechecking || requestingHeadline || retryingCaptions || !draft.clips.every(clipReady)) return;
    finalizing = true;
    ui.fields.disabled = ui.close.disabled = true;
    ui.video.pause();
    notifyError("");
    approvalState();
    setProgress("확정한 설정으로 MP4 만드는 중", 0);
    try {
      const snapshot = structuredClone(draft);
      if (!captionReviewEnabled) for (const clip of snapshot.clips) {
        clip.reviewed = true;
        clip.allowEmpty = !clip.cues.length;
      }
      await onFinalize(snapshot, setProgress);
      destroy();
    } catch (error) {
      finalizing = false;
      ui.fields.disabled = ui.close.disabled = false;
      ui["progress-block"].hidden = true;
      notifyError(error.message || "검토한 설정으로 MP4를 만들지 못했어요.");
      approvalState();
    }
  }

  const options = draft.clips.map((clip, i) => {
    const option = makeElement("option", "", `${i + 1}. ${clip.title || "쇼츠"}`);
    option.value = i;
    return option;
  });
  ui.clip.replaceChildren(...options);
  ui.video.src = videoUrl;
  ui["preview-error"].hidden = true;
  ui["progress-block"].hidden = true;
  ui["storage-status"].textContent = "";
  ui.fields.disabled = ui.close.disabled = false;
  ui.warning.textContent = (draft.warnings || []).join("\n");
  ui.warning.hidden = !ui.warning.textContent;

  on(ui.clip, "change", selectClip);
  on(ui.close, "click", () => dialog.close());
  on(dialog, "close", () => {
    ui.video.pause();
    rechecking?.controller.abort();
    requestingHeadline?.controller.abort();
    retryingCaptions?.controller.abort();
  });
  on(dialog, "cancel", event => { if (finalizing) event.preventDefault(); });
  on(ui.add, "click", addCue);
  if (hasHeadlineControls) {
    on(headline.input, "input", editHeadline);
    on(headline.listen, "click", () => {
      const clip = current();
      const evidence = headlineEvidenceTime(clip.headline?.evidence || clip.headline?.provenance?.previousEvidence ||
        clip.headlineEvidence,clip);
      if (evidence) void replay(evidence);
    });
  }
  if (hasHeadlineWorkflow) {
    on(headline.input,"blur",() => {
      const clip = current();
      if (clip.headline.mode === "manual" && !clip.title) {
        changeHeadlineMode(clip,"none","");
        refreshHeadline(clip);
      }
    });
    on(titleControls.choice,"change",() => {
      const clip = current();
      const mode = titleControls.choice.value;
      changeHeadlineMode(clip,mode,mode === "automatic" ? "" : clip.title);
      headlineFeedback.delete(clip);
      refreshHeadline(clip);
      if (mode === "automatic") void suggestHeadline();
      if (mode === "manual") headline.input.focus();
    });
    on(titleControls.suggest,"click",suggestHeadline);
    on(titleControls.cancel,"click",() => requestingHeadline?.controller.abort());
    on(titleControls.candidates,"change",() => {
      const clip = current();
      if (clip.headline.stale) return;
      applyHeadlineSuggestion(clip,clip.headline,headlineRevisions(draft,clip),titleControls.candidates.value);
      refreshHeadline(clip);
    });
    on(titleControls.confirm,"change",() => {
      current().headline.approved = titleControls.confirm.checked;
      noteDraftChange();
      approvalState();
    });
  }
  if (ui["recognition-retry"]) on(ui["recognition-retry"],"click",retryCaptions);
  if (ui["recognition-cancel"]) on(ui["recognition-cancel"],"click",() => retryingCaptions?.controller.abort());
  if (ui["previous-cue-panel"]) on(ui["previous-cue-panel"],"toggle",renderPreviousCues);
  if (hasSyncControls) {
    sync.step.value = "0.1";
    sync.step.removeAttribute("aria-invalid");
    on(sync.earlier, "click", () => shiftCaptions(-1));
    on(sync.later, "click", () => shiftCaptions(1));
    on(sync.undo, "click", undoShift);
    on(sync.step, "input", () => {
      sync.step.removeAttribute("aria-invalid");
      syncStatus("");
    });
  }
  on(ui["load-srt"], "click", () => ui.srt.click());
  on(ui["save-srt"], "click", saveSrt);
  on(ui.srt, "change", async () => {
    const selected = ui.srt.files[0];
    const clip = current();
    ui.srt.value = "";
    if (!selected || importing) return;
    importing = true;
    approvalState();
    try {
      const cues = parseSrt(await selected.text(), clipDuration(clip));
      if (eventScope.signal.aborted) return;
      const previousCount = clip.cues.length;
      clip.cues = cues;
      markChanged(clip);
      noteCueChange(clip,{reason:"replace-srt",before:previousCount,after:cues.length});
      if (current() === clip) {
        notifyError("");
        renderRows();
      }
    } catch (error) {
      if (!eventScope.signal.aborted) notifyError(error.message || "SRT를 읽을 수 없어요.");
    } finally {
      importing = false;
      if (!eventScope.signal.aborted) approvalState();
    }
  });
  on(ui.approve, "change", () => {
    current().reviewed = ui.approve.checked;
    current().allowEmpty = ui.approve.checked && current().cues.length === 0;
    noteChange();
    approvalState();
  });
  on(ui.finalize, "click", finish);
  on(ui["save-draft"], "click", saveDraft);
  on(ui.seek, "input", () => {
    replayEnd = null;
    seekTo(ui.seek.valueAsNumber);
  });
  if (paintPortrait) {
    on(ui["toggle-playback"], "click", () => {
      if (!ui.video.paused) ui.video.pause();
      else {
        if (playbackTime() >= clipDuration(current()) - TIME_EPSILON) seekTo(0);
        void ui.video.play().catch(() => {
          ui["preview-error"].textContent = "이 브라우저에서 원본 영상을 재생하지 못했어요.";
          ui["preview-error"].hidden = false;
        });
      }
    });
    on(ui.video,"loadeddata",updateTime);
  }
  on(ui.waveform, "click", event => {
    const box = ui.waveform.getBoundingClientRect();
    replayEnd = null;
    seekTo(clipDuration(current()) * (event.clientX - box.left) / box.width);
  });
  on(ui.video, "loadedmetadata", () => {
    seekTo(ui.seek.valueAsNumber);
    approvalState();
  });
  on(ui.video, "play", () => {
    if (paintPortrait) ui["toggle-playback"].textContent = "일시정지";
    const elapsed = playbackTime();
    if (elapsed < -.001 || elapsed >= clipDuration(current())) seekTo(0);
    window.cancelAnimationFrame(frame);
    updateWhilePlaying();
  });
  on(ui.video, "pause", () => {
    if (paintPortrait) ui["toggle-playback"].textContent = "재생";
    replayEnd = null;
    window.cancelAnimationFrame(frame);
  });
  on(ui.video, "seeked", updateTime);
  on(ui.video, "error", () => {
    if (paintPortrait) ui["toggle-playback"].disabled = true;
    ui["preview-error"].textContent = "이 브라우저에서 원본 영상을 재생하지 못했어요.";
    ui["preview-error"].hidden = false;
    approvalState();
  });
  on(window, "resize", drawWaveform);
  selectClip();

  return {
    show() {
      if (!dialog.open) {
        dialog.showModal();
        drawWaveform();
      }
    },
    destroy,
  };
}
