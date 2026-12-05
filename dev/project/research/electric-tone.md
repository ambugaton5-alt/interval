# Electric guitar tone: how great tones are made, and where Interval stands

Research record, 5 December 2026. Chris: "approach the electric guitars from the perspective of a meticulous tone
addict ... aim for top notch examples of different archetypes. Modern metal guitar for example, should be heavily
research and tweaked to arrive at an accurate production of the sound, dynamics, oomph, effects".

## How the best simulations are built

- **The chain is the product, not the amp.** Neural DSP's Archetype plugins all run the same order: pre-effects
  (gate, compressor, overdrive), an amp, a cabinet section (microphones, or an IR loader), post EQ, then time effects,
  with global input, gate, doubler and output. A real recorded rig is guitar, effects, preamp and power amp, cabinet,
  at least one microphone. Interval today has a DI and one amp-with-cabinet capture, nothing else.
- **Amp models are learned from the real amp.** Neural DSP uses a robot (TINA) that turns the amp's knobs through
  thousands of positions and records each, so one network covers every setting. Neural Amp Modeler (NAM, MIT), which
  Interval already runs, learns one setting per file from the amp's input and output. Same family of method;
  snapshots instead of knobs. NAM's second architecture (A2, June 2026) scores above A1 and above commercial
  captures in TONE3000's blind test and reduces the metallic ringing heard on high-gain models.
- **The cabinet and microphone are a third of the sound.** Nail The Mix's rough split: hands about 46%, cab and mic
  about 35%, amp head about 15%, pick 4%. Producers blend a dynamic mic (SM57: attack, bark) with a ribbon (R121:
  low-mid body) on a 4x12 of Celestion Vintage 30s.

## Modern metal, as producers make it

- **Gate, then a Tube Screamer with the drive at 0 and the level up, into a 5150-family or Rectifier head**, a 4x12
  of V30s, one or two mics. The pedal adds no distortion: its mid hump and low cut tighten palm mutes before the gain.
  (Sylosis, August Burns Red, Misha Mansoor, Volumes: all the same formula.)
- **A fast gate**, often keyed by the guitar (Fortin Zuul, ISP Decimator), is "non-negotiable" for the
  machine-gun stop between chugs.
- **Double or quad tracking**: distinct performances, panned hard left and right.
- **Mix**: high-pass 80 to 120 Hz, low-pass 7 to 12 kHz, notch harsh 3 to 6 kHz, a little out of 250 to 400 Hz,
  and the palm-mute "chug thump" controlled **dynamically** (multiband compression or dynamic EQ, 80 to 250 Hz),
  because a static cut thins the held chords. Rhythm guitars are often not compressed: the amp already is.
- **Low tunings and active pickups** for clarity; the DI's quality matters most for clean and crunch.

Sources: Neural DSP (articles, manuals, TINA announcement); Sound On Sound and MusicRadar reviews of the Archetype
series; Nail The Mix (modern metal rig, plugin chain, Sylosis, August Burns Red, Volumes, palm mutes, guitar
mixing FAQs); Sound On Sound, "Making Modern Metal, part 3"; TONE3000's NAM A2 guide; gearnews' NAM guide.

## What was measured (this session)

Tools: `dev/tools/electric/` (the rig renderer and its parts). Everything ran on the app's own arrangement: the
bench now loads `moments.js`, so it plays the riffs the app plays (it did not before: the Metal song's notes differed
from the app's after the first bar).

1. **Today's heavy guitar** (rendered alone through the app's export): 6 to 10 dB above a balanced (pink)
   spectrum at 100 to 250 Hz, which is boom, not weight; slightly short at 2.5 to 4 kHz. One capture ("RiffSmith
   Distorted", gear unstated) is both crunch and high gain.
2. **The free real-rig captures**: the Neural Amp Modeler community collection (github.com/pelennor2170/NAM_models,
   GPL v3, 259 files). Each was run on the same eight seconds of the Metal song's DI and classified by measurement:
   85 include a cabinet (they fall away above 5 kHz), 124 are the amp alone (flat to 10 kHz and beyond: fizz without
   a speaker). With cabinets: Bugera 6262 (a 5150/6505 design) lead and crunch, Bugera 333 and 1990, Marshall JVM
   (OD2 and clean), JCM900, Fender Twin, Vox AC15, Magnatone, Ceriatone King Kong. Pedals: a Tube Screamer captured
   at drive 0, level 8, tone 8, a Boss HM-2, MXR and Maxon overdrives. Amp alone: Peavey 5150 block letter (boosted,
   dry), 6505+, Mesa Mark IV, Splawn Pro Mod, JCM2000, ENGL.
3. **Same amp, with and without its cabinet**: the 6262, 333, 1990 and JVM were captured both ways at the same
   settings. A cabinet is close to linear, so running one DI through both and dividing the spectra recovers the
   cabinet's response: a free cabinet IR, which would let the amp-alone captures (5150 block letter, Mark IV,
   Splawn) be heard through a real speaker. Not done yet.
