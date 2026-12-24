# Jam on a wide PC display

**13 December update.** The [per-string timing comparison](sync.md) covers the implementation now in the app. The reference and offset measurements below describe the earlier renderer.

The [PC plan](../../project/ROADMAP.md#maximum-pc-fidelity) starts with a repeatable reference. This is the production renderer and band playing together, separate from the [porcelain studies](../../render/truth/set-1121/). Nothing under this folder ships in the app.

The [follow-up timing comparison](offset.md) uses a separate matched control on a newer build. It leaves this first report intact.

## Reference on 12 December

Chrome 158.0.8127.109, headless, RTX 4080 via D3D11, night theme, frozen page `b029ef1eb20b`. At 3440 × 1440, Interval’s automatic scaling gave a 1720 × 720 layout at 2×. Both High runs drew a 4956 × 903 neck texture. Standard drew 3304 × 602. The camera and board bounds agreed.

| Visual / sound | Before play p95 | Playing p95 | Worst gap | Gaps over 25 ms | A light delay | A♭ light delay |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| High / Studio | 18.1 ms | 18.1 ms | 140.9 ms | 3 | 55.3 ms | 47.6 ms |
| Standard / Studio | 18.0 ms | 18.1 ms | 53.2 ms | 2 | 68.9 ms | 47.0 ms |
| High / Standard | 18.1 ms | 18.1 ms | 88.1 ms | 2 | 60.9 ms | 47.5 ms |
| High / Studio repeat | 18.0 ms | 18.1 ms | 69.8 ms | 2 | 52.9 ms | 52.1 ms |

All four cases queued the same 426 events at 48 kHz with at least 107 ms of lead. Chrome reported zero underrun time. Studio’s recorded room was still set to the audition amount of 0.30 when the first events entered the queue. It had reached the song’s 0.35 by the first band stroke in every Studio case.

**The 16.7 ms target remains open.** The pre-play cadence alone exceeded that target, and changing one tier at a time left p95 unchanged. The worst gaps still need investigation. For the next pass, trace the two chord boundaries on a visible display. Compare the actual pluck offsets against the fixed 14 ms separation of [neck strikes](../../src/page/blocks/19-fw-script.js) and the [stroke grouping](../../../moments.js). The light notification p95 was at most 10.5 ms late, yet the first lifted third arrived 47–69 ms after the scheduled pluck.

## Repeat the comparison

From the checkout root, with installed Chrome and Playwright on the Node module path, run `node dev/performance/pc/jam.cjs`. It replaces [report.json](report.json) only after four valid runs. Run `node dev/performance/pc/jam.cjs --verify` to check the saved comparison without opening Chrome. That check also verifies that losing the amp connection or the room at the first stroke fails the comparison.

The runner snapshots the root HTML, styles and scripts once for the four cases. Other assets, including the sound banks, come from the local development server. Keep those unchanged throughout. Each case starts a fresh, muted Chrome context with service workers blocked, no device permissions and a disposable song. It opens Write, selects the third bar of C–F–F–C, auditions F and makes the chord minor. It returns to Play, prepares the instruments, samples 60 frame intervals before playback, plays C–F–Fm–C through the first loop boundary, and presses Stop.

The chart uses seed 21, 120 bpm, 4/4, rock drums, pick bass, strummed electric guitar and the British Crunch rig. Spontaneous variations and count-in are off. The room amount is 0.35. The script compares the frame, instrument, event kind, note, string and velocity for the first eight seconds of arranged and queued events. The output device remains the muted browser default. No audio is recorded.

## What the instruments measure

- The transport reports the AudioWorklet, sample rate, peak meter, effects, requested amplifier connection, model and room at the first queue and after the loop. Studio requires the full capture, HD electric and picked bass, and the recorded room. Standard requires the slim capture and internal room. A missing room, software GPU, simplified lighting or a changed camera invalidates the comparison.
- `pulseDelayMs` compares each band light notification to its stroke on the transport’s estimated output clock. `lightAfterNoteMs` follows the specific guitar pluck to the first card pass with the same pitch, visible bounds, positive intensity and lift. It includes the renderer’s intentional per-string delays. A submitted pass cannot measure when a photon reaches the eye or when a speaker reproduces the note.
- `frameMs` measures browser animation callbacks from the first queue through 250 ms past the loop. The 60 Hz miss estimate rounds each interval to the nearest number of refreshes. The actual screen refresh rate is unknown. The app’s own `meter` covers up to its last 300 submissions. Neither metric times GPU completion. `audioStats` is a delta of the browser’s periodically updated playback statistics, or null where unavailable.
- The 16.7 ms frame target and reported audio underruns are outcomes. A valid comparison can miss either goal. Background activity and the headless compositor can affect the result. Repeat on a physical display and listen on speakers and headphones before any quality decision. Export parity, input, longer sessions, lower-powered devices and the trial renderer need separate runs.
