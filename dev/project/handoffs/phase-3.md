# Phase 3 handoff: heavy sound, and a band that plays it

**Status: interim. Steps 1 and 2 are released. Chris's first verdict (2a) and band moments (2b) are built, tested and
committed on a branch, and are NOT pushed, NOT released: the session that built them was refused permission to push.
Step 3 of the phase is not started.**
Written 3 December 2026 at the end of the phase's second session. Phase 1 is also still open (its handoff, section G).

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private), branch `main` at `0f58897` |
| Released | `2026-12-03.kick-lock-1` (`5f2d2eb`). Production https://interval.ambugaton5.workers.dev serves it (`/release.json` fetched 3 Dec, second session: label and page hash match) |
| Unreleased | Branch `phase-3-mix-and-moments`, built on `0f58897`. It exists **only in the session's workspace** unless section F's bundle or patch was carried out. Its `release.json` is written for `2026-12-03.mix-and-moments-1` |
| Mirror | The Claude artifact is still the Phase 1 build (`1796313282-1ec1`), on purpose |
| Build | esbuild 0.25.12; `page.py check`, `lenses.py check`, `tools/release.py check` pass on the branch |
| CI | Green on `main` (`0f58897`). Never run on the branch (not pushed). The branch adds no CI step yet: add `heavy_mix band_moments partner_moments` to the quick checks in `.github/workflows/ci.yml` when it is pushed (done on the branch) |

## B. What was built this session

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

All three: implemented, committed (locally), tested. None: pushed, deployed, heard.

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
- **Open-source options surveyed** (web search, 3 Dec): NAM captures of metal's own amps exist in the thousands, but
  licences vary by capture and the host cannot be reached from a session; no free, redistributable metal drum MIDI
  set turned up (Groove MIDI, CC BY 4.0, has none). Nothing was adopted. F-033 is the proposal.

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
| CI | **Not run** (branch not pushed) | — |
| Production | **Unchanged**: still `kick-lock-1` | WebFetch |
| Slow tier, `lead_guitar`, `partner_live`, `partner_band_live` | Not run | — |

Not verified by anyone: how any of it sounds; whether a moment in Jam feels like a surprise or an interruption; the
cue's wording on a phone; load time and memory on a phone.

## F. Release and recovery

