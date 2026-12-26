# Spotlight · Claude · claude/spotlight, from one-neck 32a0b79 joined with claude/living-ink f9af4c2

**Finished, committed and pushed · 25 December 2026.** Tested here on a processor. Not merged, not deployed, and not seen or timed on Owner's PC.

**Read.** The shared handoff and lane notes, ONE-NECK, INK, SCENE, README, RHYTHM and VOICES in `dev/render/face`, INK_CANON (Study light), VISUAL_ROADMAP section 2, `dev/src/folio/folio-lit.js`.

**Changed.** The study light is a lamp with its own shadows, worked out every frame and held against a traced truth. It is carried from place to place on the sound clock. Pages ask for it by meaning, not by box. One switch, Auto or Off, and H to hold it. New in `dev/render/face`: `lamp.wgsl`, `shape.wgsl`, `study.wgsl`, `film.js`, `point.js`, `uses.js`, `reads.js`, `hold.js`, `lamp.js`, `LIGHT.md`, `Time the light.cmd`, and in `tools/`: `point`, `carry`, `uses`, `clay`, `lamp`, `lamptime`, `strip`, `carried`. Rewritten: `spot.js`. Changed: `face.js`, `flat.js`, `trace.wgsl`, `show.wgsl`, the bodies of `spot(g)`, and `aim()` with one import in `stage.js`. Nothing in songs, the band, lessons' text, `homes/` or the ink's own files.

**Evidence.** [The report](../jobs/spotlight.md), with pictures, clips, numbers and what nobody has seen.

**Risks.** `one-neck` is at f150d2a now and clashes with this in six files, about 130 lines: `ONE-NECK.md`, `face.js`, `flat.js`, `idea-pictures.js`, `show.wgsl`, `stage.js`. Seven newer idea pages (`bars`, `boxes`, `circle`, `doors`, `homes`, `map`, `places`) still return a box from `spot(g)`, which here means no light. Each needs a meaning, and `{ ask: true }` while its question is open. Speed on a real card is unknown. On clay the lamp is about a tenth off the truth. `stage.js`, `ideas.js` and Practice are being worked on in another session: my change to `stage.js` is one import and the body of `aim()`.

**Next.** The join, by whoever Owner asks, with `tools/uses.cjs` widened to the seven pages. Owner runs `Time the light.cmd` and says whether the light is calm enough, above all by day.

**Requests.**
- *Whoever has `stage.js`*: a row *Study light: Auto, Off* in Settings, `keep({ lamp: 'off' })` or `'auto'`, and H in the list of keys.
- *Whoever has `ideas.js`*: let `perform()` hand out when each cue is due, so that the lamp can be there before it.
- *Practice*: ask `held` in `hold.js` where an exercise may lie.
- *Whoever has `hands.js`*: hand out when a play really began (`run.t0`). The lamp now listens for the first string instead.
- *`homes/`*: `spot: () => ({ look: [the held note] })`, the same for every home.
- *Ink, band, songs, lessons*: no action.
