// Authoring helper: locate a Latin phrase in the GIRM and print its paragraph number,
// the sentence it occurs in, and the opening of the same paragraph in the 2011 English text.
// Usage: node tools/find.mjs "sacerdos sedem petit"
import { readFileSync } from 'node:fs';
import { normLatin } from './norm.mjs';
export function paragraphs(text) {
  const out = []; const re = /^\s*(\d{1,3})\.\s/gm; let m, last = null;
  while ((m = re.exec(text))) { if (last) last.end = m.index; const n = +m[1];
    if (last && n !== last.n + 1 && n !== last.n) continue; // skip stray numbers (footnotes, lists)
    last = { n, start: m.index }; out.push(last); }
  if (last) last.end = text.length; return out;
}
export function flat(s) { return normLatin(s).replace(/[^a-z]+/g, ' ').trim(); }
export function locate(laText, phrase) {
  const ps = paragraphs(laText); const q = flat(phrase); const hits = [];
  for (const p of ps) { const body = flat(laText.slice(p.start, p.end)); if ((' ' + body + ' ').includes(' ' + q + ' ')) hits.push(p.n); }
  return hits;
}
if (process.argv[1]?.endsWith('find.mjs')) {
  const la = readFileSync(new URL('./corpus/la.txt', import.meta.url), 'utf8');
  const en = readFileSync(new URL('./corpus/en.txt', import.meta.url), 'utf8');
  const enP = paragraphs(en);
  for (const q of process.argv.slice(2)) {
    const hits = locate(la, q);
    console.log(`\n### ${q}\n  paragraphs: ${hits.join(', ') || 'NOT FOUND'}`);
    for (const n of hits.slice(0, 2)) { const p = enP.find(x => x.n === n);
      if (p) console.log(`  EN ${n}: ` + en.slice(p.start, p.end).replace(/\s+/g, ' ').slice(0, 700)); }
  }
}
