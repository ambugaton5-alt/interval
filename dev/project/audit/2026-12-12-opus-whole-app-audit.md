# Interval · whole-app code and experience audit

12 December 2026, 22:40 onward · Opus · `integration/dec11` at `bc21e71` with the shared uncommitted tree · Chris asked for a thorough audit of code and experience, fixing glitches, inefficiencies, old code, mistakes, inconsistencies and redundancies.

## How it was checked

- Five independent read-only code reviews: (1) shell, storage and offline; (2) Practice, lenses, play, Chord book and Circle; (3) audio, band, partner and tuner; (4) fretboard, Jam, rendering and gestures; (5) CSS, page template, builder and repository. Every finding was checked in the source before it was fixed or listed here.
- A headless Chrome walk of every place and sub-route at 412 × 749 and 1366 × 768, by day and night (124 views): page errors, failed requests, suspect text, unlabeled controls, overflow, and listener and node growth across repeated visits. Scripts in [claude-dec12/whole/](claude-dec12/whole/) (`walk.mjs`, `probe-leak.mjs`, `probe-listeners.mjs`, `probe-retain.mjs`, `probe-unl.mjs`), results in `whole/run1/` (before) and `whole/run2/` (after, on the disposable build).
- A scan of every built content file and UI string for the voice rules.
- After the fixes, the same walk on a disposable build (`whole/run2/`): 124 views, no page errors, no failed requests; the only differences from run 1 are the three fixed strings. `build_node.mjs build` and `check` PASS there, and `run.mjs --browser` passes 6 / 6, as do smoke, runtime safety, harmony cues and truth, corpus preservation, the bar guard and the live library.
- Fixes were verified in a disposable copy of the tree with its own build, never by regenerating this folder (Astra’s open pass holds shared generation).

**Before any fix:** no page errors or failed requests in any view; content corpus clean of banned words (two section anchors use “practise”, left alone so links keep working). The walk found one real leak (below). The “unlabeled” controls it reported are items of closed menus, a false positive of the probe.

## Fixed in this pass (sources only; the next shared build carries them)

### Music theory and grading

| Fix | File |
| --- | --- |
| The music brain read `m`, `m7` and `m9` chords as major: Dm7 → G7 → Cmaj7 gave the guide tones F♯/C. Now F/C, B/F, E/B. | `music-brain.js` |
| The voice-leading lens sent every non-V chord to the brain as `maj7` (it compared an object with a string), so later renders showed wrong guide tones. | `dev/src/lenses/engine/lenses.js` |
| Minor cadence captions read “Bø7 → NaN7 → Am7”. | same |
| Target the Chord: one chord tone in bar 1 and Stop counted as 1/1, a full pass that completed Today’s row and the course step. An early stop is now scored out of the whole task. | `dev/src/lenses/src/practice.js` |
| Its jam listeners and step timer survived a change of help level, so the next jam was judged twice; a microphone the Wait jam turned on stayed live after the round. | same |
| Keep the time without a microphone (the player judges each beat) was recorded as verified. Now self-judged. | `play.js` |
| The one-minute Note Finder and one-minute changes could never complete their course step (count drills recorded with no total). Now recorded as exposure. | `practice.js`, `play.js` |
| The minute clock never said “a new best” (it compared with the best it had just written), and its untimed Wait session wrote a ratio into a count. | `practice.js` |
| Hear-interval answered by playing could ask for a note the instrument does not have (below C4 on a high-G ukulele, above the neck on bass). It now moves to the nearest playable start; guitar rounds are unchanged. | `practice.js` |
| Minor-key change questions after the first were spelled from major keys (“D♭ minor”, “A♭m”). Now C♯ minor, G♯ minor and so on. | `practice.js` |
| Note names put C♭ and B♯ in the wrong octave (MIDI 59 in G♭ read “C♭3”). | `practice.js` |
| Circle recall said “the 1 new sharp note” when the change was a natural (F → C), named E♯ as F and G♭ as F♯, and ended an error with an exclamation mark. Each step now names the note as its key writes it (checked on all twelve steps). | `dev/src/fretboard/circle.js` |

### Glitches, leaks and robustness

