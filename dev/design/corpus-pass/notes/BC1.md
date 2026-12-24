# BC1 Checkpoint: hands and time: revision notes

Draft: `dev/design/corpus-pass/readings/BC1.md`. Guitar path lesson 14, the path’s first checkpoint. Audit findings: 1 (inconsistent) plus a title proposal. Follows BRIEF-PATH.md’s Checkpoints section.

## Numbers

| | Before (live BC1.tess.2) | After |
| --- | --- | --- |
| Words (inventory method) | 479 | 773 |
| First sound | 71 words in (the figure) | 65 words in (Drunken Sailor with the band) |
| Longest stretch with nothing to hear | 202 | 115 |
| Things to play or hear | 1 figure, 1 chord chart set, 3 play-alongs | 1 figure, 3 chord chart sets, 6 play-alongs, 1 pulse lab |
| Practice cards / Practice links | 2 cards, 2 `#/practice/` links | 0 |
| Quiz checks (`??`) | 1 | 0 |

## Changes section by section

**Order.** Music first: the opening (two sentences) leads into **Play one whole song with the band** {#play-one-whole-song}, now the first section, with Drunken Sailor at 65 words. The self-check section follows. All four anchors kept.

**Play one whole song.** The three live play-alongs are kept. Saints and Amazing Grace gain a whole-song variant ahead of the live eight-bar one (`Whole song | Last eight bars`, `Whole hymn | Second half`), since the section is about whole songs. Saints now at 84 (B05C taught it at 72 and 92). “A song played slowly all the way through counts” became “is the song. A fast one that stops is a rehearsal”, so nothing sounds scored. Lost-place line added.

**Can you do these?** (anchor kept, heading now “What solid sounds like”). No “Can you”, no clean minute, no numbers to write down, no “thirty changes a minute” marker, no Gap Click or Chord changes links, both practice cards gone. Six items, each with what it sounds like when working and its tool right there:
1. Every string clear: the figure (**Eight chords · one strum each**), then the eight charts.
2. Changes on the beat: a slow play-along on each pair, `Four changes`, G major, 66, `vars="Em and Am: vi ii | G and C: I IV | C and D: IV V | A and E: II VI"`. All four pairs fit one key (A and E as II and VI); the probe confirmed the bars read Em Am / G C / C D / A E. Fallback: press − on the pair that lands late.
3. A hand that keeps swinging: Em band, 3-3-2 then old faithful.
4. Three in a bar: `G, C and D in three`, two bars each (same band as B05W).
5. A rest that stays silent: replaces Gap Click with a pulse lab `bc1-gap` “Through the gap”: **Click every bar** / **A bar of silence** (clicks in bar 1 only). Working = your strum and the click land together when it returns. Snag: look away, or the lit cells keep time for you.
6. Reading the pictures: replaces “take any chord from the Chord book” with two new charts, Cmaj7 and Asus2, to read, finger, strum and compare by ear; then the plain fact that each is a known chord with one finger lifted.

**If something’s shaky.** Table kept with its five rows, plus two for the items that had none: rests → B02, chord boxes → B02R. Closing paragraph and takeaway unchanged.

**Try it elsewhere** (anchor kept, heading “The note under every chord”). The `??` question became a statement, made visible with a G, C, D chart set (the charts mark the lowest strummed string R). Audit fix applied: “That note is the chord’s **root**. Later it will name every chord you move up the neck.” The closing line to B06 is unchanged.

**Front matter.** Summary and objective rewritten (no “find out… honestly”); `Practice:` tool line and the keywords “one minute changes” and “self assessment” removed.

## Audit findings

1. Block 19, inconsistent (root promised a lesson): applied in BC1. The second half of the fix is in B05A block 14 (“the same three roots”), which is not mine; passed on here for B05A’s drafter.
2. Title: not applied.

## Facts checked

- All eight grips and the two new ones with `cli.mjs voicing standard …`: Em `022000`, Am `x02210`, D `xx0232`, C `x32010`, G `320003`, A `x02220`, E `022100`, Dm `xx0231`, Cmaj7 `x32000`, Asus2 `x02200`. Lowest strummed string is the root in all eight (E2, A2, D3, C3, G2, A2, E2, D3). Cmaj7 = C with string 2 open (B3 for C4); Asus2 = A with string 2 open (B3 for C♯4); Chord book fingerings (`chords.js` GTR_OPEN) confirm one finger lifted in each.
- Saints bars against B05C’s table (bars 1–6 G, 7–8 D, 9–10 G, 11–12 C, 13 G, 14 D, 15–16 G). Amazing Grace bars against B05W’s table.
- Probe in headless Chrome clicked every variant: Drunken Sailor Em Em D D Em Em D Em; Saints whole/last eight; Amazing Grace whole/second half; Four changes Em Am, G C, C D, A E.

## Checks

- `lint.mjs`: ok (length warning only).
- `render.cjs BC1 --wide`: all passed. Proof read in segments: Drunken Sailor on the first screen after the heading; charts show R/3/5 under the strings, as the try-it says; gap lab draws two bars with accents on each 1.

## Example text to change

- `bc1-eight`, variant label **Four changes worth timing** (and its idea of timing) no longer fits a checkpoint with no counting. Suggest **Four changes · one bar each**, caption unchanged. The draft does not name this variant in prose.
