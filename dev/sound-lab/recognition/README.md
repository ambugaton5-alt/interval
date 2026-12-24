# Listen & reply

15 December 2026 · Interval Sessions 11 · [Audio rebuild](../../project/AUDIO_REBUILD.md)

Try **Seven eighths** first. The guitar plays *Split Stone* a minor third higher and faster than written. Listen for the drummer counting three, two, two, then the piano taking up the guitar accents. Choose **A new ending**. The opening shape is familiar, but the player moves away from it. The band can still answer. Once it does, select **Remember phrase** and play the second take again. It should come back as *My phrase 1*. **Clear memory** removes the learned notes.

## Open the rehearsal

**[Session 16 · Two ensembles](../personality/README.md)** uses the same opening guitar take for **Original**, **Low Light** and **High Wire** under **Trade places**. Listen from the handoff around 0:14. Low Light lets the chords ring over a lilting beat. High Wire plays short, syncopated accents. To try your own phrase, select **Trade places** under **Live timing**, choose a **Band** and use **Listen to input**. The live choice stays separate from the studio buttons. Start a fresh rehearsal server for the new options.

**[Session 15 · Common Ground](../ensemble/README.md)** adds **Trade places**. Use the same take as **Keep time**. The bass leads four bars and the other players can answer it or leave room. For a live exchange, end a phrase in four by descending from the fifth through the third to the root. Play again to take the lead.

**[Session 14.1 · Still Moving](../pocket/README.md)** adds **Keep time**. Compare it with **The Turn** using the same guitar take. Listen for a quiet hi-hat around 0:03.6 and a reply that keeps the backbeat around 0:14. The timing choice is also available for dry guitar input.

**[Session 14 · One note, three ways](../harmony/README.md)** adds **Adaptive harmony**. The pianist and bassist can enter before the guitarist releases a note. Listen for a retained piano key over a change of bass. The three buttons share one connected guitar performance. The original *Room to Breathe* comparison has a fourth option for the new band.

**[Session 13.5 · The Human Ensemble](../human/README.md)** adds **Play together**. Play ten notes, growing louder, and let the last one ring. Listen for the drummer moving with you, then a supporting bass note. [The local book](../human/book.mjs) adds the opening guitar melodies of *Orchard Road*, *Side Door* and *The Seventh Fault* to the original eight titles below.

**[Session 13 · Room to Breathe](../anticipation/README.md)** adds a paired guitar take and two live timing options. Choose **Follow my pulse** for automatic answers or **Wait for my cue** to call in the piano and bass. The drummer can join while you play. **Listen, then reply** keeps the timing described below.

From the Interval checkout, run `node dev/sound-lab/recognition/serve.mjs`. Open http://127.0.0.1:4311/ in desktop Chrome on that computer. Stop the server with Ctrl+C. The opt-in rehearsal is separate from normal Jam and saved songs. The loopback server only serves the listed local files. Keep the page in the foreground.

- **Listen to input** uses the first channel of the browser's default audio input. Select your interface and a clean direct guitar signal. Use headphones and monitor your own guitar through the interface. This page plays the band only. Start with separated notes and a clear rest.
- Play five or more attacks, then let go. The band waits for a gap, enters on the estimated pulse and plays two bars. Play again to interrupt. The previous ending can affect the next live answer. A studio take starts a fresh exchange.
- **Musical direction** overrides the inferred feel on the next answer. A **Tempo hint** helps with half-time and double-time when the tune is unknown. The six choices cover progressive playing, rock, funk, jazz, bossa nova and neo-soul. Automatic style is a heuristic.
- **Remember phrase** needs a new, released phrase with at least eight pitched attacks and two distinct pitch classes. It keeps up to the last twenty pitched attacks and a maximum of eight phrases in memory. Stop closes input. Closing or reloading the tab clears learned phrases. The page never records a file, sends guitar audio to a server or trains a model.

## The Other Ending

The private 57-second phone mix plays five separate turns. The dry signal alone goes to the ear. The listener hears the amplified version. The answers use the same notes and timing as the local rehearsal, with the studio instruments and room for this print.

| Guitar | Band | Listen for |
| --- | --- | --- |
| 0:00 | 0:05 | *Split Stone* moves from 104 to 119 bpm and up three semitones in 7/8. |
| 0:09 | 0:15 | An unfamiliar ending shares the opening intervals. The band keeps a progressive feel in four and leaves the title open. |
| 0:20 | 0:29 | *The Weight of Water*, Weight section, bar 29. A half-step rubs against the low pedal. |
| 0:34 | 0:40 | Short notes in *Arc Lamp* give the keys space for clipped syncopations. |
| 0:45 | 0:53 | *After the Rain* comes down a whole step to E♭. The bass walks a ii–V–I beneath the waltz and the piano leaves the ninth ringing. |

