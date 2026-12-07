import {advanceAutoUpdate, listAutoUpdates, loadAutoUpdateSource, registerAutoUpdate} from "./auto-update-store.mjs";
import {listResults, loadResult, saveResult} from "./result-store.mjs";
import {RENDER_VERSION} from "./render-version.mjs";
import {browserSourceKey} from "./source-identity.mjs";

export {listAutoUpdates};

export function resultAutoId(result) {
  return result?.autoUpdate?.id ?? result?.id;
}

export function retainResultSource(result, source) {
  return registerAutoUpdate({id:resultAutoId(result),resultId:result.id,
    fingerprint:browserSourceKey(result.editRevision.source),version:result.autoUpdate?.version ?? 0,source});
}

/** Connect eligible past edits that use exactly this source, including the selected edit. */
export async function linkSavedSource(result, source) {
  const {verifyBrowserSource} = await import("./browser-render.js");
  if (!await verifyBrowserSource(source,result.editRevision.source)) {
    throw new Error("이 작업에 사용한 원본과 달라요. 같은 원본 영상 파일을 선택해 주세요.");
  }
  const project = await retainResultSource(result,source);
  const summaries = await listResults();
  const linked = new Set((await listAutoUpdates()).map(item => item.id));
  for (const summary of summaries) {
    if (summary.id === result.id || linked.has(summary.id)) continue;
    const saved = await loadResult(summary.id);
    const id = resultAutoId(saved);
    const storedSource = saved?.editRevision?.source;
    if (!linked.has(id) && storedSource && await verifyBrowserSource(source,storedSource)) {
      await retainResultSource(saved,source);
      linked.add(id);
    }
  }
  return project;
}

export async function updateSavedResult(id, onProgress) {
  const update = async () => {
    const project = (await listAutoUpdates()).find(item => item.id === id);
    if (!project) throw new Error("이 작업에 연결된 원본을 찾지 못했어요.");
    if (project.version >= RENDER_VERSION) return {job:await loadResult(project.resultId),created:false};
    const targetId = `${project.id}--r${RENDER_VERSION}`;
    let job = await loadResult(targetId);
    if (!job) {
      const previous = await loadResult(project.resultId);
      const source = await loadAutoUpdateSource(project.fingerprint);
      if (!previous?.editRevision || !source) throw new Error("저장된 편집 정보나 원본을 찾지 못했어요. 같은 원본을 다시 연결해 주세요.");
      const {renderBrowserDraft} = await import("./browser-render.js");
      const output = await renderBrowserDraft(source,previous.editRevision,{
        requireReview:previous.reviewed === true,includeRevision:true,onProgress,
      });
      if (!output.clips.length) throw new Error("업데이트로 만들 수 있는 쇼츠가 없어요.");
      job = {...output,id:targetId,name:previous.name,count:previous.count,createdAt:Date.now(),
        autoUpdate:{id:project.id,version:RENDER_VERSION}};
      const saved = await saveResult(job);
      if (saved.alreadySaved) job = await loadResult(targetId);
    }
    if (job?.autoUpdate?.id !== project.id || job.autoUpdate.version !== RENDER_VERSION ||
        browserSourceKey(job.editRevision?.source) !== project.fingerprint) {
      throw new Error("저장된 업데이트 결과의 원본을 확인하지 못했어요.");
    }
    // If the browser closed after saving the MP4, retrying reconciles this pointer.
    await advanceAutoUpdate({...project,resultId:job.id,version:RENDER_VERSION});
    return {job,created:true};
  };
  if (!navigator.locks) return update();
  return navigator.locks.request(`shortcut-result-update-${id}`,{ifAvailable:true},lock => lock ? update() : null);
}
