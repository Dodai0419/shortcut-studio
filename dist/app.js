import {captionAnchor, portraitPanel, portraitPresets} from "./portrait-layout.mjs";
import {linkSavedSource, listAutoUpdates, resultAutoId, updateSavedResult} from "./auto-update.mjs";
import {loadAutoUpdateSource} from "./auto-update-store.mjs";
import {RENDER_VERSION} from "./render-version.mjs";

const presets = [
  {
    id: "lecture", group: "education", label: "강의·교육", name: "강의 하이라이트",
    description: "판서와 자료가 보이는 레이아웃", headline: ["복잡한 개념을", "한 문장으로 정리"],
    sample: ["오늘의 ", "핵심 공식", "이에요"], accent: "#a6f36c", fill: "#100e12",
    crop: "center 33%", font: "sans",
  },
  {
    id: "review", group: "product", label: "패션·리뷰", name: "제품 리뷰",
    description: "원본 비율과 제품 디테일 유지", headline: ["직접 써보니", "달랐던 세 가지"],
    sample: ["이 부분이 ", "제일 편해요", ""], accent: "#8bddfa", fill: "#231919",
    crop: "center 30%", font: "sans",
  },
  {
    id: "sports", group: "action", label: "스포츠", name: "스포츠 분석",
    description: "와이드 샷과 핵심 수치 강조", headline: ["승부를 가른", "마지막 한 번의 샷"],
    sample: ["포인트는 ", "거리에", " 있어요"], accent: "#ffd548", fill: "#081c39",
    crop: "center 13%", font: "sans",
  },
  {
    id: "creator", group: "talk", label: "크리에이터", name: "크리에이터 토크",
    description: "화자를 화면 가득 담는 세로 컷",
    sample: ["성장에는 ", "순서가", " 있어요"], accent: "#58e3d2", fill: "#191826",
    crop: "52% center", font: "sans",
  },
  {
    id: "interview", group: "talk", label: "인터뷰", name: "인터뷰 한 컷",
    description: "인물 중심 구도와 차분한 명조",
    sample: ["제게는 ", "전환점", "이었어요"], accent: "#ffd0ab", fill: "#241e20",
    crop: "46% center", font: "serif",
  },
  {
    id: "gaming", group: "action", label: "게임·콘텐츠", name: "게임 하이라이트",
    description: "게임 화면과 UI가 보이는 와이드 컷", headline: ["마지막 10초에", "이렇게 뒤집었다"],
    sample: ["지금이 ", "타이밍", "이에요"], accent: "#bba1ff", fill: "#151023",
    crop: "center 49%", font: "sans",
  },
  {
    id: "brand", group: "product", label: "브랜드", name: "브랜드 스토리",
    description: "원본과 어울리는 블러 배경", headline: ["매일 손이 가는", "작은 이유"],
    sample: ["자세히 보면 ", "디테일", "이 보여요"], accent: "#ff9f84", fill: "#2c1b1e",
    crop: "center 52%", font: "sans",
  },
];

const colors = [
  ["#ffffff", "흰색"], ["#a6f36c", "연두"], ["#8bddfa", "하늘색"], ["#ffd548", "노랑"],
  ["#58e3d2", "민트"], ["#ffd0ab", "살구"], ["#bba1ff", "라벤더"], ["#ff9f84", "코랄"],
];
const defaultSourceAspect = 16 / 9;
const captionSizes = {
  small: "clamp(10px, 5.5cqw, 13px)",
  medium: "clamp(11px, 7.1cqw, 17px)",
  large: "clamp(12px, 8.4cqw, 20px)",
};
const captionFonts = {
  sans: "var(--font)",
  serif: '"Noto Serif KR", "Nanum Myeongjo", "Batang", serif',
  mono: '"D2Coding", "Courier New", monospace',
};
const captionRecommendations = {
  lecture: { size: "medium", style: "boxed", highlight: true },
  review: { size: "medium", style: "outline", highlight: true },
  sports: { size: "large", style: "boxed", highlight: true },
  creator: { size: "medium", style: "outline", highlight: true },
  interview: { position: "center", size: "medium", style: "outline", highlight: false },
  gaming: { size: "large", style: "boxed", highlight: true },
  brand: { size: "small", style: "outline", highlight: false },
};
const stages = {
  importing: "vidIQ 원본 불러오는 중",
  loading: "브라우저 영상 도구 준비 중",
  queued: "작업 대기 중",
  probe: "원본 영상 확인 중",
  analyzing: "원본 영상 확인 중",
  "scanning-speech": "구간 선별을 위해 대사 확인 중",
  "refining-context": "후보 구간 앞뒤 대사 확인 중",
  "refining-speech": "확인이 필요한 자막 구간 원음 다시 듣는 중",
  transcribe: "음성 인식 중",
  transcribing: "음성 인식 중",
  "transcribing-fallback": "빠른 모델로 바꿔 음성 인식 중",
  orthography: "한국어 맞춤법과 문맥 확인 중",
  context: "발음이 비슷한 자막 후보 비교 중",
  select: "쇼츠 구간 선택 중",
  render: "세로 영상 및 자막 편집 중",
  rendering: "세로 영상 및 자막 편집 중",
  review: "자막 초안 준비 완료",
  done: "편집 완료",
};
const maxBytes = 250 * 1024 ** 2;
const maxSourceSrtBytes = 4 * 1024 ** 2;
const maxCount = 20;
const supportedFileName = /\.(mp4|mov|m4v|mkv|webm)$/i;
const byId = (id) => document.getElementById(id);
const view = Object.fromEntries([
  "format-list", "format-filters", "format-choice-note", "selected-format", "settings-form", "settings-title", "job-fields", "source-input",
  "source-tabs", "source-tab-file", "source-tab-youtube", "source-panel-file", "source-panel-youtube", "youtube-url",
  "vidiq-source-details", "vidiq-source-url", "vidiq-source-pick",
  "source-drop", "source-pick", "source-remove", "sample-pick", "picked-file", "picked-name",
  "source-ready-note", "source-preview", "source-preview-video",
  "source-srt-tools", "source-srt-status", "source-srt-input", "source-srt-pick", "source-srt-remove",
  "picked-size", "clip-count", "count-down", "count-up", "captions", "caption-options", "caption-details",
  "caption-toggle-label", "caption-source-note",
  "duration-min", "duration-max", "selection-strategy",
  "bgm-options", "bgm-enabled", "bgm-controls", "bgm-track", "bgm-mode", "bgm-volume-wrap",
  "bgm-volume", "bgm-volume-value", "bgm-preview", "bgm-preview-audio",
  "source-options",
  "caption-swatches", "caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight",
  "audio-language", "caption-profile", "caption-glossary", "asr-glossary-hint", "asr-backend", "asr-backend-note", "caption-reset", "caption-fit-status", "video-headline", "show-headline", "headline-help",
  "headline-default-mode", "portrait-headline-option", "portrait-auto-headline",
  "form-error", "generate", "generate-label",
  "progress-box", "progress-stage", "progress-percent", "progress-bar", "view-results", "results-badge",
  "results-count", "results-description", "chat-request", "chat-request-status", "chat-request-text",
  "result-history-picker", "result-history-select", "result-history-count", "result-storage-status",
  "result-backup", "result-backup-download", "result-restore", "result-restore-input",
  "result-reexport", "result-reexport-input", "result-reexport-help",
  "result-review", "result-redraft-settings", "result-redraft", "result-redraft-profile", "result-redraft-backend", "result-redraft-cancel", "result-redraft-input",
  "result-auto-enabled", "result-auto-status", "result-auto-check",
  "file-output-note", "restore-review", "result-notice", "result-empty",
  "result-empty-text", "result-list", "caption-review", "guide", "guide-open",
].map((id) => [id, byId(id)]));
const durationInputs = [view["duration-min"], view["duration-max"]];

const state = {
  preset: presets[0],
  filter: "all",
  sourceMode: "youtube",
  source: null,
  sourceFromVidiq: false,
  sourceSrt: null,
  sourceSrtTask: null,
  sampleController: null,
  accent: presets[0].accent,
  busy: false,
};
const formatButtons = new Map();
const swatchButtons = new Map();
const resultUrls = new Set();
const sessionResults = new Map();
const historyDate = new Intl.DateTimeFormat("ko-KR", {dateStyle: "short", timeStyle: "medium"});
const lastViewedResultKey = "shortcut.lastViewedResult";
const autoUpdateKey = "shortcut.autoUpdate";
let savedResults = [];
let listedResultsKey = "";
let displayedResult = null;
let displayedResultId = "";
let resultRevision = 0;
let historyRevision = 0;
let historyReads = 0;
let restoringResult = false;
let preparingBackup = false;
let backupUrl = "";
let pendingSaves = 0;
let unloadGuardActive = false;
let displayedResultWarnings = [];
let pendingReview = null;
let sourcePreviewUrl = "";
let sourcePreviewAspect = defaultSourceAspect;
let musicPreviewUrl = "";
let musicPreviewRequest = 0;
let checkingUpdates = false;
let updatingSavedJob = false;
let connectedJobs = [];
let redraftController = null;
let redraftProfileJob = null;
let autoUpdateMessage = "";
const failedUpdates = new Set();

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function createFormat(preset) {
  const button = element("button", "format-choice");
  button.type = "button";
  button.dataset.preset = preset.id;
  button.setAttribute("role", "radio");
  button.setAttribute("aria-label", preset.name + ", " + preset.description);

  const {layout} = portraitPresets[preset.id];
  const poster = element("span", `poster ${preset.id}${layout === "fill" ? " legend-dark" : ""}`);
  poster.setAttribute("aria-hidden", "true");
  poster.style.setProperty("--poster-image", `url("/assets/${preset.id}.webp")`);
  poster.style.setProperty("--poster-base", preset.fill);
  poster.style.setProperty("--image-position", preset.crop);
  poster.style.setProperty("--back-opacity", layout === "blur" ? ".9" : "0");
  poster.append(
    element("span", "poster-back"), element("span", "poster-media"), element("span", "poster-gradient"),
    element("span", "poster-category", preset.label), element("span", "poster-check", "✓"),
  );

  const headline = element("span", "poster-headline");
  if (preset.headline) headline.append(...preset.headline.map((line) => element("span", "", line)));
  poster.append(headline);

  const captions = element("span", "poster-captions");
  const chunk = element("span");
  chunk.append(preset.sample[0], element("b", "", preset.sample[1]), preset.sample[2]);
  captions.append(chunk);
  poster.append(captions);

  const copy = element("span", "format-copy");
  copy.append(element("strong", "", preset.name), element("small", "", preset.description));
  button.append(poster, copy);
  button.addEventListener("click", () => selectPreset(preset));
  return button;
}

