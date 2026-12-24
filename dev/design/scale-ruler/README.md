# Scale ruler · local playing review

## One fret on the same string · 17 December

[Day on PC](discovery/high-pc.png) · [Night on PC](discovery/high-pc-night.png) · [Day detail](discovery/high-sheet.png) · [Night detail](discovery/high-sheet-night.png) · [Phone](discovery/final-phone.png)

In **Fretboard → Harmony → Modes**, choose **Same root** and E Dorian. Find the green 6. On standard guitar, play B, C♯, D, C♯, E on string 4. Play the phrase again, moving just the sixth from fret 11 to fret 10. That C natural gives you E Aeolian. **Hear change** plays both versions over E. Watch the lower marker travel one fret as the second phrase begins.

Drag the small red diamond beside the names. Each row sounds its changed degree against the same tonic. Release to let the drone fade. If **Drone** was already on, it stays on. Use the arrow keys for a single step or tap a mode name to hear the whole scale. **Brighter** and **Darker** choose a neighbour while keeping your starting mode fixed.

Only the two compared modes have a string. Read the other five rows vertically to see which intervals stay where they are. Tap a fret to hear its interval. **On the neck** opens the instrument view. **Same notes** changes the bass under a fixed phrase, and **Pentatonic + 2** lets you build the scale one note at a time.

Phone trials compare [Ink](discovery/ink-phone.png) and [Pieces](discovery/phone.png). Ink is the provisional layout. The ruler uses the fretboard’s print pass for the names, letters, intervals and frets. Its six raised notes and red selector share a single illuminated surface. The five shared non-root notes on each string rise on attack. With reduced motion, the interval change plays without the slide.

## Fretboard renderer · 17 December

[Day · PC](opal/pc.png) · [Night · PC](opal/pc-night.png) · [Day detail](opal/sheet.png) · [Night detail](opal/sheet-night.png) · [Before the print pass](opal/sheet-before.png)

Open Fretboard → Harmony → Modes and choose E Dorian, Same root. Look along string 4. Dorian puts C♯ at fret 11. In Aeolian the sixth drops to C at fret 10. **Hear change** plays the same phrase both ways. **Brighter** compares Dorian with Mixolydian instead.

The app tool now sends one diagram to the fretboard renderer. Folio prints the intervals and fret positions on the same sheet as the pieces. The diagram stays mounted while the key and comparison change. Its row IDs are distinct from string and fret addresses. Only the score supplies actual instrument positions. The SVG remains available on Flat and in browsers without WebGL.

The first phone studies compare [Printed degrees](opal/ink.png), [Circled degrees](opal/degrees.png) and [Notes and degrees](opal/notes.png). The second set compares [Red octaves](opal/press.png) with [Graphite](opal/press-base.png) and [Night graphite](opal/press-dark.png). Printed degrees with red octaves is the working layout.

The ruler uses Folio’s string and fret weights, type relief, step labels and overprinted lane. The PC captures use WebGL2 on an RTX 4080, at 1720 × 960 CSS pixels and 2× display scale. The two strings, twelve dividing lines, thirteen scale positions and fifty-six degrees all registered in the renderer's ink records.

Each score below is the lowest estimated stroke contrast in that group, sampled from the E Dorian comparison at rest. The check compares the strongest 2% boundary with local paper at the 65th percentile inside each character box. It isolates ♯ and ♭ from adjoining numerals. This is a regression check for the photographed surface. It does not establish accessibility compliance on other screens or under moving light.

| Ink | Earlier Day | Day | Night |
| --- | ---: | ---: | ---: |
| Accidental | 3.83 | 5.20 | 8.34 |
| Degree | 4.30 | 4.96 | 7.63 |
| Key strip | 3.88 | 5.15 | 7.70 |
| Fret number | 4.88 | 5.43 | 7.89 |

To reproduce the PC check in a generated checkout with Chrome, Playwright and pngjs, set `INTERVAL_RULER_TRACE` to a local output directory and run `node --test --test-name-pattern=High dev/tests/scale_ruler.cjs`. A fresh profile selects High and waits for the ruler to own the live WebGL2 canvas, its ink to settle and 256 samples per pixel. The check verifies 16 physical pieces, 13 fret numbers, 16 interval labels and 40 printed degrees before taking the PNGs. It also switches the comparison and checks the new markers.

