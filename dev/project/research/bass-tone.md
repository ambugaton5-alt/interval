# Bass tone: how the best bass chains are built, and the rigs Interval plays

Research record, 5 December 2026. Chris: "work on the bass guitar's sophistication. Go through the same process of
researching how the top amp sim effects chains work for each specific genre, and apply them to the bass guitar tones
throughout the app. It's also a little too loud in the mix right now." The same process as the electric guitar's
(`electric-tone.md`): research, an offline bench, measured fits, then the rigs in the engine. Unheard when written.

## How the best bass simulations are built

- **Parallel bands, not one amp.** Neural DSP's Parallax (and Parallax X, 2024) splits the bass three ways: a low band
  with its own compressor and no distortion, a mid band and a high band each with its own drive, then a six-band
  graphic EQ; its cabinet section acts on the mid and high bands only, so the low end stays clean and centred.
- **Darkglass's chain** (B7K, Microtubes; Neural DSP's Darkglass Ultra and Ultimate): a FET-style compressor first,
  then a drive whose Grunt and Attack switches shape the lows and highs before the clipping, a Blend with the clean
  signal to keep the low end defined, a four-band EQ (Bass, Lo-Mid, Hi-Mid, Treble), a cabinet.
- **The split-bass technique is the modern metal standard** (Nail The Mix, URM Academy, Dave Pensado): a clean DI
  track low-passed around 200 to 400 Hz carries the fundamental, a "grit" track high-passed at the same frequency
  carries the distortion; often a third, lightly driven "amp" track for the mids. Josh Middleton (Sylosis): EQ and
  compression before the distortion, multiband drive, a scoop after it. Memphis May Fire: cut 75 Hz for the kick,
  dip 200 and 360 Hz for mud.
- **Compression in stages** (URM): an 1176-style compressor with a medium-slow attack and fast release for 5 to 10 dB,
  a pin-down stage, then low-end control; 3:1 to 4:1 is the engineers' usual ratio (Premier Guitar's survey), a
  slower attack (20 to 50 ms) for punch on funk and slap, a faster one for a rounder line.
- **Where a bass lives** (Reverb, MusicRadar): bottom 40 to 80 Hz (boomy if too much), fatness 100 to 250 (muddy),
  attack and pluck 700 Hz to 1.5 kHz, snap 2.5 to 5 kHz; a narrow cut at 200 to 250 Hz clears without thinning, a
  boost at 600 to 800 Hz punches.

## The genres, as producers make them

- **Modern metal, djent, death**: split at 200 to 300 Hz; the low band compressed hard and clean; the high band
  driven (Darkglass, Parallax), clank at 1 to 2.5 kHz up; 75, 200 and 360 Hz dipped.
- **Thrash, punk**: a picked bass with a mid-forward bite (900 Hz to 1.2 kHz), a SansAmp-like grit on the top only.
- **Doom and stoner**: fuzz and a dark cabinet over a huge clean bottom.
- **Classic rock**: an Ampeg SVT and an 8x10: a little tube, the 800 Hz growl, a cabinet's roll-off near 5 kHz.
- **Modern prog**: a clean DI with a little Microtubes drive blended in, compressed smooth, the strings' top kept.
- **Motown and soul**: James Jamerson's P-bass, flatwounds and a foam mute, straight into the desk through a tube DI
  "with a touch of drive and slight compression": deep, round, warm, little sustain, loud in the mix.
- **Funk**: an 1176 with a slow enough attack to keep the pluck, a "smile" (80 Hz up, 400 down, snap up).
- **Reggae and dub**: presence off, bass up, a low-pass: "thicker", loud without swamping the mix.
- **Jazz (upright)**: little but a boxiness cut at 300 Hz and the finger's definition at 1 kHz.

Sources: Neural DSP (Parallax, Parallax X, Darkglass Ultimate manual, "How to get a good bass tone"), Sound On Sound
(Parallax X review), Nail The Mix (split bass, Sylosis, Memphis May Fire, metal bass amps), URM Academy (Mixing
Secrets: Bass), Premier Guitar (On Bass: On Compression), Reverb (low-end mixing; Jamerson), MusicRadar (Jamerson,
bass compression and EQ), iZotope (bass compression by genre), Bass Culture (dub filters).

## What was measured (`dev/tools/bass/`)

The bench renders a style's song with the real arranger and engine in Node, the bass alone (Studio's sets: Black And
Blue's fingered bass, Growlybass for the pick, the double bass), through any rig or the old chain, and measures
eight octave bands against the whole, the low band's swing and the crest factor.

1. **One chain for every style.** The bass played a 42 Hz high-pass, a 70 Hz shelf -3 dB, a growl at 850 Hz +4, one
   compressor (-20 dBFS, 4:1, +6 makeup), a tanh for the pick and a 4.2 kHz low-pass, whatever the genre.
