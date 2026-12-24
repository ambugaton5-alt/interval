# IntervalDXR — Native DirectX 12 + DXR Tier 1.1 Hardware Ray-Traced Fretboard

Standalone native Windows x64 prototype implementing **DirectX 12 + DXR Tier 1.1 (`RayQuery`) + HLSL Shader Model 6.6** (`cs_6_6`) on RTX hardware, built with zero external SDK installs (uses Windows built-in 64-bit `csc.exe` + `dxcompiler.dll`/`dxil.dll`).

## What Phases 1 – 3C Deliver

0. **Phase 3C — Opal-Canon Hardware DXR Reset (Photorealistic Cotton Paper, Matte Ink, Zero Cracks/Vibration & Physical Lighting):**
   - **Exact Analytical Opal SDF & Zero-Crack Bounding Hulls (`GeometryAndAssets.cs`, `FretboardDXR.hlsl`):** Inflated `BuildPorcelainMesh` (`1.04× XY / 1.05× Z`, `botZ = -0.02f`) to strictly wrap analytical `porcelainGeomSDF` (`+ r` rounded bevels), pairing multi-hop DXR `RayQuery` with 24-step exact sphere-tracing and `traceShadowSDF` (eliminating polygonal sidewall cracks on squares and diamonds).
   - **Real Cotton Rag Paper (`optics/fibre.bin`) & Pure Matte Ink (`GeometryAndAssets.cs`, `FretboardDXR.hlsl`):** Loaded Opal's real `512×256` cotton rag scan with finite-difference normals and `print.cjs`/`paper.glsl` meniscus wicking + dot-gain absorption; removed 3D metallic wound coils and beveled fret metal in favor of pure matte ink rules, dots, and `Fine nib` vibrating strings, plus clean chord-card `b3` spacing.
   - **Opal Studio Optics & Neighbour Bevel Light (`FretboardDXR.hlsl`):** Aligned `opalStudioWindowRadiance` to the upper-left studio window + vertical dark mullion (Day) and off-axis warm reading lamp (Night), refined turned shoulder gloss (`crown.cjs`), enabled real `optics/lens.bin` (`640×1920`) paper foot pools with hardware blocker shadows, boosted facing-neighbour porcelain specular/under-glaze rim scatter, matched `film.glsl` `printDensityCurve`, and upgraded to 4× RGSS AA + `R32G32B32A32_FLOAT` 64-frame progressive accumulation (zero shimmer/vibration).
   - **Consistent "Light Means Sound" Interaction (`FretboardScene.cs`, `Program.cs`):** Enforced calm rest states on Presets 1/2/4/5/6/7/8, added clean click-strike-decay (`StrikePiece` / `StrikeVoicedChord`), auto-fading canonical visitors, `focusPt.z = 0` ray-plane `PickPieceIdx`, `MouseLeave`/`Deactivate` auto-release, and CLI inspection flags (`--strike <idx>`, `--strike-chord`, `--zoom`, `--panx`, `--pany`).

