# Interval · Terms (canon, terms v1, 30 Nov 2026)

Chris asked for "a database of interconnected quick and easily graspable explanations of all relevant
guitar/ukulele/bass/banjo/music theory concepts, with word hyperlinks across the app wherever a key term is used, which
pops up a convenient, unobtrusive and easily dismissed information card with the explanation, and links to more in depth
related content, tools, or exercises." This file is the canon for that system. Change it here first.

## What it is

- **The database:** `dev/content/terms/*.txt`, about 300 terms in 14 topics, compiled by `dev/tools/terms.py.txt` into
  `terms.json`. Each term has a title, one or two sentences of explanation (`s`), an optional thing to try (`x`), the
  terms it is built on (`needs`), related terms (`rel`), what Hear it plays (`hear`), and up to four links: **See** (a
  tool), **Read** (a Library reading, titled from `content.json`), **Practice** (a session) and **Jam** (a progression or
  groove). Every field can be replaced per instrument family: `s[ukulele]`, `read[bass]`, `x[guitar]`.
- **The linker:** in a reading, a tool's help and a card, the first use of each term becomes a dotted word
  (`a.iv-term[data-term]`). The neck legends' words link their marks' terms directly (`IntervalMarks.TERM`).
- **The card:** a sheet beside the word. Topic, Hear it, close; title; the sentence or two; Try it; Built on; Related;
  the app's See · Read · Practice · Jam strip (`IVHost.handoff`).
- **Library › Terms** (`#/library/terms`): every term by topic, with a filter. `#/library/terms/<id>` opens that card.
  A quiet line at the foot of the shelf leads there; no shelf or tab was added (NAVIGATION rule 9).
- **Find** lists terms in their own group (Enter opens the card), and Library search puts a term's card at the top of
  its results.
- **Settings › Term cards** (On/Off, `prefs.terms`, `html[data-terms]`): Off leaves dotted words as plain, inert text.
  Find, Library › Terms and the cards' own links keep working.

## The rules

1. **First use only.** A term is linked once per reading (once per help box, card). Most words in a reading stay plain.
   At most two links in a paragraph and thirty in a reading. Bold text is the reading defining a term in place, so a
   bold use counts as the first use and is not linked.
2. **Never inside** headings, links, buttons, labels, figures, labs, lenses, TAB, table headers or anything marked
   `data-noterms`. A reading never links the terms it is the Read for: it is already the long answer.
3. **Precision over recall.** An alias that could mean something else carries a guard (`{!next:of}`, `{prev:the,a}`,
   `{cs}`) or is left out. "Rest" is not linked after "the"; "fifth" is not linked before "string", "fret" or "of"; "key"
   only after a determiner or before "of". A wrong link is worse than a missing one. When a reading uses a word in
   another sense, add a guard or `skipin: <reading id>` (the song-form `bridge` skips the readings about the guitar).
4. **The instrument in your hands.** The linker works in the reading's own instrument (a banjo lesson links banjo
   terms); the card speaks the family in your hands (`string numbers` on a ukulele says string 1 is the A). A term
   that only makes sense on some instruments carries `only:` (the banjo's fifth string, CAGED).
5. **Unobtrusive.** No scrim, no focus trap, no auto-open, no hover on touch. The card sits beside the word (below if it
   fits, otherwise above), never over the word, the header, the bottom bar or Jam's dock; with no word (Find, an
   address) it docks above the bottom bar. A tap anywhere else, Esc, the close key, a swipe down on the card, scrolling
   the word away or leaving the place each dismiss it. A mouse resting on a dotted word for half a second previews it;
   a click keeps it.
6. **The card's grammar is the app's.** It is a sheet (the `sheet` sprite, tooth, edge). The term in text is printed
   matter: ink with a dotted underline (the `<abbr>` convention), never link blue, never a glow; while its card is open
   the underline turns solid ink. Hear it is a key. The links out are the handoff strip, in its order, each a named
   destination; a verb with nowhere to go is left out. A link that needs a key (`ctx=A:minorPentatonic`) changes it
   through `api.carry`, with a receipt and Undo. Read is hidden when the card sits on that very reading.
7. **Hear it plays the recorded instrument** through `IntervalBand.note` (the bass voice on a bass, an octave down unless
   `hear[bass]` says otherwise) and `IntervalBand.drum`. Nothing lights: light means a sound on a neck.
8. **Loads on demand.** First load carries only the hook (`blocks/63-iv-terms-hook.js`, under 2 KB). `terms.js` (22 KB,
   9 KB gzipped) and `terms.json` (165 KB, 42 KB gzipped) arrive with the first reading, tool help, tap on a term, Find
   query, Library search or visit to Library › Terms.

## Writing a term (Tess, reference register)

- One or two sentences, 15 to 45 words: the answer first, then one concrete picture or rule of thumb. The reader is
  mid-sentence in something else; the card has to make sense on its own and let them get back.
- Hands first where it helps: `x:` is one thing to try, with the instrument variants it needs.
- Plain words, ♯ and ♭ glyphs, curly quotes (the build converts straight ones), "practice" for noun and verb.
- The TESS_VOICE "Never" list applies, and the build enforces part of it. No hype, no personified notes.
- Aliases: list every form the text uses (plurals are not generated). Hyphens and spaces match each other.
- Links: Read a reading that teaches it; See the tool that shows it; Practice the session that drills it; Jam a
  progression or groove that uses it. Use only addresses that exist; `tests/terms.py` resolves every one.

## Files

| Part | Where |
| --- | --- |
| Term sources | `dev/content/terms/*.txt` (format in `dev/tools/terms.py.txt`) |
| Compiler and lint | `dev/tools/terms.py.txt` (`build`, `lint`, `check`, `stats`); `page.py build` runs it |
| Linker, card, index, Find and search hits | `dev/src/terms/terms.js` + `terms.css` → `terms.js` (built by `page.py build`) |
| Hook (on demand loading, the one click handler, the Library route) | `dev/src/page/blocks/63-iv-terms-hook.js` |
| Call sites | `16-module.js`: `renderReading` (scan), `ivToolHead` (scan on "?"), Find (`ivTermsFind`, group "Terms"), Library `route` (`IVTermsRoute`), Settings (Term cards); `56-iv-marks.js` (legend words) |
| Test | `dev/tests/terms.py.txt` (fast tier) |

## Next

- Practice session intros, Keys' and Modes' captions and the chord book's notes are not scanned yet: they are drawn by
  late scripts (`play.js`, `lenses.js`, `sliderule.js`, `chords.js`). Each needs one `ivTermsScan(el)` call where it
  renders prose.
- A tiny neck figure on cards whose idea is a shape (octave shape, the B-string shift) would beat words.
