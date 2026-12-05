# Handoff: the music brain, real instruments, production (Phase 3 from 5 Dec 2026)

**NOT RELEASED (5 Dec 2026, 05:39). Chris heard the three clips and rejected the audio: "even more unrealistic and
extremely robotic ... worse across the board ... Nintendo 64 quality". This branch (`phase-n1-desk-and-marks`) was
never merged; production is still `2026-12-04.trust-1`. Everything below that says "released" or "deployed" about
strum v1 and demo voices v1 is wrong and is left as the record of what was attempted. What went wrong, as far as a
session can tell without ears: the new stroke is level and timing with no player in it. The standard acoustic has
one take for each string, note and dynamic, so naming the strings (correct) made every stroke replay the same six
recordings at the same strengths and spacing; the old rotating slots were wrong but varied. `STRUM_GAIN` pushed that
into the bus compressor. The demos put one mono guitar, one take a position, through the amp capture Chris had
already called arcade-y. The mistake in approach: a second, cruder performer was built beside the band's own
guitarist (the arranger's strum, power and chug parts, which he has passed) instead of having the band play the
demos, which is what "the composer's dynamics" asked for. Marks v6 is separate and unjudged.**

**Status: interim. The plan and its revision are adopted (ADR-044). Milestone 1 is open: three of Chris's reports
from 4 Dec are fixed and released, and nothing in this phase has been heard yet.**
Written 5 December 2026 at the end of the phase's first session. `phase-3.md` stays the record of the heavy-sound
steps before this; `phase-1.md` section G (three phone steps) is still open.

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private), branch `main` |
| Released | `2026-12-05.strum-and-marks-1`, on top of `2026-12-04.trust-1`. `git log -1 -- release.json` finds its commit |
| Production | https://interval.ambugaton5.workers.dev (section E says what was verified) |
| Build | esbuild 0.25.12; `page.py check`, `lenses.py check`, `tools/release.py check` |
| Plan | `ROADMAP.md`, "The music brain, real instruments, production"; ADR-039 to ADR-045 |

## B. What was built

1. **Marks v6** (ADR-039, F-051). A sounding quiet card is lit as what it is, on every neck. `partner.js` (one
   line: a sounding passing note stays quiet), the quiet-card rules in `17-fw-style.css`, `22-fw-spot.css`,
   `46-iv-black-paper.css`, `52-iv-atlas-tokens.css`, and the lit layer in `19-fw-script.js` (`fill0`, `stencil`,
   `u_Sk`). Canon: `design/MARKERS.md`. Tool: `dev/tools/marker_lab.py.txt`.
2. **Strum v1** (ADR-040, F-052). `IntervalBand.strum`, `strumReady`, `strumStop` in `blocks/09-iv-band.js`; the
   engine takes a stroke's level (`e.g`) in `blocks/08-iv-band-engine.js`; callers in `blocks/16-module.js` (`m`),
   `19-fw-script.js` (`Pluck.play`) and `play.js` (`Clock.strum`, `strokeVel`, `upTop`).
