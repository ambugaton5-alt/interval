# One print
### A finishing plan for Interval’s fretboard, markers, motion and light

**13 December · [The whole neck in light](one-print/realism/review.html)** — The desktop Neck now refits after maximize and restore. The new [comparison](../render/realism/README.md) follows the [rendering plan](one-print/realism/index.html) through an independent optical study, two local live finishes, the generated app and the launcher’s HTTP server. The finish is still open for player review.

13 December 2026 · [Whole neck, playing and guides](one-print/neck/README.md) · [Earlier box comparison](one-print/polish/index.html) · [Inspect the original print](one-print/index.html)

**Finish and framing · 13 December.** [Day and night captures](one-print/polish/index.html) · [Measurements](one-print/polish/README.md). On the high E, the jade 2 at 18 ms now reads at 4.91∶1 on its left at night, up from 2.26∶1. The window turns across the bevel while the area around the engraving scatters the light. At 412 px the selected box shifts 17 px so the D tag and fret 12 are whole at the same zoom. Two sounding notes close in level can now trade sixth place without a flash on the paper.

**Earlier motion study · 13 December.** [Play the moving third, compare the two returns and inspect the light](one-print/motion/index.html) · [Print the reference sheet](one-print/stock/index.html) · [Read the measurements](one-print/motion/README.md). A quick release or repeated note picks up the piece at the instant the motion changes, including after skipped frames. The previous light fades through the next attack. The damped return and both earlier jade trials remain in the comparison. Physical prints, player tracing and live device timing remain open.

**First local implementation · 13 December.** [Compare the three prints and the moving third](one-print/proof/index.html) or [read the measurements](one-print/proof/README.md). The local app uses the redrawn arches, separated inversion ticks, stable guide order and a key for the octave sign. The lighter position fields and a separate night jade test are available only in the comparison. The proposal below keeps the original controls and the later review steps.

**Aim for a beautifully printed teaching atlas with a handful of polished pieces resting on it.** At arm’s length the player should see where to put a finger, what connects to it and which note just sounded. Up close, the grain should run through the whole illustration. When a piece moves, its weight should be apparent in the small change of contact beneath it. When the player stops, the page should go still.

Start with one difficult page. Make its **composition, motion and illumination** work together before rolling any treatment across Interval. Keep the [ink canon](INK_CANON.md), [approved pieces](MARKERS.md), [physical scene rule](FRETBOARD_INK.md) and [C3 roadmap](../project/ROADMAP.md) as constraints. The trials and numerical gates below are proposed unless identified as existing. The dated notes above describe the local changes so far.

## 1 · The first proof

| Day · position, octaves and triads | Night · the same print during a strike |
|---|---|
| ![The octave meets a red home stroke beside the upper green diamond](one-print/light-both.png) | ![The diamond on the D string lights while the ties stay on the paper](one-print/seat-dark-36.png) |

Use Shapes, box 1. Read upward from fret 8 on low E through fret 10 on D to fret 8 on high E. At the top, the first visible octave dash nearly joins the small vermilion stroke that says the chord root is also home. At the middle diamond, the arch, two inversions, a wash, the string and a shadow share very little room. Just left of it the lower arch grazes the open circle at fret 9. These three spots test different problems.

1. **Recognition.** Give the home stroke a clear patch of paper. Try changing the dash phase first, then the departure angle. Keep the diamond and its fret fixed. Check that both ends still read as an octave.
2. **Continuity.** Trace each parallel line into the middle diamond and back out. Keep the single and paired inversion ticks readable through a strike. Give the lower arch enough bow to avoid a false connection to finger 3.
3. **Restraint.** Keep the green and rose position fields in the first version. Compare a second with the supporting fields one tint quieter while triads lead. Preserve the area of overlap, the upper position labels and the active contour. Select by tracing accuracy and visual preference at actual size.

**Deliver three matched versions** — current, geometry alone, then geometry with revised density. Compare each in silence, under a single strike and with the lamp disabled. Only then test material and lighting changes on the winner. If the simplest change solves the problem, stop there.

### What the current proof establishes

Chrome 158, disposable mobile profile, 412 × 749 CSS px, 2×, High, local build `f405d4bae27d`. The board is 382 × 327 CSS px. Set `#/fretboard/shapes?box=1`, wait for fonts and the studio, then switch `octaves` and `triadsInBox` through neither → octaves → both → triads → both → neither. Both combined frames matched exactly in each room, as did both returns to the original position. The combined scene had two octave arches, six ties and five raised pieces. The other twelve stops became printed context. Preserve that change of emphasis.

