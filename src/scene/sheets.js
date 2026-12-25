// One idea draws every object on the site: a pile of thin sheets. A sheet is a rounded rectangle with a place, a turn,
// a size and an edge colour. Each arrangement (T, house, temple...) is one block of rows in a texture, and the graphics card
// blends between two arrangements, so hundreds of sheets move while the processor only sets a handful of numbers.
import {
  BufferAttribute, DataTexture, DoubleSide, FloatType, GLSL3, InstancedBufferGeometry, InstancedBufferAttribute,
  NotEqualStencilFunc, ReplaceStencilOp, Mesh, NearestFilter, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, RGBAFormat, ShaderMaterial, Vector3, Vector4, Color,
} from 'three';

const CORNER = 6; // steps in a quarter circle

function sheetGeometry(count) {
  // Columns across the width. "k" is -1..1 for the straight part, "phi" runs round the corners.
  const cols = [];
  for (let i = 0; i <= CORNER; i++) cols.push([-1, (i / CORNER) * Math.PI / 2]);
  cols.push([-0.5, Math.PI / 2], [0, Math.PI / 2], [0.5, Math.PI / 2]);
  for (let i = CORNER; i >= 0; i--) cols.push([1, (i / CORNER) * Math.PI / 2]);
  const P = [], K = [], idx = [];
  // position: side in x (k), corner angle, front/back; aux: height 0/1, face kind (0 top, 1 bottom, 2 wall, 3 end wall)
  const add = (k, phi, zs, h, kind) => { P.push(k, phi, zs); K.push(h, kind); return P.length / 3 - 1; };
  for (const [h, kind] of [[1, 0], [0, 1]]) {
    let prev;
    for (const [k, phi] of cols) { const f = add(k, phi, 1, h, kind), b = add(k, phi, -1, h, kind); if (prev) idx.push(prev[0], f, b, prev[0], b, prev[1]); prev = [f, b]; }
  }
  for (const zs of [1, -1]) {
    let prev;
    for (const [k, phi] of cols) { const t = add(k, phi, zs, 1, 2), b = add(k, phi, zs, 0, 2); if (prev) idx.push(prev[1], b, t, prev[1], t, prev[0]); prev = [t, b]; }
  }
  for (const k of [-1, 1]) { const a = add(k, 0, 1, 1, 3), b = add(k, 0, 1, 0, 3), c = add(k, 0, -1, 1, 3), d = add(k, 0, -1, 0, 3); idx.push(b, d, c, b, c, a); }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('aux', new BufferAttribute(new Float32Array(K), 2));
  g.setIndex(idx);
  const rnd = new Float32Array(count * 4), id = new Float32Array(count);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) { id[i] = i; rnd.set([r(), r(), r(), r()], i * 4); }
  g.setAttribute('id', new InstancedBufferAttribute(id, 1));
  g.setAttribute('rnd', new InstancedBufferAttribute(rnd, 4));
  g.instanceCount = count;
  return g;
}

