# The traced Saturday walk

## Doubts first

**One early launch fell back to plain. I excluded it.** Chromium logged “Drawn flat: the light did not arrive” after 87.5 seconds even though it named a SwiftShader adapter. An adapter alone cannot prove a traced picture. With a longer test-only allowance I got 52 pairs at 1500 × 800 and 12 at 3440 × 1440. Each pair contains one real WebGPU trace and its plain twin in the same light.

These are early pictures. I waited for light across the whole picture and the end of the page transition, then stopped the accumulation. The paper and the edges of raised pieces still have grain. 62 captures had one pass showing and two had two. None claimed to be fully settled. The purpose here was to read the print. I cannot judge the final finish, motion, a 4080, the Windows driver, the actual three-foot view or the sound. The browser was muted throughout. No microphone, personal song or save.

## What the plain tests missed

**Old faithful lost a whole instruction.** On the Strokes page, the plain version said “Play along, on the guitar, with ↓ and ↑ or by tapping here. Your strokes are printed in this space”. At night the trace showed a solid pale bar. By day it showed a dark one. The text was still in the drawing commands in both cases.

The GPU reported an attempted 2894 × 112 copy into a 2048 × 2048 R16Float texture. The [rhythm drawing](../../../render/face/rhythm/ink.js) now places each sentence separately on the same line. Both are visible again in both lights and at both sizes. I reran the two narrow traces after the fix and kept the bad ones separate. **For the renderer owner**, an oversized text run can exceed the texture used for letters without giving the player a readable alternative. This page avoids it. The underlying limit and software startup fallback are untouched.

**Four pages needed more room for the letters.** The rule in [INK.md](../../../render/face/INK.md) is an 18 px capital on the wide desk. The local drawings now use the neck's reading size when there is room, with a width limit on crowded charts. Hard bars had capitals down to 15.7 px and Five boxes 16.3 px before their changes. I enlarged the rhythm and Lines labels too. The smallest capitals I measured in the final pair for each page were the same by day and night.

| At 3440 × 1440 | Drawing labels per light | Smallest capital | What to look at |
| --- | ---: | ---: | --- |
| Mode ruler | 55 | 19.8 px | D Dorian. The flat signs remain beside the numbers and the changed third has its arrow. |
| Old faithful | 12 | 19.1 px | Counts, lane names and the two parts of the instruction. |
| Lines · One chord to the next | 11 | 19.1 px | String numbers and Roman numerals over the four chords. |
| Hard bars | 18 | 19.1 px | Six strings, eight beat numbers and “Land, then breathe”. |
| Circle of Fifths | 17 | 18.4 px | The rear of the wheel and the line under the seven notes are the ones to check from the chair. |
| Five boxes | 11 | 19.1 px | The six numbers under the joined shapes, including “1 again”. |

That makes 124 measured page labels and 50 measured neck labels per light at desk width, all at least 18 px. No requested text missing from the print commands. No measured picture or neck label outside its bounds by more than half a pixel. These counts cover the type primitives the board exposes. Raised pieces, fine strokes and controls also needed looking at separately.

## What still gets small or gets in the way

- At 1500 × 800, 178 of 223 measured page labels fell below the **wide** target, as did the 151 measured neck labels. The map goes down to 11 px. I would bring that screen closer. The measurements use a capital E in the drawing font at the placed size. They do not tell us that every accidental reads equally well.
- At 3440 × 1440, 174 of 259 measured interface text fragments were under 18 px, including navigation around 15.4 px. Some fragments are parts of a word or a musical sign. The first viewport cuts off part of Read in Five boxes, Where to hear it in Circle and a song link under Old faithful. The column scrolls. At 1500 the Tuner panel ends around Concert A. Open side panels can cover half a note on the right edge of the underlying neck. I saw these boundaries in both drawings. No change to shared controls, chord cards or layout.
- **Daylight.** Blue home and violet second are the closest pair to my eye on small labels. The rough median dark pixels of those coloured labels at 1500 were #273677 and #4b2c82. Green was #23472d and gold printed brown at #723f20. In Five boxes the square home and the ends marked “5” and “1 again” still tell me which is which. The small green text in Four cadences needs the signed fret number to carry the meaning. No place in these pairs relied on a palette change to recover missing print. I used the darkest and lightest tenths of the pixels in each letter box as a rough cross-check. Colour and contrast still need a calibrated screen. I left the shared inks alone.
- **Triads.** On the ink sheet Triads is pressed, the lines group threes and the heading says D7. The C notes are still present. This is common to both drawings. It could puzzle a player expecting only the triad. The controls for Find can give a different reading excerpt on another visit. Neither difference is a lost glyph.

