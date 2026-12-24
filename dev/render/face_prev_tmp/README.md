# Face, live

The clay fretboard, path traced on the graphics card inside an ordinary web page, with the app's Fretboard rebuilt round it. A trial for Owner to judge. Nothing in the app uses it.

Run `node dev/render/face/serve.mjs`, then open http://127.0.0.1:41760/ in Chrome. In the address, `day` starts by day, `mute` is silent, `flat` draws plainly without the graphics card's tracing.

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
- **A real room.** By day the light comes through a photographed window, by night from a round lamp with the evening sky behind it, and the glaze reflects that same room. Its curtains are ours: they soften the sides of the window so that shadows have no hard step.
- **It keeps improving.** The first picture takes a few light paths a pixel. More are added in the time left in each frame, up to 1,600 on clay and 400 on paper. Then it stops, and the card rests.
- **Only what changed is traced again.** Light more than 15 mm from a changed piece or mark is carried over from the last picture.
- **The filter fades out by itself.** Its strength follows the measured noise. It is not an AI filter, which could invent edges on letters.
- **A lamp in each piece.** It is brightest in the middle and set away from the window, so a sounding piece stays round and keeps its highlight. It follows loudness (`light()` in sound.js): a steady base while the note can be heard, more as it is louder, and a short flare at the pluck. It reddens as it fades, as a filament does. Colours too rich for the screen are eased in by darkening them, never cut off and never paled.
- **Real clay.** Light goes in through the glaze, scatters through coloured slip into a pale core, and comes out somewhere else. No two pieces have quite the same colour or sit quite square.
- **Pieces light each other.** Owner asked for this on 22 Dec and it has to stay. Each piece has a narrow slot of light under its overhang, in its own colour, tilted slightly up. It tints and reflects in the sides of its neighbours up to about 30 mm away. The overhang hides it from above, so the letter is not washed out. `?foot=0` turns it off, and 20 is the setting.
- **Clean edges.** A lit piece is far brighter than the letter on it or the paper beside it. Where two meet in one pixel, each is developed by itself and then mixed.

Files: `trace.wgsl` (light), `resolve.wgsl` (filter, and keeping old light), `show.wgsl` (each frame and the film curve), `board.js` (what is printed and what is raised), `face.js` (the running order), `sound.js` (the app's recordings and their loudness), `model.js`, `kit.js` and `view-*.js` (the music), `ui.js` and `hands.js` (the page), `listen.js` (the microphone).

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
| `model.cjs`, `chords.cjs`, `more.cjs` | Is every note, finger, name and sentence right, on every tuning and scale? No browser needed. |
| `more.cjs real` | Does Listen hear the app's own recordings correctly through a made-up microphone? |
| `page.cjs`, and again with `LIGHT=1` | Does the page work when it is pressed, dragged and typed at, at every window size? |
| `read.cjs` | Can every letter be read, quiet, fading and sounding? |
| `spill.cjs` | Does a sounding piece still light its neighbours? |
| `keep.cjs`, `check.cjs` | Is light carried over from the last picture as good as light traced afresh? |
| `arcs.cjs` | Does a curve run through a number or off the sheet? |
| `play.cjs`, `pace.cjs`, `speed.cjs` | How fast is it, and does the sound ever break? Needs a quiet graphics card. |
| `hear.cjs` | Are the notes in tune and level, and how soon do they start? |
| `strum.cjs` | What does a real G7 strum look like at .17, 1 and 3 seconds? |
| `race.cjs` | Does one version of the engine trace faster than another? Turn about, so other programs weigh on both. |
| `onset.cjs` | Does the light come with the sound, and are frames dropped? |
| `sheet.cjs`, `frames.cjs` | Before and now under one another, and moments out of a clip. |
| `clip.cjs`, `clipcheck.cjs` | Records a film with sound, and checks it. |
