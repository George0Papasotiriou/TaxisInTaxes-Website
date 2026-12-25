// The visitor's own papers: one sheet for each service they add, with its name printed on it, landing on the top folder.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Vector2, Vector3 } from 'three';
import { Sheets } from './sheets.js'; import { place } from './place.js';
const MAX = 12, COLS = 3, W = 512, H = 362, ROWS = 4, TOP = 24, SIDE = 178; // TOP: height of the pile it lands on, in the pile's own units
export class Folder {
  constructor(stage, colors, deeps) {
    this.stage = stage; this.items = []; this.t = 1; this.free = Array.from({ length: MAX }, (_, i) => i);
    const cv = (this.cv = document.createElement('canvas')); cv.width = W * COLS; cv.height = H * ROWS; this.c = cv.getContext('2d'); this.c.fillStyle = '#fff'; this.c.fillRect(0, 0, cv.width, cv.height);
    this.tex = new CanvasTexture(cv); this.tex.minFilter = LinearMipmapLinearFilter; this.tex.magFilter = LinearFilter; this.tex.anisotropy = 4;
    this.sheets = new Sheets({ count: MAX, states: 2, colors, deeps, print: this.tex, atlas: new Vector2(COLS, ROWS), paperShade: '#ffe3de' }); this.sheets.u.uShadowC.value.setRGB(0.42, 0, 0.03); this.sheets.shadow.renderOrder = 2; this.sheets.mesh.renderOrder = 3; stage.scene.add(this.sheets.shadow, this.sheets.mesh); this.show(false);
  }
  show(v) { this.sheets.mesh.visible = this.sheets.shadow.visible = v; }
  /** at: where the pile's own foot is on the page, and its scale */
  place(at, [rx, ry], off) { Object.assign(this, { at, rx, ry, off }); const n = new Vector3(0, Math.cos(rx), Math.sin(rx)); this.sheets.u.uPlaneA.value.copy(n); this.sheets.u.uPlaneB.value.copy(n); this.sheets.u.uArc.value = 160; this.write(this.items.map(() => null)); }
  // where paper number i lies: placed by the same rule as the pile under it
  home(i) { const { at, rx, ry } = this, s = { x: SIDE + ((i * 37) % 7) - 3, y: TOP + 4 + i * 8, z: ((i * 53) % 9) - 4, a: 148, b: 105, r: 2, th: 7, tone: 0, yaw: ((i * 29) % 11 - 5) * 0.022, print: this.items[i].slot + 1 }; return place([s], { ...at, rx, ry })[0]; }
  write(from) {
    const to = this.items.map((_, i) => this.home(i)), a = to.map((h, i) => from[i] || h), none = { x: 0, y: -1e5, z: 0, q: [0, 0, 0, 1], a: 1, b: 1, r: 0, th: 0, tone: 0 };
    while (a.length < MAX) { a.push(none); to.push(none); } a.forEach((s, i) => { s.order = to[i].order = 0; }); this.sheets.set(0, a); this.sheets.set(1, to); this.now = to; this.show(this.items.length > 0);
  }
  paint(slot, text) {
    const c = this.c, x = (slot % COLS) * W, y = Math.floor(slot / COLS) * H; c.save(); c.translate(x, y); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#d11f32'; c.fillRect(30, 30, 78, 14); c.fillStyle = '#17131c';
    let size = 50, lines; do { size -= 4; c.font = `700 ${size}px "Commissioner Variable", sans-serif`; lines = ['']; for (const w of text.split(' ')) { const t = `${lines.at(-1)} ${w}`.trim(); if (c.measureText(t).width > W - 60) lines.push(w); else lines[lines.length - 1] = t; } } while (lines.length * size * 1.14 > H - 90 && size > 22);
    c.textBaseline = 'top'; lines.forEach((l, i) => c.fillText(l, 30, 66 + i * size * 1.14)); c.restore(); this.tex.needsUpdate = true;
  }
  add(id, text, from) {
    const slot = this.free.shift(); if (slot == null) return; this.items.push({ id, slot }); this.paint(slot, text); const start = this.now ? this.now.slice(0, this.items.length - 1) : [];
    if (from) { const h = this.home(this.items.length - 1), off = this.off; start[this.items.length - 1] = { ...h, x: from.x - off.x, y: -(from.y + scrollY) - off.y, z: 60, a: 30, b: 22, q: [0.7071, 0, 0, 0.7071] }; }
    this.write(start); this.t = from ? 0 : 1;
  }
  remove(id) { const i = this.items.findIndex((x) => x.id === id); if (i < 0) return; const old = this.now.slice(0, this.items.length); this.free.push(this.items[i].slot); this.items.splice(i, 1); old.splice(i, 1); this.write(old); this.t = 0; }
  step(dt, at, state, off) {
    if (!this.items.length) return false; const u = this.sheets.u, busy = this.t < 1; this.t = Math.min(1, this.t + dt / 0.95); u.uSpread.value = 0; u.uT.value = this.t; u.uDrift.value = 0; u.uA.value = 0; u.uB.value = 1; u.uOffA.value.copy(off); u.uOffB.value.copy(off);
    this.show(Math.abs(at - state) < 0.05 || busy); return busy;
  }
}
