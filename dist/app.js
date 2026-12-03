"use strict";

const presets = [
  {
    id: "lecture", group: "education", label: "강의·교육", name: "강의 하이라이트",
    description: "판서와 자료가 보이는 레이아웃", headline: ["복잡한 개념을", "한 문장으로 정리"],
    sample: ["오늘의 ", "핵심 공식", "이에요"], accent: "#a6f36c", fill: "#100e12",
    top: "24%", bottom: "33%", crop: "center 33%", captionAt: "74%", font: "sans",
  },
  {
    id: "review", group: "product", label: "패션·리뷰", name: "제품 리뷰",
    description: "원본 비율과 제품 디테일 유지", headline: ["직접 써보니", "달랐던 세 가지"],
    sample: ["이 부분이 ", "제일 편해요", ""], accent: "#8bddfa", fill: "#231919",
    top: "27%", bottom: "35%", crop: "center 30%", blur: true, captionAt: "74%", font: "sans",
  },
  {
    id: "sports", group: "action", label: "스포츠", name: "스포츠 분석",
    description: "와이드 샷과 핵심 수치 강조", headline: ["승부를 가른", "마지막 한 번의 샷"],
    sample: ["포인트는 ", "거리에", " 있어요"], accent: "#ffd548", fill: "#081c39",
    top: "25%", bottom: "33%", crop: "center 13%", captionAt: "74%", font: "sans",
  },
  {
    id: "creator", group: "talk", label: "크리에이터", name: "크리에이터 토크",
    description: "화자를 화면 가득 담는 세로 컷", headline: ["처음 시작할 때", "알았으면 좋았을 것"],
    sample: ["성장에는 ", "순서가", " 있어요"], accent: "#58e3d2", fill: "#191826",
    top: "0%", bottom: "0%", crop: "52% center", captionAt: "65%", font: "sans", full: true,
  },
  {
    id: "interview", group: "talk", label: "인터뷰", name: "인터뷰 한 컷",
    description: "인물 중심 구도와 차분한 명조", headline: ["그 결정을 바꾼", "한마디의 힘"],
    sample: ["제게는 ", "전환점", "이었어요"], accent: "#ffd0ab", fill: "#241e20",
    top: "0%", bottom: "0%", crop: "46% center", captionAt: "65%", font: "serif", full: true,
  },
  {
    id: "gaming", group: "action", label: "게임·콘텐츠", name: "게임 하이라이트",
    description: "게임 화면과 UI가 보이는 와이드 컷", headline: ["마지막 10초에", "이렇게 뒤집었다"],
    sample: ["지금이 ", "타이밍", "이에요"], accent: "#bba1ff", fill: "#151023",
    top: "24%", bottom: "33%", crop: "center 49%", captionAt: "74%", font: "sans",
  },
  {
    id: "brand", group: "product", label: "브랜드", name: "브랜드 스토리",
    description: "원본과 어울리는 블러 배경", headline: ["매일 손이 가는", "작은 이유"],
    sample: ["자세히 보면 ", "디테일", "이 보여요"], accent: "#ff9f84", fill: "#2c1b1e",
    top: "23%", bottom: "31%", crop: "center 52%", blur: true, captionAt: "74%", font: "sans",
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
const stages = {
  loading: "브라우저 영상 도구 준비 중",
  queued: "작업 대기 중",
  probe: "원본 영상 확인 중",
  analyzing: "원본 영상 확인 중",
  transcribe: "음성 인식 중",
  transcribing: "음성 인식 중",
  select: "쇼츠 구간 선택 중",
  render: "세로 영상 및 자막 편집 중",
  rendering: "세로 영상 및 자막 편집 중",
  done: "편집 완료",
};
const maxBytes = 250 * 1024 ** 2;
const maxCount = 20;
const supportedFileName = /\.(mp4|mov|m4v|mkv|webm|avi)$/i;
const byId = (id) => document.getElementById(id);
const view = Object.fromEntries([
  "format-list", "format-filters", "selected-format", "settings-form", "job-fields", "source-input",
  "source-tabs", "source-tab-file", "source-tab-youtube", "source-panel-file", "source-panel-youtube", "youtube-url",
  "source-drop", "source-pick", "source-remove", "sample-pick", "picked-file", "picked-name",
  "picked-size", "clip-count", "count-down", "count-up", "captions", "caption-options", "caption-details",
  "caption-swatches", "caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight",
  "audio-language", "caption-reset", "form-error", "generate", "generate-label",
  "progress-box", "progress-stage", "progress-percent", "progress-bar", "view-results", "results-badge",
  "results-count", "results-description", "chat-reopen", "file-output-note", "result-notice", "result-empty",
  "result-empty-text", "result-list", "guide", "guide-open",
].map((id) => [id, byId(id)]));

const state = {
  preset: presets[0],
  filter: "all",
  sourceMode: "youtube",
  source: null,
  sampleController: null,
  accent: presets[0].accent,
  busy: false,
};
const formatButtons = new Map();
const swatchButtons = new Map();
const resultUrls = new Set();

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
  headline.append(...preset.headline.map((line) => element("span", "", line)));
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
    poster.style.setProperty("--poster-accent", accent);
    poster.style.setProperty("--caption-highlight", highlight ? accent : "currentColor");
    poster.style.setProperty("--caption-y", captionHeights[position] || preset.captionAt);
    poster.classList.toggle("boxed-captions", selected && view["caption-style"].value === "boxed");
    poster.style.setProperty("--caption-font", captionFonts[font]);
    poster.style.setProperty("--caption-font-size", captionSizes[size]);
    poster.querySelector(".poster-captions").hidden = selected && !(state.sourceMode === "youtube" && view.captions.checked);
  }

  if (firstVisible && !selectedVisible) firstVisible.tabIndex = 0;
  view["selected-format"].textContent = state.preset.name;
}

