import {createTranscriptDocument, ensureTranscriptView} from "./transcript-model.mjs";
import {browserSourceKey} from "./source-identity.mjs";

const databaseName = "shortcut-transcripts";
const stores = ["rawWindows", "documents", "reviews"];
const terminalWindow = status => status === "succeeded" || status === "no-speech";

async function transact(store, mode, run) {
  if (!globalThis.indexedDB) return null;
  const database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      for (const name of stores) request.result.createObjectStore(name);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(store,mode);
      transaction.oncomplete = () => resolve(Array.isArray(result) ? result.map(request => request.result) : result?.result);
      transaction.onabort = () => reject(transaction.error);
      let result;
      try { result = run(transaction.objectStore(store)); }
      catch (error) { transaction.abort(); reject(error); }
    });
  } finally {
    database.close();
  }
}

export async function transcriptCacheKey(source, configuration) {
  const json = JSON.stringify([
    browserSourceKey(source),source.selectedAudioTrack ?? null,configuration,
  ]);
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(json)));
  return Array.from(bytes,value => value.toString(16).padStart(2,"0")).join("");
}

/** A terminal success can't be lost because another tab writes a failed attempt later. */
export async function saveTranscriptWindow(cacheKey, result) {
  await transact("rawWindows","readwrite",store => {
    const key = [cacheKey,result.id];
    const request = store.get(key);
    request.onsuccess = () => {
      if (!terminalWindow(request.result?.status)) store.put(result,key);
    };
    return request;
  });
}

export async function loadTranscriptWindows(cacheKey, descriptors) {
  const windows = await transact("rawWindows","readonly",store =>
    descriptors.map(window => store.get([cacheKey,window.id])));
  return (windows ?? []).filter(window => terminalWindow(window?.status));
}

export async function saveTranscriptDocument(revisionId, document) {
  return transact("documents","readwrite",store => store.put(document,[revisionId,document.transcriptRevision]));
}

export async function loadTranscriptDocument(reference) {
  if (!reference?.revisionId) return null;
  const range = IDBKeyRange.bound([reference.revisionId,1],[reference.revisionId,reference.transcriptRevision]);
  const cursor = await transact("documents","readonly",store => store.openCursor(range,"prev"));
  return cursor?.value ?? null;
}

export async function saveTranscriptReview(draft) {
  ensureTranscriptView(draft);
  const ref = draft.transcriptRef;
  if (!ref?.revisionId) return false;
  const reviews = draft.clips.map(clip => ({id:clip.id, clipRevision:clip.clipRevision,
    reviewed:clip.reviewed, usesTranscriptRevision:clip.usesTranscriptRevision,
    segments:createTranscriptDocument(draft.source,{origin:"editor", revision:clip.usesTranscriptRevision,
      cues:clip.cues.map(cue => ({...cue,start:clip.start + cue.start,end:clip.start + cue.end,
        reviewStatus:clip.reviewed ? "approved" : "pending", words:cue.words?.map(word => ({...word,
          start:Number.isFinite(word.start) ? clip.start + word.start : null,
          end:Number.isFinite(word.end) ? clip.start + word.end : null}))})),
    }).segments}));
  await transact("reviews","readwrite",store => store.put({reference:ref,reviews,events:draft.correctionEvents ?? []},
    [ref.revisionId,ref.transcriptRevision]));
  return true;
}
