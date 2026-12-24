# Interval · The next development phase

11 December 2026 · Local build audit and proposed sequence for Astra and Fable

## 01  The decision

**Make one musical idea survive the entire app.** A player hears a change, locates it on the neck, tries it without a hint, changes it in a song and comes back tomorrow to play it again. Interval already contains enough good instruments to do this. The most valuable development work now lies between those instruments.

The best part of this build is the moment a single note becomes a sound, a physical position and a relationship. The weakest part is what happens after that moment. A learner can get credit for exposing the answer. A writer can lose the previous progression after trusting Undo. A high quality setting can leave the most important text on the page nearly unreadable. These are reasons to hesitate before using Interval for real work.

**Tonight I would put Astra on protecting songs and reproducing the renderer defect, and Fable on the PC playing surface, marker optics and one redesigned lesson.** Agree on one fixture before either changes the UI. Reserve a later pass for building more lessons, instruments, rigs and presets. Keep the five places, local-first storage, recorded sounds, Folio materials and Tess’s teaching voice.

### A first milestone worth playing

Start with a familiar four-bar loop in C. Hear C–F–G–C against C–Fm–G–C, hold the common notes in the F chord and follow A down to A♭. Find that movement on another string set. Play the change without the flash. Make it the answer to your own verse, compare both versions at the same level, then save one. Tomorrow Stand offers the exact loop and asks for the change once, without showing the answer first.

This exercises the learner model, harmony interpretation, voicing, marker grammar, audio clock, arrangement, saving and return path. It also gives an experienced musician a reason to use Interval even if they never open a course. The unprompted transfer and the recovered song are the acceptance test.

### What deserves protection

- **Instrument feel.** Whole-neck exploration, the miniature ribbon, common-tone rings, the chord-root diamond and the ability to hear nearly everything are a distinctive vocabulary. Preserve the fretboard as an instrument people can touch.
- **Useful musical depth.** The Circle sketch really did arrive in Jam as C–F–G–C. The chart, the moving neck and the current/next cue belong together. Arrangement, alternate parts, snapshots, MIDI and audio export already have foundations.
- **Teaching craft.** The 95 lesson bodies all contain at least one tool, figure, lab or lens. The strongest song studies connect an audible musical question to playable voices. Keep that specificity.
- **Engineering work.** The deterministic build, shared marks and instrument tables, audio worklets, existing tests, selectable quality tiers, user backups and many local fixtures make incremental repair feasible. A framework migration would absorb effort before addressing the demonstrated failures.

## 02  Release blockers and defects

**P0** means repair before trusting the next release with real work. **P1** means address in the first integrated playing experience. **P2** means expand once that experience works. An observation below describes the tested snapshot. A proposed gate is a requirement I recommend for the next build.

### P0 · A01 · A handoff can replace the song that Undo promises to recover

**Reproduced.** In a fresh profile, open Jam on Four-chord loop, C–G–Am–F. Move to Harmony → Circle, choose Sketch progression, enter C–F–G–C and send it to Jam. The receipt says it came from the Library. Press the **receipt’s Undo**. The original song ID now has the title Your progression and C–F–G–C. Reload retains those changes. The separate toolbar Undo existed before reload. This finding concerns the action the confirmation explicitly offers.

In `dev/src/page/module/08-jam-boot.js:295–318,437–544`, `fillSection` edits and saves the active song. The final receipt restores form, custom loop, groove and context without restoring the saved section or song title. The earlier song-aware receipt is superseded. Library links share the path and need the same regression test.

**Astra** should audition inbound ideas as a temporary draft with an explicit Replace section or Keep as new song action. Until then, snapshot the entire prior state and route both Undo controls through the same command. Capture song ID and revision, sections, selected bar, mix, rig, arc, spice, groove, key, tempo, meter and source location. **Fable** should label source, destination and consequence. An undoable commit must survive reload. Prove this from Circle, a lesson and a deep link into a renamed multi-section song with unsaved edits.

### P0 · A02 · A failed save can announce success

**Reproduced by fault injection.** A test profile rejected only writes to `interval.trackBrowser.v1` with a quota error. Jam still announced “Saved version Your progression …”. This was a simulated storage failure, not a claim that anyone’s storage is full.

`dev/src/page/blocks/00-iv-store.js:332–343` returns false on write failure. `dev/src/band/track-browser.js:93–98,182–195,398–407` discards that return, returns a version and announces success. Versions are also silently sliced to 16. `08-jam-boot.js:321–355` snapshots the song and some app state. Audit the promise of an exact mix against global rig, effect and reharmonization preferences.

**Fix.** Return a verified save result, keep a failed draft in memory, offer retry and export, and show the retention rule before evicting a named version. Test normal save → reload → restore, failed writes, backup round trip and version 17. Explicitly distinguish a rolling history from a version the writer asks to keep. Until fixed, use Settings → Your data → Back up to a file before imports, and keep the file outside the working folder.

### P0 · A03 · The coach mistakes revealing for remembering

**Reproduced.** Open `#/library/B03` and expand Check your answer. In `interval.srs.v1` the reading earns one right answer, streak 1, a 100% score and 1 day until review. Collapse and expand again. It earns two right answers, streak 2 and 2.5 days until review. The learner gave no answer.

`dev/src/page/module/07-library-stand-practice.js:437–443,1439–1472` sends a successful outcome on every open. `practice.js:375–400` assigns a perfect score when the denominator is absent, can complete a course step at 50%, uses 80% for matching standalone steps and the scheduler uses 75% for success. Level is a field on the exercise record, so adjacent levels can share a streak. Circle writes `nextDue` directly in `dev/src/fretboard/circle.js:225–246`. The scheduler reads `dueAt`, and `sliderule.js:382–402` writes its own schedule.

**Fix.** Record opened, attempted, hinted, revealed, self-rated, verified and transferred separately. Only a qualifying attempt changes mastery, once per attempt ID. A reveal can help the learner without moving the review date. Preserve historical activity and distinguish legacy confidence. Test repeated opens, 0/0, an interrupted session, hints, no-mic practice, changing levels and a different tuning. One shared policy decides what counts and why.

