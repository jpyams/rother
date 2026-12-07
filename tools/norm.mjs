// Shared normalization: ligatures, stress accents and case are ignored when matching Latin forms.
export function normLatin(w) {
  return w.toLowerCase().replace(/æ|ǽ/g, 'ae').replace(/œ/g, 'oe')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/j/g, 'i');
}
// Remove page headers/footers of the browser-printed PDFs and re-join hyphenated line breaks.
export function cleanText(t) {
  return t.replace(/^.*(www\.|http).*$/gm, '')
    .replace(/^\s*\d+\/\d+\/\d+\s+.*$/gm, '')
    .replace(/(\p{L})-\n\s*(\p{L})/gu, '$1$2')
    .replace(/\f/g, '\n');
}
