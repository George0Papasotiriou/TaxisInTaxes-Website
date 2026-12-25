// The streets round the office, as a white model on its own slab. Buildings and streets come from OpenStreetMap;
// a building's height is counted in floors. Drawn through its own camera inside the map's box.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, GLSL3, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, Color, BoxGeometry } from 'three';
const raw = (hex) => { const n = parseInt(hex.slice(1), 16); return new Color().setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
const X0 = -345, X1 = 225, Z0 = -150, Z1 = 300, SLAB = 14;

function ground(s, max) {
  const k = 3, w = X1 - X0, h = Z1 - Z0, cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
  const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = '#ffc4ba'; c.fillRect(0, 0, w, h); c.translate(-X0, -Z0); c.lineJoin = c.lineCap = 'round';
  const path = (p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  c.fillStyle = '#f0a297'; for (const p of s.parks) { path(p); c.fill(); }
  c.strokeStyle = '#fff'; for (const r of s.roads) { path(r.p); c.lineWidth = r.w; c.stroke(); }
  // street names, once each, along their longest straight
  const seen = new Set(); c.fillStyle = '#17131c'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const r of [...s.roads].sort((a, b) => b.w - a.w)) {
    if (!r.n || r.w < 12 || seen.has(r.n)) continue; let best = 0, at;
    for (let i = 0; i + 3 < r.p.length; i += 2) { const [a, b, d, e] = r.p.slice(i, i + 4), l = Math.hypot(d - a, e - b), x = (a + d) / 2, y = (b + e) / 2; if (l > best && x > X0 + 40 && x < X1 - 40 && y > Z0 + 25 && y < Z1 - 25) { best = l; at = [x, y, Math.atan2(e - b, d - a)]; } }
    const px = Math.min(13, r.w * 1.05); c.font = `700 ${px}px "Commissioner Variable", sans-serif`; if (innerWidth < 760 || !at || best < c.measureText(r.n).width * 0.9) continue; seen.add(r.n);
    let [x, y, t] = at; if (t > Math.PI / 2 - 0.01) t -= Math.PI; if (t < -Math.PI / 2 - 0.01) t += Math.PI; c.save(); c.translate(x, y); c.rotate(t); c.fillText(r.n, 0, 0); c.restore();
  }
  const t = new CanvasTexture(cv); t.minFilter = LinearMipmapLinearFilter; t.anisotropy = max; t.flipY = false; return t;
}

export class Town {
  static async load(renderer, idle) {
    const [bin, streets] = await Promise.all([fetch('/map/town.bin').then((r) => r.arrayBuffer()), fetch('/map/streets.json').then((r) => r.json())]);
    await idle(); const map = ground(streets, Math.min(8, renderer.capabilities.getMaxAnisotropy())); await idle(); renderer.initTexture(map); await idle();
    return new Town(bin, streets, map);
  }
  constructor(bin, streets, map) {
    const [n, m] = new Uint32Array(bin, 0, 2); let o = 8; const pos = new Int16Array(bin, o, n * 3); o += Math.ceil((n * 6) / 4) * 4; const aux = new Int8Array(bin, o, n * 4); o += n * 4; const idx = new Uint16Array(bin, o, m);
    const g = new BufferGeometry(), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = pos[i] / 20;
    g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('aux', new BufferAttribute(Float32Array.from(aux), 4)); g.setIndex(new BufferAttribute(idx, 1));
    this.metro = new Vector3(streets.metro[0], 0, streets.metro[1]); this.office = new Vector3(0, 0, 0);
    this.scene = new Scene(); this.camera = new PerspectiveCamera(24, 2, 50, 4000); this.rise = { value: 0 };
    const mat = new ShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, uniforms: { uRise: this.rise, uRed: { value: raw('#d11f32') } }, vertexShader: `in vec4 aux; uniform float uRise; out float vF, vK, vL; out vec3 vP;
void main(){ vec3 p = position; float d = length(p.xz) / 420.0; float r = clamp(uRise * 1.7 - d * 0.7, 0.0, 1.0); r = 1.0 - pow(1.0 - r, 3.0); if (aux.z < 1.5) p.y *= r * 1.7; else p.y = 0.0;
 vF = aux.z > 1.5 ? 0.0 : aux.w; vK = aux.z; vec2 n = aux.xy / 100.0; vL = dot(n, normalize(vec2(-0.55, 0.62))); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `precision highp float; in float vF, vK, vL; in vec3 vP; uniform vec3 uRed; out vec4 o;
void main(){ if (vK < 0.5) { o = vec4(1.0); return; } vec3 c = mix(vec3(0.941, 0.635, 0.592), vec3(1.0, 0.89, 0.87), smoothstep(-0.02, 0.02, vL - 0.1)); float w = fwidth(vF), f = fract(vF); float line = 1.0 - smoothstep(0.1, 0.1 + w * 1.3, f); c = mix(c, uRed, line * smoothstep(0.6, 0.25, w)); o = vec4(c, 1.0); }` });
    const b = new Mesh(g, mat); b.frustumCulled = false; this.scene.add(b);
    const flat = (map) => new ShaderMaterial({ glslVersion: GLSL3, uniforms: { m: { value: map } }, vertexShader: `out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `precision highp float; in vec2 vUv; uniform sampler2D m; out vec4 o; void main(){ o = vec4(texture(m, vec2(vUv.x, 1.0 - vUv.y)).rgb, 1.0); }` });
    const top = new Mesh(new PlaneGeometry(X1 - X0, Z1 - Z0), flat(map)); top.rotation.x = -Math.PI / 2; top.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2); this.scene.add(top);
    // the slab is a pile of paper as well: its cut edge shows the sheets
    const slab = new Mesh(new BoxGeometry(X1 - X0, SLAB, Z1 - Z0), new ShaderMaterial({ glslVersion: GLSL3, vertexShader: `out vec2 vUv; out vec3 vN; void main(){ vUv = uv; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `precision highp float; in vec2 vUv; in vec3 vN; out vec4 o; void main(){ vec3 c = abs(vN.x) > 0.5 ? vec3(0.941, 0.635, 0.592) : vec3(1.0); float y = vUv.y * 5.0, w = fwidth(y); c = mix(c, vec3(0.572, 0.063, 0.122), (1.0 - smoothstep(0.14, 0.14 + w, fract(y))) * step(abs(vN.y), 0.5) * smoothstep(0.7, 0.3, w)); o = vec4(c, 1.0); }` }));
    slab.position.set((X0 + X1) / 2, -SLAB / 2 - 0.2, (Z0 + Z1) / 2); this.scene.add(slab);
  }
  /** turn: 0 to 1 as the map crosses the window */
  look(aspect, turn) {
    const c = this.camera, narrow = aspect < 1.1, a = -0.42 + turn * 0.34, el = narrow ? 0.86 : 0.66, dist = narrow ? 1330 : Math.max(820, 1420 / aspect), T = narrow ? [-52, 0, 92] : [-58, 0, 62];
    this.elevation = el; c.aspect = aspect; c.position.set(T[0] + Math.sin(a) * Math.cos(el) * dist, Math.sin(el) * dist, T[2] + Math.cos(a) * Math.cos(el) * dist); c.lookAt(T[0], T[1], T[2]); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  at(v, rect, out = new Vector3()) { out.copy(v).project(this.camera); return out.set(rect.x + ((out.x + 1) / 2) * rect.w, rect.y + ((1 - out.y) / 2) * rect.h, 0); }
}
