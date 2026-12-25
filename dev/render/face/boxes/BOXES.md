# Five boxes

A pentatonic box has two notes on every string, so it has two sides. The far side of one box is the near side of the next. Five boxes therefore have five sides between them, not ten, and each side is close to a straight line.

The page says that three ways.

| Part | What happens | What it is for |
|---|---|---|
| The missing box | One box is gone. Its two sides are standing on its neighbours. Find its notes on the neck, or press **Show me** and they walk in | You put a box together from two you know, which is what you have to do when you play out of one |
| Apart and Together | The five boxes stand side by side, then slide until every side lies on its twin, over the frets of the neck below | The five stop being five pictures |
| Five, Blues, Seven | The blues note goes into a narrow gap. The two notes that make a scale of seven go into the wide ones, one in each, and can be slid a fret | Two gaps with two places each: natural minor, Dorian, Phrygian and Dorian ♭2, or major, Lydian, Mixolydian and Lydian dominant |

Gold is the side of the box in front that lies nearer the nut, violet the one farther up. Both stand on the neighbours' copies too. A step up the neck turns the violet side to gold, and the pieces take that step as feet do: one side stays, the other swings past it.

**Guess first** hides the far side of the box in front, and of every box you step up to, until you find it. **Walk them with the band** gives each box four bars of a loop that belongs to the scale, up the five and back. **Take it out** makes any middle box the missing one. A box you had to be shown comes back another day as the missing one.

## Files

- `sides.js` works out the music. No page needed. `node boxes/sides.test.mjs` checks it in twelve tunings, three capo places, twelve keys and both kinds against a second reckoning, and plants seven mistakes to see that they are caught.
- `page.js` is the page.
- `tools/boxes.cjs` tests the page: every key on every instrument at four sizes and for a left hand, the missing box put back by hand, the guessing, the slides, the band, and the sound.

## Decisions

- The five are the first five up the neck, in the order they lie there. The page takes their names from the neck's own CAGED boxes where the notes agree, and says the fret where they do not (bass, seven strings).
- No box is called box one. Teachers number them differently, and the number says nothing about the notes.
- The notes a scale adds are printed, not raised, so the pentatonic still shows through it. The one that was just slid is raised, and green.
- Nothing about the missing box is given away: not in the words, not by the light, not on the neck.
- It is not *Out of the box*. That one starts from a chord and leaves a box one string at a time. This one is about what the boxes share.
- A word opens its own part of the page: *blues scale* the note in the narrow gap, *seams* the sides, a pentatonic its own kind. The page is home to the lessons on pentatonics, CAGED and scale shapes.

## Not settled

- Nobody has played it with a guitar in hand, or judged by ear whether four bars to a box at 84 is a good pace.
- In the traced picture the ink walks and the clay fades across to its new place. In the plain picture both walk. Clay that walked in the light too would be better.
