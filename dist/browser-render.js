import { prepareLocalShorts, renderDraftShorts, renderLocalShorts } from './hosted-media.mjs';
export { sourceFingerprint as fingerprintBrowserSource, restoreSourceVideoStart, verifyBrowserSource } from './hosted-media.mjs';
export { browserSourceKey } from './source-identity.mjs';
export { recheckLocalCaption as recheckBrowserCaption } from './hosted-media.mjs';
export { retranscribeBrowserDraft, retryBrowserCaptions, suggestBrowserHeadline } from './hosted-media.mjs';

const MAX_BYTES = 250 * 1024 * 1024;

function checkFile(file) {
  if (!(file instanceof Blob) || !file.size) throw new Error('영상 파일을 선택해 주세요.');
  if (file.size > MAX_BYTES) throw new Error('브라우저에서 최대 250MB의 영상 파일을 처리할 수 있습니다.');
  if (!('VideoEncoder' in globalThis) || !('VideoDecoder' in globalThis)) {
    throw new Error('동영상을 처리하려면 WebCodecs를 지원하는 최신 Chrome 또는 Edge에서 열어 주세요.');
  }
}

function asBrowserResult(result) {
  return {
    ...result,
    selection: result.selection === 'uniform' ? 'distributed' : result.selection,
    clips: result.clips.map(({ file: blob, poster: thumbnail, ...clip }) => ({ ...clip, blob, thumbnail })),
  };
}

/** Analyze the original once, returning an editable subtitle draft. */
export async function prepareBrowserClips(file, options = {}) {
  if (options.count !== 0) checkFile(file);
  const draft = await prepareLocalShorts(file,{showHeadline:true,autoCaptions:true,...options});
  return {...draft,selection:draft.selection === 'uniform' ? 'distributed' : draft.selection};
}

/** Use the approved revision for both captions burned into the MP4 and the SRT file. */
export async function renderBrowserDraft(file,draft,options = {}) {
  if (draft?.clips?.length) checkFile(file);
  return asBrowserResult(await renderDraftShorts(file,draft,options));
}

export {renderBrowserDraft as renderReviewedClips};

/** Compatible fast path for jobs that do not request caption review. */
export async function renderBrowserClips(file,options = {}) {
  if (options.count !== 0) checkFile(file);
  return asBrowserResult(await renderLocalShorts(file,{showHeadline:true,...options}));
}
