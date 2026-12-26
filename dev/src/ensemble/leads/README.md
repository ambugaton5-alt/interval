# The soloist who has listened to people

It thinks in stretches of one to eight bars. The rhythm, the silences and the way an idea comes back are a real player's. The notes are its own, for the chords under it.

It needs a book made on your computer. `node dev/ensemble/written/learn.mjs` makes the band's book and then this one, or `node dev/ensemble/solos/learn.mjs` makes this one alone: about 12 MB, about five minutes. Without it the older soloist plays, note for note as before.

| File | What it does |
| --- | --- |
| `player.mjs` | The soloist: which stretch comes next, what comes back with another ending, how busy, how much silence |
| `pick.mjs` | Whom a style has listened to, and what one stretch is like |
| `fit.mjs` | Finds the notes. A figure that repeated in their solo repeats in this one |
| `reply.mjs` | The partner: how real players went on after a phrase like yours |
| `book.mjs` | The one file it is kept in |

How the solos are read, cut and learned from: [`dev/ensemble/solos`](../../../ensemble/solos/README.md).

## What always holds

- Every note is in the scale you are practicing, when the band stays in it.
- **Nothing from a known song comes back as it was.** Its rhythm and shape are used, the notes are written new, and a line that follows theirs too long is thrown away. Typically three notes in a row go the same way.
- A run may end on the next downbeat. Then somebody has to arrive there.
- Each seed's soloist grew up on other players: a third of them.
- One note more than ten times in a row isn't chosen.

## Switches

In `choices.mjs`: `leads` (off: the older soloist) and `own` (off: the players' notes moved to your chords, and no known songs at all).
