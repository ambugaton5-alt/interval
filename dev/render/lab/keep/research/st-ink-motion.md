# ink-motion

1. Fresh ink goes matte in tenths of a second and lightens in minutes. The film sinks as a square root of time. An aqueous ink measured on five office copy papers took up 1.1 ml/m2 per root millisecond, so a 10 micrometre film is gone in about 0.08 s, 20 in 0.33 s and 40 in 1.3 s. Evaporation of the same film takes 2 to 6 minutes. Keep the gloss collapse at real speed and compress only the slow lightening, to 4 to 10 s.

2. Gloss does not fade evenly. The wet surface is flat and drops, so fibre tops poke through first and the shine breaks into islands in the valleys, from the thin edges inward. One threshold of falling level against the paper's own height map gives this almost free.

3. From straight above, wet ink mostly looks DARKER and smoother, not shinier. A window at about 40 degrees elevation reaches an overhead eye only off a surface tilted about 25 degrees. A 14 micrometre film on a 0.5 mm line tilts about 6 degrees. Expect deep, smooth, saturated colour, then matte, lighter and fibrous. Only a fat bead shows a thin glint, on its window-side edge.

4. Ink creeps slowly sideways. A 0.1 mm nib held 2 s on ordinary paper made a blot only 1.3 mm in radius, so roughly 0.9 mm per root second. A 30 mm wash cannot crawl into place. Lay it wet with a stroke and let only the last 0.3 to 0.9 mm creep.

5. A skilled line starts and stops smoothly (minimum jerk, peak speed 1.875 times the mean), slows on tight bends by about curvature to the power -1/3, and levels off at a constant speed when nearly straight. Measured top speed when drawing from memory is about 60 mm/s. That is too slow for music at 40 mm and more, so the recipe runs up to about 3 times faster at 40 mm. That is a deliberate cheat.

6. Real small objects settle faster than one frame. A clay piece this size weighs about 0.35 g. Dropped 0.3 mm it lands in 8 ms, and all bouncing ends within a further 7 ms. People judge elasticity by rebound height and by how long motion lasts, so any visible wobble makes clay look like rubber. Use critical damping. Weight comes from quick contact, a paper dent, a tighter contact shadow and a sliding highlight.

7. Neither the piece's weight nor a fingertip visibly compresses paper alone (0.9 to 5 micrometres). What gives is the sheet bending into a soft pad: about 0.1 mm per newton on felt, reaching about 12 mm out, with 1 to 3 % shading. The side of the dent FARTHER from the window brightens and the near side darkens.

8. Vision may lead sound far more than it may lag. The undetectable zone is sound up to 25 ms ahead or 100 ms behind. So show the dent on the touch frame, the light with the sound, and round light to the earlier frame. Dragging needs about 11 ms, so never smooth it.

9. Interruptibility comes from storing position and velocity, not a timeline. Every quantity is either a spring that accepts a new target at any instant, or an age measured from when that bit of ink was laid. Nothing waits for anything else, and the lamp reads only the sound.

Limits: I found no measured gloss-decay constant for water-based ink on uncoated cotton paper, no pen-force figures for skilled adults, no letterpress depth in millimetres and no overshoot threshold. Those values are derived or judgement and are labelled. Several papers were readable only as abstracts, search excerpts or secondary citations, marked in the source field.

## recipe
UNITS: mm, seconds, micrometres (um) for film and relief. Values are starting points. Constants not listed under "numbers" are JUDGEMENT.

====================================================
0. THREE RULES
====================================================
A. The lamp reads only the sound: lamp = light(loudness, t). No spring, ink age or line progress may multiply it or delay it.
B. Nothing is a timeline. Each quantity is either
   - a spring {x, v} with a target that may change on any frame, or
   - an age = now - laidTime for a bit of ink already on the sheet.
   Interrupting means changing the target or stopping the tip. x and v carry on, so nothing can jump.
C. Clocks. Contact (dent, shadow, tilt) starts on the pointer event, next frame. Light starts with the sound as it leaves the speaker. When light falls between frames, round EARLIER: tLight = heard() + 0.5 * frameTime. Early vision is safe to about 100 ms; early sound only to about 25 ms.

