# Sessions 01 · Portable openings

Use `await openings()` from [session.mjs](../session.mjs) to arrange the four first sections with seed 21. Each score is a versioned JSON document. [score.mjs](score.mjs) schedules it without the app, a browser or a sample bank.

```js
import {openings} from './dev/sound-lab/session.mjs';
import {routes, schedule} from './dev/sound-lab/openings/score.mjs';

const [soul] = await openings({pass: 1});
const edited = schedule(soul, 44100, [{beat: 0, bpm: 118}, {beat: 16, bpm: 106}]);
const {audio, cues, export: document} = routes(edited);
```

- Read `frame` for playback. The original arranger timestamp `data.t` stays in seconds for the legacy fixed-tempo renderer. After a tempo change that source timestamp remains unchanged.
- Beat zero starts the section. One pulse is a dotted quarter in the 6/8 opening. Chord marks carry zero-based bar and segment numbers. The clock retains fractional sample positions until the final frame conversion.
- `eventId` identifies one attack, release or mark. `noteId` connects releases to attacks. The instrument, drum lane or string owns an ordered series of gestures. Replaying the same pass, retiming it or changing sample rate preserves IDs. A new pass gets fresh IDs. Inserting gestures earlier on the same lane can renumber later gestures.
- `audio` holds placed events. `cues` includes those same rows and the chord marks. Serialize `document` for score export. The portable routes stop at the data boundary. The existing sampler, WAV and app views still have their original contracts.

Run `node --test dev/sound-lab/openings/score.test.mjs dev/sound-lab/sampler.test.mjs` from the checkout root. [Fixtures](fixtures.json) freeze event counts, frame counts, chords and SHA-256 digests captured before the split. The legacy digest covers every serialized field except the source tree fingerprint, which is carried through separately.
