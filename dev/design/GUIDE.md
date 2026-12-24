# Design guide

16 December 2026 · [Jam on one sheet](jam-paper/README.md) · [Names and feel](../project/direction/NAMES.md) · [Practice](../project/direction/ROUTINES.md) · [Direction](../project/direction/README.md) · [Roadmap](../project/ROADMAP.md) · [Marker specification](MARKERS.md) · [Visual engineering](VISUAL_ROADMAP.md)

## A quiet page with a clear task

**At rest.** Start with the object the player came for. A chord page opens on the grip, name and pitches. A jam opens on its music. A definition opens on the answer. Keep labels factual and brief. Put secondary decisions behind an explicit verb or a named panel. Remove decorative readings, exercise prompts and redundant toolbars from the playing area.

**While playing.** The current beat, current harmony, next change and Stop hold their positions. Bring forward the sounding note. Keep selection visibly distinct from sound. A help sentence may shorten. A chord, accidental or active string must never disappear to make room.

**While editing.** Keep the source visible and the affected unit named. Use “Replace bars 5–8” or “Keep as new” instead of a vague confirmation. Cancel restores the exact view and mix. Return focus to the control that opened the editor.

**Design test.** From playing distance, identify the next chord, stop the band and recover an edit without reading hidden instructions. Make the same actions possible by touch, keyboard and screen reader.

## Paper, type and materials

**Foundation.** Keep the neutral Folio sheet. Use one consistent light, grain fixed to the page, ink fixed to the surface and contact shadows only under physical objects. Lighting must preserve the letter at the centre of a sounding marker. Night changes the stock, pigment and reflection together.

**Type.** Retain Newsreader for titles and sustained reading, Instrument Sans for controls and measurements, and the accidental glyph fallback on both. Sight-read chords as units. Keep a slash bass attached and use proper ♯ and ♭. Use tabular digits for tempo, elapsed time and counters.

**Starting dimensions for proofs.** Use a 4 px spacing unit, 8 between related controls, 16 between groups and 24–32 between sections. Start controls at 16 px, reading at 18/28 px and headings at 24–32 px. Keep reading columns near 58–70 characters. Use 44 × 44 CSS px targets for common actions. Keep Stop at least 52 × 52 CSS px.

**Implementation.** Extend shared Folio and place tokens. Test the rendered result before retiring any local overrides. Keep interface accents separate from musical ink.

## Red belongs to the chord root

<!-- plate:roles -->

**Find the moving note.** On F in C major, a vermilion diamond marks F. The lapis square marks C, the home note of the key. Keep C in place as the chords change. On G its square becomes hollow. On C use one red diamond with a short blue line below it. Announce “C, home and root”.

**Other marks.** Ordinary chord tones use graphite circles by day and ivory at night. Available scale notes are thin printed outlines. Reserve the jade hexagon for a distinguishing note, such as the added E in an Fmaj7 comparison. Keep open grip symbols hollow and muted strings crossed.

**Agreed inks, day and night.** Vermilion #CB2616 and #FF6245 for roots. Lapis #264E94 and #90B9FC for key home. Jade #106246 and #72D2AB for colour notes (matching `folio.css`). Keep the same roles on every instrument.

**Migration.** Change Jam, Compare, Library, routines, song studies, legends and exports together. Retest the live lamp and small lettering. The [colour comparison](jam-paper/README.md) records the earlier alternatives.

## Motion that tells the truth

**Touch.** Show a press immediately. Trial 80–120 ms for a small release, 140–200 ms for a sheet and no delay before sound. Reserve more expressive travel for equipment. Optional haptics acknowledge a detent or boundary once. Keep interface audio off by default and out of exports.

**Sound.** Use the audio clock for attack, sustain, damping and release. Only a verified string and fret can trigger Fine nib. A detected pitch can identify possible locations, never an invented contact. Repeated attacks start from the existing displacement. A lamp returning from a partial stroke must not imply another pick.

**Stillness.** Reduced motion keeps the sounding state and contact legible without travel. Remove decorative movement first under load. Never change pitch, note order or marker meaning with quality level. Test at rest, first attack, full light, bend, release and rapid reversal.