2. **The fingered set is dark at the source.** Studio's fingered bass is 45 dB down at 2.5 to 5 kHz against the whole
   (Standard's Killer Bass 38): no EQ can give it a roundwound's snap. The pick set (a roundwound Jazz bass, direct)
   reaches 5 kHz. So the finger rigs shape what is there (weight, attack, the 1 kHz definition), and a brighter
   fingered set is the next step for funk and pop (Black And Blue's other bass is the first candidate).
3. **The bass bus**: notes peak near 0 dBFS with an RMS near -16 to -20; the rigs' thresholds are set against that.
4. **Against the whole band** (bench, no room): today's bass sat 4 to 7 LU under the mix; the rigs sit 1.3 to 1.9 LU
   further down (the bass is part of the mix, so a 2 dB cut is a little less against it).

## The rigs (bassrigs.json, ADR-066)

Each rig's stages were written from the research (`rigs-start.json`); its last EQ (eight peaks an octave apart, the
graphic EQ of Parallax and Darkglass) was fitted so the style's bass lands on today's balance moved by the genre's
moves (`targets.json`, `fit.py.txt`); then each was levelled to the old chain on its styles and set 2 dB under it.

| Rig | Styles | Chain | What moved against today (dB) |
|---|---|---|---|
| modern | Metal, Power Metal | split 250 Hz; low band 4:1; top driven x6 into a 4.2 kHz cabinet | mud -2.1, clank +2.5, low-band swing 4.1 to 2.9 |
| djent | Djent | split 300, top driven x9, low band 6:1 | mud -2.5, clank +4.0 |
| thrash | Thrash | split 220, the 900 Hz bite before a x5 drive | attack +1.8, mud -1.9 |
| death | Death, Black Metal | split 250, x10 drive, 4 kHz cabinet | box -1.7, clank +2.3 |
| doom | Doom, Stoner | split 150, a x16 fuzz into a 2.8 kHz cabinet over a clean bottom | bottom +1.1, snap -5, top -15 |
| classic | Hard Rock, Classic Metal Gallop, Symphonic Prog, Indie Drive | one band: 4:1, tube 0.35, a 5 kHz cabinet, 800 Hz growl | bottom +0.6, attack +0.6, pick kept (crest +5) |
| punk | Punk, Hardcore Punk | split 200, the 1 kHz bite before a x7 drive | attack +1.3, clank +1.5 |
| prog | Odd-time Rock | split 220, a x3.5 drive blended under the clean low band, strings kept | clank +1.8, snap +2.6 |
| motown | Motown Soul, Neo-Soul, Gospel 12/8, 6/8 Soul | slow 3:1, tube 0.5 (the tube DI's drive) | snap -3.5, weight +0.5 |
| funk | Funk, Disco, Afrobeat | 4:1 with a 25 ms attack, the smile | attack +2.4, clank +4.4, snap +5.8, box -2.7 |
| reggae | Reggae, Ska | 6:1 slow, tube, a 1.4 kHz cabinet | bottom +1.8, attack -6, clank -8 |
| jazz | Jazz Swing, Jazz Waltz, Ballad, Bossa Nova, Samba, Salsa, Rumba Flamenca, Celtic 6/8, Lo-fi Hip-Hop (their uprights) | 2:1, the 300 Hz box cut | every band within 1.2 |
| pop | Pop Rock, Folk, Americana, Country Two-Step, and any style whose bass is switched to a bass guitar | 3:1, a touch of tube | attack +1.3, clank +2.1 |
| blues | Blues Shuffle, Slow Blues 12/8 | 3:1, tube 0.6, a 4 kHz cabinet | attack +0.9, top -9 |
| latin | Cumbia | 3:1, a touch of tube | attack +0.7 |

Checked in the app itself (Chrome, Studio sound, the room, the master bus; `listen_ab.py --solo=bass`, one
performance in both builds): Funk's attack +2.3, clank +4.6, snap +6.3, box -2.2; Metal's mud -1.5, attack +2.6, clank
+3.7, low-band swing 2.0 to 1.5; the bass 2.4 and 2.8 LUFS lower. The whole band (thirteen Jam tracks) comes out 0.1
to 0.7 LUFS quieter, the master's peak unchanged.

The listening page (bass alone at -20 LUFS a pair; the band at the app's own levels, today first):
https://claude.ai/artifact/GBGmCrisv4t4h9JuT15TeP, sent 5 Dec. **Unheard.**

## Next, in order

1. Chris's ear on the clips: the rigs he likes ship; a rig he does not goes back to its targets.
2. A brighter fingered set for funk, disco and pop (Black And Blue's other bass), then refit those three rigs.
3. A bass that answers the drummer's feel beyond the kick lock (out of the rhythm slice 3 plan; its own evidence first).
4. Reggae's bass is the lead voice of its genre: if the 2 dB cut leaves it too far back there, that rig's level alone
   comes up.
