# strings

1. THE MOTION IS TOO FAST TO DRAW. DRAW ITS TIME AVERAGE. One swing takes 12.1 ms on low E and 3.0 ms on high E. A frame lasts 6.9 to 16.7 ms and the eye averages over about 50 ms. The travelling kink is never visible in life, only the blurred band. So nothing in the shader should follow the string's phase, except the first half swing of the low strings.

2. RIGHT AFTER THE PLUCK THE BAND IS A PARALLELOGRAM, NOT A SPINDLE. A point on the string dwells on one edge, crosses at constant speed, then dwells on the other edge. Its density is two crisp thin lines with a flat, even fill between them. High-speed film of a steel guitar string shows exactly this, and the shape survives with rounded corners for at least 200 ms. The formula below reproduces the filmed +1.4 / -0.95 mm.

3. IT THEN BECOMES A SPINDLE. The upper partials die first. On a measured low E, partials 1 and 2 have time constants of 3.2 and 2.6 s, partials 3 to 5 only 0.5 to 0.65 s. What is left is a sine shape with arcsine density: bright rims, thin centre. Crossfade over about 0.35 to 0.5 s. Three partials written as centre c plus or minus half-width H land close to the parallelogram, so the crossfade causes no visible jump in shape.

4. DIRECTION HAS A SURPRISE. Before release the string leans toward the pick's travel. After release, the part over the neck throws mostly the OTHER way, because the pick is near the bridge and the kink returns mirrored. Open string, 30 percent along: +0.37h on the pick side, -0.86h on the far side. That lopsidedness is what makes an attack look real, and it costs nothing to draw.

5. SIZE. Measured or stated plucks are about 1 to 2 mm. Use h = 1.2 mm (high E) to 2.2 mm (low E) at medium, capped at 2.4 mm. With 11 mm lanes, two neighbours at full swing still leave 6 mm of clean paper between them.

6. DECAY IS SECONDS, NOT TENTHS. Open-string amplitude time constants measure about 1.1 s (B, high E) to 3 s or more (low E, A), and shorten up the neck. The project's earlier prototype used 0.16 to 0.22 s, roughly ten times too fast. Best source: the sounding voice's own envelope, so line, lamp and sound die together.

7. THE LIFE COMES FROM SLOW REAL EFFECTS. The swing plane rotates, at a derived 0.1 to 1 Hz, so the width seen from above breathes. The second partial also slips against the first, at a derived 0.07 to 0.6 Hz, so the band leans slowly from side to side. Both are pure functions of time, below 1.5 Hz, and look the same at 60 and 144 Hz.

8. COVERAGE IS A LINEAR-LIGHT MIX. The average of a moving opaque line is paper*(1-C) + ink*C. Put through an ink-thickness law, C comes out far too dark. By day the true late blur is faint (about 2 L* steps at the centre) and needs a legibility lift. On charcoal the same coverage is about 11 L* steps and needs none.

9. OTHER STRINGS BARELY MOVE. My upper limit is 16 dB below the played string for a perfect unison. Typical is far less, below one pixel. Show at most a 0.10 to 0.15 mm swelling, with no attack, and only on open strings that share a partial.

CHECKED on the CPU: all coverage formulas match brute-force time averages (error 2e-6 or less in double precision, about 5e-4 or less in 32-bit) and conserve ink. NOT CHECKED: nothing has been seen on screen, and the crossfade, wobble and lift are judgement values for the eye to settle. NOT FOUND: any published table of amplitude by string and loudness, any finger-mute time, or any sympathetic level measured on a guitar.

## recipe
UNITS: mm and seconds. y = distance across the sheet from the string's rest line. t = display time of this frame minus the time the attack is heard (use the audio output timestamp, not the call time).

=== 0. LAYERING ===
- Today the strings are baked in plate() in dev/render/face/board.js. A moving string over a baked one shows a still core. Leave each string's sounding span out of the baked plate and draw ALL strings analytically, so rest and motion use the same code and match exactly.
- One string per pixel is enough: take the nearest lane, because A + w/2 stays under half a lane.
- Multiply C by the existing clear mask (letters, rings). Pieces sit on top.
- If the image passes through a denoiser or temporal accumulation, apply C as albedo AFTER it, or the attack smears.

