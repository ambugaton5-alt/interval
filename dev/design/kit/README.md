# The kit

One token table and five primitives (button, segment, chip, card, sheet) for Interval, drawn with the paper, cloth and light the app already has. Roadmap milestone 1, Fable column. It is a proposal for Chris to look at. **The app does not load any of it.**

Open `kit.html` in Chrome or Edge from File Explorer. The switches at the top change day and night and the place, which sets the cloth. `frames/` holds the same page as pictures: desk and phone, day and night.

```
node dev/design/kit/build.mjs            # writes tokens.snapshot.css, map.json and kit.html
node dev/design/kit/check.mjs            # rules, contrast, the map, then the page in headless Chrome
node dev/design/kit/check.mjs --frames   # the same, and writes frames/*.jpg
node dev/design/kit/check.mjs --no-browser
```

Node 22 or later and an installed Chrome. No packages. Chrome runs in a temporary profile and is served only this folder, `folio.css`, the fonts, the paper textures and the pen icons.

## What it replaces

Measured by the specimen on 11 December (`dev/design/specimen/before-2026-12-11`): 210 treatments on 2,534 controls and surfaces across 29 views.

| | In the app now | In the kit |
| --- | --- | --- |
| Type sizes | 43 | 8 |
| Weights | 10 | 4 (three sans, one serif) |
| Corners | 16 | 4 |
| Shadows | 42 | 3 heights, press and well |
| Button | 89 treatments | 3 kinds × 2 sizes, and a toggle |
| Segment | 33 | 1, shown as leaves, tabs or the rail |
| Chip | 15 | 2: a fact, a filter |
| Card | 43 | 1, with panel, selected and empty |
| Sheet | 2, both covering | 1, docked by default |

`map.json` places every one of the 210, by rule, with its class names. Fourteen link treatments keep one link style; seven belong to the neck and are left alone; fields and the slider (seven treatments, ten elements) are the next pass.

## Four rules

1. **Filled ink starts something.** One per screen. It never means “selected”.
2. **Cloth says where you are.** The chosen leaf, a toggle that is on, the selected card, the current place. Small type never sits on cloth.
3. **Height is physical.** Laid, lift, float. A key goes down when pressed. A well is cut into the desk.
4. **Note colours stay on the neck.** Red root, blue change, gold tone, amber sounding. No control borrows them.

## Files

- `tokens.css`: the alias table. Every `--ik-*` name points at a variable the app already defines. No colour or shadow is new. The only literals are three weights and the 3 px and 999 px corners.
- `base.css`, `button.css`, `segment.css`, `chip.css`, `card.css`, `sheet.css`: one file each. They read `--ik-*` names only; the check refuses a written-out colour, size, corner or shadow.
- `page.css`, `kit.html`: the page. Not part of the kit.
- `tokens.snapshot.css`: generated. The app's values as the specimen measured them, so the page stands alone.
- `build.mjs`, `check.mjs`, `map.json`, `frames/`.

## What the map turned up

- **Filled ink means two things today.** It is the primary action (Play, Hear) and also “selected” on 70 elements (the role buttons in the track browser, the Arrangement tab). The kit gives selection to cloth.
- **Selection is drawn four ways:** a raised leaf, an ink fill, a tint of the place colour, and weight alone on the tool tabs. The kit draws it once: cloth, plus weight.
- **Practice's cloth is the weak one by day.** Cloth ink on it is 4.11 to 1, under the 4.5 small type needs. As a 3 px mark on stock it is 4.68, on a well 3.89. That is why rule 2 keeps type off cloth.
- **64 chips open or change something** (the key and instrument chip, tempo, metre). By the kit's rule those are small buttons.
- **The app draws many edges from baked images** (`35-iv-paper-baked.css` zeroes the shadow variables and uses a border image). The kit uses the shadow values. Which one ships is an integration question, not settled here.

## Limits

- Looked at by me in headless Chrome only: software rendering, no phone, no Chris. Pointer-over, held-down and keyboard states are shown by class on the page; the real pseudo-classes are in the stylesheets and were not driven by a pointer.
- The mapping is by rule. It is a proposal for each class, not a migration.
- The seven stylesheets are about 15 KB unminified. Fretboard is already 7 KB over its byte budget on integration, so the kit has to land by replacing rules, never beside them.
- No field, slider, toast or menu yet.

## To put it into the app, later, with Astra

Only after Chris has looked at it. `tokens.css` would join the `tokens` layer and the primitives the `components` layer; the old classes move a view at a time, using `map.json`, starting with Jam. The specimen harvest is the regression picture: run it again afterwards and the treatment count should fall.
