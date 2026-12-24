# The room: three places, two bars, one side panel

22 December 2026. Owner approved this design on condition that Interval stays “highly effective and efficient as an
extremely elevated, visually refined reference and tool repository”. It runs beside the classic layout until Owner has
tried it with a guitar. The default is unchanged.

## Turning it on

Settings › Display › Layout, or `?layout=room` and `?layout=classic`. The choice is kept in `interval.layout`.
A phone and a narrow window have the same room in one column.

## What is where

| Part | Holds |
|---|---|
| Top bar | Play, Practice, Library · song name, its ⋯ menu, key and instrument · Tools, Find, Settings |
| ⋯ | Pin this page · copy a link, save as a picture, print · Focus mode (Neck view) · Settings (phone) |
| Stage | Jam (Song) or the Fretboard (Neck). Both stay alive while pages change |
| Side panel | One thing at a time: Write, Band, Find, Settings, Key, Tuner, Pulse, Tools, Home, a reading, a chord, a term |
| Bottom bar | Play, tempo, metre, Loop with Count-in · Song/Neck and the neck’s controls · Write, Band, Listen |

Practice and the Library’s lists take the whole width. In Practice the bottom Play key presses the study’s own main key.

## Three forms

`data-room` on the shell says which one is on. `room.desk` is true only for the first.

| Form | When | Frame |
|---|---|---|
| `desk` | 1100 px and wider | Two bars, the stage, a side panel |
| `hand` | Anything narrower | Song and key; one row of tabs (Song, Neck, Boxes, Chords); the stage or a page; Play; five words |
| `side` | A phone on its side | The five words down the left; tabs and song on one line; six strings and the chords above Play |

In the hand a page or window takes the stage’s place, never the song’s or Play’s. Write opens under the neck.
Only a desk hands the neck’s controls to the bottom bar. In the hand they stay on the stage: under the chords in Song,
under the neck in Neck and Boxes. A control that leaves one form must be somewhere in the others; `room.cjs` checks this.
Sideways, the strings share the height that is left, from 22 px apart.

In Song view the chords stand under the neck in every form, so the neck starts in the same place for every song.
The approved sketch had them above it. `chartBelow()` in `08-jam-boot.js` and the grid rows in `70-iv-room.css` hold
that choice.

## Rules

1. The bars and the song name never move. `dev/tests/room.cjs` measures them on every page.
2. The panel never covers the neck or the bottom bar. A second window replaces the first. Escape closes it.
3. One name, one home. Neck, Boxes and Chords are views of the neck. Intervals, Circle of Fifths and Mode ruler are Tools.
4. Looking something up never changes the song or stops the band.
5. Red, blue and green mean something musical. Interface keys are ink, paper or plain text.
6. Everything starts on one left edge (`--places-edge`, 32 px). Spacing is 8, 16 or 32.
7. Space presses the Play key you can see. `/` finds, K is key, T tunes, M is the metronome.

## Code

- `dev/src/page/module/04c-room.js`: `ivRoomWanted()` and `ivRoom()`. `room.view(address)` decides what a page shows and
  where. `room.dock(dialog)` puts a window in the panel; it returns false outside the room, so callers open their own.
  `room.setNeck()` takes a view’s neck controls for the bottom bar. `room.setStudy()` does the same for Practice.
- `04-shell-chrome.js`: `syncRoom()` moves the live places in and out. `arrange()` shows an address.
- `dev/src/page/blocks/70-iv-room.css` becomes `room.css`, fetched only when the room is chosen.
- `studio.js` (the section and amp editors) loads after the first screen, like `studio.css`. It left `index.html` to pay
  for the room under the Jam size cap.

## Known limits

- The “loaded” message covers the chords at the bottom of a phone for a few seconds.
- Chrome stops drawing after about four Interval pages in one test browser, in either layout. `room.cjs` opens one
  browser for each page.
