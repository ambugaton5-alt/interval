# grammar

1. ONE GRAMMAR, FIVE VERBS. PRINT: a line draws itself along its path. LIFT: it thins out where it lies. LIGHT: ink that joins sounding notes shines. PASS: a short pressed accent runs along a line from the last note to this one. SHAKE: only the struck string moves, only beyond the stopped fret. All other ink stays still. Tail means cause, tip means consequence: low to high, earlier to later, old place to new place, first tap to second.

2. FAULT TO FIX FIRST. In show.wgsl:104 the statement that lights ROOT octave lines sits after a // on the same line, so it never runs. I rechecked this at 08:58 today. The page opens on G7 in C, where all 13 octave lines have tone root, so none of them can light. Break the line before the second "c =".

3. LIGHT RUNS TO SILENT PARTNERS. face.js:154 lights a whole octave line from the louder end. That breaks "light means sound". Use the end glow plus joint term in the recipe: one sounding end glows and fades within a few cm, and the whole line lights only when both ends sound. The opening G7 strum tests both cases: G at [0,3] and G at [3,0] both sound, while its line to [2,5] has a silent end.

4. NEW INK CANNOT DRAW ITSELF YET. All ink is baked into the traced sheet and appears complete in a 170 ms crossfade (face.js:176). Arcs, triad edges, rings and strings must leave the plate and always be drawn live, also at rest. Otherwise a moving string leaves its straight ghost behind. The densest scene I tried needs 1,731 arc segments against room for 7,166.

5. MOSTLY STILL. In the opening "walk" play only 3 of 29 steps change string. Draw a trail only when the hand crosses strings, never along one string, where the shaking string already is the line. That keeps 26 of the 29 steps free of extra ink.

6. OLD TIMING SURVIVES WITHOUT THE STEPS. The approved exposures (1/8, 51, 78, 95, 100%) are samples of 1 - .875(1-t)^2 over 333 ms. Run that curve at display rate and keep the 12-per-second stepping as a switch for the user to judge.

7. LATE INK SHOWS SOONER THAN EARLY INK. A broadcast standard puts noticeable error at about 45 ms when sound leads the picture and 125 ms when it lags. Ink that answers a note must never start before it, and its first mark must be up within about 45 ms.

8. MOST DATA IS ALREADY THERE. Missing: a list of sounding voices with cause and strum direction, the cause of a scene change, stable ink ids and order, length along each dash, and the change pairs in Compare.

9. MAIN CONFLICT. The 13 December text says ink never moves, and its author left moving strings open. The new request asks for vibrating strings, so strings become the single exception. Also open for the user: trail follows or meets the note, stepped or smooth drawing, and the blue used on first-inversion triads and rectangles.

HOW CHECKED. I ran the trial's own scene and layout code in Node to count ink and steps: no graphics card, browser or project change. Nothing here has been seen on screen. The web reader saved two PDFs to its own results folder by itself. My throwaway scripts are in the scratch folder.

## recipe
Paths are under %USERPROFILE%/OneDrive/Desktop/Interval/dev/ ; the trial is render/face.

== 1. RULES ==
R1 Tail = cause, tip = consequence. Pitch lines low to high. Time lines earlier to later. Voices old place to new. Measuring first tap to second. Strums in the order the notes sound.
R2 Ink that answers a note starts when that note is HEARD (sound.heard() >= v.t), never before, first mark within 45 ms. Only a ring may say what comes next, and it never glows.
R3 A finished drawing equals the printed line exactly. An accent leaves nothing behind.
R4 A relationship draws only when it changes (INK_CANON.md:107). A note on an existing line gives an accent, not a redraw.
R5 Only ink that joins two sounding places may shine.
R6 Direction repeats what shape, dash, tick, arrow or number already says. Motion and colour are never the only clue.
R7 Reduced motion (hands.js:8 already knows): finished drawing at once, no trails, no string motion, light stays.

What a scene change does, by cause (ui.js change(part, how)):
 plain choice      PRINT at once, 1/8 of the length in the first frame
 'follow'          PRINT after the strum of the new bar has sounded
 'step' (undo/redo), 'near' (box under the hand), first load     finished picture, no drawing
