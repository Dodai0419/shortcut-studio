import { approveCaptionCues, captionMeasurer } from "./caption-layout.mjs";

const TIME_EPSILON = 0.000001;
const FRAME_SECONDS = 1 / 30;
const MAX_CUES = 700;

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

export function parseSrt(input, duration) {
  const normalized = input.replace(/^\uFEFF/u, "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) throw new Error("SRT 파일에 자막이 없어요.");
  const cues = normalized.split(/\n[ \t]*\n+/).map((block, index) => {
    const lines = block.split("\n");
    if (/^\d+$/u.test(lines[0].trim())) lines.shift();
    const span = /^(\S+)\s+-->\s+(\S+)\s*$/u.exec(lines.shift()?.trim() || "");
    if (!span) throw new Error(`SRT의 ${index + 1}번째 타임코드를 읽을 수 없어요.`);
    const text = lines.join("\n").trim();
    return {id: crypto.randomUUID(), start: readSrtTime(span[1]), end: readSrtTime(span[2]), text,
      originalText: text, timing: "manual", words: [], flags: []};
  });
  const issues = cueIssues({start: 0, end: duration, cues});
  if (cues.length > MAX_CUES) throw new Error("한 클립에는 자막을 최대 700개 넣을 수 있어요.");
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
      const request = command(transaction.objectStore("drafts"));
      transaction.addEventListener("complete", () => resolve(request.result));
      transaction.addEventListener("abort", () => reject(transaction.error || new Error("브라우저 저장이 중단됐어요.")));
      transaction.addEventListener("error", () => reject(transaction.error));
    });
  } finally {
    database.close();
  }
}

export async function saveCaptionDraft(fingerprint, draft, options) {
  if (!fingerprint || draft.source?.fingerprint !== fingerprint) throw new Error("검토본의 원본을 확인하지 못했어요.");
  await draftTransaction("readwrite", store => store.put({draft, options}, fingerprint));
}

