# Interval Studio · Jam

**For guitar input on this PC**, open [Play.cmd](../../sound-lab/live-guitar/Play.cmd). It uses the straight-on Blender heads with the installed Neural DSP plugins in a dedicated REAPER session. [First pass and troubleshooting](../../sound-lab/live-guitar/README.md). The preview below is for the browser band.

Double-click [Open Studio.cmd](<build/Open Studio.cmd>) on this PC with Node on PATH. The script starts a loopback server and opens **Jam → Studio → Rig** on an isolated port. Keep the terminal open while playing. Ctrl+C stops the server. A fresh port uses separate browser storage. Treat this as a disposable preview. Your usual Interval songs stay on their original port.

Start with an amp and press Play. An acoustic part stays acoustic until you choose an amp or press **Use amp**. Turning a knob edits the rig, and the guitar's mixer level and mute stay where you left them. Drag a knob vertically. Hold Ctrl, Command or Shift for a finer turn. The arrow keys and the wheel on a focused knob move one step at a time. Double-click a knob or press Delete to restore just that setting to the loaded preset. **Controls** reveals exact values. Narrow screens and missing images fall back to the same six sliders. **Band mix** opens the existing mixer. The older editor remains in Write → Band.

### Signal chain

Use the arrows beside **Rig preset** to step through guitar presets, or open the menu to choose one. A dot marks edits. Use **Save rig** before switching if you want to keep a setting. **Reset** restores the whole preset.

Select a stage to work on it. Right-click an effect to bypass it without changing views. On a touch screen, swipe along the chain to see more stages, then tap the stage and its On or Bypassed switch. An amber dot means the effect is on. Turning on an effect with a fully dry mix gives it a starting blend. Other mix values survive bypass. Gate, Comp and Drive feed the amp. Cabinet shaping and the nine-band EQ come next, followed by Chorus, Delay and Reverb. Amp, Cab and EQ are fixed stages. Cab edits the captured tone with sag, thump, presence and high cut. There is no mic placement or impulse response loader in this view.

