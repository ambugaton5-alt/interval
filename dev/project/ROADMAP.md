# Interval: the roadmap

The one living plan. It replaces the milestone list in the 3 December 2026 audit; the audit's findings and IDs are
kept (register: `audit/audit-register-2026-12-03.json`). Change this file when the plan changes; do not start a
second one. Last updated: 5 December 2026: Phase 3 widened into "the music brain, real instruments, production"
(Chris adopted the next-phase plan and its revision on 4 Dec; ADR-044). Phase 1's phone steps are still open and
Phase 2 waits for them.

## What Interval is for

Interval helps a player of guitar, bass, ukulele or banjo understand the neck and then play: see a thing, hear it,
try it, come back to it. It is free, it runs in a browser with nothing to install, and nothing a player does leaves
their device.

## Principles (how to choose when two good things collide)

1. **One experience.** Fretboard, Library, Practice and Jam are one app with one key, one instrument and one voice
   (Tess). A feature that needs its own rules for those is not finished.
2. **Depth is reachable, never required.** The first view is the plain scale. Everything deeper is one deliberate
   step away and never in the way.
3. **A musical word means one thing.** A note, a degree, a box or a chord is named, coloured and sounded the same
   wherever it appears. `IntervalInstruments`, `IntervalMarks` and the terms file are where that is decided.
4. **Each instrument is itself.** A ukulele is not a small guitar and a banjo is not a bright one. Where the app
   cannot yet be right about an instrument it says less rather than pretending.
5. **One owner per thing.** Saved data: `IntervalStore`. Instruments: `IntervalInstruments`. Quality tiers:
   `IntervalQuality`. Source: the git repository. Two owners is a bug even when both are right today.
6. **Fit the device.** A phone gets the same music with less garnish; a PC may get more. Capability is decided in one
   place and measured on real devices, not assumed from a laptop.
7. **Production value has to earn its bytes.** Recorded sound, physical light and motion stay because they teach or
   reward. Anything that costs the first five seconds must pay for itself there.

Standing constraints (from the owner, not up for re-litigation here): all sound assets are free to use; Chris does
not record audio; no synthesised instruments except synth, keys and electronic drums; Interval is not sold; light is
physical or it does not exist. The existing design canon (`dev/design/`) and standing decisions (`dev/README.md`)
remain in force; this roadmap adds no new style, navigation or framework.

## Where the audit stands (every item, one disposition)

Dispositions: **Done** (resolved and verified), **Phase n** (scheduled), **Experiment** (bounded, decides a later
item), **Deferred** (with the condition that reopens it), **Superseded** (replaced, with the evidence).

### Findings

| ID | Finding (short) | Disposition |
|---|---|---|
| F-001 | Host at its file and size ceilings | **Done.** Cloudflare Worker static assets: 20,000 files and 25 MiB a file on the free plan; the app is about 490 files, largest under 20 MiB. |
| F-002 | No version control or automated tests | **Done.** Private repo, CI on every push, reproducible build checked in CI. |
| F-003 | Microphone refused in the Claude frame | **Phase 1, open.** The new address is a normal secure origin, so it should work; not yet confirmed on Chris's phone. |
| F-004 | No offline, no install | **Phase 2.** Verified absent on the new host too: no service worker, no manifest. |
| F-005 | Saved progress cannot be exported | **Done in code** (store v1, WP-004). Open: Chris's real data is still in the artifact; the transfer is a Phase 1 exit step. |
| F-006 | Ukulele plays nylon-guitar recordings | **Phase 3.** |
| F-007 | Banjo plays steel-guitar recordings | **Experiment EXP-005**, then Phase 6. |
| F-008 | Eight-string lows below every recording | **Experiment EXP-004**, then Phase 6. |
| F-009 | No palm mutes in the rhythm guitar | **Done in code** (heavy guitar v1, v2, v3), awaiting Chris's ear again. It was worse than the audit said: see F-027. |
| F-010 | Cold start blocks the main thread 6 to 7 s (4x slowed) | **Mostly done.** Cause was not Jam's weight (see F-019). Now about 2.0 to 3.2 s on the same profile. The audit's "no task over 200 ms" is not met; what is left is one shadow build and software-WebGL noise. See EXP-009. |
| F-011 | The neck is invisible to keyboards and screen readers | **Phase 4.** |
| F-012 | Cascade held together by specificity bumps | **Deferred.** The gates stop growth. Reopen at the next visual redesign, or if the gates block a needed change twice. |
| F-013 | Two review mechanisms | **Phase 4.** |
| F-014 | `gesture` test failed in the audit environment | **Done.** Passes with every recording present (EXP-002, this session). It was the environment. |
| F-015 | Content depth uneven across instruments | **Phase 4** (one slice), rest **Deferred** behind the voices (O-014). |
| F-016 | No Web MIDI | **Phase 5.** |
| F-017 | Desktop Jam leaves half the neck window empty | **Phase 4**, small. |
| F-018 | Visual High is pixel density only | **Experiment EXP-003**, Phase 6. |