### P0 · A04 · A marker inscription can shrink to half size

**Reproduced on the rendered label.** At 1366 × 768, DPR 1, load `#/fretboard/shapes?box=all` on High. The B-string C at fret 1 has a 27 px square face and computed 15 px font. The bright center glyph measured about 6 × 6 screen pixels. Switch to Standard and back to High. The face and font stay the same, and the glyph measures about 11 × 12 px. A separate cold run produced approximately 5 px. The defect affected the whole board. Marker selection and release tests can pass while the letters are this small.

The canvas text draw scale observed on a 2334 px backing layer changed from about 1.08 to 2.20, both times on High. This points to the transform captured when the mask is built. `dev/src/page/blocks/19-fw-script.js:2105–2133,2155–2190,2520–2526` uses a live SVG screen transform while composing labels. The cache signature includes text and font size but does not explicitly include that transform. An entrance animation or a stale mask is a **hypothesis**. Verify by recording matrix, font readiness, display scale and invalidation before changing the shader.

**Fix.** Bake the label in stable board-local coordinates. Apply press, travel and entrance transforms to the assembled token. Compare actual rendered glyph bounds after cold load, resize, quality change, theme swap and reduced motion. Keep glyph height within 1 CSS px at equal final geometry. Check compound labels separately. Fable approves the reference sizes. Astra owns the mask and pixel tests.

### P0 · A05 · The local release cannot pass its own checks

`node dev/tools/build_node.mjs check` passed. `python tools/release.py check` failed for all six listed artifacts. `release.json` still describes `2026-12-06.pc-uke-6`. This is understandable during development. Do not publish or relabel simply to make the check green. The CSS gate measured 331 distinct raw hex values against 328 allowed. The cascade and glow gates passed.

The folder has no Git metadata. The local state page, plan and package counts also disagree. The latest track data contains **66** entries, with seven pilot IDs. The UI showed 67 whole tracks including a local loop. Nine readings carry kind song, of which three are Behind the Song and six are how-to readings. The rehearsal material and the release-state narrative must be reconciled before anyone resumes an old package.

**Fix.** Preserve this folder as a baseline and reconcile it with the intended Git checkout before parallel implementation. Record source and artifact hashes. Run the Node and CI builds from the same source, restore the palette budget, verify an upgrade with existing saves, then generate the manifest once. Publish separately with explicit approval. Never replay the cumulative ZIP patches onto these files.

## 03  Desktop, phone and visual identity

### P1 · D01 · Give PC a playing surface of its own

At 1440 × 900, Stand devotes a long strip to a single start action and offers Start set a second time immediately beneath it. The lower half has little work to do. Practice spends the first two cards on a daily set and a course. Library leads with song studies even for a new player. Jam’s four cards end halfway across the screen, the neck covers a small hand window and the controls sit well below it. Build then covers about 880 of 1366 horizontal pixels with a modal sheet. The player loses sight of the instrument while working on the song.

**Design by available width and height.** Start from the usable rectangle after OS scaling, browser zoom and any navigation rail. These are prototype ranges, not physical monitor breakpoints. The neck, current question and transport have priority. Preserve a distraction-free play mode.

| Effective space | Recommended composition | What stays within reach |
| --- | --- | --- |
| 1024–1279 or very short | Compact rail, one toolbar, full-width stage. Switch the inspector underneath or open it on demand. | Active chord, nearby frets and Play/Stop. Never shrink the glyph to fit all 22 frets. |
| 1280–1599 | Put the chart above the neck. Let the whole neck take the width in Explore. In Jam or Practice use a collapsible 300–340 px inspector beside a focused window. | One level of options, one musical prompt, transport directly attached to stage. |
| 1600–1999 | Split lesson text and pinned live instrument. In Write, keep section list, chord blocks and inspector visible. Allow adjustable divider and reset. | Loop range, compare, save state, cue for the next change. |
| 2000+ or ultrawide | Offer a deliberate dual view. Compare shapes or two takes at one scale. Center a single stage when there is nothing to compare. | Shared playhead, keyboard focus, synchronized selection. No scattered controls at screen extremes. |

At 1366 × 768 reserve roughly 56 px for the top bar, 48 for scene controls, 72 for the chart, 320–345 for the board and 52–60 for transport. Spend remaining space on the prompt, low-profile legend and feedback. Let secondary detail scroll independently. At 1093 × 614 equivalent, prefer a hand window with a ribbon. Never count a partly hidden fret as visible.

**Acceptance.** Test 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080, 2560 × 1440, 3440 × 1440 and 3840 × 2160. Test 100/125/150/200% OS and browser scaling in representative combinations, dragging between displays, snapped windows, compact laptop height and reduced motion. The current desktop test logged a 706 px stepper against 600 and Intervals fill ratios of 0.69 at 1920 and 0.79 at 1440 against >0.97. Fix the actual stage and assess whether an intentional hand window needs a different coverage test.

### P1 · D02 · Repair the narrow layouts at their source

At 390 × 844 the Neck’s Show, Labels, Compare, Calliper, Listen and Boxes collide beneath the ribbon. Compare, Calliper and Listen each had 44 px available with 49, 58 and 53 px of content respectively. The outer document still measured exactly 390 px. A global overflow test missed it. In Jam the Build button extended to x=400 and Listen had 53 px inside 44. Modes gave most of the first screen to choices, leaving barely one row of the rule. Circle placed its bottom wedge under navigation at first view.

`dev/src/lenses/src/atlas.js:264–272` forces the neck toolbar into a single row with shrinkable menus. `dev/src/page/blocks/60-iv-nav.css:40` supplies the general wrapping rule. Give the container one owner. On phone, make the primary row Play, Whole/One string, Labels and More. Place comparison, measuring and listeners in a well-labelled second sheet with a visible active-state indicator. Keep Play, tempo, loop and Build in Jam. Nest the input source under Listen. Move the scale or circle ahead of its secondary controls.

