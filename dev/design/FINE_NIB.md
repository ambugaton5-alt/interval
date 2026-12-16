# Fine nib · A string you can play

**Shorter stroke · 15 December 2026 · Local phone review**

[Watch the new take](../render/ink/response/Low-G-Quiet.mp4) · [Compare both on a phone](../render/ink/response/Low-G-Compare.mp4) · [Original](../render/ink/response/Low-G-Catch.mp4)

Chris found the old swing distracting and the stop motion hard to recognise. On the phone comparison the original is above and the shorter stroke is below. Watch the low G, the repeated pick at 2.25 seconds and the six-string sweep at 6.375 seconds. Both clips use the same audio packets as the original and 600 controlled frames from the same ten-second score. The comparison crops both views equally to keep the played frets readable.

**What changed.** A normal pick draws three shapes. Hold a small bow, catch a lighter return, then leave a last trace of the original turn. Each shape spans about two exposures of the 12 Hz ink clock. Pressure changes between drawings while the centre holds still. After roughly half a second the line is straight and the remaining ink thins in place. Muting shortens the movement. A fresh pick catches the moving line or gets its own first drawing if the line has settled. The lamp and sound keep their continuous clocks.

| Low G at 44 px spacing | Previous | Shorter stroke |
| --- | ---: | ---: |
| First displacement | 14.19 px | 5.18 px |
| Return at 2/12 s | −10.49 px | −2.63 px |
| Last turn at 4/12 s | 9.17 px | 0.94 px |
| At 6/12 s | −7.53 px | 0 px |

The [path checks](../tests/string_pressure.cjs) measure the centre between the two edges of the drawn line. These are the first low G in the flipbook study at its reference velocity. The [phone film](../render/ink/response/passage.json) uses its own playing strength, camera and scale. The 13% spacing cap and a 54 px maximum spacing for calculating travel keep zoomed strings restrained. A compact view retains a small turn next to the stopped fret.

**Checks on d0f3c575508e.** Both page builders agree. All ten pressure checks, Flat, Standard, High and Jam contact cases passed. The sampled second retained twelve ink drawings and sixty lamp levels. Each Jam tier matched 436 live and WAV commands and showed 309 of 309 projected attacks. These checks cover playback identity and timing. Review the aesthetic on the phone. The film uses controlled exposure times and does not measure real-time performance.

To render the matched pair, set `INK_SHOTS` to a fresh folder, run `node dev/tests/fretboard_response.cjs` and give [film.cjs](../render/ink/response/film.cjs) the frames folder, `Low-G-Catch.mp4` as audio reference, then two new MP4 paths. The first keeps the original camera. The second stacks the original over the new take.

**Exposure and release · 15 December 2026**

[Watch the finished take](../render/ink/response/Low-G-Finish.mp4) · [Earlier take](../render/ink/response/Low-G.mp4) · [Ultrawide measurements](../performance/pc/motion/finish.json)

Watch the gap below the low G at the first pick. As the foot comes back up, the dark band around its edge separates from the fibre of the paper. The camera keeps true black and opens the transition into the surrounding stock. The latest take also carries the [new marker colours](one-print/colours/README.md). Both takes have the same framing, performance and audio.

**Timing.** A contact begins at its musical time. If the first display arrives late, the string now takes the drawing for that sheet boundary. It previously showed the opening pose even after a boundary had passed. The [passage check](../tests/fretboard_response.cjs) follows one second of G at 60 fps. It requires 12 distinct poses, each held for five frames, with 60 distinct lamp gains. [Fine nib](../tests/fine_nib.cjs) replays the same attack with and without its first display. The two takes must agree at the next exposure on Flat, Standard and High.

**Photographic detail.** A short transition near the bottom of the film curve adds separation without cutting off the first step above black. Under the [neutral wedge](../tests/photographic_film.cjs), linear input from 0.016 to 0.040 now spans 23 display steps, up from 21. The same density applies to all channels. Stronger light and the existing shoulder keep their curve. The [paired sweep](../tests/marker_exposure.cjs) checks the same letter and clay samples against the first Low G build (6fac319b8703). All 1,008 comparisons held or improved centre contrast across 84 notes, both rooms, the prepared and traced passes, and three levels of light. The weakest traced attack moved from 4.13∶1 to 4.81∶1 at night and from 3.35∶1 to 4.60∶1 by day on the Map at 1366 × 768.

