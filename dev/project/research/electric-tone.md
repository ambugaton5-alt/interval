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
at most): the Metal song with the band, its guitars alone, Djent, Thrash. Superseded by round 2 (below).

## Round 2: fitted to real records (5 Dec)

Chris on round 1: "needs some serious eq work across the board. It lacks any warmth or depth, low end or mid, and is
super high, grating and twangy". Measured, he was right on every count, and the biggest cause was a bench fault:

- **Two low cuts in series.** `di.mjs` took its DI from the engine's send to the amp, which is *after* `GTR_PRE`
  (the app's stand-in for a boost pedal: a one-pole high-pass at 720 Hz). The rig then put a real Tube Screamer
  capture on top. At the amp's input 100 Hz was 17 dB down. The bench now renders the DI from an engine copy with
  `GTR_PRE = {}` (`/tmp/b/sets-raw`; README). Any rig that brings its own pedal must take the DI before `GTR_PRE`.
- **A target from real records instead of taste.** Herbst (2017, *Metal Music Studies* 3(1), Table 2) measured
  isolated guitar tracks from original metal records, ten per decade, in eight bands. `herbst.py.txt` measures a
  render the same way (mean level over each band's linear-frequency bins, re 120-250 Hz). Round 1 against the
  2010s records: 60-120 Hz 7 dB short, 2-4 kHz 3 dB hot, **4-6 kHz 7 dB hot** (the grating). Today's amp: the
  opposite (2-4 kHz 6 dB dark).
- **The amp chosen by measurement.** `scan.py.txt` ran every metal-capable amp capture with a cabinet (with and
  without the Tube Screamer) on the true DI and ranked them by distance from the records before any EQ
  (`scan-amp-captures.json`). Closest: Bugera 333 lead (a Peavey Triple XXX clone, 6L6) behind the Tube Screamer,
  2.3 dB RMS; the round 1 choice (6262 lead) was 4.4.
- **EQ fitted, within what an engineer would do** (`post.py.txt`): seven bands at fixed places, gains fitted to the
  records by least squares, no boost above 3 kHz, at most +6 dB of low shelf, the 6-10 kHz band weighted down.
  The records are tuned B to A flat; Interval plays E standard, so 60-120 Hz is aimed 2 to 3 dB under them.
  Also changed: high-pass 85 Hz 4th order (it cut the low E's fundamental) to 55-65 Hz 2nd order; the chug
  compressor's attack 4 ms to 10-12 ms so the thump gets through, ratio 3 to 2.

| Archetype | Chain | Fitted EQ (dB) | Against the records |
|---|---|---|---|
| Modern metal | TS > Bugera 333 lead with cab | 100 Hz shelf +1.1, 180 -2.7, 1.5k +3.0, 3k -1.7, 5k -5.3 | 2010s: every band within 1.2 dB |
| Djent | TS > Bugera 6262 lead with cab | 100 Hz shelf +6, 700 -2.4, 3k -4.7, 5k -10, 8k shelf -4.2 | 2010s: within 0.9 dB |
| Thrash | TS > Bugera 6262 crunch with cab | 100 Hz shelf +6, 1.5k -1.3, 3k +1.9, 5k -10 | 1990s: within 1.9 dB |

Metal guitars alone, round 1 against round 2: spectral centroid 1.6 kHz to 750 Hz; the first 20 ms of each pick's
brightness 2.8 kHz to 1.7 kHz (the twang). Clips sent 5 Dec (band: today then fitted; guitars alone: round 1 then
fitted), all at -14 LUFS with no limiting needed. **Unheard.**

## Round 3: the shipped capture with the new chain (5 Dec, ADR-049)

Chris chose: ship the chain on the MIT captures now; ask the GPL capture makers; GPL stays the fallback. Our own Tube
Screamer (`ts_own.py.txt`: the TS808 clipping stage passes the clean signal at unity and adds about 21 dB above
720 Hz, diode-clipped; tone low-pass about 3 kHz) > RiffSmith Distorted on the true DI. Before EQ it is dark against
the records (2-4 kHz 6 dB short, 4-6 kHz 10 dB: "arcade-y"); so presence may be restored for this capture (up to
+7 dB at 3 kHz, +8 at 5 kHz). Fitted EQ, dB: modern metal 180 -6.0, 700 -5.5, 5k +4.8, 8k shelf +2; djent 700 -4.7,
5k +3.0; thrash 700 -5.8, 1.5k -4.1, 3k +4.5. All three within 0.2 dB of the records in every band but 6-10 kHz.
Clips sent 5 Dec: today, the shipped capture with the chain, the GPL rig. **Unheard.**

## Round 4: the grate (5 Dec)

Chris: "There's something about the guitar tone that's grating to the ears, and I can't quite put my finger on it."
His reference: Neural DSP's demo of Archetype: Plini (prog; the guides describe Plini's tone as compressed, low to
mid gain, mids up, treble low, stereo delay and plenty of reverb; the plugin has an overdrive, an LA-2A-like
compressor, three amps, a graphic EQ, a tape delay and a reverb). Its audio can't be fetched here, so it set the
character, not numbers. Measured (`grate.py.txt`, `psy.py.txt`: MoSQITo, Daniel & Weber roughness, DIN 45692
sharpness, at one loudness):

- **The DI is clean** above 12 kHz (-67 dB): no sample images.
- **Aliasing**: our Tube Screamer folded at 3 kHz (-41 dB off-harmonic; -84 at 8x): now computed at 8x. The NAM
  captures fold far more on single tones at 1-3 kHz (-28 to -38 dB): a limit of 48 kHz captures, not fixable here.
- **Gate chatter**: the keyed gate's detector fell 26 dB within one cycle of a low E (4 ms release against a 12 ms
  period) and chord beating flickered it through every tail. Roughness rose 0.06 to 0.15 (shipped amp) and 0.19
  to 0.31 (333). `gate2.py.txt` tracks the string instead (20 ms RMS detector, downward expander 1:4, 40 ms hold,
  60 ms release): as tight, half the roughness.
- **Overdriven captures**: RiffSmith Distorted starts to distort near -66 dB of input and is flat by -50; the app
  feeds it about 60 dB hotter (heavy, namIn 1.4) and "crunch" (namIn 0.2) is no crunch. The 333 is flat by -24 dB;
  round 2 fed it -10. Roughness can't judge gain (a crushed signal has a flat envelope and scores smooth); the
  tightness measure (`tight.py.txt`) can: 80 ms after a note, -2.6 dB at the app's drive, -4.4 at -30 dB,
  -17.5 at -54.
- **Dry against a room**: the bench added the new guitars dry onto a band in the app's room.
- **Presence costs sharpness**: the +4 to +5 dB at 5 kHz that matches the metal records lifts sharpness 1.24 to 1.44.

Clips sent 5 Dec: a ladder on ten seconds of the Metal song (as heard; smooth gate; gain at -30 dB; 5 kHz lift
capped at +2 and a short room), and the Seven-Eight Prog song, today then a Plini-style rig (`prog.py.txt`: opto
compressor 6 dB under the riff's level, our Tube Screamer at 0.6 with its tone at 2.5 kHz, the shipped capture at
-52 dB, EQ fitted to the 2010s records tilted by the guides' settings: mids +2.5, treble -3; dotted-eighth stereo
delay at -15 dB, a 2 s reverb at -13 dB). **Unheard.**

## Round 5: rigs in the app (5 Dec, ADR-050)

Chris: "Continue to refine and polish then integrate various tones in the app, according to genre/lesson/
demonstration/context." Seven rigs fitted on their own songs (`rigs.py.txt`, table `rigs.json`), each against its
decade in Herbst's Table 2 (the 1970s and 1980s rows fetched this round: proto metal and classic heavy metal):

| Rig | Styles | Target | Input (dB re the DI) | Fit, 60 Hz-6 kHz |
|---|---|---|---|---|
| modern | metal, hardcore, power metal | 2010s | -30 | within 2.3 dB (4-6 kHz held 2 under: the grate) |
| death | death, black metal | 2000s | -26 | 0.3 |
| djent | djent | 2010s | -30 | 0.4 |
| thrash | thrash | 1990s | -34 | 0.4 |
| doom | doom, stoner | 1970s | -32, no pedal | 2.9 |
| classic | rock, punk, NWOBHM, 70s prog; a crunch voice with no style | 1980s | -44 | 0.4 |
| prog | prog | 2010s tilted (Plini guides) | -52, opto compressor | 0.5 |

In the engine (block 08: `RIGS`, `RigChain`; block 09: `rigFor`), rendered through the app's own export: the
Metal song's guitars match the bench within 0.2 dB in every band. Each rig was 1.4 to 6.3 dB quieter than the
voice it replaces (less crushing): `RIG_TRIM` puts them back to the same LUFS. Clips sent 5 Dec: two tours, each
song ten seconds today then ten with its rig, from the app. **Unheard.**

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
2. If yes: the rig in the app (round 2's chains and fitted EQ). `blocks/14-fw-amp.js` holds one capture per voice; it becomes a chain per archetype
   (pedal capture, amp capture, keyed gate, post EQ, low-band control), chosen by the band's style. Guitar-only
   tests and the amp bench gain the new chain. Standard tier: one capture per player, or the pedal baked away.
3. Recover the cabinet response from the paired captures; then the amp-alone heads (5150 block letter, Mark IV)
   become usable, for prog and classic metal.
4. Clean and crunch: better DI recordings first (Guitar-TECHS player 2's single notes are already in the relay),
   then the Twin, AC15 and JCM900 rigs.
5. Drop tunings: the records' low end comes partly from B to A flat; the chug set stops at E2.
6. Lead tones for Call and answer: the same rigs with delay and reverb, measured against F-030.