Exact step, any frame rate, safe to interrupt:
  function crit(s, target, w, dt) {
    const e = Math.exp(-w*dt), d = s.x - target, j = (s.v + w*d) * dt;
    s.x = target + (d + j) * e;  s.v = (s.v - w*j) * e;
  }
  // settles to 2 % in 5.83/w. Clamp dt to 0.05.

Minimum-jerk move that starts from any speed and acceleration (h = x1 - x0, ends at rest):
  c3 = ( 20h - 12 v0 T - 3 a0 T^2) / (2 T^3)
  c4 = (-30h + 16 v0 T + 3 a0 T^2) / (2 T^4)
  c5 = ( 12h -  6 v0 T -   a0 T^2) / (2 T^5)
  x(t) = x0 + v0 t + a0 t^2/2 + c3 t^3 + c4 t^4 + c5 t^5
To retarget: read x, v, a now, set a new T, restart. Clamp x so it never runs backwards.

Cost: these are a few numbers per mark on the CPU plus closed-form shading in the per-frame pass. Do NOT retrace the room for these motions. They are under 0.35 mm, so first-order corrections to the traced picture are enough.

====================================================
1. INK STATE, SHARED BY EVERY MARK
====================================================
Per mark: h0 (film laid, um), Ka (uptake), laid time, leave (0..1).
  line h0 14 -> matte in 0.16 s | ring h0 22 -> 0.40 s | wash h0 34 -> 0.96 s   (Ka = 1.1)
  Softer sized-cotton look: Ka 0.7 -> 0.40, 0.99, 2.4 s.

  let ms    = max(age, 0.) * 1000.;
  let level = h0 - Ka * sqrt(ms);              // um above the mean paper plane, goes negative
  let relief = (paperHeight(p) - meanHeight);  // um, about -8 .. +8, the SAME map the paper is lit with
  let film  = smoothstep(-1.5, 1.5, level - relief) * edgeThin;   // edgeThin: 1 inside, 0.5 at the ink edge
  let damp  = exp(-age / DAMP);                // DAMP 1.6 s line, 2.5 ring, 4.0 wash (compressed; real is minutes)
  let wet   = max(film, 0.6 * damp);

Shading:
  normal    = mix(paperNormal, flatNormal, film);        // liquid hides the fibres
  roughness = mix(0.55, 0.06, film);   F0 = mix(0.04, 0.02, film);
  Day, dark ink:  albedo = dry * mix(1.0, 0.55, wet);
  Coloured ink:   chroma * mix(1.0, 1.25, wet), lightness * mix(1.0, 0.88, wet).
  Night, pale ink on charcoal: albedo = dry * mix(1.0, 0.65, wet).
     Pale pigment scatters less while its pores hold water, so it starts thin and BLOOMS brighter as it dries. The reverse of day.
  Reflection: straight above, a flat film mirrors the ceiling, so add 0.02 * ceiling, not the window.
     Window glint only where the film normal tilts 15 to 32 degrees toward it: a fat bead's window-side edge, at most 0.06 mm wide, first 0.1 s.
  Same rule for a neighbour's lamp: grazing light on a flat film mirrors away from the eye, so wet ink stays dark beside a lit piece.

Edge and halo:
  creep  = min(0.92 * sqrt(age), cap) mm;   cap 0.02 line, 0.03 ring, 0.35 wash (ink itself)
  halo   = damp paper past the ink, out to min(0.35 * sqrt(age), 0.45) mm, multiplier 1 - 0.07 * damp by day, 1 - 0.25 * damp on charcoal
  Push the edge by fibre direction: edgeDist += (fibreNoise - 0.5) * 0.06 mm, scaled by min(age/0.3, 1). At 12 px/mm that is under a pixel.
  Dry edge line: +6 % density in the outer 0.08 mm of a wash only, growing with (1 - damp).
After 5 * DAMP, bake the mark as dry and let the renderer rest.

====================================================
2. A LINE THAT DRAWS ITSELF
====================================================
Path table, built once, 64 entries: equal TIME steps along the path.
  cost per mm = (1 + k / 0.02)^(1/3)      // k = curvature in 1/mm. Levels off when straight, -1/3 law when tight
  S(q) = arc length at which the running cost reaches the fraction q
