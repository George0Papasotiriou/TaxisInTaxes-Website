// The things the sheets can become. Every function returns sheets in its own units, y up, standing on y = 0, centred on x and z.
// Tones: 0 red, 1 white, 2 ink, 3 blush. Proportions of the T are measured from the firm's own logo file (477 x 573).
const S = (x, y, z, a, b, th, tone = 0, more = {}) => ({ x, y, z, a, b, r: 1.2, th, tone, ...more });

export function mark(depth = 150, n = 96) {
  const H = 573, out = [];
  // [from, to, how many sheets, pieces at a height (left, right in logo pixels)]
  const stem = (y) => [y < 444 ? 162 : 162 + (y - 444) * (44 / 67), 206.5], stemR = (y) => [281, y < 444 ? 326.5 : 326.5 - (y - 444) * (45 / 67)];
  const mid = (y) => (y < 532 ? [222, 265.5] : [222 + (y - 532) * (21 / 41), 265.5 - (y - 532) * (21 / 41)]);
  const bands = [
    [0, 46.5, () => [[0, 477]]], [46.5, 64, () => [[0, 47.5], [222, 265.5], [440, 477]]], [64, 107, () => [[0, 206.5], [222, 265.5], [281, 477]]],
    [107, 511, (y) => [stem(y), mid(y), stemR(y)]], [511, 573, (y) => [mid(y)]],
  ];
  for (const [y0, y1, f] of bands) {
    const k = Math.max(1, Math.round(((y1 - y0) / H) * n)), th = (y1 - y0) / k;
    for (let i = 0; i < k; i++) { const y = y0 + (i + 0.5) * th; for (const [l, r] of f(y)) if (r - l > 1) out.push(S((l + r) / 2 - 238.5, H - y, 0, (r - l) / 2, depth / 2, th, 0, { order: (y / H) })); }
  }
  // the tip lands first, the bar last
  for (const s of out) s.order = 0.02 + 0.96 * (s.y / H);
  return out;
}

const RED = 0, WHITE = 1, INK = 2, BLUSH = 3;
/** One height of a building: pieces from left to right with holes, and what is seen through the holes. */
const row = (out, y, th, half, b, holes, tone, extra) => {
  let x = -half; const cuts = holes.filter((h) => y > h.y0 && y < h.y1).sort((p, q) => p.x0 - q.x0);
  for (const h of cuts) { out.push(S((x + h.x0) / 2, y, 0, (h.x0 - x) / 2, b, th, tone, extra)); x = h.x1; }
  out.push(S((x + half) / 2, y, 0, (half - x) / 2, b, th, tone, extra));
  for (const h of cuts) out.push(S((h.x0 + h.x1) / 2, y, -(h.in ?? 16), (h.x1 - h.x0) / 2 + 2, b - 2, th, h.tone, extra));
};
const lift = (out) => { const top = Math.max(...out.map((s) => s.y)); for (const s of out) s.order = 0.02 + 0.96 * (s.y / top); return out; };

export function house() {
  const out = [], th = 7, holes = [{ x0: -92, x1: -34, y0: 0, y1: 128, tone: INK }, { x0: 22, x1: 104, y0: 56, y1: 128, tone: RED, in: 12 }];
  for (let i = 0; i < 27; i++) row(out, (i + 0.5) * th, th, 140, 105, holes, WHITE);
  // roof: each sheet a little shorter than the one under it
  for (let i = 0; i < 24; i++) out.push(S(0, 189 + (i + 0.5) * 6, 0, 172 * (1 - i / 25), 128, 6, RED));
  for (let i = 0; i < 13; i++) out.push(S(86, 236 + (i + 0.5) * 7, -30, 17, 17, 7, i > 10 ? RED : WHITE));
  return lift(out);
}

export function block(floors = 9) {
  const out = [], f = 44;
  for (let k = 0; k < floors; k++) {
    const y = k * f, w = k < floors - 2 ? 118 : 84, dx = k < floors - 2 ? 0 : -34;
    // a floor slab of two sheets, then the glass set back, with white uprights
    for (let i = 0; i < 2; i++) out.push(S(dx, y + 3.5 + i * 7, 0, w, 92, 7, WHITE));
    for (let i = 0; i < 4; i++) {
      const yy = y + 14 + (i + 0.5) * 7.5;
      if (k === 0) { out.push(S(-72, yy, -8, 38, 78, 7.5, INK), S(72, yy, -8, 38, 78, 7.5, INK), S(0, yy, -14, 34, 76, 7.5, RED)); } else out.push(S(dx, yy, 0, w - 9, 83, 7.5, INK));
    }
  }
  for (let i = 0; i < 2; i++) out.push(S(-34, floors * f + 3.5 + i * 7, 0, 84, 92, 7, WHITE));
  for (let i = 0; i < 4; i++) out.push(S(-64, floors * f + 14 + (i + 0.5) * 7, -20, 26, 30, 7, RED));
  return lift(out);
}

