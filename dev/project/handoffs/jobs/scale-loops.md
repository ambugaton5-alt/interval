# Scale loops · job 10

Checked `one-neck` at `62baca181ae47002979bbd3fd6595878c044787f` on `codex/scale-loops`. Only the [Node checker](../../../render/face/tools/loops-check.mjs) and this report are new.

**The clearest error is in Plain jazz blues.** Bar 9 contradicts the line under it. The other repeatable naming faults are also in blues. All 12 seven-note scales passed the chord-tone check. A loop can pass that check and still point strongly to another key.

| What was counted | First menus | All menus including the first |
|---|---:|---:|
| Offers in the four requested lengths | 32,160 | 774,397 |
| Additional twelve-bar blues offers | 708 | 16,992 |
| All offers | 32,868 | 791,389 |
| Bars | 168,288 | 4,049,140 |
| Distinct loops by key, scale and exact bars | 6,416 | 20,139 |
| Home supported by the chords | 28,836 | 686,922 |
| Direct cadence to a competing home | 1,163 | 28,533 |
| Not sure about home | 2,869 | 75,934 |
| Distinct loops with a competing cadence | 282 | 886 |

The three home rows divide the offers exactly. Other findings overlap. In C alone the first menus give **2,142 distinct loops**, close to the estimate in the job. F♯ gives 2,147 and B♭ gives 2,127. Each repeated offer is counted where it occurs, including repeats under different styles and settings.

## Findings in order of harm

