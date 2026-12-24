# terms-a · notes (terms 01, 02, 03 · 187 terms, 226 `s`/`x` texts)

Patch: `terms-a.json`, 15 edits (about 1 in 15). Dry run: 15 ok, 0 refused, in 3 files.

The slice is already close to canon: fact first, then a because or an odd thing, almost no personified notes, no "we", no hype. I changed a text only where I could name the gain, so the count is well under the brief's one in six. Padding it would have meant swapping good sentences for different ones.

## Looks wrong or unclear (left untouched)

- **reentrant `s[banjo]`** (01): "The banjo's short fifth string is tuned to high G, above all but one of the others." In open G the strings are D4 B3 G3 D3 and G4, so the fifth string is above **all** the others. Looks like a plain error; should read "above all the others".
- **high-low-g** (01): "low G (G3) is an octave down and adds a fifth low note." Ambiguous: it reads as "a fifth" the interval, or as "a fifth note". Low G adds five semitones below the C (G3 to B3). Worth rewording by someone allowed to touch the fact.
- **string-gauge** (01): "heavier ones sound fuller and stay put." "Stay put" is vague (hold their tuning? move less under the pick?). Unsourced as it stands.
- **pinch** (01): "Thumb and middle finger pluck at the same moment." Many banjo methods teach the pinch as thumb with index and middle together. Not wrong, but narrower than usual.
- **legato**, **vibrato** (02): the base `s` says "On guitar…" and has no variants, so a ukulele, bass or banjo card talks about the guitar. Needs either neutral wording ("On a fretted string…") or variants.
- **string-numbers**, **note-name `x`**, **octave-number**: the base text is guitar-specific ("string 6 the low E") but each has variants for the other three families, so this is fine. Listed only so nobody re-checks it.

## Breaks the canon, not fixable inside the limits

- **Fret numbers spelled as ordinals.** Canon section 6 wants "fret 5". `nut s[banjo]` ("at the fifth fret"), `string-numbers s[banjo]` ("starts at the fifth fret") and `fifth-string` ("starting at the fifth fret") spell it out. Changing them to "fret 5" adds a digit, which textpatch refuses as a number added. (`natural-harmonic` had digits already, "12th, 7th or 5th fret", so that one is fixed in the patch.)
- **Quote convention.** The file header says straight quotes are curled at build, but `d-beat` (“and”) and `blast-beat` (metal’s) in 02 already carry curly quotes. Harmless if the build leaves them alone; inconsistent with every other card.
- **metronome** (02): "Practice slowly enough to be clean, then raise the tempo a few BPM at a time." An instruction with no because. Supplying one would add a claim the card does not make.
- **four-four** (02): "most of what you'll play" is a mild prediction about the player. Left, because it is not about what they hear or feel and every neutral rewording ran long.
- **anchor-finger** (02): the canon's own model card names Em to Am and string 4, fret 2. Adding those would add a fact and two numbers, so the patch only borrows the "something to steer by" picture.
- **whole-tone** (01): its close ("As an interval it's a major second") is the twin of the semitone line I edited. I left it so the same small joke does not appear on two neighbouring cards.

## Tools audit (described, not added)

Counts across the slice: 103 of 187 cards have no `hear:`, 110 have no `see:`, 138 have no `practice:`, 161 have no `x:`. Most gaps are honest (nothing to play for "calluses"). The ones where a tool or sound plainly exists elsewhere in these same files:

**No `hear:` though the card is about a sound that two or three notes would show**
- sharp, flat, natural, enharmonic, accidental (01): F then F♯, B then B♭. semitone and whole-tone already do this.
- pitch, pitch-class, octave-number, register (01): the same letter in two octaves, as `octave` plays.
- open-string, standard-tuning's neighbours tuning / open-tuning / alternate-tuning (01): the open strings of the tuning named in the text (drop-d and dadgad have a `hear:`; open-tuning, which spells out open G and open D, does not).
- roll, pinch, clawhammer, three-finger-picking (banjo, 01): each describes a pattern note by note and has no `hear:`. chuck, travis-picking, chug and gallop in 02 show the `@tempo` syntax that would carry them.
- strumming-pattern, missed-strum, downstroke, alternate-picking (02): rhythm cards with no sound; `chuck` next door has one.
- slide, bend, vibrato, staccato, legato, ghost-note, natural-harmonic (02): hammer-on and pull-off have a `hear:`, their siblings do not. (Bend and vibrato may be beyond the note player; staccato and legato are just lengths.)
- tempo, bar, time-signature, metre, odd-metre, downbeat, tie, rest, accent, anticipation, count-in, pickup, fill, polymetre, harmonic-rhythm (02): click-track cards without a click, while beat, four-four, three-four, compound-metre, offbeat, backbeat, polyrhythm and tresillo have one in the same `c:`/`C:` syntax.
- skank-beat, d-beat, blast-beat, double-kick, breakdown, djent (02): drum patterns described stroke by stroke, no `hear:`. Rule 7 in TERMS.md says Hear it can play `IntervalBand.drum`.
- interval-quality, compound-interval, interval-inversion, consonance (03): two-note examples are named in the text (major third to minor sixth; ninth; fifth against second).
- scale, pentatonic, mode, parent-scale, colour-note, scale-degree, key, key-signature, circle-of-fifths, diatonic, modulation, transposition, degree-names, scale-formula (03): each names a scale or a pair of keys in its text and plays nothing; every specific scale card (major-scale, dorian…) does.

