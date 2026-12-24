# Note markers audit · 13 December 2026 · Claude

Owner asked for a full audit of the new note markers: visual design, legibility, animation, intuitiveness, aesthetic choices, realism and function. The markers are the Polished Go stones and Afterlight finish. They are drawn by `dev/src/folio/folio-lit.js` and `folio-studio.js`, timed in `dev/src/page/blocks/19-fw-script.js` and loaded by `66-iv-folio-hook.js`.

**Read-only.** No source, plate, generated file or design doc was touched. The captures come from the served root build (`index.html` 10:36, `folio-lit.js` 10:19). The sources moved after that, because Visual Astra’s study lamp work is in progress (`folio-lit.js` 10:53, `folio.css` 10:51), so `build_node.mjs check` reports stale artifacts. Recheck anything marked “live” against the next generation.

## How it was checked

- **Jam, phone.** 412 × 749 at 2×, High tier, day and night. The C and Fm chart chords used the team’s frozen-clock sampler (`afterlight/capture.cjs`), with frames at −1, 18, 42, 68, 100, 180, 320, 640, 1250, 1500 (release), 1730, 2400 and 6500 ms.
- **Fretboard Neck, phone.** 412 × 749 at 2× on the Standard tier (what a phone gets by default) and the High tier, day and night. I captured it before and after the first touch, ran a wall-clock tap sequence, tapped an empty fret, and measured how far from a stone a tap still sounds.
- **Fretboard Neck, desktop.** 1280 × 800 at 1×, High, day and night.
- **Team plates.** I also used the existing family plates `dev/render/ink/stone/plates/*` (09:16) for roles the live pages didn’t show: hexagons, split dyes, pale quiet pieces and small pieces.
- **Contrast.** WCAG luminance ratios from 5 × 5 pixel averages on the 2× captures.
- **Not checked.** A physical phone, real GPU timing, outdoor brightness, a screen reader, colour-vision simulation of the new stones, or print and export.

Scripts live in the session scratchpad and aren’t part of the repo. The images are in [img/](img/).

## Verdict

The stones work, and at night they are often beautiful. The ivory piece that glows from inside while its dark letter stays put is the best strike in the app (img 02). Strikes are tied to the sound, attacks are crisp, release returns exactly, and taps are forgiving. The earlier two-channel violations in the marker code are gone: strike scaling, the `fw-halo` keyframe and the orange `drop-shadow`.

Five problems matter more than polish. They are listed first below.

1. The window reflection lands on the letter and reads as a prime mark (‘C).
2. At night, home and chord-root pieces become the faintest things on the board.
3. A Standard phone re-renders every stone mid-note on the first touch.
4. Tapping an empty fret makes a fourth kind of object: a pale disc with blue light that fades out translucent.
5. A struck stone lifts toward you, when a fretted note is pressed down.

---

## A · Must fix

### A1 · The reflection writes a prime mark on every letter (legibility, meaning)

Every stone carries the room’s window as a highlight at about 10 o’clock, and it touches the top-left of the letter:

- By night it is a narrow slash, so the stones read **‘C ‘E ‘D** (img 04, img 08).
- By day on the Standard glaze it is a white wedge that clips the E, G and A (img 06, left).
- By day on the studio finish it is a four-pane window over the letter’s shoulder (img 03).

Musicians write octaves with primes (c′, c″), so this is more than noise: it is a false musical sign on every piece. On the 1× desktop neck, the mark is the same size as the strokes of the letter.

*Cause.* The panel direction and size are `(-.74,.83)/(.46,.32)` by day and `(-.95,.71)/(.31,.263)` by night (`folio-lit.js:346–348`, `folio-studio.js:447–453`). On a dome they put the reflection at about 0.6R, where the cap of the letter sits.

*Proposal.* Keep the window but move it off the inscription: either aim the panel so the reflection falls beyond 0.75R, or mask the specular inside the engraving’s box plus 1 device px. Below about 18 px radius, let the glint become a soft sheen with no window shape. The check: on a no-glint copy and a glint copy, no letter pixel’s luminance should change by more than 10%.

### A2 · At night, the most important pieces disappear (legibility, hierarchy)

| Piece, night | vs paper | Piece, day | vs paper |
|---|---|---|---|
| Home square (vermilion) | **1.5 : 1** | Home square | 6.9 : 1 |
| Chord root diamond (jade) | **1.4 : 1** | Chord root | 9.8 : 1 |
| Plain tone (ivory) | 3.5–4.9 : 1 | Plain tone (slate) | 11.8–13.4 : 1 |

By night the ordinary scale notes glow ivory, while the key’s home and the chord’s root sink into the board (img 04, img 05). This reverses the hierarchy that MARKERS sets. The ratios are well under the 3 : 1 that non-text UI needs. Shape alone has to carry the meaning, and at 24–30 px the rounded square is close to a circle.

