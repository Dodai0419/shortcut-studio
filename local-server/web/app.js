"use strict";

const presets = [
  {
    id: "lecture", group: "education", label: "강의·교육", name: "강의 하이라이트",
    description: "판서와 자료가 보이는 레이아웃", headline: ["복잡한 개념을", "한 문장으로 정리"],
    sample: ["오늘의 ", "핵심 공식", "이에요"], accent: "#a6f36c", fill: "#100e12",
    top: 518, height: 842, crop: "center 33%", font: "sans",
  },
  {
    id: "review", group: "product", label: "패션·리뷰", name: "제품 리뷰",
    description: "원본 비율과 제품 디테일 유지", headline: ["직접 써보니", "달랐던 세 가지"],
    sample: ["이 부분이 ", "제일 편해요", ""], accent: "#8bddfa", fill: "#231919",
    top: 536, height: 824, crop: "center 30%", blur: true, font: "sans",
  },
  {
    id: "sports", group: "action", label: "스포츠", name: "스포츠 분석",
    description: "와이드 샷과 핵심 수치 강조", headline: ["승부를 가른", "마지막 한 번의 샷"],
    sample: ["포인트는 ", "거리에", " 있어요"], accent: "#ffd548", fill: "#081c39",
    top: 518, height: 842, crop: "center 13%", font: "sans",
  },
  {
    id: "creator", group: "talk", label: "크리에이터", name: "크리에이터 토크",
    description: "화자를 화면 가득 담는 세로 컷",
    sample: ["성장에는 ", "순서가", " 있어요"], accent: "#58e3d2", fill: "#191826",
    top: 0, height: 1920, crop: "52% center", font: "sans", full: true,
  },
  {
    id: "interview", group: "talk", label: "인터뷰", name: "인터뷰 한 컷",
    description: "인물 중심 구도와 차분한 명조",
    sample: ["제게는 ", "전환점", "이었어요"], accent: "#ffd0ab", fill: "#241e20",
    top: 0, height: 1920, crop: "46% center", font: "serif", full: true,
  },
  {
    id: "gaming", group: "action", label: "게임·콘텐츠", name: "게임 하이라이트",
    description: "게임 화면과 UI가 보이는 와이드 컷", headline: ["마지막 10초에", "이렇게 뒤집었다"],
    sample: ["지금이 ", "타이밍", "이에요"], accent: "#bba1ff", fill: "#151023",
    top: 518, height: 842, crop: "center 49%", font: "sans",
  },
  {
    id: "brand", group: "product", label: "브랜드", name: "브랜드 스토리",
    description: "원본과 어울리는 블러 배경", headline: ["매일 손이 가는", "작은 이유"],
    sample: ["자세히 보면 ", "디테일", "이 보여요"], accent: "#ff9f84", fill: "#2c1b1e",
    top: 526, height: 834, crop: "center 52%", blur: true, font: "sans",
  },
];

const colors = [
  ["#ffffff", "흰색"], ["#a6f36c", "연두"], ["#8bddfa", "하늘색"], ["#ffd548", "노랑"],
  ["#58e3d2", "민트"], ["#ffd0ab", "살구"], ["#bba1ff", "라벤더"], ["#ff9f84", "코랄"],
];
const captionHeights = { upper: 538, center: 1037, lower: 1440 };
const previewWidth = 1080;
const previewHeight = 1920;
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
  uploading: "원본 전송 중",
  requesting: "YouTube 작업 요청 중",
  download: "YouTube 원본 가져오는 중",
  downloading: "YouTube 원본 가져오는 중",
  queued: "작업 대기 중",
  probe: "원본 영상 확인 중",
  analyzing: "원본 영상 확인 중",
  transcribe: "음성 인식 중",
  transcribing: "음성 인식 중",
  suggesting: "이름과 용어 다시 듣는 중",
  select: "쇼츠 구간 선택 중",
  render: "세로 영상 및 자막 편집 중",
  rendering: "세로 영상 및 자막 편집 중",
  review: "자막 검수 준비 완료",
  done: "편집 완료",
};
const maxBytes = 2 * 1024 ** 3;
const maxCount = 20;
const supportedFileName = /\.(mp4|mov|m4v|mkv|webm|avi)$/i;
const recentJobKey = "shortcut.recentJob";
let manualCueSequence = 0;
const byId = (id) => document.getElementById(id);
const view = Object.fromEntries([
  "format-list", "format-filters", "selected-format", "settings-form", "job-fields", "source-input",
  "source-tabs", "source-tab-file", "source-tab-youtube", "source-panel-file", "source-panel-youtube", "youtube-url",
  "source-drop", "source-pick", "source-remove", "sample-pick", "picked-file", "picked-name",
  "picked-size", "clip-count", "count-down", "count-up", "captions", "caption-options", "caption-details",
  "duration-min", "duration-max",
  "bgm-enabled", "bgm-controls", "bgm-track", "bgm-mode", "bgm-volume", "bgm-volume-value",
  "source-options",
  "caption-swatches", "caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight",
  "audio-language", "caption-reset", "caption-fit-status", "video-headline", "form-error", "generate", "generate-label",
  "video-headline-mode",
  "headline-provider-option", "headline-provider", "review-headline-local",
  "asr-profile", "caption-glossary", "select-korean-model",
  "progress-box", "progress-stage", "progress-percent", "progress-bar", "view-results", "results-badge",
  "cancel-transcript",
  "results-count", "results-description", "download-all", "result-notice", "result-empty",
  "result-empty-text", "result-list", "guide", "guide-open",
  "caption-review", "review-title", "review-clip", "review-video", "review-time", "review-seek", "review-preview", "review-waveform",
  "review-rate",
  "review-headline", "review-import", "review-export", "review-cues", "review-add", "review-approved",
  "review-headline-regenerate", "review-headline-hide", "review-headline-evidence", "review-headline-status",
  "review-transcript", "review-transcript-retry", "review-transcript-status",
  "review-approval-label", "review-status", "review-error", "review-render",
].map((id) => [id, byId(id)]));
const durationInputs = [view["duration-min"], view["duration-max"]];

const state = {
  preset: presets[0],
  filter: "all",
  sourceMode: "youtube",
  source: null,
  fileAspect: null,
  youtubeAspect: null,
  stopMeasuringFile: null,
  sampleController: null,
  accent: presets[0].accent,
  busy: false,
  localHeadlineProvider: false,
  transcriptTask: null,
  review: null,
  koreanQualityModel: false,
  wordAlignment: false,
};
const wordAlignment = WordAlignmentReview.setup({getReview: () => state.review, getClip: currentReviewClip,
  available: () => state.wordAlignment, isBusy: () => state.busy, refresh: updateReview});