Time: T = clamp(0.14 + 0.05 * sqrt(len), 0.22, 0.90)
  Playback, next note known: start at noteTime - T, so the tip ARRIVES with the sound.
  Live play: start on the strike, T = min(T, 0.24). The note is already lit; the line only explains it.
Tip: q runs 0 -> 1 by minimum jerk; s = S(q). As the tip passes each table entry, write its laid time.
Pixel at arc length u: hidden if u > s, else age = now - laidTime(u).
  Tip: a 40 mm line peaks near 160 mm/s, about 33 px a frame at 12 px/mm and 60 Hz.
  So blend over the frame: cover = clamp((s_now - u) / max(s_now - s_prev, w), 0, 1). Never a hard dot.
Width: w = w0 * start * end * (1 - 0.08 * (v / vPeak - 0.5)) * (1 + 0.015 * noise(u / 4 mm))
  start = 1 + 0.12 * exp(-u / 0.4)              // the nib lands and rests about 40 ms
  end   = mix(0.55, 1, smoothstep(0, 1.2, len - u))   // and lifts in about 1.2 mm
  Path wander 0.03 mm, wavelength 8 to 12 mm. Force follows its own slow noise, not speed.
What it shows: a darker, smoother stretch trailing the tip by v * matte time, about 100 mm/s x 0.16 s = 16 mm. That gives direction without any glow.
Interrupt: new target before arrival -> retarget with T = 0.09 for the rest, or lift: taper over the next 1.5 mm in 60 ms and stop. Resume from s, never from 0.

====================================================
3. A RING THAT PRINTS
====================================================
A press touches everywhere at once. Even a nip rolling at 0.5 m/s crosses 8 mm in 16 ms, one frame. Do not sweep it round.
  0 ms       whole ring there at 0.85 density, smooth and dark
  0-60 ms    density to 1.0; edge squeezes out 0.03 mm, rim 5 % denser over 0.06 mm
  60-400 ms  the smooth look breaks into islands (the film formula does it), fibres return
  0-0.5 s    halo out to about 0.25 mm
  to 6-8 s   settles to dry colour
  Bite: a printed dent 0.03 mm deep, 0.10 mm shoulder, eased in with crit w = 60 and then permanent while the ring exists.
  Density noise fixed to the sheet: 3 % at 0.3 mm, 2 % at 2 mm. Same place, same flaws, every time.
Interrupt: a second print on the same ring sets film = max(current film, new film). Never restart from blank.

====================================================
4. A WASH THAT SOAKS IN
====================================================
Creep at 0.92 mm per root second would take 170 s to cover 12 mm, so lay it, then soak it.
  Lay: a front crosses the shape by minimum jerk, T = clamp(0.12 + 0.03 * sqrt(width), 0.18, 0.45). Front edge 1.2 mm soft, broken up by relief.
  A laid time per pixel follows from the front position, so the first side dries first.
  0-1 s      dark and smooth, then islands; pigment settles in valleys: density * (1 + 0.15 * valley)
  0-1 s      the outer edge creeps 0.35 mm, ragged along the fibres
  1-12 s     lightens 12 %, loses 20 % chroma, edge line appears
  Strength: paper keeps 80 % or more of its brightness under any wash that has letters on it.
Interrupt: a new shape mid-lay -> stop the front, retarget it to the new outline; pixels outside go to section 5.

====================================================
5. INK THAT LEAVES AGAIN
====================================================
Impossible in life, so borrow the nearest real thing: ink lifted by blotting paper. Fibre tops give it up first, valleys last. Never run the drawing backwards.
  leave.target = 1; crit(leave, 1, 16, dt)            // 2 % left at 0.36 s
  q    = clamp((-relief + 8) / 16, 0, 1)               // 0 tops, 1 valleys
  keep = 1 - smoothstep(q - 0.18, q + 0.18, leave * 1.36 - 0.18)
  density *= max(keep, ghost);   ghost = 0.05 * exp(-(t since 0.36) / 0.7), gone at 2 s
  No gloss on the way out. The bite relaxes with tau 0.9 s.
  Letters: w = 45, no ghost, so a half-gone letter lasts under 0.13 s.
