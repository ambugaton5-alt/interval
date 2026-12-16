# Copper Line · Live guitar

**Open [Play.cmd](Play.cmd)** on the Windows PC with the MiniFuse 1 connected. This starts a separate REAPER session and opens **Interval | Live guitar**. Close any ordinary REAPER startup notices. Wait for the little desk to show MiniFuse 1 at 48 kHz. Start with your headphone level low.

1. Plug the guitar into input 1. Turn **Inst on** and **Direct Monitor off**. Listen through headphones connected to the MiniFuse. Start with low interface gain and check strong strokes for clipping. [Arturia input guide](https://support.arturia.com/hc/en-us/articles/4411356977554-MiniFuse-1-Peripherals) and [monitoring help](https://support.arturia.com/hc/en-us/articles/4411363608210-MiniFuse-1-Recording).
2. Press **Play**. The band and its guitarist play bars 5–8 in E minor at 100 bpm. **My guitar** takes out the reference and switches on your guitar through the selected Neural DSP plugin. The red track button means input monitoring here. Recording is disabled.
3. Choose an amp and use **Edit amp** to open the plugin. While playing a representative rhythm part, press **Match level** and keep playing for one 9.6-second pass. The meter measures only the processed guitar. It sets one level, then leaves your dynamics alone. Match again after changing pickups or presets.
4. **Reference** brings the original guitarist back. **Band only** leaves bass and drums. Both switch off your input. **Full song** stops the loop and cues the beginning with four count-in beats. Press Play again. The amp stays yours to choose through the song.

**Space** plays or stops when the desk has focus. Stop leaves the selected live guitar available. **M** or **Mute all** silences the output. **Reference** disconnects the input. The + and − buttons change the guitar or backing by 1 dB. **Reset levels** restores the selected amp’s initial balance and the backing level. If the sound doubles, check Direct Monitor and close any other live plugin window running as a separate application.

The desk controls this session. Use it instead of arming tracks in REAPER. Close the desk to silence the player, then close that REAPER window. Use Play.cmd to start again. Each launch creates a fresh local project and profile under Windows Temp. Desk edits last for that session. Save a favorite preset in its plugin if you want to keep it. Opening the raw project alone will not restore the scripted desk.

## Level check · 15 December 2026

REAPER 7.80 x64 opened MiniFuse ASIO at 48 kHz with a 64-frame buffer, input MIC/LINE/INST 1 and stereo outputs. The driver reported 136 input and 168 output frames, about 6.3 ms combined. Actual analog round trip, playing feel and sustained load still need a physical test.

The [approved lab guitar](../amplified/README.md) was run through each installed VST3 at startup settings. The guitar stem’s four-bar reference was −23.027 LUFS, the backing −23.996 LUFS and their original stereo sum −20.60 LUFS. A separate muted loop test measured each plugin return and applied its starting fader. Numbers below precede the shared −6 dB monitor attenuation.

| Plugin | Initial fader | Verified loop level |
| --- | ---: | ---: |
| John Mayer X | −13.04 dB | −23.04 LUFS |
| Misha Mansoor X | −7.78 dB | −23.04 LUFS |
| Petrucci X | −7.91 dB | −22.98 LUFS |
| Gojira | −8.38 dB | −23.03 LUFS |

The displayed guitar adjustment starts at zero relative to that fader. Match level allows ±6 dB around the starting point and rejects a pass with too little signal or insufficient peak margin. For bigger changes, adjust the plugin’s output, then match again. The full song keeps the chosen balance. These are level comparisons of one test performance. Your guitar and your presets will sound different.

## Reproduce locally

Requires Node, the two existing Copper Line WAVs and results.json in the ignored [06 output](../out/06/), plus the installed REAPER and plugins. The probe also uses di.f32 from that session. The launcher uses the driver and sample rate in [the plan](../../project/handoffs/live-guitar/README.md). It uses a new configuration directory and reads just the Archetype VST3 cache entries. The original REAPER project and preferences stay separate.

From the checkout root, run `node dev/sound-lab/live-guitar/launch.mjs --probe` for the muted acceptance test with no hardware input selected. Wait for its separate test window to close. It verifies monitoring mode, device, plugin returns, a deliberate −4 dB offset, rematching and effect bypass. Launch the regular player once, then in cmd.exe run `set INTERVAL_HOST_CHECK=1&& node --test dev/sound-lab/live-guitar/verify.mjs dev/tests/loudness.mjs`. Without that environment flag the saved-session checks are skipped.

The dry fixture stays in the test profile. Match stores only transient meter statistics. The master guard uses a linked soft knee without lookahead. It is a sample-level precaution, with no true-peak or listening-volume guarantee. The studio assessment and a separate native Interval amp remain future work.
