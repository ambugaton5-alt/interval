Before sitting down, no. This is a separate readability trial for 3440 × 1440. The frozen copy of one-neck still has its original print.

## Doubts first

An actual cold E Phrygian launch gave **Drawn flat: the light did not arrive** on Chromium with the requested SwiftShader flags. A separate warm-up at 688 × 288 reached eight passes. After resizing, the last reading at 765 seconds still had a 3440-wide canvas with zero passes shown on the new board. Neither is a traced picture at this size. The native batch had twelve plain fallbacks, two timeouts and two interrupted launches. I excluded all sixteen. A separate slow-start walk below got 56 early traces. **None reached the renderer’s settled flag.** No verdict on the finished glaze, moving shadows, the live changeover or your graphics card. The light is unchanged.

## One sentence you would have missed

In E Phrygian the sentence about F being a half step above E fell below the chord cards and out of the visible strip. All five first-hour tracks, day and night, failed the check at the edges of the actual text. There was room beneath the caption above the neck. Chrome now puts that sentence there at this size, even with Band open. This uses CSS anchor positioning. It needs a recent Chrome and at least 3440 × 1440 **CSS pixels**. Zoom, system scaling and window borders can reduce the usable area.

At that size the smallest toolbar capitals measured 11 px. I brought the main controls, legends, track rows and small instructions in the idea column up to the existing 18 px target. No neck geometry or chord card code changed. Small print remains inside the cards. I can't tell whether it reads from your chair.

## How to repeat

Run `node dev/render/face/serve.mjs 41760`. In dev/render/face with Playwright available, use an output directory outside the checkout.

```
node tools/track-print.cjs
node tools/saturday-walk.cjs OUT plain
SETTLE=1 node tools/saturday-walk.cjs OUT lit
```

The first command originally returned “covered or clipped” ten times. After the change it returned “visible” ten times. Deliberate hiding, clipping and 10 px type all failed the check. The scanner also caught a 14 px legend and a sentence moved off the bottom of the display. An element's parent can clip ordinary text without clipping a fixed child. The track check uses hit testing.

The walk takes optional state names after the mode. First come five tracks, ruler, faithful and hard-bars. Every picture starts in a disposable context. It uses the existing texture readback for software Chrome. A lost renderer, plain fallback, wrong size or zero shown passes fails the check. All four faults were injected. Without SETTLE, a traced pass is useful for placement only. With SETTLE it waits for the renderer's own completion flag. Each accepted capture gets a PNG and a record of the marks, labels, centers, passes and small type. The scans flag things to inspect, including deliberately dim controls. They do not certify contrast.

## What was visible

All 28 stills were opened in each theme with the plain board, 56 full-size pictures. These cover every row of Saturday's main list and the later list, including five separate drills, both bands, the trading soloist and the ink page. The ear checks are the two question pages. The tuner and Old faithful were inspected before microphone permission. A still of Strokes cannot tell us about a moving pick, and a still of Play cannot establish timing. I used Four Chords in G instead of a private song. This walk is on the requested fdaf0d1 base. Spotlight joined one-neck after this walk began. It is in together. These results do not measure that later lamp.

- In the day legend the cream disc against the paper measured about 1.13 to 1 in the capture. The green hexagon was about 1.37 to 1. I added an outline to the day legend. The shapes of the corresponding pieces on the neck still distinguished them. Circle's muted day green and gold remain close. Their labels and positions help.
- On Old faithful half the idle pick was cut off by the left edge. It now rests inside the picture, with room to tilt. Its position during actual strokes is unchanged. The day outline and both idle positions passed `node tools/walk-edges.cjs`. Taking the outline away and moving the pick offscreen failed as intended.
- I raised the small cue at the end of Hard bars, the Old faithful prompt, the Band, Tuner and ink page controls and the drills’ bar labels. Boxes and Where next both had further reading in a scrolling column. I could reach the lines below the fold.

## Full-width software traces

