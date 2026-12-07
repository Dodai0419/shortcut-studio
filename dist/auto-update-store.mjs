const sourceStore = "sources";
const projectStore = "projects";

function openStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("shortcut-auto-update", 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore(sourceStore);
      request.result.createObjectStore(projectStore, {keyPath:"id"});
    };
    request.onblocked = () => {
      blocked = true;
      reject(new Error("자동 업데이트 저장소에 연결하지 못했어요."));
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
      let value;
      let operationError;
      const saveValue = result => { value = result; };
      const abort = error => {
        operationError = error;
        transaction.abort();
      };
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(operationError || transaction.error || new Error("자동 업데이트 저장이 중단됐어요."));
      try { run(transaction, saveValue, abort); }
      catch (error) { abort(error); }
    });
  } finally {
    database.close();
  }
}

function uponSuccess(request, receive, abort) {
  request.onsuccess = () => {
    try { receive(request.result); }
    catch (error) { abort(error); }
  };
}

function checkFingerprint(fingerprint) {
  if (typeof fingerprint !== "string" || !/^[a-f0-9]{64}$/u.test(fingerprint)) {
    throw new TypeError("자동 업데이트에 사용할 원본 영상 정보가 올바르지 않아요.");
  }
}

function checkProject({id,resultId,fingerprint,version}) {
  checkFingerprint(fingerprint);
  if (typeof id !== "string" || !id.trim() || typeof resultId !== "string" || !resultId.trim() ||
      !Number.isSafeInteger(version) || version < 0) {
    throw new TypeError("자동 업데이트 작업 정보가 올바르지 않아요.");
  }
}

function checkSameSource(previous, fingerprint) {
  if (previous && previous.fingerprint !== fingerprint) {
    throw new Error("자동 업데이트 작업에 등록된 원본 영상과 달라요.");
  }
}

/** Retain the source and its job pointer together. Existing source bytes are immutable. */
export async function registerAutoUpdate({id,resultId,fingerprint,version,source}) {
  const project = {id,resultId,fingerprint,version};
  checkProject(project);
  if (source != null && (!(source instanceof Blob) || !source.size)) {
    throw new TypeError("자동 업데이트에 사용할 원본 영상 파일을 선택해 주세요.");
  }
  return transact([sourceStore,projectStore], "readwrite", (transaction, saveValue, abort) => {
    const sources = transaction.objectStore(sourceStore);
    const projects = transaction.objectStore(projectStore);
    uponSuccess(projects.get(id), previous => {
      checkSameSource(previous,fingerprint);
      uponSuccess(sources.getKey(fingerprint), retained => {
        if (retained === undefined) {
          if (!source) throw new Error("자동 업데이트에 사용할 원본 영상이 저장되어 있지 않아요.");
          sources.add(source,fingerprint);
        }
        const current = previous && previous.version >= version ? previous : project;
        if (current !== previous) projects.put(current);
        saveValue(current);
      }, abort);
    }, abort);
  });
}

export async function listAutoUpdates() {
  return transact(projectStore, "readonly", (transaction, saveValue, abort) => {
    uponSuccess(transaction.objectStore(projectStore).getAll(), saveValue, abort);
  });
}

export async function loadAutoUpdateSource(fingerprint) {
  checkFingerprint(fingerprint);
  const source = await transact(sourceStore, "readonly", (transaction, saveValue, abort) => {
    uponSuccess(transaction.objectStore(sourceStore).get(fingerprint), saveValue, abort);
  });
  return source ?? null;
}

/** Move a registered job to a newer saved result without changing its source. */
export async function advanceAutoUpdate({id,resultId,fingerprint,version}) {
  const project = {id,resultId,fingerprint,version};
  checkProject(project);
  return transact(projectStore, "readwrite", (transaction, saveValue, abort) => {
    const projects = transaction.objectStore(projectStore);
    uponSuccess(projects.get(id), previous => {
      if (!previous) throw new Error("자동 업데이트에 등록되지 않은 작업이에요.");
      checkSameSource(previous,fingerprint);
      if (previous.version >= version) saveValue(previous);
      else {
        projects.put(project);
        saveValue(project);
      }
    }, abort);
  });
}
