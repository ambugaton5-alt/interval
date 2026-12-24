# Interval · Rebuild the Jam preset library

Work in the current Interval repository. Take responsibility for the music, the production, and the experience of finding something to play. **Audit, rewrite, expand, implement and verify the whole factory library and its selection experience.** A report, a new taxonomy, a handful of showcase tracks or a generator that can theoretically produce thousands of songs would leave this job unfinished.

Think like a bandleader who knows when to leave a hole, a session player who can make the same two bars feel good for ten minutes, a demanding record producer, a music teacher and the engineer responsible for every note that reaches the speakers. Use independent specialist reviews where available. Make the decisions cohere.

**The test is what happens when I pick up my instrument.** Can I find something inspiring quickly, hear where I come in, make a small contribution that improves the music, lose my place and get back in, then discover something new on the fifth pass? Does the band sound convincing when I stop playing? Would I choose this track again tomorrow?

## 1 · Establish what actually plays

Read the current project instructions, `dev/project/STATE.md`, relevant handoffs, decisions and roadmap, `dev/README.md`, and the navigation and rhythm design documents. Record the starting revision and run a baseline. Capture a few old mixes and browsing journeys before changing them. Respect the working tree and release process. Work on a branch. Keep deployment separate unless already authorized.

Trace representative selections from the screen through stored IDs, normalization, arrangement, event scheduling, samples, processing, live playback, export, editing and recall. Recheck these leads against the checkout.

- In `dev/src/page/blocks/`, inspect `09-iv-band.js` for styles, templates, progressions, grooves and arrangement, `08-iv-band-engine.js` for sound, `12-iv-studio.js` for controls and `16-module.js` for Jam, especially `presets()`, `loadPreset()` and `renderLibrary()`. Check the current source of each if moved.
- Follow the shared chart and clock, `groove.js`, `rhythm.js`, `moments.js`, turns, riffs, the partner, strumming, bass rigs, synths, kit maps, quality tiers, rooms and delayed text loading. Distinguish shipping behaviour, optional features, work on other branches and proposals. Preserve approved sound and timing decisions unless a controlled comparison gives a good reason to change them. Never silently merge experiments or switch them on.
- Check concrete starting cases. Does `math58` still delegate to the indie band? What does that musician actually play in 3+2? Does the bluegrass drum pattern have a convincing acoustic ensemble counterpart? Can the existing synthwave, symphonic prog and alt-rock tracks support meaningful contrasts? Can someone find odd-metre math rock under both style and metre? Follow the sound and the UI before judging the answers.

Build a compact inventory of every factory track, loop, style, groove, rhythm, strum, progression and related musical preset, including hidden or duplicated banks. Give each existing item a disposition and a reason. Keep outstanding writing, revise weak details, rebuild weak performances, consolidate duplicates and retire dead weight safely. Protect edited songs, stable IDs, aliases, links, favourites, backups, settings and existing lesson or practice references. An old saved performance must not silently turn into a different composition.

## 2 · Research before writing at scale

Build a coverage map from the existing library, common play-along needs, underrepresented traditions and my priorities below. Give popular, accessible music as much care as the specialist material. Find gaps across pop, rock, metal, folk, roots, country, blues, jazz, soul, funk, gospel, R&B, hip-hop, electronic and dance music, and specific regional traditions. Explore less familiar choices such as highlife, Ethio-jazz, choro, dub, broken beat, Canterbury prog and desert blues where you can do them justice. Retain valuable styles already present. Avoid dumping unrelated traditions in “World”.

For each family, compare contrasting reference performances, informed musicians’ explanations and credible production sources. Seek out player demonstrations, multitracks or isolated parts where legitimately available, engineer interviews and regional sources. Identify the pulse, bass movement, voicings, articulation, interplay, form, sound and production choices that carry the identity. Document a few decisive observations with links and, where actually heard, timestamps. Separate listening, published accounts and inference. Write original music. Borrow principles, never recognizable riffs, melodies, arrangements or unlicensed audio.

Study the actual workflows of strong backing-track apps, drum machines and DAW browsers. Compare how quickly a musician can hear a useful result, switch one element, recover an edit and return later. Adopt an idea only when it improves a real Interval task.

## 3 · Give these styles real depth

These are priority families. Give each more than one musically distinct way in, including approachable material and something an experienced player would seek out. The following are writing challenges to test and improve, not a house formula.

