# Interval · Conversation 10 | Claude Opus handoff

> **SUPERSEDED — STOP WORK ON THIS BACKLOG.** Do not author `u14`–`u33` or the 17-song *Behind the Song* queue below unless Owner explicitly reactivates a specific item. All active learning content, exercise, and practice-routine authoring now follows **[Fret Science × AUG Content, Exercise & Internalization Charter](fretscience-aug-content-charter.md)** (`FS01`–`FS12`).

**Working brief · $0 in new spending · U2 editorial work and a separate song backlog.** This revision supersedes Neon’s outline for execution. Keep the original attachment as historical context. Read this file before using any generic corpus build instructions.

## Start here, Claude

> Open `conv10-pilot/readings/u14.md` beside its figure. Compare the two endings before editing the prose. Can the instrument give the player a musical choice in the first few seconds? Keep the line, change the accompaniment, and make either ending worth repeating. Return one improved draft, a short account of what changed under the fingers, validation results and anything you could not check. Stop there until Owner has tried it. Do not generate the other nineteen lessons, touch live content or begin song studies in this pass.

**Opus** owns the invitation, Tess’s prose, original musical examples, tuning-specific alternatives and editorial checks. **Astra** owns corpus preservation, player state, rendering, event parity and the eventual build. **Owner** directs taste and decides which material merits production. Work one package at a time within available access. No purchases, paid research, outside hires, extra API use or required volunteers.

In the production plan, O04 can use the pilot as a second musical experiment. O16 tracks the existing u13 corrections. O22 covers conditional U2 expansion. A04 protects the meaning of a reveal. A09 and A23 cover musical identity and release verification. Guitar, PC layout and markers can progress independently.

## Protect the existing library first

**Do not run a writing corpus build in this checkout.** At audit, the staging directory had zero source files. The live `dev/content/layers/corpus.json` contains four readings (LX-LENSES, E07, E18 and u13), 101 patch records and two path definitions. In `dev/corpus/store.mjs`, `buildStagedCorpus` creates a fresh layer from staged items only and removes the old layer if that result is empty. Even a single new lesson could displace prior work. This also applies to write-enabled MCP, imports and upserts that trigger that build.

Run these from the Interval root with the existing Node installation.

```sh
node dev/project/handoffs/conv10-pilot/verify.mjs
node dev/project/handoffs/conv10-pilot/verify.mjs --preview
```

The first command is read-only. It validates the three linked sources together, the eight compiled variants, 88 pitch events and positive and negative chord cases. The second creates a **fresh temporary copy**, runs staged lint and dry-run there, appends the pilot to the copied layer, rebuilds, checks, and compares every prior reading, body, example and collection. It prints the output directory. It needs local build dependencies. This is a build fixture without the large audio and art assets. It does not install or publish anything.

- A bare `node dev/corpus/cli.mjs lint` reporting zero inputs proves nothing about the live library. Directory lint on independent files can also flag a new figure as missing before its companion has been registered. Use the linked check above.
- For additional batches Astra must first make the writer preserve the legacy layer or migrate it losslessly. Test empty staging, one new item, repeated build, duplicate ID, intentional replacement, interruption and rollback in isolation. Reject any unexpected change to old content. Keep authoring drafts outside active staging until this works.
- The deterministic app check is `node dev/tools/build_node.mjs check`. The desktop executable and release scripts are separate work. Avoid modifying generated root files by hand.

## What the musical audit changed

### Repair u13 before using it as a prerequisite

The live lesson already introduces FDCAG and campanella. Its C-major table contains several inaccurate entries. Use this table as the correction ticket for the source reading. The live lesson remains unchanged in this handoff. Positions read **string 4 through string 1**, in physical order. UDF contacts use `string:fret`. String numbers do not sort the pitches.

| Family in this walk | Frets 4–3–2–1 | High-G pitches in that order | Root strings |
|---|---|---|---|
| C | 0–0–0–3 | G4 C4 E4 C5 | 3, 1 |
| A | 5–4–3–3 | C5 E4 G4 C5 | 4, 1 |
| G | 5–7–8–7 | C5 G4 C5 E5 | 4, 2 |
| F | 9–7–8–7 | E5 G4 C5 E5 | 2 |
| D | 12–12–12–10 | G5 C5 E5 G5 | 3 |