Interrupt: wanted again -> leave.target = 0 with w = 40 and re-wet: h0 = full h0 * leave at that moment, laid time = now.

====================================================
6. THE PAPER DENT
====================================================
Sheet over a soft pad, checked numerically to 0.4 %:
  S(rho) = exp(-0.88 rho) * (cos(0.62 rho) + 1.22 sin(0.62 rho));   rho = d / L,  L = 4.0 mm
  under a clay piece: d = max(r - 4.0, 0)      under a fingertip: d = sqrt(r*r + 4.0) - 2.0
  height z = -w0 * S
  shade = 1 - 0.7 * dot(grad z, toWindow.xy) * cot(elevation)
  Check the sign: with the window upper left, the LOWER RIGHT of a dent is brighter.
Depth: w0 = 0.12 mm per N. Normal press 2 N = 0.24 mm, soft 1 N, hard and maximum 3 N = 0.36 mm.
Two parts: fast = 0.88 of the depth on the spring; slow = 0.12 that chases it, tau 0.25 s going down, 0.9 s coming back.

====================================================
7. A CLAY PIECE: PRESSED, STRUCK, RELEASED
====================================================
PRESSED (pointer down): crit(z, depth, w = 100). 50 % there after one 60 Hz frame, 98 % at 58 ms.
  Tilt toward the finger: 1.5 degrees * (offset / 4 mm), same spring. This is the strongest cue from above:
     highlight slides dome radius * tilt, e.g. 10 mm x 1.5 degrees = 0.26 mm = 3 px at 12 px/mm.
  Contact shadow: width 0.25 -> 0.10 mm, darkness 0.55 -> 0.75. A piece raised by hover: shadow shifts 1.19 mm per mm of lift.
  The lamp's level does not change. Only its geometry may: +8 % within 1 mm of the foot, -6 % beyond 5 mm.
  Do not scale the piece. Real change is 0.075 %.
HELD: depth follows pressure if known; otherwise dead still. No breathing.
STRUCK by playback, no finger: a kick, not a press.
  z.v += peak * 2.718 * 57;   crit(z, rest, w = 57);   peak = 0.07 mm * sqrt(loudness)
  Deepest at 17.5 ms, settled at 0.10 s, ready for sixteenths at 150 bpm. Repeats add up; clamp z to 0.36.
RELEASED: crit(z, rest, w = 45), 98 % at 0.13 s, no overshoot, then the slow 12 % tail.
  Lifted and dropped: fall in 8 ms, i.e. one frame. Show contact on the next frame with a kick of 0.05 mm. No bounce.
DRAGGED or bent: position = pointer, no smoothing at all. Spring only after release, starting with the pointer's speed.

====================================================
8. A PRINTED NOTE PRESSED INTO THE SHEET
====================================================
  Fingertip dent, w0 = 0.12 mm per N, same press and release springs as section 7.
  Ink and letter ride down with the paper: same shading on both, no size change.
  Under the pad (r < 4 mm) fibres flatten: fibre normal strength * (1 - 0.25 * press), roughness * (1 - 0.12 * press); returns with tau 0.9 s, so a pressed place stays faintly smooth for a second or two.
  No new wetness: this ink is old and dry.
  The light under the sheet starts with the sound, whatever the dent is doing.

====================================================
9. ONE LIVE PRESS
====================================================
  touch         sound scheduled at once; dent target set
  +1 frame      dent 50 %, highlight moved, contact shadow tightened
  sound leaves  lamp at full on that frame, or up to half a frame before
  +58 ms        dent settled
  0-240 ms      line drawn to the note, if there is one
  about 100 ms  finger usually lifts; release starts from the present x and v
  +130 ms       piece home; slow tail to about 3 s; lamp still following the string
Strums: strings 20 ms or more apart start to read as separate. Keep each at its own true time and never quantise to a chord.
Reduced motion: no drawing, no kick. Marks appear at full length and settle over 0.12 s. Light unchanged.

====================================================
10. TESTS
====================================================
  Interrupt every recipe at 10, 30, 60, 120 and 250 ms. No quantity may step more than its own speed allows in one frame.
  Turn all of this off. Sound onset and lamp level must be identical.
  Freeze at 0, 50, 150, 400 ms and 2 s. Each still must look like a photograph of something possible.
  Judge at full neck size, then at 17 px/mm.

