# Sessions 08 · Can the band listen?

Play *The Listening Test* before reading the [research and answer key](FIELD.md). At 0:18 and 0:27 the same two questions get different answers. Which pair makes you want to keep playing? Which responds to the pianist more closely? Listening preference and perceived influence can diverge.

## Take a turn

| Tune | First guest entry | What to listen for |
| --- | --- | --- |
| Out of Frame · pop · 112 bpm | 0:19 | A, C and G over F. The minor iv and the C-sharp over A7 pull in different directions. |
| Late Checkout · neo-soul · 84 bpm | 0:26 | Electric piano answers the guitar. Listen for B falling to B-flat in the second chorus. |
| Parallax · progressive rock · 120 bpm | 0:17 | Count 3 + 2 + 2 eighths, then keep the same pulse in four. |

Each full performance includes written guitar calls and computed keyboard replies. The chart videos and backing MP3s leave out both parts during guest turns. All are prerecorded. The live app is unchanged.

## How the experiment works

- [Books](books.mjs), [band](band.mjs) and [kit](kit.mjs) supply the form, the pulse and the written parts. The [keyboard](director.mjs) sees note attacks and releases as separate messages. Feed messages in order through the current tick before calling `tick(bar, slot, nextBar)` each sixteenth. Input time is in quarter-note beats. The chart and next harmony are known. The caller's future playing is hidden.
- A held key blocks an answer. New input clears unsent notes. An attack already committed can still sound 2–33 ms after that decision, before any extra buffering. The keyboard searches chord tones for an answer with a related shape and a landing near the next harmony. On the return it combines the first phrase with the last interval and register of the current call. Memory holds that opening plus seven recent calls.
- The recordings use written reply windows. Compare `policy: 'gaps'` without prescribed turns, `mode: 'recent'` without opening recall and `mode: 'steady'` without replies. To resume, restore the same mode, the JSON snapshot and the unused input. Pass the next chart bar at a block boundary to preserve harmonic context.
- The [Jam adapter](jam.mjs) runs the real arranger in a disposable VM. A fifth-pass A7 to B7 edit changes selected bass pitches including the pickup. The adapter preserves original timing, touch and drums because a fresh full arrangement can reroll other parts. This is an isolated comparison.

## Listening key and limits

At 0:00 the piano releases A and gets three notes. At 0:04.5 it holds A and gets silence. At 0:09 it interrupts after the first attack. At 0:13.6 it ends on D and the answer lands on E. The pair at 0:18 swaps the two answers. At 0:27 the responses match their calls. The [test print](listen.mjs) uses the opening two bars of Jam's funk pocket at 106 bpm, with local kit and bass sounds and a 96 ms minimum bass duration. One order cannot establish a listener preference.

The [bench](bench.mjs) varies eight onset patterns, twelve transpositions and three styles. These are controlled variations on one three-note phrase. The keyboard yielded to all 288 holds, answered all 288 short calls and dropped all remaining notes after the first committed attack in all interruptions. A lower ending changed 288 answers. A major-to-minor ninth edit changed 268. This checks sensitivity. It cannot tell us whether an answer is interesting, whether a rest invites a reply or how two musicians adapt over a long session.

The [clock probe](clock-probe.mjs) uses synthetic inputs and muted Chrome marker signals. In two ordinary runs the first of four attacks arrived 169 frames late at 48 kHz. A separate 50 ms reserve hit four targets but added delay. With a forced 90 ms stall one attack was 4,009 frames late. Measure real input and output separately. Fix the existing [voice ownership issue](../../project/audit/mastering-dec13/ensemble.md) and prove scheduling under load before adopting this in Jam.

## Reproduce locally

From the checkout root with the existing local instrument banks, FFmpeg on PATH or in FFMPEG, Playwright resolvable by Node, Chrome, Python with Pillow, ReportLab, pypdf and Windows fonts. The rendering steps regenerate ignored files in `dev/sound-lab/out/08/`. Keep the [source credits](../tidal/credits.mjs) with each print. No new downloads, training, microphone or player data are needed.

```text
node --test "dev/sound-lab/dialogue/*.test.mjs"
node dev/sound-lab/dialogue/bench.mjs
node dev/sound-lab/dialogue/clock-probe.mjs
node dev/sound-lab/dialogue/clock-probe.mjs --reserve
node dev/sound-lab/dialogue/clock-probe.mjs --stall
node dev/sound-lab/dialogue/listen.mjs
node dev/sound-lab/dialogue/record.mjs pop
node dev/sound-lab/dialogue/record.mjs soul
node dev/sound-lab/dialogue/record.mjs prog
python dev/sound-lab/dialogue/guide.py.txt
python dev/sound-lab/dialogue/report.py.txt
```

The [field review](FIELD.md) links 20 sources and proposes a player study with steady accompaniment, matched playback and a responsive partner on unfamiliar material. No human study has been run.
