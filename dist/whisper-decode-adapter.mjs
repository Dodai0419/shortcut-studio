import {buildWhisperPrompt} from "./asr-glossary.mjs";
import {ASR_RUNTIME_VERSION,ASR_SAMPLE_RATE} from "./asr-profiles.mjs";

export const WHISPER_HINT_ADAPTER_VERSION = `transformers-js-${ASR_RUNTIME_VERSION}-single-window-r1`;

/** Validate the prefix and strip user history from both arrays on the same boundary. */
export function stripWhisperPrompt(tokens,timestamps,prompt) {
  if (!Array.isArray(tokens) || tokens.length < prompt.prefixTokenCount ||
      prompt.decoderInputIds.some((id,index) => Number(tokens[index]) !== id) ||
      (timestamps && (!Array.isArray(timestamps) || timestamps.length !== tokens.length))) {
    throw new Error("The pinned Whisper prompt output did not match its input prefix.");
  }
  return {tokens:tokens.slice(prompt.historyTokenCount), token_timestamps:timestamps?.slice(prompt.historyTokenCount)};
}

function dispose(output) {
  if (output?.dispose) output.dispose();
  else if (Array.isArray(output)) output.forEach(dispose);
  else if (output && typeof output === "object") Object.values(output).forEach(dispose);
}

/** Narrow adapter for the pinned 3.7.2 runtime's one-block decoding contract. */
export async function decodeWhisperBlock({model,audio,options,terms,timestampMode,tokenBudget}) {
  if (!terms?.length) return {...await model(audio,{...options,return_timestamps:timestampMode}),promptUsage:{mode:"off",termsUsed:[]}};
  const configuration = model?.model?.configs?.generation_config;
  const tokenizer = model?.tokenizer;
  if (!configuration || !tokenizer || typeof tokenizer._decode_asr !== "function" || !model.processor || audio.length > ASR_SAMPLE_RATE * 24) {
    throw new Error("The pinned Whisper hint decoder does not support this window.");
  }
  const prompt = buildWhisperPrompt({tokenizer,generationConfig:configuration,terms,language:options.language,timestampMode,tokenBudget});
  const usage = {mode:prompt.decoderInputIds ? "decoder" : "off",adapter:WHISPER_HINT_ADAPTER_VERSION,
    termsUsed:prompt.termsUsed,termsOmitted:prompt.termsOmitted};
  if (!prompt.decoderInputIds) return {...await model(audio,{...options,return_timestamps:timestampMode}),promptUsage:usage};
  const {chunk_length_s:ignoredChunk,stride_length_s:ignoredStride,...generation} = options;
  const featureConfig = model.processor.feature_extractor?.config;
  if (!featureConfig?.hop_length || !model.model.config?.max_source_positions) throw new Error("Missing Whisper timestamp configuration.");
  const features = (await model.processor(audio)).input_features;
  let output;
  try {
    output = await model.model.generate({inputs:features,...generation,decoder_input_ids:prompt.decoderInputIds,
      return_timestamps:timestampMode === true, return_token_timestamps:timestampMode === "word",
      num_frames:Math.floor(audio.length / featureConfig.hop_length)});
    const word = timestampMode === "word";
    const sequence = (word ? output.sequences : output).tolist()[0];
    const timestamps = word ? output.token_timestamps.tolist()[0].map(value => Math.round(value * 100) / 100) : null;
    const chunk = stripWhisperPrompt(sequence,timestamps,prompt);
    if (!timestampMode) return {text:tokenizer.decode(chunk.tokens,{skip_special_tokens:true}),promptUsage:usage};
    const [text,data] = tokenizer._decode_asr([{...chunk,stride:[audio.length / ASR_SAMPLE_RATE,0,0],is_last:true}],{
      time_precision:featureConfig.chunk_length / model.model.config.max_source_positions,return_timestamps:timestampMode,
      force_full_sequences:options.force_full_sequences ?? false,
    });
    return {text,...data,promptUsage:usage};
  } finally {
    features?.dispose();
    dispose(output);
  }
}