**Return to rest.** The sampled light was already returning exactly. The final displayed picture could change by one step after a second camera pass. At the end of 256-sample refinement the unused alternate history now holds the dry display image. On release we restore both the linear light and that image. A change of board, mask, print or room retires it. This uses the existing allocation when the trace and display grids match. At zooms above the six-million-pixel trace ceiling the renderer still develops the scaled picture. Exact return there remains unverified.

**Held chords.** For a fixed seated chord with a common gain the renderer separates the light coming from paper and glaze, even on mixed edges. A small mask identifies the light paths that can encounter a moving string. The remaining paths only need their current gain. [The comparison](../tests/opal_hold.cjs) checks against the full trace on the same drawings, including zoom, and requires an identical whole frame on release. Unequal voices, moving pieces and bends still use the full live calculation.

**Ultrawide playback.** The [trial](../performance/pc/motion/trial.cjs) uses six independently submitted strings, a settled High scene and 48 kHz Studio playback. Use `--wide --ink` and add `--day` for the other room. Chrome 158 ran on an RTX 4080 with a 3440 × 1440 viewport and a 4359 × 1026 canvas. The ten-second trials used f9b4f8718c72. Both final six-second checks used cd7d80273a62 after adjusting the red glaze and the lip of the dark engraving. The measurements cover callback gaps during live playback. The film above was rendered separately.

| Moving strings | Median | p95 | p99 | Longest | Gaps over 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous night · 6 s | 29.0 ms | 33.7 ms | 43.3 ms | 53.6 ms | 167 / 208 |
| Optimised night · 10 s | 15.6 ms | 19.9 ms | 27.3 ms | 46.0 ms | 10 / 624 |
| Optimised day · 10 s | 15.8 ms | 22.8 ms | 32.1 ms | 61.9 ms | 26 / 611 |
| Final night · 6 s | 15.8 ms | 17.2 ms | 28.2 ms | 46.4 ms | 7 / 374 |
| Final day · 6 s | 15.6 ms | 24.6 ms | 32.1 ms | 39.7 ms | 17 / 370 |

The final daylight run also measured the earlier [sound and light workload](../performance/pc/motion/ULTRAWIDE.md) with the strings stationary. Its p95 moved from 27.3 ms to 24.3 ms. The longest gap was 35.1 ms. All five chords registered in each six-second window, and all eight in each ten-second window. No audio underruns were reported. **The 16.7 ms p95 target remains open.**

A further 20.2 MiB cache gave 17.7 ms p95 at night and 25.2 ms by day, with 14 and 31 gaps over 25 ms. We kept the simpler version, with one 40.375 MiB allocation on demand. The trials are short and Chrome was muted. A sustained band session, real input and physical display and listening checks remain open.

**One contact across the fretboard · 15 December 2026**

[Watch Low G in the dark](../render/ink/response/Low-G.mp4) · [Read the 18 attacks](../render/ink/response/passage.json) · [Run the checks](../tests/fretboard_response.cjs)

At 0.375 s follow the low G from the bend in the string to the light under the foot. Look at the facing edges of the C above it and the A two frets away. Their letters stay quiet. The gentle G at 1.875 s catches a harder pick at 2.25 s. The hammer-on at 2.625 s moves the pressure to A, then the same voice slides through B to C. Two muted notes precede a slow G chord at 4.125 s and a six-string strum at 6.375 s.

One confirmed attack carries the string, stop, force and timing into the drawing and the porcelain spring. A slide carries the original voice across the stops. The hammer-on needs an explicit `art: 'hammer-on'` annotation. We do not infer it from the pitch interval. Unknown fingerings never start a guessed string.

All the drawings share the 12 Hz sheet clock. The light and the spring advance on every display frame. The paper fibres stay in sheet coordinates as the print changes density across the crest. On High, rays reflected from the glaze read the current drawing. The quiet background keeps its own resting print. A seated marker narrows the opening under its lip, concentrating the light near the foot. The facing bevel receives the neighbouring colour through the visible part of the opening. A held chord can reuse paths that miss the changing print. Rays that reflect the sheet are traced again.