export async function loadCaptionDraft(fingerprint) {
  const saved = await draftTransaction("readonly", store => store.get(fingerprint));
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

export function createCaptionReview(dialog, file, draft, onFinalize, onSave) {
  const eventScope = new AbortController();
  const on = (node, name, callback) => node.addEventListener(name, callback, {signal: eventScope.signal});
  const ui = Object.fromEntries([...dialog.querySelectorAll("[data-review]")].map(node => [node.dataset.review, node]));
  const videoUrl = URL.createObjectURL(file);
  const metrics = captionMeasurer(draft.settings?.width || 720, draft.settings?.captionStyle || {});
  let index = 0;
  let replayEnd = null;
  let frame = 0;
  let finalizing = false;
  let importing = false;
  let saving = false;
  let revision = 0;
  let rows = [];
  const current = () => draft.clips[index];

  function notifyError(message) {
    ui.error.textContent = message;
    ui.error.hidden = !message;
  }

  function seekTo(seconds) {
    const clip = current();
    const time = Math.max(0, Math.min(clipDuration(clip), seconds));
    ui.seek.value = time;
    ui["seek-time"].textContent = timeCode(time);
    if (ui.video.readyState > 0) ui.video.currentTime = clip.start + time;
    showCaption(time);
  }

  function showCaption(time) {
    const active = current().cues.find(cue => time >= cue.start && time < cue.end && cue.text.trim());
    const text = active?.text ?? "";
    if (ui.overlay.textContent !== text) ui.overlay.textContent = text;
    ui.overlay.hidden = !text;
  }

  function updateTime() {
    const clip = current();
    const absolute = ui.video.currentTime;
    const time = Math.max(0, Math.min(clipDuration(clip), absolute - clip.start));
    if (!ui.video.paused && absolute >= (replayEnd ?? clip.end) - TIME_EPSILON) {
      replayEnd = null;
      ui.video.pause();
    }
    ui.seek.value = time;
    ui["seek-time"].textContent = timeCode(time);
    showCaption(time);
  }

  function updateWhilePlaying() {
    updateTime();
    if (!ui.video.paused) frame = requestAnimationFrame(updateWhilePlaying);
  }

  async function replay(cue) {
    if (!validCueTime(cue, clipDuration(current()))) return;
    const clip = current();
    replayEnd = Math.min(clip.end, clip.start + cue.end + .35);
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
    for (const {cue, row, error, text} of rows) {
      const problem = issues.get(cue.id) || "";
      row.classList.toggle("has-error", Boolean(problem));
      error.textContent = problem;
      error.hidden = !problem;
      text.setAttribute("aria-invalid", String(Boolean(problem)));
    }
    ui.approve.checked = Boolean(clip.reviewed);
    ui.approve.disabled = Boolean(issues.size) || finalizing || importing;
    ui["approve-label"].textContent = clip.cues.length ? "이 클립의 자막을 확인했어요." : "이 클립을 자막 없이 내보내는 데 동의해요.";
    ui["save-srt"].disabled = !clip.cues.length || Boolean(issues.size);
    const reviewed = draft.clips.filter(item => item.reviewed && !cueIssues(item, metrics).size).length;
    ui.status.textContent = `${draft.clips.length}개 중 ${reviewed}개 검토 완료`;
    ui.finalize.disabled = reviewed !== draft.clips.length || finalizing || importing || saving;
    ui["save-draft"].disabled = finalizing || importing || saving;
    showCaption(Math.max(0, ui.video.currentTime - clip.start));
  }

  function markChanged(clip) {
    clip.reviewed = false;
    clip.allowEmpty = false;
  }

  function noteChange() {
    revision += 1;
    ui["storage-status"].textContent = "";
  }

  function editCue(cue, key, value) {
    const previous = cue[key];
    updateManualCue(cue, key, value);
    if (previous !== cue[key]) {
      markChanged(current());
      noteChange();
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
    const target = caret > 0 && caret < cue.text.length ? caret : cue.text.length / 2;
    const split = breaks.reduce((nearest, match) => Math.abs(match.index - target) < Math.abs(nearest.index - target) ? match : nearest);
    const left = cue.text.slice(0, split.index).trim();
    const right = cue.text.slice(split.index + split[0].length).trim();
    const leftWords = left.split(/\s+/u).length;
    const timedStart = cue.words?.[leftWords]?.start;
    const hasBoundary = cue.timing === "aligned" && Number.isFinite(timedStart)
      && timedStart - cue.start >= FRAME_SECONDS && cue.end - timedStart >= FRAME_SECONDS;
    const estimate = cue.start + (cue.end - cue.start) * left.length / (left.length + right.length);
    const boundary = hasBoundary ? timedStart : Math.max(cue.start + FRAME_SECONDS, Math.min(cue.end - FRAME_SECONDS, estimate));
    const second = {...cue, id: crypto.randomUUID(), start: boundary, text: right,
      timing: hasBoundary ? "manual" : "estimated", words: []};
    cue.end = boundary;
    cue.text = left;
    cue.words = [];
    cue.timing = second.timing;
    current().cues.splice(rowIndex + 1, 0, second);
    markChanged(current());
    noteChange();
    notifyError("");
    renderRows();
    rows[rowIndex + 1].text.focus();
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
    const times = makeElement("div", "review-cue-times");
    for (const [key, label] of [["start", "시작 (초)"], ["end", "끝 (초)"]]) {
      const input = makeElement("input");
      input.type = "number";
      input.inputMode = "decimal";
      input.min = "0";
      input.max = String(clipDuration(current()));
      input.step = "any";
      input.value = roundedSeconds(cue[key]);
      input.setAttribute("aria-label", `자막 ${rowIndex + 1} ${label}`);
      times.append(labeledInput(label, input));
      on(input, "input", () => editCue(cue, key, input.valueAsNumber));
    }
    const text = makeElement("textarea");
    text.rows = 2;
    text.value = cue.text;
    text.setAttribute("aria-label", `자막 ${rowIndex + 1} 문구`);
    const original = makeElement("p", "input-note review-original");
    const flagged = cue.flags?.length || cue.timing === "estimated";
    const flag = makeElement("p", "input-note review-flag", cue.flags?.length
      ? cue.flags.join(" · ") : "초안의 타임코드는 추정값이에요. 원본을 들어 확인하세요.");
    flag.hidden = !flagged;
    function updateOriginal() {
      const hasChange = cue.originalText && cue.originalText !== cue.text;
      original.hidden = !hasChange;
      original.textContent = hasChange ? `인식 원문  ${cue.originalText}` : "";
    }
    updateOriginal();
    const error = makeElement("p", "review-cue-error");
    error.hidden = true;
    error.id = `review-cue-error-${rowIndex}`;
    text.setAttribute("aria-describedby", error.id);
    row.append(meta, times, text, original, flag, error);
    on(text, "input", () => {
      editCue(cue, "text", text.value);
      updateOriginal();
    });
    on(replayButton, "click", () => replay(cue));
    on(splitButton, "click", () => splitCue(cue, rowIndex, text.selectionStart));
    on(removeButton, "click", () => {
      current().cues.splice(rowIndex, 1);
      markChanged(current());
      noteChange();
      renderRows();
      (rows[Math.min(rowIndex, rows.length - 1)]?.text || ui.add).focus();
    });
    return {cue, row, error, text};
  }

  function renderRows() {
    rows = current().cues.map(createCueRow);
    const captionStatus = {
      "no-speech": "이 구간에서 음성을 찾지 못했어요. 원본을 듣고 필요한 자막을 추가하세요.",
      "no-audio": "원본에 음성 트랙이 없어요. 필요하면 자막을 직접 추가할 수 있어요.",
      "recognition-error": "음성 인식 결과를 읽지 못했어요. 자막을 직접 추가하거나 SRT를 가져오세요.",
      unreadable: "이 브라우저에서 원본 음성을 읽지 못했어요. SRT를 가져오거나 직접 입력할 수 있어요.",
    };
    const empty = makeElement("p", "input-note review-empty",
      captionStatus[current().audioStatus] || "표시할 자막이 없어요. 음성을 듣고 자막을 추가할 수 있어요.");
    ui.cues.replaceChildren(...(rows.length ? rows.map(({row}) => row) : [empty]));
    approvalState();
  }

  function selectClip() {
    index = Number(ui.clip.value);
    replayEnd = null;
    ui.video.pause();
    const clip = current();
    ui["clip-time"].textContent = `원본 ${timeCode(clip.start)} – ${timeCode(clip.end)}`;
    ui.seek.max = clipDuration(clip);
    seekTo(0);
    notifyError("");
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
    const playhead = Math.max(0, Math.min(duration, ui.video.currentTime - clip.start));
    const start = Number.isFinite(lastEnd) && lastEnd < duration ? lastEnd : Math.min(playhead, Math.max(0, duration - .5));
    clip.cues.push({id: crypto.randomUUID(), start, end: Math.min(duration, start + 1.5), text: "",
      originalText: "", words: [], flags: [], timing: "manual"});
    markChanged(clip);
    noteChange();
    renderRows();
    rows.at(-1).text.focus();
  }

  function saveSrt() {
    if (cueIssues(current(), metrics).size || !current().cues.length) return;
    const blob = new Blob(["\ufeff", writeSrt(current().cues)], {type: "application/x-subrip;charset=utf-8"});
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
    if (saving || finalizing || importing) return;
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
    } catch {
      if (!eventScope.signal.aborted) {
        ui["storage-status"].textContent = "";
        notifyError("검토본을 저장하지 못했어요. SRT로 자막을 보관할 수 있어요.");
      }
    } finally {
      saving = false;
      if (!eventScope.signal.aborted) approvalState();
    }
  }

  function destroy() {
    eventScope.abort();
    window.cancelAnimationFrame(frame);
    ui.video.pause();
    if (dialog.open) dialog.close();
    ui.video.removeAttribute("src");
    ui.video.load();
    URL.revokeObjectURL(videoUrl);
  }

  async function finish() {
    if (finalizing || importing || saving || !draft.clips.every(clip => clip.reviewed && !cueIssues(clip, metrics).size)) return;
    finalizing = true;
    ui.fields.disabled = ui.close.disabled = true;
    ui.video.pause();
    notifyError("");
    approvalState();
    setProgress("확정한 자막으로 MP4 만드는 중", 0);
    try {
      await onFinalize(structuredClone(draft), setProgress);
      destroy();
    } catch (error) {
      finalizing = false;
      ui.fields.disabled = ui.close.disabled = false;
      ui["progress-block"].hidden = true;
      notifyError(error.message || "자막을 합성한 MP4를 만들지 못했어요.");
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
  on(dialog, "close", () => ui.video.pause());
  on(dialog, "cancel", event => { if (finalizing) event.preventDefault(); });
  on(ui.add, "click", addCue);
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
      clip.cues = cues;
      markChanged(clip);
      noteChange();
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
  on(ui.waveform, "click", event => {
    const box = ui.waveform.getBoundingClientRect();
    replayEnd = null;
    seekTo(clipDuration(current()) * (event.clientX - box.left) / box.width);
  });
  on(ui.video, "loadedmetadata", () => seekTo(ui.seek.valueAsNumber));
  on(ui.video, "play", () => {
    if (ui.video.currentTime < current().start || ui.video.currentTime >= current().end) seekTo(0);
    window.cancelAnimationFrame(frame);
    updateWhilePlaying();
  });
  on(ui.video, "pause", () => {
    replayEnd = null;
    window.cancelAnimationFrame(frame);
  });
  on(ui.video, "seeked", updateTime);
  on(ui.video, "error", () => {
    ui["preview-error"].textContent = "이 브라우저에서 원본 영상을 재생하지 못했어요.";
    ui["preview-error"].hidden = false;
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
