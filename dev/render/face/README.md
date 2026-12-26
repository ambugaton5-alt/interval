# Face, live

The clay fretboard, path traced on the graphics card inside an ordinary web page, with the app's Fretboard rebuilt round it. A trial for Owner to judge. Nothing in the app uses it.

Run `node dev/render/face/serve.mjs`, then open http://127.0.0.1:41760/ in Chrome. In the address, `day` starts by day, `mute` is silent, `flat` draws plainly without the graphics card's tracing.

`stage.html` is Interval around this neck, with one list in place of the five tabs. See [One neck](ONE-NECK.md).

## What it does

Five tabs over one neck: Neck, Boxes, Chords, Intervals and Compare. Six kinds of instrument and 32 tunings, capo, left hand, either string on top. Every note can be pressed, strummed, slid, bent and measured. The page plays, and with the microphone or MIDI it lights what you play and says how well the string is tuned. `SCENE.md` is the full contract between the parts.

Left out on purpose:

- **Boxes side by side.** One neck, one picture. Joins raises two neighbouring boxes together instead.
- **Chord names by ear.** Tried on 450 strums built from the app's own recordings. It named 66 to 78 in 100 correctly, which is not good enough to trust.
- **An upright neck on the phone.** A thin line shows which part of the neck is in sight.
- **Focus mode, text size, colour vision and haptics settings.** Not built.

It departs from the app where that was better for the player: twin boxes are dropped, three notes a string is off where no hand could play it, and a finger is never laid flat beside an open string that has to ring if four fingers can take the grip.

## How the light works