export function temple() {
  const out = [], W = 240, D = 120; let y = 0;
  for (let i = 0; i < 6; i++) { out.push(S(0, y + 5, 0, W + 34 - Math.floor(i / 2) * 15, D + 34 - Math.floor(i / 2) * 15, 10, WHITE)); y += 10; }
  const n = 19, h = 10, base = y;
  for (let c = 0; c < 6; c++) {
    const x = -W + 26 + c * ((2 * W - 52) / 5);
    // a shaft leans in as it climbs, a little fuller below the middle, as the real ones do
    for (let i = 0; i < n; i++) { const t = i / n, r = 25 * (1 - 0.2 * t * t - 0.02 * t); out.push({ ...S(x, base + (i + 0.5) * h, D - 30, r, r, h, WHITE), r }); }
    out.push({ ...S(x, base + n * h + 4, D - 30, 29, 29, 8, WHITE), r: 29 }, S(x, base + n * h + 12, D - 30, 32, 32, 8, WHITE));
  }
  for (let i = 0; i < 19; i++) out.push(S(0, base + (i + 0.5) * h, -40, W - 50, 60, h, INK)); // the room behind
  y = base + n * h + 16;
  for (let i = 0; i < 2; i++) { out.push(S(0, y + 6, 0, W, D, 12, WHITE)); y += 12; }
  for (let i = 0; i < 2; i++) { out.push(S(0, y + 6, 0, W - 5, D - 5, 12, RED)); y += 12; }
  out.push(S(0, y + 4, 0, W + 16, D + 16, 8, WHITE)); y += 8;
  for (let i = 0; i < 16; i++) out.push(S(0, y + 3, 0, (W + 12) * (1 - i / 16.6), D + 12, 6, i < 1 ? WHITE : RED)), (y += 6);
  return lift(out);
}

/** Five stacks that grow: the client's own paper in white, and on it, in red, what a programme adds. The top sheet names the programme. */
export function rise() {
  const out = [], th = 8;
  for (let k = 0; k < 5; k++) {
    const x = -252 + k * 126, own = 5 + k * 5, more = 2 + k * 5, n = own + more;
    for (let i = 0; i < n; i++) out.push(S(x, (i + 0.5) * th, 0, 54, 40, th, i < own ? WHITE : RED, { print: i === n - 1 ? 7 + (k % 2) : 0 }));
  }
  return lift(out);
}

/** One pile for every year since 2002, one sheet higher each year. The top sheet carries the year. */
export function years(first = 2002, last = new Date().getFullYear(), tone = WHITE) {
  const out = [], n = last - first + 1, cols = 5, dx = 152, dz = 112, th = 9;
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols), rows = Math.ceil(n / cols), x = (c - (cols - 1) / 2) * dx, z = -(r - (rows - 1) / 2) * dz;
    for (let k = 0; k <= i; k++) out.push(S(x, (k + 0.5) * th, z, 66, 47, th, tone, { order: Math.min(0.99, (i + k / (i + 1)) / n), print: k === i ? i + 1 : 0 }));
  }
  return out;
}

/** The visitor's own folder, lying open and empty: two covers of a few sheets each, blush inside, a tab at the back. Papers land on the right side. */
export function pile() {
  const out = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) out.push(S(s * 178, i * 6 + 3, 0, 170, 124, 6, RED, { print: i === 3 ? (s < 0 ? 9 : 10) : -1 - RED }));
  for (let i = 0; i < 3; i++) out.push(S(0, i * 6 + 3, 0, 9, 122, 6, RED, { print: -1 - RED }));
  for (let i = 0; i < 2; i++) out.push(S(270, i * 6 + 9, -134, 56, 24, 6, RED, { print: -1 - RED }));
  return out.map((s, i) => ({ ...s, order: 0.02 + 0.9 * (i / 13) }));
}

/** The loose papers, filed: eight squared stacks, one for each code. Sheet i lies in stack i % 8, the same code it carried in the air. */
export function files(n = 104) {
  const out = [];
  for (let i = 0; i < n; i++) { const c = i % 8, k = Math.floor(i / 8), col = c % 2, row = Math.floor(c / 2); out.push(S((col - 0.5) * 168, (k + 0.5) * 6.5, (row - 1.5) * 124, 70, 49.5, 6.5, RED, { print: c + 1, order: Math.min(0.99, (k + c / 8) / 13) })); }
  return out;
}

/** The scales on the legal page: a stepped foot, a post, a beam, two pans, each with its own pile of paper, level. */
export function scales() {
  const out = [], disc = (x, y, r, th, tone, more) => out.push({ ...S(x, y, 0, r, r, th, tone, more), r });
  for (let i = 0; i < 6; i++) disc(0, 5 + i * 10, 96 - Math.floor(i / 2) * 22, 10, i > 3 ? RED : WHITE);
  for (let i = 0; i < 34; i++) disc(0, 64 + i * 10, 13, 10, i % 17 === 16 ? RED : WHITE);
  for (let i = 0; i < 4; i++) disc(0, 404 + i * 9, 24 - i * 5, 9, RED);
  for (let i = 0; i < 3; i++) out.push({ ...S(0, 372 + i * 8, 0, 250 - Math.abs(i - 1) * 22, 9, 8, RED), r: 8 });
  for (const s of [-1, 1]) {
    const x = s * 222;
    // each cord is a row of small sheets, so it is made of paper too
    for (let c = 0; c < 3; c++) { const a = (c / 3) * Math.PI * 2 + 0.5, X = Math.cos(a) * 82, Z = Math.sin(a) * 82; for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26; out.push({ ...S(x + X * (1 - t), 158 + t * 212, Z * (1 - t), 3.2, 3.2, 8.4, WHITE), r: 3 }); } }
    for (let i = 0; i < 3; i++) disc(x, 134 + i * 8, 78 + i * 7, 8, RED);
    for (let i = 0; i < 7; i++) out.push(S(x, 161 + i * 6, 0, 46, 33, 6, WHITE, { yaw: 0.2 * s + ((i * 5) % 4) * 0.05, print: i === 6 ? 4 + s : 0 }));
  }
  return lift(out);
}
