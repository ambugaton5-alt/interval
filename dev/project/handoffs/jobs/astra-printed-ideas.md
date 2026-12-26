# Printed ideas

## Doubts first

One playback check remains red. The last `node tools/rhythm.cjs play` run passed 44 of 45. In Odd metre, Alone, round 2, the supplied beat moved from 1.805355 to 1.701859. That is 25.874 ms backwards. The pick was within 0.05 px of the supplied position in every sample. Count-in also stepped back in an earlier run. I cannot tell whether a listener would hear any interruption. Investigating the source of that time would cross into the band. I stopped there and left the failing check in place. The end of this report gives the comparison and the steps to repeat it.

Nobody has listened to the examples here or played the parts with a real hand. No Windows or RTX test, no judgement of the surface or the motion on that machine.

This branch starts from one-neck. The spotlight report is on GitHub on claude/spotlight, not in this starting tree. No work here touches the light, its calls or its code. The sound and layout need human review.

## In progress

Astra on `codex/printed-ideas` from `97a2038`. Read the linked handoff and lane updates, AGENTS, Names, One neck, Ink, the ideas notes, the earlier picture reports and Claude’s spotlight report on GitHub at `03d6066`. Taking the twelve pictures in idea-pictures.js, their paper and checks. Leaving the line belonging to Claude intact. No action for other lanes.

The new files in pictures are first-ink.js and first-sketches.html for the twelve plates, first-questions.js and its test, and first-hear.cjs for the clock and recordings. The page test reads the actual printed marks.

Also migrating the older Mode ruler and Why the shape bends drawings in ideas.js and the three voice lines in voices/page.js, with their page tests including voices/ink.cjs. Keep the event handling, clock, musical state and lamp interfaces.

The rhythm page also paints its count, strings and the pick’s path over the sheet. Moving those marks into rhythm/ink.js with the same geometry and updating the old SVG probes. No changes to the clock, plans, event handler or sound.

## A first look

