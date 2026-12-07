export const RESULT_BACKUP_EXTENSION = ".shortcut";
export const RESULT_BACKUP_TYPE = "application/x-shortcut-result";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", {fatal: true});
const magic = encoder.encode("SHORTCUT-RESULT\n");
const prefixBytes = magic.length + 8;
const maxHeaderBytes = 8 * 1024 ** 2;
const maxSrtBytes = 4 * 1024 ** 2;
const maxClips = 20;
const version = 1;
const legacyEditableVersion = 2;
const editableVersion = 3;
const invalidBackup = "쇼트컷 백업 파일의 형식이나 데이터가 올바르지 않아요.";
const resultFields = ["id", "name", "createdAt", "count", "warnings", "captions", "reviewed", "selection", "clips"];
const clipFields = ["filename", "title", "headlineText", "start", "end", "duration", "width", "height", "files"];
const assetNames = ["blob", "thumbnail", "srt"];
const unsafeFilename = /[\\/:*?"<>|\p{Cc}\u202a-\u202e\u2066-\u2069]/u;
const unsafeText = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u;
const srtStamp = /^\s*\d+\r?\n\d{2,}:\d{2}:\d{2}[,.]\d{3}\s+-->\s+\d{2,}:\d{2}:\d{2}[,.]\d{3}/u;

const crcTable = Uint32Array.from({length: 256}, (_, byte) => {
  let value = byte;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});

function requireValue(condition) {
  if (!condition) throw new Error(invalidBackup);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireFields(record, allowed) {
  requireValue(isRecord(record) && Object.keys(record).every(key => allowed.includes(key)));
}

function isSafeFilename(name) {
  return typeof name === "string" && name.length > 0 && name.length <= 255 && name.trim() === name &&
    !/[. ]$/u.test(name) && !unsafeFilename.test(name) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/iu.test(name);
}

function portableSourceName(name) {
  if (isSafeFilename(name)) return name;
  const safe = typeof name === "string"
    ? [...name].map(character => unsafeFilename.test(character) ? "_" : character).join("")
      .trim().slice(0, 255).replace(/[. ]+$/u, "")
    : "";
  return isSafeFilename(safe) ? safe : "원본 영상";
}

function isDisplayText(value, limit) {
  return typeof value === "string" && value.length <= limit && !unsafeText.test(value);
}

function clipMetadata(clip) {
  requireValue(isRecord(clip) && isSafeFilename(clip.filename) && /\.mp4$/iu.test(clip.filename));
  const metadata = {filename: clip.filename};
  if (clip.title !== undefined) {
    requireValue(isDisplayText(clip.title, 255));
    metadata.title = clip.title;
  }
  if (clip.headlineText !== undefined) {
    requireValue(isDisplayText(clip.headlineText,110));
    metadata.headlineText = clip.headlineText;
  }
  if (clip.start !== undefined || clip.end !== undefined) {
    requireValue(Number.isFinite(clip.start) && Number.isFinite(clip.end) && clip.start >= 0 && clip.end > clip.start);
    metadata.start = clip.start;
    metadata.end = clip.end;
  }
  if (clip.duration !== undefined) {
    requireValue(Number.isFinite(clip.duration) && clip.duration > 0);
    metadata.duration = clip.duration;
  }
  if (clip.width !== undefined || clip.height !== undefined) {
    requireValue([clip.width, clip.height].every(size => Number.isSafeInteger(size) && size > 0 && size <= 16_384));
    metadata.width = clip.width;
    metadata.height = clip.height;
  }
  return metadata;
}

function resultMetadata(job) {
  requireValue(isRecord(job) && typeof job.id === "string" && /^[A-Za-z0-9_][A-Za-z0-9_.:-]{0,127}$/u.test(job.id));
  requireValue(Number.isSafeInteger(job.createdAt) && job.createdAt >= 0 && job.createdAt <= 8_640_000_000_000_000);
  requireValue(isSafeFilename(job.name) && Array.isArray(job.clips) && job.clips.length > 0 && job.clips.length <= maxClips);
  const metadata = {id: job.id, createdAt: job.createdAt, name: job.name, clips: job.clips.map(clipMetadata)};
  requireValue(new Set(metadata.clips.map(clip => clip.filename.toLowerCase())).size === metadata.clips.length);
  if (job.count !== undefined) {
    requireValue(Number.isInteger(job.count) && job.count >= metadata.clips.length && job.count <= maxClips);
    metadata.count = job.count;
  }
  if (job.warnings !== undefined) {
    requireValue(Array.isArray(job.warnings) && job.warnings.length <= 64 && job.warnings.every(warning => isDisplayText(warning, 2_048)));
    metadata.warnings = [...job.warnings];
  }
  for (const key of ["captions", "reviewed"]) {
    if (job[key] === undefined) continue;
    requireValue(typeof job[key] === "boolean");
    metadata[key] = job[key];
  }
  if (job.selection !== undefined) {
    requireValue(typeof job.selection === "string" && /^[a-z][a-z0-9_-]{0,47}$/u.test(job.selection));
    metadata.selection = job.selection;
  }
  return metadata;
}

const editFields = ["source","settings","revision","alignmentRevision","clips"];
const editSourceFields = ["fingerprint","contentDigest","duration","videoStart","selectedAudioTrack"];
const editSettingFields = ["preset","width","strictBounds","captionStyle","backgroundMusic","autoCaptions"];
const editClipFields = ["id","start","end","title","headlineMode","clipRevision","usesTranscriptRevision","allowEmpty","cues"];
const editCueFields = ["id","start","end","text","timing","timingChecked","words"];
const editWordFields = ["text","start","end","alignmentState"];

function approvedEditMetadata(edit, clips) {
  requireFields(edit,editFields);
  const {source, settings, revision} = edit;
  requireFields(source,editSourceFields);
  requireValue(source.contentDigest === undefined || typeof source.contentDigest === "string" && /^[a-f\d]{64}$/u.test(source.contentDigest));
  requireFields(settings,editSettingFields);
  requireValue(/^[a-f\d]{64}$/u.test(source.fingerprint ?? "") && Number.isFinite(source.duration) && source.duration > 0 &&
    (source.videoStart == null || Number.isFinite(source.videoStart)) && (source.selectedAudioTrack == null ||
      /^[a-zA-Z\d_-]{1,32}$/u.test(source.selectedAudioTrack)));
  const {captionStyle,backgroundMusic} = settings;
  requireFields(captionStyle,["position","font","size","style","highlight","accent"]);
  requireFields(backgroundMusic,["enabled","track","mode","volume"]);
  requireValue(["lecture","review","sports","creator","interview","gaming","brand"].includes(settings.preset) &&
    [720,1080].includes(settings.width) && typeof settings.strictBounds === "boolean" && typeof settings.autoCaptions === "boolean" &&
    ["auto","upper","center","lower"].includes(captionStyle.position) && ["sans","serif","mono"].includes(captionStyle.font) &&
    ["small","medium","large"].includes(captionStyle.size) && ["boxed","outline","minimal"].includes(captionStyle.style) &&
    typeof captionStyle.highlight === "boolean" && /^#[\da-f]{6}$/iu.test(captionStyle.accent) &&
    /^(?:[a-z0-9_-]{1,32})$/u.test(backgroundMusic.track) && ["auto","manual"].includes(backgroundMusic.mode) &&
    typeof backgroundMusic.enabled === "boolean" && Number.isFinite(backgroundMusic.volume) && backgroundMusic.volume >= 0 && backgroundMusic.volume <= 100);
  const safeId = value => typeof value === "string" && /^[\w.:-]{1,256}$/u.test(value);
  const versionNumber = value => Number.isSafeInteger(value) && value >= 1;
  requireValue(versionNumber(revision) && Array.isArray(edit.clips) && edit.clips.length === clips.length);
  requireValue(edit.alignmentRevision === undefined || Number.isSafeInteger(edit.alignmentRevision) && edit.alignmentRevision >= 0);
  for (const [index, clip] of edit.clips.entries()) {
    requireFields(clip,editClipFields);
    requireValue(safeId(clip.id) && clip.start === clips[index].start && clip.end === clips[index].end && clip.end <= source.duration + .000001 &&
      isDisplayText(clip.title,110) && ["automatic","manual","none","disabled"].includes(clip.headlineMode) &&
      versionNumber(clip.clipRevision) && versionNumber(clip.usesTranscriptRevision) && clip.usesTranscriptRevision <= revision &&
      typeof clip.allowEmpty === "boolean" && Array.isArray(clip.cues) && clip.cues.length <= 700);
    let end = 0;
    for (const cue of clip.cues) {
      requireFields(cue,editCueFields);
      requireValue(safeId(cue.id) && Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.start >= end - .000001 &&
        cue.end > cue.start && cue.end <= clip.end - clip.start + .000001 && isDisplayText(cue.text,2000) && cue.text.trim() &&
        ["manual","aligned","estimated","partial","model"].includes(cue.timing) && Array.isArray(cue.words) && cue.words.length <= 160);
      requireValue(cue.timingChecked === undefined || cue.timingChecked === true);
      let wordEnd = cue.start;
      for (const word of cue.words) {
        requireFields(word, editWordFields);
        requireValue(isDisplayText(word.text,200) && word.text.trim() && ["manual","aligned","estimated","invalidated"].includes(word.alignmentState));
        if (["estimated","invalidated"].includes(word.alignmentState)) requireValue(word.start === null && word.end === null);
        else {
          requireValue(Number.isFinite(word.start) && Number.isFinite(word.end) && word.start >= wordEnd - .000001 &&
            word.end > word.start && word.end <= cue.end + .000001);
          wordEnd = word.end;
        }
      }
      end = cue.end;
    }
  }
  return edit;
}

function transferableEdit(draft, clips) {
  const pick = (value, keys) => Object.fromEntries(keys.filter(key => value?.[key] !== undefined).map(key => [key,value[key]]));
  const revision = draft.transcriptRef?.transcriptRevision ?? 1;
  const settings = {...pick(draft.settings,editSettingFields),
    strictBounds:draft.settings?.strictBounds === true,autoCaptions:draft.settings?.autoCaptions !== false,
    captionStyle:{position:"auto",font:"sans",size:"medium",style:"boxed",highlight:false,accent:"#ffffff",
      ...pick(draft.settings?.captionStyle,["position","font","size","style","highlight","accent"])},
    backgroundMusic:{enabled:false,track:"calm-keys",mode:"auto",volume:18,
      ...pick(draft.settings?.backgroundMusic,["enabled","track","mode","volume"])}};
  const edit = {source:pick(draft.source,editSourceFields), settings, revision,alignmentRevision:draft.transcriptRef?.alignmentRevision ?? 0,
    clips:draft.clips.map(clip => ({
    ...pick(clip,editClipFields),headlineMode:clip.headlineMode ?? (clip.title ? "manual" : "none"),title:clip.title || "",
    clipRevision:clip.clipRevision ?? 1,usesTranscriptRevision:clip.usesTranscriptRevision ?? revision,allowEmpty:clip.allowEmpty === true,
    cues:clip.cues.map(cue => ({...pick(cue,editCueFields),timing:cue.timing || "estimated",
      timingChecked:cue.timingReview?.checked && cue.timingReview.text === cue.text && cue.timingReview.start === cue.start &&
        cue.timingReview.end === cue.end ? true : undefined,words:(cue.words ?? []).map(word => {
      const state = word.alignmentState ?? (word.timing === "manual" ? "manual" : "aligned");
      const valid = Number.isFinite(word.start) && Number.isFinite(word.end) && ["manual","aligned"].includes(state);
      return {text:word.text,alignmentState:valid ? state : state === "invalidated" ? "invalidated" : "estimated",
        start:valid ? word.start : null,end:valid ? word.end : null};
    })})),
  }))};
  return approvedEditMetadata(edit,clips);
}

function restoreEditableRevision(job, metadata) {
  const edit = approvedEditMetadata(metadata,job.clips);
  const {source,settings,revision,alignmentRevision = 0} = edit;
  return {schemaVersion:1,source,settings,warnings:job.warnings || [],selection:job.selection,
    transcriptRef:{schemaVersion:2,timebase:"source-seconds",sourceId:source.contentDigest ?? source.fingerprint,
      sourceRevision:`${source.contentDigest ?? source.fingerprint}:${source.selectedAudioTrack ?? "none"}`,transcriptRevision:revision,alignmentRevision},
    clips:edit.clips.map(clip => {
      const cues = clip.cues.map(({timingChecked,...cue}) => ({...cue,
        ...(timingChecked ? {timingReview:{start:cue.start,end:cue.end,text:cue.text,checked:true}} : {}),
        words:cue.words.map(word => ({...word,timing:word.alignmentState}))}));
      return {...clip,cues,originalCues:structuredClone(cues),captionTimebase:"clip-seconds",reviewed:true,
        audioStatus:cues.length ? "captioned" : "no-speech"};
    })};
}

function updateCrc(crc, bytes) {
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return crc;
}

function crcBytes(bytes) {
  return (updateCrc(0xffffffff, bytes) ^ 0xffffffff) >>> 0;
}

async function crcBlob(blob) {
  const reader = blob.stream().getReader();
  let crc = 0xffffffff;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) return (crc ^ 0xffffffff) >>> 0;
      crc = updateCrc(crc, value);
    }
  } finally {
    reader.releaseLock();
  }
}

