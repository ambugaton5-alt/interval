# One Shape

A neck you take hold of. You choose what to **hold** (chord, triad, seventh, pentatonic, scale) and what to **keep** the same while it moves. A study for Owner to judge, 23 Dec 2026. Nothing in the app uses it yet.

| Keep | What you do | What it replaces in your head |
| --- | --- | --- |
| Shape | Drag it anywhere. It bends only where it crosses onto the two thinnest strings. | Movable chords, and the G to B exception |
| Notes | Slide along the neck to the same notes elsewhere. | CAGED, inversions, the five boxes |
| Key | Slide through the key. Notes that bend to stay in it turn green. | Harmonized scales, seven three-note-a-string patterns, relative modes |
| Hand | Change chord and stay put. Rings mark what stayed, ink marks what moved. | Voice leading, positions, chord tones inside a scale |
| All but one | Pull one note a fret. | Altered chords, parallel modes, Pat Martino's one-note changes |

**Straighten** slides the two thinnest strings over by a fret, so no shape bends at all. **Cover** leaves only the roots. **Loop** plays the same bars under whichever Keep is on. **Questions** opens eight starting points.

Open `index.html` from any small web server (`node dev/render/face/serve.mjs` shows the pattern). Opened as a plain file it works, with a made-up string sound.

## Exercises

Fourteen exercises on the same neck, each about one true thing, with a bass and a small kit behind them. Every one has four turns: **Hear it** asks a question while the music goes round, then answers it. **Play it** gives you every second round, at a speed for hands. **Twist it** changes one thing. **Keep it** hands you the bars to change, saves them, and copies them as plain text for a teacher or a student.

Three ways through: **The whole neck** (one flat finger to a chord with six exits), **Solos** (one string to playing the changes), **Rhythm** (two-note blues to falling lines). **Teaching** asks one question per Keep about whatever chord is on the neck, and plans half an hour.

While Play it is going, tapping a bar loops that change with the next. Nothing is scored, timed or locked.

What the research supports: asking before telling and answering soon after, working on the one hard change, going slower for hands than for ears, and moving from a shape you can hold to notes you choose. What it does not: that this order is the best one, or that any of these exercises works. No study tested them, and no guitarist has yet played them.

| Here | In the app's Practice now |
| --- | --- |
| One fret, two moods | Major to minor |
| A blues on two fingers | Quick change |
| The hand that stays, Strangers next door | Five frets |
| One string, one drone | Parallel modes |

The app's One note (hold one note while the chords change) has no twin here yet, and stays.

## Files

`theory.js` the music, no drawing. `scene.js` what is on the neck, as plain data. `words.js` the captions. `sound.js` the guitar, bass and kit. `exercises.js` the exercises and paths, as plain data. `guide.js` the player that runs them. `one-shape.js` and `one-shape.css` the page and its flat drawing.

`OneShape.mount(element, { sound: 'sound/', start: 0, tuning, frets })` returns `{ state, scene, load(state), set(what, value), play(), on: { change }, destroy() }`. `state` is plain data, so it can be saved, linked or handed from teacher to student. `lefty` is not built.

Checks: `node --test theory.test.mjs exercises.test.mjs` works out every grip twice and tests every claim the words make about the guitar. `node page.check.cjs hands`, `guided`, `edges`, `loops`, `face`, `walk` work the page.

## Joining the photorealistic neck

`neck.scene` is already in the form `dev/render/face/SCENE.md` asks for. `page.check.cjs face` puts 48 scenes through that neck's real `layout()`, and one from each starting point through `plate()`. That proves the data fits. It has not been seen traced: this PC's graphics card is lost to browsers until a restart.

1. **Show it.** On every `change`, call `face.set(state, neck.scene)`. Moves land place by place, which suits a neck that traces again only what changed.
2. **Hold it.** Replace this page's own geometry (`at`, `near`, `x`, `y` in `one-shape.js`) with `face.pick` and `face.where`. The music and the drag rules stay.
3. **Let pieces travel.** Each note carries an `id`, and `from` when it came from somewhere. The neck needs a lift, a slide and a landing that use them.
4. **Straighten.** Each string carries `shift`, 0 or 1 fret. The paper under the two thinnest strings has to slide. This is the one new thing the neck must learn to draw.
5. **Keep the flat drawing** for phones and browsers without WebGPU, which that neck requires.

Steps 1 and 2 belong here. Steps 3 and 4 belong to the lane working in `dev/render/lab`, once its ink and glaze settle. Then this becomes the Harmony view in `view-*.js` form.

## Joining Interval, and what goes

Read from `C:/dev/Interval` on 23 Dec: `06-fretboard-place.js`, `fb-state.js`, `fb-svg-layers.js`. Nothing goes until its row is true, Owner has said yes, and its old address opens the matching setting here. Lessons link to these addresses, so none may break.

| In the app now | Here | Before it can go |
| --- | --- | --- |
| Harmony, Mode ruler | Key + Scale (same notes), All but one + Scale (same root) | The other scale families |
| Chords, Common tones | Hand + Triad | Any two chords, not only chords in one key |
| Chords, Guide tones | Hand + Seventh | A 3rd-and-7th-only shape |
| 3-per-string chunks, How it's built | Key + Scale, Straighten | Ready to judge |
| Formula ribbon | The ruler | Ready to judge |
| Triads in this box, The scale behind it | Hand + Scale | Triads on a chosen string set, inside the box |
| Practice: Five frets, Parallel modes | Hand + Loop, All but one + Loop | The routine's steps and saved place |
| Boxes | Notes + Scale | Fingers, all boxes at once. May stay as a view of this |

**Stays, and links here:** the whole-neck note map, Every interval and the two-note measure, the Circle of Fifths, the Chord book, Compare chords, One string. Each does something this does not.

**Order.** Owner's verdict on the idea. Then other tunings and instruments, left hand, and the missing pieces above. Then Harmony, since it gains most. Then the overlays. Jam last: the band can drive Hand, so the neck follows the chart.

## Not known yet

No guitarist has used it. I have not heard it; the notes were measured in tune within 3 cents and the strum's level was checked. The engine takes any tuning, but the choices of grip were only checked on standard guitar.

## Credits

Guitar: Meta Open Sound steel-string guitar, Meta Platforms, CC0 ([source](https://github.com/facebookincubator/Meta-open-sound)), cut from the app's own copy. Bass: Karoryfer Killer Bass. Kit: Virtuosity Drums, Versilian Studios and Karoryfer. Both CC0, cut from the app's own copies. Fonts: see `fonts/LICENSES.txt`.