- **Light adds up.** The room's light is traced once for a picture. Each piece's own lamp is traced by itself. A frame is the room plus each lamp times how loud its note is, so a note can swell and fade with no new tracing and no grain.
- **A real room.** By day the light comes through a photographed window. By night the same window stands nearer at dusk, dim and slightly blue in the shadows, so the light falls away across the neck. The glaze reflects that same room. Its curtains are ours: they soften the sides of the window so that shadows have no hard step.
- **It keeps improving.** The first picture takes a few light paths a pixel. More are added in the time left in each frame, up to 1,600 on clay and 400 on paper. Then it stops, and the card rests.
- **Only what changed is traced again.** Light more than 15 mm from a changed piece or mark is carried over from the last picture.
- **The filter fades out by itself.** Its strength follows the measured noise. It is not an AI filter, which could invent edges on letters.
- **A lamp in each piece.** The clay is lit from inside by a small bulb and a wider glow low down, so the middle is hottest and the edge is deep. The foot is unpainted tinted glass. Light leaves through it right where the piece meets the paper, bent by the real shape of the wall, and fills the piece's own shadow with its colour. Loudness drives it (`light()` in sound.js): a steady base while the note can be heard, more as it is louder, and a short flare at the pluck. It reddens as it fades, as a filament does.
- **An eye, not a switch.** On a loud strum the exposure closes by up to 20 parts in 100 in about a twentieth of a second, and opens again over about two thirds of a second. By day it closes half as far.
- **Loudness is reach.** A strike sends a burst of light out over the paper and the neighbours for about a tenth of a second. The lamp's own face is held back (`HOLD`, `GIVE` in show.wgsl), as a photographer holds back a lamp when printing, so its middle stays hotter than its edge. That hold and the film curve are choices about the picture, not about the light: the light itself is traced.
- **Colour holds.** Checked on 23 Dec against published photographs of lit coloured LED candles, [lit](https://commons.wikimedia.org/wiki/File:LED_Candles_Lighting.jpg) and [ivory](https://commons.wikimedia.org/wiki/File:Flameless_candle,_lit.jpg): the hottest part of an orange body goes golden, never white (`HOT`, `VIVID`).
- **A clean halo.** The filter knows which way the lamp's light crosses the paper's grain (`GRAZE` in trace.wgsl) and follows its fall-off (`EVEN` in resolve.wgsl), so leftover grain does not turn into small steps.
- **The print.** Every line, letter, ring and tint is drawn by its own outline, with the edge, rim, skips and shade of ink on cotton paper, measured on a real card. It is laid, dries, walks and is taken up under the same light as the clay. [INK.md](INK.md).
- **Printed notes.** A note with no piece on it is lit by its own ink, in the ink’s colour. The paper gives off no light. [INK.md](INK.md#whose-light).
- **Real clay.** Light goes in through the glaze, scatters through coloured slip into a pale core, and comes out somewhere else. No two pieces have quite the same colour or sit quite square.
- **Pieces light each other.** Owner asked for this on 22 Dec and it has to stay. The light from a piece's foot tints and reflects in the sides of its neighbours. `?foot=0` turns the foot off, and 4 is the setting, with .09 of that by day. It had been left off since the page was made one neck, and the pieces then hardly lit the card at all.
- **One lamp in the room.** The study light is worked out by formula every time it moves, against the same clay, and added to the room by strength like the lamps in the pieces. `truth()` traces the same lamp by brute force to check it. [LIGHT.md](LIGHT.md).
- **Clean edges.** A lit piece is far brighter than the letter on it or the paper beside it. Where two meet in one pixel, each is developed by itself and then mixed.

Files: `trace.wgsl` (light), `shape.wgsl` (the solids it is traced against), `lamp.wgsl` and `study.wgsl` (the study light, see [LIGHT.md](LIGHT.md)), `resolve.wgsl` (filter, and keeping old light), `show.wgsl` (each frame and the film curve), `board.js` (where everything lies, and the colours), `signs.js`, `compose.js`, `lines.js` and `layers.js` (what is printed), `pen.js`, `press.js`, `ink.wgsl`, `stock.wgsl` and `sheet.wgsl` (how it is printed, see [INK.md](INK.md)), `plain.js` (the same print for the plain neck), `face.js` (the running order), `sound.js` (the app's recordings and their loudness), `model.js`, `kit.js` and `view-*.js` (the music), `ui.js` and `hands.js` (the page), `listen.js` (the microphone).

## Built on

- The room is [Lythwood Room](https://polyhaven.com/a/lythwood_room) by Greg Zaal, Poly Haven, CC0. Owner approved the download on 22 Dec. `tools/room.cjs` turns it into `room/room.bin`.
- The film curve is the one from Gran Turismo 7, Polyphony Digital, 2025, MIT.
- The paper's surface is EON, energy-preserving Oren-Nayar, by Portsmouth, Kutz and Hill, 2024, MIT.
- How far ink and light spread in uncoated paper comes from [Ukishima 2009](https://www.mi.tj.chiba-u.jp/~tsumura/Tsumura/papers/IEICE2009_ukishimaRevised.pdf), and the paper's gloss from [Papas 2014](http://graphics.ucsd.edu/~henrik/papers/paper_appearance.pdf). Both were read as search excerpts, not in full.
- The sound is the app's own recordings, and the music theory is the app's own engines, both read and never changed.

## Tests

Start the page server first. Each tool opens its own silent Chrome.

| Tool | What it answers |
| --- | --- |
| `menu.cjs` | Is everything the five tabs can do still in reach through one list? |
| `band.cjs` | Can the app's own band drive `stage.html`? Needs Playwright. |
| `stage.cjs` | Does `stage.html` keep its strings still, its song safe and its controls to three? Needs Playwright. |
| `model.cjs`, `chords.cjs`, `more.cjs` | Is every note, finger, name and sentence right, on every tuning and scale? No browser needed. |
| `more.cjs real` | Does Listen hear the app's own recordings correctly through a made-up microphone? |
| `page.cjs`, and again with `LIGHT=1` | Does the page work when it is pressed, dragged and typed at, at every window size? |
| `read.cjs` | Can every letter be read, quiet, fading and sounding? |
| `spill.cjs` | Does a sounding piece still light its neighbours? |
| `keep.cjs`, `check.cjs` | Is light carried over from the last picture as good as light traced afresh? |
| `arcs.cjs` | Does a curve run through a number or off the sheet? |
| `play.cjs`, `pace.cjs`, `speed.cjs` | How fast is it, and does the sound ever break? Needs a quiet graphics card. |
| `hear.cjs` | Are the notes in tune and level, and how soon do they start? |
| `strum.cjs`, `try.cjs` | What does a real G7 strum look like at .17, 1 and 3 seconds, and how much light is there at each distance? |
| `signs.cjs` | Does anything printed cover a letter, a number or a note, for every choice, on six instruments, for both hands, and with every view at once? Is only one picture filled with tints? In Node, a minute |
| `press.cjs` | Is each mark printed in its own ink, where it should be? Does it walk to a new place, is a route inked only as far as it was played, and does every letter and line stand out from its paper? Seconds, with or without a card |
| `warpline.cjs` | Does the warp line lie between the right strings in every tuning, with an arrow under every shape that crosses it? Can it be pressed off and on? A few seconds |
| `away.cjs` | Does the light go on when the window looks at ink far from the neck? A minute without a card |
| `pens.cjs` | Is each mark as old, as strong and as far on its way as it should be? In Node, a second |
| `drawn.cjs` | How do the idea pages look with their picture as ink? |
| `degs.cjs`, `ink.cjs` | How do the Degree colours, the solid home and the printed notes look when they sound? |
| `page-shot.cjs`, `crop.cjs` | The whole page as a picture, and close-ups side by side. |
| `race.cjs` | Does one version of the engine trace faster than another? Turn about, so other programs weigh on both. |
| `onset.cjs` | Does the light come with the sound, and are frames dropped? |
| `sheet.cjs`, `frames.cjs` | Before and now under one another, and moments out of a clip. |
| `clip.cjs`, `clipcheck.cjs` | Records a film with sound, and checks it. |
