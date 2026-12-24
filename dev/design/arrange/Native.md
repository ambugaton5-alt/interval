# Jam › Write

These images show the working app. Open **Jam → Write** or use `#/jam/write` in a build of Interval. The separate design studies in this directory have their own sample song.

[Chord strip](NativeWrite.png) · [Beat](NativeBeat.png) · [Grooves](NativeGrooves.png) · [Fill](NativeFill.png) · [Band](NativeBand.png) · [Playing](NativePlaying.png) · [Black paper](NativeNight.png) · [Phone](NativePhone.png)

## Edit while the band plays

[Live chord](NativeLiveChords.png) · [Loop and fill](NativeLiveFill.png) · [Mark bars](NativeLiveRange.png) · [Alternatives](NativeChoices.png) · [Phone chords](NativeLivePhone.png) · [Shape](NativeLiveShape.png)

Start playback and tap a chord in the verse. The fine outline stays on your chord. The dark beat number and the ink under the sounding chart keep moving. If the band reaches the chorus, tap the pulsing **Chorus** row to see the playing bar. Use **Play from here** to move the band to your selection.

Drag across the numbers on charts 3 and 4, or select 3 and Shift-select 4. Choose **Loop 3–4**. For a loop across sections, open **Mark bars** in the playback menu. The marks belong to this session. Changing the key keeps them in place. **Hear next bar** plays the resolution once before returning to the loop.

Select **+ Fill** and try **Tom run**. Sweep a row to draw or erase several hits. One **Undo** reverses the sweep. Choose **Softer** to bring the whole ending down while keeping its accents. During playback, **Compare** returns to the sound before you edited that chord or ending. Press **Before** to hear your edit again. If a change arrives too late for the band, **Next pass** tells you when to listen.

In Chords or Drums, open **Alternatives** and tap a play symbol to hear an idea. **Apply** saves the change. Closing the sheet leaves the draft alone. On a phone, **Shape** opens the selected chord’s fret diagram and **+ Fill** edits that bar.

## A quick play-through

1. Start with the four-chord loop in C. Select bar 2, set **Root** to F and choose **Minor**. Change **Bass** to C for Fm/C. Change the key to G in the app bar. The same chord is now Cm/G.
2. Choose **+ Section**. Change the chorus and select the verse again. Its chart still shows the verse chords. The **Section** tab controls length, energy, order and transitions.
3. Open **Drums → Beat**. Choose a groove from **Library** or paint across the kick row. Hold Shift for accents. A single Undo reverses the stroke. Use **Inspect** for the details of a hit.
4. Choose **+ Fill** on the last chart. **Snare pickup** takes the final beat. **Tom run** and **Build** take two beats in 4/4. The light marks on the left show the lead-in. Edit the pads on the right or change the length. **Remove fill** returns the bar to the band's usual behavior.
5. Play the verse. Watch the number by the transport and the ink on the sounding chart. Use **Neck** to bring the fretboard back into Write.

## Design and implementation

Apple's [Logic step sequencer guide](https://support.apple.com/en-gb/102117) describes kit rows, live step editing and a moving position marker. The [FL Studio Channel Rack manual](https://www.image-line.com/fl-studio-learning-content/fl-studio-online-manual/html/channelrack.htm) separates pattern length, per-channel notes and velocity. Interval uses one drum per row, groups steps by the musical beat, and leaves the deeper step controls in Inspect. The four charts, section overview and numbered count follow Owner's choices.

The chart fields use Jam's relative chord data. A track beat stays in the beat library. A written ending belongs to a single bar of a section. Its original subdivisions and one- or two-beat length are saved with the song. Playback fits the ending to the current grid and both engines respect that bar. Removing the ending leaves the underlying groove untouched. The little marks on each chart summarize the pattern and written ending. Live humanization and automatic variations can differ.

## Local checks

Run `node dev/design/arrange/native-check.cjs` from a built checkout with Playwright and Chrome available. Add `--capture` to refresh these screenshots or `--root <path>` to exercise another local build. The check uses a disposable profile and synthetic edits with sound muted. The separate `jam-check.cjs` covers count-in, desktop playback, phone ink and Stop.

Run `node dev/design/arrange/native-check.cjs --live` to exercise live editing, marked bars, comparisons, alternatives and compact controls. Run `node --test dev/tests/jam_write.mjs` for the event timing, loop and release checks with a controlled clock.