## Previous SVG study

**17 December · [Vermilion, paper and ink](vermilion/index.html).** Compare Day and Night at the same angle. Open the image at full size or play the short phrase with sound. The [ultrawide screenshot](vermilion/ultrawide.png) uses 2× scaling. The [phone during playback](vermilion/phone-live.png) shows the third changing in E Mixolydian and Dorian.

Red diamonds now show the active roots. A blue corner marks a shared root and home. In Same notes, follow the blue parent key while the bass moves. The two jade hexagons and the underlined fret numbers show the step between parallel modes. The solid red tab remains a trial. Compare the [tab](vermilion/tab.jpg), [fine rule](vermilion/line.jpg) and [earlier treatment](vermilion/phone0.jpg).

The ruler uses Folio paper and decodes reflected light from the neutral row of the two Studio room textures. Only the raised pieces cast shadows. Ink advances at 12 exposures per second while the light fades continuously. This is a real-time SVG rendering with precomputed reflections. Check the physical display at playing distance before judging the final material match.

## First trial · 16 December

[PC Day](ruler-pc.png) · [PC Night](night-pc.png) · [Marker detail](detail.jpg) · [Phone Day](initial.jpg) · [Phone Night](night.jpg) · [Watch and listen](one-fret.mp4)

Fretboard → Harmony → Modes. Select E Dorian and Same root. For a direct local route, use `#/fretboard/modes?tonic=E&mode=dorian&view=parallel`. The key on the ruler stays local until the player applies it.

## Try it on the fourth string

1. Play E at fret 2. Sing the sixth before playing C♯ at fret 11. Tap the marker and choose **Hear interval**. Hear E, C♯ and then the two together. Move the tape up one semitone and try to sing the same distance above F.
2. Return to E Dorian. **Hear change** plays B C♯ D C♯ E and B C D C E above the same E. Keep a finger near fret 11. One fret takes the major sixth to a minor sixth. Brighter and Darker choose which neighbour to hear. Follow the pair into Practice.
3. Open **Pentatonic + 2**. Play E G A B D E. The three-fret gaps start at E and B. Add F♯ in the first gap and C♯ in the second. Try changing the order. Locrian has a diminished fifth, so the ruler leaves out this shortcut there.
4. Switch to **Same notes**. Play A G E A above D, then above E. The first note goes from the fifth to the fourth. Try singing where the melody could land each time.

[Five short takes](listen.html) use app output with the microphone off. **Hear change** leads this trial while Owner compares the three approaches. [Previous ruler](before-pc.png) · [Parallel modes trainer](trainer-pc.png).

## What to look and listen for

The printed frets, degrees and grain stay still. Shared Folio paper and the Interval marker outlines carry the material design. Check the contact shadow and edge on the jade hexagons at full size. The dotted contour marks the other position. The marker has three poses and the ink stroke has four exposures at 12 per second. The light decays continuously. Reduced motion skips both stepped effects. The tape follows the hand directly.

The PC stills are Chrome captures at 3840 × 2700. The 5.6-second clip is a screen capture at 1440 × 960 with the app's own score output aligned to its first note. The SVG relief and sampled stock are a real-time approximation. Inspect at actual playing distance on Day and Night displays, especially the accidental signs on narrow phones. Confirm the feel on an instrument and check the timing on a physical device before release.

## Teaching references

[Scotty West’s slide rule](https://www.absolutelyunderstandguitar.com/index.php?id=86&option=com_content&view=article) and [his explanation of ear training and improvisation](https://www.absolutelyunderstandguitar.com/index.php/scottys-secrets-of-improvisation) inform the movable tape and the prompt to sing a distance. [Fret Science’s pentatonic demonstration](https://fretscience.com/) and [mode ordering](https://fretscience.com/2023/03/09/the-modes-explained-clearly) inform the two gaps and the change of one degree. The phrases, ruler graphics and interactions are Interval’s own.

The [ruler tests](../../tests/scale_ruler.cjs) cover the six changes, twelve keys, instrument contacts and the listening controls. Use the [toolbox tests](../../tests/toolbox_explore.cjs) for the embedded readings and the two B3 contacts. The review files stay under dev and load separately from the app.