Ink with the same id in both scenes does nothing.

== 2. CURVES (seconds, mm) ==
T(L)     = clamp(.050*sqrt(L), .160, .480)      // seam across the whole neck: .600; triad: cap .360
front(t) = L*(1 - .875*(1 - min(1,t/T))^2)      // 0 before the start
lift(t)  = max(0, 1 - t/.250)^2                 // multiplies density; length stays
delay(r) = r * min(.045, .240/max(1,ranks-1))
Interrupted: a half-drawn line stops where its tip is and lifts. If wanted again it goes on from that length and density. Never restart from zero.

Nib, at arclength s behind the tip (d = front - s):
 half = half0*(1 + .18*exp(-d/2.5)*min(1, 4*(1-t/T)))     // pressure at the tip, zero when done
 age  = t - T*(1 - sqrt((1 - s/L)/.875))   for s > L/8, else t
 wet  = exp(-age/.105)                                    // dry after about .315 s, MARKERS.md:45
 cover = line(half) * (1 - smoothstep(front-.12, front+.12, s)) * dens * (1 + .08*wet)

LIGHT on a line, La and Lb from levels() at arc.ka and arc.kb:
 J    = sqrt(La*Lb)                                       // both sound: whole line
 glow = max(0, J + (La-J)*exp(-s/14) + (Lb-J)*exp(-(L-s)/14))
 colour = mix(lamp colour of piece a, lamp colour of piece b, s/L)
Triad edges use J alone, so a triad lights only when its corners really sound.

PASS on a printed line from the last note to this one, x = distance from the last note:
 D = min(.6*gap, .240); t = heard - v.t; x0 = L*(1-(1-t/D)^2)
 dens *= 1 + .6*exp(-((x-x0)/6)^2)*min(1, 4*(1-t/D))      // darker ink by day, denser pale ink at night. Not light.

TRAIL, only where no line exists. All must hold: previous and new note at least .090 apart, different strings, centres 14 to 75 mm apart. Drawn like PRINT in time D, bowed .12, from 5.6 mm outside one centre to 5.6 mm outside the other. Neutral ink, 35% density, half width .09. Keep three links at 1, 4/9, 1/9. Clear .250 after the last note.

SHAKE, string s, stopped at x0, far end x1, u = (x-x0)/(x1-x0):
 A = 1.42*sqrt(vel)*(low string 1 .. high string .6), capped at 1.57
 y = A * (1 - t/.5)^1.6 * cos(2*PI*f*t) * sin(PI*u) for 0 < t < .5, f = 3 low .. 4.4 high; nut side of x0 is zero
 First swing goes with the pick (v.way). A new attack starts from the displacement now on screen. A slide moves x0 without a new swing.
 Alternative to try beside it: the blurred spindle a camera sees, same A and fade, line ink spread as w/(PI*sqrt(A^2-y^2)). It is truer to a photograph and calmer. The user should pick by eye.

== 3. TABLE ==
"Trail" always means the trail rule above. Unless a row says otherwise: resting ink stays until the view changes; washes, letters, crosses, numbers, frets, nut and unstruck strings never move.