const formatButtons = new Map();
const swatchButtons = new Map();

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

  const poster = element("span", `poster ${preset.id}${preset.full ? " legend-dark" : ""}`);
  poster.setAttribute("aria-hidden", "true");
  poster.style.setProperty("--poster-image", `url("/assets/${preset.id}.webp")`);
  poster.style.setProperty("--poster-base", preset.fill);
  poster.style.setProperty("--image-position", preset.crop);
  poster.style.setProperty("--back-opacity", preset.blur ? ".9" : "0");
  poster.append(
    element("span", "poster-back"), element("span", "poster-media"), element("span", "poster-gradient"),
    element("span", "poster-category", preset.label), element("span", "poster-check", "✓"),
  );

  if (preset.headline) {
    const headline = element("span", "poster-headline");
    headline.append(...preset.headline.map((line) => element("span", "", line)));
    poster.append(headline);
  }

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
  const localAspect = state.sourceMode === "file" ? state.fileAspect : null;
  const remoteAspect = state.sourceMode === "youtube" && state.youtubeAspect?.url === canonicalYoutubeUrl(view["youtube-url"].value)
    ? state.youtubeAspect.aspect : null;
  const aspect = localAspect || remoteAspect || defaultSourceAspect;

  for (const preset of presets) {
    const button = formatButtons.get(preset.id);
    const selected = preset === state.preset;
    const visible = state.filter === "all" || state.filter === preset.group;
    button.hidden = !visible;
    button.tabIndex = selected && visible ? 0 : -1;
    button.setAttribute("aria-checked", String(selected));
    if (visible && !firstVisible) firstVisible = button;
    selectedVisible ||= selected && visible;

    const accent = selected ? state.accent : preset.accent;
    const position = selected ? view["caption-position"].value : captionRecommendations[preset.id].position || "auto";
    const font = selected ? view["caption-font"].value : preset.font;
    const size = selected ? view["caption-size"].value : "medium";
    const highlight = !selected || view["caption-highlight"].checked;
    const poster = button.querySelector(".poster");
    const hideTitle = selected && view["video-headline-mode"].value === "disabled";
    const title = poster.querySelector(".poster-headline");
    if (title) title.hidden = hideTitle;
    poster.style.setProperty("--poster-accent", accent);
    poster.style.setProperty("--caption-highlight", highlight ? accent : "currentColor");
    const top = preset.full || !hideTitle ? preset.top : preset.top - 120;
    const boxHeight = preset.height + preset.top - top;
    const mediaHeight = preset.full ? previewHeight : Math.min(boxHeight, previewWidth / aspect);
    const mediaSide = preset.full ? 0 : Math.max(0, previewWidth - mediaHeight * aspect) / 2;
    const autoY = preset.full ? 1240 : Math.round(Math.min(1330, top + mediaHeight + 56));
    poster.style.setProperty("--media-top", `${100 * top / previewHeight}%`);
    poster.style.setProperty("--media-bottom", `${100 * (previewHeight - top - mediaHeight) / previewHeight}%`);
    poster.style.setProperty("--media-side", `${100 * mediaSide / previewWidth}%`);
    poster.style.setProperty("--panel-bottom", `${100 * (previewHeight - preset.top - preset.height) / previewHeight}%`);
    poster.style.setProperty("--caption-y", `${100 * (captionHeights[position] || autoY) / previewHeight}%`);
    poster.classList.toggle("boxed-captions", selected && view["caption-style"].value === "boxed");
    poster.style.setProperty("--caption-font", captionFonts[font]);
    poster.style.setProperty("--caption-font-size", captionSizes[size]);
    poster.querySelector(".poster-captions").hidden = selected && !view.captions.checked;
  }

  if (firstVisible && !selectedVisible) firstVisible.tabIndex = 0;
  view["selected-format"].textContent = state.preset.name;
}

function selectPreset(preset) {
  if (state.busy || preset === state.preset) return;
  state.preset = preset;
  resetCaptionStyle();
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

function updateSource() {
  const source = state.source;
  view["picked-file"].hidden = !source;
  view["source-pick"].hidden = Boolean(source);
  view["source-drop"].classList.toggle("has-file", Boolean(source));
  if (source) {
    view["picked-name"].textContent = source.name;
    view["picked-name"].title = source.name;
    view["picked-size"].textContent = humanBytes(source.size);
  }
  updateFormats();
}

function measureFileAspect(file) {
  state.stopMeasuringFile?.();
  state.fileAspect = null;
  if (!file) return;
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  const timer = window.setTimeout(dispose, 8000);
  function dispose() {
    window.clearTimeout(timer);
    video.onloadedmetadata = video.onerror = null;
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
    state.stopMeasuringFile = null;
  }
  state.stopMeasuringFile = dispose;
  video.preload = "metadata";
  video.onloadedmetadata = () => {
    if (state.source === file && video.videoWidth > 0 && video.videoHeight > 0) {
      state.fileAspect = video.videoWidth / video.videoHeight;
      updateFormats();
    }
    dispose();
  };
  video.onerror = dispose;
  video.src = url;
}

function recordYoutubeAspect(url, aspect) {
  if (typeof url !== "string" || !Number.isFinite(aspect) || aspect <= 0) return;
  state.youtubeAspect = {url, aspect};
  updateFormats();
}

function setSource(file) {
  if (state.busy || !file) return;
  if (!supportedFileName.test(file.name)) {
    setError("MP4, MOV, M4V, MKV, WebM 또는 AVI 영상을 선택해 주세요.");
    return;
  }
  if (file.size < 12 || file.size > maxBytes) {
    setError(file.size < 12 ? "영상 파일이 비어 있습니다. 다른 파일을 선택해 주세요." :
      "최대 2 GB 크기의 영상을 선택해 주세요.");
    return;
  }
  if (state.sampleController) state.sampleController.abort();
  state.source = file;
  measureFileAspect(file);
  updateSource();
  setError("");
}

function setSourceMode(mode) {
  if (mode === state.sourceMode) return;
  state.sourceMode = mode;
  for (const source of ["file", "youtube"]) {
    const active = source === mode;
    const tab = view[`source-tab-${source}`];
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute("aria-selected", String(active));
    view[`source-panel-${source}`].hidden = !active;
  }
  if (mode !== "file") state.sampleController?.abort();
  updateFormats();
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
    setError("");
    if (state.youtubeAspect) updateFormats();
  });

  view["source-pick"].addEventListener("click", () => view["source-input"].click());
  view["source-input"].addEventListener("change", () => {
    setSource(view["source-input"].files[0]);
    view["source-input"].value = "";
    if (state.source) view["source-remove"].focus();
  });
  view["source-remove"].addEventListener("click", () => {
    state.source = null;
    measureFileAspect(null);
    updateSource();
    setError("");
    view["source-pick"].focus();
  });
  view["sample-pick"].addEventListener("click", loadSample);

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
  const count = validCount();
  view["count-down"].disabled = count === 0;
  view["count-up"].disabled = count === maxCount;
  view["generate-label"].textContent = state.busy ? "쇼츠 생성 중" :
    count === null ? "쇼츠 만들기" : count > 0 && view.captions.checked ? `쇼츠 ${count}개 자막 초안 만들기` :
    count > 0 && useLocalHeadline() ? `쇼츠 ${count}개 제목 초안 만들기` : `쇼츠 ${count}개 만들기`;
}

function updateBackgroundMusic() {
  view["bgm-controls"].hidden = !view["bgm-enabled"].checked;
  view["bgm-volume-value"].value = `${view["bgm-volume"].value}%`;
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
  view.generate.disabled = busy;
  for (const button of formatButtons.values()) button.disabled = busy;
  updateCount();
  updateReview();
}