function selectPreset(preset) {
  if (state.busy || preset === state.preset) return;
  state.preset = preset;
  resetCaptionStyle();
}

function resetCaptionStyle() {
  state.accent = state.preset.accent;
  view["caption-position"].value = "auto";
  view["caption-font"].value = state.preset.font;
  view["caption-size"].value = "medium";
  view["caption-style"].value = "outline";
  view["caption-highlight"].checked = true;
  updateCaptionStyle();
}

function updateCaptionStyle() {
  for (const [accent, button] of swatchButtons) {
    button.setAttribute("aria-pressed", String(accent === state.accent));
  }
  byId("custom-color").value = state.accent;
  view["caption-details"].hidden = !view.captions.checked;
  view["caption-options"].hidden = state.sourceMode !== "youtube";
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

  for (const [accent, name] of colors) {
    const button = element("button", "swatch");
    button.type = "button";
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.setProperty("--swatch", accent);
    button.append(element("span", "", "✓"));
    button.addEventListener("click", () => {
      state.accent = accent;
      updateCaptionStyle();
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
    updateCaptionStyle();
  });
  custom.append(input);
  view["caption-swatches"].append(custom);

  for (const id of ["caption-position", "caption-font", "caption-size", "caption-style", "caption-highlight", "captions"]) {
    view[id].addEventListener("change", updateCaptionStyle);
  }
  view["caption-reset"].addEventListener("click", resetCaptionStyle);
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
}

function setSource(file) {
  if (state.busy || !file) return;
  if (!supportedFileName.test(file.name)) {
    setError("MP4, MOV, M4V, MKV, WebM 또는 AVI 영상을 선택해 주세요.");
    return;
  }
  if (file.size < 12 || file.size > maxBytes) {
    setError(file.size < 12 ? "영상 파일이 비어 있습니다. 다른 파일을 선택해 주세요." :
      "최대 250 MB 크기의 영상을 선택해 주세요.");
    return;
  }
  if (state.sampleController) state.sampleController.abort();
  state.source = file;
  updateSource();
  setError("");
}

function setSourceMode(mode) {
  if (mode === state.sourceMode) return;
  state.sourceMode = mode;
  view["file-output-note"].hidden = mode !== "file";
  view["chat-reopen"].hidden = true;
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

  view["source-pick"].addEventListener("click", () => view["source-input"].click());
  view["source-input"].addEventListener("change", () => {
    setSource(view["source-input"].files[0]);
    view["source-input"].value = "";
    if (state.source) view["source-remove"].focus();
  });
  view["source-remove"].addEventListener("click", () => {
    state.source = null;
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

function updateCount() {
  const count = validCount();
  view["count-down"].disabled = count === 0;
  view["count-up"].disabled = count === maxCount;
  if (state.busy) {
    view["generate-label"].textContent = "쇼츠 생성 중";
  } else if (count === 0) {
    view["generate-label"].textContent = "0개 선택 적용";
  } else if (state.sourceMode === "youtube") {
    view["generate-label"].textContent = "ChatGPT에서 생성 요청";
  } else {
    view["generate-label"].textContent = count === null ? "쇼츠 만들기" : `쇼츠 ${count}개 만들기`;
  }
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
  view["caption-options"].disabled = busy;
  view.generate.disabled = busy;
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

function requestInChat(youtubeUrl, count, duration) {
  const configured = document.querySelector('meta[name="shortcut-chat-route"]').content;
  const target = new URL(configured || "https://chatgpt.com/");
  const position = { auto: "포맷 기본", lower: "아래", center: "가운데", upper: "위" };
  const font = { sans: "고딕", serif: "명조", mono: "고정폭" };
  const size = { small: "작게", medium: "보통", large: "크게" };
  const captionPosition = position[view["caption-position"].value];
  const captionFont = font[view["caption-font"].value];
  const captionSize = size[view["caption-size"].value];
  const captionStyle = view["caption-style"].value === "boxed" ? "어두운 배경" : "외곽선";
  const highlight = view["caption-highlight"].checked ? "켜기" : "끄기";
  const language = view["audio-language"].selectedOptions[0].text;
  const captionSettings = view.captions.checked
    ? `자동 자막은 켜고 ${captionPosition} 배치, ${captionFont}, ${captionSize}, ${captionStyle}, 강조색 ${state.accent}, 단어 강조 ${highlight}, 음성 언어 ${language}로 설정해 주세요.`
    : "자동 자막은 꺼 주세요.";
  const prompt = [
    "공개 YouTube 원본",
    youtubeUrl,
    "이 영상은 편집·다운로드 권한이 있습니다.",
    "vidIQ의 YouTube 가져오기를 사용해 원본을 받고 쇼트컷에서 쇼츠를 만들어 주세요.",
    `${state.preset.name} 포맷(${state.preset.id})으로 ${count}개를 선택하고 클립당 목표 길이는 ${duration}초로 설정해 주세요.`,
    captionSettings,
    "결과를 이 대화에서 내려받을 수 있는 9:16 MP4 파일로 제공해 주세요.",
  ].join("\n");
  target.searchParams.set("q", prompt);
  const link = view["chat-reopen"];
  link.href = target.href;
  link.hidden = false;
  window.open(target.href, "_blank", "noopener,noreferrer");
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
  info.append(links);
  card.append(video, info);
  return card;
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
    `${job.name || "원본 영상"}에서 만든 쇼츠예요. 개별 MP4로 받을 수 있어요.` :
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

async function submitJob(event) {
  event.preventDefault();
  if (state.busy) return;
  const count = validCount();
  if (count === null) {
    setError("생성 개수는 0부터 20까지의 정수로 입력해 주세요.");
    view["clip-count"].focus();
    return;
  }
  setError("");
  view["chat-reopen"].hidden = true;

  if (count === 0) {
    progress("done", 100);
    showResults({ count, clips: [], selection: "skipped" });
    return;
  }

  const duration = Number(view["settings-form"].querySelector('[name="duration"]:checked').value);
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
    requestInChat(youtubeUrl, count, duration);
    return;
  }

  if (!state.source) {
    setError("먼저 원본 영상을 선택해 주세요.");
    view["source-pick"].focus();
    return;
  }

  setBusy(true);
  if (!view["result-list"].childElementCount) showPreparing();
  view["view-results"].hidden = true;
  progress("loading", 0);
  try {
    const { renderBrowserClips } = await import("./browser-render.js");
    const result = await renderBrowserClips(state.source, {
      preset: state.preset.id,
      count,
      duration,
      resolution: 720,
      onProgress: progress,
    });
    progress("done", 100);
    showResults({ ...result, name: state.source.name, count });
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
