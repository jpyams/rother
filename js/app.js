/* Lingua Missalis — app logic. No dependencies; progress is kept in localStorage. */
(() => {
  'use strict';

  const { LEX, UNITS, VERBS } = window.COURSE;
  const FREQ = window.GIRM_FREQ || {};
  const app = document.getElementById('app');

  // ---------------------------------------------------------------- text helpers
  const normLa = w => w.toLowerCase().replace(/æ|ǽ/g, 'ae').replace(/œ/g, 'oe').normalize('NFD').replace(/\p{M}/gu, '').replace(/j/g, 'i');
  const normEn = w => w.toLowerCase().replace(/’/g, "'");
  const laWords = s => s.match(/\p{L}+/gu) || [];
  const enWords = s => s.match(/[\p{L}']+/gu) || [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const uniqBy = (a, f) => { const s = new Set(); return a.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };

  // ---------------------------------------------------------------- course index
  // A word is identified by its form plus, for a spelling that is two different words
  // (cum "with" / cum "when"), a meaning tag: LEX key 'cum#when', marked in sentences as Cum#when.
  const idOf = (form, sense) => normLa(form) + (sense ? '#' + sense : '');
  const keyId = k => { const [f, sense] = k.split('#'); return idOf(f, sense); };
  const LEXN = new Map(Object.entries(LEX).map(([k, e]) => [keyId(k), { ...e, key: k, form: k.split('#')[0], id: keyId(k) }]));
  const SENSES = new Map(); // normalized spelling -> ids of the words spelt that way
  for (const e of LEXN.values()) { const n = normLa(e.form); SENSES.set(n, [...(SENSES.get(n) || []), e.id]); }
  function parseLa(raw) {
    const ids = [...raw.matchAll(/(\p{L}+)(?:#(\p{L}+))?/gu)].map(m => idOf(m[1], m[2]));
    return { la: raw.replace(/#\p{L}+/gu, ''), ids };
  }
  const VERB = new Set(VERBS);
  const LESSONS = [];
  UNITS.forEach((u, ui) => u.lessons.forEach((l, li) => { l.unit = ui; l.pos = li; l.index = LESSONS.length; LESSONS.push(l); }));
  LESSONS.forEach(l => {
    l.sentences.forEach((s, i) => { Object.assign(s, parseLa(s.la)); s.key = `${l.id}:${i}`; s.lesson = l; });
    (l.pattern || []).forEach(p => p.rows.forEach(r => { r.ids = parseLa(r[0].replace(/[[\]]/g, '')).ids; r[0] = r[0].replace(/#\p{L}+/gu, ''); }));
  });
  const INTRO = new Map();
  LESSONS.forEach(l => l.new.forEach(w => INTRO.set(keyId(w), l.index)));
  const knownAt = idx => new Set([...INTRO].filter(([, i]) => i <= idx).map(([w]) => w));
  // By spelling alone (tiles, capitalization): the first word with that spelling.
  const lex = w => LEXN.get(normLa(w)) || LEXN.get((SENSES.get(normLa(w)) || [])[0]);
  const rowSentence = (L, r, pi, ri) => ({ la: r[0].replace(/[[\]]/g, ''), ids: r.ids, en: r[1], alt: [], key: `${L.id}:p${pi}.${ri}`, lesson: L });

  // English words that keep their capital letter (Priest, Lord, Mass …): capitalized somewhere mid-clause.
  const PROPER = new Set();
  LESSONS.forEach(l => l.sentences.forEach(s => s.en.split(/[.:!?]/).forEach(cl => enWords(cl).slice(1).forEach(w => { if (/^\p{Lu}/u.test(w)) PROPER.add(w); }))));
  const enTileText = (w, start) => (start && !PROPER.has(w) && w !== 'I') ? w.toLowerCase() : w;
  function enTilesOf(s) {
    const out = []; s.split(/(?<=[.:!?])/).forEach(cl => enWords(cl).forEach((w, i) => out.push(enTileText(w, i === 0)))); return out;
  }
  const laTileText = w => (lex(w) || { form: w }).form;

  // Expand an answer pattern: {a|b} = one of, [x] = optional. Returns plain strings.
  function expand(p) {
    const parse = (str, i, stop) => { // returns [alternatives(list of strings), nextIndex]
      let alts = [''], options = [];
      while (i < str.length && !stop.includes(str[i])) {
        const ch = str[i];
        if (ch === '{' || ch === '[') {
          const close = ch === '{' ? '}' : ']'; let group = []; i++;
          for (;;) { const [a, j] = parse(str, i, '|' + close); group.push(...a); i = j; if (str[i] === close) { i++; break; } i++; }
          if (ch === '[') group.push('');
          alts = alts.flatMap(x => group.map(g => x + g));
        } else { alts = alts.map(x => x + ch); i++; }
        if (alts.length > 4000) alts = alts.slice(0, 4000);
      }
      options = alts; return [options, i];
    };
    return parse(p, 0, '')[0];
  }
  // Normalize an English answer: case and punctuation ignored; articles ("the", "a", "an")
  // and the vocative "O" are optional, since Latin has neither.
  const OPTIONAL_EN = new Set(['the', 'a', 'an', 'o']);
  function canonEn(words) { return words.map(normEn).filter(x => !OPTIONAL_EN.has(x)).join(' '); }
  const ACC = new Map();
  function accepted(s) {
    if (!ACC.has(s.key)) {
      const variants = [s.en, ...(s.alt || []).flatMap(expand)];
      ACC.set(s.key, { set: new Set(variants.map(v => canonEn(enWords(v)))), words: new Set(variants.flatMap(v => enWords(v).map(normEn))) });
    }
    return ACC.get(s.key);
  }

  // ---------------------------------------------------------------- progress
  const KEY = 'lingua-missalis-v1';
  const today = () => new Date().toLocaleDateString('en-CA');
  let P = load();
  function load() {
    try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && p.v === 1) return p; } catch (e) { /* ignore */ }
    return { v: 1, done: {}, xp: 0, streak: { n: 0, last: null }, miss: {} };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage full or blocked */ } }
  function bumpStreak() {
    const t = today(); if (P.streak.last === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    P.streak.n = P.streak.last === y.toLocaleDateString('en-CA') ? P.streak.n + 1 : 1; P.streak.last = t;
  }
  const streakNow = () => { const y = new Date(); y.setDate(y.getDate() - 1); return (P.streak.last === today() || P.streak.last === y.toLocaleDateString('en-CA')) ? P.streak.n : 0; };
  const isDone = l => !!P.done[l.id];
  // All lessons are open; the course order is a suggestion (the next lesson is marked "Start").
  const unlocked = () => true;
  const lastDoneIndex = () => LESSONS.reduce((m, l) => isDone(l) ? Math.max(m, l.index) : m, -1);

  // ---------------------------------------------------------------- icons
  const I = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="#c8641e"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="#b8892d"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/></svg>',
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M12 7v6M9 10h6"/></svg>',
    words: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h13"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  };

  function confirmSheet(title, text, okLabel, onOk) {
    const bd = sheet(`<h3>${esc(title)}</h3><p>${esc(text)}</p><p><button class="btn block bad" type="button" data-ok>${esc(okLabel)}</button></p>`, 'Cancel');
    bd.querySelector('[data-ok]').addEventListener('click', () => { bd.remove(); onOk(); });
  }
  function sheet(html, closeLabel = 'Close') {
    const bd = document.createElement('div'); bd.className = 'sheet-backdrop';
    bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}<p><button class="btn block ghost" data-close type="button">${closeLabel}</button></p></div>`;
    const close = () => { bd.remove(); document.removeEventListener('keydown', onKey, true); };
    const back = document.activeElement;
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); if (back && back.isConnected) back.focus(); return; }
      if (e.key === 'Enter') { e.stopPropagation(); return; } // the focused button handles it
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = [...bd.querySelectorAll('button')]; const k = f.indexOf(document.activeElement);
        e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
      e.stopPropagation();
    };
    bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(bd); bd.querySelector('[data-close]').focus();
    return bd;
  }

  // Latin sentence with tappable words showing their meaning.
  function laSentence(s, cls = 'sentence') {
    let k = 0;
    return `<p class="${cls} la" lang="la">${esc(s.la).replace(/\p{L}+/gu, w => { const e = LEXN.get(s.ids[k++]); return e ? `<button type="button" class="w" data-gloss="${esc(e.en)}">${w}</button>` : w; })}</p>`;
  }
  let popEl = null;
  function showGloss(btn) {
    hideGloss(); btn.classList.add('open');
    popEl = document.createElement('div'); popEl.className = 'pop'; popEl.textContent = btn.dataset.gloss; document.body.appendChild(popEl);
    const r = btn.getBoundingClientRect(), pw = popEl.offsetWidth, ph = popEl.offsetHeight;
    const left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2 + window.scrollX));
    popEl.style.left = left + 'px'; popEl.style.top = (r.top + window.scrollY - ph - 8) + 'px';
    popEl.style.setProperty('--arrow', (r.left + r.width / 2 + window.scrollX - left) + 'px');
  }
  function hideGloss() { if (popEl) popEl.remove(); popEl = null; document.querySelectorAll('.w.open').forEach(b => b.classList.remove('open')); }
  document.addEventListener('click', e => {
    const w = e.target.closest('.w'); if (w) { if (w.classList.contains('open')) hideGloss(); else showGloss(w); return; }
    hideGloss();
  });
  window.addEventListener('scroll', hideGloss, { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && popEl) { e.stopImmediatePropagation(); hideGloss(); } }, true);

  // ---------------------------------------------------------------- exercise generation
  // Contrast exercises from a lesson's `pattern` rows (endings in [brackets]):
  //  1. complete a sentence with the right form, a sentence using the other form shown for reference;
  //  2. build the new sentence from its own words plus only the contrasting form.
  function patternSteps(L, p, pi) {
    const rows = p.rows.map((r, ri) => {
      const raw = r[0].match(/[\p{L}[\]]+/gu) || [];
      return { s: rowSentence(L, r, pi, ri),
        marked: raw.map((t, i) => t.includes('[') ? i : -1).filter(i => i >= 0), toks: raw.map(t => t.replace(/[[\]]/g, '')) };
    });
    const steps = [];
    // 1. Every sentence has a gap where its form goes; the bank holds exactly those forms.
    const gapped = rows.filter(r => r.marked.length);
    if (gapped.length >= 2) {
      steps.push({ type: 'pair', s: gapped[gapped.length - 1].s, rows: gapped.map(r => ({ s: r.s, blanks: r.marked })),
        tiles: shuffle(gapped.flatMap(r => r.marked.map(i => laTileText(r.toks[i])))), graded: true });
    }
    // 2. Build the last sentence from its own words plus only the contrasting form.
    const last = rows[rows.length - 1];
    const contrast = uniqBy(rows.filter(r => r !== last).flatMap(r => r.marked.map(i => laTileText(r.toks[i]))), normLa)
      .filter(f => !last.toks.some(t => normLa(t) === normLa(f)));
    steps.push({ type: 'el', s: last.s, tiles: shuffle([...last.toks.map(laTileText), ...contrast]), graded: true });
    return steps;
  }

  // Choose the sentences that introduce a lesson's new words: each time, the sentence with the
  // fewest still-unknown words (ideally one), shortest first.
  function introSteps(L) {
    const have = knownAt(L.index - 1);
    const cands = [...L.sentences, ...(L.pattern || []).flatMap((p, pi) => p.rows.map((r, ri) => rowSentence(L, r, pi, ri)))];
    const out = [];
    for (;;) {
      let best = null;
      for (const s of cands) {
        const unk = [...new Set(s.ids.filter(w => !have.has(w)))];
        if (!unk.length) continue;
        const score = unk.length * 100 + s.ids.length;
        if (!best || score < best.score) best = { s, unk, score };
      }
      if (!best) break;
      best.unk.forEach(w => have.add(w));
      out.push({ type: 'le', intro: true, s: best.s, newWords: best.unk, tiles: shuffle(enTilesOf(best.s.en)), graded: true });
    }
    return out;
  }
  const highlight = (s, id) => { let k = 0; return esc(s.la).replace(/\p{L}+/gu, w => s.ids[k++] === id ? `<mark>${w}</mark>` : w); };

  // Other known forms of the same word (same lemma), spelt differently.
  function siblings(id, known) {
    const e = LEXN.get(id); if (!e) return [];
    return uniqBy([...LEXN.values()].filter(x => x.lemma === e.lemma && known.has(x.id) && normLa(x.form) !== normLa(e.form)), x => normLa(x.form));
  }
  const isClause = s => s.ids.some(id => { const e = LEXN.get(id); return e && VERB.has(e.lemma); });
  const sentencesUpTo = idx => LESSONS.filter(l => l.index <= idx).flatMap(l => l.sentences);

  function makeExercise(s, type, idx) {
    const known = knownAt(idx);
    const toks = laWords(s.la);
    if (type === 'fill') {
      if (!isClause(s) || s.fixed) type = 'le';
      else {
        const cands = toks.map((w, i) => ({ w, i, sib: siblings(s.ids[i], known) })).filter(c => c.sib.length);
        if (!cands.length) type = 'le';
        else {
          const c = pick(cands);
          const opts = shuffle([c.w, ...shuffle(c.sib).slice(0, 2).map(x => x.form)]).map(f => f === c.w ? f : (/^\p{Lu}/u.test(c.w) ? f[0].toUpperCase() + f.slice(1) : f));
          return { type: 'fill', s, blank: c.i, options: opts, answer: opts.indexOf(c.w), graded: true };
        }
      }
    }
    if (type === 'el' && toks.length > 8) type = 'le';
    if (type === 'choose') {
      const mine = new Set(enWords(s.en).map(normEn));
      const ok = accepted(s).set;
      const pool = uniqBy(sentencesUpTo(idx).filter(x => !ok.has(canonEn(enWords(x.en)))), x => x.en)
        .map(x => ({ en: x.en, score: enWords(x.en).filter(w => mine.has(normEn(w))).length + Math.random() }))
        .sort((a, b) => b.score - a.score).slice(0, 5);
      if (pool.length < 2) type = 'le';
      else {
        const opts = shuffle([s.en, ...shuffle(pool).slice(0, 2).map(x => x.en)]);
        return { type: 'choose', s, options: opts, answer: opts.indexOf(s.en), graded: true };
      }
    }
    if (type === 'el') {
      const ans = toks.map(laTileText);
      const used = new Set(ans.map(normLa));
      const sib = uniqBy(s.ids.flatMap(id => siblings(id, known)).map(x => x.form).filter(f => !used.has(normLa(f))), normLa);
      const lessonWords = s.lesson.new.map(k => LEXN.get(keyId(k))).filter(e => known.has(e.id) && !used.has(normLa(e.form))).map(e => e.form);
      const others = [...known].map(n => LEXN.get(n).form).filter(f => !used.has(normLa(f)));
      const nd = ans.length <= 3 ? 3 : 4;
      const distract = uniqBy([...shuffle(sib), ...shuffle(lessonWords), ...shuffle(others)], normLa).slice(0, nd);
      return { type: 'el', s, tiles: shuffle([...ans, ...distract]), graded: true };
    }
    // Latin → English word bank
    const ans = enTilesOf(s.en);
    const banned = new Set([...ans.map(normEn), ...accepted(s).words]);
    const pool = uniqBy(sentencesUpTo(idx).flatMap(x => enTilesOf(x.en)).filter(w => !banned.has(normEn(w)) && !OPTIONAL_EN.has(normEn(w))), normEn);
    const near = pool.filter(w => ans.some(a => a.length > 3 && normEn(w).slice(0, 4) === normEn(a).slice(0, 4)));
    const here = new Set(s.lesson.sentences.flatMap(x => enTilesOf(x.en)).map(normEn));
    const local = pool.filter(w => here.has(normEn(w)));
    const nd = ans.length <= 3 ? 3 : 4;
    const distract = uniqBy([...shuffle(near).slice(0, 2), ...shuffle(local), ...shuffle(pool)], normEn).slice(0, nd);
    return { type: 'le', s, tiles: shuffle([...ans, ...distract]), graded: true };
  }

  function buildLesson(L) {
    const idx = L.index, known = knownAt(idx), steps = [];
    // New words are met inside sentences: a word bank holding exactly the words of the
    // translation, so the meaning is worked out from context (tap a word for a hint).
    const intros = introSteps(L);
    for (let g = 0; g < intros.length; g += 2) {
      const chunk = intros.slice(g, g + 2);
      steps.push(...chunk);
      const grp = chunk.flatMap(x => x.newWords);
      const target = pick(grp), t = LEXN.get(target);
      // options never repeat a spelling, so the two words spelt "cum" are not both offered
      const others = shuffle([...known].map(n => LEXN.get(n)).filter(e => e.en !== t.en && normLa(e.form) !== normLa(t.form)));
      const preferred = others.filter(e => grp.includes(e.id));
      const opts = shuffle([target, ...uniqBy(uniqBy([...preferred, ...others], e => e.en), e => normLa(e.form)).slice(0, 2).map(e => e.id)]);
      steps.push({ type: 'pick', word: target, options: opts, answer: opts.indexOf(target), graded: true });
    }
    (L.pattern || []).forEach((p, pi) => steps.push(...patternSteps(L, p, pi)));
    const distinct = a => uniqBy(uniqBy(a, e => e.en), e => normLa(e.form));
    const pairs = distinct(L.new.map(k => LEXN.get(keyId(k)))).slice(0, 5);
    if (pairs.length < 4) pairs.push(...distinct(shuffle([...knownAt(idx - 1)].map(n => LEXN.get(n))).filter(e => !pairs.some(p => p.en === e.en || normLa(p.form) === normLa(e.form)))).slice(0, 4 - pairs.length));
    if (pairs.length >= 3) steps.push({ type: 'match', pairs, graded: true });
    const order = ['le', 'choose', 'le', 'el', 'fill', 'le', 'el', 'fill'];
    L.sentences.forEach((s, i) => steps.push(makeExercise(s, s.real && i === 0 ? 'le' : order[i % order.length], idx)));
    // Top up with review from earlier lessons (most-missed first) so each lesson is about 3 minutes.
    const graded = steps.filter(x => x.graded).length;
    if (graded < 11 && idx > 0) {
      const earlier = sentencesUpTo(idx - 1);
      const byMiss = shuffle(earlier).sort((a, b) => (P.miss[b.key] || 0) - (P.miss[a.key] || 0));
      byMiss.slice(0, 11 - graded).forEach((s, i) => { const ex = makeExercise(s, ['fill', 'el', 'le'][i % 3], idx); ex.review = true; steps.push(ex); });
    }
    return steps;
  }

  function buildPractice() {
    const idx = lastDoneIndex(); if (idx < 0) return [];
    const all = sentencesUpTo(idx);
    const weighted = shuffle(all).sort((a, b) => (P.miss[b.key] || 0) - (P.miss[a.key] || 0) + (Math.random() - .5) * 2);
    return weighted.slice(0, 12).map((s, i) => makeExercise(s, ['le', 'fill', 'el', 'choose'][i % 4], idx));
  }

  // ---------------------------------------------------------------- answer checking
  function checkEn(ex, words) { return accepted(ex.s).set.has(canonEn(words)); }
  const PREPS = new Set(['ad', 'in', 'cum', 'super', 'post', 'ante', 'e', 'ex', 'extra']);
  // Latin order is free in simple sentences, but a preposition must stay before its noun.
  // Latin word order is free, within limits that keep the sentence valid:
  // a preposition comes before its noun, "et"/"vel" never ends the sentence, a word never
  // follows an "et"/"vel" it preceded… and quoted words after a colon (a liturgical formula)
  // stay together in their order.
  function checkLa(ex, words) {
    const want = laWords(ex.s.la).map(normLa), got = words.map(normLa);
    if (got.join(' ') === want.join(' ')) return 'exact';
    if (got.length !== want.length || [...want].sort().join(' ') !== [...got].sort().join(' ')) return false;
    for (let i = 0; i < want.length - 1; i++) if (PREPS.has(want[i])) {
      const p = got.indexOf(want[i]), o = got.indexOf(want[i + 1]); if (p < 0 || o < p) return false;
    }
    const last = got[got.length - 1];
    if (['et', 'vel'].includes(last) && last !== want[want.length - 1]) return false;
    if (['et', 'vel'].includes(got[0]) && got[0] !== want[0]) return false;
    const colon = ex.s.la.indexOf(':');
    if (colon >= 0) {
      const quote = laWords(ex.s.la.slice(colon)).map(normLa).join(' ');
      if (quote && !(' ' + got.join(' ') + ' ').includes(' ' + quote + ' ')) return false;
    }
    return 'order';
  }

  // ---------------------------------------------------------------- views
  let view = null; // current view cleanup
  function setView(html, after) { if (view && view.cleanup) view.cleanup(); hideGloss(); app.innerHTML = html; view = after ? after() || {} : {}; window.scrollTo(0, 0); }

  function shell(tab, inner) {
    return `<header class="topbar"><div class="brand">Lingua Missalis<small>Latin from the General Instruction of the Roman Missal</small></div>
      <span class="chip" title="Day streak">${I.flame}${streakNow()}</span><span class="chip" title="Experience">${I.star}${P.xp}</span></header>
      <main class="main">${inner}</main>
      <div class="tabbar"><nav>
        <button type="button" data-go="#learn" ${tab === 'learn' ? 'aria-current="page"' : ''}>${I.learn}Learn</button>
        <button type="button" data-go="#words" ${tab === 'words' ? 'aria-current="page"' : ''}>${I.words}Words</button>
        <button type="button" data-go="#about" ${tab === 'about' ? 'aria-current="page"' : ''}>${I.about}About</button>
      </nav></div>`;
  }
  app.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; });

  function homeView() {
    const nextL = LESSONS.find(l => !isDone(l));
    const units = UNITS.map((u, ui) => `<section class="unit"><div class="unit-num">Unit ${ui + 1}</div>
      <div class="unit-head"><h2>${esc(u.title)}</h2><span>${esc(u.blurb)}</span></div>
      <div class="lessons">${u.lessons.map(l => {
        const done = isDone(l), open = unlocked(l), next = l === nextL;
        return `<button type="button" class="lesson-btn ${done ? 'done' : ''} ${next ? 'next' : ''}" ${open ? `data-go="#lesson-${l.id}"` : 'disabled'}>
          <span class="dot">${done ? '✓' : l.pos + 1}</span>
          <span class="t"><b lang="la">${esc(l.title)}</b><small>${l.new.length} words · ${l.sentences.length} sentences${l.sentences.some(s => s.real) ? ' · full GIRM text' : ''}</small></span>
          ${next ? '<span class="go">Start</span>' : ''}</button>`;
      }).join('')}</div></section>`).join('');
    const placement = `<div class="practice-card"><p><strong>Know some Latin already?</strong>A short test finds the lesson to start at.</p><button type="button" class="btn small ghost" data-go="#placement">Placement test</button></div>`;
    const practice = lastDoneIndex() < 0 ? placement : `<div class="practice-card"><p><strong>Practice</strong>Review sentences you've learned, weakest first.</p><button type="button" class="btn small" data-go="#practice">Practice</button></div>`;
    setView(shell('learn', practice + units), () => {
      const nb = app.querySelector('.lesson-btn.next');
      if (nb && lastDoneIndex() >= 0) nb.scrollIntoView({ block: 'center' });
    });
  }

  function wordsView() {
    const idx = lastDoneIndex();
    const words = [...INTRO].filter(([, i]) => i <= idx).map(([n]) => LEXN.get(n));
    const list = words.length ? `<input class="search" type="search" placeholder="Search words" aria-label="Search words">
      <ul class="wordlist">${words.map(e => `<li data-w="${esc(normLa(e.form))} ${esc(e.en.toLowerCase())}"><button type="button" aria-expanded="false" data-word="${esc(e.id)}">
        <span class="la">${esc(e.form)}</span><span class="g">${esc(e.en)}</span><span class="n">${FREQ[e.key] && SENSES.get(normLa(e.form)).length === 1 ? `×${FREQ[e.key]} in GIRM` : ''}</span></button></li>`).join('')}</ul>`
      : '<p class="empty">Words you learn will appear here, with how often each one occurs in the GIRM.</p>';
    setView(shell('words', `<h1 class="prompt-title" style="margin-bottom:.75rem">Your words <span class="chip">${words.length}</span></h1>${list}`), () => {
      const q = app.querySelector('.search');
      if (q) q.addEventListener('input', () => { const v = normLa(q.value.trim()); app.querySelectorAll('.wordlist li').forEach(li => { li.hidden = v && !li.dataset.w.includes(v); }); });
      app.querySelectorAll('[data-word]').forEach(b => b.addEventListener('click', () => {
        const li = b.parentElement, open = li.querySelector('.uses');
        if (open) { open.remove(); b.setAttribute('aria-expanded', 'false'); return; }
        const id = b.dataset.word;
        const uses = sentencesUpTo(idx).filter(s => s.ids.includes(id)).slice(0, 4);
        const d = document.createElement('div'); d.className = 'uses';
        d.innerHTML = uses.map(s => `<p><span class="la">${highlight(s, id)}</span> — ${esc(s.en)}</p>`).join('') || '<p>—</p>';
        li.appendChild(d); b.setAttribute('aria-expanded', 'true');
      }));
    });
  }

  function aboutView() {
    setView(shell('about', `<div class="prose">
      <h1 class="prompt-title">About</h1>
      <p>Lingua Missalis teaches Latin using only the vocabulary and grammatical forms of the <i>Institutio Generalis Missalis Romani</i> (2002), the General Instruction of the Roman Missal. Every Latin word form in the course occurs in that document.</p>
      <p>Lessons take about three minutes. They teach by example rather than by rules: you meet each new form next to one you already know and choose between them, working out the difference yourself. Tap any Latin word in an exercise to see what it means.</p>
      <h2>Where the sentences come from</h2>
      <p>Almost every sentence is taken from the GIRM, either word for word or with some words left out. A few short sentences were put together from GIRM words to show a contrast.</p>
      <p>Any valid translation is accepted, not only the one shown. English answers use the terms of the 2011 English translation (Priest, Deacon, ambo, chair, Collect).</p>
      <h2>Pronunciation</h2>
      <p>The app does not read Latin aloud yet: no device voice pronounces ecclesiastical Latin correctly. Recorded audio may be added later.</p>
      <h2>Keyboard</h2>
      <p>Everything works without a mouse. Number keys choose an answer; in matching, numbers pick a Latin word and letters its meaning. In word banks each word has a letter: press it to place the word, and Backspace to take back the last one. Enter checks and continues; Escape leaves the lesson. Tab moves between buttons.</p>
      <h2>Starting point</h2>
      <p>If you already know some Latin, the <button type="button" class="linkish" data-go="#placement">placement test</button> suggests a lesson to start at.</p>
      <h2>Your progress</h2>
      <p>Progress is saved on this device only. ${LESSONS.filter(isDone).length} of ${LESSONS.length} lessons complete.</p>
      <p><button type="button" class="btn ghost small" id="reset">Reset progress</button></p>
    </div>`), () => {
      app.querySelector('#reset').addEventListener('click', () => confirmSheet('Reset progress?', 'This erases all lessons, XP and streak on this device.', 'Reset', () => { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } P = load(); location.hash = '#learn'; homeView(); }));
    });
  }

  // ---------------------------------------------------------------- lesson player
  function playerView(steps, meta) {
    if (!steps.length) { location.hash = '#learn'; return; }
    const queue = steps.slice();
    let i = 0, firstTry = 0, gradedSeen = 0, mistakes = 0;
    const t0 = Date.now();
    const totalGraded = () => queue.filter(s => s.graded).length;
    const doneGraded = () => queue.slice(0, i).filter(s => s.graded).length;

    setView(`<div class="player"><div class="player-top"><button class="icon-btn" type="button" id="quit" aria-label="Quit lesson">${I.close}</button>
      <div class="bar" role="progressbar" aria-label="Lesson progress"><i></i></div></div>
      <section class="stage" id="stage" tabindex="-1" aria-live="polite"></section><footer class="footer" id="footer"></footer></div>`, () => {
      const stage = app.querySelector('#stage'), footer = app.querySelector('#footer'), bar = app.querySelector('.bar i');
      app.querySelector('#quit').addEventListener('click', () => { if (i === 0) location.hash = '#learn'; else confirmSheet('Quit this lesson?', 'Your progress in this lesson will be lost.', 'Quit', () => { location.hash = '#learn'; }); });
      let current = null;
      const onKey = playerKeys(footer, () => current);
      document.addEventListener('keydown', onKey);

      function progress() { const t = totalGraded(); bar.style.width = (t ? Math.round(100 * doneGraded() / t) : 0) + '%'; }

      function next() {
        progress();
        if (i >= queue.length) return finish();
        const step = queue[i];
        footer.className = 'footer';
        current = render(step, stage, footer, result);
        stage.focus({ preventScroll: true }); // Tab starts at the new exercise; shortcuts work at once
      }
      function result(step, ok, info) {
        if (step.graded) {
          if (!step.retry) { gradedSeen++; if (ok) firstTry++; }
          if (!ok) { mistakes++; if (step.s) P.miss[step.s.key] = (P.miss[step.s.key] || 0) + 1; if (!step.retry) queue.push({ ...step, retry: true }); }
          else if (step.s && P.miss[step.s.key] && !step.retry) P.miss[step.s.key] = Math.max(0, P.miss[step.s.key] - 1);
        }
        if (info === false) { i++; next(); return; } // ungraded cards & match continue directly
        footer.className = 'footer ' + (ok ? 'fb-ok' : 'fb-bad');
        footer.innerHTML = `<div class="fb">${info}</div><button class="btn block ${ok ? 'ok' : 'bad'}" type="button" id="cont">Continue</button>`;
        footer.querySelector('#cont').addEventListener('click', () => { i++; next(); });
        footer.querySelector('#cont').focus({ preventScroll: true });
        progress(); if (step.graded) bar.style.width = Math.round(100 * (doneGraded() + 1) / totalGraded()) + '%';
      }
      function finish() {
        document.removeEventListener('keydown', onKey);
        const secs = Math.round((Date.now() - t0) / 1000);
        const acc = gradedSeen ? Math.round(100 * firstTry / gradedSeen) : 100;
        const xp = firstTry + (meta.lesson ? 5 : 2);
        P.xp += xp; bumpStreak();
        if (meta.lesson) { const d = P.done[meta.lesson.id] || { n: 0, best: 0 }; P.done[meta.lesson.id] = { n: d.n + 1, best: Math.max(d.best, acc) }; }
        save();
        bar.style.width = '100%';
        const nextL = meta.lesson && LESSONS[meta.lesson.index + 1];
        stage.innerHTML = `<div class="finish"><p class="kicker">${meta.lesson ? 'Lesson complete' : 'Practice complete'}</p><h2 lang="la">${acc >= 90 ? 'Optime!' : acc >= 70 ? 'Bene!' : 'Perge!'}</h2>
          <div class="stats"><div class="stat"><b>${acc}%</b><span>first-try accuracy</span></div><div class="stat"><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><span>time</span></div><div class="stat"><b>+${xp}</b><span>XP</span></div></div>
          ${meta.lesson && meta.lesson.unit !== undefined ? `<p class="src">${esc(UNITS[meta.lesson.unit].title)} · <span lang="la">${esc(meta.lesson.title)}</span></p>` : ''}</div>`;
        footer.className = 'footer';
        footer.innerHTML = `<button class="btn block" type="button" id="cont">${nextL ? 'Continue' : 'Done'}</button>`;
        footer.querySelector('#cont').addEventListener('click', () => { location.hash = '#learn'; });
        footer.querySelector('#cont').focus({ preventScroll: true });
        current = null;
      }
      next();
      return { cleanup: () => document.removeEventListener('keydown', onKey) };
    });
  }

  // Keyboard for the exercise screens: the exercise's own keys first (digits, letters, typing),
  // then Enter = the footer button (Check / Continue), Escape = quit.
  function playerKeys(footer, getCurrent) {
    return e => {
      if (document.querySelector('.sheet-backdrop')) return;
      if (e.target.matches('input, textarea')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const current = getCurrent();
      if (current && current.key && current.key(e)) { e.preventDefault(); return; }
      const f = document.activeElement;
      if (e.key === 'Enter') {
        // A focused button in the exercise activates as usual; a focused choice that is
        // already selected, or no focused button, means Check / Continue.
        if (f && f.closest && f.closest('#stage') && f.matches('button:not(:disabled)') && f.getAttribute('aria-pressed') !== 'true') return;
        const b = footer.querySelector('.btn:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } return;
      }
      if (e.key === 'Escape') { e.preventDefault(); app.querySelector('#quit').click(); }
    };
  }

  // Keyboard keys for word-bank tiles: a–z, then 1–9 and 0, then Shift+A–Z for very long sentences.
  const TILE_KEYS = 'abcdefghijklmnopqrstuvwxyz1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const tileKey = k => TILE_KEYS[k] || '';
  const tileByKey = key => key.length === 1 ? TILE_KEYS.indexOf(key) : -1;

  // ---------------------------------------------------------------- placement test
  // Adaptive: a binary search over the lessons. Each probe asks about the sentence that uses
  // the most of a lesson's new words; two right answers mean the lesson is known.
  function placementView() {
    const N = LESSONS.length;
    let lo = 0, hi = N, probe = -1, inProbe = 0, asked = 0, used = new Set();
    const maxProbes = Math.ceil(Math.log2(N + 1));
    let probes = 0;
    function question(li) {
      const L = LESSONS[li], news = new Set(L.new.map(keyId));
      const ranked = L.sentences.filter(s => !used.has(s.key))
        .map(s => ({ s, n: s.ids.filter(id => news.has(id)).length + Math.random() * .5 }))
        .sort((a, b) => b.n - a.n);
      if (!ranked.length) return null;
      const s = ranked[0].s; used.add(s.key);
      return makeExercise(s, inProbe === 0 ? 'le' : pick(['choose', 'el', 'le']), li);
    }
    setView(`<div class="player"><div class="player-top"><button class="icon-btn" type="button" id="quit" aria-label="Quit placement test">${I.close}</button>
      <div class="bar" role="progressbar" aria-label="Placement test progress"><i></i></div>
      <button type="button" class="btn ghost small" id="skip">Not sure</button></div>
      <section class="stage" id="stage" tabindex="-1" aria-live="polite"></section><footer class="footer" id="footer"></footer></div>`, () => {
      const stage = app.querySelector('#stage'), footer = app.querySelector('#footer'), bar = app.querySelector('.bar i'), skip = app.querySelector('#skip');
      let current = null;
      const onKey = playerKeys(footer, () => current);
      document.addEventListener('keydown', onKey);
      app.querySelector('#quit').addEventListener('click', () => { location.hash = '#learn'; });
      skip.addEventListener('click', () => answer(false));
      function next() {
        bar.style.width = Math.round(100 * probes / maxProbes) + '%';
        if (lo >= hi) return result();
        if (inProbe === 0) probe = Math.floor((lo + hi) / 2);
        const step = question(probe);
        if (!step) { inProbe = 1; return answer(true); }
        footer.className = 'footer';
        current = render(step, stage, footer, (st, ok, info) => {
          footer.className = 'footer ' + (ok ? 'fb-ok' : 'fb-bad');
          footer.innerHTML = `<div class="fb">${info}</div><button class="btn block ${ok ? 'ok' : 'bad'}" type="button" id="cont">Continue</button>`;
          footer.querySelector('#cont').addEventListener('click', () => answer(ok));
          footer.querySelector('#cont').focus({ preventScroll: true });
          skip.disabled = true;
        });
        skip.disabled = false;
        stage.focus({ preventScroll: true });
      }
      // No right/wrong feedback during the test: it only decides where to start.
      function answer(ok) {
        asked++;
        if (ok && inProbe === 0) { inProbe = 1; return next(); }
        if (ok) lo = probe + 1; else hi = probe;
        inProbe = 0; probes++; next();
      }
      function result() {
        document.removeEventListener('keydown', onKey); current = null;
        bar.style.width = '100%'; skip.remove();
        const L = LESSONS[lo];
        const where = L ? `Unit ${L.unit + 1}, lesson ${L.pos + 1}: <span lang="la">${esc(L.title)}</span>` : '';
        stage.innerHTML = `<div class="finish"><p class="kicker">Placement result</p>
          <h2>${lo === 0 ? 'Start at the beginning' : L ? 'Start here' : 'You know it all'}</h2>
          <p class="src">${lo === 0 ? 'The first lessons will be new to you. They are short: you can move quickly through anything you already know.'
            : L ? `${where}<br>You read the sentences of the ${lo} lesson${lo > 1 ? 's' : ''} before it. They will be marked as done, so their words appear in Words and Practice.`
            : 'You read sentences from every lesson in the course. All lessons will be marked as done; use Practice to review.'}</p>
          <p class="src">${asked} questions</p></div>`;
        footer.className = 'footer';
        footer.innerHTML = `<button class="btn block" type="button" id="cont">${L ? (lo ? 'Start this lesson' : 'Start lesson 1') : 'Mark all as done'}</button>
          ${lo ? '<button class="btn block ghost" type="button" id="alt">Start from the beginning instead</button>' : ''}`;
        footer.querySelector('#cont').addEventListener('click', () => {
          for (const l of LESSONS.slice(0, lo)) if (!P.done[l.id]) P.done[l.id] = { n: 0, best: 0, placed: true };
          save(); location.hash = L ? '#lesson-' + L.id : '#learn';
        });
        const alt = footer.querySelector('#alt'); if (alt) alt.addEventListener('click', () => { location.hash = '#lesson-' + LESSONS[0].id; });
        footer.querySelector('#cont').focus({ preventScroll: true });
      }
      next();
      return { cleanup: () => document.removeEventListener('keydown', onKey) };
    });
  }

  // Each renderer fills stage + footer and calls done(step, ok, feedbackHtml | false).
  function render(step, stage, footer, done) {
    const R = { pick: rPick, match: rMatch, choose: rChoose, fill: rFill, pair: rPair, le: rBank, el: rBank }[step.type];
    return R(step, stage, footer, done) || {};
  }
  function primary(footer, label, onClick, disabled = false) {
    footer.innerHTML = `<button class="btn block" type="button" id="primary" ${disabled ? 'disabled' : ''}>${label}</button>`;
    const b = footer.querySelector('#primary'); b.addEventListener('click', onClick); return b;
  }
  const praise = () => pick(['Excellent!', 'Correct!', 'Well done!', 'Bene!', 'Optime!', 'Right!']);


  function choiceList(options, cls, render = esc) {
    return `<div class="choices" role="group">${options.map((o, k) => `<button type="button" class="choice ${cls}" aria-pressed="false" data-k="${k}"><span class="k">${k + 1}</span><span>${render(o)}</span></button>`).join('')}</div>`;
  }
  function wireChoices(stage, footer, onCheck) {
    let sel = -1;
    const btn = primary(footer, 'Check', () => onCheck(sel), true);
    const choose = k => { sel = k; stage.querySelectorAll('.choice').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); btn.disabled = false; };
    stage.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => choose(+b.dataset.k)));
    return { key: e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= stage.querySelectorAll('.choice').length && !footer.querySelector('#cont')) { choose(n - 1); return true; } } };
  }
  function lock(stage) { stage.querySelectorAll('.choice, .tile').forEach(b => { b.disabled = true; }); }

  function rPick(step, stage, footer, done) {
    const e = LEXN.get(step.word);
    stage.innerHTML = `<p class="kicker">Choose</p><h2 class="prompt-title">Which word means “${esc(e.en)}”?</h2>${choiceList(step.options.map(id => LEXN.get(id).form), 'la')}`;
    return wireChoices(stage, footer, sel => {
      lock(stage); const ok = sel === step.answer;
      done(step, ok, ok ? `<h3>${praise()}</h3><p><span class="la">${esc(e.form)}</span> = ${esc(e.en)}</p>` : `<h3>Not quite</h3><p><span class="la">${esc(e.form)}</span> = ${esc(e.en)}</p>`);
    });
  }

  function rChoose(step, stage, footer, done) {
    stage.innerHTML = `<p class="kicker">Choose</p><h2 class="prompt-title">What does this mean?</h2><div>${laSentence(step.s)}</div>${choiceList(step.options, '')}`;
    return wireChoices(stage, footer, sel => {
      lock(stage); const ok = sel === step.answer;
      done(step, ok, `<h3>${ok ? praise() : 'Not quite'}</h3>${ok ? '' : `<p>${esc(step.s.en)}</p>`}`);
    });
  }

  function rFill(step, stage, footer, done) {
    const toks = laWords(step.s.la); let k = -1;
    const shown = esc(step.s.la).replace(/\p{L}+/gu, w => (++k === step.blank) ? '<span class="blank" aria-label="missing word"></span>' : w);
    stage.innerHTML = `<p class="kicker">Complete</p><h2 class="prompt-title">Choose the missing word</h2>
      <div><p class="sentence la" lang="la">${shown}</p><p class="src">${esc(step.s.en)}</p></div>${choiceList(step.options, 'la')}`;
    return wireChoices(stage, footer, sel => {
      lock(stage); const ok = sel === step.answer;
      stage.querySelector('.blank').textContent = toks[step.blank];
      done(step, ok, `<h3>${ok ? praise() : 'Not quite'}</h3><p class="la">${highlight(step.s, step.s.ids[step.blank])}</p>`);
    });
  }

  // Two (or more) sentences, each with a gap; the bank holds one form per gap.
  // Tap a word to put it in the first empty gap, tap a filled gap to take it back.
  function rPair(step, stage, footer, done) {
    const slots = step.rows.flatMap((r, ri) => r.blanks.map(bi => ({ ri, bi, ans: laWords(r.s.la)[bi], tile: -1 })));
    const tiles = step.tiles.map((t, id) => ({ t, id }));
    let locked = false;
    const cap = (w, slot) => slot.bi === 0 ? w[0].toUpperCase() + w.slice(1) : w;
    stage.innerHTML = `<p class="kicker">Fill the gaps</p><h2 class="prompt-title">Put each word where it belongs</h2>
      <div class="pairs">${step.rows.map((r, ri) => { let k = -1; return `<div class="pair-row"><p class="sentence la" lang="la">${esc(r.s.la).replace(/\p{L}+/gu, w => {
        k++; const j = slots.findIndex(x => x.ri === ri && x.bi === k);
        return j >= 0 ? `<button type="button" class="blank slot" data-slot="${j}" aria-label="gap ${j + 1}, empty"></button>` : w; })}</p><p class="src">${esc(r.s.en)}</p></div>`; }).join('')}</div>
      <p class="kbd-hint" aria-hidden="true">Press a word's letter to fill the next gap · Backspace takes back the last word</p>
      <div class="bank" aria-label="Word bank">${tiles.map((x, k) => `<button type="button" class="tile la" data-id="${x.id}" data-key="${tileKey(k)}">${esc(x.t)}</button>`).join('')}</div>`;
    const btn = primary(footer, 'Check', check, true);
    const used = () => slots.map(x => x.tile).filter(t => t >= 0);
    function draw() {
      slots.forEach((x, j) => {
        const b = stage.querySelector(`[data-slot="${j}"]`);
        b.textContent = x.tile >= 0 ? cap(tiles[x.tile].t, x) : '';
        b.classList.toggle('filled', x.tile >= 0);
        b.setAttribute('aria-label', `gap ${j + 1}, ${x.tile >= 0 ? tiles[x.tile].t : 'empty'}`);
      });
      const u = used();
      stage.querySelectorAll('.bank .tile').forEach(b => b.classList.toggle('used', u.includes(+b.dataset.id)));
      btn.disabled = locked || slots.some(x => x.tile < 0);
    }
    function place(id) { const j = slots.findIndex(x => x.tile < 0); if (j < 0 || locked) return; slots[j].tile = id; draw(); }
    stage.querySelector('.bank').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b && !used().includes(+b.dataset.id)) place(+b.dataset.id); });
    stage.querySelectorAll('.slot').forEach(b => b.addEventListener('click', () => { if (locked) return; slots[+b.dataset.slot].tile = -1; draw(); }));
    function check() {
      locked = true; lock(stage); stage.querySelectorAll('.slot').forEach(b => { b.disabled = true; });
      const ok = slots.every(x => normLa(tiles[x.tile].t) === normLa(x.ans));
      slots.forEach((x, j) => stage.querySelector(`[data-slot="${j}"]`).classList.add(normLa(tiles[x.tile].t) === normLa(x.ans) ? 'right' : 'wrong'));
      done(step, ok, `<h3>${ok ? praise() : 'Not quite'}</h3>${step.rows.map(r => `<p class="la">${esc(r.s.la).replace(/\p{L}+/gu, (w => { let k = -1; return v => (++k, r.blanks.includes(k) ? `<mark>${v}</mark>` : v); })())}</p>`).join('')}`);
    }
    return {
      key: e => {
        if (locked) return;
        if (e.key === 'Backspace') { const j = slots.map(x => x.tile >= 0).lastIndexOf(true); if (j < 0) return; slots[j].tile = -1; draw(); return true; }
        const k = tileByKey(e.key);
        if (e.key.length === 1 && k >= 0 && k < tiles.length) { if (!used().includes(k)) place(k); return true; }
      },
    };
  }

  function rMatch(step, stage, footer, done) {
    const left = shuffle(step.pairs), right = shuffle(step.pairs);
    stage.innerHTML = `<p class="kicker">Match</p><h2 class="prompt-title">Tap the matching pairs</h2>
      <div class="match">${left.map((e, k) => `<button type="button" class="choice la" data-side="l" data-key="${k + 1}" data-id="${esc(e.id)}" aria-pressed="false"><span class="k">${k + 1}</span><span>${esc(e.form)}</span></button>
        <button type="button" class="choice" data-side="r" data-key="${'abcdefgh'[k]}" data-id="${esc(right[k].id)}" aria-pressed="false"><span class="k">${'ABCDEFGH'[k]}</span><span>${esc(right[k].en)}</span></button>`).join('')}</div>`;
    let sel = null, left2 = step.pairs.length, errs = 0;
    footer.innerHTML = '<p class="src" style="text-align:center;margin:.4rem 0">Match all pairs to continue</p>';
    stage.querySelectorAll('.match .choice').forEach(b => b.addEventListener('click', () => {
      if (!sel || sel.dataset.side === b.dataset.side) { stage.querySelectorAll(`[data-side="${b.dataset.side}"]`).forEach(x => x.setAttribute('aria-pressed', 'false')); sel = b; b.setAttribute('aria-pressed', 'true'); return; }
      if (sel.dataset.id === b.dataset.id) {
        [sel, b].forEach(x => { x.classList.add('gone'); x.setAttribute('aria-pressed', 'false'); x.disabled = true; }); sel = null;
        if (--left2 === 0) done(step, errs === 0, `<h3>${errs === 0 ? praise() : 'All matched'}</h3><p>${step.pairs.map(e => `<span class="la">${esc(e.form)}</span> = ${esc(e.en)}`).join(' · ')}</p>`);
      } else {
        errs++; const a = sel; sel = null; [a, b].forEach(x => { x.classList.add('wrong'); x.setAttribute('aria-pressed', 'false'); setTimeout(() => x.classList.remove('wrong'), 350); });
      }
    }));
    return { key: e => { const b = stage.querySelector(`.match .choice[data-key="${CSS.escape(e.key.toLowerCase())}"]:not(:disabled)`); if (b) { b.click(); return true; } } };
  }

  function rBank(step, stage, footer, done) {
    const toLatin = step.type === 'el';
    const tiles = step.tiles.map((t, id) => ({ t, id }));
    const answer = [];
    stage.innerHTML = `<p class="kicker">${step.intro ? (step.newWords.length > 1 ? 'New words' : 'New word') : toLatin ? 'Translate into Latin' : 'Translate'}</p>
      ${step.intro ? '<p class="hint">Tap any Latin word to see what it means.</p>' : ''}
      <div class="speech"><div>${toLatin ? `<p class="en-prompt">${esc(step.s.en)}</p>` : laSentence(step.s)}</div></div>
      <div class="answer" aria-label="Your answer"></div><p class="kbd-hint" aria-hidden="true">Press a word's letter to place it · Backspace takes back the last word</p><div class="bank" aria-label="Word bank">${tiles.map((x, k) => `<button type="button" class="tile ${toLatin ? 'la' : ''}" data-id="${x.id}" data-key="${tileKey(k)}">${esc(x.t)}</button>`).join('')}</div>`;
    const ansEl = stage.querySelector('.answer'), bank = stage.querySelector('.bank');
    const btn = primary(footer, 'Check', check, true);
    let locked = false;
    function draw() {
      ansEl.innerHTML = answer.map(id => `<button type="button" class="tile ${toLatin ? 'la' : ''}" data-a="${id}">${esc(tiles[id].t)}</button>`).join('');
      bank.querySelectorAll('.tile').forEach(b => b.classList.toggle('used', answer.includes(+b.dataset.id)));
      btn.disabled = !answer.length || locked;
    }
    function place(id) { answer.push(id); draw(); }
    // A tile chosen from the keyboard disappears, so hand focus to a neighbour that stays.
    const refocus = (had, list) => { if (!had) return; const n = list.find(x => x.offsetParent && !x.classList.contains('used')); (n || stage).focus({ preventScroll: true }); };
    bank.addEventListener('click', e => {
      const b = e.target.closest('.tile'); if (!b || locked || answer.includes(+b.dataset.id)) return;
      const had = document.activeElement === b, all = [...bank.querySelectorAll('.tile')], k = all.indexOf(b);
      place(+b.dataset.id); refocus(had, [...all.slice(k + 1), ...all.slice(0, k).reverse()]);
    });
    ansEl.addEventListener('click', e => {
      const b = e.target.closest('.tile'); if (!b || locked) return;
      const had = document.activeElement === b, k = answer.indexOf(+b.dataset.a);
      answer.splice(k, 1); draw(); const all = [...ansEl.querySelectorAll('button.tile')]; refocus(had, [...all.slice(k), ...all.slice(0, k).reverse()]);
    });
    function check() {
      locked = true; lock(stage); btn.disabled = true;
      const words = answer.map(id => tiles[id].t);
      if (toLatin) {
        const r = checkLa(step, words);
        done(step, !!r, r ? `<h3>${praise()}</h3>${r === 'order' ? `<p>Your word order works too. Another way: <span class="la">${esc(step.s.la)}</span></p>` : `<p class="la">${esc(step.s.la)}</p>`}`
          : `<h3>Correct answer:</h3><p class="la">${esc(step.s.la)}</p>`);
      } else {
        const ok = checkEn(step, words);
        done(step, ok, ok ? `<h3>${praise()}</h3>` : `<h3>Correct answer:</h3><p>${esc(step.s.en)}</p>`);
      }
    }
    return {
      key: e => {
        if (locked) return;
        if (e.key === 'Backspace') { if (!answer.length) return; answer.pop(); draw(); return true; }
        const k = tileByKey(e.key);
        if (e.key.length === 1 && k >= 0 && k < tiles.length) { if (!answer.includes(k)) place(k); return true; }
      },
    };
  }

  // Exposed for automated tests.
  window.LinguaMissalis = { expand, canonEn, accepted, checkEn, checkLa, findSentence: la => LESSONS.flatMap(l => l.sentences).find(x => x.la === la) };

  // ---------------------------------------------------------------- router
  function route() {
    const h = location.hash;
    let m;
    if ((m = h.match(/^#lesson-(\w+)$/))) {
      const L = LESSONS.find(l => l.id === m[1]);
      if (!L || !unlocked(L)) { location.hash = '#learn'; return; }
      playerView(buildLesson(L), { lesson: L });
    } else if (h === '#practice') playerView(buildPractice(), {});
    else if (h === '#placement') placementView();
    else if (h === '#words') wordsView();
    else if (h === '#about') aboutView();
    else homeView();
  }
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ });
  }
})();
