const storageName = "shortcut-results";
const summaryStore = "summaries";
const payloadStore = "payloads";

function openStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(storageName, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      const database = request.result;
      database.createObjectStore(summaryStore, {keyPath:"id"});
      database.createObjectStore(payloadStore, {keyPath:"id"});
    };
    request.onblocked = () => {
      blocked = true;
      reject(new Error("저장소에 연결하지 못했어요. 저장이 진행 중이면 완료 후 다시 시도해 주세요."));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) database.close();
      else {
        database.onversionchange = () => database.close();
        resolve(database);
      }
    };
  });
}

async function transact(stores, mode, run) {
  const database = await openStorage();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(stores, mode);
      transaction.onabort = () => reject(transaction.error || new Error("결과를 저장소에서 처리하지 못했어요."));
      let request;
      transaction.oncomplete = () => resolve(request.result);
      try {
        request = run(transaction);
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    });
  } finally {
    database.close();
  }
}

/** Save generated files and their list entry together in this browser. */
export async function saveResult(job) {
  if (!Array.isArray(job?.clips)) throw new TypeError("저장할 쇼츠 결과가 없어요.");
  const id = typeof job.id === "string" && job.id ? job.id : crypto.randomUUID();
  const createdAt = Number.isFinite(job.createdAt) ? job.createdAt : Date.now();
  const name = typeof job.name === "string" && job.name.trim() ? job.name : "원본 영상";
  const summary = {id, createdAt, name, count:job.clips.length};
  const payload = {...job, id, createdAt, name};
  try {
    await transact([summaryStore, payloadStore], "readwrite", transaction => {
      transaction.objectStore(payloadStore).add(payload);
      return transaction.objectStore(summaryStore).add(summary);
    });
  } catch (error) {
    if (error?.name !== "ConstraintError") throw error;
    const existing = await transact(summaryStore, "readonly", transaction => transaction.objectStore(summaryStore).get(id));
    if (!existing) throw error;
    return {...existing, alreadySaved: true};
  }
  return summary;
}

/** List saved jobs without loading their video, thumbnail, or subtitle binaries. */
export async function listResults() {
  const summaries = await transact(summaryStore, "readonly", transaction => transaction.objectStore(summaryStore).getAll());
  return summaries.sort((left, right) => right.createdAt - left.createdAt || right.id.localeCompare(left.id));
}

/** Load one job so its blobs can be used by the preview and download controls. */
export async function loadResult(id) {
  if (typeof id !== "string" || !id) return null;
  return await transact(payloadStore, "readonly", transaction => transaction.objectStore(payloadStore).get(id)) ?? null;
}
