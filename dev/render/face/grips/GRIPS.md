# Grips

One chart for a chord wherever the page shows one: the song's cards, the key's seven, a chord's page, the Library, lessons, the pictures under Where, and the ideas. It replaces two drawings that had drifted apart. 25 December 2026, on `claude/grips`, from `one-neck` 97a2038.

See every case at once: start `node dev/render/face/serve.mjs` and open `/dev/render/face/grips/lab.html`. `?day` is by day, `?g=60` is larger.

## The idea

**A grip is a piece of the neck, stood up.** It lies in a small window cut in the card, on the neck's own sheet. The strings have their own thickness, the frets and dots are where the neck has them, and the pieces are the neck's own clay: traced once by `trace.wgsl` with nothing round them, then kept as pictures.

**One finger, one piece.** A finger lying flat is one long piece of clay, as broad as a round one, with its number once at the thick end. Half the chords in the songs need one. A root, a home or a new note on it is a whole piece, as large as anywhere else: the long one ends under it. A plain chord tone is a ring cut into the ivory, or on a small chart a pinhole, so that the strings can be counted. Where it only covers a string that another finger stops higher up, or that stays quiet, it is bare. Each string lights in its own place along it. A finger that lies down in a change grows along the fret from where it stood.

Shapes set small inside the bar were tried and dropped: a diamond in a round end is cramped, and its number with it. So was a hair of card between a shape and the bar: in F, where a square and a diamond stand side by side, it left two scraps between them.

It was first a thin rod through whole pieces. That read as beads on a stick: several things for one finger, and only one of them numbered.

## The ink

The lines and letters follow [INK.md](../INK.md), drawn on a canvas because a row of cards is sixteen of them at once.

- **Lines are as fine as on the neck.** Strings from .25 to .53 mm for .75 to 2.4 in the instrument's own widths, frets .17, the nut 1.0. One edge of each stands on a whole pixel, so a hairline is a hairline and not a grey smear.
- **The neck goes on.** Strings run a little past the last fret and fade, and past the first one too when it is not the nut.
- **The fibres take ink unevenly.** `clay/take.webp` says how much is missing where, read from the slopes of the same sheet: 5% on the whole, up to a third on the highest ridge, a quarter less of all that by night.
- **By day type is pressed in.** Light is lost in the paper beside a letter and caught on the far lip of the hollow. **By night it is paint** standing on black card, with a little shade on its far side.
- **A string that sounds is a blur** between its two furthest places, wider the further it is from the finger. The page's rule holds: a ring and a letter glow in their own ink, black hardly at all, and the paper never.
- What is printed is put together once and kept until it changes. The first time a string sounds, the sheet without its strings and the small marks alone are made too, and kept for six seconds after the last sound. A pluck prints nothing. A chart draws only when `light()` brings a change: one that kept itself awake while a string rang went on for ever once it was taken off the page mid-chord, and after a few songs the neck was late to the next bar.

## Two cuts

A chart whose strings stand 44 pixels apart or more has the neck's clay. A smaller one has marks cut for its size, as type has had for five hundred years. That is every card, every small shape and most lessons.

**At rest** a small mark is one flat colour with a number on it: no shoulder, no shine, no shadow. It is a wafer of milk glass, not a millimetre thick, under enamel. The number is taller and bolder than on clay. The diamond is drawn a little larger, because diamonds look smaller than they are, with rounder corners to give its number room. A hair of card round each mark keeps the strings off it. The enamel is smooth: the paper's grain is the card's, not the mark's. By night its colours are those of the neck's clay at rest, so that a lamp has somewhere to go. By day the root is the neck's vermilion, darker, to carry a white number.

**Whole pixels.** `size()` makes the distance between two strings a whole number of pixels and stands the first one in the middle of one. Every gap is as wide as the next, and the same mark looks the same on every string.

