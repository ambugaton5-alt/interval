# Interval · The fretboard: research, standards, and what is next

Research pass of 29 Nov 2026 (Chris: "do thorough research and fully optimize and refine the fretboard and related
tool behaviour and interaction for user friendliness, satisfaction, usefulness, visual legibility, intuitiveness,
flexibility, frictionlessness, visual appeal"). This file holds the standards the neck is held to, where Interval
stands against each, and the ranked list of what is left. A change to the neck's behaviour starts here.

## What the research says

| Area | Finding | Source |
| --- | --- | --- |
| Labels | Every serious fretboard reference app puts note names / degrees / both (and blank, for recall) one tap from the neck, and keeps the choice between sessions. | FretViz, FretWizard, Guitar Fretboard (four view modes), StringView (App Store listings) |
| Spatial learning | Octave and root shapes are the anchors players learn the neck by; seeing every repeat of a note, linked by shape, is the core skill. | JustinGuitar (octave shapes), Fretjam (root patterns), Guitar World (Cory Wong's twelve-C challenge) |
| Touch targets | 44 x 44 pt (Apple), 48 x 48 dp (Material); about 1 cm for fast, accurate taps; the hit area matters more than the drawn size. Fingertips are 1.6 to 2 cm wide, thumbs about 2.5 cm. | Apple HIG, Material, NN/g, WCAG 2.5.5 |
| Tap vs drag | Android's platform constants: 8 dp of touch slop before a touch becomes a scroll, 100 ms tap timeout, about 500 ms long press. | Android ViewConfiguration |
| Sound latency | Under 10 ms action-to-sound (jitter under 1 ms) for an instrument to feel immediate; differences around 20 to 30 ms are noticeable; light that is meant to be the sound must keep to the sound's clock. | Wessel and Wright, Jack et al. (Queen Mary), Mäki-Patola, Regensburg JND study |
| Complaints in reviews | Fret numbers hidden behind markers; no true left-handed mode; landscape not supported; tiny note labels. | Fretonomy, Fretuoso reviews |
| Flexibility | Show or hide notes outside the scale; focus zones (positions) on part of the neck; scale plus chord overlays. | Guitar Fretboard, Guitar Vista, FretWizard |

## Where Interval stands

- **Labels**: built (Notes, Degrees, Both, Hide) but reachable only in Settings until fretboard reach v1, which puts
  Notes / Degrees / Both under every UDF neck (Map, Intervals, Modes, Chords). Hide stays in Settings.
- **Octaves**: Map links every repeat of a tapped note (rings, unison and octave lines, +n badges). A tap now always
  selects (marker states v1).
- **Targets**: every control on the Fretboard place is at least 40 x 44 css px; the Modes tape's degree keys are
  39 px wide (borderline, listed below).
- **Gestures**: touch slop 8 css px and tap-plays-on-press match the platform; hold 140 ms to slide is deliberately
  quicker than a long press, since a slide is a playing gesture, not a menu.
- **Light and sound**: a tap's light follows the sound's schedule; even light v1 made its brightness independent of
  frame timing (it could come out anywhere from full to none on Jam's neck).
- **Fret numbers** print under the neck, never under a marker. **Landscape** shows 12+ frets. **Left-handed** exists
  in context (`hand: "left"`), not yet audited.
- **Legibility**: chord-tone tags (R, 3, 5) now 11.5 px; scale context around a chord is small printed dots, not
  empty rings.

## Next, ranked

1. Label switch on Jam's and Lenses' necks too (they read the same preference; the switch is only on UDF necks).
2. Left-handed: verify a true mirror (headstock right, low string still at the bottom in tab view) on every neck.
3. Map's +n octave badges can sit on a neighbouring marker: place them on the line's free stretch.
4. Modes tape: degree keys to 44 px wide on a 360 px phone.
5. Scale context as a per-lens toggle (Chords and Keys show it by default; Map could offer it for the focus position).
6. Per-degree marker shapes as an option (StringView, FretBoard Evolution), for colour-blind players and for
   learning degrees by shape.

## 30 Nov 2026: neck first

The front page and the position of the neck on every view are now `NECK.md`'s. Of the list above: item 1 (label
switch on the Lenses' necks) is done for the Neck, which also gained Off; items 2 to 6 stand.