1. **Phase 3B — At-a-Glance Legibility Overhaul, Frontier Photorealism & `1..8`-String Pedagogy:**
   - **Bold Optical-Weight Typography & Night Contrast (`GeometryAndAssets.cs`, `FretboardDXR.hlsl`):** Replaced `DM Sans Thin` (`wght=100`) with bold optical-weight `Bahnschrift SemiBold` (3D stones) + `Segoe UI Semibold` (printed sheets) + `UDF Accidentals`, expanded UV plateau glyph coverage (`/ 1.52f`), polarity-aware optical weight compensation (`reverseInlay` vs light-on-dark), crisp Night Warm Ivory glaze albedo (`lerp(0.92, 0.88)` + `nightCeramicBoost`), jet-black intaglio glyph beds, bold `QuietMarks` scale typography, and `samplePrintInkAA` 4-tap RGSS cotton-paper supersampling.
   - **Photorealism & Motion Polish (`FretboardDXR.hlsl`, `DxrRenderer.cs`, `FretboardScene.cs`):** Added 8-sample R2 sub-pixel camera jitter (RT-SSAA), highlight-only AgX roll-off (`printDensityCurve`), letter-protected À-Trous SVGF (`wMat * 28.0`) & `CSPostOpticalFilm`, 8-tap two-ring cotton-fiber card scatter, fluid 220 ms chord-change string-morph slides, smooth Study Lamp glide, and sympathetic string resonance.
   - **Extended `1..8`-String Pedagogy & Interactive Circle of Fifths (`Presets 7–8`, `Tunings 0..7`):** Added 8-instrument tuning roster via `G` (`6-str Std/DropD/DADGAD`, `4-str Bass`, `4-str Uke`, `5-str Banjo` with fret-5 short 5th string and true `FretMidi` pitch calculation, `7-str B-Std`, `8-str F♯-Std`), Stage 2 `k-pull` half/whole-step anticipation hairs in Preset 1, **Preset 7** (Stage 2 Scale-over-Triad `A` box + `Chord · C`), and **Preset 8** (Interactive Circle of Fifths with clickable 12 wedges & 4 glazed porcelain progression stones).

1. **Phase 3A — Canonical Live Scene + Ink Bridge Protocol (`120 Hz` Binary Sync, `1..8` Strings, Full Stage 1 & Stage 2 Parity):**
   - **Zero-PNG Binary Bridge (`POST /frame` `"DXR3"`, `POST /inkbin` `"INK3"`, `GET /status`, `POST /capture`, `POST /click`, `GET /events`):** Streams live Interval boards (`s.wetPlate`, `window.porcelain.material`, `s.clay.positions`, `s.nibPoses`, Study Lamp aperture) straight from Chrome to RTX 4080 hardware ray tracing at `~1.5 ms` median binary frame RTT (`~620–1080 B` per frame, >600 Hz ceiling) with zero PNG encoding stalls and straight→premultiplied alpha conversion matching WebGL2 Opal Kubelka-Munk ink absorption 1:1.
   - **Full `1..8` String & 56-Glyph Musical SDF Support (`FrameConstants` `1024 B`, `GeometryAndAssets.GlyphNames`):** Seamlessly mirrors 4-string Bass/Ukulele, 5-string Bass/Banjo, 6-string Guitar, and 7/8-string extended-range guitars with exact top-to-bottom string mapping, 8 dynamic chord-card lamps, and expanded musical glyphs (`o`, `0`, `T`, `E♯`, `B♯`, `C♭`, `F♭`, `♯1`, `♯2`, `♯5`, `♯6`, `♭4`, `♭9`, `♯9`, `♯11`, `♭13`, blank fallback `""`).
   - **Full Stage 1 & Stage 2 Live Mirroring + Audio Loopback:** Sub-pixel locks 3D glazed porcelain stones (`Day` Obsidian / `Night` Warm Glazed Ivory / Vermilion Root / Lapis Home / Split-Glaze / Bisque) over live cotton-paper Stage 2 Scale-over-Triad hollow circles (`.t-pn`), Stage 2 Jam anticipation `k-pull` voice-leading hairs, CAGED ribbons, and flat-topped Study Lamp focus, while routing DXR clicks/bends/visitors back to `window.IntervalAudio.audition(midi)`.
   - **Headless Bridge Server (`--bridge-server --port <N>`):** Runs offscreen DXR on RTX hardware for automated visual parity captures (`POST /capture`) without spawning a desktop window.

