# Two lessons built on Interval's tools · second drafts · 16 December 2026

Drafts for Chris to play. Not staged, not built, not in the Library. Revised from Astra's brief in `dev/design/lesson-direction/README.md`.

| Draft | Afterwards the player can |
| --- | --- |
| `lessons/LX-FIFTHS.md` · The circle of fifths is on your neck | play A, D, G, C, F across the strings as five neighbours on the circle, and hear the last step go wrong if they forget the B string |
| `lessons/HLS-KEYS.md` · Move a progression to a new key | find home on string 3 and play the same four roots with the band in C and D |

## Controls that worked differently from the first draft

- Tapping a letter on the wheel makes it home and plays its **major** chord. The wheel can't play Am, Dm, G, C. The lesson now says so.
- Changing key while the band plays keeps your place in the progression.
- The neck and the band each have their own key. Playing the neck stops the band.
- The C to C♯ change is quiet under the band, so Am and A are there to press on their own.
- In the app on a phone, the floating Contents button can cover part of a tool. Shared layout, not changed here.

## Files

- `preview.mjs` adds the drafts to the checked-out app in memory on port 41752 and writes nothing.
- `capture.cjs` records the app's sound and necks, `measure.cjs` checks the recordings, `make.mjs` packs `Interval-lessons.html` from the lesson files, `check.cjs` plays it offline. The recordings and the HTML file are ignored by Git.
- `later/` keeps the first drafts, including the seven-chord block and the twelve-key lap. Their minor roots need relisting as Em, Am, Dm to follow strings 6, 5, 4.

`cli.mjs lint` reports three errors, all because the drafts link to each other and neither is in the live library. Stage them together if approved.
