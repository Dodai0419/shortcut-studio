export const ASR_RUNTIME_VERSION = "3.7.2";
export const ASR_SAMPLE_RATE = 16_000;
export const ASR_PROFILES = Object.freeze({
  precise: {id:"Xenova/whisper-small",revision:"2d67713f236afa48a18992566e7647f6ca848e13",bytes:251_500_000,backends:["wasm"],wordTiming:true},
  quality: {id:"Xenova/whisper-base",revision:"64da57285918e20ea79ea5c88eed7197933abaa8",bytes:79_800_000,backends:["wasm","webgpu"],wordTiming:true},
  fast: {id:"Xenova/whisper-tiny",revision:"5332fcc35e32a33b86612b9a57a89be7906102b1",bytes:43_700_000,backends:["wasm"],wordTiming:false},
});
export const ASR_GPU_DTYPE = Object.freeze({encoder_model:"fp32",decoder_model_merged:"q4"});
export const ASR_GPU_BYTES = 209_500_000;

export function resolveAsrPlan({purpose = "captions", qualityMode = "quality", language = "ko", backend = "auto", allowFallback = true} = {}) {
  if (!Object.hasOwn(ASR_PROFILES,qualityMode)) throw new TypeError("지원하는 음성 인식 모델을 선택해 주세요.");
  if (!["auto","wasm","webgpu"].includes(backend)) throw new TypeError("지원하는 음성 인식 처리 방식을 선택해 주세요.");
  const requested = ASR_PROFILES[qualityMode];
  const downshift = qualityMode === "quality" && allowFallback && purpose !== "recheck";
  const profiles = downshift ? [qualityMode,"fast"] : [qualityMode];
  return {purpose,language,requestedProfile:qualityMode,requestedModel:requested.id,timingRequired:purpose !== "recheck" && requested.wordTiming,
    downgradePolicy:downshift ? "announced" : "disabled",candidates:profiles.map((profile,index) => ({
      ...ASR_PROFILES[profile],profile,backend:index || !ASR_PROFILES[profile].backends.includes("webgpu") ? "wasm" : backend,
    }))};
}
