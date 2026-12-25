# A rhythm, drawn as the arm that plays it

25 December 2026. Owner chose the rail over the circle and the picking hand. This keeps the rail's one great strength, that everything sounding together stands in one line, and puts the picking hand back into it.

## Why an arm

A strummer's hand goes down and up at a steady rate, and the rhythm is only which of those swings touch the strings. The project's own measurements say so: in 48 recorded takes by six players the hand goes down on the beat and the *and*, and up on the sixteenths between, 97% of the time in rock and funk ([strum-anatomy.md](../../../project/research/strum-anatomy.md)). A row of dots shows only what is heard. Old faithful has two upstrokes in a row, and the thing to learn is the silent downstroke between them. On this picture it is simply there.

- **The line** is worked out from the written strokes by `hand.js`, for every strum in the app. Two strokes the same way need an odd number of passes between them, two opposite ones an even number. A swung upstroke comes late and the short swing after it is shallow.
- **It found a wrong stroke.** The syncopation example ended with an upstroke where a sixteenth-note hand is going down. The line kinked. It is a downstroke now.
- **The pick** moves as an arm does, fastest through the strings and still for an instant at each end. People keep time with a ball that bounces like that about as steadily as with a click, and far better than with a flash (Gan and others, *Scientific Reports* 2015. Iversen and others, *Cognition* 2015). It helps most when the thing seen moves the way the body does (Hove and Keller, 2010).
- **The strings are dark for as long as a stroke rings.** What is drawn is what is played: `rhythmPlan` gives both.
- **The green arrow** goes from a strong beat back to the stroke that got there first, on the words that are about it. `pushes` measures it by the level of the bar each place belongs to, after Longuet-Higgins and Lee.

## Four steps, less help each time

| Step | What is there |
| --- | --- |
| Hand | The swing alone, choked on every pass. Nothing written |
| Strokes | All of it |
| Memory | One round to look, three with the strokes gone and the guitar silent |
| Alone | Two rounds with the click, two with nothing, not even the pick |

A rhythm written only for drums gets a **Guitar** step instead of Hand: chop where the snare falls. *Catch it by ear* plays a bar nobody has seen, leaves you the next one, and shows both when asked.

## Yours, printed under it

Every round you play leaves a row of marks under the strings, up to six. A column that stands straight is steady time. A column beside its line is a habit.

- **The marks appear when the round is over**, not as you play, so that you listen while you play. The research is divided on whether help given during a movement makes people lean on it (Salmoni, Schmidt and Walter 1984 say yes; Fujii and others 2016 found otherwise for sound). For the eye, afterwards is the safer guess.
- **The delay is taken away first.** Nothing can tell a slow cable from a player who is always late. So the strokes are measured against each other. If everything is more than 140 ms out, it says so.
- **It says one useful thing**, in words, and offers the spot: two beats around that stroke, a fifth slower, with the numbers they have in the bar. No score is kept. Steady means about 18 ms from round to round, which is what the six recorded players managed.
- `strokes.js` hears a strum from what is new in the spectrum, after Böck and Widmer's SuperFlux. On made strings whose timing is known it finds 98 to 100% and dates them within about 1 ms of each other. On the app's recorded guitar it finds 43 to 48 of 48, and those recordings begin at slightly different points, so its timing there can't be judged. **It has never heard a real guitar through a real interface.**
- ↓ and ↑ on the keyboard work the same way, and so does a press on the paper while it plays.

## Files

`page.js` the page. `hand.js` the swing, pure. `mine.js` what is said about your strokes, pure. `cut.js` a spot to work on, and bars to catch by ear, pure. `strokes.js` the listener, pure, and its audio thread. `mini.js` the small picture. `all.js` every rhythm with a page. Astra's: `score.js`, `play.js`, `pulse.js`, `examples.js`, `clay.js`, and `rail.js` with `preview.js`, which the page no longer uses. `pick-day.png` and `pick-night.png` are traced by `tools/pick.c` in the study's own light.

`tools/record.cjs` records what reaches the speakers. `tools/plug.cjs` plugs a made guitar into the page's microphone, with one stroke always 35 ms early. The page said 35.

## Not settled

- Nobody has heard it. The recordings were looked at and measured, not listened to.
- Which way a stroke went can't be heard yet, only when.
- The pick is a picture in the right light, moved over the page. It casts a shadow on the paper and none on the clay.
- With loudspeakers and a microphone it will hear the click too. It says to wear headphones.
