# Interval · Composition study 22.2

17 December 2026 · Private listening trial

[Three themes](<../out/composition/Three themes.mp3>) · [Coded comparison](../out/composition/Composition.html) · [Numbers behind the comparison](../out/composition/results.json)

## What I would change first

Write a piece around a phrase that a musician could remember after putting the instrument down. Give the phrase an owner and a return point before filling the other parts. Let the rhythm section hold a stable idea long enough for a player to join in. Let the melody finish a thought across the bar line. Save a real change in register, direction or texture for a point in the form that needs it.

I would stop increasing the catalogue count for now. Exchange passed its technical checks and Chris still found it barely usable. A convincing bar and a technically correct chord chart gave us poor evidence about a whole performance. The next decision is whether a particular tune makes you want to take the next chorus.

## A short listening trial

To listen without knowing the arrangements, start with the comparison before playing the sampler. Switch letters on the same passage. The order rotates across the three titles. The keyboard labels and mix stay fixed within each title. The comparison works offline in a browser.

1. Listen once, then pause. Hum or tap what stayed with you. Note whether that was the bass, piano, a drum figure or nothing.
2. Start from Bridge. Look away from the chart. Where would you come in? Does the return sound inevitable, too early or hard to hear?
3. Play a simple two-note phrase over the next eight bars. Which take helps you keep it going? Listen once without playing. Record those preferences separately. A band that sounds good on its own can be too busy under a player.
4. Keep a time and a short observation for the first irritating event. Repeat the favourite on another day before choosing a preset. A tie or no preference is useful. No recording or uploading of player input is required.

One useful response is “Folded Light B to play, C to listen, the second reply at 0:17 gets in the way.” The letters are illustrative.

## What the first set actually played

The [audit](audit.mjs) reads the 15 Session 22.1 event exports. It counts new keyboard attacks on the closest sixteenth grid or swung triplet grid. Simultaneous pitches collapse to one attack. A sustained chord can cross an empty bar. A different duration, pitch, dynamics or articulation can give the same rhythm a different sound.

* 13 of the 15 pieces first left a whole bar without new keyboard attacks at bar four. The rule that created space also made the break predictable. The exception with no such gap was North Window. Last Train first left a gap at bar 14.
* Crosswalk and Side Door, Late Lunch and Night Ferry, Long Shade and Blue Tile, Sunday Shoes and Air Mail each shared the same first four bars of keyboard attack positions within the pair.
* Crosswalk had only three distinct active keyboard rhythms over 56 bars. On every one of its 46 active bars a keyboard attack landed near beat one. Every active bar also began this way on Window Seat, Side Door, Silk Thread, Radio Rain, North Window and Last Train. That makes many phrases sound anchored to the start of a fresh chord.
* West Quay had the same drum lanes and positions in 86% of active drum bars. That may be perfectly suitable. Whether the repetition creates a groove depends on what the other parts do against it. Never reward a composition for maximizing an event count.

## Research translated into experiments

