# Ensemble · Session 22.1 · Exchange in Jam

17 December 2026 · Owner chose Exchange and Full band. Open Jam, tap the track title and choose **Exchange** beside Search tracks. Use **Hear it** and the arrow between section names to hear the contrast. **Keep key** preserves the tonic. The card shows the mode the track can actually play. Tap the title to load. **Play › Improvise** opens on **Short replies**. The native Moonlight grand, Meta upright or electric piano belongs to the band, so changing the keyboard still works. Taking the Keys role hands the part to you.

[Seven short excerpts](<../out/musicians/221/Exchange sampler.mp3>) · [All 15 performances](<../out/musicians/221/Exchange.html>) · [Offline set](<../out/musicians/221/Exchange.zip>)

The player uses the adjacent MP3s. Extract the entire folder before opening it on another device. Use a chord or section to jump. No network or microphone is needed. The sampler moves through Crosswalk, Long Shade, Window Seat, West Quay, Sunday Shoes, Mirror Ball and Late Lunch at 0:00, 0:10, 0:26, 0:38, 0:50, 0:59 and 1:07.

| Tracks | Listen for |
| --- | --- |
| Late Lunch · Night Ferry | Walking bass under the returning major theme, then a more spacious minor swing and a turn through the circle of fifths. |
| Window Seat · Silk Thread | The electric piano's falling line over the minor four, then a slower grand and the descending bass. |
| Crosswalk · Side Door | A short upright reply over changing harmony, then a two-chord Dorian figure with a chromatic climb. |
| Long Shade · Blue Tile | The two halves of a nylon and cross-stick pattern. The second arrangement moves into minor with electric piano. |
| West Quay | Guitar and keys divide the upbeats. Listen for the bass, kick and stick meeting on three. |
| Sunday Shoes · Air Mail | Backbeat guitar leaves space for the piano. The second tune gives the melody a longer breath. |
| Radio Rain · North Window | A four-bar bass feature over a lo-fi beat, then a sustained ballad with nylon, grand and upright bass. |
| Mirror Ball · Last Train | The octave bass lifts against an even four kicks. City pop delays a kick and leaves space for quick changes. |

**Checks.** Fifteen new songs across ten styles, 800 bars, 27,007 scheduled events. Each full-song export used the normal Jam Studio engine and matched its transport events on a separate 48 kHz clock including the ending. 720 scheduled section passages cover both previews at three tempos for eight passes. The player was checked at 320, 375 and 1180 pixels. All 15 tracks passed the library checks with their factory response. The 256 kbps copies measured −23 LUFS within 0.02 LU, highest true peak −1.24 dBTP. Raw maximum channel difference 0.58 dB, mono loss 0.36 dB. Selected mono excerpts heard. Full listening, playing along on hardware and product approval remain open. These are chart-based responses.

**Reproduce.** From the root with a generated candidate and the dependencies below, substitute a comma-separated list of track IDs without the v2 prefix for IDS. Use all entries tagged exchange before assembling the room.

```sh
node --test dev/tests/exchange221.mjs dev/tests/style_play221.mjs dev/tests/track_set221.cjs
node dev/sound-lab/musicians/render.mjs CANDIDATE IDS exchange 1
node dev/sound-lab/musicians/exchange.mjs
```

# Ensemble · Session 22 · Exchange

17 December 2026 · Local review. Exchange is the provisional direction for longer phrases. It uses the existing Improvise controls and the instruments from 21.5.

**Try it in Jam.** Under Play, choose Improvise, then Short replies. Let a four-bar loop run four times. Listen for the opening idea, the space the keys leave for bass, the band's answer and the return. Try Trade twos on the same changes. Keys lead for two bars, then you have two bars. The band follows the chart and its previous phrases. It does not listen to the microphone. Steady keeps its earlier behaviour.

**Open [Jam 22](<../out/musicians/22/Jam 22.html>) locally.** Start with Song. Late Lunch is a 32-bar jazz arrangement in C at 144 bpm on Moonlight grand. The second A starts around 0:13. Listen to the ride and the change to Fmaj7 and Fm6 on the bridge at 0:27. At 0:40 the pianist recalls the opening over Dm9. The full arrangement is a listening example outside the factory catalogue.

In Swing, Funk and Neo-soul you can switch among Earlier (21.5), Short replies and Trade twos at the same bar. Jump by section or chord. Follow the walking bass in Swing, the clipped figure moving from Meta upright to bass in Funk, and the electric piano's A–A♭–G line in Neo-soul. Each comparison holds the chart, tempo, length and band mix constant.