### Found since the audit (same numbering, continued)

| ID | Finding | Disposition |
|---|---|---|
| F-019 | On a cold start the lenses' neck was drawn at default zoom and then flown to its fit by the camera spring: 11 redraws, each a full shadow-field rebuild. This, not Jam's modules, was most of F-010. | **Done** (arrive fitted v1; gate: `arrive_fitted`). |
| F-020 | Any zoom glide rebuilds the whole shadow field on every step (300 to 460 ms a step at 4x slowed in software WebGL). Scroll glides do not. | **Experiment EXP-009.** |
| F-021 | The first shadow build measures markers while they are still popping in, so a second full build follows. | **Experiment EXP-009.** |
| F-022 | The test harness turns the lighting governor off and runs WebGL in software. Its timings rank changes; they are not device timings. | **Experiment EXP-001** (real devices). Recorded so nobody quotes the numbers as phone numbers. |
| F-023 | `lenses.js`, `lab.js` and `sliderule.js` load without a content hash in their address. | **Phase 2** (needed before any offline cache). |
| F-024 | `desktop` and `press` each fail one check on GitHub's runner and pass in the session's Chrome. | **Phase 2**, investigate; kept out of the push checks meanwhile, listed in the repo README. |
| F-025 | The slow tier's `marks` entry is given no routes, so it runs and checks nothing. | **Phase 2**, small: give it routes or remove it. |
| F-026 | Cloudflare builds every branch as well as `main`, and every branch build fails (no preview set up). Production deploys from `main` succeed. | **Phase 1, needs Chris**: in the Worker's Settings › Build, turn off builds for non-production branches. Cosmetic until then. |
| F-027 | In the band, a note on a recorded guitar that was released as it started made no sound: the voice faded from zero. Every muted stroke was silence: palm mutes in every metal band, muted strums, the Travis thumb, the whole boogie riff. Measured on production at -300 dB. | **Done** (muted strokes v1; `heavy_guitar` test). Not heard by anyone yet: strokes Chris has never heard are now in every style that writes them. |
| F-028 | The band's guitarist is always a six-string in standard tuning (`STANDARD_TUNING` in the arranger), whatever the style or the player's instrument. Djent and doom cannot go below E. | **Phase 3**, with the low register (EXP-004). |
| F-029 | Guitar-TECHS player 2's direct recordings: 15 to 18 dB less signal over noise than player 1's, mains hum at 60 and 180 Hz, about 12 dB darker on the low strings. | **Rejected** as a second rhythm guitar (ADR-018). Reopen only with a denoiser and a listener. |
| F-030 | Player 1's direct recording is very dark on the wound strings (20 dB and more under the band's electric between 1.25 and 4 kHz). The same recordings are Call and answer's lead. | Rhythm set equalised before the amp (ADR-019). For the lead: **Phase 3**, a candidate cause of "artificial and cheap"; measure before touching. |
| F-031 | The high-gain amp levels every stroke: a strong one leaves it 0.1 dB over a middling one, so a part had no dynamics and a verse was as loud as its chorus. | **Done in code** (heavy guitar v2: the stroke's strength moves its level after the amp), unheard. |
| F-032 | The Metal kit's cymbals are its overhead microphones nearly alone: its crash measured 15 dB hotter against its own kick and snare than the DRSKit kits'. It was levelled by RMS on a groove, which hid it. | **Done in code** (cymbals v1), unheard. The kit could be remixed at the source instead (`make_kit_muldjord.py.txt`) if the lanes are right. |
| F-033 | One capture ("RiffSmith Distorted", gear not stated) is both the crunch and the high-gain amp. Benched 4 Dec against captures of real metal rigs: 10 to 14 dB duller, saturated at any input. v3 voices it toward them. The real rigs' captures (5150, 6505+, 6262, 333, Mark IV and more, some with cabinet) are on GitHub under GPL v3 and load in the vendored engine as they are; a standard-size one costs about 1.7 times the shipped one, so Studio tier first. | **Needs Chris**: lift ADR-006 for amp captures, or not. Clips sent 4 Dec ("current amp retuned" against "real metal amp"). If yes: `rig/` gains the capture with its licence and credit, `VOICES.heavy` names it at `namIn` 0.35, `GTR_BODY` and `GTR_PRE` for it are near empty, the trim is about +5.7 dB (all tried in the session; ADR-030). |

### Found by the product audit of 4 December 2026 (trust slice)

A second audit ("Interval · Product audit", 4 Dec 2026, on release `2026-12-03.kick-lock-1`) reproduced wrong answers
and lost work. Chris asked for them first (4 Dec). Handoff: `handoffs/trust.md`. IDs continue the list above.

| ID | Finding | Disposition |
|---|---|---|
| F-034 | Chord Book: with a capo the page says the shapes sound higher and the sound did not move (capo 2, C shape, sent C E G C E). | **Done in code** (trust v1; `trust` test). Chord Book only: see F-044. |
| F-035 | Practice › Build it: the tonic triad was major or minor by the third alone. C Locrian got C E♭ G; G is not in the scale. | **Done in code** (degrees 1, 3, 5 of the scale on screen; `trust`). |
| F-036 | Lenses "Name or find": the note asked for took its string from one place and its fret from another, so a round could ask for a note outside the key with nowhere to find it (200 of 1,000 seeded rounds in this repo's sweep; the audit's sweep had 272), and an empty answer passed. | **Done in code** (`trust_engine`). |
| F-037 | One string: notes behind a capo and below the banjo's short string were scheduled to sound (190 of 1,368 combinations in this repo's sweep); the short string was called the low G. | **Done in code**: one rule for a playable place, `T.playable` and `T.lowFret` (ADR-032; `trust_engine`). |
| F-038 | The keyboard cursor could stand on the banjo's short string below its fifth fret. | **Done in code** (`trust`). |
| F-039 | Practice: with a capo the whole-neck exercises still stopped at fret 12. | **Done in code**: the range and its words move with the capo (`trust`). |
| F-040 | Lesson B01T (fifth-fret tuning) gave a retuning instruction that is wrong in Drop D. | **Done in content**: the lesson names standard tuning before any peg is turned. A lesson that reads the tuning in hand is Phase 4. |
| F-041 | A beat shown on a coarser grid lost hits (16 to 8: three hits became one), and an edit there saved the thinned copy over the beat as written. | **Done in code** (keep the work v1, ADR-034; `trust`). Grooves stored as events in musical time: **Deferred** until a second grid-loss report, or the sheet work needs it. |
| F-042 | MIDI export wrote the tambourine and the shaker as the kick. | **Done in code** (`trust`). |
| F-043 | Stand: a pin was the same pin at every level of an exercise; two tabs overwrote each other's pins; the Modes setup was outside every backup. | **Done in code** (ADR-035, ADR-036; `trust`, `store`). |
| F-044 | Capo elsewhere: chord charts in Jam and in readings, and the chord drills, are not transposed by a capo. Whether Jam should show capo shapes for a concert-pitch song is a design question. | **Open**, with the sheet (a capo is part of a saved example). |
| F-045 | The microphone credits every place that shares the heard pitch, and can accept the same string for "the same note on another string". | **Phase 5** (listening), first item. |
| F-046 | "What Jam is playing" can hand Practice a different progression; the partner counts four over a 7/8 band. | **Phase 3 or the ledger**, whichever reaches the partner first. Not started here: `partner.js` is being changed on another branch. |
| F-047 | The Library counts opening a lesson as progress. | **Phase 4**, with the one review record. |
| F-048 | Boxes is empty in half-step-down and D standard; the eight-string first lesson shows six strings. | **Phase 4**. |
| F-049 | Practice's pentatonic was the plain major or minor pentatonic whatever the scale: over Locrian, harmonic minor and melodic minor one of its notes was outside the scale on screen. | **Done in code** (Chris, 4 Dec: "go with convention"): fitted to the scale by taking the scale's note on the same letter, and named for the scale when a note moved ("C Locrian pentatonic"); otherwise the plain pentatonic as before (ADR-038; `trust`). |
| F-050 | Settings credits Chordonomicon as MIT; the audit read its publisher's card as CC BY-NC 4.0. | **Open, needs checking against the dataset card** before the next release that touches credits. Interval is not sold; the attribution must still be right. |