For the separate [strike study](one-print/index.html), hold the renderer’s note clock at 0, 18, 36, 250, 600, 690, 780 and 6500 ms after a simulated 600 ms strike on the D string at fret 10. Both rooms reached full depression at 36 ms, returned to resting height with residual light at 780 ms and matched their own initial pixels at 6500 ms. The separate static and strike runs differed at 38 day and 36 night pixels at rest. Locate those differences before setting a cross-run tolerance. These samples establish a reference for inspection. They cannot measure live frame pacing, sound alignment or player comprehension.

## 2 · Compose the illustration before printing it

The [current renderer](../src/page/blocks/19-fw-script.js) already collects visible SVG paint, prints a sheet and transfers ownership after a successful upload. The next design work belongs upstream. A single texture can still contain four drawings competing for the same attention.

### Give each diagram an editorial order

Write one sentence for the task, such as “Find the shared tones and follow the third down a fret.” Rank the visible information using that sentence. A deliberate selection or teaching step sets emphasis. For equal selections use stable musical order. Toggling the same guides in reverse must give the same settled result for the same intent.

| Reading | Treatment | Protect |
|---|---|---|
| Play here | Full-weight face or primary printed stop, inlaid name or finger | Letter and accidental together, playable centre, outline and input target |
| Follow this | One leading family of connections, full-weight terminals and local key | Direction, pitch identity, line rhythm, ring count and arrival |
| Compare with this | Secondary family, distinct geometry, lighter broad areas | Every requested relation, especially shared spans and exceptions |
| Find your place | Graduated strings, finer frets, tuning seam, inlays, range and quiet context | Enough orientation to recover string, fret and position without reopening a legend |

Start from the canon’s weights at 44 px spacing and established solid, 60% and 25% pigments. Tune marks optically at 28 and 22–26 px spacing. Preserve the absolute paper gap between rings and the size of accidentals. Reduce repeated context before squeezing type. Give the margins, captions, fret numbers and key the same baseline rhythm and numeral style. Keep empty paper around a difficult junction even when the rest of the page is dense.

### Resolve every meeting explicitly

| When marks meet | Proposed print rule | Failure to look for |
|---|---|---|
| Identical role, span and pigment | Merge coincident geometry once. Union coverage before tinting. Share the label and keep both source identities. | A dark seam or doubled edge when one guide is added |
| Different voices share a segment | Offset along a common normal, start with the canon’s 5 px centre spacing. Measure visible length after clipping and switch short inversion dashes to ticks. | Two voices look like one, or the same inversion gets two names |
| Lines cross without connecting | Let the task path continue. Reserve a narrow sliver of stock in the subordinate line only where needed. Resume its original dash phase. | An apparent junction, stray dot or broad white sticker |
| Several lines end on one stop | Allocate clear approach angles around its actual contour. Protect its home stroke, rings and ticks. Keep true joints continuous under the piece. | A tangent that suggests the wrong destination |
| A path passes unrelated type or a stop | Try a shallower or deeper bow, slide the inscription, swap its side, then use the margin or existing readout. Split cleanly around type. | A line through a flat, an orphan arrow or a missing answer |
| Two ranges overlap | Print each boundary once per meaning. Use a defined mixed tint for the intersection and one shared fret number. Keep both terminal rules. | Accidental muddy third colour or a lost set |
| A piece vacates a cell | Reveal the intact underlying print. Keep a paper reserve only for an actual printed face or inscription. | A pale crater, duplicated glyph or shadow left behind |

Resolve static conflicts once per layout in sheet coordinates. Try a small fixed set of alternatives in stable order. Reject false endpoints and label collisions before scoring clearance, bend, length and movement from the previous layout. Keep unaffected geometry fixed when adding a guide. If nothing fits, use the existing margin, readout or a larger visible span and preserve the requested information. Record unresolved cases in the test harness. Never silently discard a selected explanation.

### Make it feel like one impression