function progress(stage, percent) {
  const value = Math.max(0, Math.min(100, Math.round(percent || 0)));
  const label = stages[stage] || "쇼츠 편집 중";
  view["cancel-transcript"].hidden = !state.transcriptTask || !["transcribe", "transcribing"].includes(stage);
  view["progress-box"].hidden = false;
  if (view["progress-stage"].textContent !== label) view["progress-stage"].textContent = label;
  if (view["progress-bar"].value !== value) {
    view["progress-percent"].textContent = `${value}%`;
    view["progress-bar"].value = value;
  }
}

function uploadJob(query, file) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `/api/jobs?${query}`);
    const glossary = view["caption-glossary"].value.trim();
    if (glossary) request.setRequestHeader("X-Framecut-Glossary", encodeURIComponent(glossary));
    request.responseType = "json";
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) progress("uploading", event.loaded / event.total * 100);
    });
    request.addEventListener("load", () => {
      const result = request.response;
      if (request.status >= 200 && request.status < 300 && result?.id) resolve(result);
      else reject(new Error(result?.error || "작업을 시작하지 못했어요. 다시 시도해 주세요."));
    });
    request.addEventListener("error", () => reject(new Error("영상 전송 중 연결이 끊겼어요. 다시 시도해 주세요.")));
    request.send(file);
  });
}