## traps
Fading ink in with opacity. Real ink arrives at nearly full density, wet and dark, and changes afterwards. Lay it at 0.85 or more on the first frame and let the surface change.
Making wet ink sparkle. From straight above a flat film mirrors the ceiling, not the window. Glossy white streaks on every new line look like plastic. Show wetness as darker, smoother and richer.
Fading the gloss evenly. Threshold the falling level against the paper's own height map, so that shine breaks into islands between the fibres.
Using separate noise for the ink and the paper. Bleed, islands, valleys and lifting must all read the same height and fibre map the paper is lit with, or the ink floats.
Growing a wash outward like a stain in seconds. Paper creep is under 1 mm in the first second. Lay the wash with a front, then let only its edge creep.
Easing a line with a generic curve and a constant width. Slow it on tight bends, let it land and lift, and keep force variation independent of speed.
A bright dot or glow at the pen tip. It reads as a cursor. The wet trail already shows direction and speed.
Revealing rings by sweeping round them. A press prints all at once. Sweeping says loading indicator.
Running the drawing backwards to remove it. It looks like video rewind. Lift from fibre tops first and leave a faint ghost for up to 2 s.
Bounce, wobble or overshoot on clay. Longer motion and rebounds are how people judge something elastic. Keep critical damping, and nothing visible moving after about 0.13 s except the paper's slow recovery.
Scaling a pressed piece to 95 %. From above, sinking 0.3 mm changes size by 0.075 %. Use highlight slide, contact shadow and paper dent instead.
Getting the dent's light the wrong way round. With the window at the upper left, a dent is dark at the upper left and bright at the lower right. Reversed, it reads as a bump.
Cross-fading between two traced pictures of a raised and a pressed piece. Two shadows show at once. Move the shadow and highlight by formula.
Holding the dent back until the sound starts, or the light until the dent finishes. Contact belongs to the finger and light belongs to the sound. Each keeps its own clock.
Rounding light to the later frame. Sound leading the picture is noticed from about 45 ms, picture leading sound only from about 125 ms. Round early.
Smoothing a drag or a bend. People notice about 11 ms on direct dragging. Follow the pointer exactly and use the spring only after release.
Timers and queued animations. A fast phrase then builds a backlog, or snaps. Keep position and speed for each quantity and change only the target.
Restarting a mark from blank when it is hit again. Take the wetter of the old and new film, and carry on from the present state.
New random flaws each time a mark prints. A real plate and sheet keep their flaws. Seed all variation from the position on the sheet.
Everything animating on every note. At speed the sheet turns into weather. The lamp and a 0.07 mm kick are enough for most notes; keep drawn lines and washes for real musical relationships.
Using day behaviour at night. Pale ink on charcoal starts thin and brightens as it dries, and damp charcoal gets clearly darker. Dark-ink rules turned upside down look wrong.
Hiding the time compression. Real lightening takes minutes and a real 40 mm stroke takes over a second. Compress those two only. If the gloss collapse is also slowed for show, it reads as syrup.

