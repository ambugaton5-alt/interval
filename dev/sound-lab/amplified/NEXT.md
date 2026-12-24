# The second guitar

14 December 2026 · [Copper Line](README.md) · [D10](../../project/PLAYING-CHECK.md#decisions-for-the-next-build)

**Listen at 57.6 seconds in the master.** The band lands on E5, then the guitarist plays three palm mutes on the low E. The accents and holds change, but the same pick contact returns 35 times. The final eight sixteenths make it especially easy to hear. Interval’s original lead and chug banks share that recording. The master keeps the guitarist centred here. Start the two-guitar excerpt at zero to hear the same passage with a different instrument on the right.

## D10 trial approved by Owner on 14 December

The [EG-IPT record](https://zenodo.org/records/15205644) lists a different guitarist’s Gibson SG, a bridge setting, direct input, 96 kHz 24-bit mono and a CC BY 4.0 licence. Credit Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, EG-IPT v1, DOI 10.5281/zenodo.15205644. Preserve the source URL, archive identifier, licence link, member names, checksums and transformations. Confirm the metadata again before any sample retrieval.

The ceiling was **48,000,000 transferred bytes** including index, headers in the ZIP, compressed members and retries. The initial estimate from the [earlier archive inspection](../../project/research/sound-sources.md) understated the member sizes. The actual 13-member plan reached 48,922,378 bytes and stopped at preflight. The two open E files from the earlier study matched the published directory by length and CRC. Reusing those left 11 new files. The [range log and checks](source.mjs) accounted for 12,000,000 bytes for the tail index plus 32,524,363 bytes for the members, **44,524,363 bytes total**. No retries, purchases, source uploads, external processing or training. Further transfers require a separate decision.

| Guitar string | Ringing frets | Palm mute |
| --- | --- | --- |
| 6 · E | 0, 3 | 0 |
| 5 · A | 0, 2, 3, 5 | |
| 4 · D | 2, 5, 7 | |
| 3 · G | 2, 5, 7 | |

That is twelve plain positions and one mute. Each side still has just one muted low E. The other pickup signals and microphones on the same performance cannot supply independent takes. For convincing long repeats, seek separate downstrokes and upstrokes at several mute depths, including the sound of a hand landing on a chord.

## Acceptance

1. Keep the [study](../../project/research/study-5-heavy-riff.md) unchanged. Give the second guitarist an independent stroke plan with its own accents, spread, palm lengths and approach to each move. Trace 89 contacts per side with different source identities across all 89 pairs. Require correct pitches and no transposed neighbouring frets.
2. Match input level on the dry notes before distortion. Use a separate model instance per guitarist, one cabinet per path. Check the quiet pickup, single notes and open fifths through both paths. Record the amplifier input and post-cabinet level separately.
3. Listen to each guitarist, then to both in stereo and folded mono with the kick and bass. Verify the three silent gaps after processing, level through the return, and end decay. Test the worst peak across all fader combinations. Play eight passes before accepting any repeated-stroke treatment.
4. Compare a real performance and the new passage at matched listening levels on speakers and headphones. Keep the old rejected sounds out of this round. Measure device latency, callback timing and sustained performance under graphics load. Owner decides if the playing and sound meet the reference.

## Evidence and remaining work

The [importer](import.mjs) checks the RIFF layout, mono 24-bit samples, 96 kHz rate, CRC-verified member hashes, pitch and cycle similarity. It leaves about 2 ms before contact. A windowed sinc brings each recording to 48 kHz in tune. The largest correction is 8.75 cents. All 13 positions have a correlation above 0.99 one cycle apart in the selected body window. This is a local pitch check. The player’s attack and subsequent movement still matter.

The [second score](second.mjs) has its own strokes. [The trial](trial.mjs) pairs the new performance with the original 48 kHz Heavy print. Each guitar goes through its own RiffSmith Distorted instance and room. Post-amp gain follows each written stroke to retain the accents. Pan is ±0.79. The two sources are separate recordings of individual notes. Neither artist played the full written riff in the studio.

The first three mutes expose the loss of dynamics. Measure the first 100 ms of each stroke, then compare the middle note with the louder of its two neighbours. The direct feeds differ by 0.92 dB RMS over the full study. The table gives the middle note’s advantage at each stage before panning.

| Guitar | Direct | Heavy with room | After gain adjustment |
| --- | ---: | ---: | ---: |
| Left · Ibanez | 1.81 dB | 0.03 dB | 1.92 dB |
| Right · Gibson | 1.55 dB | 0.05 dB | 1.35 dB |

The trial checks the original take and frame of every contact on the left channel. Both adjusted accents must exceed 1 dB and stay within 0.5 dB of the direct performance. This test covers dynamics of these three strokes. The attack sound and the long run of repeated notes still need listening checks.

All 89 matched pairs use distinct sources. Measured contact offsets run from 132 frames early to 129 frames late. All three stops in all four parts were zero before dither. The two centred guitar feeds correlated at 0.064. The 21.6 s WAV measures −21.00 LUFS, −3.74 dBTP and −0.72 LU folded mono. The isolated guitars lose 1.73 LU on folding. All fifteen nonempty combinations stay at or below −3.69 dBTP. The full mix was heard through a downmix. Check width, the thinner mono guitar pair and the repeated low E on speakers and headphones. A second live instrument, long repeats with both amps, measured device budgets and player approval remain open.

The local source cache under ignored `out/06/eg/` includes the manifest, archive member names, checksums, range log, tuning measurements, and the trial report. Run the source tool with **no switches** for verification. Do not fetch again under this allowance. The single-player build is independent of this cache.
