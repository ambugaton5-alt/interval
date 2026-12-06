# Strings v2 handoff: a section recorded four ways, bowed by the arranger

**Status: released as `2026-12-06.strings-1` after five rounds of Chris's ear. Written 6 December 2026.**

## 0. Read this first

- Asked for (6 Dec): after organ v2, "Let's move on to the next phase": item 2 of `research/instruments.md`'s plan.
- Decision: ADR-077. Test: `strings` (Node, no browser: fast tier and CI's no-browser gates).
- Listening page sent to Chris: https://claude.ai/artifact/TXZsVNpAY6musUNvBgR9pw (a tour of the four bowings straight
  from the set; Disco and Power Metal 45 s, the folk ground 70 s; strings alone and in the band; A today, B v2).

## A. What is built

The set (`inst/strings.json` and `inst/strings-0.mp3`, `-1.mp3`, replacing the old one-articulation set; built by
`dev/tools/make_strings.py.txt` from a sparse clone of VSCO-2-CE, its first lines say how):

- Sections by register: cellos up to E3 (52), violas F3 to C4, violins above; a shared root goes to the section whose
  band it is in. The library names notes an octave low (measured: its A3 is 440 Hz).
- Four articulations as zones with `art`: sus (with vibrato; the cellos' softest and loudest of their three
  dynamics), spic and pizz (two dynamics, two takes each, alternated by the engine), trem; each dynamic reaches every
  key on its own.
- Long notes cut at 3.3 s, looping 1.0 to 3.1 s with the last 0.4 s crossfaded (equal power) into the loop's start.
- Levels: each section levelled against the others per articulation and dynamic (the library's violins sit 5 to 12
  dB under its cellos in places); dynamics windows from measured loudness; gainDb puts sus at the old set's level
  where they meet (round one had it 3 dB over: Chris found Disco "too loud"). In a band whose guitar is the high-gain
  voice the arranger plays the section 1.25 times harder (Power Metal stays where he chose it).
- 190 recordings, 308 s, 4.5 MB of MP3 (the old set was 2 MB), 39 MB decoded (the old was 13).

The engine (`blocks/08`): `playInst` keeps the zones of the articulation a note names (`opts.art`, else sus);
`InstVoice` takes `opts.atk` (seconds) for a swell; keys notes pass `art` and `atk` through.

The arranger (`blocks/09`, the keys part, `bowed` when the keys voice is strings), one line choosing per segment:

- every bowed note: the section's recorded dynamic (`lv`: soft at energy 1-2, full above), a mix level (`g`: 0.5
  under an acoustic or nylon guitar), and a quick-start sus or trem note begins where the bow has spoken (`sk`).
- pad: sus, starting in 30 ms, except a slow song's (under 80 bpm) quiet pad, which eases in over 0.12 s (0.06 s at
  energy 3 and up); the bar before a section of energy 4 or more
  that is louder than this one is trem (no ties into or out of it); a loud (4+), straight (swing under 0.1), quick
  (100 bpm or more) pad in sixteenths adds spic octaves on its top note, eighths.
- block: sus (trem in the build bar), 30 ms; ballad: the held chord sus with a 0.1 s swell, the broken left hand
  pizz; pulse, comp and bubble: spic; arp: pizz at low energy, spic above.

## B. Not done, in the order they pay