The family cycle F–D–C–A–G starts here on C. The G grip moves the entire parent shape. Open string 4 in 0787 gives a valid ringing variation. The handoff’s 9887 contains G♯. The live D row 9–9–8–10 contains A, making C6 pitch content. Moving 0003 up twelve frets repeats the C family. Also fix the live closing answer’s reference to open F. A guitar’s top four strings at capo five match **low G** exactly. High G lifts the fourth string an octave.

A CLI result of PLAYABLE checks mechanical constraints. Verify the chord name and hand comfort independently. Before writing frets, check the exact pitches, required chord tones, extrema, reach and melody. Prefer explicit contacts for multi-digit frets.

```sh
node dev/corpus/cli.mjs voicing ukuleleHighG 5433 --root C
node dev/corpus/cli.mjs voicing ukuleleHighG 4:12,3:12,2:12,1:10 --root C
node dev/corpus/cli.mjs show reading u13
```

### Keep the music in front

The u14 pilot compares two versions of one original two-bar phrase. The first string lands at fret 3 in both. High G brings the outside strings into unison on 5433, low G puts them an octave apart. Switch the accompaniment without requiring the player to name a chord. A player who stops after hearing the second ending has still received something useful.

Use Tess Calder’s guidance in `dev/design/TESS_VOICE.md` and `READING_TOOLS.md`. For a full reading aim for 400–650 words, with sound immediately available. One conditional remedy, a plain takeaway, an optional variation and a short close are enough. Keep text, replay and unsupervised playing accessible independently. No required microphone, quiz, save, route change or return visit. A revealed answer is exposure. Until A04 is verified, never treat the current review log as evidence of learning.

### Runtime contracts that matter

| Surface | Authoring rule | Failure case to check |
|---|---|---|
| Reading | Put `[[fig u14-answer \| Leave it open, or close it up?]]` on its own line. Use `?? Answer text` for a check. | `[[check]]` is not the check syntax. Confirm a real check block and a working figure. |
| Collection | `uke-mastery-path` is a new path. Its explicit items list contains only accepted IDs. The pilot contains u14 alone. | `uke-path` ends at u13. Creating a second path does not automatically link them. Verify discovery, Next, Back and direct links. |
| Figures | High-G examples with auto registers enabled generate high, low, baritone and d unless disabled. Check all contacts, pitches and captions. | Open fourth string is G4, G3, D3 or A4 respectively. Baritone is five semitones below low G. D tuning is two above high G. Generation does not rewrite prose or preserve the original melody register. |
| Neck labs | Use a complete `iv-lab` JSON block with `kind: "neck"`, states and explicit playback. Set `dualEdition: true` and `includeD: true` for four visible choices. | In `lab.js`, an active ukulele tuning takes precedence. A matching `byTuning` override bypasses automatic root transposition. Supply coherent roots, labels, contacts and sequences together. |
| Sequences | Use `[string, fret, at, length, velocity]` or supported event objects. `campanella` draws links. Write overlapping lengths for sustain. | Validate nested sequences and each override separately. The reading validator checks state contacts only in selected structures. A drawn arc does not prove audible overlap. |
| Adaptation | A fixed non-dual neck lab may offer Adapt when the current tuning differs and binding permits it. Set `adaptable: false` if a specific setup is essential. | Adapt is conditional. Check register, voice crossing, bass and playable span again. Never imply exact preservation across instruments. |
| Rhythm | `[[tool changes set="C,G,Am,F" mode=pulse strum=chunk tempo=76]]` or `[[tool practice ex=strum level=7]]`. Test the ukulele context first. | Pattern IDs are chunk, split, fan and tima. Jam parts use a separate uke_ prefix. A fixed fan flourish in a sequence is distinct from a metrical triplet grid. |