**Instrument character.** Explore finer nylon detail for ukulele, wound texture and wider spacing for bass, steel or nylon response for guitar and a short fifth-string detail for banjo. Keep the same sheet, optical rules and controls. Show physical amp heads only inside the rig view.

## Five places, three musical jobs

<!-- plate:nav -->

**Library** offers Reference and Practice. Reference leads to Chord book, Terms, Guides and Songs by skill. Practice leads to goals, routines and saved sessions. Beginners points to the same material filtered for a first session.

**Fretboard** is the shared instrument map. Keep Neck, Boxes, Chords, Intervals and Harmony. Practice carries a selected sound or shape into a draft routine.

**Home** keeps pins, recent music and saved setups. The Practice shortcut stays visible even with all pins occupied.

**Tools** owns Compare chords, Tune by ear, Tuner and Pulse. Shortcuts open their owners. Old Tools links still work.

**Jam** is the rehearsal room. Play holds the band and catalogue. Write edits form and parts. Studio contains the rig, mix and take. Keep one version of each arrangement.

## From curiosity to playing

<!-- plate:actions -->

**One line of choices.** After the answer, place Hear beside the example. Offer Practice and Play with band when a playable option exists. Let the player stop at the answer. A diagram opens the shared Fretboard view with the same highlighted note.

**On the way back.** Use a named return such as “Back to bar 3” or “Back to minor iv”. Preserve the article selection, hand position, sound setting and current step. A new visit from Find has its own return.

**Small screens.** Put one prominent action near the thumb. Keep Hear beside the notation and put further actions in More when text expands. Keep the current source and its return visible. Pressing Back dismisses the sheet first.

**Find.** Search “minor iv”, “F minor” or “practice chord changes”. Group the relevant definition, comparison, routine and backing by purpose. Avoid duplicate results for one item.

## Practice at playing distance

**Before playing.** Library › Practice opens on Goals, with Routines and Saved routines alongside. Let instrument, level and time narrow the list without a setup wizard. A routine opens with its musical outcome, time estimate, tuning and every step. Start here works on any step.

**At the instrument.** In the existing tool or Jam view, put a single cue above the paper. “Bar 3 · hold A” becomes “Bar 4 · lower to A♭”. Give the line a small handle for steps and duration. Keep a visible Repeat, Next and Stop. One tap hides the cue in Focus while the beat and Stop stay put.

**Phone and desk.** Use a bottom sheet for step order on phone. On desktop let the same list open beside the paper. The list closes without changing the loop. Give focus back to the step that opened it.

**By ear.** Read the cue at the musician’s request. Offer a written count-in and distinct optional count sound. Keep step, turn and transport available to assistive technology without narrating every beat. Let the screen rest during long repeats.

## Home and return

<!-- plate:home -->

**First visit.** Offer Chord book, Fretboard and Choose music in the unused pin area. Keep Practice one tap away. No account, tour, input request or automatic sound. Once pins exist, use those positions for the musician’s choices.

**Return.** During playback show the audio owner and Stop above pins. Use “Return to Jam” for a song and “Return to routine” for practice. Otherwise lead with pins, then recent music and saved setups. One tap opens the last jam at its position, silent after a reload. An active band stays in time. A pin names a captured setup. A recent draft opens the latest state. Resume routine names the line and stays silent. Show the difference before switching.

**Capacity.** Keep eight pins during migration. At the limit, offer an explicit replacement, identify the existing pin and allow cancel. Unpinning leaves the underlying song intact.

**Recovery.** Show an unsaved draft first. Offer Recover, Export draft or Discard. Preserve the draft on a failed write. Explain stale links and offer a working destination.

## Reading without disturbing Jam

**Scenario.** A C major loop is running. Open a D Dorian article. The article may show D–E–F–G–A–B–C, a local Dm7–G7 example, the characteristic B and the related songs. Reading, expanding a term and opening the local diagram leave the jam, key, instrument, tempo and undo stack alone.

**Hear example.** With Jam silent, audition the article in its own temporary context. If music is running, offer “Pause Jam and hear example” and Cancel. Only the explicit choice takes audio focus. Stop the example locally. Offer Resume Jam at the saved position. Never auto-start a second player.

