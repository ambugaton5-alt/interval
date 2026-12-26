# Rhythm by sight and ear

On `codex/rhythm` from `one-neck` at `62baca1`. Only [rhythm](../../../render/face/rhythm/) and this report. No changes to the live page.

## Open

From the root run `python -m http.server 41761 --bind 127.0.0.1`. Open [Syncopation](http://127.0.0.1:41761/dev/render/face/rhythm/index.html) or [Groove by night](http://127.0.0.1:41761/dev/render/face/rhythm/index.html?night&example=groove). The full checkout can also serve the same path with Face's server. Use the top list for Words and Lessons. Press a dot, or open Edit and choose a stroke. Ctrl Z undoes the change. Original brings back the example. New rhythm starts blank. Save rhythm and Open rhythm under Edit use Groove JSON. Drafts live in this tab until it closes.

![Syncopation](../../../render/face/rhythm/images/syncopation.jpg)
![Ghost and muted strums with the marker](../../../render/face/rhythm/images/groove.jpg)

[7/8](../../../render/face/rhythm/images/odd-metre.jpg) · [Tied anticipation](../../../render/face/rhythm/images/anticipation.jpg) · [Drum lesson](../../../render/face/rhythm/images/hx-drums-five.jpg) · [Fill](../../../render/face/rhythm/images/fill.jpg)

## Which picture?

All three sketches use straight eighths, syncopated sixteenths, shuffle and 7/8. I chose the rail. Read across to see the extra space before a swung upstroke, or straight down to see where the pick meets the kick. The circle makes the return to 1 clear but squeezes sixteenths together. The picking hand shows the silent swings beautifully but loses that shared vertical line.

![Rail](../../../render/face/rhythm/images/rail.jpg)
![Circle](../../../render/face/rhythm/images/circle.jpg)
![Picking hand](../../../render/face/rhythm/images/picking-hand.jpg)

In the working view, blue is a played stroke, vermilion an accent, a hollow arrow a ghost, a dashed arrow a miss and a dot a rest. The ink bead travels even in silence. The radial light appears only on a sounding stroke. The clay bake samples an upper-left window and uses the app’s paper and shadow sprites.

## Checks

From `dev/render/face/rhythm` with Node 24, each check first rejects a deliberately damaged value.

```text
node examples.test.mjs
43 rhythm terms, questions and played attack patterns verified. 118 planted mistakes rejected.
node play.test.mjs
Playback · 9 planted errors caught · 43 examples and 62 lesson states passed
node pulse.test.mjs
Pulse OK · 24 figures · 62 states · 662 attacks · 191 planted mistakes rejected
node score.test.mjs
Rail · 10 metres across 96 songs · 105 scores · 221 planted errors caught
```

On fresh loads in Chromium at 1720 × 900 and 3440 × 1440, Paper and Night, the console command `await (await import('./browser.js')).check()` returned the same line four times.

```text
105 views, edit and undo passed. Planted overflow rejected.
```

The first night view lit rests by mistake. Fixed and checked again. Shortened three-row layouts to keep Play in sight. Verified Web Audio sample starts, nonzero output, motion into the next pass and silence on Stop in headless Chromium. I could not listen on speakers, play against a guitar, see the PC display from the chair or test the full band transport. The preview uses recorded attacks, open C and G and a shortened pick sound for chucks. The balance and the realism of those muted strokes need an ear.

## Joining to Face

- Import `rail` from `rail.js`, load `rail.css` with Face's ink, quiet and card custom properties, and call `rail(host, doc, {night, tool, onEdit})`. The optional tool is a function returning a stroke name. Save the next Groove document from `onEdit(next,row,at)`, then draw again. Only the preview needs `paper.css` and `preview.js`. Set the height of the host with the surrounding page. Long custom scores scroll horizontally.
- Use `examples.find(x => x.id === termId)` or `fromPulse(block, stateIndex)`. The unchanged lesson, including links, instructions and alt text, remains in `doc.src.block`. Route its carry links through the reader. The preview opens the comparisons locally. It has no song or lesson navigation. Groove marks on a silent miss distinguish hold and tie. A pickup uses the last counts of a lead-in bar. Chord labels live in marks. The score holds all the beats. Grids never replace it.
- Give the band `B.playPlan(pass => rhythmPlan(doc, pass, grip))`, where grip returns an array of {s,n} from low to high, s = 0 on low E and n is MIDI. Subscribe with `const off = follow(B, view.frame)`, then call `off()` and `view.frame(null)` on Stop. Rebuild for conditional patterns on a new pass. The metronome can feed its own metronomePlan to frame with elapsed counted beats. Include subdivisions in the displayed score for offbeat clicks.
- Lane cycles edit their source and repeat. Generated rule hits are view only. The preview restarts on a live edit. The band's next-pass callback can instead read the newest score. The standalone preview does not write to the song or change the shared tempo.

Chris’s choice is the rail, circle or picking hand. I would keep the rail.
