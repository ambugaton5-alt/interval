# Two hard bars

**Hard bars** above a song's bars, or Practice. A piece of the song that is open is taken apart, worked on with the band until the help has gone, and brought back another day.

## What it does

1. **Finds them.** The strip on the right is the work in every bar of the song: new places for fingers, how far they go, how long there is. The tallest two neighbours are chosen for you. Press or drag to choose others, one to four bars.
2. **Draws both hands in one picture.** Clay where a finger lands, a line for as long as it stays, ink across the strings where the pick strikes. Dotted is a palm mute, × is choked. Hollow pieces are where you land on the next bar's first beat, because the way out is usually the hard part.
3. **Plays it round and round with the band**, then one bar to land and breathe.
4. **Takes help away.** Look, Play, Memory, Alone. In Memory the page's guitar plays one round in four. In Alone the names go for two rounds, then everything.
5. **Gets easier when you ask.** Slower takes a fifth off. Smaller keeps half, around the hardest moment, down to two beats. Put it back returns the last thing taken, a little under where it was. All three wait for the next time round, so the band never stops. A page-turning pedal does the first and the last.
6. **Comes back** after 1, 3, 7, 16 and 35 days, opening in Alone at the speed you left. It keeps where and how fast. It keeps no score.

## Why it is like this

- Killion and Duke (2025) filmed six trumpet players at practice. After a mistake they mostly made the passage simpler, by speed or by length, and usually got the simpler one within a try or two. Six people, and expert ones. It is why the two big keys are Slower and Smaller.
- Duke and others (2009), seventeen pianists learning one passage: what the best ones did with a mistake mattered more than how often or how long they played. So nothing here counts repetitions.
- Guitar Pro, Soundslice and Anytune can all speed a loop up on every pass whether or not it went well. Here the speed only goes up when you press.

## How it is made

`part.js` reads the band's own score of the song (`band.parts`), so what is drawn is what is played. `hard.js` weighs bars. `ease.js` does slower, smaller and back. `page.js` is the page. A bass gets the bass part. A ukulele or a banjo gets its own chords in the guitar's rhythm. A part tuned lower than your guitar goes is taken up an octave whole, and the page says so.

Two things only recording found. In 27 songs a second guitar plays the same part, so "leaves it to you" was not true until that one left too. And the band covered the part being shown, so it steps back for that round.

## Checks

`node bars/bars.test.mjs` (the engine, with planted mistakes) and `node tools/bars.cjs` (songs, pages, others, play, spots, sound) with the server running.

## Not known

- Nobody has heard it. In its own round the guitar adds 12 to 21 dB in clean and metal songs and 8 dB on the strokes in most funk, but only 2 in Tokyo City, where the drums cover it.
- Nobody has played it. "Listen to me" has met a made-up guitar only.
- Down and up strokes are not told apart in the drawing.
- The weight given to a stretch, a jump or a fast change is my judgement. If the strip points at an easy bar, that is the thing to change.