**No `see:` though a tool that shows it is already linked from a sibling card**
- `see: Tuner | action:tuner` is on frequency, standard-tuning and tuning-peg. sharp and flat both end "which is what the tuner means" and do not link it; pitch, open-string and intonation are tuner cards too.
- `see: Instrument and tuning | action:inst` would suit string-numbers, reentrant, fifth-string, and open-string (tuning, alternate-tuning, drop-d, dadgad, open-tuning, capo, high-low-g, baritone-ukulele and extended-range have it).
- `see: Neck …` (`#/fretboard/shapes?box=all`): pitch-class, octave-number, register, enharmonic, chromatic, open-position, fret-marker, fret, nut. note-name and octave already use it.
- `see: Intervals | #/fretboard/intervals?iv=…`: third, fifth, melodic-interval, interval-quality, interval-inversion, compound-interval, consonance have no See; every sized interval (minor-third, tritone…) has one.
- `see: Harmony: Fifths Compass | #/fretboard/keys`: dominant, subdominant, leading-tone, modulation, transposition have no See; key, key-signature, relative-key, circle-of-fifths and diatonic link it.
- `see: Harmony: Mode Rule | #/fretboard/modes`: phrygian-dominant, lydian-dominant, altered-scale, whole-tone-scale, diminished-scale, blue-note have no See (the tool may not carry those scales; check before adding).
- Jam's groove picker: swing, shuffle, straight-eighths, four-four, three-four, compound-metre, backbeat, offbeat, half-time, tresillo and the heavy drum beats have no `see:` and mostly no `jam:`. shuffle has a `jam:` with a `groove=` parameter, which shows the address form exists.

**No `practice:` though a drill for it is already linked from a sibling card**
- Name the note (`#/practice/find-note`): on note-name only. sharp, flat, natural, enharmonic, pitch-class, octave, unison, octave-shape, open-string, string-numbers, fret are the same skill.
- Interval Ear (`#/practice/hear-interval`): third, fifth, sixth, seventh, whole-tone, consonance, interval-quality have none; interval, melodic-interval, semitone, both thirds, perfect-fourth, tritone and perfect-fifth do.
- Gap Click (`#/practice/keep-time`): on beat, metronome, gap-click. tempo, bar, count-in, downbeat, four-four, three-four have none.
- Strum Lab (`#/practice/strum`): on strumming-pattern, missed-strum, subdivision, sixteenth-note, anticipation, swing, shuffle (levels 2 to 6). Missing on downstroke, chuck, offbeat, backbeat, straight-eighths, quarter-note, half-note, dotted-note, tie, rest, accent, tresillo.
- Scale Shapes (`#/practice/shapes`): caged, scale-shape and fdcag have it. seams, three-nps, natural-minor, pentatonic, major-pentatonic, blues-scale and the seven modes do not.
- Find a scale degree (`#/practice/build?level=5`): major-scale and scale-degree; tonic, dominant, subdominant, leading-tone, colour-note are the same drill.
- Chord Changes (`#/practice/changes`): anchor-finger only in this slice; barre and muting would be the obvious others if a level fits.

**No `x:`** — 161 of 187 cards have nothing to try. Where the `s` already contains a ten-second action, it could simply be split out (not done here, since it would move or add text beyond the length limit): fret-marker (find the double dot), capo, drop-d (one finger across the three thickest strings), b-string-shift, hammer-on, pull-off, slide, palm-muting, staccato, natural-harmonic, backbeat (clap on 2 and 4), triplet, count-in, perfect-fourth (fret 5 against the next open string), minor-third / major-third (three and four frets along one string), diminished-scale (move the shape up three frets), relative-key.

**No `read:`**: hybrid-picking, chuck, natural-harmonic, half-time, whole-tone-scale, diminished-scale. I did not check whether a reading teaches each.
