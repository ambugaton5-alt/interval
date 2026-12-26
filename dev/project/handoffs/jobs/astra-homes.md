# One note, two homes

`codex/homes` from `one-neck` at [85aa612](https://github.com/ambugaton5-alt/interval/commit/85aa6123527b5e318d08afbecc0870e2b78eae36). Only [homes](../../../render/face/homes) and this note. [Audit experiment](https://github.com/ambugaton5-alt/interval/blob/228a712fbb983e181bad5ccf5742e33aaf9159d9/dev/project/audit/2026-12-astra-full/REPORT.md#an-experiment-worth-protecting) · [Evidence and limits](../../../render/face/homes/RESEARCH.md) · [Three drawings on three notes each](../../../render/face/homes/SKETCHES.md) · [Captured sound](../../../render/face/homes/images/endings.webm)

From the root run `node dev/render/face/serve.mjs` and open [Homes](http://127.0.0.1:41760/homes/index.html) in Chrome. [Night](http://127.0.0.1:41760/homes/index.html?night) uses the same layout. The preview has its own player. The app stays where it was.

![One finger, two possible endings](../../../render/face/homes/images/1720-day-dorian.jpg)

## The first minute

1. Put a finger on string 3 at fret 4. Choose **I’ll play the note** to leave that part to yourself. **Listen** stops on G. Sing the bass you want next. Neither note names nor degrees are on the paper yet.
2. Press **1** or **2**. Each plays the same B, Dm and G with a different close. Find your sung home in any octave. Touch a fret to check the pitch by ear or use your guitar. There is no microphone. **N** reveals the names when you want them.
3. With D underneath, B is the sixth. On G it was the major third. **Chords** lets you stop at either place. Try **B♭ → B** over D alone. One fret takes you from the minor sixth to the Dorian sixth.
4. Now change the other part. **Bass alone** or **B** keeps one B ringing through both endings, stripping away the other upper voices at the fork. The last bass attack alone distinguishes the two alternatives. **Other ending** puts the full triad back. Over C, hold B for the major seventh or press **Move to C** to hear it arrive.
5. Tap a different fret before Listen, or choose **Change study** for the scale, two home notes, tuning or song passage. Try E Phrygian dominant on string 3 fret 1. The same G♯ that makes E major can lead into A minor. **Help** goes from the picture and neck to the neck, bare strings or sound alone. Each is reversible. With the screen out of sight use Space, 1, 2 and Esc. Name it is always deliberate.

I chose the fork. There is only one place to draw B. Square ends are possible homes, the diamond is the last approach chord’s root, the hexagon is the note whose job changes. An ivory disc is your own fret. A continuous line marks the chosen side. The other line stays broken. The role still reads in a greyscale print. The frets on this preview are an evenly spaced playing diagram.

## What the words mean

- **Both homes fit** means every pitch of the approach chords, including a written slash bass, occurs in both collections. An asterisk on a degree marks a held note outside that collection. If necessary the words separately name missing chart pitches. This is a compatibility test. It cannot say which centre a listener hears, how persuasive a cadence is, or whether a song has modulated. A bass change can suggest the other hearing, never guarantee it.
- The default pairs are rotations of major or harmonic minor. Both sets of notes really are identical. Pick an unrelated second tonic and mode to break that symmetry. The tests try a semitone displacement as well as a shared collection. The counts below include both trials per chart position.
- **Chords** compares the last two harmonies by pitch class. Common tones can change octaves. A 13th here includes the ninth and omits the eleventh. The neck chooses the nearest reachable octave of home and favours a slide on the same string. At the ends it tells you when the expected semitone falls off the instrument. The alternative bass is one event, not a claim about the smallest physical fret distance.
- The public guitar and bass banks supply individual notes. An overlapping sustain in the middle of one guitar take carries the finger through the change. String and fret stay fixed. Low extra strings and high frets can require transposing a nearby sample. The bass stays below the held pitch, even on eight strings. The backing and interval or chord studies are listening examples. The player is never asked to fret a whole accompaniment.

## Claude’s join

**A working preview path from Stage.** Inside a click handler with a song open, the following line opens the exact current event. This was exercised in a disposable Stage window. No song ID, chart or recording goes into the URL.

```js
window.open('/dev/render/face/homes/index.html?stage', '_blank')
```

Same origin, with an opener. [preview.js](../../../render/face/homes/preview.js) takes a snapshot from `window.opener.stage` through `openSong(song, pos)`. It reads names, sections, key and event position. The standalone selector uses [songs.read](../../../render/face/songs.js) for all 96 catalogue entries. `?song=<id>&pos=<zero-based event>` also works. The first event supplies one chord. Later positions use the previous event and this one, including split bars. A new ending is a proposal. It never overwrites a chart. The demonstration uses equal chord durations so the two endings can be compared. It does not reproduce the song's groove. A scale outside the eight here asks for a supported comparison.

**For the eventual idea page**, import the pure functions into Claude’s adapter. No Stage, Practice list or address table changed here.

```js
import { study, picture, score, compare, inside, colour } from './homes/index.js'
import { address, listen } from './homes/addresses.js'
const s = study({ key: song.key.tonic, mode: song.key.scale, song, pos: state.pos ?? 0, string: 3, fret: 4 })
const question = score(s)
const p = picture(s, 0)
const alternate = picture(s, 1)
const oneAttack = compare(s, 0)
```

- Omit `song` for a self-contained example. `study()` is the B experiment. Optional `second: {key,mode}` chooses the other centre. Supply `tuning` as sounding open MIDI, thinnest string first. `limit` defaults to 22. Translate a guitarist’s string for Face with `s = tuning.length - string`. Capos and left-handed layout would need a Stage adapter.
- [index.js](../../../render/face/homes/index.js) returns the [picture format](../../../render/face/pictures/plate.js) with normalised pieces, lines, labels, neck, play, title, key, question, answer and sentences. Use `covered` until reveal. `bend` gives two control points. Map home to the blue square, root to the orange diamond, change to the green hexagon and tone to ivory. Never send this through the old right/wrong or scheduling path.
- A branch is a possible future. The two squares are alternatives. Unlike a single grip, `neck` is keyed by piece ID with playable octave equivalents and `play` is the actual multi-instrument score for the selected side. A low bass may be beyond the neck. Use `kind`, `midi`, `level`, `t` and `d` in seconds. The finger alone has an assigned string and fret. Never schedule both squares as a chord. Use `score(s, i, 'move')` for the landing. `inside(s,i)` gives the chord parts and `colour(s,i)` supplies the parallel-scale contrast when applicable.
- Keep the preview player separate. For Stage, use the page’s own transport, mute, volume and stop. End the borrowed view by returning the previous neck and song. The preview has no storage, score, time target, assigned work or history.

## Address inventory

[Practice’s levels](../../../../practice.js#L697) and the [independent inventory](../../../render/face/homes/sources.test.mjs) are the contracts. Give `address(hash)` first refusal on these three families. A null result needs the old destination. For `kind === 'homes'` use the fork. Otherwise use `listen(s, route, draw, down)` with a zero-based choice number and a direction. It returns the cue, a fret, a name and an audible comparison. On the preview append the original fragment to `/homes/index.html`. [Example with just sevenths](http://127.0.0.1:41760/homes/index.html#/practice/hear-interval?only=10,11).

| Root address | Levels answered, bare means 1 | Other live query strings answered |
| --- | --- | --- |
| `#/practice/hear-degree` | 1 first three, 2 two basses, 3 tonic triad, 4 scale, 5 chromatic | Levels 1, 2 and 4 and the bare address occur in the corpus |
| `#/practice/hear-interval` | 1 landmarks, 2 thirds and sixths, 3 ascending, 4 up or down, 5 together | `?only=1,2`, `?only=3,4`, `?only=5,7`, `?only=5,6,7`, `?only=10,11` |
| `#/practice/hear-chords` | 1 major/minor, 2 four triads, 3 sevenths, 4 eight qualities | `?only=maj,min`, `?only=maj,min,dim`, `?only=maj,aug`, `?only=maj,min,dom7`, `?only=maj7,dom7,m7`, `?only=maj,sus4` |

**Do not redirect** `#/practice/hear-chords?level=5` (four chords in order, the one uncovered corpus address) or `#/practice/hear-degree?level=6` (two pitches in order, a Classic level). The fork cannot establish either result. Also leave custom degree `?only=…`, unknown filters and other exercises alone. `today=1` carries no assignment. What transfers is the listening question, with an ungraded hand answer and a reveal. No old scoring, streaks, waiting for input or saved exercise settings.

## Seen and measured

| Window | Before the name | First ending | Second ending |
| --- | --- | --- | --- |
| 1720 × 900 day | [Ear](../../../render/face/homes/images/1720-day-ear.jpg) | [D](../../../render/face/homes/images/1720-day-dorian.jpg) | [C](../../../render/face/homes/images/1720-day-major.jpg) |
| 1720 × 900 night | [Ear](../../../render/face/homes/images/1720-night-ear.jpg) | [D](../../../render/face/homes/images/1720-night-dorian.jpg) | [C](../../../render/face/homes/images/1720-night-major.jpg) |
| 3440 × 1440 day | [Ear](../../../render/face/homes/images/3440-day-ear.jpg) | [D](../../../render/face/homes/images/3440-day-dorian.jpg) | [C](../../../render/face/homes/images/3440-day-major.jpg) |
| 3440 × 1440 night | [Ear](../../../render/face/homes/images/3440-night-ear.jpg) | [D](../../../render/face/homes/images/3440-night-dorian.jpg) | [C](../../../render/face/homes/images/3440-night-major.jpg) |

[The chord voices](../../../render/face/homes/images/chords.jpg) · [E Phrygian dominant](../../../render/face/homes/images/dominant.jpg)

The first 900 px layout grew to 930 px on D and 966 px on C. That hid the fret numbers at night. I shortened the reading, reserved space above the neck and checked the neck’s top through each reveal. I softened the black foot of the clay, added paper grain to the card and retained the same upper-left light for all four pieces. These are baked impressions, paper textures and browser ink. This is a preview of the materials, without the PC's path tracer.

The source checks build their own pitches from letter order, modes from successive gaps and chords from the original numerals. They found the special case of written basses outside the triad. Review added tests for an augmented seventh from the writer and resolutions beyond the ends of the guitar. An initial rendering refactor lost a square reference. The fault runner rejected that crash as insufficient evidence. The final runs below require assertion failures for every planted error.

## Commands and output

Node 24.22.3 and Chromium 156.0.8078.79 on Linux. Read `AGENTS.md`, the shared reader, lane notes, source and corpus rules, roadmap, naming guide, One neck, Rhythm, Pictures and the full audit at `228a712`. Checked the remote before starting. The handoff reader's full historic output stays local.

```text
$ git ls-remote origin refs/heads/one-neck
85aa6123527b5e318d08afbecc0870e2b78eae36	refs/heads/one-neck
$ node dev/tools/handoff.mjs > ../handoff-read
$ cd dev/render/face/homes
$ node ../serve.mjs 41760
The page: http://127.0.0.1:41760/stage.html
Face alone: http://127.0.0.1:41760/
The new band plays the app’s own recordings: the sample library is not where I looked.
```

In another terminal in `dev/render/face/homes`, with Playwright available to Node for the browser check.

```text
$ node proof.mjs && node faults.mjs && node sources.test.mjs
129168 held positions × keys and modes, 258336 endings. Spelling, pitches, neck, labels, claims and sound agree.
Bass-only reversal differs by exactly one final event in every pair.
Rejected wrong fret
Rejected wrong letter
Rejected minor sixth in Dorian
Rejected missing Lydian sharp
Rejected wrong chord
Rejected declared certainty
Rejected swapped roles
Rejected wrong local claim
Rejected wrong neck
Rejected same bass twice
Rejected resolution off by one
Rejected fresh attack
6552 chord spellings including all slash bass pitches and 12 roles each
96 tracks, 3603 windows, 140 within-bar changes, 125 inversions, 31 other slash basses
Homes fitting every chart pitch (neither / one / both): 1929 / 2636 / 2641
19 corpus addresses, 18 covered, 1 deferred (hear-chords level 5)
102816 classic choices including both directions across 18 keys, 8 modes and 6 tunings
4350 additional subset checks, 128416 complete cue and explanation plans checked in total
$ CHROMIUM=/usr/bin/chromium SHOTS=images RECORD=images/endings.webm node browser.cjs
1720 × 900 day · neck at 592 px, ear → hand → name, both endings fit
1720 × 900 night · neck at 592 px, ear → hand → name, both endings fit
3440 × 1440 day · neck at 947 px, ear → hand → name, both endings fit
3440 × 1440 night · neck at 947 px, ear → hand → name, both endings fit
Captured 357286 bytes · Dm, bass comparison, C, move to C
Live Stage opener · event, key and chart unchanged after borrowing
Four help settings, guide off, stop, alternate mode, 96-song menu, open chart, four deep links, no page errors
$ CHROMIUM=/usr/bin/chromium SHOTS=images node browser.cjs
1720 × 900 day · neck at 592 px, ear → hand → name, both endings fit
1720 × 900 night · neck at 592 px, ear → hand → name, both endings fit
3440 × 1440 day · neck at 947 px, ear → hand → name, both endings fit
3440 × 1440 night · neck at 947 px, ear → hand → name, both endings fit
Live Stage opener · event, key and chart unchanged after borrowing
Four help settings, guide off, stop, alternate mode, 96-song menu, open chart, four deep links, no page errors
$ python measure.py.txt
17.82 s decoded · mono peak 0.4176 · RMS 0.0594
 0.50 s · bass 73.50 Hz · upper 246.75 Hz
 1.56 s · bass 49.00 Hz · upper 247.00 Hz
 2.57 s · bass 73.50 Hz · upper 247.00 Hz
 4.72 s · bass 73.50 Hz · upper 246.75 Hz
 5.78 s · bass 49.00 Hz · upper 247.00 Hz
 6.79 s · bass 73.50 Hz · upper 247.00 Hz
 8.24 s · bass 65.50 Hz · upper 247.00 Hz
 9.92 s · bass 73.50 Hz · upper 246.75 Hz
10.98 s · bass 49.00 Hz · upper 247.00 Hz
11.99 s · bass 65.50 Hz · upper 247.00 Hz
14.14 s · bass 73.50 Hz · upper 246.75 Hz
15.20 s · bass 49.00 Hz · upper 247.00 Hz
16.21 s · bass 65.50 Hz · upper 260.75 Hz
16.85 s · bass 65.50 Hz · upper 261.50 Hz
```

**I measured the recording. I did not hear it.** The browser test taps the preview’s output before the speakers, never a microphone. The frequency check uses FFmpeg and NumPy on decoded samples with half-second windows. The 16.21 s window crosses the last move. The later window is on C. Encoded timestamps can include longer pauses between presses. The only recording committed here is this controlled example from public instrument samples.

No playing test, chair-distance verdict, memory test a week later, speaker check, Windows test, real save, personal recording, GPU test or merged Stage session. Whether the sustain sounds natural and either home convinces the player remains open. Claude owns the join. No action for other lanes. No merge or deployment.
