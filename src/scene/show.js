// Runs the drawing: finds every place for an object in the page, and files the same sheets into the next object as the page scrolls.
import { Color, Vector3 } from 'three';
import Lenis from 'lenis';
import { Stage } from './stage.js'; import { Sheets } from './sheets.js'; import * as shapes from './shapes.js'; import { loose, place } from './place.js'; import { CODES, forms } from './print.js'; import { Town } from './town.js'; import { Folder } from './folder.js';
const COLORS = ['#d11f32', '#ffffff', '#17131c', '#ffc4ba'], DEEPS = ['#92101f', '#f6b3a8', '#050308', '#f0a297'];
const RX = 0.42, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), floorPlane = (rx) => new Vector3(0, Math.cos(rx), Math.sin(rx)), WALL = new Vector3(0, 0, 1);
// a shadow on white paper is a clean pink; on the coloured grounds it is a deeper tone of the ground
const DARK = new Color().setRGB(0.42, 0, 0.03), PINK = new Color().setRGB(0.86, 0.2, 0.24), BLACK = new Color(0, 0, 0);
const SET = { house: [RX, -0.5], block: [RX, -0.5], temple: [0.3, -0.42], rise: [0.5, -0.42], years: [0.75, -0.4], files: [0.82, -0.3], pile: [0.72, -0.24], scales: [0.3, -0.12], mark: [0.2, -0.42] };

/** The page box of an element, and how much room an arrangement takes when turned: together they give scale and place. */
const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
function fit(list, r, [rx, ry], wall) {
  const flat = place(list, { x: 0, y: 0, rx, ry }), v = new Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const cx = Math.cos(ry), sx = Math.sin(ry), srx = Math.sin(rx), crx = Math.cos(rx);
  for (const s of flat) { v.set(Math.abs(cx) * s.a + Math.abs(sx) * s.b, crx * s.th / 2 + srx * (Math.abs(sx) * s.a + Math.abs(cx) * s.b), 0); x0 = Math.min(x0, s.x - v.x); x1 = Math.max(x1, s.x + v.x); y0 = Math.min(y0, s.y - v.y); y1 = Math.max(y1, s.y + v.y); }
  const k = Math.min(r.w / (x1 - x0), r.h / (y1 - y0)) * 0.93;
  const at = { x: r.x + r.w / 2 - ((x0 + x1) / 2) * k, y: -(r.y + r.h / 2) - ((y0 + y1) / 2) * k, scale: k };
  return { list: place(list, { ...at, rx, ry, wall }), at };
}

