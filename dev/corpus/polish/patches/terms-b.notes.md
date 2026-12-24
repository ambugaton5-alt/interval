# terms-b: polish notes

Patch: `dev/corpus/polish/patches/terms-b.json`. Dry run: 13 ok, 0 refused, in 2 files. No number dropped.

Slice: `dev/content/terms/04-chords-harmony.txt` (71 terms) and `dev/content/terms/05-melody-form-notation-ear.txt` (62 terms). 133 terms carry 138 prose texts: 133 `s:`, four variants (`s[banjo]` on drone; `s[ukulele]`, `s[bass]`, `s[banjo]` on tab) and one `x[guitar]` (barre-chord). 13 changed, about one in eleven, which is under the brief's one in six. These two files were already close to canon: most cards give the fact and then its odd thing ("It only works because the tension came first", "F is usually the first one, and the hardest", "Baroque composers used it for grief, and pop still does"). I did not invent edits to reach the range. None of the 13 touches a text with instrument variants, so no parallel entries were needed.

## What changed

- **chord-tone**: "you'll sound in tune with it" (a claim about the player's sound, and loose: in tune is the tuner's word) became "your line sits inside it".
- **major-chord**: names the odd thing, that major is the default a bare letter means.
- **augmented-chord**: the chord no longer "wants to move"; it "never quite settles".
- **major-seventh-chord**: points at the odd thing, a soft chord with a semitone in it.
- **diminished-seventh**: "it names four" was hard to parse; "it answers to four names" is the card's one smile.
- **perfect-cadence**: "and it sounds final" became "which is why it sounds final".
- **turnaround**: the progression no longer "tells" the band; it is the cue.
- **secondary-dominant**: the old sentence called the chord "the one note outside the key". Reworded so the note is in the chord (see below).
- **guide-tones**: notes no longer "say what the chord is"; they "pin down what kind of chord it is".
- **call-and-response**: "one of the most natural ways to improvise" became a thing to do.
- **sequence**: textbook closing line became a picture (same shape, new place).
- **hook**: "the bit people remember" became "the bit people leave humming".
- **inner-hearing**: "the quickest way to build it" (a promise) became an instruction with its reason.

## Wanted to fix, could not within the limits

- **barre-chord `x[guitar]`**: "roll the barring finger slightly toward its bony edge" has no because. Adding "which presses harder" is 29% longer and arguably a new claim. Suggest the author adds the reason.
- **dyad**: two flat sentences, 73 characters. A dry "A power chord is a dyad, despite the name" would fit the canon but is 22% longer.
- **chord-melody, counter-melody, comping, pre-chorus, beam, chord-diagram, slash-notation**: definitions that only define. Each needs a fact the text does not hold (an odd thing or an example) to do more, so I left them.
- **Almost no `x:` lines.** Of 133 cards, one has a thing to try (barre-chord, guitar only). The canon's term pattern and TERMS.md both ask for hands first where it helps. Many cards here could carry a ten-second try (common-tone: hold C and E from C to Am; sus-chord; power-chord; inversion; neighbour-note; approach-note; enclosure; steps-and-leaps), but each needs frets or pitches, which this pass may not add.
- **tab**, **chord-symbol**, **chord-chart**, **road-map**: notation "tells you" where to play. Left as is, since notation literally instructs and the lines are good; flagging in case the canon's "tell" rule is meant to cover notation too.

## Looks wrong, loose or unsourced (not changed, except where stated)

- **secondary-dominant**: "It's the one note outside the key that makes the move feel inevitable." The subject is a chord, not a note. D7 in C holds one outside note (F♯). My edit keeps that fact and fixes the grammar; please confirm the reading.
- **diminished-chord, half-diminished, diminished-seventh**: the text and `hear:` use B (B°, Bm7♭5, B°7) while `see:` opens the Chord book on Cdim, Cm7♭5, Cdim7. The card plays one chord and shows another.
- **drop-2**: "Drop 2 fits a seventh chord onto four neighbouring strings with no stretch" is loose; several drop 2 grips do stretch.
- **circle-progression**: "roots fall by fifths ... I IV vii° iii" is true by letter name, but IV to vii° is a diminished fifth, not the same step as the others.
- **rhythm-changes**: "After the blues, it's the form jazz players improvise on most" is conventional wisdom, unsourced.
- **chord-melody**: "on one guitar", and **ledger-line**: "The guitar's open low E", with no ukulele, bass or banjo variant. A ukulele player reads a guitar card.
- **treble-clef**: says guitar and ukulele are written in it; nothing for banjo. **bass-clef** has no `read:`.
- **chord-diagram**: describes a guitar-style box only; no variant for four or five strings.
- **Interface claims I could not check from the source files**: root "a vermilion diamond", chord-tone "the blue circles", target-note "ringed in ochre", chord-function "sand, sage or mist paper". Worth one look in the running app.

