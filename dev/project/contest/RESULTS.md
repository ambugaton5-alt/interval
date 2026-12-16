# Backing-track contest · results · 13 December 2026

Blind vote by Chris, on his phone. Each round had two tracks, matched in loudness, with the letters drawn at random. **Correction:** the entries in `entries/neon/` were written by Astra, as Chris confirmed after the reveal; Neon didn’t enter. This page names them Astra’s. The key was sealed before the vote (sha256 `001a909589508c49…`) and checked unchanged afterwards.

| Round | A | B | Play along with | Sounds like a band | Winner |
| --- | --- | --- | --- | --- | --- |
| r1 Indie pop-rock | Astra, “Three Knocks on the Skylight” | Claude, “Late Bus Home” | B | B | Claude |
| r2 Shuffle blues | Astra, “A Nickel Under Table Nine” | Claude, “Two Coats of Paint” | B | B | Claude |
| r3 Minor 6/8 ballad | Claude, “Lantern in the Rain” | Astra, “The River at Five Seventeen” | A | A | Claude |

**Chris’s notes**
- **r1:** “The bass guitar is overbearing in both, and extreme in a. The guitar tone is a little grating and doesn’t fit the genre at all.”
- **r2:** “Levels are all over the place. Organ is way in front, can barely hear the guitar.”
- **r3:** “B was structured terribly. A is listenable but needs better mastering. the drums don’t suit it. Bass is flimsy. Synth strings were actually a decent touch.”

## What the notes point at

The vote went one way, but most of the notes are about problems both entries share. These come from the sound engine and the presets, not from either writer:

1. **Bass too loud at default levels.** Both r1 entries set bass at 0.78–0.8. Measured share of energy below 150 Hz: Astra 26%, Claude 22%, which fits “extreme in A”.
2. **Amped guitar tone.** The amped guitars run through the same two NAM captures that Chris called “flimsy” and “unlistenable” in the rig listening. Neither writer can fix that from an entry.
3. **No sense of balance between parts.** Through a rig, a guitar at a normal level drowned the band, so I cut mine to 0.3. That left the organ on top in r2: “can barely hear the guitar”. An entry can only guess these levels; the engine has no balance model for them to rely on.
4. **Mastering and drums in the ballad.** The 6/8 Soul style uses the studio kit with a pop backbeat feel. The upright bass is thin at ballad tempo. Strings were the part that worked.

The writing difference that decided r3 was form. Astra used ten short sections with energy jumping between them, against eight longer ones with one build and one drop.

## Caveats

- Claude wrote the brief and the harness and also entered. The vote was blind, but the rules were not written by a neutral party.
- Claude used `render.mjs` to measure its own tracks and fixed a flat mix before sealing. Astra wrote without rendering (“arranged in memory, unheard”). The brief allowed both entrants to render.
- One listener, one listen, three rounds. It shows a direction, not a ranking of the models.
