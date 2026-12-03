# Interval · Cut paper (the identity)

Chosen by Chris on 28 Nov 2026 from a sample canvas ("That's the one"); implemented by `dev/patches/99n_cut_paper.py`.
Refined and lit by a path tracer in v2 (29 Nov 2026, `dev/patches/99r_paper_baked.py`) after Chris's notes on v1: "It
looks pretty cheap and unconvincing, and the paper texture is way too rough. I was picturing photorealism and prebaked
path traced lighting/shadows, and a little more use of colour paper", then on the first render: "A little less quirk
and more refinement". The approved target frames are `dev/render/Interval-Jam-refined.png` and its detail. Type v1
(one built-in family, and the fit rules) is `dev/patches/99za_type.py`.
This file is the canon: a change to the look starts here, then the patch.

## The rule

**Real materials and light, diagram-clean shapes.** Every surface is a stock of paper laid on the desk sheet. Everything
printed (text, rules, icons, lists, the neck's strings and frets) is ink on whichever paper it sits on. Pressable
things are raised; information is printed flat. No props: no torn edges, tape, curls or blots. Refinement over
character: quiet neutrals, consistent corners, light you believe before you notice it.

**Height means you can press it** (depth grammar v1, 29 Nov 2026). On a phone there is no hover, so height is the only
signifier a card carries before it is touched. Keys and tabs are always pressable. A card is pressable or a tray that
holds keys; a card that only carries words is pasted flat (white stock, its cut edge, a hairline, no cast shadow).
Sheets float and are exempt. `dev/tests/depth_lint.py` checks every place, by day and night. On the neck, a pressed card
dips and a carried one rides higher (press v1): depth answers the hand, light answers the sound. A card that travels
(morph v1) is in the air: its shadow lifts off the paper as it leaves and settles back when everything has landed.

## Stocks

| Token | Day | Night | Use |
| --- | --- | --- | --- |
| `--c-paper` | `#F4F2ED` | `#121211` | the desk sheet (night is black stock) |
| `--c-surface` | `#FCFBF8` | `#1A1A18` | white stock: keys, cards, sheets, the tray |
| `--c-sunken` | `#E9E6DF` | `#0B0B0A` | wells cut into the sheet |
| `--c-raised` | `#FFFFFF` | `#21211F` | a card laid on a card |
| `--c-ink` | `#22211F` | `#EEEAE1` | ink, and ink stock (what is chosen, the primary action, the place you are in) |
| `--c-ink-2` / `-3` | `#57534C` / `#6B665D` | `#BDB8AE` / `#98938A` | secondary and tertiary ink (4.5:1 on white stock, paper and wells) |
| `--c-root` | `#C9452B` | `#F0694A` | vermilion: the root, and what is live (white label 4.8:1) |
| `--c-char` | `#2F5DA8` | `#86A9EC` | cobalt: chord tones (white label 6.5:1) |
| `--c-tone` / `--c-aim` | `#D99B2B` / `#B07812` | `#F0B544` | ochre: aim, what comes next (fill / ring, ring 3.4:1 on paper) |
| `--c-sap` | `#4E8C57` | `#7DBB84` | progress (a lesson done) |
| `--udf-board` | `#FDFCF9` | `#181817` | the neck's strip of white stock |

### Colour paper: a chord's function

A chord is printed on the paper of its function, wherever a progression is laid out as cards (Jam's chord rail, the
backing-track builder's chart). It is the one place colour paper is used, and it carries meaning:

| Token | Day | Night | Function | Degrees (major; borrowed in brackets) |
| --- | --- | --- | --- | --- |
| `--c-fn-home` | `#E8DEC6` sand | `#3B3529` | home | I, iii, vi (♭III) |
| `--c-fn-away` | `#D2DDCF` sage | `#2F3A31` | away | ii, IV (♭VI) |
| `--c-fn-tension` | `#CDD8E3` mist | `#2D3643` | tension | V, vii° (♭VII) |

The function is read from the roman numeral the card already prints (`iv-paper-fn` tags `.iv-jam-bar[data-fn]`; the
builder's `.ivst-half.r-home/away/tension` classes already carry it). On a function paper, secondary text is `--c-ink-2`
(5.3:1 or better on all three); `--c-ink-3` does not clear 4.5:1 there.

The four music colours still belong to music. Chrome never borrows them (`iv-contract` stands): buttons, tabs and
selection are white or ink stock. The neck's ink (strings, frets, inlays) keeps the prominence set by "ink on lit
paper v1".

## Depth: baked light

The window is upper left, the same key light as the lit-paper neck (`fw-script`). Shadows are not approximated with
CSS: `dev/render/bake.py` path-traces one sheet of each shape lying on the desk (the window is an area light in a 17°
cone, plus a sky; rays are marched through the height field; paper passes about 15% of the light and bounces a little
warmth) and keeps what the sheet takes from the paper around it. Each result is a 9-slice sprite in `paper/` (2x),
drawn around an element of that shape at any size with `border-image` (slice = outset + radius + 2 css px). Night is
its own bake: the lamp is low, shadows are longer and softer.

| Sprite | Radius | Height | Slice / outset (css px) | What |
| --- | --- | --- | --- | --- |
| `key` | 10 | 2.2 | 26 / 14 | keys, chips, selects, the lens edge tabs, a segment chosen inside a well |
| `key-lift` | 10 | 6.5 | 38 / 26 | hover (pointers only), the chord now playing |
| `card` | 12 | 2.2 | 28 / 14 | cards that carry print, the studio's sections |
| `tab` | 12 | 5 | 36 / 22 | the place you are in |
| `sheet` | 18 | 16 | 64 / 44 | sheets, panels, menus, the tour card |
| `well` | 10 | -1 | 11 / 0 | segmented trays, text fields: cut into the sheet |
| `window` | 12 | -2.6 | 17 / 0 | the neck's window (see below) |

Pressed and disabled keys, and a toggle that is on, drop their sprite: they are down on the sheet, with only the
crisp contact shadow `--cp-press`. Every cut edge has thickness (`--cp-edge`: a lit rim toward the light, a dark rim
away from it; `--cp-edge-ink` on ink stock).

The depth tokens (`--cp-laid`, `--cp-lift`, `--cp-float`, `--cp-well`) remain, lighter, as the physical fallback for
anything without a sprite; a sheet that has a sprite sets them to nothing on itself, so it never casts two shadows.
A new surface takes a sprite (add it to a list in `99r`), or a baked new one, before it takes a token.

The tooth (`--cp-tooth`) is baked too: fibre formation, cut fibres and micro-relief lit by the same window, a
seamless 240 css px tile at 2x, soft-light blended so it never shifts a stock's colour. Its amplitude is fixed (std
about 7/255, day and night alike): paper, not leather. Nothing emits light except a sounding note (the light rule);
`glow_lint.py` keeps it that way.

Motion: a press lands in 70 ms; a release settles in 180 ms on `--fw-settle`. Reduced motion sets both to 0.

## One light: what light, colour, ink and depth mean in every tool (one light v1, 29 Nov 2026)

Chris: "I'd like photorealistic light and colours to play a similar or related roles, with analogous designs across all
tools." The audit behind it found each tool speaking its own dialect: Practice painted "now" amber, the slide rule
used cobalt for its runner and chosen row, the compare views split cards half white, half ink, chord charts drew the
chord root as the key's square, and the dock's beat meter filled amber. Every tool now uses one grammar:

| Channel | Means | Never means |
| --- | --- | --- |
| **Light** (a lit face plus a cos/r^2 pool on the paper, decaying with the note) | something is sounding, right now | now, next, chosen, hover, focus, correct |
| **Hue** (vermilion, cobalt, ochre, sap) | a musical role: root, the note that differs (colour, moved, only-in-one), aim, progress | chrome, state, which group a control belongs to |
| **Colour paper** (sand, sage, mist) | a chord's function, wherever chords are laid out by function (Jam's rail, the builder, Keys' chords in a key) | anything else |
| **Shape** | function: square home, diamond chord root, circle tone, hexagon the note that differs | membership of a set |
| **Fill vs outline** | in the selection (or the first shape) vs available (or the second) | |
| **Ink and depth** (a laid key, an ink strip, an ink ring, a faint ink column) | state: now, next, chosen, your turn, a counter | sound |

Analogous parts look alike: a strum lane is a one-line drum staff (printed strokes on a printed line, a dot for a rest,
the playing slot an ink column, a sounding strum a pool under its printed arrow); a beat counter (the rail, the dock
meter) is ink, the beat you are on a key laid in the tray; the chord being played carries an ink strip along its top
(Jam's rail, Jam's chart strip, Practice's stage); a slide-rule window that sounds lights like a neck marker (a lit
paper face and the lamp's pool on the frame around it).

Stand-ins for light outside the lit-paper layer read their values from `blocks/57-iv-light.css`: `--lamp` (the
lamp's colour), `--iv-pool` (the pool as a background, the lit layer's profile at its day gain; size it 3.3x the
sounding mark's radius, measured from the neck), `--lamp-face0/1` (a white face lit from behind: hot spot to glass,
never darker than its glass), and `@keyframes iv-lamp` (the decay). `glow_lint.py` still gates halos.

## Night: black stock and bone ink (black paper v1, 29 Nov 2026)

Chris: "think expensive black paper and ink, with photorealistic materials and path tracing". By night every stock is
the same near-neutral black, told apart the way real black stock is: by its cut edges (a hairline toward the lamp, a
dark edge away from it) and the shadows it throws, never by grey fills. Printed matter is bone ink. Quiet notes on the
neck are blind-printed (black card, printed rim). A sounding white card is a paper lantern: its own colour plus the
lamp through it. Night sprites (`paper/bp-*-night.png`) and the velvet tooth come from `dev/render/bake_night.py`,
which solves each sheet's visibility exactly; black stock passes 2 % of the light. Night tokens: `99zd_black_paper`.

## Corners

Keys 10 px, cards and the place tab 12 px, the neck's window 12 px, sheets 18 px, a segment inside a well 8 px. No
pills: a round end reads as a toy next to cut paper.

## Type

One family, built in: **DM Sans**, the embedded "Interval Sans" (variable: weight 100 to 1000, optical size 9 to 40).
Chosen on 29 Nov 2026 after Chris's note on v2: "numerous typography issues crowding, stacking, out of bounds etc. The
app also needs typography that complements the style of the ui" (`dev/patches/99za_type.py`).

- **Why this face.** Its letters are drawn from circles and straight cuts, the same geometry as the paper shapes and
  the note markers, with low contrast like a clean cut edge. Its optical sizes do the fitting: small labels are drawn
  wider and looser, titles tighter, so an 11.5 px label and a 30 px title are both drawn for their size.
- **Why one.** v2 put three voices on one small card (a serif chord name, an italic serif numeral, a grotesque label);
  that read as clutter, and it was crowding. Hierarchy now comes from weight, size, case and ink, not from changing
  faces.
- **Why built in.** Newsreader and Instrument Sans came from Google Fonts, so the headless tests never saw them and
  their crowding went unseen; the app now loads no web fonts at all. **Interval Figures** keeps numbers tabular and
  **UDF Accidentals** draws sharps and flats, first in every stack.

| Role | Weight | Tracking | Leading | Where |
| --- | --- | --- | --- | --- |
| Title | 600 | −0.014em | lines balanced | place, sheet and section titles, questions, prompts |
| Subhead | 600 | −0.006em | lines balanced | card and group heads |
| Chord name | 650 | −0.008em | | chord symbols on cards, charts and chips |
| Key label | 550 (ink stock 600, quiet 500) | | | keys; segments 500, the chosen one 600; chips 500, chosen 600 |
| Reading | 400 | 0 | 1.6, no orphans | articles and notes |
| Caption | 450, upright, secondary ink | 0 | | mode names, progressions, hints (italic is for emphasis in prose only) |
| Roman numeral | 500, upright | +0.02em | | I, ii, V7 under a chord |
| Overline | 650, caps, 11.5 px | +0.07em | 1.3 | field labels and kickers |

Sizes come from one scale (app audit v2, `blocks/01-fonts.css`); nothing is set below 11 px. Settings › Text › Large
redefines the scale, so every size below grows with it.

| Token | Standard | Large | Where |
| --- | --- | --- | --- |
| `--iv-t-xs` | 11 px | 12 px | overlines, tags, fine print |
| `--iv-t-s` | 13 px | 14.5 px | captions, notes, hints |
| `--iv-t-k` | 14 px | 15.5 px | keys and labels |
| `--iv-t-m` | 15 px | 17 px | body |
| `--iv-t-l` | 18 px | 20 px | emphasis |
| `--iv-t-h3` | 20 px | 22 px | section titles |
| `--iv-t-xl` | 23 px | 25 px | big titles and chord names |
| `--iv-t-read`, `-h2`, `-h1` | clamps | clamps | reading text, section and place titles |

A raw `px` size is allowed only for SVG text (user units), inputs (16 px or more) and display numerals;
`tests/tokens_gate.py` holds the count. The wordmark is "interval" in DM
Sans 600, tracked −0.02em, with the i's tittle as the root diamond.

### Fit

- A title that opens something (Jam's track title) is printed on the page with a caret, not set in a key.
- A label in a key stays on one line; when there is no room it gives way with an ellipsis (a chord's mode on a small
  phone may take two lines instead, rather than lose its name).
- A row of keys that cannot fit wraps (the builder's settings) or regrids (Settings' colour preview, two by two); a
  row of chips that scrolls fades at the edge it continues past.
- On a landscape phone Play and Shapes show their marks only, so the title keeps its name.
- `dev/tools/typo_audit.py` is the gate: text past its box or the screen, text over text or under another control,
  wrapped key labels, cramped keys, tight leading and text below the floor, at five screen sizes and in Large text.

## Places

Four cut-shape icons on a 24 grid, filled, one accent part each (vermilion when the place is current):
**Fretboard** a nut, three strings and a note · **Library** a shelf of three books · **Practice** a minimalist
metronome, its pendulum cut through the body · **Jam** a pick. The place you are in is a lifted tab of ink stock.
The mark: a vermilion root diamond and a cobalt fifth disc laid on a black string; the wordmark is "interval" in
DM Sans with the i's tittle as the root diamond. Settings names the themes Paper and Black paper.

## The neck's window

Every fretboard is seen through a clean window cut in the page: the neck is a strip of white stock lying 2.6 px
beneath it. The window's upper-left edges throw a short, soft shadow onto the strip, the lower-right cut faces catch
the light, and the corners are rounded (12 px). The frame belongs to the page, so it never scrolls: the neck slides
under it. String names sit on the page beside the window. (The `window` sprite on a pseudo-element over
`.udf-scroller`.)

## Jam's four roles

Vermilion root (square for the key, diamond for the chord), cobalt chord tones, white "also fits", ochre aim (a ring
for the next chord's target, a fill for a colour or changed note). The legends say the same. The chord playing lifts
(`key-lift`) with an ink strip along its top; the chord selected has an ink ring.

## Rebaking

`dev/render/` holds the tools, published as `.py.txt` (drop the `.txt` to run): `trace.py` (the 2.5D path tracer),
`scene_jam2.py` (the approved Jam frame), `extract.py` (lifts a page's albedo and geometry from Chrome) and `bake.py`
(the sprites and the tooth). Change a radius or height in `bake.py`'s manifest, run it (`python3 -I bake.py`, about a
minute), copy `render/paper/*.png` to `dev/paper/`, and update `SPR` in `99r` from `render/paper/manifest.json`.

## Known edges

- Safari draws `border-image` only where a border style is set; every sprite rule sets `border-style:solid` with
  width 0 where the element had none. Checked in Chrome; not yet seen on an iPhone.
- Black-stock notes lit by a lamp glow a smoky amber (the lit layer passes the lamp through the card's dye); worth a
  dedicated look if it reads muddy on a phone.
- `lit_fidelity.py` compares two builds pixel for pixel, so a palette change shows as a difference in the under and
  glass canvases (the board's stock and the notes' dyes); the over canvas (shadows) must stay identical.
