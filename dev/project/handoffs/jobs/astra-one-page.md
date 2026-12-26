# One page

## Doubts first

The owner can test the column best with a guitar in hand. Start on D Dorian. Switch from Notes to Chords, follow a reading and go back. Is the definition close enough to the question? On the smaller screen, does the next idea come into view soon enough? A long lesson gets the whole column. It costs one Back press to get the picture's controls again.

The home of an idea is an editorial choice. Voice leading belongs to One chord to the next. Dorian and its relatives share the Mode ruler. Tonicisation and Secondary dominant share a demonstration, while the chosen word supplies its own explanation. A lesson may help on more than one page. A direct lesson address has one predictable home. The link recommendations use reading order and musical relationships. Only the owner can judge whether the first suggestion leads to a useful discovery. History here lasts for this visit.

The old ten discontinued exercise addresses still lead to Practice. They cover picking, land, call-answer and the former fifth level of hear-chords. Those activities have no equivalent at those addresses on one-neck. All current exercises have a home. No new examples were recorded or transcribed.

## Research and three studies

The old [Library](../../../src/page/module/07-library-stand-practice.js) distinguished a next move from related reading. The original [lens reader](../../../src/lenses/src/read.js) passed a key through a link. The [terms](../../../src/terms/terms.js) supplied instrument-specific explanations, links and sounds. [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/major-scales/) places a worked example close to the explanation. [musictheory.net](https://www.musictheory.net/exercises) lets someone go straight to one thing to try. These suggested three arrangements.

~~~~
A   Circle            │ Picture  Read  Practice
                      │ D Dorian
    Neck              │ What changes?

B   Circle            │ D Dorian               ← chosen
                      │ What changes?   Hear it
    Neck              │ One sentence
                      │ Read  ↓
                      │ Where to hear it
                      │ Practice
                      │ Where next

C   Circle            │ Question      │ Article
                      │ Hear it       │ Example
    Neck              │ Where next    │ Return
~~~~

A hides the connections until someone tries a tab. C gives two narrow measures at 1720. B keeps the first glance intact. The question and movement remain beside the Circle. Opening a reading replaces that column and leaves the two windows in place. A figure temporarily supplies the neck's notes. Return the neck restores the prior state, without starting a sound. A word such as Frequency has just the neck. The links use weight, spacing and rules so colour keeps its musical meaning.

## The Circle trial and the rest

I tried the Circle in D Dorian first, looked at the first view, the foot and a reading, then applied the arrangement to the remaining pages. The first view could keep its original scale. The reading needed a persistent Back control and a way to distinguish returning the neck from leaving the text. The page keeps the original Pin action. Follow Modulation → Show me → Tonicisation to try the second page in the same key. The live page behind it remembers the reveal. Each step is reversible.

The [atlas](../../../render/face/atlas/index.js) joins the live word, picture and reading catalogues to a small table of editorial choices. It retains alternate names, named changes, family links, scores and passage IDs. [Where next](../../../render/face/atlas/next.js) uses the Theory map in three directions, what this makes possible, a close relation, and a foundation. Unseen pictures have priority. Only the first choice carries a visible listening or playing cue. The others use quieter type. A visit changes preference, never access.

## A Library proposal

![Ideas beside all four current tabs](screens/one-page/proposal.png)

Try an Ideas tab with the question directly under each small picture. The last line previews what is available. A text-only idea can use that space for its first sentence. The proposal adds no live tab. Pictures, Lessons, Words and Chords still work as before.

## Checks

- [Atlas](../../../render/face/atlas/index.test.mjs) independently walks 290 homes, 320 words with 1,547 indexed names, 76 pictures and 23 named changes, 139 readings, 19 exercises, six routines and 99 groups of passages. It verifies 57 older reading addresses and rejects 1,500 planted faults.
- [Page walk](../../../render/face/tools/one-page.cjs) starts at actual Library buttons and checks the visible words and links, the borrowed neck and a chain of returns. It breaks one reading and one suggestion through intercepted source in fresh test pages. The assertions reject both.
- [Find](../../../render/face/tools/find.cjs) now checks the selected mode, the reading in the column and the old direct reader independently. Hand position is also indexed. 146 explicit first choices and 1,771 searches passed.

The first full simultaneous run measured the Homes sample with the held note at 0.0863 RMS and without it at 0.0917. This failed the quieter accompaniment assertion. The full unchanged rerun measured 0.0968 with the note and 0.0881 without, and passed. This timing-sensitive comparison merits a human listen. Neither the engine nor the threshold changed.

## Regression runs

Node 24, fresh Playwright contexts and Chromium headless shell. Circle uses fractional advances with `--font-render-hinting=none`. Over ran on its own. The checks measure the page, musical state and recorded levels. They cannot judge feel, timbre or the appearance of the traced light on a physical display.

| Check | Result |
| --- | --- |
| stage | checks 712 failed 0 |
| ideas | checks 1056 failed 0 |
| playing | 3004 checked, 0 wrong |
| over | All 91158 right |
| circle | checks 7399 failed 0 |
| cards | 7335 checked, 0 wrong |
| homes | checks 11380 failed 0 |
| bars | checks 1663 failed 0 |
| addresses | checks 789 failed 0 |
| safe | 3385 checked, 0 wrong |

## Screens

| View | Before | After |
| --- | --- | --- |
| 3440 × 1360 · day | [Circle](screens/one-page/before-3440-day-circle.jpg) | [Circle](screens/one-page/after-3440-day-circle.jpg) · [Read](screens/one-page/after-3440-day-read.jpg) |
| 3440 × 1360 · night | [Circle](screens/one-page/before-3440-night-circle.jpg) | [Circle](screens/one-page/after-3440-night-circle.jpg) · [Read](screens/one-page/after-3440-night-read.jpg) |
| 1720 × 900 · day | [Circle](screens/one-page/before-1720-day-circle.jpg) | [Circle](screens/one-page/after-1720-day-circle.jpg) · [Read](screens/one-page/after-1720-day-read.jpg) |
| 1720 × 900 · night | [Circle](screens/one-page/before-1720-night-circle.jpg) | [Circle](screens/one-page/after-1720-night-circle.jpg) · [Read](screens/one-page/after-1720-night-read.jpg) |