function updateFormats() {
  let firstVisible;
  let selectedVisible = false;
  const showHeadline = view["show-headline"].checked;
  const manualMode = !view["headline-default-mode"] || view["headline-default-mode"].value === "manual";
  const customHeadline = showHeadline && manualMode ? view["video-headline"].value.trim() : "";
  const editing = state.sourceMode === "file";
  const sourceAspect = editing ? sourcePreviewAspect : defaultSourceAspect;
  const fullFrame = portraitPresets[state.preset.id].layout === "fill";
  view["video-headline"].disabled = !showHeadline;
  if (view["headline-default-mode"]) view["headline-default-mode"].disabled = !showHeadline;
  if (view["portrait-headline-option"]) view["portrait-headline-option"].hidden = !showHeadline || !fullFrame || manualMode;
  view["video-headline"].placeholder = manualMode ? "표시할 제목을 직접 입력" : "입력하면 직접 제목으로 전환";
  view["headline-help"].textContent = !showHeadline ? "기본 제목을 숨겨요."
    : manualMode ? "입력한 제목을 이번 작업의 모든 쇼츠에 기본으로 적용해요."
    : fullFrame ? "인물형 자동 제목 표시를 켜면 발화에서 제목을 제안해요."
    : "발화에서 제목을 제안해요. 클립별로 검토하고 바꿀 수 있어요.";

  for (const preset of presets) {
    const button = formatButtons.get(preset.id);
    const selected = preset === state.preset;
    const visible = state.filter === "all" || state.filter === preset.group;
    button.hidden = !visible;
    button.tabIndex = selected && visible ? 0 : -1;
    button.setAttribute("aria-checked", String(selected));
    if (visible && !firstVisible) firstVisible = button;
    selectedVisible ||= selected && visible;

    const useSettings = selected && editing;
    const recommendation = captionRecommendations[preset.id];
    const accent = useSettings ? state.accent : preset.accent;
    const position = useSettings ? view["caption-position"].value : recommendation.position || "auto";
    const font = useSettings ? view["caption-font"].value : preset.font;
    const size = useSettings ? view["caption-size"].value : recommendation.size;
    const style = useSettings ? view["caption-style"].value : recommendation.style;
    const highlight = useSettings ? view["caption-highlight"].checked : recommendation.highlight;
    const format = portraitPresets[preset.id];
    const poster = button.querySelector(".poster");
    const title = poster.querySelector(".poster-headline");
    const manualTitle = useSettings ? customHeadline : "";
    if ((title.dataset.manualTitle || "") !== manualTitle) {
      title.dataset.manualTitle = manualTitle;
      const lines = manualTitle ? [manualTitle] : preset.headline || [];
      title.replaceChildren(...lines.map((line) => element("span", "", line)));
    }
    title.classList.toggle("is-custom", Boolean(manualTitle));
    title.hidden = (useSettings && !showHeadline) || !(manualTitle || preset.headline);
    const geometry = {showTitle: !title.hidden, sourceAspect};
    const panel = portraitPanel(format, geometry);
    const mediaWidth = format.layout === "fill" ? 1
      : Math.min(1, (panel.contentBottom - panel.top) * sourceAspect * defaultSourceAspect);
    poster.style.setProperty("--media-top", `${panel.top * 100}%`);
    poster.style.setProperty("--panel-bottom", `${(1 - panel.bottom) * 100}%`);
    poster.style.setProperty("--media-bottom", `${(1 - panel.contentBottom) * 100}%`);
    poster.style.setProperty("--media-side", `${(1 - mediaWidth) * 50}%`);
    poster.style.setProperty("--poster-accent", accent);
    poster.style.setProperty("--caption-highlight", highlight ? accent : "currentColor");
    poster.style.setProperty("--caption-y", `${captionAnchor(position, format, geometry) * 100}%`);
    poster.classList.toggle("boxed-captions", style === "boxed");
    poster.style.setProperty("--caption-font", captionFonts[font]);
    poster.style.setProperty("--caption-font-size", captionSizes[size]);
    poster.querySelector(".poster-captions").hidden = useSettings && !view.captions.checked;
  }

  if (firstVisible && !selectedVisible) firstVisible.tabIndex = 0;
  view["selected-format"].textContent = state.preset.name;
}

function selectPreset(preset) {
  if (state.busy || state.sourceMode !== "file" || preset === state.preset) return;
  state.preset = preset;
  resetCaptionStyle();
  updateCount();
}

function resetCaptionStyle(announce = false) {
  const recommendation = captionRecommendations[state.preset.id];
  state.accent = state.preset.accent;
  view["caption-position"].value = recommendation.position || "auto";
  view["caption-font"].value = state.preset.font;
  view["caption-size"].value = recommendation.size;
  view["caption-style"].value = recommendation.style;
  view["caption-highlight"].checked = recommendation.highlight;
  const status = view["caption-fit-status"];
  status.hidden = !announce;
  status.textContent = announce ? `${state.preset.name}에 맞춰 적용했어요. 이번 요청의 모든 쇼츠에 사용됩니다.` : "";
  updateCaptionStyle();
}

function updateCaptionStyle() {
  for (const [accent, button] of swatchButtons) {
    button.setAttribute("aria-pressed", String(accent === state.accent));
  }
  byId("custom-color").value = state.accent;
  view["caption-details"].hidden = !view.captions.checked;
  updateFormats();
}

function initGallery() {
  for (const preset of presets) {
    const button = createFormat(preset);
    formatButtons.set(preset.id, button);
    view["format-list"].append(button);
  }

  view["format-filters"].addEventListener("click", (event) => {
    const selected = event.target.closest("[data-filter]");
    if (!selected) return;
    state.filter = selected.dataset.filter;
    for (const button of view["format-filters"].querySelectorAll("button")) {
      button.classList.toggle("is-active", button === selected);
      button.setAttribute("aria-pressed", String(button === selected));
    }
    updateFormats();
  });

  view["format-list"].addEventListener("keydown", (event) => {
    if (state.busy || !event.target.matches(".format-choice")) return;
    const direction = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!direction && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const visible = presets.filter((preset) => !formatButtons.get(preset.id).hidden);
    const index = visible.findIndex((preset) => preset.id === event.target.dataset.preset);
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? visible.length - 1 :
      (index + direction + visible.length) % visible.length;
    const nextPreset = visible[nextIndex];
    selectPreset(nextPreset);
    formatButtons.get(nextPreset.id).focus();
  });

  const updateManualCaptionStyle = () => {
    view["caption-fit-status"].hidden = true;
    updateCaptionStyle();
  };
  for (const [accent, name] of colors) {
    const button = element("button", "swatch");
    button.type = "button";
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.setProperty("--swatch", accent);
    button.append(element("span", "", "✓"));
    button.addEventListener("click", () => {
      state.accent = accent;
      updateManualCaptionStyle();
    });
    swatchButtons.set(accent, button);
    view["caption-swatches"].append(button);
  }

  const custom = element("label", "swatch custom-color");
  custom.title = "직접 선택";
  const input = element("input");
  input.type = "color";
  input.id = "custom-color";
  input.setAttribute("aria-label", "강조색 직접 선택");
  input.addEventListener("input", () => {
    state.accent = input.value;
    updateManualCaptionStyle();
  });
  custom.append(input);
  view["caption-swatches"].append(custom);

  for (const id of ["caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight", "captions"]) {
    view[id].addEventListener("change", updateManualCaptionStyle);
  }
  view["caption-reset"].addEventListener("click", () => resetCaptionStyle(true));
  resetCaptionStyle();
}

function humanBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 ** 2) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 ** 3) return `${(size / 1024 ** 2).toFixed(1)} MB`;
  return `${(size / 1024 ** 3).toFixed(2)} GB`;
}

function setError(message) {
  view["form-error"].textContent = message;
  view["form-error"].hidden = !message;
}

function updateSourceSrt() {
  const subtitle = state.sourceSrt;
  const loading = Boolean(state.sourceSrtTask);
  const useSrt = state.sourceMode === "file" && Boolean(subtitle);
  const status = view["source-srt-status"];
  view["source-srt-tools"].hidden = !state.source;
  view["source-srt-pick"].disabled = loading;
  view["source-srt-pick"].textContent = subtitle ? "바꾸기" : "SRT 선택";
  view["source-srt-remove"].hidden = !subtitle && !loading;
  const label = loading ? "원본 SRT 확인 중…" : subtitle
    ? `${subtitle.name} · 자막 ${subtitle.cues.length.toLocaleString("ko-KR")}개`
    : "전체 영상 기준 · Vrew 등에서 내보낸 SRT";
  if (status.textContent !== label) status.textContent = label;
  status.title = subtitle?.name || "";
  view["caption-toggle-label"].textContent = useSrt ? "원본 SRT 자막" : "자동 자막";
  view["caption-source-note"].textContent = useSrt
    ? (view.captions.checked ? "선택한 원본 SRT를 사용해요." : "자막을 켜면 원본 SRT가 적용돼요.")
    : "영상 속 음성을 자막으로";
  for (const item of document.querySelectorAll("[data-asr-only]")) item.hidden = useSrt;
}

function clearSourceSrt() {
  state.sourceSrtTask = null;
  state.sourceSrt = null;
}

