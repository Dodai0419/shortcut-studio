const CHUNK_BYTES = 4 * 1024 * 1024;
const fullContent = new WeakMap();

export function browserSourceKey(source) {
  return source?.contentDigest ?? source?.fingerprint;
}

/** A versioned digest over every byte without allocating a second complete copy of the video. */
export function sourceContentDigest(file) {
  if (!(file instanceof Blob)) throw new TypeError("원본 동영상을 선택해 주세요.");
  if (!fullContent.has(file)) {
    const computation = async () => {
      const header = new TextEncoder().encode(`shortcut:content-v1\n${file.size}\n${CHUNK_BYTES}\n`);
      const leaves = new Uint8Array(header.length + Math.ceil(file.size / CHUNK_BYTES) * 32);
      leaves.set(header);
      for (let offset = 0; offset < file.size; offset += CHUNK_BYTES) {
        const chunk = await file.slice(offset,offset + CHUNK_BYTES).arrayBuffer();
        const hash = await crypto.subtle.digest("SHA-256",chunk);
        leaves.set(new Uint8Array(hash),header.length + 32 * (offset / CHUNK_BYTES));
      }
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256",leaves));
      return Array.from(digest,value => value.toString(16).padStart(2,"0")).join("");
    };
    fullContent.set(file,computation().catch(error => { fullContent.delete(file); throw error; }));
  }
  return fullContent.get(file);
}
