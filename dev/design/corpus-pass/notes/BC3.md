# BC3 Checkpoint: riffs, blues and lead: revision notes

Draft: `dev/design/corpus-pass/readings/BC3.md`. Guitar path lesson 34, the last of the first path. Audit findings: 1 (repetition, the AAB paragraph). Shaped like the BC1 draft so the checkpoints read alike (“What solid sounds like”, a tool per item, the shaky table, the closing line about one shaky item).

## Numbers

| | Before (live BC3.tess.2) | After |
| --- | --- | --- |
| Words (inventory method) | 599 | 900 |
| First sound | 230 words in | 46 words in |
| Longest stretch with nothing to hear | 369 | 303 |
| Things to play or hear | 1 play-along | 3 play-alongs, 1 chord chart, 2 figures, 1 tuner |
| Practice cards / Practice links | 3 cards; 3 `#/practice/` links; front-matter `Practice:` line | none |
| Quiz checks (`??`) | 1 | 0 |

Method as in B14L’s notes. The 303-word stretch is the three-lap list directly under the band it describes. id, title, slug, kind, topic, instrument and all four anchors (`can-you-do-these`, `three-times-round`, `if-somethings-shaky`, `try-it-elsewhere`) are unchanged. The proposed title was not applied.

## Changes section by section

**Opening.** The music leads: the blues in A now sits right under the opening, at the top of `three-times-round`, instead of after a six-item list (first sound 230 → 46 words). The “start it, then come back up” workaround is gone.

**Three times round with the band.** Same three laps; each now says what it sounds like when it’s working. The third lap uses the blues verse as a plan (a phrase in bars 1–4, the same over D in 5–8, an answer landing on A in 9–12) and asks for one bend or hammer-on. The separate AAB paragraph and its Call & Answer card are cut (audit), so the verse shape is used, not re-explained. Lost-place line kept as a recovery: stop, listen, come back in at bar 5 or bar 11. “Keep counting bars” and “most common way a blues comes apart” went.

**What solid sounds like** (anchor `can-you-do-these` kept; “Can you do these?” framing dropped). No timing (“about two seconds”), no counted minute, no “compare it with your number”. Each item has what working sounds like and a tool:
- Roots on the low strings: movable A5 (577xxx), D5 (x577xx), E5 (x799xx) as charts, then a lap of the blues with them. This turns Note Finder’s drill into music.
- Short chords: B12’s figure `b12-riff`, chips **The riff · E5, G5, A5** and **The riff · everything left ringing**.
- An F that rings: slow play-along on the pair, as BRIEF-PATH now asks, `key=C bars="vi vi IV IV" tempo=60 grips=Am,F@1`, with little F allowed and a late-change fix.
- The box without looking: B14’s figure `b14-box`, **The box, low to high**, then phrases that end on A and not.
- A bend that arrives: the tuner, with the Any note and By ear (string 1 is the target E) instructions.
Hammer and slide are covered in lap 3 and the table rather than a seventh item.

**If something’s shaky.** Kept all four rows (the twelve-bar row now says “Say the bar numbers out loud”); added three for this stretch: power chords ringing on (B12), faint or late hammer-ons (B14L), late answers (B15).

**Try it elsewhere.** The `??` answer is now a statement, and the key change gets the band: `[[tool play lib=blues12 key=E …]]`, whose chart strip shows B7, the one new grip. The open-position E box is spelled out (open to fret 3 on strings 6, 2, 1; open to 2 on 5, 4, 3).

**Close.** Unchanged; it still hands on to N01, whose opening (“The first path ended with one barre chord, F, and a claim that it moves”) fits.

**Front matter.** Removed `Practice: Call & Answer`; removed keyword “self assessment”; `related` gains LX-SHAPES.

## Audit findings

1. Block 10, AAB repetition: paragraph and card cut; the verse shape survives as one instruction for the third lap. The audit’s suggested addition to B13B is not mine to make.

## Facts checked

- `cli.mjs voicing standard`: 577xxx A2 E3 A3; x577xx D3 A3 D4; x799xx E3 B3 E4; B7 x21202 B2 D♯3 A3 B3 F♯4; E box notes at 0/3 and 12/15 on string 6, 12/14 on string 5; open strings for the E box.
- `blues12` in band-catalogue.json: `I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7`, so “four of A, two of D, two of A, then E, D, A and E”, D in bar 5, A again in bar 11.
- Figures `b12-riff` and `b14-box` exist with the chip labels used.

## Checks

- `lint.mjs B14L B14B B15 BC3`: all ok, length warning only.
- `render.cjs BC3 --wide`: all passed. Proof read at 412: every tool sits under its item; the page is long but each screen has something to press.

## Could not do / wished for

- Nothing blocking. A play-along `grips=` per variant would let the Am/F card offer little F and the full barre as two versions.

## Example text to change

None.
