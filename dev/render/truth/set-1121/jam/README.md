# Porcelain in Jam · first local build

**Update, 12 December** — [Launch Jam](preview.cmd) now opens [Studio 02](../live-02/README.md) with a black tone, lit seam and illuminated name. Add `--transfer` to open the original ivory trial documented here. The comparison and recorded first-build evidence below still describe Transfer.

[Open the day and night comparison](compare.html) · [Launch Jam on Windows](preview.cmd) · [Implementation plan](../IMPLEMENTATION.md) · [Frame measurements](evidence.json)

## Try it

Open **Sounding** and look at the three notes down the middle of the neck. Which ones sound? Switch to **At rest**, then **Night**. Check whether the reflection on the edge of G looks like a separate attack. In **F to Fm**, follow A on string 3 and see if the flat stays legible. The comparison embeds 16 stills. On a narrow screen use the second switch to flip between the two pictures.

The launcher builds a disposable copy and opens a fresh Chrome profile on C–F–G–C. Press Play to run the transport. Stop, choose Write, select bar 2 and press Minor. **Alt+M** reloads with the other renderer. Reload returns to Play. No saved music or settings from the normal app are used. Work in the preview disappears when you close it.

## What changed

The [material](../../../../src/folio/porcelain-v1/material.json) assigns one pigment, absorption curve and lamp spectrum to each of the four existing roles. Home is a vermilion square, the chord root a jade diamond, a selected tone an ivory circle and a colour note a cobalt hexagon. Jam still supplies the note names, accessible titles and words in the key. The swatches use the same pigment table. Passing chips, outlined marks, custom degree colours, targets and split labels keep their existing treatment. The printed rings retain their original paths.

[Build the trial](build.cjs) takes a snapshot, checks it, applies the [source changes](../../../../src/folio/porcelain-v1/renderer.patch) to the copy of Folio and the board, then [assembles](../../../../src/folio/porcelain-v1/assemble.cjs) the shaders and key before running the regular page builder. The source patch stays separate so [Transfer](../transfer/README.md) and the default app remain reproducible. The trial uses ordinary built files without replacing browser responses. Only the historical reference still uses the response-based preview. The trial URL includes `?markers=porcelain` before the Jam fragment. Other necks keep their usual renderer.

The card shader reuses the live geometry and existing note clock. Each face carries its own intensity, receiver lift and six visibility bits. Only successfully drawn porcelain faces leave the legacy glass pass. If the enhanced card program fails to compile, the original card program is tried. A failed card draw clears the trial key and retries with the original materials. The trial refreshes the page coordinates before drawing the shadow field and includes changes to quieter faces in the frame cache.

## Evidence · 12 December 2026

- Chrome with RTX 4080, muted. Production page `a9def84903b2`, trial `c2a74583c331`. Both Node and Python checks passed. The isolated trial adds 1,062 raw bytes to the page and 12,056 to Folio lighting. The regular build has no added bytes. Budget the optional code separately before inclusion.
- Simulated 412 × 749, 2× density, Standard, 22 px string spacing in Write. Same camera, marks, titles, rings and strike inputs. Rest, 12, 180, 640, 920 and 6,500 ms in each theme, with release at 800 ms. The card, paper, additive and glass canvases matched fast Transfer exactly at all 12 points after refreshing the settled field, face mask and ink. Trial off matched the unmodified app in the same check. All layers returned to rest.
- Cold paper varied on the old paths. In the first run paper differed by up to six levels by day against Transfer and 44 at night between the production and off controls. The final test records the unforced cold state, repeats after Standard → High → Standard, then rebuilds the field at the settled camera on every path. Trial card and paper matched all three states in both themes. The old night Transfer paper differed on the cold repeat. These results apply to the sampled scene.
- Real F and Fm edits lit A and A♭ with their original chord titles and 20 px faces. The edit stills use live timing. They are separate from the fixed-time pixel comparisons. The current app strikes shared tones again on edit.
- A synthetic 16-face board passed with six unchanged lamps during a quiet release, a lamp reorder, a mixed glass and porcelain strike and a retrigger. Forced draw failure returned the original face and key. The Fretboard route stayed outside the trial.
- Normal transport reached all four chords in Play at 1366 × 768 and 412 × 749, and Write at 808 × 325 and 3440 × 1440. Every eligible active face observed by the card pass was included. Display latency remains unmeasured. The Play and Write switch and Alt+M passed on desktop and simulated phone.

## Reproduce

Use Node, Git, Chrome, Playwright, pngjs and the usual Interval build dependencies. Run at the checkout root. Set `PYTHON` and `ESBUILD` to their executables for the second generator. Pass a fresh output directory to the capture command. Only the review builder replaces the local comparison and evidence.

```
dev\render\truth\set-1121\jam\preview.cmd --transfer --phone --night --check
node dev/render/truth/set-1121/jam/check.cjs <fresh-directory>
node dev/render/truth/set-1121/jam/review.cjs <same-directory>
node dev/render/truth/set-1121/jam/stress.cjs
node dev/render/truth/set-1121/jam/play.cjs
```

The preview also accepts `--write` and `--off`. The simulated phone uses Standard and desktop uses High. Both run the fast material. The [progressive PC trace](../transfer/preview.cmd) remains a separate reference.

## Next checks

Keep the gain at 1.00 until checking bend and pan return, low lifts, both edges, the two-colour blocker fixture and the tight C ring. Review the key and accidental at playing distance. The trial adds no new caustic. The 1.08 and 1.15 reflection comparisons, a measured physical reference, wider spelling and accessibility checks, physical devices and the sustained Studio playback test remain open. No adoption or publication.