1. **Multi-Light Hardware DXR Soft Shadows & Finite-Aperture Fresnel Spotlight (`FretboardDXR.hlsl`, `DxrRenderer.cs`):**
   - **Independent Multi-Source Hardware Ray-Traced Shadows:** Studio Key Window Softbox (6 R2-stratified RT rays), Cool Counter-Fill Softbox (4 RT rays), Physical Finite-Aperture Fresnel Study Spotlight (12 concentric-disk RT rays with true distance-dependent optical umbra/penumbra and faint Beer-Lambert tinted glazed rim translucency), Secondary Opposing Chromatic Spotlight in Dual-Spot mode (8 disk RT rays), plus Glowing Ceramic Pieces via 2-stage ReSTIR DI
   - **Physically Projected Per-Light 3D String Shadows:** Every wound bronze & steel string (and its Option 1 vibrating spindle) projects independent shadows onto the cotton rag sheet along each light source's true 3D elevation and angular aperture
   - **3 Interactive Lighting Rigs (`B` / `--lights 0..2`):** `Gallery` (warm Key + cool Fill + focused Fresnel Spotlight), `DualSpot` (opposing warm-amber & cool-sapphire Fresnel spotlights casting crossing chromatic shadows + deep double-umbra), and `Raking` (low 14° grazing theatrical Fresnel spotlight)
2. **Frontier OpenPBR 1.0 & Hardware DXR Optics:**
   - **Energy-Preserving Oren-Nayar (EON, Portsmouth/Kutz/Hill JCGT 2025)** rough diffuse BRDF for tactile cotton rag paper and unfired matte bisque stoneware (accurate retro-reflective backscatter with zero energy loss)
   - **OpenPBR Clearcoat TIR Darkening & Multi-Scattering GGX** on glazed porcelain tiles and wound bronze/steel strings + **Dual-Lobe Kiln Glaze** (sharp vitrified overglaze + broad stoneware micro-sheen) + subtle hand-fired glaze micro-topography
   - **Bounded VNDF Importance Sampling (Dupuy & Benyoub HPG 2023)** for porcelain glossy reflections (zero below-horizon ray waste) reflecting Studio HDR, glowing neighbours, and the printed cotton sheet
   - **Unbiased 2-Stage ReSTIR DI (Temporal + `CSReSTIRSpatial` 4-Neighbor Bilateral Spatial Reuse)** + typography-aware À-Trous SVGF denoiser + **3-pass quarter-res separable Gaussian Optical PSF pyramid** (zero ghosting)
   - **High-Precision Spectral Caustics (`2048×640`, `196,608` shape-faithful Cauchy-dispersed photons)** + `8` R2-stratified paper shadow rays + seated contact-shadow collars + `disk.glsl` baffled underside glow pools + cotton-paper bounce GI
2. **Full Original Interval Diagram Grammar & Behavior Parity (`INK_CANON.md`, `MARKERS.md`, `fb-calliper.js`):**
   - **Three-Note Triad Inversions (`Preset 6`):** Solid vermilion root position, cobalt `8/5` dashed 1st inversion, graphite `8/5/1/5` dash-dot 2nd inversion with **parallel offset shared edges** & staggered perpendicular cross-notches
   - **Find Matching Notes (`U` / `--matching`):** Exact MIDI **Unison** (`two solid enclosing rings`) vs same-pitch-class **Octave** (`one broken/dashed enclosing ring`) live on click/selection across the neck
   - **Interactive Interval Calliper (`Shift+Drag` / `Alt+Drag`, `I` / `--calliper`):** Curved quadratic bow split cleanly around the interval badge (`P5`, `M3`, `m7`, etc.), **1 vermilion anchor tick**, **2 parallel cobalt target ticks**, dotted diagonal projection line, and exact interval + inversion + B-string `M3` warp HUD readout
   - **Octave Arches, Voice-Leading Arrows & Next-Chord Forecast (`O` / `--forecast`), Compact Printed Role Key (`K` / `--key`), and Chord Card Barre Connector Bar (`F` chord)**