Test 320/360/390/430 CSS px, landscape, large text, long key spellings and safe-area insets. Check visible sibling rectangles, label overflow, element at the touch center, focus order, last scrollable control and the space above the dock. Use a 44 px project goal for frequent touch actions. A deliberate scroller needs a visible continuation and keyboard navigation.

### P1 · D03 · Make Folio recognizable at every depth

- **Palette.** Sample a small family from the existing token set. Try paper #F4F1EA, raised stock #FAF8F3, ink #1C1A17, secondary ink #4A463F, night stock #1E1E1E and graphite #181817. Reserve cinnabar for home/root and cobalt for a musical difference. Use quiet navigation cloth and one selected edge. Primary buttons currently switch among black, red and blue, making priority harder to predict. Standardize the action ink and audition day/night contrast on real screens.
- **Type.** Keep Newsreader for the musical question and reading prose, Instrument Sans for commands, and the existing accidentals face. Prototype 24/29 headings, 17–19 px reading text at 58–70 characters per line and 14–16 px controls. Use tabular measures and tempo. Shorten long course titles. Avoid filling cards with tiny upper-case metadata.
- **Surfaces.** Use paper for reading, a recessed playing surface for changing music and a single raised layer for actionable cards. Keep shadows for objects that move. Replace nested bevels, pill stacks and repeated hairlines with spacing and hierarchy. A lesson card should offer one sound, one objective and its duration. A track card needs groove, key/meter, role and a preview. A drill needs the target and last useful result.
- **Icons and assets.** Start from `dev/design/LEXICON.md` and `15-fw-icons.js`. Use one 24-unit pen family, inspect at 18/24/48, and pair ambiguous marks with words. The location-pin reading of Jam and the difference between Listen and Mic deserve recognition tests. Use playable miniatures of the actual riff or voicing as cover art. Give Stand one signature motif based on the real notes of the saved idea. Keep paper grain at physical scale and avoid adding a separate decorative image catalog.
- **Language and access.** Make the route name and page heading agree, for example Circle of Fifths with Fifths Compass as a subtitle. Name the two chord destinations Chord shapes and Chord book. Preserve plain-language search aliases. Show shortcuts beside commands, keep focus visible through redraws, restore focus to the trigger after a sheet closes and announce changes once per phrase. Use an arrow-key neck with a single tab stop and a text alternative for string, fret, pitch and role. Verify with a screen reader before claiming coverage.

## 04  Marker materials, motion and high resolution

**Give the tokens the same product priority as the audio engine.** They have to answer three questions at playing speed. What is this note? What is its job? What is happening to it now? Inspect them from a seated playing distance at actual size before inspecting the finish at 400%.

### M01 · Keep the physical vocabulary and strengthen the differences

The day scene is already distinctive. Night’s illuminated B-string C throws a believable warm edge onto its neighbors. In a dense night map, some faces toward frets 12–22 fall into the dark end of the lamp, and long black shadows compete with string lines. In Chords, the second inscription sometimes feels like a speck. The response should be optical correction, simpler context and controlled reflectance.

| Musical function | Object and finish | Recognition from playing distance |
| --- | --- | --- |
| Key center | Square, eased edges, deep cinnabar lacquer, warm inlay | Keep a strong square silhouette even at the nut. |
| Current chord root | Diamond, same lacquer, upright lettering | Size by visible area. Protect the four corners from neighboring rings. |
| Active chord or scale member | Satin ebony with pale inlay by day, bone with dark engraving by night | Keep grain fine, orient it consistently, use a large open counter in B, D and 8. |
| The note that changes | Blue ceramic hexagon with porcelain inscription | The flat sides survive monochrome. In A/B use solid versus open and label the pair. |
| Available and peripheral notes | Outlined disc, named thin wafer where needed, small context dot elsewhere | Lower relief and contrast in the periphery. No chrome around every possible note. |
| Relationships and sound | Rings on the surface, light from the struck token | Unison gets two rings. Octave or coming-next gets a distinct ring treatment and local legend. Keyboard focus has its own outline. |

Those roles already have a basis in `dev/design/MARKERS.md`, `dev/src/page/blocks/56-iv-marks.js` and `dev/src/folio/folio-lit.js`. Treat brass as a reserved accent where its meaning is already established. Do not assign a new material to each drill. Use one light model for face, rim, glyph, side wall, paper, strings and cast shadow. Avoid broad glare over the letter, uniform black haloes and highlights that rotate with the glyph.

**Prototype optical sizes.** On a 28–34 CSS px face, start with a 12–15 px visible capital, then verify from a guitar chair. Protect flats, sharps and narrow numerals. Reserve space for a full accidental. Show one primary inscription by default. If a root/degree pair cannot keep a readable second line, let the player switch between Note and Degree or put the relationship in the selection readout. Enlarging a back buffer cannot recover a tiny inscription.

### M02 · Make motion describe the contact

| State | Proposed behavior to audition | Invariant |
| --- | --- | --- |
| Rest and hover | Stable contact shadow. Subtle edge lift on pointer hover only. | Silent until played. Hover never becomes a musical role. |
| Press and hold | Begin within the next painted frame. Try a small compression, tighter shadow, then a distinct armed state after the hold. | No flash or scored note from a pan. Keep the hit area fixed. |
| Strike | Attack catches the bevel at the scheduled onset. The face retains ink. Light falls onto nearby paper in proportion to velocity. | A single onset produces one sound and one visible attack. |
| Slide and carry | Shadow separates as the object lifts. When a new fret is crossed, articulate its pitch once. | No ghost token, stuck contact or hot spot after cancel, blur or a second finger. |
| Release and sustain | Settle back into contact over roughly 90–140 ms as a starting range. Decay follows the sound and stops on mute. | Selection can remain after the sound dies. Stop clears pending light and sound. |
| Reduced motion or low power | Use a short static edge and an outline. Simplify grain, reflected light and penumbra first. | Keep labels, semantics, contrast, timing and hit targets. |

