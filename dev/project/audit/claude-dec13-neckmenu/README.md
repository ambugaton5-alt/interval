# The fretboard's tool menu · research and redesign · 13 December 2026

Owner: “All of the important tools are hidden in an unlabeled drop menu.” This folder holds the research, the old and new inventory, and the checks. The rule that came out of it is in [NAVIGATION.md › Neck tools](../../../design/NAVIGATION.md).

## What was wrong

Every neck except Jam's ended its toolbar with an unlabelled **⋯**. `ivNeckBar` filled it with the same fretboard list on every neck: about 25 items in six groups (Tools, Box System & Geometry, X-Ray & Overlays, Neck & Orientation, Practice & Bridges, Share & Print). That list also appeared on Intervals and on the hosted lens views, where most of it did nothing.

- **Hidden.** Measure (the Calliper) and Compare were only in ⋯, and nothing on the bar showed when either was on.
- **Repeated.** Formula ribbon, triads, octaves and campanella were in both Show and ⋯. The box system was in both Box display and ⋯, under different names (“3 per string” and “3NPS boxes”). Live Listen was on the bar and in ⋯ twice (Mic, MIDI), although Settings has owned the input since 12 Dec.
- **Dead on some necks.** Ghost scale rings did nothing on the Neck tab, and box geometry did nothing on Intervals.
- **Mixed kinds.** On/off toggles, one-shot actions, navigation and exports sat in one list. Ticks were typed into the words (“✓ CAGED boxes”).
- **Jargon.** Interval Calliper, “+2 Colour Notes → Mode”, B-warp shear, 3NPS 3-Chunk Outlines (X / Y / Z), Concept lab, “fb.v1 view” and “archival Folio”, mostly in Title Case.

Before: [phone menu](shots/before-phone-neck-more.png), [phone bar](shots/before-phone-neck.png), [desktop menu](shots/before-desk-neck-more.png).

## Research in brief

Three research passes on 13 Dec 2026 looked at user sentiment, pedagogy and learning science, and competitor apps with design guidelines. Their sources are cited below. Evidence quality is flagged where it is thin.

**What players say.** I couldn't reach Reddit directly, so this draws on HN Show threads, the BassBuzz and Troy Grady forums, and App Store and Chrome Web Store reviews. These are small samples: read them as patterns.
- **Change constantly:** key and scale, position or box, label mode, hear it.
- **Set once:** tuning, handedness, spelling, theme. Players want these findable and saved.
- **Commonest frustration: options hidden in menus.** Fretful's pentatonic looked like it was missing notes until the user found an “all” filter. StringScales users asked for a left-handed mode that already existed. Fretboardfly's bass option was “hard to find”.
- **Second frustration: busy screens.** The best-loved small tools are praised as uncluttered.
- **Share and print:** wanted, with weak support.
- **Live listening:** rarely asked for. Where it exists, people complain about detection.

**How fretboard theory is taught.** This is practitioner consensus (JustinGuitar, Fretboard Logic SE, Ted Greene, Goodrick), not trials.
- **The usual order:** notes and octaves, then one box and the whole neck, then degrees and intervals heard before they are named, then CAGED with the pentatonic inside the major scale, then triads and chord tones in the box, then guide tones and voice leading.
- **CAGED vs 3NPS** is opinion on both sides. Pick one default and offer the other as a switch.

**Learning science.**
- **Retrieval beats rereading** (Roediger & Karpicke 2006; Bjork). Blank labels should be easy to reach.
- **Coherence and split attention** (Mayer; the Cambridge Handbook). Keep the default plain, one overlay at a time.
- **The expertise reversal effect** (Kalyuga 2007). Support that helps a beginner hinders an expert, so advanced overlays go one level down rather than away.
- **Interleaving helped advanced clarinettists** (Carter & Grahn 2016), but with only 10 players.

**What other apps do.** Guitar Dashboard and Oolimo were checked live; the rest come from docs and store copy.
- **Labels:** a single 3–4-way choice, one tap away.
- **Tuning and handedness:** behind a gear or in Settings.
- **No overflow:** none of these apps put 20 commands behind a bare ⋯.
- **muted.io** has no overflow at all and turns the neck vertical on a phone.
- **Guitar Pro and muted.io** add command search as an escape hatch.

**Design guidance.**
- **Hidden navigation costs use.** NN/g's hamburger study found people used hidden navigation in about 27% of desktop sessions, against about 48–50% when it was visible, and it was at least 39% slower.
- **Name the overflow and group it** (NN/g on contextual menus; Apple HIG Menus and Toolbars). Group by function and keep each group to about five items.
- **Toggles show their state** with a tick (HIG Menus).
- **Theory tools have no standard icon,** so they need words (HIG Toolbars; NN/g on icon usability).
- **About 4–5 visible controls on a phone** (NN/g; HIG segmented controls).
- **Hick's law is a weak basis for item caps.** People scan, so grouping matters more than count.

## What changed