=== 1. PER STRING, ON THE CPU, ONCE PER ATTACK ===
L0 = 629 (or the scene scale); d = 120                 // pick to bridge
P   = clamp(1 - (d/L0)*2^(fret/12), 0.15, 0.85)
h   = hBase[s] * (vel/0.7)^0.8 * (P / (1 - d/L0))      // same pick force, shorter string
h   = min(h, 2.4)
hBase low E..high E = 2.2, 2.0, 1.8, 1.6, 1.4, 1.2
dir = sign of the pick's travel on the sheet. Downstroke = low string toward high string. Thin string on top: dir = -1 (y points down). Thick on top: +1. Upstroke: opposite.
a_n = 2*h*sin(n*PI*P) / (n*n*PI*PI*P*(1-P)),  n = 1,2,3      // signed
tau1 = [3.2,3.4,2.5,2.0,1.4,1.1][s] * max(0.2, 1 - 0.036*fret)
tau2 = 0.65*tau1 ;  tau3 = min(0.5, 0.45*tau1)
tm   = 0.35 plain, 0.50 wound
fp = 0.6 Hz, fmin = 0.12 Hz, slip = clamp(0.07*4^(fret/12)*2^(fret/12), 0.15, 0.5) Hz, each +/-20 % from a per-string seed

=== 2. PER STRING, PER FRAME ===
fade1 = the voice's own LINEAR amplitude envelope, 1 at the attack (best: sound and line stay locked).
        Without it: 0.25*exp(-t/0.3) + 0.75*exp(-t/tau1)
th  = 2*PI*( fp*(tau1/2)*(1 - exp(-2*t/tau1)) + fmin*t )      // plane rotation, slows as the note dies
W   = sqrt(cos(th)^2 + 0.3025*sin(th)^2)                      // 1 at the attack, never below 0.55
mute = exp(-(t - tCut)/0.04) after a cut, else 1
S   = fade1 * W * mute                                        // breathes at 1.4 Hz at first, slowing to 0.24 Hz
r2  = exp(-t*(1/tau2 - 1/tau1)) ;  r3 = exp(-t*(1/tau3 - 1/tau1))
m   = exp(-t/tm)
sl  = cos(2*PI*slip*t)
All of these are functions of t only, so 60 Hz and 144 Hz look the same.

=== 3. POSITION ALONG THE STRING ===
phi(x) = continuous fret number at sheet position x (invert the drawn wire positions)
u = 1 - 2^(-(phi(x) - fret)/12)       // 0 at the stopped fret WIRE, 1 at the bridge
u <= 0 : still line. The piece sits behind the wire, so the line under it and back to the nut stays crisp and quiet. The bridge is off the picture: an open string at fret 22 has only reached u = 0.72, and the late spindle is widest 12 frets above the stop.

=== 4. SHADER: COVERAGE, box-filtered over pixel height q = 1/pxPerMm ===
fn G(s:f32, A:f32)->f32 { let a=abs(s); if(a>=A){return 1.5707963*a;}
   return s*asin(clamp(s/A,-1.,1.)) + sqrt(max(0.,A*A-s*s)); }
fn still(s:f32,w:f32,q:f32)->f32 { let a=.5*(w+q); let b=.5*(w-q);
   return (abs(s+a)-abs(s+b)-abs(s-b)+abs(s-a))/(2.*q); }
fn sq(v:f32)->f32 { return v*abs(v); }
fn J(s:f32,w:f32,q:f32)->f32 { let a=.5*(w+q); let b=.5*(w-q);
   return (sq(s+a)-sq(s+b)-sq(s-b)+sq(s-a))/(4.*q); }              // running integral of still
