# Afterlight · Jam and the printed fretboard

**Local study for review, 12 December.** [Open the comparison](compare.html) directly in Chrome. Start with Play, listen, then jump to F → Fm. Try Write at 22 px spacing. Shuffle again before Reveal. Which note moved, which stayed quiet, and which pieces seem solid at playing distance? Expand **Shapes** to inspect the measured fifth, octave arcs and the crossing with and without WebGL.

[Live Jam](preview.cmd) and [live Shapes](shapes.cmd) open a disposable profile on Windows with the local app, Node, Git, Chrome and the installed Playwright runtime. Run the files from Explorer. Close the browser to discard the session. This folder has no installation step in the regular app. No release, APK change, service worker update or upload.

The [Afterlight plan](../../../../design/AFTERLIGHT.md) and [fretboard ink plan](../../../../design/FRETBOARD_INK.md) share one trial. The player’s finish choice and all rollout decisions remain open.

## What the comparison measures

- [1,088 frames and parameters](comparison/manifest.json) from a matched 412 × 749 CSS viewport, High, Studio, 120 bpm, seed 21, C–F–Fm–C. Play uses 44 px, Write 22 px. The only changed pitch in the middle pair is MIDI 57 → 56. One exported Studio WAV serves both sides. The ten seconds use sampled chart presses followed by two seconds of release. See [real transport](signals-proof/README.md) for the separate playback experiment.
- App control `95fd6e2f0b53` was captured without study code. [Preview 2](../live-03/README.md) stays archived. Six inputs differ, listed under `preview2Changes`. The corrected control shares the trial’s geometry, ink and pose. The finish adds ivory at night, smoke, a faint passive colour, quiet attacks and highlight filtering. The combined version adds the pre-exposure bake and directional response. Each case has a camera, shader, CSS, lamp, font, event and asset record. All 16 combined bars returned exactly. Across all variants 63 of 64 matched the initial source pixels. The first daylight finish-only C differed by 0.0185 channel levels on average after decoding.
- The viewer retains the full recorded atlas and switches. The live preview uses the compact bake, leaves filtering off, preserves the selected chart key outline, fixes a keyboard announcement race and clears lost textures. These later corrections are outside the captured A/B. The recorded night B or A with a weakly outlined C is the earlier state. [Preview input hashes](control.json) pin the renderer from the end of the Intervals pass. A separate print canon pass is ongoing in the checkout.

## Findings and decisions

| Change | Decision in the trial | Evidence and limit |
| --- | --- | --- |
| Night circles and smoke | Keep for review | [Receiver tests](receiver-proof/README.md) measured right E body contrast 1.05 → 6.35 and letter contrast 5.69. Day C lettering measured 3.96. Review Jam versus Shapes role colours and actual screens. |
| Quiet strike and passive hue | Keep for review | A pearl at intensity 0.35 keeps its body and changes the inset. The silent green shoulder above C is weaker. The passive switch also offers fully neutral and original colour. No change to the count of relationship rings. |
| Highlight filtering | Revise, off in live preview | [Fractional pan](motion.json) measured unexplained motion of 2.713 → 2.800 by day and 0.909 → 0.898 by night. The local derivative fallback works. The filter missed the improvement requirement. |
| Linear light and common pose | Keep experimental | [Float and seam evidence](assets/README.md). One pose drives the cut, cast, inscription and lamps. The paper and porcelain use a common display function. The chart uses a projected CSS key and pressed shadow. Partial coverage still differs from an offline linear composite, up to 25.52/255. A small floating-point fixture narrowed the difference. No full-neck float allocation. Full lift can still brighten a silent letter in the trace. |
| Focused light | Drop | The modeled lip intercepted zero of 1,048,576 source rays. A recessed positive control intercepted light. Keep broad spill. A cleared physical photograph at measured lifts is still needed. |
| String emission | Revise, opt in | [Stroke report](stroke-proof/report.json) and [day](stroke-proof/light-1.png) / [night](stroke-proof/dark-1.png) at Write spacing. The stroke samples printed pigment, the active lamp, tooth and occlusion. Opposite positions, quiet and full strikes tested. Peak paper changes were 7 → 15 by day and 2 → 3 at night. Zero change at rest, after release or on distant paper in the same registered frame. Separate cold pages differed by a scissor column. The receiving wall uses two pigment samples and sector visibility. A dedicated blocked-stroke optical reference is outstanding. |
| Payload | Keep compact for desktop comparison only | Full recording added 37,815 raw code bytes or 15,516 gzip plus 76,562 lazy bytes. The [final compact build](build-record.json) adds 39,733 raw code bytes plus 57,354 lazy bytes, totaling 97,087. Decoded atlas 2 MiB, mip chain 2,796,204 bytes. [Upload submissions](comparison/manifest.json) exclude GPU fence time. App route tests exceeded the phone caps, including about 2,484 / 2,450 KB and Jam 2,176 / 2,143 KB on the earlier trial. |

## Physical ink and recovery

The [source modules](../../../../src/folio/afterlight/) use the existing leaf printer and the remaining Calliper and wash parts of the reviewed ink preview. The printer uses the actual drawing commands, transforms and ancestor visibility. Only successfully transferred leaves lose their SVG paint. The trial extends coverage to more board paths, labels, cursor, annotations and regions. The measurement is broken around the type, with endpoint ticks under the pieces. A visit has a contact shadow. Bending replaces the one printed string and restores it after cancellation. Static export removes transient input, hidden nodes and renderer-only suppression. The fallback keeps SVG in surface order.