1. **“Every chord is a seventh” is false on 1,062 Plain jazz changes.** Pick blues, Plain, Twelve bars, Jazz changes. In C the last five bars are A7 Dm G7 C7 G7. Dm is D F A. The seventh would be C. The same bar reads A♭m in F♯ and Cm in B♭. None has a seventh. That is 59 styles × 6 turns × 3 keys. [over.js, lines 25–30](../../../render/face/over.js#L25-L30) uses the same line while Plain removes the seventh from the ii. The VI–ii–V movement itself is there. The style default has the seventh.
2. **The blues degree names can send the player to the wrong letter.** On 531 first offers and 12,744 across all settings the spelling, small Roman label and related note names clash with the stated function. These are the same affected offers. The pitches are enharmonic. The generator names each chord root separately at [over.js, line 30](../../../render/face/over.js#L30), then the page numbers that spelling at [line 69](../../../render/face/over.js#L69).
   - F♯ blues has 9,912 such offers. Counting F♯ G♯ A♯ B C♯ gives **C♯ as V**. D♭7 is labelled ♭♭VI7. Its D♭ F A♭ C♭ are C♯ E♯ G♯ B in this key. The jazz turnaround E♭7 A♭m7 D♭7 F♯7 reads ♭♭VII7 ♭♭iii7 ♭♭VI7 I7 where the line says VI, ii, V. D♯7 G♯m7 C♯7 F♯7 gives those degrees. The same root issue survives ninths and the Plain ii.
   - C and B♭ minor blues each have 1,416. Bar 9 of the minor twelve should be ♭VI7 descending a semitone to V7, as the line says. In C, G♯7 labelled ♯V7 should read A♭7 before G7. In B♭, F♯7 labelled ♯V7 should read G♭7 before F7.
3. **A different tonic gets a direct resolution in 886 distinct loops.** These chords establish a local pull. The whole performance may still emphasise the original home. The [cadence table](#competing-cadences) gives the chord pair, target and leading tone. The [loop index](#all-loops-with-a-competing-cadence) connects every affected sequence to its reason. Three examples outside the top twenty show why the distinction matters.
   - **B♭ Dorian, 3 offers.** B♭m7 B♭m7 E♭7 A♭maj7 gives ii–V7–I in A♭. G in E♭7 rises to A♭. Thrash, Sevenths, turn 5, Three or four, choice 4 does this. Choice 1, B♭m7 D♭maj7 E♭7 B♭m7, gives the same G and returns to B♭m7. The two other occurrences are Afrobeat on turn 4.
   - **Locrian, 7,860 offers.** In C, metal, Cdim G♭ Cdim D♭ takes C E♭ G♭ to D♭ F A♭. The last two chords are vii°–I of D♭. The Cm7♭5 pedal option holds C and avoids that resolution. Its diminished fifth still makes stability a listening question.
   - **Phrygian dominant, 533 offers.** C7♭9 C7♭9 Fm(maj7) D♭maj7 hands E to F, V7–i of F harmonic minor. The same neo-soul menu offers C7♭9 C7♭9 D♭maj7 B♭m9. The other groups are **Lydian dominant** (9,050) and **Mixolydian ♭6** (11,087), both pointing to the parent melodic minor. All these targets share the pitch collection.
4. **Every pentatonic offer uses notes beyond its five.** Across all menus, 51,450 major and 53,286 minor pentatonic offers do so. All those chord tones fit the corresponding major or natural minor scale. In every case the line points to at least one note from that larger collection. “Cmaj7 holds B” is true. C D E G A has no B. “A♭ stands on the flat sixth” is also true in C, but C E♭ F G B♭ has no A♭. Both lines describe backing chords. Neither note belongs to its selected five. Likewise 55,224 of 59,472 blues offers leave the literal six. C7 adds E against C E♭ F G♭ G B♭. A held Cm7 stays inside it. [over.js, lines 5–9](../../../render/face/over.js#L5-L9) documents the short-scale design. The counts describe the harmony and imply no request to change it.
5. **No other false named interval, chord membership or bar claim surfaced.** Every offer has an explanation. The check covers the printed chord, named notes, degree, direction and stated distance, plus the blues bar and change claims. Song-count scope and listening language are separate below.

## Reading the twenty worst cases

A row represents one scale and sequence of relative roots, third types and pedals. Transpositions, repeats across styles and different extensions of that pattern share a row. The most severe example with an available alternative wins. The scoring in `score()` gives 100 for a false explanation, 80 for leaving the seven-note basis, 40 for a root or numeral fault, 20 for a competing cadence plus 2 per arrival and 1 for dominant seventh harmony, 5 for note spelling and 3 for a missing augmented fifth. Ties follow scan order. The score sets a review priority. Musical quality was outside the check.

Each right-hand choice actually occurs in the same scale, key and style. It avoids the ranked problems, has a stable home by the rule below and avoids an opening-only song count. The selection favours the same length, setting and turn. In F♯ blues the minor twelve keeps a correctly named C♯ dominant. In the modal cases the alternative removes the displayed competing cadence. A shorter loop or simpler chord display can still be a trade-off.

Read each location as **setting / turn / length / choice**. Both turn and choice start at 1. `style` is As the style has it, `plain` is Plain, `7` is Sevenths, `9` is Ninths and beyond. `one`, `two`, `more`, `song`, `blues` mean Stay on one, Two chords, Three or four, Eight bars and Twelve bars. Style and scale IDs match the source. Each space between symbols separates bars. In the tables `b` means flat, `#` sharp and `+` augmented.

## Twenty cases

| # | Home and style | Choice and bars | Evidence | Better choice and bars |
|---|---|---|---|---|
| 1 | F# blues · lowriff | plain/1/blues/4 · F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm Db7 F#7 Db7 | no seventh in Abm / Eb7 bbVII7 → VI7 / Abm bbiii → ii / Db7 bbVI7 → V7 | plain/1/blues/3 · F#m F#m F#m F#m Bm Bm F#m F#m D7 C#7 F#m C#7 |
| 2 | C blues · lowriff | style/1/blues/3 · Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 | G#7 #V7 → bVI7 | style/1/blues/1 · C7 F7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7 |
| 3 | F# blues · lowriff | style/1/blues/1 · F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 4 | F# blues · lowriff | style/1/blues/2 · F#7 F#7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 F#7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 5 | F# blues · lowriff | style/1/more/1 · F#7 B7 Db7 B7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 6 | F# blues · lowriff | style/1/more/2 · F#7 F#7 B7 Db7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 7 | F# blues · lowriff | style/1/song/1 · F#7 Db7 B7 B7 F#7 Db7 F#7 Db7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 8 | F# blues · lowriff | style/1/song/2 · F#7 F#7 B7 B7 F#7 Db7 F#7 F#7 | Db7 bbVI7 → V7 | style/1/blues/3 · F#m7 F#m7 F#m7 F#m7 Bm7 Bm7 F#m7 F#m7 D7 C#7 F#m7 C#7 |
| 9 | C lydianDominant · lowriff | 7/1/song/3 · C7 D7 Bbmaj7#5 C7 D7 Gm(maj7) C7 D7 | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | style/2/song/3 · C7 Bb+ D C7 D C7 Gm D |
| 10 | C lydianDominant · lowriff | 7/3/song/3 · C7 Bbmaj7#5 D7 C7 D7 Gm(maj7) C7 D7 | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | style/2/song/3 · C7 Bb+ D C7 D C7 Gm D |
| 11 | C lydianDominant · gallop | 7/2/song/2 · C7 Bbmaj7#5 D7 C7 Gm(maj7) C7 D7 Gm(maj7) | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | 7/2/one/1 · C9#11 C9#11 C9#11 C9#11 |
| 12 | C lydianDominant · gallop | 7/6/more/4 · C7 D7 Gm(maj7) Bbmaj7#5 | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | 7/6/more/3 · C7 C7 Am7 D7 |
| 13 | C lydianDominant · thall | 7/2/more/4 · C7 Bbmaj7#5 D7 Gm(maj7) | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | 7/2/more/1 · C7 Gm(maj7) D7 C7 |
| 14 | C lydianDominant · soul68 | style/5/song/2 · C7 D7 Bbmaj7#5 C7 Gm(maj7) C7 D7 Gm(maj7) | Bbmaj7#5 bVIImaj7 omits #5 / D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | plain/3/song/3 · C7 D Bb+ C7 D C7 Gm D |
| 15 | C lydianDominant · neosoul | style/3/song/1 · C9 Gm(maj7) C9 D9 Bbmaj7#5 D9 Gm(maj7) D9 | Bbmaj7#5 bVIImaj7 omits #5 / D9 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | plain/6/song/2 · C7 Bb+ D C7 D Am C7 D |
| 16 | C mixolydianFlat6 · rock | 7/4/song/2 · C7 Fm(maj7) Bb7 C7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | Abmaj7#5 bVImaj7 omits #5 / C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 7/4/two/1 · C7 C7 Bb7 Bb7 |
| 17 | C mixolydianFlat6 · rock | 7/6/song/2 · C7 Fm(maj7) Bb7 C7 Gm7 Bb7 Abmaj7#5 Bb7 | Abmaj7#5 bVImaj7 omits #5 / C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 7/6/two/1 · C7 C7 Bb7 Bb7 |
| 18 | C mixolydianFlat6 · indie | 7/3/song/2 · C7 Fm(maj7) Bb7 Gm7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | Abmaj7#5 bVImaj7 omits #5 / C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | style/4/song/3 · C Ddim C Bb Bb Fm C Bb |
| 19 | C mixolydianFlat6 · math58 | 7/3/song/3 · C7 Fm(maj7) Bb7 Gm7 Abmaj7#5 Bb7 C7 Bb7 | Abmaj7#5 bVImaj7 omits #5 / C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 7/3/two/1 · C7 C7 Bb7 Bb7 |
| 20 | C mixolydianFlat6 · math58 | 7/5/song/2 · C7 Fm(maj7) Bb7 Gm7 Bb7 C7 Abmaj7#5 Bb7 | Abmaj7#5 bVImaj7 omits #5 / C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 7/5/two/1 · C7 C7 Bb7 Bb7 |

## Not sure

- **How much of the loop the song count describes.** Of 568,304 offers with a number, 414,586 match the full reduced root sequence and 153,718 match only its opening four bars. No unmatched number remained. For C major, rock, Eight bars, choice 1, the page gives C F G G / Am F G F and “752 classic rock songs use it.” The opening reduces to 1 4 5 and the rock count for that is 752. The full path 1 4 5 6 4 5 4 has no entry. The longest stored path has four steps. The number supports the opening. Whether the player reads “it” as all eight bars is unclear. Even a full match establishes a degree pattern only. Raw song data, voicings and rhythms were not independently verified.
- **75,934 uncertain homes.** An opening away from the tonic, a suspended or diminished home without a stable tonic triad, or a rival with weight but no direct leading-tone resolution all qualify. On first menus the respective counts are 45, 2,262 and 1,154 with overlap. A Locrian pedal can make a strong centre despite its fifth. A minor v–i, plagal move or equal share of bars can suggest a second centre. The check leaves such borderline evidence open. No listener test was run.
- **23,364 lines with a listening or naming question.** On 12,744 the line says only the flat fifth rubs. The minor chord quality checks out. Even over Cm7, F and G♭ are both outside the chord, so set membership alone cannot isolate one “rub.” On 10,620 the symbols include ninths where the line calls the chords sevenths. A dominant ninth contains a minor seventh. The shorthand is debatable. Colour words such as “bright” and “settling” throughout the app are outside the factual test.
- **Short labels.** On 30,754 offers the small Roman label drops the augmented fifth. In C harmonic minor, E♭maj7♯5 has E♭ G B D. Reading ♭IIImaj7 literally gives B♭ in place of B. The full chord name remains correct. On 85,257 offers at least one neck chord omits a tone of the full symbol. The [neck fallback](../../../render/face/over.js#L64-L69) explicitly allows this. For example, C9♯11 becomes C7, omitting D and F♯ as chord tones. The scale overlay can still contain both. Whether to keep the abbreviations is a display decision. A consistent whole-key respelling is also defensible. D♯7 strictly requires F𝄪, so a player might prefer a chart in G♭ throughout.
- **Stay on one.** 70,452 offers have more than one upper root. Every one keeps a single bass pitch, as in Cmaj7 Cmaj7 G/C G/C. “One” can refer to the pedal. The other length labels passed their literal tests.

For individual cases run `node dev/render/face/tools/loops-check.mjs --all --unsure`. Each JSON line identifies the key, scale, style, setting, turn, heading and choice and includes the evidence. `--all --pulls` gives every occurrence of the indexed cadences with bar numbers. `--all --jsonl` gives the full ledger including every outside tone and every line. Omit `--all` for just the first menus. These commands stream to stdout and need no extra file.

## How I checked

- **Coverage.** The [Node loader used by scale.cjs](../../../render/face/tools/scale.cjs#L5-L9) opens `over`, `changes`, `forms` and `view-chords`. I enumerated [the actual offers](../../../render/face/over.js#L31-L38) in C, F♯ and B♭. The first menus cover 3 × 15 × 59 × 4 = 10,620 cells plus 177 blues cells. [The page](../../../render/face/track.js#L32-L37) cycles four chord settings and six turns. All 259,128 cells were nonempty. The checker verifies their order, bar count and one chord per bar. Duplicate charts reuse their analysis, and different explanations for the same chart get checked separately.
- **Independence.** The page loads its normal dependencies. The checker takes no expected scales, note names, degrees, explanations or tonal rankings from `modes.mjs`. `scales` and `formula` give explicit degree patterns. For each note, the degree chooses a letter, the semitone offset chooses a pitch class, and their difference gives the accidental. This handles double accidentals, slash bass, suspensions, extensions and altered fifths. For 13 the test includes 9 and 13 and omits the optional natural 11. It keeps all named alterations. It compares written symbols, numerals, scale degrees, the neck chord tones and the notes from `changes.fits`. Whole-key equivalents such as G♭ Lydian for F♯ and A♯ Locrian for B♭ count under the input pitch. Changing a single letter within that key is checked separately.
- **Membership.** The first test uses the literal selected pitch classes, including the slash bass. The second allows the major or natural minor parent for the two pentatonics. Both tests are reported. Blues uses its own six notes in the first test and functional roots I, ii, IV, V, ♭VI and VI for spelling. There is no assumption that all blues chords fit a single seven-note parent.
- **Words.** I checked the two fields joined by [track.js, line 32](../../../render/face/track.js#L32), including the chord cited, its tones, the degree relative to home and concrete blues changes. For counts I derived root degrees from the bars, collapsed held roots, removed a repeated terminal home and reduced exact repeats. I compared the whole and opening paths with the genre or overall count in [roads.mjs](../../../src/ensemble/roads.mjs), the local aggregate described by [mine-roads.mjs](../../../ensemble/mine-roads.mjs#L35-L46). This lookup plays no part in the harmony test.
- **Tonal home.** I rotated the independently built collection and looked for another major, natural minor, harmonic minor or ascending melodic minor tonic. The pentatonics use their backing parent. The altered modes lead to their parent minor, a different relationship from ordinary relative major/minor. Blues has no exact such rotation. A pull requires adjacent root-position chords, including across the repeat, with a major dominant or leading-tone diminished chord resolving to the other tonic with its third and perfect fifth. V7 includes ninths with the same dominant function. The reason records the available semitone motion, with no claim about the performed voice leading. A fixed tonic bass prevents a competing root-position cadence. Without a pull, I require an opening tonic root or bass and a root-position tonic with major or minor third and perfect fifth for a supported home. A rival with more stable bars, or an equal count and final arrival from its fourth, fifth or flat seventh, is flagged for review when approached from a different root in the bass. This conservative rule can miss weaker movements.
- **Table key.** `distinct` counts exact bars per input key and scale. `progressions` drops scale within key and `labels` adds the full explanation to each distinct loop. `outside` counts offers and `outsideBars` counts bars. `beyond` checks the seven-note basis except blues. `spelling`, `numbers`, `notes` cover root or bass spelling, Roman labels and note names. `badLine` counts contradictions, `parentLine` names a pentatonic parent note absent from the five, and `opening` marks song counts supported only by the first half. `shape` is a literal length or root-count mismatch and `pedal` the subset with fixed bass. Setting IDs null, 0, 1, 2 are style, plain, sevenths, ninths and beyond. In Printed details the same offer can have multiple issues. Each particular issue counts once per offer.

## What I did not check

No browser, installs, audio, performance, arrangement, fingering, timing, player data, edited tracks or later key/style changes. The three requested test tonics cover a natural, a sharp and a flat key. Other keys, the underlying song collection and subjective preferences remain untested. No app files changed, no merge and no deployment.

## First menus

| Key | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | 10949 | 56068 | 2228 | 9900 | 59 | 59 | 0 | 1461 | 2147 | 9606 | 386 | 957 |
| Fs | 10957 | 56100 | 2227 | 9909 | 413 | 413 | 0 | 1460 | 2167 | 9611 | 389 | 957 |
| Bb | 10962 | 56120 | 2229 | 9916 | 59 | 59 | 0 | 1462 | 2164 | 9619 | 388 | 955 |

| Scale | distinct | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| major | 532 | 2129 | 10640 | 0 | 0 | 0 | 0 | 0 | 0 | 522 | 2051 | 0 | 78 |
| minor | 477 | 2254 | 11140 | 0 | 0 | 0 | 0 | 0 | 0 | 522 | 2227 | 0 | 27 |
| dorian | 448 | 2254 | 11140 | 0 | 0 | 0 | 0 | 0 | 0 | 531 | 2197 | 0 | 57 |
| phrygian | 571 | 2299 | 11320 | 0 | 0 | 0 | 0 | 0 | 0 | 531 | 1606 | 0 | 693 |
| lydian | 452 | 2197 | 10912 | 0 | 0 | 0 | 0 | 0 | 0 | 531 | 2124 | 0 | 73 |
| mixolydian | 399 | 2301 | 11328 | 0 | 0 | 0 | 0 | 0 | 0 | 531 | 2216 | 0 | 85 |
| locrian | 503 | 1971 | 10008 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 325 | 1646 |
| harmonicMinor | 330 | 2057 | 10352 | 0 | 0 | 0 | 0 | 0 | 0 | 528 | 2046 | 0 | 11 |
| melodicMinor | 451 | 2233 | 11056 | 0 | 0 | 0 | 0 | 0 | 0 | 468 | 2233 | 0 | 0 |
| phrygianDominant | 495 | 2295 | 11304 | 0 | 0 | 0 | 0 | 0 | 0 | 402 | 2270 | 25 | 0 |
| lydianDominant | 317 | 2067 | 10392 | 0 | 0 | 0 | 0 | 0 | 0 | 420 | 1657 | 350 | 60 |
| mixolydianFlat6 | 390 | 1950 | 9924 | 0 | 0 | 0 | 0 | 0 | 0 | 448 | 1453 | 463 | 34 |
| majorPentatonic | 532 | 2129 | 10640 | 2129 | 8141 | 0 | 0 | 0 | 2129 | 522 | 2051 | 0 | 78 |
| minorPentatonic | 477 | 2254 | 11140 | 2254 | 7247 | 0 | 0 | 0 | 2254 | 522 | 2227 | 0 | 27 |
| blues | 42 | 2478 | 16992 | 2301 | 14337 | 531 | 531 | 0 | 0 | 0 | 2478 | 0 | 0 |

| Length | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| one | 5193 | 20772 | 885 | 2928 | 0 | 0 | 0 | 708 | 0 | 4485 | 0 | 708 |
| two | 9203 | 36812 | 1941 | 5262 | 0 | 0 | 0 | 1410 | 0 | 8316 | 353 | 534 |
| more | 9976 | 39904 | 1734 | 4995 | 118 | 118 | 0 | 1203 | 0 | 8740 | 377 | 859 |
| song | 7788 | 62304 | 1416 | 9283 | 118 | 118 | 0 | 1062 | 6478 | 6587 | 433 | 768 |
| blues | 708 | 8496 | 708 | 7257 | 295 | 295 | 0 | 0 | 0 | 708 | 0 | 0 |

| Setting | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| null | 32868 | 168288 | 6684 | 29725 | 531 | 531 | 0 | 4383 | 6478 | 28836 | 1163 | 2869 |

## All menus

| Key | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | 263889 | 1350084 | 53363 | 249625 | 1416 | 1416 | 354 | 34955 | 51182 | 229003 | 9566 | 25320 |
| Fs | 263690 | 1349288 | 53265 | 249347 | 9912 | 9912 | 354 | 34857 | 51299 | 228897 | 9567 | 25226 |
| Bb | 263810 | 1349768 | 53332 | 249451 | 1416 | 1416 | 354 | 34924 | 51237 | 229022 | 9400 | 25388 |

| Scale | distinct | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| major | 1937 | 51450 | 256776 | 0 | 0 | 0 | 0 | 0 | 0 | 12532 | 49734 | 0 | 1716 |
| minor | 1532 | 53286 | 264120 | 0 | 0 | 0 | 0 | 0 | 0 | 12528 | 52610 | 0 | 676 |
| dorian | 1212 | 53013 | 263028 | 0 | 0 | 0 | 0 | 0 | 0 | 12744 | 51823 | 3 | 1187 |
| phrygian | 2098 | 55167 | 271644 | 0 | 0 | 0 | 0 | 0 | 0 | 12744 | 32015 | 0 | 23152 |
| lydian | 1405 | 51297 | 256164 | 0 | 0 | 0 | 0 | 0 | 0 | 12718 | 49422 | 0 | 1875 |
| mixolydian | 1101 | 55224 | 271872 | 0 | 0 | 0 | 0 | 0 | 0 | 12720 | 53188 | 0 | 2036 |
| locrian | 1927 | 47213 | 239828 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7860 | 39353 |
| harmonicMinor | 872 | 50312 | 252224 | 0 | 0 | 0 | 0 | 0 | 0 | 12646 | 50028 | 0 | 284 |
| melodicMinor | 1162 | 53760 | 266016 | 0 | 0 | 0 | 0 | 0 | 0 | 10950 | 53760 | 0 | 0 |
| phrygianDominant | 1675 | 55080 | 271296 | 0 | 0 | 0 | 0 | 0 | 0 | 8922 | 54541 | 533 | 6 |
| lydianDominant | 593 | 51669 | 257652 | 0 | 0 | 0 | 0 | 0 | 0 | 9392 | 40135 | 9050 | 2484 |
| mixolydianFlat6 | 1066 | 49710 | 249816 | 0 | 0 | 0 | 0 | 0 | 0 | 10762 | 37850 | 11087 | 773 |
| majorPentatonic | 1937 | 51450 | 256776 | 51450 | 215628 | 0 | 0 | 0 | 51450 | 12532 | 49734 | 0 | 1716 |
| minorPentatonic | 1532 | 53286 | 264120 | 53286 | 188707 | 0 | 0 | 0 | 53286 | 12528 | 52610 | 0 | 676 |
| blues | 90 | 59472 | 407808 | 55224 | 344088 | 12744 | 12744 | 1062 | 0 | 0 | 59472 | 0 | 0 |

| Length | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| one | 125676 | 502704 | 21240 | 72792 | 0 | 0 | 0 | 16992 | 0 | 108684 | 0 | 16992 |
| two | 223501 | 894004 | 46615 | 139682 | 0 | 0 | 0 | 33871 | 0 | 198736 | 8471 | 16294 |
| more | 238308 | 953232 | 41129 | 127131 | 2832 | 2832 | 0 | 28385 | 0 | 206373 | 9149 | 22786 |
| song | 186912 | 1495296 | 33984 | 234650 | 2832 | 2832 | 0 | 25488 | 153718 | 156137 | 10913 | 19862 |
| blues | 16992 | 203904 | 16992 | 174168 | 7080 | 7080 | 1062 | 0 | 0 | 16992 | 0 | 0 |

| Setting | offers | bars | outside | outsideBars | spelling | notes | badLine | parentLine | opening | home | pull | unsureHome |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 196675 | 1007596 | 40368 | 167669 | 3186 | 3186 | 1062 | 26562 | 39059 | 174647 | 7192 | 14836 |
| 1 | 198274 | 1013992 | 39697 | 187169 | 3186 | 3186 | 0 | 25891 | 37983 | 174945 | 7092 | 16237 |
| 2 | 199217 | 1017764 | 39765 | 215346 | 3186 | 3186 | 0 | 25959 | 37972 | 164323 | 7090 | 27804 |
| null | 197223 | 1009788 | 40130 | 178239 | 3186 | 3186 | 0 | 26324 | 38704 | 173007 | 7159 | 17057 |

## Competing cadences

| ID | Requested home | Arrival and leading tone | First | All |
|---|---|---|---|---|
| P01 | Bb dorian | Eb7 → Abmaj7 (V7→I in Ab major, G → Ab) | 0 | 3 |
| P02 | A# locrian | A#dim → B (vii°→I in B major, A# → B) | 77 | 1169 |
| P03 | A# locrian | A#m7b5 → Bmaj7 (vii°→I in B major, A# → B) | 18 | 718 |
| P04 | A# locrian | A#m7b5 → Bmaj9 (vii°→I in B major, A# → B) | 14 | 687 |
| P05 | C locrian | Cdim → Db (vii°→I in Db major, C → Db) | 77 | 1166 |
| P06 | C locrian | Cm7b5 → Dbmaj7 (vii°→I in Db major, C → Db) | 16 | 732 |
| P07 | C locrian | Cm7b5 → Dbmaj9 (vii°→I in Db major, C → Db) | 11 | 693 |
| P08 | F# locrian | F#dim → G (vii°→I in G major, F# → G) | 78 | 1209 |
| P09 | F# locrian | F#m7b5 → Gmaj7 (vii°→I in G major, F# → G) | 21 | 763 |
| P10 | F# locrian | F#m7b5 → Gmaj9 (vii°→I in G major, F# → G) | 13 | 723 |
| P11 | Bb lydianDominant | C → Fm (V→i in F melodicMinor, E → F) | 75 | 1124 |
| P12 | Bb lydianDominant | C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 23 | 945 |
| P13 | Bb lydianDominant | C9 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 20 | 890 |
| P14 | C lydianDominant | D → Gm (V→i in G melodicMinor, F# → G) | 74 | 1189 |
| P15 | C lydianDominant | D7 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | 25 | 981 |
| P16 | C lydianDominant | D9 → Gm(maj7) (V7→i in G melodicMinor, F# → G) | 19 | 929 |
| P17 | F# lydianDominant | B#dim → C#m (vii°→i in C# melodicMinor, B# → C#) | 0 | 2 |
| P18 | F# lydianDominant | G# → C#m (V→i in C# melodicMinor, B# → C#) | 70 | 1140 |
| P19 | F# lydianDominant | G#7 → C#m(maj7) (V7→i in C# melodicMinor, B# → C#) | 31 | 950 |
| P20 | F# lydianDominant | G#9 → C#m(maj7) (V7→i in C# melodicMinor, B# → C#) | 13 | 900 |
| P21 | Bb mixolydianFlat6 | Bb → Ebm (V→i in Eb melodicMinor, D → Eb) | 109 | 1614 |
| P22 | Bb mixolydianFlat6 | Bb7 → Ebm(maj7) (V7→i in Eb melodicMinor, D → Eb) | 27 | 1068 |
| P23 | Bb mixolydianFlat6 | Bb9 → Ebm(maj7) (V7→i in Eb melodicMinor, D → Eb) | 18 | 1013 |
| P24 | C mixolydianFlat6 | C → Fm (V→i in F melodicMinor, E → F) | 108 | 1602 |
| P25 | C mixolydianFlat6 | C7 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 27 | 1064 |
| P26 | C mixolydianFlat6 | C9 → Fm(maj7) (V7→i in F melodicMinor, E → F) | 19 | 1015 |
| P27 | F# mixolydianFlat6 | F# → Bm (V→i in B melodicMinor, A# → B) | 110 | 1618 |
| P28 | F# mixolydianFlat6 | F#7 → Bm(maj7) (V7→i in B melodicMinor, A# → B) | 27 | 1073 |
| P29 | F# mixolydianFlat6 | F#9 → Bm(maj7) (V7→i in B melodicMinor, A# → B) | 18 | 1020 |
| P30 | Bb phrygianDominant | Bb → Ebm (V→i in Eb harmonicMinor, D → Eb) | 4 | 88 |
| P31 | Bb phrygianDominant | Bb7 → Ebm(maj7) (V7→i in Eb harmonicMinor, D → Eb) | 0 | 35 |
| P32 | Bb phrygianDominant | Bb7b9 → Ebm(maj7) (V7→i in Eb harmonicMinor, D → Eb) | 3 | 46 |
| P33 | C phrygianDominant | C → Fm (V→i in F harmonicMinor, E → F) | 5 | 93 |
| P34 | C phrygianDominant | C7 → Fm(maj7) (V7→i in F harmonicMinor, E → F) | 1 | 46 |
| P35 | C phrygianDominant | C7b9 → Fm(maj7) (V7→i in F harmonicMinor, E → F) | 4 | 56 |
| P36 | F# phrygianDominant | F# → Bm (V→i in B harmonicMinor, A# → B) | 3 | 77 |
| P37 | F# phrygianDominant | F#7 → Bm(maj7) (V7→i in B harmonicMinor, A# → B) | 1 | 40 |
| P38 | F# phrygianDominant | F#7b9 → Bm(maj7) (V7→i in B harmonicMinor, A# → B) | 4 | 52 |

## All loops with a competing cadence

<details>
<summary>886 distinct sequences, each keyed to the reason above</summary>

| Reason | Bars in order | First | All |
|---|---|---|---|
| P01 | Bbm7 Bbm7 Eb7 Abmaj7 | 0 | 1 |
| P01 | Bbm7 Eb7 Abmaj7 Fm7 | 0 | 2 |
| P02 | A#dim A#dim B E | 3 | 55 |
| P02 | A#dim A#dim B E C#m G#m C#m E | 1 | 8 |
| P02 | A#dim A#dim B E D#m C#m F# E | 1 | 2 |
| P02 | A#dim A#dim B E D#m C#m G#m E | 0 | 4 |
| P02 | A#dim A#dim B E D#m G#m C#m E | 1 | 18 |
| P02 | A#dim A#dim B E F# C#m G#m E | 0 | 5 |
| P02 | A#dim A#dim B E F# E F# E | 0 | 2 |
| P02 | A#dim A#dim B E F# G#m C#m E | 0 | 6 |
| P02 | A#dim A#dim B E G#m C#m F# E | 0 | 5 |
| P02 | A#dim A#dim B E G#m C#m G#m E | 0 | 4 |
| P02 | A#dim B A#dim E | 25 | 437 |
| P02 | A#dim B A#dim E C#m G#m C#m E | 3 | 57 |
| P02 | A#dim B A#dim E C#m G#m F# E | 0 | 1 |
| P02 | A#dim B A#dim E D#m C#m F# E | 0 | 1 |
| P02 | A#dim B A#dim E D#m C#m G#m E | 4 | 26 |
| P02 | A#dim B A#dim E D#m E C#m E | 1 | 4 |
| P02 | A#dim B A#dim E D#m E F# E | 0 | 6 |
| P02 | A#dim B A#dim E D#m E G#m E | 0 | 2 |
| P02 | A#dim B A#dim E D#m G#m C#m E | 4 | 52 |
| P02 | A#dim B A#dim E D#m G#m C#m G#m | 0 | 2 |
| P02 | A#dim B A#dim E D#m G#m F# E | 1 | 2 |
| P02 | A#dim B A#dim E F# C#m F# E | 0 | 4 |
| P02 | A#dim B A#dim E F# C#m G#m E | 4 | 54 |
| P02 | A#dim B A#dim E F# E C#m E | 0 | 16 |
| P02 | A#dim B A#dim E F# E F# E | 1 | 2 |
| P02 | A#dim B A#dim E F# E G#m E | 1 | 8 |
| P02 | A#dim B A#dim E F# G#m C#m E | 6 | 53 |
| P02 | A#dim B A#dim E F# G#m F# E | 0 | 2 |
| P02 | A#dim B A#dim E G#m C#m F# E | 0 | 1 |
| P02 | A#dim B A#dim E G#m C#m G#m E | 3 | 49 |
| P02 | A#dim D#m A#dim B | 0 | 8 |
| P02 | A#dim E A#dim B | 11 | 96 |
| P02 | A#dim E A#dim B C#m G#m C#m E | 1 | 18 |
| P02 | A#dim E A#dim B D#m C#m G#m E | 0 | 4 |
| P02 | A#dim E A#dim B D#m E C#m E | 0 | 8 |
| P02 | A#dim E A#dim B D#m E F# E | 0 | 6 |
| P02 | A#dim E A#dim B D#m E G#m E | 0 | 2 |
| P02 | A#dim E A#dim B D#m G#m C#m E | 0 | 8 |
| P02 | A#dim E A#dim B F# C#m G#m E | 0 | 8 |
| P02 | A#dim E A#dim B F# E C#m E | 3 | 22 |
| P02 | A#dim E A#dim B F# E F# E | 0 | 2 |
| P02 | A#dim E A#dim B F# E G#m E | 1 | 12 |
| P02 | A#dim E A#dim B F# G#m C#m E | 0 | 6 |
| P02 | A#dim E A#dim B G#m C#m G#m E | 0 | 4 |
| P02 | A#dim G#m A#dim B | 2 | 77 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 | 3 | 50 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 C#m7 G#m7 F#7 Emaj7 | 0 | 3 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 D#m7 C#m7 F#7 Emaj7 | 0 | 2 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 D#m7 G#m7 F#7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 F#7 C#m7 F#7 Emaj7 | 0 | 2 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 F#7 Emaj7 F#7 Emaj7 | 0 | 2 |
| P03 | A#m7b5 A#m7b5 Bmaj7 Emaj7 G#m7 C#m7 F#7 Emaj7 | 1 | 7 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 | 9 | 328 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 C#m7 Emaj7 F#7 Emaj7 | 0 | 4 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 C#m7 F#7 C#m7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 C#m7 G#m7 C#m7 Emaj7 | 0 | 5 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 C#m7 G#m7 F#7 Emaj7 | 1 | 20 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 D#m7 C#m7 F#7 Emaj7 | 1 | 17 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 D#m7 Emaj7 F#7 Emaj7 | 0 | 21 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 D#m7 G#m7 C#m7 Emaj7 | 0 | 2 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 D#m7 G#m7 F#7 Emaj7 | 0 | 14 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 Emaj7 C#m7 F#7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 Emaj7 F#7 C#m7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 F#7 C#m7 F#7 Emaj7 | 2 | 51 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 F#7 Emaj7 F#7 Emaj7 | 0 | 8 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 F#7 G#m7 F#7 Emaj7 | 0 | 16 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 G#m7 C#m7 F#7 Emaj7 | 0 | 30 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 G#m7 C#m7 G#m7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 G#m7 Emaj7 F#7 Emaj7 | 0 | 3 |
| P03 | A#m7b5 Bmaj7 A#m7b5 Emaj7 G#m7 F#7 C#m7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 D#m7 A#m7b5 Bmaj7 | 0 | 2 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 | 0 | 48 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 C#m7 Emaj7 F#7 Emaj7 | 0 | 7 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 D#m7 C#m7 F#7 Emaj7 | 0 | 3 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 D#m7 Emaj7 F#7 Emaj7 | 0 | 17 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 F#7 C#m7 F#7 Emaj7 | 0 | 3 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 F#7 Emaj7 F#7 Emaj7 | 0 | 6 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 F#7 G#m7 F#7 Emaj7 | 0 | 1 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 G#m7 C#m7 F#7 Emaj7 | 0 | 4 |
| P03 | A#m7b5 Emaj7 A#m7b5 Bmaj7 G#m7 Emaj7 F#7 Emaj7 | 0 | 9 |
| P03 | A#m7b5 G#m7 A#m7b5 Bmaj7 | 1 | 27 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 | 0 | 43 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 C#m9 G#m9 F#13 Emaj9 | 0 | 2 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 D#m7 C#m9 F#13 Emaj9 | 0 | 3 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 D#m7 G#m9 F#13 Emaj9 | 0 | 2 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 F#13 C#m9 F#13 Emaj9 | 0 | 1 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 F#13 Emaj9 F#13 Emaj9 | 0 | 2 |
| P04 | A#m7b5 A#m7b5 Bmaj9 Emaj9 G#m9 C#m9 F#13 Emaj9 | 0 | 4 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 | 8 | 311 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 C#m9 Emaj9 F#13 Emaj9 | 0 | 4 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 C#m9 F#13 C#m9 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 C#m9 G#m9 C#m9 Emaj9 | 0 | 6 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 C#m9 G#m9 F#13 Emaj9 | 1 | 21 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 D#m7 C#m9 F#13 Emaj9 | 0 | 16 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 D#m7 Emaj9 F#13 Emaj9 | 1 | 23 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 D#m7 G#m9 C#m9 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 D#m7 G#m9 F#13 Emaj9 | 0 | 12 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 Emaj9 C#m9 F#13 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 Emaj9 F#13 C#m9 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 F#13 C#m9 F#13 Emaj9 | 3 | 50 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 F#13 Emaj9 F#13 Emaj9 | 0 | 8 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 F#13 G#m9 F#13 Emaj9 | 0 | 12 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 G#m9 C#m9 F#13 Emaj9 | 1 | 31 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 G#m9 C#m9 G#m9 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 G#m9 Emaj9 F#13 Emaj9 | 0 | 3 |
| P04 | A#m7b5 Bmaj9 A#m7b5 Emaj9 G#m9 F#13 C#m9 Emaj9 | 0 | 1 |
| P04 | A#m7b5 D#m7 A#m7b5 Bmaj9 | 0 | 2 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 | 0 | 48 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 C#m9 Emaj9 F#13 Emaj9 | 0 | 7 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 D#m7 C#m9 F#13 Emaj9 | 0 | 3 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 D#m7 Emaj9 F#13 Emaj9 | 0 | 17 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 F#13 C#m9 F#13 Emaj9 | 0 | 3 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 F#13 Emaj9 F#13 Emaj9 | 0 | 6 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 F#13 G#m9 F#13 Emaj9 | 0 | 1 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 G#m9 C#m9 F#13 Emaj9 | 0 | 4 |
| P04 | A#m7b5 Emaj9 A#m7b5 Bmaj9 G#m9 Emaj9 F#13 Emaj9 | 0 | 9 |
| P04 | A#m7b5 G#m9 A#m7b5 Bmaj9 | 0 | 27 |
| P05 | Cdim Bbm Cdim Db | 7 | 77 |
| P05 | Cdim Cdim Db Gb | 4 | 72 |
| P05 | Cdim Cdim Db Gb Ab Bbm Ab Gb | 0 | 2 |
| P05 | Cdim Cdim Db Gb Ab Bbm Ebm Gb | 1 | 2 |
| P05 | Cdim Cdim Db Gb Ab Ebm Bbm Gb | 0 | 14 |
| P05 | Cdim Cdim Db Gb Ab Gb Bbm Gb | 0 | 2 |
| P05 | Cdim Cdim Db Gb Bbm Ebm Bbm Gb | 1 | 5 |
| P05 | Cdim Cdim Db Gb Ebm Bbm Ebm Gb | 0 | 7 |
| P05 | Cdim Cdim Db Gb Fm Bbm Ab Gb | 0 | 1 |
| P05 | Cdim Cdim Db Gb Fm Bbm Ebm Gb | 1 | 8 |
| P05 | Cdim Cdim Db Gb Fm Ebm Bbm Gb | 0 | 6 |
| P05 | Cdim Db Cdim Bbm | 0 | 2 |
| P05 | Cdim Db Cdim Gb | 24 | 396 |
| P05 | Cdim Db Cdim Gb Ab Bbm Ebm Gb | 1 | 33 |
| P05 | Cdim Db Cdim Gb Ab Ebm Bbm Gb | 1 | 33 |
| P05 | Cdim Db Cdim Gb Ab Gb Bbm Gb | 0 | 6 |
| P05 | Cdim Db Cdim Gb Ab Gb Ebm Gb | 1 | 28 |
| P05 | Cdim Db Cdim Gb Ab Gb Fm Gb | 0 | 2 |
| P05 | Cdim Db Cdim Gb Bbm Ebm Ab Gb | 2 | 6 |
| P05 | Cdim Db Cdim Gb Bbm Ebm Bbm Gb | 1 | 41 |
| P05 | Cdim Db Cdim Gb Bbm Gb Ebm Gb | 1 | 2 |
| P05 | Cdim Db Cdim Gb Ebm Bbm Ebm Gb | 8 | 80 |
| P05 | Cdim Db Cdim Gb Fm Bbm Ebm Bbm | 0 | 2 |
| P05 | Cdim Db Cdim Gb Fm Bbm Ebm Gb | 3 | 74 |
| P05 | Cdim Db Cdim Gb Fm Ebm Ab Gb | 0 | 3 |
| P05 | Cdim Db Cdim Gb Fm Ebm Bbm Gb | 3 | 28 |
| P05 | Cdim Db Cdim Gb Fm Ebm Fm Gb | 0 | 2 |
| P05 | Cdim Db Cdim Gb Fm Gb Ab Gb | 0 | 4 |
| P05 | Cdim Db Cdim Gb Fm Gb Bbm Gb | 0 | 2 |
| P05 | Cdim Db Cdim Gb Fm Gb Ebm Gb | 1 | 8 |
| P05 | Cdim Ebm Cdim Db | 0 | 2 |
| P05 | Cdim Fm Cdim Db | 0 | 4 |
| P05 | Cdim Gb Cdim Db | 11 | 120 |
| P05 | Cdim Gb Cdim Db Ab Bbm Ebm Gb | 1 | 8 |
| P05 | Cdim Gb Cdim Db Ab Ebm Bbm Gb | 0 | 8 |
| P05 | Cdim Gb Cdim Db Ab Gb Ab Gb | 0 | 2 |
| P05 | Cdim Gb Cdim Db Ab Gb Bbm Gb | 0 | 20 |
| P05 | Cdim Gb Cdim Db Ab Gb Ebm Gb | 1 | 24 |
| P05 | Cdim Gb Cdim Db Bbm Ebm Bbm Gb | 0 | 2 |
| P05 | Cdim Gb Cdim Db Ebm Bbm Ebm Gb | 2 | 8 |
| P05 | Cdim Gb Cdim Db Fm Bbm Ebm Gb | 1 | 4 |
| P05 | Cdim Gb Cdim Db Fm Ebm Bbm Gb | 0 | 2 |
| P05 | Cdim Gb Cdim Db Fm Gb Ab Gb | 1 | 6 |
| P05 | Cdim Gb Cdim Db Fm Gb Ebm Gb | 0 | 8 |
| P06 | Cm7b5 Bbm7 Cm7b5 Dbmaj7 | 2 | 26 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 | 3 | 63 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Ab7 Bbm7 Ab7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Ab7 Ebm7 Ab7 Gbmaj7 | 0 | 8 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Ab7 Gbmaj7 Ab7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Bbm7 Ebm7 Ab7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Ebm7 Bbm7 Ab7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Fm7 Bbm7 Ab7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Cm7b5 Dbmaj7 Gbmaj7 Fm7 Ebm7 Ab7 Gbmaj7 | 0 | 3 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Bbm7 | 0 | 1 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 | 9 | 303 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ab7 Bbm7 Ab7 Gbmaj7 | 0 | 22 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ab7 Ebm7 Ab7 Gbmaj7 | 0 | 35 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ab7 Ebm7 Bbm7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ab7 Gbmaj7 Ab7 Gbmaj7 | 0 | 7 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Bbm7 Ebm7 Ab7 Gbmaj7 | 0 | 35 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Bbm7 Ebm7 Bbm7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Bbm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 6 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ebm7 Ab7 Ebm7 Gbmaj7 | 1 | 2 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ebm7 Bbm7 Ab7 Gbmaj7 | 0 | 31 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ebm7 Bbm7 Ebm7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Ebm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 7 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Fm7 Bbm7 Ab7 Gbmaj7 | 1 | 23 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Fm7 Ebm7 Ab7 Gbmaj7 | 0 | 23 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Fm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 15 |
| P06 | Cm7b5 Dbmaj7 Cm7b5 Gbmaj7 Gbmaj7 Ebm7 Ab7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Ebm7 Cm7b5 Dbmaj7 | 0 | 1 |
| P06 | Cm7b5 Fm7 Cm7b5 Dbmaj7 | 0 | 1 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 | 0 | 60 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Ab7 Bbm7 Ab7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Ab7 Ebm7 Ab7 Gbmaj7 | 0 | 3 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Ab7 Gbmaj7 Ab7 Gbmaj7 | 0 | 8 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Bbm7 Ebm7 Ab7 Gbmaj7 | 0 | 7 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Bbm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 4 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Ebm7 Bbm7 Ab7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Ebm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 8 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Fm7 Bbm7 Ab7 Gbmaj7 | 0 | 1 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Fm7 Ebm7 Ab7 Gbmaj7 | 0 | 2 |
| P06 | Cm7b5 Gbmaj7 Cm7b5 Dbmaj7 Fm7 Gbmaj7 Ab7 Gbmaj7 | 0 | 10 |
| P07 | Cm7b5 Bbm9 Cm7b5 Dbmaj9 | 0 | 25 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 | 0 | 53 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Ab13 Bbm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Ab13 Ebm9 Ab13 Gbmaj9 | 0 | 8 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Ab13 Gbmaj9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Bbm9 Ebm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Ebm9 Bbm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Fm7 Bbm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Cm7b5 Dbmaj9 Gbmaj9 Fm7 Ebm9 Ab13 Gbmaj9 | 0 | 4 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Bbm9 | 0 | 1 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 | 8 | 289 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ab13 Bbm9 Ab13 Gbmaj9 | 1 | 19 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ab13 Ebm9 Ab13 Gbmaj9 | 0 | 31 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ab13 Ebm9 Bbm9 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ab13 Gbmaj9 Ab13 Gbmaj9 | 0 | 7 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Bbm9 Ebm9 Ab13 Gbmaj9 | 1 | 41 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Bbm9 Ebm9 Bbm9 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Bbm9 Gbmaj9 Ab13 Gbmaj9 | 0 | 6 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ebm9 Ab13 Ebm9 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ebm9 Bbm9 Ab13 Gbmaj9 | 0 | 24 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ebm9 Bbm9 Ebm9 Gbmaj9 | 0 | 3 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Ebm9 Gbmaj9 Ab13 Gbmaj9 | 0 | 8 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Fm7 Bbm9 Ab13 Gbmaj9 | 0 | 21 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Fm7 Ebm9 Ab13 Gbmaj9 | 1 | 20 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Fm7 Gbmaj9 Ab13 Gbmaj9 | 0 | 16 |
| P07 | Cm7b5 Dbmaj9 Cm7b5 Gbmaj9 Gbmaj9 Ebm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Ebm9 Cm7b5 Dbmaj9 | 0 | 1 |
| P07 | Cm7b5 Fm7 Cm7b5 Dbmaj9 | 0 | 1 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 | 0 | 60 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Ab13 Bbm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Ab13 Ebm9 Ab13 Gbmaj9 | 0 | 3 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Ab13 Gbmaj9 Ab13 Gbmaj9 | 0 | 8 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Bbm9 Ebm9 Ab13 Gbmaj9 | 0 | 7 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Bbm9 Gbmaj9 Ab13 Gbmaj9 | 0 | 4 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Ebm9 Bbm9 Ab13 Gbmaj9 | 0 | 2 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Ebm9 Gbmaj9 Ab13 Gbmaj9 | 0 | 8 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Fm7 Bbm9 Ab13 Gbmaj9 | 0 | 1 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Fm7 Ebm9 Ab13 Gbmaj9 | 0 | 2 |
| P07 | Cm7b5 Gbmaj9 Cm7b5 Dbmaj9 Fm7 Gbmaj9 Ab13 Gbmaj9 | 0 | 10 |
| P08 | F#dim Am F#dim G | 0 | 4 |
| P08 | F#dim Bm F#dim G | 1 | 15 |
| P08 | F#dim C F#dim G | 9 | 96 |
| P08 | F#dim C F#dim G Am Em Am C | 2 | 12 |
| P08 | F#dim C F#dim G Bm Am Em C | 0 | 4 |
| P08 | F#dim C F#dim G Bm C Am C | 0 | 6 |
| P08 | F#dim C F#dim G Bm C D C | 1 | 14 |
| P08 | F#dim C F#dim G Bm Em Am C | 2 | 14 |
| P08 | F#dim C F#dim G D Am Em C | 2 | 12 |
| P08 | F#dim C F#dim G D C Am C | 1 | 8 |
| P08 | F#dim C F#dim G D C Em C | 0 | 12 |
| P08 | F#dim C F#dim G D Em Am C | 2 | 8 |
| P08 | F#dim C F#dim G Em Am Em C | 0 | 6 |
| P08 | F#dim Em F#dim G | 4 | 82 |
| P08 | F#dim F#dim G C | 5 | 69 |
| P08 | F#dim F#dim G C Am Em Am C | 0 | 4 |
| P08 | F#dim F#dim G C Bm Am Em C | 0 | 4 |
| P08 | F#dim F#dim G C Bm Em Am C | 0 | 7 |
| P08 | F#dim F#dim G C Bm Em Am Em | 0 | 3 |
| P08 | F#dim F#dim G C Bm Em D C | 0 | 1 |
| P08 | F#dim F#dim G C C Em Am C | 0 | 1 |
| P08 | F#dim F#dim G C D Am Em C | 0 | 2 |
| P08 | F#dim F#dim G C D C Em C | 0 | 2 |
| P08 | F#dim F#dim G C D Em Am C | 0 | 4 |
| P08 | F#dim F#dim G C Em Am D C | 1 | 2 |
| P08 | F#dim F#dim G C Em Am Em C | 0 | 3 |
| P08 | F#dim G F#dim C | 25 | 423 |
| P08 | F#dim G F#dim C Am Em Am C | 2 | 68 |
| P08 | F#dim G F#dim C Bm Am Em C | 1 | 25 |
| P08 | F#dim G F#dim C Bm C Am C | 1 | 4 |
| P08 | F#dim G F#dim C Bm C D C | 2 | 8 |
| P08 | F#dim G F#dim C Bm C Em C | 1 | 4 |
| P08 | F#dim G F#dim C Bm Em Am C | 3 | 77 |
| P08 | F#dim G F#dim C Bm Em Am Em | 0 | 5 |
| P08 | F#dim G F#dim C Bm Em Bm C | 0 | 1 |
| P08 | F#dim G F#dim C Bm Em D C | 0 | 5 |
| P08 | F#dim G F#dim C Bm F#dim Em C | 1 | 3 |
| P08 | F#dim G F#dim C C Am Em C | 0 | 1 |
| P08 | F#dim G F#dim C D Am D C | 2 | 5 |
| P08 | F#dim G F#dim C D Am Em C | 1 | 48 |
| P08 | F#dim G F#dim C D C Am C | 1 | 22 |
| P08 | F#dim G F#dim C D C Em C | 1 | 14 |
| P08 | F#dim G F#dim C D Em Am C | 4 | 54 |
| P08 | F#dim G F#dim C D Em Am Em | 0 | 1 |
| P08 | F#dim G F#dim C D Em D C | 0 | 3 |
| P08 | F#dim G F#dim C Em Am Em C | 3 | 41 |
| P08 | F#dim G F#dim C Em C Am C | 0 | 2 |
| P09 | F#m7b5 Bm7 F#m7b5 Gmaj7 | 0 | 4 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 | 0 | 48 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Am7 Cmaj7 D7 Cmaj7 | 0 | 5 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Bm7 Am7 D7 Cmaj7 | 0 | 3 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Bm7 Cmaj7 D7 Cmaj7 | 0 | 16 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Bm7 Em7 D7 Cmaj7 | 0 | 2 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 D7 Am7 D7 Cmaj7 | 0 | 3 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 D7 Cmaj7 D7 Cmaj7 | 0 | 8 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 D7 Em7 D7 Cmaj7 | 0 | 1 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Em7 Am7 D7 Cmaj7 | 0 | 5 |
| P09 | F#m7b5 Cmaj7 F#m7b5 Gmaj7 Em7 Cmaj7 D7 Cmaj7 | 0 | 5 |
| P09 | F#m7b5 Em7 F#m7b5 Gmaj7 | 1 | 39 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 | 1 | 58 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 Am7 Em7 D7 Cmaj7 | 0 | 2 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 Bm7 Am7 D7 Cmaj7 | 0 | 1 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 Bm7 Cmaj7 D7 Cmaj7 | 0 | 1 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 D7 Am7 D7 Cmaj7 | 0 | 4 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 D7 Em7 D7 Cmaj7 | 0 | 3 |
| P09 | F#m7b5 F#m7b5 Gmaj7 Cmaj7 Em7 Am7 D7 Cmaj7 | 0 | 2 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 | 11 | 320 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Am7 Cmaj7 D7 Cmaj7 | 0 | 6 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Am7 D7 Am7 Cmaj7 | 0 | 4 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Am7 D7 Em7 Cmaj7 | 0 | 3 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Am7 Em7 D7 Cmaj7 | 1 | 28 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Bm7 Am7 D7 Cmaj7 | 3 | 35 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Bm7 Cmaj7 D7 Cmaj7 | 1 | 23 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Bm7 Em7 D7 Cmaj7 | 1 | 24 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Cmaj7 D7 Am7 Cmaj7 | 0 | 1 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 D7 Am7 D7 Cmaj7 | 0 | 39 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 D7 Cmaj7 D7 Cmaj7 | 0 | 6 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 D7 Em7 D7 Cmaj7 | 0 | 11 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Em7 Am7 D7 Cmaj7 | 2 | 45 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Em7 Am7 Em7 Cmaj7 | 0 | 1 |
| P09 | F#m7b5 Gmaj7 F#m7b5 Cmaj7 Em7 Cmaj7 D7 Cmaj7 | 0 | 7 |
| P10 | F#m7b5 Bm7 F#m7b5 Gmaj9 | 0 | 4 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 | 0 | 48 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Am9 Cmaj9 D13 Cmaj9 | 0 | 5 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Bm7 Am9 D13 Cmaj9 | 0 | 3 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Bm7 Cmaj9 D13 Cmaj9 | 0 | 16 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Bm7 Em9 D13 Cmaj9 | 0 | 2 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 D13 Am9 D13 Cmaj9 | 0 | 3 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 D13 Cmaj9 D13 Cmaj9 | 0 | 8 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 D13 Em9 D13 Cmaj9 | 0 | 1 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Em9 Am9 D13 Cmaj9 | 0 | 5 |
| P10 | F#m7b5 Cmaj9 F#m7b5 Gmaj9 Em9 Cmaj9 D13 Cmaj9 | 0 | 5 |
| P10 | F#m7b5 Em9 F#m7b5 Gmaj9 | 1 | 41 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 | 2 | 53 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 Am9 Em9 D13 Cmaj9 | 0 | 3 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 Bm7 Am9 D13 Cmaj9 | 0 | 1 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 Bm7 Cmaj9 D13 Cmaj9 | 0 | 1 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 D13 Am9 D13 Cmaj9 | 1 | 4 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 D13 Em9 D13 Cmaj9 | 0 | 2 |
| P10 | F#m7b5 F#m7b5 Gmaj9 Cmaj9 Em9 Am9 D13 Cmaj9 | 0 | 2 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 | 6 | 301 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Am9 Cmaj9 D13 Cmaj9 | 0 | 6 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Am9 D13 Am9 Cmaj9 | 0 | 3 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Am9 D13 Em9 Cmaj9 | 0 | 2 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Am9 Em9 D13 Cmaj9 | 0 | 23 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Bm7 Am9 D13 Cmaj9 | 1 | 32 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Bm7 Cmaj9 D13 Cmaj9 | 0 | 21 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Bm7 Em9 D13 Cmaj9 | 0 | 23 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Cmaj9 D13 Am9 Cmaj9 | 0 | 2 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 D13 Am9 D13 Cmaj9 | 2 | 39 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 D13 Cmaj9 D13 Cmaj9 | 0 | 6 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 D13 Em9 D13 Cmaj9 | 0 | 9 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Em9 Am9 D13 Cmaj9 | 0 | 41 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Em9 Am9 Em9 Cmaj9 | 0 | 1 |
| P10 | F#m7b5 Gmaj9 F#m7b5 Cmaj9 Em9 Cmaj9 D13 Cmaj9 | 0 | 7 |
| P11 | Bb7 Ab+ C Bb7 C Fm Bb7 C | 4 | 79 |
| P11 | Bb7 Ab+ C Bb7 Fm Bb7 C Fm | 0 | 3 |
| P11 | Bb7 Bb7 C Bb7 C Fm Bb7 C | 8 | 96 |
| P11 | Bb7 Bb7 C Bb7 Fm Bb7 C Fm | 0 | 10 |
| P11 | Bb7 Bb7 C Fm | 15 | 259 |
| P11 | Bb7 Bb7 C Fm C Gm Bb7 C | 6 | 102 |
| P11 | Bb7 Bb7 C Gm C Fm Bb7 C | 3 | 64 |
| P11 | Bb7 Bb7 C Gm Fm Bb7 C Fm | 0 | 9 |
| P11 | Bb7 Bb7 Gm C C Fm Bb7 C | 12 | 158 |
| P11 | Bb7 Bb7 Gm C Fm Bb7 C Fm | 2 | 17 |
| P11 | Bb7 Bb7 Gm C Fm C Bb7 Fm | 1 | 8 |
| P11 | Bb7 C Ab+ Bb7 C Fm Bb7 C | 1 | 29 |
| P11 | Bb7 C Ab+ Bb7 Fm Bb7 C Fm | 1 | 8 |
| P11 | Bb7 C Bb7 C C Fm Bb7 C | 0 | 1 |
| P11 | Bb7 C Bb7 C Fm C Bb7 Fm | 0 | 2 |
| P11 | Bb7 C Fm Bb7 | 6 | 62 |
| P11 | Bb7 C Fm Bb7 C Gm Bb7 C | 0 | 20 |
| P11 | Bb7 C Gm Bb7 C Fm Bb7 C | 9 | 151 |
| P11 | Bb7 C Gm Bb7 Fm Bb7 C Fm | 4 | 20 |
| P11 | Bb7 C Gm Fm C Fm Bb7 C | 1 | 2 |
| P11 | Bb7 Gm C Bb7 C Fm Bb7 C | 2 | 11 |
| P11 | Bb7 Gm C Bb7 Fm Bb7 C Fm | 0 | 5 |
| P11 | Bb7 Gm C Fm | 0 | 8 |
| P12 | Bb7 Abmaj7#5 C7 Bb7 C7 Fm(maj7) Bb7 C7 | 5 | 179 |
| P12 | Bb7 Abmaj7#5 C7 Bb7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 14 |
| P12 | Bb7 Abmaj7#5 C7 Fm(maj7) | 0 | 9 |
| P12 | Bb7 Bb7 C7 Bb7 C7 Fm(maj7) Bb7 C7 | 0 | 14 |
| P12 | Bb7 Bb7 C7 Bb7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 3 |
| P12 | Bb7 Bb7 C7 Fm(maj7) | 4 | 195 |
| P12 | Bb7 Bb7 C7 Fm(maj7) C7 Gm7 Bb7 C7 | 1 | 77 |
| P12 | Bb7 Bb7 C7 Fm(maj7) Gm7 C7 Fm(maj7) C7 | 1 | 6 |
| P12 | Bb7 Bb7 C7 Gm7 C7 Fm(maj7) Bb7 C7 | 2 | 53 |
| P12 | Bb7 Bb7 C7 Gm7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 7 |
| P12 | Bb7 Bb7 Gm7 C7 C7 Fm(maj7) Bb7 C7 | 5 | 111 |
| P12 | Bb7 Bb7 Gm7 C7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 9 |
| P12 | Bb7 Bb7 Gm7 C7 Fm(maj7) C7 Bb7 Fm(maj7) | 0 | 1 |
| P12 | Bb7 C7 Abmaj7#5 Bb7 C7 Fm(maj7) Bb7 C7 | 0 | 45 |
| P12 | Bb7 C7 Abmaj7#5 Bb7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 7 |
| P12 | Bb7 C7 Fm(maj7) Abmaj7#5 | 2 | 31 |
| P12 | Bb7 C7 Fm(maj7) Bb7 | 0 | 30 |
| P12 | Bb7 C7 Fm(maj7) Bb7 C7 Gm7 Bb7 C7 | 0 | 15 |
| P12 | Bb7 C7 Gm7 Bb7 C7 Fm(maj7) Bb7 C7 | 3 | 110 |
| P12 | Bb7 C7 Gm7 Bb7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 11 |
| P12 | Bb7 Fm(maj7) Bb7 C7 Gm7 C7 Fm(maj7) C7 | 0 | 12 |
| P12 | Bb7 Gm7 C7 Bb7 C7 Fm(maj7) Bb7 C7 | 0 | 2 |
| P12 | Bb7 Gm7 C7 Bb7 Fm(maj7) Bb7 C7 Fm(maj7) | 0 | 4 |
| P13 | Bb9 Abmaj7#5 C9 Bb9 C9 Fm(maj7) Bb9 C9 | 2 | 163 |
| P13 | Bb9 Abmaj7#5 C9 Bb9 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 11 |
| P13 | Bb9 Abmaj7#5 C9 Fm(maj7) | 0 | 8 |
| P13 | Bb9 Bb9 C9 Bb9 C9 Fm(maj7) Bb9 C9 | 2 | 16 |
| P13 | Bb9 Bb9 C9 Bb9 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 2 |
| P13 | Bb9 Bb9 C9 Fm(maj7) | 4 | 186 |
| P13 | Bb9 Bb9 C9 Fm(maj7) C9 Gm7 Bb9 C9 | 1 | 72 |
| P13 | Bb9 Bb9 C9 Fm(maj7) Gm7 C9 Fm(maj7) C9 | 0 | 6 |
| P13 | Bb9 Bb9 C9 Gm7 C9 Fm(maj7) Bb9 C9 | 1 | 49 |
| P13 | Bb9 Bb9 C9 Gm7 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 7 |
| P13 | Bb9 Bb9 Gm7 C9 C9 Fm(maj7) Bb9 C9 | 3 | 102 |
| P13 | Bb9 Bb9 Gm7 C9 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 9 |
| P13 | Bb9 Bb9 Gm7 C9 Fm(maj7) C9 Bb9 Fm(maj7) | 0 | 1 |
| P13 | Bb9 C9 Abmaj7#5 Bb9 C9 Fm(maj7) Bb9 C9 | 2 | 43 |
| P13 | Bb9 C9 Abmaj7#5 Bb9 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 6 |
| P13 | Bb9 C9 Fm(maj7) Abmaj7#5 | 1 | 33 |
| P13 | Bb9 C9 Fm(maj7) Bb9 | 1 | 31 |
| P13 | Bb9 C9 Fm(maj7) Bb9 C9 Gm7 Bb9 C9 | 1 | 13 |
| P13 | Bb9 C9 Gm7 Bb9 C9 Fm(maj7) Bb9 C9 | 1 | 99 |
| P13 | Bb9 C9 Gm7 Bb9 Fm(maj7) Bb9 C9 Fm(maj7) | 1 | 12 |
| P13 | Bb9 Fm(maj7) Bb9 C9 Gm7 C9 Fm(maj7) C9 | 0 | 14 |
| P13 | Bb9 Gm7 C9 Bb9 C9 Fm(maj7) Bb9 C9 | 0 | 2 |
| P13 | Bb9 Gm7 C9 Bb9 Fm(maj7) Bb9 C9 Fm(maj7) | 0 | 5 |
| P14 | C7 Am D C7 D Gm C7 D | 0 | 12 |
| P14 | C7 Am D Gm | 2 | 20 |
| P14 | C7 Bb+ D C7 D Gm C7 D | 5 | 96 |
| P14 | C7 Bb+ D C7 Gm C7 D Gm | 0 | 5 |
| P14 | C7 C7 Am D D Gm C7 D | 12 | 183 |
| P14 | C7 C7 Am D Gm C7 D Gm | 1 | 23 |
| P14 | C7 C7 Am D Gm D C7 Gm | 0 | 6 |
| P14 | C7 C7 D Am D Gm C7 D | 3 | 40 |
| P14 | C7 C7 D Am Gm C7 D Gm | 1 | 8 |
| P14 | C7 C7 D C7 D Gm C7 D | 10 | 117 |
| P14 | C7 C7 D C7 Gm C7 D Gm | 1 | 15 |
| P14 | C7 C7 D Gm | 17 | 306 |
| P14 | C7 C7 D Gm D Am C7 D | 7 | 105 |
| P14 | C7 D Am C7 D Gm C7 D | 8 | 144 |
| P14 | C7 D Am C7 Gm C7 D Gm | 0 | 14 |
| P14 | C7 D Bb+ C7 D Gm C7 D | 0 | 17 |
| P14 | C7 D Bb+ C7 Gm C7 D Gm | 0 | 1 |
| P14 | C7 D Gm Bb+ | 0 | 1 |
| P14 | C7 D Gm C7 | 6 | 60 |
| P14 | C7 D Gm C7 D Am C7 D | 1 | 16 |
| P15 | C7 Am7 D7 C7 D7 Gm(maj7) C7 D7 | 0 | 3 |
| P15 | C7 Bbmaj7#5 D7 C7 D7 Gm(maj7) C7 D7 | 5 | 198 |
| P15 | C7 Bbmaj7#5 D7 C7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 24 |
| P15 | C7 Bbmaj7#5 D7 Gm(maj7) | 0 | 10 |
| P15 | C7 C7 Am7 D7 D7 Gm(maj7) C7 D7 | 0 | 121 |
| P15 | C7 C7 Am7 D7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 11 |
| P15 | C7 C7 Am7 D7 Gm(maj7) D7 C7 Gm(maj7) | 0 | 2 |
| P15 | C7 C7 D7 Am7 D7 Gm(maj7) C7 D7 | 1 | 43 |
| P15 | C7 C7 D7 Am7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 6 |
| P15 | C7 C7 D7 C7 D7 Gm(maj7) C7 D7 | 1 | 17 |
| P15 | C7 C7 D7 C7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 2 |
| P15 | C7 C7 D7 Gm(maj7) | 8 | 226 |
| P15 | C7 C7 D7 Gm(maj7) D7 Am7 C7 D7 | 2 | 76 |
| P15 | C7 C7 Gm(maj7) D7 Am7 D7 Gm(maj7) D7 | 0 | 2 |
| P15 | C7 D7 Am7 C7 D7 Gm(maj7) C7 D7 | 4 | 105 |
| P15 | C7 D7 Am7 C7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 9 |
| P15 | C7 D7 Bbmaj7#5 C7 D7 Gm(maj7) C7 D7 | 2 | 31 |
| P15 | C7 D7 Bbmaj7#5 C7 Gm(maj7) C7 D7 Gm(maj7) | 0 | 8 |
| P15 | C7 D7 Gm(maj7) Bbmaj7#5 | 0 | 24 |
| P15 | C7 D7 Gm(maj7) C7 | 1 | 31 |
| P15 | C7 D7 Gm(maj7) C7 D7 Am7 C7 D7 | 0 | 13 |
| P15 | C7 Gm(maj7) C7 D7 Am7 D7 Gm(maj7) D7 | 1 | 18 |
| P15 | C7 Gm(maj7) C7 D7 Bbmaj7#5 D7 Gm(maj7) D7 | 0 | 1 |
| P16 | C9 Am7 D9 C9 D9 Gm(maj7) C9 D9 | 0 | 4 |
| P16 | C9 Bbmaj7#5 D9 C9 D9 Gm(maj7) C9 D9 | 4 | 182 |
| P16 | C9 Bbmaj7#5 D9 C9 Gm(maj7) C9 D9 Gm(maj7) | 0 | 25 |
| P16 | C9 Bbmaj7#5 D9 Gm(maj7) | 0 | 9 |
| P16 | C9 C9 Am7 D9 D9 Gm(maj7) C9 D9 | 1 | 118 |
| P16 | C9 C9 Am7 D9 Gm(maj7) C9 D9 Gm(maj7) | 0 | 9 |
| P16 | C9 C9 Am7 D9 Gm(maj7) D9 C9 Gm(maj7) | 0 | 2 |
| P16 | C9 C9 D9 Am7 D9 Gm(maj7) C9 D9 | 1 | 38 |
| P16 | C9 C9 D9 Am7 Gm(maj7) C9 D9 Gm(maj7) | 0 | 6 |
| P16 | C9 C9 D9 C9 D9 Gm(maj7) C9 D9 | 0 | 14 |
| P16 | C9 C9 D9 C9 Gm(maj7) C9 D9 Gm(maj7) | 0 | 2 |
| P16 | C9 C9 D9 Gm(maj7) | 4 | 214 |
| P16 | C9 C9 D9 Gm(maj7) D9 Am7 C9 D9 | 3 | 74 |
| P16 | C9 C9 Gm(maj7) D9 Am7 D9 Gm(maj7) D9 | 0 | 1 |
| P16 | C9 D9 Am7 C9 D9 Gm(maj7) C9 D9 | 4 | 97 |
| P16 | C9 D9 Am7 C9 Gm(maj7) C9 D9 Gm(maj7) | 0 | 9 |
| P16 | C9 D9 Bbmaj7#5 C9 D9 Gm(maj7) C9 D9 | 1 | 36 |
| P16 | C9 D9 Bbmaj7#5 C9 Gm(maj7) C9 D9 Gm(maj7) | 0 | 6 |
| P16 | C9 D9 Gm(maj7) Bbmaj7#5 | 0 | 23 |
| P16 | C9 D9 Gm(maj7) C9 | 1 | 33 |
| P16 | C9 D9 Gm(maj7) C9 D9 Am7 C9 D9 | 0 | 11 |
| P16 | C9 Gm(maj7) C9 D9 Am7 D9 Gm(maj7) D9 | 0 | 14 |
| P16 | C9 Gm(maj7) C9 D9 Bbmaj7#5 D9 Gm(maj7) D9 | 0 | 2 |
| P17 | F#7 G# B#dim C#m | 0 | 2 |
| P18 | F#7 D#m C#m G# G# C#m F#7 G# | 0 | 2 |
| P18 | F#7 D#m G# C#m | 1 | 13 |
| P18 | F#7 D#m G# F#7 G# C#m F#7 G# | 1 | 20 |
| P18 | F#7 E+ G# F#7 C#m F#7 G# C#m | 0 | 5 |
| P18 | F#7 E+ G# F#7 G# C#m F#7 G# | 0 | 62 |
| P18 | F#7 F#7 D#m G# C#m F#7 G# C#m | 4 | 21 |
| P18 | F#7 F#7 D#m G# C#m G# F#7 C#m | 2 | 4 |
| P18 | F#7 F#7 D#m G# G# C#m F#7 G# | 9 | 167 |
| P18 | F#7 F#7 G# C#m | 19 | 307 |
| P18 | F#7 F#7 G# C#m G# D#m F#7 G# | 6 | 115 |
| P18 | F#7 F#7 G# D#m C#m F#7 G# C#m | 0 | 8 |
| P18 | F#7 F#7 G# D#m G# C#m F#7 G# | 1 | 50 |
| P18 | F#7 F#7 G# F#7 C#m F#7 G# C#m | 0 | 4 |
| P18 | F#7 F#7 G# F#7 G# C#m F#7 G# | 13 | 124 |
| P18 | F#7 G# C#m F#7 | 2 | 39 |
| P18 | F#7 G# C#m F#7 G# D#m F#7 G# | 0 | 7 |
| P18 | F#7 G# D#m F#7 C#m F#7 G# C#m | 0 | 20 |
| P18 | F#7 G# D#m F#7 G# C#m F#7 G# | 12 | 151 |
| P18 | F#7 G# E+ F#7 C#m F#7 G# C#m | 0 | 2 |
| P18 | F#7 G# E+ F#7 G# C#m F#7 G# | 0 | 19 |
| P19 | F#7 C#m(maj7) D#m7 G#7 G#7 C#m(maj7) Emaj7#5 G#7 | 0 | 2 |
| P19 | F#7 C#m(maj7) F#7 G#7 D#m7 G#7 C#m(maj7) G#7 | 0 | 14 |
| P19 | F#7 D#m7 G#7 C#m(maj7) | 0 | 2 |
| P19 | F#7 D#m7 G#7 F#7 G#7 C#m(maj7) F#7 G#7 | 1 | 7 |
| P19 | F#7 Emaj7#5 G#7 C#m(maj7) | 0 | 13 |
| P19 | F#7 Emaj7#5 G#7 F#7 C#m(maj7) F#7 G#7 C#m(maj7) | 0 | 20 |
| P19 | F#7 Emaj7#5 G#7 F#7 G#7 C#m(maj7) F#7 G#7 | 5 | 168 |
| P19 | F#7 F#7 C#m(maj7) G#7 D#m7 G#7 C#m(maj7) G#7 | 0 | 1 |
| P19 | F#7 F#7 D#m7 G#7 C#m(maj7) F#7 G#7 C#m(maj7) | 0 | 14 |
| P19 | F#7 F#7 D#m7 G#7 C#m(maj7) G#7 F#7 C#m(maj7) | 0 | 2 |
| P19 | F#7 F#7 D#m7 G#7 G#7 C#m(maj7) F#7 G#7 | 5 | 119 |
| P19 | F#7 F#7 G#7 C#m(maj7) | 7 | 218 |
| P19 | F#7 F#7 G#7 C#m(maj7) D#m7 G#7 C#m(maj7) G#7 | 0 | 1 |
| P19 | F#7 F#7 G#7 C#m(maj7) G#7 D#m7 F#7 G#7 | 4 | 86 |
| P19 | F#7 F#7 G#7 D#m7 C#m(maj7) F#7 G#7 C#m(maj7) | 0 | 5 |
| P19 | F#7 F#7 G#7 D#m7 G#7 C#m(maj7) F#7 G#7 | 1 | 49 |
| P19 | F#7 F#7 G#7 F#7 C#m(maj7) F#7 G#7 C#m(maj7) | 1 | 2 |
| P19 | F#7 F#7 G#7 F#7 G#7 C#m(maj7) F#7 G#7 | 1 | 20 |
| P19 | F#7 G#7 C#m(maj7) Emaj7#5 | 1 | 27 |
| P19 | F#7 G#7 C#m(maj7) F#7 | 0 | 24 |
| P19 | F#7 G#7 C#m(maj7) F#7 G#7 D#m7 F#7 G#7 | 0 | 3 |
| P19 | F#7 G#7 D#m7 F#7 C#m(maj7) F#7 G#7 C#m(maj7) | 0 | 16 |
| P19 | F#7 G#7 D#m7 F#7 G#7 C#m(maj7) F#7 G#7 | 3 | 95 |
| P19 | F#7 G#7 Emaj7#5 F#7 C#m(maj7) F#7 G#7 C#m(maj7) | 0 | 4 |
| P19 | F#7 G#7 Emaj7#5 F#7 G#7 C#m(maj7) F#7 G#7 | 2 | 38 |
| P20 | F#9 C#m(maj7) D#m7 G#9 G#9 C#m(maj7) Emaj7#5 G#9 | 0 | 1 |
| P20 | F#9 C#m(maj7) F#9 G#9 D#m7 G#9 C#m(maj7) G#9 | 0 | 15 |
| P20 | F#9 D#m7 G#9 C#m(maj7) | 0 | 1 |
| P20 | F#9 D#m7 G#9 F#9 G#9 C#m(maj7) F#9 G#9 | 0 | 6 |
| P20 | F#9 Emaj7#5 G#9 C#m(maj7) | 0 | 12 |
| P20 | F#9 Emaj7#5 G#9 F#9 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 22 |
| P20 | F#9 Emaj7#5 G#9 F#9 G#9 C#m(maj7) F#9 G#9 | 2 | 153 |
| P20 | F#9 F#9 C#m(maj7) G#9 D#m7 G#9 C#m(maj7) G#9 | 0 | 1 |
| P20 | F#9 F#9 D#m7 G#9 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 13 |
| P20 | F#9 F#9 D#m7 G#9 C#m(maj7) G#9 F#9 C#m(maj7) | 0 | 2 |
| P20 | F#9 F#9 D#m7 G#9 G#9 C#m(maj7) F#9 G#9 | 3 | 112 |
| P20 | F#9 F#9 G#9 C#m(maj7) | 3 | 209 |
| P20 | F#9 F#9 G#9 C#m(maj7) D#m7 G#9 C#m(maj7) G#9 | 0 | 1 |
| P20 | F#9 F#9 G#9 C#m(maj7) G#9 D#m7 F#9 G#9 | 2 | 75 |
| P20 | F#9 F#9 G#9 D#m7 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 6 |
| P20 | F#9 F#9 G#9 D#m7 G#9 C#m(maj7) F#9 G#9 | 1 | 43 |
| P20 | F#9 F#9 G#9 F#9 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 1 |
| P20 | F#9 F#9 G#9 F#9 G#9 C#m(maj7) F#9 G#9 | 1 | 26 |
| P20 | F#9 G#9 C#m(maj7) Emaj7#5 | 0 | 23 |
| P20 | F#9 G#9 C#m(maj7) F#9 | 0 | 23 |
| P20 | F#9 G#9 C#m(maj7) F#9 G#9 D#m7 F#9 G#9 | 0 | 4 |
| P20 | F#9 G#9 D#m7 F#9 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 17 |
| P20 | F#9 G#9 D#m7 F#9 G#9 C#m(maj7) F#9 G#9 | 0 | 89 |
| P20 | F#9 G#9 Emaj7#5 F#9 C#m(maj7) F#9 G#9 C#m(maj7) | 0 | 5 |
| P20 | F#9 G#9 Emaj7#5 F#9 G#9 C#m(maj7) F#9 G#9 | 1 | 40 |
| P21 | Bb Ab Bb Ebm Fm Ebm Bb Fm | 0 | 2 |
| P21 | Bb Bb Ebm Ab | 4 | 50 |
| P21 | Bb Bb Ebm Ab Ab Ebm Bb Fm | 1 | 12 |
| P21 | Bb Bb Ebm Ab Fm Bb Ab Ebm | 1 | 4 |
| P21 | Bb Bb Ebm Ab Fm Ebm Bb Fm | 3 | 25 |
| P21 | Bb Bb Ebm Ebm | 39 | 588 |
| P21 | Bb Bb Ebm Fm | 1 | 25 |
| P21 | Bb Bb Ebm Fm Ab Ebm Bb Ab | 1 | 25 |
| P21 | Bb Ebm Ab Bb | 2 | 25 |
| P21 | Bb Ebm Ab Bb Ab Ebm Bb Fm | 0 | 8 |
| P21 | Bb Ebm Ab Bb Fm Ebm Bb Fm | 0 | 24 |
| P21 | Bb Ebm Ab Fm | 7 | 96 |
| P21 | Bb Ebm Ab Fm Ab Bb Cdim Fm | 0 | 1 |
| P21 | Bb Ebm Ab Fm Ab Bb Gb+ Ab | 0 | 2 |
| P21 | Bb Ebm Ab Fm Ab Ebm Bb Ab | 7 | 73 |
| P21 | Bb Ebm Ab Fm Ab Gb+ Bb Ab | 0 | 2 |
| P21 | Bb Ebm Ab Fm Fm Bb Cdim Ab | 0 | 2 |
| P21 | Bb Ebm Ab Fm Fm Bb Gb+ Ab | 0 | 1 |
| P21 | Bb Ebm Ab Fm Fm Cdim Bb Ab | 0 | 15 |
| P21 | Bb Ebm Bb Ab Fm Ebm Bb Fm | 0 | 4 |
| P21 | Bb Ebm Bb Ebm | 39 | 588 |
| P21 | Bb Ebm Fm Bb | 3 | 22 |
| P21 | Bb Ebm Fm Bb Ab Ebm Bb Ab | 1 | 20 |
| P22 | Bb7 Ab7 Bb7 Ebm(maj7) Fm7 Ebm(maj7) Bb7 Fm7 | 1 | 4 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 | 0 | 27 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Ab7 Ebm(maj7) Bb7 Fm7 | 0 | 2 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Fm7 Ab7 Ebm(maj7) Ab7 | 0 | 4 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Fm7 Ab7 Gbmaj7#5 Ab7 | 0 | 1 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Fm7 Bb7 Ab7 Ebm(maj7) | 0 | 2 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Fm7 Ebm(maj7) Bb7 Fm7 | 1 | 10 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Gbmaj7#5 Ab7 Bb7 Ab7 | 0 | 1 |
| P22 | Bb7 Bb7 Ebm(maj7) Ab7 Gbmaj7#5 Ab7 Gbmaj7#5 Ab7 | 0 | 2 |
| P22 | Bb7 Bb7 Ebm(maj7) Ebm(maj7) | 12 | 426 |
| P22 | Bb7 Bb7 Ebm(maj7) Fm7 | 0 | 11 |
| P22 | Bb7 Bb7 Ebm(maj7) Fm7 Ab7 Ebm(maj7) Bb7 Ab7 | 0 | 4 |
| P22 | Bb7 Ebm(maj7) Ab7 Bb7 | 0 | 13 |
| P22 | Bb7 Ebm(maj7) Ab7 Bb7 Fm7 Ab7 Ebm(maj7) Ab7 | 0 | 4 |
| P22 | Bb7 Ebm(maj7) Ab7 Bb7 Fm7 Ab7 Gbmaj7#5 Ab7 | 0 | 1 |
| P22 | Bb7 Ebm(maj7) Ab7 Bb7 Fm7 Ebm(maj7) Bb7 Fm7 | 0 | 9 |
| P22 | Bb7 Ebm(maj7) Ab7 Bb7 Gbmaj7#5 Ab7 Bb7 Ab7 | 0 | 1 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 | 1 | 56 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Ab7 Bb7 Gbmaj7#5 Ab7 | 0 | 1 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Ab7 Ebm(maj7) Bb7 Ab7 | 0 | 1 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Ab7 Gbmaj7#5 Bb7 Ab7 | 0 | 1 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Fm7 Ab7 Gbmaj7#5 Ab7 | 0 | 9 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Fm7 Bb7 Gbmaj7#5 Ab7 | 0 | 2 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Gbmaj7#5 Ab7 Bb7 Ab7 | 0 | 18 |
| P22 | Bb7 Ebm(maj7) Ab7 Fm7 Gbmaj7#5 Ab7 Gbmaj7#5 Ab7 | 0 | 14 |
| P22 | Bb7 Ebm(maj7) Bb7 Ab7 Ab7 Bb7 Fm7 Ab7 | 0 | 4 |
| P22 | Bb7 Ebm(maj7) Bb7 Ab7 Fm7 Ebm(maj7) Bb7 Fm7 | 0 | 4 |
| P22 | Bb7 Ebm(maj7) Bb7 Ebm(maj7) | 12 | 422 |
| P22 | Bb7 Ebm(maj7) Fm7 Bb7 | 0 | 8 |
| P22 | Bb7 Ebm(maj7) Fm7 Bb7 Ab7 Ebm(maj7) Bb7 Ab7 | 0 | 6 |
| P23 | Bb9 Ab13 Bb9 Ebm(maj7) Fm7 Ebm(maj7) Bb9 Fm7 | 0 | 2 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 | 0 | 25 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Ab13 Ebm(maj7) Bb9 Fm7 | 0 | 2 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Fm7 Ab13 Ebm(maj7) Ab13 | 0 | 4 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Fm7 Ab13 Gbmaj7#5 Ab13 | 0 | 1 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Fm7 Bb9 Ab13 Ebm(maj7) | 0 | 2 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Fm7 Ebm(maj7) Bb9 Fm7 | 0 | 9 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Gbmaj7#5 Ab13 Bb9 Ab13 | 0 | 1 |
| P23 | Bb9 Bb9 Ebm(maj7) Ab13 Gbmaj7#5 Ab13 Gbmaj7#5 Ab13 | 0 | 2 |
| P23 | Bb9 Bb9 Ebm(maj7) Ebm(maj7) | 8 | 402 |
| P23 | Bb9 Bb9 Ebm(maj7) Fm7 | 0 | 13 |
| P23 | Bb9 Bb9 Ebm(maj7) Fm7 Ab13 Ebm(maj7) Bb9 Ab13 | 0 | 4 |
| P23 | Bb9 Ebm(maj7) Ab13 Bb9 | 0 | 12 |
| P23 | Bb9 Ebm(maj7) Ab13 Bb9 Fm7 Ab13 Ebm(maj7) Ab13 | 0 | 4 |
| P23 | Bb9 Ebm(maj7) Ab13 Bb9 Fm7 Ab13 Gbmaj7#5 Ab13 | 0 | 1 |
| P23 | Bb9 Ebm(maj7) Ab13 Bb9 Fm7 Ebm(maj7) Bb9 Fm7 | 0 | 9 |
| P23 | Bb9 Ebm(maj7) Ab13 Bb9 Gbmaj7#5 Ab13 Bb9 Ab13 | 0 | 1 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 | 1 | 58 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Ab13 Bb9 Gbmaj7#5 Ab13 | 0 | 1 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Ab13 Ebm(maj7) Bb9 Ab13 | 0 | 1 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Ab13 Gbmaj7#5 Bb9 Ab13 | 0 | 1 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Fm7 Ab13 Gbmaj7#5 Ab13 | 0 | 9 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Fm7 Bb9 Gbmaj7#5 Ab13 | 0 | 2 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Gbmaj7#5 Ab13 Bb9 Ab13 | 1 | 19 |
| P23 | Bb9 Ebm(maj7) Ab13 Fm7 Gbmaj7#5 Ab13 Gbmaj7#5 Ab13 | 0 | 15 |
| P23 | Bb9 Ebm(maj7) Bb9 Ab13 Ab13 Bb9 Fm7 Ab13 | 0 | 2 |
| P23 | Bb9 Ebm(maj7) Bb9 Ab13 Fm7 Ebm(maj7) Bb9 Fm7 | 0 | 2 |
| P23 | Bb9 Ebm(maj7) Bb9 Ebm(maj7) | 8 | 395 |
| P23 | Bb9 Ebm(maj7) Fm7 Bb9 | 0 | 8 |
| P23 | Bb9 Ebm(maj7) Fm7 Bb9 Ab13 Ebm(maj7) Bb9 Ab13 | 0 | 6 |
| P24 | C Bb C Fm Gm Fm C Gm | 0 | 2 |
| P24 | C C Fm Bb | 4 | 38 |
| P24 | C C Fm Bb Bb Fm C Gm | 1 | 10 |
| P24 | C C Fm Bb Gm Fm C Gm | 3 | 22 |
| P24 | C C Fm Fm | 39 | 588 |
| P24 | C C Fm Gm | 0 | 15 |
| P24 | C C Fm Gm Bb Fm C Bb | 1 | 20 |
| P24 | C Fm Bb C | 2 | 27 |
| P24 | C Fm Bb C Bb Fm C Gm | 0 | 6 |
| P24 | C Fm Bb C Gm C Bb Fm | 0 | 2 |
| P24 | C Fm Bb C Gm Fm C Gm | 1 | 30 |
| P24 | C Fm Bb Gm | 7 | 96 |
| P24 | C Fm Bb Gm Bb Ddim C Bb | 2 | 4 |
| P24 | C Fm Bb Gm Bb Fm C Bb | 5 | 65 |
| P24 | C Fm Bb Gm Gm C Ddim Bb | 0 | 4 |
| P24 | C Fm Bb Gm Gm Ddim C Bb | 0 | 19 |
| P24 | C Fm Bb Gm Gm Ddim C Gm | 0 | 2 |
| P24 | C Fm C Bb Gm Fm C Gm | 0 | 4 |
| P24 | C Fm C Fm | 39 | 588 |
| P24 | C Fm Gm C | 3 | 35 |
| P24 | C Fm Gm C Bb Fm C Bb | 1 | 25 |
| P25 | C7 Bb7 C7 Fm(maj7) Gm7 Fm(maj7) C7 Gm7 | 0 | 4 |
| P25 | C7 C7 Fm(maj7) Bb7 | 1 | 22 |
| P25 | C7 C7 Fm(maj7) Bb7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | 0 | 5 |
| P25 | C7 C7 Fm(maj7) Bb7 Bb7 Fm(maj7) C7 Gm7 | 0 | 1 |
| P25 | C7 C7 Fm(maj7) Bb7 Gm7 Bb7 Abmaj7#5 Bb7 | 0 | 1 |
| P25 | C7 C7 Fm(maj7) Bb7 Gm7 Bb7 Fm(maj7) Bb7 | 0 | 4 |
| P25 | C7 C7 Fm(maj7) Bb7 Gm7 C7 Bb7 Fm(maj7) | 0 | 1 |
| P25 | C7 C7 Fm(maj7) Bb7 Gm7 Fm(maj7) C7 Gm7 | 0 | 3 |
| P25 | C7 C7 Fm(maj7) Fm(maj7) | 12 | 426 |
| P25 | C7 C7 Fm(maj7) Gm7 | 0 | 7 |
| P25 | C7 C7 Fm(maj7) Gm7 Bb7 Fm(maj7) C7 Bb7 | 0 | 5 |
| P25 | C7 Fm(maj7) Bb7 C7 | 0 | 15 |
| P25 | C7 Fm(maj7) Bb7 C7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | 0 | 4 |
| P25 | C7 Fm(maj7) Bb7 C7 Abmaj7#5 Bb7 C7 Bb7 | 0 | 2 |
| P25 | C7 Fm(maj7) Bb7 C7 Gm7 Bb7 Abmaj7#5 Bb7 | 0 | 2 |
| P25 | C7 Fm(maj7) Bb7 C7 Gm7 Bb7 Fm(maj7) Bb7 | 0 | 3 |
| P25 | C7 Fm(maj7) Bb7 C7 Gm7 C7 Bb7 Fm(maj7) | 0 | 1 |
| P25 | C7 Fm(maj7) Bb7 C7 Gm7 Fm(maj7) C7 Gm7 | 0 | 6 |
| P25 | C7 Fm(maj7) Bb7 Gm7 | 1 | 56 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | 0 | 15 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Abmaj7#5 Bb7 C7 Bb7 | 0 | 8 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Bb7 Abmaj7#5 C7 Bb7 | 0 | 2 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Bb7 C7 Abmaj7#5 Bb7 | 0 | 1 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Bb7 Fm(maj7) C7 Bb7 | 0 | 2 |
| P25 | C7 Fm(maj7) Bb7 Gm7 Gm7 Bb7 Abmaj7#5 Bb7 | 0 | 14 |
| P25 | C7 Fm(maj7) C7 Bb7 Abmaj7#5 Bb7 Abmaj7#5 Bb7 | 1 | 4 |
| P25 | C7 Fm(maj7) C7 Bb7 Gm7 Fm(maj7) C7 Gm7 | 0 | 4 |
| P25 | C7 Fm(maj7) C7 Fm(maj7) | 12 | 423 |
| P25 | C7 Fm(maj7) Gm7 C7 | 0 | 16 |
| P25 | C7 Fm(maj7) Gm7 C7 Bb7 Fm(maj7) C7 Bb7 | 0 | 7 |
| P26 | C9 Bb13 C9 Fm(maj7) Gm7 Fm(maj7) C9 Gm7 | 0 | 2 |
| P26 | C9 C9 Fm(maj7) Bb13 | 0 | 20 |
| P26 | C9 C9 Fm(maj7) Bb13 Abmaj7#5 Bb13 Abmaj7#5 Bb13 | 0 | 5 |
| P26 | C9 C9 Fm(maj7) Bb13 Bb13 Fm(maj7) C9 Gm7 | 0 | 1 |
| P26 | C9 C9 Fm(maj7) Bb13 Gm7 Bb13 Abmaj7#5 Bb13 | 0 | 1 |
| P26 | C9 C9 Fm(maj7) Bb13 Gm7 Bb13 Fm(maj7) Bb13 | 0 | 4 |
| P26 | C9 C9 Fm(maj7) Bb13 Gm7 C9 Bb13 Fm(maj7) | 0 | 1 |
| P26 | C9 C9 Fm(maj7) Bb13 Gm7 Fm(maj7) C9 Gm7 | 0 | 3 |
| P26 | C9 C9 Fm(maj7) Fm(maj7) | 8 | 402 |
| P26 | C9 C9 Fm(maj7) Gm7 | 0 | 8 |
| P26 | C9 C9 Fm(maj7) Gm7 Bb13 Fm(maj7) C9 Bb13 | 0 | 5 |
| P26 | C9 Fm(maj7) Bb13 C9 | 0 | 14 |
| P26 | C9 Fm(maj7) Bb13 C9 Abmaj7#5 Bb13 Abmaj7#5 Bb13 | 0 | 4 |
| P26 | C9 Fm(maj7) Bb13 C9 Abmaj7#5 Bb13 C9 Bb13 | 0 | 2 |
| P26 | C9 Fm(maj7) Bb13 C9 Gm7 Bb13 Abmaj7#5 Bb13 | 0 | 2 |
| P26 | C9 Fm(maj7) Bb13 C9 Gm7 Bb13 Fm(maj7) Bb13 | 0 | 3 |
| P26 | C9 Fm(maj7) Bb13 C9 Gm7 C9 Bb13 Fm(maj7) | 0 | 1 |
| P26 | C9 Fm(maj7) Bb13 C9 Gm7 Fm(maj7) C9 Gm7 | 0 | 6 |
| P26 | C9 Fm(maj7) Bb13 Gm7 | 1 | 56 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Abmaj7#5 Bb13 Abmaj7#5 Bb13 | 0 | 18 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Abmaj7#5 Bb13 C9 Bb13 | 0 | 8 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Bb13 Abmaj7#5 C9 Bb13 | 0 | 1 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Bb13 C9 Abmaj7#5 Bb13 | 0 | 1 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Bb13 Fm(maj7) C9 Bb13 | 0 | 2 |
| P26 | C9 Fm(maj7) Bb13 Gm7 Gm7 Bb13 Abmaj7#5 Bb13 | 1 | 16 |
| P26 | C9 Fm(maj7) C9 Bb13 Abmaj7#5 Bb13 Abmaj7#5 Bb13 | 0 | 2 |
| P26 | C9 Fm(maj7) C9 Bb13 Gm7 Fm(maj7) C9 Gm7 | 0 | 2 |
| P26 | C9 Fm(maj7) C9 Fm(maj7) | 8 | 399 |
| P26 | C9 Fm(maj7) Gm7 C9 | 1 | 19 |
| P26 | C9 Fm(maj7) Gm7 C9 Bb13 Fm(maj7) C9 Bb13 | 0 | 7 |
| P27 | F# Bm C#m F# | 2 | 27 |
| P27 | F# Bm C#m F# E Bm F# E | 1 | 20 |
| P27 | F# Bm E C#m | 7 | 96 |
| P27 | F# Bm E C#m C#m D+ F# E | 0 | 1 |
| P27 | F# Bm E C#m C#m F# G#dim C#m | 0 | 2 |
| P27 | F# Bm E C#m C#m G#dim F# E | 0 | 16 |
| P27 | F# Bm E C#m E Bm F# E | 7 | 73 |
| P27 | F# Bm E C#m E D+ F# E | 0 | 2 |
| P27 | F# Bm E C#m E F# D+ E | 0 | 2 |
| P27 | F# Bm E F# | 2 | 32 |
| P27 | F# Bm E F# C#m Bm F# C#m | 4 | 24 |
| P27 | F# Bm E F# E Bm F# C#m | 2 | 12 |
| P27 | F# Bm F# Bm | 39 | 588 |
| P27 | F# Bm F# E C#m Bm F# C#m | 0 | 2 |
| P27 | F# E F# Bm C#m Bm F# C#m | 0 | 4 |
| P27 | F# F# Bm Bm | 39 | 588 |
| P27 | F# F# Bm C#m | 1 | 25 |
| P27 | F# F# Bm C#m E Bm F# E | 1 | 20 |
| P27 | F# F# Bm E | 5 | 43 |
| P27 | F# F# Bm E C#m Bm F# C#m | 0 | 29 |
| P27 | F# F# Bm E E Bm F# C#m | 0 | 12 |
| P28 | F#7 Bm(maj7) C#m7 F#7 | 0 | 13 |
| P28 | F#7 Bm(maj7) C#m7 F#7 E7 Bm(maj7) F#7 E7 | 0 | 4 |
| P28 | F#7 Bm(maj7) E7 C#m7 | 1 | 58 |
| P28 | F#7 Bm(maj7) E7 C#m7 C#m7 E7 Dmaj7#5 E7 | 0 | 10 |
| P28 | F#7 Bm(maj7) E7 C#m7 C#m7 F#7 Dmaj7#5 E7 | 0 | 4 |
| P28 | F#7 Bm(maj7) E7 C#m7 Dmaj7#5 E7 Dmaj7#5 E7 | 0 | 10 |
| P28 | F#7 Bm(maj7) E7 C#m7 Dmaj7#5 E7 F#7 E7 | 0 | 8 |
| P28 | F#7 Bm(maj7) E7 C#m7 E7 Dmaj7#5 F#7 E7 | 0 | 1 |
| P28 | F#7 Bm(maj7) E7 C#m7 E7 F#7 Dmaj7#5 E7 | 0 | 1 |
| P28 | F#7 Bm(maj7) E7 F#7 | 0 | 18 |
| P28 | F#7 Bm(maj7) E7 F#7 C#m7 Bm(maj7) F#7 C#m7 | 0 | 10 |
| P28 | F#7 Bm(maj7) E7 F#7 C#m7 E7 Bm(maj7) E7 | 0 | 5 |
| P28 | F#7 Bm(maj7) E7 F#7 C#m7 E7 Dmaj7#5 E7 | 0 | 2 |
| P28 | F#7 Bm(maj7) E7 F#7 C#m7 F#7 E7 Bm(maj7) | 0 | 1 |
| P28 | F#7 Bm(maj7) E7 F#7 Dmaj7#5 E7 Dmaj7#5 E7 | 0 | 1 |
| P28 | F#7 Bm(maj7) E7 F#7 Dmaj7#5 E7 F#7 E7 | 0 | 1 |
| P28 | F#7 Bm(maj7) E7 F#7 E7 Bm(maj7) F#7 C#m7 | 0 | 1 |
| P28 | F#7 Bm(maj7) F#7 Bm(maj7) | 12 | 423 |
| P28 | F#7 Bm(maj7) F#7 E7 Dmaj7#5 E7 F#7 E7 | 0 | 4 |
| P28 | F#7 E7 F#7 Bm(maj7) C#m7 Bm(maj7) F#7 C#m7 | 1 | 6 |
| P28 | F#7 E7 F#7 Bm(maj7) Dmaj7#5 E7 F#7 E7 | 0 | 2 |
| P28 | F#7 F#7 Bm(maj7) Bm(maj7) | 12 | 426 |
| P28 | F#7 F#7 Bm(maj7) C#m7 | 0 | 12 |
| P28 | F#7 F#7 Bm(maj7) C#m7 E7 Bm(maj7) F#7 E7 | 0 | 7 |
| P28 | F#7 F#7 Bm(maj7) E7 | 1 | 23 |
| P28 | F#7 F#7 Bm(maj7) E7 C#m7 Bm(maj7) F#7 C#m7 | 0 | 12 |
| P28 | F#7 F#7 Bm(maj7) E7 C#m7 E7 Bm(maj7) E7 | 0 | 6 |
| P28 | F#7 F#7 Bm(maj7) E7 C#m7 E7 Dmaj7#5 E7 | 0 | 1 |
| P28 | F#7 F#7 Bm(maj7) E7 C#m7 F#7 E7 Bm(maj7) | 0 | 1 |
| P28 | F#7 F#7 Bm(maj7) E7 Dmaj7#5 E7 Dmaj7#5 E7 | 0 | 1 |
| P28 | F#7 F#7 Bm(maj7) E7 Dmaj7#5 E7 F#7 E7 | 0 | 1 |
| P29 | F#9 Bm(maj7) C#m7 F#9 | 1 | 16 |
| P29 | F#9 Bm(maj7) C#m7 F#9 E13 Bm(maj7) F#9 E13 | 0 | 4 |
| P29 | F#9 Bm(maj7) E13 C#m7 | 1 | 58 |
| P29 | F#9 Bm(maj7) E13 C#m7 C#m7 E13 Dmaj7#5 E13 | 0 | 12 |
| P29 | F#9 Bm(maj7) E13 C#m7 C#m7 F#9 Dmaj7#5 E13 | 0 | 5 |
| P29 | F#9 Bm(maj7) E13 C#m7 Dmaj7#5 E13 Dmaj7#5 E13 | 1 | 12 |
| P29 | F#9 Bm(maj7) E13 C#m7 Dmaj7#5 E13 F#9 E13 | 0 | 7 |
| P29 | F#9 Bm(maj7) E13 C#m7 E13 Dmaj7#5 F#9 E13 | 0 | 2 |
| P29 | F#9 Bm(maj7) E13 C#m7 E13 F#9 Dmaj7#5 E13 | 0 | 1 |
| P29 | F#9 Bm(maj7) E13 F#9 | 0 | 16 |
| P29 | F#9 Bm(maj7) E13 F#9 C#m7 Bm(maj7) F#9 C#m7 | 0 | 8 |
| P29 | F#9 Bm(maj7) E13 F#9 C#m7 E13 Bm(maj7) E13 | 0 | 5 |
| P29 | F#9 Bm(maj7) E13 F#9 C#m7 E13 Dmaj7#5 E13 | 0 | 2 |
| P29 | F#9 Bm(maj7) E13 F#9 C#m7 F#9 E13 Bm(maj7) | 0 | 1 |
| P29 | F#9 Bm(maj7) E13 F#9 Dmaj7#5 E13 Dmaj7#5 E13 | 0 | 1 |
| P29 | F#9 Bm(maj7) E13 F#9 Dmaj7#5 E13 F#9 E13 | 0 | 1 |
| P29 | F#9 Bm(maj7) E13 F#9 E13 Bm(maj7) F#9 C#m7 | 0 | 1 |
| P29 | F#9 Bm(maj7) F#9 Bm(maj7) | 7 | 397 |
| P29 | F#9 Bm(maj7) F#9 E13 Dmaj7#5 E13 F#9 E13 | 0 | 2 |
| P29 | F#9 E13 F#9 Bm(maj7) C#m7 Bm(maj7) F#9 C#m7 | 0 | 3 |
| P29 | F#9 E13 F#9 Bm(maj7) Dmaj7#5 E13 F#9 E13 | 0 | 1 |
| P29 | F#9 F#9 Bm(maj7) Bm(maj7) | 8 | 402 |
| P29 | F#9 F#9 Bm(maj7) C#m7 | 0 | 13 |
| P29 | F#9 F#9 Bm(maj7) C#m7 E13 Bm(maj7) F#9 E13 | 0 | 7 |
| P29 | F#9 F#9 Bm(maj7) E13 | 0 | 22 |
| P29 | F#9 F#9 Bm(maj7) E13 C#m7 Bm(maj7) F#9 C#m7 | 0 | 11 |
| P29 | F#9 F#9 Bm(maj7) E13 C#m7 E13 Bm(maj7) E13 | 0 | 6 |
| P29 | F#9 F#9 Bm(maj7) E13 C#m7 E13 Dmaj7#5 E13 | 0 | 1 |
| P29 | F#9 F#9 Bm(maj7) E13 C#m7 F#9 E13 Bm(maj7) | 0 | 1 |
| P29 | F#9 F#9 Bm(maj7) E13 Dmaj7#5 E13 Dmaj7#5 E13 | 0 | 1 |
| P29 | F#9 F#9 Bm(maj7) E13 Dmaj7#5 E13 F#9 E13 | 0 | 1 |
| P30 | Bb Bb Ebm Cb | 0 | 18 |
| P30 | Bb Cb Bb Ebm Abm Cb Bb Abm | 1 | 2 |
| P30 | Bb Cb Bb Ebm Abm Cb Bb Cb | 0 | 6 |
| P30 | Bb Cb Bb Ebm Cb Abm Bb Cb | 0 | 4 |
| P30 | Bb Cb Bb Ebm Cb Bb Abm Cb | 0 | 2 |
| P30 | Bb Ebm Abm Bb | 1 | 2 |
| P30 | Bb Ebm Bb Abm Abm Bb Cb Abm | 0 | 4 |
| P30 | Bb Ebm Bb Abm Cb Abm Bb Cb | 0 | 7 |
| P30 | Bb Ebm Cb Bb | 2 | 32 |
| P30 | Bb Ebm Cb Bb Abm Bb Cb Abm | 0 | 2 |
| P30 | Bb Ebm Cb Bb Cb Abm Bb Cb | 0 | 5 |
| P30 | Bb Ebm Cb Bb Cb Bb Abm Cb | 0 | 4 |
| P31 | Bb7 Bb7 Ebm(maj7) Cbmaj7 | 0 | 6 |
| P31 | Bb7 Ebm(maj7) Bb7 Abm7 Abm7 Bb7 Cbmaj7 Abm7 | 0 | 3 |
| P31 | Bb7 Ebm(maj7) Bb7 Abm7 Cbmaj7 Abm7 Bb7 Cbmaj7 | 0 | 7 |
| P31 | Bb7 Ebm(maj7) Cbmaj7 Bb7 | 0 | 16 |
| P31 | Bb7 Ebm(maj7) Cbmaj7 Bb7 Cbmaj7 Abm7 Bb7 Cbmaj7 | 0 | 2 |
| P31 | Bb7 Ebm(maj7) Cbmaj7 Bb7 Cbmaj7 Bb7 Abm7 Cbmaj7 | 0 | 1 |
| P32 | Bb7b9 Bb7b9 Ebm(maj7) Cbmaj7 | 0 | 10 |
| P32 | Bb7b9 Ebm(maj7) Bb7b9 Abm9 Abm9 Bb7b9 Cbmaj7 Abm9 | 0 | 2 |
| P32 | Bb7b9 Ebm(maj7) Bb7b9 Abm9 Cbmaj7 Abm9 Bb7b9 Cbmaj7 | 0 | 4 |
| P32 | Bb7b9 Ebm(maj7) Cbmaj7 Bb7b9 | 2 | 24 |
| P32 | Bb7b9 Ebm(maj7) Cbmaj7 Bb7b9 Cbmaj7 Abm9 Bb7b9 Cbmaj7 | 1 | 4 |
| P32 | Bb7b9 Ebm(maj7) Cbmaj7 Bb7b9 Cbmaj7 Bb7b9 Abm9 Cbmaj7 | 0 | 2 |
| P33 | C C Fm Db | 0 | 15 |
| P33 | C C Fm Db Bbm Db C Bbm | 0 | 1 |
| P33 | C C Fm Db Db Bbm C Db | 0 | 2 |
| P33 | C C Fm Db Db C Bbm Db | 0 | 1 |
| P33 | C Db C Fm Bbm Db C Db | 0 | 6 |
| P33 | C Db C Fm Db C Bbm Db | 1 | 12 |
| P33 | C Fm C Bbm Bbm C Db Bbm | 0 | 4 |
| P33 | C Fm C Bbm Db Bbm C Db | 1 | 9 |
| P33 | C Fm Db C | 3 | 39 |
| P33 | C Fm Db C Bbm C Db Bbm | 0 | 1 |
| P33 | C Fm Db C Db Bbm C Db | 0 | 1 |
| P33 | C Fm Db C Db C Bbm Db | 0 | 2 |
| P34 | C7 C7 Fm(maj7) Dbmaj7 | 0 | 7 |
| P34 | C7 C7 Fm(maj7) Dbmaj7 Bbm7 Dbmaj7 C7 Bbm7 | 0 | 1 |
| P34 | C7 C7 Fm(maj7) Dbmaj7 Dbmaj7 C7 Bbm7 Dbmaj7 | 0 | 1 |
| P34 | C7 Dbmaj7 C7 Fm(maj7) Dbmaj7 C7 Bbm7 Dbmaj7 | 0 | 1 |
| P34 | C7 Fm(maj7) C7 Bbm7 Bbm7 C7 Dbmaj7 Bbm7 | 0 | 5 |
| P34 | C7 Fm(maj7) C7 Bbm7 Dbmaj7 Bbm7 C7 Dbmaj7 | 1 | 7 |
| P34 | C7 Fm(maj7) Dbmaj7 C7 | 0 | 22 |
| P34 | C7 Fm(maj7) Dbmaj7 C7 Bbm7 C7 Dbmaj7 Bbm7 | 0 | 1 |
| P34 | C7 Fm(maj7) Dbmaj7 C7 Dbmaj7 Bbm7 C7 Dbmaj7 | 0 | 1 |
| P35 | C7b9 C7b9 Fm(maj7) Dbmaj7 | 1 | 12 |
| P35 | C7b9 C7b9 Fm(maj7) Dbmaj7 Bbm9 Dbmaj7 C7b9 Bbm9 | 0 | 2 |
| P35 | C7b9 C7b9 Fm(maj7) Dbmaj7 Dbmaj7 C7b9 Bbm9 Dbmaj7 | 0 | 2 |
| P35 | C7b9 Dbmaj7 C7b9 Fm(maj7) Dbmaj7 C7b9 Bbm9 Dbmaj7 | 0 | 1 |
| P35 | C7b9 Fm(maj7) C7b9 Bbm9 Bbm9 C7b9 Dbmaj7 Bbm9 | 0 | 3 |
| P35 | C7b9 Fm(maj7) C7b9 Bbm9 Dbmaj7 Bbm9 C7b9 Dbmaj7 | 0 | 5 |
| P35 | C7b9 Fm(maj7) Dbmaj7 C7b9 | 2 | 27 |
| P35 | C7b9 Fm(maj7) Dbmaj7 C7b9 Bbm9 C7b9 Dbmaj7 Bbm9 | 0 | 2 |
| P35 | C7b9 Fm(maj7) Dbmaj7 C7b9 Dbmaj7 Bbm9 C7b9 Dbmaj7 | 1 | 2 |
| P36 | F# Bm F# Em Em F# G Em | 0 | 6 |
| P36 | F# Bm F# Em G Em F# G | 1 | 7 |
| P36 | F# Bm G F# | 1 | 36 |
| P36 | F# Bm G F# G Em F# G | 0 | 3 |
| P36 | F# Bm G F# G F# Em G | 0 | 3 |
| P36 | F# F# Bm G | 1 | 11 |
| P36 | F# F# Bm G G F# Em G | 0 | 1 |
| P36 | F# G F# Bm Em G F# G | 0 | 2 |
| P36 | F# G F# Bm G F# Em G | 0 | 8 |
| P37 | F#7 Bm(maj7) F#7 Em7 Em7 F#7 Gmaj7 Em7 | 0 | 4 |
| P37 | F#7 Bm(maj7) F#7 Em7 Gmaj7 Em7 F#7 Gmaj7 | 1 | 6 |
| P37 | F#7 Bm(maj7) Gmaj7 F#7 | 0 | 20 |
| P37 | F#7 Bm(maj7) Gmaj7 F#7 Gmaj7 Em7 F#7 Gmaj7 | 0 | 2 |
| P37 | F#7 Bm(maj7) Gmaj7 F#7 Gmaj7 F#7 Em7 Gmaj7 | 0 | 2 |
| P37 | F#7 F#7 Bm(maj7) Gmaj7 | 0 | 5 |
| P37 | F#7 F#7 Bm(maj7) Gmaj7 Gmaj7 F#7 Em7 Gmaj7 | 0 | 1 |
| P38 | F#7b9 Bm(maj7) F#7b9 Em9 Em9 F#7b9 Gmaj7 Em9 | 0 | 3 |
| P38 | F#7b9 Bm(maj7) F#7b9 Em9 Gmaj7 Em9 F#7b9 Gmaj7 | 0 | 4 |
| P38 | F#7b9 Bm(maj7) Gmaj7 F#7b9 | 1 | 26 |
| P38 | F#7b9 Bm(maj7) Gmaj7 F#7b9 Gmaj7 Em9 F#7b9 Gmaj7 | 0 | 4 |
| P38 | F#7b9 Bm(maj7) Gmaj7 F#7b9 Gmaj7 F#7b9 Em9 Gmaj7 | 1 | 4 |
| P38 | F#7b9 F#7b9 Bm(maj7) Gmaj7 | 2 | 9 |
| P38 | F#7b9 F#7b9 Bm(maj7) Gmaj7 Gmaj7 F#7b9 Em9 Gmaj7 | 0 | 2 |

</details>

## Printed details

<details>
<summary>Every distinct spelling, number, note, abbreviation, length or line issue with an example</summary>

| Check | Result | First | All | One example |
|---|---|---|---|---|
| length | one | 2892 | 70452 | C major lowriff Cmaj7 Cmaj7 G/C G/C |
| simplified | Cm13 as Cm7 omits D F A | 16 | 804 | C dorian lowriff Cm13 Cm13 Cm13 Cm13 |
| simplified | C7sus4b9 as C7sus4 omits Db | 206 | 7244 | C phrygian lowriff C7sus4b9 C7sus4b9 C7sus4b9 C7sus4b9 |
| simplified | Cmaj7#11 as Cmaj7 omits F# | 118 | 2832 | C lydian lowriff Cmaj7#11 Cmaj7#11 Cmaj7#11 Cmaj7#11 |
| simplified | Ebmaj7#5 as Ebaug omits D | 63 | 2549 | C harmonicMinor lowriff Cm(maj7) Ebmaj7#5 Abmaj7 G7 |
| simplified | Cm6/9 as Cm6 omits D | 93 | 5071 | C melodicMinor lowriff Cm6/9 Cm6/9 Cm6/9 Cm6/9 |
| simplified | Abmaj7#5 as Abaug omits G | 163 | 6915 | C phrygianDominant lowriff C7 Bbm7 Abmaj7#5 Dbmaj7 |
| simplified | C9#11 as C7 omits D F# | 118 | 2832 | C lydianDominant lowriff C9#11 C9#11 C9#11 C9#11 |
| simplified | Bbmaj7#5 as Bbaug omits A | 52 | 2258 | C lydianDominant lowriff C7 Bbmaj7#5 D7 C7 |
| simplified | Abmaj7#5/C as Abaug omits G | 20 | 828 | C mixolydianFlat6 lowriff C7 C7 Abmaj7#5/C Abmaj7#5/C |
| simplified | F#m13 as F#m7 omits G# B D# | 16 | 804 | F# dorian lowriff F#m13 F#m13 F#m13 F#m13 |
| simplified | F#7sus4b9 as F#7sus4 omits G | 205 | 7238 | F# phrygian lowriff F#7sus4b9 F#7sus4b9 F#7sus4b9 F#7sus4b9 |
| simplified | Gbmaj7#11 as Gbmaj7 omits C | 118 | 2832 | Gb lydian lowriff Gbmaj7#11 Gbmaj7#11 Gbmaj7#11 Gbmaj7#11 |
| simplified | Amaj7#5 as Aaug omits G# | 58 | 2521 | F# harmonicMinor lowriff F#m(maj7) Amaj7#5 Dmaj7 C#7 |
| simplified | F#m6/9 as F#m6 omits G# | 96 | 5088 | F# melodicMinor lowriff F#m6/9 F#m6/9 F#m6/9 F#m6/9 |
| simplified | Dmaj7#5 as Daug omits C# | 100 | 4634 | F# phrygianDominant lowriff F#7 Em7 Dmaj7#5 Gmaj7 |
| simplified | F#9#11 as F#7 omits G# B# | 118 | 2832 | F# lydianDominant lowriff F#9#11 F#9#11 F#9#11 F#9#11 |
| simplified | Emaj7#5 as Eaug omits D# | 53 | 2253 | F# lydianDominant lowriff F#7 G#7 Emaj7#5 F#7 |
| simplified | Dmaj7#5/F# as Daug omits C# | 20 | 828 | F# mixolydianFlat6 lowriff F#7 F#7 Dmaj7#5/F# Dmaj7#5/F# |
| simplified | Bbm13 as Bbm7 omits C Eb G | 16 | 804 | Bb dorian lowriff Bbm13 Bbm13 Bbm13 Bbm13 |
| simplified | Bb7sus4b9 as Bb7sus4 omits Cb | 205 | 7242 | Bb phrygian lowriff Bb7sus4b9 Bb7sus4b9 Bb7sus4b9 Bb7sus4b9 |
| simplified | Bbmaj7#11 as Bbmaj7 omits E | 118 | 2832 | Bb lydian lowriff Bbmaj7#11 Bbmaj7#11 Bbmaj7#11 Bbmaj7#11 |
| simplified | Dbmaj7#5 as Dbaug omits C | 50 | 2531 | Bb harmonicMinor lowriff Bbm(maj7) Dbmaj7#5 Gbmaj7 F7 |
| simplified | Bbm6/9 as Bbm6 omits C | 96 | 5073 | Bb melodicMinor lowriff Bbm6/9 Bbm6/9 Bbm6/9 Bbm6/9 |
| simplified | Gbmaj7#5 as Gbaug omits F | 108 | 4609 | Bb phrygianDominant lowriff Bb7 Abm7 Gbmaj7#5 Cbmaj7 |
| simplified | Bb9#11 as Bb7 omits C E | 118 | 2832 | Bb lydianDominant lowriff Bb9#11 Bb9#11 Bb9#11 Bb9#11 |
| simplified | Gbmaj7#5/Bb as Gbaug omits F | 20 | 828 | Bb mixolydianFlat6 lowriff Bb7 Bb7 Gbmaj7#5/Bb Gbmaj7#5/Bb |
| altered | Ebmaj7#5 bIIImaj7 omits #5 | 63 | 2549 | C harmonicMinor lowriff Cm(maj7) Ebmaj7#5 Abmaj7 G7 |
| altered | Abmaj7#5 bVImaj7 omits #5 | 108 | 4683 | C phrygianDominant lowriff C7 Bbm7 Abmaj7#5 Dbmaj7 |
| altered | Bbmaj7#5 bVIImaj7 omits #5 | 52 | 2258 | C lydianDominant lowriff C7 Bbmaj7#5 D7 C7 |
| altered | Abmaj7#5/C bVImaj7 omits #5 | 20 | 828 | C mixolydianFlat6 lowriff C7 C7 Abmaj7#5/C Abmaj7#5/C |
| altered | Amaj7#5 bIIImaj7 omits #5 | 58 | 2521 | F# harmonicMinor lowriff F#m(maj7) Amaj7#5 Dmaj7 C#7 |
| altered | Dmaj7#5 bVImaj7 omits #5 | 100 | 4634 | F# phrygianDominant lowriff F#7 Em7 Dmaj7#5 Gmaj7 |
| altered | Emaj7#5 bVIImaj7 omits #5 | 53 | 2253 | F# lydianDominant lowriff F#7 G#7 Emaj7#5 F#7 |
| altered | Dmaj7#5/F# bVImaj7 omits #5 | 20 | 828 | F# mixolydianFlat6 lowriff F#7 F#7 Dmaj7#5/F# Dmaj7#5/F# |
| altered | Dbmaj7#5 bIIImaj7 omits #5 | 50 | 2531 | Bb harmonicMinor lowriff Bbm(maj7) Dbmaj7#5 Gbmaj7 F7 |
| altered | Gbmaj7#5 bVImaj7 omits #5 | 108 | 4609 | Bb phrygianDominant lowriff Bb7 Abm7 Gbmaj7#5 Cbmaj7 |
| altered | Abmaj7#5 bVIImaj7 omits #5 | 55 | 2232 | Bb lydianDominant lowriff Bb7 Abmaj7#5 C7 Bb7 |
| altered | Gbmaj7#5/Bb bVImaj7 omits #5 | 20 | 828 | Bb mixolydianFlat6 lowriff Bb7 Bb7 Gbmaj7#5/Bb Gbmaj7#5/Bb |
| spelling | G#7 G# → Ab | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| spelling | Db7 Db → C# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| spelling | Eb7 Eb → D# | 59 | 1062 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm7 Db7 F#7 Db7 |
| spelling | Abm7 Ab → G# | 59 | 1062 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm7 Db7 F#7 Db7 |
| spelling | Abm Ab → G# | 0 | 354 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm Db7 F#7 Db7 |
| spelling | Db9 Db → C# | 0 | 2478 | F# blues lowriff F#9 B9 F#9 F#9 B9 B9 F#9 F#9 Db9 B9 F#9 Db9 |
| spelling | Eb9 Eb → D# | 0 | 354 | F# blues lowriff F#9 B9 F#9 F#9 B9 B9 F#9 Eb9 Abm7 Db9 F#9 Db9 |
| spelling | F#7 F# → Gb | 59 | 1416 | Bb blues lowriff Bbm7 Bbm7 Bbm7 Bbm7 Ebm7 Ebm7 Bbm7 Bbm7 F#7 F7 Bbm7 F7 |
| numbers | G#7 #V7 → bVI7 | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| numbers | Db7 bbVI7 → V7 | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| numbers | Eb7 bbVII7 → VI7 | 59 | 1062 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm7 Db7 F#7 Db7 |
| numbers | Abm7 bbiii7 → ii7 | 59 | 1062 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm7 Db7 F#7 Db7 |
| numbers | Abm bbiii → ii | 0 | 354 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm Db7 F#7 Db7 |
| numbers | Db9 bbVI7 → V7 | 0 | 2478 | F# blues lowriff F#9 B9 F#9 F#9 B9 B9 F#9 F#9 Db9 B9 F#9 Db9 |
| numbers | Eb9 bbVII7 → VI7 | 0 | 354 | F# blues lowriff F#9 B9 F#9 F#9 B9 B9 F#9 Eb9 Abm7 Db9 F#9 Db9 |
| numbers | F#7 #V7 → bVI7 | 59 | 1416 | Bb blues lowriff Bbm7 Bbm7 Bbm7 Bbm7 Ebm7 Ebm7 Bbm7 Bbm7 F#7 F7 Bbm7 F7 |
| notes | G#7 chord G# → Ab | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| notes | G#7 chord B# → C | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| notes | G#7 chord D# → Eb | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| notes | G#7 chord F# → Gb | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| notes | G#7 fit G# → Ab | 59 | 1416 | C blues lowriff Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 G#7 G7 Cm7 G7 |
| notes | Db7 chord Db → C# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Db7 chord F → E# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Db7 chord Ab → G# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Db7 chord Cb → B | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Db7 fit F → E# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Db7 fit Ab → G# | 413 | 7434 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 F#7 Db7 B7 F#7 Db7 |
| notes | Eb7 chord Eb → D# | 59 | 1062 | F# blues lowriff F#7 B7 F#7 F#7 B7 B7 F#7 Eb7 Abm7 Db7 F#7 Db7 |
| notes | Eb7 chord G → F

</details>

## Commands and real output
Run from the repository root. The two summary lines below are the start of stdout. The remaining Markdown output is reproduced in Twenty cases, First menus, All menus, Printed details, Competing cadences and the loop index. The all-menu run completed twice with identical output after tightening the display and order checks.
```sh
node dev/render/face/tools/loops-check.mjs --all --tables
```

```text
First {"cells":10797,"empty":0,"distinct":6416,"progressions":5397,"labels":15249,"uniquePull":282,"offers":32868,"bars":168288,"outside":6684,"beyond":0,"spelling":531,"numbers":531,"notes":531,"altered":707,"simplified":2324,"badLine":0,"parentLine":4383,"unsureLine":531,"matched":17366,"opening":6478,"mismatch":0,"uncertainCount":0,"home":28836,"pull":1163,"unsureHome":2869,"shape":2892,"pedal":2892,"outsideBars":29725,"noLine":0}
All {"cells":259128,"empty":0,"distinct":20139,"progressions":16649,"labels":63726,"uniquePull":886,"offers":791389,"bars":4049140,"outside":159960,"beyond":0,"spelling":12744,"numbers":12744,"notes":12744,"altered":30754,"simplified":85257,"badLine":1062,"parentLine":104736,"unsureLine":23364,"matched":414586,"opening":153718,"mismatch":0,"uncertainCount":0,"home":686922,"pull":28533,"unsureHome":75934,"shape":70452,"pedal":70452,"outsideBars":748423,"noLine":0}
```

<details>
<summary>Branch, shared handoff header and tests</summary>

```sh
git fetch --no-tags origin refs/heads/one-neck:refs/remotes/origin/one-neck && git switch -c codex/scale-loops origin/one-neck && git rev-parse HEAD && git status -sb && node -v
```

```text
Switched to a new branch 'codex/scale-loops'
62baca181ae47002979bbd3fd6595878c044787f
## codex/scale-loops
v24.22.3
```

```sh
node dev/tools/handoff.mjs
```

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
```

The handoff output above is its first two lines.

```sh
node --check dev/render/face/tools/loops-check.mjs && node dev/render/face/tools/loops-check.mjs --self-test
```

```text
PASS independent pitch, spelling, degrees, bass, cadence, line and count checks
```

The following deliberately false assertion substitutes G7♭9 for an in-scale G7. It exited 1 as intended, identifying A♭. No project data was changed.

```sh
node <<'NODE'
const assert = require('node:assert/strict')
const src = require('node:fs').readFileSync('dev/render/face/tools/loops-check.mjs','utf8')
const test = Function('assert', src.slice(src.indexOf('const keys ='),src.indexOf('// Read public page output')) +
  "\nreturn sym => outside(theory('C','major'),chord(sym))")(assert)
assert.deepEqual(test('G7'), [])
assert.deepEqual(test('G7b9'), [])
NODE
```

```text
node:assert:152
  throw new AssertionError(obj);
  ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

+ [
+   'Ab'
+ ]
- []

    at [stdin]:6:8
    at runScriptInThisContext (node:internal/vm:219:10)
    at node:internal/process/execution:451:12
    at [stdin]-wrapper:6:24
    at runScriptInContext (node:internal/process/execution:449:60)
    at evalFunction (node:internal/process/execution:283:30)
    at evalTypeScript (node:internal/process/execution:295:3)
    at node:internal/main/eval_stdin:51:5
    at Socket.<anonymous> (node:internal/process/execution:205:5)
    at Socket.emit (node:events:526:24) {
  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: [ 'Ab' ],
  expected: [],
  operator: 'deepStrictEqual',
  diff: 'simple'
}

Node.js v24.22.3
```

</details>

<details>
<summary>Raw page examples and the independent count lookup</summary>

```sh
node <<'NODE'
(async()=>{
const {over:o,forms,kit,changes,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('over','changes','forms','view-chords')
const scales=Object.keys(o.MODE),styles=o.SHELF.flatMap(g=>g[1]),keys=['C','Fs','Bb']
for (const [tonic,scale,style,moving,rich,idx] of [
  ['C','blues','swing','blues',0,3],['Fs','blues','swing','blues',null,3],
  ['C','majorPentatonic','rock','one',null,0],['C','major','rock','song',null,0],
  ['C','minorPentatonic','rock','two',null,0],['C','locrian','metal','two',null,0]]) {
  const road=o.roads(tonic,scale,style,{rich}).find(c=>c.moving===moving).items[idx]
  const f=o.make({tonic,scale,style,road}), c=forms.fromBand(f,{id:'x'})
  console.log(tonic,scale,style,moving,rich,idx+1,f.text)
  console.log(c.sections[0].bars.flat().map(b=>b.roman).join(' '),o.say(road))
}
})()
NODE
```

```text
C blues swing blues 0 4 | C7 | F7 | C7 | C7 | F7 | F7 | C7 | A7 | Dm | G7 | C7 | G7 |
I7 IV7 I7 I7 IV7 IV7 I7 VI7 ii V7 I7 V7 The jazz way home, round through VI, ii and V. Every chord is a seventh, so the blues scale rubs against all of them. That rub is the sound.
Fs blues swing blues null 4 | F#7 | B7 | F#7 | F#7 | B7 | B7 | F#7 | Eb7 | Abm7 | Db7 | F#7 | Db7 |
I7 IV7 I7 I7 IV7 IV7 I7 ♭♭VII7 ♭♭iii7 ♭♭VI7 I7 ♭♭VI7 The jazz way home, round through VI, ii and V. Every chord is a seventh, so the blues scale rubs against all of them. That rub is the sound.
C majorPentatonic rock one null 1 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 |
Imaj7 Imaj7 Imaj7 Imaj7 Cmaj7 holds B: the seventh, a half step under home.
C major rock song null 1 [A] | C | F | G | G [B] | Am | F | G | F |
I IV V V vi IV V IV F stands on the fourth, leaning down on the third. 752 classic rock songs use it.
C minorPentatonic rock two null 1 | Cm | Cm | Ab | Ab |
i i ♭VI ♭VI A♭ stands on the flat sixth, leaning down on the fifth. 283 classic rock songs use it.
C locrian metal two null 1 | Cdim | Cdim | Gb | Gb |
i° i° ♭V ♭V G♭ stands on the flat fifth, where a stable fifth should be.
```

```sh
node --input-type=module <<'NODE'
import { ROADS } from './dev/src/ensemble/roads.mjs'
console.log('rock major 1 4 5', ROADS.major['1 4 5'].rock)
console.log('rock major 1 4 5 6 4 5 4', ROADS.major['1 4 5 6 4 5 4']?.rock)
console.log('rock minor 1 6', ROADS.minor['1 6'].rock)
console.log('longest path',Math.max(...Object.values(ROADS).flatMap(v=>Object.keys(v).map(p=>p.split(' ').length))))
NODE
```

```text
rock major 1 4 5 752
rock major 1 4 5 6 4 5 4 undefined
rock minor 1 6 283
longest path 4
```

```sh
node <<'NODE'
(async()=>{
const {over:o,forms,kit,changes,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('over','changes','forms','view-chords')
const scales=Object.keys(o.MODE),styles=o.SHELF.flatMap(g=>g[1]),keys=['C','Fs','Bb']
let n=0
for(const style of styles) for(const rich of [null,0,1,2]) for(let turn=1;turn<=6;turn++){
  for (const {items,moving} of o.roads('Bb','dorian',style,{rich,turn})) {
    for (const [i,p] of items.entries()) if (/Eb7 \| Abmaj7/.test(p.text)) {
      console.log(style,rich,turn,moving,i+1,p.text)
      n++
    }
  }
}
console.log('Bb Dorian Eb7 to Abmaj7',n)
})()
NODE
```

```text
thrash 1 5 more 4 | Bbm7 | Bbm7 | Eb7 | Abmaj7 |
afrobeat null 4 more 4 | Bbm7 | Eb7 | Abmaj7 | Fm7 |
afrobeat 1 4 more 4 | Bbm7 | Eb7 | Abmaj7 | Fm7 |
Bb Dorian Eb7 to Abmaj7 3
```

```sh
node <<'NODE'
(async()=>{
const {over:o,forms,kit,changes,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('over','changes','forms','view-chords')
const scales=Object.keys(o.MODE),styles=o.SHELF.flatMap(g=>g[1]),keys=['C','Fs','Bb']
for (const [tonic,scale,style,turn,rich] of [
  ['C','locrian','metal',1,null], ['Bb','dorian','thrash',5,1], ['C','phrygianDominant','neosoul',1,null]]) {
  const lists=o.roads(tonic,scale,style,{turn,rich})
  for(const {items,moving} of lists) if (['more','one'].includes(moving))
    for (const [i,p] of items.entries()) console.log(tonic,scale,style,moving,i+1,p.text)
}
})()
NODE
```

```text
C locrian metal one 1 | Cm7b5 | Cm7b5 | Cm7b5 | Cm7b5 |
C locrian metal one 2 | Cm7b5 | Cm7b5 | Gb/C | Gb/C |
C locrian metal more 1 | Cdim | Gb | Cdim | Db |
C locrian metal more 2 | Cdim | Cdim | Bbm | Gb |
C locrian metal more 3 | Cdim | Cdim | Ebm | Bbm |
C locrian metal more 4 | Cdim | Fm | Cdim | Gb |
Bb dorian thrash one 1 | Bbm6 | Bbm6 | Bbm6 | Bbm6 |
Bb dorian thrash one 2 | Bbm6 | Bbm6 | Eb7/Bb | Eb7/Bb |
Bb dorian thrash more 1 | Bbm7 | Dbmaj7 | Eb7 | Bbm7 |
Bb dorian thrash more 2 | Bbm7 | Abmaj7 | Dbmaj7 | Eb7 |
Bb dorian thrash more 3 | Bbm7 | Bbm7 | Fm7 | Eb7 |
Bb dorian thrash more 4 | Bbm7 | Bbm7 | Eb7 | Abmaj7 |
C phrygianDominant neosoul one 1 | C7b9 | C7b9 | C7b9 | C7b9 |
C phrygianDominant neosoul one 2 | C7b9 | C7b9 | Dbmaj7/C | Dbmaj7/C |
C phrygianDominant neosoul more 1 | C7b9 | C7b9 | Dbmaj7 | Bbm9 |
C phrygianDominant neosoul more 2 | C7b9 | Bbm9 | Abmaj7#5 | Dbmaj7 |
C phrygianDominant neosoul more 3 | C7b9 | Gm7b5 | Bbm9 | Dbmaj7 |
C phrygianDominant neosoul more 4 | C7b9 | C7b9 | Fm(maj7) | Dbmaj7 |
```

</details>

<details>
<summary>Cross-check of all first-menu records</summary>

During development the workers initially missed the all-menu flag. The main thread now passes it explicitly and verifies the 24× cell count. A separate ledger run caught an in-place sort of the expected lengths. The final check requires the exact menu order on every call. This rerun checks the offer count, spelling overlap, outside scale families, the song counts and the precise bars behind every first-menu pull.

```sh
set -o pipefail
node dev/render/face/tools/loops-check.mjs --jsonl | node -e '
const assert = require("node:assert/strict")
const rows = require("node:readline").createInterface({input:process.stdin})
const keys = {}, reasons = {}, seen = new Set(), bad = new Set()
let n = 0, pulls = 0, outside = 0, opening = 0, fullData = 0
rows.on("line", line => {
  const x = JSON.parse(line), id = [x.key,x.scale,x.chords].join("|")
  const k = keys[x.key] ??= {offers:0, distinct:0}
  n++; k.offers++
  if (!seen.has(id)) { k.distinct++; seen.add(id) }
  if (x.outside.length) outside++
  if (x.use.status === "opening") {
    opening++
    assert.equal(x.use.count, x.use.shortCount)
    if (x.use.fullCount) fullData++
  }
  if (x.centre.result === "uncertain")
    for (const s of x.centre.reasons) {const t=s.includes("→")?"weak arrival":s; reasons[t]=(reasons[t]||0)+1}
  if (x.centre.result === "pull") {
    pulls++; bad.add(id)
    const b = x.chords.split(" ")
    for (const p of x.centre.pulls) {
      assert.equal(b[p.from-1]+" → "+b[p.to-1],p.pair)
      assert.equal(p.from%b.length+1,p.to)
    }
  }
  assert.equal(!!x.spelling.length,!!x.romanIssues.length)
  assert.equal(!!x.spelling.length,!!x.noteIssues.length)
  if (x.outside.length) assert.ok(/Pentatonic|blues/.test(x.scale))
})
rows.on("close",()=>{assert.equal(n,32868); console.log(JSON.stringify({keys,n,outside,opening,fullData,pulls,distinctPulls:bad.size,reasons}))})
'
```

```text
{"keys":{"C":{"offers":10949,"distinct":2142},"Fs":{"offers":10957,"distinct":2147},"Bb":{"offers":10962,"distinct":2127}},"n":32868,"outside":6684,"opening":6478,"fullData":0,"pulls":1163,"distinctPulls":282,"reasons":{"weak arrival":1154,"starts away from home":45,"no stable major or minor home triad":2262}}
```

</details>

<details>
<summary>Final cross-check of the ranked pairs, cadence index and branch</summary>

```sh
node <<'NODE'
(async()=>{
const {over:o}=await require('./dev/render/face/tools/engines.cjs').load('over')
const assert=require('node:assert/strict')
const md=require('fs').readFileSync('dev/project/handoffs/jobs/scale-loops.md','utf8')
const rows=(h)=>md.split('## '+h+'\n')[1].trimStart().split('## ')[0].split('\n\n').find(t=>t.startsWith('| ')).split('\n').slice(2).map(s=>s.split('|').slice(1,-1).map(x=>x.trim()))
let n=0
for (const [,name,problem,,better] of rows('Twenty cases')) {
  const [key,scale,,style]=name.split(' ')
  for (const choice of [problem,better]){
    const [at,want]=choice.split(' · ')
    const [setting,turn,moving,pick]=at.split('/')
    const rich={style:null,plain:0,7:1,9:2}[setting]
    const road=o.roads(key.replace('#','s'),scale,style,{rich,turn:+turn})
                .find(c=>c.moving===moving).items[pick-1]
    const bars=road.text.replace(/\[[A-Z]\]/g,'').split('|').map(s=>s.trim()).filter(Boolean)
    assert.equal(bars.join(' '),want)
    n++
  }
}
assert.equal(n,40)
const reasons=rows('Competing cadences'), loops=rows('All loops with a competing cadence')
let first=0, all=0
for(const [id,,cause,a,b] of reasons) {
  let f=0,t=0
  for(const [ref,bars,x,y] of loops) if (ref===id) {
    const pair=cause.split(' (')[0].split(' → '), c=bars.split(' ')
    assert.ok(c.some((s,i)=>s===pair[0]&&c[(i+1)%c.length]===pair[1]))
    f+=Number(x); t+=Number(y)
  }
  assert.equal(f,+a); assert.equal(t,+b)
  first+=f; all+=t
}
assert.deepEqual([loops.length,first,all],[886,1163,28533])
console.log(n,'menu choices verified,',reasons.length,'cadences,',loops.length,'loops,',first,'first and',all,'total offers')
})()
NODE
```

```text
40 menu choices verified, 38 cadences, 886 loops, 1163 first and 28533 total offers
```

```sh
git ls-remote --heads origin refs/heads/one-neck refs/heads/codex/scale-loops && git status --short --branch && git diff --exit-code
```

```text
62baca181ae47002979bbd3fd6595878c044787f	refs/heads/one-neck
## codex/scale-loops
?? dev/project/handoffs/jobs/scale-loops.md
?? dev/render/face/tools/loops-check.mjs
```

</details>