## numbers
- Ink uptake rate Ka on uncoated copy paper (average over 5 office papers, one aqueous ink) | 1.1 ml/m2 per ms^0.5 (1 ml/m2 = 1 micrometre of film). Stated useful range for inks 0.2 to below 1.5 | MEASURED | Canon patent, Bristow method: https://patents.google.com/patent/DE60022805T2/en
- Uptake rate on fully wetted papers (ethanol, upper bound) | 3.1 to 5.7 ml/m2 per ms^0.5; mean pore radius about 2 micrometres; porosity 37 to 48 %; tortuosity above 10 | MEASURED | Yamazaki and Munakata 1993, Table 3 (scanned table, columns read from the text layer): https://bioresources.cnr.ncsu.edu/wp-content/uploads/2020/03/1993.2.913.pdf
- Paper classed as poorly absorbent | 10 ml/m2 or less taken up by 30 ms^0.5, i.e. within 0.9 s | MEASURED | Classification quoted in a patent, read as a search excerpt only: https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10953657
- Time for a wet film to sink in on copy-like paper | 5 um: 21 ms. 10 um: 83 ms. 20 um: 331 ms. 40 um: 1.3 s | DERIVED | t = (film / Ka)^2 with Ka 1.1, ignoring surface roughness volume, e.g. (20/1.1)^2 = 331 ms
- The same on sized, poorly absorbent art paper | 10 um: about 0.9 s. 20 um: about 3.6 s | DERIVED | Ka = 10/30 = 0.333; (10/0.333)^2 = 902 ms
- Ink-jet setting time on paper | 30 to 100 ms in high-speed inkjet | MEASURED | Cited from earlier work in https://pmc.ncbi.nlm.nih.gov/articles/PMC9072721
- Order of events for a drop on uncoated paper | Brief sideways spread, then downward soak dominates, then slow ragged creep under the surface after the drop has vanished. None of the papers followed the plain Lucas-Washburn rate exactly | MEASURED | Oliver 1981: https://bioresources.cnr.ncsu.edu/wp-content/uploads/2022/01/1981.2.851.pdf
- Bosanquet inertial phase | 0.04 to 12 microseconds, so it can be ignored | DERIVED | tau = density x r^2 / (8 x viscosity); r 2 um, 1 mPa s: 1000 x 4e-12 / 0.008 = 0.5 us
- Average ink depth in five uncoated inkjet handsheets | 43 to 69 micrometres | MEASURED | Li et al. 2015, Table 3: https://bioresources.cnr.ncsu.edu/BioRes_10/BioRes_10_4_8135_Ink_Penetration_Uncoated_Inkjet_Paper_7740.pdf
- Blot and line from a real nib on ordinary paper | 0.1 mm nib held 2 s: blot radius 1.3 mm (theory said 3). Moving at 5 mm/s: line 0.7 mm wide (theory said 0.82) | MEASURED | Kim et al. PRL 107, 264501, reported in https://physicsworld.com/a/physics-of-writing-is-derived-at-last/
- Sideways creep coefficient | about 0.92 mm per s^0.5 on ordinary paper; suggest 0.35 for sized cotton (judgement) | DERIVED | 1.3 mm / sqrt(2 s) = 0.92, assuming root-time growth
- Swelling from a 40 ms nib landing | about 0.18 mm radius at most, less from a fine nib on sized paper | DERIVED | 1.3 x sqrt(0.04/2) = 0.18
- Evaporation of a 10 micrometre water film, 23 C, 50 % humidity | about 2 to 6 minutes (93 to 309 g/m2 per hour) | DERIVED | flux = D x c_sat x (1-RH) / boundary layer; 2.5e-5 x 20.6 x 0.5 / 0.005 = 0.0515 g/m2/s, 10/0.0515 = 194 s; layers of 3 to 10 mm give 117 to 388 s
- Stages of a flooded watercolour sheet | glossy at 2 min, satin 4 min, matte but slightly darker 7 min, looks dry 10 min, dry 20 min | MEASURED | Artist's site, Dutch text, timings approximate: https://bertverhees.github.io/wet1.html
- Change from wet to dry, watercolour | Saturation falls 20 % or more for many pigments and nearly 30 % for one orange. Dark earths get up to 30 % lighter; some pigments hold their lightness or darken about 5 % | MEASURED | Spectrophotometer, wet at 30 to 60 s and dry after 4 h: https://bertverhees.github.io/watere.html and https://bertverhees.github.io/pigmt8.html
- Wet ink colour multiplier | chroma x 1.25 when wet | DERIVED | 1 / (1 - 0.20) = 1.25
- Cream paper darkening under a full water film | albedo 0.85 falls to about 0.75 (x 0.89); 0.80 to 0.68 (x 0.86) | DERIVED | Lekner-Dorf form: absorbed = 0.98a / (1 - 0.475(1-a)); a = 0.15 gives 0.247. The 0.475 internal reflection is from memory for n = 1.33. Paper albedo 0.85 is the value used in https://groups.csail.mit.edu/graphics/pubs/wet_materials_egwr99.pdf
- Mirror reflection straight down | 2.0 % from a water film; 0.36 % at the water-to-cellulose boundary | DERIVED | ((1.33-1)/(1.33+1))^2 = 0.020; ((1.5-1.33)/(1.5+1.33))^2 = 0.0036
- Slope of a thin wet line against the slope needed to show the window | 6.4 degrees for a 14 um film on a 0.5 mm line; about 25 degrees needed | DERIVED | edge slope of a shallow cap = 4h/w = 0.056/0.5 = 0.112 rad; needed tilt = (90 - 40)/2 = 25 for an assumed 40 degree window elevation
- Gloss right after printing on coated stock | Two overlapping exponentials: a fast rise as the film levels, then a much slower fall as binder sinks and roughness returns | MEASURED | Metallic UV ink, so shape only, not timing: https://jpmtr.org/Advances_48_2022_01.pdf
- Minimum-jerk peak speed | 1.875 x mean speed, at half time | DERIVED | derivative of 10t^3 - 15t^4 + 6t^5 at t = 0.5: 7.5 - 7.5 + 1.875. Law: Flash and Hogan 1985
- Speed against curvature | speed proportional to curvature^(-1/3) | MEASURED | Review: https://pmc.ncbi.nlm.nih.gov/articles/PMC11968483/ and ellipse work https://pmc.ncbi.nlm.nih.gov/articles/PMC6573701
- Speed on shallow curves | levels off at a constant speed rather than rising without limit | MEASURED | Tyler et al. 2025 abstract: https://www.ski.org/publication/spatiomotor-dynamics-of-hand-movements-during-the-drawing-of-memory-guided-trajectories-without-visual-feedback/
- Top hand speed when drawing from memory | about 60 mm/s | MEASURED | Same paper, seen only as a search excerpt because the full text was blocked: https://openaccess.city.ac.uk/id/eprint/35291/
- Honest hand time for a line at that top speed | 11 mm 0.34 s; 20 mm 0.63 s; 40 mm 1.25 s; 80 mm 2.5 s | DERIVED | T = 1.875 x length / 60
- Pen force against pen movement | Only weakly linked for most writers. Force is controlled separately, and speed cannot predict it | MEASURED | Schomaker and Plamondon 1990: https://www.ai.rug.nl/~lambert/papers/pen-pressure.pdf
- Pen-tip force while writing | group means 0.65 to 1.23 N (schoolchildren) | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC3722657
- Total length of a button press | about 100 ms | MEASURED | Cited in https://userinterfaces.aalto.fi/impact_activation/resources/impact-activation_CameraReady.pdf
- Contact time of real strikes | piano hammer about 4 ms in the bass, under 1 ms at the top; drumstick about 5 to 8 ms | MEASURED | https://www.speech.kth.se/music/5_lectures/askenflt/stricont.html ; drumstick from a search excerpt of https://www.speech.kth.se/publications/masterprojects/2006/AndreasWagner.pdf
- Smallest noticeable delay on touch | direct: 11 ms dragging, 69 ms tapping. Indirect: 55 ms dragging, 96 ms tapping. Improvements of 8.3 ms can be noticed | MEASURED | Deber et al. 2015, as cited in https://arxiv.org/html/2408.02525v1
- Suggested feedback delay for a touch button | visual 30 to 85 ms, sound 20 to 70 ms, touch 5 to 50 ms | MEASURED | Kaaresoja thesis, abstract seen as a search excerpt: https://theses.gla.ac.uk/7075
- Sound delay on a percussion instrument | 0 ms rated clearly better than 20 ms, and better than 10 ms with 3 ms of jitter | MEASURED | Jack, Stockman and McPherson 2016, search excerpt: https://instrumentslab.org/data/andrew/jack_am2016.pdf
- Sound against picture, general viewers | noticed at about 45 ms sound early or 125 ms sound late; undetectable zone 25 ms early to 100 ms late | MEASURED | ITU-R BT.1359-1: https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf
- Sound against picture, a hammer blow | 75 ms sound early to 188 ms sound late | MEASURED | Dixon and Spitz 1980, tabulated in https://pmc.ncbi.nlm.nih.gov/articles/PMC3314884
- Two visual events seen as separate or ordered | about 20 to 30 ms apart | MEASURED | Search excerpts on Hirsh and Sherrick 1961 and later work: https://pmc.ncbi.nlm.nih.gov/articles/PMC3895996
- How people judge elasticity | Mainly the height of each bounce against the last, then how long the bounce lasts. The path alone gave 82 % of the full rating | MEASURED | Paulun and Fleming 2020, citing Warren 1987: https://pmc.ncbi.nlm.nih.gov/articles/PMC7416883
- Paper stiffness through its thickness | about 4.5 MPa (4 to 5) | MEASURED | https://bioresources.cnr.ncsu.edu/wp-content/uploads/2020/03/2001.2.1043.pdf
- Paperboard squeezed to 0.7 MPa and let go | 25 to 36 um deformation. After a 1.5 to 2 ms pulse it recovers fully within 5 s; after a slow squeeze some deformation remains | MEASURED | Rydefalk et al. 2022: https://bioresources.cnr.ncsu.edu/wp-content/uploads/2024/05/frc.2022.1.311.pdf
- Clay piece, 8 mm across, 3 mm tall | 0.35 g, 3.4 mN, 68 Pa on the paper: no dent from its own weight | DERIVED | volume 151 mm3 x 2.3 g/cm3 (assumed height and density); 3.4 mN / 50 mm2
- Fingertip force through the piece | 0.5 N: 10 kPa. 1 N: 20 kPa. 3 N: 60 kPa. A 0.4 mm sheet squeezes only 0.9, 1.8 and 5.3 um | DERIVED | force / 50.3 mm2; strain = pressure / 4.5 MPa; x 400 um
- Drop of 0.3 mm onto paper | lands in 7.8 ms at 77 mm/s; first bounce 27 um; all bouncing over 6.7 ms later | DERIVED | t = sqrt(2h/g); bounce = e^2 h; bounce time = 2v/g x e/(1-e), with assumed rebound e = 0.3
- Sheet bending into a soft pad | 0.12 mm per N on 3 mm felt, bending length 4.0 mm; 0.06 mm per N and 2.9 mm on firmer felt | DERIVED | D = E h^3 / 12(1-v^2) = 0.0176 N m (3 GPa, 0.4 mm); k = pad stiffness/thickness; L = (D/k)^0.25; w0 = F / (8 sqrt(kD)). Pad and sheet stiffness are assumed
- Shading from that dent | about 1.6 % per N at the steepest place, for a 40 degree window | DERIVED | max slope = 0.457 x w0/L = 0.0131; x cot 40 (1.19) = 0.0156. A large window reduces it, so x 0.7
- Shadow shift per mm of lift | 1.19 mm at 40 degrees elevation, 1.73 at 30 | DERIVED | 1 / tan(elevation)
- Highlight slide per degree of tilt | 0.10 mm on a 6 mm dome radius, 0.17 on 10, 0.35 on 20 | DERIVED | radius x pi/180
- Size change from sinking 0.3 mm, camera 400 mm up | 0.075 %, about 0.006 mm across the piece: invisible | DERIVED | 0.3 / 400 x 8 mm
- Spring overshoot | 0 % at damping 1.0; 1.5 % at 0.8; 0.6 % at 0.85 | DERIVED | exp(-pi z / sqrt(1 - z^2))
- Settling to within 2 % at critical damping | 5.83 / omega: 58 ms at omega 100, 130 ms at omega 45 | DERIVED | (1 + x) exp(-x) = 0.02 at x = 5.83
- Published interface advice on springs | start at 100 % damping; bounce (80 %) only when the gesture carried momentum | MEASURED | Design guidance, not an experiment. Apple, Designing Fluid Interfaces 2018: https://developer.apple.com/videos/play/wwdc2018/803/
- Drawing time used for a link line | 0.14 + 0.05 x sqrt(mm) s: 11 mm 0.31, 40 mm 0.46, 80 mm 0.59; capped at 0.24 s in live play | JUDGEMENT | Longer lines go faster, as hands do, but up to 3 times faster than a real hand at 40 mm and 4 times at 80
- Largest acceptable visible overshoot for clay | none; keep damping at 0.9 or above | JUDGEMENT | Rests on the bounce arithmetic and the elasticity finding above; no measured threshold found