async function startYoutubeJob(query, url) {
  let response;
  try {
    const glossary = view["caption-glossary"].value.trim();
    const headers = { "Content-Type": "application/json" };
    if (glossary) headers["X-Framecut-Glossary"] = encodeURIComponent(glossary);
    response = await fetch(`/api/jobs/youtube?${query}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ url }),
    });
  } catch {
    throw new Error("YouTube 작업을 요청하는 중 연결이 끊겼어요. 다시 시도해 주세요.");
  }
  const job = await response.json().catch(() => null);
  if (!response.ok || !job?.id) {
    throw new Error(job?.error || "YouTube 영상 작업을 시작하지 못했어요. 다시 시도해 주세요.");
  }
  return job;
}

function rememberJob(id) {
  try { localStorage.setItem(recentJobKey, id); } catch { /* Private browser storage may be unavailable. */ }
}

function clearRememberedJob() {
  try { localStorage.removeItem(recentJobKey); } catch { /* Ignore unavailable storage. */ }
}

function recentJob() {
  try { return localStorage.getItem(recentJobKey); } catch { return null; }
}

function fileUrl(jobId, filename) {
  return `/api/jobs/${encodeURIComponent(jobId)}/files/${encodeURIComponent(filename)}`;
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

function reviewUrl(jobId, action = "review") {
  return `/api/jobs/${encodeURIComponent(jobId)}/${action}`;
}

function currentReviewClip() {
  return state.review?.clips[Number(view["review-clip"].value)];
}

function reviewError(message = "") {
  view["review-error"].textContent = message;
  view["review-error"].hidden = !message;
}

function updateKoreanModelChoice() {
  const korean = view["audio-language"].value === "ko";
  const quality = view["asr-profile"].querySelector('option[value="quality"]');
  quality.textContent = state.koreanQualityModel && korean ? "고정밀 · 한국어 전용" : "고정밀";
  view["select-korean-model"].hidden = !state.koreanQualityModel || (korean && view["asr-profile"].value === "quality");
}

function reviewClipPayload(clip) {
  const { id, title, cues, reviewed, headlineState, headlineRefresh, headlineCueKey } = clip;
  return { id, title, reviewed, allow_empty: reviewed && cues.length === 0,
    cues: cues.map(({ id, start, end, text }) => ({ id, start, end, text })),
    ...(headlineState ? {headlineMode:headlineState.mode, headlineState, headlineRefresh, headlineCueKey,
      headlineProposalId:headlineState.proposalId} : {}),
  };
}

function reviewPayload() {
  return { revision: state.review.revision, clips: state.review.clips.map(reviewClipPayload),
    ...(state.review.alignment ? {alignment: state.review.alignment} : {}) };
}

function cueKey(clip) {
  return JSON.stringify(clip.cues.map(({id,start,end,text}) => [id,start.toFixed(3),end.toFixed(3),text.trim().replace(/\s+/gu," ")]));
}

function headlineIsStale(clip) {
  return clip.headlineState?.mode === "automatic" && clip.headlineCueKey !== cueKey(clip);
}

function updateReviewHeadline(clip) {
  const headline = clip.headlineState;
  const stale = headlineIsStale(clip);
  const evidence = headline?.evidence;
  const reasons = {"no-audio":"음성 트랙이 없어 자동 제목을 만들지 못했어요.", "asr-unavailable":"음성 인식을 실행하지 못했어요.",
    "no-speech":"제목에 쓸 대사를 찾지 못했어요.", "no-substantive-candidate":"핵심 내용을 담은 제목을 찾지 못했어요.",
    "too-long":"의미를 지키며 두 줄에 담을 제목을 찾지 못했어요.", "semantic-risk":"정정이나 조건이 있어 자동 제목을 보류했어요.",
    "source-boundary-cut":"제목 근거가 클립 경계에서 잘렸어요.", "user-cleared":"제목을 표시하지 않아요.",
    "disabled-by-user":"제목을 표시하지 않아요."};
  const provider = {accepted:"로컬 모델 제안 · 근거 대사와 대조했어요.", unavailable:"로컬 모델을 사용할 수 없어 기본 자동 제목을 사용했어요.",
    "timed-out":"로컬 모델 응답 시간 초과 · 원문 제목을 유지했어요.", invalid:"원문과 다른 제안을 제외했어요.",
    "remote-blocked":"원격 모델이 연결돼 있어 기본 자동 제목을 사용했어요.",
    declined:"로컬 모델이 제안을 보류했어요.", "no-safe-evidence":"로컬 모델에 보낼 적절한 근거 문장이 없어요.",
    "budget-exhausted":"이번 작업의 로컬 제안 한도에 도달했어요.", busy:"다른 로컬 제목 제안이 진행 중이에요."};
  const titleStatus = stale ? "자막이 바뀌었어요. 제목을 다시 제안하거나 직접 정해 주세요."
    : reasons[headline?.reasonCode] || (evidence ? `근거 · 원본 ${formatTime(evidence.sourceStart)}–${formatTime(evidence.sourceEnd)} · ${evidence.text}`
      : headline?.mode === "manual" ? "직접 입력한 제목" : "");
  view["review-headline-status"].textContent = [titleStatus, !stale && provider[headline?.provider?.status]].filter(Boolean).join(" ");
  view["review-headline-evidence"].hidden = !evidence || stale;
  view["review-headline-regenerate"].hidden = !headline;
  const busy = !reviewClipIsValid(clip) || state.busy || state.review?.headlinePending;
  view["review-headline-regenerate"].disabled = busy;
  view["review-headline-local"].hidden = !headline || !state.localHeadlineProvider;
  view["review-headline-local"].disabled = busy;
  view["review-headline-hide"].hidden = !headline;
}

function saveReview() {
  if (!state.review) return false;
  try {
    sessionStorage.setItem(`shortcut.review.${state.review.id}`, JSON.stringify(reviewPayload()));
    return true;
  } catch { return false; }
}

function reviewClipIsValid(clip) {
  let previous = 0;
  for (const cue of clip.cues) {
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < previous - 0.0001 ||
        cue.end - cue.start < 0.033 - 0.0001 || cue.end > clip.end - clip.start + 0.001 ||
        !cue.text.trim() || cue.text.length > 240 || cue.text.trim().split(/\r?\n/).length > 2) return false;
    previous = cue.end;
  }
  return true;
}

function updateReview() {
  const clip = currentReviewClip();
  if (!clip) return;
  const approvedCount = state.review.clips.filter((item) => item.reviewed && reviewClipIsValid(item) && !headlineIsStale(item)).length;
  const saved = saveReview();
  view["review-approved"].checked = clip.reviewed;
  view["review-approved"].disabled = !reviewClipIsValid(clip) || headlineIsStale(clip);
  view["review-approval-label"].textContent = !state.review.captionsEnabled ? "이 쇼츠의 제목을 확인했어요" :
    clip.cues.length ? "이 쇼츠의 제목과 자막을 확인했어요" : "이 쇼츠를 자막 없이 내보낼게요";
  view["review-render"].disabled = approvedCount !== state.review.clips.length || state.busy || state.review.headlinePending || wordAlignment.busy();
  view["review-status"].textContent = `${approvedCount}/${state.review.clips.length}개 검수 완료${saved ? " · 이 탭에 임시 저장됨" : ""}`;
  updateReviewHeadline(clip);
  wordAlignment.update();
}

function editReviewClip(clip, captionsChanged = true) {
  clip.reviewed = false;
  if (captionsChanged) wordAlignment.forget(clip);
  reviewError(reviewClipIsValid(clip) ? "" : "자막 시간을 겹치지 않게 정하고 문구는 한 줄 또는 두 줄로 입력해 주세요.");
  updateReview();
  showReviewTime();
}

function showReviewTime() {
  const clip = currentReviewClip();
  const video = view["review-video"];
  if (!clip) return;
  const current = Math.max(0, Math.min(clip.end - clip.start, video.currentTime - clip.start));
  view["review-seek"].value = current.toFixed(2);
  view["review-time"].textContent = `${current.toFixed(2)}초 · 원본 ${formatTime(clip.start + current)}`;
  const active = clip.cues.find((cue) => cue.start <= current && current < cue.end);
  view["review-preview"].textContent = active ? active.text : "";
  for (const row of view["review-cues"].children) row.dataset.playing = String(row.dataset.id === active?.id);
  const canvas = view["review-waveform"];
  canvas.hidden = !clip.waveform?.length;
  if (!canvas.hidden) {
    const context = canvas.getContext("2d");
    if (!context) return;
    const step = canvas.width / clip.waveform.length;
    const position = current / (clip.end - clip.start) * canvas.width;
    context.clearRect(0, 0, canvas.width, canvas.height);
    clip.waveform.forEach((peak, index) => {
      const height = Math.max(1, peak * (canvas.height - 5));
      context.fillStyle = index * step <= position ? "#c6aeff" : "#6d5886";
      context.fillRect(index * step, (canvas.height - height) / 2, Math.max(1, step - 1), height);
    });
  }
}

async function listenReviewRange(clip, start, end) {
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < clip.start || end <= start || end > clip.end) {
    reviewError("구간 시간을 확인해 주세요.");
    return;
  }
  const video = view["review-video"];
  state.review.stop = end;
  try {
    video.currentTime = start;
    await video.play();
  } catch { reviewError("이 브라우저에서 원본 영상을 재생할 수 없어요."); }
}

function renderReviewCues(clip) {
  const reviewLabels = {
    short_duration: "표시 시간이 짧아요", estimated_timing: "추정한 시간", overlapping_timing: "발화 시간이 겹쳐요",
    low_confidence: "발화 다시 듣기", number_or_unit: "숫자·단위", proper_term: "고유 용어", glossary_term: "사용자 용어",
    possible_glossary_mismatch: "사용자 용어와 발음이 비슷해요", possible_nonspeech: "배경음 확인", possible_repetition: "반복 문구",
  };
  const rows = clip.cues.map((cue, index) => {
    const row = element("div", "review-cue");
    row.dataset.id = cue.id;
    const caption = element("textarea");
    caption.setAttribute("aria-label", `${index + 1}번 자막 문구`);
    caption.rows = 2;
    caption.maxLength = 240;
    caption.value = cue.text;
    caption.addEventListener("input", () => { cue.text = caption.value; editReviewClip(clip); });
    row.append(caption);
    if (cue.originalText) {
      const details = element("details");
      details.hidden = cue.originalText === cue.text;
      const spaced = cue.corrections?.some(({ kind, status }) => kind === "spacing" && status === "applied");
      details.append(element("summary", "", spaced ? "띄어쓰기 정리 전" : "처음 나온 자막"), element("p", "", cue.originalText));
      row.append(details);
      caption.addEventListener("input", () => { details.hidden = cue.originalText === caption.value; });
    }
    const flags = (cue.flags || []).map((flag) => reviewLabels[flag]).filter(Boolean);
    if (flags.length) row.append(element("p", "input-note review-flag", `확인 필요 · ${flags.join(", ")}`));
    for (const suggestion of cue.suggestions || []) {
      const note = element("div", "review-suggestion");
      note.append(element("p", "", `기존 “${suggestion.original}” / 확인 후보 “${suggestion.suggested_text}”`));
      const listen = element("button", "secondary-button", "용어 원음 듣기");
      listen.type = "button";
      listen.addEventListener("click", () => listenReviewRange(clip, suggestion.evidence.window_start,
                                                               suggestion.evidence.window_end));
      note.append(listen);
      row.append(note);
    }
    const refreshContextSuggestions = [];
    for (const correction of cue.corrections || []) {
      const contextual = correction.kind === "context";
      if ((!contextual && correction.kind !== "standard_spelling") || correction.status !== "unreviewed") continue;
      const note = element("div", "review-suggestion");
      const candidate = element("p", "", `${contextual ? "문맥" : "표기"} 후보 “${correction.suggested_text}”`);
      const apply = element("button", "secondary-button", contextual ? "문맥 후보 반영" : "표기 반영");
      apply.type = "button";
      apply.setAttribute("aria-label", `${index + 1}번 자막 ${contextual ? "문맥 후보" : "표기"} 반영`);
      const canApply = () => caption.value === correction.original && (!contextual ||
        (cue.start === correction.cue_start && cue.end === correction.cue_end));
      const syncCandidate = () => { apply.disabled = !canApply(); };
      apply.addEventListener("click", () => {
        if (!canApply()) return;
        caption.value = correction.suggested_text;
        caption.dispatchEvent(new Event("input"));
        caption.focus();
      });
      caption.addEventListener("input", syncCandidate);
      if (contextual) refreshContextSuggestions.push(syncCandidate);
      syncCandidate();
      note.append(candidate, apply);
      if (contextual) {
        const evidence = element("p", "input-note", "앞뒤 문맥과 자모가 비슷한 표현을 비교했어요. 원음을 확인하세요.");
        const listenContext = element("button", "secondary-button", "문맥 원음 듣기");
        listenContext.type = "button";
        listenContext.addEventListener("click", () => listenReviewRange(clip,clip.start + correction.start,clip.start + correction.end));
        note.append(evidence,listenContext);
      }
      row.append(note);
    }
    const controls = element("div", "review-cue-controls");
    for (const [field, label] of [["start", "시작 (초)"], ["end", "끝 (초)"]]) {
      const container = element("label", "", label);
      const input = element("input");
      input.type = "number";
      input.min = 0;
      input.max = (clip.end - clip.start).toFixed(3);
      input.step = 0.001;
      input.value = Number.isFinite(cue[field]) ? cue[field].toFixed(3) : "";
      input.setAttribute("aria-label", `${index + 1}번 자막 ${label}`);
      input.addEventListener("input", () => {
        cue[field] = input.valueAsNumber;
        refreshContextSuggestions.forEach(refresh => refresh());
        editReviewClip(clip);
      });
      container.append(input);
      controls.append(container);
    }
    const listen = element("button", "secondary-button", "구간 듣기");
    listen.type = "button";
    listen.addEventListener("click", () => {
      if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start) {
        reviewError("구간 시간을 확인해 주세요.");
        return;
      }
      listenReviewRange(clip, Math.max(clip.start, clip.start + cue.start - 0.15),
                              Math.min(clip.end, clip.start + cue.end + 0.15));
    });
    const remove = element("button", "secondary-button", "삭제");
    remove.type = "button";
    remove.setAttribute("aria-label", `${index + 1}번 자막 삭제`);
    remove.addEventListener("click", () => {
      clip.cues.splice(index, 1);
      renderReviewCues(clip);
      editReviewClip(clip);
      (view["review-cues"].children[index]?.querySelector("textarea") || view["review-add"]).focus();
    });
    controls.append(listen, remove);
    row.append(controls);
    return row;
  });
  view["review-cues"].replaceChildren(...rows);
}

function selectReviewClip() {
  const clip = currentReviewClip();
  if (!clip) return;
  const video = view["review-video"];
  video.pause();
  state.review.stop = null;
  if (video.readyState) video.currentTime = clip.start;
  view["review-seek"].max = (clip.end - clip.start).toFixed(3);
  view["review-headline"].value = clip.headlineState?.text ?? clip.title;
  renderReviewCues(clip);
  reviewError(reviewClipIsValid(clip) ? "" : "이 쇼츠의 자막 시간을 확인해 주세요.");
  showReviewTime();
  updateReview();
}

function closeReview() {
  if (!state.review) return;
  const video = view["review-video"];
  video.pause();
  video.removeAttribute("src");
  video.load();
  state.review = null;
  view["caption-review"].hidden = true;
}

async function showReview(job) {
  const response = await fetch(reviewUrl(job.id), { cache: "no-store" });
  const draft = await response.json().catch(() => null);
  if (!response.ok || !draft?.clips?.length) throw new Error(draft?.error || "자막 초안을 열지 못했어요.");
  closeReview();
  state.review = { id: job.id, revision: draft.revision, clips: draft.clips, stop: null, sourceUrl: job.source_url,
    transcript:draft.transcript, captionsEnabled:draft.captionsEnabled !== false };
  for (const clip of draft.clips) {
    if (clip.headlineState) {
      clip.title = clip.headlineState.text;
      clip.headlineCueKey = cueKey(clip);
    }
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(`shortcut.review.${job.id}`));
    if (saved?.revision === draft.revision) {
      state.review.alignment = saved.alignment;
      for (const [index, clip] of draft.clips.entries()) {
        const edits = saved.clips?.[index];
        if (edits?.id !== clip.id) continue;
        clip.title = edits.title;
        clip.reviewed = edits.reviewed;
        if (clip.headlineState && edits.headlineState) {
          clip.headlineState = edits.headlineState;
          clip.headlineRefresh = edits.headlineRefresh;
          clip.headlineCueKey = edits.headlineCueKey ?? clip.headlineCueKey;
        }
        const byId = new Map(clip.cues.map((cue) => [cue.id, cue]));
        clip.cues = edits.cues.map((cue) => ({ ...byId.get(cue.id), ...cue }));
      }
    }
  } catch { /* Keep the server draft when session storage is unavailable. */ }
  view["review-clip"].replaceChildren(...draft.clips.map(({ title }, index) => {
    const option = element("option", "", `${index + 1}. ${title || "쇼츠"}`);
    option.value = String(index);
    return option;
  }));
  view["caption-review"].hidden = false;
  view["result-empty"].hidden = true;
  view["review-title"].textContent = state.review.captionsEnabled ? "제목과 자막 검수" : "제목 검수";
  view["review-render"].textContent = state.review.captionsEnabled ? "검수한 제목과 자막으로 쇼츠 만들기" : "검수한 제목으로 쇼츠 만들기";
  view["results-description"].textContent = state.review.captionsEnabled ? "원음을 들으며 제목, 자막 문구와 시간을 확인해 주세요."
    : "원음을 들으며 제목과 근거 대사를 확인해 주세요. 쇼츠는 자막 없이 저장돼요.";
  view["result-notice"].textContent = draft.warnings.join("\n");
  view["result-notice"].hidden = !draft.warnings.length;
  view["review-video"].src = reviewUrl(job.id, "source");
  const partial = ["partial", "interrupted", "cancelled", "failed"].includes(draft.transcript?.status);
  view["review-transcript"].hidden = !draft.transcript;
  view["review-transcript-retry"].hidden = !partial;
  view["review-transcript-retry"].disabled = false;
  const models = (draft.transcript?.models || []).map(parts => parts.filter(Boolean).join(" · ")).filter(Boolean);
  view["review-transcript-status"].textContent = draft.transcript
    ? [`전사 ${draft.transcript.completedWindows || 0}/${draft.transcript.totalWindows || 0}구간 완료`, ...models].join(" · ") : "";
  selectReviewClip();
  if (draft.error) reviewError(draft.error);
  progress("review", 100);
  view["review-title"].focus();
}

function srtTime(time) {
  const duration = Math.round(time * 1000);
  const units = [Math.floor(duration / 3600000), Math.floor(duration / 60000) % 60, Math.floor(duration / 1000) % 60];
  return `${units.map((unit) => String(unit).padStart(2, "0")).join(":")},${String(duration % 1000).padStart(3, "0")}`;
}

function readSrtTime(value) {
  const fields = value.match(/^(\d{2,}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!fields || Number(fields[2]) > 59 || Number(fields[3]) > 59) throw new Error("SRT 자막의 시간을 확인해 주세요.");
  return Number(fields[1]) * 3600 + Number(fields[2]) * 60 + Number(fields[3]) + Number(fields[4]) / 1000;
}

function newReviewCue(start, end, text = "") {
  return { id: `manual-${Date.now()}-${++manualCueSequence}`, start, end, text, timing: "manual" };
}

async function importReviewSrt(event) {
  const file = event.target.files[0];
  const clip = currentReviewClip();
  event.target.value = "";
  if (!file || !clip) return;
  try {
    if (file.size > 1024 * 1024) throw new Error("SRT 파일은 1MB 이하만 불러올 수 있어요.");
    const content = (await file.text()).replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").trim();
    const cues = content.split(/\n\s*\n/).map((chunk) => {
      const lines = chunk.split("\n");
      if (/^\d+$/.test(lines[0])) lines.shift();
      const times = (lines.shift() || "").match(/^(\S+)\s+-->\s+(\S+)/);
      if (!times) throw new Error("SRT 자막의 시간을 확인해 주세요.");
      return newReviewCue(readSrtTime(times[1]), readSrtTime(times[2]), lines.join("\n").trim());
    });
    if (currentReviewClip() !== clip) return;
    if (cues.length > 500 || !reviewClipIsValid({ ...clip, cues })) {
      throw new Error("SRT의 자막 범위, 겹치는 시간, 줄 수를 확인해 주세요. 이 쇼츠의 시작 시간은 0초입니다.");
    }
    clip.cues = cues;
    renderReviewCues(clip);
    editReviewClip(clip);
  } catch (error) { reviewError(error.message); }
}

async function approveReview() {
  if (!state.review || state.busy || view["review-render"].disabled) return;
  reviewError();
  setBusy(true);
  try {
    const response = await fetch(reviewUrl(state.review.id), { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewPayload()) });
    const job = await response.json().catch(() => null);
    if (!response.ok || !job?.id) throw new Error(job?.error || "자막 승인을 저장하지 못했어요.");
    closeReview();
    showPreparing();
    await followJob(job);
  } catch (error) {
    if (state.review) reviewError(error.message);
    else showFailure(error.message);
  } finally { setBusy(false); updateReview(); }
}

function resultCard(jobId, clip, index) {
  const title = clip.title || `쇼츠 ${index + 1}`;
  const card = element("article", "result-card");
  const video = element("video");
  video.setAttribute("aria-label", title);
  video.preload = "none";
  video.controls = true;
  video.playsInline = true;
  video.src = fileUrl(jobId, clip.filename);
  if (clip.thumbnail) video.poster = fileUrl(jobId, clip.thumbnail);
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
  const links = element("div", "result-actions");
  links.append(makeDownload("MP4 다운로드", `${video.src}?download=1`, clip.filename));
  if (clip.subtitle) links.append(makeDownload("자막 SRT", `${fileUrl(jobId, clip.subtitle)}?download=1`, clip.subtitle));
  info.append(links);
  card.append(video, info);
  return card;
}

function showResults(job) {
  closeReview();
  const clips = (job.clips || []).filter((clip) => clip.filename);
  view["result-list"].replaceChildren(...clips.map((clip, index) => resultCard(job.id, clip, index)));
  view["result-empty"].hidden = clips.length > 0;
  view["result-empty-text"].textContent = job.count === 0 || job.selection === "skipped" ?
    "0개를 선택해 영상을 생성하지 않았어요." : "생성된 쇼츠가 없어요.";
  view["results-count"].textContent = clips.length ? `${clips.length}개` : "";
  view["results-badge"].hidden = clips.length === 0;
  view["results-badge"].textContent = String(clips.length);
  view["download-all"].hidden = clips.length === 0;
  view["download-all"].href = `/api/jobs/${encodeURIComponent(job.id)}/download`;
  view["download-all"].download = "쇼트컷-쇼츠.zip";
  const warnings = (job.warnings || []).filter((warning) => typeof warning === "string");
  view["result-notice"].hidden = warnings.length === 0;
  view["result-notice"].textContent = warnings.join("\n");
  const alignment = job.wordAlignment?.wordCount > 0 ? ` 원음으로 확인한 단어 시간 ${job.wordAlignment.wordCount}개를 적용했어요.` : "";
  view["results-description"].textContent = clips.length ?
    `${job.name || "원본 영상"}에서 만든 쇼츠예요.${job.reviewed ? " 검수한 자막을 적용했어요." : ""}${alignment} 개별 파일이나 ZIP으로 받을 수 있어요.` :
    "완성된 쇼츠를 미리 보고 MP4로 내려받을 수 있어요.";
  view["view-results"].hidden = clips.length === 0;
}

function showPreparing() {
  closeReview();
  view["result-list"].replaceChildren();
  view["result-empty"].hidden = false;
  view["result-empty-text"].textContent = "쇼츠 생성이 끝나면 이곳에서 확인할 수 있어요.";
  view["results-count"].textContent = "";
  view["results-badge"].hidden = true;
  view["result-notice"].hidden = true;
  view["download-all"].hidden = true;
  view["view-results"].hidden = true;
  view["results-description"].textContent = "완성된 쇼츠를 미리 보고 MP4로 내려받을 수 있어요.";
}

function showFailure(message) {
  view["progress-box"].hidden = true;
  view["result-empty"].hidden = false;
  view["result-empty-text"].textContent = "현재 생성된 쇼츠가 없어요.";
  setError(message);
}

function statusOf(job) {
  return job.status || job.stage;
}

async function followJob(initial) {
  let job = initial;
  let failures = 0;
  while (true) {
    state.transcriptTask = job.transcript?.id || null;
    if (statusOf(job) === "review") {
      await showReview(job);
      return;
    }
    if (["completed", "succeeded", "done"].includes(statusOf(job))) {
      recordYoutubeAspect(job.source_url, job.source?.display_aspect);
      try { sessionStorage.removeItem(`shortcut.review.${job.id}`); } catch { /* Ignore unavailable storage. */ }
      progress("done", 100);
      showResults(job);
      return;
    }
    if (statusOf(job) === "cancelled") {
      state.transcriptTask = null;
      progress("done", 100);
      showResults(job);
      return;
    }
    if (["failed", "error"].includes(statusOf(job))) {
      throw new Error(job.error || "편집 중 오류가 발생했어요. 원본 파일을 확인해 주세요.");
    }

    progress(job.stage || job.status || "queued", job.progress);
    await new Promise((resolve) => setTimeout(resolve, failures ? Math.min(5000, 1200 * failures) : 1100));
    try {
      const response = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`, { cache: "no-store" });
      if (response.status === 404) {
        clearRememberedJob();
        throw new Error("이전 작업을 찾을 수 없어요. 새 영상을 선택해 주세요.");
      }
      if (!response.ok) throw new Error("서버 상태 확인 실패");
      job = await response.json();
      failures = 0;
    } catch (error) {
      if (error.message === "이전 작업을 찾을 수 없어요. 새 영상을 선택해 주세요.") throw error;
      if (++failures >= 5) {
        throw new Error("편집 상태를 확인하지 못했어요. 작업을 다시 확인하려면 페이지를 새로고침해 주세요.");
      }
    }
  }
}