**Lit**, it shows what it is made of. `tools/wafer.c.txt` traces the lamp through this very wafer. Through a colour the light comes from the middle and deepens towards the rim. By night ivory does the same. By day the plain ones are black, and black enamel keeps the light in, but for the number, which is a window, and the rim, where enamel always runs thin: Owner's lit rim and letter, with a little ember through the face. A bar has a cell for each string under its enamel. You see none of them until its string sounds; then that string's own disc lights, exactly like a mark that stands alone. The card catches only what leaves the wafer's own side.

**Why not smaller clay.** The clay was a photograph of something big. Each design was drawn at 18, 24 and 34 pixels a string and scored with a model of what an eye resolves from three feet (the contrast between any two numbers, through the eye's own filter). The hardest number to read, against clay on the same whole pixels: 2.9 to 3.6 times clearer by day, 1.4 to 1.5 by night. Pale flat chips with dark numbers did as well by night and only 1.6 to 2.4 by day (scored in the round before), because a pale mark on pale card has little to stand on. The four roles stay as far apart as they were. It is a model, and nobody has looked from three feet yet.

It goes back to the printed marks of 17 December, which Owner chose, and gives them a body and a lamp.

## What it says

Nothing on it needs a key of its own.

| Mark | Says |
| --- | --- |
| Number on a piece | The finger. Every note has one: `view-chords.js` always knew it |
| Shape and colour | As on the neck: diamond root, square home, round chord tone, green hexagon for what is new in this chord |
| Ring above the nut, in the shape of its note | An open string |
| Cross | Leave this string out |
| Number at the side | The fret of the first row, or of the capo |
| Letters and numbers below | What each string is of the chord. The root is R, as INK_CANON has it, because a 1 on this chart is a finger. A small blue square under R: it is home too |
| Dot on a long piece | A string that finger sounds |
| Ring round a finger | It is down already. Only on the chord that comes next |
| Light | This string is sounding, as loud as it is. The same numbers light the neck |

The next card also says it in words: *finger 1 stays*, *same shape*, *finger 3 slides back 1 fret*. The word finger is always there, for the same reason as R.

## How large

A finger number is the last writing to go. `fit()` takes the room there is and gives the distance between two strings.

1. On a card with width, the chart stands beside the name. On a narrow one it lies under it, and the numeral moves up beside the name to make room.
2. What stands under the strings goes when it would be smaller than .69 of the page's unit, which is about 15 pixels at 3440 wide.
3. A small shape to choose from has no writing at all, and is in the small cut. Its name stands under it.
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
| `clay/` | The pieces by day and by night, unlit and at four loudnesses, the long piece, the same notes as they lie in it, a square of the bare sheet, how its fibres take ink, and the lamps of the small marks |
| `tools/clay.cjs`, `tools/clay.py.txt` | Trace them again after a change to a glaze, the light or the paper, and cut them out |
| `tools/wafer.sh` | Trace the lamps of the small marks again after a change to their outlines, sizes or colours (`wafer-shapes.cjs`, `wafer.c.txt`, `lamps.py.txt`) |
| `grips.test.mjs` | 19,565 grips on eight set-ups: a finger on every note, never more than four, nothing off the chart. Then the words, and what stays for every pair of 48 chords |

## Left out on purpose

- **Closest**, a switch that picked one grip for each chord so that the hand travels least through a song. Tried on five songs. With enough taste to refuse bad grips, it nearly always chose the everyday one. A switch that changes nothing is clutter.
- **Notes under the strings.** The neck above already names them.

## Not known yet

- Nobody has looked at it on Owner's screen, or with a guitar.
- In a song a card lights only for the strings the band's guitarist really plays there. In some songs he holds the chord another way than the card shows it (*Angular ’90s Indie*), and in some he rests (*Late Lunch*), so the card stays dark. The two should agree one day; that is for whoever owns the band's guitar part.
- The long piece is not on the neck itself, where a barre is still several pieces.
- Some power chords in heavy songs are drawn as six-string open grips (G5 as 3 5 0 0 3 3). The chart shows what the Chord book gives.
