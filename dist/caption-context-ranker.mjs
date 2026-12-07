const MAX_PAIRS = 8;
const MAX_CONTEXT_LENGTH = 720;
const TIME_LIMIT_MS = 20000;

/**
 * Score guarded Korean caption alternatives locally, in input order.
 * Higher scores indicate greater contextual likelihood.
 */
export async function scoreCaptionAlternatives(pairs) {
  if (!Array.isArray(pairs) || pairs.length > MAX_PAIRS || typeof Worker !== "function") return null;
  if (!pairs.length) return [];
  if (pairs.some(pair => !pair || !["before", "after"].every(key =>
    typeof pair[key] === "string" && pair[key].length <= MAX_CONTEXT_LENGTH))) return null;

  try {
    const worker = new Worker(new URL("./caption-context-ranker-worker.mjs", import.meta.url), { type: "module" });
    return await new Promise(resolve => {
      const timeout = setTimeout(() => finish(null), TIME_LIMIT_MS);
      const finish = results => {
        clearTimeout(timeout);
        worker.terminate();
        resolve(results);
      };
      worker.addEventListener("message", event => {
        const results = event.data;
        finish(Array.isArray(results) && results.length === pairs.length
          ? results.map(score => (score && Number.isFinite(score.before) && Number.isFinite(score.after)) ? score : null)
          : null);
      }, { once: true });
      worker.addEventListener("error", event => {
        event.preventDefault();
        finish(null);
      }, { once: true });
      worker.addEventListener("messageerror", () => finish(null), { once: true });
      try {
        worker.postMessage(pairs.map(({ before, after }) => ({ before, after })));
      } catch {
        finish(null);
      }
    });
  } catch {
    return null;
  }
}