The film samples the High renderer at 60 fps against a controlled 48 kHz clock. It cuts from a close view to the neck at 1.75 s. The soundtrack uses the local acoustic HD bank from Meta Open Sound, CC0, through the offline band engine. The hammer-on uses a softened attack because this bank has no recorded hammer-on. The capture establishes timing and appearance. Listening and physical-device review remain open.

To repeat, set `INK_DIR` to a checked build, set `INK_SHOTS` to a fresh directory, then run `node dev/tests/fretboard_response.cjs --live`. Omit `INK_SHOTS` to skip the film and keep the controlled checks and live pointer slide. In `dev/render/ink/response` run `node sound.cjs take.wav` and `node film.cjs <frames> take.wav take.mp4` with FFmpeg available. Use new paths for each take.

**Ultrawide check.** On a GeForce RTX 4080 at 3440 × 1440, the six-second dark trial in Chrome 158 measured 33.7 ms p95 for six moving strings and 19.3 ms with the same lights and stationary strings. Each played all five chords with zero reported underruns. The 16.7 ms target remains open. Use `node dev/performance/pc/motion/trial.cjs --wide --ink` for that comparison. The film's frame rate is independent of this real-time measurement.

**Enamel and reflected light · 15 December 2026**

[Compare night, before and after](../render/ink/flipbook/Enamel-night.mp4) · [Watch the whole neck by day](../render/ink/flipbook/Enamel-day.mp4)

At 0.35 seconds follow the low G to the underside of the unplayed C above it. At 6.63 seconds watch the light move up the neck with the rake. Each half of the G sends its own colour across the paper. The nearby marker catches the light on its facing bevel. Its centre stays quiet. The night film compares the first six frets at native scale, with the same 17 contacts, audio, camera and note clock. Day shows the whole board. The clips are controlled renderer captures.

The string keeps the original travel, with a smaller change in width as the crest travels. On a compact neck there is a second small turn just beyond the stopped fret, so a pluck still shows when the main crest is offscreen. Arrows finish at their destinations, reversing guides pick up at the existing stroke length, and the accidental appears with its letter. The four drawings in and three out share the 12 Hz clock. The light, springs and audio keep their continuous timing.

The [High renderer](../src/folio/opal/guide.glsl) samples the emitting wall and the refracted light through the foot separately. The shape and height of the foot determine where the brightest patch falls. Light hitting another piece spreads over the turned shoulder according to its angle and the thickness of the glaze. The denser seat around a white inscription controls flare. Dark inscriptions use a more absorbent fill. [Standard](../src/folio/folio-lit.js) approximates the aperture on the curved bevel. It uses both dyes on a split face, the printed sheet and neighbouring reflections. Its fallback has simpler shadows. Flat retains its graphic cue.

**Reading the measurements.** The [exposure check](../tests/marker_exposure.cjs) uses the same central pixel locations for both builds. It compares median linear luminance from two sets of pixels selected on the resting face. It also measures the change in the surrounding face between 53% and 78% of the radius, away from the main letter. This measures displayed separation in a particular view. It cannot establish reading comfort for every player.

| High Map, 1366 × 768, 84 markers | Previous build | Enamel |
| --- | ---: | ---: |
| Daylight median contrast at attack, traced | 2.60∶1 | 4.23∶1 |
| Daylight weakest contrast at attack, traced | 1.69∶1 | 3.35∶1 |
| Night median contrast at attack, traced | 13.76∶1 | 14.00∶1 |
| Night weakest contrast at attack, traced | 2.45∶1 | 4.13∶1 |

Each of the 1,008 comparisons improved on the same pixels across two rooms, startup and traced rendering, and attack, hold and fade. Build d75805096cd6 was the control for 5bfc36e90684. To repeat, use a disposable profile with the frozen control in `INK_DIR` and a fresh `INK_SHOTS` directory. Run `node dev/tests/marker_exposure.cjs --baseline`. Point `INK_REFERENCE` to that exposure.json, change both directories to the candidate and fresh output, then run without `--baseline`. The [transfer check](../tests/physical_light.cjs) plays A above a silent E. The [Standard check](../tests/enamel_phone.cjs) uses a 412 × 749 touch viewport at 2×. It verifies the facing and rear edges, silence at the centre, both glazes, and the return to rest. Physical handset review remains open.

