<div align="center">

<img src=".github/readme/cover.webp" width="100%" alt="The home page in motion: a red letter T made of paper bursts into flying tax papers, which land in eight neat, labelled stacks">

<br>

# Taxis in Taxes

**«Τάξις» is Greek for *order*. So the paperwork files itself.**

A trilingual website for an accounting office in Peristeri, Athens.<br>
Live 3D, four colours, no stock photos and no cookies.

![three.js](https://img.shields.io/badge/three.js-17131c?style=for-the-badge&logo=threedotjs&logoColor=white)
![WebGL 2](https://img.shields.io/badge/WebGL_2-d11f32?style=for-the-badge&logo=webgl&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ffc4ba?style=for-the-badge&logo=javascript&logoColor=17131c)
![Vite](https://img.shields.io/badge/Vite-17131c?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-d11f32?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Railway](https://img.shields.io/badge/Railway--ready-ffc4ba?style=for-the-badge&logo=railway&logoColor=17131c)

[The idea](#the-idea) · [Highlights](#highlights) · [Results](#results) · [How it works](#how-it-works) · [Run it](#run-it) · [Deploy](#deploy-on-railway)

</div>

<br>

## The idea

People don't visit an accountant's website for fun. They arrive with a pile of papers and a small headache.

This site turns that feeling into a story. The firm's own letter **T** is built from sheets of paper. As you scroll, it bursts into loose tax forms, and every sheet finds its place. The same papers then build whatever the visitor needs next.

<img src=".github/readme/journey.webp" width="100%" alt="Scrolling through the home page: the paper stacks rebuild themselves as a house and an office block, a Greek temple, rising stacks and a 3D map of the neighbourhood">

### Everything is a pile of paper

None of these objects is a 3D model file. Each one is a recipe for stacking sheets, and the graphics card moves the sheets from one shape to the next. The home page tells its whole story with the **same 252 sheets**.

<img src=".github/readme/objects.webp" width="100%" alt="Six objects made of paper sheets: a house, an office block, scales, a temple, rising stacks, and one pile for each year since 2002">

<br>

## Highlights

### 🔎 Search in your own words, file it in 3D

Visitors describe their problem in a whole sentence, in Greek, English or French. The search ignores accents and even reads Greek typed in Latin letters: `enoikio` finds *ενοίκιο*. Each service they add becomes a printed sheet in a 3D folder, ready to send from their own email.

<img src=".github/readme/folder.webp" width="100%" alt="Typing 'I need help with rent' finds four services; three are added and slide into a 3D folder as printed sheets">

### 📱 Made for the phone, not squeezed onto it

<img src=".github/readme/phones.webp" width="100%" alt="Four phone screens: the opening headline, the sorted stacks, the temple, and the 3D map with the office marked">

### 🗺️ A real neighbourhood in 3D

The contact map is the actual area around the office: **1,558 buildings** drawn from OpenStreetMap data and packed into a 480 KB file. Building heights are schematic. No map service, no tracking, no API key.

### 🌍 Three languages, one headline trick

*Τάξη*, *Taxes* and *Tout* all start with T, so the firm's logo opens the headline in every language.

<img src=".github/readme/langs.webp" width="100%" alt="The opening screen in Greek, English and French, each headline beginning with the same 3D letter T">

### 🎨 Four colours, one typeface

<img src=".github/readme/style.webp" width="100%" alt="The palette: blush FFC4BA, red D11F32, white FFFFFF and ink 17131C, with the word Τάξη set in Commissioner at weight 900">

<br>

## Results

<img src=".github/readme/scores.webp" width="100%" alt="Lighthouse scores: performance 98, accessibility 100, best practices 100, SEO 100">

<div align="center"><sub>Lighthouse, home page, production build on a local server, December 2026.</sub></div>

<br>

| Measured | Result |
|---|---|
| **Main content visible** | 1.4 seconds |
| **Layout shift** | 0 |
| **Smoothness** | 95 % of frames within 16.8 ms, with the processor slowed down 4× |
| **Accessibility** | 0 axe faults (WCAG 2.2 AA) on every page, at computer and phone size |
| **Smallest screen** | 320 px wide, no sideways scrolling |
| **Cookies, trackers, outside requests** | 0 |

**It still works when things go wrong.** Without JavaScript, every page is complete and readable, with still pictures of each object. With *reduced motion* switched on, nothing flies. Everything can be reached by keyboard.

<br>

## How it works

```mermaid
flowchart LR
  A["Words in 3 languages"] --> B["Node build script"]
  B --> C["24 plain HTML pages"]
  D["Shape recipes<br/>T, house, temple"] --> E["One data texture"]
  E --> F["Graphics card blends<br/>between two shapes"]
  G["Scroll position"] --> F
  F --> H["3D canvas on the page"]
  C --> I["Visitor"]
  H --> I
  style A fill:#ffc4ba,stroke:#17131c,color:#17131c
  style D fill:#ffc4ba,stroke:#17131c,color:#17131c
  style G fill:#ffc4ba,stroke:#17131c,color:#17131c
  style F fill:#d11f32,stroke:#17131c,color:#ffffff
  style H fill:#d11f32,stroke:#17131c,color:#ffffff
  style I fill:#17131c,stroke:#17131c,color:#ffffff
```

- **Hundreds of sheets, very little work.** Every sheet is an instance of the same shape. Its place, turn, size and colour sit in a texture, so the processor only sets a handful of numbers per frame.
- **HTML first.** Pages are plain files that search engines and screen readers can read at once. The 3D arrives afterwards.
- **It rests.** When nothing moves, the drawing loop stops, which saves battery.
- **Locked down.** A strict Content Security Policy allows only the site's own files: no inline scripts and nothing from other companies.
- **Moved with care.** Addresses from the old site keep working or point to the right new page.

<details>
<summary><b>What's in the folders</b></summary>

<br>

```text
content/    the words in Greek, English and French, and the search synonyms
src/js/     page behaviour and search
src/scene/  the 3D: sheets, shapes, printing, folder, town map
src/css/    one stylesheet
tools/      the build: HTML pages, sitemap, icons, security headers
server/     a small Node server with no dependencies
```

</details>

<br>

## Run it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/George0Papasotiriou/TaxisInTaxes-Website.git
cd TaxisInTaxes-Website
npm ci
npm run build
npm start
```

Then open <http://localhost:4310>.

## Deploy on Railway

[`railway.json`](railway.json) already holds the build, start and health check settings.

1. In Railway, create a new project from this GitHub repository.
2. In the service's networking settings, generate a domain to see the site online.
3. Add the real domain there too, and copy the DNS records Railway shows to the domain's provider.

The `railway.app` address tells search engines not to list it, so it never competes with the real domain.

<br>

---

<div align="center">

### Designed and developed by George Papasotiriou

[![GitHub](https://img.shields.io/badge/George0Papasotiriou-17131c?style=for-the-badge&logo=github&logoColor=white)](https://github.com/George0Papasotiriou)

<sub>The Taxis in Taxes name, logo and texts belong to the firm.<br>
Built with <a href="https://threejs.org">three.js</a> and <a href="https://github.com/darkroomengineering/lenis">Lenis</a> (MIT) and the <a href="https://fonts.google.com/specimen/Commissioner">Commissioner</a> typeface (SIL OFL). Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL).</sub>

</div>