3. **17 December Ink & Marker Canon + Option 1 Optical Shimmer & Capillary Flow Strings:**
   - Vermilion chord root diamonds + `┘` home brackets, lapis key-home squares, viridian emerald colour hexagons, canonical Day Piano Obsidian vs Night Warm Glazed Ivory tones, unfired matte bisque clay visitors, and **4 clickable Jam Chord Cards (`C · G · Am · F`)** with luminous ink & `19 ms/string` guitar chord rakes
   - Continuous 60/120 Hz **Option 1 `nibModes` physics** fused with helical wound bronze (strings 4–6) vs smooth steel (1–3), microscopic fret-wire glints, Left-Handed mirrored neck (`M`), Alternate Tunings (`G`: Standard / Drop D / DADGAD), and bidirectional live bridge (`http://127.0.0.1:41739` `/state`, `/ink`, `/events`)

## Build & Run

```powershell
powershell -ExecutionPolicy Bypass -File dev/render/dxr-prototype/build.ps1
.\dev\render\dxr-prototype\IntervalDXR.exe
```

### Live Chrome Bridge (Phase 3A)

1. Run `.\dev\render\dxr-prototype\IntervalDXR.exe` (or headless: `.\dev\render\dxr-prototype\IntervalDXR.exe --bridge-server --port 41739`).
2. Open Interval in Chrome/Edge and paste [`bridge-hook.js`](bridge-hook.js) into DevTools Console.
3. The live board (`Fretboard › Neck`, `Jam`, 4-string Bass, 8-string Guitar, Day & Night) streams immediately at `60/120 Hz` via `POST /frame` + `POST /inkbin`, and clicking/bending in `IntervalDXR` plays through `window.IntervalAudio.audition`. Call `window.__dxrBridge.stop()` to detach.

## Interactive Controls

| Input | Action |
|---|---|
| `1` – `8` | Presets: `1` Jam Stage + `k-pull` Hairs, `2` 22-Fret Night Map, `3` Macro Material Lab, `4` Ultrawide Motion, `5` Study Lamp C-Grip, `6` Interval Diagrams & Triad Inversions, `7` Stage 2 Scale-over-Triad (`A` Box · `Chord · C`), `8` Interactive Circle of Fifths |
| `G` | Cycle 8 tunings (`6-str Std/DropD/DADGAD`, `4-str Bass`, `4-str Uke`, `5-str Banjo`, `7-str B-Std`, `8-str F♯-Std`) |
| `Tab` / Click Card | Switch active Jam chord card (`C`, `G`, `Am`, `F`) |
| `Shift+Drag` / `Alt+Drag` | Interactive Interval Calliper between any two stops (`P1..P15`, inversion & `M3` warp) |
| `I` | Toggle Interval Calliper overlay |
| `U` | Toggle Find Matching Notes (Unison double rings & Octave dashed rings on click) |
| `O` | Toggle Next-Chord Forecast voice-leading arrows & rings (Jam Stage) |
| `K` | Toggle compact editorial Role Key / Legend strip |
| Hover / Left-Click Piece | Tactile hover-lift (`~120 ms`) / Seat down & sound (`~36 ms`) + Option 1 string spindle |
| Left-Click Empty Cell | Spawn temporary unfired matte bisque clay visitor |
| Left-Drag Vertically | Bend string & tilt piece in real time |
| Right-Drag | Aim room-dimming anamorphic Study Lamp |
| Middle-Drag / Wheel | Pan & zoom (`0.75x – 6.0x`) |
| `T` | Cycle label mode: `Notes` → `Degrees` → `Both` |
| `N` | Toggle Day / Night studio & 17 Dec glaze canon (Day Obsidian / Night Ivory) |
| `A` / `M` / `G` / `L` / `B` / `R` | Analytical Neck / Left-Handed / Tunings (`Std`/`DropD`/`DADGAD`) / Study Lamp / Lighting Rig (`Gallery`/`DualSpot`/`Raking`) / Clear Visitors |
| `S` / `V` / `C` / `D` / `P` | A/B toggle Spectral, Volumetric SSS, Caustics, ReSTIR+SVGF, Micro-Paper |
| `F` / `Space` / `F12` | Aperture (`f/16` / `f/4.5` / `f/2.4`) / Pause / Save PNG snapshot |
