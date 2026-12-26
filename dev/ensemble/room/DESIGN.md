# The band room

One screen for the band, the soloist and your own arrangement. Owner, 26 December: “design an optimized ui interface, menu architecture, and settings suite for the band and improviser, as well as the user arranger … the most intuitive, satisfying, effective, flexible, powerful, aesthetically pleasing, tactile system possible. I'd also like the visualizer system ported over, or at least a plan in place to create a new version with an even better renderer.”

It lives here so that it can't collide with the new page. It wears that page's paper, inks and type, and can be mounted in it (last section).

```
node dev/ensemble/room/serve.mjs            the room, with the real band: http://127.0.0.1:41762/
node dev/ensemble/room/bake.mjs …           records a performance player by player, for a phone. Keep it outside the repository.
node --test dev/tests/conduct.mjs           nods, written arrangements, the mixer, the room's own logic
PW=… node dev/ensemble/room/check.cjs       opens it in a browser and uses it like a hand would
```

## The idea

**Everything that has a place is a thing you move, and everything else is a word.** There is no menu bar, no mixer page and no second screen.

| You want to | You do |
| --- | --- |
| Make somebody louder, softer, more left or right | Push them. Nearer to you is louder. The printed cross is the mix they came with, and they stick to it a little |
| Send somebody off, or bring them on | Push them over the edge of the stage, or back |
| Have them back as they were | Press twice |
| Get more or less room for your own playing | Pull the edge of the light in front of you |
| Go somewhere in the song | Press its card. It blinks, and starts on the next bar with the chords in place |
| Make a section stronger or weaker | Pull its card up or down |
| Make it longer, or move it | Pull its right edge, or carry it |
| Decide what comes next | Play the song · Stay here · Follow me |
| Change a sound, a part, how the soloist behaves | Press the player. One sheet, beside the stage on a desk and over it on a phone |
| Take anything back | Undo, or Ctrl Z. Every finished move is one step |

Keys, which a cheap foot pedal can press: Space plays and stops, 1 to 9 go to a section, N next, S stay, E bring it home, L the soloist, M the guitar sits out so that you can play its part.

## What is where

```
The song (title)      style, key. Everything about which song it is
├ The water           what they play, as ink, with the notes over it. Chord now and next, the beat
├ What comes next     Play the song · Stay here · Follow me
├ The strip           the sections, as cards ── a section: name, kind, length, strength, who plays, copy, take out
├ The stage           the players ── a player: loudness, in or out, alone, sound, part
│                     the soloist: sits out · trades fours · plays throughout · answers you
│                     you: over the band, or in the guitar's place; what to listen for
├ The foot            play, where you are, tempo, bring it home, listen, undo
└ Settings            only what is set once: The band · Hearing you · Hands on the guitar · Light and ink
```

Two levels at most: the screen, and one sheet. A test keeps the settings under fourteen rows, because more than that is a menu.

## Why it is like this

| Taken from | What | What was left out |
| --- | --- | --- |
| Logic's Session Players | One player has few controls: how strong, how much, a fill | Its puck is a second, abstract place to learn. Here the player is the puck |
| Yamaha's arranger keyboards | A section you press is queued, its lamp blinks, and it lands in time with a fill | Twelve buttons for it |
| Studio One's launcher and Hookpad 3 | The song as blocks you put in order | A timeline. Practice is loops |
| Rocksmith's session mode | A band that follows you | It couldn't follow a stop or the tempo, and its chords were plain. Nothing here scores you, either |
| EZdrummer 3 | Change a beat by its amount, and press the drum itself | Browsing thousands of grooves |
| Moises | Few controls, all of them big | Stems with no players in them |
| Band-in-a-Box | Depth. Every part can be somebody else | Being the reason it was redesigned in 2026 |
| Interval as it is | Jam's play, write and studio; home, away and tension on chords; ink in water for the notes; its drawn icons | Three modes with a page each |