async function loadSourceSrt(file) {
  if (state.busy || !state.source || !file) return;
  setError("");
  if (!/\.srt$/i.test(file.name) || !file.size || file.size > maxSourceSrtBytes) {
    setError("자막이 들어 있는 4 MB 이하의 .srt 파일을 선택해 주세요.");
    return;
  }
  const task = Symbol();
  state.sourceSrtTask = task;
  updateCount();
  try {
    const bytes = await file.arrayBuffer();
    let content;
    try {
      content = new TextDecoder("utf-8", {fatal:true}).decode(bytes);
      if (content.includes("\u0000")) throw new Error("Invalid UTF-8 text");
    } catch {
      throw new Error("UTF-8로 저장한 SRT만 가져올 수 있어요. 파일을 UTF-8로 다시 저장해 주세요.");
    }
    const {parseSrt} = await import("./caption-review.mjs");
    const cues = parseSrt(content, Infinity, {maxCues:30000, stripMarkup:true});
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    if (state.sourceSrtTask !== task) return;
    const signature = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,"0")).join("");
    state.sourceSrt = {name:file.name, cues, signature};
  } catch (error) {
    if (state.sourceSrtTask === task) setError(error.message || "원본 SRT를 읽지 못했어요.");
  } finally {
    if (state.sourceSrtTask === task) {
      state.sourceSrtTask = null;
      updateCount();
      if (state.sourceMode === "file" && document.activeElement === document.body) {
        view["source-srt-pick"].focus({preventScroll:true});
      }
    }
  }
}

function updateSource() {
  const source = state.source;
  sourcePreviewAspect = defaultSourceAspect;
  view["picked-file"].hidden = !source;
  view["source-pick"].hidden = Boolean(source);
  view["source-drop"].classList.toggle("has-file", Boolean(source));
  if (source) {
    view["picked-name"].textContent = source.name;
    view["picked-name"].title = source.name;
    view["picked-size"].textContent = humanBytes(source.size);
  }
  const preview = view["source-preview-video"];
  const ready = view["source-ready-note"];
  if (preview) {
    preview.pause();
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    sourcePreviewUrl = source ? URL.createObjectURL(source) : "";
    if (sourcePreviewUrl) preview.src = sourcePreviewUrl;
    else {
      preview.removeAttribute("src");
      preview.load();
    }
    view["source-preview"].hidden = !source;
  }
  if (ready) {
    ready.hidden = !source;
    ready.textContent = source ? (state.sourceFromVidiq
      ? "vidIQ 원본을 불러왔어요. 아래에서 원본을 확인하고 쇼츠 설정을 선택하세요."
      : "원본을 미리 보고 쇼츠 설정을 선택하세요.") : "";
  }
  updateFormats();
  updateCount();
}

function setSource(file, {fromVidiq = false} = {}) {
  if (state.busy || !file) return;
  if (!supportedFileName.test(file.name)) {
    setError("MP4, MOV, M4V, MKV 또는 WebM 영상을 선택해 주세요.");
    return;
  }
  if (file.size < 12 || file.size > maxBytes) {
    setError(file.size < 12 ? "영상 파일이 비어 있습니다. 다른 파일을 선택해 주세요." :
      "최대 250 MB 크기의 영상을 선택해 주세요.");
    return;
  }
  if (state.sampleController) state.sampleController.abort();
  clearSourceSrt();
  state.source = file;
  state.sourceFromVidiq = fromVidiq;
  updateSource();
  setError("");
}

function setSourceMode(mode) {
  state.sourceMode = mode;
  const editing = mode === "file";
  for (const panel of document.querySelectorAll("[data-editing-only]")) panel.hidden = !editing;
  view["settings-title"].textContent = editing ? "쇼츠 만들기" : "원본 가져오기";
  if (view["format-choice-note"]) {
    view["format-choice-note"].textContent = editing
      ? "카드를 누르면 포맷이 적용돼요." : "원본을 불러오면 포맷을 적용할 수 있어요.";
  }
  view["file-output-note"].hidden = !editing;
  view["vidiq-source-details"].hidden = editing;
  view["chat-request"].hidden = true;
  updateCaptionStyle();
  updateCount();
  for (const source of ["file", "youtube"]) {
    const active = source === mode;
    const tab = view[`source-tab-${source}`];
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute("aria-selected", String(active));
    view[`source-panel-${source}`].hidden = !active;
  }
  if (!editing) {
    state.sampleController?.abort();
    view["source-preview-video"]?.pause();
    stopMusicPreview();
  }
  view["youtube-url"].removeAttribute("aria-invalid");
  setError("");
}

function canonicalYoutubeUrl(value) {
  const address = value.trim();
  if (!address) return null;
  let parsed;
  try {
    parsed = new URL(address.includes("://") ? address : `https://${address}`);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port) {
    return null;
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  const [route, routeId] = parts;
  let videoId;
  if (["youtu.be", "www.youtu.be"].includes(parsed.hostname) && parts.length === 1) {
    videoId = route;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(parsed.hostname)) {
    if (route === "watch" && parts.length === 1) {
      const ids = parsed.searchParams.getAll("v");
      if (ids.length === 1) videoId = ids[0];
    } else if (parts.length === 2 && ["shorts", "live", "embed"].includes(route)) {
      videoId = routeId;
    }
  }
  return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ? `https://www.youtube.com/watch?v=${videoId}` : null;
}

async function loadVidiqSource() {
  if (state.busy || state.sourceMode !== "youtube") return;
  const input = view["vidiq-source-url"];
  let url;
  try {
    url = new URL(input.value.trim());
    const signed = url.searchParams.has("X-Goog-Signature") ||
      (url.searchParams.has("Signature") && url.searchParams.has("GoogleAccessId"));
    if (url.origin !== "https://storage.googleapis.com" || url.username || url.password || url.hash || !signed) {
      throw new Error("Invalid signed URL");
    }
  } catch {
    setError("vidIQ에서 받은 임시 원본 다운로드 링크 전체를 붙여 넣어 주세요.");
    input.focus();
    return;
  }

  setError("");
  setBusy(true);
  progress("importing", 0);
  let file;
  try {
    const response = await fetch(url, {
      credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(180_000),
    });
    if (!response.ok || !response.body) {
      throw new Error("원본을 불러올 수 없어요. ChatGPT에서 다운로드 링크를 다시 받아 주세요.");
    }
    const length = Number(response.headers.get("Content-Length"));
    const limitMessage = "이 원본은 브라우저에서 편집할 수 있는 최대 크기인 250 MB를 넘어요.";
    if (length > maxBytes) {
      await response.body.cancel();
      throw new Error(limitMessage);
    }
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        if (received > maxBytes) {
          await reader.cancel();
          throw new Error(limitMessage);
        }
        chunks.push(value);
        if (length) progress("importing", Math.min(99, received * 100 / length));
      }
    } finally {
      reader.releaseLock();
    }
    const video = new File(chunks, "vidIQ-원본.mp4", { type: "video/mp4" });
    const header = new Uint8Array(await video.slice(0, 12).arrayBuffer());
    if (header.length < 12 || String.fromCharCode(...header.slice(4, 8)) !== "ftyp") {
      throw new Error("이 링크에서 편집할 수 있는 MP4 원본을 확인하지 못했어요.");
    }
    file = video;
    input.value = "";
  } catch (error) {
    setError(error.name === "TimeoutError" ? "원본을 받는 데 시간이 오래 걸렸어요. 원본을 저장해서 파일 업로드로 넣어 주세요."
      : error instanceof TypeError ? "이 링크를 브라우저에서 열 수 없어요. 원본을 저장해서 파일 업로드로 넣어 주세요."
      : error.message);
  } finally {
    view["progress-box"].hidden = true;
    setBusy(false);
  }
  if (file) {
    setSourceMode("file");
    setSource(file, {fromVidiq: true});
    (view["source-ready-note"] || view["source-remove"]).focus();
  }
}

async function loadSample() {
  if (state.busy || state.sampleController) return;
  const controller = new AbortController();
  state.sampleController = controller;
  view["sample-pick"].disabled = true;
  view["sample-pick"].textContent = "샘플 불러오는 중…";
  setError("");
  try {
    const response = await fetch("/assets/sample-ko.mp4", { signal: controller.signal });
    if (!response.ok) throw new Error("샘플 요청 실패");
    const blob = await response.blob();
    setSource(new File([blob], "편집-샘플.mp4", { type: "video/mp4" }));
  } catch (error) {
    if (error.name !== "AbortError" && state.sourceMode === "file") {
      setError("샘플 영상을 불러오지 못했어요. 다시 시도해 주세요.");
    }
  } finally {
    if (state.sampleController === controller) {
      state.sampleController = null;
      view["sample-pick"].disabled = false;
      view["sample-pick"].textContent = "샘플 영상 사용";
    }
  }
}

function initSource() {
  view["source-tabs"].addEventListener("click", (event) => {
    const tab = event.target.closest("[data-source]");
    if (!tab || state.busy) return;
    setSourceMode(tab.dataset.source);
    const panel = view[`source-panel-${tab.dataset.source}`];
    if (panel.getBoundingClientRect().bottom > window.innerHeight) {
      panel.scrollIntoView({ block: "nearest" });
    }
  });
  view["source-tabs"].addEventListener("keydown", (event) => {
    if (state.busy || !event.target.matches("[data-source]")) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "youtube" : event.key === "End" ? "file" :
      state.sourceMode === "file" ? "youtube" : "file";
    setSourceMode(next);
    view[`source-tab-${next}`].focus();
  });
  view["youtube-url"].addEventListener("input", () => {
    view["youtube-url"].removeAttribute("aria-invalid");
    view["chat-request"].hidden = true;
    setError("");
  });
  view["vidiq-source-pick"].addEventListener("click", loadVidiqSource);
  view["vidiq-source-url"].addEventListener("input", () => setError(""));
  view["vidiq-source-url"].addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    loadVidiqSource();
  });

  view["source-pick"].addEventListener("click", () => view["source-input"].click());
  const preview = view["source-preview-video"];
  preview?.addEventListener("loadedmetadata", () => {
    if (!state.source || preview.currentSrc !== sourcePreviewUrl || !preview.videoWidth || !preview.videoHeight) return;
    sourcePreviewAspect = preview.videoWidth / preview.videoHeight;
    updateFormats();
  });
  view["source-input"].addEventListener("change", () => {
    setSource(view["source-input"].files[0]);
    view["source-input"].value = "";
    if (state.source) view["source-remove"].focus();
  });
  view["source-remove"].addEventListener("click", () => {
    clearSourceSrt();
    state.source = null;
    state.sourceFromVidiq = false;
    updateSource();
    setError("");
    view["source-pick"].focus();
  });
  view["sample-pick"].addEventListener("click", loadSample);
  view["source-srt-pick"].addEventListener("click", () => view["source-srt-input"].click());
  view["source-srt-input"].addEventListener("change", () => {
    const input = view["source-srt-input"];
    loadSourceSrt(input.files[0]);
    input.value = "";
  });
  view["source-srt-remove"].addEventListener("click", () => {
    clearSourceSrt();
    updateCount();
    setError("");
    view["source-srt-pick"].focus({preventScroll:true});
  });

  const drop = view["source-drop"];
  for (const eventName of ["dragenter", "dragover"]) {
    drop.addEventListener(eventName, (event) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = state.busy ? "none" : "copy";
      drop.classList.toggle("dragging", !state.busy);
    });
  }
  drop.addEventListener("dragleave", (event) => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove("dragging");
  });
  drop.addEventListener("drop", (event) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    drop.classList.remove("dragging");
    if (event.dataTransfer.files.length > 1) {
      setError("한 번에 하나의 원본 영상만 올릴 수 있어요.");
      return;
    }
    setSource(event.dataTransfer.files[0]);
  });
}