| Evidence | Musical decision and limit |
| --- | --- |
| [What Is Missing in Deep Music Generation?](https://archives.ismir.net/ismir2022/paper/000079.pdf) studies repetitions at multiple scales in popular songs. [MusicFrameworks](https://archives.ismir.net/ismir2021/paper/000017.pdf) separates large form, contour and local melody. | Store the return and the rhythm of a short musical idea independently of the current chord. These studies motivate a design. Their repertoire does not define an ideal amount of repetition for a backing trio. |
| [Berklee on critical listening](https://online.berklee.edu/takenote/four-critical-listening-tips-for-songwriters/) examines a motif through both rhythm and pitch. [Open Music Theory on the sentence](https://openmusictheory.github.io/sentence.html) describes repetition, continuation and cadence. | Each melody has a small, identifiable beginning. Rain Check repeats a pickup but changes the answer, then gives it a different destination. The classical phrase model is one experiment here. |
| [Witek and colleagues](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446) found peak movement and pleasure ratings at intermediate syncopation in a drum-break study. [Berklee on funk drumming](https://online.berklee.edu/takenote/basic-funk-for-drums/) discusses how bass changes the character of the same drum beat. | Keep a reliable snare pulse, leave holes in the bass figure and align the important bass attacks with kick. Loose Change starts with the low figure and gives it two bars before the high answer. No universal syncopation threshold is assumed. |
| [Questlove's 2013 lecture](https://www.redbullmusicacademy.com/lectures/questlove-new-york-2013/) describes keeping a reference beat while other parts pull against it. [D’Angelo's 2014 lecture](https://www.redbullmusicacademy.com/lectures/dangelo/) discusses approaching keys through guitar and bass sounds. | Folded Light uses different placements for bass, cross-stick and right hand. The rising piano figure can come back lower in the bass. I chose the timing by ear without transcribing either performer. |
| [Nelias and colleagues](https://www.nature.com/articles/s42005-022-00995-z) tested delayed soloist downbeats with closer offbeat alignment in swing. | Rain Check puts the lead approximately 16 ms behind on beats and 2 ms behind on offbeats. Bass and ride keep time. The numbers are local choices. Applying the same delays to every part would lose the relationship. |
| [AccoMontage](https://arxiv.org/abs/2108.11213) evaluates accompaniment phrases in sequence and combines local suitability with continuity. | The prototype searches complete paths through feasible keyboard shapes and through melodic targets. It uses our original pitches and existing Jam instruments, no retrieved music, training set or downloaded audio. |

## Three scores

**Folded Light · E-flat major · 82 bpm · 24 bars.** Start on the fourth degree, A-flat major nine. The line climbs G–B-flat–C–E-flat and reaches D over G7 flat nine. B natural leans into C minor. In the second half of the opening, A-flat minor six takes the place of the major colour. The bridge moves the bass C–B-flat–A–A-flat while the top voice has its own direction. The theme returns at 0:47, with a shorter route home. The first print cut off the rising electric piano. The second gives the notes time to connect, lets a tone hang into the next bar and eases the attack at the top.

**Loose Change · D Dorian · 104 bpm · 24 bars.** The bass draws a line from D through F and G to A with a low C pickup. The piano answers with F–E–C–A. The upper line enters at bar three. The middle eight broadens to B-flat major nine and C9, with a stop in bar 16. The hook lands back on D minor at 0:37. I favour this as the easiest entrance for someone holding an instrument. The repeated drum dynamics in the middle still warrant an extended listen.

**Rain Check · F major · 148 bpm · 32 bars.** A–C–D slips in after the beat and goes over the bar to E on the dominant. The upright changes from two broad notes to four walking beats. F minor and B-flat dominant open the bridge in E-flat at 0:26. The pickup returns at 0:39. The bridge and return are the best place to check whether the melody gives the progression a reason to move.

## What the comparisons can tell us

All nine takes use the same chart, instrument banks, Studio signal path, tempo, seed, channel settings and form within a tune. One take runs the current Exchange Short replies arrangement on the new chart. Two use a new score through a temporary planner in an isolated Chrome page. The latter pair has identical bass, drums and keyboard support. The open take omits some right-hand phrases. This pair isolates the effect of the melody's presence. The comparison to the existing planner changes multiple musical variables at once. The standard take ends at the same written boundary as the other two. The automatic extra ending hit is disabled for this test.

The code uses a fixed order rotated by song. This reduces a simple first-position bias. The order is fixed across listeners. The sampler, the recognizable sounds and the comparison key below can reveal the treatments. Loudness matching uses one gain for each complete file. A quiet passage stays quiet.

<details><summary>Comparison key and score observations</summary>

| Piece | A | B | C | Active keyboard bar rhythms, current → written theme |
| --- | --- | --- | --- | --- |
| Folded Light | Hook | Pocket | Current | 7 → 20 |
| Loose Change | Pocket | Current | Hook | 5 → 15 |
| Rain Check | Current | Hook | Pocket | 14 → 23 |

The count can go up simply because the pianist is now playing a melody. It is not a rating. All three current takes first have a keyboard gap in bar four. In the new scores the funk piano initially waits and the two other pianists support the harmony during some of the melody's rests. The Pocket takes still give the piano work in most bars. If these remain too crowded, thin the support as a separate experiment.

</details>

## How much travels to other charts?

I wrote the three originals by hand. To separate the effect of writing new music from the software’s contribution, [transfer.mjs](transfer.mjs) takes each tune’s opening two-bar keyboard figure to two other Exchange charts in the same style. It finds places to answer by comparing bass activity, keeps the contour on returns to the opening changes and inverts the direction for contrasting material. Within those two bars it retains the low notes of the first keyboard attack of each chord segment and rewrites the upper part. It can shorten releases to avoid a collision. It leaves the rhythm section intact.

| Style | Exchange 22.1 → trial | What to listen for |
| --- | --- | --- |
| Neo-soul | [Window Seat](../out/musicians/221/window-seat-exchange.mp3) → [trial](../out/composition/window-seat-transfer.mp3) · [Silk Thread](../out/musicians/221/silk-thread-exchange.mp3) → [trial](../out/composition/silk-thread-transfer.mp3) | I can follow a distinct rising line in Window Seat. Does the borrowed rhythm fit both tunes? |
| Funk | [Crosswalk](../out/musicians/221/crosswalk-exchange.mp3) → [trial](../out/composition/crosswalk-transfer.mp3) · [Side Door](../out/musicians/221/side-door-exchange.mp3) → [trial](../out/composition/side-door-transfer.mp3) | Crosswalk still has the same repetitive accompaniment between replies. Try tapping the spaces in the bass before the first answer. |
| Swing | [Late Lunch](../out/musicians/221/late-lunch-exchange.mp3) → [trial](../out/composition/late-lunch-transfer.mp3) · [Night Ferry](../out/musicians/221/night-ferry-exchange.mp3) → [trial](../out/composition/night-ferry-transfer.mp3) | The busy answer on Late Lunch risks getting in the way of a soloist. Can the same gesture work once per section? |

For each attack I allowed the chord tones supplied by Jam in MIDI range 63–80. A path costs 0.35 per semitone away from the target pitch, one extra point at 78 or above, the absolute error in each signed interval, six points for flattening a moving line or seven for changing its direction, and the squared excess of each leap above six semitones. These are adjustable hypotheses. Confining every attack to a chord tone also rules out some of the most expressive passing notes, suspensions and approaches in the original scores.

Across six charts, [the checks](transfer-check.mjs) found 290 pitches in their allowed sets, an exact melodic return on every chart and all 5,981 non-keyboard events unchanged. Planning the entire phrase by dynamic programming cost less than choosing the next note greedily in 27 of 40 phrases and tied in 13. The planner optimizes this very measure. Only listening can tell us whether the result is more convincing. Both reuse of the same hook across two tunes and selection of three familiar styles limit what this can predict for a wider catalogue.

## What to take forward

1. **Write the rhythm section and the return first.** Give each piece its own bass shape, drum relationship, melodic idea and reason to come back. Keep one part steady through a transition. Reject an arrangement that needs the melody to hide an awkward groove.
2. **Make the phrase part of an editable chart.** Store the intended rhythm, contour, anchor pitches, answer windows and return points. Recompute the affected two-bar phrase and check its joins after a chord edit. Try this first as an opt-in under Short replies. Preserve Steady, instrument mutes, seeking, loops and endings. A repeated hook per genre would recreate the original problem.
3. **Test the player's part.** Compare the strongest two arrangements over four to eight choruses, then ten minutes. Include unfamiliar charts, full mixes with guitar, one earbud and both, and players who know each style. Log the first distraction, where the player can enter, which idea they remember and which arrangement they choose again. Compare playing and passive listening separately. Hold catalogue changes until Chris has picked a direction.

This is a compact trio test of 24 or 32 written bars. I reviewed selected passages and checked the comparison controls in Chrome at 320, 375 and 1180 pixels, including switching while playing, section jumps and bar seeking. Physical phone playback, playing with the band, fatigue and live app operation remain open. The experiment uses original scores and existing sounds with no model training.

## Reproducing the trial

Run from the checkout root with the local Jam build, the 22.1 Exchange event exports, Playwright with Chrome, and FFmpeg on PATH or set FFMPEG to its executable. Audio and event exports stay under the ignored sound-lab output directory.

```sh
node dev/sound-lab/composition/audit.mjs
node --test dev/sound-lab/composition/check.mjs
node dev/sound-lab/composition/render.mjs
node dev/sound-lab/composition/listen.mjs
node dev/sound-lab/composition/render.mjs window-seat,crosswalk,late-lunch transfer
node dev/sound-lab/composition/render.mjs side-door,night-ferry,silk-thread transfer
node dev/sound-lab/composition/transfer-check.mjs --audio
```

[The score](score.mjs) searches chord paths under a written lead, limiting the supporting hand to an 11-semitone span. [Six tests](check.mjs) cover 216 arrangements across 12 tonics, three tempos, three pieces and two written arrangements. They include note releases, bass anchors, returns and agreement of the shared parts. The isolated Jam planner uses a simulated transport clock at 48 kHz. The nine coded prints matched 7,751 events and the six transfers matched 8,979. The measured MP3s were within 0.01 LU of −23 LUFS with maximum true peaks of −3.55 dBTP for the coded prints and −1.51 dBTP for the transfers. Across the nine uncompressed prints the largest overall channel difference was 0.51 dB and the largest mono loss 0.25 dB. These are whole-mix checks. A particular note can still be too quiet in one ear.
