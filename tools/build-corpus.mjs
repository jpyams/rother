// Builds the attested-word lists from the two GIRM PDFs.
// Usage: node tools/build-corpus.mjs <GIRM_2002_Latin.pdf> <GIRM-2011.pdf>
// Requires `pdftotext` (poppler-utils). Writes:
//   tools/corpus/la-forms.txt  every distinct Latin word form (normalized) with its count
//   tools/corpus/en-words.txt  every distinct English word (lower-case) with its count
//   tools/corpus/la.txt, en.txt full extracted text (git-ignored; used to verify excerpts)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { normLatin, cleanText } from './norm.mjs';

const [la, en] = process.argv.slice(2);
if (!la || !en) { console.error('usage: node tools/build-corpus.mjs <latin.pdf> <english.pdf>'); process.exit(1); }
const dir = new URL('./corpus/', import.meta.url);

function extract(pdf) { return cleanText(execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 })); }
function count(text, norm) {
  const c = new Map();
  for (const w of text.match(/\p{L}+/gu) || []) { const k = norm(w); c.set(k, (c.get(k) || 0) + 1); }
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([w, n]) => `${w}\t${n}`).join('\n') + '\n';
}
const laText = extract(la), enText = extract(en);
writeFileSync(new URL('la.txt', dir), laText);
writeFileSync(new URL('en.txt', dir), enText);
writeFileSync(new URL('la-forms.txt', dir), count(laText, normLatin));
writeFileSync(new URL('en-words.txt', dir), count(enText, w => w.toLowerCase()));
console.log('corpus written');