**Checks.** All ten exports matched their respective Jam schedules, including the 946 events of the full performance. The decoded 256 kbps MP3s measured −23 LUFS with true peaks at or below −3.14 dBTP. Across the raw mixes the largest left–right level difference was 0.36 dB and the largest mono loss was 0.26 dB. Local checks covered 127 Node cases, 12 browser cases, 384 arrangements, 54 unchanged control comparisons and six cold routes. Musical preference and physical earbud playback still need listening review.

**Reproduce.** Use Playwright, Chrome and FFmpeg from the project root. Set FFMPEG to the executable path if needed. Replace BASELINE with a generated 21.5 directory and CANDIDATE with the generated 22 directory. Keep copies before refreshing local comparisons.

```sh
node dev/sound-lab/musicians/render.mjs BASELINE jazz,funk,neosoul before22 4
node dev/sound-lab/musicians/render.mjs CANDIDATE jazz,funk,neosoul reply22,trade22 4
node dev/sound-lab/musicians/render.mjs CANDIDATE jazz song22 1
node dev/sound-lab/musicians/choruses.mjs
```

# Ensemble · Session 21.5 · Improvise

17 December 2026 · Local build for musical review. Owner chose Moonlight and Meta after the solo and backing comparison. Keep the warm phrasing and soft peaks. The new in-app banks and menu order are still on trial.

**Try it in Jam.** Under Play, choose Improvise. Room to play gives you a steady, open accompaniment. Short replies lets the band develop a figure. Trade twos and Trade fours start with keys. The bracket and moving bar tell you when to take over. Change Space or Variation to fit your playing. A running loop takes the next choice at its boundary. Stop before changing the keyboard. Band restores the chart's usual keys sound. Original restores the arrangement. Neither overwrites the band mix. An explicit keep or version carries the session choice with it.

**Hear the choices.** Open [Jam 21.5](<../out/musicians/215/Jam 21.5.html>) locally after rendering. Change performances at the same bar or tap a chord. These prints use the Jam engine with no substituted planner. The three charts are listening fixtures. The four response presets work on the player's own compatible charts.

| Take | Listen for |
| --- | --- |
| Late Lunch · C · 144 bpm · Moonlight | Follow the upright through Dm9, G13 and Cmaj9. The pianist can catch the offbeat while the bass aims for the next root. |
| Crosswalk · D · 101 bpm · Meta | The keys and bass cut off together in bar four. The pedal hi-hat marks four. Listen again at bar nine for the change to minor. |
| Window Seat · C · 86 bpm · Electric piano | The hands separate as the bass comes in. Follow A, A♭ and G across Fmaj9, Fm6 and C/E. |
| Pianos · eight bars of Late Lunch | Grand, Moonlight and Meta share all 75 note starts, pitches and velocities. Compare the relative weight of the melody and the middle voices. |

**What changed.** Responsive funk and neo-soul fit a recurring figure to the actual changes. Jazz Swing now shares Jam's triplet clock and plays into inversions. Trade plans a whole turn with seven families of rhythm, melodic shape and release. A later answer can turn the figure around, clip a repeated note or slip through a semitone without taking more time. It follows the score and its own earlier rounds. There is no microphone analysis of the player. Original, mutes, rehearsal gaps, written breaks and unsupported metres keep their existing behaviour.

**Sound.** Moonlight grand and Meta upright are opt-in stereo banks of 126 and 124 samples, about 7 MB each, from the sources documented in the [piano study](piano/README.md). The in-app banks use a smaller selection of velocity layers and omit the offline solo renderer's detailed pedal and release treatment. Only one of the two optional banks stays decoded. Keep the old grand available. Repeated accents, long listening sessions and physical phone output still need Owner's ears.

**Evidence.** Checked 111 Node cases, 15 Chrome cases, 384 arrangement trials and six cold routes in the integrated build. The six band prints matched the transport's scheduled event data and frame positions. The largest absolute left–right RMS difference was 0.21 dB and the largest mono loss was 0.16 dB. In the solo test the left–right difference fell from 2.44 dB on Grand to 0.01 dB on Moonlight and 0.16 dB on Meta. The listening page uses a constant gain per take, a short final fade and 256 kbps MP3. Its nine decoded files measured −23 LUFS within 0.01 LU, with true peaks below −4.6 dBTP. Raw exports remain separate.

**Reproduce.** Start in the project root with a generated candidate directory, Playwright, Chrome and FFmpeg. Set FFMPEG to the executable path if needed. Keep any comparison you want before refreshing these local outputs.

