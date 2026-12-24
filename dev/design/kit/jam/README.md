# Jam on the kit · a prototype

Jam, laid out again with the five kit primitives. Roadmap milestone 1, Fable column; Owner said yes to a prototype on 11 December. **The app loads none of it.** It makes no sound and stores nothing. The neck in it is a stand-in drawing: the app's own lit neck would go in that box unchanged.

Open `jam.html` in Chrome or Edge from File Explorer and use it by hand. `frames/` holds the pictures: `compare-desk.jpg`, `compare-desk-edit.jpg` and `compare-phone.jpg` put today's Jam beside the prototype.

```
node dev/design/kit/jam/before.mjs           # photographs today's Jam from this checkout, writes before.json
node dev/design/kit/jam/check.mjs            # rules, the map of today's controls, every state in headless Chrome
node dev/design/kit/jam/check.mjs --frames   # the same, and writes frames/after-*.jpg and after.json
node dev/design/kit/jam/compare.mjs          # today beside the prototype
```

States by address, for looking at one thing: `jam.html?mode=write&bar=4&chord=Fm`, `?mode=write&tab=band`, `?side=tracks`, `?side=tempo`, `?side=open` (a phone's neck options), `?theme=dark`. Alt+N switches day and night.

## What changed, and why

| | Today | Prototype |
| --- | --- | --- |
| Neck, 1366 × 768 | 886 × 301, 25% of the screen | 906 × 378, 33% |
| Neck, 390 × 844 | starts 321 px down, 33% | starts 178 px down, 44% |
| Editing | Build covers 58% of the neck on a desk and all of it on a phone, and dims the rest | Write sits beside the neck (desk) or under it (phone). Nothing covers it |
| Controls under 44 px | 20 of 44 on a desk, 18 of 38 on a phone | none |
| Controls above the neck | 19 desk, 17 phone | 16 desk, 12 phone |
| Filled keys | Play, and the Arrangement tab, and every "On" | Play |
| Chord pickers | two (the bar palette, and Build's chart) | one |

1. **One stage.** Track, chart, neck, cue and transport stack in that order and fill the width. The four chord cards no longer stop halfway across, and the cue sits against the neck instead of in a side panel.
2. **Play and Write are one switch.** Build was a sheet over the instrument. Write is the same screen with the inspector changed: Chords, Section, Band, Drums. On a phone the neck gets shorter and the five places step aside until you go back to Play.
3. **The inspector is docked.** In Play it holds what the neck shows. Three closed menus (Show, Labels, the dots) became choices you can see. That puts more controls on a desk's first screen than today (44 to 54), on purpose: they were there already, one press down.
4. **Names say what happens.** Change became the track's own name. Build became Write. Shapes became Chord shapes. Listen became Listen to me. "Loop. Tap to hold this chord." became Hold this bar. Straight, Colorful and Spicy became As written, Added color and Substitutions, and moved into Write, because they change the chords.
5. **The cue is in the player's words.** "C: land on C, E and G. Next, G. Keep G. Move C down to B and E down to D." Change bar 4 from F to Fm and the neck shows A♭ in the blue the app already uses for the note that changes, and Write says "Keep C. Move E up to F and A down to A♭." This is the roadmap's golden example and milestone 2's cue language, tried on one screen. The sentences are computed for the 16 chords the prototype knows, and six of them are compared with hand-written answers in the check.
6. **"Why these notes" is filled.** Today it is a heading with nothing under it until pressed.

## Where everything went

`where.json` places every control today's Jam has: the 45 on the screen, the 20 items in its three menus, and its six sheets. `check.mjs` reads the names from the running app (`before.json`) and fails if one has no place, or if a place it names is not on the prototype page.

- Part of the app frame, unchanged: 10.
- Kept in place or renamed: 42.
- Moved: 8. The reharmonize dial and Circle to Write; position arrows onto the neck's own strip; count-in to Tempo and time; band moments to Write, Section.
- Merged: 2. The metronome chip repeated Jam's tempo, so tempo and time are set once, in the transport. The dots menu is split into its parts.
- **Leaves Jam for Settings: 3.** Mic or MIDI, Player's-eye string order, the B-string hairline. Each is true of the whole app, not of this track. This is the one place the prototype takes something off the screen, so it is the first thing to overrule if it is wrong.
- Not drawn, behind one key each: the Tone Rack (sound is frozen), the beat grid, the other ten time signatures, sixths and ninths and altered chords, 62 of the 67 tracks, saved versions.

## What it needs from the kit

The kit has no text field and no slider. The track search and the four part levels use stand-ins drawn from the same tokens (`.jp-field`, `.jp-level` in `jam.css`). They are the kit's next pass, now with a real use to design against.

Two kit rules were bent, and I think the kit should change rather than the prototype:

- **A two-row segment.** Four choices do not fit one row of a 336 px inspector, so `jam.css` lays the same leaves in a grid with 6 px between rows, which keeps each 44 px to the finger.
- **A link 44 px tall.** The reading links and the legend's term links are stretched to the target height here. The kit's link has no height of its own.

## Limits

- Seen by me in headless Chrome only: software rendering, 1366 × 768, 1440 × 900, 390 × 844 and 375 × 812, day and night. No phone, no real pointer, no screen reader, no Owner. Not tried at 2560 px or ultrawide, where the stage would need a maximum width.
- The 44 px probe asks what is under four points 21 px from each control's centre. Where two targets meet edge to edge it cannot say which gets the shared pixel.
- One track, one section, four bars. A song with five sections and sixteen bars would scroll the chart sideways; that needs its own look before anyone builds it.
- The neck is evenly spaced and has no light. Its notes are right for C major at frets 2 to 6 and for the 16 chords; the positions do not change the fingering when you step them.
- Pictures of today's Jam come from this checkout's build (`fable/surface`), which does not have Astra's uncommitted integration work. No commit has touched Jam's layout on either side.

## What I would ask Owner

1. Is Write beside the neck the right shape, or do you want the editor wider on a desk?
2. Do Mic or MIDI and the two string-drawing options belong in Settings?
3. As written, Added color, Substitutions: are those your words?
4. If this is the direction, who builds it: Fable in `58-iv-jam-v2.css` and `08-jam-boot.js` by agreement with Astra, or Astra from this as a spec?