| Family | What I want to hear and play |
|---|---|
| Math rock | Contrast interlocking clean parts over a steady four with asymmetrical phrases, displaced accents and ringing upper voices. Leave me the answering figure. Make the grouping audible even with the screen dark. |
| Post-rock | Let a short motif acquire new meaning through register, orchestration and long dynamic arcs. Make quiet passages worth playing in. Give a loopable section a satisfying return. |
| Post-metal | Build weight through sustain, low-register counterpoint, patient repetition and decisive ensemble entrances. Make the shift into half-time feel huge without a master-volume jump. |
| Bluegrass | Build a convincing drumless string-band break. Make the bass pulse, chop, guitar movement, pickups and hand-off between soloists work together. Contrast a driving breakdown with a spacious waltz or slower tune. Check that the accompaniment still moves when I take a break on banjo or guitar. |
| ’90s alternative rock | Contrast a loose, roomy grunge rhythm section with angular indie guitar interplay and a melodic, open-string college-rock tune. Write a bass or drum hook that still identifies each song when the guitars drop out. |
| Shoegaze | Explore both propulsive, blurred guitar pop and suspended, drifting harmony. Keep a pitch or timing landmark under the tails. Leave space for my dry or heavily effected guitar. |
| Synthwave | Develop distinct outrun, dreamwave and darksynth approaches, then explore adjacent styles. Change bass contours, subdivision, envelopes, drum programming, arrangement and harmonic pace. They should still differ with the same patches. |
| Whalecore | Use this working interpretation as a searchable collection across genres. Start with the oceanic heaviness of early Mastodon, Gojira and The Ocean, then explore a slower nautical doom edge such as Ahab. Try a surging compound-metre riff, a lurching groove against a steady pulse and a vast slow build. Give me a meaningful part in each. Skip the obligatory whale sample. |
| 1970s British prog | Contrast pastoral acoustic writing, melodic bass and organ counterpoint, symphonic reprises and the stranger Canterbury side. Bring a motif back transformed. Make a tricky unison or metre change learnable by ear. |

Choose the final breadth from the audit and explain the coverage decisions. Keys, tempos, instruments, muting options, alternate mixes and seed changes are variants of a piece. Count them separately from original writing. Do not let prolific families bury the rest.

## 4 · Write the band around the player

For each full track, decide what makes it memorable, what the player contributes, the easiest satisfying entry, and what sustains interest. Write the rhythm section and accompaniment together. Plan where they agree, pull apart, breathe, answer, change intensity and come home. Give musicians habits they retain across the form. Let fills announce something, let strong hooks recur, and let an excellent groove stay put. Use the new engine as deeply as the music warrants. For each family, trace the defining musical choices to the controls and audible events that realize them. Flag any field the arranger ignores. A perfectly judged sparse performance can be the strongest demonstration of it.

- **Complete tracks** need a clear identity, an intentional form, audible transitions, an inviting entry and a useful ending or return. Where helpful, expose the best section as a repeatable practice loop. Protect written cues from random fills, riffs and band moments. Keep variations coherent, bounded and reproducible for practice.
- **Vamps and progressions** need purposeful harmonic rhythm, bass motion, voice leading, a convincing seam and an audible reason to exist. Make the simplest two-chord vamp feel as considered as the most elaborate modulation. Keep the reusable changes independent of their audition arrangement.
- **Grooves, rhythms and strums** need an identifiable pocket, accents, articulation, dynamics, grouping and physically credible execution. Respect exact machine timing when it is part of the style. Preserve tuplets, independent cycles, simultaneous hits and off-grid detail through editing and saving. Offer useful turns or variations where they serve the player.
- **Styles and interchangeable parts** must work beyond their showcase piece. Test them with unfamiliar compatible changes. Define what can safely adapt, what needs revoicing and what is musically incompatible. Never silently flatten a metre or discard events to make a swap fit.

Check tonic, mode, chord spelling and symbols, scale degrees, inversions, slash bass, extensions, borrowed chords, modulations, note durations, pickups, subdivisions and bar totals against the sounding result. Verify transposition and playable ranges, tuning, capo, voicing, breathing room, string choice and articulation for the actual instruments. Treat guitarist, bassist, ukulele player and banjo player as different participants. Avoid implying that one scale covers changes it clashes with. Keep Jam, the chart, neck, practice tools, partner and export in agreement.

Write concise copy in the language musicians use. Put the useful difference first. A short optional invitation can do more than a paragraph of theory. For example, over Amaj7–Dmaj7–F♯m7–E in 5/8 grouped 3+2, try “Count ONE two three FOUR five. Play A on FOUR for the first three bars. Drop to G♯ over E.” Generate displayed pitches from the live chart. Verify the arrangement actually leaves that opening.

## 5 · Produce every track individually

Research the recording and mix practices appropriate to each style and era. Build reusable rigs and routing where sensible, then make a deliberate production pass on **every track**. Keep a compact, inspectable record of the actual resolved chain, track-specific choices and why they work. If a shared setting wins, keep it. Avoid cosmetic parameter differences.

Start at the source. Check sample choice, register, attack, release, dynamics, repeated notes, damping, slides, strum direction and length, pick or finger noise, cymbal decay and believable kit balance. Pay particular attention to arcade-like heavy guitars, clipped sparse strumming, and upright bass reduced to a few short, blunt noises. Fix performance and source problems before reaching for processing.

Shape each part in context. Choose the right amp, cab, mic or impulse response, direct and amplified bass blend, drum perspective, synth envelopes, gain staging, filtering, EQ, compression, saturation, stereo placement, ambience, delay, bus processing and section automation as appropriate. Give the band a believable shared space. Preserve intentional contrast. Check kick against bass, cymbals against attacks, wide layers in mono, and the frequency and rhythmic space left for my instrument. Make bypass comparisons at matched loudness. Preserve transients, headroom and dynamics across the catalogue. Make sustained listening comfortable across preset changes without forcing the same loudness or compression onto a quiet string band and a wall of guitars.