```text
node dev/sound-lab/musicians/render.mjs CANDIDATE jazz,funk,neosoul reply,twos 1
node dev/sound-lab/musicians/piano/live.mjs CANDIDATE
node dev/sound-lab/musicians/audition21.mjs
```

**Next listening pass.** Test several choruses of a short vamp, an edited split chord and a composed bridge. Judge whether a figure returns too soon, whether the piano lets the guide tone sing and whether there is still a clear entrance. Carry the best results into the shared pulse and longer forms of Phase 22.

[Session 21.4 · Piano, Stage 73, Clair de lune and the Window Seat play-along](piano/README.md)

# Ensemble · Session 21.3 · Trio

16 December 2026 · Private listening trial. **Warm** is still Owner’s choice for touch. The previous performances failed listening. Owner heard little movement and distracting rhythms, particularly the jazz guitar. The new trio leaves guitar out altogether. Its recorded sound and playing still need work.

## What to hear

**Theme** and **Backing** each play the same four bars of jazz, neo-soul and funk in that order. The first gives the band the tune. The second leaves room for a player. Each uses the corresponding passage of the full take at the same gain. I recommend starting with the full jazz take so the return has a chance to register.

| Take | First chorus | Your entrance | Return |
| --- | --- | --- | --- |
| Late Lunch · 144 bpm | Sing the rising A–C–E–F and its falling answer. A C7 opens the way to F. | 0:27, eight bars over walking bass | 0:40, the bass moves in two under a new piano answer. The opening phrase returns at 0:47. |
| Window Seat · 86 bpm | The Rhodes turns its short descending phrase into a long B–B♭–A–A♭–G. Listen for one C held through F major and F minor. | 0:33, eight bars | 0:56, the opening rhythm returns over E in the bass. |
| Crosswalk · 101 bpm | The bass starts the riff. The keys join on the offbeat. The band cuts out for beat four of bar four. | 0:38, eight bars | 0:57, B–B♭–A leads back into the riff. |

## Implementation and limits

[phrases.mjs](phrases.mjs) plays original written parts for these exact forms through Jam’s response hook. The music uses two choruses. Repeating playback cycles back to chorus one. Changing key transposes the performance. An edited chord, different instruments, authored parts, a practice gap or another response mode can return control to the existing planner. No shared app changes. The smaller Backing preview comes from the second chorus of Theme. The separate lab parameter `backing` keeps space across the whole form.

The 21.2 funk rule required every piano attack to share a kick. The new checks keep bass support for each kick and require some independent piano movement. They also protect the thirds and sevenths of F♯7 and E9, the borrowed turns and the jazz phrase. The first jazz walk deliberately reaches B♭ over C7 from A in the preceding C6 bar. The new music is a reference for developing the planner. It cannot yet compose these lines over an unfamiliar chart.

## Reproduce the trio

Use the 21.2 disposable ROOT built with desk below. This trial used page adb7dae25a88. Keep the old prints separate. From the checkout root with the Chrome and encoder setup below, run

```sh
node dev/sound-lab/musicians/phrase-check.mjs ROOT
node dev/sound-lab/musicians/render.mjs ROOT jazz,neosoul,funk theme 2 mix,keys,rhythm
node dev/sound-lab/musicians/transport.mjs ROOT --theme --prints
node dev/sound-lab/musicians/render.mjs ROOT jazz,neosoul,funk theme play
node dev/sound-lab/musicians/phone.mjs --theme
```

864 plans across two arrangements, twelve keys, three tempos and four pass indices passed. Cold and loaded groove timing matched the Studio plans at 48 kHz, with 893 jazz, 767 neo-soul and 1,303 funk events. Play reached the open second chorus and Stop worked in fresh 390 × 844 browser views. The isolated keyboard left/right differences measured 1.6, 0.1 and 0.9 LU respectively. Each full MP3 measures −21 LUFS. Live hardware, uninterrupted long sessions and player preference remain open.

# Ensemble · Session 21.2 · Warm

16 December 2026 · Private listening trial. Owner chose **Warm** for connected phrases and gentler peaks. Start with **Warm · Three excerpts** on the left earbud. Listen for the quiet opening piano in Late Lunch, the two guitar strings answering it, then the turn back to D minor. Window Seat starts near 0:07 and Crosswalk near 0:19. The full takes use the same charts as 21.1.

The original piano balance halved the left signal. Some high notes in the stereo recordings already leaned right. In the disposable build, [desk.mjs](desk.mjs) keeps the acoustic piano centre intact and retains 32% of the difference between the microphones before panning. The electric piano keeps its original stereo movement. [charts.mjs](charts.mjs) sets the balance per instrument for these takes only.

