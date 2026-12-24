# Supplement for lessons on a path

Read `BRIEF.md` first: everything in it applies. This adds what differs for lessons (`kind: lesson`) on an instrument’s path, such as `uke-path` (Ukulele, first steps).

## Who is reading

A beginner with the instrument on their knee, often on a phone. Owner, who directs the project, is a beginner guitarist too. Plain words, one new thing at a time, and every snag anticipated conditionally (“If string 3 buzzes, press closer to the fret wire”). A lesson talks more than a Reference article: Tess is sitting opposite. Hands first, then the name.

## The path is a thread

Read the lessons in path order: `node dev/corpus/polish/view.mjs --collection uke-path` shows them all, and the order is in `content.json` under `collections`. Each lesson’s opening picks up from the one before, and its close says what the next one does. Keep that thread intact. If you change what a lesson teaches or ends on, check the next lesson’s opening still fits, and say in your notes if it doesn’t. Don’t edit a lesson outside your set.

## The instrument

Ukulele lessons use `tuning: ukuleleHighG` unless the lesson says low G. High-G strings: 1 = A4, 2 = E4, 3 = C4, 4 = G4. String 4 is re-entrant: it’s higher than string 3. Check every grip and note with `node dev/corpus/cli.mjs voicing ukuleleHighG <spec>` (grips run from string 4 to string 1: C is `0003`, Am `2000`, F `2010`, G `0232`). Labs and figures for ukulele must name the ukulele tuning.

## Practice that still shows

`[[tool practice …]]` cards are gone from the page. Each one sent the reader to an exercise. Give them the real tool that does the job inside the lesson instead:

- Changing between chords: a `[[tool play …]]` on the two or three chords, at a slow tempo, with variants that change less often first (`vars="One bar each: I vi | Two beats each: I,vi I,vi"`). It counts in, has Slower and Faster, and opens in Jam. (The `changes` tool now only draws the chords’ charts side by side, with no count-in or strumming; use `[[tool chords …]]` for that instead.)
- Strumming or keeping time with a band: `[[tool play …]]` with the lesson’s chords, key and a slow tempo.
- Hearing chords: `[[tool chords …]]` charts, which play when pressed.
- Finding notes: a lab or a lens.

Say in one line what to do when it goes wrong, as HLS-KEYS does (“If you lose your place, wait for C and come back in”). No scores, streaks or “until it says…”.

## Don’t touch

`u05S`, `u11S` and `u13` belong to other people’s open work. Skip them even if they sit between your lessons, but read them so your neighbours’ threads still fit.

## Checkpoints (BC1–BC3, NC1–NC3 and any like them)

A checkpoint gathers a stretch of the path into music, not a test. Keep its anchors, its song play-alongs and its “if something’s shaky” table (that table is good: a symptom, then where to go). Change these:

- No counting, scores or records: drop “count a clean minute”, “write the numbers down”, “next week has something to beat”, and any “Can you…?” framing. Say what each item sounds like when it’s working, and give the real tool for it right there (a slow play-along on a pair of chords, a play-along for a rhythm, chord charts for clear strings).
- Lead with the music. The whole songs with the band are the heart of a checkpoint; put the first one near the top so the reader hears where the stretch has brought them.
- Links into Practice (`#/practice/...`) and practice cards go. Play-alongs and chord charts replace them.
- A closing question with a `??` answer becomes a plain statement of the fact.
