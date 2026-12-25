# Lesson check 1

**16 findings in 15 of 31 readings.** The other 16 files have no confirmed error. The most immediate practice problems are the misplaced preparation beat in B05S, the bend target in B14B and the extra time between calls in B15.

Audited `dev/corpus/src/readings/B0*`, `B1*` and `BT*` on `wip/2026-12-24-lane-f` at `60822dd80a477bacf7637668fadf758e6a91280b`. Branch `codex/lesson-check-1` adds this report only. Line numbers are one-based in that revision. No lesson, test, generated file or team note changed.

## Findings

| Reading | Lines | What it says | What the evidence shows |
|---|---|---|---|
| [B01.md](../../../corpus/src/readings/B01.md#L24) | 24, 60–62 | “stop each note after half a beat” and “play it that way” with the short example | The 15 starts and pitches match the long version. The short figure specifies **0.35 beat** per note. At 96 bpm a half beat is 30/96 = 0.3125 s. Each short event is 0.2188 s, or 0.3501 beat after rounding. Even the player’s minimum of 0.25 s gives 0.4 beat. See `dev/content/tools/examples136.py.txt` lines 212–219 and `dev/src/page/module/02-context-audio.js` lines 439, 445, 507. |
| [B01T.md](../../../corpus/src/readings/B01T.md#L39) | 39 | “In drop D or any other tuning the frets below won’t all line up” | Drop D changes the lowest gap from 5 to 7 semitones. Half-step-down and D standard preserve **all five** matching frets. Subtracting 1 or 2 from both strings of each pair preserves the difference. Standard, half-step-down and D standard all give 5, 5, 5, 4, 5. The absolute pitches change. |
| [B01T.md](../../../corpus/src/readings/B01T.md#L50) | 50 | “You can’t hear a wobble at all” means “The two notes are too far apart to pulse.” | A perfectly matched pair also gives **no beating**. String 6 fret 5 and string 5 open both give MIDI 45, A2 at 110 Hz with A4 at 440 Hz. The beat rate is the absolute difference, 0 Hz. Line 42 uses that same stopping point. Silence of the beat alone cannot diagnose a large error. |
| [B05S.md](../../../corpus/src/readings/B05S.md#L116) | 116 | If D arrives late, “go back to the quiet-beat-4 strum for the D bars only.” | The preparation beat for D is in **Em bars 2 and 6**. Lines 70–74 and 88 put D at 3, 4 and 7. Its entries from Em are 2→3 and 6→7. Quiet fourth beats in the D bars instead precede D, Em and Em. |
| [B05W.md](../../../corpus/src/readings/B05W.md#L152) | 152, 159 | The 6/8 state calls its units “Six half-beat cells” and the comparison calls them “Same six half-beats”. | The common unit is an **eighth note**. In 3/4, 6 eighths ÷ 3 quarter-note beats = 2 per beat. In this 6/8, bass hits on cells 1 and 4 divide the six into two beats. Each cell is **one third** of a dotted-quarter beat, as lines 148–151 and `E04.md` line 153 explain. |
| [B06.md](../../../corpus/src/readings/B06.md#L113) | 113 | “Move every note of a tune by the same distance and you have it in a new key.” | Moving up an octave is a counterexample. Adding 12 to each MIDI pitch preserves every pitch class, including the tonic. E4 and G4 become E5 and G5, still 4 and 7 modulo 12. **A new key requires a different tonic pitch class** for this kind of transposition. The lesson’s own E, A and D examples do change tonic. |
| [B07.md](../../../corpus/src/readings/B07.md#L83) | 83, 100–102 | “On G only the seventh changes, F to F♯.” | Only the **set of note names** changes by replacing F with F♯. The windows are degree positions. Adding 0, 2, 4, 5, 7, 9, 11 to C gives C D E F G A B. Starting on G gives G A B C D E F♯. All seven positions change. Window 7 goes **B → F♯**. F was in window 4. |
| [B08.md](../../../corpus/src/readings/B08.md#L128) | 128 | The linked lesson “moves the third in every kind of chord.” | The link targets the right section, but `E03.md` lines 97–115 compare A, Am and A5. A has C♯, Am has C, and **A5 has no third**. Its intervals are 0 and 7, giving A and E. The section also compares G and Gm. |
| [B08S.md](../../../corpus/src/readings/B08S.md#L56) | 56 | After bar 4, “Two bars later it leans on G♯, one fret higher, twice.” | There is **one G♯ in bar 6 and one in bar 7**. The `gs` extract starts on bar 4. Its two MIDI 56 attacks at 76 bpm fall about 7.5 and 11 beats from the start. With three beats per bar, 4 + floor(7.5/3) = 6 and 4 + floor(11/3) = 7. The first G♯ is over Am, the second over E. |
| [B11R.md](../../../corpus/src/readings/B11R.md#L50) | 50 | “You met both pairs in Ode to Joy, your first tune” refers to E–F and B–C. | The tune in `B01.md` line 48 contains **C, D, E, F and G only**. Both scored versions use MIDI 60, 62, 64, 65 and 67. The B3–C4 pair, MIDI 59→60 on string 2, belongs to the separate lab at `B01.md` line 85. |
| [B12.md](../../../corpus/src/readings/B12.md#L45) | 45–49 | “A power chord with stray open strings ringing over it stops being one.” | For E5, opening just strings 2 and 1 gives `022x00` = E2 B2 E3 B3 E4. It still contains **only roots and fifths**. Opening string 3 adds G3, the minor third. The all-open-treble comparison at line 47 correctly produces Em. |
| [B13B.md](../../../corpus/src/readings/B13B.md#L155) | 155 | “B has no open string to sit on” | There is **no low open B** on the standard six-string, but string 2 open is B3 (59). String 1 at frets 2 and 4 gives F♯4 (66) and G♯4 (68). The differences are 7 and 9, the same fifth and sixth as in the low A exercise, in a higher register. |
| [B14.md](../../../corpus/src/readings/B14.md#L90) | 90–93, 116 | For the specific C over A7, “The two are a fret apart”. | String 1 fret 8 is 64 + 8 = 72, **C5**. The A7 backing specifies **C♯4**, MIDI 61. The sounding interval is 72 − 61 = 11 semitones, a major seventh. The note names are neighbours modulo 12, which explains the general comparison on line 116. A one-fret rise from that C5 would reach C♯5. |
| [B14B.md](../../../corpus/src/readings/B14B.md#L81) | 81 | In Any note, “the pointer shows exactly how far is left to push.” | The pointer measures cents from the **nearest semitone**. At MIDI 63.25 the tuner selects E♭4 and shows +25 cents. The target E4 is still (64 − 63.25) × 100 = 75 cents higher. At 63.75 it selects E4 and shows −25. Only once E is selected does the pointer measure the remaining shortfall directly. See `dev/src/tuner/core.js` lines 122–126 and `sheet.js` lines 535–549. |
| [B14L.md](../../../corpus/src/readings/B14L.md#L32) | 32 | “So far the pick has started every note you’ve played” | Earlier notes also started with **bare fingers**. `B09F.md` lines 34, 44–49 put the pick down and assign the bass and strings 3, 2, 1 to the thumb and three fingers. `B09S.md` line 42 uses those fingers for six plucks per bar. Those lessons are items 19 and 20 in the path, before B14L at 28. |
| [B15.md](../../../corpus/src/readings/B15.md#L67) | 67–75, 78 | “a low A and E that sound every two beats, with a kick on beats 1 and 3 and a rim click on 2 and 4” through “All three calls” | Each state has **16 drum beats**, but the joined groups start at **0, 17.6, 35.2** instead of 0, 16, 32. The last rim is at offset 15 with no length. `lab.js` lines 525, 555–559 use 15 + 1.8 + 0.8 = 17.6 beats. Lines 667–680 advance by that amount. The next kick is 2.6 beats after the rim. The drone at 16 is followed 1.6 beats later. At 80 bpm each join adds 1.6 × 60/80 = 1.2 seconds. The individual call and answer bars are correctly placed within each group. |

## Not sure

These cases are outside the count above.

- **B05.md 61, 73, 81 and B05F.md 77, 91** — The prose describes the upstroke carrying across beat 3. Its last written releases fall at offsets 1.9527, 1.9395 and 1.9553, just before beat 3 at offset 2. The player groups strums and changes durations (`02-context-audio.js` lines 465–507). The onset patterns agree. I could not establish the audible tail from those lengths.
- **B05W.md 118–159** — “Same speed” is true for the pulse lab. Both states use 192 cells/min. The guitar figure’s G waltz uses 96 × 2 = 192 eighths/min and its six-count variant uses 132 × 2 = 264. It is unclear whether the comparison is meant to extend to that figure.
- **B06.md 66** — Three or four semitones covers the minor and major thirds discussed there. As a rule for all thirds it would exclude diminished and augmented thirds. The app classifies spans of 2, 3, 4 and 5 semitones over three letters as d3, m3, M3 and A3.
- **B08.md 90–94** — The cue to hear the chord darken in bar 3 fits the initial two-bars-each setting. In the one-bar-each setting just mentioned, bar 3 returns to E major. The text does not specify which setting the cue describes.
- **B08S.md 58, 76** — The chart has Em in bar 4. The deliberate substitution example contains E2 under G♯3, A3 and B3, with no G natural. Em is the chart context. The figure alone cannot establish the suggested clash with a sounding minor third.
- **B09S.md 42** — “Two threes” is the 6/8 exercise in B05W lines 118–159. Its Amazing Grace chart at lines 98–104 uses 3/4. The reference may mean the whole lesson.
- **B13.md 148, 169–170, 177** — “A beat of space” could mean a beat with no new attack. There is one such beat. If it means a beat of silence, both exercises leave 2 − 1.6 = **0.4 beat** between the written release and the next attack.
- **B14B.md 51–55, 87** — The lab labels string 3 fret 8 as D♯4 with the default A frame. The text calls it E♭4. Both denote MIDI 63 and either name can describe the sound. I counted no wrong fret or pitch here.
- **BTS-MIAB.md 156–188, 219–247, 255** — “The same twelve notes” is correct for four three-note shapes. Each sequence returns to its middle note, making 16 attacks. The two versions agree under either count.
- **BTS-MIAB.md 66, 263–275** — The written reduction is consistent with C♯ minor and A major. A pitch collection alone cannot establish the tonal centre of a recording. I did not verify the recording, its checkpoints or claims about every note of the performance.

## Files with no confirmed errors

| Reading | Working |
|---|---|
| [B00.md](../../../corpus/src/readings/B00.md) | Open MIDI 40, 45, 50, 55, 59, 64 gives E2 through E4. The outside strings differ by 24 semitones. The six bars in the key of G major have the six open strings as roots in order. |
| [B02.md](../../../corpus/src/readings/B02.md) | String 1 frets 3, 0, 2 give G, E, F♯. String 2 fret 3 gives D. The knock skips offset 4. `I V,I` in G is two bars, with D then G sharing bar 2. |
| [B02R.md](../../../corpus/src/readings/B02R.md) | The embedded TAB decodes to `000220` top to bottom and `022000` in picking order. Both give Em. In Am, `x02210` starts on A2. |
| [B03.md](../../../corpus/src/readings/B03.md) | Em and Am share E alone by note name. String 4 fret 2 is E3 and string 1 open is E4. Adding string 6 under Am makes Am/E. |
| [B04.md](../../../corpus/src/readings/B04.md) | Finger 2 remains at string 4 fret 2. E minor `i iv i iv` gives four alternating Em and Am bars. Leaving on 4 gives one beat before the next 1. |
| [B05.md](../../../corpus/src/readings/B05.md) | Eight cells with hits 0, 3, 6 give cyclic gaps 3, 3, 2. The last pattern moves hit 6 to 4, freeing beat 4. |
| [B05A.md](../../../corpus/src/readings/B05A.md) | Moving the fretted E shape to the next thinner strings gives Am. String 2 rises from C to C♯ for A. D to Dm lowers string 1 from F♯ to F. `x02200` gives A E A B E, Asus2. |
| [B05C.md](../../../corpus/src/readings/B05C.md) | Am to C preserves strings 4, 2, 1. The pickup takes three beats. The form has 6 + 2 + 2 + 2 + 1 + 1 + 2 = 16 bars, and the final eight match the shorter card. |
| [B05F.md](../../../corpus/src/readings/B05F.md) | The six hits are cells 0, 2, 3, 5, 6, 7. In the eight-bar verse the changes follow bars 2, 4, 6 and 7. |
| [B09.md](../../../corpus/src/readings/B09.md) | B3 (59) occurs at string/fret 6/19, 5/14, 4/9, 3/4 and 2/0. Both routes use the same MIDI pitches. String 2 fret 12 is B4. |
| [B09F.md](../../../corpus/src/readings/B09F.md) | The 64 plucks before the closing C give 2 × 4 bars × 8. The thumb starts on 5, 6, 5, 6 in each cycle and alternates with 4. That second bass note is E3 in both Em and Am. |
| [B09S.md](../../../corpus/src/readings/B09S.md) | The figure has 96 eighths at 120 per minute, or 48 s. The band has 16 × 2 dotted quarters at 40 per minute, also 48 s. F♯ on string 1 occurs in bars 3 and 11. The chart says F and the named guitar grip adds E for Fmaj7, as disclosed at line 76. |
| [B10.md](../../../corpus/src/readings/B10.md) | Both variants span eight beats. The last attack moves from offset 6 to 7, beat 3 to beat 4 of bar 2. Both referenced routes exist in B09. |
| [B13.md](../../../corpus/src/readings/B13.md) | Adding one fret to `022100` gives `133211`. Its top four strings give F A C F. The same shape at frets 3, 5, 7, 8 gives G, A, B, C. The descent follows A, G, F, E. |
| [B13S.md](../../../corpus/src/readings/B13S.md) | Lowering a doubled root two frets adds G to A, C to D and D to E. The tritone G♯3–D4 (56–62) closes to A3–C♯4 (57–61) by opposite semitone moves. B7 is B D♯ A B F♯. |
| [BTS-MIAB.md](../../../corpus/src/readings/BTS-MIAB.md) | Both sets of shapes give identical pitches in identical octaves. Each spans 0, 7, 14 semitones. Their union is C♯ natural minor. The E-major numerals `vi IV V ii` give the stated roots and qualities. D♯4 to D4 is 63→62, and only D major among the four reduced chorus chords introduces a new pitch class. N11 lines 56–62 demonstrate the promised lowered third. |

## Coverage and method

- I read the lesson prose, tables, captions, alternative text, tool settings and figure descriptions alongside the data. The repository parser produced the same blocks as `content-text.json` for all 31 files. I used the live index as well as the source directory because some valid lesson targets have no staged Markdown file.
- All **106 related references and 21 inline lesson links** have live targets. The links include 11 section selectors and one figure selector. I checked the linked passages against their descriptions. The B08 issue concerns what the linked lesson covers. The guitar path has 30 entries, with BTS-MIAB separate.
- Standard tuning with no capo gives open MIDI **40, 45, 50, 55, 59, 64** from string 6 to 1. A fret adds one semitone. The 36 referenced figures contain 159 versions and **4,526 scored events**. Every MIDI pitch agrees with its contact. I also checked 29 labs, including 224 listed neck contacts, 286 sequence notes and 12 pulse states. For absolute intervals I kept octave numbers. For chord membership I used pitch classes modulo 12.
- The 30 distinct named grips tested have the expected chord tones. The 44 play-along cards expand to **76 settings, 427 written bars and 428 chord entries**. A space separates bars, a comma splits one bar, and altered degrees use the major scale as reference even in minor. The extra entry is the D-to-G change inside B02’s second bar. This counts each chart once per setting, excluding count-ins, loop repeats and final demonstration hits. I separately matched the bass at 160 downbeats across 16 figure versions.
- The audit uses the repository’s Roman-numeral parser and chord names, checks the resulting numerals against the source and compares the results with the lesson charts. For the fret checks it compares the pitch arithmetic with the actual scores and tests the chord intervals against explicit formulas. The chart check passes six string positions to the voicing tool as numbered contacts so that fret 10 in C at fret 8 occupies one slot. A first pass with the compact string `81010988` failed with `Grip "81010988" has 8 string slots, but standard has 6 strings`. B09S deliberately distinguishes the band’s F and the player’s Fmaj7.

## What I did not check

No browser, microphone, instrument, sound playback or external recording. I did not check the historical dates, authorship, rights, artists’ original arrangements, external source URLs, physical comfort or acoustic results. This includes claims about song origins, named performances, how long calluses take and how a particular guitar or amplifier responds. The checks concern the written arrangements and the checked-in code. I did not judge taste, teaching style or sound. I did not audit other prefixes beyond following references.

The two build-dependent preservation tests failed before completion. Their builder tried to fetch esbuild and could not create the npm cache. I installed nothing, left the tests unchanged and did not retry the download. The staged lint, live lint, dry run, 14 lesson tests and report checks completed.

## Commands and observed output

Commands run from the checkout root unless noted. The source inspections are consolidated in the reproducible Node check below. The checkout, handoff and preservation logs show excerpts. The audit and lesson checks include their full output.

<details>
<summary>Checkout, branch and handoff</summary>

```sh
node -v
```

```text
v24.22.3
```

From /workspace, the clone began as follows.

```sh
git clone --single-branch --branch wip/2026-12-24-lane-f --depth 1 https://github.com/ambugaton5-alt/interval.git interval
```

```text
Cloning into 'interval'...
```

In /workspace/interval

```sh
git status -sb
git branch -avv
git switch -c codex/lesson-check-1
git rev-parse HEAD
```

```text
## wip/2026-12-24-lane-f...origin/wip/2026-12-24-lane-f
* wip/2026-12-24-lane-f                60822dd [origin/wip/2026-12-24-lane-f] Snapshot Interval lane-f [skip ci]
  remotes/origin/wip/2026-12-24-lane-f 60822dd Snapshot Interval lane-f [skip ci]
Switched to a new branch 'codex/lesson-check-1'
60822dd80a477bacf7637668fadf758e6a91280b
```

```sh
node dev/tools/handoff.mjs
```

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
```

</details>

<details>
<summary>Staged sources, live library and dry run</summary>

```sh
node dev/corpus/cli.mjs lint
node dev/corpus/cli.mjs lint --live
node dev/corpus/cli.mjs build --dry-run
```

```text
Validated 160 staged file(s): PASS
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 160
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
Dry-run passed across 160 staged file(s).
```

</details>

<details>
<summary>Lesson tools and lesson evidence, 14 passed</summary>

```sh
node --test dev/tests/lesson_tools.mjs dev/tests/lesson_evidence.mjs
```

```text
✔ score checkout preserves onsets, lengths and tempo at two speeds for every variant (151.1174ms)
✔ lesson player applies tempo once to both authored seconds and legacy beats (39.028825ms)
✔ finishing Wait after a correction on each chord records no first-try hits (1.794072ms)
✔ B03 keeps playable music and named links without requiring a check or a grade (52.059312ms)
✔ published paragraphs never launch an exercise (47.057282ms)
✔ the reader and the routines were found in readtools.js (1.265335ms)
✔ every tool a reading calls is one the reader draws (1.746169ms)
✔ no reading sends anyone to a removed exercise (19.592419ms)
✔ every routine step opens a real place (2.496189ms)
✔ a Chords link opens set up, and the linter knows its settings (2.295697ms)
✔ the linter refuses a block that would show or sound nothing (535.913789ms)
✔ the linter stops a lesson before the build, not after it (873.662355ms)
✔ the Mode ruler and the Circle of Fifths go by one name (17.010166ms)
✔ the modal grips retain their fifth and flat seventh and change just one string (0.567374ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1645.995751
```

</details>

<details>
<summary>Preservation tests, 3 passed and 2 failed, exit 1</summary>

```sh
node dev/tests/corpus_preservation.mjs
```

```text
Error: Command failed: npx --yes esbuild@0.25.12 --loader=css --minify-whitespace --charset=utf8
npm error enoent Invalid response body while trying to fetch https://registry.npmjs.org/esbuild: ENOENT: no such file or directory, mkdir '/home/agent/.npm/_cacache'
✔ empty staging never rewrites or unlinks the layer (98.943352ms)
✔ a partial lesson edit is idempotent and preserves patches, paths and other lessons (425.048327ms)
✔ a shrinking path is refused before writing, including in preview (243.207716ms)
✖ a reproducible build with broken live copy fails check even with empty staging (1143.356739ms)
✖ the linked ukulele pilot compiles without displacing existing library content (1050.608831ms)
ℹ tests 5
ℹ suites 0
ℹ pass 3
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2978.013622
```

</details>

<details>
<summary>Node audit and output</summary>
Columns in the chart output give the lesson, written bar count and chord names. Identical charts within a reading print once. The vertical bar separates versions. Contact lists follow source order. Time offsets start at zero, so beat 3 is offset 2. The command reads local files only.

```sh
node <<'NODE'
const fs = require('node:fs'), assert = require('node:assert/strict')
const dir = 'dev/corpus/src/readings/'
const {parseReadingMarkdown} = require('./dev/corpus/markdown.mjs')
const {bodies, examples} = require('./content-text.json')
const files = fs.readdirSync(dir).filter(f => /^B[01T]/.test(f))
const cases = files.map(f => {
  const raw = fs.readFileSync(dir+f, 'utf8')
  const {reading:r} = parseReadingMarkdown(raw)
  assert.equal(f, r.id+'.md')
  return {...r, raw}
})
const lib = require('./content.json')
const set = new Set(lib.readings.map(r=>r.id))
const open = [0,64,59,55,50,45,40]
const midi = (s,f) => {
  assert.ok(open[s] && Number.isInteger(f) && f>=0 && f<=22)
  return open[s]+f
}
const n = {files:files.length,related:0,inline:0,sections:0,figLinks:0,
  figures:0,variants:0,events:0,labs:0,contacts:0,seqNotes:0,pulseStates:0}
const target = id => { assert.ok(set.has(id) && bodies[id],id); return bodies[id] }
for (const {id,raw,blocks,related} of cases) {
  assert.deepEqual(blocks,target(id).blocks)
  for (const t of related) {target(t); n.related++}
  for (const [,t,q] of raw.matchAll(/#\/library\/(?!chords\/)([\w-]+)(\?[^)\s"]*)?/g)) {
    const body=target(t), params=new URLSearchParams(q||'')
    n.inline++
    if(params.has('s')) {
      assert.ok(body.sections.some(s=>s.id===params.get('s')))
      n.sections++
    }
    if(params.has('fig')) {
      assert.ok(body.blocks.some(b=>b.example===params.get('fig') && examples[b.example]))
      n.figLinks++
    }
  }
  for(const b of blocks) {
    if(b.t==='figure') {
      n.figures++
      for(const v of examples[b.example].variants) {
        n.variants++
        for(const e of v.score) {
          assert.equal(e.midi,midi(e.contact.string,e.contact.fret),b.example+'/'+v.id)
          n.events++
        }
      }
    }
    if(b.t!=='lab') continue
    n.labs++
    for(const s of b.states||[]) {
      for(const [i,f] of s.contacts||s.chord?.contacts||[]) { midi(i,f); n.contacts++ }
      for(const e of s.seq||[]) for(const [i,f] of Array.isArray(e)?[e]:e.contacts||[]) {
        midi(i,f)
        assert.ok(s.contacts.some(([j,g])=>i===j && f===g),b.id+'/'+s.id)
        n.seqNotes++
      }
      if(b.kind==='pulse') {
        n.pulseStates++
        for(const l of s.layers) for(const h of l.hits) assert.ok(h>=0 && h<s.pulses)
      }
    }
  }
}
console.log(JSON.stringify(n))
console.log('Path:',lib.collections.find(c=>c.id==='guitar-path').items.join(' '))
const svg = Buffer.from(bodies.B02R.blocks.find(b=>b.t==='img').src.split(',')[1],'base64').toString()
console.log('Em TAB:',[...svg.matchAll(/<text [^>]*>(\d)<\/text>/g)].map(m=>m[1]).join(''))

const text = f=>fs.readFileSync(f,'utf8')
const lines=(f,a,b)=>text('dev/src/page/band/'+f+'.js').split('\n').slice(a-1,b).join('\n')
const T=Function('const __mods={};\n'+lines('01-harmony-voicings',5,512)+'\nreturn __mods.theory')()
const rn=Function(lines('03-arranger',2452,2471)+'\nreturn rn')()
const {analyzeVoicing,resolveTuning}=require('./dev/corpus/theory.mjs')
const w={}
for(const f of ['dev/src/page/blocks/05-iv-instruments.js','dev/src/fretboard/chords.js'])
  Function('window',text(f))(w)
const book=w.IntervalChords, I=book.inst()
const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const chords={'':[0,4,7],m:[0,3,7],5:[0,7],7:[0,4,7,10],maj7:[0,4,7,11],sus2:[0,2,7]}
const checked=new Set()
function chart(token) {
  if(!token || token==='no') return
  const [,symbol,pos,explicit]=token.match(/^([^@:/]+)(?:@(\d+)|:([x0-9]+))?/)
  const v=book.voicings(symbol,I)
  const g=pos?['full','open'].flatMap(id=>v.fams.find(f=>f.id===id)?.rows||[])
    .flatMap(r=>r.grips).find(x=>!x.slash &&
       (x.barre?.fret??Math.min(...x.frets.filter(f=>f>0)))===+pos):v.primary
  const frets=explicit?[...explicit].map(s=>s==='x'?null:+s):g.frets
  const contacts=frets.flatMap((f,i)=>f==null?[]:[[6-i,f]])
  const grip=frets.map(f=>f??'x').join(frets.some(f=>f>=10)?'-':'')
  const [,root,kind]=symbol.match(/^([A-G]#?)(.*)$/)
  const result=analyzeVoicing({contacts,tuning:'standard'})
  assert.ok(result.ok,token)
  const rel=result.notes.map(e=>(e.pc-names.indexOf(root.replace('#','♯'))+12)%12)
  assert.deepEqual(new Set(rel),new Set(chords[kind]),token)
  checked.add(symbol+'='+grip)
}
let cards=0,versions=0,bars=0,changes=0
for(const r of cases){
  const rows=[]
  for(const b of r.blocks.filter(b=>b.t==='tool')){
    for(const g of [b.grips,b.chords,b.set]) if(g) g.split(',').forEach(chart)
    if (b.tool!=='play') continue
    cards++
    const vs=Array.isArray(b.vars)?b.vars:b.vars?b.vars.split('|').map(p=>({bars:p.split(':')[1]}))
      :(b.keys||b.key).split(',').map(key=>({key}))
    for(const v of vs){
      v.grips?.split(',').forEach(chart)
      const tonic=v.key||b.key, mode=b.scale||b.mode||'major'
      const source=(v.bars||b.bars).trim(), grid=rn(source)
      const labels=grid.map(bar=>bar.map(c=>T.chordName(c,{tonic,mode})).join(','))
      const num=grid.map(bar=>bar.map(T.romanName).join(',')).join(' ').replaceAll('♭','b')
      assert.equal(num,source)
      versions++; bars+=grid.length; changes+=grid.flat().length
      rows.push(labels.length+' '+labels.join(' '))
    }
  }
  if(rows.length) console.log(r.id,[...new Set(rows)].join(' | '))
}
console.log({cards,versions,bars,changes})
console.log(checked.size,[...checked].join(' '))
const tuner=require('./dev/src/tuner/core.js')
const variant=(k,id)=>examples[k].variants.find(v=>v.id===id)
const lab=id=>cases.flatMap(r=>r.blocks).find(b=>b.id===id)
const uniq=a=>[...new Set(a)]
const round=x=>+x.toFixed(4)
const pitch=m=>names[m%12]+(Math.floor(m/12)-1)
const pts=s=>(s.contacts||s.chord.contacts).map(([i,f])=>midi(i,f))
const slice=(f,a,b)=>text(f).split('\n').slice(a-1,b).join('\n')
const H=Function(slice('dev/src/page/module/01-core-dom-theory.js',211,404)+'\n'+
  slice('lab.js',86,129)+'\nreturn {frameOf,describeNote,midiOf,Mt}')()
for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.kind==='neck')){
  const desc=b.states.map(s=>{
    const fr=H.frameOf(b,s)
    return pts(s).map(m=>{
      const {name,octave}=H.describeNote(fr,m)
      assert.equal(H.midiOf(name+octave),m)
      return name+octave
    }).join(' ')
  })
  console.log(b.id,desc.join(' | '))
}
console.log('Thirds', [2,3,4,5].map(i=>H.Mt(i,2).short))
const ode=variant('b01-ode','short'), long=variant('b01-ode','ring')
assert.deepEqual(ode.score.map(e=>[e.at,e.midi]),long.score.map(e=>[e.at,e.midi]))
const len=uniq(ode.score.map(e=>e.length))
console.log('B01 short',ode.score.length,'length(s)',len,'beats',round(len[0]*ode.bpm/60),
  'half beat(s)',30/ode.bpm,'scheduled(s)',Math.max(.25,len[0]*1.1))
for (const id of ['standard','halfDown','wholeDown','dropD']) {
  const a=resolveTuning(id).tun.open
  console.log('B01T',id,a.slice(1).map((m,i)=>m-a[i]).join(' '))
}
const a=tuner.hz(midi(6,5)), a2=tuner.hz(midi(5,0))
console.log('Hz',a,a2,'beats per second',Math.abs(a-a2))
for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.kind==='pulse'))
  console.log(b.id,b.bpm,b.states.map(s=>s.layers.map(l=>l.hits.join(',')).join('/')).join(' | '))
const sailor=lab('b05s-song').bars.split(' ')
console.log('B05S Em bars before D',sailor.flatMap((x,i)=>x==='i'&&sailor[i+1]==='bVII'?[i+1]:[]))
for(const [k,id] of [['b05-tresillo','tresillo'],['b05f-faithful','slow'],['b05f-faithful','tempo']]){
  const {bpm,score}=variant(k,id), t=bpm/60
  const up=score.filter(e=>e.at*t>1.49 && e.at*t<1.6)
  console.log(k,id,'latest written end of 2&',round(Math.max(...up.map(e=>(e.at+e.length)*t))))
}
const half=lab('b05w-six')
console.log('B05W cells/beat',6/3,6/2,'lab cells/min',half.bpm,
  'figure cells/min',...['g','six'].map(id=>variant('b05w-three',id).bpm*2))
const shift=(root,d)=>names[(root+d)%12]
console.log('B06 up an octave', [0,12].map(d=>pts(lab('b06-lullaby').states[0]).map(m=>(m+d)%12)))
for(const root of [0,7,2]) console.log('B07',T.MODES.major.steps.map(d=>shift(root,d)).join(' '))
console.log('B08 A5 relative semitones',T.QUALITIES['5'].iv)
for(const id of ['gs','swap']){
  const {score,bpm}=variant('b08s-greensleeves',id)
  const beats=e=>round(e.at*bpm/60)
  console.log('B08S',id,'G# beats/bars',score.filter(e=>e.midi===56)
    .map(e=>[beats(e),4+Math.floor(beats(e)/3)]),'bar 4 MIDI',score.filter(e=>beats(e)<3).map(e=>e.midi))
}
const sun=variant('b09s-sun','verse')
console.log('B09S bars',sun.score.length/6,'seconds',sun.score.length*60/sun.bpm,
  'band seconds',16*2*60/40,'F# bars',sun.score.flatMap((e,i)=>e.midi===66?[1+Math.floor(i/6)]:[]))
console.log('B11R tune pitches',uniq(long.score.map(e=>pitch(e.midi))),'lab',pts(lab('b01-one-fret').states[1]).map(pitch))
for(const grip of ['022xxx','022x00','022000']) console.log('B12',grip,analyzeVoicing({grip}).notes.map(e=>e.note).join(' '))
for(const str of [5,4,6,2]){
  const root=midi(str,0), notes=[2,4].map(f=>midi(str-1,f))
  console.log('B13B',pitch(root),notes.map(pitch),notes.map(m=>m-root))
}
const c=lab('b14-blue').states[0], cs=H.midiOf(c.bed.notes.at(-1))
assert.equal(c.bed.notes.at(-1),'C#4')
console.log('B14',pitch(pts(c)[0]),pitch(cs),pts(c)[0]-cs)
for(const m of [63.25,63.75,64]){
  const z=tuner.match(m,[],{mode:'chromatic'})
  console.log('B14B',m,tuner.pcName(z.midi),'pointer',z.cents,'cents to E4',(64-m)*100)
}
const src=text('lab.js'), part=(a,b)=>src.slice(src.indexOf('function '+a+'('),src.indexOf('function '+b+'('))
const [phrase,bed]=Function('midiOf',slice('lab.js',132,133)+'\n'+part('bedEvents','chordVoicing')+
  part('phrase','reference')+';return [phrase,bedEvents]')(H.midiOf)
for (const id of ['b13-echo','b15-room']){
  const cfg=lab(id)
  let start=0
  for(const s of cfg.states){
    const p=phrase(cfg,s,{C:{n:6,tun:I.midi}})
    if(id==='b13-echo')console.log(id,s.id,'beat gaps',uniq(p.ev.slice(1)
      .map((e,j)=>round(e.at-p.ev[j].at-p.ev[j].len))))
    else {
      const d=bed(cfg,s,p.beats).filter(e=>e.midi===45)
      console.log(id,s.id,start,'last rim',start+p.ev.at(-1).at,'last drone',start+d.at(-1).at)
      start+=cfg.barBeats||p.beats
    }
  }
}
const wide=lab('miab-ch2-roots').states, easy=lab('miab-ch2-easy').states
const attack=s=>s.seq.map(([i,f])=>midi(i,f))
assert.deepEqual(wide.map(pts),easy.map(pts))
assert.deepEqual(wide.map(attack),easy.map(attack))
for(const s of wide) assert.deepEqual(pts(s).map(m=>m-pts(s)[0]),[0,7,14])
console.log('BTS-MIAB positions/attacks',wide.flatMap(pts).length,wide.flatMap(attack).length,
  'pitch classes',uniq(wide.flatMap(pts).map(m=>names[m%12])).join(' '))
const D=lab('miab-ch4-one-fret').states
console.log('String 3',D.map(s=>pitch(pts(s)[2])))

const vbars=[
  ['b05-tresillo','tres-chords',4,'EEAA','E'],
  ['b05s-sailor','verse',4,'EEDDEEDE'],
  ['b05c-cg','gcgd',4,'GCGDGCGD','G'],
  ['b05c-saints','whole',4,'GGGGGGDDGGCCGDGG','G'],
  ['b05a-three','ade',4,'ADEDADED','A'],
  ['b05a-three','minor',4,'ADEAADEA','A'],
  ['b05f-faithful','loop',4,'GDECGDEC','G'],
  ['b05w-three','gcd',3,'GGCCDDGG'],
  ['b05w-three','chords',3,'GGCGGGDDGGCGGDGG','G'],
  ['b08s-greensleeves','chords1',3,'ACGEAAEEACGEAEAA'],
  ['b09f-pick','loop',4,'CGAECGAE','C'],
  ['b09s-sun','verse',6,'ACDFACEEACDFAEAE'],
  ['b13-descent','slow',4,'AGFE','A'],
  ['b13-descent','tresillo',4,'AGFEAGFE','A'],
  ['b13b-blues','twelve',4,'AAAADDAAEDAE','A'],
  ['b13b-blues','sevenths',4,'AAAADDAAEDAE','A']
]
for(const [key,id,meter,expected,tail=''] of vbars) {
  const {score,bpm}=variant(key,id), roots=new Map()
  for(const e of score){
    const t=e.at*bpm/60, j=Math.round(t/meter)
    if(Math.abs(t-j*meter)<.001) roots.set(j,Math.min(roots.get(j)??128,e.midi))
  }
  const low=[...roots.values()].map(m=>names[m%12]).join('')
  assert.deepEqual([...roots.keys()],Array.from({length:low.length},(_,i)=>i))
  assert.equal(low,expected+tail,key+'/'+id)
}
console.log('Figure bass checks',vbars.length,'forms,',vbars.reduce((s,v)=>s+v[3].length,0),'bars plus',vbars.filter(v=>v[4]).length,'closing hits')
const b3=I.midi.flatMap((m,i)=>m<=59?[ [6-i,59-m] ]:[])
console.log('B09 B3 string/fret',b3.map(p=>p.join('/')).join(' '))
const alt=variant('b09f-pick','loop').score.slice(0,64)
assert.deepEqual(alt.map(e=>e.contact.string),[5,6,5,6,5,6,5,6].flatMap(s=>[s,3,4,2,s,3,4,2]))
console.log('B09F fingerpicking',alt.length,'plucks, path positions',
  ['B09F','B09S','B14L'].map(id=>lib.collections.find(c=>c.id==='guitar-path').items.indexOf(id)+1))
const box=variant('b14-box','up').score
console.log('B14', [0,2].map(d=>uniq(box.map(e=>shift(e.midi,d))).join(' ')))
const roles={r:0,p5:7,r8:0,9:2,b3:3,3:4}
for(const b of cases.find(c=>c.id==='BTS-MIAB').blocks.filter(b=>b.t==='lab'))
  for(const s of b.states) for(const [i,f,r] of s.contacts)
    assert.equal((midi(i,f)-H.midiOf(s.root+'2')+120)%12,roles[r])
const songs=require('./band-catalogue.json').progressions
for(const id of ['threechord','blues12','minorblues'])console.log(id,songs.find(p=>p.id===id).roman)

const beatGrid=(k,id)=>{
  const {score,bpm=60}=variant(k,id)
  return score.map(e=>Math.round(e.at*bpm/60*1000)/1000)
}
for(const [k,id] of [['b02-shave','whole'],['b07-joy','joy'],['b10-make-something','on-three'],
  ['b10-make-something','on-four'],['b14l-legato','lick'],['b15-answer','both']]){
  console.log(k,id,beatGrid(k,id).join(' '))
}
const off=id=>beatGrid('b13b-blues',id)[2]
console.log('B13B second attack',off('straight'),off('shuffle'))
const cells=variant('b12-riff','slow').score.filter(e=>e.contact.string===6)
console.log('B12 attacks per bar', [0,4].map(t=>cells.filter(e=>Math.floor(e.at*76/60/4)===t/4).length))
const check=lab('miab-jam')
const ret=new URLSearchParams(cases.find(r=>r.id==='BTS-MIAB').tools.at(-1).href.split('?')[1])
assert.equal(ret.get('ret'),'BTS-MIAB#'+check.id)
assert.equal(ret.get('bars'),check.bars)
console.log('Return target',ret.get('ret'))

NODE
```

```text
{"files":31,"related":106,"inline":21,"sections":11,"figLinks":1,"figures":36,"variants":159,"events":4526,"labs":29,"contacts":224,"seqNotes":286,"pulseStates":12}
Path: B00 B01 B01T B02 B02R B03 B04 B05 B05S B05C B05A B05F B05W B06 B07 B08 B08S B09 B09F B09S B10 B11R B12 B13 B13S B13B B14 B14L B14B B15
Em TAB: 000220022000
B00 6 Em Am D G Bm Em
B01 4 C G C G
B01T 4 Am Dm G C
B02 2 G D,G
B04 4 Em Am Em Am
B05 4 Em Em Em Em | 4 Em Em Am Am
B05A 4 A A D D | 4 A D E D | 4 Am Dm E Am
B05C 4 G G C C | 2 G C | 4 G C G D | 8 G G C C G D G G | 16 G G G G G G D D G G C C G D G G | 4 Em C G D
B05F 4 Em Em Em Em | 8 G G D D Em Em C C | 4 G D Em C | 8 Em Em D D Em Em D Em
B05S 4 Em Em D D | 2 Em D | 8 Em Em D D Em Em D Em
B05W 8 G G C C D D G G | 8 G G C G G D G G | 16 G G C G G G D D G G C G G D G G | 4 Em Em Am Am
B06 4 C C C C | 4 G G G G
B07 4 G G G G | 4 D D D D
B08 4 E E Em Em | 4 E Em E Em | 4 C C C C | 4 Cm Cm Cm Cm
B08S 16 Am C G Em Am Am E E Am C G Em Am E Am Am | 16 C Em G Em Am Am E E C Em G Em Am E Am Am
B09 4 G G Em Em
B09F 4 C C C C | 4 C C G G | 4 C G Am Em | 4 Em Em Am Am
B09S 16 Am C D F Am C E E Am C D F Am E Am E
B10 4 G G G G
B11R 4 G D Em C | 4 C G Am F | 4 D A Bm G | 4 F C Dm B♭
B12 4 E5 G5 A5 E5 | 2 E5 E5
B13 4 C C F F | 2 C F | 8 Am Am G G F F E E | 4 Am G F E
B13B 4 A7 A7 A7 A7 | 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7 | 12 E7 E7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7
B13S 4 E E A A | 4 E7 E7 A A | 8 A7 A7 D7 D7 A7 A7 E7 E7
B14 2 Am G | 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7 | 2 Bm A
B14B 4 Am Am G G
B14L 1 Am | 2 Am G
B15 4 G G Am Am
BTS-MIAB 4 C♯m A B F♯m
{ cards: 44, versions: 76, bars: 427, changes: 428 }
30 Em=022000 Am=x02210 A=x02220 D=xx0232 Dm=xx0231 E=022100 Asus2=x02200 C=x32010 G=320003 Fmaj7=xx3210 E5=022xxx G5=355xxx A5=577xxx A5=x022xx C5=x355xx D5=x577xx F=xx3211 F=133211 G=355433 A=577655 B=799877 C=8-10-10-9-8-8 A7=x02020 D7=xx0212 E7=020100 B7=x21202 Amaj7=x02120 C#m=x46654 C#sus2=x468xx F#m=244222
b00-two-es E2 E4 | E2 A2 D3 G3 B3 E4
b01-one-fret E4 F4 | B3 C4 | B3 C4 C♯4 D4
b05a-kink E2 B2 E3 G♯3 B3 E4 | A2 E3 A3 C4 E4 | A2 E3 A3 C♯4 E4
b06-letters E4 F4 G4 | E4 F4 G♯4 | B3 C4 D♯4
b06-lullaby E4 G4 | A3 C4 | D3 F3
b07-halves G3 A3 B3 C4 | D4 E4 F♯4 G4
b07-d-major D3 E3 F♯3 G3 A3 B3 C♯4 D4
b08-one-fret E3 G♯3 B3 | E3 G3 B3
b09-ring G3 B3 D4 | G3 B3 D4
b09f-loop C3 E3 G3 C4 | G2 D3 G3 B3 | A2 E3 A3 C4 | E2 E3 G3 B3
b10-endings G3 B3 D4 | G3 B3 D4 | G3 B3 D4 | G3 B3 D4 G4
b11r-four-roots G2 D3 E2 C3 | C3 G2 A2 F2 | D3 A2 B2 G2 | F2 C3 D3 B♭2
b13-nut E2 B2 E3 G♯3 B3 E4 | F2 C3 F3 A3 C4 F4 | G2 D3 G3 B3 D4 G4
b13-echo F2 C3 F3 A3 C4 F4 | F3 A3 C4 F4
b14-blue C5 | C5 | A4
b14b-target D4 E4 | D4 D♯4 | D4 D♯4 | G4 A4 A4
b14l-door D4 E4 G4 A4 | D4 E4 G4 A4
b15-room C4 D4 E4 A3 | C4 D4 E4 G4 A4 | E4 D4 C4 G3 A3
miab-ch1-shell C♯3 G♯3 C♯4 | C♯3 G♯3 D♯4 | C♯3 G♯3 D♯4 E4
miab-ch2-roots C♯3 G♯3 D♯4 | A2 E3 B3 | B2 F♯3 C♯4 | F♯2 C♯3 G♯3
miab-ch2-easy C♯3 G♯3 D♯4 | A2 E3 B3 | B2 F♯3 C♯4 | F♯2 C♯3 G♯3
miab-ch4-one-fret C♯3 G♯3 D♯4 | D3 A3 D4 F♯4 A4
Thirds [ 'd3', 'm3', 'M3', 'A3' ]
B01 short 15 length(s) [ 0.2188 ] beats 0.3501 half beat(s) 0.3125 scheduled(s) 0.25
B01T standard 5 5 5 4 5
B01T halfDown 5 5 5 4 5
B01T wholeDown 5 5 5 4 5
B01T dropD 7 5 5 4 5
Hz 110 110 beats per second 0
b02-knock 160 0,2,4,6,8,10,12,14/0,2,3,4,6,10,12 | 0,2,4,6,8,10,12,14/0,2,3,4,6,8,10
b05-move 160 0,2,4,6/0,2,4 | 0,2,4,6/0,3,6
b05-room 160 0,2,4,6/0,3,6 | 0,2,4,6/0,3,4
b05f-misses 152 0,2,4,6/0,1,2,3,4,5,6,7 | 0,2,4,6/0,2,3,5,6,7
b05w-sway 96 0/1,2,3 | 0/1,2
b05w-six 192 0/1,2,3,4,5 | 0,3/1,2,4,5
B05S Em bars before D [ 2, 6 ]
b05-tresillo tresillo latest written end of 2& 1.9527
b05f-faithful slow latest written end of 2& 1.9395
b05f-faithful tempo latest written end of 2& 1.9553
B05W cells/beat 2 3 lab cells/min 192 figure cells/min 192 264
B06 up an octave [ [ 4, 7 ], [ 4, 7 ] ]
B07 C D E F G A B
B07 G A B C D E F♯
B07 D E F♯ G A B C♯
B08 A5 relative semitones [ 0, 7 ]
B08S gs G# beats/bars [ [ 7.5001, 6 ], [ 11, 7 ] ] bar 4 MIDI [ 55, 40, 57, 59 ]
B08S swap G# beats/bars [ [ 0, 4 ], [ 7.5001, 6 ], [ 11, 7 ] ] bar 4 MIDI [ 56, 40, 57, 59 ]
B09S bars 16 seconds 48 band seconds 48 F# bars [ 3, 11 ]
B11R tune pitches [ 'E4', 'F4', 'G4', 'D4', 'C4' ] lab [ 'B3', 'C4' ]
B12 022xxx E2 B2 E3
B12 022x00 E2 B2 E3 B3 E4
B12 022000 E2 B2 E3 G3 B3 E4
B13B A2 [ 'E3', 'F♯3' ] [ 7, 9 ]
B13B D3 [ 'A3', 'B3' ] [ 7, 9 ]
B13B E2 [ 'B2', 'C♯3' ] [ 7, 9 ]
B13B B3 [ 'F♯4', 'G♯4' ] [ 7, 9 ]
B14 C5 C♯4 11
B14B 63.25 E♭ pointer 25 cents to E4 75
B14B 63.75 E pointer -25 cents to E4 25
B14B 64 E pointer 0 cents to E4 0
b13-echo full beat gaps [ 0.4 ]
b13-echo little beat gaps [ 0.4 ]
b15-room down 0 last rim 15 last drone 16
b15-room up 17.6 last rim 32.6 last drone 33.6
b15-room late 35.2 last rim 50.2 last drone 51.2
BTS-MIAB positions/attacks 12 16 pitch classes C♯ G♯ D♯ A E B F♯
String 3 [ 'D♯4', 'D4' ]
Figure bass checks 16 forms, 160 bars plus 12 closing hits
B09 B3 string/fret 6/19 5/14 4/9 3/4 2/0
B09F fingerpicking 64 plucks, path positions [ 19, 20, 28 ]
B14 [ 'A C D E G', 'B D E F♯ A' ]
threechord I IV V IV
blues12 I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7
minorblues i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7
b02-shave whole 0 1 1.5 2 3 5 6
b07-joy joy 0 1 1.75 2 3.5 4 5 6
b10-make-something on-three 0 1 2 3 4 5 6
b10-make-something on-four 0 1 2 3 4 5 7
b14l-legato lick 0 0.5 1 2 2.5 3
b15-answer both 0 0.5 1 2 4 4.5 5 6
B13B second attack 0.5 0.667
B12 attacks per bar [ 7, 4 ]
Return target BTS-MIAB#miab-jam
```

</details>