| Fix | File |
| --- | --- |
| **Leak:** every drill visit left one whole neck behind (about 44 listeners and 400 nodes each, for good). Leaving a drill set `S.board = null` without destroying it, and a new stage replaced its neck the same way. Practice now destroys a neck it lets go of (`stopEngine` and eight board sites). The other half is Astra’s (request 1); with both, listener growth per visit is zero. | `practice.js` |
| Tone Rack could freeze the page if `rig/rigs.json` failed to load (a promise loop that never yields), and never retried. Now it says so and offers Try again. | `dev/src/band/rig-ui.js`, `dev/src/page/blocks/14-fw-amp.js` |
| Stopping Call and answer while it was still loading left the band routed through the partner’s limiter for the rest of the visit. | `partner.js` |
| A partner voice still loading was handed to a second start as if ready, so that run stayed silent. | `partner.js` |
| Raw error text (“audio 404”, “map 503”) reached the partner’s status line. Now a plain sentence; the detail goes to the console. | `partner.js` |
| The listen microphone went live even if it was stopped during the permission prompt. | `listen-worklet.js` |
| Practice’s Listen made a new AudioContext on each Tap / Play switch when the band had none, and never closed it. | `practice.js` |
| Pulse: Start, Stop, Start inside the audio wake-up could let the first press stop the third. | `pulse.js` |
| One failed fetch of `terms.json` disabled term cards until a full reload, though the page said “open this page again”. | `dev/src/terms/terms.js`, `dev/src/page/blocks/63-iv-terms-hook.js` |
| Library search ran the term search once per keystroke; now once after typing pauses. | `63-iv-terms-hook.js` |
| Undo on a key receipt undid the last shared change, which could be a metronome nudge. It now restores the key it replaced. | `dev/src/page/module/02-context-audio.js`, `06-fretboard-place.js` |
| A reading’s practice card and the Stand read the practice record raw, skipping its level migration (wrong level shown for a returning player). | `readtools.js`, `dev/src/stand/stand.js` |
| Lens rounds wrote every result to `interval.practice.v1`, which nothing reads. Write removed. | `dev/src/lenses/src/practice.js` |
| The Calliper on the Fretboard: each measuring tap sounded twice and Shift / Alt-drag also panned, because `gesture.js` ran first. Touch-hold could not measure two strings at one fret. | `dev/src/interaction/gesture.js`, `dev/src/fretboard/fb-calliper.js` |
| **Offline:** right after a deploy the old service worker answered the new page with old files (it ignored `?v=`), so new code ran on old modules and data until the next reload. A cached file that is not the version asked for now goes to the network (offline it still serves the old copy). The offline page fallback never tried its second key. | `dev/src/pwa/sw.js` |
| The welcome tour dropped focus on `<body>` when it closed. | `dev/src/tour/tour.js` |
| The dock’s beat meter said “Change tempo” where it cannot. | `dev/src/page/blocks/13-iv-dockmeter.js` |
| The Stand’s cue box removed its focus ring. | `dev/src/stand/stand.css` |
| The tuner told anyone in a framed page that Interval was “running inside Claude”. | `dev/src/tuner/sheet.js` |

### Words (voice canon)

“Practise” → “practice” in four interface strings, “I’ve practised this change” → “practiced”, “unlock movable triads” → “learn”, “3-String Triad Unlock” → “3-String Triads That Move”, “the same journey” → “the same route”. Files: `dev/src/fretboard/chords.js`, `practice.js`, `play.js`, `07-library-stand-practice.js`.

### Old code and weight

- Removed the never-built blocks `28-fw-ui1-bleed.js`, `47-iv-quiet-tooth.css`, `48-iv-fb-reach.css` (not in `blocks.json` at HEAD), and the two textures only 47 used, `paper/tooth-day-q.png` and `paper/bp-tooth-night-q.png` (209 KB that every offline install downloaded).
- Removed 40 lines of Practice CSS for the retired Today card and five-section home (no script makes those classes).
- Five package zips at the root were byte-identical copies of `dev/packages/`; removed. The sixth (v6) had no other copy and moved into `dev/packages/`.
- `.assetsignore` now keeps every root dotfile off the site (as `tools/site.sh` already did). The page’s first theme colour matches the manifest and the paper.

In the disposable build `index.html` goes from 1,504,340 to about 1,502,500 bytes, and the offline download is 209 KB lighter.

## Checked and not changed

- **Change cue “Let D go”.** A reviewer reported that G7 → C leaves D unnamed. The fixture `harmony-cues.json` pins exactly that sentence (“the anchors a guitarist would write by hand”), so it is a choice, not a slip. Reverted my edit.
- **Calliper “B-warp”** shows for any major-third string pair (ukulele C–E). Kept: the 3nps tags use the same word; renaming one alone would split the vocabulary.
- **Lit paper keeps a departed board for a minute** (`19-fw-script.js` `scan()`): by design, so the Fretboard’s Neck keeps its light when a tool swaps it out and back. It is destroyed at the first page change after 60 seconds; a heap snapshot after that shows only bounded caches (one baked paper canvas, the router’s per-place navigation). Leak probes must wait past it (`SETTLE=62000`, `probe-retain.mjs` prints the holder chain).
- **Reading-figure subscriptions** are never released (`06-fretboard-place.js:2100`), but B03 measured flat across repeated visits; left as a note.
- **Tour on `#/stand`** does not start automatically. By design: the installed app opens `index.html` with no hash, which does start it.

## Requests (files held by Astra’s open pass)