4. **The Tube Screamer works as producers say**: with it, the low band's swing between chugs and held notes fell
   from 18.6 to 11.3 dB (6262 lead).
5. **A gate before the amp does almost nothing on Interval's DI** (the gaps between notes came out 1.4 dB quieter),
   because the high-gain amp lifts the DI's faint tails to 11 dB under the playing. A gate after the amp, keyed by
   the DI (the Zuul's way), at -32/-38 dB puts the gaps 22 dB under.
6. **Restoring the DI's dull top end** (Interval's electric DI is 18 dB down at 2.5 to 5 kHz and 42 dB at 5 to
   10 kHz against its midrange; F-030) changes a high-gain rig's output by under 1 dB. It matters for clean: the
   Fender Twin and JVM clean captures both come out honky at 1.6 kHz and dull above 4 kHz from this DI, with or
   without a pre-amp shelf. **Clean needs better DI recordings before it needs a better amp.**

## The rigs (prototype, offline: `dev/tools/electric/rig.py.txt`)

| Archetype | Chain |
|---|---|
| Modern metal | DI at a real pickup's level (peak about 0.4) > Tube Screamer (drive 0, level 8, tone 8) > Bugera 6262 lead with its cabinet > gate keyed by the DI (-32/-38 dB, 10 ms hold, 35 ms release) > high-pass 85 Hz, low-pass 9.5 kHz, -2 dB at 3.2 kHz > low band 80 to 250 Hz compressed 3:1 only when a chug pushes it > the two players hard left and right |
| Djent | The same, tighter: gate -28/-34, high-pass 100 Hz, low band 4:1 |
| Thrash | Tube Screamer > Bugera 6262 crunch with its cabinet; high-pass 100 Hz, gate -30/-36. A boosted JCM900 was tried first and had nothing below 160 Hz |

Clips sent 5 Dec, each today then the new rig, at equal loudness behind one limiter (it acted on 0.01% of samples
at most): the Metal song with the band, its guitars alone, Djent, Thrash. **Unheard.**

## What stands between this and shipping

- **The captures are GPL v3.** ADR-006 keeps GPL material out of the app; F-033 has waited on Chris since 4 Dec.
  Shipping them means: the capture files in `rig/` with the GPL text and the collection's credit, as with the MIT
  captures today. Nothing else in Interval changes licence (the captures are data the engine loads).
- **TONE3000** forbids redistributing its tones. Its API lets an app load a tone after the player signs in to a
  TONE3000 account (OAuth with PKCE, a publishable key from the account's settings; free for independent
  developers with cross-promotion). Tones there carry a licence each, CC0 and CC BY among them. A route for players
  who want more rigs; not a replacement for shipped defaults.
- **Cabinet IRs**: no free cabinet IR with a clear licence to redistribute was found. The Jester Dyne "Brutal Pack"
  is "absolutely free even for commercial use" in its author's words, with nothing on redistribution (a third party
  calls it CC0; its author does not). The cabinet response recovered from the paired GPL captures (finding 3) is the
  clean way.
- **CPU**: two captures in series (pedal and amp) for each of two players is four networks. The Studio tier first.

## Next, in order

1. Chris's ear on the clips, and his decision on F-033.
2. If yes: the rig in the app. `blocks/14-fw-amp.js` holds one capture per voice; it becomes a chain per archetype
   (pedal capture, amp capture, keyed gate, post EQ, low-band control), chosen by the band's style. Guitar-only
   tests and the amp bench gain the new chain. Standard tier: one capture per player, or the pedal baked away.
3. Recover the cabinet response from the paired captures; then the amp-alone heads (5150 block letter, Mark IV)
   become usable, for prog and classic metal.
4. Clean and crunch: better DI recordings first (Guitar-TECHS player 2's single notes are already in the relay),
   then the Twin, AC15 and JCM900 rigs.
5. Lead tones for Call and answer: the same rigs with delay and reverb, measured against F-030.
