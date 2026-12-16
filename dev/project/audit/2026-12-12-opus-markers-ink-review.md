# Porcelain markers and the fretboard ink plan · second review

**Opus · 12 December 2026 · integration/dec11 at bc21e71 (dirty) · read-only review**

Chris asked for an audit of ChatGPT’s new markers (Visual Astra’s [porcelain family](../../render/truth/set-1121/live-03/README.md), Android Preview 2) and its [ink plan](../../design/FRETBOARD_INK.md) with the [first playable pass](../../render/ink/README.md), ranked by how much each change would improve the app. This also answers Astra’s three questions to Opus: the [inventory](../../render/ink/INVENTORY.md), the Y/Z names and the bracket comparison.

**What I checked.** The live-03 proof PNGs and `report.json`, the ink frames, `porcelain-v3/family.js` and `family.css`, the Jam ring rule, the plan and inventory. Images magnified, crops in [claude-dec12/ink2/](claude-dec12/ink2/). Body-versus-paper luminance measured with [sample.ps1](claude-dec12/ink2/sample.ps1) on the 412 × 749 proofs. **Not done:** I ran no browser, built nothing and did not rerun Astra’s tests. No phone, no listening. Everything below is from Astra’s own saved frames and the sources.

## What is good

The ink pass took the first review seriously. It tags drawn leaves instead of hiding groups, keys the cache on path data, composes ancestor opacity and tests against an independent no-WebGL oracle. That oracle reached 100%, 100% and 99.99% coverage with clean returns. The crossing works: the red guide disappears under G and comes back in the same place ([crop](claude-dec12/ink2/crossing-zoom.png)). The Calliper is now print beside its line. By day, the porcelain family is the most convincing set of markers so far. The jade root, black chord tones and cobalt hex separate in greyscale by shape and value, and the struck G’s lit letter and gold rim read clearly as “sounding” ([close-up](../../render/truth/set-1121/live-03/proof/chord-hit-light.png)).

## Ranked changes

### 1 · At night the markers rank backwards — porcelain family, most important

On the night Jam proof, the black chord tones almost vanish into the board. The “also fits” scale notes are the most visible faces.

| Body against paper, 412 × 749 | Day | Night |
| --- | ---: | ---: |
| Black chord tone (E) | 12.3 : 1 | **1.04 : 1** |
| Jade root (C) | 7.5 : 1 | 1.34 : 1 |
| Pearl / smoked scale note (A) | 2.0 : 1 | **2.3 : 1** |

Approximate WCAG ratios from 7 × 7 px body means. Only the beige letter and a thin rim separate a chord tone from the night paper. Jam’s caption says “Aim for E and C”, and those are the faintest pieces on the board. In the ink pass’s night F → Fm strike, the two silent A♭ markers at fret 4 nearly disappear. That moving third is the whole point of the example ([frame](../../render/ink/frames/jam-night-lit-Fm-strike.png), [crop](claude-dec12/ink2/write-dark-zoom.png)).

**Change.** Make salience follow the role in both themes. Visual emphasis should run root, then chord tone, then scale note. The simplest version keeps black porcelain by day and uses bone or ivory for chord tones at night, with the smoked pearl moved darker. Alternatively, keep black and give it a pale paper well or a wider rim. **Test** to add to `live-03/check.cjs`: in each theme, rank pieces by body-to-paper contrast and require that order. Today it fails at night, which is the point. Chris judges the look on his phone at night.

### 2 · A quiet note sounding on pearl looks like a different marker

The three-note strike in `report.json` includes the A at string 6, fret 5, at intensity 0.35. That pearl body turns cream (`pearl.lamp = [1, .68, .34]`) without a halo or a lit letter ([crop](claude-dec12/ink2/hit-light-zoom.png), bottom). Cream already means two other things: the Ivory finish’s resting chord tone (`#ead7bd` in `family.css`) and the empty-cell visit, which `glaze()` paints as pearl. A player reads a change of material, not sound.

**Change.** Give every body the same sound signature: the letter and the inset rim light, as they already do on black. Cap how far the body tint moves. **Test:** a struck pearl at 0.35 must differ from a silent pearl in greyscale and stay outside every resting role’s colour by a set ΔE.

### 3 · Reflections use the channel reserved for roles

At rest in Write, F, E and G show green crescents on their lower shoulders. They are reflecting the neighbouring jade diamonds ([crop](claude-dec12/ink2/write-dark-zoom.png)). Outlined comparison notes carry their code in a coloured shoulder band ([outline proof](../../render/truth/set-1121/live-03/proof/outline-light.png)), in that same place. At 20 px, a 1–2 px green crescent reads as a band or a glow. `check.cjs` tests only the central half (`core 0`) and lets the rim change by 66–73 levels. That rim is exactly where the code lives. My earlier 1 : 3 brightness ratio would not catch this, because the hue is the problem.

**Change.** Let passive return change value but not hue, or turn it off below about 24 px faces. **Test:** no silent face’s shoulder hue may move toward any role hue at rest.

### 4 · The ring promises more than it draws — Jam, already in production

The key says “in G, coming next”. The ring set is the next chord’s tones already in the current chord, plus its guide tones (`08-jam-boot.js`, sets `C` and `T` at about line 4415, used at 4449). D, the fifth of G, gets no ring. The caption under the board says “C and E sink to B and D”. A beginner sees the caption name D, finds no ring on D and concludes D is not in G. This is the cheapest high-value fix in this review.

