# True figures

Work completed on `codex/true-figures` from `one-neck` 32a0b79 plus `claude/living-ink` f9af4c2. No deployment or change to main. In progress and completion recorded here to keep to the requested file ownership. I read AGENTS, the handoff reader, naming guide, roadmap and the One Neck, Ink, Scene and Voices notes. The only code changes are in `dev/render/face/figures.js` and `dev/render/face/tools/figures.cjs`.

## What changed

FS04 opens A minor in the E box around fret 5. Its fourth chord is Dm. The D diamonds, F dots, A squares, B hexagons and printed pentatonic neighbours now agree with the lesson. “Hear the chord” plays D, A, D, F, A on strings 5 through 1. “Hear this box” still plays the scale.

N05 keeps all five addresses and their order. Each button gives the chord and its frets, thickest string first. It raises and strums the corresponding grip. The separate all-shapes lesson outlines all five together and lets you play each alone. The reading still uses the ordinary chord book for lists made entirely of bare names.

## Every other catch

These are zero-based block numbers in `content-text.json`. The first failing sweep found 50 blocks including the two reported. Some failed only after arriving from a different box or with a note selected. Others had correctly exposed the pitches but lost the specific position, numbers or comparisons the lesson describes.

| Blocks | What had gone missing |
| --- | --- |
| LX-CAGED.7, B13.23, B13.36, N01.4, N01.11, N02.9, N05.25, N08.14 | Chord book positions specified by fret. The fallback discarded the addresses. |
| u03.22, u00.22, u11.1, B05A.28, B13S.9, B09S.11, u11S.9 | Lists mixing ordinary chord names with explicit frets lost the specified grips. |
| LX-SHAPES.2, FS02.11, N05.17 | All chord tones inside the selected position, including repeated notes. A single grip omits some of them. FS02 also asks for degrees. |
| FS01.6, FS04.22, FS04.1 | Pentatonic degrees were replaced by fingers. Roots came from the whole neck or a previous box. |
| LX-SHAPES.9, N03.9, N04.6 | Neighbouring bands and the split five-position map. |
| N05.7, N07.18 | Five simultaneous CAGED outlines and G chord tones within frets 2 to 5. |
| E01.53, E05.1, FS02.7 | A previous anchor changed the starting interval, the unison needed an initial pitch and the previous box could hide roots. |
| E02.13, E05.9, B07.15 | The specified string could be ignored. E02 also asks for degree labels. |
| E02.8, LX-MODES.22, N17.19, FS03.5 | The two homes were missing from a single hand position. The parallel pair here is natural minor and Dorian. These use the original lens engine, including the low home note. |
| E05.14, E05.21, LX-BSTRING.15, B01T.14, LX-FIFTHS.20, FS02.4 | A chain of fourths or octaves from a given place had become isolated intervals. The lesson now has both choices. |
| E09.42 | The guide tones of Dm7, G7 and Cmaj7 at frets 7 to 10. The lines are F–F–E and C–B–B. |
| E02.28, E02.46 | Fourteen backing notes with no drawn contact were silent. A second check caught two voices using the same string at the same time in E02.28. |
| E09.19, LX-ONENOTE.3, FS06.13 | The ten bass notes below the voicings, the repeated open E and its seven roles, and the spelling E♯ for the raised fifth of A. |

## Evidence

I first ran `node dev/render/face/tools/figures.cjs lens`. The old result was `checks 20904 failed 0` with both original faults present. The new source comparisons against the unchanged adapter returned `checks 23335 failed 92`. The later simultaneous-string check printed `WRONG independent backing strings: ["E02.28",1,1.08]` and `checks 23572 failed 1`. The test now also plants a wrong degree, no chord, a correct picture with the wrong chord, a swapped C grip, a mismatched strum and a silent string in memory.

`node dev/render/face/tools/figures.cjs` reads the lesson contacts, scores, lab states, options and instrument. It compares them with the actual scene and play steps. It retains the existing checks on pitches, spelling, drums and bars.

```
grip rows 31 | grips 95
figure 134 of 134, lab 103 of 103, lens 33 of 33 | views 983 | notes played 17072 | drums 190
checks 24452 failed 0
```

With `node dev/render/face/serve.mjs 41761` running, `PORT=41761 PLAYWRIGHT=/workspace/scratch/pw.cjs node dev/render/face/tools/figures.cjs live` used system Chromium. It pressed the five reader buttons, opened FS04 and played the selected chord. It measured the final Web Audio mix and checked each new sample voice against the visible string, fret and pitch. String indices below start at zero on the thick side.

```
N05 0 peak 0.9906 voices 1:3,2:2,3:0,4:1,5:0
N05 1 peak 0.7053 voices 1:3,2:5,3:5,4:5,5:3
N05 2 peak 0.7789 voices 0:8,1:7,2:5,3:5,4:5,5:8
N05 3 peak 0.8760 voices 0:8,1:10,2:10,3:9,4:8,5:8
N05 4 peak 0.8131 voices 2:10,3:12,4:13,5:12
FS04 0 peak 1.0866 voices 1:5,2:7,3:7,4:6,5:5
checks 24459 failed 0
```

A separate Chromium pass clicked the reader cards at 1720 × 900 and 3440 × 1440 in day and night on `stage.html?flat`. The two passes reported `143 captures` and `25 captures` per size and theme, both with `problems 0`. I reviewed all 672 screenshots in contact sheets and checked selected full views. `git diff --check` was clean.

## Doubts and limits

- The N05 demonstration at block 1 plays only the four high strings of the G form. The later chord book request at block 5 asks for C@5 and gets the full 875558. The all-shapes outline also uses the full grip. The surrounding prose could distinguish those two readings more explicitly.
- E02.46 asks for a D2 accompaniment beneath a standard guitar. Its melody uses only strings 3 and 2. For those two views I tuned string 6 to D and put that fact in the caption. All written pitches and melody frets survive. Backing notes sound but do not add permanent dots to the melody.
- The fixed lens views provide the named alternatives in the lesson. They do not provide a general movable anchor or a full Compare workspace. The other lenses still open Show. Mixed rows infer the instrument from the explicit fret count. The present four-string rows are high-G ukulele. Bare-name rows, change tools, rhythm-only labs and songs are outside this adapter.
- The reader’s custom grip SVGs measure 0 × 0 in Chromium. N10 gave three instances of `height: calc(var(--u)*undefined); width: calc(var(--u)*NaN)`. The text frets and full-size neck work. Request to the stage owner for `stage.js` around line 380 — replace `sized(chart(null, notes, v.count))` with `chart(null, notes, v.count)`. The chart already sizes itself. With the reader open at 1720, the FS04 loan text also runs into the play choices in the top row. That layout needs the stage owner too.
- Live peaks are sampled before the device limiter. The Dm sample exceeded 1. No human listening session, hardware speaker test, listening-level judgement, other browser, WebGL pass or exhaustive hearing of all examples. The other tests compare scheduled musical events and source pitches, not acoustic fidelity or release envelopes. No other lane needs to act.
