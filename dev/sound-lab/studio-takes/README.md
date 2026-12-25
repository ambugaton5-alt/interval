# Studio takes

**A long shot. Read this first.** On 22 December the band lane had ACE-Step perform finished tracks, and Owner preferred the band's own sound in rock and metal. This asks the same question of a different model. YuE2 takes the chord chart itself and never hears the band, so it can't inherit the band's sound. Try the two tunes once. If neither beats the band, delete this folder.

A second model listens to each take, and takes that lost the chords are thrown out.

## Once, before the first run

1. Download `yuey-v…-windows-x64-standalone.zip` from the [yuey.cpp releases](https://github.com/betweentwomidnights/yuey.cpp/releases) (about 711 MB). Unzip it outside this repository.
2. In that folder run `models.cmd --profile full`. The smallest set is about 5.7 GB. Put the folder on `G:`.
3. In the same folder run `yue2-server.exe --models-dir models` and leave it open. It listens only on this computer.

## The first test

Double-click **Studio takes.cmd**. It renders today's band on Classic Arena Crunch and Crimson Seven, asks for three takes of each, checks them and opens the listening page. Stop it whenever you like. It picks up where it left off.

On the page, **Space** plays and **1, 2, 3** switch versions at the same bar. Loudness is matched. Names show, because this is a development trial and not one of the three blind sessions in ADR-113. `--hidden` hides them. The page is [compare](../compare/README.md).

## Other things it does

```text
node takes.mjs list
node takes.mjs score neo-soul
node takes.mjs make late-lunch --takes 4 --empty-chair
node takes.mjs check "my recording.wav" jazz-standard
node takes.mjs listen
```

`--empty-chair` asks for a band with no guitarist. The model may ignore it. `check` works on any recording of one of the tunes.

## What a take has to pass

The listening model makes mistakes too, and more of them on jazz. So it hears today's band first, which plays every chord as written, and that score becomes the yardstick for the tune. A take has to reach nine tenths of it and never less than 60%. Out of 470 deliberately wrong songs, 460 fell below 60%.

## What changes on the way

The model knows fifteen chord types. About two thirds of the library's chords go across with the same notes. The rest lose a ninth, eleventh or thirteenth, or are power chords, which need a third and get the one the key would give. A bass note it can't express is dropped only as a last resort. `score` prints the count for any tune.

## Tested, and not tested

- YuE2's own score checker accepts every tune in the library.
- The checker is tested against made-up transcriptions with known faults: `node --test dev/sound-lab/studio-takes/studio-takes.test.mjs`
- The full run was exercised against a stand-in server. **It has never met the real model.** No take has been heard. The first real run is the test.
- Today's band is rendered with each tune's own players, rig and energy arc, and the run stops if the app would play anything else.
- Passes on the desktop build of 24 December, `2026-12-22.jam-sweep`. If the app has moved on, run the tests first.

## If the takes win

Each take is saved with a list of where every bar lands. That is what Jam needs to move its chart, and light the neck, in time with a performance that breathes.

Takes, scores and reports go to `../out/studio-takes`, which Git ignores. YuE2's weights are [non-commercial, with permission for individual creators](https://github.com/multimodal-art-projection/YuE#license). Keep them and the takes off a public repository.
