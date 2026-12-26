# Patient tuner · K1 and K2

`codex/patient-tuner` from `one-neck` at `85aa612`. Open Tuner and start listening. An A at 110 Hz now goes from a quiet dial to **In tune.** A release clears the letter, needle, cents, tick, remembered peg and the value used to redraw the panel. A new A at +18 cents carries no tick. An E at 164.81 Hz now identifies the sixth string’s octave harmonic in Standard.

| Before · 110 Hz attack | Settled | After silence | Next A, +18 cents | Low E harmonic |
|---|---|---|---|---|
| [![Zero with a loosen instruction](astra-patient-tuner/before.png)](astra-patient-tuner/before.png) | [![A in tune](astra-patient-tuner/A.png)](astra-patient-tuner/A.png) | [![Quiet dial](astra-patient-tuner/release.png)](astra-patient-tuner/release.png) | [![A sharp with no tick](astra-patient-tuner/sharp.png)](astra-patient-tuner/sharp.png) | [![String 6 harmonic in tune at night](astra-patient-tuner/harmonic.png)](astra-patient-tuner/harmonic.png) |

## Choices

- In [listen.js](../../../render/face/listen.js) the existing 400 ms wait restarts on a new attack, a movement over four cents from the starting pitch or clarity below 0.8. A raw reading that would round to zero overrides a stale smoothed direction. The tuner still enters at ±3 cents and can stay in tune out to ±5.
- I chose a quiet dial until the pitch settles. In [bench.js](../../../render/face/bench.js) the tick belongs to one live string. I removed the accumulating ticks and next-string prompt. A single release now suffices, even if it arrives well before the old 1.6 s timeout. Comparing the pictures exposed a 45 px jump when the letter disappeared. An empty glyph now keeps the controls in place.
- An octave harmonic within ±35 cents can select the original peg. A nearby open pitch within a semitone takes priority. The error is measured from twice the open frequency, so its size and direction remain correct. The guess can be wrong for a badly detuned string. In Drop D, the sixth string’s octave and the fourth string’s open D sound the same. The open D wins unless explicitly overridden. No claims for higher harmonics.

## Joining it

Claude can take the two runtime files and the tests together. Stage already passes `heard` into the dial. The listener clears `ear.last` on release so a redraw stays quiet. No required caller edit. The detector, tracker, stroke listener, band and ink are unchanged. No action for other lanes.

A tap on a string still plays its reference. If Claude also wants that tap to select the target for the next pluck, the optional replacement for the `string` property of the bench adapter in `stage.js` is below. I tested manual selection through the existing `ear.at` API. I left this caller untouched and the optional interaction untested.

```js
string: i => { if (ear?.aim_ === 'tune') ear.at?.(i, Math.max(state.capo || 0, model.instrument(state).starts?.[i] || 0)); if (ringing != null) { ring(i); panel(); } else pluckOpen(i); },
```

## Checks

Run from the repository root. These are excerpts from Node v24.22.3, Playwright 1.62.1 and Chromium 156 on Linux. All the inputs were synthetic. The local server ran separately for the browser checks.

### Before the repair

```text
node dev/render/face/tools/more.cjs ears
9701955 checks, 0 failed

node --test --test-reporter=spec dev/render/face/tools/tuner.test.mjs
ℹ tests 7
ℹ suites 0
ℹ pass 1
ℹ fail 6

node dev/render/face/serve.mjs 41762
The page: http://127.0.0.1:41762/stage.html
Face alone: http://127.0.0.1:41762/
The new band plays the app’s own recordings: the sample library is not where I looked.

CHROME=/usr/bin/chromium PORT=41762 node dev/render/face/tools/tuner.cjs /workspace/scratch/tuner-before
attack ["Loosen past it, then climb back.","0","peg1",true,false]
AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
```

### After the repair

The new tests include six pitches and their doubles at both 44.1 and 48 kHz, from synthetic samples through detector, tracker and tuner. During the repair I added checks for a slow correction to zero, a weak frame, a pending manual target and the three- and 35-cent boundaries.

```text
node --test --test-reporter=spec dev/render/face/tools/tuner.test.mjs
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1176.767304

node dev/render/face/tools/bench.cjs
718 checked, 0 wrong

node dev/render/face/tools/more.cjs ears
9711068 checks, 0 failed

node dev/render/face/rhythm/strokes.test.mjs
eighths at 90                      100% heard, 0 extra, -3.7 ms late, ±0.9, worst 5.3
sixteenths at 90                   100% heard, 0 extra, -3.3 ms late, ±1.1, worst 6.9
sixteenths at 120                  100% heard, 0 extra, -3.0 ms late, ±1.2, worst 7.2
ghost strokes, sixteenths at 90    98% heard, 0 extra, -3.2 ms late, ±1.0, worst 6.1
with hiss and mains hum            100% heard, 0 extra, -2.5 ms late, ±0.9, worst 3.5
a dull, fingered sound             100% heard, 0 extra, -3.7 ms late, ±0.9, worst 5.3
44.1 kHz                           100% heard, 0 extra, -3.7 ms late, ±1.0, worst 5.7
```

