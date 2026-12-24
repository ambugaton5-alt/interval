# Undertow

14 December 2026 · [Audio rebuild](../../project/AUDIO_REBUILD.md) · [Night Shift](../connected/README.md)

Play **04-Undertow.mp3** in the private Sessions 06 phone folder. Hum the opening four notes over the guitar at 0:19. The drums leave a gap at 0:27. Listen for what the other guitarist does with it.

## The tune

A slide leads into C–B–F♯–E. The first step is small, the leap comes a sixteenth before beat three, and the E lands between beats. The guitar holds it while the bass note underneath changes to C. Two bars later the same shape leads to a D♯ that waits for a resolution.

| Cue | What changes |
| --- | --- |
| 0:00 | The first guitar plays the tune twice with two different answers. |
| 0:10 | Bass and kit enter. The phrase starts on G in the bass. The fourth pass climbs past the usual F♯, slides back and runs down into three clipped chords. |
| 0:19 | C–B–F♯–E drops an octave. Muted low E notes fit between the accents. The kit plays in half time. |
| 0:27 | A short slide and three quick notes fill a break. The second guitar later dips from B to A while the low voice leaps up. |
| 0:38 | Finger bass takes the four notes under an open A. The other strings come back one by one. |
| 0:47 | Over C, the second guitar takes the tune an octave above the opening. The snare moves to two and four. The highest G arrives once, at 0:57. |
| 1:05 | After the band stops, listen for the missing E. It waits until the next downbeat. The last slide takes F♯ down to the open first string. |

## Performance and listening

[Two guitars](guitars.mjs), [finger bass](bass.mjs) and [kit](kit.mjs) share a [104 bpm clock](clock.mjs) for 32 bars. Standard six-string tuning throughout. The two guitars have independent picking and note lengths. They share the [Night Shift hand](../connected/hand.mjs). Of the 17 low E mutes, nine use recorded palm strokes and eight use damping on ringing recordings. The hands play 17 slides and use nine recorded vibrato takes. The contacts and slide friction are modelled.

I listened to the amplified guitars first. In the band mix the fourth statement felt predictable, the bass answer was hard to pick out and the highest G faded before the end of the phrase. I rewrote bars six and seven, left more room for the bass in bar 17 and put a compressor before the lead pedal. The opening, riff and return keep the same accent positions, with different picking strengths and timing.

The [amp prints](amps.mjs) use the RiffSmith Clean amp and speaker capture with the existing clean, edge and driven settings. The [mix](record.mjs) adds two filtered echoes and one measured room. Each phrase has a fixed mix level. The only change over 3 LU is the drop of 3.34 LU as the band gives way to one clean guitar. I kept that change after hearing the ending. The decoded 320 kbps MP3 measures −20.50 LUFS and −3.89 dBTP, with a −0.13 LU change in mono. Both channel correlations against the floating-point mix exceed .9999. Checked in mono and with restricted bandwidth. Physical phone playback and live performance remain untested.

## Reproduce locally

Use Node, FFmpeg on PATH or via FFMPEG, Playwright with Chrome, the existing verified SG palm and the prepared Sessions 06 kit. No new downloads. Run at the checkout root.

```sh
node --test dev/sound-lab/undertow/*.test.mjs
node dev/sound-lab/undertow/amps.mjs
node dev/sound-lab/undertow/record.mjs
```

The ignored directory `dev/sound-lab/out/06/undertow/` holds intermediate amp tracks, the 48 kHz 24-bit WAV, MP3 and session data. Reprint the amps after changing guitar events, instrument sources or processing. The mixer verifies the score and track digests. The [writing checks](writing.test.mjs) cover finger positions, rests, accents, octaves and the delayed last answer. The [drum checks](kit.test.mjs) cover the physical strokes, timing, variation and quiet passages. These checks cannot say whether a tune stays with someone.

**Recordings.** [Night Shift credits](../connected/README.md) cover the FreePats FSBS electric guitar, Guitar-TECHS P1, EG-IPT, RiffSmith and Dixon Studio Theatre. The bass is Karoryfer Samples Black And Blue Basses, fingered, CC0, as documented in [the local bank](../../../inst/bass-hd.json). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums provides the close drum microphones under CC BY 4.0. Both prints include credits and changes. No P3 material or timing in the score or audio.

**Next listening check.** Give the guitar a longer answer that crosses the bar line. Let the drums and bass hold back underneath it. Keep the opening recognizable after the harmony changes. Real extended-range palm strokes, neck-pickup dynamics and recorded hand releases still need separate evidence.