*Proposal.* Give the night pigments a light body, the way ivory has one: a lit cinnabar and a lit jade that transmit, at or above 3 : 1 against the paper and at least as prominent as the ivory tone. `folio-lit.js:455` already lists lifted Night Cinnabar and Night Cobalt values, but the stones in these captures don’t reach them. Add a night test to `marker_pixels`: home and root must be at least as bright against the paper as a plain tone.

### A3 · On a Standard phone the first touch swaps the finish mid-note (function, realism)

Standard touch sessions paint with the analytic glaze, then load the studio module on first input (`66-iv-folio-hook.js:24–44`). In the tap run, the swap landed 0.3–3 s after the first tap, while that note was still decaying.

Every stone changed at once:

- The reflection went from wedge to window.
- The shading softened.
- The slate’s rim changed.
- The paper changed tint (img 06, img 07, last frames).

That is the phone Owner actually uses. A room where every piece is suddenly replaced breaks the single scene more than any one detail.

*Proposal.* Either load the studio at idle after the first paint (`requestIdleCallback`, with no input needed), or make the swap invisible: the analytic glaze should match the studio’s reflection shape and exposure to within a few levels, and the switch should happen only when no note is sounding. The check: frames at rest just before and after the swap differ by no more than two levels on any stone pixel.

### A4 · Tapping an empty fret makes a fourth kind of object (consistency, two channels)

Tap F♯ on the C major neck and a visiting marker appears (img 09):

- **Wrong material.** It is a flat pale disc, not a stone, and it has a cold blue-white halo, while every other strike is amber or the piece’s own dye.
- **Fades out translucent.** Over about 1.7 s it turns see-through, the translucent ghost that TWO-CHANNELS rules out.
- **Pops in with a bounce.** Its CSS scales it from .55 with an overshoot (`21-fw-set1.css:8–15`), against “A piece keeps its size” in MARKERS.
- **Undocumented colour.** The key doesn’t explain the blue.

*Proposal.* Place a real stone for the duration: the tone material, or an agreed “outside the key” finish such as an unglazed piece. Light it with the same lamp, then remove it in one frame. If blue is meant to say “not in the key”, give it its own line in MARKERS and the key, or drop it.

### A5 · A struck stone lifts toward you (realism, intuition)

The strike lifts the piece by up to 8 units on a strum or 16 on a held note (`liftAt`, `19-fw-script.js:2350`), so its shadow grows and moves away from it. A guitarist presses a note down into the fret. Every other physical cue says “the string is stopped here”, and a piece that rises reads as “picked up”.

*Proposal.* Make the press sink: the contact shadow tightens and darkens by a step, and the face settles 1 to 2 units. Alternatively, drop the lift and let the light carry the strike, as reduced motion already does. This is a question for Owner (Q1 below).

---

## B · Should fix

**B1 · The day strike on neutral stones is a thin cue.** A slate piece keeps its black face. Only a hairline inset and the letter light, and the paper halo carries most of the signal (img 01). On the team’s family plate, the day pearl and the night dark quiet pieces get only a thin gold outline when struck. Measure it at phone brightness outdoors before sign-off. Night ivory shows a stronger model: let the body transmit. A smoky slate that glows deep amber from within would keep the black face at rest and still read at arm’s length.

**B2 · Pieces change material with the room.** A chord tone is black slate by day and ivory by night, while vermilion and jade keep their pigment. In one physical scene, turning down the light doesn’t swap the pieces. The keys handle it (“Fm tone” draws the right swatch), but “black means chord tone” isn’t knowledge that survives a theme change. This is Q2 for Owner.

**B3 · Night desktop shadows streak across the board.** At 1× by night, the six-lamp shadows run diagonally across several frets as dark smears, and the top-right of the neck goes muddy (img 08, right). Cap shadow length at night, or let the lamps in the farthest corners cast lighter shadows.

**B4 · Stones are cut off by the view’s edge.** On the phone, Jam cuts the fret 5 C, E and G in half at the right edge (img 05). A physical piece sliced by an invisible line is the least physical thing on the board. Fit the camera to whole pieces, or end the view on a fret wire with a printed edge.

**B5 · The key doesn’t explain what a tap prints.** After a tap on the Neck, the double rings (same pitch) and dashed rings (octave) appear, but the key still reads only “C, home · Scale note”. The hint that explains rings sits below the fold on a phone. MARKERS already supports `ring:<kind>` entries, so the Neck should add them while rings are on screen.

**B6 · The first tap also relights the room.** On a fresh Neck, the first tap switches the whole paper tint and greys the string-name gutter (img 07, first frames). Visual Astra’s study lamp work already covers the gutter. The point here is that a single note shouldn’t restage the room.