The gesture code uses `armed` after a hold. `dev/tests/press.py.txt:54–58` demands a fixed 0.955 scale and continued `down`. Decide on the behavior together and test a state sequence and tolerance band. The gesture run settled about 12.3 px from a fret line. Test pan inertia separately from articulation before adjusting the threshold. Include mouse, touch, stylus, arrow keys, held notes, rapid repeats and slide interruption.

**Approval board for Fable.** Render unison, octave, next chord, split comparison, the same selection with labels off, sharp/flat labels, multi-digit degrees and a ringing chord. Cover frets 0–3 and 17–22, dense and sparse boards, day/night, left-handed, capo and a re-entrant instrument. Compare static, sounding and fallback at 1× first. Ask a player to identify home, current root, difference note and next target with the legend hidden, then ask what they hear. Proposed gates are 9/10 correct role identifications in each theme, a 4.5:1 local target for the primary inscription and no frame where glare erases an accidental. These are design targets requiring actual testing.

### M03 · Make high fidelity optional, legible and measurable

The present system is more advanced than the settings alone suggest. `68-iv-scale.js:28–89` sizes the interface automatically in quarter steps and exposes Desk, Seat, Room and Off preferences. It also changes window metrics, DOM rectangles, pointer coordinates, SVG matrices and hit testing globally. `07-iv-quality.js:121–122` sets 6/16 megapixel ceilings. `19-fw-script.js:2084–2098` raises Folio resolution to device density within limits. Four board canvases were visible in these captures.

| Browser test surface | App scale | Effective layout, rounded | One measured board layer |
| --- | --- | --- | --- |
| 1366 × 768, DPR 1, High | 1× | 1366 × 768 | 2334 × 654 |
| 1920 × 1080, DPR 1, High | 1× | 1920 × 1080 | 2890 × 726 |
| 2560 × 1440, DPR 1, High | 1.5× | 1707 × 960 | 3254 × 817 |
| 3440 × 1440, DPR 1, High | 2× | 1720 × 720 | 4335 × 981 |
| 3840 × 2160, DPR 1, Standard | 2.25× | 1707 × 960 | 3251 × 817 |
| 3840 × 2160, DPR 1, High | 2.25× | 1707 × 960 | 4335 × 1089 |
| 1920 × 1080, DPR 2, High | 1× | 1920 × 1080 | 4335 × 1089 |

**The 4K and 1440p layouts have almost the same workspace.** That is useful at a distance. A writer at a desk may want the extra space for a second part. Expose three clearly independent decisions.

- **Workspace.** Retain Auto and distance preferences. Add an explicit size preview and compact/comfortable layouts. Let the neck and its inscriptions grow independently of the menus. Keep a reset at every scale. Gradually replace global geometry patches with container measurements and one reversible board coordinate transform.
- **Live detail.** Offer Auto, Efficient, Native and High with a readout of the actual board pixels and any limit. Prototype an optional Ultra mode for selected or still boards at 1.5–2× physical density only after profiling. Four 4335 × 1089 RGBA8 layers alone would be about 72 MiB at four bytes per pixel, before intermediate textures. Actual GPU memory needs measurement. Cap the total visible scene, tile or cull offscreen regions, respect hardware limits, and never sacrifice note timing for shadows. Return to full detail after idle with hysteresis.
- **Export.** Keep the archival SVG/print path in `dev/src/fretboard/fb-export.js`. Add a separate material-rendered PNG at 2560, 3840 and optionally 7680 px width. Preserve aspect or offer a framed 16:9 sheet. Tile very large exports, wait for fonts, freeze the musical frame, exclude controls and test edge seams. Offer 8K export before committing to 8K live playback.

For each mode compare identical strokes and labels at DPR 1/1.25/1.5/2/3, both themes and the same audio quality. Check pointer-to-note identity across the entire board after zoom, scroll and monitor changes. Browser viewport emulation demonstrates layout and backing sizes. It cannot certify the physical GPU, HDR, a 120 Hz panel or viewing distance.

## 05  Tool and teaching critique

### The first five minutes

The instrument picker has a useful miniature neck and a clear question. Preserve the skip path. After instrument selection, offer three optional intentions in context, **learn my first change, work on a weakness, write or jam**. Let experienced players dismiss the choice permanently. The first actual action should be hearing a note or chord, with tuning available immediately. New musicians should not start by being tested on string 5, fret 7 unless they choose that challenge.

The Stand call to action did open Note Finder in a fresh local profile. Before the first drill, Stand displayed 90 bpm while after initialization the header displayed 92 and the card still read 90. Track the ownership of the effective tempo before and after the late Band and Rhythm modules arrive. A written example can have a separate reference tempo if it says so.

| Surface | Keep | Next change and proof |
| --- | --- | --- |
| Stand | Real resume, pins, daily set, short musical facts | One primary action. Show the next playable task, expected time and why. Offer the last draft or lesson on the right. A new learner and returning writer should land in different useful states. |
| Fretboard and Boxes | Ribbon, CAGED entry points, comparison, interval geometry | Keep the chosen pitch anchored through view changes. Tell the player which note moved and why. Show full legend only when needed. On short screens avoid tags cut off at either edge. |
| Chords and Chord book | Named scale context, inversion and voicing controls | Separate finding a grip, understanding its voices and carrying it into a progression. Audition exactly the selected strings, preserve inversion, show common fingers and send that voicing intact. |
| Modes | Same root versus same notes, drone and recall | Default to a two-row comparison with one changed tone. Put the drone and two sounds beside the rows. Keep all seven modes available. At 1366 the inspector cuts off its right edge and abbreviates meaningful names. |
| Circle | Direct musical sketch, audition, degrees | Make “Play a chord” and “Add a chord” unambiguous. The empty state advertises tapping chords even when the handler only appends in Sketch mode. Label 12-chord limit, provide reorder, redo and a safe draft transfer. Test minor and modal contexts. |
| Library and search | In-reading instruments, reference depth, glossary, song reductions | Put Continue and instrument-specific starting paths above repertoire for novices. Add filters for instrument, prerequisites, technique, time and intent. Shorten the phone placeholder. Remove doubled chapter numbers visible in Creep. Make global search a direct action, with distinct tool, lesson and drill results. |
| Practice | 18 quick drills, six courses, Tap/Play/Wait, next step | The drills begin below two large cards on phone. Show one resume card and a compact drill/course choice. Let Stand own the daily set. Practice should start a chosen skill in two actions and explain any recommendation. |
| Tuner, Listen and Partner | Inline tuner, no-clock mode and answer phrases | One input selector and one clear state for input, monitoring and coaching. Offer reference tone, manual answer and replay without mic. With low confidence, say the note was unclear and exclude it from grading. |
| Jam and Track Browser | 66 arrangements, part roles, snapshots, export | Replace Change, Build and overflow ambiguity with clear Browse, Edit and Save version actions. On PC dock the editor. Preserve the player’s mix while previewing. Keep the song visible as the player changes a note. |