## Tools audit (described, not added)

Counts over the 133 cards: 80 have no `hear:`, 101 have no `see:`, 112 have no `practice:`, and 64 have none of `hear:`, `see:` or `practice:`. Where a link plainly exists in the app:

**No `hear:` although the idea is a sound**
- chord-tone, chord-quality, bass-note, root-position, voicing, close-voicing, drop-2, dyad: each is a chord or pair of notes that Hear it could play (dyad's neighbours power-chord and double-stop both have one; root-position's neighbour inversion has one).
- voice-leading, common-tone, guide-tones: two chords in a row would show the idea; ii-v-i already carries such a line.
- cadence, chord-progression, roman-numerals, nashville, chord-function, tonicisation, vamp, drone, ostinato, ground, rhythm-changes, gospel: all name progressions or patterns; the specific cadence cards beside them all have `hear:`.
- melody, phrase, motif, call-and-response, sequence, contour, steps-and-leaps, non-chord-tone, target-note, lick, riff, harmonising, counter-melody: short single-note lines; passing-tone, neighbour-note, approach-note and enclosure in the same topic already have them.
- solfege: a major scale; relative-pitch: two notes.

**No `see:` although a tool shows it**
- chord-quality, seventh-chord: the Chord book (`#/library/chords`), as on chord and open-chord.
- slash-chord, altered-chord: the Chord book has per-chord pages (the pattern `#/library/chords/<name>` is used by 14 cards here), if G/B and E7♯9 are in it.
- root-position, close-voicing, bass-note: Fretboard: Chords (`#/fretboard/chords`), as on inversion and triad.
- perfect-cadence, resolution, tritone-substitution: Fretboard: Guide tones (`#/fretboard/guide`), as on ii-v-i.
- roman-numerals, chord-function, circle-progression, three-chord-trick: Harmony: Fifths Compass (`#/fretboard/keys`), as on chord-progression.
- tab, staff, note-value: no tool named; fine if none exists.

**No `practice:` although a drill covers it**
- seventh-chord has Chord Ear: sevenths, but half-diminished, diminished-seventh, sixth-chord, add9 and extension have none. The `only=` filters used in these files are maj, min, dim, aug, sus4, maj7, dom7, m7, so these may truly have no drill; diminished-seventh and half-diminished are the gap worth filling.
- power-chord, open-chord, chord-shape, chord-diagram: Chord Changes (`#/practice/changes`), as on barre-chord.
- inversion, arpeggio, chord-tone, root: Build a triad (`#/practice/build`), as on triad.
- cadence, perfect-cadence, plagal-cadence, half-cadence, deceptive-cadence, chord-function, three-chord-trick, four-chord-loop, doo-wop: Name the changes (`#/practice/hear-chords?level=5`), as on chord-progression and roman-numerals.
- resolution, perfect-pitch, inner-hearing, solfege: Tonal Gravity (`#/practice/hear-degree`), as on tonal-gravity.
- motif, riff, variation, sequence, target-note, transcription: Call & Answer (`#/practice/call-answer`), as on phrase, lick and improvisation.
- retrieval, spaced-practice, interleaving, chunking, mental-rehearsal: these describe how Practice itself works and link to no session at all.

**No `jam:` although the Jam library has the progression** (ids from `dev/src/band/progressions.json`)
- perfect-cadence and cadence: `cadence`. sus-chord: `sus`. diminished-chord and diminished-seventh: `dimpassing` (passing-chord already uses it). half-cadence: possibly `phrygianhalf`, which is a narrower thing. ground: also `folia`, `passamezzo`, `romanesca`, named in its own text. gospel: also `gospel1645`, `gospel736`. vamp, chord-tone, target-note and playing-over-changes already have theirs.