function validCount() {
  const value = view["clip-count"].valueAsNumber;
  return Number.isInteger(value) && value >= 0 && value <= maxCount ? value : null;
}

function readDurationRange() {
  const [minInput, maxInput] = durationInputs;
  const minDuration = minInput.valueAsNumber;
  const maxDuration = maxInput.valueAsNumber;
  const outOfRange = durationInputs.find((field) => !field.validity.valid);
  const invalidField = outOfRange || (minDuration > maxDuration ? maxInput : null);
  if (invalidField) {
    invalidField.setAttribute("aria-invalid", "true");
    setError(outOfRange ? "최소·최대 길이를 5~90초 사이의 정수로 입력해 주세요."
      : "최대 길이는 최소 길이 이상이어야 해요.");
    invalidField.focus();
    return null;
  }
  return { minDuration, maxDuration };
}

function updateCount() {
  const importing = state.sourceMode === "youtube";
  const count = validCount();
  const loadingSrt = !importing && Boolean(state.sourceSrtTask);
  updateSourceSrt();
  for (const button of formatButtons.values()) button.disabled = state.busy || importing;
  view.generate.disabled = state.busy || (!importing && updatingSavedJob) || loadingSrt;
  view["count-down"].disabled = count === 0;
  view["count-up"].disabled = count === maxCount;
  if (importing) {
    view["generate-label"].textContent = state.busy ? "원본 불러오는 중" : "원본 요청 복사";
  } else if (state.busy) {
    view["generate-label"].textContent = "쇼츠 생성 중";
  } else if (updatingSavedJob) {
    view["generate-label"].textContent = "저장된 작업 업데이트 중";
  } else if (loadingSrt) {
    view["generate-label"].textContent = "원본 SRT 확인 중";
  } else if (count === 0) {
    view["generate-label"].textContent = "0개 선택 적용";
  } else if (view.captions.checked && state.sourceSrt) {
    view["generate-label"].textContent = count === null ? "원본 SRT로 초안 만들기" : `원본 SRT로 쇼츠 ${count}개 준비`;
  } else if (view.captions.checked) {
    view["generate-label"].textContent = count === null ? "자막 초안 만들기" : `쇼츠 ${count}개 자막 초안 만들기`;
  } else if (titleNeedsReview()) {
    view["generate-label"].textContent = count === null ? "제목 초안 만들기" : `쇼츠 ${count}개 제목 준비`;
  } else {
    view["generate-label"].textContent = count === null ? "쇼츠 만들기" : `쇼츠 ${count}개 만들기`;
  }
  view["restore-review"].hidden = state.sourceMode !== "file" || !state.source;
  view["restore-review"].disabled = state.busy || updatingSavedJob || loadingSrt;
}

function nudgeCount(amount) {
  const value = view["clip-count"].valueAsNumber;
  view["clip-count"].value = Math.max(0, Math.min(maxCount, (Number.isFinite(value) ? Math.floor(value) : 0) + amount));
  setError("");
  updateCount();
}

function setBusy(busy) {
  state.busy = busy;
  view["job-fields"].disabled = busy;
  view["source-options"].disabled = busy;
  view["caption-options"].disabled = busy;
  view["bgm-options"].disabled = busy;
  if (busy) stopMusicPreview();
  updateHistoryAvailability();
  syncUnloadGuard();
  updateCount();
  if (!busy) void checkAutomaticUpdates();
}

function confirmLeavingWork(event) {
  event.preventDefault();
  event.returnValue = "";
}

function syncUnloadGuard() {
  const needed = state.busy || updatingSavedJob || pendingSaves > 0 || sessionResults.size > 0;
  if (needed === unloadGuardActive) return;
  unloadGuardActive = needed;
  if (needed) window.addEventListener("beforeunload", confirmLeavingWork);
  else window.removeEventListener("beforeunload", confirmLeavingWork);
}

async function trackFileSave(save) {
  pendingSaves++;
  syncUnloadGuard();
  try {
    return await save();
  } finally {
    pendingSaves--;
    syncUnloadGuard();
  }
}

function progress(stage, percent) {
  const value = Math.max(0, Math.min(100, Math.round(percent || 0)));
  const label = stages[stage] || "쇼츠 편집 중";
  view["progress-box"].hidden = false;
  if (view["progress-stage"].textContent !== label) view["progress-stage"].textContent = label;
  if (view["progress-bar"].value !== value) {
    view["progress-percent"].textContent = `${value}%`;
    view["progress-bar"].value = value;
  }
}

function objectUrl(blob) {
  const url = URL.createObjectURL(blob);
  resultUrls.add(url);
  return url;
}

function clearResults() {
  view["result-list"].replaceChildren();
  for (const url of resultUrls) URL.revokeObjectURL(url);
  resultUrls.clear();
}

function titleNeedsReview() {
  if (!view["show-headline"].checked) return false;
  const manualTitle = view["video-headline"].value.trim();
  const mode = view["headline-default-mode"]?.value || (manualTitle ? "manual" : "automatic");
  return mode === "manual" ? Boolean(manualTitle) :
    portraitPresets[state.preset.id].layout !== "fill" || Boolean(view["portrait-auto-headline"]?.checked);
}

function syncAsrDevice(select,profile) {
  if (!select) return;
  const gpu = select.querySelector('option[value="webgpu"]');
  gpu.disabled = profile !== "precise";
  if (gpu.disabled && select.value === "webgpu") select.value = "auto";
}

async function showAsrDeviceNote() {
  const select = view["asr-backend"];
  if (!select) return;
  const message = view["asr-backend-note"];
  syncAsrDevice(select,view["caption-profile"].value);
  if (select.value !== "webgpu") {
    message.textContent = select.value === "wasm" ? "선택한 모델을 CPU에서 실행해요." : "브라우저와 선택한 모델에 맞는 장치를 사용해요.";
    return;
  }
  message.textContent = "WebGPU 사용 가능 여부를 확인하고 있어요.";
  try {
    const [{probeAsrCapabilities},{ASR_PROFILES}] = await Promise.all([
      import("./asr-capabilities.mjs"),import("./asr-profiles.mjs"),
    ]);
    const capability = await probeAsrCapabilities({modelSpec:ASR_PROFILES.precise,preference:"webgpu"});
    if (select.value !== "webgpu") return;
    message.textContent = capability.backend === "webgpu" ? "정밀 모델을 WebGPU로 시도해요. 실행에 실패하면 같은 모델을 CPU에서 실행해요."
      : "이 환경에서는 WebGPU를 사용할 수 없어 같은 정밀 모델을 CPU에서 실행해요.";
  } catch {
    if (select.value === "webgpu") message.textContent = "GPU 실행을 확인하지 못했어요. 필요한 경우 같은 정밀 모델을 CPU에서 실행해요.";
  }
}

function editingSettings() {
  const autoCaptions = view.captions.checked;
  const glossary = autoCaptions ? [...new Set(view["caption-glossary"].value.split(/[,，\n]+/u)
    .map(term => term.normalize("NFC").trim()).filter(Boolean))] : [];
  const showHeadline = view["show-headline"].checked;
  const manualHeadline = view["video-headline"].value.trim();
  const headlineMode = !showHeadline ? "disabled" :
    view["headline-default-mode"]?.value || (manualHeadline ? "manual" : "automatic");
  return {
    headline: headlineMode === "manual" ? manualHeadline : "",
    showHeadline,headlineMode,
    portraitAutoHeadline:Boolean(view["portrait-auto-headline"]?.checked),
    autoCaptions,
    selectionStrategy: view["selection-strategy"].value,
    backgroundMusic: {
      enabled: view["bgm-enabled"].checked,
      track: view["bgm-track"].value,
      mode: view["bgm-mode"].value,
      volume: Number(view["bgm-volume"].value),
    },
    glossary,
    asrGlossaryMode: autoCaptions && !state.sourceSrt && view["asr-glossary-hint"]?.checked ? "decoder" : "review-only",
    language: view["audio-language"].value || "auto",
    profile: view["caption-profile"].value,
    asrBackend: state.sourceSrt ? "auto" : view["asr-backend"]?.value || "auto",
    captionStyle: {
      position: view["caption-position"].value,
      font: view["caption-font"].value,
      size: view["caption-size"].value,
      style: view["caption-style"].value,
      highlight: view["caption-highlight"].checked,
      accent: state.accent,
    },
  };
}

function updateMusicOptions() {
  view["bgm-controls"].hidden = !view["bgm-enabled"].checked;
  view["bgm-volume-wrap"].hidden = view["bgm-mode"].value !== "manual";
  view["bgm-volume-value"].textContent = `${view["bgm-volume"].value}%`;
}

function stopMusicPreview() {
  musicPreviewRequest++;
  const audio = view["bgm-preview-audio"];
  if (musicPreviewUrl) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(musicPreviewUrl);
    musicPreviewUrl = "";
  }
  audio.hidden = true;
  view["bgm-preview"].disabled = false;
}

