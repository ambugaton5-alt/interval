# First Play Audio Startup, Opening Frame Stalls, and `G` Change Lookahead (`C–F–G–C`)

Isolated diagnostic report for **Track 3** ([neon-dec17.md](../../project/briefs/neon-dec17.md), [change-cost/README.md](../pc/change-cost/README.md)).  
All measurements used disposable fresh Chrome profiles on `integration/dec11` (uncommitted working tree, **zero edits to app, audio, or optics production code**).

---

## 1. Environment & Measured Artifacts

- **GPU:** `ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 (0x00002704) Direct3D11 vs_5_0 ps_5_0, D3D11)`
- **Browser / Runtime:** Google Chrome `159.0.8154.60` (`--headless=new --mute-audio`, GPU enabled, zero `--disable-gpu`), Node `v26.15.0`
- **Passage & Quality:** Night theme (`dark`), `visual='high'` (`path-traced`, `256 spp` resting / `motionSpp = 8` active), `audio='standard'` (`48000 Hz`, AudioWorklet engine), `3440 × 1440` (`dpr = 1`), `C–F–G–C` @ `120 bpm`, `seed: 21`, `british_crunch`, `8.25 s`, `309` guitar attacks, `repeat: 'off'`, `countIn: false`
- **SHA-256 prefixes (at measurement time):**
  - `index.html`: `a851d6b62c00`
  - `optics/folio.js`: `63c02908de4a`
  - `rig/fx-worklet.js`: `c6c5be4d05b0`
  - `dev/src/page/blocks/08-iv-band-engine.js`: `6bce02a8a8ac`
  - `dev/src/page/blocks/14-fw-amp.js`: `697f30c15e35`
- **Commands run:**
  - `node dev/performance/neon-start/measure.cjs --exp=S2A,A`
  - `node dev/performance/neon-start/measure.cjs --exp=B`
  - `node dev/performance/neon-start/measure.cjs --exp=C,E`
  - `node dev/performance/neon-start/measure.cjs --exp=D`
- **Raw capture:** [`report.json`](report.json)

---

## 2. Concurrent Lane Finding: Opal Stage 2A 7-MRT `rAF` Deadlock (`S2A`)

Before running the comparisons, an unbypassed baseline check (`Stage2A_check`, `disableBasis: false`) hit a hard Chrome compositor deadlock caused by the concurrent in-progress Opal Stage 2A `basisPair()` change (`dev/src/folio/opal/trace.js:205-359`):

- After settling at `256 spp`, `C` ticked normally (`rAt2s: 148`), then on entering `F` (`chordAt6s: 1`), `basisPair()` executed its first 7-MRT `RGBA32F` capture (`basisCaptures: 1`, `basisHits: 2`), and Chrome `requestAnimationFrame` froze permanently at `rAt4s: 226`, `rAt6s: 226` (`frozen: true`) while WebAudio and `Runtime.evaluate` continued running.
- To measure First Play and `G` chord changes under full **High path-traced (`256 spp`)** graphics without touching any `dev/src/folio/opal/` or `optics/` file, `measure.cjs` sets `MAX_DRAW_BUFFERS = 4` / `MAX_COLOR_ATTACHMENTS = 4` in its disposable page init script (`opalStage2aBypassed: true`), which triggers `trace.js:214` (`basisUnavailable = true`) so Opal uses its standard High path-traced pipeline across all 4 chords with zero freezes across all 26 experimental plays.

---

## 3. Summary Across Experiments (`309` attacks per run, `48 kHz`, `0` page errors)