- [Earlier failing controls](../../../ink/README.md) and [independent masks](../../../../tests/fixtures/ink-a807e7768aee.json) are kept separately. [Matched run](ink-check/ink.json) and [repeat](ink-repeat/ink.json) had full mask coverage within two pixels and zero settled residue for octaves, triads in box and rectangle stack in both themes and rendering paths. Suppressing SVG changed zero lit pixels for each case. The covered stroke changed zero central pixels under G. Moving a curve with constant count changed 1,250 pixels. A hidden parent printed zero. The spoken pair was F♯2 to G2. All 13 octave paths survived the clone check.
- **Strict ink test remains red.** Unlit dark consecutive stills can differ at a single pixel, including (554, 30) in the [first](ink-check/drift-flat-dark.png) and [second](ink-check/drift-flat-dark-2.png) captures. With software rasterization the [day stack return](ink-final/ink.json) differed by one level over 38,456 pixels. The original test also retained accelerated-canvas variation. Keep the strict check. A command signature or absence of overlays alone cannot establish visual stability.
- [Recovery](recovery/report.json) and the [final rerun](recovery-final/report.json) exercised six lamps, 16 faces, reordering, release and context restoration. Dropping a context used to retain six invalid texture handles. The trial clears them even after the GL reference is gone. Both themes kept 16 labels on loss and restored 16 glazed markers with no GL errors. Missing and corrupted assets and disabled WebGL each kept a readable path. [Eight tunings](reach/README.md) had 300 matching markers and static labels, including short-string banjo and high-G ukulele. Note Finder kept its answer hidden. Stand’s opening card had no board.
- The result covers measured views. It does not certify every lesson, miniature diagram, tour, menu intersection, complex text run, clip, live listening combination, export UI or transitional frame. Unsupported leaves stay visible for inspection. A complete surface-ID audit, a matched side-bracket trial and the unlit visual decision remain open. Keep existing multiple lighting passes pending that evidence.

## Timing and release gates

[Signals](signals-proof/README.md) include Intervals, negative controls for a late lamp, duplicate print and missing blocker, registration, bend and cancellation, and audio, graphics and combined workloads. Every eight-second arrangement matched 304 plucks. The ten short combined size/theme cases missed the 16.7 ms target with p95 around 18.1 ms. The worst observed stall reached 490.4 ms during concurrent work. A cold Intervals face led predicted audio by up to 468 ms. No new reported underruns after warmup. Startup counters were already nonzero. These are muted headless checks. Listening, visible 30-minute runs, warm memory, end-to-end input and audio timing, battery laptop, physical phone and player preference are pending.

Both copy generators passed. The six local suites passed at the earlier source revision. Five browser suites passed together, with Chrome smoke passing separately after a sandbox GPU timeout. Gesture and quality checks passed. The Folio check rejected the cloth tab and 6 px lamp green/red (0.58 against 0.74). A separate ordinary app run failed both and also the 24 px falloff. Keep the regressions visible. The root check later reported stale artifacts during concurrent editing. No shared regeneration was performed for this trial.

## Reproduce locally

From a Windows command prompt at the checkout root, run the following. Use new output names. Set `PYTHON` and `ESBUILD` to the local executables for the secondary generator check.

```bat
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
set "A=dev\render\truth\set-1121\afterlight"
node %A%\verify.cjs
node %A%\bake.cjs --verify
node %A%\receiver.cjs --verify
node %A%\preview.cjs --check --phone --write
node %A%\preview.cjs --check --day --shapes --crossing
for /f "delims=" %D in ('node %A%\build.cjs --fresh --compact') do set "BUILD=%D"
node %A%\check.cjs "%BUILD%" recovery-new
node %A%\ink.cjs "%BUILD%" ink-new
node %A%\stroke.cjs "%BUILD%" stroke-new
node %A%\motion.cjs "%BUILD%" motion-new.json
```

The live launcher accepts `--control`, `--finish`, `--candidate`, `--full`, `--day`, `--phone`, `--write`, `--shapes`, `--crossing` and `--flat`. Change one parameter with `--nightFinish=mixed|bevel|ivory`, `--neutral=0|1|2`, `--quiet=0|1`, `--smoke=0|1`, `--filter=0|1`, `--directional=0|1`, `--linear=0|1` or `--inkLight=0|1`. String emission needs the linear variant. Use `--full --filter=1` to match the recorded bake and filtering.

`--fresh` reconstructs the renderer in a temporary directory from Git object bc21e71 and two archived source diffs, verifies all pins, then regenerates the application there. The surrounding app follows the local checkout. For new scored comparisons the standard Jam builder requires a reviewed source match and clean generation. Only then run `node %A%\build.cjs` without flags and pass the printed directory and a fresh destination to `node %A%\capture.cjs "DIRECTORY" comparison-new`. Keep the original evidence intact. The [optical](assets/README.md), [receiver](receiver-proof/README.md), [reach](reach/README.md) and [signal](signals-proof/README.md) folders give individual reproduction steps.
