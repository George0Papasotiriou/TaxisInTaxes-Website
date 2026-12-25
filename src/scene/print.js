// What is printed on the paper: plain drawn forms carrying the codes the firm's own pages name. Not copies of official forms.
import { CanvasTexture, LinearMipmapLinearFilter, LinearFilter, Vector2 } from 'three';
export const CODES = ['Ε1', 'Ε2', 'Ε9', 'ΦΠΑ', 'ΑΦΜ', 'ΕΦΚΑ', 'ΕΣΠΑ', 'ΔΥΠΑ'];
const MARK = 'M0 0H477V107H326.500V444L281 512V64H440V46.500H265.500V540L243.500 573L222 540V46.500H47.500V64H206.500V512L162 444V107H0Z';
const W = 256, H = 181; // A4 on its side
export function forms(renderer, colors, years) {
  const list = years || [...CODES, 'mark', 'slot'], cols = years ? 5 : 4, rows = Math.ceil(list.length / cols), k = 2;
  const cv = document.createElement('canvas'); cv.width = W * k * cols; cv.height = H * k * rows;
  const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = '#fff'; c.fillRect(0, 0, W * cols, H * rows);
  const [red, , ink, blush] = colors;
  list.forEach((code, i) => {
    c.save(); c.translate((i % cols) * W, Math.floor(i / cols) * H);
    if (years) { c.fillStyle = ink; c.font = '800 88px "Commissioner Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(code, W / 2, H / 2 + 6, W - 20); c.restore(); return; }
    // the inside of the visitor's folder: the firm's mark on the left, the place for the first sheet on the right
    if (i > 7) { c.fillStyle = blush; c.fillRect(0, 0, W, H); if (code === 'mark') { c.fillStyle = red; c.translate(W / 2 - 40, 42); c.scale(0.168, 0.168); c.fill(new Path2D(MARK)); } else { c.strokeStyle = ink; c.lineWidth = 3; c.setLineDash([11, 8]); c.strokeRect(20, 18, W - 40, H - 36); c.fillStyle = ink; c.fillRect(W / 2 - 17, H / 2 - 3, 34, 6); c.fillRect(W / 2 - 3, H / 2 - 17, 6, 34); } c.restore(); return; }
    c.fillStyle = i % 3 === 1 ? ink : red; c.font = `900 ${[0, 0, 78, 62, 52][code.length]}px "Commissioner Variable", sans-serif`; c.textBaseline = 'alphabetic'; c.fillText(code, 16, 76);
    c.fillStyle = blush; c.fillRect(W - 78, 20, 62, 26); c.fillRect(W - 78, 52, 62, 26);
    c.fillStyle = ink; c.fillRect(16, 92, W - 32, 3);
    for (let r = 0; r < 4; r++) { c.fillStyle = ink; c.fillRect(16, 106 + r * 16, [96, 74, 110, 62][(r + i) % 4], 4); c.fillStyle = r === 3 ? red : blush; c.fillRect(W - 78, 103 + r * 16, 62, 10); }
    c.restore();
  });
  const t = new CanvasTexture(cv); t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { texture: t, atlas: new Vector2(cols, rows) };
}