**Change.** Build the caption and the rings from one set. Either ring every note the caption names, or change the key to the narrower meaning. My wording: “stays or leads into G”. Opus drafts the words, and Astra owns the code.

### 5 · Withdraw my bracket proposal: it collides twice

The bracket study ([frame](../../render/ink/frames/jam-day-lit-brackets.png), [crop](claude-dec12/ink2/brackets-zoom.png)) draws `( G )`.
- **In tablature, parentheses already mean a ghost, optional or held note.** Guitarists will read that meaning first.
- **The new bend gauge draws the same pair of opposed arcs, lit orange** ([crop](claude-dec12/ink2/bend-zoom.png)). If brackets carry the relationship, a bend lock and “in the next chord” share one glyph.

**Change.** Keep the full ring, then open only the arc that would touch a neighbour. A ring with one gap still reads as a ring. Draw the bend gauge on the bend’s own axis, across the strings, as short ticks at the target height, instead of left and right of the piece. Chris chooses between the full ring and the gapped ring from 22 px frames. Ask a plain question: “Which of these says ‘this note is also in the next chord’?”

### 6 · Black means two things across tabs

In the porcelain Jam, black means chord tone and pearl means scale. On Shapes in the ink build, every scale note is still black ([Shapes frame](../../render/ink/frames/trial-measurement.png)). My first review found this collision (C3), and the porcelain family now builds it into the materials. I did not check whether Preview 2 paints Fretboard necks in porcelain. **Change:** settle one role-to-body table in [MARKERS.md](../../design/MARKERS.md) for the whole app before any wider adoption. Make Shapes’ scale notes pearl too. Judge Jam and Shapes side by side.

### 7 · Inlays look like the key’s “also fits” symbol

In both trial builds, the inlays between strings 3 and 4 are small hollow circles. The key uses a hollow circle for “also fits”, and Jam uses an empty ring for a coming note. At fret 5 the inlay is squeezed between the C diamond and the G, where it looks like a fourth piece. MARKERS.md says an inlay is a solid ink dot between strings. **Change:** print solid inlays as the canon says. I did not check whether production also draws them hollow.

## The ink plan and its build

**8 · Land the correctness fixes; stop stacking patch builds.** Three assemblers (`ink-preview`, `porcelain-v2`, `porcelain-v3`) patch the same snapshot. Together they touch `folio-lit.js` (+12 KB), `19-fw-script.js` and the Calliper, and Android Preview 2 already combines all three. The printer fixes have tests and change nothing visual: tagged hiding, `path`/`polygon` support, the geometry key, ancestor opacity and live-centre guide selection. They belong in real sources now, while the materials stay opt-in. Each extra study layered on a snapshot adds merge work later.

**9 · Production is drawing wrong triad lines.** Astra found that 161 of 184 Triads-in-box ties ended on hit-rectangle corners, not notes. They are invisible on the lit board only because the whole group is lost there. Without WebGL they are visible, and wrong. The fix also changes the Rectangle stack from 12 polygons to 36, and the lit change doubles to 156,012 px. That is a change to what a guide teaches, not only how it renders. **Opus should check the 36 shapes musically** before it lands. Ship the centre fix as its own small change.

**10 · The oracle is not protected.** The reference is pinned to the dirty page `a807e7768aee` and is regenerated from it. The README says to “reassess” it once the original changes. Save the reference masks as fixtures now. Meanwhile the checkout holds 101 modified tracked files and 1,882 untracked files, including 846 MB under `dev/render/`, all on OneDrive with nothing committed. A clean clone holds none of this work. **For Chris:** allow a local commit of sources, tests and fixtures to a branch, with renders left out or ignored. Pushing remains a separate decision.

**11 · Phone cost is unmeasured.** Desktop raster cost was 0.5–2.7 ms per guide in the phone-sized viewport. A phone CPU is several times slower, and several guides redraw during a pan. Rerun `--guides` with 4× CPU throttling and record the cost while panning, with cached print in use. Put that number beside the [device budgets](../ROADMAP.md#device-budgets).

## Astra’s three questions

- **Y / Z.** Studio’s Build rail (`05-udf-studio.js:209–210`) uses Y = H–W and Z = W–H. The chunk renderer (`fb-svg-layers.js:342`) reverses them. **Keep Studio’s convention** because it is the teaching surface and already shows the steps. Change the renderer. Where space allows, print “H–W” rather than a bare letter. Chris is a beginner, and a letter alone tells him nothing.
- **Brackets.** Withdrawn, see 5.
- **Inventory.** It is complete enough to start. Add three items:
  - Jam’s named ghost rings for notes coming next (head 2), with a defined surface. They should be ink on paper, not a pearl body. `glaze()` gives `.k-ghost` a ruled body when it is `.is-bx`, and otherwise follows its role. Check which one appears in Jam.
  - Inlay form against MARKERS.md (7).
  - The caption and ring source agreement (4).

## For Chris, in order

1. Night Jam on your phone. Can you find the notes the caption tells you to aim for? (1)
2. Which form says “also in the next chord”: full ring or gapped ring? (5)
3. Commit the local work to a branch, yes or no? (10)