function validAssetType(name, type) {
  if (typeof type !== "string") return false;
  if (name === "blob") return type === "video/mp4";
  if (name === "thumbnail") return ["image/jpeg", "image/png", "image/webp"].includes(type);
  return /^(?:application\/(?:x-subrip|srt)|text\/plain)(?:;\s*charset\s*=\s*utf-8)?$/u.test(type);
}

async function assetCrc(name, blob) {
  requireValue(blob instanceof Blob && blob.size > 0 && validAssetType(name, blob.type));
  if (name === "srt") {
    requireValue(blob.size <= maxSrtBytes);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let text;
    try {
      text = decoder.decode(bytes);
    } catch {
      throw new Error(invalidBackup);
    }
    requireValue(!text.includes("\u0000") && srtStamp.test(text));
    return crcBytes(bytes);
  }
  const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const fourCC = start => String.fromCharCode(...bytes.subarray(start, start + 4));
  if (name === "blob") {
    requireValue(bytes.length === 12 && fourCC(4) === "ftyp");
    const box = new DataView(bytes.buffer).getUint32(0);
    requireValue(box >= 16 && box <= blob.size);
  } else if (blob.type === "image/jpeg") {
    requireValue(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff);
  } else if (blob.type === "image/png") {
    const png = [137, 80, 78, 71, 13, 10, 26, 10];
    requireValue(png.every((byte, index) => bytes[index] === byte));
  } else {
    requireValue(fourCC(0) === "RIFF" && fourCC(8) === "WEBP");
  }
  return crcBlob(blob);
}

