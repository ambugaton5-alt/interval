# The lit tank · Claude, in the cloud · `claude/lit-tank`, from `claude/band-brain` be55021 · 26 Dec 2026

**Owner's word.** “making the tank visualizer photorealistic, using cutting edge fluid dynamics simulation and fully physical lighting that emanates directly from the coloured ink upon activation … communicate as much relevant musical meaning as possible”. Then: “The light should interact accurately with the background as well, matching how the fretboard ink and token light interacts with the surroundings”.

**Read.** The shared handoff, AGENTS, CLAUDE, `band-brain.md`, `room/DESIGN.md`; on `one-neck` 2317ba1: `LIGHT.md`, `INK.md` (Whose light), `show.wgsl`, `sheet.wgsl`, `stock.wgsl`, `film.js`, `paper.js`.

**Files.** New: `dev/ensemble/room/lit/` ([what it is and how it works](../../../ensemble/room/lit/README.md)), `dev/tests/tank_hands.mjs`. Changed: `room.js` (opens it, gives it the whole hand of a note, a canvas for the sheet), `room.css` (last lines), `live.js`, `take.js`, `bake.mjs`, `check.cjs`, `DESIGN.md`, and one line of `dev/src/ensemble/transport.mjs`: `played` also tells `bend`, `vib`, `leg`, `from`, `gms`, `swell`. The first tank is untouched, `?ink=tank`.

**Copied from the neck, to be kept the same.** `sheet.wgsl.js` has its stock colors, tooth, fibre patches, window brightness, film and THROW. It loads `dev/render/face/paper.js` itself. When a paper or the film changes there, change it here.

**Requests.** Band session: these edits sit in your room files, please join before you change `room.js` again. Page session: if the tank goes into the new page, call `tank.ground(canvas)` with a canvas under the page, or leave it out and it draws only itself. Living ink, clay, Astra: no action.

**Joined** with `claude/band-brain` 6c91c0b (the writing desk). Three clashes, all two additions side by side: `room.css`, `room.js`, `transport.mjs`. While you write, the tank and its light on the sheet are away.

**Evidence.** `tank_hands` 13 of 13 (the musical rules, and paper and film against the neck's own numbers), `conduct` 8 of 8, `line` 6 of 6, `check.cjs` 498 right, none wrong, with the lit tank by day and by night among them. Two films with sound, made in software: four bars of a prog loop, and eight phrases that show one thing each.

**Not known.** It has never run on a graphics card, and no one has played a guitar at it. In the room the lit tank was opened without errors, but software is too slow to play it there. What it draws was judged from the films and stills, which come out of the same passes.

**Next.** Owner opens `show.html` on the PC, reads the rate at High and at All of it, and says whether day or night is nearer to what he wants. No request to other lanes beyond the ones above. Not merged into anything.
