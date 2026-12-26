Before sitting down, use the second copy if you want to keep what you hear. Press **N**, type a sentence and press **Enter**. **Shift+N** copies all the sentences with their context.

## Doubts first

The notes live only in this browser profile at this address. Another port, Chrome profile or PC has different storage. Clearing site data removes them. The clipboard includes your own words, the page address and song titles. Read it before sharing. No note is sent anywhere by the app.

A return starts on the marked bar or chord. It won't replay the exact instant, a guitar input, a particular improvised phrase or the state of an exercise's microphone. The frame rate is the page's recent animation cadence, not a graphics card measurement. A note made before two frames have arrived explicitly says the reading is unavailable. No guitar, listening test or desktop clipboard paste into a chat here.

## What happens

Press **N** in Play or a picture. That key captures the moment, including which occurrence of a repeated bar is sounding. You can finish the sentence after the chord has changed. Esc discards what you're typing. Find and other text fields keep their N key. **N** then **Notes** shows the sentences, newest first. Press one to revisit. On a track, Esc gives back the song you left. **Copy all** is the mouse equivalent of **Shift+N**.

The short line below the neck is provisional. The alternative was a side sheet. I chose the line to leave the frets and the Band controls where they were. There is no permanent panel or tally.

Each sentence has its own local storage key beginning with `interval-note:`. It has a private copy of the arrangement for a return, even after the track falls off Recent. The clipboard gets readable context only. A visit uses a fresh ID outside the saved song and track collections. A failed write leaves the sentence selected. A refused clipboard gives you the text selected for manual copying.

## What people do during playback

- [Audacity point labels](https://manual.audacityteam.org/man/creating_and_selecting_labels.html#Adding_labels_while_playing_or_recording) mark playback position on the keystroke. This matters more than the time you finish typing.
- [Ableton Live locators](https://www.ableton.com/en/live-manual/12/arrangement-view/#launching-the-arrangement-with-locators) let you return to an annotated place. Here the sentence itself is the link.
- [Frame.io review in Premiere](https://helpx.adobe.com/premiere/desktop/collaborate-with-others/share-for-review-using-frame-io/add-comments-on-shared-projects.html) keeps a comment with a frame. The documented pause for writing would interrupt a player, so this version lets the playhead run.

## What ran

`node tools/say-it.cjs` against a clean local Chromium profile printed

```
Playing through N and Enter, bar 2 performance bar 6 bass 7 peak 0.465
Both bands, two copy paths and return to a personal song after reload
Mode ruler, full disk and refused clipboard
```

The playhead advanced while the input had focus. The analyser found a nonzero signal. The band never received a stop from the note controls. On another pass, chart bar 2 was performance bar 10. The test checks the occurrence saved on the key press. Neither the analyser nor the frame counter can rule out a click or a dropped sample.

I also checked A Mixolydian on the ruler, both forms of copy, a personal song, a changed band default and a deliberately repeated bar. Bass 7 survives even when that player sits out. A simulated storage failure kept the draft. A denied clipboard selected the text for Ctrl+C. One earlier run under heavy graphics load timed out waiting for the repeat. The passing run uses the same deadline. The shelf comparison reads the current place from both of the app's storage keys. Reading just the older copy had mixed up an earlier navigation change with a change to the music.

Drills have their own backing. My first version could mistake the song waiting behind an exercise for the loop you were hearing. I checked a two-bar loop taken from the middle of Three frets, six chords. The first bar of sound came back as exercise bar 3, A major, 96 bpm, rock, seed 160079, bass 8. The song behind it was untouched. **A drill returns paused with that bar highlighted.** Its guitar part starts at the beginning when played. A stopped exercise with no loaded backing has no known seed or mix.

## During Saturday practice

Old faithful and Hard bars use a separate clock. I read the sounding round when you press N. Old faithful keeps its own pattern, step and speed. Hard bars keeps the song, selection, step, speed and the part you made smaller. **Both reopen paused.** Press Play to begin the selected stretch again. The note gives the bar sounding when you pressed N. A new round starts at the beginning of the selection. No microphone is restarted.

The first local run of `node tools/practice-note.cjs` timed out before reaching the second selected bar while several other browsers were busy. On a fresh run the clock kept moving through the note and the output contained a signal. It printed the following with the same deadlines.

```
bars bar 3 bpm 64 peak 0.230
r:old-faithful bar 1 bpm 80 peak 0.088
Both practice pages returned paused at the selected speed and step
```

I checked N a second time on each paused page. I also [repeated the test in the combined copy](https://github.com/ambugaton5-alt/interval/actions/runs/51903377256/job/160471810185). Its two peaks were 0.158 and 0.277. These results cover the selected pair of bars and a slower Memory round. I did not test every shortened passage, a new random ear question or the guitar input. The standalone rhythm has no arrangement seed. Unavailable fields stay unavailable.