## C · Polish

- **C1 · Speckles on slate.** By day, three or four pale points on the black face (reflections of the room lamps) read as dust or rivets at 2× (img 03).
- **C2 · Soft ivory edge.** At rest the ivory’s silhouette is softer than the ink strings beside it, so it looks slightly out of focus (img 03, third panel). Sharpen it by one device pixel.
- **C3 · Sizes vary on one board.** Stones range from 24 to 30 px on the phone (25–30 on desktop). At frets 19–22 they touch the fret wires and each other (img 08). Real pieces don’t shrink by fret. Either keep one size and let the board scroll, or make the change deliberate and stepwise.
- **C4 · Thin accidentals at 1×.** At 1× the ♯ in F♯ and the ♭ in A♭ are thin. Use one weight up for accidental glyphs on stones under 26 px.
- **C5 · “Scale” is filled on the Neck and open in Jam.** The MARKERS table says a scale note is open, but the Neck’s “Scale note” is a full stone. Both are defensible, because on the Neck the scale is the subject, but the table should say so.

## What works, and should be kept

- **Night ivory strike.** The body transmits warm light, the dark letter stays fixed and the paper takes the spill. It is the most legible and most physical strike in the app (img 02).
- **An envelope that sounds like a pluck.** The attack ramps in 12 ms with a short over-bright transient (80 ms), the decay follows the note’s own τ (0.35–1.1 s), release fades over 0.7 s, and strums stagger by 14 ms. It is timed to `Pluck.lat()`, so the light lands with the sound.
- **A release that cools like a filament.** During the fade the letter warms toward salmon before it goes out (img 01, last frame). Released frames return exactly to rest.
- **Forgiving taps.** On the phone Neck, a tap up to 25 px off a 30 px stone still plays the intended piece.
- **Screen reader labels.** Each piece is labelled for screen readers (“E2, degree 3, string 6, fret 0”).
- **Reduced motion.** It removes the lift and keeps the light.
- **Earlier violations fixed.** No strike scale, no halo keyframe and no CSS glow remain on the markers.

## Proposed order and owners

| # | Fix | Owner (proposal) | Check |
|---|---|---|---|
| A1 | Move the reflection off the letter | Visual Astra (emitter, studio) | Letter luminance unchanged by the glint to within 10% |
| A2 | Lit night pigments for home and root | Visual Astra with Ink Astra | Night home and root at or above 3 : 1 and at least as prominent as a tone |
| A3 | Studio at idle, or a matched swap at rest | Ink Astra (66 hook) | Rest frames around the swap differ by at most 2 levels |
| A4 | Visiting marker becomes a stone | Ink Astra (20-fw-touch, 21-fw-set1.css) | No opacity below 1 and no scale on any piece |
| A5 | Press, not lift | Astra, after Owner’s Q1 | Shadow tightens on strike and never grows |
| B1–B6 | As above | B1–B3 Visual Astra, B4–B6 Ink Astra, B5 Opus for the key wording | Per item |

All of these are proposals. Each owner accepts, changes or refuses them in their own lane note.

## Questions for Owner

1. When you play a note, should its stone **press down into the board** or **lift up toward you**?
2. Should a chord tone be the **same stone day and night** (always ivory, or always black), or is it fine for it to **flip with the room**?
3. The little window reflection: **keep it, moved off the letter**, or swap it for a **soft sheen** with no window?
4. When you tap a note that’s outside the key, should it glow the **same warm light** as every other note, or **its own colour** (cool blue now)?

---

## Owner’s answers and the resulting spec · 13 December 2026

These are proposals for the owners named above. Nothing in the app has changed.

### Q1 · Hover and press

**Owner:** “I’m picturing a slight raise when hovering over, then moving slightly downwards when activating?”

**Recommendation: yes, with three heights and one rule for every way a note can sound.**

| State | Height | Timing | Shadow |
|---|---|---|---|
| Rest | 0, on the sheet | — | Contact shadow, as now |
| Hover (fine pointer only) | +1.5 units | 120 ms ease-out up, 160 ms back | Lengthens and softens slightly |
| Pressed (finger, key or played note) | −0.6 units | 30–40 ms down, like a key | Tightens and darkens one step |
| Release | Back to rest, or to hover if still hovered | 180 ms, independent of the light’s decay | — |

- **One press for every source.** Touch, mouse, keyboard and band playback all press. Every sounding note goes *down*, and the light carries the envelope. This replaces `liftAt` (`19-fw-script.js:2350`), which raises pieces on a strike.
- **Touch has no hover.** It goes straight from rest to pressed.
- **Reduced motion** keeps the heights at 0 and the light as now.
- **Size stays constant.** With the camera overhead, height shows only as the shadow and a parallax shift of about 0.3 px along the key-light direction. That keeps the piece the same size, as MARKERS requires.
- **Physical reading.** The sheet has a little give, like paper on cloth, so a press compresses it.

