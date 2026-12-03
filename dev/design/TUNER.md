# Interval · The tuner (canon)

Commissioned 29 Nov 2026 (Chris: "put a lot of research and attention to detail into the design and make sure it
matches the app's visuals, and that it functions as conveniently and intuitively as possible"). Code: `tuner.js`
(lazy-loaded), the hook block `dev/src/page/blocks/54-iv-tuner-hook.js`, the bar button and Find action in
`16-module.js`. Tests: `dev/tests/tuner_core.mjs` (detector accuracy), `dev/tests/tuner_ui.py` (the sheet, with a
simulated microphone). A change to the tuner starts here.

## The one question

**"Is this string in tune, and which way do I turn?"** Everything on the sheet answers that, or gets out of its way.

## What the research says, and what Interval does about it

| Finding | Source | Interval |
| --- | --- | --- |
| Needle tuners are accurate to about ±0.5 to 1 cent; strobes to 0.02 to 0.1. | TC PolyTune 3, Boss TU-3, Fender Strobo-Sonic specs (MusicRadar, Guitar World) | Readout to 1 cent; the detector is tested to ±0.5 cent on clean tones, ±1.5 on noisy plucks. No strobe in v1: one moving thing per question. |
| A pitch JND is roughly 5 cents for successive notes; trained ears get to 2 to 3. | HyperPhysics; "The Human Auditory System and Audio" (arXiv 2307.00084) | In tune = within ±3 cents, held for 250 ms (leave at ±5, hysteresis). The meter still shows the exact cent for anyone chasing zero. |
| FFT-peak tuners fail on low notes (E2 and F2 are under a fifth of a bin apart); time-domain YIN or McLeod work, and YIN has no low-pitch cutoff. | dev.to "Why your Web Audio tuner sucks at low notes"; sevagh/pitch-detection | YIN (cumulative mean normalised difference) computed by FFT, parabolic interpolation, a 4096 or 8192 sample window chosen by the instrument's lowest string. |
| Phone microphones are weak under about 100 Hz, so the 2nd and 3rd harmonics of a low E outweigh the fundamental, and naive tuners read an octave or a fifth high. | Accurate Tuner (MSPoweruser); iPhone measurement-mode history (Acoustics Today) | Octave check on the CMNDF (prefer 2τ when it is clearly deeper), and in Strings mode the tuning itself is the prior: each string is a candidate at its own pitch and at its 12th-fret harmonic. Measured limit: with the fundamental filtered away, a stiff string's upper partials run sharp, so a phone reads a bass's E and A up to about 4 cents sharp (a guitar's low E about 2). An audio interface reads them true. On strings under 90 Hz the sheet suggests the 12th-fret harmonic, which a phone hears far more steadily. |
| Voice processing (echo cancellation, noise suppression, auto gain) distorts sustained tones; auto gain turns a held note down. | WebKit bugs 179411, 192932; discuss-webrtc; Mozilla audio constraints | `getUserMedia` asks for all three off. Levels are gated against a tracked noise floor, not a fixed threshold. |
| A plucked string reads sharp for the first instant (tension rises with displacement), then settles; harder plucks are sharper. | Jack Endino, "Guitar tuning nightmares"; Tape Op; steel guitar forum | The readout ignores 70 ms after each onset and follows the median of the last five steady frames. The tips say: pluck gently, read the ring. |
| Tune *up* to the note: a string brought up to pitch holds it, one brought down can slip. | Guitar Noise; Fender ("Get flat to get sharp"); Interval's own B00 | When sharp, the detail line says so: "Loosen past it, then come back up." |
| Beginners don't know which way a peg turns; it depends on the headstock (3+3 vs six in line). | Gibson, Guitar World, Yousician | Words, not jargon: **Tune up** (tighten) and **Tune down** (loosen), plus the one rule that works on every headstock: turn while it rings, and if the note moves the wrong way, turn the other way. |
| Auto mode (nearest string) is easiest; manual mode is for new strings or strings far out. Tapping a string plays its reference. | Yousician/GuitarTuna support; Thomann tuner basics | Auto by default. In Listen, tap a string to make it the target (it does not sound: the microphone would hear the reference and call it in tune); **Auto** returns to detection. In By ear, a tap plays the string. One gesture, one result. |
| Microphone access is off by default in cross-origin iframes; only the embedding page can grant it with `allow="microphone"`. | MDN Permissions-Policy; Chromium "Deprecating permissions in cross-origin iframes" | Inside Claude's artifact frame the browser refuses the microphone. The tuner says so once, plainly, and opens in **By ear**. Self-hosted or installed, Listen works with no change. |

## The encoding contract, applied

- **Position = pitch.** The pointer's place on the scale is the reading: flat to the left, sharp to the right, the
  same left-to-right as the neck. It is the only thing that moves while you tune.
- **No hue for state.** In tune is not green and out of tune is not red: the music colours stay reserved for
  degree and function, and a red–green reader loses nothing. In tune is told by position (the pointer in the notch),
  depth (the pointer card seats into the paper: its baked lift drops to the crisp contact shadow, the same "down"
  every pressed key uses) and words ("In tune"). A string you have tuned keeps a printed tick.
- **Lightness = salience.** No reading yet: the pointer is outlined (context tier). A live reading: an ink-stock card
  (content tier). Signal gone: it holds its last place, outlined again, for two seconds.
- **No light.** Light only ever means sound in the neck's lit-paper layer; the tuner has no lit surface, so it
  emits nothing. A reference note that is ringing holds its string key *down* instead.
- **Motion = change.** The pointer moves on a critically damped spring (no overshoot), so it reads as a
  measurement, not a toy. Reduced motion: it jumps.
- **Haptics** answer the finger (haptics v2): the A4 stepper and By ear's ‹ › are detents, the segmented choices snap,
  all through `haptics.js`. Landing in tune does not buzz: the hands are on the guitar, not the glass. No sound
  effects: the guitar is the sound.

## Materials (Cut paper)

- The bar gains a fourth tool. Under 400 px the tools close their gaps and the key chip trims its padding; under
  370 px the place title is 21 px and the bar's sides 12 px, so "Fretboard" keeps one line at 360 px with every target
  still 44 px.
- The sheet is the app's own sheet (`iv-sheet`: bottom sheet on phones, 480 px side sheet from 900 px).
- The scale is **printed ink** on the sheet: ticks every 5 cents, longer at 10, labels at ±25 and ±50, the centre
  notch a printed bracket ±3 cents wide.
- The pointer rides in a **slot cut into the sheet** (the `well` sprite) and is an **ink-stock card** (the `key`
  sprite, ink stock like the primary action). In tune it is pressed into the paper.
- String keys are white-stock keys (`iv-btn`), in neck order (low to high, re-entrant strings where they sit), each
  with its string number printed above. The target wears the ink ring (selection is a ring, never light). Tuned:
  a printed tick. Ringing reference: the key held down.
- Type: one family. The note is 104 px weight 600 with its octave as a small figure; the instruction is a title;
  numbers use Interval Figures (tabular).

## Behaviour

1. **Open from anywhere in one tap**: the tuning fork in the top bar, `T` on a keyboard, Find ("Tuner"), or a lesson
   link (`#/tuner`). Opening stops any playback (the microphone would hear it) and leaves your place as it was.
2. **Listen** starts at once where the microphone is allowed. It stops the moment the sheet closes or the page is
   hidden, and the browser's microphone indicator goes with it. Nothing is recorded or sent.
3. **Auto** picks the nearest string; a reading far from every string still shows which way and roughly how far
   ("about 2 semitones low"). The 12th-fret harmonic is recognised as its string.
4. **In tune** names the next untuned string, low to high: "In tune. Next: string 5 · A."
5. **Audio interfaces** (Chris: "computer audio interface support, so I can tune my electric guitar on my
   MiniFuse"). The Input row lists every input the browser offers. The first time an interface appears (MiniFuse,
   Scarlett, Audient, MOTU, UR, Volt and others by name), the tuner switches to it and says so; the choice is
   remembered, and if it is unplugged the tuner falls back to the default input and says that too. A two-input
   interface shows **Auto · In 1 · In 2** and a level bar per input: Auto follows the input that is 8 dB louder, so a
   guitar in input 2 is found without a setting. Clipping is named in words ("turn its gain down a little").
6. **By ear** plays Interval's recorded instrument (the bass for a bass, the guitar otherwise), with ‹ › to step
   through the strings and **Keep ringing** to repeat the note every few seconds while you turn the peg.
7. **Tuning** comes from Interval's one instrument context. Changing it here (Standard → Drop D) changes it
   everywhere, because you have just changed the instrument in your hands.
8. **Options**: A4 calibration 430 to 450 Hz (Listen mode; reference notes always sound at 440), and **Strings**
   or **Any note** (chromatic).

## Not in v1, on purpose

Strobe display (a second moving thing); polyphonic tuning (one string at a time is what a phone mic can do
reliably); headstock pictures (layouts vary; the turn-and-listen rule works on all of them); temperament offsets
(Buzz Feiten and similar): later, if Chris wants them.