| Old ⋯ item | Now |
| --- | --- |
| Compare parallel scale | **Compare** key on the bar (wide) / Tools › Explore › “Compare with C minor” (narrow). While on: a **Comparing** key, the key chip names the scale, and the existing **Drone** key appears beside it. |
| Interval Calliper (measure 2 frets) | **Measure** key (wide) / Tools › Explore › “Measure two notes”. While on: **Measuring**. |
| CAGED / 3NPS boxes | Box display › Box system only. |
| Rectangle & Stack; +2 Colour Notes → Mode; 3NPS 3-Chunk Outlines | Box display › Outlines: “Rectangles and stacks”, “Mark the two colour notes” (while rectangles are on, 7-note scales), “Three-chunk outlines” (3 per string only). |
| Concept lab → Continuous Scale | Box display › Outlines › “How the boxes join into one scale”. |
| Preview All-Fourths (B-warp shear) | Show › Guides › “Where the B string shifts” (not on re-entrant tunings). |
| Formula ribbon, Ghost scale, Triads, Octaves, Campanella | Show only. Ghost is the Chords page's “The scale behind it”; it did nothing on the Neck tab. |
| Live Listen (Microphone / Web MIDI) | Removed. The Listen key stays; Settings › Playing & input chooses the input. |
| Portrait vertical neck; Focus mode | Tools › This view: “Upright neck” (phone), “Focus mode”. |
| Zoom in / out / fit; Describe this diagram (Chords) | Tools › This view; Describe is now “Describe it in words”. |
| Drill this view; Jam in this view; Concept lab → Library | Tools › Take this view: “Practice it”, “Jam over it”, “Read about it”. |
| Copy Snapshot Link; Export Folio SVG; Print Folio Study Sheet | Tools › Share: “Copy a link”, “Save as a picture”, “Print a study sheet”. |

**What each neck's Tools menu now holds:**
- **Neck and Boxes:** Explore (narrow only), This view, Take this view, Share.
- **Chords:** the same, with zoom and Describe under This view.
- **Intervals:** This interval (Compound, Hear the inversion) and Focus mode.
- **One string and the hosted lenses:** their Box system and Focus mode.
- **Jam:** its menu is now named **Options**, with the band's settings under “Fingering system” and “While you play”.

After: [phone bar and Tools](shots/after-phone-neck-more.png), [phone while comparing](shots/flow-phone-compare.png), [Box display](shots/flow-phone-boxes.png), [Chords Tools](shots/flow-phone-chords-tools.png), [desktop Tools](shots/after-desk-neck-more.png), [desktop measuring](shots/flow-desk-measure.png), [desktop comparing](shots/flow-desk-compare.png), [808 × 325](shots/after-side-neck-more.png).

**Kept compatible.** These stay as they were:
- the summary's `data-k` (`<bar>-more`) and its `title="More neck tools"`;
- every item value (`fb-calliper`, `fb-compare`, `ov-*`, `inv`);
- Show and Box display values;
- every state key in `fb-state.js`.

The wide-screen keys are `<bar>-key:fb-calliper` / `-key:fb-compare`, so a selector ending `:fb-calliper` still finds the visible control.

**Sources changed:**
- `dev/src/page/module/07-library-stand-practice.js`: `ivMenu` (`checked`, `cls`, `icon`, taller menus), `ivNeckBar`, `window.ivFbSnap`
- `06-fretboard-place.js`: Chords Show and Tools
- `05-udf-studio.js`: the Intervals heading
- `dev/src/lenses/src/atlas.js`: Show guides and Box display only
- `dev/src/page/blocks/60-iv-nav.css`
- `dev/src/fretboard/fb-svg-layers.js`: Drone wording only
- regenerated outputs

## Checks

- **Interaction checks** with [`flow.cjs`](flow.cjs) (Playwright, muted Chrome) at 412 × 749 and 1366 × 768, on the shared build, with 0 page errors. All 18 checks passed:
  - Compare is in the menu only on narrow screens, and nothing repeats Show, Box display or Listen.
  - Compare switches C major to C natural minor and back, and its key hides again on narrow screens.
  - Measure toggles, and its key reads Measuring.
  - Box display has Outlines, and Show has the B-string guide.
  - The menus on Chords, Intervals, One string and Jam were listed and read.
- **Layout** at 412, 808 and 1366 with [`shots.cjs`](shots.cjs): no horizontal overflow. The phone bar stays at two rows. While Compare is on, the Drone key wraps to a third.
- **Build and suites:**
  - `build_node.mjs check`: PASS.
  - `run.mjs --browser`: 8/8.
  - `one_print_neck.cjs` (Show guides by value): PASS against the copy.
  - `interval_lights.cjs` (Intervals `inv`): PASS.
  - `run.mjs`: 5/6. `music_pilot.mjs` expects style `pulse` and gets `ballad`, from the band rewrite, unrelated to the menu.
- **Not checked:** a physical phone, a screen reader reading the new ticks aloud, large text, the printed sheet and the SVG export after the rename.

## Open for Owner

1. **Blank in one tap.** The research points hardest at making hidden labels (Recall) one tap away; today it is Labels › Blank, two taps. A small “Hide names” key on the bar is the obvious move, at the cost of one more key on a phone.
2. **Command search.** Find (`/`) could list the neck tools (“measure”, “compare”, “print”) as a second way in.
