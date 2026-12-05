# Phase 3 handoff: heavy sound, and a band that plays it

**Status: interim. Steps 1, 2, 2a (Chris's first verdict), 2b (band moments), 2c (his second verdict: heavy guitar
v3) and the first part of step 3 (riffs v1) are released. One decision is waiting on Chris: a real metal amp's
capture (F-033).**
Written 4 December 2026 at the end of the phase's third session. Phase 1 is also still open (its handoff, section G).

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private), branch `main` |
| Released | `2026-12-04.riffs-2` (riffs v1, and the late file fetched by version), on top of `2026-12-04.guitar-and-moments-1` (heavy guitar v2 and v3, cymbals v1, band moments v1). `git log -1 -- release.json` finds its commit. Production https://interval.ambugaton5.workers.dev serves it (section E) |
| Mirror | The Claude artifact is still the Phase 1 build (`1796313282-1ec1`), on purpose |
| Build | esbuild 0.25.12; `page.py check`, `lenses.py check`, `tools/release.py check` pass on the branch |
| CI | Green on the release commit (section E) |

## B. What was built in the second and third sessions

1. **Heavy guitar v2** (`blocks/08-iv-band-engine.js`: `GTR_BODY`, `GTR_DYN`, `guitarOut`, the `heavy` trims). After
   the amp, high-gain voice only, captured and modelled amp alike: a voicing (120 Hz, 800 Hz, a 4 kHz shelf), the
   stroke's written strength as level (the amp flattened every stroke to within 0.1 dB), and 2.8 dB more level.
2. **Cymbals v1** (`KIT_LANE_TRIM`): the Metal kit's hats, ride, bell and crashes down 1.5 to 9 dB. No other kit.
3. **Band moments v1** (`moments.js`, `blocks/09`, `blocks/16-module.js`, `partner.js`): breakdowns, half-time,
   blasts, gallops, double time, risers, a player alone, stop-time, solo breaks, drums alone, a lift, a drop; chosen by
   band, tempo and metre. Jam has its own director, a one-line cue and a switch (⋯ › Band moments). Call and answer's
   director asks for the same figures and the partner plays to them.
4. **Tools**: `listen_ab.py.txt --solo=<player>` (any one player alone, kept as WAV), `--moment=<kind>` (a moment laid
   over bars 5 to 8), `--seconds=N`.

5. **Heavy guitar v3** (third session; `GTR_BODY`, `GTR_PRE`, `GTR_HARD`): the shipped amp capture voiced two thirds
   of the way to two real metal rigs' balance, lows cut ahead of the amp, a high-gain double track panned hard.
6. **The amp bench** (`dev/tools/amp_bench/`): a track's guitars through any capture in Node, in seconds, measured.
7. **Riffs v1** (third session; `moments.js` `riffs` and `riffAt`, three lines in `guitarBar`): nine heavy bands can
   play a section as a riff: accents walk the song's mode above each chord's root, every bar starts on its root.

