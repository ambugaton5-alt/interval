# The first hour

## Doubts first

No guitar, interface, private library, personal saves, Windows shell or RTX 4080 here. No one heard the music. A clock changing and a WAV file arriving cannot settle balance, feel or whether these lessons help. This is a control walk on an empty profile, with the four-minute listening turns reserved for you. The light has its own walk. Your current branch needs the fixes before the new links will appear.

## One hour with the guitar

Install Node 22 or newer and Chrome. From the top of this checkout run `node dev/ensemble/live/check.mjs`. If sounds are missing, run `node dev/ensemble/decode.mjs` and repeat the check before sitting down. Close Interval from the tray, then double-click One neck. If it says your saves can’t be read, keep the offered file and stop.

| Minutes | What to try |
| --- | --- |
| 0–4 | The first visit opens Library. Press **Play** at the top for the song. In Tools open Tuner, select the input and tune. Turn on Listen, play a scale slowly and check the names. |
| 4–24 | In **Find** take the Play over it result for **D Dorian funk**, **A blues shuffle**, **E Phrygian prog metal**, **F Lydian symphonic prog**, **A harmonic minor classic metal**. Four minutes each. Try one short phrase, leave a gap, then try it again. In Band double-click a fader to put it back. Note the style and any player who covers you up. |
| 24–29 | Open a familiar app song. In Band use **Played by** to hear the same bars both ways. Watch the neck through the fastest change. Start **Save as sound** under WAV while the song is open. |
| 29–36 | Library → Pictures → Four cadences, Borrowed chord, Mode ruler. Press Hear it after each Darker step to Dorian. Try Guess first, then Play over the displayed mode. **Back to the picture** returns. Close and reopen there, then follow Where next three times. |
| 36–42 | Practice → Old faithful. If it starts with a question, use Show me. Listen to me, then Hand, Strokes, Memory, Alone. Stop and read after each. Count six rounds if there’s time. |
| 42–49 | Play → Lines above the bars. Choose Play, one string, Listen to me, then **Hear it**. After six rounds choose Look → Bend it yourself and move the last note. In Hard bars try Slower, Smaller, Put it back, Alone on a clean song and a heavy one. |
| 49–54 | Practice → Where does it end? Sing a bass note before hearing both endings, then try I’ll play it and What is in the chord? In Tools drag the Circle of Fifths, then try Only home, Only the notes, Guess first with an arrow, then Chords → Try it on my song. |
| 54–60 | Five boxes → find the missing notes → Together → Seven. Slide both notes, then walk with the band. In Show choose Pentatonic alone, one box, Your turn → From memory. Listen, then **Same home, other mood** (Major and minor) → Play with the gap. |

If one of those holds you, stay there. The Theory map, the separate /ink.html sheet (None then Triads, day and night, press +1), longer six-round comparisons and a tour of five more exercises can wait.

## What changed

Find understands blues as a scale beside a named style. The decoder uses the existing disposable Chrome connection, with neither Playwright nor NODE_PATH. Idea actions borrow a track through the ordinary song visit and give the page back. Five boxes supplies its actual five- or seven-note scale. Major blues has no exact scale in the band list, so it gets no misleading invitation. Band shares the song menu’s WAV action. The Saturday document is unchanged.

## What ran

Fresh GitHub clone of one-neck at f150d2a. Empty Chromium profiles at 3440 × 1440, plain control, browser audio muted. Set CHROME to the browser executable on this Linux machine. Run from the repository root.

