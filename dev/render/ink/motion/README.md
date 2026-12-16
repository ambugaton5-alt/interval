# Light, ink and stone · 13 December 2026

Open the [offline comparison](index.html). Use Day or Night and Standard or High at the same 412 × 749 viewport. Auto and Off show the D05 C grip. Replay shows the actual octave drawing at 12 exposures per second with a pause to read the finished print. The slider works with reduced motion. The first and last captures were identical for every combination.

The three-row plate uses a synthetic arrangement of the four pieces in the app renderer. It holds the centre row at intensity 0.67 with motion reduced to isolate the finish. The other two panels are the lesson grip and the Shapes board. The viewer uses screenshots from Chrome with 2× display scale. It plays no sound and loads no external files.

## Decision

Keep the polished dark tone in daylight and ivory at night. The smoke experiment in `trial` lost the curved reflection and depth. It is excluded from the viewer and app. `before` records the incoming renderer. `polished` contains the accepted material family, including desktop controls. The Standard phone starts with the same studio module as High. A delayed room map waits for the sounding faces to go quiet. A failed map leaves the analytic renderer available.

The original night cobalt is dark. In this fixture its body measured about 1.2 to 1 against the sheet, with a bright label and six-sided outline. The home and root bodies measured about 3.6 and 3.8 to 1 in the night High sample. The script samples each face, nearby sheet and letter on the resting bottom row. These figures describe this fixture only. Hardware timing, outdoor visibility and physical phone review remain open.

## Reproduce

Use Chrome, Node, Playwright and pngjs from the checkout root with the normal dependency path. Pass an empty scratch directory for the forty intermediate print and lamp captures. The last command packs the captures and polished plates into one offline HTML file.

```sh
node dev/tools/build_node.mjs check
node dev/render/ink/motion/plate.cjs . dev/render/ink/motion/polished --phone
node dev/render/ink/motion/plate.cjs . dev/render/ink/motion/polished --phone --high
node dev/render/ink/motion/plate.cjs . dev/render/ink/motion/polished
node dev/render/ink/motion/views.cjs <scratch-directory>
node dev/render/ink/motion/review.cjs <scratch-directory>
```

The interaction checks use disposable profiles. The print test fixes the clock to inspect individual exposures. The pose test uses real inputs and transport events as well as controlled voices. The startup check also delays the studio and blocks an optical map.

```sh
node dev/tests/ink_motion.cjs
node dev/tests/marker_motion.cjs
node dev/tests/marker_touch.cjs
node dev/tests/marker_touch.cjs --flat
node dev/render/ink/exposure/startup.cjs
node dev/render/ink/family/touch.cjs
node dev/render/ink/stone/check.cjs
node dev/render/ink/stone/check.cjs --fallback
```

