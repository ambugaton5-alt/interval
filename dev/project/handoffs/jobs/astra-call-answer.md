# Call and answer

## Doubts first

- A player can now answer with pitches the band session has never heard. The session remembers its guitar proposal. A later recall may therefore bring back a different melody. Keep explicit recalls with the session for now. The page estimates unsent attack spacing, checks actual harmony as the packets arrive and can change the remaining notes. [Exact requests for the band](../../../render/face/call-answer/BAND-REQUESTS.md#what-the-session-cannot-yet-hear-back) include remembering the sounding prefix and sending the intended timings early.
- Selected live takes passed. In a rejected electric piano run the listener missed the last C. The reply arrived 91 ms before the guitar stopped and a later attack was 3 ms late. Other attempts doubled or split input, added a pitch, failed recorder continuity or clipped the capture mix. The listener and the clock still need work. None of those recordings was repaired or substituted for a passing check.
- The human data covers single lines, guitar movements and aggregate observations of jazz pianists and horns. It does not identify an ideal response to a particular beginner or supply separate trained pianists and saxophonists for every genre. The choice of a clear link and distinct endings came from Owner. The weights, touch and balance are listening trials.

- The band still chooses spontaneous melodies and entrances for its lead guitar. The other musicians play the intended melody in range, with their own touch. The band can remember a different octave. The page has to pair a decision with guitar attacks in order, and sometimes a note arrives before its explanation. [The band requests](../../../render/face/call-answer/BAND-REQUESTS.md#let-the-chosen-musician-shape-the-idea) cover composition, identification, timing and a separate channel.
- The comparisons are selected passing takes. Different runs missed the last C of the rise or heard just C of the descent. One recording failed the continuity check and another overlapped the second input at the first snapshot. That happened under parallel load. Cause unknown. Keep the checks. Alto slurs join separately recorded notes. A real player may want different joins or more air. The amount of piano harmony, horn vibrato and extra level over heavy guitars remains a listening choice.

- In the latest pass the automatic partner brought back its own material 25 times and the guitarist’s once in a simulated long sit. Two alternating guitar inputs make this a narrow test. The page develops the guitarist’s ideas on **Another call**. The band still owns the spontaneous replies. [Requests with source lines and listening tests](../../../render/face/call-answer/BAND-REQUESTS.md) are ready for that lane.
- A fresh Chrome check failed on the descending answer even when it heard all six input notes correctly. A different run split a climb in two. The continuous take for listening had seven late backing attacks. Keep both strict register checks. The latest sound and phrasing choices are provisional.
- The continuous follow-up passed. The separate descending trade still fails the strict register check when the band repeats G E before landing on F. The original check remains in place. Push for review only.
- The more sensitive input can double a pick or let in room sound. The latest continuous take had seven late backing attacks at 76–83 ms. The page cannot repair notes already delivered late by the band.
- The first visit can take a while. One cold load of the full sample banks took 14 seconds on this cloud computer during parallel browser work. Stop works while the band comes in. Later visits reuse the same live client.
- A held note sometimes registered twice. The middle E in the hammer-on sometimes disappeared. The neck can suggest a playable place for a pitch. A microphone cannot tell which string you used.
- The separate neck listener keeps its stream private in [listen.js, lines 185–206](../../../render/face/listen.js#L185-L206). On entry from an already listening neck, the page first closes that listener and opens the chosen input for the trade. Within a trade, Listen and the band share one capture, with no second pitch detector on the page. End and Stop close it. Automatic stereo mixes both inputs at the worklet. A chosen channel uses a splitter. Use headphones to keep the band out of a room microphone.
- For modes outside the band's vocabulary, the call uses the ruler's notes and the backing uses the tonic triad, including diminished or augmented fifths. The band has to plan replies in a related supported key. A reply can step outside that mode.
- My provisional choice is to keep the opening rhythm easy to hear and let the ending change. I asked once. The live musician can also invert, continue, recall, contrast or leave the gap empty. The chooser belongs to the band.

## What ran

### Writing the answer for the player

The grand, electric piano and alto now decide between different pitches on the same accepted turn. Keep a note from the guitarist where the instrument and scale allow. Choose different chord destinations, except when the change leaves only one safe note. Another call can use these choices within one hand. A first demonstration, silent turn, single input pitch, held support and explicit recall remain unchanged. The musician's decision and the original session proposal are separate. [Musical choices, measurements, data licences and papers](../../../render/face/call-answer/musicians/PLAYING.md) cover the details. No shared hooks or band changes.

From the root I ran `node dev/render/face/call-answer/musicians/profile.mjs --check` and used the local server on 41761. With Chrome 159.0.8154.112, Playwright and the same pinned dry input directory as below, I ran the following in `dev/render/face/call-answer`. Each recording used a fresh directory outside Git.

```sh
node --test *.test.cjs *.test.mjs musicians/*.test.mjs
node musicians/catalogue.mjs
node walk.cjs
node sound-check.cjs
node conversation.cjs
node interruption.cjs
MUSICIAN=piano node players.cjs
MUSICIAN=sax node players.cjs
MUSICIAN=ep node players.cjs
MUSICIAN=piano SHUFFLE=1 node players.cjs
MUSICIAN=sax SHUFFLE=1 node players.cjs
```

- All 51 tests passed. Holding out each of six guitarists improved movement prediction in every fold, 0.191 bits per transition overall across 7,921 observations. The network is the existing read-only model. No training on player data.
- The first chart sweep exposed a sample rounding error on chord boundaries. A half-frame tolerance fixed it. A lower piano note left the ruler in 68 cases. Both keyboard voices now respect its notes, and captions use the ruler's spelling. The final synthetic sweep checked all 3,030 changes of symbol across 96 charts, three musicians each, with full and split delivery. All landed on chord tones. Piano and alto ended on different pitch classes in 3,028 cases. Twice A was the only shared note under a sustain. Across 1,188 scale answers in D, F♯ and B♭, turning the learned model on changed 192 lines. Both passes kept their melody in scale and ended on chord tones. The catalogue result measures constraints on a fixed input.
- The walk passed including refusal, return, unplugged playing, Find and Stop during load. One song reported nine late events. The switch check passed on the same band, including all amps and the Dorian B. The default guitarist traded with gaps of 646 and 597 ms. On interruption C played and D was withdrawn. Acknowledgement came 24 ms after the returning input. The new reply followed the input by 851 ms. No late notes on those two runs. The older separate guitar register check below remains open.
- The live check replays unmodified packets through the original player and checks the exact session pitches. It also checks the new melody against the musician's own decision and a second computation outside Chrome, the exact source pitch, landing, ruler, timing, rings, caption, microphone and absence of guitar doubling. Both shuffled controls failed. The shuffled piano heard G E C first instead of A B C. In the shuffled alto run the first snapshot had already entered the second input. A separate silent Chrome microphone with the alto selected showed zero pitches, decisions, deliveries, raised notes and partner output, with the band audible.

| Selected uncut Chrome take | First answer | Second answer | Gaps in ms | Late backing attacks | Late partner attacks |
| --- | --- | --- | --- | --- | --- |
| Grand | A B F | G B D | 637, 358 | 7 at 142–149 ms | 0 |
| Alto | C B A B | G B | 484, 653 | 7 at 40–47 ms | 0 |
| Electric | C B D | E D F | 386, 496 | none | 0 |

All three used Slide Lead and Hammer Lead in one D Dorian funk session per player. Measured from the last microphone sample over −60 dBFS to the first such sample at the player output. This includes the musical pause and excludes hardware. WAV sample data matched the capture after adding credits.

For the controlled comparison I also captured one microphone, backing and set of transport packets per style in Chrome. The old solo channel was silent. I replayed those packets with the app's musicians in a Chrome offline audio context over the same guitar and band. Swing used a ii–V–I at 108 bpm. Progressive metal used Dm6 at 120. The exact melody attack frames agreed across all players. The earlier piano and alto shared both melodies. The three new players reached different pitch classes on all four turns. The ten mixes measured −21.6 to −21.3 LUFS. The listening room played, switched, sought, jumped to either phrase and restarted at widths 390 and 1450 with no external requests. All 13 recordings, captures and the comparison page stay outside Git.

### Choosing a partner

**On the page** — Partner offers Guitarist, Pianist · grand, Pianist · electric and Alto saxophonist on songs and scales. Guitarist is the default. Amp stays with the guitar. The choice follows the player around this tab until reload. A switch keeps the same running band and one input. No new hooks in the shared files. The page and tests are in [call-answer](../../../render/face/call-answer/). Neither band tree changed.

**At the instrument** — A first call stays a plain melody. My provisional choice after asking about the phrasing was to let a pianist put one quieter finger below a sustained landing once the guitarist has played. Leave the bass clear. A chord change admits only a common tone underneath. The grand can join adjacent keys longer and spread the ending wider. The electric piano lifts earlier and favours closer notes. Both lift on a repeated key. Alto has one line in concert D♭3–A♭5, different takes at two strengths, a fresh tongue on repeats and accents, connected fingerings, a taper and a little late vibrato on a long destination. A short clipped pick can separate notes in any style. Denser riffs get shorter releases and a lift of 2.8 dB for pianos or 4 dB for alto. See the [grand notes](../../../sound-lab/grand/README.md), [saxophone preparation](../../../tools/make_sax.py.txt) and [Yamaha on tonguing and legato](https://hub.yamaha.com/keyboards/workstations/insider-tips-super-articulation-part-1-saxophone-voices/).

**In the band** — The page uses the existing Salamander, jRhodes3d and Weresax recordings. A worker prepares the selected bank in parts. The instrument plays the opening call and only the spontaneous attacks handed over by the transport. It uses the decision for the destination of a bend and leaves out an extra guitar string. The neck follows the sounding melody and checks the octave before marking shared notes. The player has a local room return through the band's output volume. The guitar solo channel needs an immediate gain cut as well as mute. An idle mute alone let the beginning of the first pick through. Rhythm keys and guitars continue playing.

**Checks** — From the checkout root I served the page with `node dev/render/face/serve.mjs 41761`. From `dev/render/face/call-answer` with Playwright, Chrome 159.0.8154.112, the dry inputs below and a separate recording directory outside Git per take, I ran

```sh
node --test *.test.cjs *.test.mjs musicians/*.test.mjs
node walk.cjs
node sound-check.cjs
node conversation.cjs
node interruption.cjs
MUSICIAN=piano node players.cjs
MUSICIAN=ep node players.cjs
MUSICIAN=sax node players.cjs
```

All 42 unit tests passed. The walk covered 96 charts, an unplugged call, refusal of microphone access, Stop while loading, navigation and return. One song run reported 13 late events. All four amps and four musicians passed on one band, with B in each D Dorian invitation. Layout and download checks at 3440 × 1440 and 1200 × 900 covered switching, stopping during a delayed sax download, restarting and returning to the song. The default guitarist traded twice with 651 and 602 ms gaps. On interruption only C of C D E F played. The worklet acknowledged the cut 23 ms after the returning guitar, 18 ms after detection. G E F entered 766 ms after the input ended. Neither guitar run had late attacks. The earlier separate strict register failure below remains open.

The microphone in Chrome took Slide Lead then Hammer Lead over the running funk band at 92 bpm. Each of these complete takes heard A B C then G E C, showed at most one raised note, left space and measured zero on the old lead guitar meter. Gaps run from the last microphone sample above −60 dBFS to the first above that threshold on the musician’s own output. They include the pause and exclude physical input and output latency.

| Player | First reply | Second reply | Gaps in ms | Late backing attacks | Late partner attacks |
| --- | --- | --- | --- | --- | --- |
| Grand | C D E F | A F | 530, 719 | 7 at 5–13 ms | 0 |
| Electric | B D E F | F D F | 313, 491 | 0 | 0 |
| Alto | C D E F | A F | 533, 652 | 7 at 4–11 ms | 0 |

Private checks also covered all 128 alto recordings, 63 style IDs across 32 pitches and three durations, and a planning sweep of 100,884 sustained piano endings in 96 charts. All 20,012 lower notes in that sweep belonged to both harmonies. For listening, two controlled renders kept all 18 melody pitches and onsets identical across players over a shared Chrome band recording per style. The six swing and prog mixes measured −20.9 to −20.8 LUFS. The three separate live WAVs matched the original Chrome capture sample for sample after adding credits. The switchable comparison played locally at phone and desktop widths. No recordings in the checkout.

### Musical development · six directions

**Carry an idea across turns.** [Reading and listening questions](../../../render/face/call-answer/TRADING.md#carry-an-idea-through-a-longer-exchange) led to a small experiment. Bring back the start the guitarist has played twice, with the way they finished the latest phrase. I chose that approach provisionally because a beginner can hear the familiar rhythm before the pitches diverge. The first request follows the current line. On another invitation an earlier figure can come back. The guitarist must have returned to it already. Compare the directions, intervals and spacing of its first three notes in beats. A pair stays a pair. Hold at most eight accepted phrases of six notes each in the page, and clear this memory on Stop, Listen off or You first. No automatic extra turn.

**How the guitar plays it.** The neck’s recorded strings carry relative accents, shorter attacks in heavy styles, a small approach into connected notes on the same string and delayed vibrato on long fretted endings. Lead changes the live partner’s amp. Song restores the original and is the default. Clean, Edge and Drive use relative trims of +6.36, 0 and −8.24 dB from one comparison. The existing fader still applies. The private listening examples separate touch from composition, then compare the same guitar through the three amps.

**Hear the scale or the change.** Requested calls over songs look up the chord at the ending. A note shared with the next chord can ring across the change. In scales the changed ending keeps the characteristic pitch. Checked the first calls of six scales in C, D, E, A and F♯. D Dorian gives D B D, D Phrygian D E♭ D and D minor pentatonic D F D. The tests also cover a chord change inside a bar and a loop boundary.

**Give the floor back.** Reconcile an interrupted reply against the audio worklet’s cancellation frame. Keep only the prefix that played. A previous run could lose the last note on the screen between animation frames. Two recent delivery tags cover the handover. On the interruption test, G E C arrived during C of a planned C D E F. One voice released and three notes went unsaid. Chrome acknowledged the cut 22 ms after the returning input and 18 ms after detection. These timings exclude the release tail. The neck kept C. The next answer, G E F, entered 738 ms after the input ended. No late notes.

**Read the exchange.** At 3440 × 1440 the rows use one pitch scale, with one raised position on the neck. The source sits above a requested variation until the next pick. A longer or shorter gap must pass the same timing check as a live reply to earn the words “earlier rhythm”. The display run showed Earlier A B C above Call A B G, with B picked out in D Dorian. No changes to the shared hooks in this pass.

**Listen and check.** From `dev/render/face/call-answer`, with the local server, Playwright, Chrome 159.0.8154.112 and pinned inputs as below, I ran

```sh
node --test *.test.cjs *.test.mjs
node walk.cjs
node sound-check.cjs
node conversation.cjs
node interruption.cjs
node development.cjs
node proof.cjs
SHUFFLE=1 node proof.cjs
nice -n 16 node hearing-lab.mjs
DETECTOR_DIR=/path/to/clean/traces node long-jam.mjs
```

The 28 local tests passed, including the 11,904 opening cases. The 96-chart walk passed, with 13 late events in the unplugged song. Sound changes passed during one uninterrupted session including the return to Song. The two-turn run gave gaps of 616 and 414 ms, seven backing attacks 70–77 ms late and no late lead. Each gap below runs from the last input sample above −60 dBFS to the first scheduled lead attack.

| Continuous take in Chrome | Accepted guitar | Automatic choice | Lead attacks | Gap |
| --- | --- | --- | --- | --- |
| First rise | A B C | Completion | C D F | 298 ms |
| First fall | G E C | Contrast | F B A B | 897 ms |
| Second rise | A B C | Stretched | D D F with D underneath | 332 ms |
| Second fall | G E C | Recall | F B A B | 360 ms |

The first attempt lost G in the fourth turn and doubled C. The downward ending check failed. The table is the next take, recorded continuously with the real dry inputs through Chrome’s fake microphone. Seven backing attacks were 75–82 ms late, none on lead. After the space I pressed Another call twice. D B A came first, then the wider A B from the earlier climb fell to G. A subsequent display check passed with gaps of 644, 641, 413 and 410 ms and seven late backing attacks of 6–13 ms. The final run with the stricter timing caption passed with gaps of 467, 586, 378 and 856 ms and no late attacks.

The separate recorded proof lost A, split B B C C into two decisions and failed the whole-line register check. Seven backing attacks were 108–115 ms late. In the separate run without recording, A B C got C D E F after 505 ms. G E C got G E F after 599 ms. No late events. G3 is seven semitones from the closing C3 and five from C4. The first-note proximity check failed. Both silent inputs left the lead meter at zero and the backing playing. Swapping the inputs failed on the reply itself. The checks are unchanged.

The [detector study](../../../render/face/call-answer/hearing-lab.md) ran 324 trials. At native level the sustained C retriggered at all twelve offsets, while two actual E picks came through as two in nine. The quiet floor of a dry input produced 24 attacks in twelve trials. Digital zero produced none. Collapsing all repeated pitches would lose genuine picks.

The optional `TAKES_DIR` must be a new directory outside Git. For the long run use two clean detector traces from the fake input check, each with the expected three pitches. I used an earlier clean pair. The same Transport simulated 20 minutes across seven passes with 202 decisions, 161 submitted lines, 17 distinct pitch lists and 41 rests. The 26 recalls drew from eleven memory items. The shortest, median and longest planned gaps from detector release were 280, 547 and 1,680 ms. No outstanding line was cut by a loop. The last four minutes had 6,056 backing attacks and zero lead attacks.

Private comparisons use the same backing within each group. The three 13-second studies of phrasing measured −21.4, −21.4 and −21.2 LUFS. The three 21-second offline amp studies measured −20.8, −20.8 and −20.7 LUFS. The live take stayed on one Chrome clock with a fixed fourfold gain on the direct guitar. No cuts or moved gaps. The local listening player passed play, switch, seek, restart and pause at 390 and 1450 pixels wide without network requests. No recordings, traces or listening player in Git.

### Follow-up · two turns with the same band

[Smith and Montgomery’s exchange and Prince’s listening experiments](../../../render/face/call-answer/TRADING.md#when-the-next-call-starts-with-your-idea) suggested trying the same rhythm going up and coming down. **Another call** now uses even a two-note gesture. It fits the last six picks into one hand, keeps the scale colour, and uses a short release to leave air inside the line. It favours the direction of each step over its size. Pressing again keeps that phrase available until a fresh one arrives. You first or restarting clears it. The spontaneous reply still comes from the live partner.

Only the requested call folds same-pitch reports less than 80 ms apart together. That can also fold a very fast deliberate repeated pick. The page still shows what the partner accepted. It matches accepted notes to picks in order from the end. A discarded pickup no longer shifts the remaining attack times. Gaps have to agree within 60 ms or 15% of the original spacing, whichever is larger, for the caption to call them the same rhythm. These thresholds are provisional.

Listen now sends the existing latency command when an input joins. Chrome reported 10 ms on the original microphone track and 40 ms for the context and output together. The worker received 50 ms. This is chart placement. It does not shorten the actual sound path. See the [track latency definition](https://www.w3.org/TR/mediacapture-streams/#def-constraint-latency) and the Web Audio definitions of [base](https://www.w3.org/TR/webaudio/#dom-audiocontext-baselatency) and [output latency](https://www.w3.org/TR/webaudio/#dom-audiocontext-outputlatency).

The earlier tests remain below. This pass used the same server, 3440 × 1440 flat page, Chrome 159.0.8154.112, pinned dry sources and cue. It added these checks from the Face folder.

```sh
node --test call-answer/*.test.cjs call-answer/*.test.mjs
node call-answer/walk.cjs
node call-answer/alignment.mjs
node call-answer/conversation.cjs
node call-answer/proof.cjs
SHUFFLE=1 node call-answer/proof.cjs
```

Set `CHROME`, `PORT` and `NAM_INPUTS` as for the original proof. An optional `TAKES_DIR` on either Chrome proof must name a new folder outside Git, with its parent already present. This test-only recorder uses the fake DI and the two actual outputs on one audio clock. It checks consecutive blocks and compares first and last DI samples above −60 dBFS with the independent probe. It adds the dry mono input at four times its amplitude to both band channels, checks for clipping and writes 48 kHz stereo PCM24. It keeps 100 ms before the downbeat, the rests, the stop and the tail. No recording control or upload exists on the page.

The first test of the recording helper gave the fixture and the saved take the same name. Exclusive creation caught it. The fixed proof uses separate temporary and output directories. There are no recordings in this branch.

**Detector experiment.** The new alignment script runs the real quick and careful listeners and their reconciliation, with the two pinned excerpts and silence. Each run removes one more 128-frame block of leading silence across their 320 ms cycle. The denominator is 120 offsets of the same recording for each row. These are repeated measurements of two phrases. They give no estimate of accuracy across different players.

| Sensitivity | A B C exactly | G E C exactly | Missing E | Doubled A | Silent attacks |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous 1 | 75 | 67 | 48 | 20 | 0 |
| Trial 2.5 | 85 | 106 | 5 | 1 | 0 |

No E doubled on that grid. A separate offset sweep on the microphone channel from Chrome did double E, rising from 5 to 26 of 120. In that sweep the entire descending phrase was right 51 then 91 times. As a cross-check, 21 additional excerpts of the same two DIs with 20 alignments each gave 160 then 220 exact sequences out of 420. Those pitches are approximate, selected using independent autocorrelation. I chose 2.5 for this page. The noise floor still applies. A room microphone may behave differently.

**Browser evidence.** All 18 local tests passed, including 11,904 calls in the hand tests and a worktree and symlink check for the recorder. The page walk passed the 96 charts, refusal, stops, returns, key and tempo checks and the unplugged space. The unplugged song walk reported 13 late events. Swapping the microphone files failed on the first complete reply G3 E3 F3 against the expected A3 B3 C4 before checking what the detector reported.

The first separate recordings gave 1,023 ms for A B B C to C D E F, then 629 ms for G E C to G E F. The second answer matched the first two pitches but failed the existing first-note test. G3 is closer to C4 than C3. The full-line register comparison passed. One late drum hit rounded to 0 ms on the first trade. On the second there were seven late backing attacks at 16–23 ms. Silence left the backing alone with no late events. No late lead. The test now collects failures across all three takes and still fails for any of them.

In the first continuous take Chrome reported A B C but the partner accepted only A B. That failed the new complete-phrase check. It answered A B after 184 ms. The next detection included a second E. G E F came in after 519 ms. No late events. I pressed Another call and got D B G. The new test records both the detector and the accepted line separately.

**Continuous retest passed.** The same band and microphone stayed on through both turns. The first answer became the next call on the neck. The partner accepted all six notes once, picked up the last C in the first reply and repeated the opening G E in the second. After the lead fell quiet the band played on. Only a press brought in D B G on the recorded strings. The capture independently detected that requested call on the neck’s output. Seven backing attacks arrived 76–83 ms late in the first part of the session, with no further late events by the second snapshot. No late lead.

[Final measurements](astra-call-answer/follow-up.json) show the two continuous turns, a fresh set of separate takes, the swap and the fixed alignment sweep. Gaps run from the last DI sample above −60 dBFS to the first scheduled lead frame. The small stages below are positions on the score and audio clocks. They do not measure how long the computer spent thinking.

| Take | Accepted | Reply | Gap | Late attacks |
| --- | --- | --- | ---: | --- |
| Continuous, first turn | A3 B3 C4 | C4 D4 F4 with D4 underneath | 399 ms | Seven backing |
| Continuous, second turn | G3 E3 C3 | G3 E3 F3 | 359 ms | No more |
| Separate rise | A3 B3 C4 | D4 C4 B3 | 675 ms | Seven backing, 21–29 ms |
| Separate fall | G3 E3 C3 | G3 E3 F3 | 590 ms | None |
| Separate silence | None | None | — | Seven backing, 22–30 ms |

In the fresh separate recordings the rise left 311 ms to the decision, 353 ms to its chosen entrance and 11 ms to the first played attack. For the fall those figures were 307, 272 and 11 ms. The lead meter first rose 677 and 591 ms after the DI ended. The fall again failed the strict opening-register test. All silence assertions passed, with final-second backing RMS 0.10429 and zero lead. The earlier and current checks still require the opening and the complete reply to fit.

A final run without the recording tap heard all six guitar notes. D E F followed the rise after 670 ms. E G B followed the fall after 629 ms. No late events. The second answer starts low enough, but its mean pitch lies closer to the other phrase by a third of a semitone. This failed the complete-reply test. The silence meters again showed band sound with no lead. No changes to either engine tree, either hook or the register criteria in this follow-up.

### First implementation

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

- At [both.mjs lines 41–49](../../../src/ensemble/both.mjs#L41-L49) and [59–60](../../../src/ensemble/both.mjs#L59-L60), please separate confirmation of a single pick from grouping pitches into a chord. In one trace two careful reports 40 ms apart were consumed by the same pick and the upper G became the whole lead. In others, the same A was reported twice 50–60 ms apart. Check descending slurs and deliberate repeated notes together. At [ear.mjs lines 21–29](../../../src/ensemble/ear.mjs#L21-L29) please expose the rejected pickup and reason by ID so a detected but unused C can be traced without guessing.
- Please record first batch arrival and scheduled frames separately at [transport.mjs line 75](../../../src/ensemble/transport.mjs#L75) and [dsp/stage.mjs line 163](../../../src/ensemble/dsp/stage.mjs#L163). The first tardy value measures lateness correctly. The fifth subtracts written ticks from audio frames, so the new results omit it. Compare [brain.mjs lines 27 and 54](../../../src/ensemble/live/brain.mjs#L27-L54) with first session planning and the spare amp work at [client.mjs lines 40 and 52–56](../../../src/ensemble/live/client.mjs#L40-L56). In the earlier silence take all seven events were late by the first meter before Listen opened. The cause is still open.
- At [client.mjs lines 56 and 77–78](../../../src/ensemble/live/client.mjs#L56-L78), please refresh the latency command on stream changes, allowing for the original track on split inputs. The page currently does this with the existing public command. At [partner.mjs lines 41–53](../../../src/ensemble/partner.mjs#L41-L53), compare the strict register target with a completion that repeats the opening pitches. This needs a musical decision. No page rewrite of delivered lead notes.


Please inspect occasional late backing pickups at [transport.mjs lines 8 and 32](../../../src/ensemble/transport.mjs#L32) with [live/brain.mjs line 27](../../../src/ensemble/live/brain.mjs#L27) and the late-event record at [dsp/stage.mjs line 163](../../../src/ensemble/dsp/stage.mjs#L163). Check repeated and missing quick attacks in [both.mjs lines 43–49 and 59–60](../../../src/ensemble/both.mjs#L43-L60) using the same DI files. These are observations and places to investigate. Neither band tree was edited.

## What nobody has seen or heard here

No human has judged the new melodies here. The real guitar performances reached a browser input. No one has tried these decisions through a physical rig, checked how the reply feels to play back from a chair or vetted the swing and metal choices by ear. The same-packet comparisons isolate the writing. Live decisions can differ. No merge or deployment.

No human comparison of these players in a room, through a physical guitar interface or against a live pianist or saxophonist. The matched studies cover swing and progressive metal and the microphone takes cover funk. The catalogue checks test playable events. Musical judgement across every style is still open.

No human preference yet on the new phrasing, amp balance or readability from a guitar chair. The matched examples isolate individual changes. They cannot predict the band’s next choice. The twenty minutes were simulated planning time. No one has played this build for that long here.

No human comparison of the input settings or the new call shapes on a guitar, room speakers, headphones or interface. No physical room-bleed test. No Windows, Studio microphone, physical two-channel input or traced GPU review. The captures use the real flat renderer. No merge, deployment or integration with the separate Plain words branch.