In the traced night view, striking A raised the paper around it by 70.45 levels out of 255, up from 32.32. The facing edge of the unplayed E picked up 24.87 levels, up from 12.55. Its letter picked up less than 0.3. These are changes in displayed brightness between two otherwise identical poses.

On release, the sampled linear light returned exactly to rest. The separate test for an identical final image intermittently failed by one level out of 255 in traced rendering. The strict check remains in place.

**Playable local pass · 14 December 2026**

[Watch the populated neck](../render/ink/flipbook/Fine-nib-live.mp4). The 10.5-second clip uses the original 17-contact take on the High renderer. It samples the app at 24 fps so you can see the marker light change while each 12 fps ink drawing holds. The recording harness supplies the note times and display clock. It uses the live string printer. The old film below remains the reference for travel.

**Current scope.** Try a tap or rake on Shapes, play its score, then start Jam with a guitar part. A confirmed board contact displaces one printed line. The anchored ribbon uses four damped modes, per-note force, gauge, pick direction when known and the previous strand displacement on a restrike. Mutes shorten the decay. The bend owns the line during a push and its return. A slide advances the stop. Unknown fingerings, hidden answers and reduced motion keep the dry ink.

**Review.** The shared frame clock supersedes the earlier proposal to count from each onset. Soft and loud strikes can interrupt a hold at the audible sample. The next drawing for every string and guide arrives on the same clock boundary. Compare on [Flat, Standard and High](../tests/fine_nib.cjs) and check [held guide drawings](../tests/ink_motion.cjs). Run `node dev/performance/pc/motion/trial.cjs --ink` for the same six-string load with and without the moving stroke. The short 1366 × 768 night trial on a GeForce RTX 4080 measured 16.6 ms p95 for six moving strings and 16.1 ms for the stationary control, with no reported underruns. Sustained play, physical phones and ultrawide hardware still need review.

**Purpose confirmed by Chris.** The ink shows which physical string is sounding. Following that line makes its note easier to find. The marker carries the note name and stays legible. Judge the effect at playing distance on a populated neck. If the motion draws attention away from the pitch, reduce it.

Chris chose Fine nib. Use the first 10.5 seconds of the [80% travel study](../render/ink/flipbook/Ink-in-motion-80.mp4) as the starting point for feel. The [first cut](../render/ink/flipbook/Ink-in-motion.mp4) is the upper comparison. The choice of stroke is settled. The response to each player is the design work ahead.

**Internal comparison.** Use a low G at two intensities and a mute, then the same pitch in two positions on different strings. The active line must change strings even when the pitch stays the same. A held note remains steady when another string sounds. The player can trace the line to the correct marker at normal size. Check this with sound off and on, mirrored layouts and reduced motion. These are renderer checks. The interface asks the musician for no response.

## 1 · Keep the little turn in the line

![Six selected drawings of low G. The first crest travels from the far side of centre to the near side on the rebound. The string settles back to its printed weight.](fine-nib-poses.svg)

*Selected poses calculated from the [reference drawing](../render/ink/flipbook/draw.cjs) for the [opening G](../render/ink/flipbook/sound/score.json). Travel is peak centreline displacement as a percentage of the distance between strings, before adding tooth. Dots and dashed rules are annotations for this page only.*

The first strong curve crests about 68% of the way along the drawn span. At 83 ms there is a slight S. At 167 ms the returning crest lands around 33%. As the note rings, the broadest part drifts toward the middle. Preserve that change of shape. A uniformly shrinking bow would lose it.

- **One tapered stroke.** A little more ink on the loaded stroke, a fine edge on the return. Keep the same pigment, paper texture, end taper and gauge as the resting string. No echo, spray, extra luminous edge or straight line underneath.
- **One ink clock.** Hold the entire drawing, including pressure and small imperfections, between the 12 document exposures per second. The bent line, string, guides, rings, map flashes and diagram sweeps use that same cadence. Marker travel, emitted light, audio, finger tracking and the camera remain continuous. The paper grain stays fixed in page coordinates.
- **A quiet ending.** The strand straightens and the ink loses the extra pressure. At rest, restore the existing print exactly. A sustained lamp can outlast visible movement. A room tail cannot pluck a string.

