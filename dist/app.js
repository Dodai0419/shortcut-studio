"use strict";

const presets = [
  {
    id: "lecture", group: "education", label: "강의·교육", name: "강의 하이라이트",
    description: "판서와 자료가 보이는 레이아웃", headline: ["복잡한 개념을", "한 문장으로 정리"],
    sample: ["오늘의 ", "핵심 공식", "이에요"], accent: "#a6f36c", fill: "#100e12",
    top: "26.9792%", bottom: "29.1667%", crop: "center 33%", captionAt: "78.125%", font: "sans",
  },
  {
    id: "review", group: "product", label: "패션·리뷰", name: "제품 리뷰",
    description: "원본 비율과 제품 디테일 유지", headline: ["직접 써보니", "달랐던 세 가지"],
    sample: ["이 부분이 ", "제일 편해요", ""], accent: "#8bddfa", fill: "#231919",
    top: "27.9167%", bottom: "29.1667%", crop: "center 30%", blur: true, captionAt: "78.125%", font: "sans",
  },
  {
    id: "sports", group: "action", label: "스포츠", name: "스포츠 분석",
    description: "와이드 샷과 핵심 수치 강조", headline: ["승부를 가른", "마지막 한 번의 샷"],
    sample: ["포인트는 ", "거리에", " 있어요"], accent: "#ffd548", fill: "#081c39",
    top: "26.9792%", bottom: "29.1667%", crop: "center 13%", captionAt: "78.125%", font: "sans",
  },
  {
    id: "creator", group: "talk", label: "크리에이터", name: "크리에이터 토크",
    description: "화자를 화면 가득 담는 세로 컷",
    sample: ["성장에는 ", "순서가", " 있어요"], accent: "#58e3d2", fill: "#191826",
    top: "0%", bottom: "0%", crop: "52% center", captionAt: "64.5833%", font: "sans", full: true,
  },
  {
    id: "interview", group: "talk", label: "인터뷰", name: "인터뷰 한 컷",
    description: "인물 중심 구도와 차분한 명조",
    sample: ["제게는 ", "전환점", "이었어요"], accent: "#ffd0ab", fill: "#241e20",
    top: "0%", bottom: "0%", crop: "46% center", captionAt: "64.5833%", font: "serif", full: true,
  },
  {
    id: "gaming", group: "action", label: "게임·콘텐츠", name: "게임 하이라이트",
    description: "게임 화면과 UI가 보이는 와이드 컷", headline: ["마지막 10초에", "이렇게 뒤집었다"],
    sample: ["지금이 ", "타이밍", "이에요"], accent: "#bba1ff", fill: "#151023",
    top: "26.9792%", bottom: "29.1667%", crop: "center 49%", captionAt: "78.125%", font: "sans",
  },
  {
    id: "brand", group: "product", label: "브랜드", name: "브랜드 스토리",
    description: "원본과 어울리는 블러 배경", headline: ["매일 손이 가는", "작은 이유"],
    sample: ["자세히 보면 ", "디테일", "이 보여요"], accent: "#ff9f84", fill: "#2c1b1e",
    top: "27.3958%", bottom: "29.1667%", crop: "center 52%", blur: true, captionAt: "78.125%", font: "sans",
  },
];

const colors = [
  ["#ffffff", "흰색"], ["#a6f36c", "연두"], ["#8bddfa", "하늘색"], ["#ffd548", "노랑"],
  ["#58e3d2", "민트"], ["#ffd0ab", "살구"], ["#bba1ff", "라벤더"], ["#ff9f84", "코랄"],
];
const captionHeights = { upper: "28%", center: "54%", lower: "75%" };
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
  creator: { position: "lower", size: "medium", style: "outline", highlight: true },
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
  transcribe: "음성 인식 중",
  transcribing: "음성 인식 중",
  "transcribing-fallback": "빠른 모델로 바꿔 음성 인식 중",
  orthography: "한국어 맞춤법과 용어 확인 중",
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
  "format-list", "format-filters", "selected-format", "settings-form", "job-fields", "source-input",
  "source-tabs", "source-tab-file", "source-tab-youtube", "source-panel-file", "source-panel-youtube", "youtube-url",
  "vidiq-source-details", "vidiq-source-url", "vidiq-source-pick",
  "source-drop", "source-pick", "source-remove", "sample-pick", "picked-file", "picked-name",
  "source-srt-tools", "source-srt-status", "source-srt-input", "source-srt-pick", "source-srt-remove",
  "picked-size", "clip-count", "count-down", "count-up", "captions", "caption-options", "caption-details",
  "caption-toggle-label", "caption-source-note",
  "duration-min", "duration-max",
  "source-options",
  "caption-swatches", "caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight",
  "audio-language", "caption-profile", "caption-glossary", "caption-reset", "caption-fit-status", "video-headline", "show-headline", "headline-help",
  "form-error", "generate", "generate-label",
  "progress-box", "progress-stage", "progress-percent", "progress-bar", "view-results", "results-badge",
  "results-count", "results-description", "chat-request", "chat-request-status", "chat-request-text",
  "file-output-note", "restore-review", "result-notice", "result-empty",
  "result-empty-text", "result-list", "caption-review", "guide", "guide-open",
].map((id) => [id, byId(id)]));
const durationInputs = [view["duration-min"], view["duration-max"]];

