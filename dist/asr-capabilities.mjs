/** Probe the device only. Model and timestamp readiness are observed after loading. */
export async function probeAsrCapabilities({modelSpec, preference = "auto", signal, navigator: device = globalThis.navigator, onWebGpuAdapter} = {}) {
  signal?.throwIfAborted();
  const fallback = reason => ({usable:typeof WebAssembly === "object",backend:"wasm",dtype:"q8",wordTiming:null,reasonCodes:reason ? [reason] : []});
  const spec = modelSpec?.webgpu;
  if (!spec || preference === "wasm") return fallback();
  if (spec.optIn && preference !== "webgpu") return fallback("webgpu-opt-in-required");
  if (!device?.gpu) return fallback("webgpu-api-unavailable");
  let adapter;
  try { adapter = await device.gpu.requestAdapter({powerPreference:"high-performance"}); }
  catch { return fallback("webgpu-adapter-unavailable"); }
  signal?.throwIfAborted();
  if (!adapter) return fallback("webgpu-adapter-unavailable");
  const info = adapter.info;
  const software = adapter.isFallbackAdapter || info?.isFallbackAdapter ||
    /swiftshader|llvmpipe|software/i.test([info?.architecture,info?.device,info?.description].join(" "));
  if (software) return fallback("webgpu-software-adapter");
  const limits = adapter.limits;
  if (!(limits?.maxStorageBufferBindingSize >= spec.minStorageBytes) || (spec.minBufferBytes && !(limits?.maxBufferSize >= spec.minBufferBytes))) {
    return fallback("webgpu-buffer-limit");
  }
  onWebGpuAdapter?.(adapter);
  return {usable:true,backend:"webgpu",dtype:spec.dtype,wordTiming:null,reasonCodes:[]};
}