**Go to Jam.** A plain link returns to the existing jam. If an explicit “New jam” action is offered, open a separate review showing the proposed chart. Create a copy only on request. A failed save leaves the original available.

**Return.** Back closes the top layer first, then restores the exact passage, expanded example, selection and focus. Check the same behaviour after a legacy song link, hardware Back, a canceled download and a cold reopen.

## Library, routines and tools

**Reference first.** Answer the question immediately. Put the name, grip and tuning together. Give the comparison a concise action, “Hear change”. In the explanation, let Tess point out the small surprise. “Listen to the A as it falls to A♭. Now play the change again and listen only for C. You can keep it ringing through both chords.”

**Routines.** Library › Reference › Beginners leads to first goals. Library › Practice › Routines filters by instrument, goal, level and time. Use the same records in both places. A chosen routine can suggest a sequence. Show the whole plan, durations and review material. Allow skip, swap, restart and pin. Save a place locally without a score or deadline.

**Two examples.** A first ukulele session compares two open chords, keeps a slow pulse and opens a song using both. An intermediate session follows the thirds through ii–V–I, then trades short phrases. Each line opens a working tool and returns to that line.

**Songs by skill.** Explain what to listen for. Separate original studies from external references. Load optional video only on request. Without a connection keep the clue, lesson, local sound and return path.

## Hear exactly one note move

**Compare chords.** Open Tools › Compare chords on F and Fm. Keep the four highest strings on both sides. From low to high the shapes are xx3211 and xx3111. The notes are F3 A3 C4 F4 and F3 A♭3 C4 F4. Only the third on the G string moves. “Hear change” plays the same four strings at the same level and speed. Let the player isolate that third.

**Fingering.** Draw a clear bridge between strings 2 and 1 for the F mini-barre. Extend it to string 3 for Fm. Print 1 once when the bridge is unambiguous. Leave space beyond the outer wire for the whole diamond and its shadow. Make both stops individually accessible. A full barre option should change both grips together.

**Library.** Keep the five places visible in normal use. Use shared satin pieces in routines and songs by skill. Label high-G or low-G at the ukulele grip. Show baritone tuning separately. In the C to Cm study, keep “Isolate E to E♭” and “Thin strings only” within reach. Restore the same line on Back.

## Jam on a wide screen

<!-- plate:desk -->

**Play.** “Mark bars” links a passage to Practice. Print title, key, grips and neck on the same paper in the same ink. Use thin rules between bars. Underline the current chord. Make each whole bar tappable. The image shows an earlier material study.

**Write.** A bar tap selects the bar. Keep Chords, Section, Band and Drums in the editor. Chords edits harmony. Section controls form. Band chooses players and behaviour. Drums edits rhythm. Send detailed sound work to Studio with a one-action return.

**Studio.** Keep the song, playhead, preview, mutes and transport. Open Band mix first. Show realistic hardware only in Rig. Keep Studio quality under Settings › Sound › Sound quality.

Show at least twelve complete frets beyond open strings in PC Play and Write, including the last wire. Collapse a panel before clipping the octave.

## One sheet in both rooms

<!-- plate:phone -->

**Material study.** Judge the paper and light here. The next page shows the proposed phone layout.

**One light.** The paper runs to a slim outside edge. Print the chord diagrams and neck in register on that sheet. A finger number belongs to the grip. A letter belongs to the neck. Give both the same small satin piece and a fine edge shadow.

**While playing.** Let the rim catch light without washing out the letter. Keep available notes in ink. The four grips and palette switch are historical. Keep two large grips and a fixed lapis home.

## The playing view on a phone

<!-- plate:now -->

**Portrait.** Print C, G, Am and F in a compact overview. Underline the active bar. Below it show two detailed grips, Now and Next, with readable finger numbers and degrees. On F, show C next only if the loop returns. A final bar shows End. Keep the neck, beat, Stop and Focus exit visible. Give secondary settings a bottom sheet.