- **Reference.** Print the daylight proof at playing size on warm uncoated stock and photograph it under a window and a low desk lamp alongside a glossy dark piece. Include fine dashes, a broad tint, a double ring, a flat and a crossing. For night, use an opaque light-ink sample on dark stock if available. Keep exposure, scale and light direction matched. Use the samples to judge edge softness, spread, sheen and contact.
- **One surface.** Anchor fibres, pressure and edge breakup to one sheet coordinate system. Carry the same tooth across lines, fills and type. A changing guide should reveal the same fibres as its neighbours. Test a plain control, the current finish and a restrained spread variant at 1× and 2×. Reject swimming texture, separate grain per path, crunchy edges and dark outlines around washes.
- **One set of pigments.** Use the existing graphite, warm grey, vermilion, cobalt, ochre and jade roles. Define where pigments overprint and where stock is left bare. Test the current coverage model first. Trial separate coverage masks only for collisions that ordinary geometry cannot solve. Mix material colour before illumination. Keep ink matte under both lamps and keep night lettering opaque.
- **One drawing owner.** Preserve ordinary SVG, flat, lit and daylight export from the same resolved geometry. In the lit path transfer each supported leaf only after successful upload. Preserve native fallback on failure. No screen-space decoration. No extra texture pass or continuous repaint without a measurable gain.

## 3 · Choreograph the movement and the light together

Treat this as a full design pass alongside the print. A player should feel the weight of one piece, follow a changing chord and tell a sounding note from a silent suggestion with the room light alone. Review at musical speed first, quarter speed second and frame by frame last. Return to musical speed for the decision.

### Direct the motion

| Action | What should move | What must hold still |
|---|---|---|
| Fine-pointer hover, press, release | Use the present 120 ms rise, 36 ms seating, 180 ms release and 160 ms hover exit as controls. Start each interruption at the current pose. | Face radius, inlay registration, pitch and printed relationships. Touch has no preliminary lift. |
| Short tap, repeated note, held chord | Let contact feel decisive. Return gently. A retrigger catches the piece where it is. Give each attack its own timing. | No bounce on a sustained note, double attack, brightness reset on an unrelated voice or sudden jump to rest. |
| F major → F minor and back | Track the third. Move a piece only when its voice has a meaningful destination. Reveal the paper it leaves. | Common voices, camera and printed forecast. No implied slide between unrelated stops. |
| Slide, bend, release or cancel | Follow the finger along the string. In a bend, deflect only that string with its piece and let both settle together. | The original fret, other strings and measurement mode. Cancel, blur and pointer loss must leave a clean board. |
| Add a guide, reverse halfway, clear | Use display frames for the 128 ms draw and 96 ms fade. Continue dash phase along the whole path. | Finished stock, grid and shared paths. Keep piece movement, shadows and light continuous at display cadence. |
| Pan, flip, zoom, resize, change position | Move the sheet under the fixed cutout. Recompute layout at the new scale. Carry stable pitch identity through the change. | Gutter, hand target, material grain on the sheet and the player’s sense of direction. Avoid gratuitous camera movement. |
| Question, reveal, reduced motion | Remove withheld information immediately. With reduced motion show final print and stable poses with a clear sound state. | No outgoing answer remnant, aiming cue, travel, stale announcement or dependent delay. |

Compare the current quadratic depth curve with one interruption-safe, softly damped return using the same end times and heights. Check a reversal at 18 ms, a second strike during release, a slow drag into a rapid slide and a skipped frame. Use elapsed time. Avoid overshoot and ornamental easing. Keep the present curve if the alternative feels slower or makes the beat less obvious.

### Give each light one job

**Room.** Establish volume at rest. Keep the approved dark daylight and ivory night pieces, matte inlaid letters, polished shoulders and quiet temporary clay. Keep a small coherent window reflection toward the rim. As a piece moves through the scene, its highlight should follow the room, curvature and viewing direction. Compare the same piece near the edge and centre of the sheet. A highlight crossing the numeral, a sudden material swap during startup or a reflection sliding over a stationary face fails the pass.

**Study light.** Reveal an existing instruction. Use the stable printed stop, lane, grip, pitch, voicing or route as the target. Hold aim through hover, press and bend. Compare Auto and Off at identical exposure. Trial a short continuous handoff only between related visible subjects. On unrelated cuts, return to room light without sweeping across possible answers. Jam, overview, general playback, graded questions and concealed targets stay free of a teaching beam. Keep the explanation complete with the lamp off.

**Sound.** Follow the actual voice schedule, including strum offsets, velocity, sustain, damping and release. Keep the attack local, the numeral matte and the cooling tail legible as decay. Silent forecast rings, selection and focus stay quiet. Challenge the six-emitter limit with up to sixteen active faces. Every struck face must still read as sounding. Test the handoff between the sixth and seventh voices for a hard light jump, missing contact or false emphasis.