const state = {
  preset: presets[0],
  filter: "all",
  sourceMode: "youtube",
  source: null,
  sourceSrt: null,
  sourceSrtTask: null,
  sampleController: null,
  accent: presets[0].accent,
  busy: false,
};
const formatButtons = new Map();
const swatchButtons = new Map();
const resultUrls = new Set();
let pendingReview = null;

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
  poster.style.setProperty("--media-top", preset.top);
  poster.style.setProperty("--media-bottom", preset.bottom);
  poster.style.setProperty("--image-position", preset.crop);
  poster.style.setProperty("--back-opacity", preset.blur ? ".9" : "0");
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
  const customHeadline = showHeadline ? view["video-headline"].value.trim() : "";
  view["video-headline"].disabled = !showHeadline;
  view["video-headline"].placeholder = state.preset.full ? "표시할 제목을 직접 입력" : "비워 두면 자동 제목";
  view["headline-help"].textContent = state.preset.full
    ? "인물형은 직접 입력한 제목을 표시해요." : "비우면 영상의 말에서 자동 제목을 골라요.";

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
    const position = selected ? view["caption-position"].value : "auto";
    const font = selected ? view["caption-font"].value : preset.font;
    const size = selected ? view["caption-size"].value : "medium";
    const highlight = !selected || view["caption-highlight"].checked;
    const poster = button.querySelector(".poster");
    const title = poster.querySelector(".poster-headline");
    const manualTitle = selected && customHeadline ? customHeadline : "";
    if ((title.dataset.manualTitle || "") !== manualTitle) {
      title.dataset.manualTitle = manualTitle;
      const lines = manualTitle ? [manualTitle] : preset.headline || [];
      title.replaceChildren(...lines.map((line) => element("span", "", line)));
    }
    title.classList.toggle("is-custom", Boolean(manualTitle));
    title.hidden = (selected && !showHeadline) || !(manualTitle || preset.headline);
    poster.style.setProperty("--poster-accent", accent);
    poster.style.setProperty("--caption-highlight", highlight ? accent : "currentColor");
    poster.style.setProperty("--caption-y", captionHeights[position] || preset.captionAt);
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
  view["picked-file"].hidden = !source;
  view["source-pick"].hidden = Boolean(source);
  view["source-drop"].classList.toggle("has-file", Boolean(source));
  if (source) {
    view["picked-name"].textContent = source.name;
    view["picked-name"].title = source.name;
    view["picked-size"].textContent = humanBytes(source.size);
  }
  updateCount();
}

function setSource(file) {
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
  updateSource();
  setError("");
}

