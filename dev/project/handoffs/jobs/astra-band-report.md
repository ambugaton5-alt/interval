# A line through the band

Astra · 26 December 2026 · `codex/band-leap` from `claude/band-brain` at `d3596ed`

## The bet before reading the band handoff

1. The chords move, but the hand often gives every repetition the same weight.
2. One line through the parts could give those strokes a destination.
3. Find it among the notes the players have already chosen.
4. Prefer close steps that lead into a note the new chord really holds.
5. Bring the line forward and leave the strokes in place.
6. A solo or the guitarist at the desk can have the foreground.
7. Any meter or style supplies its own opportunities.
8. Try Dm7 to G7 in six styles, looking for the B of D Dorian.
9. Kill the bet if fewer than five have a move within a fourth, or the mix loses it.
10. Try one stroke through the stage before changing the app.

## What broke

With the existing drummers, seed 4 at 112 bpm, two rounds of those chords, the first six bossa guitar chords all started at velocity .62 after rounding. The first note of each of eight reggae guitar strokes in two bars rounded to .78. Each of the first seven muted single notes in the metal guitar part rounded to .57 and 107 ms. The bass already had substantial variation. The question was who to follow.

I looked for an existing note above MIDI 47 leading to B in the same part, excluding ghost and dead strokes. Swing offered A to B, bossa, funk, city pop and reggae offered C to B. Metal had F to B, a tritone. I tried hitting that one B 1.55 times as hard up to the velocity ceiling and its chord mates at .68 times their usual strength. I measured the change at the first four harmonics of B in both channels through the mix, weighted by inverse harmonic number, over the attack and up to 417 ms of sustain.

| Swing | Bossa | Funk | City pop | Reggae |
|---|---|---|---|---|
| +4.28 dB | +6.08 dB | +1.94 dB | −0.75 dB | +1.10 dB |

That failed even as a way of getting the note through. In city pop the keys were already holding two Bs when the guitar struck the same upper B. I then favored an existing longer gesture and had the surrounding voices ease up and release sooner. That brought out the lower B on keys in city pop, but the contrast against the other pitches fell 2.97 dB in reggae. Three people were playing B4 together and I had told two of them to back off.

I tried again with one change. Let every player who strikes that B in that octave at that tick carry it. I measured the same passage with and without that intervention.

| Style | Change at B | Change relative to other nearby notes |
|---|---:|---:|
| Reggae | +1.91 dB | +1.63 dB |
| City pop | +1.83 dB | +5.26 dB |
| Funk | +3.82 dB | +7.46 dB |
| Bossa | +3.24 dB | +6.47 dB |
| Swing | +3.82 dB | +6.78 dB |
| Country, added for this check | +2.12 dB | +5.48 dB |

For that second column of changes I subtracted the level of the mean power at the other pitches sounding less than an octave away, using the same window. This crude check can count overlapping harmonics and the drums. It showed that the band could get a note through the amps. These were one-stroke experiments, with stronger changes than the live version. They say nothing about musical preference.

## What plays

Start `node dev/render/face/serve.mjs 41760` and open `http://127.0.0.1:41760/stage.html?band=line`. Use Play over a scale. Omit the query to go back. For a single document set `taste: { line: true }`. The choice defaults to off.

`dev/src/ensemble/line/play.mjs` reads the same one or two bars the writers have ready. Each possible next note remembers its best route in. Stepwise movement in the same hand is cheap. Leaps, long gaps and immediate backtracking cost something, and it can leave space. A third, seventh or note that distinguishes the mode earns weight on arrival only if the chord contains it. It follows anticipated chord grips including the exception at the loop seam. A written solo or hook takes precedence over this search.

The players gather weight toward one destination and ease off after it. Unisons at the same written instant share it. Nearby fingers play lighter and can release up to 34% earlier. Bass and drums mark the destination. A partner's answer takes the space, and a confirmed note from the ear has first call. This changes future strokes only. Exact styles, exact renders and paired lessons bypass it. No style name or chart is in the performer.

Shared hooks under `dev/src/ensemble` are the switch in `choices.mjs`, the last step of `Performer.note` in `feel.mjs`, sorting all tracks before the first event and passing the live ear and partner from `session.mjs`, the URL, edit and startup handling in `live/client.mjs`, the optional backing window passed through `transport.mjs`, and the order of work on a live key change in `live/brain.mjs`. The only event fields it writes are velocity and duration. The same sample libraries and rigs can choose different layers in response. No audio thread, style definition, voicing, bass rig, Face file, corpus or root build changed.

