# The band that learned from people

The musicians are the band's teachers, not its playlist. It has read 336 pieces for a whole band and knows about 3,100 short scenes from them: who strikes when, how long, how hard, and who stays out of whose way. From that it plays your chords, in your scale, at your tempo.

It needs a book that is made on your computer and never leaves it:

```
node dev/ensemble/written/learn.mjs
```

That fetches the scores if they aren't there, reads them, learns, and writes `G:/interval-band/people/band.bin`, about 27 MB with the known songs in it, in a few minutes. **Without the book the band plays note for note what it did before.** `?band=old` in the page's address does the same.

## Who decides what

| | Metal | Prog and jazz metal | The rest |
| --- | --- | --- | --- |
| Drums | A person's, all eight bars | The same | The same |
| Riff and bass | The band's own notes on a musician's rhythm | Its own rhythm too, with an answer and an ending | A musician's, moved onto your chords |
| Chords, pads, figures | A musician's, moved onto your chords | The same. Quiet sections are clean and always have a broken chord | The same |
| Which sections belong together | One piece, or people who play alike | The same | The same |

That split is Owner's, from the blind pairs of 25 December. `own` says how far it goes: 0 keeps the musicians' lines, 1 writes new notes, 2 writes new rhythms. **The rest is off** (`people` in `choices.mjs`): in an easy groove he chose the old band.

## When you change something

The people stay. A song remembers the chart they were chosen for (`chosen`), and another key, scale, tempo or chord is that performance moved: every hit where it was, and the same riff in the new scale. Another style, or “another way”, brings other people.

## When it comes round again

The riff and its sections stay, played by the same people. Every other kind of section takes turns: the music of the first time, then up to three others (`nextTime` in `song.mjs`). A drummer who has played the same bars before ends them another way (`fills.mjs`). While one section plays, the next is worked out (`foresee` in `transport.mjs`).

Two or three times in three minutes they do something together: a stop that leaves you the bar, bass and drums alone, or one line for everybody (`everybody` in `../surprise.mjs`).

## The three settings

| | What it does |
| --- | --- |
| Energy | Thinner, softer, hats closed. Or fuller, harder, hats open when the band is at its biggest. It never changes who plays the riff |
| Room for you | With some of it the band has a tune when the riff comes back, with little from the start |
| Changes | Few: every time round is the first one again. Many: every section that comes back is something else |

## What always holds

- Every note is in the scale you are practicing.
- A new chord arrives with its root in the bass.
- The chord that holds the scale's own note gets to say it: the C♯ of an A chord in E Dorian.
- Nobody holds a half step against somebody else for long.
- A choked strum stays choked, a slap line keeps its octaves, and swung sixteenths swing.
- A heavy riff is on both sides in every section.
- After you change a chord, only the bars it touches are different.
- A fifth upside down is the root, and stays it when the riff moves.
- A bar cut from four to seven keeps its backbeat where it was, and its pickup.

`dev/tests/people.mjs` checks these with a small made-up book, so no licensed music is in the repository. If the real book is on the computer, it checks that too.

## The files

| File | What it does |
| --- | --- |
| `live.mjs` | The door. `casting` says who plays a song, or nobody, and then the old band does. `performing` plays it two bars at a time |
| `pick.mjs` | Who a style learns from, and which scenes suit your chords, tempo and meter |
| `song.mjs` | What each section is for, and what comes back |
| `band.mjs` | One section for the whole band. Seats, riff, bass, chords, lines, and the last checks |
| `fit.mjs` | Moves a part from their chords onto yours |
| `taste.mjs`, `compose.mjs`, `judge.mjs` | What people play next, new phrases by that, and which phrase to keep |
| `grid.mjs`, `time.mjs`, `invent.mjs` | Rhythm as places in a bar, what people do at each place, and new rhythms over a real drummer |
| `match.mjs` | Which parts sound as if they were played together |
| `meter.mjs` | Seven, five and three out of music in four. Music that was written in seven goes first |
| `hands.mjs` | Strings and frets, palm mutes, touch, the pocket |
| `fills.mjs` | How a drummer leaves a section, and what is a fill |
| `guests.mjs` | Somebody a section can't do without: a broken chord for a quiet one, a ninth over a jazz metal riff |
| `faders.mjs` | How loud each player should be, worked out from what they play |
| `book.mjs` | The one file it is all kept in |

## Who still plays the old way

- Every style that isn't in `people.now` (`choices.mjs`). Funk, folk, country, motown and disco have no teachers at all: there was nobody good to learn from, or, for funk, the old band was the best thing Owner had heard.
- Styles marked exact, compound meters, idea pairs about chords and hands, easier loops in odd meters, locked parts, and a song with a tune you wrote.

## Its teachers

The reading is in `dev/ensemble/written`: `score.mjs` finds the beat and the bars, `read.mjs` who plays what, `lessons.mjs` cuts the scenes. Beats that people tapped along are corrected by what the drummer and the bassist play.

- **RWC Music Database** (AIST), CC BY-NC 4.0. For private use. No scene, score or number learned from it goes in the repository or on a public page.
- **Freedoom**, BSD 3-Clause.
- **Songs by known bands**, from the clean Lakh MIDI collection (CC BY 4.0), when the choice `bands` is on: 3,338 scenes from 1,205 songs (`dev/ensemble/written/songs.mjs`). Riff, bass, drums and chords only. Only styles whose riffs the band writes itself learn from them, and about one move in ten is the song's. They are in the book either way; with the choice off nobody looks at them, and every loop is note for note what it was.