function setSourceMode(mode) {
  if (mode === state.sourceMode) return;
  state.sourceMode = mode;
  view["file-output-note"].hidden = mode !== "file";
  view["vidiq-source-details"].hidden = mode !== "youtube";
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
  if (mode !== "file") state.sampleController?.abort();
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
  if (state.busy) return;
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
    const limitMessage = "브라우저에서 최대 250 MB의 영상을 편집할 수 있어요. 큰 파일은 ChatGPT에서 요청을 이어가 주세요.";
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
    setSource(file);
    view.generate.focus();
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
  view["source-input"].addEventListener("change", () => {
    setSource(view["source-input"].files[0]);
    view["source-input"].value = "";
    if (state.source) view["source-remove"].focus();
  });
  view["source-remove"].addEventListener("click", () => {
    clearSourceSrt();
    state.source = null;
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
  const count = validCount();
  const loadingSrt = state.sourceMode === "file" && Boolean(state.sourceSrtTask);
  updateSourceSrt();
  view.generate.disabled = state.busy || loadingSrt;
  view["count-down"].disabled = count === 0;
  view["count-up"].disabled = count === maxCount;
  if (state.busy) {
    view["generate-label"].textContent = "쇼츠 생성 중";
  } else if (loadingSrt) {
    view["generate-label"].textContent = "원본 SRT 확인 중";
  } else if (count === 0) {
    view["generate-label"].textContent = "0개 선택 적용";
  } else if (state.sourceMode === "youtube") {
    view["generate-label"].textContent = "이 대화용 요청 복사";
  } else if (view.captions.checked && state.sourceSrt) {
    view["generate-label"].textContent = count === null ? "원본 SRT로 초안 만들기" : `원본 SRT로 쇼츠 ${count}개 준비`;
  } else if (view.captions.checked) {
    view["generate-label"].textContent = count === null ? "자막 초안 만들기" : `쇼츠 ${count}개 자막 초안 만들기`;
  } else {
    view["generate-label"].textContent = count === null ? "쇼츠 만들기" : `쇼츠 ${count}개 만들기`;
  }
  view["restore-review"].hidden = state.sourceMode !== "file" || !state.source;
  view["restore-review"].disabled = state.busy || loadingSrt;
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
  for (const button of formatButtons.values()) button.disabled = busy;
  updateCount();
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

function editingSettings() {
  const autoCaptions = view.captions.checked;
  const glossary = autoCaptions ? [...new Set(view["caption-glossary"].value.split(/[,，\n]+/u)
    .map(term => term.normalize("NFC").trim()).filter(Boolean))] : [];
  return {
    headline: view["video-headline"].value.trim(),
    showHeadline: view["show-headline"].checked,
    autoCaptions,
    glossary,
    language: view["audio-language"].value || "auto",
    profile: view["caption-profile"].value,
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

async function copyChatRequest(youtubeUrl, count, { minDuration, maxDuration }, settings) {
  const { headline, showHeadline, autoCaptions, glossary, profile, captionStyle } = settings;
  const position = { auto: "포맷 기본", lower: "아래", center: "가운데", upper: "위" };
  const font = { sans: "고딕", serif: "명조", mono: "고정폭" };
  const size = { small: "작게", medium: "보통", large: "크게" };
  const captionBackground = captionStyle.style === "boxed" ? "어두운 배경" : "외곽선";
  const highlight = captionStyle.highlight ? "켜기" : "끄기";
  const language = view["audio-language"].selectedOptions[0].text;
  const captionSettings = autoCaptions
    ? `쇼트컷의 로컬 음성 인식으로 ${profile === "quality" ? "고정밀 초안" : "빠른 초안"}을 준비해 주세요. 자막 스타일은 ${position[captionStyle.position]} 배치, ${font[captionStyle.font]}, ${size[captionStyle.size]}, ${captionBackground}, 강조색 ${captionStyle.accent}, 단어 강조 ${highlight}, 음성 언어 ${language}입니다.`
    : "자동 자막은 꺼 주세요.";
  let headlineSettings = "상단 제목은 표시하지 말아 주세요.";
  if (showHeadline) {
    headlineSettings = state.preset.full
      ? "인물형 포맷의 상단 제목을 비워 주세요." : "프레임형 포맷의 상단 제목은 각 클립의 발화를 바탕으로 자동 골라 주세요.";
    if (headline) headlineSettings = `모든 쇼츠에 상단 제목 ${JSON.stringify(headline)}을 사용해 주세요.`;
  }
  const prompt = [
    "이 Codex 대화에서 작업 중인 쇼트컷의 편집 엔진으로 쇼츠를 만들어 주세요.",
    "공개 YouTube 원본",
    youtubeUrl,
    "vidIQ를 사용해 YouTube 원본을 가져온 뒤 쇼트컷 렌더러로 편집해 주세요.",
    `${state.preset.name} 포맷(${state.preset.id})으로 ${count}개를 만들고, 각 클립 길이는 최소 ${minDuration}초부터 최대 ${maxDuration}초 범위로 맞춰 주세요.`,
    "한 주제가 자연스럽게 끝나는 지점에서 잘라 주세요. 범위와 내용이 맞는 클립만 만들고, 요청한 개수를 채우기 어렵다면 가능한 개수와 이유를 알려 주세요.",
    "이 요청에서 만드는 모든 쇼츠에 동일한 포맷과 자막 스타일을 적용해 주세요.",
    headlineSettings,
    captionSettings,
    ...(glossary.length ? [`아래 용어는 원음을 확인할 때 참고할 후보입니다. 확실하지 않은 교정은 제안으로만 보여 주세요. ${JSON.stringify(glossary)}`] : []),
    ...(autoCaptions ? ["자막 초안과 타임코드를 먼저 이 대화에 보여 주세요. 제가 검토한 뒤 확정한 자막으로 세로 9:16 MP4를 렌더링해 주세요."] : ["이 대화에서 내려받을 수 있는 세로 9:16 MP4를 제공해 주세요."]),
    "편집을 실행할 수 없다면 쇼트컷에서 사용할 vidIQ 원본 다운로드 주소를 알려 주세요.",
  ].join("\n");
  const request = view["chat-request-text"];
  request.value = prompt;
  view["chat-request"].hidden = false;
  view["vidiq-source-details"].open = true;
  try {
    await navigator.clipboard.writeText(prompt);
    view["chat-request-status"].textContent = "복사했어요. 이 Codex 대화에 붙여 넣으세요.";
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
        status.textContent = await action();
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
  const links = element("div", "result-actions");
  links.append(makeDownload("MP4 다운로드", url, clip.filename));
  if (clip.srt) links.append(makeDownload("SRT 다운로드", objectUrl(clip.srt), clip.filename.replace(/\.mp4$/i, ".srt")));
  info.append(links, videoSaveOptions(clip.blob, url, clip.filename));
  card.append(video, info);
  return card;
}

for (const link of document.querySelectorAll("#samples .result-actions a[download]")) {
  link.parentElement.after(videoSaveOptions(null, link.href, link.download));
}

function showResults(job) {
  const clips = (job.clips || []).filter((clip) => clip.filename);
  clearResults();
  view["result-list"].append(...clips.map(resultCard));
  view["result-empty"].hidden = clips.length > 0;
  view["result-empty-text"].textContent = job.count === 0 || job.selection === "skipped" ?
    "0개를 선택해 영상을 생성하지 않았어요." : "생성된 쇼츠가 없어요.";
  view["results-count"].textContent = clips.length ? `${clips.length}개` : "";
  view["results-badge"].hidden = clips.length === 0;
  view["results-badge"].textContent = String(clips.length);
  const warnings = (job.warnings || []).filter((warning) => typeof warning === "string");
  view["result-notice"].hidden = warnings.length === 0;
  view["result-notice"].textContent = warnings.join("\n");
  view["results-description"].textContent = clips.length ?
    `${job.name || "원본 영상"}에서 만든 쇼츠예요. ${job.reviewed && job.captions ? "검토한 자막을 넣었어요. " :
      job.captions ? "자동 자막을 담았어요. " : ""}개별 MP4로 받을 수 있어요.` :
    "완성된 쇼츠를 미리 보고 MP4로 내려받을 수 있어요.";
  view["view-results"].hidden = clips.length === 0;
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

async function openCaptionDraft(source, renderer, draft, options) {
  const {createCaptionReview, saveCaptionDraft} = await import("./caption-review.mjs");
  pendingReview?.editor.destroy();
  const editor = createCaptionReview(view["caption-review"], source, draft, async (approvedDraft, reviewProgress) => {
    setBusy(true);
    try {
      const result = await renderer.renderReviewedClips(source, approvedDraft, {
        onProgress(stage, percent) {
          progress(stage, percent);
          reviewProgress(stages[stage] || "쇼츠 편집 중", percent);
        },
      });
      pendingReview = null;
      progress("done", 100);
      showResults({...result, name: source.name, count: options.count});
      requestAnimationFrame(() => view["result-list"].scrollIntoView({block: "nearest"}));
    } catch (error) {
      view["progress-box"].hidden = true;
      throw error;
    } finally {
      setBusy(false);
    }
  }, async snapshot => {
    const fingerprint = await renderer.fingerprintBrowserSource(source);
    await saveCaptionDraft(fingerprint, snapshot, options);
  }, options.profile, !options.sourceCaptionSignature && typeof renderer.recheckBrowserCaption === "function"
    ? (clip, cue, controls) => renderer.recheckBrowserCaption(source, draft, clip, cue, controls)
    : undefined);
  pendingReview = {source, settingsKey: JSON.stringify(options), editor};
  view["progress-box"].hidden = true;
  if (!view["result-list"].childElementCount) {
    view["result-empty-text"].textContent = "자막을 검토한 뒤 MP4를 만들면 여기에 표시돼요.";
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
  };
  for (const [key, value] of Object.entries(values)) view[key].value = value ?? "";
  view["show-headline"].checked = options.showHeadline;
  view.captions.checked = options.autoCaptions;
  view["caption-highlight"].checked = style.highlight;
  updateCaptionStyle();
}

async function restoreSavedDraft() {
  if (state.busy || state.sourceSrtTask || !state.source || state.sourceMode !== "file") return;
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
    if ((saved.options.sourceCaptionSignature || "") !== (state.sourceSrt?.signature || "")) {
      setError(saved.options.sourceCaptionSignature
        ? "저장할 때 사용한 원본 SRT를 다시 선택한 뒤 검토본을 열어 주세요."
        : "이 검토본은 음성 인식으로 만들었어요. 원본 SRT를 제거한 뒤 열거나 새 초안을 만들어 주세요.");
      return;
    }
    restoreDraftSettings(saved.options, preset);
    await openCaptionDraft(source, renderer, saved.draft, saved.options);
  } catch {
    setError("저장된 검토본을 열지 못했어요. 원본을 확인하거나 새 자막 초안을 만들어 주세요.");
  } finally {
    setBusy(false);
  }
}

async function submitJob(event) {
  event.preventDefault();
  if (state.busy || (state.sourceMode === "file" && state.sourceSrtTask)) return;
  const count = validCount();
  if (count === null) {
    setError("생성 개수는 0부터 20까지의 정수로 입력해 주세요.");
    view["clip-count"].focus();
    return;
  }
  setError("");
  view["chat-request"].hidden = true;

  if (count === 0) {
    progress("done", 100);
    showResults({ count, clips: [], selection: "skipped" });
    return;
  }

  const durationRange = readDurationRange();
  if (!durationRange) return;
  const edits = editingSettings();
  const srtFile = state.sourceMode === "file" ? state.sourceSrt : null;
  const sourceSrt = edits.autoCaptions ? srtFile : null;
  if (srtFile) edits.glossary = [];
  if (edits.glossary.length > 20) {
    view["caption-details"].open = true;
    view["caption-glossary"].setAttribute("aria-invalid", "true");
    setError("용어 힌트는 20개까지 입력할 수 있어요.");
    view["caption-glossary"].focus();
    return;
  }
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
    await copyChatRequest(youtubeUrl, count, durationRange, edits);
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
  if (options.autoCaptions && pendingReview?.source === source && pendingReview.settingsKey === settingsKey) {
    pendingReview.editor.show();
    return;
  }

  setBusy(true);
  if (!view["result-list"].childElementCount) showPreparing();
  view["view-results"].hidden = true;
  progress("loading", 0);
  try {
    const renderer = await import("./browser-render.js");
    if (options.autoCaptions) {
      const draft = await renderer.prepareBrowserClips(source, {
        ...options, ...(sourceSrt ? {captions:sourceSrt.cues} : {}), onProgress:progress,
      });
      if (!draft.clips.length) {
        progress("done", 100);
        showResults({count, clips: [], warnings: draft.warnings, name: source.name});
        return;
      }
      await openCaptionDraft(source, renderer, draft, options);
      return;
    }
    const result = await renderer.renderBrowserClips(source, {...options, onProgress: progress});
    progress("done", 100);
    showResults({ ...result, name: source.name, count });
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
view["settings-form"].addEventListener("input", () => { view["chat-request"].hidden = true; });
view.captions.addEventListener("change", updateCount);
view["show-headline"].addEventListener("change", updateFormats);
view["video-headline"].addEventListener("input", updateFormats);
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
updateCount();