## What ran

The source branch was readable. I found neither private book in this checkout or the connected files. I couldn't fetch the external collections of protected music or run the book builder that downloads them. I told Owner before proceeding. These runs use the shipped band without those books, the included drum grooves, the app's small recordings and its amp captures. The tests in `dev/tests/people.mjs` and `dev/tests/leads.mjs` use the existing synthetic books to exercise the learned paths. They check compatibility only. No studio library, Windows audio driver, physical microphone or guitar was available. The ear check feeds attack, uncertain pitch, confirmed pitch and release through `Session.listen`.

I compared the serialized tracks and performed events with a snapshot from before the changes. The default matched in all 63 styles for a 32-second D Dorian loop, seed 4. In `node dev/ensemble/line/wide.mjs`, I changed key up a fourth halfway through bar four on a virtual 48 kHz clock. Each case went twelve bars, twice, with and without the switch. All ten landed on the bar-five frame and preserved all 6,484 attacks, including their pitches, strings and performed onset frames. The least notice was 103 ms on that clock. The 493 events in the exact chiptune control were identical. That clock checks when notes are due. To check the actual speed of the computer I also ran the browser tests below.

| Case | Attacks | Changed strength |
|---|---:|---:|
| Funk | 884 | 463 |
| Swing | 327 | 180 |
| Reggae | 945 | 719 |
| Bossa | 394 | 229 |
| Country | 673 | 495 |
| Metal | 705 | 480 |
| Jazz metal, the existing djent and swing blend | 691 | 494 |
| Prog in 7/8 | 608 | 466 |
| Easy city pop | 847 | 486 |
| Neo-soul on a fresh five-bar chart | 410 | 211 |

The last chart was held out when writing the performer. E♭ Mixolydian, seed 31, `| Eb7 | Fm7 Abmaj7 | Cm7 | Bbm7 Dbmaj7 | Eb7 |`. The comparison builds each key separately from the live transport's inputs. I first compared against exporting the edited song and found a pre-existing difference even with the switch off. In funk, seed 17, at bar ten the live pass had one second-guitar attack where the exported version had two keyboard attacks. Export can keep earlier decisions after an edit.

The browser caught two things the virtual clock missed. A page edit sent back `taste: null` and dropped the choice. Also, on a cold start the audio clock could race ahead after warming the amps. I saw ten late events even in the control. My first fix was to wait before Play for a 40 ms interval in which audio and wall time agree within 16 ms, with a roughly half-second limit. The worklet never waits. Three fresh Chromium runs through the page's actual key picker then changed D Dorian funk to A Dorian on the predicted next bar, with output on both sides, the displayed chord matching the sounding chord and zero late events.

I then added `--audio` to the wide run, using Playwright on the same local server with no other tests running. It opens the app in Chromium, loads each loop into the real Band client and requests a fourth as soon as the first bar has signal. That was harder. On the first run, funk still had four late events and jazz metal had one and changed a bar too late. The worker was finishing the entire three-minute score before scheduling the edit. I moved scheduling ahead of that work for same-style key changes with unchanged instruments and no tune, solo, paired lesson or chain of chord edits. I also changed the start check to require two settled intervals and agreement between the worker and audio clocks within 25 ms. Both changes are gated by the choice.

On the next run all ten changes were on time, but six events around the bossa change were late. I moved preparation of the opening unit into the non-listening session setup. Another run still had late events in bossa and jazz metal. I then gave the browser 350 ms to queue backing events with the switch on. Listening keeps its normal 150 ms window, including when turned on mid-song. An event already sent stays sent. The virtual test above still uses the original 150 ms for both versions.

In the final `node dev/ensemble/line/wide.mjs --audio` pass all ten cases had signal in both bars. All ten changes landed at the independently predicted next-bar frame with no late events or page errors. I also reran the actual key picker from a fresh page. It changed at frame 636497, as expected, with zero late events. This is a short check on this computer. It cannot guarantee an uninterrupted set or rule out audible glitches between samples of the meter.

## Checks and setup

I used Node 24, `IV_SOUNDS=none`, `IV_AMPS=full` for the blind renders, `IV_STUDIO=0` and external directories for `IV_MADE`, `INTERVAL_SOUNDS` and the decoded samples. The Playwright browser executable was missing. I used the installed Chromium via `PW`. The initial npm cache was unwritable. With an external writable cache `dev/tests/corpus_preservation.mjs` passed 5/5 and `dev/corpus/cli.mjs build --dry-run` passed all 162 staged files with three existing warnings.