NECK
 Scale, chord marked, pentatonic marked, chord only, every root, roles, degrees, formula with octaves on
   Octave lines. PRINT on scene change, a to b = lower note to its octave, rank by pitch of a: reads as "the same note, higher". No arrow head.
   Chord strummed: SHAKE in step order, LIGHT from sounding ends, whole line only when both G's (or C's) sound.
   Hear the roots: PASS along the octave line where one joins the two roots, otherwise nothing over 75 mm.
   Walk, formula: trail on string crossings only (opening walk 3 of 29).
 Triads, all or one inversion
   PRINT each triad as one path, lowest string to highest, both edges in one stroke, rank by fret. Starting at the bass note shows what the inversion is. Ticks appear with the tip. LIGHT by J only. Still: edges during a walk.
 Find matching notes
   Rings PRINT, held first, same pitch next (both circles together), octaves nearest first. Each starts on the side facing the chosen note and closes both ways round. "Match" and "octaves" plays: light and string only, the hops reach 188 mm. Rings never glow.
 Box links, joins, map, split, overlap
   Map and split: washes rise in density over .250, no travelling edge. Links, joins, overlap: bars PRINT nut to body, which is up in pitch; box names appear whole when their bar is half drawn. Never react to notes.
 String shift
   Dashed seam PRINTs once nut to body (.600), then the short arrows low string to high, "+1" whole with each arrow. It is a fact about tuning, so no note touches it.
 Campanella
   Arcs PRINT as one chain in playing order. On play: PASS along each arc as its second note sounds, LIGHT by J while both strings ring. That overlap is the whole point of the view. All 12 of 12 steps have an arc. Keep the arrow.
 One string
   No trail. The shaking string is the line. The W, H or W+H just crossed darkens by 30% for .240 and returns. Letters do not move.
 Rectangles and stacks
   Outline PRINTs from its lowest corner both ways and meets at the highest, rank by fret. Still during play.

BOXES
 One box with neighbours: washes rise in density, names whole, no edge motion. Sliding the box by hand ('near'): no drawing at all.
 Hear this box, up to, down to: trail on crossings (10 of 32 in the first box). Roots: PASS on octave lines if on, else trail.
 Shared and lane rings: printed, still, never lit.
 Octaves or triads on: as in Neck, inside the box.
 Chunks: pale bands PRINT along each string low to high, strings low to high, X/Y/Z and "+n" whole. Still during play.

CHORDS
 Chord book: strum = SHAKE only, crossed strings never move. Note by note: trail (5 of 5 cross).
   Next chord set: held rings stand first, next rings PRINT low string to high once the present strum has sounded, starting on the side the finger comes from.
 Shapes: wash and crosses still, strum as above.
 Tones over the neck: next rings as above, rank by pitch. Arpeggio: trail (5 of 14 steps).
 Voices: held ring first, then voice arcs PRINT old to new, low voice first; the number appears whole when the tip passes it. "Moves": PASS as each new note sounds. "Change": PASS on each string as the second chord reaches it. Focus on what stays: no arcs. Guide tones: only the moving one.
 What stays: a held note gets NO motion. Its string shakes only if struck again. The one moving voice as above.
 Name a chord: no drawing. Strum shakes, arpeggio trail.
 Progression: at each bar SHAKE and LIGHT on the strum; next rings LIFT as pieces land; new next rings PRINT one beat later. Voices view: arcs change with the bar, after the strum.

INTERVALS
 From this note: arc PRINTs from the chosen note to the found one, also when that goes down in pitch. Nearest first, others .083 later. Name whole at the middle.
   Turn: PASS first to second. Together: whole line lit by J, colours of both pieces meeting on it. Inversion: trail (no arc exists).
 Everywhere: all pairs PRINT in one sweep nut to body. "Each": that pair alone lights, no trail to the next pair (hops reach 200 mm).
 Measure: nothing before the second tap, then the arc in tap order. One end stroke at the first note, two at the second (INK_CANON.md:79), missing today.

COMPARE
 At rest no ink, and keep it so. Same notes, other home: nothing draws, only the home piece changes.
 This, other: trail on crossings. "Changes": trail from old note to new, also on the same string (22, 22 and 62 mm in the opening pair of scales). This is the one exception to the crossing rule, because the pair is the subject.

EVERYWHERE, NEVER MOVES: paper, frets, nut, fret numbers, inlays, string names, letters, finger numbers, titles, washes, crosses, printed notes, and the string between nut and stopped fret. A drone never shakes a string. A note from the microphone lights but does not shake, because its string is a guess (FINE_NIB.md:133, :139).