## 2 · What the player should feel

| Playing gesture | Motion to aim for | What would spoil it |
| --- | --- | --- |
| A very soft note | A narrow curved hairline. On a small board, one restrained change of pressure may be enough. | Every touch looks accented. |
| A firm downstroke, then an upstroke | Stronger initial kink, more pressure and a readable reversal when pick direction is known. | Thickening the whole string or changing pitch with force. |
| Low G, then high G | The wound string travels farther and settles more slowly. The plain string turns over sooner. Keep both recognizable as the same pen. | Identical wobble on every lane. |
| A rolled chord | Each string starts on its own note. The bass is already returning when the treble enters. Let unequal velocities show through. | Six strings snapping into phase on a chord pulse. |
| Repeated picking and tremolo | Catch the moving line in its current pose. A new strike can arrest, reinforce or reverse it. | Snapping to rest first, piling up strokes or building unlimited excursion. |
| Palm mute, full choke and a tie | A muted note has a small, quick catch. A choke stops the ringing strings. A tie carries the existing motion. | A decorative final bounce or a second attack at the bar line. |
| Slide, bend, hammer or pull-off | Move the stopping point with the hand. Follow the bent centreline. Give a connected note a fresh impulse only when the performance identifies one. | Simulating another pick whenever MIDI pitch changes. |

## 3 · Start with the performance

**Use the exact physical contact when it is known.** Two strings can play the same pitch. Jam also uses keyboard notes to light chord positions when the guitar is absent. Keep those pitch indicators distinct from the acoustic string event. A glowing position alone never starts a wave.

1. **Capture once, before grouping.** In [gesture](../src/interaction/gesture.js) preserve the committed board, string, fret, strum order and speed. In [score playback](../src/page/module/02-context-audio.js) keep the declared contacts, score owner and release. In [arrangement](../src/page/band/03-arranger.js) retain the actual grip fret before pitch shifts. Pass the mapping alongside accepted events through the [band API](../src/page/band/06-public-api.js) and [transport](../src/page/band/04-catalogue-templates.js). Keep this bookkeeping off the audio thread and out of saved scores.
2. **Keep separate identities.** Key a contact by performance generation, instrument or part, board, physical string and attack ID. Keep the stop, scheduled sample frame, individual velocity, articulation, mute amount, release frame and direction when available. Distinguish named strings from rotating audio slots. Convert written guitar string 6 to board index 0 at the boundary. Use the instrument mapping for other tunings. Respect capo and short-string starts.
3. **Consume on the audible clock.** Use `transport.nowFrame()` and sample rate, or [Feel’s heard-time mapping](../src/interaction/feel.js) for a separate context. Count latency once. [Moments](../../moments.js) groups attacks within 50 ms and keeps a maximum velocity. Preserve that path for chart and lamp cues. Use the underlying per-string frames and velocities for motion, including quiet notes in a loud sweep. Deduplicate the touch, score and band reports of one event.
4. **Release the right note.** Mirror [engine ownership](../src/audio/band-engine.js) for `scoreAttack`, damp, all-string choke and replacement. An old release cannot silence a new attack. A fresh generation discards pending work. Keep the two guitar parts separate and draw only the part represented by the board.
5. **When position is uncertain, stay still.** Pitch-only listening, an unrelated keyboard, a silent score step, a hover and a scrub are insufficient. A confirmed audible tap without velocity gets one calibrated normal touch. Use the existing speed estimate for a strum. Never infer pick force from screen pressure or a fret tapped near the nut. Keep audio, haptics, latency settings, grading and musical content unchanged.

## 4 · Simulate the motion, then choose the drawings

Build a small deterministic model per active string. Evaluate it from elapsed audio time. It should give the same pose at the same time on 60, 90 and 120 Hz screens.

**Start with four damped modes.** Let `u` run from the stopped wire toward the far end of the illustrated span. Each mode has displacement and velocity. Draw the sum of `qₙ(t) sin(nπu)` for modes 1–4 along the normal to the string. This pins both ends. Fit initial phases and signs to the six poses above. Let the higher modes disappear first, leaving an almost pure arc. The [film model](../render/ink/flipbook/draw.cjs) supplies the first coefficients and decay rates. Preserve a way to replay it exactly for comparison.