**To release** (a session with push access; the previous one was refused it by the session's permission classifier):
if the branch is not on GitHub, apply `phase-3-mix-and-moments.bundle` (or the `.patch`) sent to Chris on 3 Dec onto
`0f58897`; push the branch; wait for CI green; merge to `main`; fetch `/release.json` from production and compare.

- One commit on the branch after squashing (or keep the four work-in-progress commits; either way it reverts as one
  merge).
- **If the guitar is now too much:** `GTR_BODY` (each band is one entry), `GTR_DYN` (0 turns dynamics off), and the
  two trims (`heavy`, `nam_heavy`: 2.8 dB over the 30 Nov figures).
- **If the cymbals are still too loud, or now too quiet:** `KIT_LANE_TRIM.metal`.
- **If moments are unwelcome:** `rate` in `moments.js` (0 stops Jam's; Call and answer's come from its own director),
  a weight of 0 in `who` removes one kind for a family or a band, and the player has ⋯ › Band moments.
- **If a figure is wrong:** edit its row in `moments.js`; nothing is built from it.

## G. Open work

Needs Chris:

1. **Let a session push**: the work above is not on GitHub. Either approve push access when a session asks to add the
   repository, or apply the bundle yourself.
2. Listen to the clips sent 3 Dec (second set). Mix: Thrash, Djent, Doom, A before and B after. Are the guitars now
   meaty or too much; do accents read; are the cymbals right, still loud, or gone dull. Moments: the same tracks with a
   breakdown, half-time, a blast, a gallop and a guitar alone laid over bars 5 to 8: do they sound like the band
   meant it.
3. Play Jam for a few minutes past the third chorus and Call and answer on Lively with a metal persona. Is "about one
   chorus in five" the right amount. Does the partner's playing over a breakdown sound like a reaction.
4. F-033: pick a high-gain amp capture he is allowed to ship.
5. The Phase 1 phone steps (its handoff, section G).

Does not need Chris: step 3 of the phase.

## H. Brief for the next step

Step 3, "riffs, not only roots": today a heavy guitar part is a rhythm on a root power chord. The step adds parts
that move: a pedal-tone riff (muted open low string, accents walking the mode), a gallop and a tremolo line as parts
of their own, chosen by style, and pinch harmonics as accents (player 1's are recorded in
`P1_techniques/audio/directinput/directinput_PinchHarmonics.wav`, unused). Constraints: the arranger's hash for
existing songs must not move unless a style opts in; every new part needs a test that checks the notes are in the
song's mode and on the neck; nothing is accepted unheard. Read `guitarBar` in `blocks/09-iv-band.js` first: parts
are chosen by `style.gtr.part`, patterns by level in `style.strum`.
What this session adds to that brief: a moment's figure already overrides a bar's guitar rhythm (`M.g`); a riff that
moves could be carried the same way (a figure with pitches), so a breakdown could have its own riff and a style its
own pedal-tone part from one mechanism. `GTR_DYN` already makes an accent louder than a mute after the amp, so a riff's
accents will read. The gallop figure exists (`moments.js`, `gallop`); as a part of its own it only needs a style to
name it.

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
`page.py check`, `lenses.py check` and `tools/release.py check` passing. Then check whether the branch
phase-3-mix-and-moments is on GitHub. If it is not, the 3 December work (heavy guitar v2, cymbals v1, band moments
v1) exists only as the bundle or patch I was sent: ask me for it, apply it onto 0f58897, push the branch, wait for CI,
and merge. If you are refused push access, stop and tell me plainly before doing anything else.

Then ask me, Chris, only what is not already in the conversation:
  - Did I listen to the second set of clips from 3 December? Guitars: meaty now, or too much; do the accents read?
    Cymbals: right, still loud, or dull? The moments (breakdown, half-time, blast, gallop, guitar alone): do they
    sound like the band meant it?
  - In Jam and in Call and answer, is one moment in about five choruses the right amount? Does the partner sound like
    it is reacting?
  - Have I picked a high-gain amp capture I am allowed to ship (F-033)?
  - Have I done the three phone steps in the Phase 1 handoff, section G?
Act on the answers first (the knobs are in phase-3.md, section F). Then continue Phase 3 at step 3 from the
roadmap; if I have closed Phase 1, say so in STATE.md and mark its handoff final.

Rules that hold throughout: work on a branch and merge to main only when CI is green, because a merge is a release;
small reversible steps; edit sources, never built files; list a folder before writing a new file into it; never test
storage, restore or migration against real saved data; do not weaken a check to get a pass; never state a result you
did not observe, and keep implemented, committed, tested, pushed, deployed and heard-by-Chris distinct. Nobody in a
session can hear: every sound change ships with a before-and-after clip made by dev/tools/listen_ab.py.txt
(--solo=<player> for one player alone, --moment=<kind> for a band moment), and numbers chosen unheard are marked so
in the code. Harness timings are not phone timings. Standing constraints: all sound assets free to use with their
licences recorded, no audio recorded by me, no synthesised instruments except synth, keys and electronic drums,
Interval is not sold, Tess is the content voice, light is physical or it does not exist.

Keep the records current: one roadmap, decisions appended to DECISIONS.md, STATE.md updated when production changes,
and a handoff in dev/project/handoffs/ with sections A to I at the end of each phase or whenever you stop mid-phase
(mark it interim), ending with a prompt like this one. A handoff is a checkpoint, not a stop.

I am usually on my phone: lead with the answer, keep replies short, and tell me plainly when something is unverified.
```
