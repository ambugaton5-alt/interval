Before sitting down, no. This is a separate readability trial for 3440 × 1440. The fixed copy of one-neck still has its original print.

## Doubts first

An actual cold E Phrygian launch gave **Drawn flat: the light did not arrive** on Chromium with the requested SwiftShader flags. A separate warm-up at 688 × 288 reached eight passes. After resizing, the last reading at 765 seconds still had a 3440-wide canvas with zero passes shown on the new board. Neither is a traced picture at this size. No verdict on glaze, shadows, the changeover to traced light or your graphics card. No changes to the light.

## One sentence you would have missed

In E Phrygian the sentence about F being a half step above E fell below the chord cards and out of the visible strip. All five first-hour tracks, day and night, failed the check at the edges of the actual text. There was room beneath the caption above the neck. Chrome now puts that sentence there at this size, even with Band open. This uses CSS anchor positioning. It needs a recent Chrome and at least 3440 × 1440 **CSS pixels**. Zoom, system scaling and window borders can reduce the usable area.

At that size the smallest toolbar capitals measured 11 px. I brought the main controls, legends, track rows and small instructions in the idea column up to the existing 18 px target. No neck geometry or chord card code changed. Small print remains inside the cards. I can't tell whether it reads from your chair.

## How to repeat

Run `node dev/render/face/serve.mjs 41760`. In dev/render/face with Playwright available, use an output directory outside the checkout.

```
node tools/track-print.cjs
node tools/lit-walk.cjs OUT plain
SETTLE=1 node tools/lit-walk.cjs OUT lit
```

The first command originally returned “covered or clipped” ten times. After the change it returned “visible” ten times. Deliberate hiding, clipping and 10 px type all failed the check. The scanner also caught a 14 px legend and a sentence moved off the bottom of the display. An element's parent can clip ordinary text without clipping a fixed child. The track check uses hit testing.

The walk takes optional state names after the mode. First come five tracks, ruler, faithful and hard-bars. Every picture starts in a disposable context. It uses the existing texture readback for software Chrome. A lost renderer, plain fallback, wrong size or zero shown passes fails the check. All four faults were injected. Without SETTLE, a traced pass is useful for placement only. With SETTLE it waits for the renderer's own completion flag. Each accepted capture gets a PNG and a record of the marks, labels, centers, passes and small type. The scans flag things to inspect, including deliberately dim controls. They do not certify contrast.

## What was visible

All 28 stills were opened in each theme with the plain board, 56 full-size pictures. These cover every row of Saturday's main list and the later list, including five separate drills, both bands, the trading soloist and the ink page. The ear checks are the two question pages. The tuner and Old faithful were inspected before microphone permission. A still of Strokes cannot tell us about a moving pick, and a still of Play cannot establish timing. I used Four Chords in G instead of a private song. The separate spotlight branch was excluded.

- In the day legend the cream disc against the paper measured about 1.13 to 1 in the capture. The green hexagon was about 1.37 to 1. I added an outline to the day legend. The shapes of the corresponding pieces on the neck still distinguished them. Circle's muted day green and gold remain close. Their labels and positions help.
- On Old faithful half the idle pick was cut off by the left edge. It now rests inside the picture, with room to tilt. Its position during actual strokes is unchanged. The day outline and both idle positions passed `node tools/walk-edges.cjs`. Taking the outline away and moving the pick offscreen failed as intended.
- I raised the small cue at the end of Hard bars, the Old faithful prompt, the Band, Tuner and ink page controls and the drills’ bar labels. Boxes and Where next both had further reading in a scrolling column. I could reach the lines below the fold.
