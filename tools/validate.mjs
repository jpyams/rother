// Course validator. Enforces the project's core rule: every Latin word form taught or used
// must occur in the 2002 Latin GIRM, and every word must be introduced before it is used.
// Usage: node tools/validate.mjs        (exit code 1 on errors)
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { normLatin } from './norm.mjs';
import { locate } from './find.mjs';

const root = new URL('../', import.meta.url);
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('js/course.js', root), 'utf8'), ctx);
const { LEX, UNITS } = ctx.window.COURSE;

const laForms = new Map(readFileSync(new URL('tools/corpus/la-forms.txt', root), 'utf8').trim().split('\n').map(l => l.split('\t')).map(([w, n]) => [w, +n]));
const enWords = new Set(readFileSync(new URL('tools/corpus/en-words.txt', root), 'utf8').trim().split('\n').map(l => l.split('\t')[0]));
const laTextPath = new URL('tools/corpus/la.txt', root);
const laText = existsSync(laTextPath) ? readFileSync(laTextPath, 'utf8') : null;

const errors = [], warns = [];
const words = s => (s.match(/[\p{L}']+/gu) || []);
const lexByNorm = new Map(Object.keys(LEX).map(k => [normLatin(k), k]));

// 1. every lexicon form is attested in the Latin GIRM
for (const [form, e] of Object.entries(LEX)) {
  for (const w of words(form)) if (!laForms.has(normLatin(w))) errors.push(`LEX "${form}": "${w}" not attested in GIRM 2002`);
  if (!e.en) errors.push(`LEX "${form}": missing gloss`);
  if (e.ex) checkCite(`LEX "${form}" example`, e.ex.la, e.ex.p, true);
}
function checkCite(where, la, p, required) {
  if (!laText) return;
  const hits = locate(laText, la);
  if (p != null && !hits.includes(p)) errors.push(`${where}: "${la}" cited as ¶${p} but found in [${hits.join(', ') || 'none'}]`);
  if (p == null && hits.length && !required) warns.push(`${where}: "${la}" is verbatim in GIRM ¶${hits.join(', ')} — add p`);
  if (p == null && required) errors.push(`${where}: "${la}" needs a paragraph (found in [${hits.join(', ')}])`);
}

// 2. lessons: tokens attested, in lexicon, and introduced before use
const known = new Set(); const ids = new Set(); let lessonCount = 0, sentCount = 0;
for (const u of UNITS) for (const L of u.lessons) {
  lessonCount++;
  if (ids.has(L.id)) errors.push(`duplicate lesson id ${L.id}`); ids.add(L.id);
  for (const w of L.new || []) { if (!LEX[w]) errors.push(`${L.id}: new word "${w}" not in LEX`); if (known.has(normLatin(w))) warns.push(`${L.id}: "${w}" introduced twice`); known.add(normLatin(w)); }
  const items = [...(L.sentences || []), ...(L.pattern || []).flatMap(p => p.rows.map(r => ({ la: r[0].replace(/[\[\]]/g, ''), en: r[1], pat: true })))];
  for (const s of items) {
    if (!s.pat) sentCount++;
    for (const w of words(s.la)) {
      const n = normLatin(w);
      if (!laForms.has(n)) errors.push(`${L.id}: "${w}" in "${s.la}" not attested in GIRM 2002`);
      else if (!lexByNorm.has(n)) errors.push(`${L.id}: "${w}" in "${s.la}" has no LEX entry`);
      else if (!known.has(n)) errors.push(`${L.id}: "${w}" in "${s.la}" used before it is introduced`);
    }
    for (const w of words(s.en)) if (!enWords.has(w.toLowerCase())) warns.push(`${L.id}: English "${w}" not in GIRM 2011 English`);
    if (!s.pat) checkCite(`${L.id}`, s.la.replace(/[:.,;]/g, ' '), s.p, !!s.real);
  }
}
for (const w of warns) console.log('warn  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(`\n${lessonCount} lessons, ${sentCount} sentences, ${Object.keys(LEX).length} word forms; ${errors.length} errors, ${warns.length} warnings${laText ? '' : ' (citations not checked: run tools/build-corpus.mjs)'}`);
process.exit(errors.length ? 1 : 0);
