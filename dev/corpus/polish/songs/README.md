# Songs to play · research and choices · 13 December 2026

Public-domain songs for the instrument paths. Each one is chosen because learners already want to play it, and because it holds one idea the player can hear for themselves, not only read about.

## What learners say they want

- **Fender's research** (as reported by Fender and the press around its 2018 and later studies): about 61% of guitar players want songs they can play alone or with friends. Among beginners who quit, about a third said their skills weren't growing fast enough, and nearly half cited time. The often-quoted "90% quit in a year" figure could not be traced to a primary source, so it is not used.
- **Teachers' first-song lists** (JustinGuitar's beginner songbook, Fender's easy folk songs, Guitar Lobby, This Is Classical Guitar, Guitar Noise) keep returning to the same public-domain songs: The House of the Rising Sun as a first fingerpicking song, Greensleeves as a first melody, plus Will the Circle Be Unbroken, Amazing Grace, Down in the Valley, Wayfaring Stranger, Scarborough Fair, Shenandoah, Red River Valley and Wildwood Flower.
- Reddit threads could not be reached from here, so forum sentiment is second-hand only, through those lists.

## Rights

- **Greensleeves:** an anonymous English tune of the 16th century. Public domain.
- **The House of the Rising Sun:** a traditional song, first recorded in 1933. The 1964 arrangement is a protected work, so the lessons use only the traditional chord sequence, a generic arpeggio, and one well-known opening line of the words in a caption. There is no transcription of any recording and no full lyric.
- **Not public domain, so not used:** You Are My Sunshine (1939) and Freight Train (Elizabeth Cotten).

## What each song is for

| Lesson | After | Song | The thing to hear |
| --- | --- | --- | --- |
| B08S | B08 (major to minor by one fret) | Greensleeves, A minor, 3/4 | The tune plays G over Em and G♯ around E: the melody makes B08's one-fret move. G♯ is the leading note into A. |
| B09S | B09F (fingerpicking) | The House of the Rising Sun, A minor, 6/8 | String 1 plays two notes in sixteen bars. String 3 carries a G / G♯ line, the Greensleeves move again. D brings F♯ and Fmaj7 brings F in the next bar: borrowed notes give the song its colour. |

## Making the figures

`gen-examples.mjs` writes `dev/corpus/src/examples/b08s-greensleeves.md` and `b09s-sun.md`. Pitches are computed from string and fret. Timing is computed from beats and each variation's tempo. Every grip was checked with `node dev/corpus/cli.mjs voicing standard <grip>`, and lint checks every event's MIDI against its contact.

## Next candidates

- **Ukulele path:** a first song in C, F, G and Am (for example Down in the Valley or Red River Valley), and Greensleeves in A minor on ukulele.
- **Guitar, later:** Wayfaring Stranger (Em, B7, after B13S), Scarborough Fair (Dorian, near N17), and Will the Circle Be Unbroken (G, C, D) as a band song.
- **Bass and banjo:** House of the Rising Sun's roots as a first bass line; a banjo arrangement of Will the Circle.