Verify that settings actually reach the processor, survive save and recall, and sound coherent with a part muted, at supported tempos, and across quality tiers. If a missing voice or engine limitation prevents an honest result, fix the smallest shared cause, obtain appropriately licensed assets with provenance, or mark the affected piece as unfinished. Never promise a recorded instrument that is being approximated by an unrelated patch.

## 6 · Make finding music as satisfying as playing it

Design one coherent way to discover music, with direct access from the job I am already doing. Keep whole-track selection distinct from changing just the beat, band, strum or chords. Reuse a common catalogue and vocabulary across these views. Keep Jam quick to start and the educational Library easy to distinguish. Avoid adding another destination unless testing justifies it.

Prototype competing layouts against real tasks. Show the minimum needed to make the next decision. Support a useful first screen, quick return to favourites, recent and saved work, and deeper exploration on demand. Let genre, feel, metre, player role and practice goal overlap. Search should understand names, aliases, spacing, common spellings, chord symbols and useful musical descriptions. Rank for context without hiding surprises. Make filters easy to see, undo and clear. A sparse result set should explain what narrowed it.

**Hear it before committing.** Let me compare representative passages quickly, including a contrasting section when the intro is misleading. Keep preview loudness sensible. Make the difference between the original arrangement and trying a part with my current song obvious. Protect my chart, key, tempo, mix, edits, play position and undo history during browsing. Stop must win even if samples are still loading. Never let late previews overlap or steal playback. On apply, show consequential changes, preserve unrelated choices and offer reliable undo. Keep my place when I return. Make preview and apply usable with one thumb, visible focus, screen-reader labels and no hover dependency. Keep heavy assets out of the initial page load. Handle missing or uncached audio honestly.

Test these journeys on a narrow Android layout, tablet and desktop, with touch and keyboard. Measure actions, time to first sound, mistakes and recovery against the old UI. Distinguish simulated runs from device or player tests.

1. I am a beginner with a guitar in my hands. Keep the familiar Em–C–G–D quick start in G available in one action. Then find something slow with two chords without knowing a genre.
2. Find math rock in 5/8, hear two possibilities, keep my key where compatible, loop the B section, slow it down and find the downbeat.
3. Compare dreamwave with darksynth. Take only the groove into an edited song. Cancel once, apply once, undo and reopen. Prove nothing unrelated changed.
4. Find a drumless bluegrass break, take the accompaniment role, then switch to lead. Find a heavy track as a bassist and hear the cue after muting the bass.
5. Search “shoe gaze”, “90s alt”, “whalecore” and “British prog”. Recover from conflicting filters. Return to yesterday’s exact version without rebuilding it.

## 7 · Prove the work and finish the catalogue

Establish a representative first batch spanning a simple mainstream jam, acoustic playing, odd metre, heavy guitars, long ambience and programmed electronics. Rebuild these end to end, including the browser, before multiplying the approach. Compare with the previous build, correct shared problems, then continue in reviewed batches through the inventory. Do not stop at the pilot. If a session ends, leave the next exact batch, commands, decisions and unresolved listening questions in the project handoff.

Extend the existing library, arrangement, audio, storage and UI tests. Validate every entry by ID, all supported transpositions computationally where applicable, tempo boundaries, deterministic replay, bar math, compatible substitutions, duplicate detection, old saves and round trips. Render every full track through its complete form and every reusable item in a suitable context. Check multiple loop boundaries, tails, clipped or stuck voices, missing assets, timing drift, loudness, true peaks, masking risks, phase, dropouts, memory, load time and interaction budgets. Use risk-based listening comparisons for extreme keys, tempi, mixes and devices. Keep failures visible.

Use the real playback path. Inspect `dev/tools/listen_ab.py.txt` and `dev/tools/render.mjs.txt` before trusting them. The latter has documented synthesized drum substitution. Log actual loaded kits, voices, effects, quality and fallbacks. Check live playback against preview and export. A substitute render cannot certify the intended mix.

For each full track, play a simple motif through the form, try a busier response, sit out a phrase and come back, then remove the part the player wants to own. Check whether the band leaves room, whether the return is audible and whether repeated passes remain enjoyable. Where you cannot listen or play, generate reproducible clips and a short human test instead. Never describe a measured, simulated or unheard result as a listening verdict.

Deliver the implementation, a before/after catalogue with dispositions and coverage gaps, a concise source and production record, test results and a manageable listening pack. Include matched-level old/new excerpts, a few full forms, exposed problem parts, transitions and player-space versions. Highlight the strongest result, the weakest remaining result and the smallest set of decisions that genuinely needs my ears. Mark what was implemented, rendered, heard, played and approved separately.

**Final editorial rule** — If two presets make me want to play essentially the same thing, make the musical difference matter or consolidate them. If an impressive arrangement leaves me nothing worth playing, rewrite the arrangement.