3. **Demo voices v1** (ADR-041, F-053). `IntervalBand.demoVoice`, `DEMO_VOL`; `lab.js` (`withVoice`, `tones`, strokes in
   a pulse lab); `play.js` (`demoGuitar`, the `downs` pattern, a lesson's `voice`); `readtools.js`; eleven readings.
4. **Build** (ADR-045). `page.py` strips shader comments; ceilings lowered.
5. **Records and tools.** `listening/README.md` (the queue), `listening/tone3000-request.md` (ADR-042),
   `dev/tools/strum_probe.py.txt`, `demo_probe.py.txt` (the real page, recorded and measured), `links.py.txt`.

## C. Decisions and what was learned

- **Reproduce before changing.** Each of Chris's three reports had a different cause from the obvious one. The pink
  disc was a label-brightness threshold; "weak" strumming was partly the wrong instrument (the modelled string while
  the recording loaded); the gallop's "wrong tone" was a drum.
- **A slot is a string.** `note()` rotates six slots, and the recorded guitars are recorded string by string. Any
  chord sent as single notes comes off the wrong strings. Use `strum` for chords; `note` for single notes.
- **The touch guitar loads on the first touch** (`warmGuitar`). A probe or a test that never touches the page
  measures the modelled string, 6 dB under the recording. `strum_probe` clicks first for that reason.
- **A level before an amp is drive.** `e.g` is ignored for an amplified voice; a demo's amplified guitar is levelled by
  its fader after the amp (`DEMO_VOL`).
- **Rules written for `.udf` or `.iv-jam-neck` do not reach Practice or lesson necks.** There are about forty in
  `17-fw-style.css`. Only the quiet card's were widened; the rest (label size and weight) happen to agree today.
- **Shader text is not minified** by esbuild. `page.py` now strips it. A comment in a shader costs nothing shipped.
- **A hash-only navigation does not reload the page** in a test: wrappers and globals from the last route survive.
- **TONE3000**: each tone carries its creator's licence (T3K, CC BY, CC BY-NC); its API terms bar bundling catalogue
  content without TONE3000's written permission. Read from search results of its API terms and tone policy; the
  general terms page was not opened (it needed Chris's approval while he was away). Not legal advice.

## D. Integration and compatibility

- **Arrangements and saved songs:** untouched. The arranger and `note()` are as they were; `strum` is a new entry.
- **Saved data:** no new `interval.*` key. A lab's chosen tone lives in the lab's in-page memory only.
- **Late files** (`play.js`, `lab.js`, `readtools.js`) guard every new call, so an old cached copy against the new page,
  or the reverse, plays as before (F-023 still stands: they are fetched without a hash).
- **Strum patterns:** Practice's strum list has a tenth choice, All down.
- **Other instruments:** a stroke uses the tuning in hand; a ukulele or banjo chord is assigned to its own strings.
  A demo with a voice is a six-string guitar whatever is in hand. A bass in hand still plays the chord's lowest note.
- **Lighting:** filled cards are lit exactly as before by construction (the three changes apply only to dark cards
  with a label lighter than the card, and to pale cards with a darker rim). Not proven pixel for pixel (F-055).

## E. Verification

| What | Result | Where |
|---|---|---|
| `quiet_light` (new) | Pass; nine of its checks fail on `trust-1` | Session |
| `strum` (new) | Pass | Session |
| `marker_states`, `even_light`, `press`, `morph`, `glow_lint`, `cascade_gate`, `tokens_gate` | Pass | Session |
| `practice_chords`, `reading_tools` (both updated to watch whole strokes) | Pass | Session |
| `budget_bytes` | Pass against the lowered ceilings (Fretboard 2,084,045 of 2,085,000; Library 1,852,495 of 1,853,500; Jam 1,820,470 of 1,821,500) | Session |
| Full fast tier (50 tests) | 49 pass. `quality` fails one check, and fails the same check on `trust-1`: a song saved through the captured amp is 1.8 dB under the engine's own amp, limit 1.5 (F-059; not from this session) | Session |
| `lit_fidelity_hash` against `trust-1` | **Could not run**: its scenario fails on both builds (F-055) | Session |
| Slow tier | Not run | — |
| Strokes on the recorded guitar, 42 of them (A5, D5 downstrokes; Em, G patterns), before → after | A stroke -23.7 → -18.7 dB RMS (the Jam band through the same tap: -17.3); peak 0.40 → 0.64; the same chord's downstrokes spread 4.8 → 1.7 dB | `strum_probe`, headless Chrome |
| The same strokes before the recorded guitar had loaded | -30.3 dB (the modelled string) before; now nothing sounds until the recording is there | `strum_probe` |
| HV04 gallop demo, before → after | A rim and a kick, -13.5 dB, peak 0.86 → palm-muted strokes on the low E through the high-gain amp, -18.9 dB, peak 0.71, accents about 5 dB over the strokes between | `demo_probe` |
| HV02 accents demo | Open strokes about 7 dB over the muted ones; -19.7 dB | `demo_probe` |
| HV03 "Change on beat 1", before → after | One acoustic strum a bar, -32.3 dB over the passage → eighth-note downstrokes on the crunch amp, -20.6 dB | `demo_probe` |
| HV01 "Take the third out", Clean and High gain | Both play; High gain goes through the captured amp (sustained level, where Clean decays) | `demo_probe` |
| CI, production | See `STATE.md`, written after the merge | — |

Not verified by anyone: how any of it sounds or looks on a phone; whether a lit quiet card reads clearly as "sounding"
at arm's length; the Clean / High gain switch's size on a narrow screen; load time of the first driven demo on a phone
(the electric, its palm mutes and the amp capture arrive together, about 3 MB).

## F. Release and recovery

- One merge on `main`; `git revert` of it brings back `trust-1`.
- **If strums are now too loud or too bright:** `STRUM_GAIN` (2.2, about +7 dB; 1 is the old level) in
  `blocks/09-iv-band.js`; `strokeVel` in `play.js` (0.54 to 0.9; the old figures were 0.32 to 0.62).
- **If a driven demo is too loud or quiet:** `DEMO_VOL` (1.45; 0.8 is the band's own fader).
- **If a lesson's guitar is wrong:** its `voice` or `tones` in `dev/content/readings.md`, then rebuild that reading
  (section H has the commands). Remove the key and the demo is the instrument in hand again.
- **If a lit quiet card is too quiet a signal by night:** the honest lever is the lamp (`TR_CUT`, the pool), not the
  card's role. Do not bring back the redraw as a chord tone.
- **If the palm mute is too loose or too tight in a demo:** `mute: 0.88` in `lab.js` (`stroke`); `CHUG_FADE` in the
  engine moves every muted stroke, the band's too.

## G. Open work

Needs Chris:

1. Listen to what is in `listening/README.md` under Waiting, the three new pairs first (strumming, the gallop, HV03).
2. In the app: Call and answer by night (do the lit notes agree now), HV01's Clean / High gain switch, Practice ›
   Strumming.
3. Choose two or three head captures and a cabinet IR on TONE3000 and send `listening/tone3000-request.md`.
4. F-058: should Jam's quiet card by night match the other necks (darker), or the others match Jam?
5. The Phase 1 phone steps (`phase-1.md`, section G).

Does not need Chris: F-055 (repair `lit_fidelity_hash`'s scenario), F-056 (run the link check in CI and fix what it
finds), the demo-voice audit of the other readings, and M2.

## H. Brief for the next step

**M2: the first authored piece** (ROADMAP, "The first authored piece"). In order:

1. Add `~` (hold) to the riff grammar and a way for a riff row to name a ringing power chord (`moments.js`, `riffAt`;
   `guitarBar` in `blocks/09`). Test: `band_riffs` grows a case.
2. A song plan as data in `moments.js` (late, so no ceiling moves): sections with roles and energy, the riff family,
   two endings. The arranger reads it for the first pass (today the director leaves the first pass alone: the plan is
   the first pass). No plan, no change: `band_direct_arrange` must still report 0 different.
3. Bass and kick follow the plan's accents in the statement; the bass holds under the guitar's rest in bar 6.
4. A Jam preset that opens it, with "loop this section" and the ending.
5. Render the crossed comparison (ROADMAP) with `listen_ab.py.txt` and send the pairs.

Content commands used this session (a reading's lab or tool changed):
```
mkdir -p /tmp/ct && for f in dev/content/tools/*.py.txt; do cp "$f" "/tmp/ct/$(basename "${f%.txt}")"; done
sed -i "s|^HERE = .*|HERE = '$PWD/dev/content/tools'|" /tmp/ct/build.py
python3 -I /tmp/ct/build.py dev/content/layers /tmp/out.json HV01 HV04      # the ids you edited
# merge /tmp/out.json's readings into dev/content/layers/content136.json, blocks only, after a block-by-block diff
python3 -I /tmp/ct/compose.py --ship dev/content/layers content.json
python3 -I dev/tools/page.py.txt build
```

## I. Prompt to start the next session

```text
You are continuing work on Interval, Chris's guitar, bass, ukulele and banjo theory and practice web app, as its
lead product engineer and technical steward.

Source of truth: the private GitHub repository ambugaton5-alt/interval, branch main. Add it to the session with
push access, clone it, and read these in order before changing anything:
  1. dev/project/STATE.md
  2. dev/project/ROADMAP.md (the section "The music brain, real instruments, production" is the phase in hand)
  3. dev/project/handoffs/phase-m.md (interim; the newest), then phase-3.md sections F and H, then phase-1.md section G
  4. dev/project/DECISIONS.md (ADR-039 to ADR-045 are this phase's)
  5. dev/project/listening/README.md (what is waiting for my ear)
  6. dev/README.md (how the build is made and the rules for changing it)

Production is https://interval.ambugaton5.workers.dev (Cloudflare Worker, deploys main on every push). Verify a
deploy by fetching /release.json there and comparing it with the repository's. Shell curl to the site is blocked in
Claude's cloud workspace: use the web fetch tool (add a query string: it caches for 15 minutes). Builds need esbuild
0.25.12 (npm install it and set ESBUILD).

First establish the verified starting state: main's head, CI green on it, production serving it, and
`page.py check`, `lenses.py check` and `tools/release.py check` passing. If you are refused push access, stop and
tell me plainly before doing anything else.

Then ask me, Chris, only what is not already in the conversation:
  - The three pairs sent 5 December: is strumming no longer weak, clipped and inconsistent? Does the gallop demo
    sound like a gallop? Is HV03's guitar the right one?
  - In the app by night: do lit notes in Call and answer agree with each other now? Does HV01's Clean / High gain
    switch make the lesson's point?
  - The 4 December clips still waiting (amp 1 against 2, riffs A against B, the cymbals, band moments).
  - Have I chosen captures on TONE3000 and sent the request (dev/project/listening/tone3000-request.md)? Any reply?
  - Jam's quiet card by night is lighter than every other neck's (F-058): which way?
Act on the answers first (the knobs are in phase-m.md section F and phase-3.md section F). Then build M2, the first
authored piece (phase-m.md section H; the score is in the roadmap), and render the crossed comparison for me.

Rules that hold throughout: work on a branch and merge to main only when CI is green, because a merge is a release;
small reversible steps; edit sources, never built files; reproduce a fault before changing anything, and say what
you measured; never test storage, restore or migration against real saved data; do not weaken a check to get a
pass; never state a result you did not observe, and keep implemented, committed, tested, pushed, deployed and
heard-by-Chris distinct. Nobody in a session can hear: every sound change ships with a before-and-after clip
(dev/tools/listen_ab.py.txt for the band; strum_probe.py.txt and demo_probe.py.txt record the real page), a guitar
or amp change is measured on dev/tools/amp_bench first, and numbers chosen unheard are marked so in the code. A
chord is IntervalBand.strum, never a loop of note(). A demo names its guitar (ADR-041). Light is sound, never a
role (ADR-039). Harness timings are not phone timings. Standing constraints: all sound assets free to use with
their licences recorded, no GPL files shipped while ADR-006 stands, no audio recorded by me, no synthesised
instruments except synth, keys and electronic drums, Interval is not sold, Tess is the content voice, light is
physical or it does not exist.

Keep the records current: one roadmap, decisions appended to DECISIONS.md, STATE.md updated when production changes,
the listening queue updated when a clip is sent or heard, and a handoff in dev/project/handoffs/ with sections A to
I whenever you stop (mark it interim), ending with a prompt like this one.

I am usually on my phone: lead with the answer, keep replies short, and tell me plainly when something is unverified.
```
