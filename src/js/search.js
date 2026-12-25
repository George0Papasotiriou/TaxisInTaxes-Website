// Finds a service by the visitor's own words: accents, capitals, final sigma and Greek typed with Latin letters all count as the same.
const GREEKLISH = [['ου', 'ou'], ['αι', 'e'], ['ει', 'i'], ['οι', 'i'], ['υι', 'i'], ['αυ', 'av'], ['ευ', 'ev'], ['μπ', 'b'], ['ντ', 'd'], ['γκ', 'g'], ['γγ', 'g'], ['τσ', 'ts'], ['θ', 'th'], ['χ', 'x'], ['ψ', 'ps'], ['ξ', 'ks'], ['α', 'a'], ['β', 'v'], ['γ', 'g'], ['δ', 'd'], ['ε', 'e'], ['ζ', 'z'], ['η', 'i'], ['ι', 'i'], ['κ', 'k'], ['λ', 'l'], ['μ', 'm'], ['ν', 'n'], ['ο', 'o'], ['π', 'p'], ['ρ', 'r'], ['σ', 's'], ['τ', 't'], ['υ', 'i'], ['φ', 'f'], ['ω', 'o']];
export const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/['’.]/g, '');
// one sound, one spelling: works for real Greek and for Greek typed in Latin letters
export const sound = (s) => { let t = plain(s); for (const [g, l] of GREEKLISH) t = t.replaceAll(g, l); return t.replace(/ph/g, 'f').replace(/ch|^h(?=[aeiory])/g, 'x').replace(/(?<!t)h/g, 'i').replace(/3/g, 'ks').replace(/8/g, 'th').replace(/w/g, 'o').replace(/ei|oi|y|u(?!$)/g, (m) => (m === 'u' ? 'u' : 'i')).replace(/ai/g, 'e').replace(/dh/g, 'd').replace(/nt/g, 'd').replace(/mp/g, 'b').replace(/gk|gg/g, 'g'); };
const words = (s) => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** items: [id, text, hint, group]. What is searched: the line itself, its hidden hints and its group. */
export function index(items) { return items.map(([id, text, hint, group]) => { const all = `${text} ${hint || ''} ${group || ''}`; return { id, text, group, a: words(plain(all)), b: words(sound(all)), main: words(plain(text)), hint: words(plain(hint || '')) }; }); }
const SMALL = new Set(words(plain('και ή σε στο στα στη στην στον στους στις με για από το τα την της του των τον τους τις ο η οι ένα έναν μια μία θέλω θέλουμε χρειάζομαι πρέπει να θα είμαι είναι έχω έχουμε κάνω κάποιον κάποιο πως πώς τι πού που μου μας σας ότι αν δεν a an the and or of for my our i we am is are have has do can you need want would like to in on at with from someone some it how what where de la le les des du un une et ou pour mon ma mes je nous suis est ai avons veux voudrais dois quelqu qu que qui comment a au aux en dans sur avec')));
const hit = (list, w) => list.some((x) => x.startsWith(w) || (w.length > 5 && x.startsWith(w.slice(0, Math.max(5, w.length - 2)))));
/** Works for a word and for a whole sentence: words nobody uses in the list are ignored, rare words count for more, and only the lines close to the best one stay. */
export function find(ix, q) {
  let w = [...new Set(words(plain(q)))]; const big = w.filter((x) => !SMALL.has(x)); if (big.length) w = big; w = w.slice(0, 40); if (!w.length) return [];
  const score = new Map(); let used = 0;
  for (const x of w) {
    const snd = x.length > 2 ? sound(x) : null, got = []; for (const it of ix) { const n = it.hint.includes(x) ? (hit(it.main, x) ? 1.5 : 1.4) : hit(it.a, x) ? (hit(it.main, x) ? 1.3 : 1) : snd && hit(it.b, snd) ? 0.8 : 0; if (n) got.push([it, n]); }
    if (!got.length) continue; used++; const rare = 0.4 + Math.log(ix.length / got.length); for (const [it, n] of got) { const r = score.get(it) || { n: 0, k: 0 }; r.n += n * rare; r.k++; score.set(it, r); }
  }
  if (!used) return []; const all = [...score].map(([it, r]) => ({ it, n: r.n * (0.6 + 0.4 * (r.k / used)) })).sort((p, r) => r.n - p.n), best = all[0].n;
  return all.filter((r) => used === 1 || r.n >= best * 0.42).map((r) => r.it);
}
