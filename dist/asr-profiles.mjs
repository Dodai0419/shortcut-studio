export const ASR_RUNTIME_VERSION = "3.7.2";
export const ASR_SAMPLE_RATE = 16_000;
export const ASR_GPU_DTYPE = Object.freeze({encoder_model:"fp32",decoder_model_merged:"q4"});
const MIB = 1024 * 1024;
export const ASR_PROFILES = Object.freeze({
  precise: {id:"Xenova/whisper-small",revision:"2d67713f236afa48a18992566e7647f6ca848e13",bytes:251_500_000,
    backends:["wasm","webgpu"],wordTiming:true,webgpu:{optIn:true,dtype:ASR_GPU_DTYPE,
      bytes:588_900_000,minStorageBytes:256 * MIB,minBufferBytes:256 * MIB,
      files:{encoder_model:{name:"encoder_model.onnx",bytes:352_839_389,sha256:"31a05a14d514440e43746fdaaa8d4e8102c9543e53c5ae1111910af142041406"},
        decoder_model_merged:{name:"decoder_model_merged_q4.onnx",bytes:233_230_238,sha256:"7de7841243c9f128780dbd18949bca0c7291866f1435b8dafb577bbf445e973b"}}}},
  quality: {id:"Xenova/whisper-base",revision:"64da57285918e20ea79ea5c88eed7197933abaa8",bytes:79_800_000,
    backends:["wasm","webgpu"],wordTiming:true,webgpu:{dtype:ASR_GPU_DTYPE,bytes:209_500_000,minStorageBytes:64 * MIB}},
  fast: {id:"Xenova/whisper-tiny",revision:"5332fcc35e32a33b86612b9a57a89be7906102b1",bytes:43_700_000,backends:["wasm"],wordTiming:false},
});

export function resolveAsrPlan({purpose = "captions", qualityMode = "quality", language = "ko", backend = "auto", allowFallback = true} = {}) {
  if (!Object.hasOwn(ASR_PROFILES,qualityMode)) throw new TypeError("지원하는 음성 인식 모델을 선택해 주세요.");
  if (!["auto","wasm","webgpu"].includes(backend)) throw new TypeError("지원하는 음성 인식 처리 방식을 선택해 주세요.");
  const requested = ASR_PROFILES[qualityMode];
  const downshift = qualityMode === "quality" && allowFallback && !["recheck","refinement"].includes(purpose);
  const profiles = downshift ? [qualityMode,"fast"] : [qualityMode];
  return {purpose,language,requestedProfile:qualityMode,requestedModel:requested.id,timingRequired:purpose !== "recheck" && requested.wordTiming,
    downgradePolicy:downshift ? "announced" : "disabled",candidates:profiles.map((profile,index) => ({
      ...ASR_PROFILES[profile],profile,backend:index || !requested.webgpu || (requested.webgpu.optIn && backend !== "webgpu") ? "wasm" : backend,
    }))};
}
