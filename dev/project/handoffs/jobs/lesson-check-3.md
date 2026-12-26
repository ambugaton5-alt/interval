# Lesson check 3

**26 readings checked. 22 discrepancies in 16 readings, plus spelling mismatches in eight readings’ diagrams.** Five readings have both kinds of finding. Seven have no confirmed errors. The “Not sure” entries are excluded from these totals.

The clearest problems for someone playing along are the four bars of Cmaj7 in N10, the two possible Am bars in N12, the target notes over the two-bar changes in N16 and the change to G under the sustained C in N18.

**All lesson links resolved.** I checked 117 related entries, 42 inline lesson links including 14 section targets, the named B05S figure and version, five Chord book links and the Quick change study. The N01–N18 order matches the live neck path. All 2,695 scored notes agree with their string and fret. A correct pitch can still have the wrong name for the chord.

I reviewed the N0, N1, FS, HL and HX files in `dev/corpus/src/readings` at `60822dd80a477bacf7637668fadf758e6a91280b` on `wip/2026-12-24-lane-f`. I branched directly from there to `codex/lesson-check-3`. The only addition is this report. I followed the one-file instruction over the separate team note in AGENTS.md.

## Reading the evidence

Lines count from the first line of the Markdown file, including its header. A position such as 3/8 means string 3, fret 8. Guitar strings 6 to 1 start at MIDI 40, 45, 50, 55, 59 and 64. Add the fret to get pitch, with 60 = C4. Grips run from string 6 to string 1, with x for a silent string. Dots separate multi-digit frets in the output.

I compared the prose, tables, answers, lab states and progression cards with the shipped readings, examples and relevant code. I counted one bar per space-separated Roman token and split a bar at commas. Beat offsets and sixteenth slots start at zero. Each group of four beats in these examples is one bar. For strums I grouped the string attacks by nearest sixteenth after applying the figure’s own tempo conversion. I checked the player’s chord names against the actual pitches, allowing an omitted perfect fifth in a shell or ninth. I checked the note spellings separately.

## Findings in the readings