== 4. FIELDS ==
Already there:
 ink arc {a, b, kind, tone, text, arrow, bend}: a to b already runs the right way in every view checked. Layout adds ka, kb and an ordered dash list.
 ink line {pts, ticks, closed, dash, w, a}: pts already run upward; for closed outlines pts[0] is the lowest corner.
 ink wash {cells}, text, cross.  notes {s, f, midi, role, solid, ring}
 plays[] {id, steps[{t,s,f,d,v}], follow[{t,set}], loop}
 voice in sound.js {key, s, f, t, vel, rate, base, cut, old, turned}. A new object = a new attack.
   After a slide use key: s = key >> 5, f = key & 31. v.s and v.f stay at the first place.
   A bend in semitones is 12*log2(rate/base). A drone has a text value in v.s.
Extra fields on ink and plays pass through model.js (:61, :66). Extra fields on NOTES are dropped (:58).

Missing, smallest addition each:
 1 sound.js: export sounding() -> [{id, s, f, t, vel, way, by, i, cut, u}] for heard voices. by: 'hand' | 'play' | 'drone' | 'ear'. way: pick direction, known in hands.js strum() and then lost. i: step number, private in the pump.
 2 ui.js: pass how as {view, how} to face.set.
 3 board.js: id = t|kind|tone|a|b|pts, plus rank from the table.
 4 view-neck.js:205: id per triad. Edges come as separate lines, and shared ones are shifted, so they cannot be chained safely by position.
 5 board.js bow(): return len and a parallel list of start lengths. Do not add a fifth number to each dash: face.js:154 spreads the dash into the buffer.
 6 view-more.js: keep the change pairs, or mark steps {pair:n}.
 7 arc.ends = [1,2] for Measure.
 8 colour per line in the live pass. Today it has only two channels, home and root.

== 5. HOW TO DRAW IT ==
Leave arcs, triad edges, rings and strings out of plate() and draw them in the live pass at rest too. Washes, bars, letters, crosses, frets stay printed; new bars are drawn live once and handed to the plate only if the two match.
Upload segments {ax, ay, bx, by, s0, item} once per scene. Each frame write only a small table per item {front, L, dens, half, La, Lb, x0, colours}: about 64 bytes x 60 items = 4 KB.
The film pass already prints live ink in the light that reaches that spot, e = c/(a.rgb*a.rgb+.004), and hides it under clay with 1-a.w (show.wgsl:103-106). So live ink shares lamps and shadows. It lacks the paper tooth, creep and relief of printed ink (trace.wgsl printed(), sheet()). Give it the same coverage noise in sheet mm, or rest and motion will look like two inks.
Order: string, frets on top, lines, rings, pieces.

for each scene change: old = Map(id -> item)
  for item in new: item.state = old.has(id) ? old.get(id) : cut ? done : {start: now + delay(rank)}
  for id in old not in new: lift from its present length and density
for each new voice v (heard >= v.t): if by is hand or play, shake(v.s); p = previous voice of the same run
  if p and v.t - p.t >= .090: line = join(p.key, v.key); line ? pass(line, p.key) : crossing(p, v) && trail(p, v)

Build order: fix show.wgsl:104, end glow, live arcs with PRINT, strings, rings, PASS, trail last.

== 6. OLD RULINGS AGAINST THE NEW REQUEST ==
 Ink never slides or bounces, printed strings open (TWO-CHANNELS.md:16, :55-62) / "have printed strings vibrate". New request wins. Strings are the only exception, and FINE_NIB.md:101 already gives the reason: ink shows which string sounds.
 Twelve drawings a second (TWO-CHANNELS.md:72-88, his own words) / "maintain photographic quality throughout". Same curve, smooth. Keep a switch and let him choose. FINE_NIB.md:7 says he found the old swing distracting and the steps hard to recognise.
 No glows (TWO-CHANNELS.md:3) / notes "illuminate the surrounding paper". No conflict: lamp light on paper is allowed (:46).
 Never ahead of the sound (TWO-CHANNELS.md:82) / picture turns 40 ms early (hands.js:130). Keep the early turn for pieces, time ink from the heard note.
 Trail follows the note here. A trail that arrives with the note looks more like a hand, but shows the answer early. Ask him.
 SCENE.md:183 lights the whole octave line / light means sound. Use the end glow.
 Blue means home, yet first-inversion triads (view-neck.js:205) and rectangles (:197) are blue. Ticks and outline already tell them apart. Changing it is his call.
 The dashed seam uses broken line, which INK_CANON.md:38 keeps for octaves. Its longer 2.2 mm dash is the only difference.
 INK_CANON's colours for home and hexagon are out of date; MARKERS.md:11-14 is current.

