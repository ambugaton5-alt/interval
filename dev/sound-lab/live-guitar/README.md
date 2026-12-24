# Studio · Guitar

Open [Interval.exe](../../../Interval.exe) on the MiniFuse PC. Go to **Jam → Change** to choose a track, then **Studio → Play guitar**. Both Band mix and Rig have the button. The desktop app sends the arrangement to an isolated REAPER desk on this computer. Keep the checkout together. The button needs the local desktop launcher and its helper.

[John Mayer X](../../design/hardware/build/live/Live-Alder.png) · [Petrucci X](../../design/hardware/build/live/Live-Regent.png) · [Misha Mansoor X](../../design/hardware/build/live/Live-Strata.png) · [Gojira](../../design/hardware/build/live/Live-Gojira.png)

## Your first pass

1. Connect the guitar to the MiniFuse 1 front jack and wired headphones to its phones output. Start with headphone level low. Switch **Inst on** and **Direct Monitor off**. Start at minimum input gain with the guitar volume up. Close the older guitar desk or any other instance monitoring this input. See [Arturia's recording guide](https://support.arturia.com/hc/en-us/articles/4411363608210-MiniFuse-1-Recording) and [Neural DSP's setup guide](https://neuraldsp.com/getting-started/tips-for-using-your-plugin).
2. In **Play guitar**, start with **Take guitar**, **Full song** and **64 frames**. Choose **Open desk**. Jam stops and renders the band with its current key, tempo and mix. Let the render finish. The desk opens stopped in **Band only** with guitar input off. Use the REAPER desk for playback. The browser transport plays Jam separately.
3. In REAPER, check for **MiniFuse 1**, **48 kHz** and **Input off**. Select **Check input** and strum your hardest chord. You should see the dry meter without hearing the guitar return. If CLIP lights, turn the interface gain down, choose **Clear** and repeat. Keep the gain fixed once clean.
4. Choose a plugin. **Reference** plays the original guitar in the band mix when available. **My guitar** mutes that part and monitors input 1 through the selected plugin. Press **Play**, play a typical rhythm and choose **Match level**. Keep playing until the meter finishes, usually four bars. The resulting trim stays fixed so your picking dynamics come through. Rematch after a pickup, preset or tone change.
5. **Stop leaves the guitar on.** Use **Disconnect** or **Esc** to turn input off. **M** mutes the whole desk. Close only this desk and its REAPER window when finished.

## Playing different parts

- **Take guitar** leaves space for you. The target is the integrated loudness of the guitar in this arrangement. Jam subtracts a second render with its guitar faders muted from the full mix. The difference contains both takes and their effect on the room and mix processing.
- **Play alongside** keeps the original guitar and the rest of the band together. You can trim your guitar against the full mix. There is no separate Reference button to switch on in this mode.
- If there is no usable guitar part, **Band estimate** starts 4 LU below the measured band. Loud targets are limited to −15 LUFS. An entirely silent arrangement needs a different section or an audible player in Band mix.
- **Full song** repeats the chart from bar one without a count-in. **Loop 4 bars** starts at the current bar and ends at the fourth bar or chart end. To practise a named section, choose it in the Arrangement menu before opening the desk. The render limit is five minutes per transfer.
- Change track, key, tempo, mix or arrangement in Jam, then use **Play guitar → Open desk** again. The same desk stops, disarms, loads the new song and resets level trims. Select My guitar and rematch. To change buffer size, close the desk and its REAPER window first. Try 128 frames if you hear dropouts.

## What the controls do

The three Blender designs are control surfaces for four installed plugins. The right column names the actual plugin. **Alder** controls John Mayer X, **Regent** controls Petrucci X, and **Strata** controls Misha Mansoor X or Gojira. The factory channels are Three-In-One, Lead, Rhythm and HOT Amp respectively. The browser's three factory rig presets have different signal paths.

Drag vertically, use the wheel over a knob, hold Ctrl or Shift for small movements, or double-click for its session startup value. The readouts show the plugin's current names and units. Three-In-One uses amp gain, four EQ bands and amp output. Unavailable controls show a dash. **Edit amp** opens the actual VST3 for preset changes, pedals and cabinets. Edits belong to this session. Save a preset inside the plugin if you want to keep it.

**Match level** measures the processed guitar before the common −6 dB master trim. Matching never changes plugin drive or the backing trim. It can move ±6 dB from each plugin's calibrated starting fader. Silence, clipping and unsafe peak margin leave the prior setting unchanged. Reset levels restores both faders. The monitor guard is a linked sample-peak soft knee. It cannot set a safe headphone volume for you.

## When something sounds wrong

- **Echo or dry doubling** — Turn Direct Monitor off. Close standalone amp apps and any previous monitoring session.
- **No guitar** — Look for Input 1 activity in Check input. Confirm Inst, cable, guitar volume and the selected ASIO driver. An unavailable plugin may need activation. If an effect was bypassed, restore it and set REAPER Wet to 100%. Choose My guitar explicitly.
- **Crackles or a Drops indicator** — The indicator counts newly observed REAPER underrun reports while playing or monitoring. Click it to clear. Disconnect, close this isolated session and try **Play 128.cmd**. Read the buffer actually reported on the desk. Keep whichever setting plays reliably.
- **Interface lost** — The desk mutes or disarms on device loss, a stalled meter or a broken processing path. Reconnect and use Check input again. If the driver stays unavailable, close the desk and its REAPER instance, reconnect and relaunch. There is no fallback to a built-in mic.
- **Finished** — Disconnect and close the desk. Close only this new REAPER window. The project and temporary configuration are disposable. Opening the raw project alone will not start the desk.

## Test record · 16 December 2026

Muted Chrome checked all 71 factory arrangements for chart structure and timing. Full PCM checks covered selected tracks, both mix modes, section and whole-song transfer, muted parts, 7/8 and 6/8. The desktop launcher served a disposable copy and delivered song bytes to a test receiver. A separate muted REAPER check used those prints with all four plugins, 24 mapped controls, an interrupted change and a valid reload. Physical input was disabled. No live pickup measurement or listening approval yet.

**Copper Line diagnostic** · [Play.cmd](Play.cmd) opens the older fixed loop in Reference. [Play 128.cmd](<Play 128.cmd>) requests the larger buffer. [Test.cmd](Test.cmd) runs a muted, input-disabled pass using the lab DI. Close that window before opening a song from Jam. The following figures apply to the diagnostic loop only.

On this PC, the muted fixture check ran at 48 kHz on MiniFuse ASIO. The driver reported 136 + 168 frames at 64 (6.33 ms) and 200 + 264 at 128 (9.67 ms). These are driver estimates. Physical round trip, sustained playing, noise, actual pickup gain, unplugging the interface and listening approval remain open.

| Plugin at startup | Initial trim | Verified loop at 64 | Verified loop at 128 |
| --- | ---: | ---: | ---: |
| John Mayer X | −13.04 dB | −23.04 LUFS | −23.04 LUFS |
| Misha Mansoor X | −7.78 dB | −23.04 LUFS | −23.03 LUFS |
| Petrucci X | −7.91 dB | −22.99 LUFS | −22.96 LUFS |
| Gojira | −8.38 dB | −23.04 LUFS | −23.03 LUFS |

The probe uses the [Copper Line lab DI](../amplified/README.md) and checked local stems. It verifies the 24 active knob mappings and restores defaults, exercises live switching and meter reset, recovers a deliberate −4 dB offset, rejects silence and clipped input and simulates a lost device, stalled processing, bypass and guard failure. It never selects a physical input. The desk keeps meter statistics only. No audio is uploaded.

## Reproduce locally

The desktop launcher needs Node under Program Files, REAPER x64 and the licensed Neural DSP VST3s. It starts the fixed local helper with the song on standard input. The helper validates stereo 48 kHz PCM and chart timing and measures the target locally. Only fixed filenames enter REAPER. The disposable profile and rendered arrangements stay in Windows Temp. The desk does not record the guitar. Only the separate Copper Line diagnostics need the ignored prints in dev/sound-lab/out/06. Regenerate the native front plates from the app WebPs with sharp if missing.

Run the browser checks with Playwright available on NODE_PATH. Use the temporary path printed by the candidate tool in place of CANDIDATE. The UI check uses a temporary receiver, then jam-check loads its two prints in a separate muted REAPER instance. The optional host-flow test sends those prints through the actual desktop launcher and Node helper to a temporary desk with hardware inputs disabled, master mute held on and automatic shutdown.

```text
node --test dev/sound-lab/live-guitar/song.test.mjs dev/sound-lab/live-guitar/bridge.test.cjs
node dev/tools/candidate.mjs --regenerate
node dev/sound-lab/live-guitar/check-ui.cjs CANDIDATE --long
node dev/sound-lab/live-guitar/jam-check.mjs
node dev/sound-lab/live-guitar/host-flow.cjs
```

For the Copper Line calibration test, use the following commands.

```text
node dev/design/hardware/native-assets.cjs
node dev/sound-lab/live-guitar/launch.mjs --probe
set INTERVAL_HOST_CHECK=1&& node --test dev/sound-lab/live-guitar/verify.mjs dev/tests/loudness.mjs
```

Add `--128` to request the larger buffer. Use `INTERVAL_PLAYER_CHECK=1` after launching the interactive desk to check its saved startup project separately. Keep recordings and generated fixtures outside the published app.