const VERT = /* glsl */`
in vec2 aux; in float id; in vec4 rnd;
uniform highp sampler2D uStates; uniform float uA, uB, uT, uSpread, uArc, uTime, uPx;
uniform vec4 uPoke; uniform float uPokeR; uniform float uDrift;
uniform vec3 uLight; uniform vec3 uPlaneA, uPlaneB, uOffA, uOffB; uniform float uShadow, uLeap;
out vec3 vN; out vec2 vUv; out float vH, vKind, vTone, vPrint, vThick, vShow;
vec4 texel(float st, float row) { return texelFetch(uStates, ivec2(int(id), int(st) * 4 + int(row)), 0); }
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 qmul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
void main() {
  vec4 a0 = texel(uA, 0.0), a1 = texel(uA, 1.0), a2 = texel(uA, 2.0);
  vec4 b0 = texel(uB, 0.0), b1 = texel(uB, 1.0), b2 = texel(uB, 2.0);
  vec4 a3 = texel(uA, 3.0), b3 = texel(uB, 3.0); // floor, order, loose, print
  // each sheet starts a little after the one before it
  float order = b3.y;
  float t = clamp((uT * (1.0 + uSpread) - order * uSpread), 0.0, 1.0);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float air = 4.0 * t * (1.0 - t);
  a0.xyz += uOffA; b0.xyz += uOffB;
  a3.x += dot(uPlaneA, uOffA); b3.x += dot(uPlaneB, uOffB);
  // a sheet that stays where it is stays still
  air *= smoothstep(4.0, 160.0, distance(a0.xyz, b0.xyz));
  // when words lie between two objects the sheets don't cross them: they shrink away by the first and grow by the second
  float m = uLeap > 0.5 ? step(0.5, t) : t, size = uLeap > 0.5 ? smoothstep(0.03, 0.36, abs(t - 0.5)) : 1.0;
  vec4 s0 = mix(a0, b0, m); s0.w *= size;
  // sideways first, then down: the flight goes round the words, not over them
  if (uLeap < 0.5) { s0.x = mix(a0.x, b0.x, 1.0 - (1.0 - t) * (1.0 - t)); s0.y = mix(a0.y, b0.y, t * sqrt(t)); }
  float hb = mix(a2.x, b2.x, m) * size, rad = mix(a2.y, b2.y, m) * size, th = mix(a2.z, b2.z, m) * size;
  if (dot(a1, b1) < 0.0) b1 = -b1;
  vec4 q = normalize(mix(a1, b1, m));
  float loose = mix(a3.z, b3.z, m);
  float wild = max(air, 0.0);
  vec3 c = s0.xyz;
  c += uArc * (uLeap > 0.5 ? 0.45 : 1.0) * wild * vec3((rnd.x - 0.5) * 0.9, (rnd.y - 0.35) * 0.7, 0.35 + rnd.z * 0.6);
  // floating sheets breathe
  float fl = max(loose, wild * 0.6) * uDrift;
  c.y += fl * sin(uTime * (0.5 + rnd.x * 0.5) + rnd.y * 6.28) * 7.0;
  c.x += fl * cos(uTime * (0.35 + rnd.z * 0.4) + rnd.w * 6.28) * 5.0;
  float tw = wild * (rnd.w - 0.5) * 2.6 + fl * 0.07 * sin(uTime * 0.7 + rnd.x * 6.28);
  vec3 ax = normalize(vec3(rnd.x - 0.5, rnd.y - 0.5, rnd.z - 0.5) + 1e-3);
  q = qmul(vec4(ax * sin(tw * 0.5), cos(tw * 0.5)), q);
  // a finger on the pile: sheets near it slide out and turn, then come back
  vec2 d = (c.xy - uPoke.xy) / uPokeR;
  float w = exp(-dot(d, d)) * (1.0 - loose);
  vec3 up = turn(q, vec3(0.0, 1.0, 0.0));
  float yaw = w * uPoke.w * (0.55 + 0.45 * rnd.x);
  q = qmul(vec4(up * sin(yaw * 0.5), cos(yaw * 0.5)), q);
  c += turn(q, vec3(0.0, 0.0, 1.0)) * w * uPoke.z * (0.35 + 0.65 * rnd.y);

  float ha = s0.w; rad = min(rad, min(ha, hb));
  float cs = cos(position.y), sn = sin(position.y);
  vec3 p; float ex = abs(position.x) > 0.75 ? sign(position.x) : 0.0;
  p.x = position.x * (ha - rad) + ex * rad * cs;
  p.z = position.z * (hb - rad + rad * sn);
  p.y = (aux.x - 0.5) * th;
  // paper in the air bends
  float bend = max(loose, wild) * (0.10 + 0.22 * rnd.z) * (rnd.w > 0.5 ? 1.0 : -1.0);
  float u = p.x / ha;
  p.y += bend * ha * (u * u - 0.35);
  vec3 n = aux.y < 0.5 ? vec3(-bend * 2.0 * u, 1.0, 0.0) : aux.y < 1.5 ? vec3(bend * 2.0 * u, -1.0, 0.0) : aux.y < 2.5 ? vec3(ex * cs, 0.0, position.z * max(sn, 1e-3)) : vec3(position.x, 0.0, 0.0);
  vN = turn(q, normalize(n));
  vec3 wp = turn(q, p) + c;
  vUv = vec2(p.x / ha, p.z / hb) * 0.5 + 0.5;
  vH = aux.x; vKind = aux.y; vThick = th;
  vTone = t < 0.5 ? a2.w : b2.w; vPrint = t < 0.5 ? a3.w : b3.w;
  vShow = smoothstep(0.0, 0.6, th);
  if (uShadow > 0.5) {
    // the same sheets again, flattened along the light on to the page or the floor
    vec3 plane = normalize(mix(uPlaneA, uPlaneB, m));
    float k = (dot(plane, wp) - mix(a3.x, b3.x, m)) / dot(plane, uLight);
    wp -= uLight * max(k, 0.0);
  }
  vec4 clip = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  if (uShadow > 0.5) clip.z = clip.w * 0.999;
  if (th < 0.01) clip = vec4(2.0, 2.0, 2.0, 1.0);
  gl_Position = clip;
}`;