## traps
Everything draws at once, or redraws on every note. Draw only what changed, in order, within about two thirds of a second; a note on an existing line gives an accent.
Trail on every step. A walk turns into scribble. Draw it only when the hand crosses strings, keep three links, clear it 250 ms after the last note.
A straight ghost string under the moving one. Strings must leave the printed plate completely, not be drawn over it.
Resting ink and moving ink that look different. Use one coverage routine for both, with the same paper tooth, or lines will pop when they finish.
Ink before its sound. Time it from sound.heard() and v.t, not from the click or the scene change. Being late is noticed sooner than being early, so do not wait for the next beat either.
Light running to a silent note. It says something sounds that does not. Fade it from the sounding end.
Accents drawn as light. A pass is pressed ink. Only sounding notes give light.
Lines that slide, stretch, scale or fade in complete. They read as screen graphics. Draw along the path and lift in place.
Letters or numbers written stroke by stroke. They appear whole.
Restarting from zero when interrupted. Go on from the length and density now on screen.
Slowing a fast strum to show the motion. Strings must overlap as the notes do.
Moving a crossed string, a drone string, a held string that was not struck again, or a string guessed from the microphone.
Arrow heads on octave lines or held notes. An octave has a lower and a higher end, but no order in time.
Constant shimmer or edge boil on resting ink. At rest the sheet must be perfectly still.
A rubber-band string. Cap it at 1.57 mm, keep the nut side dead straight, end by half a second, and compare it with the blurred spindle a camera would show.
Reading v.s and v.f after a slide. They hold the first place; use v.key.
Adding a fifth number to each dash. face.js:154 spreads it into the buffer and every later segment breaks.
Joining triad edges by matching end points. Shared edges are shifted by .11 fret, so give each triad an id.
Two statements on one line after a comment, as in show.wgsl:104. The second is silently dead.