Studies that decided something: people set two values at once 9 % faster on a pad than with two sliders and no less exactly (Tubb and Dixon, CHI 2015). Mixing on a stage you can touch was liked better and worked better than faders on a screen (Gelineck and others, CHI 2013). A knock under the finger has to come within 30 to 50 ms to feel like the thing itself, so the clay moves in the same frame as the finger and the sound follows within about 20 ms. **None of this has been tried by Owner.** The studies say it is likely to be good. His hands decide.

## What works, and what doesn't yet

| | With the band | With a recording (phone) |
| --- | --- | --- |
| Pushing players, sitting out, alone, undo | Yes, and kept in the song | Yes |
| Cards: go, stay, home, order, length, strength, who plays | Yes. The band writes it anew | Yes, with what was recorded |
| The room around you | Yes | Drawn only |
| Sounds and parts | Yes, except parts in styles the new band plays: there it chooses | No |
| The soloist: out, fours, throughout | Yes | Yes |
| The soloist: answers you; Follow me; Listen | Yes. **Not tried with a real guitar in this room** | No |
| Chords in the song sheet | **No.** Style and key only. The new page's chart does this well and should be opened from here | No |
| Delay check, a MIDI pedal, keeping your places for new songs | Not built. The settings say so | |

## The water

**Since the afternoon of 26 December the PC has another tank, [`lit/`](lit/README.md)**, lit by its own ink. The table below is about the first one, which is still there with `?ink=tank`.

Left to right is four bars, up is higher, and color is what the note is to the chord: root, home, the note that makes the scale, in the chord. A held note draws ink for as long as it lasts. The drums have no ink. They move the water.

| | The old one (`band-response.js`) | On the PC (`ink.js`) | On a phone (`ink-flat.js`) |
| --- | --- | --- | --- |
| Drawn with | WebGL 2 | WebGPU compute | WebGL 2 |
| Water | Slices of a tank, about 190 rows across a page of them | A real tank: 96 rows, 128 on “All of it”, and 44 deep or more | One sheet, 130 rows |
| Ink | On the same grid | Twice as fine in every direction: up to 256 rows, 118 deep | 420 rows, up to 860 |
| Threads stay thin | No | Carried there and back, and the error taken off (MacCormack) | The same |
| Light | Painted on | One lamp, color by color through the ink. Ink shades ink, and glows on its neighbours | The same idea from one layer |
| By day | – | Ink on paper, with a colored shadow | The same |

- **It has only been run in software, without a graphics card.** The film from 26 December is the 64-row setting, three seconds a frame. On an RTX 4080 it should hold 60 frames at the top setting. That is arithmetic, not a measurement: measure it first. `auto` starts at 96 rows and steps down by itself when frames come late.
- Next, in order: measure on the PC; a surface that ripples when a cymbal is struck (the ripple now only bends the light); your own notes in front of the band's, which are wired but have not been seen with a guitar; the comparison of your phrase and the soloist's that the old one drew when you stopped.
- `ink.still()` gives the picture as pixels, for a check or a film.

## Mounting it in the new page

```js
import { start } from '/dev/ensemble/room/room.js';       // and room.css
const room = await start(element, new URLSearchParams('play=live&style=metal&key=E+minor&text=| Em | C | G | D |'));
room.band; room.stage; room.strip; room.ink;              // each stands alone
```

- The three parts don't know each other. `Stage`, `Strip` and the ink can each go into another layout. They take plain calls and give back plain events.
- `dev/render/face/serve.mjs` only lets `dev/ensemble/practice` and `out/packs` through. It needs `room` in that list to serve this folder.
- To play the song that is already open, hand `Live` the page's own band instead of making a new one: everything it calls is on `Band` (`desk`, `cue`, `hold`, `finish`, `edit`, `mode`, `listen`).
- `?light=night|day`, `?ink=flat|tank|0`, `?play=live|take`, `?take=metal`, `?takes=folder` are for looking at it.