/** Preserve one completed job and its MP4, optional poster and optional SRT in a local backup Blob. */
export async function createResultBackup(job) {
  requireValue(isRecord(job));
  const metadata = resultMetadata({...job, name: portableSourceName(job.name)});
  const parts = [];
  for (const [index, clip] of job.clips.entries()) {
    const files = {};
    for (const name of assetNames) {
      const blob = clip[name];
      if (name !== "blob" && blob == null) continue;
      const checksum = await assetCrc(name, blob);
      files[name] = {size: blob.size, type: blob.type, checksum};
      parts.push(blob);
    }
    metadata.clips[index].files = files;
  }
  const edit = job.reviewed === true && job.editRevision ? transferableEdit(job.editRevision,metadata.clips) : null;
  if (!edit) for (const clip of metadata.clips) delete clip.headlineText;
  const header = encoder.encode(JSON.stringify(edit ? {version:editableVersion,job:metadata,edit} : {version,job:metadata}));
  requireValue(header.length <= maxHeaderBytes);
  const prefix = new Uint8Array(prefixBytes);
  prefix.set(magic);
  const layout = new DataView(prefix.buffer);
  layout.setUint32(magic.length, header.length);
  layout.setUint32(magic.length + 4, crcBytes(header));
  return new Blob([prefix, header, ...parts], {type: RESULT_BACKUP_TYPE});
}

