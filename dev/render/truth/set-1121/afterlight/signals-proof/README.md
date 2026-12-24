# Afterlight signal checks

Run in an interactive Windows Command Prompt at the checkout root with Node, Playwright, pngjs and Chrome. The builder prints one disposable directory and checks the pinned inputs. Review any changed input before rebuilding. Each probe uses fresh browser contexts, blocks service workers, mutes Chrome and prints its new output folder. To name a new folder, append `--out path`.

```bat
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
set "STUDY=dev\render\truth\set-1121\afterlight"
for /f "delims=" %D in ('node %STUDY%\build.cjs --fresh') do set "BUILD=%D"
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only intervals
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only lamp
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only board
node %STUDY%\signals.cjs --dir "%BUILD%" --preset all --only transport --size 1366x768
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only transport --size all
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only transport --theme dark --load all
```

For a foreground endurance run on a dedicated desktop keep the browser visible and record the GPU, refresh rate, power settings, process memory and thermal readings separately. The following runs 30 minutes **per workload**. Replace `all` with `audio`, `graphics` or `both` for a single run. The default is 8.2 seconds per case in both themes.

```bat
node %STUDY%\signals.cjs --dir "%BUILD%" --preset candidate --only transport --theme dark --size 3440x1440 --seconds 1800 --visible --load all
```

## Reading the reports

- [Intervals](events/report.json) checks real C3 and E3 playback, touch audition, release and the Find Note answer guard. The first cold C3 face was 71 ms early by day and 468 ms early by night against the predicted heard time. Timing remains open.
- [Lamp](lamp/report.json) reads the card and paper WebGL uniforms, rejects an injected one-frame paper delay and checks recovery. [Shapes](registration/report.json) checks camera, fonts, quality, repeated captures, a printed guide passing behind G, duplicate printing and touch bend release or cancellation. `steps` and `registration1` are earlier neutral=1 rehearsals. Use the input hashes and query in each report.
- [Three finishes](transport/report.json) and [five viewport sizes](sizes/report.json) use Jam Play, Studio HD, British Crunch and room on C–F–Fm–C at 120 bpm. We compare the first eight seconds of scheduled guitar plucks against worklet submissions and look for A and A♭ on the visible board. 304 plucks matched on every pass. The p95 callback interval rounded to 18.1 ms, above the 16.7 ms target.
- [Workload controls](loads/report.json) separate direct transport with lit cards disabled, real Jam graphics driven by the same arranged plucks on a repeating display clock, and normal Jam Play. Graphics has no worklet submissions and batches note events on the simulated clock. Only the combined run can compare the changing third against the submitted audio frames.

These are muted, headless checks under concurrent Chrome activity. They cannot establish perception, physical phone performance or sustained hardware stability. Frame intervals describe animation callbacks. Heap samples cover JS only. Underruns are browser-reported deltas from the first worklet queue submission after warmup. Startup counters were already nonzero. An unavailable counter is unknown. Check `targets` and `hidden` even when the assertions passed. Detailed event and card traces cover loop one. Frame intervals and 30-second samples continue for the full run.
