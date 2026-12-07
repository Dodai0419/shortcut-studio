"use strict";

const WordAlignmentReview = (() => {
  const panel = document.getElementById("review-alignment");
  const select = document.getElementById("review-alignment-segment");
  const start = document.getElementById("review-alignment-start");
  const exportWords = document.getElementById("review-alignment-export");
  const remove = document.getElementById("review-alignment-remove");
  const status = document.getElementById("review-alignment-status");
  const normalized = (text) => text.trim().replace(/\s+/gu, " ");
  const active = new Set(["queued", "running", "processing"]);

  function cueText(clip, candidate) {
    const cues = clip.cues.filter(({id}) => candidate.cueIds.includes(id));
    if (cues.length !== candidate.cueIds.length || cues.some((cue, index) => cue.id !== candidate.cueIds[index])) return "";
    return normalized(cues.map(({text}) => text).join(" "));
  }

  function usableWords(clip, candidate, segment) {
    if (!segment?.words || segment.reviewStatus !== "approved" || segment.text !== cueText(clip, candidate)) return 0;
    let cursor = 0;
    let count = 0;
    for (const id of candidate.cueIds) {
      const cue = clip.cues.find((row) => row.id === id);
      const end = cursor + normalized(cue.text).split(" ").length;
      count += segment.words.slice(cursor, end).filter((word) => word.origin === "forced-aligner" && word.alignmentState === "aligned"
        && Number.isFinite(word.sourceStart) && Number.isFinite(word.sourceEnd)
        && word.sourceStart >= clip.start + cue.start - .001 && word.sourceEnd <= clip.start + cue.end + .001).length;
      cursor = end;
    }
    return count;
  }

  async function request(path, method = "GET", payload) {
    const response = await fetch(path, {
      method, cache: "no-store",
      ...(payload ? {headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload)} : {}),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw new Error(result?.error || "전사와 단어 시간 상태를 읽지 못했어요.");
    return result;
  }

  function setup({getReview, getClip, available, isBusy, refresh}) {
    const picked = new WeakMap();
    const notices = new WeakMap();
    let pending = null;

    function update() {
      const review = getReview();
      const clip = getClip();
      panel.hidden = !available() || !review?.transcript || !clip;
      if (panel.hidden) return;
      const candidates = (clip.alignmentCandidates || []).filter((candidate) => cueText(clip, candidate));
      const selected = candidates.find(({segmentId}) => segmentId === picked.get(clip)) || candidates[0];
      select.replaceChildren(...candidates.map((candidate) => new Option(
        `${candidate.sourceStart.toFixed(1)}초 · ${cueText(clip, candidate)}`, candidate.segmentId,
        false, candidate === selected,
      )));
      select.disabled = !selected || Boolean(pending);
      start.disabled = !selected || !clip.reviewed || Boolean(pending) || isBusy();
      const applied = review.alignment?.selections.find(({clipId, segmentId}) => clipId === clip.id && segmentId === selected?.segmentId);
      remove.hidden = !applied;
      remove.disabled = Boolean(pending);
      exportWords.hidden = !applied;
      exportWords.disabled = Boolean(pending);
      status.textContent = pending?.clip === clip ? "승인한 문구를 원음에 맞추고 있어요."
        : notices.get(clip) || (applied ? "이 발화의 단어 시간을 내보내기에 적용해요."
          : !selected ? "클립 안에 완전히 포함된 원본 발화만 시간을 맞출 수 있어요."
          : !clip.reviewed ? "이 쇼츠의 자막을 확인한 뒤 단어 시간을 맞출 수 있어요."
          : "단어 강조에 쓸 시간을 확인해요. 자막 문구와 표시 구간은 그대로 유지해요.");
    }

    function synchronize(review, result, selection = null) {
      const document = result.document;
      const selections = [...(review.alignment?.selections || [])];
      if (selection && !selections.some(({clipId, segmentId}) => clipId === selection.clipId && segmentId === selection.segmentId)) {
        selections.push(selection);
      }
      const valid = selections.filter(({clipId, segmentId}) => {
        const clip = review.clips.find(({id}) => id === clipId);
        const candidate = clip?.alignmentCandidates?.find((row) => row.segmentId === segmentId);
        return candidate && usableWords(clip, candidate, document?.segments.find(({id}) => id === segmentId));
      });
      review.alignment = valid.length && document?.alignmentRevision ? {
        transcriptRevision: result.transcriptRevision, alignmentRevision: document.alignmentRevision, selections: valid,
      } : null;
    }

    function forget(clip, segmentId = null) {
      const review = getReview();
      if (!review?.alignment) return;
      const retained = review.alignment.selections.filter((row) => row.clipId !== clip.id || (segmentId && row.segmentId !== segmentId));
      review.alignment = retained.length ? {...review.alignment, selections: retained} : null;
      notices.delete(clip);
    }

    select.addEventListener("change", () => {
      const clip = getClip();
      if (!clip) return;
      picked.set(clip, select.value);
      notices.delete(clip);
      update();
    });
    remove.addEventListener("click", () => { forget(getClip(), select.value); refresh(); });
    exportWords.addEventListener("click", async () => {
      const review = getReview();
      const clip = getClip();
      const reference = review?.alignment;
      const selected = select.value;
      if (!reference?.selections.some(({clipId, segmentId}) => clipId === clip?.id && segmentId === selected)) return;
      exportWords.disabled = true;
      try {
        const result = await request(`/api/transcripts/${encodeURIComponent(review.transcript.id)}`);
        if (review !== getReview() || clip !== getClip() || reference !== review.alignment) return;
        const document = result.document;
        const segment = document?.segments.find(({id}) => id === selected);
        const candidate = clip.alignmentCandidates.find(({segmentId}) => segmentId === selected);
        if (reference.transcriptRevision !== result.transcriptRevision || reference.alignmentRevision !== document?.alignmentRevision ||
            !candidate || !usableWords(clip, candidate, segment)) {
          throw new Error("단어 시간이나 전사가 바뀌었어요. 현재 자막에서 시간을 다시 맞춰 주세요.");
        }
        const payload = {schemaVersion: 1, timebase: "source-seconds", sourceId: result.sourceId,
          sourceRevision: result.sourceRevision, sourceFingerprint: result.sourceFingerprint,
          audioTrack: result.source.selectedAudioTrack, transcriptRevision: reference.transcriptRevision,
          alignmentRevision: reference.alignmentRevision, segment};
        const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2) + "\n"], {type: "application/json"}));
        const link = window.document.createElement("a");
        link.href = url;
        link.download = "shortcut-word-timing.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (error) {
        if (getReview() === review) notices.set(clip, error.message);
      } finally {
        if (getReview() === review) update();
      }
    });
    start.addEventListener("click", async () => {
      const review = getReview();
      const clip = getClip();
      const candidate = clip?.alignmentCandidates?.find(({segmentId}) => segmentId === select.value);
      if (!review?.transcript || !clip?.reviewed || !candidate || pending || isBusy()) return;
      const transcriptPath = `/api/transcripts/${encodeURIComponent(review.transcript.id)}`;
      const text = cueText(clip, candidate);
      const origin = clip.cues.filter(({id}) => candidate.cueIds.includes(id))
        .map(({id, text, start, end}) => [id, text, start, end]);
      const unchanged = () => getReview() === review && clip.reviewed && origin.every(([id, text, start, end]) =>
        clip.cues.some((cue) => cue.id === id && cue.text === text && cue.start === start && cue.end === end));
      pending = {review, clip};
      refresh();
      try {
        const initial = await request(transcriptPath);
        if (!unchanged()) return;
        if (active.has(initial.alignmentTask?.status)) throw new Error("이 전사의 단어 시간을 이미 확인하고 있어요. 잠시 후 다시 실행해 주세요.");
        const approved = await request(transcriptPath, "PATCH", {
          expectedRevision: initial.transcriptRevision, edits: [{segmentId: candidate.segmentId, text, reviewStatus: "approved"}],
        });
        if (getReview() !== review) return;
        synchronize(review, approved);
        if (!unchanged()) return;
        let result = await request(`${transcriptPath}/align`, "POST", {
          sourceJobId: review.id, expectedRevision: approved.transcriptRevision, segmentIds: [candidate.segmentId],
        });
        const task = result.alignmentTask?.id;
        const expires = Date.now() + 180_000;
        while (getReview() === review && active.has(result.alignmentTask?.status) && result.alignmentTask.id === task) {
          if (Date.now() >= expires) throw new Error("이 탭에서 확인할 시간을 넘겼어요. 작업이 끝나면 다시 시도할 수 있어요.");
          await new Promise((resolve) => setTimeout(resolve, 850));
          result = await request(transcriptPath);
        }
        if (getReview() !== review) return;
        synchronize(review, result);
        if (!unchanged() || result.alignmentTask?.id !== task || result.alignmentTask?.status === "stale" ||
            result.transcriptRevision !== approved.transcriptRevision) {
          notices.set(clip, "자막이 바뀌었어요. 바뀐 내용을 확인한 뒤 시간을 다시 맞춰 주세요.");
          return;
        }
        if (!["aligned", "partial"].includes(result.alignmentTask?.status)) {
          const error = result.alignmentTask?.error;
          throw new Error(error?.message || (typeof error === "string" ? error : "단어 시간을 확인하지 못했어요. 기존 자막을 그대로 내보낼 수 있어요."));
        }
        const aligned = usableWords(clip, candidate, result.document?.segments.find(({id}) => id === candidate.segmentId));
        if (!aligned) throw new Error("현재 자막의 표시 구간에 적용할 수 있는 단어 시간을 찾지 못했어요.");
        synchronize(review, result, {clipId: clip.id, segmentId: candidate.segmentId});
        const coverage = aligned === text.split(" ").length ? "시간 확인 완료" : "일부 시간 확인";
        notices.set(clip, `${coverage} · 단어 ${aligned}개의 시간을 내보내기에 적용해요.`);
      } catch (error) {
        if (getReview() === review) notices.set(clip, error.message);
      } finally {
        pending = null;
        if (getReview() === review) refresh();
      }
    });

    return {update, forget, busy: () => pending?.review === getReview()};
  }

  return {setup};
})();