**Landscape.** Use the short dimension for strings. Dock the editor alongside the neck. Shorten labels only with a visible alternative or accessible name. Keep touch away from OS edges. Rotate while editing without losing the selected chord, metre or queued entrance.

## The same choices on a phone

**Practice.** Keep the active step and musical cue together. Tap the cue to open the step list. At large text sizes collapse secondary explanations first. Permit the screen reader to announce the cue on demand. Never cover the current change with the sheet handle.

**Working with a song.** Mark a range using Start here and End here as alternatives to dragging. Show the resolved bar numbers and next boundary before starting the practice copy. Keep the original accessible even when a clip cannot be saved.

**Core parity.** Include search, pins, setup, tuner, references, routines, Jam modes, swaps, loop edits, saved versions, basic rig controls, backup and export. Offer an equivalent list for precision controls. Where real-time monitoring is unproven, keep playing along available and say why input is unavailable. Advanced production remains outside the phone target.

## Keep the hand in view

**Fixed margins.** Print string numbers and tuning on the nut side and frets along the bottom, on the same paper inside one rim. A fine pressed rule separates the margins. The neck moves under the frame. Keep labels aligned to their own axis. Mirror the tuning margin for left-handed play. On vertical necks put strings at the top and frets on the left.

**Follow shapes.** Frame the active grip. For open F, show the nut and first three frets. Move only when the next grip would leave the window, at its entry. Announce the visible range. Keep the octave wire and the last complete numeral inside the sheet. Never print half of fret 13.

**Stay in position.** Keep the chosen range as the chords move. A player practising at frets 2–6 sees those frets through the full progression. Retain the 24-fret scrubber, hand label and dashed M3 seam between G and B in standard tuning. Derive seams from the actual tuning. Preserve the chosen behaviour on return.

**What changes.** Keep the beat, harmonic function, Guide tones, Next and Note choices. Use the right side on desktop and a short cue with an expandable explanation on phone. A single solid outline marks a coming or held position, two solid rings a unison, a broken ring an octave. Name the relationship locally. Reserve space for Stop so the transport cannot mask the legend.

## Adapt the task to the screen

**During R1–R3.** Review 390 × 844 and 1366 × 768 side by side. Keep automated checks at 320 × 600 and 808 × 325 on every layout change. At R5 add physical phone use, tablet at 820 × 1180, 1920 × 1080, 3440 × 1440 and 4K at actual OS scaling.

**Tablet.** Allow a second pane only when both panes keep usable targets. Write edits one unit in place. Restore the same unit on rotation.

**Laptop.** Reduce secondary copy and tuck away the inspector first. Check fret 12, split bars and the full transport with the tallest tab open.

**Desktop and ultrawide.** Expand useful context, the octave and the form overview. Keep text columns bounded. Add a second visible musical reference only if it shortens the playing task. At 4K, calibrate for playing distance rather than scaling the whole page.

**Every proof.** Test both themes, left-handed layouts, large type, 200% zoom, long accidental names and reduced motion. No page-wide horizontal drift. Pan only inside a clearly bounded musical surface.

## States and future menu locations

**Controls.** A selected item retains shape and text when idle. A press disappears on release. Focus has a persistent visible outline. Loading names the requested item and exposes Cancel. A failure keeps the previous working selection with Retry. A disabled item explains the prerequisite. Announce the change once, without speaking every animation frame.

**Future items.** Reserve each destination now. Show “Planned” only in a relevant secondary menu with a useful related action, short explanation and Back. Keep experiments behind a preview switch. No unfinished primary destinations or speculative dates. “Preview” means a working trial.

- Jam › Play › Band response › Mode › Trade. Until ready, offer a written two-bar exchange if available, otherwise a steady loop.
- Jam › Studio › Rig. Reserve Pedals, Amp, Cab and mic, then Room. Put Record in Take. Link to the supported rig or band mix.
- Library › Practice › Goals › More goals. Offer a related guide and a playable loop. Keep saved unsupported steps visible with a replacement choice.
- Jam › Write › Chords › More changes per bar. Explain the current limit before editing.

**Search.** Put visible planned items after working matches. Exclude experiments and planned features from quick starts. Keep unavailable and planned states distinct.