- The first combined Node run overlapped the audio renders. It passed 118/119. The soloist's longest wait was 193 ms against 150 ms allowed. The soloist passed 7/7 alone. The final run of `node --test dev/tests/ensemble.mjs dev/tests/modes.mjs dev/tests/soloist.mjs dev/tests/people.mjs dev/tests/leads.mjs dev/tests/line.mjs` passed all 121 tests. I repeated the 63-style default comparison on the final code and all matched.
- Before the last timing adjustments, the required Playwright suites ran separately with the default choices. `dev/render/face/tools/over.cjs` passed all 91,174 checks and `dev/render/face/tools/scale.cjs` passed all 4,068. The final switch-on checks are above.

## Where this can cost something

- On the original 112 bpm probe, the live reader finds C4, E4, C4, B3, E4 on bossa guitar. On funk keys it repeats C4 to B3 identically over the next two bars. On metal's second guitar it accepts F4 to B3, the very tritone the first experiment rejected. It cannot supply a missing step.
- A held chord can get thinner, especially when another hand shares its register. The plan sees parts even if you mute them at the desk. It may yield to a silent player. The start check costs at least two 40 ms intervals before Play. The longer backing window also moves the cutoff for edits earlier. Ask in the last fraction of a second and a change can wait another bar.
- The writing, amp models, sample supply and solo ideas are unchanged. The reader has at most two bars of context, and timing and articulation remain whatever the players wrote. It can shape a solo or step aside for a note the ear has confirmed. It cannot develop a theme over a whole chorus or change events already sent to the stage.

## What Owner heard in the first trial

Owner chose A in funk and B in bossa. Both had the new phrasing on. In symphonic prog A was off and B was on. Owner rejected both arrangements. Three randomized comparisons stay outside the repository. Both sides use the same chart, seed, sound sources and mix settings with only `line` changed, rendered through `dev/ensemble/blind.mjs` at a target of −16 LUFS. The longest pair is 37.392 seconds including both tails. Decoded MP3 integrated loudness differs by at most 0.01 LU within a pair. None of the three backing styles calls for the private band by default. The trading solo uses the shipped Fluent player.

| Pair | Music | Question |
|---|---|---|
| 1 | Funk, D Dorian | Which groove would you rather play over? |
| 2 | Bossa nova, A minor | Which band makes it easier to settle into the beat? |
| 3 | Symphonic prog, E Dorian, 7/8 | Which take makes you want to trade phrases? |

## Second trial · writing from the chart alone

Owner asked to work exclusively on things that do not depend on the libraries. Keep the heard version available at `?band=line` and leave the default alone. For the new experiment use `stage.html?band=exchange` on the source server above. Choose a practice loop, then let the soloist trade fours or play through. For one song use `taste: { line: 'exchange' }` and `soloist: 'trade'` or `'whole'`. Leave the soloist off for backing alone.

The earlier pairs tested the performer. Nobody has judged this writer by ear. It skips the learned band and soloist, Fluent and recorded drum grooves. It writes in the live worker, using the app's existing written parts, chart and current session. Listening still uses the app's ear. Its normal audio output still needs the existing instruments. No timbres or rigs changed.

### The failure and the bet

In the rejected 7/8, bass and guitar hit together on all 56 eighths in the opening eight bars. Keys and second guitar also hit together on the downbeats. Phrasing cannot give those players different jobs.

I first tried looking for parts to remove. Only five of twelve opening bars in the same E Dorian exercise had two pitched hands with identical attack times, even counting a single downbeat. In djent the two moving parts shared seven of nine pitch classes at those attacks. That was a riff double worth keeping. Dropped general removal.

Instead let the players pass around a figure they already play. One hand can lead, another can answer after it, and the soloist can develop the figure or pick up the guitarist's own rhythm. Count each hand once per attack, give kick and snare a vote, and use the meter groups on the chart. Do not assume sixteenths or a particular backbeat. No new style rules.

