# Saturday 26 December

One branch holds everything: `one-neck`. The folder Owner carried here as a zip is inside it, apart from two fixes to older copies, at the foot of this page.

## Get it

```
cd C:\dev\Interval
git fetch origin one-neck
git worktree add C:\dev\one-neck one-neck
cd C:\dev\one-neck
```

If `C:\dev\one-neck` is there already: `cd C:\dev\one-neck`, then `git pull origin one-neck`.

## Prove the PC keeps up, once

```
node dev/ensemble/live/check.mjs
```

Five styles, played silently. The first sound of each can take 20 seconds to prepare, and all styles need 1.5 to 3 GB in `G:/interval-band`. If it says there is no decoded audio, run `node dev/ensemble/decode.mjs` once and try again.

## Open it

The page can no longer write over a shelf of songs it can’t read. If it says **Your saves can’t be read**, press it, keep the file, and stop there.

Close Interval, then double-click `dev\render\face\One neck.cmd`. Your songs are on the shelf. The page reads them and writes nothing back.

## In this order

| | Do | What it settles |
| --- | --- | --- |
| 1 | Press **Play over** and take D Dorian funk, A blues shuffle, E Phrygian prog metal, F Lydian symphonic prog, A harmonic minor classic metal. Four minutes each | Is the new band good to play over? Which player is too loud? The faders are in **Band**, and a double-click puts one back |
| 2 | Play the same app song both ways: **Band**, then **Played by** | Whether songs should move to the new band |
| 3 | Open **Library**, then **Pictures**: Four cadences, Borrowed chord and the Mode ruler. In the Mode ruler press **Darker** down to Dorian, play each one, then turn on **Guess first** | Whether the pictures teach, whether they read from your chair, and whether the page is calm |
| 4 | **Practice**, then *Old faithful*. Guitar plugged in, press **Listen to me**, and go through **Hand**, **Strokes**, **Memory** and **Alone**. Stop after six rounds of each and read what it says | Whether it hears your strokes through the interface, whether what it says is true, and whether the swinging pick helps your hand or only your eye |
| 5 | Open one of your songs, press **Lines** above its bars, then **Play** and **Listen to me**. Hold one string's line through the band for six rounds. Then **Bend it yourself**, and drag one note of the last chord | Whether it hears one guitar note under a band, whether what it says is true, and whether following one string changes how you see the chords |
| 6 | Open a song you know, press **Hard bars** above its bars, then **Hear it**, then **Play**. Press **Slower** and **Smaller** when it goes wrong, **Put it back** when it goes right, and end in **Alone**. Once with a clean song, once with something heavy | Whether the bars it picks are the hard ones, whether the guitar that shows the part is loud enough, whether you can read both hands at speed, and whether *Land, then breathe* helps |
| 7 | **Practice**, then *Where does it end?* No guitar for the first go: listen, sing the bass you want, and hear both endings. Then hold the note yourself with **I'll play it**. Try *What is in the chord?* after it | Whether both endings pull, which is for ears only, and whether finding a chord one note at a time teaches more than naming it |
| 8 | **Tools**, then **Circle of Fifths**. Drag the glass round, then the same with **Only home** and **Only the notes**. Then **Guess first**. Then **Chords** and **Walk the open song** | Whether the three moves feel like one idea, whether the glass sounds and moves right, and whether it makes the neck clearer or only the wheel |
| 9 | **Library**, then **Five boxes**. Put the missing box back on the neck without **Show me**. Then **Together**, then **Seven** and slide the two notes. Then **Walk them with the band** with the guitar, one box for four bars | Whether you see one neck and not five boxes afterwards. Whether four bars to a box is a good pace |
| 10 | Leave any idea open, close the window and start again. Then follow **Where next** three times | Whether it is good to land where you were. Whether the first suggestion leads somewhere you wanted to go |
| 11 | **Show**, then *Pentatonic alone* with one box, then **Your turn**, *From memory*. Turn on **Listen** and play. Then *Major and minor* with **Your turn** still on, and **Play with the gap** | Whether ink that waits for you is a better drill than being shown. Whether you hear which note is missing before you find it |
| 12 | **Library**, then **Theory map**. Start from a word you know and follow three links | Whether it beats typing the word in Find |
| 13 | Open `/ink.html` on the same address, then **Triads** under Show. Look at the lines close up, by day and by night | Whether the ink looks printed. Also: does the broken line between strings 3 and 2 help, and the arrows on it? A press on its **+1** takes it off |
| 14 | **Library**, then **One chord to the next**, G7 to C. Answer it, watch the lamp come up, then point at *B climbs a half step to C*. In any song press **H** and drag over frets 5 to 8; Esc gives the lamp back. Then close the page and double-click `dev\render\face\Time the light.cmd` | Whether the light helps or only looks good, above all by day. Whether your card holds 60. The key at the top right turns it off |
| 15 | Tune up, turn on **Listen**, play a scale slowly | Whether it hears the guitar through your interface |
| 16 | Five exercises in **Practice**, any five | Which stay |
| 17 | Watch the traced neck while a song plays | Whether it keeps up. The proper timing is ChatGPT’s job `measure-neck` |
| 18 | **Band**, then save a track as WAV | Finished recordings have never been made from this page with the real library |

Say what you hear in plain words. *Bass too loud in funk* is enough to work from.

## What nobody has checked

Any sound, by ear. The real sample library, which the cloud didn’t have: levels were balanced with stand-ins. A real guitar into Listen or the tuner. The RTX 4080. Owner’s own saves.

## If something is wrong

- **Port 41731 is taken.** Interval is still open in the tray.
- **The band is thin, or the wrong instruments.** The page didn’t find `G:/interval-sounds` and used the app’s own recordings. The black window says so.
- **Gaps in the sound.** Note the style. `node dev/ensemble/live/check.mjs funk 30` times that one alone.

## Two fixes that live elsewhere

From the zip, for copies this branch doesn’t hold. Neither is needed for the page above.

- `2 combined Jam build (lane f)/end-card.patch`, for `C:\dev\interval-lanes\f`. The old Jam page only, so skip it unless you go back to that page.
- `3 One Shape/one-shape.patch`, for `OneDrive\Desktop\Interval`. One line. A sentence with a sharp in it no longer breaks apart on a wide screen.