[players.mjs](players.mjs) shapes each chord after the other musicians have chosen their parts. This avoids ducking the piano for guitar strokes that were dropped. Supporting notes sit under the melody, with longer releases where the harmony and repeated notes permit. Swing softens the recurring A7 accent, neo-soul connects its melody and funk keeps shorter releases and more attack contrast. Every keyboard pitch and entry time matches Exchange. The jazz guitar already favoured the left. It now plays 18 short two-note chords across 32 bars, up from eight, with room around the piano attacks.

## What changed in the left ear

[channels.mjs](channels.mjs) measures each side separately on the first two passes of the isolated parts, before final loudness matching. The opening swing piano bars 1, 2 and 4 span 4.4 LU on the left and 3.5 LU on the right, previously 9.6 and 8.8 LU.

| Part | Left LUFS | Right LUFS |
| --- | ---: | ---: |
| Late Lunch piano · Exchange | −39.28 | −27.38 |
| Late Lunch piano · Warm | −30.49 | −29.01 |
| Late Lunch guitar · Warm | −31.71 | −32.37 |
| Late Lunch rhythm section · Warm | −26.11 | −25.84 |
| Window Seat keys · Warm | −27.44 | −27.50 |
| Crosswalk piano · Warm | −34.40 | −33.48 |

All 864 plan checks passed. Chrome at 390 × 844 reached the third pass and stopped in each style. The transport checks covered both groove loading states and matched the corresponding Studio plans with 926 jazz, 806 neo-soul and 924 funk events. Each full MP3 measures −21 LUFS. These are Studio exports from a private candidate (page adb7dae25a88). Physical earbud playback and live audio continuity remain open. Jam defaults are unchanged.

## Reproduce Warm

Use the Chrome, Playwright and encoder setup below. Keep CONTROL as the unmodified 21.1 candidate. The first two commands are only needed if the Exchange comparisons are missing. Create a **separate** fresh ROOT with `node dev/tools/candidate.mjs --regenerate`. Run desk once on that disposable copy. It changes the engine source and rebuilds there, so keep that copy exclusively for Warm.

```sh
node dev/sound-lab/musicians/render.mjs CONTROL funk,neosoul,jazz exchange 8
node dev/sound-lab/musicians/render.mjs CONTROL jazz exchange 2 keys,gtr,rhythm
node dev/sound-lab/musicians/desk.mjs ROOT
node dev/sound-lab/musicians/attack-levels.mjs ROOT
node dev/sound-lab/musicians/check.mjs ROOT --warm
node dev/sound-lab/musicians/render.mjs ROOT jazz,neosoul,funk warm 8
node dev/sound-lab/musicians/render.mjs ROOT jazz warm 2 keys,gtr,rhythm
node dev/sound-lab/musicians/render.mjs ROOT neosoul,funk warm 2 keys
node dev/sound-lab/musicians/transport.mjs ROOT --warm --prints
node dev/sound-lab/musicians/channels.mjs
node dev/sound-lab/musicians/render.mjs ROOT jazz,neosoul,funk warm play
node dev/sound-lab/musicians/phone.mjs --warm
```

# Ensemble · Session 21.1

