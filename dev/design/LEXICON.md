# Interval · Lexicon, Tool Branding & Icon System (`N2` / `N3` Canon · 10 Dec 2026)

Answers `ROADMAP.md` §N (`ADR-073`) and Owner's request (10 Dec 2026) for **memorable names, bespoke icons, and cohesive branding for every unique tool and section**—raising the tactile satisfaction factor while sharpening navigability.

---

## 1 · Naming & Branding Principles (Folio House Style)

Every name in Interval must pass **four tests** (`ROADMAP.md` N2) and fit Tess's voice (`TESS_VOICE.md`):
1. **A player would say it aloud** (*"open the Mode ruler"*, *"let's run Triad Chains"*, *"switch on Chord X-Ray"*).
2. **It names the musical craft or instrument metaphor**, never internal UI mechanics (never *"Module"*, *"Widget"*, *"Overlay Panel"*, *"Quick Check"*).
3. **One name, one meaning** — no two places, tabs, tools, or sections share a name or an icon.
4. **Folio tactile poise** — grounded in luthier, drafting, print, and rehearsal-room language (cut paper, vernier rules, compasses, pockets, scores). Never cheesy RPG gamification (*"XP"*, *"Streak Boss"*, *"Ninja"*).

---

## 2 · Unified Icon Grammar (`15-fw-icons.js` v2)

