# Where the work stands (23 Dec 2026, 22:45)
Owner's verdict on tonight's earlier samples: drifting from photorealism, the light an overlay again, the whole render unrealistic. Brief: "I want absolute photorealism across all aspects. Do as much research as you need to in order to achieve that." Yardstick: native/reference/first, at the same size. Causes and measurements: keep/research/st-photoreal.md.

## The gates, Owner, 23 Dec, in this order
1. "Absolute uncompromising photorealism throughout all aspects."
2. "Aesthetically pleasing and visually satisfying."
3. "Highly visually legible."
And: "Ensure rich colours that are highly effectively used." A version that fails one of them is not shown.

## The rebuild (backups in keep/before-film, before-core, before-glaze, before-true)
- trace.wgsl: painted light off (WALL, FOOT 0). One small warm lamp low in the piece (CORE .36, stronger behind dark glass). SHELL: .34 mm of clear coloured glass over white clay, thinner over the shoulder. DEEP 1, CLAYS 12. PANE .5: the night window has a quarter of the area at the same light. GLIM 6: a darker room at night.
- board.js: very pure glass colours (one channel .97, the others under .14 and .02), redder root by day because orange turns brown on light paper, darker ivory at night, warm near-black night paper (four files share that tone: board, trace, sheet, show), fuller strings.
- kiln.js: tighter shoulder, 1.2 by 1.05 mm.
- show.wgsl: HOLD 9, face and thrown light keep their true ratio. sheet.wgsl: TOOTHD 1.75, TOOTHN 2.1.
- face.js: night power 18, exposure 1.12; day power 11, exposure .98, with paper and ink darkened to match, so the pieces get the light. The ink is lit by the same smaller window (pane in sheetData). trace.wgsl VERD 1.15: green glass gets a gentler lamp, or it bleaches to mint.
- Tools: compile.cjs (ten seconds, starts and draws), macro.cjs with GAINS. In the scratch folder: contrast.cjs, tex.cjs, spot.cjs, resize.cjs.
## Next
A fine night picture is being drawn (lab-snap3/out/fine-n-*). Day pair sent to Owner 23 Dec about 23:05, no verdict yet. Then: a whole neck with six strings, solid blue home pieces, the Degree colours, chords. Then rerun more, model, chords, pens and the page tests from a frozen copy. Quiet day letters measure 3.7 (root) and 4.3 (green) before the last nudge: check they are nearer 4.5.
Rule: one test browser at a time. Look at the picture before reading numbers. At 300 wide the page is squeezed; use 480.
After the restart, measure tracing speed again: the glass now looks up its thickness at every step (shell() in trace.wgsl), and CLAYS 12 means more steps than before. Not measured on the card yet.
sound.js FLARE .90 to .50: with the honest lamp a first flash of 1.9 bleached the face; 1.5 stays coloured. page.cjs, strum.cjs and try.cjs use light(), so rerun them.
23 Dec 23:35, fine night picture against the original, same scale: lit root heart .51 (original .53), spill at 1 and 2 mm x3.0 and x1.8 (original x2.7 and x1.6), both right. But resting green was .31 (original .10) and resting ivory .53 (original .33), so a lit root was no brighter than a quiet ivory. Night skins darkened: ivory .63 .54 .39, green .012 .405 .130. Dark letters need a face of at least .19 for 4.5, so green cannot go as deep as the original's, which had pale letters. Shadows opened a little: GLIM 11, window closer (CLOSE 1.05, NIGHT 1.22, near 1050 in face.js). None of these three seen in a picture yet.
23 Dec 23:50, lab-snap3/out/deep-n: deeper night skins pass. Rest root 4.7, ivory 6.3, green 4.6; sounding 8.1, 13.0, 10.8. Lit is 1.7 to 2.1 times as bright as at rest (measured 2 to 3 mm from the middle). Paper 31 29 26. Ivory looked grey, so warmed to .665 .540 .345 (not yet drawn). Brown mottling on the ivory rim is thought to be sampling: check with a lamp at 160 paths. Next in order: neck (running), then day (root and green contrast), then that check.
