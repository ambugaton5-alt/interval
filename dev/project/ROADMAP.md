# Interval: the roadmap

The one living plan. It replaces the milestone list in the 3 December 2026 audit; the audit's findings and IDs are
kept (register: `audit/audit-register-2026-12-03.json`). Change this file when the plan changes; do not start a
second one. Last updated: 3 December 2026, end of Phase 1's first session.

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
| F-009 | No palm mutes in the rhythm guitar | **Phase 3.** |
| F-010 | Cold start blocks the main thread 6 to 7 s (4x slowed) | **Mostly done.** Cause was not Jam's weight (see F-019). Now about 2.0 to 3.2 s on the same profile. The audit's "no task over 200 ms" is not met; what is left is one shadow build and software-WebGL noise. See EXP-009. |
| F-011 | The neck is invisible to keyboards and screen readers | **Phase 4.** |
| F-012 | Cascade held together by specificity bumps | **Deferred.** The gates stop growth. Reopen at the next visual redesign, or if the gates block a needed change twice. |
| F-013 | Two review mechanisms | **Phase 4.** |
| F-014 | `gesture` test failed in the audit environment | **Done.** Passes with every recording present (EXP-002, this session). It was the environment. |
| F-015 | Content depth uneven across instruments | **Phase 4** (one slice), rest **Deferred** behind the voices (O-014). |
| F-016 | No Web MIDI | **Phase 5.** |
| F-017 | Desktop Jam leaves half the neck window empty | **Phase 4**, small. |
| F-018 | Visual High is pixel density only | **Experiment EXP-003**, Phase 6. |

### Found this session (same numbering, continued)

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

### Opportunities

| ID | Opportunity | Disposition |
|---|---|---|
| O-001 | Own origin, git, CI | **Done**, except offline (moved to Phase 2). |
| O-002 | Durable user data | **Done in code**; versioned migrations exist as a chain with nothing in it yet (format 1 is the first). |
| O-003 | Recorded ukulele | **Phase 3.** |
| O-004 | Recorded banjo | **Experiment EXP-005**, then Phase 6. GPL samples stay out (ADR-006). |
| O-005 | Real low register | **Experiment EXP-004**, then Phase 6. |
| O-006 | Heavy rhythm guitar with palm mutes | **Phase 3.** |
| O-007 | Cold-start cut by deferring Jam modules | **Superseded.** Profiling showed Jam's block costs about 0.6 s of 6.9 s, most of it sample conversion that already yields. The real cause is F-019, fixed. Deferring Jam is no longer on the plan; reopen only if a device profile says otherwise. |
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
| WP-007, WP-008 | Ukulele; heavy rhythm | **Phase 3.** |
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
- **Scope:** F-004, F-023, F-024, F-025, O-015, EXP-001, EXP-009.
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

### Phase 3: each instrument sounds like itself, part one (well supported)

- **Outcome:** the ukulele is a recorded ukulele, string by string in its real order; heavy rhythm guitar has
  recorded palm mutes.
- **Scope:** WP-007 (O-003, F-006), WP-008 (O-006, F-009).
- **Boundaries:** free-to-use recordings only, licences recorded beside the files; no synthesis; banjo waits.
- **Entry:** none beyond Phase 1; independent of Phase 2 and can run before it if Chris prefers sound first.
- **Acceptance:** `singleVoice()` no longer maps ukulele to nylon guitar; a blind A/B by Chris prefers the new voice;
  byte ceilings hold for first load (voices load on demand); credits updated.
- **Effort:** 2 to 4 sessions, mostly finding and preparing recordings.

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

### Not scheduled

- **`chrismitchell.ca` or a subdomain.** Deferred by the owner. When it happens it is its own small migration: a new
  origin starts with empty storage, no microphone permission, no install and no cache, so it needs the backup and
  restore path (in), a redirect or notice at the old address, and a check of each of those four things.
- **CSS layers** (O-012), **asset packs** (WP-002): see the tables above for what reopens them.

## Critical path

Phase 1 exit (data across) → Phase 2 (offline needs a settled origin and hashed modules). Phases 3 and 4 hang off
Phase 1 only and can be taken in either order. Phase 5 needs the microphone confirmed. Phase 6 items are independent
of each other.
