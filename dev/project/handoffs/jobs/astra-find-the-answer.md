# Find the answer

`codex/find-the-answer` from `one-neck` at `85aa612` · [B1 and B2](https://github.com/ambugaton5-alt/interval/blob/228a712/dev/project/audit/2026-12-astra-full/REPORT.md#2--finding-your-way)

| Find | First result | What to look for |
|---|---|---|
| C to Am · C → Am | Two stay and one moves | The picture of a major triad changing to its relative minor |
| Am to C | Play C and G | The opening paragraph and guitar example go from Am to C |
| why does V pull home · why V resolves | Chord progressions and harmonic function | In *Tonic, predominant, dominant*, B rises to C. G7 adds F, which falls to E. |

[Find](../../../render/face/find.js) used to discard “am” and “to” as ordinary words, leaving only C. It now reads the complete pair first, in either direction, with “to”, → or ->. I chose the open-chord example for the reverse because the picture starts on the major chord. The V question uses the existing lesson ranking. No new names, scores in the interface, index or storage.

## Joining it to Stage

Take the branch with its [browser check](../../../render/face/tools/find.cjs). The rankings work as committed. **Claude still has two calls to change** in [stage.js](../../../render/face/stage.js), which stayed untouched. On a fresh visit the picture inherits G and actually reads “G to Em”. E08 opens at the beginning. I checked the two destination calls separately in Chromium.

* In `look_` at line 456, in the `for (const x of IDEAS)` loop only, replace `() => seeOne(x)` with

  ```js
  () => x.id === 'moves' && Q.asked === 'c to am' ? showIdea('moves', { tonic: 'C' }) : seeOne(x)
  ```

* In the `finder.answers` loop at line 452, replace `() => open({ id: 'reading', r })` with

  ```js
  () => open({ id: 'reading', r, at: id === 'E08' ? 'tonic-predominant-dominant' : undefined })
  ```

After joining, open Find from a song in G, type C → Am and press Enter. Look for C to Am above the strands, then Esc back to G. Try the V question and check the section heading. The two semitones are further down that section. The check prints the actual picture heading so a repeat can distinguish the two stages.

## What ran

From the root, with Node 24, Playwright and the installed Chromium. The comparison needs `85aa612` available in Git. The local server stayed on port 41763.

```text
$ node dev/render/face/serve.mjs 41763
The page: http://127.0.0.1:41763/stage.html
Face alone: http://127.0.0.1:41763/
The new band plays the app’s own recordings: the sample library is not where I looked.
```

The first run failed before the repair. These are the first five lines.

```text
$ PORT=41763 CHROMIUM=/usr/bin/chromium node dev/render/face/tools/find.cjs
C to Am → Circle of Fifths / Tool
C → Am → nothing
Am to C → Circle of Fifths / Tool
why does V pull home → Circle of fifths / Look-up
AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
```

After the repair, with the destination and comparison checks added, the commands returned

```text
$ PORT=41763 CHROMIUM=/usr/bin/chromium SHOTS=dev/project/handoffs/jobs/astra-find-the-answer node dev/render/face/tools/find.cjs
C to Am → Two stay and one moves / Picture
C → Am → Two stay and one moves / Picture
Am to C → Play C and G / Lesson
why does V pull home → Chord progressions and harmonic function / Lesson
11 queries answered, 1035 first results unchanged from 85aa612
Picture heading from Find: G to Em
Enter opened moves, B05C and E08. Both explanations present.
Direct calls opened C to Am and scrolled E08 to its section. No page errors.
$ node dev/render/face/tools/bench.cjs
718 checked, 0 wrong
$ node dev/render/face/tools/addresses.cjs
414 addresses: lesson 132, idea 17, tool 6, panel 37, view 48, chord 39, loop 121, term 1, practice 13 | old exercises with no heir, which open Practice: call-answer 2, hear-chords 8, find-note 4, picking 5, hear-interval 7, hear-degree 4, land 2
checks 796 failed 0
```

I compared first result names and kinds, including empty results, between two clean browser sessions differing only in `find.js`. The set includes the live lesson, picture, glossary and song titles, progression names and numerals, chords, aliases, earlier test queries, F#m7b5, D Dorian funk, E Phrygian dominant metal and near misses such as C to Am7. There is no personal search history here.

## Find at 1720 × 900

| Before | After |
|---|---|
| ![C to Am used to find Circle of Fifths](astra-find-the-answer/move-before.png) | ![The picture comes first](astra-find-the-answer/move-after.png) |
| ![The V question led to the circle](astra-find-the-answer/home-before.png) | ![The lesson on harmonic function comes first](astra-find-the-answer/home-after.png) |

I inspected these panel crops in flat, muted day mode after the catalogues loaded. No private data, cold-start race test, hardware test or listening. Other chord pairs still go through ordinary search. No merge or deployment. No action for the other lanes.