## numbers
- Sound ahead of picture becomes noticeable | about 45 ms | MEASURED | Rec. ITU-R BT.1359-1, viewer tests on television speech, https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf
- Sound behind picture becomes noticeable | about 125 ms | MEASURED | Same ITU-R document. Speech, not plucked notes, so treat as a guide
- Peak pen speed in signatures, healthy writers aged 60 to 69 | 12.0 cm/s (SD 1.6), so 120 mm/s | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC4077921/ Table 1, read through a web summary
- Duration of one vertical pen stroke, same writers | 183 ms (SD 8.9) | MEASURED | https://pmc.ncbi.nlm.nih.gov/articles/PMC4077921/ Table 1, read through a web summary
- Length of the animated transitions in a study of how well people follow moving marks | 1.25 s used; about 1 s recommended from earlier work, less when little moves | MEASURED | Heer and Robertson 2007, https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf
- PRINT curve, share of length drawn | p = 1 - .875(1 - t/T)^2 | DERIVED | At T = 333 ms it gives .125, .508, .781, .945, 1 at 0, 1/12, 2/12, 3/12, 4/12 s. INK_CANON.md:113 asks for 1/8, 51, 78, 95 and 100%
- LIFT curve, density left | (1 - t/250 ms)^2 | DERIVED | (2/3)^2 = 4/9 and (1/3)^2 = 1/9 at 83 and 167 ms, as INK_CANON.md:113
- PRINT time from length | T = clamp(50 ms x sqrt(L in mm), 160, 480) | JUDGEMENT | Fitted so a 43 mm line gives 50 x 6.56 = 328 ms, matching the old 333 ms. 12 mm gives 174 ms, 71 mm gives 421 ms
- Tip speed at the start of a 43 mm line | about 229 mm/s on the sheet | DERIVED | 1.75 x 43 / .328. About twice the signature peak above, so brisk
- Stagger between lines in one change | min(45 ms, 240 ms / (number of ranks - 1)) per rank | JUDGEMENT | Keeps the opening change to at most 240 + 421 = 661 ms
- Octave lines in the opening picture | 13, all tone root; centre to centre 37.5 / 50.5 / 70.8 mm (shortest, middle, longest); 263 dashes | DERIVED | Counted by running model.js and board.js in Node
- Most arc segments found in one scene | 1,731 (banjo campanella); ukulele campanella 1,215 | DERIVED | Same run, a few instruments only
- Room for live segments now | 7,166 | DERIVED | 43,000 / 6 floats each, face.js:156
- Triad edges, all inversions on | 46 edges = 23 triads; gap visible between pieces 4.0 / 10.8 / 33.3 mm | DERIVED | Same run; centre distance minus 2 x 4.05 mm piece radius
- Steps that change string in the opening walk | 3 of 29; 24 stay on the string, 2 repeat the same place | DERIVED | Same run. Hear this box: 10 of 32. Chord arpeggio in the book: 5 of 5
- Longest useful crossing, and longest jump to leave bare | 71 mm; jumps of 183 to 212 mm also occur | DERIVED | Same run. Hence the 75 mm trail limit
- Steps that already lie on a printed line | campanella 12 of 12; opening roots 2 of 3; box roots 2 of 2; voice moves 2 of 3; interval turn 1 of 1; interval inversion 0 of 1 | DERIVED | Same run
- Gap that separates a strum from a line of notes | 90 ms between notes on different strings | JUDGEMENT | Sits between the slowest strum, 47 ms a string, and the fastest walk, 174 ms
- Strum spacing per string in the plays | 47 ms; 20 ms in progressions; 8 to 30 ms by hand | DERIVED | .07 x 60 / 90 = 46.7 ms, view-neck.js:129; view-chords.js:259; hands.js strum()
- Trail drawing time | min(.6 x gap to previous note, 240 ms): 104 ms in a walk, 209 ms at 349 ms steps | JUDGEMENT | .6 x 174 and .6 x 349
- Trail look | half width .09 mm, 35% of line ink, bow .12 of its length, three links at 1, 4/9, 1/9, gone 250 ms after the last note | JUDGEMENT | 4/9 and 1/9 from INK_CANON.md:113; the rest needs eyes
- Reach of light along a line from one sounding end | 14 mm to fall to 37%; 2.7% left at 50.5 mm | JUDGEMENT | exp(-50.5/14) = .027
- Furthest a string may bow in the drawing | 1.42 mm at the hardest pluck, never past 1.57 mm | DERIVED | 5.18/44 x 12.1 mm and .13 x 12.1 mm, FINE_NIB.md:11-18, board.js:2
- Later turns of the string | -.72 mm at 167 ms, .26 mm at 333 ms, straight at 500 ms | DERIVED | 2.63/44 and .94/44 x 12.1 mm, FINE_NIB.md:11-16
- String fade as one curve | (1 - t/.5)^1.6 gives 1, .52, .17, 0 | DERIVED | Old drawings give 1, .508, .181, 0
- Drawn swings per second | 3 on bass strings to 4.4 on treble | JUDGEMENT | FINE_NIB.md:149
- Ring circumference, and time drawn both ways round | 31.7 mm; about 199 ms | DERIVED | 2 x pi x 5.05 mm (board.js:110-122); 50 x sqrt(15.9)
- Rectangle outlines | 16 closed lines, 79 to 150 mm round; 316 to 433 ms drawn both ways from the lowest corner | DERIVED | Same run; 50 x sqrt(40) and 50 x sqrt(75)
- Hand-over of light in a slide | 70 ms | JUDGEMENT | Existing value, sound.js levels()
- Progression turns the picture before it is heard | 40 ms early | JUDGEMENT | Existing value, hands.js:130; conflicts with TWO-CHANNELS.md:82
- Swap to a new board today | 170 ms crossfade, all ink complete | JUDGEMENT | Existing value, face.js:176
- Only octave lines may light today | kind octave, louder of both ends x 2.2 | JUDGEMENT | face.js:154