| Condition | Play | Runs | Underrun affected (>0 ms) | Max underrun delta (ms) | `lit / 309` (min–max) | `clickToQueue` med / worst (ms) | `firstLight` song-rel med / worst (ms) | `frameMs` p95 (ms) | `frameMs` worst (ms) | Frames `>16.7 ms` | `G` lookahead max (`3500±180 ms`) | `G` change max (`4000±180 ms`) | Stop clean |
| --- | --- | ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **A · Preloaded NAM** | First | 5 | `0 / 5` | `0` | `283–307` | `125.5 / 239.5` | `-109.4 / -86.1` | `20.0–30.0` | `210.0–590.1` | `48–96` | `20.0–40.0` | `29.9–50.0` | `5 / 5` |
| **A · Preloaded NAM** | Repeat | 5 | `0 / 5` | `0` | `309–309` | `38.0 / 46.8` | `-109.2 / -91.0` | `20.0–30.0` | `30.0–40.1` | `51–120` | `20.1–40.0` | `29.9–40.1` | `5 / 5` |
| **B · Unpreloaded cold** | First | 3 | `1 / 3` (`B2`) | `10` | `307–307` | `929.2 / 967.7` | `-109.6 / -108.7` | `19.9–70.0` | `210.1–220.1` | `43–101` | `20.1–80.1` | `30.0–70.0` | `3 / 3` |
| **B · Unpreloaded cold** | Repeat | 3 | `0 / 3` | `0` | `309–309` | `29.6 / 29.9` | `-120.7 / -114.6` | `20.0–20.0` | `30.0–40.1` | `49–55` | `20.0–20.1` | `20.1–30.1` | `3 / 3` |
| **C · Pre-warmed NAM** | First | 2 | `0 / 2` | `0` | `301–304` | `16.8 / 20.5` | `-114.3 / -113.7` | `30.3–30.6` | `247.9–260.5` | `31–31` | `16.1–30.3` | `30.0–31.2` | `2 / 2` |
| **C · Pre-warmed NAM** | Repeat | 2 | `0 / 2` | `0` | `309–309` | `30.4 / 30.8` | `-113.5 / -102.5` | `16.1–16.1` | `76.8–137.8` | `17–18` | `16.1–31.2` | `30.4–30.7` | `2 / 2` |
| **C · Modelled control** | First | 2 | `0 / 2` | `0` | `307–307` | `23.0 / 26.0` | `-107.9 / -102.4` | `16.1–16.1` | `215.9–220.0` | `6–7` | `16.0–16.1` | `30.3–30.6` | `2 / 2` |
| **C · Modelled control** | Repeat | 2 | `0 / 2` | `0` | `309–309` | `31.0 / 44.9` | `-116.0 / -114.4` | `16.0–16.1` | `31.3–106.8` | `3–11` | `30.7–31.3` | `30.1–31.4` | `2 / 2` |
| **E · `preview=false`** | First | 2 | `0 / 2` | `0` | `303–307` | `116.2 / 124.6` | `-111.3 / -111.2` | `16.1–16.1` | `216.0–257.8` | `6–7` | **`16.1–16.1`** | `30.4–31.8` | `2 / 2` |
| **E · `preview=false`** | Repeat | 2 | `0 / 2` | `0` | `309–309` | `26.5 / 26.5` | `-125.9 / -123.5` | `16.1–16.1` | `30.8–31.3` | **`3–3`** | **`16.0–16.1`** | `29.9–30.3` | `2 / 2` |

---

## 4. Root-Cause Findings (Audio Thread vs Main Thread)

### A. First-Play Audio Startup vs Underrun Counter
1. **Worklet attachment & NAM model load dominate `clickToQueueMs`, NOT the realtime audio thread:**
   - Because `IntervalAmp.prepare()` returns immediately before the first Play gesture when `transport.node` is `null` (`dev/src/page/blocks/14-fw-amp.js:358-361`), every First Play must run `worklet` `init` (`2` messages, `~3–5 ms`) + two `load-model` WASM loads for `british_crunch` (`65.6–165.0 ms` after click).
   - `dev/src/page/band/06-public-api.js:276-281` parks the fresh context with fire-and-forget `c.suspend()` (`13.6–33.5 ms` after click, settles in `0.2–0.5 ms`), then `transport.play()` calls `resume()` (`95.0–164.8 ms` on preloaded First Play; `887.0–945.8 ms` on unpreloaded cold Play while sample packs download), queuing events at `116.2–239.5 ms` (`Exp A`) vs `908.3–967.7 ms` (`Exp B`).
   - Pre-attaching the amp (`C_warm`) OR using `interval.amp = 'modelled'` (`C_mod`) drops `clickToQueueMs` by **~85%** to `16.8–26.0 ms` (`wm: []`).
2. **Real audio render callbacks stay well under the `2.67 ms` quantum (`48 kHz` / `128` frames):**
   - In **Exp D (traced)** across the entire First + Repeat run (`18 s`), `42` audio-thread spans reached `>= 2.0 ms`, and the **single worst `AudioOutputDevice::FireRenderCallback` / `Realtime AudioWorklet thread` callback was `2.29 ms`** (`2.24 ms` max during startup). Zero audio-thread callbacks exceeded the `2.67 ms` deadline.
   - All `5/5` preloaded First Plays (`Exp A`), `4/4` `Exp C` First Plays, and `2/2` `Exp E` First Plays reported **`0 ms` `underrunDuration` delta**.
   - Only `1/3` cold unpreloaded First Play (`B2:first`) reproduced a **`+10 ms` browser `playbackStats.underrunDuration` bump**, first observed at **song `+100.97 ms`** (`1170.3 ms` after click), after `resume()` completed (`918.4 ms`) and coinciding with the main-thread opening stall (`200 ms` gap at `+100.97 ms`, `p95 = 70 ms`), rather than during `load-model` (`48–131 ms`).