### The teaching system should know what the player actually did

`content.json` has 183 readings, 208 examples, ten collections and an empty missing list. The inventory has 320 terms, 136 facts, 169 progressions and 162 Partner licks. Of the readings, 149 are assigned to guitar, 20 ukulele, 8 bass and 6 banjo. Inspect actual coverage by instrument and tuning before advertising parity.

| Body type | Count | Tool, figure, lab or lens anywhere | In first three blocks | Has a Check block |
| --- | --- | --- | --- | --- |
| Lesson | 95 | 95 | 83 | 92 |
| Reference | 54 | 54 | 12 | 52 |
| Song category | 9 | 9 | 3 | 8 |
| Study | 2 | 2 | 1 | 2 |
| Question | 23 | 19 | 7 | 0 |

These are structural counts. A figure is an opportunity to act, and a Check can simply reveal text. Do not force a quiz into an indexing page. Inspect whether the learner is asked to predict, hear, do, explain and reuse the musical idea. B03’s first figure is block four and the first phone screen is all prose. Creep has 16 labs, 11 tools and eight chapters. Give it a short audible route and optional branches. Preserve the longer analysis for readers who want it.

### One model lesson for Fable

- **Sound before explanation.** Begin B03 with “Play these two shapes. Listen for the string that stays still.” Give Em and Am large audition targets immediately. Follow the existing fingering and pitch checks. A quiet mode works with headphones or manual play.
- **Commit an answer.** “Which note can keep ringing?” Let the player point, sing or play. Identify a specific string when there is more than one possible common pitch. Offer a replay, then isolate the two voices, then reveal.
- **Give useful feedback.** A right answer earns a short comparison with the other voice muted. A wrong answer gets the nearest useful contrast. An ambiguous microphone result earns another try without penalty. Separate self-report from verified pitch or timing.
- **Fade support.** Repeat with the cue hidden, reverse the movement and move it to another position. Make one two-bar ending from the pair and keep it as a draft. Show the learner what to revisit and how to make the next repetition easier.
- **Return.** Next session, ask for one cold attempt before the demo. Carry the skill across a different chord pair. Keep tempo fluency, pitch knowledge, fingering and creative use distinct. Never infer finger placement from pitch alone.

Model the record as skill, target, instrument/tuning, relevant position, task level, cue amount, response modality, confidence, timing and result. Preserve observations separately from scheduling. Keep local storage compact with versioned summaries. A learner may override or dismiss an assignment. Compare delayed unaided recall and successful transfer across a short pilot before expanding to the additional U2 readings or further approved repertoire.

## 06  Songwriting, the Music Brain and sound

### P1 · B01 · Make songwriting a first-class activity inside Jam

Offer **Play / Write** inside Jam and a Write a song entry on Stand. Use the same underlying document. Give Write an editable chord strip, section rail, pinned neck or piano guide, audible selection and a collapsible inspector. The writer should always see the working title, save state, song key, range and current version. Keep the existing track browser as the source of arrangements and players.

- **Capture.** Start with two chords, a rhythm or a selected phrase from a lesson. Save a named local sketch immediately with an honest status. Provide keyboard chord entry, tap entry and step input. Add a lightweight lyric or intention note per section before considering a full notation editor.
- **Develop.** Duplicate verse to chorus. Lock the bass, highest note, rhythm, position or shared fingers. Ask for three playable destinations ranked by the writer’s constraint. Play what changes, show the movement on strings, explain one consequence, then let the writer choose. “Keep my top note” is a better default control than an unexplained amount of spice.
- **Compare.** A/B two complete versions at matched loudness on the same bar boundary. No permanent changes during audition. Promote only the chosen change, keep the rejected alternative recoverable, and make Undo independent of which panel launched the action.
- **Finish.** Bring MIDI, WAV and printable chord sheet actions to the document. Explain which export includes the current rig, mix, tempo and variations. Preserve repeats, pickup, guide melody, individual chord durations, slash bass, section energy and attribution. Verify by reopening and comparing events.

Success is an eight-bar original sketch saved, revisited and changed the next day without losing either take. Avoid a sixth navigation destination or an immediate expansion into a full recording workstation.

### P1 · B02 · Correct the meaning of a chord before adding more intelligence

**Runtime observation.** On Circle → Jam, the visible opening C is I, home. While that same C–F–G–C progression played, `IntervalBand.brainTelemetry()` reported secondary dominant and tonicization on C, then predominant and half cadence on F. The alternative V/IV reading can be meaningful with evidence. A fifth relationship alone is too weak to override the plain tonic by default. Keep plausible alternatives and show the reason for them.