1. Chris's ear. Round one (6 Dec): Disco A alone and in the band ("The attack glides in too slowly for the song.
   both too loud"), Power Metal B and B, the folk ground A in the band. Round two on the same page: swells only in
   slow songs and short, the set 3 dB lower, Disco's octave chops softer (velocity 0.4 from 0.5), the high-gain lift.
   Measured against today's strings alone: Disco -3.2, Power Metal +0.1, the ground -2.5 dB; bands -0.1, 0.0, -0.8 LUFS.
   Round two (6 Dec): B on all four votes (Disco alone, Power Metal alone and in the band, the ground alone), with
   "The slow attack still makes it sound like it's delayed behind the rest of the band" (Disco) and "A little too loud
   compared to the rest of the band. Some slightly jarring moments where it cuts notes short" (the ground). Round
   three: zones of long notes carry `sk`, where the bow has spoken (half the settled level, less 10 ms; median 63 ms,
   at most 0.3 s), and a bowed sus or trem note with a quick start begins there; pad notes overlap the next chord by
   0.13 s, a re-bowed note releases over 250 ms (the engine ignores an off within 0.2 s of a bowed note's start: the
   overlap's), the set releases over 0.7 to 0.45 s; strings in a band whose guitar is acoustic or nylon play at half
   velocity. Strings alone against today's: Disco -2.7, Power Metal +0.9, the ground -4.7 dB; bands -0.1, 0.0, -1.2.
   Round three (6 Dec): Disco B and B ("some sour overlap on the sustained chords. The dynamics still feel stilted as
   well, cutting out at strange times"), Power Metal A and A, the ground A and A ("Still needs to be lower in the
   mix"). Round four: no bow-change overlap (pad notes end 30 ms past the change again) and releases of 0.5 to 0.35 s
   (round three's 0.13 s overlap and 0.7 s releases rang the old chord into the new); the off guard back to 50 ms; the
   recorded dynamic is the section's (`lv` 0.4 at energy 1-2, 0.9 above), so a chord no longer flips between the soft
   and the loud recording (26 dB and a different tone apart) on small velocity changes; the mix lift is a level (`g`:
   1.35 in a high-gain band, 0.4 under an acoustic or nylon guitar), not velocity. Strings alone against today's:
   Disco -1.1, Power Metal -0.1, the ground -6.5 dB; bands +0.1, 0.0, -1.4 LUFS.
   Round four (6 Dec): B on all five votes, but Disco "still feels like it's sluggish and late, and not landing on the
   beat. Dynamics are still off", Power Metal "goes quiet or silences at strange times", the ground "strange jarring
   stops and starts". Measured, not guessed (25 ms level frames 8 dB under both sides within 0.3 s: today's strings
   4-6 per minute, round four 50-65): two bugs older than strings v2. (1) Every keys and synth segment ended a
   sixteenth late (`segEnd` added a step to stepTime(seg.to - 0.001), which is already the next step's time), so held
   chords overlapped the next by a sixteenth, ties never matched (the window is 80 ms), and the old note's late off
   silenced the re-struck note (the engine only ignores an off within 50 ms of a strike). Now segEnd is
   stepTime(seg.to - 1) + stepSec, and `keysOff` ends any earlier note of the same key at a new note's start. (2) A
   spiccato chop on the held chord's top pitch released that note in the engine (one note per pitch): short bowings
   are now keyed apart (`nk`, and their offs carry `art`). Also: the long recordings are levelled (0.25 s envelope)
   from the speak point on, which is now 80% of the settled level (they swelled and sagged up to 7 dB per loop); the
   high-gain lift is gone and the acoustic setback is 0.5; the set 2 dB lower. Round five: holes 0, 0, 0; strings
   alone -0.9 (Disco), -0.2 (Power Metal), -8.6 dB (ground); bands +0.1, 0.0, -1.8 LUFS. The organ shared bug (1):
   6/8 Soul's organ alone is 0.9 dB fuller with it fixed (on the page for Chris).
   Round five (6 Dec): B on all four votes; "Better. The sustains are loud in the mix, and the stabs are quiet though"
   (Disco), "Slightly loud in the mix" (the ground), "Organ sounds good", then "After addressing these, go ahead and
   push". Released with: under the spiccato drive the held chord plays at 0.7 velocity and the stabs at 0.55 (from
   0.4); the acoustic setback 0.42. Bands: Disco -0.1, the ground -1.9 LUFS against before strings v2.
2. The styles that play strings (Disco, Power Metal, the folk ground; four more have them off) only ever ask for a
   pad. A string part of their own (a section line, countermelodies, falls and runs) would use the set properly.
3. The partner's Strings (partner.js) still plays its own patch; it could play this set.
4. The set loads whole (4.5 MB) the first time a song plays strings. If phones struggle, split the short
   articulations into a second map loaded when a part asks for them.
5. Solo violin, solo contrabass and the harp are in VSCO-2-CE too; not used.

## C. Proof

- `strings`: the set's coverage, loops, takes, register order, tuning and licence; the arranger's choices on a
  two-section song in pop and disco, and a piano naming none.
- Passing alongside: organ, budget_bytes (with ADR-077's 1 KB), smoke, band_text, band_polish, studio_mix,
  band_moments, band_riffs, partner_moments, groove_test, feel_map.
- Levels (listen_ab, round two): strings alone -3.2 (Disco), +0.1 (Power Metal), -2.5 dB (ground) against today's;
  the bands -0.1, 0.0, -0.8 LUFS.

## D. Phase two: the instruments in the songs (6 Dec, branch `instruments-in-songs`, ADR-079)

Asked for: "fully refine the musical brain and all musical content to fully, seamlessly, and appropriately utilize the
new instruments." Done in this batch:

- The fifth player can be the recorded string section (`SYNTH_VOICES.strings`, VOICE_GROUPS synth 'Recorded', also in
  `synth_catalogue.mjs.txt`); engine: `case 'synth'` plays `this.insts[voices.synth]` with target 'sy' into the synth
  player's buffers, mixed with `VOICE_TRIM.r_strings` and no synth effects; loader: `REC_FOR.synth`.
- Arranger (synth section, `sBow`/`sArt`/`synOff`): bowing per part, the section's dynamic, quick starts from the speak
  point; beside an active keys player it is tacet at energy 1-2 except the bar before a louder section (tremolo).
- Styles: none name it. The ballad, Motown and 6/8 soul did for one round; Chris preferred them without (A on all
  three), so the section is a player's choice on the fifth player's menu.
- With it (ADR-080): `drumBal` (soul and the ballad: lighter hats and tambourine) and `cleanDrive` (soul's clean guitar
  5.2 dB gentler into the captured amp, 40% of it given back).
- Partner (partner.js): sustained zones only for a line, tuned (`tune`) and levelled (`gainDb`) for a set with `arts`,
  starts at `sk`, attack 30 ms (was 90). Its level against the old set: -17.4 against -17.1.

Not done yet in this phase, in the order they pay: a string part of their own for the styles (countermelody lines,
octave runs into a chorus, falls), organ in the styles that want it (soul, funk, blues rock), the drum-kit and
other new instruments research items 3 to 6 (horns, saxes, mallets, harmonica).
