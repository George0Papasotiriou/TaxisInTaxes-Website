// Serves dist/: security headers, redirects from the old addresses, compression, caching. No dependencies.
// PORT comes from the host (Railway sets it). Without it the site runs on this computer only: http://localhost:4310
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { HEADERS, REDIRECTS } from '../tools/server-files.mjs';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const online = !!process.env.PORT;
const port = Number(process.env.PORT || process.argv[2] || 4310);
const DOMAIN = 'taxisintaxes.gr';
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', xml: 'application/xml; charset=utf-8', txt: 'text/plain; charset=utf-8', bin: 'application/octet-stream' };
const PACK = /^(html|css|js|json|svg|xml|txt|bin)$/;

if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('dist/ is missing: run "npm run build" first'); process.exit(1); }

// Every file is read and compressed once, at the start. Only these can ever be served.
const files = new Map();
for (const name of fs.readdirSync(root, { recursive: true })) {
  const full = path.join(root, name), key = '/' + name.split(path.sep).join('/');
  if (!fs.statSync(full).isFile() || /\/[._]/.test(key)) continue;
  const ext = path.extname(name).slice(1), raw = fs.readFileSync(full), pack = PACK.test(ext);
  files.set(key.normalize('NFC'), {
    raw, type: TYPES[ext] || 'application/octet-stream', tag: createHash('sha256').update(raw).digest('base64url').slice(0, 20), fixed: key.startsWith('/assets/'),
    br: pack && zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }), gzip: pack && zlib.gzipSync(raw, { level: 9 }),
  });
}
const old = REDIRECTS.map(([from, to]) => [new RegExp(from), to]);
const headers = { ...HEADERS };
if (!online) { headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace('; upgrade-insecure-requests', ''); delete headers['Strict-Transport-Security']; }

const server = http.createServer((req, res) => {
  const host = (req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
  const send = (code, extra = {}, body = '') => {
    // the railway.app address is only a preview: keep it out of search results so it never competes with the real domain
    if (host.endsWith('.railway.app')) extra['X-Robots-Tag'] = 'noindex';
    res.writeHead(code, { ...headers, ...(code === 304 ? {} : { 'Content-Length': Buffer.byteLength(body) }), ...extra });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { Allow: 'GET, HEAD' });
  let where, search;
  try { const u = new URL(req.url, 'http://site'); if (u.host !== 'site') return send(400); where = decodeURIComponent(u.pathname).normalize('NFC'); search = u.search; } catch { return send(400); }
  if (where === '/healthz') return send(200, { 'Content-Type': TYPES.txt, 'Cache-Control': 'no-store' }, 'ok');
  if (where.startsWith('//') || /[\0\\]/.test(where)) return send(404, { 'Content-Type': TYPES.txt }, 'Not found');

  const move = (to) => send(301, { Location: to });
  if (host === 'www.' + DOMAIN) return move(`https://${DOMAIN}${encodeURI(where)}${search}`);
  if (host === DOMAIN && req.headers['x-forwarded-proto'] === 'http') return move(`https://${DOMAIN}${encodeURI(where)}${search}`);
  for (const [from, to] of old) if (from.test(where)) return to === null ? send(410, { 'Content-Type': TYPES.txt }, 'Gone') : move(encodeURI(where.replace(from, to)));

  let file = files.get(where.endsWith('/') ? where + 'index.html' : where), code = 200;
  if (!file && files.has(where + '/index.html')) return move(encodeURI(where) + '/' + search);
  if (!file) { file = files.get('/404.html'); code = 404; }
  const tag = `"${file.tag}"`, cache = { ETag: tag, Vary: 'Accept-Encoding', 'Cache-Control': code === 404 ? 'no-store' : file.fixed ? 'public, max-age=31536000, immutable' : 'public, max-age=600' };
  if (code === 200 && (req.headers['if-none-match'] || '').replace(/W\//g, '').split(/,\s*/).includes(tag)) return send(304, cache);
  const takes = req.headers['accept-encoding'] || '', enc = file.br && /\bbr\b/.test(takes) ? 'br' : file.gzip && /\bgzip\b/.test(takes) ? 'gzip' : '';
  send(code, { 'Content-Type': file.type, ...cache, ...(enc ? { 'Content-Encoding': enc } : {}) }, enc ? file[enc] : file.raw);
});
server.on('clientError', (_, socket) => socket.writable && socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'));
server.listen(port, online ? undefined : '127.0.0.1', () => console.log(online ? `listening on ${port}` : `http://localhost:${port}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => process.exit(0)); server.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref(); });