`music-brain.js:71–138` checks secondary dominants before tonic, infers half cadences from a predominant moving to V and wraps the final chord to the first by default. Teach the difference between an arrival and movement inside a phrase. Add a finite-versus-looping flag, phrase boundaries, mode spelling and evidence such as alterations or a prepared resolution. Test plain C–F versus C7–F, a ii–V that continues versus one that ends, a borrowed iv, a modal vamp and deceptive motion. Use musician-reviewed expected readings. Include a legitimate ambiguous case.

**Segment mismatch.** I passed every catalog track through `buildTrackV2Song` and the arranger with the Brain loaded. All 66 produced events. There were 1,352 bars and 1,372 chord marks, with split bars in four arrangements. Four Chords in G yielded 37 marks and 36 analysis entries. `dev/src/page/band/03-arranger.js:473–492,558–562` feeds the first segment of each bar to several planners while the event path emits each change. Later segments can fall back to local voicing. A bar summary is fine, but the current-chord explanation and constraints must address the sounding segment.

**Timing contract.** `moments.js:171–177` limits table figures to the 16-step grid. `03-arranger.js:551–552,579` passes an object and a number to `adaptMomentToMeter`, then looks for `.d`. `music-brain.js:460–498` expects a kind and meter specification and returns events. A 10-step shape passed this way yielded default 4/4 with no drum map. The director normally guards that path. This is an integration gap, not evidence that every odd-meter backing track fails. Unify the representation and test the directed result or keep the explicit restriction. The coupled clock is constructed conditionally and the visible call in this arranger offsets bass. Verify full ensemble interaction from scheduled stems before promising coordinated drummer/guitar behavior.

### A shared musical model

Centralize musical meaning in small pure modules behind a stable interface. Leave drawing, coaching, saving and scheduling in their own components. The current instrument, pitch, mark, transport and storage owners are useful starting points.

| Boundary | Minimal contract | Prove it with |
| --- | --- | --- |
| Instrument and pitch | Written and sounding pitch, octave, spelling, temperament/reference, tuning ID, display order, physical string, fret and capo | Same MIDI on two strings, Drop D, seven-string guitar, high-G uke, baritone, short banjo fifth string, left-handed display. |
| Composition | Stable revision, sections and segment IDs, rational start/duration, meter groupings, harmony, voicing, articulations, melody and locks | Split-bar sus resolution, slash chord, 5/8 and 6/8, transposition, save/undo and reopen. |
| Analysis and planning | Local key and alternate readings with reasons, voice IDs, playable positions, candidate cost breakdown and phrase boundaries | Visible label, expected tones, actual notes, chosen string paths and changes after reharmonization agree. |
| Performance | Immutable scheduled event with run ID, event ID, segment ID, voice, pitch, contact, velocity, onset frame and release frame | Playback, neck, haptics, Practice, Partner and export reference the same event. Stop cancels that run. |
| Observation and teaching | Detected pitch/onset with uncertainty and input latency, user intent, hint state, target, result and skill evidence | A noisy pitch is ungraded. The same note on an unknown string receives pitch credit only. |
| Storage and migration | Versioned local document, draft and history, explicit save result, source context and optional round-trip snapshot | Old backup, forced quota error, restore and the same normalized document after reload. |

Start with read-only adapters around `05-iv-instruments.js`, `01-core-dom-theory.js`, `page/band/01-harmony-voicings.js`, `dev/src/lenses/engine`, `music-brain.js` and the corpus validators. Choose a single internal string convention, explicitly translate high-string-first contacts, low-to-high grip text and engine indices at the edges. Keep authored spelling. Re-entrant strings defeat shortcuts based on pitch order. Replay the same fixtures through old and new implementations, then move one consumer per commit. A single giant global object would recreate today’s coordination problem.

### P1 · B03 · Put sound and light on the same timeline

Keep the audio-frame transport in `dev/src/page/band/04-catalogue-templates.js:859,1153–1196` and clock API in `06-public-api.js:494–497`. Align lesson scores, quick auditions, Jam, Partner, click, animation and haptics with it. `02-context-audio.js:117,350,383` still uses timed callbacks and `19-fw-script.js:2543–2544` can retry visual placement for up to four animation frames. A delayed drawing should catch up to the audible position, never restart the attack. Separate the press cue from the sounding cue.

- **Prepare and cancel.** Prime the selected first notes, keep one sample map and one transport owner, cancel stale preview loads and alternate takes by run ID. Stop wins across count-in, a pending download, seek, quality changes, a background tab and returning from a sheet. Keep the previous playable sound until its replacement is ready.
- **Listen critically.** Build short deterministic references for quiet fingerstyle, repeated single note, open chord, palm mute, distorted low strings, soft keys, exposed bass, swing, odd meter, full arrangement, count-in and loop seam. Blind A/B acoustic vs HD, rig on/off, voice transitions and room tails at matched level. Review each stem and the mix on headphones, laptop speakers and a real guitar interface. Check attack, variation, release, string choice, bass/kick separation and fatigue. Keep the project’s existing recording and credit rules.
- **Measure.** Proposed initial targets on nominated reference hardware are warm action to scheduled sound under 30 ms at p95 on the wired setup, scheduled output to drawn onset within one 60 Hz frame at p95 after latency compensation, no unexpected sound after cancellation, zero audible underruns in 20 minutes and zero clipped/invalid samples in the reference renders. Log input, scheduling, device output and presentation separately. Calibrate Bluetooth separately. Use a physical loopback and camera for end-to-end verification before making any latency promises.
- **Respond musically.** Have Partner echo one identifiable feature, leave space, then alter one variable. Expose a “listen to my rhythm” or “answer my ending” aim and let the user replay both phrases. Avoid coaching claims about timing or touch on low-confidence or contaminated input.

The local Jam probe observed nonzero peaks on a 48 kHz Web Audio branch during playback and zeros at a sample taken 2.1 seconds after Stop. The tuner core passed 370 synthetic cases with 0.62 cents worst clean error. These checks establish output and synthetic pitch behavior. Tone quality, physical latency, room noise and real microphone reliability remain listening and device tests.

## 07  Performance, reliability and source ownership

### P1 · E01 · Account for installation and playing separately