**Make touch change the contour.** For the first strike, use the shape of the string as the pick lets go. Initialize the displacement at that loaded pose so the player sees the attack immediately. Keep a light touch rounder and closer to the fundamental. With a firmer stroke, increase the short-lived second and third terms before scaling the whole curve to its travel limit. This lets a hard, damped note have a sharp little turn even when it barely moves. Reverse the initial deflection for a known opposite stroke. With unknown direction, use one repeatable neutral attack.

**Separate musical pitch from drawing speed.** Use an illustrated fundamental of roughly 3 cycles per second for the reference bass and 4.4 for the treble. Compress pitch changes into that readable range. Avoid sampling the audible frequency at 12 Hz. Treat the higher terms as short-lived shape detail. Check for strobing or apparent backwards motion, especially on high notes. Keep the characteristic first three poses before simplifying later motion.

**Starting calibration, subject to playing tests**

| Control | First experiment |
| --- | --- |
| Force | Start with the study’s square-root velocity curve around 0.8, using per-note `v`. Keep sample-layer choice `lv` separate. Test soft, ordinary and accented attacks at 0.2, 0.55 and 0.85. Zero produces no motion. |
| Excursion | Aim for the reference low G near 32% of lane spacing and high G near 20% at their recorded velocities. Apply a soft limit including stroke width, short spans, simultaneous opposing crests and bend clearance. Preserve a visible gap between strings. |
| Ring | Start with the reference decay. Compare against the pitch-specific −6 and −20 dB times in `IntervalFeel.envelope`. Those describe one measured guitar voice. Calibrate each supported instrument against its dry note, before reverb, compression and mix gain. |
| Mute | Let mute reduce initial travel and shorten the tail separately. Obey actual damp timing, including the arranger’s 22–165 ms releases. Hard stops can interrupt a held drawing immediately. |
| Character | Gauge and speaking length shape the response. If pick position is explicitly known, vary the higher mode weights. Otherwise keep the measured reference profile. Keep small pen variations deterministic per attack and drawing. |

On a restrike, advance to the event time, retain the displacement, attenuate residual velocity for pick contact and add the new directed impulse. Bound the resulting energy smoothly. A new fret re-anchors the span without drawing through the stopping finger. Apply a shortened decay for a fret-hand articulation. Keep physical time running through missed frames.

Show the first drawing on the first eligible frame at the audible attack. For subsequent poses, sample each voice at the shared 83⅓ ms boundaries using its own elapsed audio time. A new attack or hard stop can interrupt a hold. Never slow the sweep to advertise the pick order. A skipped frame goes straight to the current pose. Never replay a backlog or extend a damp to finish a flourish. Once the remaining envelope and added width are both below visibility, restore the dry stroke and stop scheduling it. A zero crossing alone is insufficient.

## 5 · Put the line into the existing paper

- **Geometry.** Read [the board’s geometry](../src/page/module/03-neck-board.js) through `wire`, `lane`, `P`, `ss` and the actual endpoints. Keep everything nut-side of the stopped wire fixed. For an open string use its real start. The distant endpoint in the film is a drawing convention. Keep it stable through scrolling and clip the result to the viewport. Never treat a moving screen edge as the bridge. Verify left-handed, vertical, capo, shortened fifth string and last-visible-fret cases.
- **One owner.** In [block 19](../src/page/blocks/19-fw-script.js) replace the active string’s print operation in place with one variable-width filled path. Preserve print order, occlusion, accent colours, shadow, glyphs and the original SVG targets. The unused `drawVibration` draws paired arcs. Leave it out of this path. The film’s temporary canvas interception and full reprint are reference tools only.
- **Bends.** Initially yield to the existing bend owner through the full spring return. Then share its path so a small remaining vibration can ride on the speaking side of the bend. Settle exactly once on release, cancellation or loss of focus. Keep requested pitch and bend text unchanged.
- **Bound the work.** Reuse the surface’s frame loop. Cache geometry and the dry print. Redraw only the union of old and new stroke bounds, with antialiasing margins, into reusable strips. Replay intersecting ink records in their original order. Upload only changed regions. A drawing revision must invalidate the affected pixels even when every lamp is unchanged. No per-frame DOM measurement or idle animation loop.
- **High and Standard.** In [studio ink](../render/realism/porcelain/pc/live/studio/ink.js) and [render](../render/realism/porcelain/pc/live/studio/render.js), prototype replacement print regions. In [Opal exposure](../src/folio/opal/expose.glsl) select the replacement pigment before paper response and film. Preserve [trace refinement and held grips](../src/folio/opal/trace.js). Compare edge light and reflections with a full reprint, including where a marker crosses the stroke. If stationary secondary lighting leaves a visible ghost, correct the local lighting or fall back. Standard uses the same shape under its markers. Flat SVG may substitute the path in its original layer, or retain the dry line when unsupported.
- **Privacy and comfort.** Apply [the existing question and prediction guard](../src/page/blocks/20-fw-touch.js) before queuing and before drawing. Retain that safety check for legacy views while they exist. Clear pending motion when the board changes. Preserve static feedback with reduced motion. Export the settled print. Clear on Stop, hidden document, teardown or context loss. Restore a complete frame on recovery.

