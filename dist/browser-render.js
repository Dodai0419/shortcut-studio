import { renderLocalShorts } from './hosted-media.mjs';

const MAX_BYTES = 250 * 1024 * 1024;

/** Render device-local, browser-decodable video as independently downloadable 9:16 MP4 clips. */
export async function renderBrowserClips(file, {
  preset, count, duration, minDuration, maxDuration, resolution = 720, headline = '', showHeadline = true,
  autoCaptions = false, language = 'auto', captionStyle = {}, onProgress = () => {},
} = {}) {
  if (count === 0) {
    if (minDuration !== undefined || maxDuration !== undefined) {
      await renderLocalShorts(null, { count, minDuration, maxDuration });
    }
    onProgress('done', 100);
    return { clips: [], warnings: [], source: null, captions: false, selection: 'skipped' };
  }
  if (!(file instanceof Blob) || !file.size) throw new Error('영상 파일을 선택해 주세요.');
  if (file.size > MAX_BYTES) throw new Error('브라우저에서 최대 250MB의 영상 파일을 처리할 수 있습니다.');
  if (!('VideoEncoder' in globalThis) || !('VideoDecoder' in globalThis)) {
    throw new Error('동영상을 처리하려면 WebCodecs를 지원하는 최신 Chrome 또는 Edge에서 열어 주세요.');
  }
  const result = await renderLocalShorts(file, {
    preset, count, duration, minDuration, maxDuration, resolution, headline, showHeadline,
    autoCaptions, language, captionStyle, onProgress,
  });
  return {
    ...result,
    selection: result.selection === 'uniform' ? 'distributed' : result.selection,
    clips: result.clips.map(({ file: blob, poster: thumbnail, ...clip }) => ({ ...clip, blob, thumbnail })),
  };
}
