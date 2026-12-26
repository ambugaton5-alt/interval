# Grips

One chart for a chord wherever the page shows one: the song's cards, the key's seven, a chord's page, the Library, lessons, the pictures under Where, and the ideas. It replaces two drawings that had drifted apart. 25 December 2026, on `claude/grips`, from `one-neck` 97a2038.

See every case at once: start `node dev/render/face/serve.mjs` and open `/dev/render/face/grips/lab.html`. `?day` is by day, `?g=60` is larger.

## The idea

**A grip is a piece of the neck, stood up.** It lies in a small window cut in the card, on the neck's own sheet. The strings have their own thickness, the frets and dots are where the neck has them, and the fingers are printed in the neck's own inks.

**One finger, one piece.** A finger lying flat is one long mark, as broad as a round one, with its number once at the thick end. Half the chords in the songs need one. A root, a home or a new note on it is a whole piece, as large as anywhere else: the long one ends under it. A plain chord tone is a pinhole, so that the strings can be counted. Where it only covers a string that another finger stops higher up, or that stays quiet, it is bare. Each string lights in its own place along it. A finger that lies down in a change grows along the fret from where it stood.

Shapes set small inside the bar were tried and dropped: a diamond in a round end is cramped, and its number with it. So was a hair of card between a shape and the bar: in F, where a square and a diamond stand side by side, it left two scraps between them.

It was first a thin rod through whole pieces. That read as beads on a stick: several things for one finger, and only one of them numbered.

## The ink

The lines and letters follow [INK.md](../INK.md), drawn on a canvas because a row of cards is sixteen of them at once.

- **The strings are in proportion.** A set of tens runs from .010 to .046 of an inch, 4.6 to 1. The app's own table of gauges steps from .75 to 2.4, about 3.2 to 1, *so that the high ones stay visible and the low ones never turn into bars*. The large neck draws them squeezed once more, to about 2.1 to 1, and the charts did the same. Now the charts keep the table's steps whole (the neck does not yet): .25 mm for the thinnest, .81 for the thickest. A string stands in the middle of its pixel, so that a hair more shows on both sides. Frets are .17, the nut 1.45.
- **The neck goes on.** Strings run a little past the last fret and fade, and past the first one too when it is not the nut.
- **It is worked out pixel by pixel** (`press()`), from the very sheet you see it on. The film is thinner on every ridge. Its edge strays about a hundredth of a millimetre along the fibres, as measured for the neck. It follows the tooth of the card, so the light over the desk finds its slopes. **A broad solid takes ink well along its edge and poorly in its middle**, where ridges come through as grains of paper; printers call it salt. Only the nut is broad enough. Ten times as much of all this looks like crayon: it was tried.
- **By day the paper beside a stroke is darker**, because light that enters there is lost under the ink: the amounts INK.md measured for the neck, on every chart however small. A large one also catches some light on the far lip. **By night it is paint** standing on black card.
- **A string that sounds** is seen where it spends its time: most at its two edges, where it turns, least between them. It swings wider the further it is from the finger, a thick one wider than a thin one, and rests sooner than its note. The page's rule holds: a ring and a letter glow in their own ink, black hardly at all. The paper has no light of its own; it shows only what a lit mark throws on it.
- What is printed is put together once and kept until it changes. The first time a string sounds, the sheet without its strings and the small marks alone are made too, and kept for six seconds after the last sound. A pluck prints nothing. A chart draws only when `light()` brings a change: one that kept itself awake while a string rang went on for ever once it was taken off the page mid-chord, and after a few songs the neck was late to the next bar.

## The mark

One mark at every size, since Owner picked the cards out of five sheets on 25 December: *"definitely the best of them"*. The neck keeps its clay. The same night he asked for simple ink markers that match the fretboard's ink, not raised objects, with the face as the source of light. The clay pieces are still here for comparison (`cut: 'clay'`).

**At rest** it is flat ink: the neck's own black, orange, blue and green (`tone()` in `board.js`), laid by the same press as the strings and the nut, with an edge that strays along the fibres and a film that is thinner on their ridges. A broad solid gets a little more ink than the nut, or its specks would eat the number. The number is bare paper, left out of the plate: dark by night, pale by day. No edge, no shine, no shadow. The diamond is drawn a little larger, because diamonds look smaller than they are. A hair of paper round each mark keeps the strings off it. Nothing is lifted when the hand moves: a mark walks over the sheet, as ink does everywhere on the neck.

**A bar** is one finger. A root, a home or a new note on it is as large as anywhere else and touches it: a gap left two scraps in F, where a square and a diamond stand side by side. Every plain note has a pinhole, so that the strings can be counted.

