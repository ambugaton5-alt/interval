# Folio realism · a photograph of a working instrument

**12 December 2026 · Proposed priority for every visible change**

At playing distance, the player should see ink sunk into paper, a cut edge on a key, and a note marker resting on that same sheet. Tap the marker. Its material should stay recognisable as it lifts, lights the print and the neighbour beside it, then settles. The player can still name the note at the brightest instant.

**First design review** — Compare four [physical marker token constructions](#physical-marker-token-exploration) with today’s markers at actual playing size. Narrow the field on the real neck before committing to one family.

**First integrated review** — Show the chosen set in Jam alongside today’s build and the physical reference. Keep the improved layout fixed. Include day and night, one enlarged detail and a moving sequence. Get this scene convincing before carrying the treatment across Interval.

## What the current checks miss

On 12 December, [the marker test](../tests/marker_pixels.cjs) passed all six cases in Chrome 158 at 1366 × 768, 1×. All eight day and night D♭ and C♯ crops matched the [11 December captures](../project/audit/dec11-pixels/README.md) pixel for pixel. The C tap crops differed, but the test samples once the lit layer covers the letter. The attack time varies. This evidence settles label stability in those cases. It cannot date a loss of realism.

At actual size my eye reads the day C as a red square with a bright border. At night the far-right markers have very distinct dark silhouettes beside them. Test whether the lit finish survives and whether the shadow still connects to the base. These are visual questions, pending matched frames.

Three parts of the rendering deserve a closer look.

- [Folio's resting markers](../src/folio/folio-lit.js) distinguish lacquer, ceramic, ebony or bone, brass, cotton and vellum. The [sounding pass](../src/page/blocks/19-fw-script.js) has its own treatment of dye, transmission, rim and inscription. Compare the same object through the handoff, especially where a highlight or bevel disappears.
- [The offline rig](../render/truth/README.md) defaults to a closed lantern on thin stock. The source records Chris's later choice of a frosted bulb below the lifted piece. Its [December 5 report](../render/truth/baseline-2026-12-05/report.md) predates the current materials. Keep that history. The old rim, ink and face errors are leads only.
- The [page light](../src/folio/page-light.json) already feeds CSS and shader gradients. Lamp coordinates also appear in shader, live shadow and offline scene code. [Jam](../src/page/blocks/58-iv-jam-v2.css) adds local highlights. Check them in the same frame as the neck. Layout prototypes with a drawn neck can answer layout questions only.

## Work in order

| Step | Work and evidence required to advance |
| --- | --- |
| 1 · Set the reference | Capture the scene below from a named build in a disposable profile. Pair it with real close-up photographs of comparable printed stock, cut edges, polished pieces and a diffused light under a piece. Use original or cleared references and record their source, scale and lighting. Match angle and shadow direction. Use the photographs to reject implausible materials even when the simulation agrees with itself. |
| 2 · Match the scene | Extend [capture](../render/truth/capture.py.txt) and [scene](../render/truth/scene.py.txt) to record the actual outline, material, print, thickness, lift, light position, exposure and time. Start with `R0_LAMP=frost` and verify the display curve against each live pass. Set paper exposure and source power once per lighting setup, then hold both fixed across versions and states. Preserve the original fitted report separately. Version changes to the reference under ADR-065 and record them in the change log. |
| 3 · Explore physical marker tokens | Compare four constructions under matched light, test the strongest on the real neck and choose a family with Chris. Carry its profile, lettering and light path into the next step. |
| 4 · Build one complete scene | First match the bare sheet and printed line. Add a resting marker from the chosen set, its neighbour and a pressed key, then light the note. Compare each addition with its reference. Reuse one description of shape, height, finish and light for resting and sounding passes. Review the full frame and motion on the phone. If it still reads as an illustration, isolate the first unconvincing layer and repeat this step. |
| 5 · Extend the materials | Cover each role in the chosen marker family and each control state below. Keep [marker meanings](MARKERS.md), [depth rules](CUT_PAPER.md) and [Folio](FOLIO.md) intact. Build one shared specimen from production components. Replace local imitations as each family passes. |
| 6 · Carry it through the app | Review Jam Play and Write, Fretboard and its legend, Note Finder, a Library lesson and the Stand in that order. Include charts, Circle, sheets, Settings, track and rig controls. Record a pass or an open defect for each surface in both themes. A passing Jam scene alone leaves this work open. |

## Physical marker token exploration

**What would you pick up off the sheet?** Explore four ways to make the same set of pieces. Start with a close photograph of a comparable object and draw a cross-section of each proposed token. Show the face, inscription, bevel, sidewall, underside, point of contact and the path from the frosted bulb to the eye and the paper. A shape that works only because its outline glows needs another design pass.

| Construction to try | What gives it character | What happens when it sounds |
| --- | --- | --- |
| Die-cut bookbinder’s board | Dyed face paper over a layered cotton core, a compressed shoulder and a letter pressed into the tooth. | A thin paper insert diffuses light. The core stays dense and the cut fibres catch a little bounce from the page. |
| Inlaid instrument keys | Finely chamfered ebony or pale bone with an inset letter. A flush joint and a satin finish catch the window across the face. | A translucent inlay seated in a through-cut carries the light. The opaque body casts a shadow across the pool. |
| Kiln-glazed ceramic | A shallow crown, a softly rolled lip, pigment beneath a continuous glaze and a small unglazed foot. | The foot interrupts the cast light. The thinner porcelain edge transmits a little warmth while the room reflection stays visible. |
| Enamel and frosted glass | A narrow machined brass bezel holds a coloured enamel face with a flush glass aperture. Test a flat lens against a very shallow dome. | The aperture spreads the source. Look for subtle refraction at the curved edge, a crisp metal reflection and a legible centre without glare. |

**Keep the music constant.** Make a home square, chord-root diamond, tone circle and colour hexagon for every family. Keep the same footprint, type size, upright inscription, role colours and playing position. Include a thin passing chip, an outline and single and double rings beside them. A decorative rim must never read as a relationship ring. Check the [marker key](MARKERS.md) in greyscale.

1. **Compare the forms.** Render each profile in the same neutral matte finish under raking light. Look at thickness, corner radius, contact and weight. Show a low side view for diagnosis and the actual playing view for the decision. Keep the best profile for each construction.
2. **Compare finished sets.** Restore the proposed materials. Put every set and the current production markers on the same printed neck under fixed day and night lighting. Use the [existing marker workbench](mocks/markers-rd-workbench.html) for comparison controls and enlarged details. Capture the control from the current app because the workbench has its own renderer. Show phone-size stills first, then detail crops and cross-sections.
3. **Test the strongest two in motion.** Take up to two credible families into an isolated copy of the real neck. Run the F to Fm scene below, a dense scale, C♯ and D♭, and degree labels. Watch a single tap, overlapping notes and release. Reject a family if it needs larger markers, stronger lighting or a different camera to look convincing, or if its material identity disappears as the note lights.
4. **Choose the construction.** Show Chris the unlabelled sets in shuffled order. Ask which looks physically made, which feels at home on Folio’s paper, and which is easiest to follow while playing. Record the reasons separately. A family must pass all three and the existing legibility checks. If none does, revise the weakest feature and repeat. Treat a proposed hybrid as a new set to compare.

**Output** — Save the comparison sheet, motion clips and decision alongside a dimensioned profile for the chosen set. Record thickness and bevel relative to face width, surface finish, inscription depth, optical layers, light path, day and night variations, and what Standard quality can simplify. Use this specification for both the offline reference and the live Jam prototype. Choosing a design leaves the integrated scene review open.

## The first Jam scene

Use the roadmap's C–F–G–C in Jam. Change F to Fm. Follow A down to A♭ beside a held tone. Keep the chart, one pressed control, printed strings and a sheet edge visible. Also tap one home marker in isolation on Fretboard. Use actual playback for timing and a frozen clock for comparison frames.

Capture rest, early attack, 180 ms, sustain, release and settled rest. Add an idle position change at mid-travel, a bend and two notes sounding together. Repeat near and far from the night lamp. Save full frames and crops with build hashes, viewport, pixel ratio, font readiness, actual quality tier and renderer. Reject a capture if a layer failed to load.

### What should be visible

| Surface | Convincing evidence | Reject when |
| --- | --- | --- |
| Sheet, keys and cloth | Rag fibres stay anchored to the sheet. Bristol shows its own cut edge and finer tooth. Cloth has a weave. A pressed key loses height and its shadow tightens. | The same noise floats over every surface, repeats visibly, swims during scroll or changes scale on rotation. |
| Ink and lettering | Printed lines follow the tooth with slight coverage variation. The paper and pigment respond differently to grazing light. Engraving catches light on one lip. Glaze reflects continuously over an inlay. | Text looks pasted on, blurred or self-lit. A fine accidental fills in. A string disappears in the pool. |
| Markers and reflections | The chosen set follows its physical reference. Glaze reflects a broad source, satin inlay has restrained sheen, brushed brass a directional reflection, cut board a fibrous edge. Test the finishes actually used. | Every piece has the same glossy stripe, outline or apparent thickness. The finish changes when sound starts. |
| Emission, diffusion and refraction | Light escapes beneath a lifted note, spreads through translucent stock and tints the facing edge of a neighbour. Opaque bodies block it. Compare refraction through clear curved layers against the trace, preserving a subtle displaced highlight only where visible at playing size. | A uniform halo crosses an obstruction, every face turns white, or opaque paper bends the image behind it. A silent neighbour looks like a second sounding note. |
| Contact, cast shadow and motion | Shadows start at contact. Lift increases separation and softens the edge. Direction follows the window by day and the low lamp by night. Moving, fading and pressed pieces carry their shadows on the same frame. | A resting piece floats, a second dark copy appears, or a shadow lags, pops out or survives the note. |

Keep scrollable surfaces in CSS with element-bound textures and pre-rendered edges. Use live shading where objects move. Generate both from the same lighting and material values. Keep path tracing offline. See [ADR-041, 044, 065 and 092](../project/DECISIONS.md).

## How a change earns approval

1. **Compare fixed regions.** Separate paper, ink, face, glyph, bevel, contact, cast shadow, nearby light and neighbour. Report colour error (ΔE₀₀), highlight clipping, shadow direction and softness, grain scale and light falloff. Compare the whole motion sequence for drift. Repeat the unchanged capture to measure noise. For the first scene, require improvement toward the physical reference beyond repeat variation without degrading another region. After approval, freeze per-region tolerances against that scene. A good average cannot excuse a bad glyph.
2. **Prove the checks catch flattening.** In test copies remove tooth, replace a cast shadow with a fixed blur, swap the lit material for a flat fill and shift the light one frame late. Each must fail its own check. Keep the approved captures separate from the latest build. Never refresh them automatically.
3. **Protect playing.** Keep the [existing Folio limits](../tests/folio.py.txt), including sheet continuity after sliding, lit label contrast and the Jam night pool at 6 and 24 px. Verify one upright label, note or degree, accidentals and coming-next rings without relying on colour. Check reduced motion, keyboard focus, large text, touch reach and all strings in the phone layout. Only sound emits light.
4. **Prove it on hardware.** Start at 412 × 749, 808 × 325 and 1366 × 768. Run the [milestone 1 matrix](../project/ROADMAP.md), 1× through 3× and 4K before widening rollout. Compare cold High, Standard → High, Auto and fallback. On the same real phone, repeat a playing loop and scroll, recording frame-time percentiles, dropped frames, first note, memory and audio interruptions. Keep current byte ceilings and reject repeatable playback regressions. Reduce fine detail first if needed. Preserve contact, sound cues and lettering.
5. **Judge at playing distance.** Show Chris the full-size versions in shuffled order on phone in daylight and dim light, then desktop. Ask which looks photographed, what gives the illusion away, and which note moved and sounded. Allow “neither”. A preference alone falls short if both still look synthetic. Record the verdict per scene. Only a convincing, readable result becomes the new reference.

**Proposed responsibilities** — Fable owns the physical examples, token studies, production component specimen and view reviews. Astra owns capture, rendering, tests and integration. Agree one editor per shared file. Chris judges the visual result. For each UI change attach the same before and after frames, affected material, test results, device result and unresolved defects. Keep unreviewed changes labelled as such. If a change loses realism, retain the last accepted treatment while correcting it independently of the layout.

**Integrated Jam review packet** — A day and night comparison at phone size, one loop at normal speed, a slower replay with shadows visible, and a table showing the three largest remaining differences from the reference. Keep this small enough to judge on the device. Store the full captures, settings and measurements alongside the review for reproduction.

**Current status** — Plan and desktop marker checks only. The token studies, design selection, matched references, specimen, new checks, device timings and visual approval are outstanding.
