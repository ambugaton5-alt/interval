# Circle of fifths · Glass lens and ink

[Watch and listen](turn.mp4) · [Silent loop](C-to-G.webp) · [Day](day.png) · [Night](night.png)

Watch the line between C and G as the lens passes over it. The line bends through the clear face and breaks at the bevel. A slim reflection along the lower edge shows how thick the glass is.

In **Fretboard → Harmony → Circle**, start in C major. Tap G for the chord. Use **‹ C**, then **G ›** to hear the single note that changes. The glass settles over G. F fades and F♯ gains a red stroke. The six green dots mark the pitches both scales share. The blue outline encloses the seven chords in the new key.

Pull the glass towards the centre from G to Em. The notes stay the same and E becomes home. Try **Sketch progression**. As you play the sketch, a red stroke follows the sounding chord and the glass stays on the tonic.

## Watch the ink

On the recording, listen for F rising to F♯ as the lens reaches G. Pulling it in to [E minor](E-minor.png) gives the same seven notes a different home. The returning stroke of red still marks F♯. The six green dots have room around the rim, even when the glass is in the middle ring. Try [C♯ minor](C-sharp-minor.png), [E minor at night](minor.png) and [D♯ Locrian](Locrian.png). In the narrowest sector the mark sits just inside the centre circle, in line with the selected note.

Each turn starts gently and takes a little longer to come to rest. The new stroke goes to the paper about 185 ms into a single step, so the last of the four ink impressions lands just after the glass. Reduced motion shows the completed turn immediately.

## Listen to the landing

The [quiet take](C-to-G.wav) uses a short brush against paper and two rapidly damped glass resonances. The [firmer take](firmer.wav) raises only the contact by 6 dB in a second performance of the same notes. The [isolated contact](contact-detail.wav) repeats three times, amplified by 30 dB to make it easy to hear. The local build uses the quieter setting. Stop and a new score cancel the sound with the music. The glass stays quiet on a stationary chord, while sketching, with reduced motion and with sound turned off.

## Compare the profiles

The local build keeps the [fine bevel](profiles/polished.png). It leaves a little more clear glass around the letter. The [wider bevel](profiles/wide.png) catches a broader band of light. Both earlier studies show G at the same size. The current rim combines four light samples per pixel where the glass changes direction. A single ray preserves the sharp view of the letter.

The previous rounded piece is here for comparison. [Watch the turn](rounded/C-to-G.webp) · [Day](rounded/day.png) · [Night](rounded/night.png) · [E minor](rounded/minor.png)

## Material

The lens has a flat base and a gently curved face. Two polished bevels flank a flat ring above the cylindrical side. The crown is 0.54 times the base radius, down from 1.06 on the rounded piece. The glass has a refractive index of 1.70. On first use the Circle traces the paths of light through the solid. It keeps the strongest ray to the live sheet and the directions of the reflections. The overlay evaluates the room lights as the lens moves. A projected light field approximates the shadow and the concentrated light at the foot.

The window, lamp and strip follow the existing room settings. The room beyond those sources uses an approximation. The main lighting code and ink renderer remain unchanged. The print advances at its usual cadence. The glass moves continuously unless reduced motion is active.

## Review conditions

The local app ran in disposable Chrome at 412 × 749 with a device scale factor of 2. The recording and latest stills use candidate `2a4T0w`, page `afacb236c9e7`. The MP4 combines the app's screen and own audio output after warming up the instrument. It includes C → G → Em → G → C. Screen capture and audio buffering can affect perceived timing. A cold first play in this session had a longer instrument startup.

All 168 turns across twelve keys, seven modes and both directions kept six dots and one arrival clear of the lens footprint. Minimum dot clearance was 1.79 CSS pixels. Two test lines spaced 38.00 screen pixels apart measured 40.50 through the centre, an increase of 6.6%. The top edge reached 1.09 base radii from the centre, down from 1.28. Browsers without SVG backdrop filtering enlarge the root by 7% using CSS. One local run measured about 68 ms to prepare the more detailed map on first use, up from 25 ms. The map is reused. Physical phone performance, speakers and Safari remain unverified.

## Across the tools

Choose an object whose position answers a musical question. Keep the printed diagram legible through the full range of movement. Let the existing paper, room light, motion preference and audio clock govern the result.

| Tool | Working object | What to preserve |
| --- | --- | --- |
| Circle of fifths | Glass over home | One changed note, six shared notes and the root through the glass |
| [Pulse study](pulse/README.md) | Brass bead on the rail or clock face | Arrival on the beat and a hollow centre during silent bars |
| Modes | Slide rule runner | Exact alignment of its hairline with the selected column |
| Note map, Intervals and Common tones | Pieces on the shared neck | String contact, distance and the notes that stay put |
| Chord book and Compare chords | Fingering pieces on the printed grips | Unchanged fingers stay in place as the chord moves |
| Practice and Jam | The playing position on the neck | Contact follows the sounding string and the next move stays readable |
| Tune by ear | The string that supplies the reference pitch | A clear listening task, with the pointer reserved for tuning by microphone |

The Circle changes are implemented. Pulse is a separate working study. The remaining rows describe how to carry the idea forward.

[Source](../../src/fretboard/circle.js) · [Optics and music tests](../../tests/circle_glass.cjs) · [Gesture and playback tests](../../tests/circle_steps.cjs)
