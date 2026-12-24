# Jam · Low B and five beginner pieces

16 December 2026 · 20.6e · Local listening trial

Open Jam, tap the current title, then choose **Whole tracks** and **Beginner**. Play at the suggested key on the first pass. The five pieces have complete forms, written endings and a place to take over the guitar or bass. The review files play the featured section with its ending.

## Listen for one changed note

| Piece | First pattern | What to play |
| --- | --- | --- |
| Porch Light · D Ionian · acoustic pop · 88 | D G A D | Strum once per bar. Slide C♯ up a fret to D when A resolves. The picked verse leaves the piano out. |
| County Line · D Mixolydian · roots rock · 96 | D C G D | Play D down to C. That whole step replaces the semitone pull of the first song. Listen for the guitar lifting early at the end of the fourth bar. |
| Kite String · D Lydian · dream pop · 76 | D D E/D D | Use ordinary D and E shapes. The bassist holds D while G♯ rings over it. In the lift, find the E chord one bar earlier. |
| Long Shadows · E Aeolian · slow pop · 68 | Em Em Am Am | Play the open B string, then fret 1 over Am. Listen for the nylon guitar answering the piano. |
| Green Line · E Dorian · soul pop · 84 | Em Em A A | Play the open B string again. Move to fret 2 over A. The guitar cuts off between the electric piano accents. |

The E pieces make the altered sixth audible as the third of the second chord. The D pieces keep the same major home chord. [Berklee's mode lesson](https://online.berklee.edu/takenote/music-modes-major-and-minor/) informed the pitch choices. [Open Music Theory on pop and rock](https://openmusictheory.github.io/popRockHarmony-EverettSystem2.html) informed the move through ♭VII. The forms, riffs, beats and instrument parts are original.

[The scores](modes.mjs) contain two- and four-bar drum and string parts. The optional hands on a beat carry a strum, picked figure or bass line across section loops. The arranger reads the current grip and chord at the attack. A dot leaves the player space. D and U are down and up, lower case is lighter, C cuts short and m mutes. R and 5 name bass functions. Steps outside the supported grid fall back to the style. The existing 66 source entries remain unchanged during [replacement](../../project/library/README.md). A short list in the browser no longer brings back retired templates.

## What changed under the heavy riff

Compare Heavy Riff Metal (Djent Pocket) in B at 120 bpm. The three listening files put 20.6d at 0 seconds and 20.6e at 16 seconds. The kit, rig, key and all 342 events other than note-offs line up by time, instrument, pitch and hit. The complete plan has 389 events. Each comparison uses the Jam export at a common listening level with no additional tone processing.

* [Guitar World on palm pressure](https://www.guitarworld.com/lessons/techniques/palm-muting) and [Premier Guitar on rhythm playing](https://www.premierguitar.com/lessons/rock/master-heavy-metal-rhythms) informed the distinction between tightly stopped notes and sustained answers. The existing pick dynamics, releases and kick accents now select different recorded attacks on the two sides. For very tight pairs one hand keeps a [Guitar-TECHS](https://zenodo.org/records/14963133) palm. The other can use a damped eight-string note. Both hands can open up together.
* The [cabled_mess F♯ string](https://freesound.org/people/cabled_mess/packs/29585/) gives ten CC0 recordings from F♯1 through D♯2, including [B1](https://freesound.org/people/cabled_mess/sounds/525002/). These are the public HQ MP3 previews. Align and tune the steady part while keeping the initial pitch excursion. Each note has an open version and a second version with modelled damping. Distinct neighbouring notes, shifted by up to three semitones, supply variation. The 20 zones represent ten performances. The trial still needs independent low-B palm mutes and longer connected takes.
* [StudyBass on note length](https://www.studybass.com/lessons/bass-technique/legato-and-staccato/) informed the gaps before accents and the holds under light double picks. For short low notes the picked bass now uses [Karoryfer's five-string solidbody](https://shop.karoryfer.com/pages/free-black-and-blue-basses). The [pinned source](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses/tree/6e7d674cdb41be7a54dbccb15472401ad01099b9) supplies 42 CC0 WAV files, seven pitches from B0 to B♭1, two strengths and three takes each. The app rotates at each dynamic. Pitch between sampled notes moves by at most a semitone. The longer holds retain the longer existing samples. The original fingered voice stays available.
* The first new bass print sounded muted in isolation. The final print emphasises the initial pick, especially on strong accents, then settles into a gentler emphasis. Against the first print the 2.1–4.7 kHz band in the solo rose 3.5 dB while the 43–110 Hz band moved −0.1 dB. The change is subtle in the full band. Check a phone speaker, stereo monitors and mono before choosing the next take.

Both new banks are optional for heavy playback and export. The two MP3s total 1,993,048 bytes. Their source ledgers are [guitar](low-sources.json) and [bass](pick-sources.json). The engine uses the existing instruments when these packs are missing. The 20.6e riff calls for 68 low guitar attacks across the pair and 42 low picked bass attacks. That bass count is a coincidence, since takes depend on pitch and velocity.

| Studio print | Previous LUFS | New LUFS | New peak dBTP | Mono change LU |
| --- | ---: | ---: | ---: | ---: |
| Band | −15.1 | −15.1 | −1.3 | −0.5 |
| Guitars | −19.3 | −19.4 | −5.1 | −2.7 |
| Bass | −23.9 | −24.6 | −7.9 | 0.0 |

Standard band measured −15.2 LUFS and −1.3 dBTP. All five previews and both heavy qualities matched the live event list against the exported plan. These are score checks with separate listening to rendered audio. Full-song, hardware and player review remain open. The five new catalogue entries retain their provisional listening status.

## Reproduce from the checkout root

Use Node, Python with NumPy, FFmpeg on PATH or FFMPEG, the local builders and Playwright with Chrome. The two fetchers use curl.exe and verify the source ledgers. Only fetch when the local source cache is missing. Print the instruments from those files before building.

```text
node dev/sound-lab/strings-modes/low-source.mjs --fetch
node dev/sound-lab/strings-modes/pick-sources.mjs --fetch
python -I dev/sound-lab/strings-modes/low-bank.py.txt --build
python -I dev/sound-lab/strings-modes/pick-bank.py.txt
node dev/sound-lab/strings-modes/modes.mjs
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node dev/project/library/check.mjs porch-light county-line kite-string long-shadows green-line
node --test dev/tests/heavy_playing.mjs dev/tests/modal_jams.mjs dev/sound-lab/strings-modes/browse.cjs
node dev/sound-lab/heavy-jam/capture.cjs . strings3 djent band,live,gtr,bass
node dev/sound-lab/heavy-jam/capture.cjs . stringsS3 djent band,live "" standard
node dev/sound-lab/heavy-jam/capture.cjs . practice porch-light,county-line,kite-string,long-shadows,green-line band,live
```

For the previous side, run the same heavy capture on the verified 20.6d build (page 35fcc090a277) with label `appD`. Keep that reference separate. Run `node dev/sound-lab/strings-modes/review.mjs` to write the eight credited MP3s and the SHA-256 and loudness report under the ignored sound-lab output. Each decoded listening section measures within 0.01 LU of −22 LUFS.
