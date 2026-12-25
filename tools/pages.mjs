// The page templates. Everything readable is in this HTML; scripts only add motion, the search and the folder.
import { funded, FIRM, HERO, LANGS, META, PATHS, SITE, TOOL, UI, extra, home, inner, services } from '../content/site.mjs';
import { flat } from './flat.mjs';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// keep phone numbers in one piece, make them and the address links
const rich = (s) => e(s).replace(/\+30 210 531 3383/g, `<a class="nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a>`).replace(/taxisintaxes@protonmail\.com/g, `<a href="mailto:${FIRM.email}">${FIRM.email}</a>`);
const HL = { el: 'el', en: 'en', fr: 'fr' }, LN = { el: ['ΕΛ', 'Ελληνικά'], en: ['EN', 'English'], fr: ['FR', 'Français'] };
export const url = (p) => encodeURI(p);
const MARK = '<svg class="mark" viewBox="0 0 477 573" width="40" height="48" aria-hidden="true" focusable="false"><path d="M0 0H477V107H326.500V444L281 512V64H440V46.500H265.500V540L243.500 573L222 540V46.500H47.500V64H206.500V512L162 444V107H0Z"/></svg>';
const NAV = ['individuals', 'businesses', 'legal', 'programmes', 'about', 'contact'];
const spot = (name, state, img, extraAttr = '') => `<div class="spot spot-${name}" data-spot="${name}" data-state="${state}"${extraAttr} aria-hidden="true">${flat(name)}${img}</div>`;

