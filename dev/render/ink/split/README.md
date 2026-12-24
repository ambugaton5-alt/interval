# Two colours in one note

[Compare the captures](index.html) · [Play the passage](passage.mp4) · [Night](dark-portrait.png) · [Day](light-portrait.png) · [Native pixels](native.png)

Open Fretboard → Shapes on a desktop with High graphics. Choose all boxes, Map and note names in C major. Press A on the G string at fret 2. At night look beside the letter, where the string emerges from under the porcelain. Daylight makes the spill more subtle. Release the note and look at the same stretch of paper.

## How the colours meet

Each sounding piece uses one light with one start, decay and position. The original renderer averaged the two glazes for every ray that left the marker. Both sides of A lit the sheet with the same blue-grey light. Now the [side guide](../../../src/folio/opal/guide.glsl) looks up the filter at the point where the ray exits the curved side. A nearby piece can see part of either half. Its reflection depends on the visible arc, angle and polish. The warm-up samples three points along that arc.

The [two filters](../../../src/folio/opal/split.glsl) follow the marker's signed layout axis, including on a mirrored or vertical neck. The focused light at the foot uses a narrow transition around the projected seam. Diffuse light mixes across a wider arc. The [underside](../../../src/folio/opal/disk.glsl) shares the integrated power of a circular opening between its two halves. Filtering takes place before the film response. Exposure, the glyph, the room and note timing stay fixed. Up to six sounding pieces still fit the existing direct light budget.

## Checks in Interval

The [earlier](before/wide.json) and [revised](after/wide.json) runs used the same 3440 × 1440 viewport, High graphics, 4359 × 1026 sheet, 256 stationary samples and 24 moving samples at the single press. Captures are from the app in disposable Chrome 158 sessions on an RTX 4080 with ANGLE D3D11. The held frames use peak intensity and a press of −0.6 to match the two exposures. [Three simultaneous notes](after/dark-three.png) are a lighting control. The [recorded presses](passage.json) use the ordinary pointer and audio path.

For A, subtract resting RGB from the held scene before the film curve. Average each side over the paper 1.18–1.55 marker radii from the centre, clear of the string. Compare (green − red) / (green + red) on the teal side with the same ratio on the violet side. Zero means those two channels reach both sides in the same proportion. This measures colour separation for this pair, not photographic accuracy.

| Paper beside A | Earlier | Split |
| --- | ---: | ---: |
| Night, prepared | −0.006 | 0.684 |
| Night, traced | −0.001 | 0.655 |
| Day, prepared | −0.037 | 0.890 |
| Day, traced | −0.007 | 0.965 |

[Desktop controls at 1366 × 768](combined/light.json) and the [second shared build](current/light.json) include both rooms, both renderers, standard orientation, mirrored layout and a vertical neck. All 12 cases retained the expected order at peak and half power, lifted and alongside five other lights. Repeating the held frame and releasing it produced zero local difference from the matching controls. Full-frame releases matched rest byte for byte within each build. Between builds, the resting night images matched exactly. The resting day images differed by at most two 8-bit levels in 7,083 channel values.

In the reflection check, two identical silent markers face the same A. Reverse the glaze on A alone. In both rooms, the marker facing violet picks up more red and the one facing teal picks up more green. This check excludes any pixel showing paper, leaving 449 samples on one receiver and 431 on the other. The existing single-colour light, blocker and D05 study lamp checks passed as well.

The [disk check](disk.cjs) compares the approximation against an analytic semicircle integral at 653,049 positions and elevations. Mean absolute error in the second half's share was 0.28 percentage points. Maximum error was 1.19 points. This result applies to an unobstructed disk above parallel paper. Colour through a partly obscured underside and the projected seam on the refracted field remain approximate. The side guide tests visibility per ray. Physical colour calibration and player review remain open.

## Playback and scope

The 11-second [passage](passage.mp4) takes a 1280 × 720 crop directly from the night canvas and stereo sound from the app's output at 48 kHz. The browser recorded 590 animation frame observations, 461 with active light, and returned to silence. The earlier fixed-duration attempt ended while four lights were fading. The saved take follows the actual release. The MP4 uses a 60 fps time base with repeated frames. [Original browser recording](passage.webm). No microphone or system audio was recorded.

Uncommitted work on integration/dec11 at bc21e71. The comparison isolates the optics change from f21431885a4abfb7 to 95a3c91818992152. The shared app includes the latter in both page builds 9fa3b53e98577920 and 843ceab35abe7580. No new texture or camera ray. The desktop module grew by 4,193 bytes. The first wide trace took 28.4 s to link, compared with 28.2 s earlier. The prepared path is active during that time. Isolated Circle recovery passed in 40.27 s. Cold startup, sustained performance and hardware timing remain open. Standard, phone and static export use their existing paths.

## Reproduce

Run from the checkout with the renderer dependencies available. Use a fresh INK_SHOTS directory for each capture. INK_DIR selects a frozen app. Use --baseline only for the earlier measurements. The viewer expects earlier and revised wide captures in before/ and after/ respectively and the recording in this directory.

```text
node dev/src/folio/opal/assemble.cjs --check
node dev/tools/build_node.mjs check
node dev/tests/split_light.cjs
node dev/tests/split_light.cjs --wide
node dev/render/ink/split/disk.cjs
node dev/tests/marker_light.cjs
node dev/tests/ink_scene.cjs --spotlight --trace
node dev/tests/crown_pc.cjs
node dev/render/ink/split/take.cjs
```

For the smaller copy, run in the recording directory.

```text
ffmpeg -n -i passage.webm -vf fps=60,format=yuv420p -c:v libx264 -preset fast -crf 14 -c:a aac -b:a 192k -movflags +faststart passage.mp4
```

Run `node dev/render/ink/split/check.cjs` from the checkout to check all 24 views offline, decode and seek the recording, and regenerate the comparison images.