async function playMusicPreview() {
  stopMusicPreview();
  const request = musicPreviewRequest;
  const button = view["bgm-preview"];
  const audio = view["bgm-preview-audio"];
  button.disabled = true;
  try {
    const {createBackgroundMusicPreview} = await import("./background-music.mjs");
    if (request !== musicPreviewRequest) return;
    musicPreviewUrl = URL.createObjectURL(createBackgroundMusicPreview(view["bgm-track"].value));
    audio.src = musicPreviewUrl;
    audio.hidden = false;
    await audio.play().catch(() => {});
  } catch {
    if (request === musicPreviewRequest) setError("지금은 배경음악을 미리 들을 수 없어요.");
  } finally {
    if (request === musicPreviewRequest) button.disabled = false;
  }
}

async function copyYoutubeOriginalRequest(youtubeUrl) {
  const prompt = [
    "vidIQ로 아래 YouTube 영상의 전체 원본 파일을 가져와 주세요.",
    youtubeUrl,
    "영상과 음성이 모두 들어 있는 편집·변환 전 파일을 받은 그대로 사용해 주세요.",
    "쇼트컷에 붙여 넣을 수 있도록 vidIQ 원본의 임시 다운로드 URL 전체를 이 대화에 알려 주세요.",
    "이번 요청은 원본 링크를 전달하는 단계에서 완료해 주세요.",
  ].join("\n");
  const request = view["chat-request-text"];
  request.value = prompt;
  view["chat-request"].hidden = false;
  view["vidiq-source-details"].open = true;
  try {
    await navigator.clipboard.writeText(prompt);
    view["chat-request-status"].textContent = "복사했어요. 이 Codex 대화에 붙여 넣고 원본 링크를 받아 주세요.";
  } catch {
    view["chat-request-status"].textContent = "아래 요청문을 복사해 이 Codex 대화에 붙여 넣으세요.";
    request.focus();
    request.select();
  }
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  const minute = Math.floor(total / 60);
  return `${minute}:${String(total % 60).padStart(2, "0")}`;
}

function makeDownload(text, url, filename) {
  const link = element("a", "secondary-button", text);
  link.href = url;
  link.download = filename;
  return link;
}

function videoSaveOptions(blob, url, filename) {
  const details = element("details", "result-save-options");
  const actions = element("div", "result-actions");
  const status = element("p", "result-save-status");
  status.setAttribute("role", "status");

  const open = element("a", "secondary-button", "영상 열기");
  open.href = url;
  open.target = "_blank";
  open.rel = "noopener noreferrer";
  actions.append(open);

  function addSaveAction(label, action) {
    const button = element("button", "secondary-button", label);
    button.type = "button";
    button.addEventListener("click", async () => {
      button.disabled = true;
      status.textContent = "";
      try {
        status.textContent = await trackFileSave(action);
      } catch (error) {
        if (error.name !== "AbortError") {
          status.textContent = "저장 창을 사용할 수 없어요. 영상 열기로 다시 시도해 주세요.";
        }
      } finally {
        button.disabled = false;
      }
    });
    actions.append(button);
  }

  if (blob && window.top === window && typeof window.showSaveFilePicker === "function") {
    addSaveAction("파일로 저장", async () => {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: "MP4 영상", accept: { "video/mp4": [".mp4"] } }],
      });
      await blob.stream().pipeTo(await handle.createWritable());
      return "MP4를 저장했어요.";
    });
  }
  if (blob && typeof navigator.canShare === "function" && typeof navigator.share === "function") {
    const files = [new File([blob], filename, { type: "video/mp4" })];
    if (navigator.canShare({ files })) {
      addSaveAction("공유·저장", async () => {
        await navigator.share({ files });
        return "";
      });
    }
  }

  details.append(element("summary", "", "다른 저장 방법"), actions, status);
  return details;
}

function resultCard(clip, index) {
  const title = clip.title || `쇼츠 ${index + 1}`;
  const card = element("article", "result-card");
  const video = element("video");
  video.setAttribute("aria-label", title);
  video.preload = "none";
  video.controls = true;
  video.playsInline = true;
  const url = objectUrl(clip.blob);
  video.src = url;
  if (clip.thumbnail) video.poster = objectUrl(clip.thumbnail);
  video.addEventListener("play", () => {
    for (const other of view["result-list"].querySelectorAll("video")) {
      if (other !== video && !other.paused) other.pause();
    }
  });

  const info = element("div", "result-info");
  info.append(element("h3", "", title));
  if (Number.isFinite(clip.start) && Number.isFinite(clip.end)) {
    info.append(element("p", "result-time", `원본 ${formatTime(clip.start)} – ${formatTime(clip.end)} · ${Math.round(clip.duration || clip.end - clip.start)}초`));
  }
  if (clip.selectionReason) info.append(element("p", "result-time", clip.selectionReason));
  if (clip.headlineText === "") info.append(element("p","result-time","영상 상단 제목 없음"));
  const links = element("div", "result-actions");
  links.append(makeDownload("MP4 다운로드", url, clip.filename));
  if (clip.srt) links.append(makeDownload("SRT 다운로드", objectUrl(clip.srt), clip.filename.replace(/\.mp4$/i, ".srt")));
  info.append(links, videoSaveOptions(clip.blob, url, clip.filename));
  card.append(video, info);
  return card;
}

for (const link of document.querySelectorAll('#samples .result-actions a[download$=".mp4" i]')) {
  link.parentElement.after(videoSaveOptions(null, link.href, link.download));
}

function setResultNotice(messages) {
  const notice = view["result-notice"];
  notice.textContent = [...new Set(messages.filter(Boolean))].join("\n");
  notice.hidden = !notice.textContent;
}

function setStorageStatus(message, showOnOldPage = false) {
  if (view["result-storage-status"]) view["result-storage-status"].textContent = message;
  else if (showOnOldPage) setResultNotice([...displayedResultWarnings, message]);
}

function updateHistoryAvailability() {
  const select = view["result-history-select"];
  if (select) select.disabled = state.busy || restoringResult;
  const backup = view["result-backup"];
  if (backup) backup.disabled = !displayedResult?.clips?.length || preparingBackup;
  const restore = view["result-restore"];
  if (restore) restore.disabled = state.busy || restoringResult;
  const id = resultAutoId(displayedResult);
  const connectedJob = connectedJobs.some(project => project.id === id);
  const reexport = view["result-reexport"];
  if (reexport) {
    reexport.hidden = !displayedResult?.editRevision || (connectedJob && !failedUpdates.has(id));
    reexport.disabled = state.busy || restoringResult || updatingSavedJob;
    view["result-reexport-help"].hidden = reexport.hidden;
  }
  if (view["result-review"]) {
    view["result-review"].hidden = !connectedJob || displayedResult?.reviewed !== true || !displayedResult.editRevision;
    view["result-review"].disabled = state.busy || restoringResult || updatingSavedJob;
  }
  if (view["result-redraft-settings"]) {
    const busy = state.busy || restoringResult || updatingSavedJob;
    view["result-redraft-settings"].hidden = !displayedResult?.editRevision;
    view["result-redraft"].disabled = busy;
    view["result-redraft-profile"].disabled = busy;
    if (view["result-redraft-backend"]) view["result-redraft-backend"].disabled = busy;
    view["result-redraft-cancel"].hidden = !redraftController;
    if (redraftProfileJob !== displayedResult?.id) {
      redraftProfileJob = displayedResult?.id;
      view["result-redraft-profile"].value = savedRecognitionProfile(displayedResult?.editRevision);
      if (view["result-redraft-backend"]) view["result-redraft-backend"].value = displayedResult?.editRevision?.settings?.asrBackend || "auto";
      syncAsrDevice(view["result-redraft-backend"],view["result-redraft-profile"].value);
    }
  }
  if (view["result-auto-check"]) {
    view["result-auto-check"].disabled = state.busy || updatingSavedJob || view["caption-review"].open;
  }
  const status = view["result-auto-status"];
  if (status) {
    const updatePending = connectedJobs.filter(project => project.version < RENDER_VERSION).length;
    const connected = connectedJobs.length ? `원본 연결 ${connectedJobs.length}개${updatePending ? ` · 업데이트 대기 ${updatePending}개` : " · 최신 상태"}` : "원본이 연결된 작업이 없어요.";
    const message = autoUpdateMessage || (view["result-auto-enabled"].checked ? connected : "자동 업데이트를 일시 중지했어요.");
    if (status.textContent !== message) status.textContent = message;
  }
}

function renderResultHistory() {
  const picker = view["result-history-picker"];
  const select = view["result-history-select"];
  if (!picker || !select) return;
  const current = Array.from(sessionResults.values(), job => ({
    id: job.id, name: job.name, count: job.clips.length, createdAt: job.createdAt, sessionOnly: true,
  }));
  const entries = [...current, ...savedResults.filter(result => !sessionResults.has(result.id))];
  entries.sort((left, right) => right.createdAt - left.createdAt || right.id.localeCompare(left.id));
  const key = JSON.stringify(entries);
  if (key !== listedResultsKey) {
    listedResultsKey = key;
    const placeholder = element("option", "", "저장된 작업 선택");
    placeholder.value = "";
    placeholder.disabled = true;
    select.replaceChildren(placeholder, ...entries.map(result => {
      const option = element("option", "", `${result.name} · ${result.count}개 · ${historyDate.format(result.createdAt)}${result.sessionOnly ? " · 현재 탭" : ""}`);
      option.value = result.id;
      return option;
    }));
  }
  if (!restoringResult) select.value = entries.some(entry => entry.id === displayedResultId) ? displayedResultId : "";
  picker.hidden = !entries.length;
  const count = view["result-history-count"];
  if (count) count.textContent = `${entries.length}개`;
  updateHistoryAvailability();
}

async function restoreResult(id) {
  if (!id || state.busy || restoringResult) return;
  const revision = resultRevision;
  restoringResult = true;
  updateHistoryAvailability();
  setStorageStatus("저장한 결과를 불러오는 중이에요.");
  try {
    let job = sessionResults.get(id);
    if (!job) {
      const {loadResult} = await import("./result-store.mjs");
      job = await loadResult(id);
    }
    if (revision !== resultRevision || state.busy) {
      setStorageStatus("이전 작업을 선택해 다시 열 수 있어요.");
      return;
    }
    if (!job?.clips?.length) throw new Error("Missing saved result");
    showResults(job);
    setStorageStatus(sessionResults.has(id)
      ? "현재 탭에 있는 결과예요. 파일을 내려받아 보관할 수 있어요."
      : "이 브라우저에 저장한 결과를 불러왔어요.");
  } catch {
    setStorageStatus("이전 작업을 불러오지 못했어요.", true);
  } finally {
    restoringResult = false;
    renderResultHistory();
  }
}

