import '@fontsource-variable/commissioner/wght.css';
import '../css/site.css';
import { askGPU, reducedMotion } from './gpu.js';
import { find, index } from './search.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement; root.classList.add('js');
const data = JSON.parse($('#tool')?.textContent || 'null'); let scene = null;

// ---- a flat drawing holds the place of a picture that is late
for (const i of $$('.still img')) { const s = i.closest('.spot'); if (!i.complete || !i.naturalWidth) { s.classList.add('late'); i.addEventListener('load', () => s.classList.remove('late'), { once: true }); } }

// ---- menu
const burger = $('.burger');
if (burger) { addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger.open) { burger.open = false; $('summary', burger).focus(); } }); addEventListener('click', (e) => { if (burger.open && !burger.contains(e.target)) burger.open = false; }); burger.addEventListener('focusout', (e) => { if (e.relatedTarget && !burger.contains(e.relatedTarget)) burger.open = false; }); }

// ---- links inside the page
addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || !scene || e.defaultPrevented || a.classList.contains('skip')) return; const to = document.getElementById(a.hash.slice(1)); if (!to) return; e.preventDefault(); scene.scrollTo(to); history.replaceState(null, '', a.hash); const f = $('h1,h2', to) || to; f.tabIndex = -1; f.focus({ preventScroll: true }); });

// ---- the folder: kept on this device until the tab closes; the site itself sends nothing
if (data && $('#folder')) {
  const T = data.text, byId = new Map(data.items.map((i) => [i[0], i])), KEY = 'folder', MAX = 12;
  let mine = []; try { mine = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter((i) => byId.has(i)).slice(0, MAX); } catch { /* private window */ }
  const list = $('.folder-list'), say = $('.folder-say'), acts = $$('.folder-act'), empty = $('.folder-empty'), dock = $('.dock-folder'), n = $('.dock-n');
  const letter = () => `${T.hello}\n\n${mine.map((i) => `- ${byId.get(i)[1]}`).join('\n')}\n\n${T.bye}\n`;
  const mail = (body) => `mailto:${data.email}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(body)}`;
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement('textarea'); t.value = text; t.className = 'vh'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } };
  function draw() {
    list.replaceChildren(...mine.map((i) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button'); s.textContent = byId.get(i)[1]; b.type = 'button'; b.textContent = T.remove; b.setAttribute('aria-label', `${T.remove}: ${byId.get(i)[1]}`); b.dataset.remove = i; li.append(s, b); return li; }));
    empty.hidden = mine.length > 0; for (const a of acts) a.hidden = !mine.length; if (dock) { dock.hidden = !mine.length; n.textContent = mine.length; }
    for (const b of $$('.add')) { const id = b.closest('li').dataset.id, on = mine.includes(id); b.setAttribute('aria-pressed', on); }
    const body = letter(), long = encodeURIComponent(body).length > 1800, send = $('#send'); send.href = mail(long ? `${T.hello}\n\n(${T.paste})\n\n${T.bye}` : body); send.toggleAttribute('data-long', long);
    try { sessionStorage.setItem(KEY, JSON.stringify(mine)); } catch { /* fine without */ }
  }
  const count = () => (mine.length === 1 ? T.one : T.many).replace('{n}', mine.length);
  function toggle(id, from) {
    if (mine.includes(id)) { mine = mine.filter((i) => i !== id); scene?.remove(id); say.textContent = mine.length ? count() : ''; }
    else if (mine.length >= MAX) { say.textContent = T.full; return; }
    else { mine.push(id); const r = from?.getBoundingClientRect(); scene?.add(id, byId.get(id)[1], r && { x: r.left + r.width / 2, y: r.top + r.height / 2 }); say.textContent = `${T.added}: ${count()}`; }
    draw();
  }
  addEventListener('click', (e) => {
    const add = e.target.closest?.('.add'); if (add) return toggle(add.closest('li').dataset.id, add);
    const rm = e.target.closest?.('[data-remove]'); if (rm) { const at = $$('[data-remove]').indexOf(rm); toggle(rm.dataset.remove); ($$('[data-remove]')[Math.min(at, mine.length - 1)] || $('#folder-h')).focus?.({ preventScroll: true }); }
  });
  $('#folder-h').tabIndex = -1;
  $('#copy').addEventListener('click', async () => { say.textContent = (await copy(letter())) ? T.copied : letter(); });
  $('#clear').addEventListener('click', () => { for (const i of [...mine]) scene?.remove(i); mine = []; say.textContent = ''; draw(); $('#folder-h').focus({ preventScroll: true }); });
  $('#send').addEventListener('click', (e) => { if (e.currentTarget.hasAttribute('data-long')) { copy(letter()); say.textContent = T.paste; } });

  // ---- search
  const box = $('.search');
  if (box) {
    const ix = index(data.items), q = $('#q'), out = $('.results'), tell = $('.count'), topics = $('.topics'); box.hidden = false;
    const run = () => {
      const v = q.value.trim(), got = v.length > 1 ? find(ix, v).slice(0, 8) : []; topics.hidden = v.length > 1;
      out.replaceChildren(...got.map((g) => { const li = document.createElement('li'), s = document.createElement('span'), sm = document.createElement('small'), b = document.createElement('button'); li.dataset.id = g.id; s.textContent = g.text; if (g.group) { sm.textContent = g.group; s.append(sm); } b.type = 'button'; b.className = 'add'; b.setAttribute('aria-label', `${T.add}: ${g.text}`); b.setAttribute('aria-pressed', mine.includes(g.id)); b.append(document.createElement('i')); li.append(s, b); return li; }));
      if (v.length < 2) tell.textContent = ''; else if (got.length) tell.textContent = got.length === 1 ? T.found1 : T.found.replace('{n}', got.length); else { const a = document.createElement('a'); a.href = `tel:${data.tel[0]}`; a.textContent = data.tel[1]; a.className = 'nw'; tell.replaceChildren(`${T.none} `, a, '.'); }
    };
    let wait; q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(run, 90); }); for (const b of $$('.tries button')) b.addEventListener('click', () => { q.value = b.textContent; run(); q.focus({ preventScroll: true }); }); if (q.value) run();
  }
  draw(); addEventListener('scene', () => mine.forEach((i) => scene.add(i, byId.get(i)[1])), { once: true });
} else { try { const n = JSON.parse(sessionStorage.getItem('folder') || '[]').length, d = $('.dock-folder'); if (n && d) { d.hidden = false; $('.dock-n').textContent = n; } } catch { /* private window */ } }

// ---- the drawing comes after the words, and only where it can run smoothly
const calm = reducedMotion() || navigator.connection?.saveData;
if (!calm) {
  // headings below the first window rise into place once
  const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('go'); e.target.classList.remove('wait'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  for (const h of $$('main .band .big, main .group h2, main .half .big')) if (h.getBoundingClientRect().top > innerHeight) { h.classList.add('wait'); seen.observe(h); }
  const later = (f) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 200));
  const begin = () => later(async () => {
    if (!$('[data-spot]') || !(await askGPU())) return;
    try { const { start } = await import('../scene/show.js'); let first = false; try { first = !sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* fine */ } scene = await start({ first }); if (scene) dispatchEvent(new Event('scene')); performance.mark('scene-ready'); } catch (e) { root.classList.remove('live'); $('#stage')?.replaceChildren(); console.warn('3D is off:', e?.message); }
  });
  // after the page has loaded, or after 3.5 seconds on a slow network
  let begun = false; const once = () => { if (!begun) { begun = true; begin(); } };
  if (document.readyState === 'complete') once(); else { addEventListener('load', once, { once: true }); setTimeout(once, 3500); }
}