**1. [FS01.md L27](../../../corpus/src/readings/FS01.md#L27), [L29](../../../corpus/src/readings/FS01.md#L29)** — “the task switches every five minutes”

The four blocks of `interleaved-20` last 4, 5, 5 and 6 minutes. The switches fall at minutes 4, 9 and 14. The 20-minute total is right. See `readtools.js` lines 1387–1455.

**2. [FS02.md L90](../../../corpus/src/readings/FS02.md#L90), [L26](../../../corpus/src/readings/FS02.md#L26), [L44](../../../corpus/src/readings/FS02.md#L44), [L112](../../../corpus/src/readings/FS02.md#L112)** — “Stack (strings 4 and 3, frets 5 and 7)”

The drill names two of the three rungs defined as the Stack. Strings 4 and 3 give G–A and C–D. The lab and the transfer question also include string 5, frets 5 and 7, which give D–E. As written this is the upper two rungs. The four-bar groove itself counts correctly.

**3. [FS06.md L281](../../../corpus/src/readings/FS06.md#L281), [L205](../../../corpus/src/readings/FS06.md#L205), [L230](../../../corpus/src/readings/FS06.md#L230)** — “The 3rd, the 5th and the 7th give it everything after the letter”

The sixth in this lesson changes the name too. Am and Am6 both have C and E and neither has a seventh. Adding F♯, nine semitones above A, distinguishes Am6. The last shell plays A, F♯, C. Likewise A and Aadd9 differ by B alone.

**4. [HX-DRUMS.md L55](../../../corpus/src/readings/HX-DRUMS.md#L55), [L190](../../../corpus/src/readings/HX-DRUMS.md#L190), [L244](../../../corpus/src/readings/HX-DRUMS.md#L244)** — “the only thing that really changed is the snare”

The snare count does go from eight to one. The kick changes from eight even hits to four at slots 0, 3, 6, 10. Eight ride hits become four hi-hat hits at 0, 4, 8, 12. The `blast` and `half` rows each have 16 slots. I counted each slot in hits or accents once, as in `lab.js` lines 1013–1021.

**5. [N01.md L43](../../../corpus/src/readings/N01.md#L43), [L39](../../../corpus/src/readings/N01.md#L39)** — “In open position, lifting that finger turned G♯ into G.”

The reference to the middle finger conflicts with the linked B08, line 39. B08 lifts the index at 3/1 to reach 3/0, MIDI 56 → 55. N01 lifts the middle at 3/2 to reveal the barre at 3/1, 57 → 56. The semitone move is the same. The two lessons specify different fingers.

**6. [N01.md L71](../../../corpus/src/readings/N01.md#L71), [L69](../../../corpus/src/readings/N01.md#L69), [L73](../../../corpus/src/readings/N01.md#L73)** — “The fingers stay in formation and never leave the strings”

A fixed slide works for G to F. Am 577555 slid down two frets intact gives 355333, G minor. G major needs 355433. String 3 moves down one fret while the other five move down two. That finger also changes the shape on the return to Am.

**7. [N02.md L31](../../../corpus/src/readings/N02.md#L31)** — “Every chord last time had its root on string 6”

All the barres did. N01 line 63 also plays open Am. In `n01-barre6/two-am` its five contacts are 5/0, 4/2, 3/2, 2/1 and 1/0. The lowest A is open string 5, MIDI 45. String 6 is silent.

**8. [N05.md L48](../../../corpus/src/readings/N05.md#L48), [L44](../../../corpus/src/readings/N05.md#L44)** — “just not one the table lists”

The D row explicitly lists string 4, fret 10. Both `n05-caged/e` and `/d` use it. Open D3 plus ten semitones is MIDI 60, C4. The other example, A and G sharing 3/5, is absent from the table as stated.

**9. [N06.md L31](../../../corpus/src/readings/N06.md#L31), [L37](../../../corpus/src/readings/N06.md#L37), [L41](../../../corpus/src/readings/N06.md#L41), [L42](../../../corpus/src/readings/N06.md#L42), [L43](../../../corpus/src/readings/N06.md#L43), [L44](../../../corpus/src/readings/N06.md#L44)** — “It’s the only thing that changes.”

All three string pitches change. On strings 3, 2, 1 the first two grips give MIDI 55, 60, 64 then 60, 64, 67. The lower two go from G3, C4 to C4, E4. Line 37 calls this a swap, but the lower pair gains E and loses G. Each step sends the bottom pitch up an octave to the top and puts the two retained pitches on lower strings.

**10. [N09.md L148](../../../corpus/src/readings/N09.md#L148)** — “The Chord book lists a shell for any seventh chord”

On standard guitar the book returns seven shell rows for G7 and Gm7, zero for Gm7♭5 and Gdim7. Both are recognized seventh chords. `dev/src/fretboard/chords.js` lines 452–455 generate this family only for qualities with a shell definition. Both G7 links work.

**11. [N09.md L150](../../../corpus/src/readings/N09.md#L150)** — “Root, third and seventh are enough to name a seventh chord.”

The three qualities in the drill are distinguishable. The rule fails for an altered fifth. Gm7 and Gm7♭5 both leave G–B♭–F (0, 3, 10 above G). The missing D versus D♭ (7 versus 6) decides which chord it is.

**12. [N10.md L63](../../../corpus/src/readings/N10.md#L63), [L65](../../../corpus/src/readings/N10.md#L65)** — “two bars a chord”

The card title also says “two bars each”. Its eight bars contain ii7 twice, V7 twice and Imaj7 four times. That gives Dm7 in 1–2, G7 in 3–4 and Cmaj7 in 5–8. Two each would total six. The later four-bar version is a separate 1 + 1 + 2.

**13. [N11.md L101](../../../corpus/src/readings/N11.md#L101), [L94](../../../corpus/src/readings/N11.md#L94), [L100](../../../corpus/src/readings/N11.md#L100)** — “the same line with G♯ in place of G”

The first four single notes agree. At beat offset 4 the key version has 3/2 (A3, 57) and the E7 version has 3/1 (G♯3, 56). At 4.5 the key version reaches 3/0 (G3, 55), while the E7 version lands on Am including A3. G♯ replaces the earlier A in time. The scale diagram does replace G with G♯.

**14. [N12.md L30](../../../corpus/src/readings/N12.md#L30)** — “five notes out of seven, and no chords”

N01 lines 69–73 already play Am, G, F, G in A minor, with the movable progression i, ♭VII, ♭VI, ♭VII at lines 83–87. N03 line 79 also supplies a minor blues with four bars of Am7 before Dm7. Five notes describes the box accurately.

**15. [N12.md L108](../../../corpus/src/readings/N12.md#L108), [L104](../../../corpus/src/readings/N12.md#L104), [L106](../../../corpus/src/readings/N12.md#L106), [L44](../../../corpus/src/readings/N12.md#L44)** — “wait for Am: it’s bar 1, and the bar with G♯ is two bars later”

Am occurs twice. Following E7, Am arrives in bar 4, continues into bar 1 and then goes to Dm. Counting from that arrival, Dm is two bars later and E7 three. Only bar 1 is two bars before E7. The Em version has no G♯ at all.

**16. [N15.md L86](../../../corpus/src/readings/N15.md#L86), [L120](../../../corpus/src/readings/N15.md#L120), [L122](../../../corpus/src/readings/N15.md#L122)** — “Then step through the same four bars below.”

The chord order matches, and the first 24 pitches agree. The figure `n15-arps/through` finishes with one held A. The last lab state `am2` plays eight attacks at offsets 0, 0.5, …, 3.5 over Am. The fourth bar differs.

**17. [N15.md L118](../../../corpus/src/readings/N15.md#L118), [L130](../../../corpus/src/readings/N15.md#L130)** — “Every note drops to the nearest note of E”

The example uses the nearest lower note. D4 at 3/7 (62) drops three frets to B3 at 3/4 (59). E4 at 3/9 (64) is only two frets away. B keeps the voicing complete within the lab’s fret range, but is farther in pitch.

**18. [N16.md L42](../../../corpus/src/readings/N16.md#L42), [L50](../../../corpus/src/readings/N16.md#L50), [L77](../../../corpus/src/readings/N16.md#L77), [L78](../../../corpus/src/readings/N16.md#L78), [L79](../../../corpus/src/readings/N16.md#L79), [L81](../../../corpus/src/readings/N16.md#L81)** — “Each bar, one note on top decides it.”

Only bars 1–3 establish major or minor from a third. Bar 4 adds A3 at 4/7 to A2 and E3. A–E–A has no C or C♯. It fits either Am or A. The final A marks the return to the root.

**19. [N16.md L101](../../../corpus/src/readings/N16.md#L101), [L105](../../../corpus/src/readings/N16.md#L105), [L107](../../../corpus/src/readings/N16.md#L107)** — “One long note a bar: C, F, G♯, then A.”

That order fits “One bar each”. The recommended “Two bars each” starts Am, Am, Dm, Dm. Following the four targets literally puts F over Am in bar 2 and G♯ over Dm in bar 3. E first arrives in bar 5. Each target needs two bars in the eight-bar version.

**20. [N17.md L42](../../../corpus/src/readings/N17.md#L42), [L44](../../../corpus/src/readings/N17.md#L44)** — “In A minor the IV chord is Dm”

In the case-sensitive notation of this path and the card two lines later, Dm is iv and D major is IV. D–F is 3 semitones, D–F♯ is 4. In A, the parser returns Dm7 for iv7 and D7 for IV7.

**21. [N17.md L42](../../../corpus/src/readings/N17.md#L42), [L68](../../../corpus/src/readings/N17.md#L68), [L94](../../../corpus/src/readings/N17.md#L94)** — “a minor song with a major IV is a Dorian song”

A major IV supplies a raised sixth in minor, but leaves the seventh open. Am and D together use A, C, D, E, F♯. Those degrees (0, 3, 5, 7, 9 semitones) fit both A Dorian with G and ascending A melodic minor with G♯. The specific Am7–D7 example also supplies G and fits Dorian.

**22. [N18.md L108](../../../corpus/src/readings/N18.md#L108), [L40](../../../corpus/src/readings/N18.md#L40), [L46](../../../corpus/src/readings/N18.md#L46), [L48](../../../corpus/src/readings/N18.md#L48), [L90](../../../corpus/src/readings/N18.md#L90), [L94](../../../corpus/src/readings/N18.md#L94), [L106](../../../corpus/src/readings/N18.md#L106)** — “the bass note is the root of the chord the band is playing at that moment”

The card splits bar 4 between C and G. In `n18-chordmelody/bass` the C3 at 5/3 starts at beat offset 12 and lasts 3.60 beats. G starts at 14, leaving 1.60 beats of C under G. And the first chord grip 0, 1, 0 gives G3, C4, E4 over C, an inversion. The bass-root test rejects the lesson’s own examples.

## Note names in the linked diagrams

The locations below identify the readings and the relevant figure or lab. The mismatch is between the name on the neck and the correct name in the lesson. These do not indicate a wrong fret or a broken link.

For the first entry I ran the lab’s frame and spelling functions in `lab.js` lines 86–129, used at lines 308–328. For the other seven I ran the figure label function in `dev/src/page/module/06-fretboard-place.js` lines 1818–1823, used at lines 1928–1930. Ten figure versions lack a spelling for pitch class 8 and fall back to A♭. The major third above E must use a G, and 4 + 4 = 8 gives G♯. In A major the seventh must also use G, and (9 + 11) mod 12 = 8. The output includes comparisons where A♭ is correct, such as the F minor figures.

**D1. [N03.md L103](../../../corpus/src/readings/N03.md#L103), [L85](../../../corpus/src/readings/N03.md#L85), [L96](../../../corpus/src/readings/N03.md#L96), [L105](../../../corpus/src/readings/N03.md#L105)** — “the E♭ at fret 8”

`n03-blue-door/blue` displays D♯ (♯4) on 3/8. Open G3 + 8 = MIDI 63. The text spells the blues note as E♭, the lowered fifth of A (A to E is seven semitones, lowered to six). The two spellings describe the same pitch.

**D2. [N08.md L38](../../../corpus/src/readings/N08.md#L38), [L36](../../../corpus/src/readings/N08.md#L36), [L45](../../../corpus/src/readings/N08.md#L45)** — “n08-numbers”

`a` shows A♭ at 2/9 (59 + 9 = 68). The E chord in A major needs G♯, the major third of E and leading tone of A.

**D3. [N11.md L33](../../../corpus/src/readings/N11.md#L33), [L37](../../../corpus/src/readings/N11.md#L37), [L124](../../../corpus/src/readings/N11.md#L124)** — “n11-outside”

`e7` shows A♭ at 3/1 (55 + 1 = 56). E7 needs G♯. The same label at the same fret in `fm` is correct for F minor, exactly the distinction made on line 124.

**D4. [N12.md L32](../../../corpus/src/readings/N12.md#L32), [L38](../../../corpus/src/readings/N12.md#L38), [L100](../../../corpus/src/readings/N12.md#L100)** — “n12-minor”

`chords` and `raised` show A♭ at 2/9 (68). `raised` also shows it at 4/6 (56). Both are G♯ as E7’s third and A harmonic minor’s raised seventh.

**D5. [N13.md L32](../../../corpus/src/readings/N13.md#L32), [L44](../../../corpus/src/readings/N13.md#L44)** — “n13-sixteenths”

`all` and `funk` show A♭ at 4/6 (50 + 6 = 56). The E9 grip contains E, G♯, D, F♯. The omitted fifth B is optional.

**D6. [N15.md L33](../../../corpus/src/readings/N15.md#L33), [L78](../../../corpus/src/readings/N15.md#L78), [L86](../../../corpus/src/readings/N15.md#L86)** — “n15-arps”

`through` shows A♭ at 4/6 and 1/4 (56 and 68). The E triad needs G♯. The separate `e` variant spells it correctly.

**D7. [N16.md L32](../../../corpus/src/readings/N16.md#L32), [L91](../../../corpus/src/readings/N16.md#L91), [L93](../../../corpus/src/readings/N16.md#L93), [L97](../../../corpus/src/readings/N16.md#L97)** — “n16-follow”

`thirds` and `line` show A♭ at 4/6 (56). The third of E in bar 3 is G♯. The move into A3 at 4/7 is one semitone.

**D8. [N17.md L34](../../../corpus/src/readings/N17.md#L34), [L52](../../../corpus/src/readings/N17.md#L52), [L62](../../../corpus/src/readings/N17.md#L62)** — “n17-modes”

`g` shows A♭ at 4/6 (56). In A major the seventh is G♯. The lesson lowers that seventh to G at 4/5 for A Mixolydian.

## Files with no confirmed errors

[FS03.md](../../../corpus/src/readings/FS03.md), [FS04.md](../../../corpus/src/readings/FS04.md), [FS05.md](../../../corpus/src/readings/FS05.md), [HLS-KEYS.md](../../../corpus/src/readings/HLS-KEYS.md), [N04.md](../../../corpus/src/readings/N04.md), [N07.md](../../../corpus/src/readings/N07.md), [N14.md](../../../corpus/src/readings/N14.md).

- **FS03 and FS04** — The parallel changes move one pitch at a time. The nine bare frets represent all seven pitch classes outside A minor pentatonic. The four hidden targets agree with the answers.
- **FS05** — Each of the six transitions between the seven triads changes one string. The fixed fret numbers and the moving shape in the last question are distinguished below.
- **HLS-KEYS** — Strings 6, 5, 4 and 3 at frets 5, 7 and 10 give vi, ii, V, I in C, D and F respectively. The natural notes and B♭ on string 3 agree.
- **N04 and N07** — The five A minor boxes match their tables and all 60 pentatonic positions across frets 0–22 are covered by the repeated shapes. The G scale covers two octaves. The 15 melody pitches match the written degrees and agree with B01 after transposition.
- **N14** — The seven ascending thirds measure 4, 3, 3, 4, 4, 3, 3 semitones. The demonstrated minor third inverts to a major sixth. All three sets of double stops plus their faint notes reconstruct box 1.

[N03.md](../../../corpus/src/readings/N03.md), [N08.md](../../../corpus/src/readings/N08.md), [N13.md](../../../corpus/src/readings/N13.md) have only a diagram spelling mismatch among the confirmed findings.

## Not sure

The measurements here are reproducible. What the words are intended to cover is less certain.

**U1. [FS01.md L67](../../../corpus/src/readings/FS01.md#L67)** — “the new key, string set, and starting beat”

A fresh first shuffle gives G, single string, two bars playing and two silent (`readtools.js` lines 1461, 1479–1480, 1517). It specifies no starting beat. An exact multi-string chord cannot survive that particular constraint. This may just mean to adapt the drill.

**U2. [FS02.md L74](../../../corpus/src/readings/FS02.md#L74)** — “the jumps are the same”

A fret shift preserves interior intervals. If “every” includes all copies on frets 0–22, the octave counts from low to high are 2/4/4/2 for A, 3/5/3/1 for D and 1/4/5/2 for G. At the ends of the neck the sequence of jumps between all copies changes.

**U3. [FS05.md L170](../../../corpus/src/readings/FS05.md#L170), [L168](../../../corpus/src/readings/FS05.md#L168)** — “7, 8, 7 is still G major”

The fixed grip is indeed D4–G4–B4 and changes function from V of C to IV of D. If sliding the original G grip is intended, 9, 10, 9 gives E4–A4–C♯5, A major. The new G comes from the old F.

**U4. [FS06.md L133](../../../corpus/src/readings/FS06.md#L133)** — “it belongs to no key you’ve met yet”

A–C♯–E♯ is correct for A+. The ordinary major scale contains no augmented triad. It does occur on III of F♯ harmonic minor. The player’s prior keys are unspecified.

**U5. [HX-DRUMS.md L301](../../../corpus/src/readings/HX-DRUMS.md#L301)** — “a rock beat at double speed”

The kick and snare double from two hits each to four each. Both cymbal rows keep eight hits. The claim works for the kick and snare pattern alone. I could not verify the historical attributions from the local data.

**U6. [N01.md L33](../../../corpus/src/readings/N01.md#L33)** — “The first path ended on one barre chord, F”

B13 line 210 uses both G at fret 3 and F at fret 1. Both use one shape. B15 line 98 refers to F when it hands over to N01.

**U7. [N01.md L49](../../../corpus/src/readings/N01.md#L49)** — “it works at any fret”

The shape is movable while it fits. The full barre at fret f still needs f + 2. On the modelled 22-fret guitar the last possible start is 20.

**U8. [N02.md L45](../../../corpus/src/readings/N02.md#L45)** — “Bm is the chord open position never gave you”

This could refer to the grips taught so far. As a literal restriction, x20432 uses an open D string and gives B2–D3–B3–D4–F♯4 without a barre.

**U9. [N03.md L85](../../../corpus/src/readings/N03.md#L85), [L43](../../../corpus/src/readings/N03.md#L43), [L44](../../../corpus/src/readings/N03.md#L44)** — “that stretch of string 3 belongs to both boxes”

The overall fret ranges 5–8 and 7–10 overlap at 7–8. On string 3 the pentatonic contacts are 5, 7 and 7, 9. Only 7 belongs to both sets. Fret 8 is an extra passing note in their overlapping area.

**U10. [N05.md L30](../../../corpus/src/readings/N05.md#L30), [L44](../../../corpus/src/readings/N05.md#L44)** — “up to fret 10”

The final D form starts at 4/10 but reaches 2/13. The table correctly gives 10–13. The opening may be naming the start of the position.

**U11. [N05.md L83](../../../corpus/src/readings/N05.md#L83), [L88](../../../corpus/src/readings/N05.md#L88), [L104](../../../corpus/src/readings/N05.md#L104)** — “in the same frets”

Box 3 corresponds to the D form, and the five pitch classes agree. The atlas puts E4 at 3/9 in A minor pentatonic and 4/14 in C major pentatonic. Both give 64. The chord-form correspondence holds without identical scale fingering.

**U12. [N06.md L46](../../../corpus/src/readings/N06.md#L46), [L154](../../../corpus/src/readings/N06.md#L154)** — “Three notes can only stack three ways”

Three bass choices give three inversion classes, and the examples are close position. Other spacings give more orders. On the same strings 3, 2, 1, frets 0, 5, 8 give G3–E4–C5, still second inversion.

**U13. [N06.md L146](../../../corpus/src/readings/N06.md#L146), [L148](../../../corpus/src/readings/N06.md#L148), [L150](../../../corpus/src/readings/N06.md#L150)** — “The same chords, chopped on the off-beats”

The chopped figure follows the climbing C–F–G–C on line 106. Its last offbeat chord is 64, 67, 72. The nearer lab and play card instead repeat C–F–G–F, ending with 60, 65, 69. Either antecedent is possible.

**U14. [N06.md L158](../../../corpus/src/readings/N06.md#L158)** — “just as close”

From 5, 5, 3 the two D grips move +2, +2, +2 or −3, −2, −1. Both total six frets of absolute motion. The largest single move differs.

**U15. [N08.md L12](../../../corpus/src/readings/N08.md#L12)** — “slides to any fret”

The six-root grid uses f, f + 2 and f + 4. The last start for those roots is 18 on 22 frets, or 16 to fit the full barres. Line 110 explains an alternative layout.

**U16. [N09.md L144](../../../corpus/src/readings/N09.md#L144), [L140](../../../corpus/src/readings/N09.md#L140), [L142](../../../corpus/src/readings/N09.md#L142), [L146](../../../corpus/src/readings/N09.md#L146)** — “Play that vamp with the band”

The figure’s bass notes on the eight downbeats are 45, 45, 50, 50, 45, 45, 50, 50. The band repeats `i7 IV7` as Am7, D7, Am7, D7. The chords and the two attacks per bar agree. The time per chord differs by a factor of two. See `05-transport-io.js` line 1024 and `04-catalogue-templates.js` lines 30–39 in `dev/src/page/band`.

**U17. [N09.md L148](../../../corpus/src/readings/N09.md#L148)** — “four notes on the thinner strings”

That describes the highest four-string set. The linked G7 drop 2 family also offers strings 5–2 and 6–3. It could be directing the player to the first row only.

**U18. [N11.md L45](../../../corpus/src/readings/N11.md#L45), [L54](../../../corpus/src/readings/N11.md#L54)** — “Any chord in the key can be approached this way”

The four listed approaches check out. The term “secondary dominant” on line 54 excludes the key’s own V7–I. The diminished vii° is also not a conventional temporary tonic. The sentence may only be describing a root a fifth above the destination.

**U19. [N11.md L116](../../../corpus/src/readings/N11.md#L116), [L84](../../../corpus/src/readings/N11.md#L84), [L93](../../../corpus/src/readings/N11.md#L93), [L99](../../../corpus/src/readings/N11.md#L99), [L105](../../../corpus/src/readings/N11.md#L105)** — “frets 0 to 3”

This is correct for the C-major starting state. The neck window is 0–5. E7 and Fm need fret 4 for some altered notes, which the same line explicitly lists.

**U20. [N13.md L115](../../../corpus/src/readings/N13.md#L115)** — “the first note of each beat sounds long”

The gallop onsets are spaced 0.50, 0.25, 0.25 beats apart as stated. The actual score lengths are all about 0.20 beats. “Long” may mean the space until the next attack. I did not assess playback.

**U21. [N14.md L59](../../../corpus/src/readings/N14.md#L59), [L57](../../../corpus/src/readings/N14.md#L57)** — “a fret further over”

Both pairs span three semitones. E4–G4 uses 2/5 and 1/3, a two-fret difference. D4–F4 uses 3/7 and 2/6, a one-fret difference. The shape narrows by one fret across the G–B seam. The two frets change by +2 and +3 respectively.

**U22. [N14.md L138](../../../corpus/src/readings/N14.md#L138), [L137](../../../corpus/src/readings/N14.md#L137)** — “pairs from strings 3 and 2 down to strings 6 and 5”

The endpoints are correct. The fret-5 sequence moves from 3+2 up to 2+1 before continuing down to 4+3, 5+4 and 6+5. The sentence may only name the endpoints.

**U23. [N18.md L58](../../../corpus/src/readings/N18.md#L58), [L40](../../../corpus/src/readings/N18.md#L40), [L106](../../../corpus/src/readings/N18.md#L106)** — “which shape of this chord”

The chord arrangement has a C triad on bar 2 beat 3 over the card’s G, then a G triad on bar 3 beat 3 over C. At offsets 6 and 10 the MIDI triples are 55, 60, 64 and 55, 59, 62. The melody is still on top. These may be intentional passing harmonies.

## Limits and check notes

I used Node and Git only. I did not open a browser, play or record audio, test a physical instrument, assess sound or teaching style, check historical or learning-science claims against outside sources, or run a full app build or deployment. Link checks establish the local targets and parameters. I did not exercise live navigation, Jam timing, the microphone or interactive replies. The FS02 reply calculation uses the stated pitches with no prior replies. Real performance and history can affect it. The 22-fret boundary is the repository’s standard guitar model.

Corpus lint flags a six-fret span in N08. The C map has only one root per onset, so this requires no simultaneous stretch. The voice advisories are outside this check. In a preliminary comparison I assumed the first N11 figure used the first card’s Em in bar 2. The pitches disagreed. The figure has Am there and its own label agrees. The card explicitly has Em. The final check retains the two distinct progressions and verifies the figure against its own label. I left the project tests unchanged.

## Commands and actual output

Run from the repository root. The inventory, theory and comparison checks below consolidate the read-only inspections into replayable commands. The setup excerpts omit other lanes’ handoff text. The corpus and test outputs include the original warnings and timings.

<details>
<summary>Starting branch and instructions</summary>

```sh
git status -sb
git branch -avv
git ls-remote --heads origin refs/heads/wip/2026-12-24-lane-f refs/heads/codex/lesson-check-3
```

```text
## codex/lesson-check-2
  codex/lesson-check-1                 8396cb8 Audit B0, B1 and BT lesson facts and document the Node checks
* codex/lesson-check-2                 69a4c03 Report lesson check 2 for E0, E2, E3 and LX readings
  wip/2026-12-24-lane-f                60822dd [origin/wip/2026-12-24-lane-f] Snapshot Interval lane-f [skip ci]
  remotes/origin/wip/2026-12-24-lane-f 60822dd Snapshot Interval lane-f [skip ci]
60822dd80a477bacf7637668fadf758e6a91280b	refs/heads/wip/2026-12-24-lane-f
```

```sh
node -e "console.log(require('fs').readFileSync('AGENTS.md','utf8'))"
```

First line

```text
# Interval · start every implementation here
```

```sh
git switch -c codex/lesson-check-3 wip/2026-12-24-lane-f
git status -sb
git rev-parse HEAD
node -v
```

```text
Switched to a new branch 'codex/lesson-check-3'
## codex/lesson-check-3
60822dd80a477bacf7637668fadf758e6a91280b
v24.22.3
```

```sh
node dev/tools/handoff.mjs
```

Lines 1–2 and 192–193

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
```

```text
## codex/lesson-check-3 · current checkout · /workspace/interval
60822dd Snapshot Interval lane-f [skip ci]
```

</details>

<details>
<summary>Reading inventory with character and line counts</summary>

```sh
node <<'NODE'
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='dev/corpus/src/readings/',read=f=>fs.readFileSync(f,'utf8')
const files=fs.readdirSync(dir).filter(f=>/^(N[01]|FS|HL|HX)/.test(f))
for(const f of files){const raw=read(dir+f);console.log(f,raw.length,raw.trimEnd().split('\n').length,raw.match(/^title:.+/m)?.[0])}
NODE
```

```text
FS01.md 4323 69 title: "Practice That Actually Sticks: Interleaving, Scaffolding Fade & Spaced Review"
FS02.md 6949 114 title: "Two Shapes Across the Whole Neck: Rectangle, Stack & 4 Drills"
FS03.md 6139 141 title: "One Drone, One Flipped Note: Internalizing Modes by Ear & Brightness"
FS04.md 10358 214 title: "Five Rings and a One-Fret Halo: X-Ray Every Note from the Pentatonic"
FS05.md 10400 170 title: "Seven Chords in Five Frets: Move One Note, Change the Chord"
FS06.md 15261 287 title: "Chord Chemistry: One Fret Decides What Kind of Chord It Is"
HLS-KEYS.md 4394 94 title: Move a progression to a new key
HX-DRUMS.md 9099 315 title: Heavy drum beats, decoded
N01.md 5423 89 title: Turn the barre minor
N02.md 5885 107 title: Barre chords from string 5
N03.md 5802 111 title: The box next door
N04.md 5996 108 title: Five boxes, one scale
N05.md 6262 128 title: CAGED on your own neck
N06.md 9088 162 title: Triads on three strings
N07.md 6191 111 title: The major scale in one position
N08.md 7136 126 title: Numbers for chords
N09.md 8533 158 title: Seventh chords that move
N10.md 7252 133 title: Two, five, one
N11.md 7763 138 title: A chord from outside the key
N12.md 6441 118 title: Minor keys on the neck
N13.md 7967 133 title: Sixteen to the bar
N14.md 10021 162 title: Two notes at a time
N15.md 8525 148 title: A chord, one note at a time
N16.md 6135 119 title: Follow the chords
N17.md 5958 104 title: Dorian and Mixolydian
N18.md 6504 110 title: Tune on top, chord underneath
```

</details>

<details>
<summary>Corpus lint, live library, dry run and 14 tests</summary>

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
✔ score checkout preserves onsets, lengths and tempo at two speeds for every variant (123.362494ms)
✔ lesson player applies tempo once to both authored seconds and legacy beats (21.956104ms)
✔ finishing Wait after a correction on each chord records no first-try hits (1.115843ms)
✔ B03 keeps playable music and named links without requiring a check or a grade (18.348584ms)
✔ published paragraphs never launch an exercise (26.151581ms)
✔ the reader and the routines were found in readtools.js (1.221062ms)
✔ every tool a reading calls is one the reader draws (1.176765ms)
✔ no reading sends anyone to a removed exercise (12.885915ms)
✔ every routine step opens a real place (2.111865ms)
✔ a Chords link opens set up, and the linter knows its settings (1.93645ms)
✔ the linter refuses a block that would show or sound nothing (318.523124ms)
✔ the linter stops a lesson before the build, not after it (804.973836ms)
✔ the Mode ruler and the Circle of Fifths go by one name (15.848753ms)
✔ the modal grips retain their fifth and flat seventh and change just one string (1.203205ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1315.972221
```

</details>

<details>
<summary>Node audit and complete output</summary>

```sh
node <<'NODE'
const fs = require('node:fs'), assert = require('node:assert/strict')
const dir = 'dev/corpus/src/readings/'
const {parseReadingMarkdown} = require('./dev/corpus/markdown.mjs')
const {bodies, examples} = require('./content-text.json')
const files = fs.readdirSync(dir).filter(f => /^(N[01]|FS|HL|HX)/.test(f))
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
same(I.midi,[40,45,50,55,59,64]);same(I.frets,22)
const N={files:files.length,related:0,inline:0,section:0,figureLink:0,variantLink:0,
  chordLink:0,figures:0,variants:0,notes:0,labs:0,contacts:0,seq:0,ghosts:0,pulse:0,lenses:0}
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
  // Case does not affect a power chord's two notes.
  const canonical=s=>s.replace(/\b(i+|iv|v|vi+)5\b/gi,x=>x.toUpperCase())
  same(canonical(g.map(b=>b.map(c=>T.romanName(c)+(c.bass==null?'':'/'+({9:'6',10:'b7',11:'7'})[c.bass])).join(',')).join(' ').replaceAll('♭','b')),canonical(r))
  return g.length+' '+render(g,key.replace("b","♭"),mode)
}
const track=id=>require('./tracks-v2.json').tracks.find(t=>t.id===id)
let plays=0,versions=0
for(const {id,raw,blocks,related} of cases){
  same(target(id).blocks,blocks)
  same(target(id).related||lib.readings.find(r=>r.id===id).related,related)
  same(target(id).sections,cases.find(r=>r.id===id).sections)
  for(const t of related){target(t);N.related++}
  const labels=[]
  for(const [,dest,query] of raw.matchAll(/#\/library\/([\w./%\-]+)(\?[^)\s"]*)?/g)){
    const p=new URLSearchParams(query||'')
    if(dest==='practice'){
      same(p.get('step'),'shuffle')
      assert.ok(slice('dev/src/page/module/04b-studies.js',8,8).includes('shuffle'))
      continue
    }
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
    const j=k||p.get('band').split(':')[1]
    jam.set(j+' '+key,grid(song(j).roman,key,mode||song(j).mode))
    if(p.has('bars'))labels.push('URL '+grid(p.get('bars'),key,mode))
  }
  for(const b of blocks){
    if(b.t==='figure'){
      N.figures++
      const ex=examples[b.example]
      for(const v of ex.variants){
        N.variants++
        same((v.setup||ex.setup)?.tuning||I.midi.toReversed(),[64,59,55,50,45,40])
        for(const {contact:c,midi:m,at,length} of v.score){
          assert.ok(at>=0&&length>0)
          same(m,midi(c.string,c.fret),b.example+'/'+v.id)
          N.notes++
        }
      }
    }
    if(b.t==='lens')N.lenses++
    if(b.t==='lab'){
      N.labs++
      for(const s of b.states||[]){
        for(const [i,f] of s.contacts||[]){midi(i,f);N.contacts++}
        for(const [i,f] of s.ghosts||[]){midi(i,f);N.ghosts++}
        for(const e of s.seq||[])for(const [i,f] of e.contacts||[e]){
          midi(i,f);N.seq++
        }
        if(b.kind==='pulse'){
          N.pulse++
          same(s.count.split(' ').length,s.pulses)
          for(const l of s.layers)for(const h of l.hits.concat(l.accents))assert.ok(h>=0&&h<s.pulses)
        }
      }
    }
    if(b.t!=='tool')continue
    for(const k of ['chords','set','grips'])if(b[k]&&b[k]!=='no')
      for(const c of b[k].split(','))syms.add(c.split('/')[0])
    if(b.tool!=='play')continue
    plays++
    const vs=b.vars?b.vars.split('|').map(x=>({bars:x.split(':')[1]}))
      :(b.keys||b.key).split(',').map(key=>({key}))
    for(const v of vs){
      versions++
      labels.push(grid((v.bars||b.bars||(b.track?track(b.track).sections.find(x=>x.ref===b.section):song(b.lib)).roman).trim(),v.key||b.key,b.scale||b.mode))
    }
  }
  out(id,raw.trimEnd().split('\n').length,labels.join(' | ')||'-')
}
same(lib.collections.find(c=>c.id==='guitar-neck-path').items,cases.map(r=>r.id).filter(id=>id.startsWith('N')))
out(JSON.stringify(N),{plays,versions})
for(const [id,v] of jam)out(id,v)

const H=Function(slice('dev/src/page/module/01-core-dom-theory.js',211,404)+'\n'+
  slice('lab.js',86,129)+'\nreturn {frameOf,describeNote}')()
const fmt=([s,f])=>s+'/'+f
const val=([s,f])=>midi(s,f)
const states=id=>lab(id).states
const mm=s=>s.contacts.map(val)
const dif=(a,b)=>b.map((m,i)=>m-a[i])
const relList=s=>uniq(mm(s).map(x=>x%12)).sort((a,b)=>a-b).join(',')
const hits=l=>uniq(l.hits.concat(l.accents)).sort((a,b)=>a-b)
for(const b of cases.flatMap(r=>r.blocks).filter(b=>b.t==='lab')){
  if(b.kind==='pulse')for(const s of b.states)out(b.id,s.id,...s.layers.map(l=>l.sound+'='+hits(l)))
  if(b.kind!=='neck')continue
  const parts=[]
  for(const s of b.states){
    const fr=H.frameOf(b,s)
    const names=(s.contacts||[]).map(p=>{
      const n=H.describeNote(fr,val(p))
      return n.name+n.octave+'('+n.degree+')'
    })
    parts.push(s.id+' '+names.join(' '))
  }
  if(b.id==='n11-one-note')out(b.id,...b.states.map(s=>s.id+' '+relList(s)))
  else out(b.id,parts.join(' | '))
}
const chords=k=>book.parse(k).tones.map(t=>book.nm(t.n))
const atGrip=(sym,f)=>['full','open'].flatMap(id=>book.voicings(sym,I).fams.find(x=>x.id===id)?.rows||[])
  .flatMap(r=>r.grips).find(g=>!g.slash&&(g.barre?.fret??Math.min(...g.frets.filter(x=>x>0)))===f)
const grips=[]
for(const token of syms){
  const [k,f]=token.split(/[@:]/), c=book.parse(k)
  assert.ok(c,token)
  if(!f){assert.ok(book.voicings(k,I).primary);continue}
  const frets=token.includes('@')?atGrip(k,+f).frets:[...f].map(x=>x==='x'?null:+x)
  same(frets.length,6)
  const pcs=uniq(frets.flatMap((x,i)=>x==null?[]:[midi(6-i,x)%12]))
  for(const p of pcs)assert.ok(c.pcs.has(p),token)
  for(const t of c.tones)if(t.deg!=='5'||c.tones.length<=3)assert.ok(pcs.includes(t.pc),token)
  grips.push(k+'='+frets.map(x=>x??'x').join('.')+' '+pcs.map(p=>book.nm(c.tones.find(t=>p===t.pc).n)).join(''))
}
out('Grips',grips.length,grips.join(' | '))

const routine=Function(slice('readtools.js',1383,1455)+'\nreturn RT_FALLBACK')()
for(const r of Object.values(routine)){
  const a=r.steps.map(s=>s.min)
  same(a.reduce((x,y)=>x+y),r.minutes)
  out(r.id,a.join('+'),r.minutes)
}
out('FS01 shuffle',Function('st',slice('readtools.js',1383,1386)+'\n'+
  slice('readtools.js',1479,1480)+'\nreturn comboStr')({varIdx:1}))
const thin=Function(slice('groove.js',537,552)+'\nreturn thinBar')()
out('FS01 click',thin({kind:'two-four'},0,{beats:4}).keep.map(x=>x+1),
  [0,1,2,3,4].map(i=>thin({kind:'bars'},i,{beats:4}).silent?'off':'on'))
for(const p of [9,2,7]){
  const a=I.midi.flatMap(m=>Array.from({length:23},(_,f)=>m+f)).filter(n=>n%12===p)
  out('FS02 0..22',JSON.stringify(Object.fromEntries(Object.entries(Object.groupBy(a,pitch)).map(([k,v])=>[k,v.length]))))
}
const turn=Function('const mod12=x=>(x%12+12)%12\n'+slice('dev/src/band/v2/blues-reply.mjs',8,23)+'\nreturn turnTo')()
out('FS02 long V, A',grid(track('v2:long-v-blues').sections[0].roman,'A'))
out('FS02 reply',[57,69].map(m=>pitch(turn({guideTones:[6,0]},m,m+3,m-12,m+12,true,[]))))
const modes=Function(slice('readtools.js',1528,1536)+'\nreturn SR_MODES')()
const rel=(a,t)=>uniq(a.map(m=>(m+12-t)%12)).sort((a,b)=>a-b)
const major=[0,2,4,5,7,9,11]
for(const [i,k] of ['major','dorian','phrygian','lydian','mixolydian','minor','locrian'].entries())
  same(modes.find(x=>x.id===k).semis,rel(major,major[i]))
const shifts=id=>states(id).slice(1).map((s,i)=>dif(mm(states(id)[i]),mm(s)).join(','))
out('FS03 modes verified',modes.length,shifts('fs03-modal-flip'))
const box=states('fs04-halo')[0].contacts
const holes=box.flatMap(([s,f],i)=>i%2?[]:Array.from({length:box[i+1][1]-f-1},(_,j)=>[s,f+j+1]))
out('FS04 gaps',holes.length,rel(holes.map(val),9).join(','),'2/12..15',...[12,13,14,15].map(f=>pitch(midi(2,f))))
for(const id of ['fs04-ear','fs06-ear'])out(id,...states(id).filter(s=>/^m/.test(s.id))
  .map(s=>s.seq.map(p=>val(p)).join(',')))
out('FS05 changes',shifts('fs05-stairs').join(' | '))
out('FS06 changes',shifts('fs06-shells').join(' | '))
for(const k of ['A','A6','Aadd9','Am','Am6','Bmaj7','B7','Bm7','Bm6','E','E7','E9','G7','Gm7','Gm7b5','Gdim7'])
  out(k,chords(k).join(' '), 'shell rows',book.voicings(k,I).fams.find(f=>f.id==='shell')?.rows.length||0)
out('HLS-KEYS string 3',...[0,2,3,4,5,7,9,10,12].map(f=>f+'='+pitch(midi(3,f)).replace('A♯','B♭')))
const drums=Function('return ({'+lines('02-styles-grooves',450,460)+'}).hardcore.drums')()
for(const level of ['mid','high'])for(const [i,k] of [[1,'S'],[2,'K']])
  same([...drums[level][k]].flatMap((x,i)=>x==='.'?[]:[i]),hits(states('hx-drums-five')[2].layers[i]))
out('HX',song('dbeatriff').style,'mid/high match K+S')

const view='dev/src/page/module/06-fretboard-place.js'
const score=Function(slice(view,1863,1876)+'\nreturn lessonScore')()
const label=Function(slice(view,1818,1823)+'\nreturn In')()
const fig=(id,k)=>score(examples[id],variant(id,k)).notes
const pairs=(id,k)=>uniq(variant(id,k).score.map(e=>[e.contact.string,e.contact.fret].join('/')))
const rawMidi=(id,k)=>fig(id,k).map(e=>e.midi)
const group=(id,k)=>Object.groupBy(fig(id,k),e=>Math.round(e.at*4))
const src=f=>text('dev/src/lenses/'+f+'.js'),IL={}
for(const k of ['theory','fingering','lenses'])Function('IL',src('engine/'+k))(IL)
const {T:LT,F}=IL
const shapes=Function('FG',src('src/atlas').split('\n').slice(438,476).join('\n')+';return atShapes')(F)

const atlas=(tonic,scale)=>{
  const m={key:LT.makeKey(LT.parseNote(tonic).sp,scale),tun:LT.makeTuning('standard')}
  m.atlas=F.atlas(m)
  return shapes(m,'caged')
}

const pc=x=>book.parse(x).root.pc
const spell=(s,f,n)=>same(midi(+s,+f)%12,pc(n),s+'/'+f+' '+n)
const pcs=k=>[...book.parse(k).pcs].sort()
const fretList=x=>x.split(', ').map(Number)
const tablePos=(id,start,end)=>Array.from({length:end-start+1},(_,i)=>{
  const [s,ff,nn]=row(id,start+i)
  return fretList(ff).map((f,j)=>{
    if(id!=='N12')spell(+s,f,nn.split(', ')[j])
    return [+s,f]
  })
}).flat()
for(const [id,s,start] of [['N01',6,53],['N02',5,57]])each(start,start+4,i=>{
  const [f,k,maj,min]=row(id,i)
  spell(s,+f,k);same([maj,min],[k,k+'m'])
  same([maj,min].map(k=>rel(pcs(k),pc(k))),[[0,4,7],[0,3,7]])
})
const loop=group('n01-barre6','loop')
out('N01 Am to G semitones',dif(...[0,16].map(t=>loop[t].map(e=>e.midi))).join(','))
out('N01 > B08',text(dir+'B08.md').split('\n')[38].match(/Then lift your \w+/)[0])
out('N02 open Am',pairs('n01-barre6','two-am').filter(x=>+x.split('/')[1]<5).join(' '))
const minor=atlas('A','minorPentatonic'),maj=atlas('C','majorPentatonic')
const at=a=>a.fg.notes.map(n=>[6-n.s,n.f])
for(const [j,k] of [5,1,2,3,4].entries()){
  const [num,span,low,roots]=row('N04',55+j), a=at(minor[1+j]), b=at(maj[1+j])
  same(num,String(k))
  same(pairs('n04-five','b'+k).sort(),a.map(fmt).sort())
  same([Math.min(...a.map(p=>p[1])),Math.max(...a.map(p=>p[1]))].join(' to '),span)
  same(rel(a.map(val),9),[0,3,5,7,10])
  spell(...a[0],low)
  const rr=a.filter(p=>val(p)%12===9)
  same(rr.map(([s,f])=>'string '+s+' fret '+f).join(', '),roots)
  same(row('N05',85+j)[1][0],maj[1+j].fam)
  out('N04/05',k,minor[1+j].fam,maj[1+j].fam,span,'roots',rr.map(fmt).join(' '),
    'minor only',a.map(fmt).filter(p=>!b.map(fmt).includes(p)).join(' ')||'-',
    'major only',b.map(fmt).filter(p=>!a.map(fmt).includes(p)).join(' ')||'-')
}
const [p1,p2]=minor.slice(2,4).map(at)
same(p1,box)
same(p2,tablePos('N03',41,46))
same(pairs('n03-box2','shared').sort(),p1.map(fmt).filter(p=>p2.map(fmt).includes(p)).sort())
out('N03 string 3',...[p1,p2].map(a=>a.filter(p=>p[0]===3).map(fmt).join(' ')))
for(const [j,k] of [...'caged'].entries()){
  const a=pairs('n05-caged',k)
  same(rel(rawMidi('n05-caged',k),0),[0,4,7])
  const full=atGrip('C',[1,3,5,8,10][j]).frets
  const r=row('N05',40+j)[2].match(/\d+/g).map(Number)
  same(full[6-r[0]],r[1]);same(val(r)%12,0)
  out('N05',k,a.join(' '))
}
const trio=(str,frets)=>frets.map((f,i)=>midi(str[i],f))
const top=f=>trio([3,2,1],f)
each(41,44,i=>{
  const [ff,nn]=row('N06',i), a=top(fretList(ff))
  same(a,rawMidi('n06-triads','c4').slice((i-41)*3,(i-40)*3))
  same(a.map(m=>m%12),nn.split(', ').map(pc))
  out('N06',ff,a.join(' '))
})
each(110,113,i=>{
  const [k,ff]=row('N06',i)
  same(top(fretList(ff)).map(m=>m%12).sort(),pcs(k))
})
out('N06 other order',top([0,5,8]).map(pitch).join(' '),'to D',...[ [7,7,5],[2,3,2] ].map(f=>dif(top([5,5,3]),top(f)).join(',')))
const G=tablePos('N07',40,45).map(val)
same(G,rawMidi('n07-major','scale').slice(0,15))
same(G,Array.from({length:15},(_,i)=>43+major[i%7]+12*Math.floor(i/7)))
same(rel(rawMidi('n07-major','penta'),7),[0,2,4,7,9])
out('N07 scale',G.length,G[0],G.at(-1))
const vi='I ii iii IV V vi'
for(const [j,s] of states('n08-map').entries()){
  same(mm(s).map(m=>(m+12-pc(s.tonic))%12),major.slice(0,6))
  same(row('N08',44+j).slice(1).join(' '),render(rn(vi),s.tonic))
  out('N08',s.tonic,Math.max(...Object.values(Object.groupBy(s.seq,p=>p[2])).map(a=>a.length)),'root at once')
}
const ref=bodies.E33.blocks.find(b=>b.rows?.[0].includes('Bdim'))
same(ref.rows.length,12)
for(const [,k,...rest] of ref.rows)same([k,...rest].join(' '),render(rn(vi+' vii°'),k).replace('°','dim'))
same(rawMidi('n08-numbers','g').map(x=>x+2),rawMidi('n08-numbers','a'))
out('N08 E33 triad rows',ref.rows.length,'G to A all +2')
for(const [i,id,ss] of [[88,'n09-six',[6,4,3]],[124,'n09-five',[5,4,3]]])
  each(i,i+2,j=>{
    const [k,ff,nn]=row('N09',j), a=trio(ss,fretList(ff))
    same(a,mm(states(id)[j-i]))
    same(a.slice(1).map(m=>m%12),nn.split(' and ').map(pc))
    same(a.map(m=>m%12).sort(),book.parse(k).tones.filter(t=>t.deg!=='5').map(t=>t.pc).sort())
  })
for(const [id,k] of [['n09-shells','vamp'],['n10-251','comp']]){
  const g=group(id,k)
  same(Object.keys(g).map(Number),Array.from({length:8},(_,i)=>[16*i,16*i+6]).flat())
  out(id,'beat 1 and 2&, bass',...Array.from({length:8},(_,i)=>g[i*16][0].midi))
}

const fill=Function(lines('04-catalogue-templates',31,35)+'\nreturn fillBars')()
out('N09 band',render(fill({bars:rn(song('dorianvamp').roman)},4),'A','dorian'))
each(99,101,i=>{
  const [k,...notes]=row('N10',i)
  const a=notes.map((n,j)=>{
    const [nn,f]=n.split(', fret ')
    spell(4-j,+f,nn)
    return midi(4-j,+f)
  })
  same(a,mm(states('n10-guide')[i-99]))
  same(a,mm(states('n10-trip')[i-99]).slice(1))
})
out('N10 changes',shifts('n10-trip').join(' | '))
each(49,52,i=>{
  const [k,v,n]=row('N11',i)
  same(pc(v),(pc(k)+7)%12)
  same(chords(v).filter(x=>!major.includes(pc(x))),[n])
})
for(const s of states('n11-one-note')){
  const a=s.contacts.filter(p=>p[1]>3)
  out('N11',s.id,'outside 0..3',a.map(fmt).join(' ')||'-','last two events',
    s.seq.slice(-2).map(e=>(Array.isArray(e)?e[2]:e.at)+'='+(e.contacts||[e]).map(val)).join(' '))
}
const nat=tablePos('N12',87,92)
same(nat,states('n12-position')[1].contacts)
same(rel(nat.map(val),9),[0,2,3,5,7,8,10])
same(rel(mm(states('n12-position')[2]),9),[0,2,3,5,7,8,11])
out('N12 additions',nat.filter(p=>!box.map(fmt).includes(fmt(p))).map(fmt).join(' '))
for(const [i,k] of ['all','funk','gallop'].entries()){
  const g=group('n13-sixteenths',k), a=hits(states('n13-grid')[i].layers[1])
  const bars=[2,4,2][i]
  same(Object.keys(g).map(Number),Array.from({length:bars},(_,j)=>a.map(x=>16*j+x)).flat())
  for(const [x,ns] of Object.entries(g))same(ns[0].str<ns.at(-1).str,+x%2===0)
  out('N13',k,bars,'bars',a.length,'strokes/bar, directions match')
}
const span=a=>a[1]-a[0]
const thirds=row('N14',69).slice(1).map((pair,i)=>{
  const f=[+row('N14',71)[i+1],+row('N14',72)[i+1]]
  const a=trio([2,1],f)
  same(a.map(m=>m%12),pair.split(' ').map(pc))
  same(a,rawMidi('n14-doublestops','thirds').slice(2*i,2*i+2))
  return span(a)
})
out('N14 thirds',thirds.join(','),'inversion',states('n14-flip').map(s=>span(mm(s))).join(','))
for(const s of states('n14-box'))same([...s.contacts,...s.ghosts].map(fmt).sort(),box.map(fmt).sort())
for(const [i,k] of ['Am','Dm','E'].entries()){
  const s=states('n15-box')[i]
  same(chords(k).join(', '),row('N15',76+i)[1])
  same(uniq(mm(s).map(m=>m%12)).sort(),pcs(k))
  same(uniq(rawMidi('n15-arps',s.id).map(m=>m%12)).sort(),pcs(k))
  same(row('N16',89+i)[1],chords(k)[1])
  same(mm(states('n16-thirds')[i])[0]%12,pc(chords(k)[1]))
}
const through=fig('n15-arps','through'),moves=states('n15-moves')
same(through.slice(0,24).map(e=>e.midi),moves.slice(0,3).flatMap(s=>s.seq.map(val)))
out('N15 fourth bar attacks',through.slice(24).length,moves.at(-1).seq.length,
  'moves',shifts('n15-moves').join(' | '),'from D4 to B3 or E4',...[4,9].map(f=>midi(3,f)-midi(3,7)))
for(const k of ['thirds','line']){
  const g=group('n16-follow',k)
  out('N16',k,...[0,16,32,48].map(t=>g[t].map(e=>e.midi).join('+')))
}
out('N16 last bed and target',states('n16-thirds')[3].bed.notes,mm(states('n16-thirds')[3]).map(pitch))
for(const [j,k] of ['A7','D7','E7'].entries()){
  const p=[[3,6],[2,7],[4,6]][j]
  spell(...p,chords(k)[1])
  same(box.some(q=>q[0]===p[0]&&Math.abs(q[1]-p[1])===1),true)
}
for(const [id,k] of [['dorian','dorian'],['mixo','mixolydian']])
  same(rel(rawMidi('n17-modes',id),9),modes.find(m=>m.id===k).semis)
const iv=rel([...pcs('Am'),...pcs('D')],9)
const sailor=rawMidi('b05s-sailor','tune')
same(rel(sailor,4),[0,2,3,5,7,9,10])
out('N17 iv IV',grid('iv IV','A','minor'),'Am+D relative to A',iv.join(','),
  'Sailor C sharp count',sailor.filter(n=>n%12===1).length)
const tune=rawMidi('n18-chordmelody','tune')
same(tune,rawMidi('b01-ode','ring'))
same(tune,rawMidi('n07-major','ode').map(n=>n+5))
same(rawMidi('n07-major','ode').map(n=>major.indexOf(n-55)+1),line('N07',95).split('goes ')[1].match(/\d/g).map(Number))
for(const k of ['bass','arr']){
  const g=group('n18-chordmelody',k)
  same(Object.values(g).map(ns=>Math.max(...ns.map(e=>e.midi))),tune)
  out('N18',k,'top matches B01 and N07+5',tune.length,'onsets')
  if(k==='bass'){
    const n=g[48].find(e=>e.midi===48)
    out('N18 C3 starts',n.at.toFixed(2),'ends',(n.at+n.len).toFixed(2),'G starts',3*4+2)
  }else out('N18 arr offsets 0,6,10',...[0,24,40].map(x=>g[x].map(e=>e.midi).join('+')))
}
each(90,94,i=>{
  const [n,k,pos]=row('N18',i)
  const a=pos.match(/\d+/g).map(Number),m=trio(a.slice(0,3),a.slice(3))
  same(m.at(-1)%12,pc(n))
  same(m.map(x=>x%12).sort(),pcs(k))
})
for(const {id,blocks} of cases)for(const {example:e} of blocks.filter(b=>b.t==='figure')){
  for(const v of examples[e].variants){
    const bad=v.score.filter(n=>n.midi%12===8&&label(n.midi,v.tones)==='A♭')
    if(bad.length)out('A♭',id,v.id,uniq(bad.map(n=>fmt([n.contact.string,n.contact.fret]))).join(' '))
  }
}

// Additional checks of the figure harmony, scale coverage, transpositions and bar timing.
const extend=Function('FG',slice('dev/src/lenses/src/atlas.js',489,513)+'\nreturn atExtend')(F)
const m={key:LT.makeKey(LT.parseNote('A').sp,'minorPentatonic'),tun:LT.makeTuning('standard')}
m.atlas=F.atlas(m)
const all=extend(m,shapes(m,'caged')),covered=new Set(all.flatMap(at).map(fmt))
const points=I.midi.flatMap((_,i)=>Array.from({length:I.frets+1},(_,f)=>[6-i,f]))
const penta=points.filter(p=>[9,0,2,4,7].includes(val(p)%12))
same([...covered].sort(),penta.map(fmt).sort())
out('N04 neck',covered.size,'positions',all.map(x=>x.fam+x.fg.frame.from).join(' '))
const rings=at(atlas('A','minor').find(x=>x.fam==='E')).filter(p=>val(p)%12===9)
out('FS01 E shape roots',...rings.map(fmt))
const wrap=(a,d)=>a.map(([i,f])=>[i,f+d])
for(const s of states('fs02-rect-stack'))out('FS02 C minor',...wrap(s.contacts,3).map(p=>fmt(p)+'='+pitch(val(p)).replace('A♯','B♭').replace('D♯','E♭')))
for(const [j,k] of ['Bmaj7','B7','Bm7','Bm6'].entries()){
  const a=wrap(states('fs06-shells')[j].contacts,2)
  same(a.map(val).map(n=>n%12).sort(),book.parse(k).tones.filter(t=>t.deg!=='5').map(t=>t.pc).sort())
}
for(const [j,s] of states('keys-line').entries()){
  const k=['C','D','F'][j]
  same(mm(s).map(n=>(n+12-pc(k))%12),[9,2,7,0])
  same(uniq(s.contacts.map(p=>p[1])),[[5],[7],[10]][j])
}
for(const [id,k,prog] of [
  ['n01-barre6','loop','Am G F G'],['n02-barre5','near','G C D'],['n02-barre5','loop','Bm G D A'],
  ['n05-caged','walk','C C C C C'],['n08-numbers','g','G D Em C'],['n08-numbers','a','A E F#m D'],
  ['n08-numbers','c','C G Am F'],['n11-outside','plain','C Am F G'],['n11-outside','e7','C E7 Am F'],
  ['n11-outside','fm','C F Fm C'],['n11-outside','b7','C Bb F C'],['n12-minor','chords','Am Dm E7 Am']
]){
  const g=group(id,k)
  if(id==='n11-outside'){
    same(variant(id,k).label.split(' · ')[0].replaceAll(', ',' ').replace('♭','b'),prog)
    out('N11 figure',k,prog)
  }
  prog.split(' ').forEach((c,i)=>same(uniq(g[i*16].map(e=>e.midi%12)).sort(),pcs(c),id+' '+k+' '+i))
}
const chop=group('n06-triads','chop')
same(Object.keys(chop).map(Number),Array.from({length:16},(_,i)=>4*i+2))
out('N06 first offbeat per bar',...[2,18,34,50].map(x=>chop[x].map(e=>e.midi).join(',')))
const gallop=group('n13-sixteenths','gallop')
out('N13 first beat inter-onset gaps and note lengths',
  ...[0,2,3].map((x,i)=>[gallop[[2,3,4][i]][0].at-gallop[x][0].at,gallop[x][0].len].map(n=>n.toFixed(2)).join('/')))
for(const [id,k] of [['n10-251','c'],['n10-251','g']]){
  const g=group(id,k)
  out('N10 '+k,...[0,16,32,48].map(x=>g[x].map(e=>e.midi).join(',')))
}
out('N14 pairs',states('n14-box')[0].seq.filter((_,i)=>!(i%2)).map((p,i)=>p[0]+'+'+states('n14-box')[0].seq[2*i+1][0]).join(' '))
out('N14 sixths',uniq(Object.values(group('n14-doublestops','sixths')).map(a=>span(a.map(e=>e.midi)))))
out('N02 x20432',trio([5,4,3,2,1],[2,0,4,3,2]).map(pitch).join(' '))
out('N17 counterexample',...[ [0,2,3,5,7,9,10],[0,2,3,5,7,9,11] ].map(sc=>iv.every(x=>sc.includes(x))))

for(const [k,f] of [['B',7],['C',8],['D',10]]){
  const a=render(rn('i bVII bVI bVII'),k,'minor').split(' ')
  a.forEach((c,i)=>spell(6,f+[0,-2,-4,-2][i],c))
}
const hand=states('n02-triangle')
for(const s of hand)same(mm(s).map(n=>n-mm(s)[0]),[0,5,7])
same(rawMidi('n04-five','string').map(m=>m-64),[0,3,5,8,10,12])
same(rel(rawMidi('n07-major','chord'),7),[0,4,7])
same(rel(rawMidi('n12-minor','natural'),9),[0,2,3,5,7,8,10])
for(const k of ['am','dm','e']){
  const s=states('n15-box').find(x=>x.id===k)
  same(s.seq.map(val),rawMidi('n15-arps',k))
  same([...s.contacts,...s.ghosts].filter(p=>box.map(fmt).includes(fmt(p))).map(fmt).sort(),box.map(fmt).sort())
}
const expected=[['Am','F','Dm','Bdim','G','Em','C'],['Asus2','Am','A','Asus4'],['Am','Adim','A','A+'],['B','Bsus4','Bdim']]
for(const [i,k] of ['fs05-stairs','fs06-dial','fs06-fifth','fs06-name'].entries()){
  for(const [j,s] of states(k).entries())same(mm(s).map(n=>n%12).sort(),pcs(expected[i][j]))
}
out('FS05 grip 787',top([7,8,7]).map(pitch).join(' '),'shifted +2',top([9,10,9]).map(pitch).join(' '))
out('FS06 F to Fm',top([5,6,5]).join(','),top([5,6,4]).join(','))
out('N01, N08 last starting frets',I.frets-2,I.frets-4,I.frets-4-2)
const bassPair=states('n16-thirds').map(s=>s.bed.notes.join('+'))
out('N16 beds',bassPair.join(' '))
for(const s of states('n10-guide'))same(s.contacts.map(p=>p[0]),[4,3])
const all4=group('n16-follow','line')
out('N16 lead-in',all4[46]?.map(e=>e.midi).join(',')||'check other subdivisions',all4[48].map(e=>e.midi).join(','))
out('N17 degree 6 and 7 shifts',...['f','g'].map(k=>{
  const a=rawMidi('n17-modes',k)
  return dif(a.slice(0,4),a.slice(4)).join(',')
}))
out('N18 melody strings',uniq(fig('n18-chordmelody','tune').map(e=>6-e.str)).join(','))
for(const [s,ff,cs] of [[6,[3,5,7],row('N08',56)],[5,[3,5,7],row('N08',57)]]){
  ff.forEach((f,i)=>{
    const [r,k]=cs[i+1].split(' · ')
    same(render(rn(r),'G'),k)
    spell(s,f,k)
  })
}
for(const k of ['B7','F#7','A7','D7','A9','D','Dm','A+','Adim','Bsus4','Bdim'])
  out('spell',k,chords(k).join(' '))
assert.ok(slice('dev/src/library/practice-session.js',804,804).includes('mountShuffle'))
assert.ok(text(dir+'B13.md').split('\n')[209].includes('barre at fret 3 for G, the barre at fret 1 for F'))
const n11card=cases.find(r=>r.id==='N11').blocks.find(b=>b.tool==='play').vars.split('|')[0].split(':')[1]
const vplain=variant('n11-outside','plain')
out('N11 different starting progressions, card vs figure',render(rn(n11card),'C'),'vs',vplain.label.split(' · ')[0])
const barTwo=group('n11-outside','plain')[16]
out('N11 bar 2, figure vs card pitch classes',uniq(barTwo.map(n=>n.midi%12)).sort(),pcs(render(rn(n11card),'C').split(' ')[1]))
const drop2=book.voicings('G7',I).fams.find(f=>f.id==='drop2')
out('N09 G7 drop 2 string sets',...drop2.rows.map(r=>r.grips[0].frets.flatMap((x,i)=>x==null?[]:[6-i]).join('-')))
out('FS06 F sharp harmonic minor III', [0,2,3,5,7,8,11].filter((_,i)=>[2,4,6].includes(i)).map(x=>(x+6)%12).join(','),'A+',pcs('A+').join(','))
out('Checks completed.')
NODE
```

```text
FS01 69 -
FS02 114 4 Am Am G F | 12 A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7
FS03 141 4 Cm Cm F F
FS04 214 4 Am Am Dm Dm
FS05 170 -
FS06 287 -
HLS-KEYS 94 4 Am Dm G C | 4 Bm Em A D | 4 Dm Gm C F
HX-DRUMS 315 4 E5 G5 E5 D5
N01 89 4 Am G F G | 4 Bm A G A | 4 Cm B♭ A♭ B♭ | 4 Dm C B♭ C
N02 107 4 G C D C | 4 A D E D | 4 B♭ E♭ F E♭ | 4 Bm G D A
N03 111 12 Am7 Am7 Am7 Am7 Dm7 Dm7 Am7 Am7 F7 E7 Am7 E7
N04 108 4 Am7 Am7 Dm7 Dm7 | 4 Gm7 Gm7 Cm7 Cm7 | 4 Bm7 Bm7 Em7 Em7 | 4 Em7 Em7 Am7 Am7
N05 128 4 C C C C | 4 G G G G
N06 162 4 C F G F | 4 G C D C
N07 111 4 G C D C | 4 G D G D | 4 A E A E | 4 C F G F
N08 126 4 G D Em C | 4 A E F♯m D | 4 C G Am F | 4 C G Am F | 4 D A Bm G
N09 158 8 Gmaj7 Gmaj7 G7 G7 Cmaj7 Cmaj7 Cm7 Cm7 | 2 Am7 D7 | 4 Bm7 Bm7 Em7 Em7
N10 133 8 Dm7 Dm7 G7 G7 Cmaj7 Cmaj7 Cmaj7 Cmaj7 | 4 Dm7 G7 Cmaj7 Cmaj7 | 4 Am7 D7 Gmaj7 Gmaj7 | 4 Gm7 C7 Fmaj7 Fmaj7
N11 138 4 C Em Am F | 4 C E7 Am F | 4 C F F C | 4 C F Fm C | 4 C G F C | 4 C B♭ F C | 4 C E7 Am F | 4 C F Fm C | 4 C B♭ F C | 4 G B7 Em C | 4 D F♯7 Bm G
N12 118 4 Am Dm E Am | 4 Am Dm Em Am | 4 Am Dm E7 Am | 4 Dm Gm A Dm
N13 133 4 E9 E9 E9 E9 | 4 E5 E5 C5 D5 | 4 E9 E9 E9 E9 | 4 D9 D9 D9 D9 | 4 G9 G9 G9 G9
N14 162 8 C C G G Am Am F F | 4 C G Am F | 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7
N15 148 8 Am Am Dm Dm E E Am Am | 4 Am Dm E Am
N16 119 8 Am Am Dm Dm E E Am Am | 4 Am Dm E Am | 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7
N17 104 2 Am7 Dm7 | 2 Am7 D7 | 2 A E | 2 A G | 2 A9 A9 | 2 Em7 A7
N18 110 4 C G C C,G | 4 C G C C,G | 8 C G C C,G C G C G,C
{"files":26,"related":117,"inline":42,"section":14,"figureLink":1,"variantLink":1,"chordLink":5,"figures":18,"variants":72,"notes":2695,"labs":37,"contacts":473,"seq":322,"ghosts":113,"pulse":8,"lenses":15} { plays: 47, versions: 78 }
dbeatriff E 4 E5 G5 E5 D5
aeolianvamp A 4 Am G F G
sensitive D 4 Bm G D A
minorblues A 12 Am7 Am7 Am7 Am7 Dm7 Dm7 Am7 Am7 F7 E7 Am7 E7
axis C 4 C G Am F
reggae C 4 C F G F
axis G 4 G D Em C
dorianvamp A 2 Am7 D7
iiVI C 4 Dm7 G7 Cmaj7 Cmaj7
minoriv C 4 F Fm C C
cumbiamin A 4 Am Dm E Am
onechord E 4 E9 E9 E9 E9
blues12 A 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7
fs02-rect-stack stack D3(11) E3(5) G3(♭7) A3(1) C4(♭3) D4(11) | rect E4(5) G4(♭7) A4(1) C5(♭3)
fs03-modal-flip aeolian C3(1) G3(5) B♭3(♭7) E♭4(♭3) A♭4(♭6) | dorian C3(1) G3(5) B♭3(♭7) E♭4(♭3) A4(6) | mixo C3(1) G3(5) B♭3(♭7) E4(3) A4(6)
fs03-gravity home C4(1) G4(5) C5(1) | lean D5(2) C5(1)
fs04-halo box A2(1) C3(♭3) D3(4) E3(5) G3(♭7) A3(1) C4(♭3) D4(4) E4(5) G4(♭7) A4(1) C5(♭3) | wide A2(1) C3(♭3) D3(4) E3(5) G3(♭7) A3(1) C4(♭3) D4(4) E4(5) G4(♭7) A4(1) C5(♭3) B2(2) F4(♭6) B4(2) | narrow A2(1) C3(♭3) D3(4) E3(5) G3(♭7) A3(1) C4(♭3) D4(4) E4(5) G4(♭7) A4(1) C5(♭3) B2(2) F4(♭6) B4(2)
fs04-ear both E4(5) F4(♭6) | m1 E4(5) | m2 E4(5) | m3 E4(5) | m4 E4(5)
fs05-spark am C4(♭3) E4(5) A4(1) | f C4(5) F4(1) A4(3)
fs05-stairs am C4(♭3) E4(5) A4(1) | f C4(5) F4(1) A4(3) | dm D4(1) F4(♭3) A4(5) | bdim D4(♭3) F4(♭5) B4(1) | g D4(5) G4(1) B4(3) | em E4(1) G4(♭3) B4(5) | c E4(3) G4(5) C5(1)
fs05-name one E4(1) G4(♭3) B4(5) | two E4(3) G4(5) C5(1) | three D4(♭3) F4(♭5) B4(1)
fs06-spark am C4(♭3) E4(5) A4(1) | a C♯4(3) E4(5) A4(1)
fs06-dial sus2 B3(2) E4(5) A4(1) | min C4(♭3) E4(5) A4(1) | maj C♯4(3) E4(5) A4(1) | sus4 D4(4) E4(5) A4(1)
fs06-fifth min C4(♭3) E4(5) A4(1) | dim C4(♭3) E♭4(♭5) A4(1) | maj C♯4(3) E4(5) A4(1) | aug C♯4(3) E♯4(♯5) A4(1)
fs06-ear m1 A4(1) | m2 A4(1) | m3 A4(1) | m4 A4(1)
fs06-shells maj7 A2(1) G♯3(7) C♯4(3) | dom7 A2(1) G3(♭7) C♯4(3) | m7 A2(1) G3(♭7) C4(♭3) | m6 A2(1) F♯3(6) C4(♭3)
fs06-name one D♯4(3) F♯4(5) B4(1) | two E4(4) F♯4(5) B4(1) | three D4(♭3) F4(♭5) B4(1)
keys-line c A2(6) D3(9) G3(5) C4(1) | d B2(6) E3(9) A3(5) D4(1) | f D3(6) G3(9) C4(5) F4(1)
hx-drums-five rock hat=0,2,4,6,8,10,12,14 snare=4,12 kick=0,8
hx-drums-five skank hat=0,2,4,6,8,10,12,14 snare=2,6,10,14 kick=0,4,8,12
hx-drums-five dbeat open=0,2,4,6,8,10,12,14 snare=4,12 kick=0,6,10
hx-drums-five blast ride=0,2,4,6,8,10,12,14 snare=1,3,5,7,9,11,13,15 kick=0,2,4,6,8,10,12,14
hx-drums-five half hat=0,4,8,12 snare=8 kick=0,3,6,10
n02-triangle g G2(1) C3(4) D3(5) | a A2(1) D3(4) E3(5) | bb B♭2(1) E♭3(4) F3(5)
n03-blue-door straight C4(♭3) D4(4) E4(5) G4(♭7) A4(1) | blue C4(♭3) D4(4) D♯4(♯4) E4(5) G4(♭7) A4(1)
n06-inside c G3(5) C4(1) E4(3) | a C4(1) E4(3) G4(5) | e E4(3) G4(5) C5(1) | d G4(5) C5(1) E5(3)
n06-loop c C4(1) E4(3) G4(5) | f C4(5) F4(1) A4(3) | g B3(3) D4(5) G4(1) | f2 C4(5) F4(1) A4(3)
n08-map g G2(1) A2(2) B2(3) C3(4) D3(5) E3(6) | a A2(1) B2(2) C♯3(3) D3(4) E3(5) F♯3(6) | c C3(1) D3(2) E3(3) F2(4) G2(5) A2(6)
n09-barre full G2(1) D3(5) F3(♭7) B3(3) D4(5) G4(1) | shell G2(1) F3(♭7) B3(3)
n09-six maj7 G2(1) F♯3(7) B3(3) | dom7 G2(1) F3(♭7) B3(3) | m7 G2(1) F3(♭7) B♭3(♭3)
n09-five maj7 C3(1) E3(3) B3(7) | dom7 C3(1) E3(3) B♭3(♭7) | m7 C3(1) E♭3(♭3) B♭3(♭7)
n10-trip ii D3(1) F3(♭3) C4(♭7) | v G2(1) F3(♭7) B3(3) | i C3(1) E3(3) B3(7)
n10-guide ii F3(♭3) C4(♭7) | v F3(♭7) B3(3) | i E3(3) B3(7)
n11-one-note key 0,2,4,5,7,9,11 e7 0,2,4,5,8,9,11 fm 0,2,4,5,7,8,11 bb 0,2,4,5,7,9,10
n12-position box A2(1) C3(♭3) D3(4) E3(5) G3(♭7) A3(1) C4(♭3) D4(4) E4(5) G4(♭7) A4(1) C5(♭3) | natural A2(1) B2(2) C3(♭3) D3(4) E3(5) F3(♭6) G3(♭7) A3(1) B3(2) C4(♭3) D4(4) E4(5) F4(♭6) G4(♭7) A4(1) B4(2) C5(♭3) | over-e7 A2(1) B2(2) C3(♭3) D3(4) E3(5) F3(♭6) G♯3(7) A3(1) B3(2) C4(♭3) D4(4) E4(5) F4(♭6) G♯4(7) A4(1) B4(2) C5(♭3)
n13-grid all hat=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15 rim=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15
n13-grid six hat=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15 rim=0,3,6,9,10,12
n13-grid gallop hat=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15 rim=0,2,3,4,6,7,8,10,11,12,14,15
n14-shapes m21 F4(4) A4(6) | n21 E4(3) G4(5) | m32 C4(1) E4(3) | n32 D4(2) F4(4)
n14-flip third A3(6) C4(1) | sixth C4(1) A4(6)
n14-box f5 A2(1) D3(4) G3(♭7) C4(♭3) E4(5) A4(1) | f7 E3(5) A3(1) D4(4) | f8 G4(♭7) C5(♭3)
n15-box am A2(1) C3(♭3) E3(5) A3(1) C4(♭3) E4(5) A4(1) C5(♭3) | dm A2(5) D3(1) F3(♭3) A3(5) D4(1) F4(♭3) A4(5) | e B2(5) E3(1) G♯3(3) B3(5) E4(1) G♯4(3) B4(5)
n15-moves am A3(1) C4(♭3) E4(5) A4(1) | dm A3(5) D4(1) F4(♭3) A4(5) | e G♯3(3) B3(5) E4(1) G♯4(3) | am2 A3(1) C4(♭3) E4(5) A4(1)
n16-thirds am C4(♭3) | dm F4(♭3) | e G♯3(3) | home A3(1)
n18-top e G3(5) C4(1) E4(3) | g C4(1) E4(3) G4(5) | gg B3(3) D4(5) G4(1)
Grips 54 Am=x.0.2.2.1.0 AEC | G=3.2.0.0.0.3 GBD | F=1.3.3.2.1.1 FCA | Cm=x.3.5.5.4.3 CGE♭ | Am=5.7.7.5.5.5 AEC | Dm=x.5.7.7.6.5 DAF | Am=x.x.x.5.5.5 CEA | F=x.x.x.5.6.5 CFA | Dm=x.x.x.7.6.5 DFA | G=x.x.x.7.8.7 DGB | F=1.3.3.2.1.1 FCA | Fm=1.3.3.1.1.1 FCA♭ | F#m=2.4.4.2.2.2 F♯C♯A | Bbm=6.8.8.6.6.6 B♭FD♭ | C#m=9.11.11.9.9.9 C♯G♯E | Am=5.7.7.5.5.5 AEC | G=3.5.5.4.3.3 GDB | C=x.3.5.5.5.3 CGE | Cm=x.3.5.5.4.3 CGE♭ | Bm=x.2.4.4.3.2 BF♯D | D=x.5.7.7.7.5 DAF♯ | A=5.7.7.6.5.5 AEC♯ | C=x.3.2.0.1.0 CEG | C=8.7.5.5.5.8 CEG | C=8.10.10.9.8.8 CGE | C=x.x.10.12.13.12 CGE | D=x.5.4.2.3.2 DF♯A | C=x.x.x.5.5.3 CEG | G=x.x.x.4.3.3 BDG | D=x.x.x.7.7.5 DF♯A | Bm=7.9.9.7.7.7 BF♯D | Em=x.7.9.9.8.7 EBG | Gmaj7=3.x.4.4.x.x GF♯B | G7=3.x.3.4.x.x GFB | Cmaj7=x.3.2.4.x.x CEB | Cm7=x.3.1.3.x.x CE♭B♭ | Am7=5.x.5.5.x.x AGC | D7=x.5.4.5.x.x DF♯C | Bm7=7.x.7.7.x.x BAD | Em7=x.7.5.7.x.x EGD | Dm7=x.5.3.5.x.x DFC | Gm7=3.x.3.3.x.x GFB♭ | C7=x.3.2.3.x.x CEB♭ | Fmaj7=1.x.2.2.x.x FEA | Dm=x.5.7.7.6.5 DAF | E=x.7.9.9.9.7 EBG♯ | Gm=3.5.5.3.3.3 GDB♭ | E9=x.7.6.7.7.x EG♯DF♯ | E5=0.2.2.x.x.x EB | C5=x.3.5.5.x.x CG | D5=x.5.7.7.x.x DA | C=x.x.x.0.1.0 GCE | G=x.x.5.4.3.x GBD | C=x.x.2.0.1.x EGC
interleaved-20 4+5+5+6 20
fretscience-4drills 4+4+4+4 16
cappelletto-12day 3+4+4+4 15
aug-ear-modes 4+4+3+4 15
triad-changes-15 4+4+3+4 15
spaced-review-15 4+4+3+4 15
FS01 shuffle Constraint: Key of G · Single string end-to-end · Call-and-answer: 2 bars play, 2 bars silent
FS01 click [ 2, 4 ] [ 'on', 'on', 'off', 'off', 'on' ]
FS02 0..22 {"A2":2,"A3":4,"A4":4,"A5":2}
FS02 0..22 {"D3":3,"D4":5,"D5":3,"D6":1}
FS02 0..22 {"G2":1,"G3":4,"G4":5,"G5":2}
FS02 long V, A 12 A7 A7 A7 A7 D7 D7 A7 A7 E7 E7 A7 E7
FS02 reply [ 'F♯3', 'F♯4' ]
FS03 modes verified 7 [ '0,0,0,0,1', '0,0,0,1,0' ]
FS04 gaps 9 1,2,4,6,8,9,11 2/12..15 B4 C5 C♯5 D5
fs04-ear 64,66 65,64 64,65 66,64
fs06-ear 61,64,69,62,64,69 61,64,69,60,64,69 60,64,69,60,63,69 60,64,69,59,64,69
FS05 changes 0,1,0 | 2,0,0 | 0,0,2 | 0,2,0 | 2,0,0 | 0,0,1
FS06 changes 0,-1,0 | 0,0,-1 | 0,-1,0
A A C♯ E shell rows 0
A6 A C♯ E F♯ shell rows 7
Aadd9 A C♯ E B shell rows 0
Am A C E shell rows 0
Am6 A C E F♯ shell rows 6
Bmaj7 B D♯ F♯ A♯ shell rows 7
B7 B D♯ F♯ A shell rows 7
Bm7 B D F♯ A shell rows 7
Bm6 B D F♯ G♯ shell rows 5
E E G♯ B shell rows 0
E7 E G♯ B D shell rows 7
E9 E G♯ B D F♯ shell rows 0
G7 G B D F shell rows 7
Gm7 G B♭ D F shell rows 7
Gm7b5 G B♭ D♭ F shell rows 0
Gdim7 G B♭ D♭ F♭ shell rows 0
HLS-KEYS string 3 0=G3 2=A3 3=B♭3 4=B3 5=C4 7=D4 9=E4 10=F4 12=G4
HX hardcore mid/high match K+S
N01 Am to G semitones -2,-2,-2,-1,-2,-2
N01 > B08 Then lift your index
N02 open Am 5/0 4/2 3/2 2/1 1/0
N04/05 5 G A 2 to 5 roots 6/5 3/2 1/5 minor only - major only -
N04/05 1 E G 5 to 8 roots 6/5 4/7 1/5 minor only - major only -
N04/05 2 D E 7 to 10 roots 4/7 2/10 minor only - major only -
N04/05 3 C D 9 to 13 roots 5/12 2/10 minor only 3/9 major only 4/14
N04/05 4 A C 12 to 15 roots 5/12 3/14 minor only - major only -
N03 string 3 3/5 3/7 3/7 3/9
N05 c 5/3 4/2 3/0 2/1 1/0
N05 a 5/3 4/5 3/5 2/5 1/3
N05 g 4/5 3/5 2/5 1/8
N05 e 6/8 5/10 4/10 3/9 2/8 1/8
N05 d 4/10 3/12 2/13 1/12
N06 0, 1, 0 55 60 64
N06 5, 5, 3 60 64 67
N06 9, 8, 8 64 67 72
N06 12, 13, 12 67 72 76
N06 other order G3 E4 C5 to D 2,2,2 -3,-2,-1
N07 scale 15 43 67
N08 G 1 root at once
N08 A 1 root at once
N08 C 1 root at once
N08 E33 triad rows 12 G to A all +2
n09-shells beat 1 and 2&, bass 45 45 50 50 45 45 50 50
n10-251 beat 1 and 2&, bass 50 43 48 48 50 43 48 48
N09 band Am7 D7 Am7 D7
N10 changes -7,0,-1 | 5,-1,0
N11 key outside 0..3 - last two events 4=57 4.5=55
N11 e7 outside 0..3 6/4 1/4 last two events 4=56 4.5=45,52,57,60,64
N11 fm outside 0..3 6/4 last two events 3=56 4.5=48,52,55,60,64
N11 bb outside 0..3 - last two events 3=58 4.5=53,57,60,65
N12 additions 6/7 5/8 3/4 2/6 1/7
N13 all 2 bars 16 strokes/bar, directions match
N13 funk 4 bars 6 strokes/bar, directions match
N13 gallop 2 bars 12 strokes/bar, directions match
N14 thirds 4,3,3,4,4,3,3 inversion 3,9
N15 fourth bar attacks 1 8 moves 0,2,1,0 | -1,-3,-1,-1 | 1,1,0,1 from D4 to B3 or E4 -3 2
N16 thirds 45+60 50+65 52+56 45+57
N16 line 45+60 50+65 52+56 45+57
N16 last bed and target [ 'A2', 'E3' ] [ 'A3' ]
N17 iv IV 2 Dm D Am+D relative to A 0,3,5,7,9 Sailor C sharp count 1
N18 bass top matches B01 and N07+5 15 onsets
N18 C3 starts 12.00 ends 15.60 G starts 14
N18 arr top matches B01 and N07+5 15 onsets
N18 arr offsets 0,6,10 55+60+64 55+60+64 55+59+62
A♭ N01 f-fm 3/1
A♭ N01 slide 3/1
A♭ N08 a 2/9
A♭ N11 e7 3/1
A♭ N11 fm 3/1
A♭ N12 chords 2/9
A♭ N12 raised 2/9 4/6
A♭ N13 all 4/6
A♭ N13 funk 4/6
A♭ N15 through 4/6 1/4
A♭ N16 thirds 4/6
A♭ N16 line 4/6
A♭ N17 g 4/6
N04 neck 60 positions A1 G2 E5 D7 C9 A12 G14 E17 D19
FS01 E shape roots 6/5 4/7 1/5
FS02 C minor 5/8=F3 5/10=G3 4/8=B♭3 4/10=C4 3/8=E♭4 3/10=F4
FS02 C minor 2/8=G4 2/11=B♭4 1/8=C5 1/11=E♭5
N11 figure plain C Am F G
N11 figure e7 C E7 Am F
N11 figure fm C F Fm C
N11 figure b7 C Bb F C
N06 first offbeat per bar 60,64,67 60,65,69 62,67,71 64,67,72
N13 first beat inter-onset gaps and note lengths 0.50/0.20 0.25/0.20 0.25/0.20
N10 c 50,53,60 43,53,59 48,52,59 48,52,59
N10 g 45,55,60 50,54,60 43,54,59 43,54,59
N14 pairs 3+2 2+1 4+3 5+4 6+5
N14 sixths [ 9, 8 ]
N02 x20432 B2 D3 B3 D4 F♯4
N17 counterexample true true
FS05 grip 787 D4 G4 B4 shifted +2 E4 A4 C♯5
FS06 F to Fm 60,65,69 60,65,68
N01, N08 last starting frets 20 18 16
N16 beds A2+E3 D3+A3 E2+B2 A2+E3
N16 lead-in 56 45,57
N17 degree 6 and 7 shifts 0,1,0,0 0,-1,0,0
N18 melody strings 1,2
spell B7 B D♯ F♯ A
spell F#7 F♯ A♯ C♯ E
spell A7 A C♯ E G
spell D7 D F♯ A C
spell A9 A C♯ E G B
spell D D F♯ A
spell Dm D F A
spell A+ A C♯ E♯
spell Adim A C E♭
spell Bsus4 B E F♯
spell Bdim B D F
N11 different starting progressions, card vs figure C Em Am F vs C, Am, F, G
N11 bar 2, figure vs card pitch classes [ 0, 4, 9 ] [ 11, 4, 7 ]
N09 G7 drop 2 string sets 4-3-2-1 5-4-3-2 6-5-4-3
FS06 F sharp harmonic minor III 9,1,5 A+ 1,5,9
Checks completed.
```

</details>