export async function start({ onReady, first }) {
  const fonts = document.fonts; await Promise.all([fonts.load('900 60px "Commissioner Variable"', 'ΤΕΦ12'), fonts.load('800 60px "Commissioner Variable"', '2019'), fonts.load('700 30px "Commissioner Variable"', 'αβγabc')]);
  const host = document.getElementById('stage'), spots = [...document.querySelectorAll('[data-spot]')]; if (!spots.length) return;
  const stage = new Stage(host, { dpr: innerWidth < 760 ? 2 : 1.75 }), names = [...new Set(spots.map((s) => s.dataset.state))], has = (n) => spots.some((s) => s.dataset.spot === n);
  const print = forms(stage.renderer, COLORS, has('years') ? Array.from({ length: new Date().getFullYear() - 2001 }, (_, i) => String(2002 + i)) : null);
  // neighbours in the page that share a name are one arrangement
  const states = []; for (const el of spots) { const last = states.at(-1); if (last && last.name === el.dataset.state) last.els.push(el); else states.push({ name: el.dataset.state, els: [el], off: new Vector3(), plane: WALL, shade: el.dataset.state === 'map' || el.closest('.g-white') ? PINK : el.closest('.g-ink') ? BLACK : DARK });
    // the loose papers file themselves while their words are being read
    if (el.dataset.state === 'loose') states.push({ ...states.at(-1), name: 'files', off: new Vector3() }); }
  const pileEl = document.querySelector('.spot-pile'), town = { el: document.querySelector('.spot-map'), at: states.findIndex((s) => s.name === 'map') }; let model, asked = false, folder;
  const pins = { office: document.querySelector('.pin-office'), metro: document.querySelector('.pin-metro') };
  let sheets, W = 0, H = 0, pageH = 0;

  const elTop = (s) => box(s.els[0]);
  function arrange() {
    stage.resize(); W = stage.w; H = stage.vh; pageH = document.documentElement.scrollHeight; const lists = states.map((s) => {
      let list = []; s.rects = s.els.map(box); s.off.set(0, 0, 0);
      s.els.forEach((el, i) => {
        const n = s.name === 'files' ? 'files' : el.dataset.spot, r = s.rects[i];
        if (n === 'loose') { s.plane = WALL; list.push(...loose(104, { x0: r.x + r.w * (W < 981 ? 0 : 0.21), x1: r.x + r.w + W * (W < 981 ? 0 : 0.03), y0: -(r.y + r.h * 0.94), y1: -(r.y + r.h * 0.06), size: Math.min(150, Math.max(r.w * 0.2, 88)), z0: -260, z1: 260, floor: -300, prints: CODES.length })); return; }
        if (n === 'map') { const t = r.h * (W < 760 ? 0.17 : 0.24); s.size = t; s.plane = floorPlane(0.62); list.push(...place(shapes.mark(200, 96), { x: 0, y: 0, scale: t / 573, rx: 0.34, ry: -0.42 })); return; }
        if (n === 'mark') {
          const hero = el.hasAttribute('data-hero'), k = hero ? r.h / 573 : Math.min(r.h / 640, r.w / 560);
          s.plane = WALL; list.push(...place(shapes.mark(170, 96), { x: r.x + (hero ? (238.5 * k) / 0.93 : r.w / 2), y: -(r.y + r.h / 2), scale: k, rx: 0.2, ry: -0.42, cy: 286, wall: 46 * k })); return;
        }
        s.plane = floorPlane(SET[n][0]); const f = fit(shapes[n](), n === 'files' && W > 980 ? { x: r.x - r.w * 0.1, y: r.y - r.h * 0.12, w: r.w * 1.12, h: r.h * 1.24 } : n === 'rise' && W > 980 ? { ...r, w: r.w * 0.93 } : n === 'pile' ? { ...r, y: r.y + r.h * 0.2, h: r.h * 0.8 } : r, SET[n]); list.push(...f.list); if (n === 'pile') s.foot = f.at;
      });
      return list;
    });
    const count = Math.max(...lists.map((l) => l.length));
    if (!sheets || sheets.count < count) {
      if (sheets) { stage.scene.remove(sheets.shadow, sheets.mesh); sheets.dispose(); }
      sheets = new Sheets({ count, states: states.length, colors: COLORS, deeps: DEEPS, print: print.texture, atlas: print.atlas, paperShade: '#ffe3de' }); stage.scene.add(sheets.shadow, sheets.mesh);
    }
    lists.forEach((l, i) => sheets.set(i, l)); sheets.u.uPokeR.value = Math.max(70, W * 0.075); sheets.u.uArc.value = Math.min(520, W * 0.42);
    // when each change happens: the next object is complete by the time its middle is well inside the window
    const last = Math.max(0, pageH - H); let from = 0;
    states.forEach((s, i) => {
      if (!i) return; const p = states[i - 1], a = p.rects.at(-1), b = s.rects[0], lo = a.y + a.h / 2 - H * 0.2, hi = Math.min(last - 4, b.y + Math.min(b.h, H) / 2 - H * 0.6);
      s.leap = W < 981 || p.name === 'files' || s.name === 'map' || p.name === 'map' || b.y - (a.y + a.h) > H * 0.75;
      let t1 = hi, t0 = Math.max(lo, hi - H * 0.75); if (t1 - t0 < H * 0.42) { const m = (t0 + t1) / 2; t0 = m - H * 0.21; t1 = Math.min(last - 4, m + H * 0.21); }
      const mid = b.y + b.h / 2; if (s.name === 'loose') t1 = mid - H * 0.9; if (s.name === 'files') { t0 = mid - H * 0.86; t1 = mid - H * 0.5; s.leap = false; }
      s.t0 = Math.max(from, t0); s.t1 = Math.max(s.t0 + 40, t1); from = s.t1;
    });
    if (pileEl) { const st = states.find((s) => s.name === 'pile'); folder ??= new Folder(stage, COLORS, DEEPS); folder.place(st.foot, SET.pile, st.off); folder.sheets.u.uShadowC.value.copy(st.shade); }
    dirty = true;
  }

  let dirty = true, target = 0, at = -1, vel = 0, breath = 0, clock = 0, prev = 0, running = false, turn = 0;
  const poke = { x: 0, y: 1e6, tx: 0, ty: 1e6, push: 0, want: 0, yaw: 0 }, show = first ? { t: 0 } : null; let hello = null;
  const progress = (y) => { let v = 0; for (let i = 1; i < states.length; i++) v = Math.max(v, y <= states[i].t0 ? 0 : i - 1 + clamp((y - states[i].t0) / (states[i].t1 - states[i].t0))); return v; };
  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now; lenis?.raf(now);
    const y = scrollY; target = progress(y);
    if (at < 0) at = target;
    const before = at; { const k = 9.5, a = (target - at) * k * k - 2 * k * vel; vel += a * dt; at += vel * dt; if (Math.abs(target - at) < 5e-4 && Math.abs(vel) < 2e-3) { at = target; vel = 0; } at = clamp(at, 0, states.length - 1); }
    const i = Math.min(states.length - 2, Math.floor(at)), u = sheets.u, A = states[Math.max(0, i)], B = states[i + 1] || A;
    // paper in the air settles a few seconds after the last move, so nothing on the page moves for ever
    const moved = Math.abs(y - (frame.y ?? y)); frame.y = y; breath = clamp(breath + (moved > 0.5 || before !== at ? 1 : -1) * dt * (moved > 0.5 ? 3 : 0.24)); clock += dt * breath * breath;
    u.uTime.value = clock; u.uA.value = Math.max(0, i); u.uB.value = states[i + 1] ? i + 1 : Math.max(0, i); u.uT.value = states[i + 1] ? at - i : 0; u.uSpread.value = 0.9; u.uLeap.value = B !== A && B.leap ? 1 : 0;
    // the finger, or the greeting that runs down the mark once
    if (hello) { hello.t += dt; const h = hello, p = clamp(h.t / h.d); poke.x = h.x; poke.y = h.y0 + (h.y1 - h.y0) * (1 - (1 - p) ** 2); poke.push = Math.sin(p * Math.PI) * h.a; poke.yaw = poke.push / 90; if (p >= 1) { hello = null; poke.y = poke.ty = 1e6; poke.want = 0; } }
    else { const f = 1 - Math.exp(-dt * 12); poke.x += (poke.tx - poke.x) * f; poke.y += (poke.ty - poke.y) * f; poke.push += (poke.want - poke.push) * (1 - Math.exp(-dt * (poke.want > poke.push ? 14 : 3.2))); poke.want *= Math.exp(-dt * 5); poke.yaw = poke.push / 110; if (poke.push < 0.15) poke.push = poke.yaw = 0; }
    u.uPoke.value.set(poke.x, poke.y, poke.push, poke.yaw);
    // the folder sticks to the window while the list scrolls past, so ask the page where it is
    for (const s of A === B ? [A] : [A, B]) if (s.name === 'pile') { const r = box(s.els[0]); s.off.set(r.x - s.rects[0].x, -(r.y - s.rects[0].y), 0); }
    let mapOn = false;
    if (town.el) {
      const r = states[town.at].rects[0], near = r.y - y < H * 3.5 && r.y + r.h > y - H;
      if (near) fetchTown();
      if (model && r.y < y + H + stage.pad && r.y + r.h > y - stage.pad) {
        const goal = clamp((y + H - r.y) / (H + r.h)), up = clamp((y + H - r.y) / Math.min(H, r.h) - 0.12); turn += (goal - turn) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - turn) < 3e-4) turn = goal; else dirty = true;
        const want = clamp(up * 1.25), rs = model.rise; rs.value += (want - rs.value) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - rs.value) < 1e-3) rs.value = want; else dirty = true;
        model.look(r.w / r.h, turn); mapOn = true;
        const o = model.at(model.office, r), s = states[town.at]; s.off.set(o.x, -o.y, 0);
        const m = model.at(model.metro, r); pins.office.style.transform = `translate3d(${(o.x - r.x).toFixed(1)}px,${(o.y - r.y + 14).toFixed(1)}px,0) translateX(-50%)`; pins.metro.style.transform = `translate3d(${(m.x - r.x).toFixed(1)}px,${(m.y - r.y).toFixed(1)}px,0) translate(-50%,calc(-100% - 18px))`;
      } else if (!model) { const s = states[town.at]; s.off.set(r.x + r.w * 0.55, -(r.y + r.h * 0.45), 0); }
    }
    u.uOffA.value.copy(A.off); u.uOffB.value.copy(B.off); u.uPlaneA.value.copy(A.plane); u.uPlaneB.value.copy(B.plane); u.uShadowC.value.copy(A.shade).lerp(B.shade, u.uT.value);
    const flying = folder?.step(dt, at, states.findIndex((s) => s.name === 'pile'), states.find((s) => s.name === 'pile')?.off);
    const live = lenis?.isScrolling || moved || before !== at || vel || breath > 0 || poke.push || hello || flying || dirty;
    if (live) { dirty = false; stage.look(y); const R = stage.renderer; R.autoClear = false; R.setScissorTest(false); R.setViewport(0, 0, stage.w, stage.h); R.clear();
      if (mapOn) { const r = states[town.at].rects[0], bottom = stage.h - (r.y - stage.top) - r.h; R.setViewport(r.x, bottom, r.w, r.h); R.setScissor(r.x, bottom, r.w, r.h); R.setScissorTest(true); R.render(model.scene, model.camera); R.setScissorTest(false); R.setViewport(0, 0, stage.w, stage.h); R.clearDepth(); }
      stage.draw(); quiet = 0; pace(dt); } else quiet++;
    // sleep when nothing moves; anything that could move something wakes it
    if (quiet > 20) { running = false; return; } requestAnimationFrame(frame);
  }
  // the map is prepared in small steps while nothing else happens
  const idle = () => new Promise((ok) => ('requestIdleCallback' in window ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 60)));
  async function fetchTown() { if (asked) return; asked = true; try { const m = await Town.load(stage.renderer, idle); await stage.renderer.compileAsync(m.scene, m.camera); model = m; wake(); } catch { /* the page is complete without it */ } }
  let quiet = 0; const wake = () => { quiet = 0; if (!running && !document.hidden) { running = true; prev = performance.now(); requestAnimationFrame(frame); } };
  // a slow graphics card gets fewer dots, never fewer frames
  let slow = 0, seen = 0; const pace = (dt) => { if (++seen < 30) return; slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 0.35); if (slow > 24 && stage.maxDpr > 1) { stage.maxDpr = Math.max(1, stage.maxDpr - 0.375); slow = 0; stage.resize(); dirty = true; } };

  const lenis = matchMedia('(pointer: fine)').matches ? new Lenis({ lerp: 0.11, anchors: false, autoRaf: false }) : null;
  arrange(); await stage.renderer.compileAsync(stage.scene, stage.camera);
  addEventListener('scroll', wake, { passive: true }); lenis?.on('virtual-scroll', wake); addEventListener('wheel', wake, { passive: true });
  let size = `${innerWidth}`, wait; const again = () => { clearTimeout(wait); wait = setTimeout(() => { arrange(); wake(); }, 120); };
  // a phone's address bar changes the height all the time: only a new width, or a page that grew, needs new places
  addEventListener('resize', () => { if (`${innerWidth}` !== size || matchMedia('(pointer: fine)').matches) { size = `${innerWidth}`; again(); } }); new ResizeObserver(() => { if (document.documentElement.scrollHeight !== pageH) again(); }).observe(document.body);
  document.addEventListener('visibilitychange', wake);
  const touch = (x, y, v) => { if (hello) return; if (poke.push < 0.5) { poke.x = x; poke.y = -(y + scrollY); } poke.tx = x; poke.ty = -(y + scrollY); poke.want = Math.min(95, poke.want + v * 1.1); wake(); };
  let px = 0, py = 0; addEventListener('pointermove', (e) => { const v = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; if (v < 200) touch(px, py, v); }, { passive: true });
  addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; touch(px, py, 40); }, { passive: true });
  running = true; prev = performance.now(); frame(prev); document.documentElement.classList.add('live'); onReady?.();
  if (spots[0].hasAttribute('data-hero') && scrollY < H * 0.4) { const r = states[0].rects[0]; hello = { t: 0, d: show ? 1.9 : 1.2, a: show ? 120 : 60, x: r.x + r.w / 2, y0: -(r.y - 60), y1: -(r.y + r.h + 60) }; wake(); }
  if (town.el && matchMedia('(pointer: fine)').matches) setTimeout(fetchTown, 2600);
  return { add: (n, text, from) => { folder?.add(n, text, from); wake(); }, remove: (n) => { folder?.remove(n); wake(); }, scrollTo: (el) => { lenis ? lenis.scrollTo(el, { offset: -24, duration: 1.1 }) : el.scrollIntoView({ behavior: 'smooth' }); wake(); }, wake };
}
