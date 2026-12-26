# The Circle of Fifths

Seven neighbours on the circle are the notes of a key, and home is one of them. Everything a player does with a scale is one of three moves of those two things.

| Move | What stays | What changes | Other names for it |
|---|---|---|---|
| The key | The shape | Home and the notes, together | Transposing |
| Only home | All seven notes | Which one is home | Relative keys and modes |
| Only the notes | Home | One note, by one fret, for each step | Parallel modes, brighter and darker |

Most circles show the first move alone and leave the other two to a table of names. Here the picture is the same for all three, so the difference between them can be seen.

## Files

- `ring.js` works out the music. No page needed. `node circle/ring.test.mjs` checks 84 keys and modes against a second reckoning, and plants ten mistakes to see that they are caught.
- `ring.js` also holds `doing(numeral, scale)`: what a chord of a song does, as home, away or tension. The chord cards under the neck use it.
- `glass.js` is the lens and its sound, brought from the original app (`dev/src/fretboard/circle.js`).
- `page.js` is the page. Three things can stand on the wheel: the notes, the chords, or the strings of the open instrument.
- `tools/circle.cjs` tests the page: every key and mode on every instrument, at four sizes and for a left hand; every place on the wheel pressed under every move; the glass dragged; the guessing; every song; and the sound.

## Decisions

- The glass always lies on home. It never means anything else.
- One colour, green, is the note that changed. An arrow on the neck starts at the fret it left.
- The chords carry the colours of what they do: sand for home, sage for away, slate for tension. The same three stand on the chord cards.
- Outside the key, chords wear the names a player would use (Em, not F♭m). Inside it they are spelled the way the key spells them.
- A key with more than six sharps or flats is respelled when the key is moved. Moving only home or only the notes never respells home.
- While a song with a borrowed scale is open, or the band plays, the circle opens in the side column instead and walks with the song.

## Not settled

- Nobody has played it with a guitar in hand yet, or judged the sound of the glass by ear.
- The glass is an effect of the page over the picture. In the traced picture it does not cast light into the paper, though it does cast a shadow.
- The strings view shows one tuning at a time. Two side by side would show why open tunings feel different.