async function refreshResultHistory(restoreIfEmpty = false, reportError = false) {
  const request = ++historyRevision;
  const revision = resultRevision;
  historyReads++;
  try {
    const {listResults} = await import("./result-store.mjs");
    const entries = await listResults();
    if (request !== historyRevision) return;
    savedResults = entries;
    renderResultHistory();
    if (restoreIfEmpty && revision === resultRevision && !state.busy && !view["result-list"].childElementCount && entries.length) {
      let lastViewedId;
      try { lastViewedId = sessionStorage.getItem(lastViewedResultKey); } catch { /* History is still available in IndexedDB. */ }
      const chosen = entries.find(entry => entry.id === lastViewedId) || entries[0];
      await restoreResult(chosen.id);
    }
  } catch {
    if (request === historyRevision && reportError && revision === resultRevision) {
      setStorageStatus("이 브라우저의 저장 공간에 연결하지 못했어요. 내려받은 작업 백업이 있다면 열 수 있어요.", true);
    }
  } finally {
    historyReads--;
  }
}

function refreshVisibleHistory() {
  if (document.visibilityState === "visible" && !state.busy && !historyReads && !restoringResult) {
    void refreshResultHistory(true);
  }
}

function clearBackupDownload() {
  if (backupUrl) URL.revokeObjectURL(backupUrl);
  backupUrl = "";
  const link = view["result-backup-download"];
  if (link) {
    link.removeAttribute("href");
    link.hidden = true;
  }
}

function showResults(job) {
  const clips = (job.clips || []).filter((clip) => clip.filename);
  resultRevision++;
  if (job.id !== displayedResultId) clearBackupDownload();
  displayedResultId = job.id || "";
  displayedResult = clips.length ? job : null;
  if (displayedResultId) {
    try { sessionStorage.setItem(lastViewedResultKey, displayedResultId); } catch { /* IndexedDB still contains the result. */ }
  }
  displayedResultWarnings = (job.warnings || []).filter((warning) => typeof warning === "string");
  clearResults();
  view["result-list"].append(...clips.map(resultCard));
  view["result-empty"].hidden = clips.length > 0;
  view["result-empty-text"].textContent = job.count === 0 || job.selection === "skipped" ?
    "0개를 선택해 영상을 생성하지 않았어요." : "생성된 쇼츠가 없어요.";
  view["results-count"].textContent = clips.length ? `${clips.length}개` : "";
  view["results-badge"].hidden = clips.length === 0;
  view["results-badge"].textContent = String(clips.length);
  setResultNotice(displayedResultWarnings);
  view["results-description"].textContent = clips.length ?
    `${job.name || "원본 영상"}에서 만든 쇼츠예요. ${job.reviewed && job.captions ? "검토한 자막을 넣었어요. " :
      job.captions ? "자동 자막을 담았어요. " : ""}개별 MP4로 받을 수 있어요.` :
    "완성된 쇼츠를 미리 보고 MP4로 내려받을 수 있어요.";
  view["view-results"].hidden = clips.length === 0;
  renderResultHistory();
}

function showCompletedResult(job, source) {
  const clips = (job.clips || []).filter(clip => clip.filename);
  if (!clips.length) {
    showNoNewResults(job);
    return;
  }
  const id = crypto.randomUUID();
  const result = {...job, clips, name: job.name || "원본 영상", createdAt: Date.now(), id};
  if (result.editRevision) result.autoUpdate = {id,version:RENDER_VERSION};
  void storeAndShowResult(result,false,view["result-auto-enabled"]?.checked ? source : null);
}

async function reexportResult(source) {
  const previous = displayedResult;
  if (!source || !previous?.editRevision || state.busy || restoringResult || updatingSavedJob) return;
  setBusy(true);
  setStorageStatus("같은 원본인지 확인하고 있어요.");
  try {
    const project = await linkSavedSource(previous,source);
    failedUpdates.delete(project.id);
    const update = await updateSavedResult(project.id,(stage,percent) => {
      if (stage === "rendering") setStorageStatus(`최신 배치로 MP4 만드는 중 · ${Math.round(percent)}%`);
    });
    if (update?.job) showResults(update.job);
    connectedJobs = await listAutoUpdates();
    autoUpdateMessage = "";
    await refreshResultHistory();
    setStorageStatus(update?.created ? "최신본을 별도 MP4로 저장했어요." :
      update ? "원본을 이 브라우저에 연결했어요. 이 작업은 최신 상태예요." : "다른 탭에서 이 작업을 업데이트하고 있어요.");
  } catch (error) {
    setStorageStatus(error.name === "QuotaExceededError" ? "브라우저 공간이 부족해 원본 또는 새 MP4를 보관하지 못했어요." :
      error.message || "MP4를 다시 만들지 못했어요.", true);
  } finally {
    setBusy(false);
  }
}

async function checkAutomaticUpdates(force = false) {
  const enabled = view["result-auto-enabled"];
  if (!enabled || checkingUpdates || state.busy || view["caption-review"].open || document.visibilityState !== "visible") return;
  if (force) {
    failedUpdates.clear();
    autoUpdateMessage = "";
  }
  checkingUpdates = true;
  let project;
  try {
    connectedJobs = await listAutoUpdates();
    if ((!enabled.checked && !force) || state.busy || view["caption-review"].open || document.visibilityState !== "visible") return;
    project = connectedJobs.find(item => item.version < RENDER_VERSION && !failedUpdates.has(item.id));
    if (!project) return;
    updatingSavedJob = true;
    autoUpdateMessage = "저장된 작업의 최신 MP4를 만드는 중이에요.";
    updateHistoryAvailability();
    updateCount();
    syncUnloadGuard();
    const originalResultId = displayedResultId;
    const revision = resultRevision;
    const updated = await updateSavedResult(project.id);
    if (updated?.job && originalResultId === project.resultId && displayedResultId === originalResultId && revision === resultRevision) {
      showResults(updated.job);
    }
    autoUpdateMessage = updated?.created ? "최신본을 작업 기록에 추가했어요." : "";
    if (updated) {
      connectedJobs = await listAutoUpdates();
      await refreshResultHistory();
    }
  } catch (error) {
    if (project) failedUpdates.add(project.id);
    autoUpdateMessage = error.name === "QuotaExceededError" ? "저장 공간이 부족해 최신본을 보관하지 못했어요." :
      "자동 업데이트를 완료하지 못했어요. ‘지금 업데이트 확인’으로 다시 시도할 수 있어요.";
  } finally {
    checkingUpdates = updatingSavedJob = false;
    syncUnloadGuard();
    updateCount();
    updateHistoryAvailability();
  }
}

function storeAndShowResult(result, imported = false, source = null) {
  sessionResults.set(result.id, result);
  showResults(result);
  setStorageStatus("완성된 결과를 이 브라우저에 저장하는 중이에요.");
  return trackFileSave(async () => {
    try {
      const {saveResult, loadResult} = await import("./result-store.mjs");
      const summary = await saveResult(result);
      if (summary.alreadySaved) {
        const previous = await loadResult(result.id);
        if (!previous?.clips?.length) throw new Error("Missing saved result");
        if (displayedResultId === result.id) showResults(previous);
      }
      sessionResults.delete(result.id);
      const {alreadySaved, ...entry} = summary;
      savedResults = [entry, ...savedResults.filter(item => item.id !== summary.id)];
      renderResultHistory();
      if (displayedResultId === result.id) {
        setStorageStatus(alreadySaved ? "이미 저장된 작업을 열었어요." : imported
          ? "백업 작업을 이 브라우저에 복원했어요." : "완성된 결과를 이 브라우저에 저장했어요.");
      }
      if (source && result.editRevision && !summary.alreadySaved) {
        try {
          await linkSavedSource(result,source);
          connectedJobs = await listAutoUpdates();
          autoUpdateMessage = "";
        } catch {
          autoUpdateMessage = "MP4는 저장했어요. 원본을 보관하지 못해 자동 업데이트를 하려면 다시 연결해 주세요.";
        }
        updateHistoryAvailability();
      }
      void refreshResultHistory();
    } catch (error) {
      const message = error?.name === "QuotaExceededError"
        ? "브라우저 저장 공간이 부족해요. 지금 이 탭에서 작업 백업이나 MP4를 내려받으세요."
        : "브라우저에 저장하지 못했어요. 지금 이 탭에서 작업 백업이나 MP4를 내려받으세요.";
      if (displayedResultId === result.id) setStorageStatus(message, true);
    }
  });
}

async function prepareResultBackup() {
  const job = displayedResult;
  const link = view["result-backup-download"];
  if (!job?.clips?.length || !link || preparingBackup) return;
  preparingBackup = true;
  updateHistoryAvailability();
  setStorageStatus("MP4와 SRT를 백업 파일로 묶는 중이에요.");
  try {
    const archive = await trackFileSave(async () => {
      const {createResultBackup} = await import("./result-backup.mjs");
      return createResultBackup(job);
    });
    if (displayedResult !== job) return;
    clearBackupDownload();
    backupUrl = URL.createObjectURL(archive);
    link.href = backupUrl;
    link.download = `쇼트컷-${new Date(job.createdAt).toISOString().slice(0, 10)}-${job.id.slice(-8)}.shortcut`;
    link.hidden = false;
    setStorageStatus("백업 파일을 내려받아 보관하세요.");
    link.focus();
  } catch (error) {
    if (displayedResult === job) setStorageStatus(error?.message || "백업 파일을 만들지 못했어요.");
  } finally {
    preparingBackup = false;
    updateHistoryAvailability();
  }
}

