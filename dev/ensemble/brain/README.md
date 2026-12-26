# How the soloist learned

**Since 25 December the soloist who has listened to people goes first:** [`dev/src/ensemble/leads`](../../src/ensemble/leads/README.md). What follows is the older one, which plays when that one has no book or is turned off.

`src/ensemble/fluent/fluent.bin` is a small network (444,204 numbers) that has read 611 solos by real people, 203,690 notes. It answers three questions about the next note: when, how long, how far. `story.mjs` decides what to say with it.

| Step | Script |
| --- | --- |
| Read the solos, put them on a grid with their chords | `corpus.py`, `prep.py` |
| Train, then write the file | `train.py 1000`, `pack.py out.bin` |
| Does JavaScript answer the same as the original? | `parity.py`, `parity.mjs` |
| Can a judge tell our solos from people's, and by what? | `oursolos.mjs ours.json`, `judge.py human.json ours.json rock,blues rock` |
| How evenly do real drummers and rhythm players hit? | `drums.py`, `drumhands.py`, `ourdrums.mjs`, `comptouch.py` |
| Read a solo or a tune on paper | `show.mjs style bpm key chart seed`, `tune.mjs` with the same |

Put the public data sets in one folder and name it in `IV_DATA`. Python needs `jax`, `numpy`, `scikit-learn` and `soundfile`. Nothing here is needed to play.

## Where it comes from

- Weimar Jazz Database, Jazzomat Research Project: Open Database License 1.0
- GuitarSet, Xi and others, 2018: CC BY 4.0
- Groove MIDI Dataset, Gillick and others, 2019: CC BY 4.0

The solos themselves are not in this repository.