- `node dev/ensemble/live/check.mjs` on the clean checkout first said “No decoded audio for kit:perc part 0”. The old decoder failed on a two-part fixture with ERR_INVALID_ARG_VALUE for a literal %USERPROFILE%. `node --test dev/render/face/tools/decode.test.cjs` passed with a space in the checkout name, NODE_PATH absent, a deliberately missing browser, stereo data and an untouched shared cache. The cached second call needs no browser.
- `node dev/render/face/serve.mjs 41852` then `node dev/render/face/tools/first-hour.cjs`. The original search produced null only for A blues shuffle. The test rejects a planted change to rock. All five searches launched, with beats observed on the band clock. Cold Library search filters pictures. Use **Find** in the top bar for music.
- Disposable walkthroughs ran on ports 41853 and 41854 with the same server. No private material. Removing the button for I’ll play it tripped the visibility check. Deleting the resume entry broke the reopening check as intended.
- Lines advanced six rounds on Four Chords in G. Dragging a note of the last chord moved one voice by one fret. Fake input established that Listening could start. It supplied no trustworthy player feedback. The Hard bars exercise included a landing from another section but called it “bar 1” under “Bars 3 and 4”. Its caption now includes the section there. Put it back restores length before speed and takes several presses.
- In the circle, dragging reached D major, A Mixolydian and A Dorian. Use an arrow after Guess first. The walk ran one round. In Five boxes all twelve missing places accepted pointer presses. Both sliding notes moved and the box changed after four bars.
- Reopening the ruler was silent. Where next led to Build it before boxing it → Five boxes → Why the shape bends. From memory kept only G. Major and minor reached the minor half of the gap. The map took Perfect fifth → Power chord → Root → CAGED. Triads on the ink sheet switched day and night and the +1 switched off and on. Its default seventh still appears around the triad lines. That needs interpretation.
- The tuner opened on a simulated input. With Listen on, the neck took G A B C D E F♯ G from eight presses. Follow the light, Three frets six chords, One fret two moods, The hand that stays and The crooked string entered exercise state. The song advanced from position 0 to 2, with no claim for traced speed. Under load the automated Stop click timed out, and the tab was closed. The original Band panel lacked WAV. After the change the whole Four Chords in G export exceeded 90 seconds under load. The shorter four-bar pop loop downloaded through Band as a 2,564,652-byte WAV, 13.357 s, 48 kHz, stereo 16-bit PCM, peak 28,213. A planted all-zero payload failed the peak check. First band, built-in sounds only. No recording or save is in the diff.
- A Playwright selector originally asked for exactly “Darker”. The visible arrow is part of the accessible name here. The test now uses the button’s stable key. The first run reached both bands and the pictures. `node dev/render/face/tools/first-hour.cjs --pictures` repeated from cold and passed the Ruler, Guess first, the scale track and return, Five boxes at five and seven, the change to minor and the Last Chorus caption. The searches and player switches were checked in the first run.
- Old faithful with Chromium’s simulated microphone ran six rounds each in Hand, Strokes, Memory and Alone. It marked 42, 42, 50 and 45 attacks. No claim for accuracy. Where does it end? gave both readings of F♯ (leading into G, bright sixth). Tried I’ll play it, then What is in the chord?
- `env -u NODE_PATH CHROME='/workspace/scratch/No graphics card' node dev/ensemble/decode.mjs` used a local Linux Chromium launcher. It made 112 ignored files, 3,223,282,968 bytes in 10 min 10 s under contention. Both-folder inventory found 93/93 parts complete. With Chrome deliberately absent on retry, “missing 0”.

### Live check on this Cloud computer only

`IV_SOUNDS=none IV_MADE=/workspace/scratch/interval-band node dev/ensemble/live/check.mjs` used the app recordings with other browser checks running on the same four virtual CPUs. Repeat on the PC with the normal drive settings.

| Style | Preparation in seconds | Seconds to compute 12 seconds | Check |
| --- | ---: | ---: | --- |
| funk | 61.9 | 34.1 | Too heavy |
| rock | 19.6 | 31.2 | Too heavy |
| lowriff | 4.8 | 21.5 | Too heavy |
| gallop | 1.6 | 15.8 | Too heavy |
| swing | 19.5 | 5.8 | Room to spare |

## A stop in Hard bars

Four Chords in G went from 92 to 74, then four beats, back to both bars, then 80, 86, 92. Heavy Riff Metal went from 120 to 96, then four beats, both bars, 104, 112, 120. On the heavy song Alone lit up but playback stopped. An old frame could arrive while the next start of the same exercise was loading and call Stop. Delaying an earlier load could do the same. The active run now owns its callbacks. `node --test dev/render/face/tools/round-restart.test.cjs` failed both cases before the change and passed both afterwards.

The fresh heavy-song retest reached Alone, first in the count and then in round zero, without another press. A separate delayed-open check passed too.
