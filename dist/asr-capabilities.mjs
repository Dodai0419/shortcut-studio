import {ASR_GPU_DTYPE} from "./asr-profiles.mjs";

/** Probe the device only. Model and timestamp readiness are observed after loading. */
export async function probeAsrCapabilities({modelSpec, preference = "auto", signal, navigator: device = globalThis.navigator} = {}) {
  signal?.throwIfAborted();
  const fallback = reason => ({usable:typeof WebAssembly === "object",backend:"wasm",dtype:"q8",wordTiming:null,reasonCodes:reason ? [reason] : []});
  if (!modelSpec?.backends?.includes("webgpu") || preference === "wasm") return fallback();
  if (!device?.gpu) return fallback("webgpu-api-unavailable");
  let adapter;
  try { adapter = await device.gpu.requestAdapter({powerPreference:"high-performance"}); }
  catch { return fallback("webgpu-adapter-unavailable"); }
  signal?.throwIfAborted();
  if (!adapter) return fallback("webgpu-adapter-unavailable");
  const info = adapter.info;
  const software = adapter.isFallbackAdapter || info?.isFallbackAdapter ||
    /swiftshader|llvmpipe|software/i.test([info?.architecture,info?.device,info?.description].join(" "));
  if (preference === "auto" && (software || adapter.limits?.maxStorageBufferBindingSize < 64 * 1024 * 1024)) {
    return fallback(software ? "webgpu-software-adapter" : "webgpu-buffer-limit");
  }
  return {usable:true,backend:"webgpu",dtype:ASR_GPU_DTYPE,wordTiming:null,reasonCodes:[]};
}