async function submitJob(event) {
  event.preventDefault();
  if (state.busy) return;
  const count = validCount();
  if (count === null) {
    setError("생성 개수는 0부터 20까지의 정수로 입력해 주세요.");
    view["clip-count"].focus();
    return;
  }
  const durationRange = count > 0 ? readDurationRange() : null;
  if (count > 0 && !durationRange) return;
  const useYoutube = state.sourceMode === "youtube";
  let youtubeUrl = "";
  if (count > 0) {
    if (useYoutube) {
      const input = view["youtube-url"];
      youtubeUrl = canonicalYoutubeUrl(input.value);
      if (!youtubeUrl) {
        input.setAttribute("aria-invalid", "true");
        setError(input.value.trim() ? "YouTube 동영상의 공유 링크를 확인해 주세요." :
          "먼저 YouTube 동영상 링크를 입력해 주세요.");
        input.focus();
        return;
      }
    } else if (!state.source) {
      setError("먼저 원본 영상을 선택해 주세요.");
      view["source-pick"].focus();
      return;
    }
  }

  const query = new URLSearchParams({
    preset: state.preset.id,
    count,
    captions: view.captions.checked,
    review: view.captions.checked,
    headline: view["video-headline"].value.trim(),
    headline_mode: view["video-headline-mode"].value,
    headline_provider: useLocalHeadline(),
    accent: state.accent,
    caption_position: view["caption-position"].value,
    caption_font: view["caption-font"].value,
    caption_size: view["caption-size"].value,
    caption_style: view["caption-style"].value,
    caption_highlight: view["caption-highlight"].checked,
    language: view["audio-language"].value,
    asr_profile: view["asr-profile"].value,
    bgm_enabled: view["bgm-enabled"].checked,
    bgm_track: view["bgm-track"].value,
    bgm_mode: view["bgm-mode"].value,
    bgm_volume: view["bgm-volume"].value,
  });
  if (durationRange) {
    query.set("duration_min", durationRange.minDuration);
    query.set("duration_max", durationRange.maxDuration);
  }

  setError("");
  setBusy(true);
  showPreparing();
  const initialStage = count === 0 ? "queued" : useYoutube ? "requesting" : "uploading";
  progress(initialStage, 0);
  try {
    if (!useYoutube) query.set("name", state.source?.name || "영상.mp4");
    const job = useYoutube ? await startYoutubeJob(query, youtubeUrl) :
      await uploadJob(query, count === 0 ? null : state.source);
    rememberJob(job.id);
    await followJob(job);
  } catch (error) {
    showFailure(error.message);
  } finally {
    setBusy(false);
  }
}

