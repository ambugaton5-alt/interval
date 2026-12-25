# Written by people

The band plays arrangements somebody else wrote. The notes are theirs. The instruments, rigs and mix are the band's.

```
node dev/ensemble/sounds/fetch.mjs --only data-bands,data-written
node dev/ensemble/written/play.mjs
node dev/ensemble/written/play.mjs metal "D dorian"
```

The first line fetches the scores to the sound folder, outside every repository. The second plays the pieces in `pieces.mjs` with every recording this machine has. The third moves one into the scale you are practicing. Files go to `dev/ensemble/out/written`.

| File | What it does |
| --- | --- |
| `score.mjs` | Reads a score: players, bars, home, scale, and the chord under every half bar |
| `play.mjs` | Gives the parts to the band: strings and frets, palm mutes, touch |
| `pieces.mjs` | Which pieces, who plays what, and who wrote them |
| `../../src/ensemble/adapt.mjs` | Moves an arrangement into another scale |

- **Freedoom:** about 80 band pieces composed for a free game, metal and prog among them. BSD 3-Clause.
- **RWC Music Database, Music Genre:** 100 pieces in 33 genres by professional writers and players. CC BY-NC 4.0, so it is for private use and never goes in the app or the repository.

**No score, recording or phrase from either belongs in this repository.**
