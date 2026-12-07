const specialLooking = /<\|[^\r\n]*?\|>|[<>]/u;

export function normalizeGlossary(input, {maxTerms = 20,maxCharacters = 160} = {}) {
  if (!Array.isArray(input) || !Number.isSafeInteger(maxTerms) || maxTerms <= 0 || !Number.isSafeInteger(maxCharacters) || maxCharacters <= 0) return [];
  const terms = [];
  const seen = new Set();
  let remaining = maxCharacters;
  for (const [index,item] of input.entries()) {
    const value = typeof item === "string" ? item : item?.writtenForm;
    if (typeof value !== "string" || specialLooking.test(value)) continue;
    const writtenForm = value.normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu," ").replace(/\s+/gu," ").trim();
    const length = [...writtenForm].length;
    const identity = writtenForm.toLowerCase();
    if (!/[\p{L}\p{N}]/u.test(writtenForm) || seen.has(identity) || length > remaining) continue;
    seen.add(identity);
    terms.push({id:`hint-${index + 1}`,writtenForm,source:"user"});
    remaining -= length;
    if (terms.length >= maxTerms) break;
  }
  return terms;
}

/** The user controls text only. All model-control IDs come from this tokenizer/config. */
export function buildWhisperPrompt({tokenizer,generationConfig,terms,language,timestampMode,tokenBudget = 64}) {
  const special = new Set((tokenizer.all_special_ids || []).map(Number));
  const encode = value => Array.from(tokenizer.encode(value,{add_special_tokens:false}),Number);
  const [previous,...extra] = encode("<|startofprev|>");
  const {decoder_start_token_id:start,lang_to_id:languages,task_to_id:tasks,no_timestamps_token_id:noTime} = generationConfig;
  const languageId = languages?.[`<|${language}|>`];
  const controls = [start,languageId,tasks?.transcribe,...(timestampMode === true ? [] : [noTime])];
  if (extra.length || !Number.isInteger(previous) || !special.has(previous) || controls.some(id => !Number.isInteger(id))) {
    return {decoderInputIds:null,prefixTokenCount:0,historyTokenCount:0,termsUsed:[],termsOmitted:(terms || []).map(term => term.id)};
  }
  const tokens = [], termsUsed = [], termsOmitted = [];
  for (const term of terms || []) {
    if (!term?.writtenForm || specialLooking.test(term.writtenForm)) continue;
    const encoded = encode(`${tokens.length ? ", " : " "}${term.writtenForm}`);
    if (!encoded.length || tokens.length + encoded.length > tokenBudget || encoded.some(id =>
      !Number.isSafeInteger(id) || id < 0 || special.has(id) || (Number.isInteger(tokenizer.timestamp_begin) && id >= tokenizer.timestamp_begin))) {
      termsOmitted.push(term.id);
      continue;
    }
    tokens.push(...encoded);
    termsUsed.push(term.id);
  }
  const decoderInputIds = tokens.length ? [previous,...tokens,...controls] : null;
  return {decoderInputIds,prefixTokenCount:decoderInputIds?.length || 0,historyTokenCount:tokens.length ? tokens.length + 1 : 0,termsUsed,termsOmitted};
}