### Q2 · One canon, with the two schemes adjusted to fit

**Owner:** “I’d like to stick to a canon, and adjust the two UI schemes to accommodate.”

The arithmetic decides most of this. The day sheet’s luminance is Y ≈ 0.77 and the night sheet’s Y ≈ 0.007. One piece colour can clear 3 : 1 against both sheets only if its luminance sits between them, at about Y 0.13–0.20 (L* 43–52):

| Piece | Against day | Against night | White letter |
|---|---|---|---|
| Slate (today’s day tone) | 11.8 | **1.2** | 14.0 |
| Ivory (today’s night tone) | **1.1** | 13.6 | — (dark letter 13.2) |
| Vermilion today | 6.9 | **2.1** | 8.2 |
| Jade today | 10.4 | **1.4** | 12.3 |
| Mid smoke (proposed tone) | 3.8 | 3.8 | 4.5 |
| Mid vermilion (proposed home) | 3.8 | 3.8 | 4.5 |
| Mid jade (proposed root) | 3.3 | 4.3 | 4.0 |
| Mid cobalt (proposed colour) | 4.1 | 3.5 | 4.9 |

**Recommendation.** The canon fixes one material per role at a mid value, with a light inlaid letter.

- **Tone** becomes a smoke stone, a translucent grey-brown agate. It replaces both slate by day and ivory by night.
- **Home, root and colour** move to mid-value vermilion, jade and cobalt.
- **The schemes change the room, not the pieces.** Day keeps the cream sheet and bright light. Night keeps the dark sheet under the desk lamp. If headroom is needed, lift the night sheet to about L* 10–12, which keeps it dark.

**The trade.** By day, pieces lose some punch: 3.8 : 1 instead of 11.8. They gain a fixed meaning, true night contrast and a material that can glow (Q4).

**The alternative.** Keep slate and pull the night sheet up to about L* 47. That is not a dark theme, so I don’t recommend it.

**Check.** Every piece reaches at least 3 : 1 against the sheet, and every letter at least 4.5 : 1 against its face, in both rooms. A matched specimen plate should come before any change to app code.

### Q3 · Reflections true to each material, kept off the letter

**Owner:** “The reflections should be appropriate and realistic to the material, with adjustments to maintain legibility.”

- **Each finish gets its own roughness.**
  - Glazed ceramic (home square): a crisp window.
  - Polished stone (smoke, jade): a slightly softened window, plus a faint second reflection from inside, because the stone is translucent.
  - Shell or bisque (any matte piece): a broad sheen with no window shape.
- **The inlay is matte paint, so it doesn’t mirror.** The specular term breaks over the engraving. This is physically true and fixes A1’s prime mark. Apply it to the letter’s mask plus a 1 device px margin.
- **Aim the panel at the shoulder.** Put the reflection beyond about 0.72R in both rooms (`folio-lit.js:346–348`, `folio-studio.js:447–453`).
- **Below 18 px radius,** raise the roughness one step, so a small piece shows a sheen and not a tiny window.
- **Check.** Glint on or off changes letter luminance by less than 10%, and the mean highlight centre sits at 0.72R or more.

### Q4 · Each form gets its own response to one lamp

**Owner:** “Each marker form should have its own lighting variation based on the baseline lamp, accounting for material diffusion colour etc.”

**One lamp.** The lamp has one spectrum and one envelope (attack, decay, release, synced to `Pluck.lat`). The piece decides how that light leaves it. `lampThrough` (`19-fw-script.js:1448`) already models a dye’s transmittance, so this generalises it per material:

| Form and material | How the light leaves | Spill on the paper |
|---|---|---|
| Home · glazed ceramic square (opaque) | Through the inlay and a thin leak along the straight edges. The body takes reflected light only. | Tight, vermilion, square-cornered |
| Root · jade diamond (translucent) | The body glows deep green from within, brightest at the corners | Medium, green, follows the diamond |
| Tone · smoke circle (translucent) | The body glows warm amber-brown from inside, with the dark-to-light shift of today’s night ivory | Soft, round, amber |
| Colour · cobalt hexagon (glass-like) | A bright rim, with cool light in the facets | Medium, cobalt, hexagonal |
| Outside the key · bisque circle (matte, unglazed) | A dull, even glow through the whole body, with no window and no blue | Wide, faint, lamp colour |

**Rules.**
- Spill colour equals the lamp colour times the material’s transmittance.
- Spill reach follows diffusion: translucent pieces spread wide and soft, opaque ones stay tight.
- The spill’s outline follows the silhouette.
- Timing never varies by material.
- The visiting marker (A4) becomes the bisque piece.
