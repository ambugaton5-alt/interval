# Phase 3 handoff: heavy sound, and a band that plays it

**Status: interim. Steps 1 and 2 of six are released; nothing in this phase has been heard by anyone.**
Written 3 December 2026 at the end of the phase's first session. Phase 1 is also still open (its handoff, section G).

## A. Identity and exact state

| | |
|---|---|
| Repository | `github.com/ambugaton5-alt/interval` (private), branch `main` |
| Release | `2026-12-03.kick-lock-1`, commit `5f2d2eb` (step 1 alone was `2026-12-03.heavy-guitar-1`, `b84a572`) |
| Production | https://interval.ambugaton5.workers.dev serves it: `/release.json` matches the commit's (label and the page's hash); `/inst/chug.json` is served |
| Mirror | The Claude artifact is still the Phase 1 build (`1796313282-1ec1`). Left behind on purpose: it only needs the backup feature for Chris's data transfer, and then it retires |
| Started from | `914ab27` (end of Phase 1's session) |
| Build | esbuild 0.25.12; `page.py check`, `lenses.py check`, `tools/release.py check` pass |
| Source recordings | Guitar-TECHS (CC BY 4.0) originals are release assets of `ambugaton5-alt/interval-samples`, tag `guitar-techs`; `curl -L https://github.com/ambugaton5-alt/interval-samples/releases/download/guitar-techs/P1_singlenotes.zip` works from a session (`gh release` does not: it needs GraphQL) |

## B. What was built

1. **Muted strokes v1** (F-027; `blocks/08-iv-band-engine.js`, `InstVoice.render`). A recorded voice released as it
   started faded from zero and made no sound. In the band that was every muted stroke on a recorded guitar: all palm
   mutes, muted strums, the Travis thumb, the whole boogie riff. The 2 ms attack now always completes.
2. **Heavy guitar v1** (WP-008, F-009; `inst/chug.*`, `dev/tools/make_chug.py.txt`, `chugZone` and the `chug` branch
   of the pluck handler in `blocks/08`, `fr` on strokes and `ensureChug` in `blocks/09`). Power chords and chugs play
   each string and fret's own recording; a stroke muted 0.7 or more plays a recorded palm mute; the two guitars of a
   double track never share a recording.
3. **Kick lock v1** (`gtr.lock: 'kick'` in `blocks/09`). Djent, Metal and Stoner Rock keep their chugs on the kick that
   is playing when it is not the kick they were written against.
4. **A listening tool** (`dev/tools/listen_ab.py.txt`): the same bars from two builds through the app's own studio
   export, as MP3s, with loudness, peak and width; `--guitar` for the guitars alone.

All four: implemented, committed, tested, deployed. None: heard.

## C. Decisions and what was learned

- ADR-018 to ADR-024 in `DECISIONS.md`.
- **The audit understated F-009.** It said the rhythm guitar had no palm mutes. In fact every muted stroke was
  silence, in every genre, and had been since recorded guitars replaced the string model. No test caught it because
  no test listened for a muted stroke, and no person caught it because the patterns still made rhythmic sense with
  the strokes missing. The "before" clips are what Chris has been hearing: accents only.
- **Loudness cannot be held to the old figure**, because the old figure was the bug. Guitars alone, Thrash is about
  4 dB louder; the whole mix moves 0.2 to 0.6 LU. Chris's ear sets the balance (ADR-023).
- **Player 1's direct recording is dark on the wound strings** (F-030): almost nothing above 2.5 kHz. After the amp
  the rhythm set is still about 3 dB darker above 1 kHz than the old guitar, even equalised. A stronger equaliser
  measured no different after the amp (the capture saturates), so the remaining difference is the guitar, not a knob.
- **Player 2 is unusable for high gain as recorded** (F-029).
- **The band's guitarist is always in standard tuning** (F-028). Nothing below E2 exists for it to play.
- **`buildSong` renders with the band in force, not the song's own.** A tool that renders a template must call
  `applyStyle` and `usePlayers` first, or it measures the wrong band. The first clips made this session were of the
  default band; caught because the captured amp reported itself off.
- **First-load weight was raised twice in one day** (ADR-015, ADR-022: 15 KB). O-007's weight cut is owed.

## D. Integration and compatibility

- **Arrangements:** all 169 library arrangements hash as they did (`band_direct_arrange`: 0 different). The fret on
  a stroke is not part of the hash; the kick lock acts only when the playing kick differs from the written one.
- **Songs a player saved:** unchanged as data. They will *sound* different wherever they have muted strokes, and
  Djent, Metal and Stoner songs with a chosen beat will have their guitar move onto that beat's kick.
- **Saved data:** no new `interval.*` key. `gtr.lock` is on the style, not in saved bands.
- **Loading:** `inst/chug` (3.5 MB download, 16.5 MB decoded) loads behind the electric when the guitar voice is
  crunch or high gain, in both tiers; Play waits for it up to its usual limit. If it cannot be fetched the electric
  plays those strokes (now audibly).
- **Exports:** a saved song includes the set when it was loaded.
- **Credits:** Settings › Credits, `inst/CREDITS-guitars.txt` and the map name Guitar-TECHS for the new use.
- **Call and answer** is untouched: the partner has its own voices and its own copy of these recordings (`inst/lead`).

## E. Verification

| What | Result | Where |
|---|---|---|
| `heavy_guitar` (new) | Pass | Session and CI |
| `kick_lock` (new) | Pass | Session and CI |
| Full fast tier (41 at the time, before `kick_lock` existed) | 41 of 41 | Session, on the heavy guitar build |
| After the kick lock | `kick_lock`, `heavy_guitar`, `budget_bytes`, `smoke` pass; `band_direct_arrange` 169 / 0 | Session; CI ran its quick set green. **The full fast tier was not rerun on the kick-lock build** |
| `budget_bytes` | Failed after heavy guitar (ratchet, +1,666 bytes: introduced), passes with the documented 2 KB raise | Session and CI |
| Muted strokes were silent before | -300 dB for every mute amount on clean, crunch and high gain, measured on the previous build's engine in Node | Session |
| Before and after, whole mix, first 24 s, studio export with the captured amp | Thrash -11.93 → -11.77 LUFS; Djent -11.05 → -10.83; Doom -16.88 → -16.31; peak 0.861 both | Session |
| Guitars alone | Thrash -22.2 → about -18 LUFS; Doom -21.6 → -20.3 | Session |
| Production serves the release | Yes (`/release.json`, `/inst/chug.json`) | WebFetch |
| Slow tier, `lead_guitar`, `partner_*` | Not run (the partner's code was not touched) | — |

Not verified by anyone: how any of it sounds; load time of the new set on a phone; memory on a phone with a heavy
band, a recorded kit and the partner's lead all decoded.

## F. Release and recovery

- Two revertable commits on `main`: `b84a572` (muted strokes and heavy guitar together) and `5f2d2eb` (kick lock).
- **If the new guitar is wrong but the mutes should stay:** make `chugZone` return `null` (one line) rather than
  reverting `b84a572`, which would also bring the silence back. If only the mutes' length is wrong: `CHUG_FADE`.
  If only the tone: `CHUG_TONE_LO` / `CHUG_TONE_HI` and rebuild the set with `make_chug.py.txt`.
- **If muted strokes are unwelcome in some other style:** that style's pattern is the thing to edit, not the engine.

## G. Open work

Needs Chris:

1. Listen to the six clips sent on 3 Dec (Thrash, Djent, Doom; A is before, B is after). Three questions: are the
   chugs too loud or too quiet against the drums; is the guitar too dark; are the chugs tight enough or mushy.
2. Play something that is not metal (a boogie, a fingerpicked pattern, a strummed song with muted strokes) and say
   whether the strokes that are now audible belong.
3. The Phase 1 phone steps (its handoff, section G).

Does not need Chris: steps 3 to 6 of the phase (`ROADMAP.md`), though step 3 is better started after his verdict on
the tone, since riffs will be built on it.

## H. Brief for the next step

Step 3, "riffs, not only roots": today a heavy guitar part is a rhythm on a root power chord. The step adds parts
that move: a pedal-tone riff (muted open low string, accents walking the mode), a gallop and a tremolo line as parts
of their own, chosen by style, and pinch harmonics as accents (player 1's are recorded in
`P1_techniques/audio/directinput/directinput_PinchHarmonics.wav`, unused). Constraints: the arranger's hash for
existing songs must not move unless a style opts in; every new part needs a test that checks the notes are in the
song's mode and on the neck; nothing is accepted unheard. Read `guitarBar` in `blocks/09-iv-band.js` first: parts
are chosen by `style.gtr.part`, patterns by level in `style.strum`.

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
Claude's cloud workspace: use the web fetch tool. Builds need esbuild 0.25.12 (npm install it and set ESBUILD).

First establish the verified starting state: main's head, CI green on it, production serving it, and
`page.py check`, `lenses.py check` and `tools/release.py check` passing.

Then ask me, Chris, only what is not already in the conversation:
  - Did I listen to the Thrash, Djent and Doom before-and-after clips from 3 December? Were the chugs too loud or
    too quiet against the drums, was the guitar too dark, and were the chugs tight or mushy?
  - Did anything outside metal sound wrong now that muted strokes are audible?
  - Have I done the three phone steps in the Phase 1 handoff, section G?
Act on the answers first (the knobs are in phase-3.md, section F). Then continue Phase 3 at step 3 from the
roadmap; if I have closed Phase 1, say so in STATE.md and mark its handoff final.

Rules that hold throughout: work on a branch and merge to main only when CI is green, because a merge is a release;
small reversible steps; edit sources, never built files; list a folder before writing a new file into it; never test
storage, restore or migration against real saved data; do not weaken a check to get a pass; never state a result you
did not observe, and keep implemented, committed, tested, deployed and heard-by-Chris distinct. Nobody in a session
can hear: every sound change ships with a before-and-after clip made by dev/tools/listen_ab.py.txt, and numbers chosen
unheard are marked so in the code. Harness timings are not phone timings. Standing constraints: all sound assets
free to use with their licences recorded, no audio recorded by me, no synthesised instruments except synth, keys and
electronic drums, Interval is not sold, Tess is the content voice, light is physical or it does not exist.

Keep the records current: one roadmap, decisions appended to DECISIONS.md, STATE.md updated when production changes,
and a handoff in dev/project/handoffs/ with sections A to I at the end of each phase or whenever you stop mid-phase
(mark it interim), ending with a prompt like this one. A handoff is a checkpoint, not a stop.

I am usually on my phone: lead with the answer, keep replies short, and tell me plainly when something is unverified.
```