- Split a run only when two moving hands cover exactly the same times with different pitches. Keep group starts, the bass with the kick, chord changes and distinct tones. Protect doubles, locks, tied grips and anticipations. In the 7/8 example bass now plays 46 and guitar 40 attacks. They share 30. All 56 eighths are still present.
- A chord player can answer in the last group, using pitches and fingerings from its own grip. The lead gives it that space. This can also happen with the soloist off. Some charts offer no suitable hand.
- Find a playable line through the figure, considering the voices already ringing. Insist on the scale and anchor the opening, group accents, longer notes and endings to the chord. Rest over changes with no common pitch. Look ahead for a short move into a guide tone or the note that marks the mode. The first 7/8 turn ends D5 to C♯5 over Bm7 to A7, the natural sixth of E Dorian.
- Remember the contour across turns. A completed player phrase can supply the accents, short and long strokes, timing and direction for the next turn. Refit pitches to the new chords. Confirmed playing and a live partner reply have priority over unsent answers. Borrowed notes stay in the session.

The first draft produced exactly 24 lead attacks in twelve bars of every test. The tempo, available attacks, requested space and easy setting now affect the length of the development. Another draft jumped B3 to D5 at a bar line in reggae. The first repair made 53 of 54 adjacent bar transitions stepwise in nine short examples. Letting a breath release the pull of the next chord left 36 steps, three repeated notes, twelve moves of three to five semitones and three larger jumps. These are debugging observations.

### What ran

`node --test dev/tests/line.mjs dev/tests/exchange.mjs dev/tests/exchange-brain.mjs` passed 16/16. The client and worker test uses an in-process bridge, a simulated audio clock and stubbed audio assets. No fetch was attempted. In a separate session test, pick attacks, pitches and releases fed into the ear before the player's four bars produced a response in bar 9 with the same spacing, direction and middle accent. It had first consumed that idea silently in bar 5.

`node dev/ensemble/line/check-exchange.mjs` used a virtual 48 kHz clock. In each case the request came halfway through bar 2. The next bar changed key up a fourth while the soloist kept playing. Bars 5 through 8 had no written lead and it returned in bar 9. The first comparison shared the live inputs and missed an edit bug. The exported score remembered the old arrangement but the live one could start over. Both paths now retain the same starting parts. The final test independently reopens the documents for export and checks attack frame, written time, part, drum lane, pitch, string, duration, velocity, legato and articulation.

| Twelve bars | Attacks | Lead attacks |
|---|---:|---:|
| Funk | 941 | 31 |
| Swing | 340 | 20 |
| Bossa | 415 | 20 |
| Reggae | 973 | 32 |
| Country | 746 | 32 |
| Metal | 731 | 26 |
| Jazz–metal blend | 715 | 30 |
| Symphonic prog in 7/8 | 376 | 20 |
| Easy city pop | 859 | 12 |
| New B♭ Lydian chart in neo-soul with split chords | 404 | 20 |

All 6,500 attacks matched. An initial estimate that charged startup to the first deadline went 2.6 ms over in swing. The worker actually reads the clock again after preparation. Using that start, the worker's 350 ms backing window and carrying writer overruns forward left at least 137 ms estimated notice here. This excludes the audio engine, operating system scheduling and hardware.

On a D Dorian practice loop across 63 styles, both the default and `line: true` matched the tracks and events from `e0b8bc7` exactly, 51,950 events per setting. With exchange on, the 62 eligible styles produced 1,744 lead strokes and 174 chord answers. I checked lead frets, scale membership, turn boundaries and duration. Exact chiptune stayed out.

The first trial's full suites and Chromium checks above used music assets. I left them out of this round under Owner's narrower scope. A test wildcard also ran an unrelated factory preset test that reads the local catalogue. Its results are excluded. The final commands name the files explicitly. No new blind pairs. A 12-bar MIDI export of the same 7/8 exercise stays outside the repository.

### Integration and remaining risks

`dev/src/ensemble/line/exchange.mjs` contains the writer and the shared solo windows. The hooks are `choices.mjs` for the extra value of the existing off switch, `song.mjs` for inputs and edit history, `ensemble.mjs` after each two-bar unit, `session.mjs` for yielding, `transport.mjs` for streaming the solo and `live/client.mjs` and `live/brain.mjs` for startup and live rekeying. No audio-thread work.

The written grooves give up the recorded drummer's timing. A repeated four-bar shape can still be obvious, especially on a two-chord loop. Short answers can make sustained harmony thinner. Metal and djent can get the new solo while almost all their backing stays the same. A chord edit can reshape the continuing phrase outside that bar. Once the worker has sent a note it cannot yield that attack. No microphone or hardware listening test in this round. The first two choices support the earlier phrasing in those two clips only. The next useful check is whether the 7/8 leaves a place somebody actually wants to enter, especially after the first four bars. Keep both experiments off.