Look up the existing term IDs `campanella` and `reentrant`. Check aliases before adding a chunk, split-stroke or fan card. Distinguish muted strokes from learning by chunking. Defer optional historical facts until sourced. Keep the project’s 240-character fact limit. Never present a modelled pattern as a verified reconstruction of an artist’s technique.

## Twenty readings, five musical suites

Keep Neon’s IDs. Each row describes a musical invitation and one production check. A suite is a group of four related ideas. A production batch is five readings at most. Start with u14 alone. If it earns a return, finish u15–18, then review u19–23, u24–28 and u29–33 as separate batches. Stop or revise when the next reading merely repeats the last one.

### I · The neck as an arranging tool

| ID and working title | What the player can do | Proof and implementation |
|---|---|---|
| u14 · Two endings for the same tune | Keep one melody and trade open strings for a compact answer. | Use the supplied A/B figure. Test 0003 and 5433 in every register. Leave the full ladder in u13. |
| u15 · Let one voice change the weather | Hear D turn minor, then return to D and compare D7 with Dmaj7. | Branch from the major grip for each alteration. Keep a root before lowering a doubled root. Dm to D7 also changes the third. Solo the altered pitch. |
| u16 · A whole progression under one hand | Comp C–F–G–Am with one small set of strings. Avoid a leap back to open position. | Verify each triad, bass and total shift. Frets 3–7 span four steps but contain five fret positions. Strings 1–3 alone sound identical on high and low G. |
| u17 · Put a fill in the gap | Leave the last two beats free and answer a chord with two notes from its box. | Compare chord tones, pentatonic and major. Resolve the fill to a chord tone. Test the Boxes route and tuning after return. |

### II · Time and touch

| ID and working title | What the player can do | Proof and implementation |
|---|---|---|
| u18 · Make the backbeat disappear | Let a chord ring, then replace beats 2 and 4 with muted brushes. | Compare the same bar at 76 bpm. Confirm the `chunk` lane and the muted event. Leave the chord hand simple. |
| u19 · A thumb note between brushes | Slow down one split pattern until the thumb has a distinct part. | Use `split` and a separate slow demonstration. Compare string 4 by register. Do not describe equal subdivisions as swing. |
| u20 · Fit a flourish into a beat | Alternate a plain arrival with a fan leading into it. | Compare the 12-cell `fan` lane against explicit timed events. Check onset spacing at two tempos. A flourish alone does not change the meter. |
| u21 · One loop, three feels | Move accents on C–G–Am–F while the band stays fixed. | Match tempo and level. First isolate touch and damping, then change the backing. Give a thin accompaniment option. |

### III · Four fingers and ringing strings

| ID and working title | What the player can do | Proof and implementation |
|---|---|---|
| u22 · A roll that changes direction | Try forward, reverse and inside-out rolls on a held grip. | The `tima` preset repeats 4321. Author 1234 and 4231 separately. Compare the first interval in all four tunings. |
| u23 · The thumb keeps going | Pinch two notes together and let the melody answer on an offbeat. | Write simultaneous attacks explicitly. The T-I-M-A preset is sequential. Check which pitch is actually lowest. |
| u24 · Four notes that hang in the air | Hear G4–A4–B4–C5 played with short releases, then let them overlap. | High G uses 4:0, 1:0, 4:4, 1:3. Low G can use 2:3, 1:0, 2:7, 1:3. Test the final reach and offer a shorter release. The original C–D and E–F pairs reuse strings. Call the full scale a mixed route. |
| u25 · A melody with a trail of bells | Trade a plain eight-bar original melody for a ringing one. | Match contour and timing. Provide a low-G line written for that register. Mark hammer-ons as player instructions unless their articulation actually plays. |

### IV · Chord melody

