# Porcelain on the playing neck

Open **[Play.cmd](Play.cmd)** for daylight or **[Night.cmd](Night.cmd)** for the lamp. This local Windows build starts the real Interval app in a disposable Chrome window. It opens Neck with C major, All and High graphics. Give the driver time to compile the shader. The trial uses a temporary site and profile. Close the window to discard them. Keep valued practice work in the ordinary app.

[See the recordings and full-size views](index.html) · [Day walk](evidence/light.mp4) · [Night walk](evidence/dark.mp4) · [Reference](../study/README.md)

Hover over the third string at fret 9. Watch the foot lift, then press and release E. The inlay and the light reaching the paper follow the actual voice. Use the play control below the board to hear the scale.

| Keys | What changes |
| --- | --- |
| Alt+M | Switch between the ordinary renderer and this trial in the same running app. |
| Alt+L | Reflect the window or lamp across the sheet. |
| Alt+G | Switch between the satin centre and soft glaze from the independent study. |
| Alt+F | Remove or restore the extra indirect light at night. |

## What runs

[desktop.cjs](desktop.cjs) and [integrate.cjs](integrate.cjs) assemble an isolated app **from the page sources**, then run Interval’s normal Node builder. The developer script is fingerprinted in that build. The player’s ordinary installation and the public site remain unchanged. No captured picture is composited into the app.

[bundle.cjs](bundle.cjs) uses the shader inputs of [the 256-sample study](../study/crown.cjs), including the finite window, reading lamp, GGX surface, curved ceramic, contact geometry, paper relief, HDR studio and film curve. The study remains available as a fixed visual target. Because the two now share optics, agreement checks the transfer into Interval. Independent validation against a physical piece remains open.

[renderer.js](renderer.js) consumes the app’s measured coordinates, inscription masks, printed records, active lamps and continuous hand and voice poses. The string and fret rules are .30 and .16 optical units wide, respectively, on a scale where the typical radius is 13. It uses the original print paths for the actual notes, fret numbers, dots and guides. The material has a more matte inlay and a small amount of additional room light at night. The app uses its own glyph coverage in place of the study’s offline distance field.

The PC daylight sheet uses a cleaner white for both reflected light and ink absorption. The independent reference retains its original warm paper. The night sheet and lamp are unchanged.

The resting image integrates 256 rays per pixel in groups of four. Each pixel retains the fraction of rays that hit paper and the effect of the fibres on ink pickup. The film pass applies the current print absorption to that linear light before exposure. A changing box or string can therefore reprint without restarting the trace. Secondary bounces and the faint lens scatter use the unprinted sheet, an approximation.

During play, the renderer restores the old moving regions from the resting frame and traces the new poses locally, including changed shadows, inscriptions and diffuser light. Nearest moving pieces own overlapping regions. The effect tapers between 1.52 and 2.5 radii. At eight samples, the same eight rays computed at rest give a correction for noise where the material stays the same. Changes of hit surface reject the correction. The original board stays available during compilation, after context loss and on unsupported charts. This implementation still pays for the underlying renderer and uses an extra WebGL2 context.

## Evidence and limits

The [pointer and resize run](evidence/report.json) and the [day](evidence/light.json) and [night](evidence/dark.json) recordings identify the generated assets. The two clips show muted, real-speed Atlas playback recorded from the compositor. Their 30 fps encoding preserves the observed timing, with a short hold at the end. No system audio was captured.

- Headless Chrome on RTX 4080. Both rooms were checked at 1440 × 810 and maximized to a 3440 × 1440 viewport. These are browser client sizes. A physical monitor inspection is still needed.
- Each walk lit 20 different positions at 176 bpm. The 84-note resting sheet held at 256 samples through the changing box and string ink. No renderer fallback or reset occurred in either walk. The moving centres ran at 8–40 samples, commonly 8 on overlapping releases.
- In the white-paper recording, the 95th percentile gap between captured frames after the idle lead-in was 31 ms by day and 32 ms at night. The longest gaps were 79 ms and 95 ms respectively. Capture includes readback and encoding overhead. The 16.7 ms performance goal is unverified. Some highlights on moving pieces retain grain. The first shader link took about 12 seconds on this machine.
- This is the Neck trial. The default is satin for comparison. The material, night fill, legibility across all labels and long-session performance still need evaluation. Behaviour in the other workspaces, physical audio timing, phone hardware and the standard installation has no new approval.

## Reproduce

The launchers look for Node and Playwright in the local Codex runtime, with the shell’s Node environment as fallback. The trial also needs pngjs, installed Chrome and WebGL2 with floating point colour and filtering. From this directory, with the Node dependencies on NODE_PATH, run

```bat
Play.cmd --check
Night.cmd --check
node check.cjs
node verify.cjs
node walk.cjs both C:\path\to\ffmpeg.exe
node ..\study\crown.cjs crown --verify
```

The last command checks the unchanged reference. The capture tools use fresh temporary directories by default. The launcher’s check runs the built app headlessly in standalone mode. The interaction and walk tests use the identical generated page in a browser viewport.