async function openResultBackup(file) {
  if (!file || state.busy || restoringResult) return;
  const revision = resultRevision;
  restoringResult = true;
  updateHistoryAvailability();
  setStorageStatus("백업 파일을 확인하는 중이에요.");
  try {
    const {readResultBackup} = await import("./result-backup.mjs");
    const job = await readResultBackup(file);
    if (revision !== resultRevision || state.busy) {
      setStorageStatus("편집을 마친 뒤 백업 파일을 다시 선택해 주세요.");
      return;
    }
    await storeAndShowResult(sessionResults.get(job.id) || job, true);
  } catch (error) {
    setStorageStatus(error?.message || "백업 파일을 열지 못했어요.");
  } finally {
    restoringResult = false;
    renderResultHistory();
  }
}

function showNoNewResults(job) {
  if (!view["result-list"].childElementCount) {
    showResults({...job, clips: []});
    return;
  }
  const message = job.count === 0 || job.selection === "skipped"
    ? "0개를 선택해 새 영상을 생성하지 않았어요." : "이번 작업에서 생성된 쇼츠가 없어요.";
  setResultNotice([...displayedResultWarnings, ...(job.warnings || []), message]);
}

function showPreparing() {
  clearResults();
  view["result-empty"].hidden = false;
  view["result-empty-text"].textContent = "쇼츠 생성이 끝나면 이곳에서 확인할 수 있어요.";
  view["results-count"].textContent = "";
  view["results-badge"].hidden = true;
  view["result-notice"].hidden = true;
  view["view-results"].hidden = true;
  view["results-description"].textContent = "완성된 쇼츠를 미리 보고 MP4로 내려받을 수 있어요.";
}

function showFailure(message) {
  view["progress-box"].hidden = true;
  view["result-empty"].hidden = view["result-list"].childElementCount > 0;
  view["result-empty-text"].textContent = "현재 생성된 쇼츠가 없어요.";
  setError(message);
}

async function openCaptionDraft(source, renderer, draft, options, restoredNonce) {
  const [{captionDraftSaveNonce,createCaptionReview,saveCaptionDraft},{saveTranscriptReview}] = await Promise.all([
    import("./caption-review.mjs"),import("./transcript-store.mjs"),
  ]);
  const fingerprint = draft.source.fingerprint ?? await renderer.fingerprintBrowserSource(source);
  let saveNonce = restoredNonce ?? await captionDraftSaveNonce(fingerprint).catch(() => null);
  pendingReview?.editor.destroy();
  const editor = createCaptionReview(view["caption-review"], source, draft, async (approvedDraft, reviewProgress) => {
    setBusy(true);
    try {
      const result = await renderer.renderReviewedClips(source, approvedDraft, {
        includeRevision:true,
        onProgress(stage, percent) {
          progress(stage, percent);
          reviewProgress(stages[stage] || "쇼츠 편집 중", percent);
        },
      });
      pendingReview = null;
      progress("done", 100);
      showCompletedResult({...result, name: source.name, count: options.count},source);
      requestAnimationFrame(() => view["result-list"].scrollIntoView({block: "nearest"}));
    } catch (error) {
      view["progress-box"].hidden = true;
      throw error;
    } finally {
      setBusy(false);
    }
  }, snapshot => trackFileSave(async () => {
    saveNonce = await saveCaptionDraft(fingerprint,snapshot,options,saveNonce);
    await saveTranscriptReview(snapshot).catch(() => {});
  }), options.profile, !options.sourceCaptionSignature && typeof renderer.recheckBrowserCaption === "function"
    ? (clip, cue, controls) => renderer.recheckBrowserCaption(source, draft, clip, cue, controls)
    : undefined, {
    onSuggestHeadline: typeof renderer.suggestBrowserHeadline === "function"
      ? (snapshot, clip, controls) => renderer.suggestBrowserHeadline(snapshot, clip, controls) : undefined,
    onRetryCaptions: typeof renderer.retryBrowserCaptions === "function"
      ? (snapshot, clip, controls) => renderer.retryBrowserCaptions(source,snapshot,{clipId:clip.id,...controls}) : undefined,
  });
  pendingReview = {source, settingsKey: JSON.stringify(options), editor};
  view["progress-box"].hidden = true;
  if (!view["result-list"].childElementCount) {
    view["result-empty-text"].textContent = "제목과 자막 검토를 마치고 MP4를 만들면 여기에 표시돼요.";
  }
  editor.show();
}

function restoreDraftSettings(options, preset) {
  state.preset = preset;
  const style = options.captionStyle;
  state.accent = /^#[0-9a-f]{6}$/i.test(style.accent) ? style.accent : preset.accent;
  const values = {
    "clip-count": options.count, "duration-min": options.minDuration, "duration-max": options.maxDuration,
    "video-headline": options.headline, "audio-language": options.language, "caption-profile": options.profile,
    "caption-glossary": Array.isArray(options.glossary) ? options.glossary.join(", ") : "",
    "caption-position": style.position, "caption-font": style.font, "caption-size": style.size, "caption-style": style.style,
    "selection-strategy": options.selectionStrategy ?? "smart",
    "bgm-track": options.backgroundMusic?.track ?? "calm-keys",
    "bgm-mode": options.backgroundMusic?.mode ?? "auto",
    "bgm-volume": options.backgroundMusic?.volume ?? 18,
  };
  for (const [key, value] of Object.entries(values)) view[key].value = value ?? "";
  view["show-headline"].checked = options.showHeadline;
  if (view["headline-default-mode"]) view["headline-default-mode"].value = options.headlineMode === "manual" ||
    (!options.headlineMode && options.headline) ? "manual" : "automatic";
  if (view["portrait-auto-headline"]) view["portrait-auto-headline"].checked = Boolean(options.portraitAutoHeadline);
  if (view["asr-glossary-hint"]) view["asr-glossary-hint"].checked = options.asrGlossaryMode === "decoder";
  if (view["asr-backend"]) {
    view["asr-backend"].value = options.asrBackend || "auto";
    void showAsrDeviceNote();
  }
  view.captions.checked = options.autoCaptions;
  view["caption-highlight"].checked = style.highlight;
  view["bgm-enabled"].checked = Boolean(options.backgroundMusic?.enabled);
  stopMusicPreview();
  updateMusicOptions();
  updateCaptionStyle();
}

async function restoreSavedDraft() {
  if (state.busy || updatingSavedJob || state.sourceSrtTask || !state.source || state.sourceMode !== "file") return;
  const source = state.source;
  setError("");
  setBusy(true);
  try {
    const [renderer, {loadCaptionDraft}] = await Promise.all([
      import("./browser-render.js"), import("./caption-review.mjs"),
    ]);
    const fingerprint = await renderer.fingerprintBrowserSource(source);
    const saved = await loadCaptionDraft(fingerprint);
    const preset = presets.find(item => item.id === saved?.options?.preset);
    if (!preset) {
      setError("이 원본 파일에 저장한 검토본이 없어요.");
      return;
    }
    if (renderer.verifyBrowserSource && !await renderer.verifyBrowserSource(source,saved.draft.source)) {
      setError("이 검토본에 사용한 원본과 다른 파일이에요. 같은 원본 파일을 선택하세요.");
      return;
    }
    restoreDraftSettings(saved.options, preset);
    const draft = await renderer.restoreSourceVideoStart(source, saved.draft);
    await openCaptionDraft(source,renderer,draft,saved.options,saved.saveNonce);
  } catch {
    setError("저장된 검토본을 열지 못했어요. 원본을 확인하거나 새 자막 초안을 만들어 주세요.");
  } finally {
    setBusy(false);
  }
}

async function reviewSavedResult() {
  const job = displayedResult;
  if (!job?.editRevision || !job.reviewed || state.busy || updatingSavedJob || restoringResult) return;
  setBusy(true);
  try {
    const renderer = await import("./browser-render.js");
    const source = await loadAutoUpdateSource(renderer.browserSourceKey?.(job.editRevision.source) ?? job.editRevision.source.fingerprint);
    if (!source) throw new Error("연결한 원본을 열지 못했어요. 같은 원본 파일을 다시 선택해 주세요.");
    const draft = await renderer.restoreSourceVideoStart(source,structuredClone(job.editRevision));
    await openCaptionDraft(source,renderer,draft,savedDraftOptions(job,draft));
  } catch (error) {
    failedUpdates.add(resultAutoId(job));
    setStorageStatus(error.message || "저장된 자막을 열지 못했어요.",true);
  } finally {
    setBusy(false);
  }
}

function savedRecognitionProfile(draft) {
  const profile = draft?.settings?.profile ?? draft?.captionProfile;
  return ["precise","fast"].includes(profile) ? profile : "quality";
}

function savedDraftOptions(job,draft,profile = savedRecognitionProfile(draft)) {
  const durations = draft.clips.map(clip => clip.end - clip.start);
  return {...draft.settings,count:job.count ?? durations.length,
    minDuration:Math.max(5,Math.floor(Math.min(...durations))),maxDuration:Math.min(90,Math.ceil(Math.max(...durations))),profile};
}

async function redraftSavedResult(file) {
  const job = displayedResult;
  if (!job?.editRevision || state.busy || updatingSavedJob || restoringResult) return;
  const profile = view["result-redraft-profile"].value;
  const asrBackend = view["result-redraft-backend"]?.value || "auto";
  const isConnected = connectedJobs.some(project => project.id === resultAutoId(job));
  if (!file && !isConnected) {
    view["result-redraft-input"].click();
    setStorageStatus("이 작업에 사용한 원본 파일을 선택하세요.");
    return;
  }
  const controller = new AbortController();
  redraftController = controller;
  setBusy(true);
  setStorageStatus("같은 원본인지 확인하고 있어요.");
  try {
    const renderer = await import("./browser-render.js");
    const sourceDescriptor = job.editRevision.source;
    const source = file || await loadAutoUpdateSource(renderer.browserSourceKey?.(sourceDescriptor) ?? sourceDescriptor.fingerprint);
    controller.signal.throwIfAborted();
    if (!source) {
      connectedJobs = connectedJobs.filter(project => project.id !== resultAutoId(job));
      setStorageStatus("연결한 원본을 열지 못했어요. 새 초안 버튼을 다시 눌러 이 작업에 사용한 파일을 선택하세요.",true);
      return;
    }
    const matched = renderer.verifyBrowserSource ? await renderer.verifyBrowserSource(source,sourceDescriptor)
      : await renderer.fingerprintBrowserSource(source) === sourceDescriptor.fingerprint;
    if (!matched) {
      throw new Error("이 결과에 사용한 원본과 다른 파일이에요. 작업에 사용한 원본을 선택하세요.");
    }
    controller.signal.throwIfAborted();
    const draft = await renderer.retranscribeBrowserDraft(source,structuredClone(job.editRevision),{
      profile,asrBackend,signal:controller.signal,onProgress(stage,percent) {
        if (!controller.signal.aborted && Number.isFinite(percent)) {
          setStorageStatus(`${stages[stage] || "같은 구간의 음성을 다시 인식하고 있어요"} · ${Math.round(percent)}%`);
        }
      },
    });
    controller.signal.throwIfAborted();
    await openCaptionDraft(source,renderer,draft,{...savedDraftOptions(job,draft,profile),autoCaptions:true});
    setStorageStatus("같은 구간에 새 자막 초안을 만들었어요. 기존 MP4는 저장된 작업에서 계속 볼 수 있어요.");
  } catch (error) {
    setStorageStatus(controller.signal.aborted ? "새 초안 만들기를 취소했어요." : error.message || "새 자막 초안을 만들지 못했어요.",true);
  } finally {
    redraftController = null;
    setBusy(false);
  }
}