The existing `budget_bytes` check failed. It recorded 11.738 MB raw for Fretboard, 11.728 MB for Library and 11.752 MB for Jam, excluding its separate recording totals. Their ceilings are 2.465, 2.224 and 2.196 MB respectively, rounded. Repeating these numbers as first-paint cost would be misleading. Service worker installation contributes heavily.

| Experiment | Result | Interpretation |
| --- | --- | --- |
| Cold Stand, 390 and 1440, intercepted requests, worker blocked | 17 requests, 2,285,763 raw bytes at the capture | Useful estimate of the foreground path. The served page itself is 1,449,667 bytes, about 453 KB locally gzipped. |
| Fresh Stand, real worker on local HTTP | 131 requests and 15,464,719 raw bytes in a six-second observation, including three index responses | Worker lists both root and index. Shell list contains 112 URLs worth 13,171,884 raw bytes including both copies. This local server had no compression. |
| Fretboard desktop, one warm-up trace | 33,457,146 instrument-path bytes requested including standard and HD parts | Trace start time varies. Stage the first useful register, escalate on demand and deduplicate. Check impact on the first strum. |
| Stand → Note Finder, then offline reload | The drill reopened offline | Protect this capability when revising the shell. Uncached audio readiness is a separate promise. |

**First steps.** Keep the critical shell small, deduplicate the navigation document, separate optional offline packs and request the active lesson instead of all 2.93 MB of lesson bodies after generic input. Profile a clean return, explicit download, a slow connection, airplane mode and an update. Measure bytes to usable, time to first audible note, post-load background transfer and complete offline install as four independent budgets. Ratchet the actual per-route foreground baselines down. Retain 1.5 MB raw as a stretch goal, and report compressed transfer separately.

### P0 before promising bounded offline storage · E02

In an isolated local worker cache, after the drill opened I observed seven sample-path entries with four represented in metadata. After 18 concurrent instrument-map requests plus background activity there were 32 real entries and eight represented. The metadata record itself was excluded from the 32. The app can underreport usage and evade its intended eviction policy. This is evidence of lost accounting, not a measured 80 MB overrun.

`dev/src/pwa/sw.js` reads, mutates and rewrites the whole metadata map per fetch. Serialize updates or use atomic records, reconcile against cache keys after worker restart, measure uncertain sizes and remove orphans. Include an audio revision in cache identity. Shell installation suppresses individual failures and removes the previous cache on activation. Keep a last-known-good version until critical files are complete. Test simultaneous requests, a failed install, changed sample content under the same URL, the 120-entry/80 MiB limits and status after restart.

### P1 · E03 · Untangle by responsibility

The split source tree is a useful beginning. The generated root still combines the page and major runtime systems. `05-udf-studio.js` and `08-jam-boot.js` are each substantial and cross feature boundaries. Transport appears in a file named catalogue-templates. Practice and Partner mix long-lived state, UI and scheduling. Keep the app static while making owners explicit.

- Extract the transaction, learning evidence and scheduled-event interfaces first. Give every late feature a predictable load, mount, update and dispose path with cancellation. Measure duplicate listeners, orphan animations, retained audio nodes, worker activity and heap after 30 route cycles.
- Use container-based sizing around the stage. Quarantine global prototype wrapping. Prefer one canvas budget for visible boards, dirty regions for changes, retained glyph masks and no unneeded animation at rest. Instrument frame times while actually strumming and resizing.
- Add a source/output map generated from the build. Work in `dev/src` and the corpus toolkit where applicable. Check which root scripts remain direct sources before editing them. Do not edit assembled page blocks, `index.html`, generated JSON or bundles manually. One integration owner rebuilds and checks outputs. Verify that reports and packages remain outside publishable assets.
- Keep the cheap push gates. Add focused local checks for the changed feature and a deliberate full browser pass at release. The current CI reserves browser work for manual runs. Replacing brittle selectors and using stable test entry points will pay off faster than expanding the suite indiscriminately.

## 08  The Astra and Fable roadmap

**Suggested division of responsibility.** Astra owns correctness, data, rendering implementation, timing, migration, performance and integration. Fable owns flow, information hierarchy, art direction, interaction specifications, teaching design, task copy, visual references and experiential review. The split reflects the dependencies in this folder. Reverse the names if the working roles differ.

| Sequence | Astra owns | Fable owns | Exit together when |
| --- | --- | --- | --- |
| 0 · Tonight, baseline | Fingerprint this copy, reproduce A01/A02 and capture save/restore tests before touching code. Capture cold versus rebuilt masks for A04. | Annotate Stand, Note Finder, Neck and Jam at 1366 and 1440. Build the day/night marker comparison board. Script the four-bar task and feedback. | Both can run the same song fixture. Agree on state names, optical sizes, grading semantics and source ownership. |
| 1 · Protect work and learning | Fix draft/undo and false saves. Move reveal and ungraded events out of scoring. Fix transient glyph transforms, cold cache accounting and release checks. | Write consequence labels, recovery, empty and retry states. Define the task outcomes and marker reading test. Redraw the phone toolbar. | Reopening answers never earns credit. Both Undo paths recover the song after reload. Writes fail visibly. Glyphs are stable. Phone actions fit. |
| 2 · Perfect one surface | Implement local geometry, responsive layout and label sizing. Add per-surface pixel budgets, timing instrumentation and input cancellation. | Ship the shared control, card, type and icon system on Stand → Note Finder → Neck → Jam. Test seated use, zoom, color-free reading and keyboard operation. | A player can see the target, hear, attempt, retry and stop without losing the instrument. Standard and High preserve the same semantics. |
| 3 · Connect musical meaning | Normalize segments and voice IDs. Fix functional analysis and explicit loop boundaries. Route cues, exports, click and markers through the same event plan. | Curate contrasting musical cases, plain explanations, guide-tone highlights and matched reference takes. Design the level and voicing comparisons. | The four-bar fixture, all catalog tracks and edge instruments agree end to end. No late or stale cue on interruption. |
| 4 · Make practice become writing | Preserve the selected voicing and rhythm in a draft. Implement revision A/B, section locks, return cue, evidence model and migration. | Pilot B03, one moving-voice study and one writing prompt. Design Write in Jam, low-confidence feedback, retrieval and the next-day return. | A learner can write and recover an eight-bar idea, repeat one change unaided and adapt it elsewhere. |
| 5 · Expand with proof | Certify offline packs, quality tiers, HD instruments, optional Ultra, large exports and long-session behavior. Run release gates and upgrade rehearsal. | Review listening comparisons, player trials, instrument coverage and the remaining U2 and approved song-study backlog. | Release only verified combinations. Extend the content template once players can use it independently. |

