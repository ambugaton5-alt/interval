# Other places · codex/other-places

## Safe hands · Job A · 25 December

**Claude can take this branch once.** [Merge f6cb68a](https://github.com/ambugaton5-alt/interval/commit/f6cb68ac1b543422af592e99535536a265d70c6f) joined `other-places` at `5c4267a` and `patient-tuner` at `3c281e5`. After the first push, [merge 09ad7a5](https://github.com/ambugaton5-alt/interval/commit/09ad7a57d9c96c2a9d10b52453d954a173da56f9) brought in the newer `one-neck` at `bf04732`. That base already contains the tuner and living ink. No separate merge of either is needed. The only runtime differences from that base are in [hands.js](../../../render/face/hands.js) and [listen.js](../../../render/face/listen.js). The [original tuner report](astra-patient-tuner.md) covers its earlier checks. The original Listen report follows below.

On the same E3, **Listen** offers three possible places on a standard guitar. **Tuner** waits for a steady note and recognises the low E’s octave harmonic. Switch back and Listen offers the three places again. [The new check](../../../render/face/tools/listen-hands.cjs#L52) drives one listener through all three states. It [computes the frets](../../../render/face/tools/listen-hands.cjs#L6) by subtracting each open pitch from the note.

- [Listen](../../../render/face/listen.js#L101) keeps a held note in place through a bend and takes a new hand position on the next attack. Only the likely place lights. [The hands](../../../render/face/hands.js#L21) draw the other unisons with double rings.
- [The conflict](../../../render/face/listen.js#L151) had two decisions in one line. A release clears the last note and peg. Silence before a pluck preserves a pending manual choice. A sudden pitch jump can count as a fresh attack only while tuning.
- [The tuner](../../../render/face/listen.js#L117) still recognises octave harmonics, waits 400 ms for a steady pitch and [clears the cached reading](../../../render/face/listen.js#L188) on release. [The dial](../../../render/face/bench.js#L77) loses the tick, letter and needle together. No new words, artwork or sound choices.

**Two kinds of press matter here.** [The tuner’s string buttons](../../../render/face/stage.js#L563) gained manual targeting in [9556633](https://github.com/ambugaton5-alt/interval/commit/9556633fc236e2fbb3d93979471de171f8b188c7). [The Stage test](../../../render/face/tools/tuner.cjs#L81) clicks D, waits out the [four-second reference](../../../render/face/stage.js#L511) and feeds E3 through the same synthetic microphone. Open D is MIDI 50. E3 is 52, two semitones or 200 cents above it. After release the next E3 again reads as the low E harmonic.

The [standalone neck](../../../render/face/ui.js#L111) forwards a fret press. [Stage](../../../render/face/stage.js#L592) still omits the [hands callback](../../../render/face/hands.js#L49), so tapping a fret there cannot directly tell the listener where the hand is. To wire that optional path, insert this property after `muted,` in `player = hands({ … })`. I left Stage as supplied and did not test that optional connection.

```js
aimed: (s, f) => ear?.at?.(s, f),
```

| Listen, day · 3440 × 1440 | Listen, left-handed by night · 1720 × 900 |
|---|---|
| [![C4 with four other places](astra-other-places/day-3440.webp)](astra-other-places/day-3440.webp) | [![Open high E and four alternatives](astra-other-places/left-night-1720.webp)](astra-other-places/left-night-1720.webp) |

| Release, day · 1720 × 900 | D chosen, day · 1720 × 900 | Low E harmonic, night · 3440 × 1440 |
|---|---|---|
| [![Quiet dial after release](astra-other-places/release.png)](astra-other-places/release.png) | [![E3 is 200 cents above D](astra-other-places/manual.png)](astra-other-places/manual.png) | [![Low E harmonic in tune](astra-other-places/harmonic.png)](astra-other-places/harmonic.png) |

### Proof before the fix

The new test failed on `5c4267a` with `the tuner spoke on the attack` and `'String 4, D.' !== ''`. Then I tried each whole side of the conflict in an isolated copy of the automatic merge, keeping the rest of the merge intact. Both copies failed.

| Fault planted in `hear` | Command on that copy | Result |
|---|---|---|
| Let a large bend trigger a new attack outside the tuner | `node tools/listen-hands.cjs --ear` | Exit 1, `a ringing note moved`, `74 !== 129` |
| Clear just the note on release and keep the peg | `node tools/tuner.test.mjs` | Exit 1, two failures, `0 !== 1` and `4 !== 1` |

On the updated Stage I intercepted only the browser response for [listen.js](../../../render/face/listen.js) and replaced `at(s, f) { sense.at(s, f); }` with `at(s, f) {}`. The seven previous dial readings still passed. `node dev/render/face/tools/tuner.cjs` exited 1 on the new click check with `manual ["String 6 harmonic. In tune.","","peg0",true,true]`. The selected D was lost.

### Checks on the merge

From the root, Node v24.22.3, Playwright 1.62.1 and muted Chromium 156 on Linux. Selected output follows. [The tuner unit tests](../../../render/face/tools/tuner.test.mjs) and [the ear sweep](../../../render/face/tools/more.cjs#L158) match `3c281e5` byte for byte. All earlier Listen and Tuner browser assertions remain. The Listen launcher now accepts the same `CHROME` path as the tuner test.

```text
$ node --test --test-reporter=spec dev/render/face/tools/tuner.test.mjs
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1404.579457

$ node dev/render/face/tools/bench.cjs
718 checked, 0 wrong

$ node dev/render/face/tools/more.cjs ears
96 notes at and under the lowest string of the 32 tunings: 0 lost or wrong
192 notes, each struck while the last still rings: 5 moments of a note nobody played
204 strings plucked once, then eight times in a second: 0 counted wrongly
playing along: 344160 notes on 32 tunings, up to 45 cents out, with and without a capo, none spoken of as a string; tuning: 30076 pitches up to 3.4 half steps out, 2541 of them too far from any string, 4218 pegs turned, 716 strings asked for; 24 s
open scales              344 of 344 lit where they were played
box in front             262 of 266 lit where they were played
box, nothing in front    179 of 266 lit where they were played; from the top note on, 168 of 180; with the first place pressed on the neck, 254 of 266
along one string         30 of 56 lit where they were played
chord in front           102 of 102 lit where they were played
chord, nothing in front  78 of 102 lit where they were played
2012 new notes, 0.059 ms each to place, 99 in 100 under 0.37
9711068 checks, 0 failed

$ node dev/render/face/rhythm/strokes.test.mjs
eighths at 90                      100% heard, 0 extra, -3.7 ms late, ±0.9, worst 5.3
sixteenths at 90                   100% heard, 0 extra, -3.3 ms late, ±1.1, worst 6.9
sixteenths at 120                  100% heard, 0 extra, -3.0 ms late, ±1.2, worst 7.2
ghost strokes, sixteenths at 90    98% heard, 0 extra, -3.2 ms late, ±1.0, worst 6.1
with hiss and mains hum            100% heard, 0 extra, -2.5 ms late, ±0.9, worst 3.5
a dull, fingered sound             100% heard, 0 extra, -3.7 ms late, ±0.9, worst 5.3
44.1 kHz                           100% heard, 0 extra, -3.7 ms late, ±1.0, worst 5.7
```

Start `node dev/render/face/serve.mjs 41762` in a separate terminal. These commands use empty browser profiles. The last four commands each printed the same nine rows, shown once. Each row gives advice, cents, peg, live needle and tick.

```text
$ export CHROME=/usr/bin/chromium PORT=41762
$ OUT=node_modules/.cache/other-places/latest
$ node dev/render/face/tools/listen-hands.cjs $OUT/places
32 tunings × 3 capo settings, 3886 playable pitches, 2959 with a choice
Held C stays on B1 through a change of view, a press and a bend. The next C takes D10.
E3 on one listener: playable places, quiet attack, low E harmonic, playable places again.
day-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
day-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.

$ node dev/render/face/tools/tuner.cjs $OUT/day-1720
$ NIGHT=1 node dev/render/face/tools/tuner.cjs $OUT/night-1720
$ WIDE=1 node dev/render/face/tools/tuner.cjs $OUT/day-3440
$ WIDE=1 NIGHT=1 node dev/render/face/tools/tuner.cjs $OUT/night-3440
attack ["","","",false,false]
A ["In tune.","","peg1",true,true]
release ["","","",false,false]
redraw ["","","",false,false]
sharp ["Loosen past it, then climb back.","+18","peg1",true,false]
flat ["Tighten: it is low.","−18","peg1",true,false]
harmonic ["String 6 harmonic. In tune.","","peg0",true,true]
manual ["String 4, D: a whole step sharp, loosen.","+200","peg2",true,false]
automatic ["String 6 harmonic. In tune.","","peg0",true,true]
```

### Microphone, MIDI and stopping

Run `PORT=41762 node dev/render/face/tools/more.cjs mic` with the repository’s [Windows launcher](../../../render/face/tools/chrome.cjs). On Linux I used the same test with a local Playwright launcher. The test makes its own signal and exercises microphone refusal, unplugging, stopping and MIDI. On merge `09ad7a5` it passed twice. The first run, alongside one other browser test, saw 297 messages with a median error of 0.5 cents. This second run was isolated.

```text
$ PORT=41762 CHROME=/usr/bin/chromium FACE_TMP=$PWD/node_modules/.cache/other-places node -r ./node_modules/.cache/other-places/pw.cjs dev/render/face/tools/more.cjs mic
through a made-up microphone: played 40 52 60 64 67 57 45 76 39 round and round, heard 40 52 60 64 67 57 45 76 39 40 52, at 0:0 2:2 4:1 5:0 5:3 3:2 1:0 5:12 null:null 0:0 2:2; cents off, middle 0.4; 319 messages; after stop: tracks ended, sound engine closed
stopping early, by signal and by unplugging, four refusals, and MIDI were tried
14 checks, 0 failed
```

<details>
<summary>Linux launcher used above · save as node_modules/.cache/other-places/pw.cjs</summary>

```js
const {chromium} = require('playwright')
const {resolve} = require('node:path')
const chrome = require(resolve('dev/render/face/tools/chrome.cjs'))
chrome.open = async (url,{w,h,args=[]}) => {
  const browser = await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio', '--autoplay-policy=no-user-gesture-required', ...args]})
  const page = await browser.newPage({viewport:{width:w,height:h}})
  const cdp = await page.context().newCDPSession(page)
  const log=[]
  cdp.on('Runtime.consoleAPICalled', ev=>log.push(ev.type+': '+ev.args.map(a=>a.value??a.description).join(' ')))
  cdp.on('Runtime.exceptionThrown', ev=>log.push(ev.exceptionDetails.exception?.description || ev.exceptionDetails.text))
  const send=(method, params)=>cdp.send(method, params)
  await send('Runtime.enable')
  await send('Page.enable')
  await page.goto(url.replace('127.0.0.1:41760','127.0.0.1:'+process.env.PORT))
  return {send,log,eval:async expression=>{
    const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true})
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text)
    return r.result.value
  },close:()=>browser.close()}
}
```

</details>

### Visual judgement

I prefer the single bold ring with double rings for the other places. At both sizes the two weights were distinct to me in day and night captures of the flat view. With D chosen, the needle sits beyond the +50 mark. The printed +200 tells me how far above D the note is. The tuner’s controls stayed put when the letter vanished. The checks in [tuner.cjs](../../../render/face/tools/tuner.cjs#L45) compare the button position in pixels.

### Limits

On the first merge, the 3440 night Listen run reported `the light moved`. A first 1720 day tuner run still had an empty dial at the +18 cent sample. Both tests passed unchanged on a full rerun of the affected command. Captures can lag the sampled frame under load. The first +18 screenshot already showed the correct reading.

Also on the first merge, the microphone test failed one of fourteen checks on each of four attempts while other browser tests ran. Three launches with the system Chromium binary substituted for the Windows path missed enough settled notes to fail the coverage check. The Playwright launch detected MIDI 39 twice. The identical Playwright command passed in isolation.

After taking `bf04732` the tuner’s day runs caught three more empty samples under load. At 1720 the manual D and −18 readings were blank on separate runs. At 3440 it was the harmonic. The first manual screenshot already showed the D and +200. The [ear sweep’s speed check](../../../render/face/tools/more.cjs#L215) also failed with a 99th percentile of 8.77 ms against a 1 ms limit when run at low priority (`nice -n 15`) alongside bulk browser tests. All other checks passed. Both day dial tests passed unchanged on rerun. The same full sweep at normal priority after the browsers closed passed with a 99th percentile of 0.37 ms. I haven’t established what caused the intermittent failures.

Synthetic measurements only. I did not hear the sound. Overlapping strikes still produced five brief false pitches. On one string the hand guessed the right place for 30 of 56 notes. No real instrument, input device, physical display, screen reader, traced neck or private song tested. No deployment or integration into one-neck or main. Claude to review before joining. No action for the other lanes.

---

## Earlier K3 report · before the tuner merge

In progress · Astra · K3. Reserved listen.js, hands.js and their tests in dev/render/face. Starting at 32a0b79 with living-ink f9af4c2 joined at 3406ea8.

### Finished

The ear was already finding every playable unison. The song page forwards just the lit place and supplies an empty list for the others. The lit place now carries its alternatives too. The old list remains available to the standalone neck. No edit to the stage or the tuner was needed.

Only one place lights. It gets a bold ring, and a name if it needs one. Fine double rings show the same pitch elsewhere, including open strings. They are smaller on blank frets so they clear the inlay dots. The caption and live region explain this once, the first time there is a choice after pressing Listen.

> The bold ring is my best guess. Double rings show the same pitch.

The hand still ranks places from the recent notes and the view. A press can guide the next attack without moving a held note. Small changes of pitch leave the choice alone. Repeated readings leave the ink in place. Release clears it. A change of instrument clears the old places. The tuner keeps its own open-string choice.

### Evidence

Read AGENTS.md, the shared handoff with `node dev/tools/handoff.mjs`, ONE-NECK, INK, SCENE and voices/VOICES. This job file holds the lane record within the requested paths.

Before the fix the new ear test failed with `a ringing note moved`, `74 !== 129`. The browser portion run separately on the old code found `[]` instead of `[20, 47, 74, 101]` behind C on B fret 1. The first visual pass found an unwanted fine circle inside the bold ring. I added a failing check for that outline and removed it.

From the repository root, start `node dev/render/face/serve.mjs 41762`. In a second shell, with PW pointing at Playwright and Chromium, I ran the following commands. The optional last argument saves the pictures locally.

```text
$ PORT=41762 node dev/render/face/tools/listen-hands.cjs /workspace/scratch/places
32 tunings × 3 capo settings, 3886 playable pitches, 2959 with a choice
Held C stays on B1 through a change of view, a press and a bend. The next C takes D10.
day-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-1720 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
day-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
night-3440 C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.
```

The pitch counts include repeated pitches across instruments and capo settings 0, 3 and 7. The expected frets come from each open pitch, the string start, capo and last fret. The browser clicked Listen and supplied decaying tones to the microphone input. It checked the handoff to the board, the caption, the live region, at least ten readings per note and a single update to the ink. It also fed the hands a tuner reading, low E and a pitch below the neck.

I planted these faults in temporary copies or intercepted browser responses. All six runs exited 1.

| Fault | Observed failure |
| --- | --- |
| Drop the supplied places | other places in ink |
| Use octave marks for unisons | other places in ink |
| Redraw on every reading | rewrote the same ink while the note rang, 10 !== 1 |
| Light every place | only the likely place should light, 5 !== 1 |
| Suppress the explanation | caption failed the likely or guess check |
| Forget a held note on a press | a ringing note moved, 74 !== 129 |

The existing ear suite also passed. Selected lines from its output follow.

```text
$ node dev/render/face/tools/more.cjs ears
96 notes at and under the lowest string of the 32 tunings: 0 lost or wrong
192 notes, each struck while the last still rings: 5 moments of a note nobody played
204 strings plucked once, then eight times in a second: 0 counted wrongly
playing along: 344160 notes on 32 tunings, up to 45 cents out, with and without a capo, none spoken of as a string; tuning: 28640 pitches up to 3.4 half steps out, 2640 of them too far from any string, 4218 pegs turned, 716 strings asked for; 15 s
open scales              344 of 344 lit where they were played
box in front             262 of 266 lit where they were played
box, nothing in front    179 of 266 lit where they were played; from the top note on, 168 of 180; with the first place pressed on the neck, 254 of 266
along one string         30 of 56 lit where they were played
chord in front           102 of 102 lit where they were played
chord, nothing in front  78 of 102 lit where they were played
9701955 checks, 0 failed
```

`node --check` on both modules and the test, and `git diff --check`, exited 0.

### Seen and still doubtful

I inspected the flat song page in Chromium, day and night at 1720 × 900 and 3440 × 1440. In Four Chords in G, C4 added a name on B fret 1, with alternatives on G5, D10, A15 and low E20. In the left-handed view the high open E was already labelled. Its other places were B5, G9, D14 and A19. The pictures stay outside the repository.

The light is an estimate. In particular the existing one-string trial got 30 of 56 likely places right. Overlapping sounds can still cause the detector to report a different note, as the five brief errors above show. Stability applies while the detector reports the same sustained note. A new pitch, attack or release can move the light. A tightly cropped view can put alternatives outside the visible frets. Listen leaves the view where the player set it.

No physical guitar, microphone, MIDI device, loudspeaker or screen reader was used. The browser input was synthetic. I checked the text sent to the live region. The traced graphics path, standalone neck, hosted copy and smaller displays were not visually checked. No deployment or integration into one-neck. The stage, spotlight and band lanes need no action.