### Found on 4 and 5 December 2026 (from Chris's phone, and while fixing those)

| ID | Finding | Disposition |
|---|---|---|
| F-051 | A sounding quiet note changed material: Call and answer redrew it as a chord tone and back; outside Jam the quiet card used the pale third ink (a quiet root's letter was dark red on dark red); the lit layer sent such cards down the dyed-sheet path (flat pink, or every floc showing). | **Done in code** (marks v6, ADR-039; `quiet_light`). Seen by nobody on a phone yet. |
| F-052 | Every strum was six single notes on rotating slots, and a slot is the string a recording comes from: wrong strings, stacked and cut strokes, 6.5 dB under the band; and while the recorded guitar loaded, strums were the modelled string, 13 dB under. | **Done in code** (strum v1, ADR-040; `strum`). Unheard. |
| F-053 | Lesson demos played the instrument in hand whatever the lesson was about; the gallop's pick was a rim and a kick; HV03 strummed once a bar under text that says eighth-note downstrokes. | **Done in code** for the heavy readings (demo voices v1, ADR-041). Unheard. Other readings: audit below (M1). |
| F-054 | 7.7 KB of shader comments shipped in the page; the first-load ceilings had no room left. | **Done** (ADR-045). |
| F-055 | `lit_fidelity_hash` cannot run: a scenario taps a marker index the Neck no longer draws, on the released build too. Lighting changes this session were checked by `quiet_light`, `marker_states`, `even_light`, `press`, `morph` and by eye in the marker lab instead. | **Open**, small: give the scenario a marker that exists. Do it before the next lighting change. |
| F-056 | The readings carry 182 links to 40 outside sites. Links inside the app are checked by tests; the outside ones were not checked this session (the workspace cannot reach them; two were opened by hand and load). | **Open**: `dev/tools/links.py.txt` lists and checks them where there is a network (CI: "Run workflow", tier = links). Run it and fix what it finds. |
| F-057 | The touch guitar loads on the first touch of the page, so a demo started in the first second or two after a cold load starts late (it now waits for the recording instead of playing the model). | **Accepted** for now; revisit with Phase 2's caching. |
| F-059 | The fast tier's `quality` test fails one check on `trust-1` and after: a song saved through the captured amp is 1.8 dB under the engine's own amp (limit 1.5). It was last run before heavy guitar v3, which moved the two amps' trims apart. | **Open**: the fix is a trim (`nam_heavy`), which is a sound change; decide it with the amp clips, do not move the limit. |
| F-058 | Jam's quiet card by night is lighter than every other neck's (its own rule, older than the black-paper one). | **Open, needs Chris's eye**: one line either way. |

### Opportunities

| ID | Opportunity | Disposition |
|---|---|---|
| O-001 | Own origin, git, CI | **Done**, except offline (moved to Phase 2). |
| O-002 | Durable user data | **Done in code**; versioned migrations exist as a chain with nothing in it yet (format 1 is the first). |
| O-003 | Recorded ukulele | **Phase 3.** |
| O-004 | Recorded banjo | **Experiment EXP-005**, then Phase 6. GPL samples stay out (ADR-006). |
| O-005 | Real low register | **Experiment EXP-004**, then Phase 6. |
| O-006 | Heavy rhythm guitar with palm mutes | **Done in code** (heavy guitar v1), awaiting Chris's ear. |
| O-007 | Cold-start cut by deferring Jam modules | **Superseded as a speed fix** (profiling: Jam's block is about 0.6 s of 6.9 s; the real cause was F-019). **Kept as a weight fix, Phase 2**: the first-load byte ceilings were raised twice on 3 Dec (15 KB in all) and this is the cut that pays them back. |
| O-008 | Neck operable by keyboard and screen reader | **Phase 4.** |
| O-009 | One review record | **Phase 4** (its dependency, the store, is in). |
| O-010 | Path-traced PC lighting tier | **Experiment EXP-003**, Phase 6. |
| O-011 | Play your instrument into Interval | **Phase 5**, after EXP-006. |
| O-012 | CSS into layers | **Deferred** (see F-012). |
| O-013 | Teaching slice with a transfer task | **Phase 4.** |
| O-014 | Banjo and ukulele technique depth | **Deferred** until each instrument has its own voice (after Phase 3 for ukulele, Phase 6 for banjo). |
| O-015 | Combined benchmark and real-device matrix | **Phase 2** (EXP-001). |

### Work packages, experiments, decisions

| ID | Was | Now |
|---|---|---|
| WP-001 | Repo and first sync | **Done.** |
| WP-002 | Asset packs, manifest, `ASSET_BASE` | **Deferred.** It existed to escape the old host's ceilings, which are gone. Reopen if a file must exceed 25 MiB, the repo passes about 800 MB, or recordings need to load from somewhere else. |
| WP-003 | CI, deploy, artifact mirror | **Done** for CI and deploy. The mirror is a manual publish from `main` (Phase 1 exit step). |
| WP-004 | Store, backup, persistence | **Done in code.** |
| WP-005 | Defer Jam, idle boot, cold-start gate | **Done, re-scoped** (F-019; gate added; Jam left alone). |
| WP-006 | Measurements | EXP-002 **done**; EXP-001 moves to Phase 2; EXP-008 rides with EXP-004. |
| WP-007 | Ukulele voice | **Phase 3**, after the heavy work. |
| WP-008 | Heavy rhythm guitar | **Done in code** (heavy guitar v1). |
| WP-009, WP-010, WP-011 | Teaching slice; neck access; one review record | **Phase 4.** |
| WP-012 | Note follow and Web MIDI | **Phase 5.** |
| WP-013, WP-014 | Low register; banjo | **Phase 6**, each only if its experiment passes. |
| EXP-001 | Combined workload on real devices | **Phase 2.** Needs Chris's phone. |
| EXP-002 | `gesture` in a full environment | **Done**: passes. |
| EXP-003 | Path-traced tier against today's High | **Phase 6**, three days at most. |
| EXP-004 | Low-register routes, blind | **Phase 6** entry. |
| EXP-005 | CC0 banjo source audition | **Phase 6** entry. |
| EXP-006 | Follow accuracy on recorded DI | **Phase 5** entry. |
| EXP-007 | Artifact frame fetching from the new origin | **Superseded.** The mirror carries its own files; nothing needs to cross origins. |
| EXP-008 | What sounds below the maps | **Open**, ten minutes; first step of EXP-004. |
| EXP-009 | New: on a real phone, time one zoom glide and the first lit build. If a step exceeds two frames, hold the shadow field during the glide and build once on landing; if the pop-in double build is visible, wait for the pop to end. | **Phase 2**, half a day, measurement first. |
| ADR-001 to ADR-008 | See `DECISIONS.md` | All stand; ADR-003 is parked with WP-002. |

## The phases

Effort is in working sessions like this one. Ranges are honest guesses, not promises.

### Phase 1: a home and a safety net (critical path) — in progress

- **Outcome:** Interval lives at its own address, built from git, tested on every push; a player can back up and
  restore everything; the app starts in about half the time.
- **Scope:** WP-001, WP-003, WP-004, WP-005; F-001, F-002, F-005, F-010, F-014, F-019.
- **Boundaries:** no custom domain, no offline, no change to how anything looks or sounds.
- **Left to exit:** (1) Chris confirms the tuner hears a string and Jam's drums play at the new address on his phone
  (F-003); (2) the backup build is mirrored to the artifact and Chris carries his real progress across with Copy
  backup, then paste; (3) once he says the new address is home, the artifact shows a "moved" note and stops being
  updated. Optional: F-026.
- **Release and recovery:** every push to `main` deploys. To undo a release, revert the commit and push; the Worker
  redeploys the previous page. Saved data is never touched by a deploy; a restore keeps a one-step undo.
- **Effort:** 2 sessions; one spent.

### Phase 2: a shell you can trust (foundational)

- **Outcome:** the second visit opens instantly and works without a connection for everything already heard; the app
  can be added to a home screen; numbers in this repo about speed are from real devices.
- **Scope:** F-004, F-023, F-024, F-025, O-007 (as a weight cut), O-015, EXP-001, EXP-009.
- **Approach:** hash every late module's address first (F-023). Then a web app manifest and a service worker that
  caches the page and scripts by hash and recordings as they are first played; never a blanket pre-download of
  250 MiB. A visible "update ready" path, because a stale cached page is worse than no cache. Measure on Chris's
  phone before and after (EXP-001), and settle EXP-009 with those measurements.
- **Entry:** Phase 1 exited (data transferred), so an origin-wide cache cannot strand anything.
- **Acceptance:** airplane-mode reload opens the last view and plays a key already played; a new deploy is picked up
  within one reload and says so; `store`, `arrive_fitted` and the fast tier stay green; device timings recorded in
  `dev/project/MEASURES.md`.
- **Recovery:** the service worker ships with a kill switch (a deploy that unregisters it) tested before it is needed.
- **Effort:** 2 to 3 sessions.

### Phase 3: heavy sound, and a band that plays it (the owner's priority) — in progress

Chris, 3 Dec: "prioritize sound quality/production value, and musical intelligence and behavior, especially when it
comes to the more metal and prog side of things." This phase now runs ahead of Phase 2.

- **Outcome:** a metal or prog band in Jam sounds recorded and plays like players who are listening to each other.
- **Rule for this phase:** nobody in a session can hear. Every sound change ships with a before-and-after clip
  (`dev/tools/listen_ab.py.txt`) and is not called accepted until Chris has listened. Numbers chosen unheard are
  marked so in the code.
- **Steps, in order:**
  1. *Heavy guitar v1* (WP-008, F-009, F-027; **done in code**): power chords and chugs play each string and fret's
     own recording, palm-muted strokes play recorded palm mutes, the two guitars of a double track never share a
     recording, and muted strokes sound at all.
  2. *Kick lock* (**done in code**): Djent, Metal and Stoner Rock keep their chugs on the kick that is actually
     playing, including a groove or a beat the player chose (`kick_lock` test; ADR-024).
  2a. *Chris's first verdict* (3 Dec: bass "pretty sick"; guitars "flimsy ... more oomph/meatiness and better
     dynamics"; cymbals "overbearing"; **released 4 Dec**): heavy guitar v2 (a voicing, dynamics and level
     after the amp) and cymbals v1 (the Metal kit's cymbal lanes down). `heavy_mix` test; ADR-025, ADR-026.
  2b. *Band moments* (Chris, 3 Dec: "unexpected genre specific band moments in jam and call and response -
     breakdowns, etc. Partner should react and play accordingly"; **released 4 Dec**): breakdowns,
     half-time, blasts, gallops, a guitar alone, stop-time, breaks, risers, by band; Jam's own director; the partner
     plays to them. `band_moments` and `partner_moments` tests; ADR-027, ADR-028.
  2c. *Chris's second verdict* (4 Dec: "sounding better, but the guitar still sounds very arcade-y ... replace with
     the best possible open source option"; **released**): heavy guitar v3, tuned on a bench against real metal rigs'
     captures; the captures themselves wait on a licence decision (F-033).
  3. *Riffs, not only roots* (**first part released 4 Dec: riffs v1**, pedal-tone, gallop and walking riffs for nine
     bands, `band_riffs` test, ADR-031; **still to do**: a tremolo line as a part, pinch harmonics, riffs for strummed
     parts, the bass following a riff). As first written: pedal-tone riffs that move through the mode, gallops and tremolo lines as parts of
     their own, chosen by style; pinch harmonics as accents (player 1's are recorded and unused).
  4. *The low register* (F-008, F-028, EXP-004): the band's guitarist takes a tuning from the style or the player's
     instrument (drop D, seven- and eight-string). First find out what sounds below E today and whether the recorded
     low strings retuned down survive the high-gain amp; a listening test decides.
  5. *The lead* (F-030): measure Call and answer's lead against the rhythm set's equalised tone before changing it.
  6. *Ukulele voice* (WP-007, O-003, F-006): unchanged in scope, after the heavy work.
- **Boundaries:** free-to-use recordings only, licences recorded beside the files; no synthesis; arrangements of
  existing songs stay identical unless a step says otherwise (the arranger's hash is the check).
- **Acceptance:** each step's own test; Chris prefers the new clip to the old one; first-load byte ceilings hold or
  are raised once with the reason.
- **Release and recovery:** each step is one revertable commit on `main`. Recordings added are plain files in `inst/`.
- **Effort:** step 1 took one session; steps 2 and 3 about one each; step 4 one to two; the ukulele two to four.

### Phase 4: teaching and access (well supported)

- **Outcome:** one lesson slice ends in a task that proves transfer; the neck can be used from a keyboard and read
  by a screen reader; Practice and the lenses agree on what is due.
- **Scope:** WP-009 (O-013, F-015), WP-010 (O-008, F-011), WP-011 (O-009, F-013), F-017.
- **Entry:** store v1 in production (done) for WP-011.
- **Acceptance:** the neck has a name, one tab stop and spoken notes, checked with a screen reader, not only an
  automated scan; one review record with a migration from the two old ones, tested with isolated data and covered by
  the backup format (format 2, with an upgrade step from 1).
- **Effort:** 3 to 4 sessions.

### Phase 5: listening (experiment first)

- **Outcome:** play a note on a real instrument and Interval follows it; optional MIDI in on a PC.
- **Scope:** EXP-006, then WP-012 (O-011, F-016); depends on F-003 confirmed.
- **Entry:** EXP-006 shows follow accuracy good enough to teach with; otherwise this phase shrinks to MIDI only.
- **Effort:** 2 days of experiment, then 3 to 5 sessions.

### Phase 6: verdicts (experiments decide)

- **Scope:** EXP-004 then WP-013 (low register); EXP-005 then WP-014 (banjo voice, rights cleared); EXP-003 (path-traced
  tier); then O-014 (technique depth) for whichever instruments now have their own voice.
- **Rule:** each experiment has a budget and a written pass mark before it starts; a fail is recorded and closes the
  item until something outside changes.

### The music brain, real instruments, production (adopted 5 Dec 2026; this is Phase 3 from here on)

Sources: "Interval — Next Phase: The Music Brain, Real Instruments, Real Production" (4 Dec) and its critique,
"Interval · The music brain, real instruments and production" (4 Dec), which Chris told a session to incorporate.
Where they disagree the revision wins (ADR-044). Chris's own additions on 4 Dec: strumming audio "a huge priority";
demos on the right instrument and tone; the composer's dynamics used to teach; links kept up to date; the music brain
used by all content.

- **Outcome:** a player chooses a heavy track, finds the hook, joins the band, hears a reply tied to what they played,
  and can repeat the useful passage on the device in their hand.
- **Order (each earns the next):**
  1. *M1, baseline and listening.* Hear what is waiting (`listening/README.md`) before building on it. Preserve the
     director, the tests and the previous mixes as controls. **Done this session:** marks v6, strum v1, demo voices v1
     (Chris's reports of 4 Dec). **Open:** his verdicts; the demo-voice audit of the other 160-odd readings (which
     demos teach a sound the instrument in hand does not make); F-055, F-056.
  2. *M2, one authored song.* The 16-bar piece below, through the ordinary first Jam pass, with a loopable practice
     section, a real ending, a role the player can mute and take over, and a count-in. It is Jam's first composed
     preset and the generator's opponent. Accept: Chris can anticipate the return, enter the gap, and wants another
     pass. If it fails on today's renderer, find the first failing stem or rewrite the part.
  3. *M3, songwriter and partner experiments.* One decision varied at a time against the authored piece (pickup,
     final gate, bass response), then an unfamiliar tempo, tuning and seed, then a contrasting second piece. For the
     partner: keep the band fixed, change one thing in the player's call, and see whether a listener can pair replies
     with calls. Refine, rebuild or replace is chosen from that comparison, not before. F-046 (a 7/8 section from Jam
     into Practice) is probed here, early.
  4. *M4, voice and production repair.* One winning isolated change at a time, heard alone and in the band: a
     qualified low register (D, B, A, F♯ each on its own), a calibrated head capture and one cabinet IR (ADR-042), the
     upright diagnosed from raw recording to mix before anything is replaced. The electric bass Chris liked is the
     control and is left alone.
  5. *M5, device and release.* The chosen piece on his Android phone, a tablet and Windows, with live controls and a
     documented basic voice. Direct rendering if it passes; buffered stems only for a measured deficit (ADR-043).
- **The score the band shares** (smallest thing that can hold M2, survive an edit and give the player and the partner
  the same answer about the next bar): song and pass (tempo and metre map, real harmonic spans, sections, loop and
  ending policy, the player's edits); riff and arrangement (motif, pickup, accents, durations, rests, permitted
  variations; each part doubles, sustains, answers, marks pulse or leaves space); performance (pitch, string and fret,
  articulation, strength, gate, take); result (intended, scheduled, rendered, dropped). Start from what `moments.js`
  and the arranger already read; version it; keep the old arranger as the fallback and "export as written" for old
  songs.
- **Rules for a generated part:** tuning, physical contacts, timing and the player's locks are walls; repetition,
  tension, resolution, density and scale membership are scores. An exact repeat and a rest are valid choices. A kick
  the player wrote stays as written. The critic is judged against a random valid candidate and the authored piece,
  through the same renderer.
- **Boundaries:** free-to-use sound only, each file with its pack record (creator, source, version, licence text,
  what may be done with it); no GPL files shipped while ADR-006 stands; no synthesis; DadaGP and ProgGP stay research
  only; nothing accepted unheard; no first-load ceiling moves.
- **Left alone on purpose:** the electric band bass (liked), the DRSKit kits (passed 1 Dec), Call and answer's clock
  and transport, the arranger for every song without a plan (its hash test stays the proof). What would change that:
  Chris preferring a comparison clip in which one of them is the only thing changed.

#### The first authored piece (M2's brief)

E Phrygian, 4/4, 120 BPM, six-string in standard tuning. Eight eighths grouped 3+3+2: accents on beat 1, the "and" of
2, and beat 4. In the riff grammar of `moments.js` (sixteen steps a bar; `A` an open accent on the root, `P` a
palm-muted root, a digit a step of the mode, `.` a rest; `~`, a hold, is new and M2 adds it):

| Bars | Guitar | Bass and drums | For the player |
|---|---|---|---|
| 1–4, statement | `P.....P.....2~~~` then `A~~~~~~~P.P.P.P.`, twice: two muted E attacks, a ringing F on the last accent, home on the next downbeat | Bass and kick mark the first arrival only; hat keeps eighths | Tap the accents; sing F to E |
| 5–8, development | The same accents; the last attack opens into E5 with the fifth and octave and rings; a guitar rest in bar 6 | Bass holds under the rest; cymbal keeps time; kick on the three accents only | The idea gains weight at the same tempo (a gain rise alone must not pass) |
| 9–12, the player's space | A two-bar call from the band (bars 9–10), then nothing above the low E for bars 11–12 | A countable pulse; a fill that cues bar 13 | Answer with one note and finish unbothered; or mute the guitar and play its part |
| 13–16, return | The opening hook; bar 16 has two endings: back to bar 1 for practice, or a cutoff on beat 1 of a seventeenth bar for the song | Crash on 13; the cutoff together | Recognise the return with the screen down |

Smallest crossed comparison that would change the next step: the same sixteen bars rendered four ways, today's
written part or the authored one, through today's chain or a candidate chain. If the authored part on today's sounds
wins and the candidate chain on today's part does little, the next session writes; if only both together work, they
are validated together.

### Proposed, waiting for the owner: the Stand, the brain, the desk (4 Dec 2026)

Two reviews of the 4 December research package were merged into one plan: "Interval — Merged Plan: The Stand, the
Brain, the Paper" (https://claude.ai/artifact/7aU95t1h7aRAiy6Z1tLZpd). It is a proposal, not this roadmap, until Chris
decides the four things only he can:

1. whether the revised guitar and upright reels sound like musicians (this sets how much of the partner's phrasing
   code survives a rebuild of its planning);
2. whether the Stand becomes the app's home and Jam its playing state, which replaces NAVIGATION.md rule 1 and needs
   its own decision record;
3. whether saturation may mean "sounding now" on a chord card, which amends the one-light rule;
4. what the saved playable example is called (the canon already uses "sheet" for floating panels).

Its order, for when it is adopted: trust and the ledger (the trust slice above is its first half), sound and the band
(this roadmap's Phase 3, extended by an intent layer for the partner), the Stand and the saved example, then offline
(Phase 2), the relit paper surface and teaching on saved examples (Phase 4). Nothing in it is scheduled here yet.

### Not scheduled

- **`chrismitchell.ca` or a subdomain.** Deferred by the owner. When it happens it is its own small migration: a new
  origin starts with empty storage, no microphone permission, no install and no cache, so it needs the backup and
  restore path (in), a redirect or notice at the old address, and a check of each of those four things.
- **CSS layers** (O-012), **asset packs** (WP-002): see the tables above for what reopens them.

## Critical path

Phase 1 exit (data across) → Phase 2 (offline needs a settled origin and hashed modules). Phases 3 and 4 hang off
Phase 1 only; Phase 3 is running first at the owner's request. Phase 5 needs the microphone confirmed. Phase 6 items are independent
of each other.