On the [first-hour run](https://github.com/ambugaton5-alt/interval/actions/runs/51898174334), the normal startup allowance had already proved too short here. For the separate software check I followed the branch's earlier approach. I allowed the browser more startup time, used reduced motion and waited for an actual SwiftShader sample across the picture. The script compares the same state beside its plain twin and rejects identical pictures, an inactive renderer, a lost device, wrong size or wrong ink. **These are first passes.** They can show an absent letter or a change in where the print lands. They cannot tell us whether the light has finished settling, or how it looks in motion on the 4080.

All eight first-hour scenes passed by night and day. There were 330 measured labels per theme. Their words, bounding boxes and inks agreed. I also compared the light and dark pixels in each label box with its plain counterpart. Below are the lowest correlations, not judgements of colour or reading comfort. A solid block in place of a sentence scores zero.

| Scene | Labels in one view | Night | Day |
| --- | ---: | ---: | ---: |
| E Phrygian | 49 | 0.877 | 0.886 |
| A harmonic minor | 48 | 0.853 | 0.862 |
| D Dorian | 37 | 0.853 | 0.878 |
| A blues | 35 | 0.834 | 0.843 |
| F Lydian | 49 | 0.853 | 0.878 |
| Mode ruler | 76 | 0.807 | 0.807 |
| Old faithful | 12 | 0.811 | 0.810 |
| Hard bars | 24 | 0.749 | 0.725 |

For this check, set `SATURDAY=1` and `PORT=41760`. From dev/render/face run `node tools/lit-walk.cjs OUT flat 3440 e-phrygian` with an absolute output path outside the checkout. Repeat with `lit` and then `check`. Other names are in `tools/walk-states.cjs`, plus `ink`. This is separate from the cold launch test above. Public logs contain measurements. No captures were sent to an artifact store.

The first pass over Circle in D major showed the same 44 labels on paper and in light but rejected C♯° at 17.8 px. This was in Chords, a different view from the earlier wheel. The diminished chord now uses the same small size as its neighbours at desk width. The wheel positions are unchanged. `node circle/ring.test.mjs` passed 84 keys and modes and caught ten planted faults. The label check rejected the earlier size.

Three links through Where next ended at Why the shape bends. A 5 there had a 14.9 px capital. The fret numbers and open strings now use the neck’s reading size at full width. A geometry check covered 32 combinations of direction, tuning, theme, question state and the two views, including the question mark’s new clearance.

The [repeat of both failed pairs](https://github.com/ambugaton5-alt/interval/actions/runs/51899953617) passed. Circle had 44 measured labels in each theme and Why the shape bends had 21. Their lowest pixel correlations were 0.807 and 0.798 respectively.

**Final coverage** was 28 states × two themes, or 56 full-width traced and plain pairs. 48 traces showed one pass, eight showed two. All 1,010 measured text boxes agreed in position and ink. This counts the renderer’s text marks, not every letter on the page. The Band panel over the soloist covered nine boxes in each theme. I cannot vouch for the pixels behind the panel. Every other measured box was above 0.70 correlation. The same neck is exposed when the panel closes. The print checks do not show how the software changes pictures during a stroke.

I checked the full plain set visually. The runner compared each traced pair by geometry and pixels. I also opened the E Phrygian night pair here. The letters stayed put while the flat E and B shapes became raised, with grain especially visible on the pale discs. The new sentence about F kept its place just below the caption. No one looked through every final trace by eye. The runner files were disposable.

## Earlier walk at d00ff268

This earlier evidence came with the branch while the wider pass was in progress. It predates the changes above. Its separate picture archive is outside this checkout.

### The traced Saturday walk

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

**The visible changeover in E Phrygian.** I also got the local day capture. The neck goes from a flat grey rectangle to much lighter paper. The pale discs gain dark lower-right shadows, and the blue strokes below E become harder to separate from the shadow. The green outlines around F remain distinct. It looks like a large change of brightness, with no movement of the letters in either still. Leave the light itself to its owner. The local log put the first complete sample at 590 seconds, the night capture at 831 seconds, and the day capture at 1,521 seconds from the start. This explains the native startup failure here. It says nothing about speed on hardware.