fn fill(y:f32,e1:f32,e2:f32,w:f32,q:f32)->f32 { let lo=min(e1,e2); let hi=max(e1,e2);
   if(hi-lo<.02){return still(y-.5*(lo+hi),w,q);}
   return (J(y-lo,w,q)-J(y-hi,w,q))/(hi-lo); }                     // string sweeping evenly from e1 to e2
fn swung(s:f32,w:f32,q:f32,A0:f32)->f32 { let A=max(A0,1e-3); let a=.5*(w+q); let b=.5*(w-q);
   return ((G(s+a,A)-G(s+b,A))-(G(s-b,A)-G(s-a,A)))/(3.14159265*q); }   // arcsine blur, equals still() as A -> 0
fn tri(u:f32,P:f32)->f32 { return select((1.-u)/(1.-P), u/P, u<P); }

// EARLY: parallelogram
E1 =  dir*h*S*tri(u,P)          // pick side
E2 = -dir*h*S*tri(u,1.-P)       // far side: the big bulge over the neck
f1 = abs(u-P) ; f2 = abs(u-(1.-P))
early = f1*still(y-E1,w,q) + f2*still(y-E2,w,q) + (1.-f1-f2)*fill(y,E1,E2,w,q)

// LATE: spindle with a slow lean
H = S*abs(a1*sin(PI*u) + a3*r3*sin(3.*PI*u))
c = dir*S*a2*r2*sin(2.*PI*u)*sl
late = swung(y-c, w, q, H)

C = mix(late, early, m)
Checks: the integral of C over y equals w; at t = 0, c +/- H lies close to E1 and E2, so the crossfade causes no visible jump.

=== 5. THE EXACT MOMENT OF THE ATTACK ===
a) PULL (only when the note is scheduled ahead): for -0.012 < t < 0 draw a SHARP still line at
   y0 = dir*h*tri(u,P)*((t+0.012)/0.012)^2.   One or two frames at 144 Hz, at most one at 60 Hz.
   For a live tap there is no time for it. Never delay the sound: start at (b).
b) FIRST HALF SWING: let s = (frame end - attack)*f0. If s < 0.5, replace early by the true partial exposure:
   a=f1/2 ; b=f2/2 ; r=.5-a-b ; sa=min(s,a) ; sr=clamp(s-a,0,r) ; sb=max(0,s-a-r)
   X = E1+(E2-E1)*sr/max(r,1e-5)
   C = ( sa*still(y-E1,w,q) + sr*fill(y,E1,X,w,q) + sb*still(y-E2,w,q) ) / s       // s > 0
   It starts on the pick side and then throws across. It matters on low E, A and D at 120-144 Hz. On the other strings a whole swing fits in the frame.
c) From s >= 0.5 use section 4 at full width. No ease-in.
d) Optional, to let the eye catch the direction: add dir*0.10*h*sin(PI*u)*exp(-t/0.045) to y0, E1, E2 and c.

=== 6. INK ===
Clift  = 1 - pow(1 - C, k),   k = mix(1, kMode, smoothstep(0.5*w, 1.5*w, H))
kMode  = 2.5 on cream by day, 1.0 to 1.2 on charcoal by night.   k = 1 is the true value.
albedo = mix(paper, ink, Clift) in LINEAR light, inside the same lighting as the rest of the sheet.
Paper fibre, tooth and sheet shading stay fixed to the PAPER and show through the blur.
Printed relief and ink sheen of the line: multiply by exp(-(H/w)^2), so they return as it settles.
No shadow. It is ink.
Below H = 0.04 mm (under one pixel) set H and c to 0 and stop updating.