| ID and working title | What the player can do | Proof and implementation |
|---|---|---|
| u26 · Keep the tune above the chord | Hum E5–D5–C5–B4 against C–G7–Am–G and place chords below it. | Check maximum sounding pitch at every onset, including held notes. String 1 need not be highest. A unison or octave indicator alone cannot prove the melody is on top. |
| u27 · Leave a finger for the tune | Compare a full grip and a three-note shell with one moving note. | Verify the string omitted and whether the remaining notes still express the intended harmony. Label an omitted root. |
| u28 · A line inside the chords | Follow C–B–B♭ through C–Cmaj7–C7. Try F–Fm–C as the answer. | Highlight one voice and isolate it. Verify actual finger changes before promising a one-finger move. Confirm the Jam symbols by ear and pitch. |
| u29 · Arrange eight bars your way | Switch freely between melody, shells and pulse in an original piece. | Provide three selectable versions at equal tempo. Keep the final two bars open for an answer. Check what Pin actually restores before promising saved edits. |

### V · The bottom voice

| ID and working title | What the player can do | Proof and implementation |
|---|---|---|
| u30 · Give the bass a different job | Compare Dm7–G7–Cmaj7 with the fourth string in two octaves. | String 4 falls twelve semitones. The lowest open pitch falls five, C4 to G3. Compute the bass from each grip. Fretted strings may still cross. |
| u31 · Walk into the next chord | Keep a guide tone while a bass note approaches the next root. | Write independent low-G and baritone lines. Provide upper-register comping on high G. Verify each attack and transition. |
| u32 · Let the chord answer the thumb | Put soft, displaced chord attacks above a steady bass in an original bossa study. | Separate the parts, then combine them. Specify which subdivisions sound. Avoid treating 3+3+2 and a two-bar clave as synonyms. |
| u33 · One grip in four tunings | Switch registers under a familiar shape, then try keeping the concert pitch. | 0003 gives C, C, G and D in high, low, baritone and D. Compare the actual outside pitches. Link to ub00 for baritone. Verify the active tuning after return. |

## What to return from each pass

1. Return changed authoring sources, IDs, dependencies, the musical comparison and the smallest playable alternative. Check the actual hand position if the instrument is available. State clearly when only playback was tested.
2. Attach the staged file count, variant pitches, check results and any exceptions. Confirm that no unrelated reading, example, path or patch changed. Test the candidate on short PC and phone widths, dark and light, keyboard, Stop, replay and Back. Keep audio quality, physical playability and learning claims separate.
3. Record Owner’s unprompted choice between playing unaided, using a fixed backing and changing the music. If a plain track wins, keep the track and revisit the interaction. Do not turn a preference test into a required lesson.
4. Keep a short handoff with the next file, failing test, rollback and unanswered musical question. Stop when the current allowance is exhausted.

## Separate backlog · Behind the Song

The 17 additional studies remain on hold under Owner’s existing review decision. The planning allocation is five guitar, five ukulele, four bass and three banjo. Keep the three current studies separate. The title candidates are in the Conversation 10 row of `dev/project/ROADMAP.md`. Alternatives separated by a slash are choices for one slot.

The referenced planning document is inside the v11 project ZIP under `docs/04_SONG_LESSONS_BRIEF_AND_LEGAL.md`. It explicitly disclaims clearance. Remove the earlier blanket “ready anytime” exception. No named piece is approved by this handoff. Keep each proposed work, arrangement, recording, reference and decision in a separate record. Use original studies while a decision is pending. This reflects the existing project decision.

After a title is approved, follow the current song brief and `CLAUDE.md` for analysis, original exercises and checkpoints. Check adaptation on the actual lab and instrument. No lyrics, full transcriptions or automatic propagation to every tuning.

## Audit record

- The supplied attachment matched the original project handoff byte for byte. Neon’s 21/21 and cascade figures are historical engineering reports. They do not establish the quality of these proposed lessons.
- This pass checked the current corpus inventory, CLI and builder, `dev/corpus/markdown.mjs`, `store.mjs`, `theory.mjs`, `lab.js`, `play.js` and `readtools.js`. See the pilot verifier for reproducible checks.
- Local Chrome with isolated storage loaded the temporary u14 content at 1366×768 and 390×844. Both alternatives appeared. Selecting the second and pressing Play changed the control to Stop. The initial instrument was guitar and the figure used high G. No claim is made about physical ukulele performance, listening preference, the other nineteen readings or all runtime pathways.
