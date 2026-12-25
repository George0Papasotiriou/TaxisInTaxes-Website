// Builds the whole site into dist/: styles and scripts through Vite, then every page as a plain HTML file.
import { build } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
import { LANGS, PATHS, SITE } from '../content/site.mjs'; import { missing, render, url } from './pages.mjs';
const out = 'dist'; // the slow part (scripts and styles) is only made again when something in src changed
const stamp = fs.readdirSync('src', { recursive: true }).map((f) => { const t = fs.statSync('src/' + f); return t.isFile() ? f + t.size + t.mtimeMs : ''; }).join('|'), keep = '.build';
if (!fs.existsSync(`${keep}/stamp`) || fs.readFileSync(`${keep}/stamp`, 'utf8') !== stamp) {
  await build({ logLevel: 'warn', root: 'src', publicDir: 'public', base: '/', worker: { format: 'es' }, build: { outDir: '../.build', emptyOutDir: true, manifest: true, target: 'es2022', cssCodeSplit: false, assetsInlineLimit: 0, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 900, reportCompressedSize: false, rollupOptions: { input: { site: 'src/js/site.js' } } } });
  fs.writeFileSync(`${keep}/stamp`, stamp);
}
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(keep, out, { recursive: true }); fs.rmSync(`${out}/stamp`);
const m = JSON.parse(fs.readFileSync(`${out}/.vite/manifest.json`)); fs.rmSync(`${out}/.vite`, { recursive: true });
const css = Object.values(m).find((x) => x.file.endsWith('.css'))?.file || Object.values(m).flatMap((x) => x.css || [])[0], js = Object.values(m).find((x) => x.isEntry && x.file.endsWith('.js')).file;
const woff = fs.readdirSync(`${out}/assets`).filter((f) => f.endsWith('.woff2')), font = { greek: '/assets/' + woff.find((f) => /greek-wght/.test(f)), latin: '/assets/' + woff.find((f) => /latin-wght/.test(f)) };
const stills = fs.existsSync('content/stills.json') ? JSON.parse(fs.readFileSync('content/stills.json')) : {};
// where each still sits in its box, as a small part of the stylesheet
const rules = (k) => Object.values(stills).map((s) => `.still-${s.cls}{left:${s[k].l}%;top:${s[k].t}%;width:${s[k].pw}%;height:${s[k].ph}%}`).join('');
fs.appendFileSync(`${out}/${css}`, `${rules('d')}@media(max-width:760px){${rules('m')}}`);
const A = { css: '/' + css, js: '/' + js, font, stills };
const write = (p, s) => { const f = path.join(out, ...p.split('/').filter(Boolean), 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const day = new Date().toISOString().slice(0, 10), map = [];
for (const page of Object.keys(PATHS)) for (const l of LANGS) { write(PATHS[page][l], render(page, l, A)); map.push(`<url><loc>${SITE}${url(PATHS[page][l])}</loc><lastmod>${day}</lastmod>${LANGS.map((k) => `<xhtml:link rel="alternate" hreflang="${k}" href="${SITE}${url(PATHS[page][k])}"/>`).join('')}</url>`); }
fs.writeFileSync(`${out}/404.html`, missing(A));
fs.writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${map.join('\n')}\n</urlset>\n`);
fs.writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// the icon files come from the redrawn mark
const mark = (bg, fg, s, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${573 + pad * 2} ${573 + pad * 2}"><rect width="100%" height="100%" fill="${bg}"/><path transform="translate(${pad + 48} ${pad})" fill="${fg}" d="${fs.readFileSync('src/public/logo.svg', 'utf8').match(/ d="([^"]+)/)[1]}"/></svg>`;
fs.writeFileSync(`${out}/favicon.svg`, mark('#ffffff', '#d11f32', 64, 50)); await sharp(Buffer.from(mark('#ffffff', '#d11f32', 180, 110))).png().toFile(`${out}/touch.png`); await sharp(Buffer.from(mark('#ffffff', '#d11f32', 48, 30))).resize(48).png().toFile(`${out}/favicon.png`);
const { serverFiles } = await import('./server-files.mjs'); serverFiles(out);
console.log('built', map.length, 'pages;', js, css);
