// Course validator. Enforces the project's core rule: every Latin word form taught or used
// must occur in the 2002 Latin GIRM, and every word must be introduced before it is used.
// Usage: node tools/validate.mjs        (exit code 1 on errors)
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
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
// A spelling that is two different words (cum "with" / cum "when") has one LEX key per word,
// 'cum#with' and 'cum#when', and every use in a sentence must say which: Cum#when ad altare …
const keyId = k => { const [f, sense] = k.split('#'); return normLatin(f) + (sense ? '#' + sense : ''); };
const lexById = new Map(Object.keys(LEX).map(k => [keyId(k), k]));
const senses = new Map();
for (const k of Object.keys(LEX)) { const n = normLatin(k.split('#')[0]); senses.set(n, [...(senses.get(n) || []), k]); }
for (const [n, ks] of senses) if (ks.length > 1 && ks.some(k => !k.includes('#'))) errors.push(`LEX: "${n}" has several meanings, so every key needs a #tag: ${ks.join(', ')}`);
const tokens = raw => [...raw.matchAll(/(\p{L}+)(?:#(\p{L}+))?/gu)].map(m => ({ w: m[1], id: normLatin(m[1]) + (m[2] ? '#' + m[2] : ''), tagged: !!m[2] }));
const clean = raw => raw.replace(/#\p{L}+/gu, '');

// 1. every lexicon form is attested in the Latin GIRM
for (const [form, e] of Object.entries(LEX)) {
  for (const w of words(form.split('#')[0])) if (!laForms.has(normLatin(w))) errors.push(`LEX "${form}": "${w}" not attested in GIRM 2002`);
  if (!e.en) errors.push(`LEX "${form}": missing gloss`);
  if (e.ex) checkCite(`LEX "${form}" example`, e.ex.la, e.ex.p, true);
}
function checkCite(where, la, p, required, noWarn) {
  if (!laText) return;
  const hits = locate(laText, la);
  if (p != null && !hits.includes(p)) errors.push(`${where}: "${la}" cited as ¶${p} but found in [${hits.join(', ') || 'none'}]`);
  if (p == null && hits.length && !required && !noWarn) warns.push(`${where}: "${la}" is verbatim in GIRM ¶${hits.join(', ')} — add p`);
  if (p == null && required) errors.push(`${where}: "${la}" needs a paragraph (found in [${hits.join(', ')}])`);
}

// 2. lessons: tokens attested, in lexicon, and introduced before use
const known = new Set(); const ids = new Set(); let lessonCount = 0, sentCount = 0;
for (const u of UNITS) for (const L of u.lessons) {
  lessonCount++;
  if (ids.has(L.id)) errors.push(`duplicate lesson id ${L.id}`); ids.add(L.id);
  for (const w of L.new || []) { if (!LEX[w]) errors.push(`${L.id}: new word "${w}" not in LEX`); if (known.has(keyId(w))) warns.push(`${L.id}: "${w}" introduced twice`); known.add(keyId(w)); }
  const items = [...(L.sentences || []).map(s => ({ ...s, raw: s.la, la: clean(s.la) })),
    ...(L.pattern || []).flatMap(p => p.rows.map(r => ({ raw: r[0].replace(/[\[\]]/g, ''), la: clean(r[0].replace(/[\[\]]/g, '')), en: r[1], pat: true })))];
  for (const s of items) {
    if (!s.pat) sentCount++;
    for (const { w, id, tagged } of tokens(s.raw)) {
      const n = normLatin(w), many = (senses.get(n) || []).length > 1;
      if (!laForms.has(n)) errors.push(`${L.id}: "${w}" in "${s.la}" not attested in GIRM 2002`);
      else if (many && !tagged) errors.push(`${L.id}: "${w}" in "${s.la}" is more than one word; mark which: ${senses.get(n).map(k => w + '#' + k.split('#')[1]).join(' or ')}`);
      else if (!lexById.has(id)) errors.push(`${L.id}: "${w}${tagged ? '#' + id.split('#')[1] : ''}" in "${s.la}" has no LEX entry`);
      else if (!known.has(id)) errors.push(`${L.id}: "${lexById.get(id)}" in "${s.la}" used before it is introduced`);
    }
    for (const w of words(s.en)) if (!enWords.has(w.toLowerCase())) warns.push(`${L.id}: English "${w}" not in GIRM 2011 English`);
    if (s.pat) continue;
    if (s.src) {
      checkCite(`${L.id} source`, s.src.la, s.src.p, true);
      const a = words(s.la).map(normLatin), b = words(s.src.la).map(normLatin); let i = 0;
      for (const w of b) if (w === a[i]) i++;
      if (i < a.length) errors.push(`${L.id}: "${s.la}" is not a word-deletion of its source "${s.src.la}"`);
      if (s.p != null) errors.push(`${L.id}: "${s.la}" has both p and src`);
    } else checkCite(`${L.id}`, s.la, s.p, !!s.real);
  }
}
// 3. every new word is used in its own lesson, and no sentence is taught twice
const seenLa = new Map();
for (const u of UNITS) for (const L of u.lessons) {
  const ids = new Set([...(L.sentences || []).map(s => s.la), ...(L.pattern || []).flatMap(p => p.rows.map(r => r[0].replace(/[\[\]]/g, '')))]
    .flatMap(raw => tokens(raw).map(t => t.id)));
  for (const w of L.new || []) if (!ids.has(keyId(w))) errors.push(`${L.id}: new word "${w}" is not used in the lesson`);
  for (const s of L.sentences || []) {
    const k = words(clean(s.la)).map(normLatin).join(' ');
    if (seenLa.has(k)) errors.push(`${L.id}: "${clean(s.la)}" repeats a sentence from ${seenLa.get(k)}`); else seenLa.set(k, L.id);
  }
}
for (const w of warns) console.log('warn  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(`\n${lessonCount} lessons, ${sentCount} sentences, ${Object.keys(LEX).length} word forms; ${errors.length} errors, ${warns.length} warnings${laText ? '' : ' (citations not checked: run tools/build-corpus.mjs)'}`);
// With --write, emit how often each taught form occurs in the GIRM (shown in the Words list).
if (process.argv.includes('--write') && !errors.length) {
  const freq = Object.fromEntries(Object.keys(LEX).map(k => [k, laForms.get(normLatin(k.split('#')[0])) || 0]));
  writeFileSync(new URL('js/freq.js', root), '// Generated by tools/validate.mjs --write: occurrences of each form in the 2002 Latin GIRM.\nwindow.GIRM_FREQ = ' + JSON.stringify(freq) + ';\n');
  console.log('wrote js/freq.js');
}
process.exit(errors.length ? 1 : 0);
