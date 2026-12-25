// One transparent canvas over the page. One unit is one page pixel at depth 0, and the world hangs from the page's top left
// corner (x to the right, y downwards is negative). The canvas is a little taller than the window and moves with the page,
// so letters and sheets can never slide apart while a phone scrolls.
import { PerspectiveCamera, Scene, WebGLRenderer, LinearSRGBColorSpace, NoToneMapping } from 'three';
export class Stage {
  constructor(host, { extra = 0.18, dpr = 1.75 } = {}) {
    this.host = host; this.extra = extra; this.maxDpr = dpr;
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = LinearSRGBColorSpace; this.renderer.toneMapping = NoToneMapping; this.renderer.setClearColor(0, 0);
    this.canvas = this.renderer.domElement; this.canvas.setAttribute('aria-hidden', 'true'); host.append(this.canvas);
    this.scene = new Scene(); this.camera = new PerspectiveCamera(20, 1, 100, 20000);
    this.top = -1; this.resize();
  }
  resize() {
    this.w = document.documentElement.clientWidth; this.vh = innerHeight; this.pad = Math.round(this.vh * this.extra); this.h = this.vh + 2 * this.pad;
    this.page = document.documentElement.scrollHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.maxDpr)); this.renderer.setSize(this.w, this.h);
    this.camera.aspect = this.w / this.h; this.camera.position.z = this.h / 2 / Math.tan((this.camera.fov * Math.PI) / 360); this.camera.near = this.camera.position.z * 0.3; this.camera.far = this.camera.position.z * 3; this.camera.updateProjectionMatrix(); this.top = -1e9;
  }
  /** scroll in page pixels */
  look(scroll) {
    const top = Math.round(scroll - this.pad);
    if (top !== this.top) { this.top = top; this.canvas.style.transform = `translate3d(0,${top}px,0)`; this.camera.position.x = this.w / 2; this.camera.position.y = -(top + this.h / 2); }
  }
  draw() { this.renderer.render(this.scene, this.camera); }
}