=== 7. EVENTS ===
- Fretting without a pick: the printed line does not move.
- Repick: old S *= exp(-(t+0.015)/0.006) during the 15 ms before the new attack, then section 5.
- Mute or lift: S *= exp(-tc/0.04). Upper partials die first: divide tm and tau3 by 4. Palm mute: tau1 = 0.15 to 0.25 s, h x0.8.
- Hammer-on: new stop at once, h x0.5, P = 0.9 (the energy enters near the bridge end of nothing in particular, so keep it plain), dir*0.3 lean, m starts at 0.5. The finger pushes mostly down into the board, so show little sideways kick.
- Pull-off: a real sideways flick at the finger: h x0.5, dir = the finger's pull direction, P = 0.1 to 0.15 (plucked near the stopped end).
- Slide: move the stop continuously and recompute u every frame, late form only (m = 0), S loses an extra exp(-t/0.6) while moving.
- Bend: rest line becomes two straight segments, nut -> finger -> bridge. True travel is 7.5 to 11 mm, a whole lane, so scale it: offset = min(0.35*lane, 0.35*true). Add the vibration on top, measured from the bent line.
- Vibrato: same offset, 4 to 6 Hz, 0.2 to 0.4 mm. The only fast wobble allowed, and only when the sound has it.
- Sympathetic: only undamped open strings sharing a partial n with the played note. H = 0.12*vel*fadeOfDriver*(1 - exp(-t/0.6))*abs(sin(n*PI*u)), late form, no attack. Its still points are true and sit at frets 5, 12, 24 for n = 4 and at frets 7, 19 for n = 3: a quiet way to show the harmonic the two notes share.

=== 8. FIRST THINGS TO TUNE BY EYE, in order ===
kMode (day), hBase, tm, the 0.55 floor in W, fp. All section 2 to 7 constants are JUDGEMENT unless the numbers list says otherwise. Hammer-on, pull-off, slide, palm-mute and vibrato values have no measurement behind them.

## traps
Drawing the string at its true phase each frame. At 82-330 Hz it aliases against 60-144 Hz and strobes or crawls. Draw the time average, plus the first half swing.
A wave you can see travelling, or a slowed-down kink. The real kink crosses in about 2.6 ms. If any term depends on both x and t together, it will read as a wave animation. Here x sets the shape and t only scales it or leans it slowly.
Shimmer at 8-20 Hz. The earlier prototype ran at 15.5-19 Hz, which reads as flicker. Keep every visible wobble under about 2.5 Hz, except vibrato that is really in the sound.
A symmetric sine spindle at the instant of the pluck. Real plucks start as a tilted parallelogram, lopsided over the neck, with two crisp edge lines.
The wrong density. Early needs two lines with a flat fill. Late needs bright rims and a thin centre. A soft gaussian blur is wrong at both times and looks like a glow effect.
A still core line in the middle of the blur, usually the baked plate string showing underneath. Remove the sounding span from the plate.
Using coverage as ink thickness (absorption). With an ink transmittance of 0.05, C = 0.15 should leave 0.86 of the light but the thickness law leaves 0.64. Mix paper and ink in linear light, then add the legibility lift on purpose.
The same lift by day and night. On charcoal, thin coverage of pale ink already looks strong. With the day lift it becomes a glowing slab.
Easing in. A fade-up over even 50 ms kills the attack. Full width must be there in the first frame.
Bulging toward the pick over the neck. With the pick near the bridge, the neck part leans to the pick side only until release, then throws mostly to the opposite side.
Decay in tenths of a second, or line and lamp dying at different rates. Drive both from the voice's own linear envelope.
The whole string moving from the nut. It must be still from the nut to the stopped fret wire, including under the piece, with the first motion starting exactly at the wire.
A spindle centred on the picture. The widest point late in the note is 12 frets above the stop, because the bridge lies off the sheet. A band that closes at the last drawn fret says the string ends there.
All strings breathing in step. Give each string its own rates (+/-20 percent), and start the width cycle at full width on its own attack.
Paper grain moving or blurring with the string. Fibres and tooth belong to the sheet. Only the ink amount changes.
Relief, sheen or a drop shadow on the blur. A blurred line has no ridge to catch the light, and printed ink casts no shadow. Bring relief back as the line settles.
Too much size. Above about 2.4 mm the blurs crowd the pieces and the lanes stop reading as separate strings.
Sympathetic strings as strong as played ones, or starting with an attack. They swell slowly and stay near one pixel.
Copying phone video. The wavy or rippling strings seen there come from the camera's line-by-line shutter, not from the string.
A visible pop when motion stops. Rest and motion must come from the same function: swung() becomes still() exactly as the amplitude goes to zero.
Letting temporal accumulation or a denoiser process the moving ink. It smears the attack over several frames and leaves ghosts after a mute. Apply the ink after that stage.