const FRAG = /* glsl */`
precision highp float;
in vec3 vN; in vec2 vUv; in float vH, vKind, vTone, vPrint, vThick, vShow;
uniform vec3 uCol[4]; uniform vec3 uDeep[4]; uniform vec3 uPaperShade; uniform vec3 uLight; uniform sampler2D uPrint; uniform float uShadow, uShadowA; uniform vec3 uShadowC;
uniform vec2 uAtlas;
out vec4 o;
vec3 pick(float i, vec3 a[4]) { return i < 0.5 ? a[0] : i < 1.5 ? a[1] : i < 2.5 ? a[2] : a[3]; }
void main() {
  if (uShadow > 0.5) { o = vec4(uShadowC * uShadowA, uShadowA); return; }
  vec3 n = normalize(vN); if (!gl_FrontFacing && vKind < 1.5) n = n;
  float l = dot(n, uLight);
  vec3 c;
  if (vKind > 1.5) {
    vec3 base = pick(vTone, uCol), deep = pick(vTone, uDeep);
    float aa = max(fwidth(l), 0.02);
    c = mix(deep, base, smoothstep(0.30 - aa, 0.30 + aa, l));
    // the line between two sheets, never thinner than the screen can show
    float px = fwidth(vH);
    float line = 1.0 - smoothstep(0.16, 0.16 + px * 1.2, vH);
    c = mix(c, deep * 0.94, line * smoothstep(0.55, 0.25, px) * 0.8);
  } else {
    vec3 paper = vPrint < -0.5 ? pick(-1.0 - vPrint, uCol) : vec3(1.0);
    if (vPrint > 0.5 && vKind < 0.5) {
      float i = vPrint - 1.0; vec2 cell = vec2(mod(i, uAtlas.x), floor(i / uAtlas.x));
      vec2 uv = (cell + vUv) / uAtlas; uv.y = 1.0 - uv.y; // the near edge of a sheet is the foot of its print
      paper = texture(uPrint, uv).rgb;
    }
    float s = smoothstep(0.10, 0.45, vKind < 0.5 ? l : -l * 0.2 + 0.1);
    c = paper * mix(vPrint < -0.5 ? vec3(0.82) : uPaperShade, vec3(1.0), s);
  }
  o = vec4(c, 1.0);
}`;

// Colours stay exactly as written: no colour management, no tone curve.
const raw = (hex) => { const n = parseInt(hex.slice(1), 16); return new Color().setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

export class Sheets {
  /** count: most sheets any arrangement needs. states: how many arrangements fit. */
  constructor({ count, states, colors, deeps, print, atlas, paperShade }) {
    this.count = count; this.max = states;
    this.data = new Float32Array(count * 4 * 4 * states);
    this.tex = new DataTexture(this.data, count, states * 4, RGBAFormat, FloatType);
    this.tex.minFilter = this.tex.magFilter = NearestFilter;
    const u = this.u = {
      uStates: { value: this.tex }, uA: { value: 0 }, uB: { value: 0 }, uT: { value: 0 }, uSpread: { value: 0.9 }, uArc: { value: 300 }, uTime: { value: 0 }, uPx: { value: 1 }, uDrift: { value: 1 },
      uPoke: { value: new Vector4(0, 1e6, 0, 0) }, uPokeR: { value: 90 }, uLeap: { value: 0 },
      uLight: { value: new Vector3(-0.42, 0.62, 0.66).normalize() }, uPlaneA: { value: new Vector3(0, 0, 1) }, uPlaneB: { value: new Vector3(0, 0, 1) }, uOffA: { value: new Vector3() }, uOffB: { value: new Vector3() },
      uCol: { value: colors.map(raw) }, uDeep: { value: deeps.map(raw) }, uPaperShade: { value: raw(paperShade) }, uPrint: { value: print }, uAtlas: { value: atlas },
      uShadowC: { value: raw('#780008') }, uShadowA: { value: 0.18 },
    };
    const g = sheetGeometry(count);
    const mk = (shadow) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, uniforms: { ...u, uShadow: { value: shadow } }, ...(shadow ? { transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc, stencilZPass: ReplaceStencilOp } : { transparent: true }) });
    this.shadow = new Mesh(g, mk(1)); this.mesh = new Mesh(g, mk(0));
    for (const m of [this.shadow, this.mesh]) m.frustumCulled = false;
    this.shadow.renderOrder = 0; this.mesh.renderOrder = 1;
  }
  dispose() { this.tex.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.shadow.material.dispose(); }
  /** Write one arrangement. list: [{x,y,z,q:[x,y,z,w],a,b,r,th,tone,print,loose,order}] */
  set(state, list) {
    const { data, count } = this, row = count * 4;
    for (let i = 0; i < count; i++) {
      // spare sheets wait inside another one, with no thickness
      const spare = i >= list.length, s = spare ? list[(i * 7) % list.length] : list[i], o = state * 4 * row + i * 4, k = spare ? 0.98 : 1;
      data.set([s.x, s.y, s.z, s.a * k], o); data.set(s.q, o + row); data.set([s.b * k, s.r, spare ? 0 : s.th, s.tone], o + 2 * row); data.set([s.floor || 0, s.order || 0, s.loose ? 1 : 0, s.print || 0], o + 3 * row);
    }
    this.tex.needsUpdate = true;
  }
}