### How to split tonight

- **First 20 minutes.** Keep an untouched baseline. Agree on the C–F–G–C fixture, one screenshot matrix, one issue register and how to record a pass. Preserve the existing project plan as the decision record. This audit is a proposal for that plan.
- **Next 60–90 minutes, in parallel.** Astra works on the failed handoff and quota regressions. Fable authors the desktop/phone state drawings, the marker size and state matrix and the single revised lesson. If time is short, finish an end-to-end undo test and one real-size marker comparison.
- **Next 30–45 minutes.** Review each other’s evidence. Decide the minimum safe draft behavior and the intended press/hold sequence. Astra implements one bounded fix if the failing tests are ready. Fable checks the result with the player task. Defer shared CSS and source changes until responsibilities are explicit.
- **Close.** Record changed source files, the passing and failing tests, before/after captures, unresolved risk and next dependency. Do not declare a conversation complete merely because it compiles. The times are suggested work blocks, not completion estimates.

### Parallel work rules

Astra owns the integration branch, generated outputs and shared API. Fable can own isolated component prototypes, design specs, corpus source and agreed component styles. During integration only one party edits a given source, especially `07-library-stand-practice.js`, `08-jam-boot.js`, `19-fw-script.js` and the Folio renderer. Use separate checkouts from one verified base, or alternate source edits if working in this single folder. Merge the smallest feature with its fixture and regenerate once. Require written confirmation of the test and visual result before removing the old path. No live deployment is part of this audit.

### What to defer

A new framework, a general DAW timeline, cloud accounts, extra navigation destinations, a larger preset catalog, generative coaching, particle effects, indiscriminate 8K rendering and mass authoring. Maintain the existing instrument-specific, attribution and repertoire review constraints. Where a feature already works, bring it into the common flow before replacing it.

## 09  Evidence and limits

**Scope.** Local 11 December folder, SHA-256 of `index.html` is `bd94603ebdcc30b32331e9da48053adc1ee8f801bccbe0a6daa9d11ea767db75`. Read the project state, v11 inventory, roadmap, handoffs, design and editorial rules, source and built data. Used isolated Chrome 158 profiles with headless Playwright, local route interception and a separate real loopback service-worker run. Temporary copies of the Python tests used the Windows Chrome path. Browser files and caches were separate from the player’s installed state. No production audit, remote comparison, user-data access or deployment.

| Evidence | Result and how to interpret it |
| --- | --- |
| Build and inventory | Node check passed. Six kit hashes matched. Corpus overview counted 183 readings. `node dev/corpus/cli.mjs lint` passed **zero staged files**. It cannot establish full-corpus accuracy. Separate structural pass found no dangling reading-related IDs. |
| Deterministic checks | All 30 Music Brain checks passed. Several verify named integrations in source. Organ, strings, jazz data, Partner moments, band riffs, groove test, feel and comp templates, trust engine, hand, kick lock and studio mix passed. Tuner core passed 370 synthetic cases. |
| Track sweep and transport | 66 unique IDs across ten meter labels. The arranger emitted 101,475 events in one sweep. Metadata checks found no bar-count, meter, tempo or style mismatch. The original loop-seam harness depends on a renamed minified symbol. A temporary adapter for that symbol produced 366/366 complete passes. Make the test use a stable module interface. |
| Deterministic failures | Six stale release digests. Token gate 331/328. `feel_map` expects 53 styles, found 57, leaving dreamwave, bluegrass, math58 and thall unclassified. `band_moments` expects kicks in a drumless bluegrass style. Decide its intentional behavior and encode an explicit exception or a musical substitute. |
| Browser behavior | Marker states, first view, navigation grammar and smoke reported pass. Smoke printed “call and answer: None”. Require proof the exercise actually mounted. The audio branch and worker results above are from separate probes. |
| Browser failures needing triage | Byte, press, gesture and rhythm checks printed failures. Rhythm expected 90 bpm while the actual 48 kHz click interval of about 31,304 frames matches 92 bpm. Its assumptions about prefetch changed too. This alone does not establish a drifting clock. The header/card mismatch is independently visible. |
| Stale or incomplete checks | `trust2` expects the old level 2. I verified the current C major pentatonic UI offers C/A for home at level 2 and 1/3/5 at level 3. `store` lacks the browser key and seeds a songs array while the validator expects a map. A fresh actual version was exported, read, staged and recovered after reload. Preserve tests for both current data and deliberate legacy handling. |
| No valid verdict | The desktop pass exceeded my 145 s per-test limit after logging the failures above. `practice_home` and `practice_next` exceeded the same limit. `reading_tools` hit a missing element, `stand_home` timed out on its fixture and `jamhead` encountered an open track sheet. The lighting hash comparison needs a second baseline. No full fast-tier or slow-tier pass is claimed. |

**Validation still needed.** Run on actual phones and PCs, including a low-power integrated GPU, high-DPI monitor and external audio interface. Verify live guitar and room input, real speaker-to-display timing, subjective feel, sound quality, hearing accessibility, keyboard/screen-reader use and long-session stability. Run observed tasks with a beginner, a returning intermediate and an experienced writer. Treat the layout dimensions and performance thresholds here as proposed gates. No synthetic test can determine whether the interaction feels satisfying to a player.