**Lit**, the ink gives off light, and the face of the mark is the lamp. INK.md, *Whose light*, is the law here: each ink glows in its own colour, black glows as anything black does that is hot, and a mark is dimmest at its rim, where light has to come up through more ink. A bar glows only over the string that sounds. Ink turned low is redder than ink turned up, by the neck's own rule (`show.wgsl`), so a note goes out through amber. The light follows the sound within 7 ms and goes out over about 40, so that nothing blinks.

Every ink glows equally strongly, 14 times as bright as white card in the room by night and 12 times by day. The rest follows:

- *The face.* A screen stops at white. Above .62 a colour is held back, partly as a whole and partly light by light, as film does it. The fibres show through as they do in the ink.
- *The paper* (`pool.js`). The film lies on fibres and more of them stand up beside it, so the light reaches them, close by. How much, and from which side, is a sum over the whole face. A fibre that faces the ink takes more, one that leans away takes less. The paper and the ink show their own colour times the light on them: a pale string beside a lit mark shines, a black one stays black.
- *The halo by night* is what a lamp scatters in your eye, by the CIE's general glare equation (146:2002), and only for the light the screen can't show, because the rest scatters by itself. It is worked out for a card seen from 36 inches, and a larger chart gets less of it.
- *By day the number turns.* Beside a face that shines, paper looks dark. So a number that is pale at rest is black on a lit mark. It turns where both are equally clear, at under two hundredths of full loudness.

As measured on the page by `tools/cards.cjs`, which holds it to 3: a number keeps at least 6.2 to 1 by night and 4.4 by day, at rest and lit, and the least of both is the root at rest. A note at a sixth of full loudness stands 16 to 27 from rest (ΔE, over the mark at card size) by night and 27 to 49 by day.

**One place where this goes further than INK.md.** There the light in the paper is gone .1 mm from the ink, and by day it is kept low so that a printed note stays dark. Here Owner asked for bright, for light on the paper, and for the face as its source. So the paper is lit over about two millimetres, as if the glowing film lay .8 mm above it (`HIGH`), and by day the face goes all the way to bright. That reach, the strength, the slope of the fibres and how loudness becomes strength are chosen, not measured. Left out: light on the bare paper of a number, and from one mark to the next.

Two tries before this are in the history: a wafer of milk glass lying on the card, which looked dead, and one that stood off it with its lamp behind, which looked like a sign (eeffbe1).

**Whole pixels.** `size()` makes the distance between two strings a whole number of pixels and stands the first one in the middle of one, so every gap is as wide as the next and a mark looks the same on every string.

**Why not smaller clay.** Each design was scored with a model of what an eye resolves from three feet, at 18, 24 and 34 pixels a string. The hardest number to read: 2.0 to 2.5 times clearer than shrunken clay by day, 1.5 to 1.7 by night, at rest. With the brighter enamel of the afternoon it was 2.9 to 3.6 by day: bare paper is a duller white than paint. It is a model, and nobody has looked from three feet yet.

## It is played

- **A chord or an arpeggio: the touch decides** (`touch.js`, which knows no page and is tested by `tools/touch.test.mjs`).

  | Touch | Sounds |
  | --- | --- |
  | Press the paper | The chord, in one stroke. In the 40 parts in 100 nearest the thin strings, an upstroke |
  | Press a finger, a ring or a letter, or the outermost string | That note alone |
  | Hold | One note after another, up and back, in the page's tempo (halved or doubled to between .19 and .38 s), until you let go. From the note that was pressed. After a chord: over silence, so that each is heard and seen by itself |
  | Run across | Your own hand: each string as it is passed, louder when faster. Slowly an arpeggio, fast a strum. Back again, and they sound again |
  | Press beside the strings | Nothing yet. A run from there is clean. Let go, and it is the chord |
  | Arrows, Enter, Shift and Enter | String to string, the chord, an upstroke. Enter kept down is a hold |

  The place decides what sounds first, never a wait: people rest about 130 ms before they drag, so a press can't be told from a slow run in time. A stroke is as six players make it (`strum-anatomy.md`): 7 ms from string to string, loudest in the middle, an upstroke 1.7 dB softer, and no two alike. Strings the chord does not have are laid quiet. An arpeggio is asked for .12 s ahead on the clock of the sound, and what has not sounded when you let go is taken back. A finger on glass that scrolls is not heard.
- **Every chart is played, not only the large one.** A card, a shape to choose, a chord in the Library or a lesson keeps its plain press. Hold it or run across it, and you hear it without choosing it or leaving your place in the song. While the band plays they leave it to the band. The chart you touched is the one that lights.
- **A chart sounds as it is drawn.** Until 25 December each of the *Ways to hold it* played the everyday one.
- **A change under your own hand.** *Change it to* walks the fingers there. The slide under it takes them back and forth, and they stay wherever you leave them (`move()`).
- **Hide the fingers.** Press where each one goes. You hear the place you pressed, right or not, and a finger that belongs there comes down. The neck clears too (`yours: 'all'`), and so do the small shapes, or they would give it away. Nothing is counted.
- **Light.** A note lights when that very pitch is heard anywhere on the neck. In 82 songs with a guitar in the band that lights two notes or more for 88 chord changes in a hundred. Its own string and fret alone gave 64. Where the guitarist rests, the card stays dark.