The interaction references were [Neural DSP's control guide](https://neuraldsp.com/getting-started/tips-for-using-your-plugin) and [Guitar Rig's signal flow](https://docs.native-instruments.com/ni-tech-manuals/guitar-rig-manual/en/overview-of-guitar-rig). The new renders use a level front camera. The projection check requires all six cap centers to share a line.

| Amp | Finish | Jam on PC | Editable scene |
| --- | --- | --- | --- |
| Alder · Clean | Figured walnut, maple keys, linen and ivory | [Alder](build/studio/Alder-PC.png) | [Blender](build/studio/alder.blend) |
| Regent · Crunch | Oxblood, diagonal gold thread, brass and leather | [Regent](build/studio/Regent-PC.png) | [Blender](build/studio/regent.blend) |
| Strata · High gain | Punched mesh, cooling fins, dark rails and four lit valves | [Strata](build/studio/Strata-PC.png) | [Blender](build/studio/strata.blend) |

[All three heads](build/studio/Cabinets.png) · [First open](build/studio/Launch.png) · [Controls](build/studio/Controls.png) · [Delay](build/studio/Delay.png) · [EQ](build/studio/Equalizer.png) · [Phone](build/studio/Pocket.png) · [Mixer](build/studio/Mix.png) · [All three scenes](build/Interval-Amps.zip)

The shared frame and recessed cloth draw on [Orange's cabinet construction](https://orangeamps.com/pages/projecting-the-orange-sound-1968). [Milkman](https://milkmansound.com/collections/accessories/products/speaker-cabinet-1) and [VOX](https://voxamps.com/product/ac30c2-cvr-limited-edition/) informed the upholstery and grille studies. The cabinets carry their model names alone. The Interval identity stays in application navigation.

### What plays

The three buttons select Clean Studio Funk, British Crunch and Modern High-Gain Chug in Interval's existing band guitar. Clean uses the Riffsmith clean capture. Crunch and High gain use different presets of the distorted capture. Gain feeds the model, Bass, Middle and Treble adjust 125 Hz, 1 kHz and 4 kHz, Presence adjusts the cabinet and Master changes rig output. None of these settings controls the interface's monitor level. Twenty guitar rigs and four bass rigs remain available. Studio does not open a microphone, host Neural DSP, or calibrate a live guitar. The MiniFuse and REAPER experiment is separate.

### Rebuild the Studio view

Use Blender 4.5 LTS, local Windows fonts, Node with sharp, and the repository's build dependencies. The camera projection is checked before encoding. Match the printed content hashes to the amp entries in dev/src/band/rig-ui.js and the picker in dev/src/page/blocks/11-iv-studio-style.css after a rerender. The service worker caches verified images on demand.

```text
blender -b --factory-startup --python-exit-code 1 -P dev/design/hardware/heads.py.txt -- all final studio
blender -b --factory-startup --python-exit-code 1 -P dev/design/hardware/verify.py.txt -- studio
blender -b --factory-startup --python-exit-code 1 -P dev/design/hardware/portraits.py.txt
node dev/design/hardware/assets.cjs
node dev/tools/candidate.mjs --regenerate
node dev/design/hardware/preview.cjs <path printed by candidate>
```

From the candidate directory run `node dev/tests/studio_cabinets.cjs` with Chrome and Playwright. Set `IV_STUDIO_SHOTS` to the absolute build/studio directory for screenshots. The preview copies verified runtime assets and the local server to an ignored folder. Keep both the preview and the Blender projects local.

## Earlier standalone study · Copper Line

Open [Interval Studio](<build/Interval Studio.html>) locally in Chrome or Edge. The single file includes the music, Blender renders, type and interface. It starts silent. The local study is separate from the main Interval application and the REAPER MiniFuse session.

| Head | Finish | Full screen | Scene |
| --- | --- | --- | --- |
| Alder · Studio clean | Oiled walnut, woven linen, ivory knobs, moving meter | [Jam](<build/Alder - Interval.png>) | [Blender](build/alder.blend) |
| Regent · British crunch | Oxblood leather, gold piping, striped cloth, brass caps | [Jam](<build/Regent - Interval.png>) | [Blender](build/regent.blend) |
| Strata · Modern metal | Black vinyl, milled rails, punched steel and glowing tubes | [Jam](<build/Strata - Interval.png>) | [Blender](build/strata.blend) |

[Daylight](<build/Alder - Day.png>) · [3440 × 1440](<build/Strata - Ultrawide.png>)

## Listen and compare

Press Space to play or pause. Use 1, 2 and 3 to switch amps, F to enlarge and M to mute. Click a chord to jump to that bar. Click the power switch to leave the guitar out. On Regent, standby removes the guitar while keeping the pilot lit. Choose Reference mix to bring the guitar back. Use Tools for larger labeled sliders.

Drag a knob vertically or use the arrow keys. Hold Shift while dragging for fine control. Double-click a knob to restore its original position. Reset knobs affects only the current head. Match band also restores both mix trims. Each head remembers its settings until the page closes.

Copper Line uses four synchronized local recordings. The Band part includes a count-in upstream, so it starts one bar later in the source file. This extracts bars 5–8 of Backbeat at 100 bpm, 460,800 frames per stereo part at 48 kHz. The three guitar recordings match at −23.03 LUFS, with the band at −24.00 LUFS before the monitor trim. Each playing part has a 4 ms taper at the end of the selection. Credits are available from the Interval logo.

The six knobs apply relative level and EQ to the selected recording. Gain changes level ahead of the filters. Master changes level after them. The indication on Alder follows a smoothed measurement of the guitar bus. It is illustrative. The monitor has a 6 dB pad and a soft peak guard. This study has no instrument input, amp modeling, plug-in control or automatic live level calibration.

## The hardware family

Keep the song, playback, bar selection, reference source and monitor trims available when changing modules. Use the center of the workspace for the physical instrument. Use the same upper-left light, engraving scale, fasteners and tactile edges. Keep the hardware free of the app logo. Reserve vermilion for the selected control and cobalt for the band.

| Module | In this study | Next working instrument |
| --- | --- | --- |
| Guitar rig | Three Blender heads with controls, switch states and instant recall | The Jam view above now controls the band guitar. Map the live plug-ins and check each level against the actual guitar next. |
| Drums | Follow the recorded kit events in a sixteen-step view | Model four groups of four velocity pads, instrument selectors, accent and swing. Edit the sequencer’s events on the song clock. |
| Mixer | Two synchronized trims and three listening modes | Build faders, pan, mute, solo and meters. Split the backing into independent parts before adding more channel strips. |
| Arranger | Jump between four recorded bars | Give sections their own physical keys. Cue, repeat or reorder a section at a bar boundary. |

I would build Drums next. The lit pads can use the same projection method as the amp knobs. They also test whether the interface can follow timing under load. Keep live sound and the transport independent of the rendering process.

## Rebuild locally

Use the repository root, Blender 4.5 LTS on Windows and the existing Copper Line outputs under dev/sound-lab/out/06. The browser checks use Playwright and installed Chrome. The rendering script uses Cycles with OptiX when available. Lettering remains editable and uses local Windows fonts including Arial, Georgia and Segoe Script.

```text
blender -b --factory-startup --python-exit-code 1 -P dev/design/hardware/heads.py.txt -- all final
blender -b --factory-startup --python-exit-code 1 -P dev/design/hardware/verify.py.txt
node dev/design/hardware/clips.mjs
node dev/design/hardware/pack.cjs
node dev/design/hardware/check.cjs
```

For a material proof use alder, regent or strata in place of all and draft in place of final. Final scenes retain the modeled pointers. The browser uses a separate set of rendered plates with projected coordinates for the moving parts. Rerender and repack after changing the camera or a control position. The packer reads the kit event trace and computes the displayed backing waveform from the matching recording. The packed desk is a local review copy. Keep the generated audio and build folders out of the web build.