### B. Why Opening Notes Missed Lights on ALL First Plays (`283–307 / 309`) vs `309 / 309` on Every Repeat
- **14 / 14 First Plays** (including `C_warm`, `C_mod`, and `E_noPrev`!) suffered two **`180–340 ms` (worst `590.1 ms`) opening main-thread + GPU frame stalls** around song `+88–133 ms` and `+315–413 ms`, missing `2–26` early opening contact highlights (`0, 8.06, 16.31, 128.77, 138.29, 243.69–263.25 ms`).
- **14 / 14 Repeat Plays** hit `0` missed lights (`309 / 309`).
- **Exp D trace (`mainSpikesStartup` + `gpuSpikes` + `activity`):** The First-Play opening stalls are driven by the first visual/lighting initialization after Play (`v8.callFunction 62.39 ms`, two `Layout` passes `12.87 ms` + `14.17 ms`, `renderBoard 8.2 ms`, `ink.measureAll 7.8 ms`, `ink.frame 10.3 ms`, and `CrGpuMain` `CommandBuffer::Flush` `9.43 ms` + `10.24 ms`) — explaining why they persisted even when `IntervalAmp` was already warm (`C_warm`, worst `247.9–260.5 ms`) or disabled (`C_mod`, worst `215.9–220.0 ms`).

### C. `G` Chord-Change Stalls & Beat-4 Lookahead (`Exp A` vs `Exp E` + `Exp D`)
- Turning off beat-4 lookahead (`jam.st.preview = false`, **Exp E**) proves two separate effects:
  1. **Beat-4 lookahead accounts for almost all non-change frame drops in Night High:** Over-`16.7 ms` frames fell from **`48–120`** (`Exp A`, `p95 = 20–30 ms`) down to **`6–7` on First Play** (all in startup) and **exactly `3` on Repeat Play** (1 each at `F`, `G`, `C2`; `p95 = 16.1 ms`, `laG = 16.1 ms` in `4/4` runs).
  2. **The `G` chord change itself still drops one `~30–31 ms` frame even with `preview = false`:** `E_noPrev` `chG = 29.9–31.8 ms` (`4/4` runs). In **Exp D**, the `G` boundary trace (`mainSpikesChangeG` at `4196.74 ms`) isolates one `39.16 ms` `RunTask`: `FireAnimationFrame (18.47 ms)` including a **`9.10 ms` synchronous `Layout`**, immediately followed by a second `FireAnimationFrame (14.49 ms)`.

---

## 5. Status of Isolated DSP Component Defects (`ce6b8e0`)

Re-ran the archived 4 DSP defect tests from `git show ce6b8e0:dev/tests/neon_defects.mjs` directly against current `integration/dec11`:
- **Result: `4 / 4 PASS` (`85.6 ms`):**
  - `StudioComp 5 ms attack` — **PASS**
  - `TubeBoost and ParallaxBass asymmetric saturation DC offset` — **PASS**
  - `RigDSP postToneR stereo L/R filter state isolation` — **PASS**
  - `BandProcessor master peak meter right-only peaks` — **PASS**  
  No additional DSP rework is needed for those four defects.

---

## 6. Smallest Recommended Reversible Next Steps (for Astra & Opal)

1. **Opal Stage 2A lane (`dev/src/folio/opal/trace.js`):** Investigate why the first 7-MRT `basisPair()` capture (`RGBA32F` `pairMode=5`, `bCap=1`, `bHit=2`) deadlocks Chrome ANGLE D3D11 compositor `rAF` at `3440×1440` on RTX 4080 when entering chord `F`.
2. **Jam Audio Startup (`dev/src/page/band/06-public-api.js:258-282`, `14-fw-amp.js:341-362`):** Keep the `c.suspend()` park before `ensureSounds()` + `load-model`, because audio render callbacks stay `<= 2.29 ms` throughout `load-model`. Wait on a settled `suspend()` promise only *after* `load-model` or pre-attach `IntervalAmp` softly once a context exists if reducing `clickToQueueMs` (`125 ms` → `20 ms`) is desired.
3. **Jam First-Play Opening & `G` Change Layout (`08-jam-boot.js`, `03-neck-board.js`):** Isolate why the first post-Play lighting/board cycle triggers a `180–260 ms` main-thread + GPU stall even when `IntervalAmp` is `on` or `modelled`, and eliminate the forced `9.1 ms` `Layout` inside `onChordChange` (`F`/`G`/`C`) and beat-4 `lookahead` `renderBoard()`.

---

## 7. Honest Limits
- Runs used muted headless Chrome (`159.0.8154.60`) on Windows desktop (RTX 4080); physical DAC audio output, speaker latency, and physical monitor frames were not measured.
- `document.timeline.currentTime` in headless Chrome stepped on `10 ms` boundaries in `Exp A/B` (`idle p95 = 10.1 ms`), snapping `frameMs` quantiles to ~`10 ms` multiples there, whereas `Exp C/E/D` ran at `~15.4–16.1 ms` cadence.
- Opal Stage 2A 7-MRT basis capture (`basisPair()`) was bypassed inside `measure.cjs` (`opalStage2aBypassed: true`) to keep full `256 spp` Night High running without deadlock.
