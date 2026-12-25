# A private REAPER test in ten minutes

**The supplied A/C pilot is inconclusive.** Use `Listen-AC.html` and `Compare.RPP` only to check the workflow until you replace the sources. The recorded side combines edited mutes with acoustic pickup phrases. Exclude pilot votes and any plugin prints made from those inputs from the player-versus-rig decision. [Electric retest and exact filenames](https://github.com/ambugaton5-alt/interval/blob/claude/tone-and-band/dev/project/research/tone-and-band/method.md#electric-retest). The separate [touch measurement](#measure-touch-on-a-separate-pass) remains usable.

**Keep the votes separate.** The [page builder](compare.mjs) flags the default AC, AB and BD pages and eight-bar sessions that include the original `eight-phrases.wav`. These save `Interval-pilot-only.json` with `pilotOnly: true` on each answer. Exclude earlier pilot votes too, even if unmarked. A missing flag never verifies a take. Check the source and score yourself, especially if files have been renamed.

**After rebuilding the pairs.** Open the fresh `Listen-AC.html` in Edge or Chrome and use one comfortable volume. The two take buttons switch performances at the same playhead. The key appears after the third answer. Save the result before reloading. Nothing is sent anywhere.

## One render gives you both missing cells

**Proposed procedure.** Budget ten minutes once [REAPER](https://www.reaper.fm/userguide.php), [Node 22+](https://nodejs.org/en/download) and the licensed VST3s are ready. The supplied projects have no saved commercial FX, so pressing render immediately would give a dry copy. No app checkout or npm package is needed for this part.

1. **0–2 min.** Extract the whole kit to a new private folder, e.g. `G:\tone-study\first`. Keep relative paths intact. Open `Compare.RPP`. Check six items, three tracks, 48 kHz, pan centre and faders at unity. In the FX browser check actual **X** versions and [iLok activation](https://neuraldsp.com/getting-started/ilok-account-and-license-manager). Cancel any trial prompt until you choose it. Check the local licence. Use only for personal playback, comparison and printing. No plugin modelling or training.
2. **2–6 min.** Insert **one** working plugin per track. Choose mono input, stereo output, 0 dB input, pitch, gate and doubler off. Include the plugin cab. Start with these settings or use one saved preset per part. Keep the exact same instance, trim, automation and settings for both items on its track. Leave the master empty. Start playback within each pair and verify the plugin meters, output and bypass difference. A browser entry alone proves nothing.
3. **6–8 min.** Save the project privately with plugin versions, FX settings and input/output trims. File → Render, source **Master mix**, bounds **Entire project**, from 0 to **90.000 s**, stereo WAV, **48 kHz, 24-bit PCM** or 32-bit float. Disable tail, silence trimming, fade, normalisation and limiting. Keep peaks below −1 dBFS by turning down only the final output of the relevant plugin for both items. Save as `print.wav` beside the project.
4. **8–10 min.** Open PowerShell there. Run **one** command below and open its new HTML file. Keep the same headphones and hardware volume. Repeat in a fresh folder for another set of rigs. Reusing the same mode rewrites its HTML file.

| Track | Input at project seconds | Suggested manual start, knobs 0–10 |
|---|---|---|
| 01 Rhythm | 0 A → B, 15 C → D | [Mansoor rhythm](misha.json). Precision Drive drive 0, attack 6, volume 6, bright 4. Rhythm voice 1, gain 4, off-axis 57 |
| 02 Breakup | 30 A → B, 45 C → D | [Mayer rhythm](mayer.json). Justa clean 2. Three-in-One gain 4, Smooth/Headroom/Signature 5/4/3, small room 1 |
| 03 Lead | 60 A → B, 75 C → D | [Gojira lead](gojira.json). RUST gain 5.5, OD distortion 1, delay 285 ms at mix 1.4. If available, try [Plini lead](plini.json) separately with gain 4, OD 1, post delay 340 ms at mix 1.6 |

```powershell
node compare.mjs AB print.wav "Mansoor / Mayer / Gojira"
node compare.mjs CD print.wav "Mansoor / Mayer / Gojira"
node compare.mjs BD print.wav "Mansoor / Mayer / Gojira"
```

**Choose by uncertainty.** `AB` tests the chain on the recorded source, `CD` tests it on the Interval player, `BD` tests both sources through the same plugin. The quoted label is for the reveal. Replace it with the actual plugins in track order. `node compare.mjs AC` reshuffles the original test on opening. Each page has at most three pairs. No need to do every page in one sitting.

**Controls.** Each slot is 15 s with a 250 ms lead-in. Avoid long tails into the next slot. The reader checks length, level, clipping, dry bypass and unexpected early audio. A delayed bypass, intermittent trial mute or wrong preset can still fool it. Investigate any silent gap, licence popup or unexpected start. Keep delay compensation on. If an effect alone decides a pair, repeat with delay, room, chorus and reverb off on that plugin. This separates the core rig from its stereo returns. Do not stack the Interval strip on a plugin print.

## Measure touch on a separate pass

**Method.** Open `Touch.RPP`. Copy one tested FX instance to the Touch track, log amp, gain, pedal, input level and version. For a first pass keep amp and cab alone. Disable gates, pitch, doubler, compression, pedals, time effects and room, including any amp reverb. Then repeat with the intended preamp pedals and compression, logged separately. Render from zero to **14.400 s** at 48 kHz, same options, e.g. `touch-mayer.wav`. From the same folder run

```powershell
node compare.mjs touch touch-mayer.wav
```

**Measured input.** Six electric notes at −8 dBFS peak repeat at −26 dBFS peak. The command reports the six differences in first-200-ms RMS, hard minus soft in dB, then their median. It measures both channels together. No loudness matching on this pass. The input median is 18.00. Reject a gate closing on quiet notes, a clipped render, a missing plugin or timing slip. This is one musical level comparison. Do not use the prints for capture or training. [Original method](https://github.com/ambugaton5-alt/interval/blob/bf047322ce61ec763258622d9883b3d959056b01/dev/ensemble/sounds/vet-amps.mjs#L14-L20) · [Reader](audio.mjs)

## Optional PC run with the real studio banks

**Rebuild only for a new DI, pickups or a fresh checkout.** These commands run at the root of `claude/tone-and-band`. Leave the app and the existing sound library alone. This step is separate from the ten-minute print.

- Check `G:/interval-sounds/guitars.json` and `guitar-idmt/unpacked/IDMT-SMT-GUITAR_V2/dataset1` under that sound root. If missing, the existing [indexer](https://github.com/ambugaton5-alt/interval/blob/bf047322ce61ec763258622d9883b3d959056b01/dev/ensemble/sounds/guitars.mjs) expects the approved `IDMT-SMT-GUITAR_V2.zip` and Guitar-TECHS `P2_singlenotes.zip` unpacked, including dataset2. Only if the index is absent, build it with `node dev/ensemble/sounds/guitars.mjs`. Keep all IDMT material private.
- The breakup strip needs [G12-Sbgo-1.nam](https://github.com/guitarlum/VoLum/blob/main/rigs/Sebago%20Texas%20Flood/G12-Sbgo-1.nam) at `G:/interval-sounds/amps-volum/source/rigs/Sebago Texas Flood/G12-Sbgo-1.nam`. Use a new decode directory when changing revisions. The decoder skips files already present. Skip the npm line if Playwright already resolves. Set CHROME to the installed browser executable.

```powershell
$lab = 'dev/project/research/tone-and-band'
$env:IV_SOUNDS = 'G:/interval-sounds'
$env:IV_AMPS = 'full'
$env:IV_DECODED = 'G:/tone-study/pcm'
$env:IV_STUDIO = $null
$env:IV_SMALL = $null
$env:CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm.cmd install --prefix "$env:TEMP\IntervalTools" playwright
$env:NODE_PATH = "$env:TEMP\IntervalTools\node_modules"
node "$lab/decode.mjs"
node "$lab/render.mjs" G:/tone-study/run-01 --pc
Set-Location G:/tone-study/run-01
node compare.mjs AC
node compare.mjs pickups
```

**Expected result.** Check `results.json` for actual `gtr:strat` and `gtr:bridge` choices. Compare Strat neck with Ibanez bridge. This changes guitar and pickup position together. Both still use the same chug bank for the low mutes. The pickup pages skip that shared opening before matching loudness. To compare through plugins, open `Pickups.RPP`, copy exactly the same FX per track, render another 90 s file and use `node compare.mjs plugins pickup-print.wav "Mansoor / Mayer / Gojira"`. Omit `--pc` for the original built-in banks plus Texas, which needs no IDMT index. For the separate rig measurements, run `node "$lab/open-touch.mjs"` at the checkout root with the additional local models it names.

**Alternative for the existing chart only.** Play along with `eight.mid` at 90 bpm on the MiniFuse instrument input. Use low-string palm mutes for its first 19 notes. The six MIDI channels run low string to high, with pitch wheel range ±2 semitones. Record one dry mono electric take with no click bleed, no plugins and no automatic gain. Trim only the count-in, export exactly eight bars from the downbeat, 48 kHz, 1,024,000 frames. Verify notes, starts and stops against `events.json` before comparing. Rerun the render line from the checkout root using a new directory and append `--electric G:/tone-study/take.wav`. This replaces A, including the mutes. It does **not** transcribe or realign arbitrary audio. The three TONE3000 candidates need new transcriptions and clip boundaries. Renaming or trimming those WAVs to fit this command would leave C playing the old chart.

## Optional eight-bar comparison

**Workflow check on the pilot.** Run `node compare.mjs players eight-deeper.wav eight-phrases.wav` for just the two available alternatives. For the full comparison append `odin.wav egs.wav` after producing those files locally. Open `Listen-players.html`. The first file is always the reference, compared separately against each of the others. Order within pairs is hidden. Supply two to four dry files or two to four printed through the same amp. Use matching bounds, eight bars at 90 bpm, 48 kHz, from project zero with no tails. Keep the unchanged `eight-stage.wav` as a separate control.

## Sources in the private kit

**Source record.** The default reference uses edited bridge mutes and continuous pickup phrases from a steel-string acoustic. The whole metal slot is not one electric performance. The two other eight-bar files use the Interval player and a deeper set of takes. No plugin audio is included. [Method, results and limits](https://github.com/ambugaton5-alt/interval/blob/claude/tone-and-band/dev/project/research/tone-and-band/method.md).

- [GuitarSet](https://zenodo.org/records/3371780), Q. Xi, R. Bittner, J. Pauwels, X. Ye and J. P. Bello. Pickup mixes and annotations. [Guitar-TECHS](https://zenodo.org/records/14963133), Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. Player 1 DI. [EG-IPT](https://zenodo.org/records/15205644), Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini. SG mutes. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Excerpted, edited, encoded, sequenced, resampled, levelled, and in some files amplified. No endorsement or warranty.
- [FreePats FSBS Electric Guitar Direct](https://github.com/freepats/electric-guitar-FSBS-direct), [CC0](https://creativecommons.org/publicdomain/zero/1.0/), level-adjusted for the touch check. [Interval credits](https://github.com/ambugaton5-alt/interval/blob/bf047322ce61ec763258622d9883b3d959056b01/inst/CREDITS-guitars.txt) · [Amp sources](https://github.com/ambugaton5-alt/interval/blob/bf047322ce61ec763258622d9883b3d959056b01/rig/PROVENANCE.json).
