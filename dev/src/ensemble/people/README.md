# The band that learned from people

The musicians are the band's teachers, not its playlist. It has read 336 pieces for a whole band and knows about 3,100 short scenes from them: who strikes when, how long, how hard, and who stays out of whose way. From that it plays your chords, in your scale, at your tempo.

It needs a book that is made on your computer and never leaves it:

```
node dev/ensemble/written/learn.mjs
```

That fetches the scores if they aren't there, reads them, learns, and writes `G:/interval-band/people/band.bin`, about 15 MB, in a few minutes. **Without the book the band plays note for note what it did before.** `?band=old` in the page's address does the same.

## Who decides what

| | Heavy styles | Easier ones |
| --- | --- | --- |
| Drums | A person's, all eight bars | The same |
| Riff and bass | The band's own notes on a musician's rhythm. With the choice `beats`, its own rhythm too | A musician's, moved onto your chords |
| Chords, pads, figures | A musician's, moved onto your chords | The same |
| Which sections belong together | One piece, or people who play alike | The same |

That split is Owner's, from the blind pairs of 25 December. `own` says how far it goes: 0 keeps the musicians' lines, 1 writes new notes, 2 writes new rhythms.

## What always holds

- Every note is in the scale you are practicing.
- A new chord arrives with its root in the bass.
- The chord that holds the scale's own note gets to say it: the C♯ of an A chord in E Dorian.
- Nobody holds a half step against somebody else for long.
- A choked strum stays choked, a slap line keeps its octaves, and swung sixteenths swing.
- A heavy riff is on both sides in every section.
- After you change a chord, only the bars it touches are different.

`dev/tests/people.mjs` checks these with a small made-up book, so no licensed music is in the repository. If the real book is on the computer, it checks that too.

## The files

| File | What it does |
| --- | --- |
| `live.mjs` | The door. `casting` says who plays a song, or nobody, and then the old band does. `performing` plays it two bars at a time |
| `pick.mjs` | Who a style learns from, and which scenes suit your chords, tempo and meter |
| `song.mjs` | What each section is for, and what comes back |
| `band.mjs` | One section for the whole band. Seats, riff, bass, chords, lines, and the last checks |
| `fit.mjs` | Moves a part from their chords onto yours |
| `taste.mjs`, `compose.mjs`, `judge.mjs` | What people play next, new phrases by that, and which phrase to keep |
| `grid.mjs`, `time.mjs`, `invent.mjs` | Rhythm as places in a bar, what people do at each place, and new rhythms over a real drummer |
| `match.mjs` | Which parts sound as if they were played together |
| `meter.mjs` | Seven, five and three out of music in four. Music that was written in seven goes first |
| `hands.mjs` | Strings and frets, palm mutes, touch, the pocket |
| `faders.mjs` | How loud each player should be, worked out from what they play |
| `book.mjs` | The one file it is all kept in |

## Who still plays the old way

- Funk, folk, country, motown, disco and every style that isn't in `TEACHERS` (`pick.mjs`). There was nobody good to learn from, or, for funk, the old band was the best thing Owner had heard.
- Styles marked exact, compound meters, idea pairs, easier loops, locked parts, and a song with a tune you wrote.

## Its teachers

- **RWC Music Database** (AIST), CC BY-NC 4.0. For private use. No scene, score or number learned from it goes in the repository or on a public page.
- **Freedoom**, BSD 3-Clause.