All icons belong to **one physical drafting-pen family**:
- **Grid:** `24×24`, live area `20×20` (`2 px` margin), `1.75 px` stroke, round caps and joins (`currentColor`).
- **One Accent Rule:** Each icon carries at most **one solid Folio mark** (`var(--ico-accent)` — vermilion when active, ink at rest) echoing the fretboard's own marker language (tonic square, note circle, chord-root diamond, colour hexagon).
- **Selected vs. Resting:** Resting icons use open strokes/rings; active/selected states light the single accent piece (e.g., Practice's repeat-sign dots light solid when selected, `ADR-071`).
- **Legibility Gate:** Every icon must read whole at `18 px`, `24 px`, and `48 px` in both Day (`Paper`) and Night (`Black paper`), and pass a 5-second unlabeled recognition check + an automated `nav_grammar` **zero-duplicate-glyph lint**.

---

## 3 · Master Tool, Section & Icon Registry

### A. The Five Places (Bottom Bar / Desktop Rail — Locked Order)

| Place | Brand Role | Icon ID | Bespoke Glyph Metaphor |
|---|---|---|---|
| **Fretboard** | Interactive visual instrument | `fretboard` | Nut bar + 3 strings + solid accent note dot |
| **Library** | Readings, Songs, Chords & Glossary | `library` | Three books on a shelf, centre spine accent |
| **Stand** *(Home)* | Daily lead sheet, Resume & Pins | `stand` | Sloped music-stand desk with score rules & tripod legs |
| **Practice** | Skill Areas, Courses & Drills | `practice` | **Start-repeat sign (`|:`):** heavy bar, light bar, two accent dots (`ADR-071`) |
| **Jam** | Live band, charts, tones & grooves | `jam` | Acoustic plectrum (solid accent when active) |

### B. Global Shell Utilities (Top Bar)

| Tool | Role | Icon ID | Bespoke Glyph Metaphor |
|---|---|---|---|
| **Key Chip** | Global Key, Scale, Instrument, Tuning, Capo, Hand | `key` | Engraved sharp-sign lattice (`♯`) |
| **Pulse** | Global Metronome & Tempo (`M` / `ADR-071`) | `metronome` | Pyramid metronome with live swinging pendulum arm (migrated off Practice) |
| **Tuner** | Chromatic & Instrument Tuner | `tuner` | Tuning fork with solid accent base node |
| **Find** | Scoped Global Search (`All·Practice·Library·Terms·Chords`) | `search` | Precision loupe glass |
| **Pin** | Save exact room snapshot to Stand | `pin` | Drafting pushpin (solid when pinned) |
| **Settings** | Display, Sound Quality, Haptics, Backup | `gear` | 8-tooth precision gear |

### C. Fretboard & Harmony Studio Tools

| Memorable Name | Location / Route | One-Line Craft Job | Icon ID | Bespoke Glyph Metaphor |
|---|---|---|---|---|
| **The Neck** | `Fretboard › Neck` (`Whole neck \| One string`) | See and pluck the live scale anywhere on your neck | `neck-whole` | 3-string fret grid with vermilion tonic square |
| **Box Atlas** | `Fretboard › Boxes` (`CAGED/FDCAG · 3NPS · Rectangle & Stack`) | Compare every hand position side by side | `box-atlas` | Overlapping rounded hand-frame windows, active frame accented |
| **Chord X-Ray** | `Fretboard › Chords` (`Chord tones \| Voice leading` + `Ghost scale`) | See chord inversions & guide tones glowing over the scale | `chord-xray` | Solid chord-root diamond nested inside hollow dashed scale circle |
| **Mode ruler** | `Fretboard › Harmony › Modes` (`sliderule.js`) | Slide the 7-note scale strip across any tonic & hear modal colour | `mode-rule` | Drafting vernier slide rule with 7-window cutout & accent notch |
| **Circle of Fifths** | `Fretboard › Harmony › Circle` (`circle.js`) | Navigate key gravity, fifths, tritone subs & borrowed chords | `fifths-compass` | 12-tick wheel with highlighted 7-wedge keyhole arc |
| **Formula Ribbon** | `Fretboard › Show › Formula ribbon` (`fb-ribbon.js`) | Toggle any of the 12 scale degrees live on the neck | `formula-ribbon` | Horizontal 12-semitone tape strip with solid tonic square |
| **Interval Calliper** | `Fretboard` (`Alt/Shift+drag` / long-press / toggle) | Measure exact interval distance, inversion & B-warp between two frets | `calliper` | Draftsman's divider calliper spanning two note dots |
| **Unfolding Scale** | `Library / Fretboard` (`fold` Continuous Scale lab) | Watch one 1D step pattern fold into every box on the neck | `unfold` | Continuous ribbon folding cleanly across parallel strings |
| **Campanella View** | `Fretboard` (High-G Ukulele mode) | See harp-like cross-string melody paths that ring together | `campanella` | Cascading bell-arcs stepping across 4 strings |
| **Stand Focus** | `Fretboard` Zen toggle | Collapse all chrome to pure neck + transport on a music stand | `zen-focus` | Four corner crop marks framing one quiet horizontal line |

### D. Practice v4 · Six Theory & Skill Areas (Courses + Tools)

Each Practice Area is a cohesive mini-studio with a **memorable domain name**, a **bespoke area emblem**, a **structured guided course** (which orchestrates every tool in that area), and direct access to all tools inside it:

| # | Area Name | Area Emblem (`icon`) | Guided Course Title | Tools Inside (Memorable Tool Name + Icon) |
|---|---|---|---|---|
| **1** | **Fretboard Geography** | `area-geo` (compass-fret crosshairs with root square) | *The Unmapped Neck → Instant Landmarks* (8 steps) | **Note Finder** (`spot`) · **Formula Builder** (`build`) · **Unfolding Scale** (`unfold`) · **Interval Calliper** (`calliper`) |
| **2** | **Scales, Shapes & Modes** | `area-scales` (3 interlocking stepping stones climbing diagonally) | *Breaking Out of Box 1* (10 steps) | **Scale Shapes** (`shape`) · **Shape Connections** (`caged` / `FDCAG` on uke) · **Arpeggio Outlines** (`arpeggio`) · **Mode ruler** (`mode-rule`) |
| **3** | **Chords & Voice Leading** | `area-chords` (3 stacked voice-leading nodes connected by smooth ties) | *Open Grips to Effortless Voice Leading* (10 steps) | **Chord Changes** (`changes`) · **Triad Chains** (`triad`) · **Fade & Carry** (*Learn This Progression*, `fade-carry`) · **Chord X-Ray** (`chord-xray`) |
| **4** | **Rhythm, Groove & Picking** | `area-rhythm` (syncopated beat beam with accent pulse on beat 2 & 4) | *Internalizing the Pocket* (9 steps) | **Strum Lab** (`strum`) · **Gap Click** (*Keep the Time*, `hold`) · **Clean Picking** (`picking`, twin alternating strokes — never a pick!) · **Pocket Grid** (`pocket-grid`) |
| **5** | **Functional Ear Training** | `area-ears` (acoustic ear wave resolving to a solid tonic square) | *From Guessing to Hearing Home* (10 steps) | **Tonal Gravity** (*Hear the Degree*, `gravity`) · **Interval Ear** (`interval`) · **Chord Ear** (`chords`) · **Rhythm Dictation** (`echo`) · **Echo & Play Back** (`phrase`) |
| **6** | **Improvisation & Changes** | `area-improv` (melodic arc landing on a chord-root diamond) | *Playing the Changes Like a Musician* (8 steps) | **Target the Chord** (`target`) · **Call & Answer** (`answer`) · **Live Progression X-Ray** (`prog-xray`) · **Jam Studio** (`jam`) |

### E. Library & Jam Studio Branded Surfaces

| Memorable Name | Location | One-Line Craft Job | Icon ID | Bespoke Glyph Metaphor |
|---|---|---|---|---|
| **Behind the Song** | `Library › Behind the Song` (featured collection & tag) | Real hit songs dissected into one playable theory breakthrough | `behind-song` | Score stave + focal loupe ring over highlighted measure |
| **Chord Book** | `Library › Chords` | Every playable grip, inversion & tuning-accurate chart | `chord-book` | Upright 4-fret miniature chord stamp with root diamond |
| **Field Glossary** | `Library › Terms` | 300+ musical terms with instant audio & instrument notes | `glossary` | Tabbed index card with accent corner pip |
| **Tone Rack** | `Jam › Build › Band` (24-Rig 6-Bank + `Tweak Rack…`) | 24 studio amp/pedal rigs with 4 macro knobs & full rack | `tone-rack` | Amplifier faceplate with 3 rotary knobs + jewel lamp |
| **Spice Dial** | `Jam` Layer-2 Reharm (`Straight · Colorful · Spicy`) | Add tasteful modal substitutions & extensions with one tap | `spice-dial` | 3-detent rotary dial with accent indicator needle |
| **Band Arc** | `Jam › Build › Arrangement` (`EnergyConductor`) | Shape verse-to-chorus band intensity automatically | `band-arc` | Dynamic hairpin/swell contour line |
| **Pocket Grid** | `Jam › Build › Drums` | Printed cut-paper beat sequencer & groove humanizer | `pocket-grid` | 4×4 matrix of crisp beat tiles, beat 1 solid accent |

---

## 4 · Rollout & Lint Enforcement

- **Conv 06 (`S3` + `M`):** Ship `metronome` (`Pulse`) on the top bar, `practice` start-repeat sign (`ADR-071`), and Jam/Harmony branded icons (`tone-rack`, `spice-dial`, `band-arc`, `pocket-grid`, `fifths-compass`).
- **Conv 07 (`FB3` + Practice v4):** Ship all 6 Practice Area emblems (`area-*`), tool icons (`chord-xray`, `mode-rule`, `formula-ribbon`, `fade-carry`, `picking`, `gravity`, `campanella`, `behind-song`), and apply finalized lexicon labels across Practice, Fretboard, and Library.
- **Conv 08 (`FB4`):** Ship `calliper` and `Listen` audio input badge icons.
- **Automated Gate (`nav_grammar`):** Assert that every icon ID in `15-fw-icons.js` is unique across active destinations and tools (zero shared glyphs) and that retired pre-lexicon labels never reappear in shipped UI.
