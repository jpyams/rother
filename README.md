# Lingua Missalis

A mobile-first web app for learning Latin from the *Institutio Generalis Missalis Romani* (General Instruction of the Roman Missal, 2002). Lessons take about three minutes and teach by example, not by rules.

## Principles

- **Vocabulary and forms come only from the GIRM.** Every Latin word form in the course occurs in the 2002 Latin text. `tools/validate.mjs` enforces this.
- **Real sentences first.** Each sentence in `js/course.js` is recorded as one of three kinds. Learners don't see these labels:
  - verbatim from a GIRM paragraph
  - simplified: a real sentence with words removed. Nothing is reordered and no ending is changed; the validator checks this against the source sentence.
  - built from GIRM forms, used only for a few contrast pairs (currently 4 of 108)
- **By example.** New forms appear next to forms already learned, with the changing ending highlighted (*popul**us** respondet* / *sacerdos popul**um** salutat*). Tapping any Latin word shows its meaning.
- **Any valid translation is accepted.** Each sentence lists its alternative English translations as patterns (`{a|b}` one of, `[x]` optional). Words from any accepted answer are never offered as distractor tiles, so a valid answer can't be marked wrong. In Latin, any valid word order is accepted (a preposition stays before its noun, a quoted formula stays together).
- **Idiomatic English.** Answers use the terms of the 2011 English translation (Priest, Deacon, ambo, chair, Collect). Full GIRM sentences use the official 2011 wording.

## Exercises

New words are met inside a sentence: a word bank holding only the words of the translation, so the meaning is worked out from context (tapping a word shows a hint). Then comes a check on the new word. New endings are practised as contrasts: you complete a sentence with the right form while a sentence using the other form is shown for reference, then build the new sentence from its own words plus only the contrasting form. After that come matching pairs, Latin→English and English→Latin word banks, choose-the-ending, and choose-the-meaning. Missed items come back at the end of the lesson and are favoured in **Practice**. All lessons are open; the suggested next one is marked. A short adaptive **placement test** (`#placement`) suggests where to start and marks the lessons before it as done. Everything works from the keyboard: number keys choose, letters and numbers pair items in matching, typing a word and pressing Space places its tile in a word bank, Backspace takes it back, Enter checks and continues, Escape leaves. Progress, XP and streak are stored on the device (localStorage).

## Running

It is a static site with no build step or dependencies. Open `index.html` directly, or deploy the folder to get offline support and the "install app" option.

**Netlify:** connect the repository (or drag the folder onto Netlify Drop). `netlify.toml` sets the publish directory to the repository root, with no build command. When you change any app file, bump `CACHE` in `sw.js` so installed copies pick up the update.

## Editing the course

Course content lives in `js/course.js` (format documented at the top of that file). After any change:

```bash
node tools/build-corpus.mjs path/to/GIRM_2002_Latin.pdf path/to/GIRM-2011.pdf   # once; needs pdftotext
node tools/validate.mjs --write
```

`build-corpus.mjs` writes the word lists in `tools/corpus/`, which are committed. It also writes full-text files, which are git-ignored and needed only to check paragraph citations. `validate.mjs` checks:

- every form is attested in the GIRM
- every word is introduced before it is used
- every ¶ citation is correct
- every simplified sentence is a pure word-deletion of its source

With `--write` it also regenerates `js/freq.js`.

Planning: `node tools/plan.mjs 20` plans the next lessons the targeted way. At each step it adds the word forms that make the most GIRM text fully readable, then groups them into lessons and units with the real sentences each lesson unlocks. It writes `docs/plan.md`; re-run it after adding lessons.

Authoring helpers:

- `node tools/find.mjs "sacerdos sedem petit"` finds a phrase and prints its paragraph and the 2011 English for that paragraph.
- `node tools/suggest.mjs u3l2` lists GIRM sentences that can be cut down to the words known by that lesson.

## Audio

Not included yet. No browser or cloud voice pronounces ecclesiastical Latin correctly, and an Italian voice is only an approximation. Recorded human audio is the plan.