## numbers
- Steel guitar string (.015 in, 0.65 m, 196.36 Hz) plucked 1.76 mm at a quarter of its length: swing at 0.41 of its length | about +1.4 mm / -0.95 mm (read from plot) | MEASURED | Kartofelev, Arro, Valimaki 2019, https://zenodo.org/records/3249372/files/smc_2019_059.pdf
- Same string: loss rate | 1.1 per second (time constant 0.91 s, on a monochord); swing fell from 1.4 to about 0.1 mm in 2 s | MEASURED | https://zenodo.org/records/3249372/files/smc_2019_059.pdf
- Same string: motion at one point | trapezoid (dwell, straight ramp, dwell) in the first 25 ms, still trapezoidal with rounded corners at 180-200 ms; partials above about 1 kHz die faster | MEASURED | https://zenodo.org/records/3249372/files/smc_2019_059.pdf
- Same string, very planar pluck: motion out of the pluck plane over 200 ms | about 0.01-0.02 mm against 0.27 mm in plane | MEASURED | https://zenodo.org/records/3249372/files/smc_2019_059.pdf
- Typical pluck displacement of a guitar string | 1-2 mm (stated as typical by the author, no measurement shown) | JUDGEMENT | Errede lecture notes, https://courses.physics.illinois.edu/phys406/sp2017/Lecture_Notes/Waves/PDF_FIles/Waves_2.pdf
- Pick speeds used in a strike study | 0.49, 1.12, 1.74 m/s | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC12609871/
- Open low E, time for each partial 1-5 to fall 15 dB (hollow-body electric, flatwounds, pickup) | 5.45, 4.49, 0.86, 0.87, 1.12 s | MEASURED | Rau et al. 2017, Table 1, https://isma2017.cirmmt.mcgill.ca/proceedings/pdf/ISMA_2017_paper_71.pdf
- Open low E, amplitude time constant for partials 1-5 | 3.16, 2.60, 0.50, 0.50, 0.65 s | DERIVED | T15 / 1.727 (15 dB = factor 5.62, ln = 1.727), from Rau et al. 2017 Table 1
- Open strings, time for the fundamental to fall 15 dB: A, D, G, B, high E | about 10, 4.4, 2.6, 1.85, 1.95 s (read by eye from Fig. 4, +/-0.2 s) | MEASURED | https://isma2017.cirmmt.mcgill.ca/proceedings/pdf/ISMA_2017_paper_71.pdf
- Open strings, fundamental amplitude time constant: low E, A, D, G, B, high E | 3.2, 5.8, 2.5, 1.5, 1.07, 1.13 s | DERIVED | T15 / 1.727 from Rau et al. 2017; the A value looks like an outlier
- Solid-body electric, G string (.017, 629 mm): T30 open, fret 5, 10, 12 (dead spot), 13, 17, 22 | 7.6, 6.3, 5.0, 2.0, 4.2, 2.5, 1.7 s (read from Fig. 12) | MEASURED | Pate, Le Carrou, Fabre 2014, https://www.lam.jussieu.fr/Membres/LeCarrou/Articles/A8_Pate_PredictingDecayTime.pdf
- Same G string, amplitude time constant: open, fret 5, 10, 12 (dead spot), 17, 22 | 2.20, 1.82, 1.45, 0.58, 0.72, 0.49 s; rough fit tau = 2.2*(1 - 0.036*fret) | DERIVED | T30 / 3.454 from Pate 2014
- Usual range of T30 on a solid-body electric; effect of the player's hold at a dead spot | 3-8 s; 3.3 s becomes 4.4 s | MEASURED | Le Carrou, Pate, Chomette 2019, https://www.lam.jussieu.fr/Membres/LeCarrou/Articles/A25_LeCarrou_InfluencePlayerElectricGuitar.pdf
- Isolated G string Q at 196, 400, 600, 800, 1000 Hz | about 2100, 2600, 3000, 3350, 3400 (read from plot) | MEASURED | Pate 2014
- Isolated G string, time constant per partial 1-5 | 3.41, 2.07, 1.59, 1.33, 1.08 s; ratios 1, 0.61, 0.47, 0.39, 0.32 | DERIVED | tau = Q/(pi f), from the Q values of Pate 2014
- Usual pick position in that study | 12 cm from the bridge | MEASURED | Pate 2014
- Pick position P measured from the stopped fret (0) to the bridge (1) | open 0.81, fret 5 0.75, fret 12 0.62 | DERIVED | P = 1 - (120/629)*2^(fret/12)
- Swing period, low E to high E | 12.1, 9.1, 6.8, 5.1, 4.1, 3.0 ms | DERIVED | 1000/f for 82.4, 110, 146.8, 196, 246.9, 329.6 Hz
- Time for the kink to cross an open G string | 2.6 ms | DERIVED | 0.629 m / 246 m/s (wave speed from Pate 2014)
- Integration time of cone vision in good light | about 50 ms (about 100 ms for the blue-sensitive path) | MEASURED | Review, search text only, https://ncbi.nlm.nih.gov/books/NBK11559/
- Swings averaged by the eye | about 4 on low E, about 16 on high E, so the eye sees the time average | DERIVED | 50 ms * 82.4 Hz = 4.1; 50 ms * 329.6 Hz = 16.5
- Parallelogram edges against the film | 1.385 and 0.962 mm, against about 1.4 and 0.95 mm measured | DERIVED | 1.76*0.59/0.75 and 1.76*0.41/0.75
- Share of time on edge 1, on edge 2 and in the flat fill, at u = 0.41 with P = 0.25 | 0.16, 0.34, 0.50 | DERIVED | |u-P|, |u-(1-P)|, remainder
- Open string (P = 0.81), reach on the pick side / far side at u = 0.19, 0.30, 0.50, 0.72 | +0.23/-1.00, +0.37/-0.86, +0.62/-0.62, +0.89/-0.35, times h | DERIVED | tri(u;P) and -tri(u;1-P); checked against a numerical travelling-wave string
- First three partials of a pluck, times h, for P = 0.81, 0.75, 0.62 | 0.740,-0.306,0.143 / 0.764,-0.270,0.085 / 0.800,-0.147,-0.041 | DERIVED | a_n = 2h sin(n pi P) / (n^2 pi^2 P(1-P))
- Fit of c +/- H (three partials) to the parallelogram at t = 0 | within 0.09h at all sampled points except u = 0.19, P = 0.81, where the far edge is 0.16h short | DERIVED | CPU check at six positions u for each of three pick positions
- Late density across the width | 1/(pi*sqrt(A^2 - y^2)): thin centre, bright rims | DERIVED | time spent at y by A*sin(wt)
- Late coverage for w = 0.24 mm at 12 px/mm, centre / rim, at A = 2, 1.5, 1, 0.5, 0.25 mm | 0.038/0.144, 0.051/0.167, 0.077/0.205, 0.154/0.296, 0.321/0.440 | DERIVED | evaluated from swung() below
- Late coverage for w = 0.12 mm (thin string), centre / rim, at A = 1.5, 1, 0.5 mm | 0.025/0.107, 0.038/0.131, 0.077/0.187 | DERIVED | evaluated from swung() below
- Visibility by day (paper 0.80, ink 0.05 linear) | C 0.05 changes L* from 91.7 to 90.0; C 0.15 to 86.4; with a lift of k = 2.5, C 0.05 gives 87.5 | DERIVED | linear mix, then L* = 116*Y^(1/3) - 16; paper and ink values assumed
- Visibility by night (paper 0.03, ink 0.75 linear) | C 0.05 changes L* from 20.0 to 30.9; C 0.15 to 43.9; no lift needed | DERIVED | same formula; paper and ink values assumed
- Accuracy of the coverage formulas | error 2e-6 or less in double precision; about 5e-5 or less in 32-bit up to 17 px/mm and 5e-4 at 34 px/mm; 1.4e-4 (up to 17 px/mm) with a coarse polynomial asin | DERIVED | CPU comparison with brute-force time averages; not run on the graphics card
- Exchange between swing planes on a wire displaced 10 mm: energy across the main plane | dip at 0.3 s, peak at about 0.7 s, faded by 1.5 s; main-plane energy down to a third at about 0.6 s and about 1/12 at 2 s | MEASURED | Ripplinger 2009 (0.94 mm piano wire, 775 mm, 159.6 Hz), https://physics.byu.edu/docs/thesis/197
- Two-stage fade from that film | amplitude 0.58 at 0.6 s (tau about 1.1 s), 0.29 at 2 s (tau about 2.0 s afterwards) | DERIVED | square roots of the energy ratios 1/3 and 1/12
- Rotation rate of the swing plane, open G, half-axes 2 x 0.5 mm, then 4 x 1 mm | 0.13 Hz, then 0.52 Hz; 8 times faster at the octave fret for the same size | DERIVED | (pi^2/16)*(EA/T)*(a*b/L^2)*f with EA/T = 29300/69.4 = 422. My own averaging derivation; order of magnitude only
- Slip of the second partial against the first, plain G: open, fret 5, fret 12 | 0.07, 0.17, 0.58 Hz | DERIVED | 3*B*f with B = pi^3 E d^4/(64 T L^2) = 1.23e-4 open; d 0.432 mm, T 69.43 N, L 0.629 m
- Slow beating caused by body coupling alone | 0.14 Hz or slower, too slow to matter | DERIVED | 1.2 cents (upper bound, Le Carrou 2019) at 196 Hz = 0.14 Hz
- Sideways string travel in bends | 7.5 and 11.1 mm (+/-0.5) | MEASURED | Grimes 2014, https://pmc.ncbi.nlm.nih.gov/articles/PMC4108333/
- Sympathetic string, upper limit for an exact unison through the bridge | 0.16 of the driver (-16 dB), peaking 1-2 s after the pluck | DERIVED | T/c = 0.282 kg/s; 2*0.282*1.76e-3 = 1e-3 per period, *196 = 0.19 per s; 0.19*2.2/e = 0.16
- Sympathetic string, typical level | about -30 dB, 0.05 mm, under one pixel | JUDGEMENT | no guitar measurement found
- Clean paper between two neighbouring strings, both at the 2.4 mm cap | 5.96 mm; the edge of a neighbouring piece is 6.25 mm from the string's rest line | DERIVED | 11 - 2*(2.4+0.12); 11 - 4.75. dev/render/face/board.js has GAP = 12.1, so real clearance is larger
- h at the pick point, medium note, low E to high E | 2.2, 2.0, 1.8, 1.6, 1.4, 1.2 mm; soft x0.4, loud x1.3, cap 2.4 mm | JUDGEMENT | kept near the 1-2 mm range above and scaled for legibility at 8-17 px/mm
- Starting time constants, low E to high E, open | 3.2, 3.4, 2.5, 2.0, 1.4, 1.1 s | JUDGEMENT | compromise between Rau 2017 and Pate 2014, with the A outlier tamed
- Parallelogram-to-spindle crossfade time constant | 0.35 s plain strings, 0.5 s wound | JUDGEMENT | guided by the 0.5-0.65 s decay of low E partials 3-5 and by corners still visible at 200 ms
- Mute fade of the line | 0.04 s time constant (the project's sound uses 0.03 s) | JUDGEMENT | no measured mute time found; dev/render/face/sound.js
- Earlier prototype's string behaviour | shimmer 15.5-19 Hz, amplitude time constant 0.16-0.22 s | DERIVED | dev/render/dxr-prototype/src/FretboardScene.cs: 15.5 + 3.5*bass Hz; 1/(6.2 - 1.6*bass)