What it rests on: a familiar chart leads straight to the hand, upright and not turned (Crump, Logan and Kimbrough 2012); moving pictures help most with movements (Höffler and Leutner 2007), more so at one's own pace (Rey and others 2019); recalling a movement beats being shown it again (Tempel and Frings 2019, finger sequences, not chords).

## How it moves

A finger comes off the strings, is carried over with the least jerk (the curve a reaching hand follows), and comes down. All of them land together and give a little as they touch. One that slides never leaves its string, one that stays never moves. A longer way takes longer: 440 to 780 ms. The neck goes by underneath: frets, dots and nut move, the strings stand still, and the writing changes over when the old is gone. A finger that hides lifts off, one that is put back comes down, one that is pressed gives. With reduced motion everything is simply there.

## What it says

Nothing on it needs a key of its own.

| Mark | Says |
| --- | --- |
| Number on a piece | The finger. Every note has one: `view-chords.js` always knew it |
| Shape and colour | As on the neck: diamond root, square home, round chord tone, green hexagon for what is new in this chord |
| Ring above the nut, in the shape of its note | An open string |
| Cross | Leave this string out |
| Number at the side | The fret of the first row, or of the capo |
| Letters and numbers below | What each string is of the chord. The root is R, as INK_CANON has it, because a 1 on this chart is a finger. A blue line under R: it is home too |
| Dot on a long piece | A string that finger sounds |
| Ring round a finger | It is down already. Only on the chord that comes next |
| Light | This string is sounding, as loud as it is. The same numbers light the neck |

The next card also says it in words: *finger 1 stays*, *same shape*, *finger 3 slides back 1 fret*. The word finger is always there, for the same reason as R.

## How large

A finger number is the last writing to go. `fit()` takes the room there is and gives the distance between two strings.

1. On a card with width, the chart stands beside the name. On a narrow one it lies under it, and the numeral moves up beside the name to make room.
2. What stands under the strings goes when it would be smaller than .69 of the page's unit, which is about 15 pixels at 3440 wide.
3. A small shape to choose from has no writing at all. Its name stands under it.
4. Where the finger numbers would be too small to read, a card shows only the shape. Where even that would be small, the cards go without grips until **Grips** is pressed.

## A chord's page

One grip large, with what the hand does beside it. The others are small. **Change it to** lists what each note does and what each finger does. Press one and the fingers walk there: what stays doesn't move, what slides stays low, the rest lift and land together. The neck shows the very same grip. `nearest()` picks it: moving the hand costs most, then lifting fingers, then a grip that is hard to hold. It keeps about as many strings as the chord it comes from, and only notes the first chord did not have are green.

## Files

| File | Does |
| --- | --- |
| `hand.js` | Facts and words about a hand: its fingers, what changes, what to say. Pure |
| `chart.js` | Draws one chart, lights it, walks it to another |
| `page.js` | What `stage.js` asks for: which grip, what is new in it, how large, what is sounding |
| `grips.css` | The window, and how charts stand on cards and on a chord's page |
| `touch.js` | What a touch on a chart means, and how a stroke is spread |
| `pool.js` | What a lit mark throws on the paper and the ink beside it |
| `clay/` | The pieces by day and by night, unlit and at four loudnesses, the long piece, the same notes as they lie in it, a square of the bare sheet, how its fibres take ink, and the glow of the marks |
| `tools/grips-clay.cjs`, `tools/grips-clay.py.txt` | Trace them again after a change to a glaze, the light or the paper, and cut them out |
| `tools/mark-shapes.sh` | Work out the glow of the marks again after a change to their outlines, sizes or inks (`mark-shapes.cjs`, `lamps.py.txt`) |
| `grips.test.mjs` | 19,565 grips on eight set-ups: a finger on every note, never more than four, nothing off the chart. Then the words, and what stays for every pair of 48 chords |

## Left out on purpose

- **Closest**, a switch that picked one grip for each chord so that the hand travels least through a song. Tried on five songs. With enough taste to refuse bad grips, it nearly always chose the everyday one. A switch that changes nothing is clutter.
- **Notes under the strings.** The neck above already names them.

## Not known yet

- Nobody has looked at it on Owner's screen, or with a guitar.
- Where the guitarist holds a chord another way than the card, the card shows the notes and not his hand. The two should agree one day; that is for whoever owns the band's guitar part.
- The long piece is not on the neck itself, where a barre is still several pieces.
- Some power chords in heavy songs are drawn as six-string open grips (G5 as 3 5 0 0 3 3). The chart shows what the Chord book gives.
