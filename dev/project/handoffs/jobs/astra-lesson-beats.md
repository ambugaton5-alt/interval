# Do the lessons agree with their music?

## Doubts first

**Keep the 4 in BS04.** My earlier verdict confused the drum pattern with the performance. The exercise and the running band both kick on 4. Song › Rhythm leaves it out. That picture can send a bassist looking for the wrong beat.

**Fix the player before rewriting the counts.** The page loses the clicks in 21 versions, shortens several holds that are the point of the lesson, and drops some backing notes. The two-bar Em exercise in E16 and the six-count picking in B09S need a distinction between the player's part and what the band supplies. I would fix the missing clicks, then the drum picture, then the holds.

**Nobody listened.** I measured scheduled notes, requested damping, drum events, transport clocks, marks and the controls on the page. I did not test speakers, a microphone, a personal Windows setup, a player's technique, or timing inside external recordings. I can tell when a note was asked to stop. I cannot tell when the player stopped hearing it. The accompaniment can vary between starts. The details below are observed passes.

Report only, from `one-neck` at `bf04732`. No changes to a lesson, generated data or the player. Of the earlier 63 doubtful sentences, I would change 56 and keep seven. Three changes remove a promise this page cannot keep.

## How to repeat it

Run `node dev/render/face/serve.mjs 41763` from the repository root. Open [the page](http://127.0.0.1:41763/stage.html) in a fresh profile. Open Library and search for **Lock with the kick drum**. Play both states of **Your notes and the kick**, then the neck example **Where each note stops**. Start **Em and C** under **Play with the band**. Close the reading and open **Song › Rhythm**. Compare the Kick row with the band you just started.

For a timed reading, use the local test page with `?flat`. While Play is running, inspect `stage.band.raw().transport.arr`. Divide each drums/K event's `t` by `secPerBeat`. Count from 1 and wrap after `beatsPerBar`. A hit just before a beat belongs near that beat. Never discard its fraction to decide which beat it is. I grouped humanised hits near their written positions only for naming them. I compared the transport clock and chord marks in seconds.

### BS04, four different things to count

| What is playing | What I got |
|---|---|
| Small and large grid, both states | 84 beats per minute. Kick on 1, 2-and, 4. The first bass row meets it twice and the second three times. |
| The separate fingerboard figure, then the length lab | The figure plays bass at 92. The lab plays at 84, with kicks on 1, 2-and and 4. |
| The band's **Em and C** button | Four bars at 84. Kicks on all four beats in all four bars, plus 3-and in bars 2 and 4. Eighteen kicks. Main snare on 2 and 4. Bass starts on the root every bar. |
| Song › Rhythm and the score before the newer band has loaded | 1, 2-and, 3. Here is the source of the old 3. The template is a useful starting pattern but cannot show exactly where this drummer plays. |

[The lesson](../../../corpus/src/readings/bs04.md#L127) already asks for the 1 with the kick and the 4 with the snare. Leave that alone. Change the promise in line 148, as in row 9 below. The two Jam links in bs07 have the same problem. The first bar of the pop loop again gave four kicks instead of the pictured three. The blues had kicks near 1, the last third of 2, 3 and the last third of 4. Its picture had only 1 and 3.

[The play path](../../../render/face/band.js#L34) waits for [the band to load](../../../src/page/blocks/09-iv-band.js#L7567). [The score helper](../../../render/face/band.js#L46) can run earlier. [The drum row](../../../render/face/band.js#L61) uses a pattern for the style. On the first pass E01 was the first song. Its cold drum score differed from Play. On the separate button pass, the kick times from all 288 scores taken **after** starting their songs agreed with the running versions to four decimal places in seconds.

## Where the band changes the lesson

Locations such as `E16.8` use the zero-based index in `content-text.json → bodies.E16.blocks[8]`. The last table of wording uses one-based blocks, as marked. Counts such as 2-and always start from 1.

| Lesson | What I measured | Short change or decision |
|---|---|---|
| E16.6–10 | Both guitar examples at 80 place four strokes on 1, 2-and, 3-and and 4-and. The two bars repeat to make a four-bar band pass. In bar 1 the kick plays all four beats, the bass starts six notes, and the guitar starts on 2, 3-and and 4. The quiet backing described in the text is a useful exercise. | “Picture a kick and bass on 1 and 3, and a snare on 2 and 4.” Then “Keep your four strokes when the band comes in. Its part is busier.” |
| [B08, 90–94](../../../corpus/src/readings/B08.md#L90) | The instruction switches versions before pointing to bar 3. At 72, minor starts in bar 3 with **Two bars each**, in bars 2 and 4 with **One bar each**. | “Listen for the change in bar 3, then in bar 2 with One bar each.” |
| B09S.16–20 | The 96 picked notes are half a second apart. Both versions give 16 three-second bars at 40 dotted quarters per minute. The band has 64 closed hats, four per bar at 0, 0.75, 1.5 and 2.25 seconds, against the six picked notes. The kick and bass mark the start of the bar. | Keep 40 and 6/8. “Count three to each beat. The hat splits it in two.” For a backing that teaches the picking, use six hats a bar. |
| [bs02, 68](../../../corpus/src/readings/bs02.md#L68) | In both keys the bass plays on 1 and 3, rims on 2 and 4. The kick adds 4-and at the end of bar 4. Changing versions can bring the bass back. | “The kick meets you on 1 and 3. Listen for an extra kick on the way round.” Check Band › Bass again. |
| N06.18–19, .24 | In both loops at 70 the band guitar plays 15 offbeats. The last 4-and is empty. | “Chop on every ‘and’. Play the last one on your own.” |
| [N13, 107](../../../corpus/src/readings/N13.md#L107), N06 and B13B | N13's six hits belong to the player. In this pass the backing E9 guitar had five strokes in each bar. **Silence guitar** is absent. | “Play your six hits. To take the guitar part alone, switch off Guitar in Band.” |
| [bj05.13–14](../../../content/layers/corpus.json#L44258) and [ub05.9–11](../../../content/layers/content136.json#L25074) | Four-bar bands at 88 and 80 respectively. No **Trade twos** control. Both continue through the two answer bars. See also FS02 in row 43. | “Listen for two bars, then play for two.” In bj05, keep the earlier instruction to use the lick in the G bars. |
| B13B.9–10 and E04.46–47 | The straight offbeats were 0.498–0.502 beat after each number, the shuffled ones 0.658–0.662. The band changes several parts along with them. | “Move only your second stroke.” The move in the instructions is right. |

### Every pulse grid against its accompaniment

A grid can give the player a part to add to the band. Where the two examples run at different speeds I checked what the text says to keep constant. A change of tempo on its own is no error.

| Grid or lesson | Grid clock | What carries into Play along |
|---|---|---|
| E04 values, six, push, swing | 80, 75/50, 84, 90 | The first band is at 76. The single-string triple and compound figures use 60/40. Both keep the eighth at 0.5 s. The tied figure is at 60. The two-beat swing grid grows to a four-beat band at 96, with the same long–short division. At 90, once and twice a bar give four and eight chord marks. |
| B02 and u02 | 80 | Backings at 80 and 76. The change lands under the missing 1 of bar 2, and the home chord returns on 3. In u02 the second version repeats that half-bar change in bar 4. |
| B05 move and room, u05 swing, B05F misses | 80, 80, 60, 76 | The learner supplies 3-3-2 at 72 or 60. In B05F the single chord is at 72 and the four-chord loop at 76. The omission on 3 belongs to the strumming hand. See holds below. |
| B05W sway and six | 96 in four and three, then 96/64 | 3/4 at 84 or 92 in the band. Eight bars in the second half and 16 in the whole. Both six-cell grids last 1.875 s. |
| bj02 thumb | 66 | Eight notes in a bar take four seconds over G at 60. The thumb keeps 1, 2-and and 4. |
| bs03 numbers and ands | 96 | In both keys at 96, sixteen kicks and sixteen open offbeat hats per four bars. All 32 bass notes per version alternate the root and its octave. |
| bs04 lock | 84 | See the four readings above. The note on 2-and stays in the player's part. |
| N13 sixteenths | 64 | Six land is the player's part at 80. The band gallop at 96 has twelve grouped guitar strokes per bar. |
| HV02 accents, HV04 gallop | 100 each | At 132 the chug opens on 1 and 3. The alternative accents are for the player. Both bass and guitar in the gallop give twelve attacks per bar, long–short–short. |
| HV06 half-time | 100 | Snare on 3 in both. The four-kick grid becomes two kicks per bar at 104. Guitar meets all eight. “The kick changes here. Follow it on 1 and 3-and, then 1 and 3 in the last bar.” |
| HX-DRUMS five beats | 105 | D-beat at 176 retains 1, 2-and and 3-and. The other four are comparisons. |
| HX-POLY threes and fives | 95 | A new riff at 112. Forty grouped guitar attacks meet forty kicks within 0.012 beat in this pass. The four-bar band is distinct from the five-bar exercise. |
| LX-ODDMETER seven and shave | 220 eighths per minute | No inline band. The live grids do regroup seven and shorten to five. The old hidden link data is unsafe to restore. |
| LX-POLY ratios and cycles | 2/4 at 60, 3/4 at 45, 4/4 at 180 | No inline band. Two and four seconds for the two ratios. The last state runs through three bars. The separate riff figure is at 80. |

### Other counts worth keeping

* In bs01 and bs02 both versions start each bar on the chord root, then use the fifth on 3. In bs05 all four bass approaches fall on 4-and, one semitone either side of the next root including the wrap. Leave the player's attack on 4. In bs06 both twelve-bar versions start all twelve bars on their roots. The bass varies the number of intervening notes. In bs07 each bar starts on E in the first loop and A in the second.
* In E08 the one- and two-change versions both run at 88. E13's 16-bar figure at 80 and its twelve-bar blues at 96 are separate examples. E34's descending four starts at 60. The 170 is a suggested experiment. B15 leaves both answer bars. N09 gives two bars per chord in the four-chord comparison. N10 begins with 2 + 2 + 4 bars. In N12 only bar 3 changes to the major dominant.
* The u03 and u06 waltzes play at 60 and 90, B08S at 84. In HV08 the eight strokes per two-beat note agree. The suggested 80 is a starting exercise. The band plays sixteen grouped strokes per bar at 132. The two BTS-MIAB band versions are at 112 and 144. No external recording was fetched.
* FS02's four bars on each shape take two passes of the first loop. **Open the song** on the second card loads Texas Shuffle stopped. Play gives two twelve-bar sections at 114. It opens a song without starting playback. FS03 changes harmony on the downbeat of bar 3. FS04 gives two bars each.

## Pulse grids, counts and links

**A grid proves where attacks start.** It cannot prove a guitar note sustains. A player’s part can also differ from the backing. In [bs04, lines 38–61 and 127–129](../../../corpus/src/readings/bs04.md#L38) both grids play the kick on 1, 2-and and 4 at 84. The V2 band’s first bar kicks on 1, 2, 3 and 4. The lesson already distinguishes these parts. Keep the count.

I pressed **Play** and **See it large → Hear it** on all 62 states in 24 pulse labs across 18 readings. From the raw rows I counted each hit or accent once, expanded group starts separately and timed cell *i* at *i* × 60 / cells per minute. I compared the little grid’s marks and counts, the large grid’s slots, both live transport plans, drum and click voices, accents, metre and duration. The 124 plans were identical in fresh and V2-primed sessions. All 674 count positions, 1,468 lane cells and 662 attacks per view agreed. Six faults per state were caught, 372 in all. I moved a mark, changed a count, delayed an attack, changed the metre, raised the tempo and dropped a hit. These are schedule checks, without a listening judgment.

In [E04, lines 162–192](../../../corpus/src/readings/E04.md#L162), both grids last 2.4 seconds, at 75 quarters or 50 dotted quarters per minute. The guitar comparison separately uses 60 and 40. The 7/8 and 5/8 grids run at 220 eighths per minute. The three-against-two and four-against-three grids divide 2 and 4 seconds respectively. N13’s six strokes and two upstrokes, both gallops and the D-beat count agree. The D-beat band at 176 retains the grid’s kick placements from 105.

| Where | Evidence and shortest change |
| --- | --- |
| [B12, 74–78](../../../corpus/src/readings/B12.md#L74) | All 11 attacks in **Slower** match. The two G5s are written for 0.45 beat, the final A5 for 0.95, so the dashes outlast those notes. “A dash means no new strum.” |
| [B05W, 137–159](../../../corpus/src/readings/B05W.md#L137) | Five consecutive strums follow the bass in 3/4. The alternate description is correct. Both grids run at 192 eighths per minute. The separate six-count guitar figure runs at 264. “In the grid, the six counts stay at the same speed.” |
| [HX-DRUMS, 144 and 301](../../../corpus/src/readings/HX-DRUMS.md#L144) | Rock to skank doubles kick and snare from two to four each. Both cymbal rows have eight hits. “The kick and snare double. The cymbal keeps playing eighths.” |
| [HV06, 38663–38667](../../../content/layers/content136.json#L38663) | The 180 question is hypothetical. In the grid at 100, the snare, cymbal and kick all change. Drop “only” from “only the snare has moved”. |
| [HX-POLY, 39216–39226 and 39307](../../../content/layers/content136.json#L39216) | “On the beats” leaves the missing beat unclear. “Kick on 1, 2 and 4.” The snare takes 3. The next two states close with four and six sixteenths as described. |

**Lesson links.** The bodies contain 48 Jam and Pulse addresses, 43 distinct. The reader shows 41 occurrences, including two song menus and four metronomes. After starting and stopping a real lesson to load V2, the 35 visible loop links agreed with the running transport over 220 bars on tempo, bar length, beats, kick, snare, rim and grouped guitar onsets. Seven older links live only in lab data. The [LX-ODDMETER targets, 17701 and 17786](../../../content/layers/content136.json#L17701) both fall back to 4/4 at 90. The live lesson grids have the right metres. The E34 Romanesca and Folia links both play eight bars in 3/4 at 96.

| Where | Evidence and shortest change |
| --- | --- |
| [HX-STYLES, 40412–40515](../../../content/layers/content136.json#L40412) | All ten **Jam** buttons land inside the stated tempo ranges. The death example at 190 has two snares per bar. The black example at 150 has one, one, one and two. Neither plays the eight-snare blast. Keep the style descriptions and add “Hear Blast beat in Five beats on one grid.” |
| [ub04, 24922–24932](../../../content/layers/content136.json#L24922) | **Practice the change** plays G and D for eight beats each at 60 despite `every=4`. “Strum once every two bars, as the chord changes.” |
| [FS05, 111–118](../../../corpus/src/readings/FS05.md#L111) | Four beats per chord at 60. The seven change helpers open band loops. There’s no **Every** control. “Press Practice the changes. Strum once per bar.” For the two-beat version see row 3 of the 63. |
| [FS01, 47–49](../../../corpus/src/readings/FS01.md#L47) | “Set four beats. Choose 2 and 4, then Start the click. Under Leave out, choose Every other bar. Play beat 1 just before the click returns on 2.” At 72 the first three clicks fell on beats 2, 4 and 10. |
| [HV02, 37623](../../../content/layers/content136.json#L37623) and [HV06, 38650](../../../content/layers/content136.json#L38650) | Links open at 132 and 104. No fade or **Silent bars** menu. “Under Leave out, choose Every other bar.” |
| [Metronome routes, 25](../../../render/face/addresses.js#L25) and [routine steps, 23–24 and 141–142](../../../render/face/routines.js#L23) | All four direct links and three routine buttons opened at the requested tempos. A prior three-beat setting survived the FS01 four-beat link. The Backbeat pocket routine initially showed four clicks. “Set four beats and choose 2 and 4.” |

## Figures and neck labs

I measured when each note was requested and when damping was asked to start. A strum takes time to cross the strings. An attack on 2-and and a sound still audible on 3 are different claims. Room sound, sample length and the 30 ms gain decay after damping affect the latter. Nobody listened. Where a number is a hold, it means the scheduled hold. Where it is an attack, the first string marks the stroke. References such as `E04.30` mean `content-text.json → bodies.E04.blocks[30]`, the zero-based block number the page uses in its buttons. The variant follows the example name.

### What needs attention in the player

| Where | What happens | Smallest repair |
|---|---|---|
| E08.56 and E09.7 `voice-leading`, E02.40 `pentatonic-phrase`, HLS-RIFF.4 and .10 `riff-rhythm` and `riff-development`, LX-POLY.5 `riff-cycle` | The page drops 200 written clicks in 21 placed versions, including every count-in. The strings still wait four beats, 2.609 s at 92 or 3 s at 80. The later reference clicks go too. E08/E09 have four versions at 92 and no 60 bpm recording in this figure. | Play the clicks with their accents. Remove the sentence about the slower recording. |
| E02.27–28 `relative-modes` and .46 `parallel-modes` | Only events with a fingerboard address are kept. The first comparison loses both backings, five notes per version. Its four melody pitches and starts match. Their lengths differ. In the second comparison each version loses two supporting notes but the sixth still changes. | Keep the fourteen backing attacks off the neck and sound them under the line. |
| E09.18–19 `vl-short-way` and LX-ONENOTE.3–4 `one-note-many-jobs` | All ten E09 bass entries are omitted. The seven LX chords show open high E held, but neither the separate chords nor Play all seven sounds that E. | Include the bass in each voicing. Hold the high E through all seven chords. |
| LX-BSTRING.3–4 `bstring-m3` | “Walk up the strings” offers six views. The last uses all-fourths tuning. The joined play is absent, so pressing it plays the first four notes only. The octave walk at .8 works. | Walk the five standard pairs. Offer the retuning separately. |
| [N16.7](../../../corpus/src/readings/N16.md#L41) `n16-thirds` | Play the four bars moves the top note every four beats at 84. Starting from Am, the home note stays A under the Dm and E bars. The fifth is also installed only on individual selection. | Change the backing on every bar. Until then, “Press Am, Dm, E, then Am · home separately.” |
| B05S.1 and B05W.7 `both` | Two different pitches ask for one string at the same instant. B05S has one clash on string 4 at beat offset 14. B05W has two on string 3 at offsets 8 and 20, including pickup time, plus two unison doubles. The next attack damps the older voice. | Give the tune a separate voice from the strum. |
| [B15.12](../../../corpus/src/readings/B15.md#L76) `b15-room` | Both answer bars and all 16 drum hits per call are in place. The alternative description promises A and E every two beats. At 80 that would be every 1.5 s. The extra drone repeats every 3.3 s and the home note refreshes as it fades. | “Over a low A and E.” |

### Counts that change what to play

| Where | What the page gives | Short change |
|---|---|---|
| bj03.1 `bj03-chords/prog` and .7 | Four eight-note rolls, then one five-string brush on the next downbeat. The fifth chord gets no roll. | “One roll each on G, C, G and D, then strum G.” |
| B03.1 `b03-ballad/ballad` and u03.2 `u03-c-am/ballad`, all tunings | The two six-note groups on each chord take four bars of three. There is a fifth group on the opening chord, then a brush at beat offset 15. | “Twice on each chord, then once on the first and a strum to finish.” |
| B05W.7 `b05w-three/gcd` and .23 | Two bars each on G, C, D, then two back on G. The lab's six cells keep the same speed. The G guitar figure uses 192 eighths/min, the six-count figure 264. | “Two bars each, then two more on G.” “In the lab the six counts stay at the same speed.” |
| B13B.1 `b13b-blues/three` | Four complete bars of eight shuffled attacks. Bar 4 returns to A. | “One bar each on A, D, E and A.” |
| B12.16 `b12-riff` | Two bars, 11 strokes each pass. The normal version runs twice at 104. Slow at 76 and ringing at 104 run once. | “Two bars, twice through.” |
| u11.17 `uke-u11/loop` and .21 | In every tuning the figure ends after six strokes per bar for four bars, without a second pass. | “Play it again.” |
| N14.1 `n14-doublestops/thirds` | Eight pairs up, then seven down. The top pair sounds once. | “Eight pairs up, then back down.” |
| bs04.7 `bs04-kick/332em-c` and .11 `bs04-length` | The figure plays bass at 92, including G on beat 4 of the second C bar and E on the next 1. The neck lab at 84 really does request kicks on 1, 2-and and 4, twice in each version. Ringing holds 1.4, 1.4 and 0.9 beats. Short holds 0.45 each. | Keep the count. “Just short of a beat and a half, then just short of one.” “Just under half a beat.” |
| bj02.7 and bj04.1 | The roll starts notes half a beat apart. Most holds are 0.6 beat. Two added high Gs in bj04 overlap earlier holds, two start 0.05 beat after damping starts. | “Space the notes evenly.” “The high G comes between attacks and after the last one.” |

### Lengths that change the lesson

[The figure converter](../../../render/face/figures.js#L38) multiplies the written length by `trim`, usually 0.65, with a 120 ms minimum. Of 14,944 placed attacks, 14,778 request less than the written length, 64 more and 102 the same. The minimum applies 516 times. The ratio alone is no evidence that a lesson is wrong. These are cases where it matters. Where holding to a count is the lesson, keep the lesson and make the player honour that count.

| Where | Count and scheduled result |
|---|---|
| [E04.28–30](../../../corpus/src/readings/E04.md#L219) `e04-tie` | The tied bar attacks on 1, 2-and and 4. The table’s holds of 1, 1½ and 1 beats become 0.65, 0.975 and 0.65. The tie crosses the start of 3 but ends well before 4. |
| E15.11–12 `e15-treatments` and E16.9–10 `e16-groove` | Sustained block requests 2.568 beats against four, Clipped blocks 0.325 against half. E16's clipped quarter-beat is 0.1625. The ringing version leaves 0.208–0.558 beat before the next attack. |
| HLS-RIFF.4 and .10 | The half-beat notes request 0.325 beat. In Connected the 1½, 1, 1 and ½ beat spaces get holds of 0.975, 0.65, 0.65 and 0.325. The backing chords meant to stop on 3 get 1.732 beats. |
| E02.40 and LX-POLY.5 | The route’s final beat gives 0.65. The two-beat endings give 1.3. The last low E meant to last three beats gives 1.95. The figure player stops after its events and does not reserve an extra silent beat. |
| E13.13 `mini16/melody` | The last attack lands on 1 of bar 16. Damping begins 1.235 beats later. “No new notes on beats 3 and 4.” |
| B01.1, u01.1, ub01.1 | An ordinary ringing beat gives about 0.637. Their “half a beat” examples have a written 0.35 and request about 0.228. B01's instruction “before it has lasted half a beat” already fits. |
| B02.2 and u02.10 `ringing` | D begins on 4 and requests 1.235 beats. It crosses the start of the rest by 0.235 beat. “Let D ring into the rest.” |
| B07.5, B08.1, B09.5, B10.1 | B07 and B10's two-beat endings request 1.3. B08's four-second arpeggios start damping their strings at 2.30, 2.60, 3.30 and 3.65 s. B09's 0.2 s gap becomes 0.48 s. The four-second low G in B09 and B10 gets 2.6 s. |
| [B05.8](../../../corpus/src/readings/B05.md#L81) and [B05F.5](../../../corpus/src/readings/B05F.md#L91) | In Tresillo, Old faithful slow and Old faithful at tempo the last 2-and string starts damping at offsets 1.813, 1.800 and 1.815. Beat 3 is offset 2. “Let the upstroke ring across 3” works as advice. “There’s no fresh strum on 3” describes the player. |
| [B13.19](../../../corpus/src/readings/B13.md#L148) `b13-echo` | Two beats between attacks, 1.6 beats held and 0.4 left. “Pick yours on the next beat.” |
| bs01.2 and bs02.1 | The four-beat root gets 2.47 beats, the short root 0.293. The fifth pattern's attacks stay two beats apart, with 1.105 beats requested. “One root per bar”, “stop short” and “two beats apart”. |
| [N13.20](../../../corpus/src/readings/N13.md#L115) `gallop` | The gaps are half, quarter, quarter. At 92 all 72 string contacts hit the same 120 ms minimum, 0.184 beat. “The first stroke has twice as long before the next.” |

### How I checked

I ran the page's [figure builder](../../../render/face/figures.js#L34) and [player](../../../render/face/hands.js#L120) on a virtual clock with a recorder in place of the sound output. I compared every time, contact, requested hold and drum event against the source, distinguishing explicit beats from seconds and generated chord or scale previews. A second pass grouped strokes by first contact and checked attack grids, including swing, pickups, changes of metre, offbeats, repeats and closing strokes. I clicked the E08, LX-BSTRING and N16 controls in Chromium. The page has a [fallback click](../../../render/face/stage.js#L592) when drums are unavailable. A drum request establishes the count. The timbre remains untested. [Damping](../../../render/face/sound.js#L54) can also begin earlier on a reused string.

```text
134 placed figures, 131 separate examples, 616 placed versions, 14944 string attacks
103 neck labs, 340 states, 1363 explicit + 555 generated attacks, 190 drum requests
21 joined plays, 333 additional attacks and 64 drum requests. One button fell back to its first state.
956 individual plays, none set to loop. 3619 planted changes caught including the unused data.
204 targeted versions over 56 figure or lab IDs, 3185 grouped starts, 190 drums
Largest grid difference 0.0001001 beat or less. 239 shifted endings and drums caught.
node dev/render/face/tools/figures.cjs
figure 134 of 134, lab 103 of 103, lens 33 of 33 | views 956 | notes played 16862 | drums 190
checks 20904 failed 0
```

Three examples recur in two lessons each. The three unplaced definitions `drone`, `b03-together` and `b11-bass` were also checked separately, nine versions with 46 attacks. They are excluded from the placed totals.

## How far the check goes

I started from all 3,700 blocks in all 139 lesson bodies. I screened 9,094 text fragments for counts, time, metre, rests, strokes, drum names and tempo. That returned 1,813 candidates in 135 lessons, including titles, examples, alternate text, tables and false positives. I checked the musical claims against the relevant schedules, including the individual states and version notes separately. A text search cannot prove I found every way of describing a rhythm. Treat the counts as coverage of the material checked. The 33 lenses, eight rule cards and two fold cards are views. A diagram without an instructed beat has no backing clock to compare.

For the band, I enumerated play and scene blocks in the loaded text separately from the page's card builder. I resolved catalogue aliases, keys, metre, tempo and variant overrides and split the written bars once more. A comma divides the bar. For a chord at division *j* of *k* in zero-based bar *b*, I expected *(b + j/k) × beats per bar × 60 / tempo* seconds. In 6/8 two dotted quarters make the bar. A one- or two-bar pattern repeats up to four bars. I checked those repeats separately. I used the two section lengths on the one song link.

I started each band from the transport in one fresh profile. In a second profile I opened the actual readings and clicked every inline Play button by its version ID. I compared each resulting arrangement with the independent calculation. I then inspected the bass, guitar and drum attacks for the parts described in the lesson. I kept quiet snare notes separate from the main backbeat and grouped contacts within a strum. There is no claim that the band plays identical fills on every pass.

```text
139 lessons, 3700 blocks, 174 play + 2 scene blocks in 115 lessons
175 inline cards, 288 Play buttons, 1 song link
289 transport starts, 289 matching clocks, 65605 scheduled events in this pass
288 button starts, 63502 scheduled events, 1480 chord marks, 58 half-bar changes
24 more marks from the linked song. 1504 marks over 1446 bars.
280 in 4/4, 8 in 3/4, 1 in 6/8. 27 short patterns repeated.
Largest time difference on the 288 buttons 7.11e-15 seconds, limit 1e-8.
1440 of 1440 wrong clocks and marks caught. 4 of 4 displaced BS04 kicks caught.
node dev/render/face/tools/addresses.cjs
414 addresses
checks 796 failed 0
```

For each Play result I added one to the tempo, swapped metre, extended the pass one beat, dropped a mark and delayed the first mark half a beat, one change at a time. Separately I moved beat 4 onto 3 in each BS04 bar in turn. All were copies. The first transport pass also compared all times rounded to five decimal places. The tighter limit above applies to the full-precision button captures. Neither the scratch recorders nor the mutations are part of this report-only branch.


In the plain renderer I loaded all 139 readings on six-, seven- and eight-string guitar, bass, ukulele and banjo, with each hand, by day and night at 1720 × 900 and 3440 × 1440. Each of the four runs returned `count: 1668, examples: 3456, miss: 0`. That checks the active hand, instrument and theme, the reader loading, and the expected numbers of Play buttons and pulse cards. I inspected BS04 at the smaller size and E04 at the larger size in both lights. I did not listen or replay every arrangement on each instrument. A lesson can specify its own tuning when it plays.

## The 63 doubtful sentences

**56 changes and seven to keep.** Rows 9, 10 and 43 replace an unavailable action or an unreliable promise. They do not establish an automatic reply or a picture of every live hit.

The IDs follow the “Not sure” group in the [original lesson wording report](https://github.com/ambugaton5-alt/interval/blob/79f0fdd282b4cce4a39e3fe2c546fcae80101ceb/dev/project/handoffs/jobs/lesson-wording.md). Each location gives the original line in `dev/corpus/src/readings/` and the one-based block in `content-text.json`. I found all 63 in both sources and opened all 39 readings in the current reader. Sixty passages print. Rows 29, 31 and 49 are alternate descriptions stored on the block. The proposed text there describes the destination. “Keep” means the old sentence works on this page.

| ID | Reading and line | Block | Shortest change or decision | Evidence |
| ---: | --- | ---: | --- | --- |
| 1 | `FS05.md:111` | 14 | Press Practice the changes and strum on beat one of each bar. | The band started Am, F, Dm, G at 60, four beats per chord. |
| 2 | `FS05.md:113` | 15 | For a click as well, press Click. | Click is separate. The charts use ordinary grips and omit the specified string sets. |
| 3 | `FS05.md:118` | 16 | For two beats each, open the song title › Write your own › Start from Am F Dm G. Enter `Am,F Dm,G` and press Hand it to the band. Play four loops at 60 from memory. | Tested in a fresh profile. This saves a separate song with two 4/4 bars at 60. No Every switch. |
| 4 | `FS01.md:67` | 20 | Choose a different key, string set and starting beat yourself. | The routine offers step links only. No shuffle control. |
| 5 | `FS01.md:27` | 2 | Move on when you finish a block. | Four links. No checkboxes or evidence for the promised effect. |
| 6 | `FS05.md:162` | 26 | Delete this sentence. | The four steps have no checkboxes or session ticks. |
| 7 | `FS05.md:149` | 20 | Press Back to the song, then open the next chord from the lesson. | Reopening resets Both to blank. On One, E, G and B showed 3, 5 and 7 in C. The preceding claim about reading chord quality also needs correcting. |
| 8 | `FS06.md:271` | 31 | Choose Labels › Both. To hide the names again, press Back to the song and reopen the figure. | Verified blank, Both, still Both on Two, then blank on reopening. |
| 9 | `bs04.md:148` | 26 | Close the lesson and open Song › Rhythm for the basic kick pattern. Listen for changes as the band plays. | The picture ends on 3. All four live bars had a 4. It showed a guitar neck even from bass. |
| 10 | `bs07.md:121` | 26 | Song › Rhythm shows the basic kick pattern. The drummer can vary it. | I checked the two links. Both first bars had extra kicks. See BS04 above. |
| 11 | `bs01.md:107` | 21 | Check Band › Bass again when you change versions. | Bass went from off on C first to on on Am first. |
| 12 | `bs04.md:131` | 19 | Check Band › Bass each time you open a play-along. | Em and C reopened with Bass on after I switched it off. |
| 13 | `B05A.md:168` | 28 | Strum before and after you put your index down. | Only Am appears. The preceding instructions supply both positions, with B rising to C on string 2. |
| 14 | `B05F.md:97` | 16 | Turn on Charts. Follow the highlighted bar. | G, D, Em and C have charts. With two bars each, the repeat bar lights without another chart. |
| 15 | `B05S.md:60` | 12 | Turn on Charts and press Em and D. Each has two notes at fret 2, on different strings. | Standard guitar puts them on 5 and 4 for Em, 3 and 1 for D. |
| 16 | `B07.md:110` | 15 | Press G major in open position below to see the same scale across the strings. | The first lens stays on string 3. The next figure gives the fingering, without connecting lines. |
| 17 | `B09.md:117` | 23 | In Every address for this B, press Show it on the neck, then open string 1. For every pitch, choose Show › Your own formula and select all twelve steps in Formula. | The first route gave five E4s. With all twelve steps, standard guitar at 22 frets gave 138 labelled places. The old link shows a scale. |
| 18 | `B09S.md:56` | 12 | Press Am, C and E here, then D and Fmaj7 on the next card. | Pressed all five across the two cards. |
| 19 | `B12.md:45` | 6 | Press E5, then Em. | The two restored charts play three and six strings respectively. |
| 20 | `B12.md:92` | 25 | **Keep** | Three strings, or six is present with both grips. |
| 21 | `B13S.md:52` | 9 | Press D7 and E7 here, then A7 beside Amaj7 below. | Only D7 and E7 appear here. The later A7 has strings 3 and 1 open. |
| 22 | `B14B.md:81` | 13 | In the tuner, press the high E and match your bend to it. | The peg supplies E4. The tuner targets open strings and harmonics, with no Any note setting. Remove the following E♭ pointer directions with it. |
| 23 | `bs00.md:43` | 11 | With bass selected, press a string in the tuner and match it by ear. | E, A, D and G pegs call the open-string player. Bass uses the bass-hd bank. No By ear tab. |
| 24 | `bs07.md:123` | 27 | These five lessons explain what your hands have been doing. | All five links resolve to reference readings. The Library labels them Look-up. |
| 25 | `BTS-MIAB.md:46` | 1 | **Keep** | Both charts open. They have distinct C♯m and C♯sus2 grips. |
| 26 | `BTS-MIAB.md:48` | 2 | **Keep** | The two buttons select separate figures with five and three played strings. |
| 27 | `BTS-MIAB.md:271` | 27 | **Keep** | All four charts select their own guitar grips. |
| 28 | `E02.md:153` | 32 | how G major and E minor share seven notes. Only home changes. | After the printed “Notice”, replace the whole listen field, including its second sentence. See it on the neck opens G major beside E minor. |
| 29 | `E02.md:154` | 32 | G major beside E minor, with the same seven notes and two homes. | Unprinted alt field. This is the actual relative comparison. |
| 30 | `E02.md:225` | 55 | the chord names. Press Put it on the neck, then Sevenths. | Replace the full listen field after “Notice”. The strip gave Cmaj7 through Bm7♭5. The old windows are gone. |
| 31 | `E02.md:226` | 55 | C Ionian on the Mode ruler, with C as home in every row. | Unprinted alt field. The card opens C Ionian. Dm is not selected. |
| 32 | `E03.md:152` | 45 | Turn on Charts and watch the first bar as you change versions. | A, A7 and Amaj7 each restarted on bar one. On standard guitar, bass and high-G ukulele the same voice moved A, G, G♯. |
| 33 | `E03.first-inversion.1.md:21` | 2 | On standard guitar, play this C6 with string 1 at fret 3 to add G. | The chart has C, E, A, C, E. Holding G instead of high E keeps all four names. Tapping that fret selects a different grip. |
| 34 | `E05.md:91` | 14 | In Library › Pictures › Why the shape bends, choose Fourths, then Show me. | The full line uses frets 3, 3, 3, 3, 4, 4 on standard guitar. The embedded lens plays pairs. |
| 35 | `E05.md:120` | 21 | In Why the shape bends, choose Octaves, then Show me. | This gives three Gs on strings 6, 4 and 2, at frets 3, 5 and 8. The embedded lens plays pairs. |
| 36 | `E08.md:59` | 8 | Open the Circle of Fifths. In C major, C is I. | Read I on the C slice. |
| 37 | `E08.md:59` | 8 | Press G, then Make G home. C becomes IV. | Read IV on C in G major. |
| 38 | `E08.md:59` | 8 | Press F, then Make F home. C becomes V. | Verified directly from G. The intervening move to C is unnecessary. |
| 39 | `E08.md:61` | 9 | Follow C on the wheel. It’s I in C, IV in G and V in F. | All three numerals changed on the same slice. No separate list. |
| 40 | `E29.md:84` | 19 | For step 1, find F, B and E on the neck. | The thirds of Dm7, G7 and Cmaj7. Just the 3 and 7 shows a pair at a time. Remove the old quoted Jam readout alongside this. |
| 41 | `E29.md:86` | 20 | Play along here. Choose Show › Just the 3 and 7 to follow the guide tones. | The captions trace F and C through B and F to B and E. There is no readout under the chords. |
| 42 | `E34.md:125` | 35 | Choose Edit › Style and try Reggae. | Switched the descending four from Ballad to Reggae. The four chords stayed Am, G, F, E. There were 50 choices. |
| 43 | `FS02.md:98` | 19 | Press Open the song, then Play. Over D7, answer your own phrase in the same rhythm, ending on F♯. | Replace lines 96–100 together, including the lead. The second bar is D7. Improvise opened a glossary entry. No Short replies control, response state or partner events. No microphone trial. |
| 44 | `FS03.md:85` | 9 | Press C Aeolian, then C Dorian above. Let each chord ring and hear C, G, high C and the changing sixth in your head before you play. | Those figure buttons strum the same four lower pitches with A♭ then A. The ruler’s Hear the note move has no opening chord. |
| 45 | `FS06.md:137` | 17 | In Four chords from one finger on string 3 above, press A, then Am. C♯ falls to C while E and A stay. | String 3 moves from fret 6 to 5. The others stay at 5. Replace the preceding instruction too. Compare chords on A opens scales. |
| 46 | `FS06.md:137` | 17 | For another one-fret move, press Am, then A° in The fifth moves too. | Only string 2 moved, from fret 5 to 4. |
| 47 | `LX-FIFTHS.md:93` | 20 | Press a note on string 6 to see the fourth above it. | A on fret 5 gave A–D pairs across the neck. No continuous chain. Remove the following claim about a moving line. |
| 48 | `LX-MODES.md:380` | 22 | the two homes. Press Hear D Dorian, then Hear C major. | Replace the full listen field after “Notice”. Both buttons play eight notes. No seven-row grid. |
| 49 | `LX-MODES.md:381` | 22 | D Dorian beside C major, with the same notes and different homes. | Unprinted alt field. Verified this two-scale view. |
| 50 | `LX-SHAPES.md:109` | 11 | Choose Show › Box edges › Joins to see this box beside its neighbour. | The example raises the E and D shapes together. Where changes the box. There is no page of all joins. |
| 51 | `LX-SHAPES.md:113` | 13 | Choose Labels › Fingers to read the fingering on each string. | The example shows numbers on the neck. No separate hand map or reach warning. |
| 52 | `N09.md:148` | 24 | Open G7. In Show › Any chord, choose Shell 1-3-7 or Drop-2. | Both old links open the same G7. On standard guitar the two choices gave G, B, F and B, F, G, D. Drop-2 used strings 5 to 2. |
| 53 | `N10.md:129` | 26 | Press each chart, then press Play beside In F above and comp along. | All three buttons opened. In F started the band on Gm7, C7, Fmaj7, Fmaj7. |
| 54 | `N10.md:131` | 27 | **Keep** | Three separate shell grips. The adjacent promise of printed roles under the strings also needs removing. |
| 55 | `N16.md:105` | 15 | For the targets, play the four chords in One note decides each chord above. | That figure marks exactly C, F, G♯, A. The band’s chord view shows other notes too. |
| 56 | `N18.md:96` | 20 | **Keep** | All five distinct charts play. In each grip the highest pitch is the melody note in the table. |
| 57 | `u00.md:55` | 10 | At the top, press the first Four open strings, then the second. | Those two identically named versions use high G and low G, MIDI 67 and 55. Strings 4 to 1 below has only high G. |
| 58 | `u00.md:88` | 12 | Choose High G or Low G in Settings › Tuning. The tuner follows your choice. | The low-G tuner read 55, 60, 64, 69. Figures can override the tuning. |
| 59 | `u03.md:66` | 22 | Play both grips and listen for string 1 rising from A to C. | Only Am appears. The text gives both fingerings. The extra C does not change the chord. |
| 60 | `u09.md:22` | 1 | Press Show it on the neck, then Hear the same pitch. | Even from guitar this lens selected high-G ukulele. It scheduled MIDI 69 on strings 1, 4, 2 and 3 at frets 0, 2, 5 and 9. |
| 61 | `u11.md:18` | 1 | Press G7 here, then G on the F to G card below. | Only G7 appears here. The two actual high-G grips differ on string 2, fret 1 to 3. |
| 62 | `u11S.md:54` | 10 | Press C, F and G7 here. Play C7 and D7 from the fingerings above. | Only three charts appear. The text supplies C7 and the rootless D7. |
| 63 | `u13.md:26` | 1 | **Keep** | All five C charts select distinct high-G grips in neck order. The last spans frets 10 to 12. |

I checked the cards and their destinations in muted Chromium at 1720 × 900 on `bf04732`. I read the visible controls, active instrument, tuning, written pitches, scheduled steps, bar selection and band state. Standard six-string guitar, four-string bass and high-G ukulele are the defaults here. The dedicated low-G checks are noted above. No live microphone, human listening or physical fingering trial.

The reader accepts a complete list of written grips before falling back to the chord book. A mixed list can still lose its custom entries. See `dev/render/face/reader.js` lines 30–35, `figures.js` function `grips` and `stage.js` lines 386–388. For the song checks see `stage.js` lines 76, 146, 159–165, 315, 416–429 and 553. For the tuner see `bench.js` lines 79–107, `listen.js` lines 108–141 and `sound.js` lines 7–8.

<details>
<summary>All 139 lessons and their clocks</summary>

Each row counts placed examples, neck labs and individual pulse states. The last column gives the actual metre, beats per minute and bars per pass. A number in parentheses counts versions with that clock. The song link is included. The separate Jam links, change helpers, free previews and metronome routes are outside that column. A dash means no item of that type.

| Lesson | Figures | Neck labs | Pulse states | Play along |
|---|---:|---:|---:|---|
| E01 | 4 | 4 | – | 4/4 · 72 × 4 (2) |
| E02 | 5 | – | – | 4/4 · 80 × 4 (8) |
| E03 | 7 | – | – | 4/4 · 76 × 4 (6), 4/4 · 80 × 4 (2) |
| E04 | 3 | – | 12 | 4/4 · 76 × 4, 4/4 · 96 × 4 (2), 4/4 · 90 × 4 (2) |
| E05 | 4 | – | – | 4/4 · 72 × 4 (2) |
| E07 | – | – | – | 4/4 · 88 × 4 (2), 4/4 · 84 × 4 (3) |
| E08 | 2 | – | – | 4/4 · 84 × 4 (5), 4/4 · 80 × 4 (8), 4/4 · 96 × 4 (3), 4/4 · 76 × 4 (2), 4/4 · 88 × 4 (5) |
| E09 | 3 | 1 | – | – |
| E13 | 1 | – | – | 4/4 · 96 × 12 (2) |
| E15 | 2 | – | – | – |
| E16 | 2 | – | – | 4/4 · 80 × 4 |
| B01 | 1 | 1 | – | 4/4 · 72 × 4 |
| B02 | 1 | – | 2 | 4/4 · 80 × 4 |
| B03 | 1 | – | – | – |
| B04 | – | – | – | 4/4 · 72 × 4 |
| B05 | 1 | – | 4 | 4/4 · 72 × 4 (2) |
| B06 | 2 | 2 | – | 4/4 · 92 × 4 (2) |
| B07 | 2 | 2 | – | 4/4 · 72 × 4 (2) |
| B08 | 2 | 1 | – | 4/4 · 72 × 4 (2), 4/4 · 88 × 4 (2) |
| B09 | 1 | 1 | – | 4/4 · 72 × 4 |
| B10 | 1 | 1 | – | 4/4 · 76 × 4 |
| ML10 | 2 | 1 | – | 4/4 · 90 × 4 (3) |
| HLS-RIFF | 2 | – | – | 4/4 · 92 × 4 |
| E03.first-inversion.1 | – | – | – | – |
| u01 | 1 | 1 | – | 4/4 · 76 × 4 (2) |
| u02 | 1 | – | 2 | 4/4 · 76 × 4 (2) |
| u03 | 1 | – | – | 3/4 · 60 × 4 |
| u04 | 1 | – | – | 4/4 · 60 × 4 (2), 4/4 · 66 × 4 (2) |
| u05 | 1 | – | 2 | 4/4 · 60 × 4 |
| u06 | 1 | 2 | – | 3/4 · 90 × 4 |
| u07 | 1 | 2 | – | 4/4 · 72 × 4 |
| u08 | 1 | – | – | 4/4 · 88 × 4 (2) |
| u09 | 1 | 1 | – | 4/4 · 80 × 4 |
| u10 | 1 | 1 | – | 4/4 · 76 × 4 (2) |
| LX-MODES | – | 2 | – | – |
| LX-ONENOTE | – | 1 | – | – |
| LX-BSTRING | – | 2 | – | – |
| LX-ODDMETER | – | – | 7 | – |
| LX-PENTA | – | 2 | – | 4/4 · 100 × 4 |
| LX-HOME | – | 1 | – | – |
| LX-CAGED | – | 2 | – | – |
| LX-POLY | 1 | – | 3 | – |
| LX-NAMES | – | – | – | – |
| LX-SHAPES | – | – | – | – |
| B00 | 1 | 1 | – | 4/4 · 66 × 6 |
| B01T | 1 | – | – | 4/4 · 66 × 4 |
| B02R | 1 | – | – | – |
| B05S | 1 | – | – | 4/4 · 60 × 4 (2), 4/4 · 66 × 8, 4/4 · 84 × 8 |
| B12 | 2 | – | – | 4/4 · 76 × 4 (2) |
| B13 | 2 | 2 | – | 4/4 · 60 × 4 (3), 4/4 · 66 × 8 (2), 4/4 · 72 × 4 |
| B14 | 2 | 1 | – | 4/4 · 80 × 4 (2), 4/4 · 72 × 12, 4/4 · 96 × 12 |
| B15 | 1 | 1 | – | 4/4 · 80 × 4 |
| E26 | 1 | – | – | – |
| bj00 | 1 | 2 | – | 4/4 · 72 × 4 |
| bj01 | 1 | 1 | – | 4/4 · 72 × 4 |
| bj02 | 1 | 1 | 2 | 4/4 · 60 × 4 |
| bj03 | 1 | – | – | 4/4 · 88 × 4 |
| bj04 | 1 | – | – | 4/4 · 92 × 4 |
| bj05 | 1 | – | – | 4/4 · 88 × 4 |
| bs00 | 1 | 1 | – | 4/4 · 66 × 4 |
| bs01 | 1 | 2 | – | 4/4 · 84 × 4 (2) |
| bs02 | 1 | 2 | – | 4/4 · 84 × 4 (2) |
| bs03 | 1 | 2 | 2 | 4/4 · 96 × 4 (2) |
| bs04 | 1 | 1 | 2 | 4/4 · 84 × 4 |
| bs05 | 1 | 1 | – | 4/4 · 84 × 4 |
| bs06 | 1 | 1 | – | 4/4 · 88 × 12 (2) |
| bs07 | 1 | 1 | – | 4/4 · 88 × 4 (2) |
| u00 | 1 | 1 | – | – |
| u11 | 1 | – | – | 4/4 · 66 × 4 (3), 4/4 · 66 × 8, 4/4 · 76 × 4 (2) |
| u12 | 1 | 1 | – | 4/4 · 80 × 4 (2) |
| ub00 | 1 | – | – | – |
| ub01 | 1 | – | – | – |
| ub02 | 1 | – | – | – |
| ub03 | 1 | – | – | 4/4 · 84 × 8 |
| ub04 | 1 | – | – | 4/4 · 92 × 4 |
| ub05 | 1 | – | – | 4/4 · 80 × 4 |
| B05A | 1 | 1 | – | 4/4 · 66 × 4, 4/4 · 72 × 4 (2), 4/4 · 100 × 4 |
| B05C | 2 | – | – | 4/4 · 60 × 4 (3), 4/4 · 72 × 8, 4/4 · 92 × 16, 4/4 · 76 × 4 |
| B05F | 1 | – | 2 | 4/4 · 72 × 4, 4/4 · 76 × 8, 4/4 · 76 × 4, 4/4 · 72 × 8 |
| B05W | 1 | – | 4 | 3/4 · 84 × 8, 3/4 · 92 × 8, 3/4 · 92 × 16, 3/4 · 84 × 4 |
| B09F | 1 | 1 | – | 4/4 · 60 × 4 (4) |
| B11R | 1 | 1 | – | 4/4 · 72 × 4 (4) |
| B13B | 1 | – | – | 4/4 · 80 × 4 (2), 4/4 · 76 × 12 (2), 4/4 · 96 × 12 |
| B13S | 1 | – | – | 4/4 · 72 × 4 (2), 4/4 · 80 × 8 |
| B14B | 1 | 1 | – | 4/4 · 72 × 4 |
| B14L | 1 | 1 | – | 4/4 · 66 × 4, 4/4 · 72 × 4 |
| E27 | 1 | – | – | 4/4 · 96 × 12, 4/4 · 92 × 8 |
| E29 | 1 | – | – | 4/4 · 132 × 4 |
| E31.dorian.1 | – | – | – | 4/4 · 92 × 4 |
| E31 | 1 | – | – | 4/4 · 92 × 4, 4/4 · 100 × 4 |
| E33 | – | – | – | – |
| E34 | 1 | – | – | 4/4 · 60 × 4 |
| E35 | 1 | – | – | – |
| N01 | 1 | – | – | 4/4 · 80 × 4 (4) |
| N02 | 1 | 1 | – | 4/4 · 80 × 4 (3), 4/4 · 84 × 4 |
| N03 | 1 | 1 | – | 4/4 · 76 × 12 |
| N04 | 1 | – | – | 4/4 · 80 × 4 (4) |
| N05 | 1 | – | – | 4/4 · 76 × 4 (2) |
| N06 | 1 | 2 | – | 4/4 · 70 × 4 (2) |
| N07 | 1 | – | – | 4/4 · 72 × 4 (2), 4/4 · 84 × 4 (2) |
| N08 | 1 | 1 | – | 4/4 · 88 × 4 (3), 4/4 · 80 × 4 (2) |
| N09 | 1 | 3 | – | 4/4 · 72 × 8, 4/4 · 84 × 4, 4/4 · 76 × 4 |
| N10 | 1 | 2 | – | 4/4 · 72 × 8, 4/4 · 88 × 4 (3) |
| N11 | 1 | 1 | – | 4/4 · 80 × 4 (4), 4/4 · 72 × 4 (5), 4/4 · 96 × 4 (2) |
| N12 | 1 | 1 | – | 4/4 · 80 × 4 (2), 4/4 · 76 × 4 (2) |
| N13 | 1 | – | 3 | 4/4 · 80 × 4 (4), 4/4 · 96 × 4 |
| N14 | 1 | 3 | – | 4/4 · 72 × 8, 4/4 · 72 × 4, 4/4 · 84 × 12 |
| N15 | 1 | 2 | – | 4/4 · 76 × 8, 4/4 · 76 × 4 |
| N16 | 1 | 1 | – | 4/4 · 76 × 8, 4/4 · 76 × 4, 4/4 · 80 × 12 |
| N17 | 1 | – | – | 4/4 · 84 × 4 (3), 4/4 · 88 × 4 (3) |
| N18 | 1 | 1 | – | 4/4 · 76 × 4 (2), 4/4 · 76 × 8 |
| HV02 | – | – | 2 | 4/4 · 132 × 4 |
| HV03 | – | – | – | 4/4 · 152 × 4 |
| HV04 | – | – | 3 | 4/4 · 132 × 4 |
| HV05 | – | 1 | – | 4/4 · 138 × 4 |
| HV06 | – | – | 2 | 4/4 · 104 × 4 |
| HX-DRUMS | – | – | 5 | 4/4 · 176 × 4 |
| HX-POLY | – | – | 3 | 4/4 · 112 × 4 |
| HX-SCALES | – | 1 | – | 4/4 · 120 × 4 |
| HX-STYLES | – | – | – | 4/4 · 168 × 4 |
| HV07 | – | 1 | – | 4/4 · 100 × 4 |
| HV08 | – | 1 | – | 4/4 · 132 × 4 |
| HX-RIFF | – | 1 | – | 4/4 · 116 × 4 |
| HX-TWIN | – | 1 | – | 4/4 · 132 × 4 |
| BTS-MIAB | – | 4 | – | 4/4 · 112 × 4, 4/4 · 144 × 4 |
| u13 | 1 | – | – | 4/4 · 88 × 4 |
| B08S | 1 | – | – | 3/4 · 84 × 16 (2) |
| B09S | 1 | – | – | 6/8 · 40 × 16 |
| u05S | 1 | – | – | 4/4 · 100 × 8, 4/4 · 100 × 4 |
| u11S | 1 | – | – | 4/4 · 80 × 16 (2) |
| HLS-KEYS | – | 1 | – | 4/4 · 66 × 4 (3) |
| LX-FIFTHS | – | 1 | – | 4/4 · 72 × 4 (2) |
| E08.one-note-change.1 | – | – | – | 4/4 · 84 × 4 |
| FS01 | – | – | – | – |
| FS02 | – | 1 | – | 4/4 · 92 × 4, 4/4 · 114 × 24 song |
| FS03 | – | 2 | – | 4/4 · 90 × 4 |
| FS04 | – | 2 | – | 4/4 · 76 × 4 |
| FS05 | – | 3 | – | – |
| FS06 | – | 6 | – | – |

</details>
