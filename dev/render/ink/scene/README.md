# Interval · Fretboard studies

Open [the plates](index.html) from disk. Use the arrow keys to turn the page. In the desktop layout, Earlier shows the same route in the local build before integration. Flat shows the current SVG with WebGL disabled. On plate 02, Even light changes just the Study light setting.

Double-click `preview.cmd` on this Windows checkout to play the integrated Map. It serves the generated app on loopback with a temporary Chrome profile. Close the tab to end the session. From the checkout root with Playwright available, the equivalent is `node dev/render/ink/scene/preview.cjs`. Options include `--grip`, `--night`, `--phone` and `--flat`. Use `--check` to validate the local gallery and the live route in headless Chrome.

## What the light follows

The current selected string, grip or position supplies the bounds in that order. Only a guide that made it to the printed sheet can be a target. The window changes the light falling on the paper and on the glaze. Labels, printed rules, answer logic and the sounding lamps keep their own jobs. To keep the key light even, choose Settings › Look & display › Study light › Off. The flat and increased-contrast views keep the printed cues.

## Reproducing the plates

All images are captures from the local app. Earlier was captured on page `3771fee463b8`. The current captures use page `0fae4c11ff45` with Afterlight. See the [marker comparison](../family/index.html) for the intermediate ink renderer alongside this finish. The listening example uses a synthetic C major pitch-class vector. The string example selects the A string on the demonstration board after clearing its grip and position. Phone plates use High quality in a 412 × 749 Chrome viewport at 2×. They do not measure a physical phone.

With the app generated and Playwright available, run the following from the checkout root in PowerShell. Omit the environment variable to check the scenes without replacing captures.

```powershell
$env:INK_SHOTS = "$PWD\dev\render\ink\scene\plates"
node dev/tests/ink_scene.cjs
node dev/tests/ink_scene.cjs --phone
node dev/tests/ink_scene.cjs --flat
Remove-Item Env:INK_SHOTS
node dev/render/ink/scene/preview.cjs --check
```

The `--before` switch is only for an archived source with `INK_DIR` set to its generated app directory. Keep those reference images separate from routine regeneration.