async function submitJob(event) {
  event.preventDefault();
  if (state.busy || (state.sourceMode === "file" && (state.sourceSrtTask || updatingSavedJob))) return;
  setError("");
  view["chat-request"].hidden = true;
  if (state.sourceMode === "youtube") {
    const input = view["youtube-url"];
    const youtubeUrl = canonicalYoutubeUrl(input.value);
    if (!youtubeUrl) {
      input.setAttribute("aria-invalid", "true");
      setError(input.value.trim() ? "YouTube 동영상의 공유 링크를 확인해 주세요." :
        "먼저 YouTube 동영상 링크를 입력해 주세요.");
      input.focus();
      return;
    }
    view["progress-box"].hidden = true;
    await copyYoutubeOriginalRequest(youtubeUrl);
    return;
  }

  const count = validCount();
  if (count === null) {
    setError("생성 개수는 0부터 20까지의 정수로 입력해 주세요.");
    view["clip-count"].focus();
    return;
  }
  if (count === 0) {
    progress("done", 100);
    showNoNewResults({ count, clips: [], selection: "skipped" });
    return;
  }

  const durationRange = readDurationRange();
  if (!durationRange) return;
  const edits = editingSettings();
  const srtFile = state.sourceSrt;
  const sourceSrt = edits.autoCaptions ? srtFile : null;
  const captionInputs = {
    ...(srtFile ? {selectionCaptions:srtFile.cues} : {}),
    ...(sourceSrt ? {captions:sourceSrt.cues} : {}),
  };
  if (srtFile) edits.glossary = [];
  if (edits.glossary.length > 20) {
    view["caption-details"].open = true;
    view["caption-glossary"].setAttribute("aria-invalid", "true");
    setError("용어 힌트는 20개까지 입력할 수 있어요.");
    view["caption-glossary"].focus();
    return;
  }
  if (!state.source) {
    setError("먼저 원본 영상을 선택해 주세요.");
    view["source-pick"].focus();
    return;
  }

  const source = state.source;
  const options = {
    preset: state.preset.id,
    count,
    ...durationRange,
    resolution: 720,
    ...edits,
    ...(sourceSrt ? {sourceCaptionSignature:sourceSrt.signature} : {}),
  };
  const settingsKey = JSON.stringify(options);
  const needsReview = options.autoCaptions || titleNeedsReview();
  if (needsReview && pendingReview?.source === source && pendingReview.settingsKey === settingsKey) {
    pendingReview.editor.show();
    return;
  }

  setBusy(true);
  if (!view["result-list"].childElementCount) showPreparing();
  progress("loading", 0);
  try {
    const renderer = await import("./browser-render.js");
    if (needsReview) {
      const draft = await renderer.prepareBrowserClips(source, {
        ...options, ...captionInputs, onProgress:progress,
      });
      if (!draft.clips.length) {
        progress("done", 100);
        showNoNewResults({count, clips: [], warnings: draft.warnings, name: source.name});
        return;
      }
      await openCaptionDraft(source, renderer, draft, options);
      return;
    }
    const result = await renderer.renderBrowserClips(source, {...options, ...captionInputs, includeRevision:true, onProgress:progress});
    progress("done", 100);
    showCompletedResult({ ...result, name: source.name, count },source);
  } catch (error) {
    const message = /dynamically imported module|module script/i.test(error.message)
      ? "영상 처리 도구를 불러오지 못했어요. 페이지를 새로 열어 다시 시도해 주세요."
      : error.message;
    showFailure(message || "영상 편집 작업을 완료하지 못했어요. 다시 시도해 주세요.");
  } finally {
    setBusy(false);
  }
}

function syncNav() {
  const locationLink = ["#results", "#samples"].includes(location.hash) ? location.hash : "#main";
  for (const link of document.querySelectorAll(".nav-link")) {
    const active = link.hash === locationLink;
    link.classList.toggle("current", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

initGallery();
initSource();
view["count-down"].addEventListener("click", () => nudgeCount(-1));
view["count-up"].addEventListener("click", () => nudgeCount(1));
view["clip-count"].addEventListener("input", () => {
  setError("");
  updateCount();
});
for (const field of durationInputs) {
  field.addEventListener("input", () => {
    if (!durationInputs.some((input) => input.hasAttribute("aria-invalid"))) return;
    for (const input of durationInputs) input.removeAttribute("aria-invalid");
    setError("");
  });
}
view["settings-form"].addEventListener("submit", submitJob);
view["restore-review"].addEventListener("click", restoreSavedDraft);
view["result-history-select"]?.addEventListener("change", event => { void restoreResult(event.target.value); });
view["result-backup"]?.addEventListener("click", prepareResultBackup);
view["result-restore"]?.addEventListener("click", () => view["result-restore-input"].click());
view["result-restore-input"]?.addEventListener("change", ({target}) => {
  const file = target.files?.[0];
  target.value = "";
  void openResultBackup(file);
});
view["result-reexport"]?.addEventListener("click", () => view["result-reexport-input"].click());
view["result-review"]?.addEventListener("click", reviewSavedResult);
view["result-redraft"]?.addEventListener("click", () => { void redraftSavedResult(); });
view["result-redraft-profile"]?.addEventListener("change", () => syncAsrDevice(view["result-redraft-backend"],view["result-redraft-profile"].value));
view["result-redraft-cancel"]?.addEventListener("click", () => redraftController?.abort());
view["result-redraft-input"]?.addEventListener("change", ({target}) => {
  const file = target.files?.[0];
  target.value = "";
  if (file) void redraftSavedResult(file);
});
view["result-reexport-input"]?.addEventListener("change", ({target}) => {
  const file = target.files?.[0];
  target.value = "";
  void reexportResult(file);
});
const autoUpdateToggle = view["result-auto-enabled"];
if (autoUpdateToggle) {
  try { autoUpdateToggle.checked = localStorage.getItem(autoUpdateKey) !== "off"; } catch { /* Use the page default. */ }
  autoUpdateToggle.addEventListener("change", () => {
    try { localStorage.setItem(autoUpdateKey,autoUpdateToggle.checked ? "on" : "off"); } catch { /* Keep the current tab preference. */ }
    autoUpdateMessage = "";
    updateHistoryAvailability();
    if (autoUpdateToggle.checked) void checkAutomaticUpdates(true);
  });
  window.addEventListener("storage", event => {
    if (event.key !== autoUpdateKey) return;
    autoUpdateToggle.checked = event.newValue !== "off";
    autoUpdateMessage = "";
    updateHistoryAvailability();
    if (autoUpdateToggle.checked) void checkAutomaticUpdates();
  });
  view["result-auto-check"].addEventListener("click", () => { void checkAutomaticUpdates(true); });
  view["caption-review"].addEventListener("close", () => { void checkAutomaticUpdates(); });
}
view.captions.addEventListener("change", updateCount);
view["asr-backend"]?.addEventListener("change",showAsrDeviceNote);
view["caption-profile"].addEventListener("change",showAsrDeviceNote);
view["bgm-enabled"].addEventListener("change", () => {
  if (!view["bgm-enabled"].checked) stopMusicPreview();
  updateMusicOptions();
});
view["bgm-track"].addEventListener("change", stopMusicPreview);
view["bgm-mode"].addEventListener("change", updateMusicOptions);
view["bgm-volume"].addEventListener("input", updateMusicOptions);
view["bgm-preview"].addEventListener("click", playMusicPreview);
updateMusicOptions();
function updateTitleSettings() {
  updateFormats();
  updateCount();
}
view["show-headline"].addEventListener("change", updateTitleSettings);
view["headline-default-mode"]?.addEventListener("change", updateTitleSettings);
view["portrait-auto-headline"]?.addEventListener("change", updateTitleSettings);
view["video-headline"].addEventListener("input", () => {
  if (view["headline-default-mode"] && view["video-headline"].value.trim()) view["headline-default-mode"].value = "manual";
  updateTitleSettings();
});
view["caption-glossary"].addEventListener("input", () => {
  if (!view["caption-glossary"].hasAttribute("aria-invalid")) return;
  view["caption-glossary"].removeAttribute("aria-invalid");
  setError("");
});
view["guide-open"].addEventListener("click", () => view.guide.showModal());
view.guide.addEventListener("click", (event) => {
  if (event.target !== view.guide) return;
  const rect = view.guide.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) view.guide.close();
});
window.addEventListener("hashchange", syncNav);
syncNav();
setSourceMode(state.sourceMode);
window.addEventListener("pageshow", refreshVisibleHistory);
window.addEventListener("focus", refreshVisibleHistory);
document.addEventListener("visibilitychange", () => {
  refreshVisibleHistory();
  void checkAutomaticUpdates();
});
// Older open tabs can finish a render without notifying this version. Read only
// lightweight summaries so those jobs appear without reloading either tab.
window.setInterval(() => {
  refreshVisibleHistory();
  void checkAutomaticUpdates();
}, 8000);
void refreshResultHistory(true, true).then(() => checkAutomaticUpdates());
