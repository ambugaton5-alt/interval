# S-M · Write the band

## Replacement decision · 16 December 2026

Replace all 66 previous factory arrangements, including the twelve first rewrites. The batch tables below are history. Preserve aliases and player-owned work. Hide retired entries from discovery and keep a small collection usable offline. A rewrite earns its place by listening. Duration, attack density and a successful render are diagnostic checks.

For each original composition, document reference performances and the musical question. Write the actual groove, voice leading, a recognisable idea and a convincing way back to the beginning or ending. Let a beginner play a useful part straight away. A short vamp can teach as much as a long song.

* **Genre review.** With the title hidden, can a musician describe how the ensemble creates the feel and demonstrate one characteristic gesture?
* **Progression review.** Can a player hear where the harmony lands, sing an inner voice and find the changed note in a related arrangement?
* **Playing review.** Hear the passage with the full band and with one part removed. Find the entry, repeat at a comfortable tempo and transfer the idea to another key. Note what the player could learn by ear.

**The player leads.** For a backing track, assume the musician supplies the melody. Start from a groove, a harmonic rhythm and a clear register for the solo. Give them room to sustain, pause and start again in the busiest section as well as the verse. Play the same short phrase over successive versions, then remove it. The backing should work either way. A written lead belongs in a separate demonstration. See the [first seven arrangements and listening method](../../sound-lab/lead-space/README.md).

Track the musical review separately from automated checks and from release approval. Keep the current factory version until a successor is ready. Never replace a player's edits with a factory revision.

The Jam backing-track library (`dev/src/band/tracks-v2.json`), rewritten track by track by Claude (Opus lane) from 13 December 2026, after the blind backing-track contest. It is recommendation 1 of the [sound audit](../audit/claude-dec13-sound/README.md).

## How a track gets written

1. **Research first.** Each genre gets a cited brief in [research/](research/): its leading players and records, the instruments and how they are played, form, drum grids, bass and keys, harmony, mix and pitfalls. Each brief ends by mapping the genre onto Interval's instruments, and names what is missing. Claims a source doesn't support are marked *inferred*.
2. **Draft.** [drafts/](drafts/)`<id>.json` lists only the fields that change. Every other field (aliases, family, tags, key policy) is kept from the library. The id never changes, so saved songs and links still resolve.
3. **Check.** `node dev/project/library/check.mjs --file drafts/<id>.json` validates against the live menus, arranges one first pass exactly as the app would, and scores it against the standard below.
4. **Render and compare.** `render.mjs --baseline HEAD --tag old <id>` renders the version in Git, and `render.mjs --file drafts/<id>.json` renders the draft. Both go through the app's own Studio export. `listen.mjs <ids…>` loudness-matches each pair, labels them A and B at random and builds a phone page in `listen/`. The answer key stays in `out/key.json`. `encode.mjs` then shrinks the set for phones: Chrome’s own Opus encoder, written into Ogg files, about a tenth of the size, each checked to decode back to its full length.
5. **Apply.** `apply.mjs drafts/<id>.json …` writes the drafts into the library after validation, and refuses to drop an alias. Then run `node dev/tools/build_node.mjs build`, `check`, and `node dev/tests/lib_v2.js.txt`.

`out/` and `listen/` hold audio and stay local (see `.gitignore`).

## The standard (measured by check.mjs)

| Measure | Target |
| --- | --- |
| Form before it loops | 2–4 minutes |
| Loudness contrast between quietest and loudest section (attack-energy proxy) | 6 dB or more |
| Sections with a rest, stop or drop-out | at least half |
| Harmonic pace | at least one two-chord bar, slash bass or held bar |
| Band attacks per bar in the guitar's register (MIDI 52–76) | 40 or fewer |
| Keys or synth notes under E2 | none |
| Drum velocity spread | 0.1 or more |
| Fixed seed | yes, so the track is the same performance every time |

A track can be excused from a measure with a written reason in `provenance.exceptions`, for example bluegrass, where the rhythm never stops under a break.

## Engine changes this needed (06-public-api.js, for Astra's review)

- `buildTrackV2Song` now carries a track's `seed`, `swing`, `feel`, `patterns`, and each section's `beat`, `fill` and `prog`. Before, these were dropped, so a factory track couldn't have a fixed performance, a written drum part or a stop.
- `formatInvitation` counts `{cN}` bars across the whole track instead of the first section. No existing template indexed past its first section, so their text is unchanged.

## Batch 1 · the seven pilots (13 Dec)

| Track | Research | Main changes |
| --- | --- | --- |
| Four Chords in G | [pop-four-chord](research/pop-four-chord.md) | The band leaves the strum to the player: fingerpicked guitar, piano above, half-note bass in verses; the chorus rotates the loop to start on G; a one-bar stop, a breakdown with ♭VII, 3:00 instead of 1:34 |
| Drumless Bluegrass Break | [bluegrass](research/bluegrass.md) | AABB in three passes, a kick-off, II7, the player's break on a quieter pass, bass walking in alone, a tag |
| Math Rock 5/8 | [math-rock](research/math-rock.md) | Loop-built form from a solo motif, 3+2 and 2+3 drum bars, unison hits, a pedal breakdown, a ride-bell climax; 2:05 instead of 0:26 |
| Heavy Riff Metal (Djent Pocket) | [djent](research/djent.md) | The written kick is the riff (the chugs and bass follow it), ride-bell pulse, true stops, open choruses, a half-time breakdown, an ambient break |
| Post-Rock Crescendo | [post-rock](research/post-rock.md) | Terminally climactic form: late drums and bass, a false peak and drop, a second wave, a climax with new material, afterglow; no more vi–IV–I–V |
| Synthwave · Outrun Drive | [synthwave](research/synthwave.md) | Dorian verse, harmonic-minor pre-chorus, four on the floor chorus, one key change up a tone |
| Synthwave · Dreamwave Horizon | [synthwave](research/synthwave.md) | Lydian Fmaj7–G/F, half time with shaker, round bass, borrowed minor iv, ♭VI–♭VII lift; no longer shares its chorus with math rock |

## Batch 2 · rock, punk and indie (13 Dec, drafted)

| Track | Research | Main changes |
| --- | --- | --- |
| ’90s Grunge Quiet-Loud | [grunge](research/grunge.md) | The band guitar leaves every verse to the bass, fuzz power chords move by thirds, a solo over the verse, a two-bar stop, a doubled last chorus and a vamp that ends on a hit |
| ’90s College-Rock Jangle | [jangle-angular-indie](research/jangle-angular-indie.md) | Ringing arpeggios over a tonic pedal on a compressed bright rig, tambourine, a ♭VII chorus, a middle eight, no organ |
| Angular ’90s Indie | [jangle-angular-indie](research/jangle-angular-indie.md) | One-chord verses with scratch guitar, ♭II riffs, stop-start holes for the player’s stabs, a dance-punk chorus, an anti-solo |
| Skate Pop-Punk Drive | [punk](research/punk.md) | Palm-muted verses opening into ringing choruses, a IV–♯IV–V walk-up, a half-time bridge, a stop, a last chorus up a whole step |
| Hardcore Breakdown Sprint | [punk](research/punk.md) | D-beat, two-step and skank sections that cut rather than repeat, a chromatic climb, hits, a half-time breakdown with double kick |

Nothing here has been heard by a person yet. Every rewritten track says `"heard": false` until Owner's blind comparison.
