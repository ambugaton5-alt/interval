# NC1 Checkpoint: the neck: revision notes

Draft: `dev/design/corpus-pass/readings/NC1.md`, exported once from the live text. Guitar neck path, checkpoint after N07. Audit: verdict rewrite, 1 finding (quiz), proposed title not applied. Written to BRIEF-PATH.md’s Checkpoints section, with `readings/BC1.md` as the model.

## Numbers

| | Before (live NC1.tess.2) | After |
| --- | --- | --- |
| Words (inventory method) | 395 | 706 |
| First sound | 218 words in | 91 words in |
| Longest stretch with nothing to hear | 218 | 159 |
| Things to play or hear | 1 chord card, 1 play-along | 6 play-alongs, 2 chord cards, 1 `caged` lens |
| Practice cards / Practice links | 2 cards (one titled “Checkpoint test”), 2 links in the list, a front-matter `Practice:` line | none |
| Counting and records | “until nothing comes back as missed two days running”, “Record the third chorus … can you hear the line climbing?”, heading “Can you do these?” | none |

Inventory flags “score” in the new “Nothing here is scored”, a statement that nothing is. Anchors `#can-you-do-these`, `#play-it`, `#if-somethings-shaky` kept (headings reworded). id, title, slug, kind, topic, instrument, edition unchanged.

## Section by section

**Opening.** The dare and the list come out of the top. Two sentences say what the stage was (everywhere) and that one blues taken three ways is the quickest way to hear how much has stuck.

**One blues, three ways up the neck** (`#play-it`, moved to the top as the audit and BRIEF-PATH ask). The blues band is first, at 84 instead of the library’s 96, with the form stated (four of A, two of D, two of A, E D A E). The three choruses are kept. The triad chorus now names its grips (A 6-5-5, D 7-7-5, E 4-5-4, all in frets 4–7, E held on string 2 from A to E) and a chord card draws them. The recording paragraph is gone (and its “can you hear…?”); its point stays: listen for the line climbing. Lost line: wait for the change to D, bar 5.

**What solid sounds like** (`#can-you-do-these`). Each of the seven old items is now a line on what it sounds like when it works, and the real tool right there:
- Barre changes: two slow bands, F and Fm (`bars="I I i i"`, `grips="F@1,Fm@1"`, 66) and G, C, D (`grips="G@3,C@3,D@5"`, 72). The F/Fm chord card is folded into the first band’s charts.
- B♭m, E♭, F♯m two ways: a chord card `Bbm@6,Bbm@1,Eb@11,Eb@6,F#m@2,F#m@9`, string-6 root first. The Name the note link is gone; the table already sends slow string-5 roots to B11R and N02.
- Five boxes and the door from box 1 to box 2 (old items 3 and 4 together): an Am–Dm band, `grips=no`. Scale Shapes link and “two days running” removed.
- C in five places becomes G in five places (C was N05’s own example; G is N05’s transfer table), with a `caged` lens, “All five”.
- C, F, G triads chopped: N06’s reggae band with the triad grips.
- G major in position: N07’s G band, `grips=no`.
The Note Finder “Checkpoint test” and Scale Shapes cards are removed.

**If something’s shaky.** Table unchanged. “they’ll keep getting practice” → “they’ll keep getting played”. New takeaway quote. Close unchanged; N08’s opening still follows.

**Front matter.** Removed `Practice: Scale Shapes`. Summary and objective lead with the blues; keyword “self assessment” → “blues”.

## Audit findings

1. Quiz, heading “Can you do these?”: applied. The blues leads under “One blues, three ways up the neck”; the list follows as “What solid sounds like”, with no pass marks; “Checkpoint test:” is gone with its card.
2. Proposed title “One blues, the whole neck”: not applied.

## Facts checked

- blues12 (`progressions.json`): I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7, so bar 5 is the first D.
- `voicing standard`: xxx655 = C♯4 E4 A4, xxx775 = D4 F♯4 A4, xxx454 = B3 E4 G♯4 (E4 at string 2 fret 5 in both A and E). x13321 B♭m, 688666 B♭m, x68886 E♭, 11.13.13.12.11.11 E♭, 244222 F♯m, x.9.11.11.10.9 F♯m: all chord tones correct; the proof shows the `@N` charts are those E- and A-shape barres.
- G five places: N05’s own table (open, E at 3, D at 5–8, C at 7–10, A at 10). The `caged` lens caption on the page reads “G → E → D → C → A → G → E”.

## Checks

- `lint.mjs`: ok (lesson-length only). `render.cjs --wide`: all passed. Looked at `proof/NC1-412.png` in slices: every chart and band sits after its line; the six barre charts read string 6 then 5 in pairs on the phone.

## Could not do / wished for

- One band with per-variant grips would let the two barre-change bands be one card with two choices.

## Example text to change

None (NC1 has no figure).
