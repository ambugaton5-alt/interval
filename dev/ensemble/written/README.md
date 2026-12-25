# Written by people

Scores for a whole band, read closely enough to learn from.

```
node dev/ensemble/written/learn.mjs
```

That is all the band needs. It fetches 336 pieces, reads them, learns, and writes the band's book to `G:/interval-band/people/band.bin`, in a few minutes. How the band uses the book: [`dev/src/ensemble/people/README.md`](../../src/ensemble/people/README.md).

**No score, recording, scene or learned number belongs in this repository or on a public page.** The tests use music made up for them.

| File | What it does |
| --- | --- |
| `corpus.mjs` | Which scores are here, what kind of music each is, and who sings |
| `score.mjs`, `../midi-read.mjs` | Notes in bars and beats, with the piano's pedal, from a score or from a recording somebody tapped along to |
| `read.mjs` | Who plays what: riff, bass, chords, figure, tune. The home, the scale, the chord under every beat, and the sections |
| `lessons.mjs` | Cuts a piece into scenes of up to eight bars, and says how full, how steady and how interesting each is |
| `train.mjs` | Learns which note comes next, and which rhythm |
| `listen.mjs` | Teaches a judge to tell the band's phrases from people's, and learns whose parts belong together |
| `timing.mjs` | The rhythm questions, asked of every place in every bar |
| `learn.mjs` | All of it, in order. `--exam` holds a tenth of the pieces back and asks about those |
| `home.mjs` | Where the book is |
| `look.mjs` | One piece, as text |

## Whole pieces, played by this band

```
node dev/ensemble/written/play.mjs
node dev/ensemble/written/play.mjs metal "D dorian"
```

The first plays the pieces in `pieces.mjs` as they were written, through the band's own instruments. The second moves one into the scale you are practicing (`dev/src/ensemble/adapt.mjs`). Files go to `dev/ensemble/out/written`.

## Where they come from

- **RWC Music Database:** pop, rock, soul, jazz, blues, Latin and metal by professional writers and players, 225 pieces used here. CC BY-NC 4.0, so it is for private use.
- **Freedoom:** 111 pieces composed for a free game, a lot of metal and prog among them. BSD 3-Clause.

## Mistakes worth remembering

Each of these made real music sound wrong, and no score of ours caught it. Reading the notes did.

- Percussion on a pitched channel was read as a bass or as chords, in about 80 pieces.
- Loudness was flattened, so ghost notes were as loud as the backbeat.
- Triplet gallops were read as sixteenths, and swung sixteenths were half straightened.
- The piano's pedal wasn't read, so chords that ring were cut short.
- A pianist's ninth without its root was read as another chord.
- Half of all the strums on a clean guitar are choked. All of them rang.
