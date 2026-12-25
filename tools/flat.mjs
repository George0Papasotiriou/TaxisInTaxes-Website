// Flat drawings that hold the place while a picture is late. Classes r w k b are the four colours: red, white, ink, blush.
const rects = (a) => a.map(([c, x, y, w, h]) => `<path class="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`).join('');
const sheet = ([x, y, a]) => `<g transform="rotate(${a} ${x + 12} ${y + 9})"><path class="b" d="M${x} ${y}h26v18h-26z"/><path class="r" d="M${x + 3} ${y + 3}h9v4h-9z"/><path class="k" d="M${x + 3} ${y + 10}h20v1h-20z"/></g>`;
const FLAT = {
  mark: ['0 0 477 573', '<path class="r" d="M0 0H477V107H326.500V444L281 512V64H440V46.500H265.500V540L243.500 573L222 540V46.500H47.500V64H206.500V512L162 444V107H0Z"/>'],
  loose: ['0 0 100 100', [[20, 6, 0], [54, 6, 0], [20, 29, 0], [54, 29, 0], [20, 52, 0], [54, 52, 0], [20, 75, 0], [54, 75, 0]].map(sheet).join('')],
  house: ['0 0 100 90', `${rects([['w', 16, 42, 68, 44], ['k', 26, 58, 12, 28], ['r', 54, 56, 18, 16]])}<path class="r" d="M6 44 50 6 94 44z"/>`],
  block: ['0 0 60 100', rects(Array.from({ length: 9 }, (_, i) => [['k', 8, 9 + i * 10, 44, 7], ['w', 5, 6 + i * 10, 50, 4]]).flat())],
  pile: ['0 0 100 60', rects([['r', 74, 6, 16, 8], ['r', 4, 11, 92, 42], ['b', 7, 14, 41, 36], ['b', 52, 14, 41, 36]])],
  temple: ['0 0 120 84', `<path class="r" d="M4 28 60 4 116 28z"/>${rects([['w', 6, 28, 108, 7], ...[0, 1, 2, 3, 4, 5].map((i) => ['w', 11 + i * 18, 35, 8, 34]), ['w', 5, 69, 110, 5], ['w', 0, 74, 120, 6]])}`],
  rise: ['0 0 100 90', rects([0, 1, 2, 3, 4].flatMap((k) => { const own = 12 + k * 9, more = 5 + k * 9; return [['w', 2 + k * 20, 88 - own, 16, own], ['r', 2 + k * 20, 88 - own - more, 16, more]]; }))],
  scales: ['0 0 120 90', `${rects([['w', 57, 10, 6, 68], ['w', 42, 78, 36, 8], ['r', 10, 12, 100, 4]])}<path class="r" d="M2 54h32l-5 8H7zM86 54h32l-5 8H91z"/><path class="w" d="M18 16 4 54h2L18 19l12 35h2zM102 16 88 54h2l12-35 12 35h2z"/>`],
  years: ['0 0 100 80', rects(Array.from({ length: 25 }, (_, i) => ['w', 2 + (i % 5) * 20, 66 - Math.floor(i / 5) * 16, 16, 11]))],
  map: ['0 0 200 104', '<path class="b" d="M0 34 176 8 200 96 14 104z"/><path class="w" d="M108 14h9l-8 86h-12zM8 62 194 40v6L9 70z"/><path class="r" d="M86 24h26v7h-8v18l-5 6-5-6V31h-8z"/>'],
};
export const flat = (name) => `<svg class="flat" viewBox="${FLAT[name][0]}" aria-hidden="true" focusable="false">${FLAT[name][1]}</svg>`;