1. **Leak, two lines** · `03-neck-board.js:1814`. Every board adds `window.addEventListener("iv:fb-state", …)` and `destroy()` never removes it, so a destroyed board stays reachable from `window`. Keep the handler and remove it in `destroy()`. Measured in a disposable build after the lit layer’s 60-second grace (`SETTLE=62000 ROUTES="practice/find-note?level=1,practice/today" node dev/project/audit/claude-dec12/whole/probe-leak.mjs <build>`): with only the practice.js half, 43.8 listeners and 407 nodes per visit; with this change too, −0.3 listeners. The trial patch was `window.addEventListener("iv:fb-state", (n.__ivState = () => {…}))` and `window.removeEventListener("iv:fb-state", n.__ivState)` first in `destroy()`; any equivalent will do.
2. **Lit paper after WebGL context loss** · `19-fw-script.js:1582, 1663`. The lost handler sets `gl = null` before `drop()`, and `Engine.release` returns early on `!gl`, so the texture fields keep dead objects that the new context reuses: blank or unlit boards after a GPU reset. Null the fields always; delete only when `gl` is set.
3. **A figure’s own tuning** · `03-neck-board.js` (414, 452, 762, 858, 1852, 1861, seams 347–375), `19-fw-script.js` (`tuning()`, `Board.pitchOf`), `fb-svg-layers.js:39`, `24-fw-landmarks.js:99` read the player’s global instrument. A guitar figure on a banjo profile loses frets 0–4 on one string; a Drop D player’s figures light the wrong marks. Read `scene.inst` (as `20-fw-touch.js` `openStrings` does).
4. **Dock Listen does not repaint during playback** · `04-shell-chrome.js:1501`: add `ivLiveListenActive()` to the transport cache key.
5. **A `%` in the address blanks the app** · `04-shell-chrome.js:131` (`decodeURIComponent` throws at boot on `#/library/100%`). Wrap in try / catch; `stand.js:73` has the same pattern (free, but left to keep router behaviour in one hand).
6. **“/” in the Library opens Find, not the shelf search** that shows the “/” badge (`04-shell-chrome.js:1546`). Also `g.key.toLowerCase()` throws on autofill keydowns without `key` (1547), and a receipt raised within 200 ms of a dismissal hides itself (304 / 266).
7. **Keyboard on the neck** · `03-neck-board.js:1886–1891`: Up / Down are reversed with “Low string on top”. Shape labels avoid lanes one off (635–641).
8. **Wound strings** · `fb-svg-layers.js:468–472` marks the three thinnest strings in player order.
9. **Banjo short string** · `05-udf-studio.js:1174, 1209` (and `St()` 966) start step labels at the capo, not `lowFret`, so step badges appear before the peg.
10. **Test strings** · `dev/tests/trust2.py.txt:233, 237` look for “nothing to practise”; the interface now says “nothing to practice”.

## Open, for a later pass or a decision

- **Service worker install** re-downloads the whole 11.8 MB shell on every release (`sw.js` install, one cache per version). Carry unchanged entries across by hash; needs the builder (held).
- **About 20–30 KB of shadowed CSS** across the `v2 / v5` generations (font tokens set seven times, `.iv-navitem.is-on` colour in seven places, inlay opacity in three). Worth removing file by file with screenshots, once the material trials settle `folio.css`.
- **`release.json`** still names `2026-12-06.pc-uke-6`; CI’s `release.py check` fails until a release writes it.
- **Untracked build inputs:** the modified builders read `dev/src/interaction/*`, `dev/src/tour/tour.js`, `dev/src/fretboard/chords.js` and `07a-change-cue.js`, all untracked. Commit them with the builder change or a fresh clone fails.
- **Today pool** still offers Keep the time without a microphone; now that it records as self-judged, it no longer passes the day on its own say-so, but the rule in `07-library-stand-practice.js:631` says a daily round needs a checked answer. Chris’s call whether to drop it from pool 2.
- **Pass thresholds** differ: Today and courses pass at 75 %, level chips and “next level” at 85 %. A 6 / 8 round finishes the day but not the level.
- **Wait mode** has four names (“Wait · No clock”, “No-Clock Wait Mode”, “Wait (no clock)”, “Start Wait mode”).
- **The listen microphone** stays open while the page is hidden (the tuner closes it). Needs a resume path before it can close on hide.
- **Real-phrase libraries** are never evicted across partner styles (up to about 360 MB of PCM in Studio after trying every persona).
- **Duplicated helpers**: pitch at (string, fret) in seven files, pitch-name arrays in about ten, `mod` / `clamp` in six, two SRS fallback writers with different shapes. One shared helper each would also fix request 3.
- **Dead code**: Echo in `play.js` (unreachable since practice v3), `Transport.testTone`, `drumHit`, `sendZones`, the imported-pack engine path, `20-fw-touch.js:111–177`, `IntervalTouch.pending`.
- UK spellings in course text (`internalise`, `memorised`, `Recognise`, `colour`) beside US ones.
