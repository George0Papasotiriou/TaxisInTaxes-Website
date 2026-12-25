// Ask these before any 3D is fetched. No three.js in this file, so the page can decide without loading it.
function direct() {
  try { const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) return false; const i = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); gl.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(n); } catch { return false; }
}
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The same question put to a worker, so the page never waits for the answer. Browsers without a worker canvas are asked directly. */
export function askGPU() {
  if (typeof OffscreenCanvas === 'undefined') return Promise.resolve().then(direct);
  return new Promise((ok) => { let w; const done = (v) => { w?.terminate(); clearTimeout(t); ok(v); }, t = setTimeout(() => done(direct()), 6000); try { w = new Worker(new URL('./probe.worker.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => done(e.data || (/^((?!chrome|android).)*safari/i.test(navigator.userAgent) && direct())); w.onerror = () => done(direct()); w.postMessage(0); } catch { done(direct()); } });
}
