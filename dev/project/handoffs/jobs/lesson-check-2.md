# Lesson check 2

**17 files reviewed. 25 findings in 13 files. Four files with no confirmed errors.** The first five findings concern examples a player can hear or see. The rest cover musical claims, including general rules with counterexamples. The separate **Not sure** list is excluded from the count.

All 75 related-lesson references and 91 inline lesson links resolve, including 16 section references and the named figure and variant in N16. All 20 individual chord links resolve. The 34 E03 chord spellings and all 1,662 string and fret events agree with their written pitches. Some examples use a different octave, tempo or position from the one the prose describes.

Reviewed `dev/corpus/src/readings` at `60822dd80a477bacf7637668fadf758e6a91280b` on `wip/2026-12-24-lane-f`. The new branch is `codex/lesson-check-2`. Only this report was added. Locations below are one-based source lines. A pair such as 5/3 means string 5, fret 3. Grips run from the highest string number down to 1, with x for silent strings. MIDI 60 is C4.

## Findings

### What the examples play or display

**1. [E04.md L192](../../../corpus/src/readings/E04.md#L192), [L194](../../../corpus/src/readings/E04.md#L194)**

“Each eighth lasts half a second in both”

The 3/4 figure does that. The 6/8 figure plays six eighths in **2.5 seconds** at normal speed, giving **48** dotted quarters per minute. For 40, the six need to span 3 seconds. `metre-grouping` has onsets spaced by 0.5 in both scores. Only `three-four` sets tempo 60. With no tempo on `six-eight` or the parent, `lessonScore` uses 72 and treats the offsets as beats. Each gap is 0.5 × 60/72 = 5/12 s. Three gaps take 1.25 s. See `06-fretboard-place.js` 1863–1876 and 1989–1994, `02-context-audio.js` 445 and 506. The two groups of three accents are right.

**2. [E08.one-note-change.1.md L19](../../../corpus/src/readings/E08.one-note-change.1.md#L19), [L21](../../../corpus/src/readings/E08.one-note-change.1.md#L21), [L25](../../../corpus/src/readings/E08.one-note-change.1.md#L25)**

“drops **one fret to B**”

The sung instruction works. The card’s **Hear loop** goes up a major seventh on standard bass and high-G ukulele. It drops a semitone on guitar and open-G banjo. `readtools.js` 1132–1161 and 1228–1232 place each target above that bar’s grip independently. The target numbers are 60 60 60 71 on bass and 72 72 72 83 on ukulele. Both last differences are +11. Guitar and banjo give 72 72 72 71, or −1.

**3. [E34.md L54](../../../corpus/src/readings/E34.md#L54), [L39](../../../corpus/src/readings/E34.md#L39)**

“A falling to E and stepping up to F”

In the linked Canon example the bass drops a fourth, then rises a **minor ninth**. Only the root names move E to F by step. The lowest notes of `e34-trees/pachelbel` at the third through sixth chords are A2, E2, F3, C3. MIDI 45, 40, 53, 48 gives −5, +13, −5. A semitone above E2 would be F2, MIDI 41.

**4. [E34.md L60](../../../corpus/src/readings/E34.md#L60), [L39](../../../corpus/src/readings/E34.md#L39)**

“The bass walks down four notes of the minor scale”

The chord roots spell the descent A–G–F–E. In **The descending four** the lowest guitar notes are A2–G2–F3–E2 on both passes. `e34-trees/four` has bass 45, 43, 53, 40 at the four bar starts. The differences are −2, +10, −13. A stepwise descent would give 45, 43, 41, 40. This concerns the figure only.

**5. [E03.first-inversion.1.md L26](../../../corpus/src/readings/E03.first-inversion.1.md#L26), [L21](../../../corpus/src/readings/E03.first-inversion.1.md#L21)**

“it always tracks the actual lowest sounding pitch”

The text gives the right bass. The initial G/B has **no visible gold bass cell** on either named re-entrant tuning. `readtools.js` 1263, 1276–1279, 1300–1319 and 1338–1339 load the primary grip but draw only frets 0–5. High-G ukulele `12.11.10.10` has B4 (71) lowest on string 3 fret 11. Open-G banjo `0.9.7.8.9` has B3 (59) lowest on string 4 fret 9. Neither fret is drawn.

### Chords, strings and shapes

**6. [E03.md L74](../../../corpus/src/readings/E03.md#L74), [L64](../../../corpus/src/readings/E03.md#L64), [L66](../../../corpus/src/readings/E03.md#L66), [L198](../../../corpus/src/readings/E03.md#L198)**

“has every grip for every chord here”

The Chord book omits at least one grip shown in the lesson and does not recognise Cmaj13. Spread C uses 5/3, 3/0 and 1/0 for C3, G3, E4. Its `x.3.x.0.x.0` occurs in 0 of 22 standard C grips. `parse('Cmaj13')` returns null. The available C13 has B♭, while Cmaj13 calls for B.

**7. [E03.md L179](../../../corpus/src/readings/E03.md#L179), [L181](../../../corpus/src/readings/E03.md#L181)**

“three of the four sit on one string”

All four changing notes appear on one string in the named charts. On open-G banjo all four frets are consecutive. On GCEA ukulele only the final three are consecutive. For Asus2, Am, A, Asus4, banjo string 2 has frets 0, 1, 2, 3 giving B3, C4, C♯4, D4. Both ukuleles use string 3 at 11, 0, 1, 2 giving B4, C4, C♯4, D4. The first ukulele move drops 11 semitones.

**8. [E05.md L73](../../../corpus/src/readings/E05.md#L73), [L67](../../../corpus/src/readings/E05.md#L67), [L85](../../../corpus/src/readings/E05.md#L85), [L87](../../../corpus/src/readings/E05.md#L87)**

“an octave up, at fret 12”

This holds for full-length strings. The short banjo fifth on this page reaches the octave and half its vibrating length at physical fret **17**. Its effective nut is fret 5, open G4 (67). Fret 12 adds 12 − 5 = 7 semitones, giving D5 (74). Fret 13 gives E♭5 (75) and fret 1 is unavailable. Fret 17 adds 12 and gives G5 (79).

**9. [E26.md L65](../../../corpus/src/readings/E26.md#L65), [L31](../../../corpus/src/readings/E26.md#L31)**

“the shapes that cross the changed strings stop working”

A retuned string changes its pitch at a given fret. Some grips keep the same chord tones. A uniform retuning also preserves every interval in a shape. Standard `020100` gives E2 B2 D3 G♯3 B3 E4. Drop D gives D2 B2 D3 G♯3 B3 E4. Both contain exactly E G♯ B D, so the second is E7/D. Half-step-down tuning preserves all five gaps 5, 5, 5, 4, 5.

**10. [E26.md L71](../../../corpus/src/readings/E26.md#L71)**

“In other tunings the irregularities sit elsewhere”

Drop D and open G both **keep** the four-semitone G–B pair between strings 3 and 2. They also introduce other gaps. Subtract adjacent open MIDI pitches from 6 to 1. Standard gives 5 5 5 4 5, drop D gives 7 5 5 4 5, open G gives 5 7 5 4 3. In all-fourths tuning all five gaps are 5.

**11. [LX-FIFTHS.md L13](../../../corpus/src/readings/LX-FIFTHS.md#L13), [L59](../../../corpus/src/readings/LX-FIFTHS.md#L59), [L71](../../../corpus/src/readings/LX-FIFTHS.md#L71), [L89](../../../corpus/src/readings/LX-FIFTHS.md#L89)**

“Cross the strings at one fret and the notes come out in the order of the circle of fifths.”

The same fret works through strings 6–3. Move one fret higher on strings 2 and 1 to keep going. The body and its lab give that correction. Fret 5 across all six gives A D G C E A with gaps 5 5 5 4 5. Frets 5 5 5 5 6 6 give A D G C F B♭ with five gaps of 5. Each +5 equals −7 modulo 12.

**12. [LX-FIFTHS.md L93](../../../corpus/src/readings/LX-FIFTHS.md#L93), [L101](../../../corpus/src/readings/LX-FIFTHS.md#L101)**

“The line works from any fret.”

On the standard 22-fret neck, fret 21 is the last start for the full six-string line. The fourths lens starting at 21 returns frets 21 21 21 21 22 22. Starting at 22 returns only 22 22 22 22. Strings 2 and 1 would need fret 23.

**13. [LX-SHAPES.md L77](../../../corpus/src/readings/LX-SHAPES.md#L77), [L80](../../../corpus/src/readings/LX-SHAPES.md#L80), [L81](../../../corpus/src/readings/LX-SHAPES.md#L81), [L82](../../../corpus/src/readings/LX-SHAPES.md#L82)**

“Every box on the Neck can be built in four steps.”

The triad → pentatonic → seven-note construction works for the major and Dorian examples. It fails for some other boxes the app offers. C Locrian has C D♭ E♭ F G♭ A♭ B♭. Its minor pentatonic step would require G natural. C harmonic minor lacks the B♭ of C minor pentatonic. `pentatonic` returns `twoColours=false` in both cases, so `atlas.js` 596 skips that layer.

**14. [LX-SHAPES.md L88](../../../corpus/src/readings/LX-SHAPES.md#L88), [L109](../../../corpus/src/readings/LX-SHAPES.md#L109)**

“Neighbouring shapes overlap.”

Some adjacent boxes share no string and fret. In standard B Locrian the first A and G forms are disjoint. The app’s `atShapes` returns those forms consecutively. Their occupied fret ranges are 0–3 and 4–8. Even their sets of fret numbers have empty intersection.

**15. [LX-SHAPES.md L113](../../../corpus/src/readings/LX-SHAPES.md#L113), [L122](../../../corpus/src/readings/LX-SHAPES.md#L122)**

“one grip, two or three notes”

CAGED can give four notes on one string on the app’s standard guitar neck. In the open C form of C harmonic minor, the B string has frets 0, 1, 3, 4. Adding those to B3 (59) gives 59, 60, 62, 63 or B3 C4 D4 E♭4. The issue is the CAGED column.

**16. [LX-SHAPES.md L155](../../../corpus/src/readings/LX-SHAPES.md#L155), [L153](../../../corpus/src/readings/LX-SHAPES.md#L153)**

“The low and high E roots sit under the same finger”

They sit at the same fret, two octaves apart. The scale fingering can differ even in the same key centre. The E shape in A major assigns finger 2 to both outside roots. In A Dorian it assigns finger 1 at 6/5 and finger 2 at 1/5. Both are A, at MIDI 45 and 69. The third root is still at 4/7. A barred chord can use one finger for both outside notes.

### Intervals, keys and harmony

**17. [E01.md L230](../../../corpus/src/readings/E01.md#L230), [L281](../../../corpus/src/readings/E01.md#L281), [L166](../../../corpus/src/readings/E01.md#L166), [L186](../../../corpus/src/readings/E01.md#L186)**

“An interval and its inversion always add up to **nine**”

The sums of nine letter numbers and twelve semitones apply to **simple** intervals. Reduce a compound interval first. The lesson’s C3–E4 is a major tenth, 64 − 48 = 16 semitones. To put C above E4, move it to C5. E4–C5 is a minor sixth, 72 − 64 = 8. With the original tenth the sums are 10 + 6 = 16 and 16 + 8 = 24. Reducing the tenth to a third gives 3 + 6 = 9 and 4 + 8 = 12.

**18. [E03.first-inversion.1.md L11](../../../corpus/src/readings/E03.first-inversion.1.md#L11), [L21](../../../corpus/src/readings/E03.first-inversion.1.md#L21), [L27](../../../corpus/src/readings/E03.first-inversion.1.md#L27)**

“enharmonic chord synonyms like C6 and Am7”

C6 and Am7 share an identically spelled collection. They have different roots and functions. There is no enharmonic respelling here. C6 is C E G A. Am7 is A C E G. Sorting by pitch class gives the same four names and numbers 0, 4, 7, 9. An enharmonic change would assign a different letter to the same pitch, as with G♯ and A♭.

**19. [E07.md L106](../../../corpus/src/readings/E07.md#L106), [L108](../../../corpus/src/readings/E07.md#L108)**

“so that Bm becomes B7 → Em”

Raising D to D♯ in Bm gives **B major**. Add A for B7, or raise D in Bm7. The wheel prompt on line 108 gets the triads right. Bm = B D F♯. B = B D♯ F♯. B7 = B D♯ F♯ A. `circle.triadMidis` changes only MIDI 62 to 63 in the set 71, 62, 66.

**20. [E29.md L56](../../../corpus/src/readings/E29.md#L56), [L53](../../../corpus/src/readings/E29.md#L53), [L54](../../../corpus/src/readings/E29.md#L54)**

“One note of your scale shifts a fret for as long as that chord lasts.”

Only the first three examples call for altering a scale note. For the diatonic G7 example, change the target as the caption says. E7 brings G♯, F7 brings E♭ and Fm brings A♭. G7 is G B D F, entirely in C major. Moving the resting point from C to B keeps the collection intact.

**21. [E29.md L60](../../../corpus/src/readings/E29.md#L60), [L117](../../../corpus/src/readings/E29.md#L117)**

“the **seventh** decides which kind of seventh chord it is”

The third and seventh are useful guides but can leave the chord quality undecided, even with the root known. Dm7 and Dm7♭5 have the same root D, third F and seventh C. Their fifths A and A♭ distinguish minor seventh from half-diminished. The specific ii–V–I guide-tone tables are correct.

**22. [E29.md L71](../../../corpus/src/readings/E29.md#L71)**

“for every seventh chord”

The linked Dm7 has shell voicings. The book excludes, among others, half-diminished and diminished sevenths from that family. `dev/src/fretboard/chords.js` 69 and 452–453 exclude altered fifths and diminished qualities from shells. The standard-guitar lookup gives seven Dm7 shell rows and zero for Dm7♭5 and Cdim7.

**23. [E31.md L51](../../../corpus/src/readings/E31.md#L51), [L44](../../../corpus/src/readings/E31.md#L44), [L46](../../../corpus/src/readings/E31.md#L46)**

“a semitone lower than the same chord in the major key on this note”

The flat lowers the **root degree** from the major scale. The quality comes from the numeral and its qualifiers. The table gets the chords right. A major has iii = C♯m, vi = F♯m and vii° = G♯dim. Transposing those entire chords down a semitone gives Cm, Fm and Gdim. The printed ♭III, ♭VI and ♭VII are C, F and G major.

**24. [E31.md L96](../../../corpus/src/readings/E31.md#L96), [L94](../../../corpus/src/readings/E31.md#L94)**

“The IV chord gives it away before you’ve heard a note of melody.”

IV versus iv distinguishes Dorian from natural minor **if those are the two choices**. The two chords alone do not determine the scale. Am and D together supply A C D E F♯. Both A Dorian and ascending A melodic minor contain them, with G versus G♯ still undecided. Am and Dm give A C D E F, also compatible with A Phrygian or A harmonic minor.

**25. [E31.md L112](../../../corpus/src/readings/E31.md#L112), [L104](../../../corpus/src/readings/E31.md#L104), [L108](../../../corpus/src/readings/E31.md#L108), [L109](../../../corpus/src/readings/E31.md#L109), [L110](../../../corpus/src/readings/E31.md#L110)**

“Each adjustment is one note moving one fret”

Adding F increases the note count. The initial minor pentatonic has no F to swap for F♯. Starting from that set, add F or F♯ as needed. A C D E G has five notes. Adding F makes six. F→F♯ is a one-fret substitution only after introducing F. G→G♯ really is a one-fret replacement in the original five.

## Files with no confirmed errors

- [E02.md](../../../corpus/src/readings/E02.md) — All seven scale formulas and their A spellings agree. The two minor pentatonic phrases span two bars apiece after the four-beat count. The Keys reference is under **Not sure**.
- [E08.md](../../../corpus/src/readings/E08.md) — The five voicings give C4–C4–C4–B3–C4 in the lowest voice. The six Nashville rows work in G and A. V in the cadence names describes the function. The actual cards give V7 where the table shows G7.
- [E31.dorian.1.md](../../../corpus/src/readings/E31.dorian.1.md) — A natural minor and A Dorian share six notes. The sixth rises from F to F♯, turning D F A into D F♯ A. The scene and Jam link both alternate Am and D.
- [LX-MODES.md](../../../corpus/src/readings/LX-MODES.md) — The D-to-D contacts match over both drones. D changes from degree 2 to 1. Every adjacent pair of formulas changes exactly one degree by −1 semitone. The Dorian vamp resolves to Dm7 and G7. E15 on line 401 is the exercise *Hear the home*.

## Not sure

- [E02.md L204](../../../corpus/src/readings/E02.md#L204), [L196](../../../corpus/src/readings/E02.md#L196), [L202](../../../corpus/src/readings/E02.md#L202) — “draws any of these on the neck”

  “These” may mean just the seven modes in this sentence. If it means all seven scales in the preceding table, the link cannot distinguish them. `06-fretboard-place.js` 1248–1250 and 1330 route Keys to Circle. `circle.js` 1221 maps blues, harmonic minor, melodic minor and minor pentatonic to Aeolian. A blues includes E♭ and A Aeolian lacks it.

- [E03.md L179](../../../corpus/src/readings/E03.md#L179), [L239](../../../corpus/src/readings/E03.md#L239) — “one finger”

  The changing pitch does stay on one string on guitar and bass. If this means the same physical finger, the charts don’t require it. The bass Asus2–Am–A–Asus4 fingerings end in 1, 2, 2, 4. A player can choose another fingering.

- [E03.md L196](../../../corpus/src/readings/E03.md#L196), [L200](../../../corpus/src/readings/E03.md#L200), [L206](../../../corpus/src/readings/E03.md#L206) — “the third is still there”

  True for the Cadd9 symbol. The bass chart `8.10.10.7` plays C G C D, omitting E. C9 also omits E and C13 has exactly the C6 bass grip `8.10.7.9`, missing B♭. Line 200 explicitly allows other parts to supply omitted tones. The code lists omissions separately from formula errors.

- [E04.md L140](../../../corpus/src/readings/E04.md#L140) — “a note or two leading into a downbeat”

  This can be an informal example. As a limit it would be false. In B05C’s `b05c-saints/line` the first three attacks precede the downbeat, at offsets 1, 2 and 3 before offset 4. A pickup can have more than two notes.

- [E04.md L386](../../../corpus/src/readings/E04.md#L386), [L384](../../../corpus/src/readings/E04.md#L384), [L388](../../../corpus/src/readings/E04.md#L388) — “Once a bar”

  There are four and eight chord slots per four bars. Counting actual changes in the repeating loops gives three and six, because I runs into I. The stated doubling is correct either way.

- [E05.md L112](../../../corpus/src/readings/E05.md#L112), [L114](../../../corpus/src/readings/E05.md#L114) — “The sound stays the same”

  The interval stays a major third. The pitches move up five semitones from G3 B3 to C4 E4, or 55,59 to 60,64. The sentence may simply refer to the interval.

- [E08.one-note-change.1.md L27](../../../corpus/src/readings/E08.one-note-change.1.md#L27), [L21](../../../corpus/src/readings/E08.one-note-change.1.md#L21) — “Key, progression, tempo, and target notes travel straight over”

  The URL carries C and B as a set. It loses the assignment C,C,C,B to four bars. `01-core-dom-theory.js` 584–595 removes duplicates, and `08-jam-boot.js` 728–775 builds a song without those targets. The sentence may promise only the two note names. The scene also advances every two beats at 84 BPM (`readtools.js` 1225), while the destination inherits the current metre.

- [E26.md L55](../../../corpus/src/readings/E26.md#L55) — “holds one low note under seven modes”

  FS03 does keep C fixed. Its `fs03-modal-flip` lab names three modes. Its embedded ruler offers all seven and sustains C3 **and** G3 (48 + offsets 0 and 7) under them. See `readtools.js` 1528–1536, 1546–1559 and 1585–1594. The text may mean one fixed tonic.

- [E29.md L69](../../../corpus/src/readings/E29.md#L69) — “on strings 4 and 3”

  Accurate for the guide tones. If this refers to the whole grip, the roots need a third string. The three bass locations are 5/5, 6/3 and 5/3. The guide tones use 4/3 and 3/5, then 4/3 and 3/4, then 4/2 and 3/4.

- [E31.md L53](../../../corpus/src/readings/E31.md#L53) — “two of them sit next to home”

  F and G are the final two scale degrees below A. Only G is immediately adjacent to A. The neighbours on either side of i are ♭VII (G) and ii° (Bdim). The stated F–G–Am climb is correct.

- [E31.md L80](../../../corpus/src/readings/E31.md#L80) — “has a lesson of its own”

  B13 is titled *Play your first barre chord*. Its *Four chords downhill* section does teach and name the Andalusian cadence. The link is relevant, though it opens the whole barre lesson.

- [E34.md L49](../../../corpus/src/readings/E34.md#L49), [L69](../../../corpus/src/readings/E34.md#L69), [L76](../../../corpus/src/readings/E34.md#L76) — “♭III ♭VII i V in A minor”

  This names the opening cell. The full Romanesca row has nine chord symbols in eight bars. Its second half is ♭III ♭VII i,V i, with the comma splitting bar 7. Likewise, the six printed lament chords match the start of the Jam entry, which then adds Am and E. These may be deliberate excerpts.

- [E34.md L100](../../../corpus/src/readings/E34.md#L100) — “slowly and in three”

  The Folia catalogue says 3/4 at 96. The reading’s Jam link specifies neither. With 4/4 at 120 already selected, `08-jam-boot.js` 1026–1030 and 753–755 pass through 4/4 at 120. The same applies to the Romanesca link. The words may be instructions to set the metre and tempo manually.

- [E34.md L113](../../../corpus/src/readings/E34.md#L113), [L108](../../../corpus/src/readings/E34.md#L108), [L109](../../../corpus/src/readings/E34.md#L109), [L110](../../../corpus/src/readings/E34.md#L110) — “Each step down the table changes one note in a chord.”

  True per affected chord if additions and omissions count. A complete row changes several chords. The first transition adds B to C and lowers C♯ and F♯ in A7 and D7. The second drops B, G, D and F respectively from Cmaj7, Am7, Dm7 and G7. The stated F A C subset is correct.

- [LX-SHAPES.md L71](../../../corpus/src/readings/LX-SHAPES.md#L71) — “Together they’re a barre chord”

  The three pitch classes do make A major. The E-shape layer offers seven locations, including both C♯ at 5/4 and E at 5/7. Only one of those can sound on the fifth string at once. `577655` uses the latter.

## Coverage and method

I read the E0, E2, E3 and LX files including all three dotted question files. I compared the prose, answers, tables, links, figure and tool settings with local data and the code that interprets them. The Node command below consolidates those checks. It works from the repository root at the revision above.

- **Lesson links.** Parsed each Markdown reading and compared its blocks, sections and related IDs with the shipped library. Checked destination bodies even where there is no staged Markdown. For example, E27’s linked section lists three adjustments, B13S gives the open B7 grip, and N16’s linked variant puts C, F and G♯ over Am, Dm and E. A valid destination and an accurate description of it are separate checks.
- **Intervals and spelling.** Used C D E F G A B = 0 2 4 5 7 9 11, with each accidental changing the value by one. Checked the simple and compound interval tables, formulas, third stacks, 15 key signatures, 336 figure tone names and 332 supplied degree labels. The compact pitch dump uses sharps for all black keys. The spelling checks retain the written letters and distinguish, for example, B double flat from A.
- **Positions.** Checked 29 figures and 88 variants. For a full-length string, sounding MIDI equals open MIDI plus physical fret. The capo-2 figure stores the physical frets 5 4 2 2 2 5, which give 3 2 0 0 0 3 relative to the capo. The 14 events without contacts are backgrounds in two mode comparisons. I checked their pitches separately. I also examined the 16 labs, 11 lenses, chart grips and the two interactive scenes. The captures replace the audio callback with a number log.
- **Bars and chords.** Decoded all 59 versions of 28 play-along cards with the app’s Roman-numeral reader, retaining slash bass degrees. The first number on each printed progression is its authored bar count, before loop expansion. Spaces divide bars and commas divide changes in a bar. The passamezzi each have eight bars and nine chords. The 17 distinct linked catalogue entries and the separate D Dorian vamp were checked against local definitions.
- **Timing.** Used the player’s conversion to beats, then seconds per beat = 60 / tempo. Beat offsets start at zero. For strums I grouped contacts at the nearest quarter of a beat to identify the lowest pitch at each chord onset. For the first two E34 findings, the offsets and registers are in the lines labelled `pachelbel low` and `four low`. The tied E04 bar has attacks at 0, 1.5 and 3, with lengths 1, 1.5 and 1. The intervening rest is half a beat. At 90 BPM, the second attacks in the two swing examples fall at 333 and 444 ms.

Both lint runs, the dry run and all 14 lesson tests passed. The staged warnings concern N08, N15 and bs07, outside this job. The tests confirm that the parser preserves the score timings. A preserved timing can still differ from the prose, as in E04.

## What I did not check

I did not use a browser, play or record audio, test a physical instrument, install dependencies, run a production build or run the full application suite. The checks cover the declared examples and the instrument cases above. I did not try every possible tuning, preference, tempo or saved Jam session. I did not independently verify recordings, repertoire attributions, dates, genre prevalence, historical lineage, copyright claims or external source URLs. I left sound, taste and teaching choices alone.

## Commands and observed output

The checkout already existed. I read `AGENTS.md` and ran the handoff reader. The job’s one-file rule takes precedence over the request for a separate team note. The logs below show the branch checks, the handoff excerpt and the complete results of the corpus, lesson and consolidated Node checks. The Node script is included here so it needs no additional file.

<details>
<summary>Branch and handoff</summary>

```sh
git switch -c codex/lesson-check-2 wip/2026-12-24-lane-f
git status -sb
git rev-parse HEAD
node -v
```

```text
Switched to a new branch 'codex/lesson-check-2'
## codex/lesson-check-2
60822dd80a477bacf7637668fadf758e6a91280b
v24.22.3
```

```sh
node dev/tools/handoff.mjs
```

Output excerpts from lines 1–2 and 192–193

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
## codex/lesson-check-2 · current checkout · /workspace/interval
60822dd Snapshot Interval lane-f [skip ci]
```

```sh
git status -sb
git rev-parse wip/2026-12-24-lane-f
git branch --show-current
```

```text
## codex/lesson-check-2
60822dd80a477bacf7637668fadf758e6a91280b
codex/lesson-check-2
```

</details>

<details>
<summary>Corpus checks and lesson tests</summary>

```sh
node dev/corpus/cli.mjs lint
```

```text
Validated 160 staged file(s): PASS
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
```

```sh
node dev/corpus/cli.mjs lint --live
```

```text
Live library: 139 readings, 134 examples, 4 advisories, PASS
Staged files: 160
```

```sh
node dev/corpus/cli.mjs build --dry-run
```

```text
  WARN  dev/corpus/src/readings/N08.md: Reading N08 block #13 (lab) state "c": Wide fretted hand span (6 frets, frets 1..7) on guitar
  WARN  dev/corpus/src/readings/N15.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop being exercises and start steering")
  WARN  dev/corpus/src/readings/bs07.md: Voice (stop-start-formula): Avoid formulaic "Stop X-ing, start Y-ing" framing. (1 occurrence, e.g. "stop worrying about which note and start thinking")
Dry-run passed across 160 staged file(s).
```

```sh
node --test dev/tests/lesson_tools.mjs dev/tests/lesson_evidence.mjs
```

```text
✔ score checkout preserves onsets, lengths and tempo at two speeds for every variant (110.417494ms)
✔ lesson player applies tempo once to both authored seconds and legacy beats (18.485089ms)
✔ finishing Wait after a correction on each chord records no first-try hits (1.738641ms)
✔ B03 keeps playable music and named links without requiring a check or a grade (17.529597ms)
✔ published paragraphs never launch an exercise (17.987377ms)
✔ the reader and the routines were found in readtools.js (0.948781ms)
✔ every tool a reading calls is one the reader draws (0.967999ms)
✔ no reading sends anyone to a removed exercise (9.593032ms)
✔ every routine step opens a real place (2.046115ms)
✔ a Chords link opens set up, and the linter knows its settings (1.670899ms)
✔ the linter refuses a block that would show or sound nothing (276.508813ms)
✔ the linter stops a lesson before the build, not after it (558.973465ms)
✔ the Mode ruler and the Circle of Fifths go by one name (15.781582ms)
✔ the modal grips retain their fifth and flat seventh and change just one string (0.486954ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 989.717226
```

</details>

<details>
<summary>Node audit with full output</summary>

```sh
node <<'NODE'
const fs = require('node:fs'), assert = require('node:assert/strict')
const dir = 'dev/corpus/src/readings/'
const {parseReadingMarkdown} = require('./dev/corpus/markdown.mjs')
const {bodies, examples} = require('./content-text.json')
const files = fs.readdirSync(dir).filter(f => /^(E[023]|LX)/.test(f))
const cases = files.map(f => {
  const raw = fs.readFileSync(dir+f, 'utf8')
  const {reading:r} = parseReadingMarkdown(raw)
  assert.equal(f, r.id+'.md')
  return {...r, raw}
})
const lib = require('./content.json')
const set = new Set(lib.readings.map(r=>r.id))
const text = f=>fs.readFileSync(f,'utf8')
const lines=(f,a,b)=>text('dev/src/page/band/'+f+'.js').split('\n').slice(a-1,b).join('\n')
const T=Function('const __mods={};\n'+lines('01-harmony-voicings',5,512)+'\nreturn __mods.theory')()
const rn=Function(lines('03-arranger',2452,2471)+'\nreturn rn')()
const w={}
for(const f of ['dev/src/page/blocks/05-iv-instruments.js','dev/src/fretboard/chords.js'])
  Function('window',text(f))(w)
const book=w.IntervalChords, I=book.inst()
const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const pitch=m=>names[m%12]+(Math.floor(m/12)-1)
const uniq=a=>[...new Set(a)]
const variant=(id,k)=>examples[id].variants.find(v=>v.id===k)
const slice=(f,a,b)=>text(f).split('\n').slice(a-1,b).join('\n')
const out=(...a)=>console.log(...a)
const same=assert.deepEqual
const N={files:files.length,related:0,inline:0,section:0,figureLink:0,variantLink:0,
  chordLink:0,figures:0,variants:0,notes:0,backing:0,labs:0,contacts:0,seq:0,pulse:0,lenses:0}
// Check the shipped readings, including targets that have no staged Markdown.
const target=id=>{assert.ok(set.has(id)&&bodies[id],id);return bodies[id]}
const midi=(s,f)=>{assert.ok(s>=1&&s<=6&&f>=0&&f<=22);return I.midi[6-s]+f}
const lab=id=>cases.flatMap(r=>r.blocks).find(b=>b.id===id)
const line=(id,i)=>cases.find(r=>r.id===id).raw.split('\n')[i-1]
const row=(id,i)=>line(id,i).split('|').slice(1,-1).map(s=>s.trim())
const each=(a,b,fn)=>{for(let i=a;i<=b;i++)fn(i)}
const songs=require('./band-catalogue.json').progressions
const song=id=>songs.find(x=>x.id===id)
const jam=new Map(), syms=new Set()
const render=(g,tonic,mode='major')=>g.map(bar=>bar.map(c=>T.chordName(c,{tonic,mode})).join(',')).join(' ')
const grid=(r,key,mode)=>{
  const g=rn(r)
  same(g.map(b=>b.map(c=>T.romanName(c)+(c.bass==null?'':'/'+({9:'6',10:'b7',11:'7'})[c.bass])).join(',')).join(' ').replaceAll('♭','b'),r)
  return g.length+' '+render(g,key,mode)
}
let plays=0,versions=0,scenes=0
for(const {id,raw,blocks,related} of cases){
  same(target(id).blocks,blocks)
  same(target(id).related||lib.readings.find(r=>r.id===id).related,related)
  same(target(id).sections,cases.find(r=>r.id===id).sections)
  for(const t of related){target(t);N.related++}
  const labels=[]
  for(const [,dest,query] of raw.matchAll(/#\/library\/([\w./%\-]+)(\?[^)\s"]*)?/g)){
    const p=new URLSearchParams(query||'')
    if(dest==='chords')continue
    if(dest.startsWith('chords/')){
      const name=decodeURIComponent(dest.slice(7)),v=book.voicings(name,I)
      assert.ok(v.primary)
      if(p.has('v'))assert.ok(v.fams.some(f=>f.id===p.get('v')))
      syms.add(name);N.chordLink++;continue
    }
    const t=target(dest)
    N.inline++
    if(p.has('s')){assert.ok(t.sections.some(s=>s.id===p.get('s')));N.section++}
    const fig=p.get('fig')
    if(fig){assert.ok(t.blocks.some(b=>b.example===fig)&&examples[fig]);N.figureLink++}
    if(p.has('v')){assert.ok(variant(fig,p.get('v')));N.variantLink++}
  }
  for(const [,k,q] of raw.matchAll(/#\/jam(?:\/lib:([\w-]+))?\?([^)\s"]+)/g)){
    const p=new URLSearchParams(q)
    const key=p.get('key'),mode=p.get('scale')||p.get('mode')
    if(k)jam.set(k,song(k).roman+' = '+render(rn(song(k).roman),key,mode)+' '+(song(k).meter||''))
    if(p.has('bars'))labels.push('URL '+grid(p.get('bars'),key,mode))
  }
  for(const b of blocks){
    if(b.t==='figure'){
      N.figures++
      const ex=examples[b.example]
      for(const v of ex.variants){
        N.variants++
        const setup=v.setup||ex.setup||{}, open=setup.tuning||I.midi.toReversed()
        // These four backgrounds have notes without guitar contacts.
        const beds={'relative-modes':{g:[43,50,43,50,59],e:[40,47,40,47,55]},
          'parallel-modes':{aeolian:[38,45],dorian:[38,45]}}
        same(v.score.filter(e=>!e.contact).map(e=>e.midi),beds[b.example]?.[v.id]||[])
        for(const {contact:c,midi:m,at,length} of v.score){
          assert.ok(at>=0&&length>0)
          if(!c){N.backing++;continue}
          assert.ok(c.fret>=(setup.capo||0)&&c.fret<=22)
          same(m,open[c.string-1]+c.fret,b.example+'/'+v.id)
          if(setup.capo)same(c.fret-setup.capo,[3,2,0,0,0,3][6-c.string])
          N.notes++
        }
      }
    }
    if(b.t==='lens')N.lenses++
    if(b.t==='lab'){
      N.labs++
      for(const s of b.states||b.versions?.flatMap(v=>v.states)||[]){
        const points=[...(s.contacts||[]),...(s.held?[s.held]:[])]
        for(const [i,f] of points){midi(i,f);N.contacts++}
        for(const [i,f] of s.seq||[]){
          midi(i,f);N.seq++
          if(points.length)assert.ok(points.some(([j,g])=>i===j&&f===g))
        }
        if(b.kind==='pulse'){
          N.pulse++
          same(s.count.split(' ').length,s.pulses)
          if(s.groups)same(s.groups.reduce((a,b)=>a+b),s.pulses)
          for(const l of s.layers||[])for(const h of l.hits)assert.ok(h>=0&&h<s.pulses)
          out(b.id,s.id,s.pulses,JSON.stringify(s.groups||s.layers.map(l=>l.hits)))
        }
      }
    }
    if(b.t!=='tool')continue
    for(const c of b.chords?.split(',')||[])syms.add(c.split(':')[0])
    if(b.tool==='scene'){scenes++;labels.push('scene '+grid(b.bars,b.key,b.scale))}
    if(b.tool!=='play')continue
    plays++
    const vs=Array.isArray(b.vars)?b.vars:b.vars?b.vars.split('|').map(x=>({bars:x.split(':')[1]}))
      :(b.keys||b.key).split(',').map(key=>({key}))
    for(const v of vs){
      versions++
      labels.push(grid((v.bars||b.bars||song(b.lib).roman).trim(),v.key||b.key,b.scale||b.mode))
    }
  }
  out(id,raw.trimEnd().split('\n').length,labels.join(' | ')||'-')
}
out(JSON.stringify(N),{plays,versions,scenes})
for(const [id,v] of jam)out(id,v.trim())

const steps=[0,2,4,5,7,9,11],letters='CDEFGAB'
const acc=s=>[...s].reduce((n,x)=>n+({'♭':-1,'♯':1}[x]||0),0)
const pc=s=>(steps[letters.indexOf(s[0])]+acc(s)+12)%12
const absolute=s=>pc(s)+12*(Number(s.at(-1))+1)
const formula=s=>s.split(' ').map(d=>steps[(+d.slice(-1)-1)%7]+acc(d))
const diff=a=>a.slice(1).map((x,i)=>x-a[i])
each(99,112,i=>{
  const [,d,n,abbr]=row('E01',i)
  same(absolute(n)-60,+d)
  same(letters.indexOf(n[0])+1+(n==='C5'?7:0),+abbr[1])
})
each(196,198,i=>{
  const [small,big,pair]=row('E01',i), size=+big.split(', ')[1]
  same(size,+small.match(/\d+/)[0]+12)
  same(size,absolute(pair.split('–')[1])-60)
})
const ruler=lab('e01-ruler').states.map(s=>midi(...s.contacts[0])-midi(...s.held))
same(ruler,Array.from({length:12},(_,i)=>i+1))
const [lo,hi]=lab('e01-wider').states[1].contacts.map(p=>midi(...p))
out('E01',lo,hi,lo+24,'semitones',hi-lo,lo+24-hi,'sum',hi-lo+(lo+24-hi))
const scales=['ionian','aeolian','harmonicMinor','melodicMinor','majPent','minPent','blues']
const ladder=['lydian','ionian','mixolydian','dorian','aeolian','phrygian','locrian']
for(const [j,k] of scales.entries()){
  const [,deg,a]=row('E02',196+j)
  same(formula(deg),T.SCALES[k].steps)
  same(a.split(' ').map(pc),formula(deg).map(n=>(n+9)%12))
  if(j>0&&j<4)same(row('E02',119+j)[1],a+' A')
}
for(const [j,k] of ladder.entries()){
  const a=formula(row('LX-MODES',328+j)[1])
  same(a,T.SCALES[k].steps)
  if(j)out('mode',k,a.map((v,i)=>v-T.SCALES[ladder[j-1]].steps[i]).join(' '))
}
const spell=s=>book.parse(s).tones.map(t=>book.nm(t.n).replace('𝄫','♭♭'))
for(const [first,last,si,ni] of [[86,89,4,3],[158,163,2,1],[187,192,0,1],[214,231,0,3]]){
  each(first,last,i=>{
    const cols=row('E03',i)
    const s=i>=214?cols[si].split('/').at(-1).slice(0,-1):cols[si].split(',')[0].replace('♭','b')
    const notes=cols[ni].split(/[– ]/)
    same(spell(s),notes,s)
    if(i>=214)same(formula(cols[2]),notes.map(pc))
    if(i<=89)same(cols[2].split('–').map(Number),notes.map(pc))
  })
}
out('E03 34 spellings',...['C6','Am7','Bm','B','B7','Dm7','Dm7b5','G7','Cmaj7','Am7','D7','Gmaj7'].map(s=>s+'='+spell(s).join('')))
for(const s of ['Dm7','Dm7b5','Cdim7','Cm(maj7)','Cmaj7','C7']){
  const shell=book.voicings(s,I).fams.find(f=>f.id==='shell')
  out(s,'shell rows',shell?.rows.length||0)
}
const circle=require('./dev/src/fretboard/circle.js')
each(65,79,i=>{
  const [k,s,rel]=row('E07',i),f=i-72
  same(pc(k),(7*f+60)%12)
  same(pc(rel),(pc(k)+9)%12)
  same(Number(s.match(/\d+/)?.[0]||0),Math.abs(f))
  const alters=(f<0?'BEADGCF':'FCGDAEB').slice(0,Math.abs(f))
  const notes=[...letters].map(l=>pc(l+(alters.includes(l)?(f<0?'♭':'♯'):'')))
  same(new Set(notes),new Set(steps.map(n=>(n+pc(k))%12)))
})
out('E07 15 signatures, 12 fifths',12*7,'Bm and B',circle.triadMidis(11,'min'),circle.triadMidis(11,'maj'))
const stack=mode=>T.MODES[mode].steps.map((root,i,a)=>{
  const iv=[0,2,4].map(j=>(a[(i+j)%7]-root+12)%12).join()
  return {root,q:({'0,4,7':'maj','0,3,7':'min','0,3,6':'dim','0,4,8':'aug'})[iv]}
})
for(const [k,mode,id,i] of [['C','major','E08',92],['A','minor','E31',46],['E','minor','E31',47],['D','minor','E31',48]]){
  const cs=stack(mode)
  const chords=cs.map(c=>T.chordName(c,{tonic:k,mode}).replace('°','dim'))
  same(chords,row(id,i).slice(1))
  same(cs.map(c=>T.romanName(c)),row(id,id==='E08'?94:44).slice(1))
  out(k,mode,cs.map(T.romanName).join(' '),chords.join(' '))
}
for(const k of ['minor','phrygian','harmonicMinor','dorian','melodicMinor']){
  const iv=T.MODES[k].steps.map(n=>names[(n+9)%12])
  out('A',k,iv.join(' '),'i/IV pitches',...[0,3].map(i=>[i,(i+2)%7,(i+4)%7].map(j=>iv[j]).join('')))
}
out('A minor pentatonic',T.SCALES.minPent.steps.map(n=>names[(n+9)%12]).join(' '))
out('G Canon',render(rn(song('pachelbel').roman),'G'))

const rows=id=>examples[id].variants
const loc=e=>e.contact.string+'/'+e.contact.fret
for(const id of ['interval-thirds','e01-landmarks','interval-routes','e03-voicings','e03-qualities',
                 'chord-quality','e03-power','chord-inversion','e03-sevenths','e03-sus',
                 'e05-bstring','octave-routes','connection-landmarks','e05-capo']){
  out(id,rows(id).map(v=>v.score.map(e=>loc(e)+'='+pitch(e.midi)).join(' ')).join(' | '))
}
const spread=rows('e03-voicings')[2].score
const key=Array.from({length:6},(_,i)=>spread.find(e=>e.contact.string===6-i)?.contact.fret??'x').join('.')
const grips=book.voicings('C',I).fams.flatMap(f=>f.rows.flatMap(r=>r.grips))
out('C book',key,grips.filter(g=>g.k===key).length,'of',grips.length,'Cmaj13',book.parse('Cmaj13'))
const inst=tuning=>w.IntervalInstruments.current({tuning})
const tunings=['standard','bassStandard','ukuleleHighG','ukuleleLowG','banjoOpenG']
for(const [i,t] of tunings.entries()){
  const a=inst(t),get=s=>book.voicings(s,a).primary
  const m=(s,f)=>a.pitch(a.strings-s,f)
  const j=[2,1,3,3,2][i], g=get('G/B')
  const low=Math.min(...g.midis.filter(Number.isFinite)),idx=g.midis.indexOf(low)
  out(t,a.open.map(pitch).join(' '),'gaps',diff(a.open).join(),'G/B',g.k,
    'bass',pitch(low),a.strings-idx,g.frets[idx],'A changes s'+j,
    ...['Asus2','Am','A','Asus4'].map(s=>get(s).frets.at(-j)+'/'+get(s).midis.at(-j)))
  if(i===4)out('short string starts',a.starts[0],'frets 1,12,13,17',...[1,12,13,17].map(f=>m(5,f)))
  const addresses=[[[6,3,4,5],[5,3,3,5],[5,5,3,7]],[[4,3,2,5],[3,3,1,5],[3,5,1,7]],
    [[3,0,1,3],[3,5,1,8],[3,7,1,10]],[[3,0,1,3],[3,5,1,8],[3,7,1,10]],
    [[3,0,1,5],[3,5,1,10],[4,0,2,3]]][i]
  out('octaves',...addresses.map(([s,f,u,h])=>{
    same(m(u,h)-m(s,f),12)
    return pitch(m(s,f))+'-'+pitch(m(u,h))
  }))
  for(const s of syms){
    const v=get(s),c=book.parse(s),pcs=v.midis.filter(Number.isFinite).map(m=>m%12)
    const miss=c.tones.filter(x=>c.q.req.includes(x.deg)&&!pcs.includes(x.pc))
    if(miss.length||s==='C6')out(t,s,v.k,pcs.join(),'missing',miss.map(x=>book.nm(x.n)).join()||'-')
  }
}
out('C4',...I.midi.flatMap((m,i)=>m<=60?[6-i+'/'+(60-m)]:[]))
for(const [k,frets] of [['standard','55556'],['bassStandard','5555'],['ukuleleHighG','2233'],
   ['ukuleleLowG','2233'],['ukuleleBaritone','5566'],['standard','555555'],['standard','555566']]){
  const pitches=[...frets].map((f,i)=>inst(k).pitch(i,+f))
  out(k,frets,pitches.map(pitch).join(' '),diff(pitches).join())
}
for(const k of ['standard','dropD','openG','dadgad','halfDown','allFourths']){
  const a=inst(k)
  out(k,a.open.map(pitch).join(' '),diff(a.open).join())
  if(['standard','dropD'].includes(k))
    out('020100',...[...'020100'].map((f,i)=>pitch(a.pitch(i,+f))))
  if(k==='dropD'||k==='openG')for(const f of [0,3,5,7])
    out(k,f,...a.open.slice(0,k==='dropD'?3:6).map(m=>pitch(m+f)))
}
const fs03=target('FS03').blocks
out('FS03',fs03.find(b=>b.id==='fs03-modal-flip').states.map(s=>s.id).join(),
  'ruler modes',Function(slice('readtools.js',1528,1536)+'\nreturn SR_MODES.length')(),
  'drone offsets',text('readtools.js').match(/for \(const iv of \[0, 7\]\)/)[0])
out('B13',lib.readings.find(x=>x.id==='B13').title,target('B13').sections.map(s=>s.id).join())
out('B05C',target('B05C').blocks.filter(b=>b.tool==='play').map(b=>b.bars).join(' | '))
each(108,113,i=>{
  const [roman,,g,a]=row('E08',i),r=rn(roman.replace('♭','b'))
  same([render(r,'G'),render(r,'A')],[g,a])
})
out('Nashville rows 6 x 2')
const mod=f=>'dev/src/page/module/'+f+'.js'
const scene=Function('window',slice(mod('01-core-dom-theory'),561,698)+'\nreturn window.IntervalScene')({})
const sceneB=lab('pilot-camfg')
out(scene.href('jam',{...sceneB,targets:sceneB.targets.split(','),bars:sceneB.bars.split(' '),hint:{from:'library'}}),
  'Jam source contains targets',text(mod('08-jam-boot')).includes('targets'))
const rt=(a,b)=>slice('readtools.js',a,b)
out(rt(1263,1263).trim(),rt(1225,1225).trim())
// Use the actual chord chart voice. Capture the target callback as numbers only.
global.window=global
require('./dev/src/page/blocks/05-iv-instruments.js')
window.FWChart={voice:require('./dev/src/fretboard/chords.js').fwVoice}
for(const instrument of ['guitar','bass','ukulele','banjo']){
  global.IntervalStore={get:()=>JSON.stringify({instrument})}
  for(const id of ['pilot-camfg','pilot-dorian']){
    const b=lab(id), log=[]
    const play=Function('api','setTimeout','ascii',rt(1111,1117)+'\n'+rt(1132,1162)+'\nreturn playBar')(
      ()=>({audio:{audition:m=>log.push(m)}}),(fn,t)=>{if(t===140)fn()},s=>s)
    render(rn(b.bars),b.key,b.scale).split(' ').forEach((s,i)=>play(s,b.targets.split(',')[i]))
    out(instrument,id,log.join(' '),diff(log).join())
  }
}

const score=Function(slice(mod('06-fretboard-place'),1863,1876)+'\nreturn lessonScore')()
const round=x=>+x.toFixed(3)
for(const k of ['metre-grouping','e04-tie','e04-swing','pentatonic-phrase','voice-leading']){
  for(const v of rows(k)){
    const notes=score(examples[k],v).notes
    out(k,v.id,'beats',notes.map(n=>round(n.at)).join(),
      k==='metre-grouping'?'weight '+v.score.map(e=>e.trim).join():
      k==='e04-tie'?'length '+notes.map(n=>n.len).join():
      k==='e04-swing'?'second attack ms '+Math.round(v.score[1].at*1000):
      'bars from first attack '+round((v.duration*v.tempo/60-notes[0].at)/4))
  }
}
const saints=examples['b05c-saints']
out('Saints start beats',score(saints,saints.variants[0]).notes.slice(0,4).map(n=>round(n.at)).join())
for(const r of ['I IV V I','I,IV V,I I,IV V,I']){
  const a=rn(r).flat().map(c=>c.root)
  out(r,'slots',a.length,'changes',a.filter((x,i)=>x!==a.at(i-1)).length)
}
const cue=Function(text(mod('07a-change-cue'))+'\nreturn (a,b)=>ivChangeCueText(ivChangeCue(a,b))')()
const tones=s=>spell(s).map(sp=>({sp,pc:pc(sp)}))
out('Jam',cue(tones('Dm7'),tones('G7')))
// Group the downstroke contacts at the nearest quarter beat. Keep MIDI register.
const byBeat=(id,v)=>{
  const notes=score(examples[id],v).notes
  return Object.groupBy(notes,n=>Math.round(n.at*4)/4)
}
for(const v of rows('e29-changes')){
  const b=byBeat('e29-changes',v)
  const top=v.score.filter(e=>e.contact.string<3)
  out(v.id,'onsets',...[0,4,8].map(t=>b[t].map(n=>pitch(n.midi)).join('.')),
    'upper notes',top.length,'last',top.length?pitch(top.at(-1).midi):'-')
  if(v.id==='shells')out('shell locations',v.score.map(loc).join())
  if(v.id==='line')out('approaches',...[3.5,4,7.5,8].map(t=>pitch(Math.max(...b[t].map(n=>n.midi)))))
  if(v.id==='key')same(uniq(v.score.map(e=>e.midi%12)).sort((a,b)=>a-b),steps)
}
out('N16 thirds',...variant('n16-follow','thirds').score.map(e=>pitch(e.midi)))
for(const [name,id,step] of [['e34-trees','romanesca',3],['e34-trees','pachelbel',2],['e34-trees','axis',4],
   ['e34-trees','four',4],['e34-trees','moderno',4],['e31-minor','loop',4],['e31-minor','v',2],
   ['e31-minor','V',2],['e31-minor','iv',4],['e31-minor','IV',4]]){
  const b=byBeat(name,variant(name,id))
  const ts=Object.keys(b).map(Number).filter(t=>!(t%step)).sort((a,b)=>a-b)
  const bass=ts.map(t=>Math.min(...b[t].map(n=>n.midi)))
  out(id,'low',bass.join(),bass.map(pitch).join(),'steps',diff(bass).join())
  if(id==='moderno')out('bar 7 second half',...b[26].map(n=>pitch(n.midi)))
  if(['v','V','iv','IV'].includes(id))out('second chord',...b[step].map(n=>pitch(n.midi)))
}
for(const id of ['folia','romanesca']){
  const href=cases.find(r=>r.id==='E34').raw.match(new RegExp('#/jam/lib:'+id+'[^)"]+'))[0]
  const e=Object.fromEntries(new URLSearchParams(href.split('?')[1]))
  const ctx={meter:{n:4,d:4},tempo:120},B={METERS:{'3/4':1,'4/4':1}}
  const preview=Function('e','ctx','B','groove',slice(mod('08-jam-boot'),753,755)+'\nreturn {meter,tempo}')
  out(id,'catalogue',song(id).meter,song(id).tempo,'preview from 4/4',JSON.stringify(preview(e,ctx,B,null)))
}
const src=f=>text('dev/src/lenses/'+f+'.js'),IL={}
for(const k of ['theory','fingering','lenses'])Function('IL',src('engine/'+k))(IL)
const {T:LT,F,Lenses}=IL
const shapes=Function('FG',src('src/atlas').split('\n').slice(438,476).join('\n')+';return atShapes')(F)
for(const [tonic,scale] of [['C','major'],['C','locrian'],['C','harmonicMinor'],['A','major'],['A','dorian'],['B','locrian']]){
  const m={key:LT.makeKey(LT.parseNote(tonic).sp,scale),tun:LT.makeTuning('standard')}
  m.atlas=F.atlas(m)
  const a=shapes(m,'caged'),e=a.find(x=>x.fam==='E').fg
  out(tonic,scale,'pent+2',F.pentatonic(m.key).twoColours,'missing',JSON.stringify(F.pentatonic(m.key).missing),'E roots s:f:finger',
    ...e.notes.filter(n=>n.deg==='1').map(n=>[6-n.s,n.f,n.finger].join(':')))
  if(scale==='harmonicMinor')out('C form s2',...a[0].fg.notes.filter(n=>n.s===4).map(n=>n.f+LT.spName(n.sp)))
  if(tonic==='A'&&scale==='major')out('A major',...e.notes.filter(n=>[1,3,5].includes(+n.deg)).map(n=>[6-n.s,n.f,LT.spName(n.sp)].join(':')))
  if(tonic==='B')out('first two boxes',...a.slice(0,2).map(x=>x.fam+x.fg.span.join('-')))
  if(tonic==='C'&&scale==='major')for(const f of [3,21,22])
    out('P4',f,...Lenses.apply({...m,fg:F.compact(m,2),lens:{id:'seam',opts:{shape:'P4'}},
      anchor:{s:0,f}}).hear[0].events.map(n=>[6-n.pos.s,n.pos.f,n.midi].join(':')))
}

const asciiAcc=s=>s.replaceAll('#','♯').replaceAll('b','♭').replaceAll('𝄫','♭♭')
let namesChecked=0,degrees=0
for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.t==='figure')){
  const ex=examples[b.example]
  if(lib.examples[b.example])same(lib.examples[b.example],ex)
  for(const v of ex.variants)for(const t of v.tones||[]){
    const n=asciiAcc(t.name)
    same(pc(n),t.pc,b.example+' '+v.id+' '+n)
    namesChecked++
    if(t.degree){
      const d=asciiAcc(t.degree)
      same((pc(asciiAcc(v.root))+formula(d)[0])%12,t.pc,b.example+' '+v.id+' '+d)
      same((letters.indexOf(n[0])-letters.indexOf(v.root[0])+7)%7,+d.at(-1)-1)
      degrees++
    }
  }
}
out({namesChecked,degrees})
for(const v of rows('metre-grouping')){
  const {tempo,notes}=score(examples['metre-grouping'],v)
  const delta=(notes[1].at-notes[0].at)*60/tempo,group=v.score.findIndex((e,i)=>i>0&&e.trim===v.score[0].trim)
  out(v.id,'tempo',tempo,'seconds/eighth',delta,'seconds/bar',delta*6,'group BPM',60/(group*delta))
}
const pitches=(k,v)=>variant(k,v).score.map(e=>e.midi)
for(const v of rows('major-scale'))same(diff(v.score.map(e=>e.midi)),[2,2,1,2,2,2,1])
same(pitches('ml10-transposition','g').map(n=>n+2),pitches('ml10-transposition','a'))
same(pitches('relative-modes','g').slice(0,4),pitches('relative-modes','e').slice(0,4))
same(pitches('pentatonic-phrase','phrase-a').map(n=>n+2),pitches('pentatonic-phrase','phrase-b'))
out('pentatonic span',pitches('pentatonic-phrase','route-a').at(-1)-pitches('pentatonic-phrase','route-a')[0])
for(const id of ['circle-neighbours','parallel-modes','e08-mixture','voice-leading']){
  out(id,...rows(id).map(v=>v.id+'='+uniq(v.score.map(e=>e.midi)).join()))
}
out('C4 across bars',pitches('voice-leading','voice-0').join())
for(const s of lab('modes-home-moves').states){
  same(s.seq.map(p=>midi(...p)),[50,52,53,55,57,59,60,62])
  out(s.tonic,s.scale,s.bed.notes.join(),'D degree',T.MODES[s.scale].steps.indexOf((2-pc(s.tonic)+12)%12)+1)
}
out('LX vamp',render(rn(JSON.parse(slice(mod('06-fretboard-place'),651,651).match(/\[.*\]/)[0]).join(' ')),'D','dorian'))
for(const scale of ['harmonicMinor','melodicMinor','majorPentatonic','minorPentatonic','blues']){
  const alias=Function('c',slice('dev/src/fretboard/circle.js',1221,1221)+'\nreturn scaleAlias')({scale})
  out('Circle',scale,alias)
}
for(const tuning of tunings){
  const get=s=>book.voicings(s,inst(tuning)).primary
  for(const s of ['G/B','C/E','D/F#']){
    same(Math.min(...get(s).midis.filter(Number.isFinite))%12,pc(asciiAcc(s.split('/')[1])))
  }
  if(tuning!=='banjoOpenG'){
    const gs=['A','A7','Amaj7'].map(get)
    out(tuning,'A / A7 / Amaj7',...gs.map(g=>g.k))
  }
  if(['standard','bassStandard'].includes(tuning)){
    const gs=['Asus2','Am','A','Asus4'].map(get)
    out(tuning,'A fingers',...book.optimizeFingering(gs,{loop:false}).map(g=>g.fingers.join('')))
    out(tuning,'D top',...['Dsus2','Dm','D','Dsus4'].map(s=>get(s).midis.at(-1)))
  }
}
const drone=variant('e26-tunings','dadgad').score
out('DADGAD held',drone.filter(e=>e.length>5).map(e=>pitch(e.midi)).join(),'s1 frets',
  drone.filter(e=>e.contact.string===1).map(e=>e.contact.fret).join())
out('A major triads',stack('major').map(c=>T.chordName(c,{tonic:'A',mode:'major'})).join())
for(const [id,s] of [['E27','major-and-minor-at-once'],['B13','four-chords-downhill'],['B13S','try-it-elsewhere']]){
  const blocks=target(id).blocks
  out(id,s,blocks.findIndex(b=>b.id===s))
}
for(const [i,k] of ['cumbiamin','andalusian','minoranthem','epic'].entries()){
  const [num,names]=row('E31',67+i)
  same(num.replaceAll(' · ',' ').replaceAll('♭','b'),song(k).roman)
  same(names,render(rn(song(k).roman),'A','minor'))
}
for(const [i,k,tonic,mode] of [[49,'romanesca','A','minor'],[50,'pachelbel','C','major'],[51,'axis','C','major'],
  [68,'andalusian','A','minor'],[69,'lament','A','minor'],[82,'passamezzo','A','minor'],[83,'passmoderno','G','major'],
  [108,'ragcircle','C','major'],[109,'turnaround','C','major'],[110,'doowop','C','major']]){
  const cell=row('E34',i)[i===82||i===83?2:1].replace(', then ',' ')
  const result=render(rn(song(k).roman),tonic,mode).replaceAll(',',' ')
  same(result,k==='lament'?cell+' Am E':cell)
}
same(row('E34',97).join(' '),render(rn(song('folia').roman),'A','minor'))
out('E31 and E34 progression rows checked')
for(const k of ['ragcircle','turnaround','doowop'])
  out(k,...render(rn(song(k).roman),'C').split(' ').map(s=>s+'='+spell(s).join('')))
for(const s of ['E7','F7','Fm','G7']){
  const notes=spell(s)
  out(s,notes.join(' '),'outside C',notes.filter(n=>!steps.includes(pc(n))).join()||'-')
}
out('C pentatonic',T.SCALES.majPent.steps.join(),'thirds F B E',...[midi(2,6),midi(1,7),midi(2,5)].map(pitch))
const practice=cases.find(r=>r.id==='LX-MODES').blocks.find(b=>b.practise).practise
assert.ok(slice('dev/src/lenses/engine/exercises.js',616,617).includes("id: '"+practice+"'"))
out(practice,'Hear the home')
NODE
```

```text
E01 291 4 C F G C | 4 G C D G
E02 242 4 C F G C | 4 Am F G Am | 4 A D E A | 4 Am Dm Em Am | 4 Am Dm E Am | 2 Am G | 4 G C D G | 4 Em C D Em
E03.first-inversion.1 27 URL 4 C G/B Am F
E03 253 4 A A D D | 4 Am Am D D | 4 A5 A5 D D | 4 A A D D | 4 A7 A7 D D | 4 Amaj7 Amaj7 D D | 4 A A D A | 4 Asus4,A Asus2,A D,Dm A
e04-values whole 16 [[0,4,8,12],[0]]
e04-values half 16 [[0,4,8,12],[0,8]]
e04-values quarter 16 [[0,4,8,12],[0,4,8,12]]
e04-values eighth 16 [[0,4,8,12],[0,2,4,6,8,10,12,14]]
e04-values sixteenth 16 [[0,4,8,12],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]]
e04-six three-four 6 [2,2,2]
e04-six six-eight 6 [3,3]
e04-push struck 8 [[0,2,4,6],[0,3,4,6]]
e04-push tied 8 [[0,2,4,6],[0,3,6]]
e04-push pushed 8 [[0,2,4,6],[2,4,7]]
e04-swing-grid triplets 6 [[0,3],[0,1,2,3,4,5]]
e04-swing-grid swung 6 [[0,3],[0,2,3,5]]
E04 398 4 G G C C | 4 G C G D | 4 G C G D | 4 G C D G | 4 G,C D,G G,C D,G
E05 182 4 G C D G | 4 C F G C
E07 118 4 Dm G7 C C | 4 Am D7 G G | 4 D Bm G A | 4 A F♯m D E | 4 G Em C D
E08 184 4 C C C C | 4 C C C F | 4 C C C G | 4 C F G7 C | 4 C F C G | 4 C F G7 Am | 4 C G F C | 4 C Am F G | 4 G Em C D | 4 A F♯m D E | 4 G D Em C | 4 A E F♯m D | 4 Am Dm Em Am | 4 Am Dm E Am | 4 C Dm G C | 4 C D7 G C | 4 C F F C | 4 C F Fm C | 4 C Am F G | 4 C,Am F,G C,Am F,G | 4 G Em C D | 4 G Em A7 D | 4 G Em C Cm
E08.one-note-change.1 29 URL 4 C Am F G | scene 4 C Am F G
E26 79 -
E29 125 4 Dm7 G7 Cmaj7 Cmaj7
E31.dorian.1 27 URL 2 Am D | scene 4 Am D Am D
E31 122 4 Am Dm E Am | 2 Am7 D7
E34 141 4 Am G F E
LX-FIFTHS 106 4 Am Dm G C | 4 A Dm G C
LX-MODES 412 -
LX-SHAPES 157 -
{"files":17,"related":75,"inline":91,"section":16,"figureLink":1,"variantLink":1,"chordLink":20,"figures":29,"variants":88,"notes":1662,"backing":14,"labs":16,"contacts":47,"seq":77,"pulse":12,"lenses":11} { plays: 28, versions: 59, scenes: 2 }
circle I IV viiø iii vi ii V I = C F Bm7♭5 Em Am Dm G C
iiVI ii7 V7 Imaj7 Imaj7 = Dm7 G7 Cmaj7 Cmaj7
cumbiamin i iv V i = Am Dm E Am
andalusian i bVII bVI V = Am G F E
minoranthem i bVI bVII i = Am F G Am
epic i bVI bIII bVII = Am F C G
dorianvamp i7 IV7 = Am7 D7
romanesca bIII bVII i V bIII bVII i,V i = C G Am E C G Am,E Am 3/4
pachelbel I V vi iii IV I IV V = C G Am Em F C F G
axis I V vi IV = C G Am F
lament i V/7 bIII/b7 IV/6 bVI V i V = Am E/G♯ C/G D/F♯ F E Am E
passamezzo i bVII i V bIII bVII i,V i = Am G Am E C G Am,E Am
passmoderno I IV I V I IV I,V I = G C G D G C G,D G
folia i V i bVII bIII bVII i V = Am E Am G C G Am E 3/4
ragcircle I VI7 II7 V7 = C A7 D7 G7
turnaround Imaj7 vi7 ii7 V7 = Cmaj7 Am7 Dm7 G7
doowop I vi IV V = C Am F G
E01 48 64 72 semitones 16 8 sum 24
mode ionian 0 0 0 -1 0 0 0
mode mixolydian 0 0 0 0 0 0 -1
mode dorian 0 0 -1 0 0 0 0
mode aeolian 0 0 0 0 0 -1 0
mode phrygian 0 -1 0 0 0 0 0
mode locrian 0 0 0 0 -1 0 0
E03 34 spellings C6=CEGA Am7=ACEG Bm=BDF♯ B=BD♯F♯ B7=BD♯F♯A Dm7=DFAC Dm7b5=DFA♭C G7=GBDF Cmaj7=CEGB Am7=ACEG D7=DF♯AC Gmaj7=GBDF♯
Dm7 shell rows 7
Dm7b5 shell rows 0
Cdim7 shell rows 0
Cm(maj7) shell rows 5
Cmaj7 shell rows 7
C7 shell rows 7
E07 15 signatures, 12 fifths 84 Bm and B [ 71, 62, 66 ] [ 71, 63, 66 ]
C major I ii iii IV V vi vii° C Dm Em F G Am Bdim
A minor i ii° ♭III iv v ♭VI ♭VII Am Bdim C Dm Em F G
E minor i ii° ♭III iv v ♭VI ♭VII Em F♯dim G Am Bm C D
D minor i ii° ♭III iv v ♭VI ♭VII Dm Edim F Gm Am B♭ C
A minor A B C D E F G i/IV pitches ACE DFA
A phrygian A A♯ C D E F G i/IV pitches ACE DFA
A harmonicMinor A B C D E F G♯ i/IV pitches ACE DFA
A dorian A B C D E F♯ G i/IV pitches ACE DF♯A
A melodicMinor A B C D E F♯ G♯ i/IV pitches ACE DF♯A
A minor pentatonic A C D E G
G Canon G D Em Bm C G C D
interval-thirds 2/1=C4 2/5=E4 | 2/1=C4 2/4=D♯4
e01-landmarks 3/5=C4 2/6=F4 3/5=C4 2/6=F4 | 3/5=C4 2/7=F♯4 3/5=C4 2/7=F♯4 | 3/5=C4 2/8=G4 3/5=C4 2/8=G4 | 3/5=C4 2/13=C5 3/5=C4 2/13=C5
interval-routes 2/1=C4 2/5=E4 | 2/1=C4 1/0=E4 | 3/5=C4 2/5=E4
e03-voicings 5/3=C3 4/2=E3 3/0=G3 2/1=C4 1/0=E4 | 5/3=C3 4/2=E3 3/0=G3 | 5/3=C3 3/0=G3 1/0=E4
e03-qualities 3/5=C4 2/5=E4 1/3=G4 | 3/5=C4 2/4=D♯4 1/3=G4 | 3/5=C4 2/4=D♯4 1/2=F♯4 | 3/5=C4 2/5=E4 1/4=G♯4
chord-quality 4/5=G3 3/4=B3 2/3=D4 | 4/5=G3 3/3=A♯3 2/3=D4
e03-power 6/3=G2 5/5=D3 4/5=G3
chord-inversion 4/5=G3 3/4=B3 2/3=D4 | 3/4=B3 2/3=D4 1/3=G4
e03-sevenths 5/3=C3 4/5=G3 3/4=B3 2/5=E4 | 5/3=C3 4/5=G3 3/3=A♯3 2/5=E4 | 5/3=C3 4/5=G3 3/3=A♯3 2/4=D♯4 | 5/3=C3 4/5=G3 3/4=B3 2/4=D♯4 | 5/3=C3 4/4=F♯3 3/3=A♯3 2/4=D♯4 | 5/3=C3 4/4=F♯3 3/2=A3 2/4=D♯4
e03-sus 3/5=C4 2/3=D4 1/3=G4 | 3/5=C4 2/6=F4 1/3=G4 | 5/3=C3 4/2=E3 3/0=G3 2/3=D4 1/0=E4 | 5/3=C3 4/2=E3 3/2=A3 2/1=C4 1/0=E4
e05-bstring 4/5=G3 3/4=B3 | 3/5=C4 2/5=E4
octave-routes 2/1=C4 3/5=C4 4/10=C4 | 6/3=G2 4/5=G3 | 3/5=C4 1/8=C5
connection-landmarks 6/2=F♯2 6/5=A2 6/7=B2 | 6/5=A2 6/7=B2 | 5/3=C3 4/5=G3 3/5=C4 2/5=E4 1/3=G4 6/8=C3 5/7=E3 4/5=G3 3/5=C4 2/5=E4 1/8=C5
e05-capo 6/3=G2 5/2=B2 4/0=D3 3/0=G3 2/0=B3 1/3=G4 | 6/5=A2 5/4=C♯3 4/2=E3 3/2=A3 2/2=C♯4 1/5=A4
C book x.3.x.0.x.0 0 of 22 Cmaj13 null
standard E2 A2 D3 G3 B3 E4 gaps 5,5,5,4,5 G/B x.2.0.0.0.3 bass B2 5 2 A changes s2 0/59 1/60 2/61 3/62
octaves G2-G3 C3-C4 D3-D4
standard C6 x.3.2.2.1.0 0,4,9,0,4 missing -
bassStandard E1 A1 D2 G2 gaps 5,5,5 G/B x.2.0.0 bass B1 3 2 A changes s1 4/47 5/48 6/49 7/50
octaves G1-G2 C2-C3 D2-D3
bassStandard C6 8.10.7.9 0,7,9,4 missing -
bassStandard Cadd9 8.10.10.7 0,7,0,2 missing E
bassStandard C9 8.10.8.7 0,7,10,2 missing E
bassStandard Cmaj9 8.10.9.7 0,7,11,2 missing E
bassStandard Cm9 8.10.8.7 0,7,10,2 missing E♭
bassStandard C13 8.10.7.9 0,7,9,4 missing B♭
ukuleleHighG G4 C4 E4 A4 gaps -7,4,5 G/B 12.11.10.10 bass B4 3 11 A changes s3 11/71 0/60 1/61 2/62
octaves C4-C5 F4-F5 G4-G5
ukuleleHighG C6 0.0.0.0 7,0,4,9 missing -
ukuleleLowG G3 C4 E4 A4 gaps 5,4,5 G/B 4.2.3.2 bass B3 4 4 A changes s3 11/71 0/60 1/61 2/62
octaves C4-C5 F4-F5 G4-G5
ukuleleLowG C6 0.0.0.0 7,0,4,9 missing -
banjoOpenG G4 D3 G3 B3 D4 gaps -17,5,4,3 G/B 0.9.7.8.9 bass B3 4 9 A changes s2 0/59 1/60 2/61 3/62
short string starts 5 frets 1,12,13,17 null 74 75 79
octaves G3-G4 C4-C5 D3-D4
banjoOpenG C6 0.2.2.1.2 7,4,9,0,4 missing -
C4 6/20 5/15 4/10 3/5 2/1
standard 55556 A2 D3 G3 C4 F4 5,5,5,5
bassStandard 5555 A1 D2 G2 C3 5,5,5
ukuleleHighG 2233 A4 D4 G4 C5 -7,5,5
ukuleleLowG 2233 A3 D4 G4 C5 5,5,5
ukuleleBaritone 5566 G3 C4 F4 A♯4 5,5,5
standard 555555 A2 D3 G3 C4 E4 A4 5,5,5,4,5
standard 555566 A2 D3 G3 C4 F4 A♯4 5,5,5,5,5
standard E2 A2 D3 G3 B3 E4 5,5,5,4,5
020100 E2 B2 D3 G♯3 B3 E4
dropD D2 A2 D3 G3 B3 E4 7,5,5,4,5
020100 D2 B2 D3 G♯3 B3 E4
dropD 0 D2 A2 D3
dropD 3 F2 C3 F3
dropD 5 G2 D3 G3
dropD 7 A2 E3 A3
openG D2 G2 D3 G3 B3 D4 5,7,5,4,3
openG 0 D2 G2 D3 G3 B3 D4
openG 3 F2 A♯2 F3 A♯3 D4 F4
openG 5 G2 C3 G3 C4 E4 G4
openG 7 A2 D3 A3 D4 F♯4 A4
dadgad D2 A2 D3 G3 A3 D4 7,5,5,2,5
halfDown D♯2 G♯2 C♯3 F♯3 A♯3 D♯4 5,5,5,4,5
allFourths E2 A2 D3 G3 C4 F4 5,5,5,5,5
FS03 aeolian,dorian,mixo ruler modes 7 drone offsets for (const iv of [0, 7])
B13 Play your first barre chord the-index-finger-is-the-nut,start-with-little-f,full-f,four-chords-downhill,try-it-elsewhere
B05C I I IV IV | I I IV IV I V I I | vi IV I V
Nashville rows 6 x 2
#/jam?key=C&scale=major&bars=I+vi+IV+V&tempo=84&targets=C%2CB&name=One+note+moves%3A+C%E2%80%93C%E2%80%93C%E2%80%93B&hint=from%3Alibrary Jam source contains targets false
const MAX_F = 5; const ms = Math.max(520, Math.round(60000 / tempo * 2));
guitar pilot-camfg 72 72 72 71 0,0,-1
guitar pilot-dorian 66 78 66 78 12,-12,12
bass pilot-camfg 60 60 60 71 0,0,11
bass pilot-dorian 66 66 66 66 0,0,0
ukulele pilot-camfg 72 72 72 83 0,0,11
ukulele pilot-dorian 78 78 78 78 0,0,0
banjo pilot-camfg 72 72 72 71 0,0,-1
banjo pilot-dorian 66 78 66 78 12,-12,12
metre-grouping three-four beats 0,0.5,1,1.5,2,2.5 weight 0.9,0.55,0.9,0.55,0.9,0.55
metre-grouping six-eight beats 0,0.5,1,1.5,2,2.5 weight 0.9,0.55,0.55,0.9,0.55,0.55
e04-tie tied beats 0,1.5,3 length 1,1.5,1
e04-tie restruck beats 0,1.5,2,3 length 1,0.5,1,1
e04-swing straight beats 0,0.5,1,1.5,2,2.5,3,3.5 second attack ms 333
e04-swing swung beats 0,0.667,1,1.667,2,2.667,3,3.667 second attack ms 444
pentatonic-phrase route-a beats 4,5,6,7,8,9,10,11,12,13,14 bars from first attack 3
pentatonic-phrase phrase-a beats 4,5,5.5,6,8,9,9.5,10 bars from first attack 2
pentatonic-phrase phrase-b beats 4,5,5.5,6,8,9,9.5,10 bars from first attack 2
voice-leading all beats 4,4,4,8,8,8,12,12,12,16,16,16,20,20,20 bars from first attack 5
voice-leading voice-0 beats 4,8,12,16,20 bars from first attack 5
voice-leading voice-1 beats 4,8,12,16,20 bars from first attack 5
voice-leading voice-2 beats 4,8,12,16,20 bars from first attack 5
Saints start beats 1,2,3,4
I IV V I slots 4 changes 3
I,IV V,I I,IV V,I slots 8 changes 6
Jam D and F stay put. A and C sink to G and B.
key onsets D3.F3.C4.G4 G2.F3.B3.C5 C3.E3.B3.F4 upper notes 17 last F4
thirds onsets D3.F3.C4.F4 G2.F3.B3.B4 C3.E3.B3.E4 upper notes 7 last E4
shells onsets D3.F3.C4 G2.F3.B3 C3.E3.B3 upper notes 0 last -
shell locations 5/5,4/3,3/5,6/3,4/3,3/4,5/3,4/2,3/4
line onsets D3.F3.C4.F4 G2.F3.B3.B4 C3.E3.B3.E4 upper notes 17 last E4
approaches C5 B4 F4 E4
N16 thirds A2 D3 E3 A2 C4 F4 G♯3 A3
romanesca low 48,43,45,40,48,43,45,45 C3,G2,A2,E2,C3,G2,A2,A2 steps -5,2,-5,8,-5,2,0
pachelbel low 48,43,45,40,53,48,53,43,48 C3,G2,A2,E2,F3,C3,F3,G2,C3 steps -5,2,-5,13,-5,5,-10,5
axis low 48,43,45,53,48,43,45,53,48 C3,G2,A2,F3,C3,G2,A2,F3,C3 steps -5,2,8,-5,-5,2,8,-5
four low 45,43,53,40,45,43,53,40,45 A2,G2,F3,E2,A2,G2,F3,E2,A2 steps -2,10,-13,5,-2,10,-13,5
moderno low 43,48,43,50,43,48,43,43 G2,C3,G2,D3,G2,C3,G2,G2 steps 5,-5,7,-7,5,-5,0
bar 7 second half D3 A3 D4 F♯4
loop low 45,53,48,43,45,53,48,43,45 A2,F3,C3,G2,A2,F3,C3,G2,A2 steps 8,-5,-5,2,8,-5,-5,2
v low 45,40,45,40,45 A2,E2,A2,E2,A2 steps -5,5,-5,5
second chord E2 B2 E3 G3 B3 E4
V low 45,40,45,40,45 A2,E2,A2,E2,A2 steps -5,5,-5,5
second chord E2 B2 E3 G♯3 B3 E4
iv low 45,50,45,50,45 A2,D3,A2,D3,A2 steps 5,-5,5,-5
second chord D3 A3 D4 F4
IV low 45,50,45,50,45 A2,D3,A2,D3,A2 steps 5,-5,5,-5
second chord D3 A3 D4 F♯4
folia catalogue 3/4 96 preview from 4/4 {"meter":{"n":4,"d":4},"tempo":120}
romanesca catalogue 3/4 96 preview from 4/4 {"meter":{"n":4,"d":4},"tempo":120}
C major pent+2 true missing [] E roots s:f:finger 6:8:2 4:10:4 1:8:2
P4 3 6:3:43 5:3:48 4:3:53 3:3:58 2:4:63 1:4:68
P4 21 6:21:61 5:21:66 4:21:71 3:21:76 2:22:81 1:22:86
P4 22 6:22:62 5:22:67 4:22:72 3:22:77
C locrian pent+2 false missing [7] E roots s:f:finger 6:8:1 4:10:3 1:8:1
C harmonicMinor pent+2 false missing [10] E roots s:f:finger 6:8:1 4:10:3 1:8:1
C form s2 0B 1C 3D 4E♭
A major pent+2 true missing [] E roots s:f:finger 6:5:2 4:7:4 1:5:2
A major 6:5:A 5:4:C♯ 5:7:E 4:7:A 3:6:C♯ 2:5:E 1:5:A
A dorian pent+2 true missing [] E roots s:f:finger 6:5:1 4:7:4 1:5:2
B locrian pent+2 false missing [6] E roots s:f:finger 6:7:1 4:9:3 1:7:1
first two boxes A0-3 G4-8
{ namesChecked: 336, degrees: 332 }
three-four tempo 60 seconds/eighth 0.5 seconds/bar 3 group BPM 60
six-eight tempo 72 seconds/eighth 0.4166666666666667 seconds/bar 2.5 group BPM 48
pentatonic span 24
circle-neighbours c-collection=48,50,52,53,55,57,59,60 g-neighbour=48,50,52,54,55,57,59,60 f-neighbour=48,50,52,53,55,57,58,60 c-home=48,52,55,50,47 a-home=45,48,52,50,47
parallel-modes aeolian=57,58,62,38,45 dorian=57,59,62,38,45
e08-mixture borrowed=60,65,69,68,64,67 plain=60,65,69,64,67
voice-leading all=60,64,67,69,65,59,62 voice-0=60,59 voice-1=64,65,62 voice-2=67,69
C4 across bars 60,60,60,59,60
C major C2,G2 D degree 2
D dorian D2,A2 D degree 1
LX vamp Dm7 Dm7 G7 G7
Circle harmonicMinor aeolian
Circle melodicMinor aeolian
Circle majorPentatonic ionian
Circle minorPentatonic aeolian
Circle blues aeolian
standard A / A7 / Amaj7 x.0.2.2.2.0 x.0.2.0.2.0 x.0.2.1.2.0
standard A fingers 002300 002310 001230 001230
standard D top 64 65 66 67
bassStandard A / A7 / Amaj7 5.7.7.6 5.7.5.6 5.7.6.6
bassStandard A fingers 2341 1342 1342 1234
bassStandard D top 52 53 54 55
ukuleleHighG A / A7 / Amaj7 2.1.0.0 0.1.0.0 1.1.0.0
ukuleleLowG A / A7 / Amaj7 2.1.0.0 0.1.0.0 1.1.0.0
DADGAD held D2,A2,D3 s1 frets 0,2,4,5,7,5,4,2,0
A major triads A,Bm,C♯m,D,E,F♯m,G♯°
E27 major-and-minor-at-once 33
B13 four-chords-downhill 25
B13S try-it-elsewhere 25
E31 and E34 progression rows checked
ragcircle C=CEG A7=AC♯EG D7=DF♯AC G7=GBDF
turnaround Cmaj7=CEGB Am7=ACEG Dm7=DFAC G7=GBDF
doowop C=CEG Am=ACE F=FAC G=GBD
E7 E G♯ B D outside C G♯
F7 F A C E♭ outside C E♭
Fm F A♭ C outside C A♭
G7 G B D F outside C -
C pentatonic 0,2,4,7,9 thirds F B E F4 B4 E4
E15 Hear the home
```

</details>