export function render(page, l, A) {
  const col = l === 'fr' ? ' :' : ':', t = (o) => e(o[l]), P = (k) => url(PATHS[k][l]), [title, desc] = META[page][l];
  const still = (id, eager) => { const s = A.stills[`${page}-${l === 'el' || page !== 'home' ? '' : l + '-'}${id}`] || A.stills[`${page}-${id}`] || (id === 'map' || id === 'pile' ? A.stills[`home-${id}`] : null); if (!s) return ''; return `<picture class="still still-${s.cls}"><source media="(max-width: 760px)" srcset="${s.m.src}" width="${s.m.w}" height="${s.m.h}"><img src="${s.d.src}" width="${s.d.w}" height="${s.d.h}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`; };
  const nav = (cls) => NAV.map((k) => `<li><a href="${P(k)}"${k === page ? ' aria-current="page"' : ''}>${t(UI.nav[k])}</a></li>`).join('');
  const langs = LANGS.map((k) => (k === l ? `<li><span aria-current="true" lang="${k}">${LN[k][0]}</span></li>` : `<li><a href="${url(PATHS[page]?.[k] || PATHS.home[k])}" hreflang="${k}" lang="${k}" title="${LN[k][1]}">${LN[k][0]}<span class="vh"> ${LN[k][1]}</span></a></li>`)).join('');
  const header = `<a class="skip" href="#main">${t(UI.skip)}</a>
<header class="top"><a class="brand" href="${P('home')}"${page === 'home' ? ' aria-current="page"' : ''}>${MARK}<span class="brand-t"><b lang="en">Taxis in Taxes</b><small>${t(UI.tagline)}</small></span></a>
<nav class="nav" aria-label="${t(UI.mainNav)}"><ul>${nav()}</ul></nav>
<ul class="langs" aria-label="${t(UI.language)}">${langs}</ul>
<details class="burger"><summary><span class="b-open">${t(UI.menu)}</span><span class="b-close">${t(UI.close)}</span></summary><nav aria-label="${t(UI.mainNav)}"><ul><li><a href="${P('home')}">${t(UI.nav.home)}</a></li>${nav()}</ul><p><a class="nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a></p></nav></details></header>`;
  const contactLines = (c) => `<dl class="lines">
<div><dt>${e(c.where)}</dt><dd>${t(UI.address)}</dd></div>
<div><dt>${e(c.phone)}</dt><dd>${e(c.person)}<br><a class="nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a><br><a class="nw" href="tel:${FIRM.tel2}">${FIRM.tel2Show}</a><br>${t(UI.hours)}</dd></div>
<div><dt>${e(c.info)}</dt><dd>${e(c.kind)}</dd></div></dl>`;
  const c = inner.contact(l);
  const act = `<p class="act"><a class="btn" href="tel:${FIRM.tel}">${t(UI.call)}${col} <span class="nw">${FIRM.telShow}</span></a> <a class="btn line" href="mailto:${FIRM.email}">${t(UI.write)}${col} <span class="nw">${FIRM.email}</span></a></p>`;
  const map = `<div class="town" role="img" aria-label="${t(UI.mapAlt)}">${spot('map', 'map', still('map'))}<span class="pin pin-office" aria-hidden="true">${t(UI.address).split(',')[0]}</span><span class="pin pin-metro" aria-hidden="true">${{ el: 'Μετρό Ανθούπολη', en: 'Anthoupoli metro', fr: 'Métro Anthoupoli' }[l]}</span></div>
<p class="credit"><a href="${FIRM.map.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${t(UI.directions)}<span class="vh"> (${t(UI.newTab)})</span></a><span>${t(UI.mapCredit)}</span></p>`;
  const contactBand = (tag) => `<section class="band g-white contact" id="contact"><div class="wrap two"><div><${tag} class="big">${e(c.h1)}</${tag}><p class="lead">${e(c.lead)}</p><p>${t(UI.seek)}</p>${tag === 'h1' && l !== 'el' ? `<p>${e(home(l).abroad.langs)}</p>` : ''}${act}</div>${contactLines(c)}</div>${map}</section>`;

  // the folder: search on the home page, straight from the lists on the service pages
  const folder = (n) => `<aside class="folder" id="folder" aria-labelledby="folder-h"><h2 id="folder-h">${t(TOOL.folder)}</h2>${spot('pile', 'pile', still('pile'))}
<div class="folder-in"><div class="folder-empty"><p>${t(TOOL.empty)}</p><p>${t(UI.call)}${col} <a class="nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a><br>${t(UI.write)}${col} <a href="mailto:${FIRM.email}">${FIRM.email}</a></p></div><ol class="folder-list"></ol><p class="folder-say" role="status"></p>
<p class="act folder-act" hidden><a class="btn" id="send" href="mailto:${FIRM.email}">${t(TOOL.send)}</a> <button type="button" class="btn line" id="copy">${t(TOOL.copy)}</button> <button type="button" class="plain" id="clear">${t(TOOL.clear)}</button></p><p class="fine folder-act" hidden>${t(TOOL.note)}</p></div></aside>`;
  const item = (s) => `<li data-id="${s.id}"><span>${rich(s.text)}</span><button type="button" class="add" aria-pressed="false" aria-label="${t(TOOL.add)}${col} ${e(s.text)}"><i></i></button></li>`;
  const next = (keys) => `<nav class="next" aria-label="${{ el: 'Περισσότερες υπηρεσίες', en: 'More services', fr: 'Autres services' }[l]}">${keys.map((k) => `<a class="next-${k}" href="${P(k)}"><span>${t(UI.nav[k])}</span></a>`).join('')}</nav>`;
  const hero = (ground, h1, sub, lead, shape, more = '') => `<section class="hero in g-${ground} hero-${page}"><div class="wrap"><nav class="crumbs" aria-label="${t(UI.crumbs)}"><a href="${P('home')}">${t(UI.nav.home)}</a><span aria-hidden="true">/</span><span aria-current="page">${t(UI.nav[page])}</span></nav><h1>${e(h1)}</h1><div class="hero-row"><div class="hero-text">${sub ? `<h2>${e(sub)}</h2>` : ''}${lead ? `<p class="lead">${rich(lead)}</p>` : ''}${more}<p class="act"><a class="btn" href="tel:${FIRM.tel}">${t(UI.call)}${col} <span class="nw">${FIRM.telShow}</span></a></p></div>${shape ? spot(shape, shape, still(shape, true), ' data-hero') : ''}</div></div></section>`;

  let main = '';
  if (page === 'home') {
    const h = home(l);
    main = `<section class="hero home g-blush"><div class="wrap"><h1 class="word word-${l}"><span class="vh">${t(HERO.read)}</span> <span class="w1" aria-hidden="true"><span class="T">${spot('mark', 'mark', still('mark', true), ' data-hero')}</span><span class="rest">${t(HERO.rest)}</span></span><span class="w2" aria-hidden="true">${t(HERO.second)}</span></h1>
<div class="hero-side"><p class="lead">${t(HERO.lead)}</p><p class="act"><a class="btn" href="#find">${t(HERO.cta)}</a> <a class="tel nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a></p></div></div></section>
<section class="band g-ink name"><div class="wrap two"><div><h2 class="big">${e(h.name)}</h2><p class="lead">${e(h.nameText)}</p><div class="read">${h.about.map((p) => `<p>${rich(p)}</p>`).join('')}<p>${rich(h.aboutContact)}</p></div><p><a class="more" href="${P('about')}">${t(UI.nav.about)}</a></p></div>${spot('loose', 'loose', still('loose'))}</div></section>
<section class="pair" aria-labelledby="serv"><h2 id="serv" class="vh">${e(h.servicesTitle)}</h2>
${[['ind', 'individuals', 'house', 'blush'], ['bus', 'businesses', 'block', 'red']].map(([k, pg, sh, g]) => `<div class="half g-${g}"><div class="half-in"><h3 class="big">${e(h[k].title)}</h3>${spot(sh, 'pair', still(sh))}<p class="lead">${e(h[k].lead)}</p><ul class="ticks">${h[k].items.map((i) => `<li>${e(i)}</li>`).join('')}</ul><p><a class="btn" href="${P(pg)}">${t(UI.more)}<span class="vh">${col} ${e(h[k].title)}</span></a></p></div></div>`).join('\n')}</section>
<section class="band g-white find" id="find"><div class="wrap split"><div class="find-l"><h2 class="big">${t(TOOL.title)}</h2><p class="lead">${t(TOOL.lead)}</p>
<div class="search" hidden><label for="q">${t(TOOL.label)}</label><input id="q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"><p class="tries">${t(TOOL.try)} ${TOOL.tries[l].map((w) => `<button type="button">${e(w)}</button>`).join(' ')}</p><p class="count" role="status"></p><ul class="results items"></ul></div>
<div class="topics">${['individuals', 'businesses'].map((k) => `<div><h3><a href="${P(k)}">${t(UI.nav[k])}</a></h3><ul>${services(k, l).map((g, i) => `<li><a href="${P(k)}#g${i + 1}">${e(g.name)}</a></li>`).join('')}</ul></div>`).join('')}</div></div>${folder()}</div></section>
<section class="band g-ink abroad"><div class="wrap split"><div><h2 class="big">${e(h.abroad.title)}</h2><p class="lead">${e(h.abroad.text)}</p><p>${e(h.abroad.langs)}</p><p class="act"><a class="btn" href="${P('contact')}">${t(UI.nav.contact)}</a> <a class="more" href="${P('about')}">${t(UI.nav.about)}</a></p></div>${spot('temple', 'temple', still('temple'))}</div></section>
<section class="band g-blush prog"><div class="wrap split"><div><h2 class="big">${t(UI.nav.programmes)}</h2><p class="lead">${e(inner.programmes(l).text[1])}</p><p class="act"><a class="btn" href="${P('programmes')}">${t(UI.more)}<span class="vh">${col} ${t(UI.nav.programmes)}</span></a></p></div>${spot('rise', 'rise', still('rise'))}</div></section>
${contactBand('h2')}`;
  } else if (page === 'individuals' || page === 'businesses') {
    const d = inner[page](l), ex = page === 'businesses' ? extra(l).slice(1, 2) : [];
    main = hero(page === 'individuals' ? 'blush' : 'red', d.h1, d.sub, d.lead, page === 'individuals' ? 'house' : 'block') +
      `<section class="band g-white lists"><div class="wrap split"><div class="find-l">${d.groups.map((g, i) => `<div class="group" id="g${i + 1}"><h2>${e(g.name)}</h2><ul class="items">${g.items.map(item).join('')}${page === 'businesses' && i === 3 ? ex.map(item).join('') : ''}</ul></div>`).join('')}</div>${folder()}</div></section>` +
      next(page === 'individuals' ? ['businesses', 'legal', 'programmes'] : ['individuals', 'legal', 'programmes']) + contactBand('h2');
  } else if (page === 'legal') {
    const d = inner.legal(l);
    main = hero('ink', d.h1, d.sub, d.lead, 'scales') + `<section class="band g-white"><div class="wrap two"><div><h2 class="big">${e(d.second)}</h2><p class="lead">${e(d.text)}</p></div><div>${d.intro ? `<p class="intro">${e(d.intro)}</p>` : ''}<ul class="ticks tall">${d.items.map((i) => `<li>${e(i)}</li>`).join('')}</ul></div></div></section>` + next(['individuals', 'businesses', 'programmes']) + contactBand('h2');
  } else if (page === 'programmes') {
    const d = inner.programmes(l), out = (u, s) => `<a class="more" href="${u}" target="_blank" rel="noopener">${e(s)}<span class="vh"> (${t(UI.newTab)})</span></a>`;
    main = hero('blush', d.h1, d.sub, d.text[0], 'rise', `<p>${out(d.link1, 'espa.gr')}</p>`) + `<section class="band g-white"><div class="wrap two">${d.text.slice(1).map((p) => `<p class="lead">${e(p)}</p>`).join('')}</div></section><section class="band g-red"><div class="wrap two"><h2 class="big">${e(d.second)}</h2><div><ul class="ticks tall">${d.items.map((i) => `<li>${e(i)}</li>`).join('')}</ul><p>${out(d.link2, 'dypa.gov.gr')}</p></div></div></section>` + next(['businesses', 'individuals', 'legal']) + contactBand('h2');
  } else if (page === 'about') {
    const d = inner.about(l);
    main = hero('red', d.h1, d.sub, d.who[0], 'years') + `<section class="band g-white"><div class="wrap three">${d.who.slice(1).map((p) => `<p>${e(p)}</p>`).join('')}</div></section><section class="band g-blush goals"><div class="wrap split"><div><h2 class="big">${e(d.second)}</h2><p class="lead">${e(d.goals[0])}</p>${d.goals.slice(1).map((p) => `<p>${e(p)}</p>`).join('')}</div>${spot('mark', 'mark', still('mark'))}</div></section>` + next(['individuals', 'businesses', 'programmes']) + contactBand('h2');
  } else if (page === 'contact') {
    main = contactBand('h1').replace('band g-white contact', 'band g-white contact first') + `<section class="band g-blush"><div class="wrap split">${`<div><h2 class="big">${t(TOOL.title)}</h2><p class="lead">${t(TOOL.lead)}</p><p class="act"><a class="btn" href="${P('home')}#find">${t(HERO.cta)}</a></p></div>`}${folder()}</div></section>`;
  } else if (page === 'privacy') {
    const d = inner.privacy(l); main = `<section class="band g-white first plain-page"><div class="wrap"><h1 class="big">${e(d.h1)}</h1><p class="lead">${e(d.lead)}</p>${d.parts.map(([h, p]) => `<h2>${e(h)}</h2><p>${e(p)}</p>`).join('')}<h2>${t(UI.nav.contact)}</h2><p>Taxis in Taxes, ${t(UI.address)}<br><a href="tel:${FIRM.tel}">${FIRM.telShow}</a><br><a href="mailto:${FIRM.email}">${FIRM.email}</a></p></div></section>`;
  }
  const footer = `<footer class="foot g-red"><div class="wrap"><a class="foot-mark" href="${P('home')}">${MARK}<b lang="en">Taxis in Taxes</b><small>${t(UI.tagline)}</small></a>
<nav aria-label="${t(UI.footNav)}"><ul><li><a href="${P('home')}">${t(UI.nav.home)}</a></li>${nav()}<li><a href="${P('privacy')}">${t(UI.nav.privacy)}</a></li></ul></nav>
<p>${t(UI.address)}<br><a class="nw" href="tel:${FIRM.tel}">${FIRM.telShow}</a>, <a class="nw" href="tel:${FIRM.tel2}">${FIRM.tel2Show}</a><br><a href="mailto:${FIRM.email}">${FIRM.email}</a><br>${t(UI.hours)}</p>
<p class="made" lang="en"><span>Designed and Developed by George Papasotiriou</span> <span class="dash">-</span> <span>Github: <a href="https://github.com/George0Papasotiriou" target="_blank" rel="noopener">George0Papasotiriou<span class="vh"> (opens in a new tab)</span></a></span></p></div></footer>
<div class="dock" role="region" aria-label="${t(UI.nav.contact)}"><a href="tel:${FIRM.tel}">${t(UI.call)}</a><a class="dock-folder" href="${/id="folder"/.test(main) ? '' : P('home')}#folder" hidden><span class="dock-n">0</span> ${t(TOOL.folder)}</a></div>`;
  const abs = (p) => SITE + url(p), can = abs(PATHS[page][l]);
  const org = { '@type': 'AccountingService', '@id': SITE + '/#office', name: FIRM.name, url: SITE + '/', logo: `${SITE}/logo.svg`, image: `${SITE}/og.png`, telephone: [FIRM.telShow, FIRM.tel2Show], email: FIRM.email, foundingDate: '2002', address: { '@type': 'PostalAddress', streetAddress: l === 'el' ? 'Δωδεκανήσου 104' : 'Dodekanisou 104', postalCode: '12134', addressLocality: l === 'el' ? 'Περιστέρι' : 'Peristeri', addressRegion: { el: 'Αθήνα, Αττική', en: 'Athens, Attica', fr: 'Athènes, Attique' }[l], addressCountry: 'GR' }, hasMap: FIRM.map, areaServed: { '@type': 'City', name: { el: 'Αθήνα', en: 'Athens', fr: 'Athènes' }[l] }, knowsLanguage: ['el', 'en'], hasOfferCatalog: { '@type': 'OfferCatalog', name: home(l).servicesTitle, itemListElement: ['individuals', 'businesses'].map((k) => ({ '@type': 'OfferCatalog', name: UI.nav[k][l], url: abs(PATHS[k][l]), itemListElement: services(k, l).map((g) => ({ '@type': 'OfferCatalog', name: g.name, itemListElement: g.items.map((i) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: i.text } })) })) })) }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' }] };
  const crumbs = page === 'home' ? [] : [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: UI.nav.home[l], item: abs(PATHS.home[l]) }, { '@type': 'ListItem', position: 2, name: UI.nav[page][l], item: can }] }];
  const tool = { lang: l, email: FIRM.email, text: Object.fromEntries(['subject', 'hello', 'bye', 'paste', 'copied', 'add', 'added', 'remove', 'none', 'found', 'found1', 'full', 'whoI', 'whoB', 'one', 'many'].map((k) => [k, TOOL[k][l]])), tel: [FIRM.tel, FIRM.telShow], items: [...['individuals', 'businesses'].flatMap((k) => services(k, l).flatMap((g) => g.items.map((i) => [i.id, i.text, i.hint, g.name]))), ...[...extra(l).slice(1, 2), funded(l)].map((i) => [i.id, i.text, i.hint, ''])] };
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${can}">
${LANGS.map((k) => `<link rel="alternate" hreflang="${k}" href="${abs(PATHS[page][k])}">`).join('')}<link rel="alternate" hreflang="x-default" href="${abs(PATHS[page].el)}">
<meta name="theme-color" content="${{ businesses: '#d11f32', about: '#d11f32', legal: '#17131c', contact: '#ffffff', privacy: '#ffffff' }[page] || '#ffc4ba'}"><meta property="og:type" content="website"><meta property="og:site_name" content="Taxis in Taxes"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${can}"><meta property="og:locale" content="${{ el: 'el_GR', en: 'en_GB', fr: 'fr_FR' }[l]}"><meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/touch.png">
<link rel="preload" href="${A.font[l === 'el' ? 'greek' : 'latin']}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${A.css}"><script type="module" src="${A.js}"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: FIRM.name, inLanguage: LANGS, publisher: { '@id': SITE + '/#office' } }, { '@type': 'WebPage', '@id': can, url: can, name: title, description: desc, inLanguage: l, isPartOf: { '@id': SITE + '/#website' }, about: { '@id': SITE + '/#office' } }, ...crumbs] }).replace(/</g, '\\u003c')}</script></head>
<body class="p-${page}" data-page="${page}"><div class="stage" id="stage"></div>
${header}
<main id="main" tabindex="-1">${main}</main>
${footer}
<script type="application/json" id="tool">${JSON.stringify(tool).replace(/</g, '\\u003c')}</script></body></html>`;
}

export function missing(A) {
  const line = (l) => `<p lang="${l}"><b>${e(UI.pageMissing[l])}</b> <a href="${url(PATHS.home[l])}">${e(UI.nav.home[l])}</a> · <a href="${url(PATHS.contact[l])}">${e(UI.nav.contact[l])}</a></p>`;
  return `<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>404 | Taxis in Taxes</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${A.css}"></head><body class="p-404"><main id="main" class="g-blush lost"><div class="wrap"><a class="brand" href="/">${MARK}<span class="brand-t"><b lang="en">Taxis in Taxes</b><small>${UI.tagline.el}</small></span></a><h1>404</h1>${LANGS.map(line).join('')}<p><a class="btn" href="tel:${FIRM.tel}">${UI.call.el}: ${FIRM.telShow}</a></p></div></main></body></html>`;
}
