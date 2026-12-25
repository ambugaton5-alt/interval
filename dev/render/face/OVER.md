# Playing over a scale

24 December 2026. The new band (`dev/src/ensemble`) behind the page's own band door, and the thing Owner asked for first: pick a scale, hear it over music that suits it, change anything.

## The idea

A backing track is a song whose chords came from a scale. So it is opened, looped, counted in, edited, kept and undone like any song on this page, and nothing about it needed a page of its own.

| To | Press |
| --- | --- |
| Start | **Play over D Dorian**, wherever a scale can be on the neck: the Key strip, the Key list, Songs, Progressions, Practice. Or type `d dorian funk` in Find |
| Change the scale | The key in the top bar. For a song it turns the neck; for a track the band moves too |
| Change the music | **Style**, **Other chords** and **Each time round**, in a row over the chords. Keys Y, O and R |
| Change the players | **Band**, beside the neck. Who plays, how loud, which sound and part, the soloist, and how much room is left for you |
| Hear one of the app's songs both ways | **Played by**, at the foot of Band. Every song in the app crosses over, and can take any of the 59 styles |

The line under the chords says why they suit the scale, and how many real songs use them. The words by the Play button say what is happening now: which part this is, whose turn it is, or what changes next time round.

## Why it is laid out this way

- **One press to music.** Every backing track tool asks for a key, a scale and a style. The neck already knows two of them, and the style is the last one used.
- **Lists are wide and one level deep, and nothing in them moves.** Broad, shallow menus are faster and cause fewer errors than deep ones (Landauer & Nachbar 1985), and people who use a tool often go by where a thing is (Scarr et al., CommandMaps, 2012). The 59 styles are all on show, each always in its place.
- **A list stays open while you try things in it.** The band carries on, and each choice is heard at the next bar.
- **Speed and key move by themselves, a little at a time.** That is what practice tools for this get right, and mixing keys and speeds is better for what you remember later than going round the same way (Carter & Grahn 2016, clarinettists; small).
- **The soloist is off until asked for.** The track is for the player. When they do play, the neck lights their notes instead of the guitarist's, so a phrase can be seen as well as answered.

## What it shares with the rest of the page

- **What fits** (`changes.js`). A scale you chose stays on the neck whatever the chord is. The chord only adds the notes it needs, in green. Over A blues, A7 adds C♯, and the line says your C rubs against it. Over a mode, green is the mode’s own note wherever it falls, as on the Mode ruler.
- **Mode ruler and Circle of Fifths.** With a track open, a row or a new home moves the band there too. Without one, the ruler offers to start one.
- **Bars on a loop, One note, coming notes, sheets to print** work on a track as on a song.
- **Speed.** The metronome's own climb stands aside for *Each time round*.

## Files

`over.js` what a track is: chords for a scale, styles, moving, one bar changed, the app's songs carried across. Pure. `ensemble.js` the new band, answering every call `band.js` answers. `bands.js` which of the two is playing. `forms.js` songs in either band's words. `track.js`, `track.css` the row, the three lists, the Band panel, the shelf. In `stage.js` the hooks are single calls into `over`, `band` and `songs`.

`dev/ensemble/live/attach.mjs` gives the page's little server the sample library on the PC, and makes finished recordings. Without it the band plays the app's own recordings.

`tools/over.cjs` works the page as a player would and checks what is heard against what the page says. About 91,000 checks, most of them chords. `tools/scale.cjs` checks every scale in every style against what fits, then plays a track beside everything above.

## What it asks of the band's own files

- `transport.mjs`: tells the page what the guitarist and the soloist strike; starts on a bar of the written chart; sends the new key and speed with the message that they have changed.
- `modes.mjs`: a chord built on the scale's own note says so. Each chord is credited only with the note it holds: *G stands on the fourth* in D major, where it used to say the seventh. Phrygian dominant, Lydian dominant and Mixolydian ♭6 are only offered loops that sound the note no other scale would give, so D7 alone no longer stands for Phrygian dominant.

## Rough edges

- Nobody has played over it yet. The tests hear that there is sound, in time and in the right place, and nothing about whether it is good.
- *Each time round* works for tracks. The app's songs do not have it yet.
- With a soloist, a change of key can wait one more time round while their part is written, if the machine is slow.
- A beat or a riff written by hand in one of the app's songs does not cross over to the new band.
- The page's clock now runs at 48 kHz, because both bands' recordings do.
