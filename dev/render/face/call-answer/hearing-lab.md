# When one note becomes three

A sustained C with vibrato split into two attacks in every original-level pass. Two clearly separate attacks on E kept their identity in nine of twelve passes. Collapsing every repeated pitch on the page would erase a real musical distinction.

## Repeat the experiment

Use the two original 48 kHz, mono, 24-bit files in [TONE3000's MIT-licensed input library](https://github.com/tone-3000/nam-wasm/tree/2e5c6e23be653bddaf1b9241a19d7e602207670c/library/inputs). Keep them outside the checkout. From this folder run

```sh
NAM_INPUTS=/path/to/nam-wasm/library/inputs nice -n 16 node hearing-lab.mjs
```

[The script](hearing-lab.mjs) verifies the file hashes, reads continuous samples from Slide Lead and Hammer Lead and writes measurements to stdout. It ran on Node 24.22.3 at the page's fixed sensitivity of 2.5. No recording is saved. This is an offline check of the input up through Both. The band, room acoustics, Chrome, and the partner's final choice are outside this experiment.

I marked the attacks from changes in energy and pitch, then checked stable pitches by normalized autocorrelation in 60 ms windows. Marks are estimates. The files have no human onset labels or video of the player's hands. A glide describes the sound, with no claim about fingering.

Each passage ran at twelve offsets, stepping by 37 render blocks modulo 120. Each offset retains 320–640 ms of preceding audio and at least 320 ms after the passage. Samples outside the source are zero. The offset changes the warm-up history as well as the detector phase. The three gains scale the whole input equally without clipping. The trials repeat the same performances.

## What came through

Each cell gives **exact / covered** out of twelve. Exact requires the whole ordered pitch sequence inside the marked window, including multiplicity, with each attack within 75 ms of its mark. Covered asks whether each landmark appeared within that tolerance even if an attack fell just outside the window or another note also sounded. Corrections on the same attack ID are one note. The glide has two target pitches, so an intermediate pitch prevents an exact match even if the guitar sounded it.

| File and window in seconds | Reference | −12 dB | Original | +6 dB |
|---|---|---:|---:|---:|
| Slide 5.180–7.390 | A B C held | 0 / 12 | 0 / 12 | 0 / 12 |
| Slide 15.100–15.750 | Soft C | 0 / 12 | 0 / 11 | 0 / 8 |
| Slide 9.670–10.300 | D to E glide | 0 / 1 | 0 / 4 | 0 / 4 |
| Slide 14.160–14.820 | Two E picks | 9 / 9 | 9 / 10 | 9 / 10 |
| Hammer 4.440–4.760 | G E C | 5 / 12 | 3 / 12 | 3 / 12 |
| Hammer 8.600–8.950 | B G E | 4 / 7 | 9 / 12 | 9 / 12 |

- At original level the first G in the first pass was dated 4.433 s, seven milliseconds before the window. All twelve passes caught that passage's three pitches. The strict result alone overstates missed notes.
- The quiet C measured −45.4 dBFS RMS. Careful reported C at 15.176, 15.396 and 15.616 s in the first pass. The two genuine E attacks had independent rises of 20.3 and 5.5 dB between the marked 20 ms windows. Both E pitches measured 63.95 in MIDI units.
- At original level, the glide crossed D♯ in all twelve readings. Four also repeated E. A pitch along the way can be genuine while a new pick would be misleading.
- The first 350 ms of Hammer, before its first large transient, measured −78.5 dBFS RMS. Both emitted 19, 24 and 24 attacks across twelve passes at the three respective gains. Isolating those 350 ms and replacing everything after them with silence produced the same counts. Digital silence gave zero attacks in all 36 passes. Faint string resonance may be present. This is the recorded direct input floor. There is no separate room or speaker-bleed recording.

The output includes raw Careful and reconciled counts. At original level `first` prints the first alignment with a 75 ms margin. Careful tuples give source milliseconds, MIDI pitch and confidence. Both tuples give attack time, final MIDI pitch and release time. Missing values appear as `null`.

## Requests for the band lane

1. At [careful.mjs lines 17–23](../../../src/ensemble/careful/careful.mjs#L17-L23) and [both.mjs lines 47–54](../../../src/ensemble/both.mjs#L47-L54), compare an isolated network onset against the pre-gain noise floor and evidence of a sounding string. The original-level isolated floor produced B3 at 56 ms and E5 at 196 ms in the first pass, both released after 10 ms. Check how [ear.mjs lines 21–31](../../../src/ensemble/ear.mjs#L21-L31) handles a pitch already accepted when the short release arrives. Retain quiet attacks in the soft C and B G E controls.
2. At [both.mjs lines 47–60](../../../src/ensemble/both.mjs#L47-L60), distinguish continuing pitch movement from a second strike using the existing envelope, pick and sustained-pitch evidence. The held C was retriggered at 7.016 s in the first pass with Careful confidence .626. Test that against the two real E attacks at 14.210 and 14.520 s. Keep the glide's destination available without making every intermediate pitch a new attack.

These are requests for the engine owner. Both engine trees were left unchanged.