16 December 2026 · [Roadmap](../../project/SOUND_ROADMAP.md#phases-21-to-26) · [Research, sources and listening questions](RESEARCH.md) · [Previous keyboard work](../section/README.md)

## What to play

Start with **Three exchanges**. The 29-second reel takes the third pass of each trio and the first pass of swing. The full performances each make eight trips around four bars. Listen with the screen down, then play a line through the gap.

| Reel | Full take | Listen for |
| --- | --- | --- |
| 0:00 | Crosswalk · 101 bpm · 1:17 | The bass changes its reply while the piano stays out. Listen for the drum response, then the way everyone leaves the end of a bar together. The first change from the current performances comes at 0:19. |
| 0:10 | Window Seat · 86 bpm · 1:30 | A held note connects the two changes in bar two. The left hand, bass and the quiet last eighth take turns around it. Listen from 0:22. |
| 0:22 | Late Lunch · 144 bpm · 0:54 | Walk Dm9–G13–Cmaj9–A7. The piano yields the first C chord to two guitar strings. Play over the next turnaround. |

**Hold** keeps the current version as a local control. **Exchange** is the provisional recommendation. Each reply belongs to one musician and can give way to silence. The first two passes of the trios retain Owner's B-derived performances. **Build** uses the same replies with more dynamic contrast, available only as a lab parameter. No new menu or preference. Judge the balance separately in each genre. Keep a line, change a handover or stay with the original.

## How the trial works

[players.mjs](players.mjs) installs in a disposable environment only. It extends Jam's response for the selected loops and returns an undo function. It uses the arrangement before final sorting, fingerprinting and dispatch. An eight-pass contour and local musical evidence rank candidates for each bar. A rest is always available. The previous choice counts against an immediate repeat. A chord moving down a fifth favours bass movement. The trio retains its original split changes, the borrowed turn and its resolution. The swing route uses existing triplet-aware playing and only permits full-bar chords. It never routes through the sixteenth-based trio. The jazz guitar keeps strokes from actual standard-tuning grips and damps the selected pair.

This experiment covers repeated 4/4 sections, Responsive, Balanced space, variation enabled, automatic features off, no explicit fills and no custom beats. It uses piano and finger bass in funk, Rhodes and finger bass in neo-soul, piano, clean electric and upright bass in jazz. Steady, Trade, guide, written parts, practice gaps and ordinary song endings use the prior arrangement. The prototype needs a broader eligibility and performance review before any move into the app. No production code, saved song, sample bank or user profile is changed.

## What passed

Tested on a generated private copy of the checkout at bc21e71 with local changes, page 2ae58cdcdd54, Music Brain c536c9befaeb and band 42354c6b9320. All four-bar previews used the same instrument settings as their corresponding control. Each performance used the Studio room. Late Lunch also used the jazz amp. These are Studio renders. At 48 kHz in Chrome the transport's scheduled frames, notes, drum lanes, strings, articulations and velocities matched the corresponding render plan. The disposable phone viewport also reached pass three with Play, Responsive and Stop on all three charts.

| Four bars × eight | Control events | Exchange events | Exchange MP3 LUFS | True peak |
| --- | ---: | ---: | ---: | ---: |
| Funk | 1,048 | 924 | −21.00 | −3.66 dBTP |
| Neo-soul | 832 | 806 | −21.00 | −5.97 dBTP |
| Swing | 1,728 | 896 | −21.00 | −5.09 dBTP |

In the swing control, all 432 individual string plucks occurred within 60 ms of a piano attack. Exchange has 16 selected plucks in eight two-note strokes, none in that window, with the same 128 walking bass attacks. This comparison measures density and overlap. A sparse guitarist may still sound too exposed. The trial changes multiple decisions simultaneously, so it cannot tell which change a listener prefers.

The separate full-chart checks cover 864 plans, three charts, twelve keys, three tempos per chart and eight passes. They cover pitch, attacks, paired releases, kick support, hat continuity, guitar string contact, retained turns, stable entry by pass and fallback controls. The first VM harness omitted the extra fourth-bar kick in turns.json. Loading the same drum variation fixed the eight-event discrepancy. The cold VM now matches all six Chrome event streams at 48 kHz. Loading the optional groove.js and feel.json changes jazz timing and preserves the two trios. Transport and export still match each other under either loading condition. Recheck this dependency before integrating swing so the same song keeps its feel across routes.

The accelerated ten-minute planning probe found the following repeating cycles after the opening two passes. Funk and neo-soul each went from two passes to eight. Swing went from one to 24, including repeats inside that cycle. This exposes a limit. The planner still follows a finite contour. Sustained listening, spontaneous motif development, device playback and the live dropout issue from 19.8 remain open. The next musical check is to play through a different turnaround with a lead and hear where the answer competes. Compare exposed parts with the mix before widening the trial.

## Reproduce locally

From the project root, use a verified candidate from `node dev/tools/candidate.mjs --regenerate`. Replace ROOT with its directory. The harness expects local Chrome and Playwright on NODE_PATH, with FFMPEG set to the encoder path. Generated audio and temporary metadata stay in the ignored sound-lab output folder.

```sh
node dev/sound-lab/musicians/check.mjs ROOT
node dev/sound-lab/musicians/transport.mjs ROOT
node dev/sound-lab/musicians/duration.mjs ROOT
node dev/sound-lab/musicians/render.mjs ROOT funk,neosoul,jazz hold,exchange 8
node dev/sound-lab/musicians/render.mjs ROOT funk,neosoul,jazz exchange play
node dev/sound-lab/musicians/transport.mjs ROOT --prints
node dev/sound-lab/musicians/phone.mjs
```

The render and phone commands regenerate the same named trial outputs. Preserve a particular listening take before running them after edits. The encoder uses constant gain per performance, short boundary fades and credits. It checks decoded fidelity, true peak, mono loss and file hashes.
