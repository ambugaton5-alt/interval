# Interval · the Library (canon, shelf v3, 1 Dec 2026)

Source: Owner, 1 Dec 2026: "The library page needs a lot of organization and ui work. It currently involves far too much
scrolling between sections. What would you suggest for the optimal library ui and menu architecture?", then, on the
proposal (search as the main lookup, four tabs that each keep their place, no screen deeper than about one screenful,
topic cards, a lesson strip, a chord picker, an A to Z strip, a contents sheet in a reading, two panes when wide): "Let's
go ahead with those changes. I want it as enjoyable to repeatedly use and navigate as possible."
Code: `dev/src/library/lib2.js` and `library.css` (→ `lib2.js`); the place in `blocks/16-module.js`; the hooks in
`blocks/44-iv-chords-hook.js` and `blocks/63-iv-terms-hook.js`. Tests: `tests/library_tabs.py`,
`tests/library_front.cjs` (the top of the shelf) and `tests/search_questions.cjs` (beginner questions in both searches).

## Why it changed

The shelf was a feed: the guided paths, the Chord book, a row of topic chips, then six topics' worth of articles, one
after another, with Terms at the foot. Every visit was a commute past the parts you didn't want. People open a
reference library to look something up, to carry on with a lesson, or to browse; a single scroll serves only the last,
and not well. A library is a menu, not a feed.

## The shape

| Tab | First screen | One tap deeper |
| --- | --- | --- |
| **Lessons** | Your path: progress, the next lesson as a card, every lesson in a strip that opens on the next one (or as a list) | A lesson |
| **Reference** | Pick up where you left off, then six topic cards (how many pages, how many you've read) | A topic: its pages, its questions, Next topic |
| **Chords** | The common chords as a strip of charts you press to hear, the chords of your key, any chord by root and type | A chord's page (the Chord book) |
| **Terms** | A to Z with a letter strip on the edge, or By topic (fourteen cards) | A term's card |

**Reference** and **Guides** (the Lessons tab, renamed) open with the same two things side by side: the **Practice** tray,
holding one key for each study by name, and **Compare sounds**, both on one card. The search field is as wide as the tray, so
one pair of columns runs down the top. Under about 1240 px the two stack at one width. The studies' names and addresses
live in one table, `IVTools.studies` (`page/module/07-library-stand-practice.js`); Find and the shelf's search read it too.

Addresses: `#/library?tab=lessons`, `#/library?tab=reference`, `#/library?topic=<topic>`, `#/library/chords`,
`#/library/terms`, `#/library/terms?topic=<id>`, `#/library/terms/<id>`. `#/library` opens the tab you were on last
(Lessons on a first visit). Every older address still lands.

## The rules

1. **The tabs live in the header** as index tabs standing on the page's top edge (index tabs v1, 1 Dec 2026,
   STAND.md; they were pills, the Fretboard's grammar, NAVIGATION.md rules 2 and 9): one row, marked for the tab the
   page belongs to. A page of kind `reference` belongs to its topic in Reference even when a guide also uses it
   (`lxGuide`), so the circle of fifths is always there to look up; reached from a guide, by its list or its Next and Previous,
   it stays in Guides and carries that guide's Next and Previous. Every other reading lights Guides when it is on a path and Reference otherwise; a chord's
   page lights Chords; a term lights Terms. No page in the Library has a second row of tabs.
2. **Every tab keeps its place.** Each tab, each Reference topic and each Terms view remembers how far down you were
   (`interval.library.v1`, `scroll3`), across visits. Coming back from a reading lands where you left the shelf.
3. **The tab you're on, tapped again, goes to its first screen** (a topic back to the cards), or to the top if you are
   already there. A swipe across the page goes to the next or previous tab; at either end it gives a little and
   springs back (with a boundary haptic). Swipes that start on a strip that scrolls sideways belong to the strip.
4. **Search is the fastest way to anything.** The field stays at the top while the tab scrolls and becomes a sheet of
   its own once the page slides under it. It searches the whole shelf; a chord symbol (Am7) and a term (cadence) come
   first. On Terms it filters the list in place, with a link to search everything instead. `/` focuses it.
   **A question is read, not matched word for word** (`ivQuery`, `blocks/61-iv-search.js`, shared with Find): grammar
   drops out, helpful words ("faster", "easy", "guitar") only raise a page that has them, everyday names meet the page's
   own ("bar chord", "sad", "tabs"), and a few questions name their page outright (`ANSWERS`). A question about
   starting out gets the first two lessons of the guide for the instrument in hand, or the one it names. Half the words count only
   when fewer than three pages have them all. Pages about the thing come before pages that mention it, and your
   instrument's pages before another's.
5. **No screen deeper than about one screenful.** Long lists are a second level (a topic), a strip (lessons, chords),
   or have a way to jump (the A to Z strip).
6. **Height means you can press it** (CUT_PAPER.md, the depth grammar): the next lesson, the lesson strip, the topic
   cards, Next topic, Contents and the letter bubble are raised cut paper (`.iv-s3-key`); article rows and term rows
   lie flat.
   A card says its length once.
7. **A reading says how far through it you are**: a hairline under the header fills as you read. A reading with three
   or more sections gets a Contents key at the bottom corner once its heading has scrolled away; it opens a sheet of
   the sections with the one you're in marked, and a tap jumps there (the address follows, `?s=`, without a new
   history step).
8. **Wide screens** (900 px and up): Reference shows the topics as a rail beside the open topic. Phones on their side
   get a slimmer search field. The learning path's six stages stand in rows of six, three, two or one.
9. **Motion is short and optional**: a tab slides in from the side it lives on (260 ms); none of it runs under
   reduced motion.

## Research

- Progressive disclosure works when the first level is small and the way down is clearly labelled (NN/g, "Progressive
  Disclosure"). The topic cards and the lesson strip are that first level.
- Tabs: one visible row of a few short labels (NN/g, "Tabs, Used Right"); platform tab bars keep each tab's place when
  you leave it and come back (Apple's tab bar guidance), which is what makes switching cheap.
- Long alphabetical lists get a draggable index on the edge (the pattern of iOS's indexed lists, such as Contacts);
  thinning the printed letters when the strip is short keeps every letter under the finger.
- In a long page, a contents list you can call up from anywhere spares the trip back to the top (the reasoning behind
  NN/g's guidance on in-page links for long content).
- "Satisfying" here is mostly not losing your place: remembered positions, the tab you expect lit, nothing to scroll
  past to reach the part you came for.
