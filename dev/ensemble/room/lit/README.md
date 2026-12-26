# The lit tank

The water in the band room, done again. Owner, 26 December: “photorealistic, using cutting edge fluid dynamics simulation and fully physical lighting that emanates directly from the coloured ink upon activation and exhibits realistic volumetric effects, refraction, caustics … as beautiful and aesthetically pleasing as possible, and communicate as much relevant musical meaning as possible via the colours, light, and behaviour.” And, once it was running: “The light should interact accurately with the background as well, matching how the fretboard ink and token light interacts with the surroundings.”

```
node dev/ensemble/room/serve.mjs --takes ../room-takes
http://127.0.0.1:41762/                                        the band room, with this tank in it
http://127.0.0.1:41762/dev/ensemble/room/lit/show.html         the tank by itself, with how to read it and how fast it runs
?ink=tank  the first tank      ?ink=flat  the phone's sheet of water      ?fine=low|mid|high|most
node --test dev/tests/tank_hands.mjs                           the musical rules, without a graphics card
```

| File | What it does |
| --- | --- |
| `voice.js` | From notes to nozzles. Plain rules, no graphics, tested |
| `water.wgsl.js` | How the water moves, carries the ink, and ripples on top |
| `light.wgsl.js` | How the ink's light goes round: scattering, shadows, mirrors, caustics |
| `air.wgsl.js` | Dust and bubbles |
| `look.wgsl.js` | The camera, the glass and what is seen through it |
| `sheet.wgsl.js` | The app's paper, window and film: the neck's own numbers, held to them by a test |
| `page.wgsl.js` | What the tank's light does to the page round it |
| `tank.js` | Puts them in order. Same calls as `../ink.js` |

## What you hear, and what the ink does

| Music | Ink | Where it comes from |
| --- | --- | --- |
| Pitch | Height, and how fine the thread is. Exactly where the printed notes are | The note |
| Role in the chord | Color | `hues.js`, as everywhere |
| Attack | A puff that rolls up into a ring, and a flash. A hammered note has neither | `v`, `leg` |
| Loudness | How much light. Four times as bright from soft to hard | `v` |
| Sustain | Ink and light run as long as the string does, and fade as it fades | `d`, who plays |
| Climbing, falling | Warm ink goes on rising, cold ink sinks | The step from the last note of the same player. A leap after a rest begins a line and hardly counts |
| Slide | The nozzle travels from one pitch to the other | `from`, `gms` |
| Bend | The thread climbs along the real curve of the hand, pulls the water with it, and burns hotter the tighter the string is | `bend` |
| Vibrato | The thread waves at the hand's own rate | `vib`, or in `bend` when it was traced from a player |
| Fast run | Finer, quicker, tied into one line | The time since the last note |
| Palm mute, dead note | A dense clump with one short flash. A dead note has no light at all | `art` |
| Kick, snare, cymbals | Air from the floor, a slap from behind, rings on the surface | The drum |

The band always wrote bends, slides and vibrato. The room never got them: `played` in `transport.mjs`, `live.js`, `take.js` and `bake.mjs` now pass on `bend`, `vib`, `leg`, `from`, `gms` and `swell`. Takes baked before today have none.

## How it works

**Water.** Every place remembers where its water was up to 85 ms ago and looks its motion up there once, instead of a little blurrier every step. That is the flow map of the impulse methods (Nabizadeh 2022, Deng 2023, Sun 2025). **It is not the whole of their method:** the stretching that goes with it is unstable next to strong jets on a grid this coarse, so it fades out there. A multigrid solver, twice round, keeps the water from piling up. The ink is two or three times as fine as the water and carried with a cubic, held between its neighbours.

**Light.** Nothing is painted on. Struck ink burns by second-order kinetics: fast while there is much of it, then with a long afterglow. So each note is a small hard lamp with a tail.

1. Every place in the water looks in 10 to 24 directions through a pyramid of what glows and what blocks. It keeps how much light there is and from which side. Scattered light goes back in, so it goes round as often as it likes.
2. The glass sides and the underside of the surface mirror whatever comes at more than 49°, as water does.
3. Up to half a million photons a frame start in the ink and are followed twice, straight and bent. The map keeps the difference. They bend in thick ink and in every ripple.
4. The camera's ray bends at the glass, in thick ink and off the rippled surface, and loses light color by color.

**The sheet it stands on.** The tank is a slab of glass on the same paper as the neck, and that paper goes on behind the water with its fibres in the same places. Rules taken over from the neck, number for number:

| On the neck | Here |
| --- | --- |
| Paper sends back 2 % of the light by night, 45 % by day, and never glows | The same stock, behind the water and round the tank |
| A light h over the paper gives a spot r away h / (r² + h²)^1.5 | The same law round the glass, summed over its whole face. Inside, each place gathers what really reaches it |
| It comes in low, so fibres that lean towards it are bright | The same fibres and tooth, raked from whichever side most of the light comes |
| A lit mark is shown darker than it is, and what it throws is not | The same: 12 times by night. The ink's own face is held back |
| The window stands up on the left, and by day it does most of the work | The same window. A plume has a colored shadow in it, and ripples gather it |
| One film | The same film, so the empty sheet is one tone from edge to edge |

Give it a canvas that lies under the page, `tank.ground(canvas)`, and it draws that sheet with its light on it. Without one it draws only itself.

**What is a choice and not physics:** how strongly ink bends light (about twice real sugar water), how fast the ink fades, each lamp turned down a little when a lot is playing, ripples big enough to see, and the rim of the glass giving the page 2.4 times what its open face alone would send.

**What the caustics really are here.** The surface lets out about 95 % of the light that comes from close below, so reflections inside the tank are faint. They show best on the upper wall and after a cymbal.

## What isn't known

- **It has never run on a graphics card.** Everything was drawn in software at 3 to 13 seconds a picture. By counting what it reads, the RTX 4080 should hold 60 at “High”, and “All of it” may not. That is arithmetic. `show.html` prints the rate. `auto` steps down by itself.
- Nobody has judged it from a chair, with a guitar.
- Phones get `ink-flat.js` as before. `?ink=lit` tries this one there.

## Next

Measure on the PC. Then, by what Owner says: your own notes against the soloist's; the tank's light on the cards and the clay beside it, which now only get the sheet's; one more size of ink from particles, if threads look soft at 1440 rows.
