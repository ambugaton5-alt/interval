# Sound plan · find what's worth keeping, fix or replace the rest

13 December 2026. Owner, after the old-vs-new listening page: “They’re all unacceptable… The instrument sounds and dynamics are just too bad to get past.” Later: “It never sounded great. I’m just pretty sure there are some salvageable sounds in there somewhere. We still need a plan.”

**Roles (Owner’s choice):** Claude diagnoses, Astra fixes the engine. Owner’s ear decides what stays. Track writing is paused until the sound passes.

## What we know so far

- **Worst, by Owner’s ear:** the band guitar, and the piano, organ and synths. Drums and bass weren’t picked.
- **Dynamics:** “jumps are jarring”. Measured on the seven rewrites: changes of 7–14.5 LU in one beat (an intro or breakdown into a full band). Chart songs span about 4–6 LU in all, about 2–4 LU from verse to chorus, and grow by adding parts, not level ([dynamics research](sound-research/dynamics.md)). The writing caused most of this, and my old contrast target rewarded it; that target is gone and `jumps.mjs` now flags changes over 3 LU. One track went the other way: Post-Rock moved only 1.7 LU over a build meant to be huge.
- **The recordings haven’t changed since 6 December.** Every file in `inst/` and `kits/` is the same size in the 6 December release and now. The upgrade added processing around them: guitar rigs (two neural amp captures shared by every rig), the studio room, export changes.
- **Phones hear the smaller sets.** Default quality is Standard in both builds, and Standard loads the small sets: a FreePats piano (3 layers), a general-MIDI electric piano (1 layer), a 32 kHz electric guitar. Salamander piano (6 layers), jRhodes (5 layers) and the larger guitar sets load only in Studio.
- **Recordings already shipped but never used by the band:** the GuitarSet excerpts (`inst/gs-*`, CC-BY) are **solos**, 24 per style over fixed progressions, so they suit lead fills, not rhythm; only the improvising partner plays them. Their matching rhythm (comping) takes exist in the same source download but aren’t shipped. Also unused by the band: `inst/lead.json`, a DI electric with 47 pitches and 137 palm mutes, the lead takes, and the Karoryfer saxophone (CC0).
- **The band electric is stretched thin** ([guitar research](sound-research/guitar.md), checked against the files):
  - The Studio electric has 19 recorded pitches across four octaves, and Standard has 13. Each recording is pitch-shifted over about two to four semitones, which smears the tone.
  - The engine’s built-in cabinet is eight EQ filters, not a recorded cabinet.
  - Strums are assembled from single notes with no pick, release or chord-change noises.
  - Reuse first: play band notes from `lead.json` (and `chug.json` low down). Then add a recorded cabinet response after the amp capture: `neural-amp-modeler-wasm` 4.1 ships cabinet IRs (MIT, licence of the files to confirm with TONE3000). Then cut GuitarSet’s rhythm takes into strokes for acoustic strumming.
- **The keys are cut and played badly, not recorded badly** ([keys and synths research](sound-research/keys-synths.md), checked against the files):
  - Every piano note stops at 5.5 seconds in Studio and 7 in Standard (`longest=5.5` in `dev/tools/make_hd_set.py.txt`).
  - There are no release samples; the release is a synthetic fade.
  - The Standard electric piano has one dynamic. Strings and sax were resampled to 32 kHz, which loses everything above 16 kHz.
  - Reuse first: re-cut Salamander with full decays, a soft layer and releases; play keys like a player (spread chord notes, varied velocities, pedal lifted after each change); give jRhodes more dynamics in Standard; re-cut strings and sax at full rate.
- **Licence to confirm:** `inst/ep.json` credits jRhodes3c as CC0. The research says its repository licence is CC BY 4.0, which would need Jeff Learman named. Confirm before any upload.
- **Synths, organs and the “future” chords are generated** by Interval’s own engine, not recorded. The research rates about 40 synth presets worth keeping; five restart their oscillators identically on every note (`p_warm`, `k_super`, `l_super`, `a_trance`, `o_combo`), and the FM imitations of real instruments should be limited to synth styles. Every serious open synth (Surge XT, Vital, Dexed, OB-Xd) is GPL-3.0; no sampled Hammond can be redistributed, so the organ stays a model.

## Steps

1. **Sort what we have (Owner, about 10 minutes).** [Sound check page](sounds/index.html): 15 clips, each one instrument alone for 15 seconds, exactly as the band plays it, all at the same loudness. Rate each one: real enough, a bit fake, clearly fake, plus a word on what bothers you. A second short set follows: the unused recordings, and each “fake” sound with its processing stripped away (the bare recording against the band’s version), which shows whether the recording or the processing is at fault.
2. **Diagnose each fake sound (Claude).** One cause per sound, each proven with a short before-and-after clip: the recording (too few layers or repeats), the processing (amp capture, rig EQ, room), the playing (strums assembled from single notes, every note the same strength, voicings), or the mix. The result is a precise list for Astra.
3. **Replace what can’t be saved (Claude researches, Astra integrates).** Free, redistributable candidates from the open-source research (`sound-research/guitar.md`, `keys-synths.md`, in progress), auditioned the same way before anything goes in. Reuse what’s shipped first.
4. **Smooth the dynamics.** Claude, in the track files: at most about 3 LU per section change, build-up bars and fills into big sections, instruments in and out one at a time. Astra, in the engine: a crescendo across the bar or two before a change instead of a switch on the barline, and an energy that can rise inside a section.
5. **Only then:** re-render the seven pilots, a new blind test, and the writing resumes.

## Tools (all in this folder, audio kept local)

- `clips.mjs`: solo clips from the band’s own renders (`--render`, then cut and match loudness), into `sounds/`.
- `encode.mjs --dir sounds|listen`: Chrome’s Opus encoder into Ogg, about a tenth of the size, each file decoded back to check its length.
- `jumps.mjs`: loudness of each section of a render, and the jump at each change.
- `compare.mjs <old build>`: the same template song rendered by an older build and by this one.
- `render.mjs --solo <part>`: one part alone; each render now records which recordings actually loaded.