## 6 · Original delivery proposal and remaining review

| Stage | Deliverable | Advance when |
| --- | --- | --- |
| 1 · Match | Freeze the reference model and replay the same 17 attacks with the original take. Compare fixed poses and a second pass at the true audible times. | The opening turn, high G, chord sweep, line weight and rest match. Account for the film’s 12 Hz rounding separately from live timing. |
| 2 · Play | Behind a local development switch, make one Shapes board playable, then one Jam neck. Include soft, firm, repeated, rolled and stopped notes. | A silent viewing distinguishes the gestures. A mirrored unison, a tie, an unrelated keyboard and a stale damp never move the wrong string. |
| 3 · Refine | Compare fixed and simulated dynamics with identical audio, framing and daylight, then at night. Add bend and slide handoff, compact rendering and recovery. | Chris prefers the moving instrument at normal playing distance. Dense chords stay readable. Changing the graphics leaves audio and input timing intact. |
| 4 · Extend | Exercise other boards and instruments with confirmed contacts. Keep static diagrams, ambiguous inputs and hidden answers protected. | Each surface passes its own correctness and device checks. Keep the dry path as the rollback. |

**The first review film** should open directly on the three low-G attacks. Follow with the two Gs, a slow rake, a quick down–up, a ringing chord caught short and a repeated note that becomes a bend. Finish with the same Jam passage using the reference and simulated responses. Show actual phone size before magnification. Keep the score and audio identical between versions. No narration or picker for animation styles.

**Evidence before rollout**

- Log intended and displayed string, attack ID, audible frame, first drawing, damp and return to rest on synthetic fixtures. Target the first eligible display frame with no early strike, no missed attacks in the reference, no extra plucks and anchors within one device pixel. Compare 44.1 and 48 kHz, cold start, interrupted play, loop, seek and two boards at once. Inject wrong-string, duplicate and stale-release faults to prove the checks catch them.
- Compare the cropped redraw to a full reprint at matching poses and the final dry image to a cold redraw. Use [the ink acceptance matrix](FRETBOARD_INK.md#acceptance-before-rollout), including 22 px spacing, 360 × 640 through 3440 × 1440, both themes, no WebGL, reduced motion, keyboard and real touch. Check the quiet state, guide crossings and the tops of accidentals at playing size.
- Pair enabled and disabled runs of the [PC trial](../performance/pc/motion/trial.cjs). The [last ultrawide study](../performance/pc/motion/ULTRAWIDE.md) recorded 27.3 ms p95 for six strings. Rebaseline the exact candidate. Protect [route and hardware budgets](../project/ROADMAP.md#device-budgets), targeting 16.7 ms p95 at 60 Hz, stable memory, zero audio dropouts and no repeatable input delay increase in a 30-minute session. Record worst stalls. Where the target is missed, keep that tier experimental and simplify the ink work first.
- Work from authored sources on an isolated candidate. Reassemble changed optics with [assemble.cjs](../src/folio/opal/assemble.cjs) and verify with `--check`. Run both builders, the standard and browser suites, and targeted score-release, Jam sync, ink motion, light, held-grip, region and print-refinement checks. Add a Fine nib suite for the new cases. Keep adoption and deployment separate from this plan.