/** Validate a versioned backup and restore playback-ready Blobs without fetching anything. */
export async function readResultBackup(file) {
  requireValue(file instanceof Blob && file.size > prefixBytes && Number.isSafeInteger(file.size));
  const rawPrefix = await file.slice(0, prefixBytes).arrayBuffer();
  const prefix = new DataView(rawPrefix);
  requireValue(magic.every((byte, index) => prefix.getUint8(index) === byte));
  const headerSize = prefix.getUint32(magic.length);
  const bodyStart = prefixBytes + headerSize;
  requireValue(headerSize > 0 && headerSize <= maxHeaderBytes && bodyStart < file.size);
  const headerBytes = new Uint8Array(await file.slice(prefixBytes, bodyStart).arrayBuffer());
  requireValue(crcBytes(headerBytes) === prefix.getUint32(magic.length + 4));
  let header;
  try {
    header = JSON.parse(decoder.decode(headerBytes));
  } catch {
    throw new Error(invalidBackup);
  }
  if (![version,legacyEditableVersion,editableVersion].includes(header?.version)) throw new Error("지원하지 않는 쇼트컷 백업 버전이에요.");
  const hasEdit = header.version !== version;
  requireFields(header, hasEdit ? ["version", "job", "edit"] : ["version", "job"]);
  requireFields(header.job, resultFields);
  const job = resultMetadata(header.job);
  if (hasEdit) {
    requireValue(job.reviewed === true);
    job.editRevision = restoreEditableRevision(job,header.edit);
  }
  let offset = bodyStart;
  const parts = [];
  for (const [index, clip] of header.job.clips.entries()) {
    requireFields(clip, clipFields);
    requireFields(clip.files, assetNames);
    for (const name of assetNames) {
      if (name !== "blob" && !Object.hasOwn(clip.files, name)) continue;
      const part = clip.files[name];
      requireFields(part, ["size", "type", "checksum"]);
      requireValue(Number.isSafeInteger(part.size) && part.size > 0 && part.size <= file.size - offset);
      requireValue(validAssetType(name, part.type) && Number.isInteger(part.checksum) && part.checksum >= 0 && part.checksum <= 0xffffffff);
      const blob = file.slice(offset, offset + part.size, part.type);
      parts.push({name, blob, checksum: part.checksum, clip: job.clips[index]});
      offset += part.size;
    }
  }
  requireValue(offset === file.size);
  for (const {name, blob, checksum, clip} of parts) {
    requireValue(await assetCrc(name, blob) === checksum);
    clip[name] = blob;
  }
  return job;
}