The Stage test uses an oscillator on the worklet’s audio clock. This keeps a second software device from inserting gaps. Day at 1720 × 900 and night at 3440 × 1440 each printed the same seven lines. Each row gives the advice, displayed cents, current peg, live needle and tick. The test also checks the large letter, control position and page errors.

```text
CHROME=/usr/bin/chromium PORT=41762 node dev/render/face/tools/tuner.cjs /workspace/scratch/tuner-day
CHROME=/usr/bin/chromium PORT=41762 NIGHT=1 WIDE=1 node dev/render/face/tools/tuner.cjs /workspace/scratch/tuner-night
attack ["","","",false,false]
A ["In tune.","","peg1",true,true]
release ["","","",false,false]
redraw ["","","",false,false]
sharp ["Loosen past it, then climb back.","+18","peg1",true,false]
flat ["Tighten: it is low.","−18","peg1",true,false]
harmonic ["String 6 harmonic. In tune.","","peg0",true,true]
```

### Conflicts with previous checks

The old `more.cjs` sweep required the string name on the first frame and treated all nearby pitches as open strings. It now demands empty speech, no direction and no verdict on **every** frame before 400 ms. The sweep still tests the earlier open targets explicitly in conflicts and also checks automatic harmonic selection. At MIDI 57 and 52 the old exact sentences survive with an explicitly selected B or D. Automatic mode must identify A and E harmonics. The microphone check also verifies the G and high E harmonics and retains its original minimum coverage among the original pitches.

The unmodified synthetic microphone test failed on the base. Its waveform detunes both MIDI 40 and 45 by −6 cents, yet expected “in tune” for both. It now requires “a little flat, tighten” for each. The new test requires the exact in-tune sentences at zero cents at both sample rates. No tolerance was widened.

The repository’s Chrome launcher targets Windows. The first Linux launch attempt exited with `SIGABRT`. A temporary Playwright launcher supplied Chromium’s fake microphone flags from the existing test and the same CDP calls. For the baseline I used the original script and served the original `listen.js` from `85aa612`. The scratch launcher and files stay local. With the project’s normal launcher use `PORT=41762 node dev/render/face/tools/more.cjs mic`.

```text
BASELINE=1 PORT=41762 FACE_TMP=/workspace/scratch node -r /workspace/scratch/tuner-playwright.cjs /workspace/scratch/tuner-base.cjs mic
14 checks, 1 failed

PORT=41762 FACE_TMP=/workspace/scratch node -r /workspace/scratch/tuner-playwright.cjs dev/render/face/tools/more.cjs mic
through a made-up microphone: played 40 52 60 64 67 57 45 76 39 round and round, heard 40 52 60 64 67 57 45 76 39 40 52, at 0:0 2:2 4:1 5:0 5:3 3:2 1:0 5:12 null:null 0:0 2:2; cents off, middle 0.4; 309 messages; after stop: tracks ended, sound engine closed
stopping early, by signal and by unplugging, four refusals, and MIDI were tried
14 checks, 0 failed
```

### Planted faults

For each run a local script copied `listen.js` and the focused tests into an isolated directory, altered one rule and required a failed assertion. I removed the wait, ignored pitch movement, disabled the zero override, left the peg in memory, disabled harmonic detection and gave the octave precedence over an open note. The second column is the process exit code.

```text
node /workspace/scratch/tuner-mutants.cjs
no-wait 1 ℹ fail 4
moving 1 ℹ fail 1
stale-zero 1 ℹ fail 1
sticky 1 ℹ fail 2
octave 1 ℹ fail 4
wrong-tie 1 ℹ fail 1
```

## Remaining checks

I measured the signals and inspected the panel in muted Chromium with the flat renderer. I did **not** hear the audio. No private recording, real guitar, interface, room bleed, distortion, hardware latency or chair-distance check. The 400 ms wait may feel slow on a very short pluck. The broader suite still reports five spurious moments among 192 overlapping strikes. The separate ghost-stroke simulation still hears 98%. Neither detector changed. The next useful check is a real open A, a mute, a new pluck and a low E harmonic on the intended PC.

I read the shared handoff and lane requests, roadmap and naming guide, One neck, Rhythm, Pictures and the full audit before editing. This job closes the local Astra lane for this branch. No merge or deployment.
