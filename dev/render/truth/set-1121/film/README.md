# Engraving and exposure · 1121

[Open the comparison](compare.html) · [Launch the trial](preview.cmd) · [Rest in daylight](frames/film-light-rest.png) · [Night peak](frames/film-dark-peak.png) · [Previous peak](frames/baseline-dark-peak.png)

Select Day and At rest to inspect the inner edges of C and B♭. Switch to Night and Peak. Compare Previous and Engraved at 0 EV, then try the slider to see how the highlights respond. It changes the exposure of the close-up only. One stop doubles the scene exposure. The default stays fixed through the note so the rest of the sheet stays steady.

## What changed

- The PC tracer cuts a recess into the curved surface before intersection, normal, visibility and reflection tests. At close range it uses a smoothed signed distance to the existing antialiased letter boundary. A sloped wall joins the glaze to a contrasting floor 3% of a token radius below the face. At board size the groove depth follows pixel coverage, preserving thin strokes. The fast shader approximates the inner shadow and the opposing lip from directional samples of the same glyph mask.
- The emitter is concentrated under the dome and the inlaid letters. The ivory piece keeps its opaque dark lettering. Paper spill is attenuated according to distance outside each footprint. The phone version reduces the paper contribution and uses the existing pass for the letter relief and smaller source.
- A fixed exposure curve compresses bright reflections gradually while protecting hue. Secondary reflections are bounded to reduce isolated white specks. The response is an artistic approximation with an adjustable exposure, without a measured film stock or camera calibration. The phone curve applies to token shading. The PC curve applies to the traced board.

## Evidence

The large views use the same camera, lettering masks, four pigments, softbox direction and 96 samples per pixel. Peak is a held simultaneous source level of 1. Sustain is 0.82. The real Jam frames show a separate C and E strike with the same positions, rings, envelope samples and build hashes for both trials. Jam uses a 412 × 749 emulated viewport with 22 px string spacing.

In the 1440 × 480 night close-up, mean absolute RGB change between rest and peak on paper strips centred at y = 32 and 440 dropped from 15.80 to 0.70 out of 255. Each pigment still leads in its expected colour channel in samples just above the pieces. Zero pixels reached 255 in all three channels in either new peak image. Returning to rest after 6.5 s matched the starting frames exactly except the PC night case, with a largest channel difference of 1/255. These are image checks. Guide-ring crowding, motion performance with audio, readability on physical phones and material fidelity against a real sample remain open.

## Reproduce

Run in the checkout root with Node, Playwright, pngjs and Chrome available. The first two commands need fresh destinations. The second copies one set of app assets to a temporary directory and launches two isolated captures. The shared app can be regenerated without changing either run. Review the new folders before replacing frames and paired. The comparison also reads the previous optics/frames images.

```
node dev/render/truth/set-1121/film/render.cjs <fresh-frames>
node dev/render/truth/set-1121/film/pair.cjs <fresh-paired>
node dev/render/truth/set-1121/film/review.cjs
node dev/render/truth/set-1121/film/check.cjs
dev\render\truth\set-1121\film\preview.cmd --check
dev\render\truth\set-1121\film\preview.cmd --phone --check
```

Omit --check to run a disposable interactive preview. Alt+P switches rendering paths in the desktop preview. The previous trials and production app remain available unchanged.
