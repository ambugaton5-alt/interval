# Call and answer

## Doubts first

- The first visit can take a while. One cold load of the full sample banks took 14 seconds on this cloud computer during parallel browser work. Stop works while the band comes in. Later visits reuse the same live client.
- A held note sometimes registered twice. The middle E in the hammer-on sometimes disappeared. The neck can suggest a playable place for a pitch. A microphone cannot tell which string you used.
- The separate neck listener keeps its stream private in [listen.js, lines 185–206](../../../render/face/listen.js#L185-L206). On entry from an already listening neck, the page first closes that listener and opens the chosen input for the trade. Within a trade, Listen and the band share one capture, with no second pitch detector on the page. End and Stop close it. Automatic stereo mixes both inputs at the worklet. A chosen channel uses a splitter. Use headphones to keep the band out of a room microphone.
- For modes outside the band's vocabulary, the call uses the ruler's notes and the backing uses the tonic triad, including diminished or augmented fifths. The band has to plan replies in a related supported key. A reply can step outside that mode.
- My provisional choice is to keep the opening rhythm easy to hear and let the ending change. I asked once. The live musician can also invert, continue, recall, contrast or leave the gap empty. The chooser belongs to the band.

## What ran

Started at `origin/one-neck` 2317ba1. A search of Face found no existing call to the live client’s `listen()` or `mode()`. The existing written trades are still there. This page selects `short` on the live client. Studio's [desk has zero inputs](../../../ensemble/practice/studio-band.mjs#L9). The opening call uses Face’s recorded strings. The reply uses the band's own lead, voicing and memory. The page does not generate a substitute answer when the band rests.

[What musicians trade](../../../render/face/call-answer/TRADING.md) links Lewis Nash, David Williams, Forrest Wernick, the annotated professional trades and the earlier Interval work. The player can come in first or hear a call. The next requested call borrows spacing and direction from the last phrase. The call can grow longer when your phrase does. With Listen off, a call leaves room until Another call. With Listen on, one note at a time comes up on the neck. Shared pitches are ringed only after they sound in the same octave. A sentence comes from the chosen entry and its delivered notes.

### Three sketches on the running page

In the same Chrome performance the ruler opened on D Dorian, the call played D B D over Dm6, the dry guitar went A B C, and the answer began on C. Each picture is 3440 × 1440.

- [Across](astra-call-answer/across.jpg) reads like three turns in time. Finding both Cs takes a long look across the screen.
- [Stacked](astra-call-answer/stacked.jpg) keeps those Cs near the same hand position and leaves the timing gaps visible. I kept this one.
- [Shared notes](astra-call-answer/shared.jpg) makes that C immediate and loses the line that led to it.

The sketches still show the previous song title and an early colour error. The [finished page after a real take](astra-call-answer/played.jpg) reserves blue for home. A plus sign joins notes struck together.

### Guitar proof

Fresh Chrome for Testing profiles on Linux, 3440 × 1440, 48 kHz, D Dorian, Dm6 at 92 bpm. [The MIT dry inputs](https://github.com/tone-3000/nam-wasm/tree/2e5c6e23be653bddaf1b9241a19d7e602207670c/library/inputs) stay outside the checkout. [Fixtures](../../../render/face/call-answer/fixtures.cjs) verify the original files, cut contiguous excerpts from Slide Lead and Hammer Lead, fade the cuts and add silence. Chrome captures them as a microphone. The page and worklet use their normal path. No note injection.

**Cued run, Chrome 159.0.8154.112.** The input arrived 5,348 and 5,356 ms from the downbeat. Every active take used the original microphone stream. The climb came back as a fall. The answer to the second phrase stayed low and landed on the minor third. See the [Chrome results](astra-call-answer/chrome.json) for both runs.

| Dry phrase | Pitches heard | Lead that sounded | Mic end to lead | Detector release to lead | Lead meter by | Late events |
| --- | --- | --- | ---: | ---: | ---: | --- |
| A3 B3 C4 | A3 A3 B3 C4 | B3 B3 A3 F3 | 513 ms | 482 ms | 609 ms | None |
| G3 E3 C3 | G3 C3 | D3 F3 | 443 ms | 408 ms | 493 ms | None |
| Silence | None | None | — | — | — | Seven backing attacks |

On silence, the lead meter stayed at zero through 9.8 seconds. No heard pitches, decisions or replies. The last second of the backing measured 0.10064 RMS. The two drum hits were 15 and 17 ms late, the bass 12 ms, the first guitar 14, 12 and 9 ms and the second guitar 14 ms. No late lead notes.

The detector doubled the first A and missed the fast middle E in that run. In a previous pass that heard all six pitches once, A B C got D E F in the same rhythm after 623 ms and G E C got E G F after 604 ms. There were no late events there. The result is sensitive to placement. Before cueing both captures from the same band clock, three positive checks failed the stricter opening test. The low answer sometimes began on G3, even on a take that kept the player's exact G E opening. The check expects a start nearer C3 than C4. It remains in place. The runner also requires the endpoints and attack span, and accepts the known middle-note omission in the fast performance. These examples establish different responses to different input. They don't establish a typical delay or reliable transcription of fast legato.

The gap starts at the last captured sample above −60 dBFS. It ends at the first scheduled reply frame. A passive microphone tap, the worklet clock and an independent lead meter place these on the same audio timeline. Meter updates are 128 ms apart. The speaker and interface round trip is unmeasured. A late note means the instrument received an event after its scheduled frame. It is separate from the musical gap.

The test compares each complete reply’s register to the two independently marked phrases, then checks its opening against the two last Cs an octave apart. It also checks the landing chord, pitch and attack evidence, displayed notes and rings, the explanation, the single raised note, sound on the lead channel, the same captured stream and track shutdown. The microphone and the band were observed on existing audio nodes.

**Swapped microphones, same two cues.** Chrome fed the low phrase to the test expecting the high one. The [quick G E C](astra-call-answer/down.jpg) got G E F. The first gap in that reply was 77 ms. The [climbing A B C](astra-call-answer/up.jpg) got A B A F, its first gap 240 ms. In both, the band kept the first two pitches and found its own way to F. It followed what went into the microphone. The fixed expectations failed on `reply 55,52,53 misses the register of 57,59,60` before checking input labels, lengths or captions. No late events in the cued swap.

I tried a stereo adapter that created a second MediaStream. The stream-identity check failed. Automatic mono now happens directly at the live worklet input. I kept the original check. One earlier swap failed on the input length alone when the first reply started on G3. I added the whole-reply comparison before the input assertions. Before adding the clock cue, swapping just the two microphone files then exited 1 on `reply 53,50,53 misses the register of 57,59,60`. Silence still had zero lead. That negative run had seven late backing attacks, 49–56 ms, across the drums, bass and two guitars. No late lead. Earlier runs also had occasional late backing attacks, including seven 11–18 ms late with the silent input.

### Small hooks

- [stage.js](../../../render/face/stage.js) imports the page. The trade uses the existing top and bottom bars, tempo and volume controls. Words adds one press beside Play. The dial and strip take the page controls. The exercise entry and exit keep the song or idea and the way back. Find, Practice, idea actions and the old hash open it. Listen dispatches to the trade while it owns the neck. Escape returns and unrelated sheets stay closed. See lines 1, 79, 126–146, 235, 314–330, 368, 550, 678, 724, 870–873 and 1020–1022.
- [ensemble.js, lines 90–97](../../../render/face/ensemble.js#L90-L97) provides a reusable live client on the page clock, separate from Studio. All remaining implementation and tests are in [call-answer](../../../render/face/call-answer/).

### Checks to repeat

From the checkout root, with Playwright available, set `CHROME` to the Chrome executable, `PORT=41761` and `NAM_INPUTS` to the pinned library's inputs directory. Run the server in another terminal. Older runners that select Playwright through PW or PLAYWRIGHT used a local launcher to point at that Chrome binary.

```sh
node dev/render/face/serve.mjs 41761
cd dev/render/face
node --test call-answer/music.test.cjs call-answer/reasons.test.mjs
node call-answer/walk.cjs
node call-answer/proof.cjs
SHUFFLE=1 node call-answer/proof.cjs
node tools/addresses.cjs
node tools/find.cjs
node tools/listen-hands.cjs --ear
node tools/play-it.cjs
node tools/first-actions.cjs
```

- The 12 music and explanation tests include 11,904 openings and longer follow-ups across 31 scales and modes, three keys, 32 tunings and two capo settings. A longer Phrygian dominant call once spanned five frets. The fixed reach fits four.
- The browser walk parsed all 96 song charts, played the default song, checked one raised note and an unplugged rest, changed tempo and volume, denied the microphone, opened D Dorian from the ruler, requested another call, returned, stopped while loading a scale, and entered from Find and Practice. The first walk drove the top Play tab by mistake. It now presses the transport's Stop. A separate unplugged walkthrough of Four Chords in G logged 13 late backing events. That walk recorded the total only. The full timing probes above record each event.
- The address inventory passed 789 checks. Its old static table still describes this address as falling back to Practice. The real hash test opens Call and answer directly. Find passed 2,243 queries including 156 leading results. The original ear checked 3,886 pitches. Play it passed. The first-actions walk played and stopped 83 pictures and caught its planted hidden example.

### Requests for the band lane

Please inspect occasional late backing pickups at [transport.mjs lines 8 and 32](../../../src/ensemble/transport.mjs#L32) with [live/brain.mjs line 27](../../../src/ensemble/live/brain.mjs#L27) and the late-event record at [dsp/stage.mjs line 163](../../../src/ensemble/dsp/stage.mjs#L163). Check repeated and missing quick attacks in [both.mjs lines 43–49 and 59–60](../../../src/ensemble/both.mjs#L43-L60) using the same DI files. These are observations and places to investigate. Neither band tree was edited.

## What nobody has seen or heard here

No human listening comparison on the player's guitar, room speakers, headphones or interface. No Windows, Studio microphone, physical two-channel input or traced GPU review. The captures use the real flat renderer. No merge, deployment or integration with the separate Plain words branch.