Implemented, committed, tested, pushed, deployed. Heard: v2 only, from clips ("sounding better, but the guitar still
sounds very arcade-y"). v3, the cymbals as deployed, every band moment and every riff: unheard.

## C. Decisions and what was learned

- ADR-025 to ADR-029 in `DECISIONS.md`. F-031 to F-033 in `ROADMAP.md`.
- **The guitars were quiet, scooped and flat, in that order of certainty.** Alone, after the amp: 6 dB under the drums,
  the 640 to 1250 Hz octave 12 dB under the low mids, and no dynamics at all. "Flimsy" is all three.
- **The cymbals were one kit.** The Metal kit (MuldjordKit, the three clips' kit) mixes its cymbals from the overheads
  nearly alone and was levelled by RMS on a groove, which a loud crash helps it pass. Its crash was 15 dB hotter
  against its own kick and snare than the DRSKit kits', which Chris had passed on 1 Dec. No other kit was changed. If
  he meant other kits too, `KIT_LANE_TRIM` takes a row per kit.
- **With the cymbals down the mix has less top.** They were most of it: the guitars are 25 dB down above 5 kHz (the
  capture's cabinet and player 1's dark direct signal, F-030). A 2 dB shelf at 4 kHz on the guitars takes a little of
  it back. If Chris now finds the mixes dull, the honest fix is a brighter amp capture (F-033), not more shelf.
- **A stem through the master is not the stem in the mix.** `--solo` renders through the bus compressor and limiter;
  drums alone reach the limiter. The figures rank changes; they are not the balance inside the mix.
- **A director bar that exists owns its bar's fills and crashes.** Jam's director returns `null` for untouched bars and
  no plan at all for an untouched pass, which is why every such pass hashes as it did.
- **`sec.mute` is `{}` on a plain section**, which is truthy: test it with `Object.values(...).some(Boolean)`.
- **The partner's planner has many paths** (quoted licks, your rhythm, developments). A density multiplier alone did
  not show in the notes; the reaction is enforced at the end (`bandFit`), where every path arrives.
- **"Arcade-y" was the amp, not the recordings.** Karoryfer's free guitars (CC0) are no brighter on the low strings
  than the recordings in use and have no palm mutes. The shipped capture, benched against two real metal rigs, is 10
  to 14 dB duller where a metal guitar lives and saturated at any input (`namIn` is not a gain control for it).
- **The pan law leaks.** `sqrt(0.5 * (1 -+ p))` at 0.8 leaves a source 9.5 dB down in the other speaker. A double
  track at 0.8 is two guitars in both speakers.
- **Real metal amp captures exist and load as they are**, under GPL v3 (github.com/pelennor2170/NAM_models). ADR-006
  keeps them out until Chris says otherwise (F-033, ADR-030). TONE3000's own licence forbids republishing a file.
- **The late file has no hash in its name** (F-023), so when the page starts asking `moments.js` for something new
  (as riffs v1 did: `strokes`, `riffAt`), bump the `?v=` in `ensureTurns` and guard the call. Done once, the commit
  after `riffs-1`.
- **A force push is refused** in a session (and is never needed: commit on top of what was pushed).
- **Push access is given per session and can be refused at first**: the second session was refused; the third was
  allowed once Chris had said "push" in the conversation.

## D. Integration and compatibility

- **Arrangements:** with no plan, all 169 library arrangements hash as they did (`band_direct_arrange`: 0 different;
  `band_moments` checks an untouched pass too). The first two choruses of a loop and the first pass of a song are
  never touched.
- **Songs a player saved:** unchanged as data. On a high-gain guitar they will sound louder and fuller, with accents;
  on the Metal kit the cymbals are lower. From the third chorus of a loop (or the second pass of a song) the band may
  play a moment unless ⋯ › Band moments is off.
- **Saved data:** no new `interval.*` key. `moments: 'off'` lives in the band's own settings (`interval.band.v1`),
  which the backup already carries.
- **Loading:** `moments.js` (15 KB) arrives with `turns.json` at the first play; without it the band plays as written
  and Call and answer's director asks for no figure.
- **Exports:** a saved or exported song is rendered as written (no moments).
- **Tiers:** the guitar change is after the amp on both the captured and the modelled amp, so Light, Standard and
  Studio move together.
- **Call and answer:** `steady` still does nothing special. A metal persona's special chorus is now usually a figure.

## E. Verification

| What | Result | Where |
|---|---|---|
| `heavy_mix` (new) | Pass | Session |
| `band_moments` (new) | Pass | Session |
| `partner_moments` (new) | Pass | Session |
| `heavy_guitar`, `kick_lock`, `kits_level`, `band_director` | Pass | Session |
| `band_direct_arrange` | 169 compared, 0 different | Session |
| `budget_bytes` | Failed (+4,061 bytes: introduced), passes with the documented 4 KB raise | Session |
| Full fast tier on the branch (46 tests) | 44 passed first time. `gesture` (a timing test) failed its three attempts and `real_phrases` failed its live check in the full run; both passed run on their own straight after, and both pass on the released build in the same session. Two cores, tests one after another | Session |
| Jam live, headless Chrome, Jam's own Play key, moment rate forced to 1 | Stop-time at 13 s, a solo break at 52 s, each with its line on screen; no page errors | Session |
| Guitars alone (RMS), before → after | Thrash -21.4 → -17.6 dB; Djent -22.5 → -19.3; Doom -23.7 → -18.8 | Session |
| Thrash drums alone, cymbal octaves against the kick's octave | 2.5 to 5 kHz -6.8 → -11.7 dB; 5 to 10 kHz -8.0 → -13.4 (the Alt Rock track on its kit: -14.2, -15.4) | Session |
| Whole mix, first 24 s, studio export, captured amp | Thrash -11.67 → -12.24 LUFS; Djent -10.83 → -12.92; Doom -16.11 → -14.27; peak 0.861 both | Session |
| A moment in a rendered clip | Thrash with "alone" over bars 5 and 6: cymbal band -33 → -48 dB and kick band -17 → -24 dB in bar 5, back by bar 7 | Session |
| CI | Green on the branch and on `main` for `guitar-and-moments-1` (`b5d0b14`); green on the branch for `riffs-1` (`206aac0`) before its merge, and for the commit after it (the late file's address, below) | GitHub |
| Production | Served `guitar-and-moments-1` after its merge (`/release.json` label and page hash; `/moments.js` served); served `riffs-1` after its merge (label and page hash; `/moments.js` has `riffAt` and the Thrash riffs) | WebFetch |
| `band_riffs` (new) | Pass: 10,800 bars, five modes, 47% with a riff, none at low energy | Session and CI |
| Full fast tier | **Not rerun after heavy guitar v3 or riffs v1.** Last full run was on the v2 build (below). Since then: CI's quick set and the band tests, each time | Session |
| Heavy guitar v3 on the bench, Thrash guitars alone, before → after (a real 6262 rig) | 2.5 to 5 kHz -9.6 → -3.8 dB (0.0) against the low mids; 5 to 10 kHz -22.1 → -11.1 (-9.1); left against right 0.64 → 0.09 (0.0); crest 9.0 → 9.6 dB (10.7) | Session |
| Whole mix with v3, first 24 s | Thrash -12.49 LUFS, Djent -13.28 (with the real rig in its place: -12.62, -13.42) | Session |
| Slow tier, `lead_guitar`, `partner_live`, `partner_band_live` | Not run | — |

Not verified by anyone: how any of it sounds; whether a moment in Jam feels like a surprise or an interruption; the
cue's wording on a phone; load time and memory on a phone.

## F. Release and recovery

- One merge on `main` carries all of it; `git revert` of that merge brings back `kick-lock-1`.
- **If the guitar is now too bright, too thin or too much:** `GTR_BODY` (each band is one entry; the 3.6 kHz shelf is
  the big one), `GTR_PRE` (`{}` sends the amp the full signal again), `GTR_HARD` (0 puts the pair back at 0.8),
  `GTR_DYN` (0 turns dynamics off), and the two trims (`heavy`, `nam_heavy`: 3.4 dB over the 30 Nov figures).
- **If Chris says yes to a real metal amp (F-033):** copy the capture into `rig/` with its licence text and a line in
  `rig/CREDITS.txt` and `PROVENANCE.json`; `VOICES.heavy` in `blocks/14-fw-amp.js` names it at `namIn` 0.35;
  `GTR_BODY.heavy` becomes `[]` and `GTR_PRE` `{}` when that capture is in use (they were tuned for the old one), and
  `nam_heavy` about +0.5 dB. It was tried exactly so in the session (the "real metal amp" clips). It is a
  standard-size capture, about 1.7 times the work of the shipped one: Studio tier first; Standard needs a look.
- **If the cymbals are still too loud, or now too quiet:** `KIT_LANE_TRIM.metal`.
- **If moments are unwelcome:** `rate` in `moments.js` (0 stops Jam's; Call and answer's come from its own director),
  a weight of 0 in `who` removes one kind for a family or a band, and the player has ⋯ › Band moments.
- **If a figure is wrong:** edit its row in `moments.js`; nothing is built from it.

## G. Open work

Needs Chris:

1. Listen to the four clips sent 4 Dec: Thrash and Djent, each "1 current amp retuned" (released) and "2 real metal
   amp". Is 1 past arcade-y. Is 2 better enough to ship a GPL v3 capture (F-033).
2. Play Jam for a few minutes past the third chorus, and Call and answer on Lively with a metal persona. Is one
   moment in about five choruses the right amount. Does the partner's playing over a breakdown sound like a reaction.
   Are the cymbals right now.
3. Listen to the six riff clips sent 4 Dec (Thrash, Djent, Classic Metal; A roots only, B with riffs). Do the riffs
   sound like riffs. Too busy, too plain, wrong notes for the style.
4. The Phase 1 phone steps (its handoff, section G).

Does not need Chris: the rest of step 3 (section H), though the tremolo line and pinch harmonics are better
started after his ear on riffs v1.

## H. Brief for the next step

Step 3, second part. Riffs v1 gave nine bands riffs built from the mode. Still to do, in the order that seems right:

1. **Act on Chris's ear first**: the riff clips sent 4 Dec (Thrash, Djent, Classic Metal; A roots only, B with riffs)
   and the amp decision (F-033). A riff he dislikes is a row to edit in `moments.js`; `riffRate` 0 turns them all off.
2. **A tremolo line as a part of its own** (Death Metal, Black Metal): sixteenth notes on one string moving through
   the mode, a bar or half a bar to a note. Black Metal's guitar is a strummed part, so this needs `riffAt` to answer
   for `strum` too, or a new part name. The partner already tremolo-picks over a blast (`bandFit`).
3. **Pinch harmonics as accents**: player 1's are in `P1_techniques/audio/directinput/directinput_PinchHarmonics.wav`
   (Guitar-TECHS, CC BY 4.0, in the relay repository's release). They need cutting into a small set
   (`make_chug.py.txt` is the model), a zone kind in `chugZone`, and a stroke character in the riff grammar.
4. **The bass following a riff's accents** (today it keeps its own line on the root).
Constraints as before: a band without a row does not move; every new part has a test that its notes are in the mode
and on the neck; nothing is accepted unheard; no first-load ceiling moves (put late logic in `moments.js`).

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app, as its
lead product engineer and technical steward.

Source of truth: the private GitHub repository ambugaton5-alt/interval, branch main. Add it to the session with
push access, clone it, and read these in order before changing anything:
  1. dev/project/STATE.md
  2. dev/project/ROADMAP.md
  3. dev/project/handoffs/phase-3.md (interim; the newest), then phase-1.md section G
  4. dev/project/DECISIONS.md
  5. dev/README.md (how the build is made and the rules for changing it)

Production is https://interval.ambugaton5.workers.dev (Cloudflare Worker, deploys main on every push). Verify a
deploy by fetching /release.json there and comparing it with the repository's. Shell curl to the site is blocked in
Claude's cloud workspace: use the web fetch tool (add a query string: it caches for 15 minutes). Builds need esbuild
0.25.12 (npm install it and set ESBUILD).

First establish the verified starting state: main's head, CI green on it, production serving it, and
`page.py check`, `lenses.py check` and `tools/release.py check` passing. If you are refused push access, stop and
tell me plainly before doing anything else.

Then ask me, Chris, only what is not already in the conversation:
  - The 4 December clips: is "1 current amp retuned" past arcade-y? Is "2 real metal amp" better enough that I want a
    GPL v3 amp capture shipped (F-033 in the roadmap; the steps are in phase-3.md, section F)?
  - The riff clips (A roots only, B with riffs): do they sound like riffs? Too busy, too plain, wrong for a style?
  - In Jam and in Call and answer, is one moment in about five choruses the right amount? Does the partner sound like
    it is reacting? Are the cymbals right?
  - Have I done the three phone steps in the Phase 1 handoff, section G?
Act on the answers first (the knobs are in phase-3.md, section F). Then continue Phase 3 at the second part of
step 3 (phase-3.md, section H); if I have closed Phase 1, say so in STATE.md and mark its handoff final.

Rules that hold throughout: work on a branch and merge to main only when CI is green, because a merge is a release;
small reversible steps; edit sources, never built files; list a folder before writing a new file into it; never test
storage, restore or migration against real saved data; do not weaken a check to get a pass; never state a result you
did not observe, and keep implemented, committed, tested, pushed, deployed and heard-by-Chris distinct. Nobody in a
session can hear: every sound change ships with a before-and-after clip made by dev/tools/listen_ab.py.txt
(--solo=<player> for one player alone, --moment=<kind> for a band moment), a guitar or amp change is measured on
dev/tools/amp_bench first, and numbers chosen unheard are marked so in the code. Harness timings are not phone timings. Standing constraints: all sound assets free to use with their
licences recorded, no audio recorded by me, no synthesised instruments except synth, keys and electronic drums,
Interval is not sold, Tess is the content voice, light is physical or it does not exist.

Keep the records current: one roadmap, decisions appended to DECISIONS.md, STATE.md updated when production changes,
and a handoff in dev/project/handoffs/ with sections A to I at the end of each phase or whenever you stop mid-phase
(mark it interim), ending with a prompt like this one. A handoff is a checkpoint, not a stop.

I am usually on my phone: lead with the answer, keep replies short, and tell me plainly when something is unverified.
```
