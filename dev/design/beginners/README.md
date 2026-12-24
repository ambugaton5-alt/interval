# Interval Beginners

Open [Interval-Beginners.html](Interval-Beginners.html) in Chrome or Edge. The browser can play this file offline. For a phone on the same trusted network, run [Open-on-phone.cmd](phone/Open-on-phone.cmd) on Windows and scan the QR code. Keep that window open. The link lasts 20 minutes. Ctrl+C ends it early. See the [phone guide](phone/README.md) for details.

See the [ukulele](screens/ukulele.jpg) and [Creep](screens/creep.jpg) phone layouts or the [guitar](screens/guitar.jpg) desktop layout. These are browser captures.

## Three things to try

1. In **Songs by skill → Creep**, tap **Isolate E → E♭** once. Wait for both notes, then tap it again. Now the outside notes stay put as you hear that same change inside C and Cm. Choose **Practice loop** and start playback to hear it in the four-chord sequence. The recording link starts at 0:12 to give you a lead-in. [StudyBass discusses the change](https://www.studybass.com/lessons/harmony/borrowed-chords/).
2. In **Routines → Ukulele**, alternate Am and F by adding and lifting one finger. Tap a string to check what changes. Session 4 combines Am, G and C in the [Riptide main loop](https://liveukulele.com/songs/riptide-vance-joy/). Capo 1 raises playback a semitone while keeping shape names and diagrams relative to the capo.
3. In **Guitar**, session 2 keeps two fingers down through Am and C. Session 4 uses the two endings in [Knockin’ on Heaven’s Door](https://www.fender.com/articles/chords/learn-to-play-knockin-on-heavens-door). Try it with the guide, then switch to the click alone.

Each routine opens on the practical exercise. Choose Tune to start the full 15 minutes. You can tap any step, repeat a section, change the tempo or skip the timer. Tune supplies reference pitches and uses no microphone. Session 5 revisits earlier material. Save place is optional, with one bookmark per instrument stored in this browser where available. A changed phone host or port has separate storage.

The three practice arrangements are simplified studies. Search by a shape or a combination such as **Am G C** to find studies containing those shapes in any order. The other 13 entries have listening cues. Opening a recording requires internet access. Only pressing the recording button contacts YouTube. Local files open the recording externally. HTTP uses the privacy-enhanced player with a separate YouTube link if embedding fails. No artist recordings are bundled. See [the song notes](songs/README.md).

## Local build and checks

This standalone exploration leaves the app, course data, product routes, service worker and product build untouched. The diagram motion and audio transport are local to this mockup. There is no assessment, account or automatic assignment.

Run these commands from the checkout root. The browser checks require Playwright on the Node module path and installed Chrome. Rebuilding the audio bank is only necessary when its inputs change.

```sh
node dev/design/beginners/audio/build.cjs
node dev/design/beginners/build.cjs
node dev/design/beginners/audio/test.cjs
node dev/design/beginners/songs/check.cjs
node --test dev/design/beginners/phone/test.cjs
node dev/design/beginners/check.cjs
```

Pass `--screenshots` to the final command to update the captures. The browser checks exercise 60 views at five sizes, validate chord tones and sample coverage, test interactive controls without a network and intercept the video request. Physical devices and real recording playback need a separate listening pass.

The HTML embeds Interval’s paper textures, mark and Newsreader and Instrument Sans type from the project, including the [font licences](../../../fonts/FOLIO-LICENSES.txt). The playable samples come from the existing acoustic and high-G banks using Meta Open Sound steel and nylon guitar recordings under CC0. Ukulele pitches use the nylon guitar samples. See [recording credits](../../../inst/CREDITS-guitars.txt).
