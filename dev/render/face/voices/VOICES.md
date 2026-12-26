# One chord to the next

25 December 2026. Astra's audit found that Practice showed Em to Am for a chart that said G7 to C. The old lesson, picture and exercise each worked the change out for themselves, and only one of them kept the seventh. On the old code, 828 of 1,216 neighbouring pairs from the shelf's songs showed something other than the chart's two chords. Many were only plainer (G to D for G to D7). There is one tool now, it keeps the chart's own chords, and that test finds none.

## Three strings, three lines

Any chord can be played as three notes on three strings side by side. So a change is three small stories: this string holds, this one climbs a half step, this one drops a whole step. The paper draws that and nothing else.

- **One faint line is one fret.** A string that holds is straight. One that moves bends, in green, and lands on a piece. Orange is the root.
- **The notes are found, not written.** `lead.js` tries every way of holding each chord on three neighbouring strings and keeps the run that moves least all the way round. A chord with more than three notes keeps its third and its seventh, or the note it is named for, and the page says which ones were left out.
- **Each strand is as heavy as its string**, and carries the string's number. The neck below shows the same three places.
- **Why it works, in a sentence** (`why.js`): which note pulls, which chord stands in for which, which one note says major. It is worked out from the notes, with fifteen reasons in order, the most particular first.

## The same four steps as a rhythm

| Step | What is there |
| --- | --- |
| Look | The lines. For two chords the question comes first: press the notes that have to move |
| Play | The band. The guitar plays your line once, then leaves you three rounds |
| Memory | One round with the lines, three without |
| Alone | Two rounds with the chord names, two with nothing |

**Your line** is one string, or all three. What you play is printed in yellow when the round is over, not while you play, for the reason in [RHYTHM.md](../rhythm/RHYTHM.md). Then one sentence: *When G came in you were still on C. That is the note that has to move, to B.* **Work on that change** loops those two chords. No score is kept.

The question first and the reason after are there because explaining a thing to yourself is one of the better supported ways to learn it: Bisra and others (*Educational Psychology Review*, 2018) put it at g = .55 over 69 effects, most of them not music. Listeners do hear both the harmony and the lines when they expect the next chord (Wall and others, *Scientific Reports*, 2020, 34 people). Nobody has tested this picture.

## Bend it yourself

Drag one note of the last chord up or down, on the paper or along its string, and the chord is named again as it moves. C, with one note bent, is Am, Em, Cm, Caug or Csus4. Add a chord, take one away, play it with the band, keep it as a song. The cards underneath start from the same place: one note away, two notes away, two notes and out of the key.

## Where it opens

Practice, on a change from the open song or the whole of a section. **Lines**, above a song's bars. A lesson's *See what moves*. Library, Pictures. And 23 words of the library, each on the change that shows it best (`words.js`): the tritone on G7 to C, a line cliché on C, Cmaj7, C7, F.

## What only a recording showed

The default band has no guitar, and the guitar that shows your line was that band's guitar. It was silent, and every test passed. `band.round` gives a round its own guitar now, on wood, in front. Measured in six styles, one string's notes stand 3 to 44 dB above the same notes in the rounds without it, nearly always more than 8. With all three strings at once, a note can still be level with the piano's. The recording also showed that the page's own strings ignored the volume when the band had made the first sound. `sound.js` keeps the volume from the start now.

## Files

`lead.js` the voices, pure. `why.js` what is said about a change, pure. `near.js` naming a bent chord, and the chords one or two notes away, pure. `words.js` the words and their small pictures, pure. `page.js` the page. `voices.test.mjs` holds the first three to 4,313 changes and catches 51,596 planted mistakes. `tools/voices.cjs` holds the page: every pair in the first 60 songs, every section that can be drawn, a pretend player, a real pointer, twelve styles, and silence at zero volume.

## Not settled

- **Nobody has heard it.** It was recorded and measured.
- **It has never listened to a real guitar.** The tuner's ear is asked to pick one note out from under a band. Wear headphones. If it can't, the band should thin out while you play.
- Three strings only. A bass line that matters, as in C, G/B, Am, isn't drawn.
- Of the shelf's 460 song parts, 362 are drawn whole. 85 are too long for one picture and show their first bars. 13 stay on one chord and have nothing to draw. There is no way yet to turn to the next bars of a long part.
- Metal and hard rock are built on two-note chords. Three clean lines over them are correct, and may be beside the point.