### Prove the shadows

Use the same pose, height and time for the piece, inlay, reflection, contact, projected shadow and sound source. Establish a tight contact at rest. Raise the piece and look for a lengthening, softening cast and weaker contact. Seat it and watch the cast draw in. The shadow should retain direction and plausible softness over a printed line. Preserve fill in the shade. A printed ring or a coloured wash cannot cast its own shadow.

1. **Isolate sources.** Capture room only, study only with room fill, sound with study off, then all applicable sources together. Keep camera and exposure fixed. Move the light to the opposite side, then the piece. Measure shadow centroid, edge spread and local contrast along the same transect. Use the [existing shadow study](../render/ink/study/README.md) as a control.
2. **Test occlusion.** Place two blockers between the finite lamp and the sheet. Try adjoining, overlapping and separated shadows. Move a neighbour through the penumbra and past the cutout. Check for flicker as the nearest casting neighbours change. Compare the simplified and studio paths at the same poses.
3. **Look for missing frames.** Trace lift, travel and landing, including the older transition path in `19-fw-script.js` when active. Flag a disappearing shadow, doubled silhouette, one-frame lag or old page showing through. Reproduce on the affected tier before changing the renderer. Compare live motion against a frozen render of the same pose.
4. **Test the quiet end.** After the last tail, compare the sheet, face and shadow against their own resting control. Examine any mismatch against repeat noise. Require no lingering light, obsolete caster, draw loop or change in a neighbour’s identity.

**Motion evidence to collect.** Record input event, scheduled audio onset, presented frame, marker centre and height, contact edge, light intensity and frame time on a common timeline. Capture at native refresh on phone and desktop, with simultaneous audio for the live check. For scheduled playback target onset within one displayed frame of the measured audio attack after accounting for output latency. Report median, 95th percentile and worst error separately for playback and touch. Track dropped and repeated frames at 60 and 120 Hz where available. A clock-controlled sequence tests poses. Only live capture can establish timing and feel.

## 4 · Teach one relationship at a time

For each view, write the question, expected first glance, intended action and what the player should still know after the guide disappears. Start with a silent still. Reveal a relationship, let the player use it, then remove that help and test a new key or position. Use a local key for visible signs only. Keep any intentional combination available to the player.

| Surface | Player check | Stress case |
|---|---|---|
| Neck, Map, Shapes, build and comparison | Find home and trace one route, then the second. | Adjacent boxes, CAGED versus three per string, stack, seam, position labels and overlapping ranges |
| Intervals, D01, Calliper | Find the same sounding E3 in three places, then another octave. Measure the chosen pair. | Double unison, broken octave, single other relation, diagonal span, swapped ends, offscreen endpoint |
| Chords, D05, figures and inversion strips | Name the chord root, bass and key home separately. Identify the changed voice. | Jade root with home stroke, open strings, barre, fingers versus degrees, small cobalt hexagon |
| D06, D08, Practice and recall | Predict, play, then explain the result without the guide. | Hidden targets, hint removal, interrupted transitions, replay, accessible names and export |
| Jam Play and Write, Stand and next chord | Follow the moving third while holding common tones. | Dense rhythm, forecast without glow, loop seam, multiple voices, narrow upright view |
| Library, embedded lessons, terms, tour, keys, compact charts and saved SVG | Recognize the same sign away from the large neck. | Match accompanying text and score spelling. Check static daylight output, small diagrams, flat fallback and print. |

**Readability review.** Use actual-size screens before magnification. Compare greyscale, both rooms, glare, reduced motion, increased contrast, forced colours and light disabled. Start with the canon’s 4.5∶1 ordinary text and 3∶1 required graphic review targets on rendered pixels. Sample the inscription against the local face and the identifying contour against its immediate background at rest, peak and release. Report the worst frame and location. Check C♯, D♭, B♭ and two-digit frets. The [earlier night cobalt sample](../render/ink/motion/README.md) had a weak body-to-stock contrast. Test edge definition and neighbouring wash first. Preserve the selected finish pending a direct comparison. Never infer accessibility from palette tokens alone.