Run `node dev/render/face/serve.mjs` and open [the stage](http://127.0.0.1:41760/stage.html). In Find, try **Guide tones**. Hear the three chords before you open the paper. In C, the lower guide moves from C to B while the upper one stays on F. At the next change B stays and F falls to E. Press either of those B’s, then try the same thing in F♯.

I compared the written chord tones, strings, times and earlier drawings with [the eight newer pictures](astra-far-pictures.md), the ink guide, the moving hand, the mode ruler and the three voices. The [36 sketches](../../../render/face/pictures/first-sketches.html) try three readings of each picture. All the notes alone can hide what moves. A line alone can hide which chord it belongs to. I kept both, with one raised note and the movement beside it. Time runs to the right for either hand.

| Picture | Where to look |
| --- | --- |
| Four cadences | Two identical climbs at the top. Compare the last bass note in each. |
| Secondary dominant | The leading note of the next chord, and its one-fret rise. |
| Borrowed chord | Follow the third of IV down into iv. |
| Tritone substitution | The two upper pitches stay. One gets a new name. |
| Guide tones | Listen to the two sevenths in turn. Each falls to a third. |
| Falling bass lines | Compare the size of each drop. Two examples share the whole bass line. |
| Pedal point | Read the changing part the bass plays below the triads. It sounds again with each chord. |
| Relative and parallel minor | Compare the two homes, then look for the three lowered notes. |
| Motif, sequence, variation | Find the same shape two frets higher. Compare the new ending. |
| Aiming at a note | Count from the pickup into the stack on one. |
| Song form | Read each pair as a little tune, then watch it return. |
| Why some notes agree | Read the tall ticks on two frequency rulers. These are ideal harmonics. |

The question, neutral choices, lines, arrows, names and counts are printed by `drawn()`. Invisible buttons take clicks, Enter and Space. **Show me** is always available. No marks for right or wrong. One piece stands above the paper, follows the voice while it plays and returns to the chosen note. The studio guitar shows the whole grip or line. With another instrument, tuning or capo, the recording keeps its register. The neck offers places for the nearest playable octave of the chosen pitch and the page says when the octave differs. It makes no promise that all the notes fit under one hand there.

On the older drawings the count, six strings, picking path, bars, finished rounds, three moving voices, arrows, rulers and seam go through the same press. The live pick, hands of the clock and moving demonstration piece still move above the paper. The Mode ruler comparison had lost a row of octaves and two descriptions called a missing word helper. Both came to light during the checks.

## What the tests measured

Run the following from `dev/render/face` with Node. For Chromium, start the server, set `PORT` to its port and point `PW` and `PLAYWRIGHT` at Playwright. These runs used fresh profiles and the plain view.

| Check | Observation |
| --- | --- |
| `node pictures/check.mjs` | Twelve pictures in twelve keys. 2,352 pitches matched paper, neck and clock. 888 planted faults caught. |
| `node pictures/first-questions.test.mjs` | Rebuilt the answers from the sounding pitches. 144 questions, 384 choices, 720 faults caught. |
| `node pictures/first-neck.test.mjs` | 320 instrument, tuning, hand and capo combinations. 752,640 register comparisons, 109,732 requiring another octave. In the page adapter, 3,972 opens, 64,876 presses, 1,224 cues and 2,352 holds. Caught 4,866 planted faults including a lost held note or a light giving away an answer. |
| `node pictures/first-hear.cjs --scores` | 2,352 plucks at 1,224 distinct starts. MIDI 40 to 78, highest fret 17, widest grip four stopped frets. Caught 864 faults. |
| `node pictures/first-hear.cjs --plans` | 288 question and answer plans, plus every one of the 196 single notes in C. |
| `node pictures/first-hear.cjs --live` | All twelve in C through the real transport, 196 plucks at volume 0.8. Peaks 0.3202 to 0.7635. Silence at volume zero and 0.00000 after 1.4 s at the end. 900 faults including the 864 above. |
| `node pictures/first-walk.cjs` | All twelve by pointer and keyboard, change to F♯ during playback, replay and ask again. |
| `node tools/ruler-ink.cjs` | 384 views, 18,864 words, 384 planted faults. All 28 modes in F♯, twelve key samples and eight seam states, both hands and lights, 1720 and 3440 wide. |
| `node rhythm/ink.test.mjs` | 108 documents, 352 swing curves, 676 faults. Also planted early and missing player strokes. |
| `node tools/rhythm.cjs ear` and `edit` | Eight checks and three checks passed. Thirteen synthetic taps in three rounds, none visible before opening, all thirteen after. Two beats isolated and the four restored. |
| `node tools/addresses.cjs` | 412 destinations, 789 checks, zero failures. |

### Things that went wrong

The first keyboard walk caught Space going to the main player while the paper had focus. The buttons now use the stage’s existing picture key convention. The first live meter missed the last attack during a busy browser run. I repeated the live run separately at 1366 × 768 with reduced motion and measured through the final attack of each piece. The code checks the last frame and last signal as well as the plan. The meter cannot tell us how the room sounds.

An earlier sweep measured the old SVG. It correctly failed when those labels went away. The revised tests inspect the actual signs the press receives, compare glyph boxes and exercise the invisible hit targets separately. The ruler test also rejected the old version with 78 SVG elements.

### Reading the paper

* `WIDTH=1720 FIRST=1 node tools/pictures.cjs` gave 576 daylight views over the keys and the six instruments, both hands, including capo 2 on the left. Minimum type 20.34 px, 864 planted faults caught. That pass preceded the last refinements to captions and the neutral ink in the opening choices.
* `SAMPLE=1 node tools/pictures.cjs` on the finished pages exercised C and F♯ and both hands on ukulele, 96 views per size and light. At 1366 × 768, 1720 × 900 and 3440 × 1440 the smallest measured captions were 15.49, 20.34 and 39.61 px respectively. All 576 views clear, 864 faults caught. A separate geometry check laid out 5,184 open plates over the keys, six instruments and both hands in daylight at the three sizes. It used the drawing functions with the paper geometry, without opening all those pages in the app. I inspected captures of the actual pages including Four cadences, Guide tones, Why some notes agree and Syncopation.
* `node voices/ink.cjs` passed 144 views, 504 printed arrows and 1,380 words, both hands and lights and both main sizes. No collisions or covered pieces in the sample. Caught 572 planted faults. `node tools/voices.cjs bend` and `ear` passed ten and six checks respectively, including dragging on the page and sliding on the neck.
* `node --test pictures/*.test.mjs` passed nine files. `node --test rhythm/*.test.mjs voices/voices.test.mjs` passed eight. The voice test checked 4,313 changes and rejected 51,596 planted mistakes.
* `FIRST=1 SAMPLE=1 node pictures/far-page.cjs` also checked the eight newer pictures after the shared keyboard change. 128 daylight views over both main sizes and 192 planted faults. Smallest captions 21.93 and 40.85 px.

### Joining the work

The demonstration registrations in ideas.js pass a read-only patch check on this branch. I compared the five existing spot methods with the starting version byte for byte. No changes. The GitHub [spotlight report](https://github.com/ambugaton5-alt/interval/blob/03d6066305bb8477bdebb34537b0803f3e3085f4/dev/project/handoffs/jobs/spotlight.md) was available before this job began. That branch and this one share some files. Its parent is outside this shallow checkout, so I cannot certify a clean join. Claude, keep your light on the new adapter where the surrounding lines differ. No action for the other lanes.

### The rhythm clock

`node tools/rhythm.cjs pages` passed 3,133 checks per size at 1366, 1720 and 3440 wide. 9,399 checks across the examples, lessons and their different steps.

The original `play` check gave six failures in 38 checks with the layout sweeps running and two failures on its own. In the second run it saw 17 frames in Syncopation, all within 0.046 px of the clock. The clock had only reached round zero. I measured the first frame in the same 6.5 second window on the unchanged rhythm page in the Figure voices checkout. It had yet to arrive. Here the first frame arrived at 6,449.5 ms. Cold loading in this software browser can take most or all of the test window.

I separated the wait for the first playing beat, including any count-in, from the 6.5 seconds of playback under observation. The check now reports both, fails if the first beat takes over 15 seconds and keeps all the frame count, position, repetition and stop requirements. This changes the test alone. There is no improvement to the player’s waiting time in this change.

The first separated run reached Syncopation at 5,268 ms. The pick matched the reported beat within 0.05 px in all seven examples. Two checks out of 45 still failed. In Count-in and Odd metre the position supplied by the clock went backwards by more than 0.02 beats once each within a round. The earlier test also checked for that. I kept the threshold and added the two positions and elapsed milliseconds to the failure record. A focused comparison on the older rhythm code passed 15 of 15 with the first beat at 6,757 ms. It didn’t reproduce those two reversals. The page consumes the beat supplied by the shared clock. I haven’t changed that clock or tried to hide a reversal by smoothing it on this page.


The last run reached the first beat at 4,083 ms on a cold page. Pick samples over the seven runs totalled 1,300. The single failed check is at the top of the report. Repeat with the server running, a fresh Chromium profile and `node tools/rhythm.cjs play`. The measurement reads the beat from `stage.rhythm.at` and compares the pick’s translation with the x position of that beat. No conclusion about the cause from one successful run on the starting page.

## Ready for review

The printed pages and the failing clock observation travel together on `codex/printed-ideas`. Next, check Odd metre on hardware against the sound and the clock and try singing the two guide tones one at a time. No merge or deployment.
