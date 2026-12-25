// Puts an object's own sheets on the page: scale, turn, and position in page pixels.
import { Euler, Quaternion, Vector3 } from 'three';
// wall: the shadow falls on the page this far behind; otherwise on the floor the object stands on.
export function place(list, { x, y, z = 0, scale = 1, rx = 0, ry = 0, rz = 0, cy = 0, wall }) {
  const g = new Quaternion().setFromEuler(new Euler(rx, ry, rz)), v = new Vector3(), q = new Quaternion(), up = new Vector3(0, 1, 0);
  const n = new Vector3(0, 1, 0).applyQuaternion(g), floor = wall != null ? -wall : n.dot(new Vector3(x, y, z).add(new Vector3(0, -cy, 0).multiplyScalar(scale).applyQuaternion(g)));
  return list.map((s) => {
    v.set(s.x, s.y - cy, s.z).multiplyScalar(scale).applyQuaternion(g);
    q.copy(g); if (s.yaw) q.multiply(new Quaternion().setFromAxisAngle(up, s.yaw));
    return { ...s, x: x + v.x, y: y + v.y, z: z + v.z, q: [q.x, q.y, q.z, q.w], a: s.a * scale, b: s.b * scale, r: s.r * scale, th: s.th * scale, floor };
  });
}
const rng = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** Loose A4 sheets in a box on the page. avoid(x, y) returns true where words are. */
export function loose(n, { x0, x1, y0, y1, z0 = -120, z1 = 160, size = 60, seed = 11, avoid, prints = 8, floor = -140 }) {
  const r = rng(seed), out = [], e = new Euler(), q = new Quaternion();
  for (let i = 0; i < n; i++) {
    let x, y, tries = 0; do { x = x0 + r() * (x1 - x0); y = y0 + r() * (y1 - y0); } while (avoid?.(x, y) && ++tries < 30);
    const k = size * (0.8 + r() * 0.45); e.set(0.9 + (r() - 0.5) * 1.3, (r() - 0.5) * 1.2, (r() - 0.5) * 1.6); q.setFromEuler(e);
    out.push({ x, y, z: z0 + r() * (z1 - z0), q: [q.x, q.y, q.z, q.w], a: k * 0.707, b: k * 0.5, r: 1, th: Math.max(1.2, k * 0.022), floor, tone: 0, print: 1 + (i % prints), loose: true, order: i / n });
  }
  return out;
}