async function resumeLastJob() {
  const id = recentJob();
  if (!id) return;
  setBusy(true);
  try {
    const response = await fetch(`/api/jobs/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (response.status === 404) {
      clearRememberedJob();
      return;
    }
    if (!response.ok) return;
    const job = await response.json();
    if (job.source_type === "youtube") {
      setSourceMode("youtube");
      if (typeof job.source_url === "string") view["youtube-url"].value = canonicalYoutubeUrl(job.source_url) || "";
    }
    const previousPreset = presets.find((preset) => preset.id === job.preset);
    if (previousPreset) {
      state.preset = previousPreset;
      resetCaptionStyle();
    }
    if (Number.isInteger(job.count) && job.count >= 0 && job.count <= maxCount) {
      view["clip-count"].value = job.count;
    }
    if (Number.isInteger(job.duration_min) && Number.isInteger(job.duration_max)) {
      view["duration-min"].value = job.duration_min;
      view["duration-max"].value = job.duration_max;
    }
    if (job.backgroundMusic) {
      view["bgm-enabled"].checked = job.backgroundMusic.enabled === true;
      view["bgm-track"].value = job.backgroundMusic.track;
      view["bgm-mode"].value = job.backgroundMusic.mode;
      view["bgm-volume"].value = job.backgroundMusic.volume;
      updateBackgroundMusic();
    }
    if (!["completed", "succeeded", "done"].includes(statusOf(job))) showPreparing();
    await followJob(job);
  } catch (error) {
    showFailure(error.message);
  } finally {
    setBusy(false);
  }
}

function syncNav() {
  const results = location.hash === "#results";
  for (const link of document.querySelectorAll(".nav-link")) {
    const active = (link.hash === "#results") === results;
    link.classList.toggle("current", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

initGallery();
initSource();
view["bgm-enabled"].addEventListener("change", updateBackgroundMusic);
view["bgm-volume"].addEventListener("input", updateBackgroundMusic);
view["count-down"].addEventListener("click", () => nudgeCount(-1));
view["count-up"].addEventListener("click", () => nudgeCount(1));
view["clip-count"].addEventListener("input", () => {
  setError("");
  updateCount();
});
view.captions.addEventListener("change", updateCount);
view["audio-language"].addEventListener("change", updateKoreanModelChoice);
view["asr-profile"].addEventListener("change", updateKoreanModelChoice);
view["select-korean-model"].addEventListener("click", () => {
  view["audio-language"].value = "ko";
  view["asr-profile"].value = "quality";
  updateKoreanModelChoice();
  view["asr-profile"].focus();
});
fetch("/api/health", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((health) => {
  state.localHeadlineProvider = health?.headline_provider === true;
  updateHeadlineProviderOption();
  if (currentReviewClip()) updateReviewHeadline(currentReviewClip());
  state.koreanQualityModel = health?.korean_quality_model === true;
  state.wordAlignment = health?.word_alignment === true;
  updateKoreanModelChoice();
  if (state.review) updateReview();
}).catch(() => { /* Standard recognition remains available. */ });
view["review-clip"].addEventListener("change", selectReviewClip);
view["review-video"].addEventListener("loadedmetadata", () => {
  const video = view["review-video"];
  recordYoutubeAspect(state.review?.sourceUrl, video.videoWidth / video.videoHeight);
  selectReviewClip();
});
view["review-video"].addEventListener("timeupdate", () => {
  const clip = currentReviewClip();
  if (!clip) return;
  const video = view["review-video"];
  const stop = state.review.stop ?? clip.end;
  if (!video.paused && (video.currentTime >= stop || video.currentTime < clip.start - 0.10)) {
    video.pause();
    video.currentTime = video.currentTime >= stop ? stop : clip.start;
    state.review.stop = null;
  }
  showReviewTime();
});
view["review-video"].addEventListener("error", () => {
  if (state.review) reviewError("이 브라우저에서 원본 영상을 재생할 수 없어요. 재생 가능한 MP4 원본을 선택해 주세요.");
});
view["review-rate"].addEventListener("change", () => { view["review-video"].playbackRate = Number(view["review-rate"].value); });
view["review-seek"].addEventListener("input", () => {
  const clip = currentReviewClip();
  if (clip && view["review-video"].readyState) {
    state.review.stop = null;
    view["review-video"].currentTime = clip.start + Number(view["review-seek"].value);
  }
});
view["review-headline"].addEventListener("input", () => {
  const clip = currentReviewClip();
  if (clip) {
    clip.title = view["review-headline"].value;
    if (clip.headlineState) {
      clip.headlineState = {...clip.headlineState, mode:clip.title.trim() ? "manual" : "none", text:clip.title,
        reasonCode:clip.title.trim() ? null : "user-cleared", evidence:null, provider:null, proposalId:null, method:null};
      clip.headlineRefresh = null;
    }
    const option = view["review-clip"].selectedOptions[0];
    option.textContent = `${Number(option.value) + 1}. ${clip.title || "쇼츠"}`;
    editReviewClip(clip, false);
  }
});
view["video-headline"].addEventListener("input", () => {
  if (view["video-headline"].value.trim()) view["video-headline-mode"].value = "manual";
  updateHeadlineProviderOption();
  updateFormats();
});
function useLocalHeadline() {
  return state.localHeadlineProvider && view["video-headline-mode"].value === "automatic" && view["headline-provider"].checked;
}
function updateHeadlineProviderOption() {
  view["headline-provider-option"].hidden = !state.localHeadlineProvider || view["video-headline-mode"].value !== "automatic";
  updateCount();
}
view["headline-provider"].addEventListener("change", updateCount);
view["video-headline-mode"].addEventListener("change", () => {
  updateHeadlineProviderOption();
  updateFormats();
});
view["cancel-transcript"].addEventListener("click", async () => {
  const id = state.transcriptTask;
  if (!id) return;
  view["cancel-transcript"].disabled = true;
  try {
    const response = await fetch(`/api/transcripts/${encodeURIComponent(id)}/cancel`,{method:"POST"});
    if (!response.ok) throw new Error("음성 인식 중단 요청을 처리하지 못했어요.");
    view["progress-stage"].textContent = "남은 음성 인식 중단 요청됨";
  } catch (error) {
    setError(error.message);
  } finally {
    view["cancel-transcript"].disabled = false;
  }
});
view["review-headline-hide"].addEventListener("click", () => {
  view["review-headline"].value = "";
  view["review-headline"].dispatchEvent(new Event("input"));
});
view["review-headline-evidence"].addEventListener("click", () => {
  const clip = currentReviewClip();
  const evidence = clip?.headlineState?.evidence;
  if (evidence && !headlineIsStale(clip)) listenReviewRange(clip,evidence.sourceStart,evidence.sourceEnd);
});
async function requestReviewHeadline(useLocalModel = false) {
  const review = state.review;
  const clip = currentReviewClip();
  if (!review || !clip || !reviewClipIsValid(clip) || review.headlinePending) return;
  const key = cueKey(clip);
  const previousTitle = clip.title;
  const previousMode = clip.headlineState?.mode;
  review.headlinePending = true;
  updateReview();
  try {
    const response = await fetch(reviewUrl(review.id,"headline"),{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({revision:review.revision,clip:reviewClipPayload(clip),...(useLocalModel ? {provider:"ollama-local"} : {})})});
    const proposal = await response.json();
    if (review !== state.review || clip !== currentReviewClip() || key !== cueKey(clip) || previousTitle !== clip.title ||
        previousMode !== clip.headlineState?.mode) return;
    if (!response.ok) throw new Error(proposal.error || "제목을 제안하지 못했어요.");
    clip.headlineState = proposal;
    clip.headlineRefresh = proposal.signature;
    clip.headlineCueKey = key;
    clip.title = proposal.text;
    view["review-headline"].value = proposal.text;
    view["review-clip"].selectedOptions[0].textContent = `${Number(view["review-clip"].value) + 1}. ${clip.title || clip.displayName || "쇼츠"}`;
    editReviewClip(clip, false);
  } catch (error) {
    if (review === state.review) reviewError(error.message);
  } finally {
    review.headlinePending = false;
    if (review === state.review && currentReviewClip()) updateReview();
  }
}
view["review-headline-regenerate"].addEventListener("click", () => void requestReviewHeadline());
view["review-headline-local"].addEventListener("click", () => void requestReviewHeadline(true));
view["review-transcript-retry"].addEventListener("click", async () => {
  const review = state.review;
  if (!review?.transcript?.id) return;
  const path = `/api/transcripts/${encodeURIComponent(review.transcript.id)}`;
  view["review-transcript-retry"].disabled = true;
  try {
    const initial = await fetch(path,{cache:"no-store"});
    if (!initial.ok) throw new Error("전사 상태를 읽지 못했어요.");
    const task = await initial.json();
    const response = await fetch(`${path}/retry`,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({sourceJobId:review.id,...(task.retryableWindowIds?.length ? {windowIds:task.retryableWindowIds} : {})})});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "다시 인식하지 못했어요.");
    let status = result;
    while (review === state.review && ["queued","running"].includes(status.status)) {
      const completed = status.windows?.filter(window => ["succeeded","no-speech"].includes(window.status)).length ?? 0;
      view["review-transcript-status"].textContent = `다시 인식 중 · ${completed}구간 완료`;
      await new Promise(resolve => setTimeout(resolve, 1100));
      const check = await fetch(path,{cache:"no-store"});
      if (!check.ok) throw new Error("전사 상태를 확인하지 못했어요.");
      status = await check.json();
    }
    if (review === state.review) {
      view["review-transcript-retry"].hidden = status.status === "succeeded";
      view["review-transcript-status"].textContent = status.status === "succeeded"
        ? "다시 인식이 끝났어요. 현재 검토본을 열어 둔 채 같은 원본으로 새 초안을 만들 수 있어요."
        : "다시 인식을 마치지 못한 구간이 있어요. 현재 검토본은 유지됩니다.";
    }
  } catch (error) {
    if (review === state.review) view["review-transcript-status"].textContent = error.message;
  } finally {
    if (review === state.review) view["review-transcript-retry"].disabled = false;
  }
});
view["review-approved"].addEventListener("change", () => {
  const clip = currentReviewClip();
  if (clip) { clip.reviewed = view["review-approved"].checked; updateReview(); }
});
view["review-add"].addEventListener("click", () => {
  const clip = currentReviewClip();
  if (!clip) return;
  let start = 0;
  let insert = 0;
  const duration = clip.end - clip.start;
  while (insert < clip.cues.length && clip.cues[insert].start < start + 0.25) {
    start = Math.max(start, clip.cues[insert].end);
    insert += 1;
  }
  const end = Math.min(clip.cues[insert]?.start ?? duration, start + 1.25);
  if (end - start < 0.04) { reviewError("빈 구간이 없어요. 먼저 기존 자막 시간을 조정해 주세요."); return; }
  clip.cues.splice(insert, 0, newReviewCue(start, end));
  renderReviewCues(clip);
  editReviewClip(clip);
  view["review-cues"].children[insert].querySelector("textarea").focus();
});
view["review-import"].addEventListener("change", importReviewSrt);
view["review-export"].addEventListener("click", () => {
  const clip = currentReviewClip();
  if (!clip || !clip.cues.length || !reviewClipIsValid(clip)) { reviewError("내려받을 자막의 문구와 시간을 확인해 주세요."); return; }
  const text = clip.cues.map(({ start, end, text }, index) => `${index + 1}\n${srtTime(start)} --> ${srtTime(end)}\n${text}\n`).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "application/x-subrip;charset=utf-8" }));
  const link = makeDownload("", url, `${clip.id}.srt`);
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
});
view["review-render"].addEventListener("click", approveReview);
for (const field of durationInputs) {
  field.addEventListener("input", () => {
    if (!durationInputs.some((input) => input.hasAttribute("aria-invalid"))) return;
    for (const input of durationInputs) input.removeAttribute("aria-invalid");
    setError("");
  });
}
view["settings-form"].addEventListener("submit", submitJob);
view["guide-open"].addEventListener("click", () => view.guide.showModal());
view.guide.addEventListener("click", (event) => {
  if (event.target !== view.guide) return;
  const rect = view.guide.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) view.guide.close();
});
window.addEventListener("hashchange", syncNav);
syncNav();
updateCount();
resumeLastJob();
