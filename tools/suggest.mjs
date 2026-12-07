// Authoring helper: for a lesson, list GIRM sentences that can be simplified (by deleting words)
// into a sentence using only words known by the end of that lesson and containing a new word.
// Output is a candidate list to review by hand; it does not judge grammar.
// Usage: node tools/suggest.mjs u3l2
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { normLatin } from './norm.mjs';
import { paragraphs } from './find.mjs';
const root = new URL('../', import.meta.url);
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('js/course.js', root), 'utf8'), ctx);
const { UNITS } = ctx.window.COURSE;
const target = process.argv[2]; const known = new Set(); let fresh = null;
for (const u of UNITS) for (const L of u.lessons) { if (fresh) break; for (const w of L.new) known.add(normLatin(w.split('#')[0])); if (L.id === target) fresh = new Set(L.new.map(w => normLatin(w.split('#')[0]))); }
if (!fresh) { console.error('unknown lesson'); process.exit(1); }
const la = readFileSync(new URL('tools/corpus/la.txt', root), 'utf8');
const seen = new Set();
for (const p of paragraphs(la)) {
  const body = la.slice(p.start, p.end).replace(/\s+/g, ' ').replace(/^\s*\d+\.\s*/, '');
  for (const s of body.split(/(?<=[.;:?!])\s+/)) {
    const toks = s.match(/\p{L}+/gu) || [];
    const keep = toks.filter(w => known.has(normLatin(w)));
    if (keep.length < 2 || !keep.some(w => fresh.has(normLatin(w)))) continue;
    const k = keep.join(' ').toLowerCase(); if (seen.has(k)) continue; seen.add(k);
    console.log(`¶${p.n}  [${keep.join(' ')}]  ←  ${s.slice(0, 160)}`);
  }
}
