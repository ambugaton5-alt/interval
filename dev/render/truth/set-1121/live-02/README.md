# Studio porcelain in Jam

[Open Jam on Windows](../jam/preview.cmd) · [Day on a small screen](frames/day-strike.png) · [Night](frames/night-strike.png) · [Enlarged detail](frames/day-detail-lit.png) · [Black degrees](frames/night-detail-black.png)

Run `dev\render\truth\set-1121\jam\preview.cmd` from the Interval checkout. The launcher builds the working app in a temporary folder, opens a fresh local Chrome profile and loads C–F–G–C. Press **Play**. In **Write**, select bar 2 and press **Minor** to hear and see A change to A♭. The saved music in the normal app is separate. Closing Chrome ends the session.

| Control | Effect |
| --- | --- |
| Alt+B | Reload with black on all four solid roles, then ivory for the tone, then the mixed set again |
| Alt+M | Reload with the standard renderer or restore the trial |
| `--phone --night` | Start in the dark theme at 412 × 749 using Standard quality |
| `--black`, `--ivory`, `--write` | Choose a starting finish or open Write |
| `--transfer` | Run the [earlier trial](../jam/README.md) |

## From the studio to the neck

[The baker](bake.cjs) traces the [second study](../porcelain-02/README.md) in surface coordinates. It uses the original crown geometry, lamp, window, grain and Greg Zaal’s [Poly Haven Studio](https://polyhaven.com/a/poly_haven_studio) CC0 lighting. Each of the sixteen surfaces in the [texture](../../../../src/folio/porcelain-v2/glaze.webp) is sampled 512 times per pixel. Columns hold the home square, chord-root diamond, tone circle and colour hexagon. Rows hold colour with ivory, then black in daylight and again at night. The source HDR stays offline. The texture has no labels, strikes, relationship marks or surrounding paper.

[The WebGL 1 material](../../../../src/folio/porcelain-v2/face.glsl) uses the actual note mask, board position, note strength and lift. The mixed finish gives the tone a black body and leaves the other glazes vermilion, jade and cobalt. Only the letter or number and the inset seam emit through black. The seam has a minimum width of 1.1 device pixels to keep it visible. The illuminated underside and directional reflections use the same colour. The cast moves with the note. Printed relationships, dim marks, paper chips, custom colours and split notes retain their original meanings and treatment.

[Assembly](../../../../src/folio/porcelain-v2/assemble.cjs) shares the earlier geometry and integration patch. It targets a copy of the authored application before generation. The [finish selector](../../../../src/folio/porcelain-v2/finish.js) loads the texture only when enabled. Other routes stay on the normal path. An unavailable texture, shader or draw can fall back to the previous cards. No change to the normal app build, saved profiles, audio engine or published site.

## Checks

Use the normal Node build prerequisites, Playwright, Chrome and pngjs. Set PYTHON and ESBUILD to run the second generator check as well. Only rerun the baker to replace the material after a lighting or geometry change.

```
node dev/render/truth/set-1121/live-02/bake.cjs
node dev/render/truth/set-1121/live-02/check.cjs <output-directory>
node dev/render/truth/set-1121/jam/stress.cjs --studio
node dev/render/truth/set-1121/jam/play.cjs --studio
dev\render\truth\set-1121\jam\preview.cmd --phone --night --check
```

[Recorded run](frames/report.json) · [Phone test](check.cjs) · [Controlled spacing](fixture.cjs)

| Increase from the silent state in 8-bit levels | Day | Night |
| --- | ---: | ---: |
| E stem, displayed 20 px marker | 69 | 99 |
| Amber seam, displayed 20 px marker | 105 | 121 |
| Black centre beside E | 0 | 0 |
| Facing edge of G, red channel in the enlarged sample | 53 | 40 |
| Facing edge of B♭, red channel in the enlarged sample | 58 | 49 |
| Centre of either neighbour | 0 | 0 |

The first three measurements use the saved composite at 180 ms. The lower three compare lift alone with the same lift and a sounding E in the card layer. Each sample covers a small region. The two scales use different light inputs.

In the final run, Standard → High → Standard returned the sampled layers to their originals. With the trial off, all four settled layers matched the normal app at six times in each theme. An earlier run had a night paper difference before this repeat. Its cause remains open. The four-chord transport showed no missing eligible face at 412 × 749, 808 × 325, 1366 × 768 or 3440 × 1440. Redraw counts were lower at 3440 × 1440. These observations do not establish a frame-time budget. Stress covered sixteen faces, six lamps, a missing texture, a rejected draw, mixed glass and porcelain, a quiet release and a new strike.

The snapshot adds 2,203 bytes to the page and 12,392 bytes to Folio lighting. The optional texture weighs 60,038 bytes. Any change to the default build needs a separate size and playback review.

Phone shots use browser emulation. The detail shots enlarge four real Jam markers at controlled positions and lift for inspection. They use the same mask builder, WebGL materials and paper as the playing board. The window and surface response are precomputed. Moving shadows, transmission and neighbouring reflections are real-time approximations. A full live path trace, a physical phone check, a sustained performance test and a calibrated photograph are still outstanding. The narrow Write layout retains its tight printed rings.

