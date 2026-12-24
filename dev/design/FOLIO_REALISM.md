# Folio realism · a photograph of a working instrument

**14 December · Current delivery plan.** Follow the [Interval rendering plan](INTERVAL_RENDERING_PLAN.md) for the working renderer, ink, spotlight and acceptance checks. Begin in the live routes. Keep earlier studies as references. Review the first visible frame and every transition at the same photographic standard as the settled scene.

**12 December 2026 · Photorealistic rendering for [maximum PC fidelity](../project/ROADMAP.md#maximum-pc-fidelity)**

**First rendering priority · 12 December** — Follow [The fretboard is paper and markers](FRETBOARD_INK.md). Put every visible cue on a marker or in the paper. Only the marker and printed luminous ink can emit. Require zero overlays in motion, at rest and during fallback.

**Material reference** — Preserve the [Transfer porcelain study](../render/truth/set-1121/transfer/compare.html), its [implementation plan](../render/truth/set-1121/IMPLEMENTATION.md) and the [live Jam trial](../render/truth/set-1121/live-02/README.md) for comparison. Prove registration, occlusion and readable print before refining reflected light and caustics.

At playing distance, the player should see ink sunk into paper, a cut edge on a key, and a note marker resting on that same sheet. Tap the marker. Its material should stay recognisable as it lifts, lights the print and the neighbour beside it, then settles. The player can still name the note at the brightest instant.

**Earlier design brief** — Owner paused the [four-construction study](#physical-marker-token-exploration). Explore six photographic directions before settling dimensions. Allow the marker’s construction, thickness, curvature, surface, lettering and spacing to change together. Show each at full scale and at playing size. Keep role shapes, readable labels and emission only while sounding. Owner can choose a direction, combine features or reject the set. A concept image establishes art direction only.

**First integrated review** — Show the chosen set in Jam alongside today’s build and the physical reference. Keep the improved layout fixed. Include day and night, one enlarged detail and a moving sequence. Get this scene convincing before carrying the treatment across Interval.

## What the current checks miss

On 12 December, [the marker test](../tests/marker_pixels.cjs) passed all six cases in Chrome 158 at 1366 × 768, 1×. All eight day and night D♭ and C♯ crops matched the [11 December captures](../project/audit/dec11-pixels/README.md) pixel for pixel. The C tap crops differed, but the test samples once the lit layer covers the letter. The attack time varies. This evidence settles label stability in those cases. It cannot date a loss of realism.

At actual size my eye reads the day C as a red square with a bright border. At night the far-right markers have very distinct dark silhouettes beside them. Test whether the lit finish survives and whether the shadow still connects to the base. These are visual questions, pending matched frames.

Three parts of the rendering deserve a closer look.

- [Folio's resting markers](../src/folio/folio-lit.js) distinguish lacquer, ceramic, ebony or bone, brass, cotton and vellum. The [sounding pass](../src/page/blocks/19-fw-script.js) has its own treatment of dye, transmission, rim and inscription. Compare the same object through the handoff, especially where a highlight or bevel disappears.
- [The offline rig](../render/truth/README.md) defaults to a closed lantern on thin stock. The source records Owner's later choice of a frosted bulb below the lifted piece. Its [December 5 report](../render/truth/baseline-2026-12-05/report.md) predates the current materials. Keep that history. The old rim, ink and face errors are leads only.
- The [page light](../src/folio/page-light.json) already feeds CSS and shader gradients. Lamp coordinates also appear in shader, live shadow and offline scene code. [Jam](../src/page/blocks/58-iv-jam-v2.css) adds local highlights. Check them in the same frame as the neck. Layout prototypes with a drawn neck can answer layout questions only.

## Work in order

| Step | Work and evidence required to advance |
| --- | --- |
| 1 · Set the reference | Capture the scene below from a named build in a disposable profile. Pair it with real close-up photographs of comparable printed stock, cut edges, polished pieces and a diffused light under a piece. Use original or cleared references and record their source, scale and lighting. Match angle and shadow direction. Use the photographs to reject implausible materials even when the simulation agrees with itself. |
| 2 · Match the scene | Extend [capture](../render/truth/capture.py.txt) and [scene](../render/truth/scene.py.txt) to record the actual outline, material, print, thickness, lift, light position, exposure and time. Start with `R0_LAMP=frost` and verify the display curve against each live pass. Set paper exposure and source power once per lighting setup, then hold both fixed across versions and states. Preserve the original fitted report separately. Version changes to the reference under ADR-065 and record them in the change log. |
| 3 · Compare physical designs | After the concept review, Opus specifies each candidate’s geometry, finish, print, light path and phone adaptation. Astra builds repeatable real-neck comparisons at a fixed camera and exposure. Compare the current mixed set and proposed directions by day and night. Take at most two from stills to motion. |
| 4 · Build one complete scene | First match the bare sheet and printed line. Add a resting marker from the chosen set, its neighbour and a pressed key, then light the note. Compare each addition with its reference. Reuse one description of shape, height, finish and light for resting and sounding passes. Review the full frame and motion on the ultrawide PC and a phone. If it still reads as an illustration, isolate the first unconvincing layer and repeat this step. |
| 5 · Extend the materials | Cover each role in the chosen marker family and each control state below. Keep [marker meanings](MARKERS.md), [depth rules](CUT_PAPER.md) and [Folio](FOLIO.md) intact. Build one shared specimen from production components. Replace local imitations as each family passes. |
| 6 · Carry it through the app | Review Jam Play and Write, Fretboard and its legend, Note Finder, a Library lesson and the Stand in that order. Include charts, Circle, sheets, Settings, track and rig controls. Record a pass or an open defect for each surface in both themes. A passing Jam scene alone leaves this work open. |

## Physical marker token exploration

**Current review sequence.** Use Transfer as the working direction. Compare the same note in the same scene under controlled light. Keep construction and spacing fixed during the lighting refinements. Judge depth, material and inscription at playing distance first. A PC finish may include finer surface detail than a phone can resolve. Both versions must convey the same note, role, relationship and sounding state.

- **Review A** uses anonymous day and night stills, the current set and up to two finalists chosen by Owner. Count zero, one and two printed rings on the same shape in grey. Compare the current 22 px Write spacing with the proposed layout. Recheck the ring dimensions against production before reusing the paused specimen.
- **Review B** uses actual playback on the PC and phone. Inspect the brightest frame at 180 ms as well as motion at normal speed. Reject washed-out letters, false attacks or lost relationship cues. Allow one revision, then record the verdict including “neither”.
- **Integrated review** uses the full Jam scene below. Compare the live renderer with matched photographs and offline path traces. Play with the highest audio settings during the final desktop trial.

<details>
<summary>Earlier four-construction study · Stage 3 paused on 12 December</summary>

The following constraints, assignments and sequence describe the original experiment. Its fixed dimensions and material shortlist do not constrain the new photographic directions.

**What would you pick up off the sheet?** Explore four ways to make the same set of pieces. Start with a close photograph of a comparable object and draw a cross-section of each proposed token. Show the face, inscription, bevel, sidewall, underside, point of contact and the path from the frosted bulb to the eye and the paper. A shape that works only because its outline glows needs another design pass.

**Start from what ships.** Today’s resting markers are already a mixed set, one material per role in [folio-lit.js](../src/folio/folio-lit.js): cinnabar lacquer for home and root, ebony by day and bone by night for tones, cobalt glaze for colour notes, cotton rag for passing chips, with brass and vellum beside them. Each construction below is one family for every role. Material would then stop carrying the role, and shape and dye carry it alone, as [the marker key](MARKERS.md) already requires. Today’s set stays in every comparison as the control. If Owner prefers it, the follow-up is to rebuild that mix to the same physical standard.

| Construction to try | What gives it character | What happens when it sounds | Main risk at playing size |
| --- | --- | --- | --- |
| Die-cut bookbinder’s board | Dyed face paper over a layered cotton core, a compressed shoulder and a letter pressed into the tooth. | A thin paper insert diffuses light. The core stays dense and the cut fibres catch a little bounce from the page. | Today’s passing chips are already cotton. Home square and chip could differ only by size and dye. |
| Inlaid instrument keys | Finely chamfered ebony or pale bone with an inset letter. A flush joint and a satin finish catch the window across the face. | A translucent inlay seated in a through-cut carries the light. The opaque body casts a shadow across the pool. | A dark body loses its silhouette on the night sheet. A thin inlaid letter may fall below a pixel. |
| Kiln-glazed ceramic | A shallow crown, a softly rolled lip, pigment beneath a continuous glaze and a small unglazed foot. | The foot interrupts the cast light. The thinner porcelain edge transmits a little warmth while the room reflection stays visible. | The glaze highlight becomes the same glossy stripe on every piece, or sits on the letter. |
| Enamel and frosted glass | A narrow machined brass bezel holds a coloured enamel face with a flush glass aperture. Test a flat lens against a very shallow dome. | The aperture spreads the bulb’s light. Look for subtle refraction at the curved edge, a crisp metal reflection and a legible centre without glare. | The bezel reads as a relationship ring. Refraction is the costliest layer on a phone. |

**Keep the music constant.** Make a home square, chord-root diamond, tone circle and colour hexagon for every family. Keep the same footprint, type size, upright inscription, role colours and playing position. Include a thin passing chip, an outline and single and double rings beside them. Check the [marker key](MARKERS.md) in greyscale.

**Hard rules, applied before taste.** A family that breaks one leaves the comparison, and the note records which rule.

1. **Judge at the smallest size played.** Since Fable’s Play and Write build, Jam in Write on an upright phone draws strings 22 px apart (412 × 749). Measure the marker face there first, beside the 27 px face [the marker test](../tests/marker_pixels.cjs) holds on a desk screen. A feature that identifies the construction must stay at least one CSS pixel wide at the smaller size, or it does not count.
2. **Light means sound.** Nothing glows, transmits or brightens at rest. Translucent layers carry the frosted bulb’s light only while the note sounds.
3. **Rings belong to relationships.** A bezel, rim, lip or shoulder must stay distinct from the single and double rings drawn on the same marker, by day, by night and in greyscale.
4. **The letter survives.** C♯, D♭ and a two-character degree pass the glyph and accidental bounds in the marker test for every family, at rest and 180 ms into a note.
5. **Same size, light and camera.** A family that needs larger markers, stronger lighting or a different view to look convincing is out.
6. **It runs on a phone.** Name what Standard quality drops before a family reaches Owner’s second review. If the family is unrecognisable without it, it is out.

### Stages

1. **References and sections · Claude · starts now.** Two to four close photographs for each construction, under CC0, CC BY or public domain licences read at the source. Record source, licence, scale and lighting in `dev/design/tokens/references.md`. Keep the images under `dev/` so they never reach the public site. The nearest real inlaid key is on Owner’s own guitar: the fret inlays and the nut. A phone photo of them is welcome and optional. Then draw a dimensioned cross-section for each family.
2. **Compare the forms · Claude · alongside work-order steps 1 and 2.** No matched scene is needed. A standalone WebGL specimen in Chrome under `dev/design/tokens/` renders every profile in one neutral matte under raking light, with a low side view for diagnosis and the playing view at both sizes. Apply rules 1, 3 and 4. Keep the best profile for each construction. Write the profiles once in `dev/design/tokens/families.json`: footprint, thickness and bevel as fractions of face width, corner radius, finish, inscription method and depth, and optical layers. The specimen, the offline reference and a later production pass all read that file.
3. **Compare finished sets · Claude · after Astra’s control plates.** Restore the materials. Put every set and today’s markers on the same printed neck plate under the fixed day and night light from [page-light.json](../src/folio/page-light.json). Capture the control from the current app. The [existing marker workbench](mocks/markers-rd-workbench.html) has its own renderer, so use it for comparison controls and enlarged details only. Apply all six rules. **Owner, review A:** phone-size stills of the surviving sets and today’s, unlabelled and shuffled, by day and night. Pick up to two that look like objects you could pick up, or none. About five minutes.
4. **The finalists in motion · Astra’s harness, Claude’s specification.** Load up to two families from `families.json` into an isolated copy of the real neck. Run the F to Fm scene below, a dense scale, C♯ and D♭, and degree labels. Watch a single tap, overlapping notes and release, at Standard and High, with frame times. Astra path-traces only these finalists for the offline reference, adding bevel, inlay and aperture geometry to [the scene](../render/truth/scene.py.txt). Reject a family whose material identity disappears as the note lights.
5. **Choose · Owner, review B.** On the phone, the finalists and today’s set in motion, unlabelled and shuffled, in daylight and dim light. Ask which looks physically made, which feels at home on Folio’s paper, and which is easiest to follow while playing. Record the reasons separately. “None” is a full answer. Treat a proposed hybrid as a new set and repeat this review. Record the choice in [DECISIONS.md](../project/DECISIONS.md).

**If none passes.** Revise the weakest feature of the strongest family once and repeat review B. If that also fails, bring Owner the strongest set and the feature that still gives it away rather than starting more rounds. Production markers stay as they are throughout. Nothing from this exploration reaches the app before the choice.

**Output** — Save the comparison sheet, motion clips and decision alongside the chosen entry in `families.json`. It records thickness and bevel relative to face width, surface finish, inscription depth, optical layers, light path, day and night variations, and what Standard quality simplifies. The offline reference and the live Jam prototype both use it. Choosing a design leaves the integrated scene review open.

### Who does what

Astra’s environment runs Python and Mitsuba. Owner’s PC, where Claude works, runs Node and Chrome only. The split follows that, and keeps Astra’s early share small while the sound phase’s S0 and S1 renders are also Astra’s.

| Work | Claude | Astra |
| --- | --- | --- |
| Now, in parallel | References, cross-sections, the form specimen, `families.json` | Steps 1 and 2 of the work order. Control plates of today’s markers on the printed neck at 22 px and 27 px spacing, day and night, with build hash and light values |
| Before review A | Finished stills, rule checks, Owner’s review A sheet | Confirm the plates match the live build |
| Before review B | Finalist specifications and fixes, Owner’s review B packet | Isolated real-neck harness reading `families.json`, motion captures, frame times, Mitsuba reference for the finalists |
| After the choice | Review step 4’s complete scene against the references | Lead step 4, production rendering, tests, regeneration, the device matrix |
| Files | `dev/design/tokens/**`, its own lane note | `dev/render/truth/**`, `dev/tests/marker_pixels.cjs`, every runtime and generated file |

`families.json` is the only shared file. Claude edits it and names each change in its lane note. Astra reads it. Fable reviews the review A stills once against the settled Jam layout. That review does not block the work.

</details>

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

Keep scrollable surfaces in CSS with element-bound textures and pre-rendered edges. Use live shading where objects move. Generate both from the same lighting and material values. Keep the reference trace offline. Trial the optional PC path-traced scene separately against the [playback budget](../project/ROADMAP.md#maximum-pc-fidelity). See [ADR-041, 044, 065 and 092](../project/DECISIONS.md).

## How a change earns approval

1. **Compare fixed regions.** Separate paper, ink, face, glyph, bevel, contact, cast shadow, nearby light and neighbour. Report colour error (ΔE₀₀), highlight clipping, shadow direction and softness, grain scale and light falloff. Compare the whole motion sequence for drift. Repeat the unchanged capture to measure noise. For the first scene, require improvement toward the physical reference beyond repeat variation without degrading another region. After approval, freeze per-region tolerances against that scene. A good average cannot excuse a bad glyph.
2. **Prove the checks catch flattening.** In test copies remove tooth, replace a cast shadow with a fixed blur, swap the lit material for a flat fill and shift the light one frame late. Each must fail its own check. Keep the approved captures separate from the latest build. Never refresh them automatically.
3. **Protect playing.** Keep the [existing Folio limits](../tests/folio.py.txt), including sheet continuity after sliding, lit label contrast and the Jam night pool at 6 and 24 px. Verify one upright label, note or degree, accidentals and coming-next rings without relying on colour. Check reduced motion, keyboard focus, large text, touch reach and all strings in the phone layout. Only sound emits light.
4. **Prove it on hardware.** Start at 412 × 749, 808 × 325 and 1366 × 768. Run the [milestone 1 matrix](../project/ROADMAP.md), 1× through 3× and 4K before widening rollout. Compare cold High, Standard → High, Auto and fallback. On the same real phone, repeat a playing loop and scroll, recording frame-time percentiles, dropped frames, first note, memory and audio interruptions. Keep current byte ceilings and reject repeatable playback regressions. Reduce fine detail first if needed. Preserve contact, sound cues and lettering.
5. **Judge at playing distance.** Show Owner the full-size versions in shuffled order on phone in daylight and dim light, then desktop. Ask which looks photographed, what gives the illusion away, and which note moved and sounded. Allow “neither”. A preference alone falls short if both still look synthetic. Record the verdict per scene. Only a convincing, readable result becomes the new reference.

**Responsibilities** — Astra owns the current photographic concept exploration, capture, offline reference, live rendering, tests and integration. Opus owns the resulting material specification, component reviews and musical comparisons. Owner chooses the direction and judges the live result. Preserve earlier evidence and keep one editor per shared file.

**Integrated Jam review packet** — Show day and night at 3440 × 1440 and phone size. Include a normal-speed loop with audio, a slowed replay, one enlarged detail and the three largest remaining differences from the reference. Record actual render scale, hardware, frame times, input latency and audio interruptions. Compare 3× and 4× separately from the material change. Only keep the extra sampling if it improves the seated view during the [combined playback trial](../project/ROADMAP.md#maximum-pc-fidelity).

**Current status** — The [local Transfer trial](../render/truth/set-1121/transfer/README.md) covers a PC neck trace, a fast shader and matched Jam Write frames. The opt-in Jam build now runs porcelain in Play and Write. It retains the old layer stack. Next, prove [guide visibility and physical placement](FRETBOARD_INK.md#implementation-order) in Shapes and Jam. The physical reference match, combined hardware trial and production choice remain open. Stages 1 and 2 of the original construction study remain available. [Claude’s 12:02 note](../project/handoffs/team/claude.md) records the interrupted Stage 3 run. Its last completed outputs predate the patched specimen and its Review A was never assembled.