**Player trial.** Pilot with six to eight players spanning new and experienced readers. Alternate version order and use equivalent unfamiliar examples to reduce memorization. Record first correct touch, time, wrong string or fret, role confusions, hints and unaided transfer on the next example. Ask which page feels like one print and which movement feels most believable after the tasks. Keep only anonymous aggregate results. Proposed decision rule — reject any answer leak or repeatable new confusion. Seek at least a 10% improvement in median correct tracing time on dense scenes with equal or better accuracy, transfer and simple-scene performance. Treat a small pilot as directional. Repeat ambiguous results before redesigning the system.

## 5 · Build and verify in this order

Each step should leave a reviewable comparison and a small reversible change. Reserve shared paths in the handoff before work begins. Keep experimental comparisons in the test harness. Carry only the selected result into the app.

| Pass | Scope and likely source | Exit evidence |
|---|---|---|
| 1 · Freeze intent | Extend [guide checks](../tests/fretboard_ink.cjs) and [motion checks](../tests/marker_motion.cjs). Record view, tuning, task, visible roles, intended connections, camera and event times. | Repeatable first proof, collision list and a silent and sounding Jam control. Determine where independent runs differ. |
| 2 · Engrave one page | Resolve the three Shapes junctions in [guide geometry](../src/fretboard/fb-svg-layers.js) and [neck layout](../src/page/module/03-neck-board.js). Keep role definitions in [IntervalMarks](../src/page/blocks/56-iv-marks.js). | Compare the three matched versions. Accept only if every requested reading survives both guide orders, flat view and daylight SVG. |
| 3 · Match material and movement | Test pigment and timing in [board rendering](../src/page/blocks/19-fw-script.js), [Folio](../src/folio/folio-lit.js) and [studio](../src/folio/folio-studio.js). Isolate one variable per comparison. | Physical reference sheet, single and multiple casts, rapid strum, release and moving-third reel. Review real speed and slow motion together. |
| 4 · Extend by family | Apply proven rules to contours, routes, measurements, comparisons, prediction and compact diagrams. Check [Calliper](../src/fretboard/fb-calliper.js), [export](../src/fretboard/fb-export.js), local keys and every surface in §4. | Coverage report, annotated exceptions, player trial and matched day, night and flat proofs. Keep existing good cases as controls. |
| 5 · Verify under load | Run the [existing audit commands](../project/audit/dec13-board/README.md), [canon checks](INK_CANON.md#checking-a-print), shadow probes, both project generator checks, route ceilings and storage/offline recovery. | Device results, remaining risks and a review decision for each change. Restore the last passing source change and regenerate if a gate fails. Publishing remains separate. |

### Cover combinations systematically

- Build a list of **legal** guide combinations from each view’s controls, instrument and question state. Enumerate all states for small families. For larger families exercise every legal pair and explicit high-risk triples. List untested combinations and reasons. Keep a fixture for each discovered failure. Never count an unavailable control as a pass.
- Include octaves + triads + position, seam + stack + row labels, Calliper over an existing guide, held note + forecast + strike, moving voice + printed route + study light, and a reveal interrupted by a new question wherever supported. Reverse toggle order, repeat A → B → A and interrupt each exposure. Check the cold draw without forcing a repaint.
- Repeat on guitar, bass, re-entrant ukulele and short fifth-string banjo, with capo and altered tuning where supported. Cover left-handed and upright layouts, pan, zoom, rotation, window edges and scale changes. Test 360 × 640, 412 × 749, 808 × 325, 1366 × 768 and 3440 × 1440 across both rooms, Standard, High, no WebGL, context loss and recovery. Run the first proof on every tier and use representative coverage elsewhere.
- Inspect the expected musical endpoints alongside visible pixels. Reject missing or doubled marks, unintended junctions, clipped accidentals, leaked answers, stale shadows or changed pitch. Hold registered anchors to the existing one-device-pixel limit. Compare settled masks after return. Preserve hit areas, keyboard focus, screen reader meaning and hidden-answer behavior.
- Protect the [device budgets](../project/ROADMAP.md#device-budgets). Recheck route sizes before adding code. Cache stable layout, keep light changes independent of ink uploads and verify idle work stops. Run a 30-minute mixed session with band, edits, loops, input, bends and navigation. At 60 Hz target 95th-percentile frame time within 16.7 ms, stable warm memory, zero audio dropouts and no repeatable input or first-sound regression. Reduce secondary reflections and sampling first if needed.

**Finish line.** The same musician can trace both readings in the dense print, recognize the same roles in a small chart, follow the moving note in real time and repeat the idea with the guides removed. The page stays credible when the light moves, when the piece leaves and when every animation has stopped.