The MP3 contains the full credits. Decoding the 320 kbps file gave −20.60 LUFS, −4.61 dBTP and −0.09 LU change in mono. The guitar performances here are constructed from existing recorded sources. The weight and release of the heavy guitar remain open listening issues.

## Scope and evidence

[The book](book.mjs) contains eight original Interval pieces. It includes five sections from [The Weight of Water](../living/README.md), [Dead Stop](../groove/README.md), the three named studies above, *Luz da Rua*, *Blue Hour* and *County Line*. No third-party song or tab catalogue is indexed. Recognizing a Tool song by name would require a suitable reference and its own evaluation.

- [The ear](ear.mjs) runs on the incoming dry stream. A pick can interrupt the band before the 68 ms pitch analysis finishes. The 73 ms minimum spacing, pick threshold and noise floor limit fast repetitions and quiet articulations. [Spectral changes](strings.mjs) help hear successive notes under a ringing string. Only one note or an unknown pitch is emitted per attack. Full chords, simultaneous voices, bends, the original tuning and string assignment are unresolved.
- [The finder](match.mjs) fits tempo, phase and transposition to recent attacks. It can absorb an extra pick or up to two omissions on longer phrases. It requires eight or more attacks and distinct pitch evidence to name a piece. Repeated material may identify a title without a bar. An opening can suggest a feel without a title. [The session](session.mjs) chooses a response window. [The players](reply.mjs) use the phrase, rests, pitch changes and previous ending to shape the bass, drums and piano. The short-window search targets this small book.
- Across the two rendered low guitar parts 831 of 838 written attacks matched within 20 ms, with correct roots for those 831. These parts and the five examples share studio sources. They test repeatability.
- A separate check used the already approved [Guitar-TECHS P3 study](../source-study/README.md) entirely locally. On the 10.6-second overlapping-string control, 53 of 54 sustained MIDI annotations matched within 40 ms, 50 with the expected pitch. There were 56 detections. This excerpt guided development. The annotation starts are approximate. The same excerpt taught in memory was recognised at four altered speeds corresponding to ±1 and ±2 semitones. Speed and pitch changed together. This says little about a different player interpreting it.
- Across 482.125 seconds of the 12 P3 performances, none of 27 band entries claimed one of the eight titles. This checks decisions at response time. It does not establish general false-match rates. The browser check used a generated MediaStream. A live instrument, actual device latency and judgements about how well it listens are still open.

## Local checks

The live page needs only the checkout and its shipped piano, bass and drum banks. For the optional studio takes, run the clips command before starting the server. It uses existing licensed local banks, amp responses and FFmpeg. The listening print also needs the studio piano, bass, kit and room. Point FFMPEG to the executable if needed. Playwright and Chrome are needed for the browser check. Tests that need unavailable local studies report a skip. No command fetches material.

```sh
node dev/sound-lab/recognition/clips.mjs
node dev/sound-lab/recognition/serve.mjs
```

In a second terminal, from the same root, run the checks or regenerate the print.

```sh
node --test "dev/sound-lab/recognition/*.test.mjs"
node dev/sound-lab/recognition/browser.mjs
node dev/sound-lab/recognition/studio.mjs
```

Generated files stay under ignored `dev/sound-lab/out/recognition/`. The performance control is never served or included in the print.

## Credits

Original writing and arrangement by Interval. Recordings selected, trimmed, retuned, damped, sequenced, processed and mixed.

- FreePats FSBS Electric Guitar Direct, Karoryfer Samples Killer Bass in the browser and Black And Blue Basses in the studio, CC0.
- [Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- [Guitar-TECHS P1](https://zenodo.org/records/14963133) by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. [EG-IPT v1](https://zenodo.org/records/15205644) by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini. Palm mutes and estimated amp, cabinet and SM57 responses.
- [DRSKit](https://github.com/sfzinstruments/DrumGizmo.DRSKit) by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR. Guitar-TECHS, EG-IPT, DRSKit and the studio room under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Guitar processing includes RiffSmith Clean and Distorted by Matt Hartman under [MIT](../../../rig/RIFFSMITH-LICENSE.txt).
