# Interval PC prototype

[Open the app folder](../../../../prototypes/Interval%20PC/) and double-click **Interval Prototype.exe**. [Open Jam.cmd](../../../../prototypes/Interval%20PC/Open%20Jam.cmd) starts directly in Jam. Both run the same local copy. Each launch has its own temporary browser profile. Closing the window ends that session. Keep anything you want to save in your usual installation.

## Try it

1. On Neck, hover over E on string 3 at fret 9. Press and hold, then move off the note. The shadow follows the lift, pressure narrows the opening under the piece, and the inlay follows the voice.
2. In Jam, start the transport at the bottom. Watch the green root diamonds and the light falling across the white paper through the four chords.
3. Stop the loop and select Write. Select F in the fourth bar, then Minor. Look for A♭ moving one fret down from A. The printed rings, guides, and open positions are still part of the original chart.
4. Press Alt+M to compare with the normal graphics in place. Alt+L moves the light, Alt+G changes the glaze, and Alt+F switches the additional night fill.

The board is playable during graphics warm-up. High graphics enables the new rendering on supported Neck and Jam diagrams. The [white-paper trial](../README.md) describes the optical model. The resting sheet accumulates 256 samples per pixel. Changing the actual chord restarts that accumulation. Animated regions use a shorter ray sequence with a correction from the first eight stationary rays. Reduced motion keeps the ceramic at rest while the note lights. The ordinary renderer handles other surfaces and remains available on unsupported devices.

## Local build

The snapshot contains the generated app and its local library, instruments, kits, rooms, rigs, fonts and paper. The normal page generator runs in a disposable tree. Only the page, the service worker fingerprint and the added graphics script differ in the app files. The executable serves the sibling app folder on its own loopback port. Use Chrome or Edge on Windows with WebGL2 and floating-point rendering.

From this source directory with Node, Playwright, pngjs, installed Chrome and the .NET Framework compiler available, run

```bat
node build.cjs
node check.cjs
node check.cjs --wide
```

The builder refuses to replace an existing copy. Use `node check.cjs --scratch` to build and check a fresh temporary copy. Pass `--record` to the checks to refresh local evidence. Tests validate the manifest, exercise the executable's local server with a partial instrument request, and use a disposable headless Chrome app window with sound muted. The wide check starts in Jam and tests the fourth-bar edit. Frame gaps are browser callback timings, which cannot establish display or audio latency.