## Coverage

The first five sheets are at 1500 × 800. Each row reads left to right as plain night, traced night, plain day, traced day. The sixth sheet repeats the six views in the table above for their dense markings, small counts and playing cues. The original PNGs, geometry and assembly scripts are in the separate picture archive. The captures are representative states of every kind of page in the Saturday list at f150d2a. A still does not test every interaction on that page.

| Sheet | Scenes | Check |
| --- | --- | --- |
| 1 | Mode ruler, Four cadences, Borrowed chord, Old faithful, Lines, Hard bars | Degrees and alterations, signed distances, the restored instruction, chord headings and both hands. |
| 2 | Heavy Riff Metal Hard bars, One note two homes, What is in it?, Circle, Five boxes, Theory map | The heavy landing, both possible endings, the deliberately unanswered chord, the glass, joined boxes and links. |
| 3 | Pentatonic From memory, Major and minor with a gap, Follow the light, One string one drone, Four Chords in G, Tuner | Intended blanks survive. Course, practice, chord in scale and tuning screen each keep the same neck as the plain version. |
| 4 | Band, Library, Find, Practice, D Dorian funk track | Five players and Played by, the shelf, search, practice links, Dm7 and G7. The track was stopped to read it. |
| 5 | Ink sheet with Triads, Inside a chord, Two ways to count | On the last two, F♯4 moves up to G4 over B and G to C spans four letters and five half steps. Served directly from codex/distance at b334ccd. |
| 6 | The six wide views | Checked the full-size label crops too. At the lower edge of Hard bars I can still read the rest instruction in both lights. |

## Evidence and repeat

Start two servers, one in dev/render/face here with `node serve.mjs 41855` and one in a separate export of b334ccd with `node serve.mjs 41856` from its face directory. The second supplies only the two distance pictures. This branch starts at f150d2a. No other job is needed. Use a disposable empty output directory outside the tree, Chromium and Playwright for this development walk. From dev/render/face in Bash, the following repeats the final selection.

```sh
export CHROME=/usr/bin/chromium
D=/workspace/scratch/lit/pics
for w in 1500 3440
do
  node tools/lit-walk.cjs "$D" flat "$w"
  node tools/lit-walk.cjs "$D" lit "$w"
  node tools/lit-walk.cjs "$D" check "$w"
done
```

I ran the two sizes concurrently. The wide order was `hand,ruler,moves,bars,boxes,circle`. To repeat a scene, add its name as the last argument. I repeated `lit 1500 hand` after the repair. The final checks printed

```
1500 52 of 52 pairs. Inspect the PNGs separately for missing pixels and colour.
3440 12 of 12 pairs. Inspect the PNGs separately for missing pixels and colour.
```

The six requested Chromium flags are in [lit-walk.cjs](../../../render/face/tools/lit-walk.cjs). Only the plain controls use flat. The harness disables the watchdog, allows slow startup, reduces motion, uses a smaller scene cache on the wide screen and queues very little tracing work at once. The existing [nocanvas.js](../../../render/face/tools/nocanvas.js) reads the actual finished WebGPU texture back to the screen because software Chromium can compute it without reliably presenting it. The check requires the live board, the correct theme, adapter and current scene, no lost device and at least one displayed pass. It compares text, ink names and positions including the neck. It rejects identical PNGs. The browser check and the picture inspection are both needed.

The separate pixel check compared grayscale patterns in 748 narrow and 348 wide text boxes with their plain twins. The old solid strip scored near zero correlation. After repair the minimum was 0.66 on the smaller screen and 0.77 on the larger. I inspected the four narrow crops below 0.75. E in Four cadences and G on the ruler were present by day and night. The picture archive verified all 128 original PNGs and their dimensions. Its before folder is outside that count.

I planted false light, no displayed sample, wrong theme, wrong adapter, a plain renderer under a live flag, a GPU error, wrong viewport, missing neck text, a dropped label, clipping, an offset, a changed ink and a small capital. The checks rejected them. The [prompt test](../../../render/face/rhythm/ink.test.mjs) also rejected the old overlong run. Local test results from dev/render/face follow.

| Command | Result |
| --- | --- |
| `node rhythm/ink.test.mjs` | 108 charts, 352 crossings, 680 faults caught |
| `node voices/voices.test.mjs` | 4,313 changes, 51,596 planted mistakes caught, 932 further steps and 606 notes on other strings |
| `node bars/bars.test.mjs` | 340,322 checks, zero wrong, 800 mistakes caught |
| `node boxes/sides.test.mjs` | 85,092 checks, zero wrong, seven of seven faults caught |
