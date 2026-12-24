# The low string in Jam · 20.6d

Open **Heavy Riff Metal (Djent Pocket)** fresh from Jam. The new chart starts in B Phrygian. The main riff enters at 0:04 at 120 BPM. Listen for a short low pickup, a higher answer over the pedal and the space at the end of bar four. Try doubling it, then use **Own the bass pocket** to play the foot against the riff. The chorus lets the chord ring. Changing the key back to E gives a brighter attack. Both use Punch.

## What was audible

The previous app repeated the first guitar's exact open-string recording. The other side had two takes. The hand nearly always brought the fifth along at the same palm pressure. In the actual preview, both the guitar and the bass landed on MIDI 40. The bass sometimes sustained for two kick strokes and sometimes missed a syncopation altogether. A ride bell marked every quarter. Turning up a guitar would make all of that easier to hear.

## What informed the rewrite

* [MusicRadar's picking exercise](https://www.musicradar.com/how-to/how-to-improve-your-palm-muting-on-guitar) moves between muted singles and ringing pairs. [Their palm experiment](https://www.musicradar.com/guitartechniques/how-to-palm-mute-522262) makes the effect of changing hand pressure audible. In Jam the fretting hand stops unused strings, the pick brushes an adjacent string on selected accents and the palm eases back before a rest. Fast notes get a firmer mute. The engine now lets the first 12–42 ms of a muted attack through before adding its exponential fade.
* The [Shreddage Hydra manual, pages 11 and 22](https://impactsoundworks.com/docs/Shreddage%203%20Hydra%20Manual.pdf) treats track selection and mute decay as separate controls. Interval has one recorded contact per string, fret and articulation. Two deterministic pools use different neighbouring recordings on the same string. At the nut the left plays positions 0 and 2 and the right 1 and 3. The engine tunes each from its own root. Displayed frets never change to match a borrowed recording. The amp has less of the 800 Hz push, less presence and a lower cabinet high-pass. The two performances supply width with the chorus switched off.
* [Guitar World's overview](https://www.guitarworld.com/features/djent-explained) places displaced attacks against a stable pulse. [Premier Guitar's Periphery lesson](https://www.premierguitar.com/lessons/obsessive-progressive-periphery?page=1) shows how contrasting pitches can interrupt a pedal. Here the ride gives four, the hands play across it and the first two replies go to D and C over a low B. On the return they reach E and D. Different patterns shape the verse and half-time section. The intro now gives two bars of quieter harmony. All music here is original.
* [Nolly Getgood's DI chain](https://www.nailthemix.com/periphery-nolly-getgood-bass-tones-di) keeps the bottom clear and drives the upper band before cabinet filtering. [Buster Odeholm's production discussion](https://www.nailthemix.com/how-its-done-w-buster-odeholm-inside-his-course) describes selecting the bass entries and treating pitch on the lowest notes carefully. The new pick part anchors B0 below B1, holds under selected short pairs and leaves the longer rests. The previous split was 300 Hz with drive 9. A trial at 255 Hz with drive 3.2 lost too much presence. At 195 Hz and 4.4 the upper strings retain definition with less nasal emphasis. These settings are listening decisions for this bank.

## App checks

| Studio export, complete render including final hit | LUFS | dBTP | Mono change in LU |
|---|---:|---:|---:|
| Previous main riff | −15.1 | −1.3 | −0.4 |
| Revised main riff in B | −15.1 | −1.3 | −0.5 |
| Revised main riff in E | −14.9 | −1.3 | −0.5 |
| Revised song excerpt | −15.2 | −1.1 | −0.6 |

The main riff has 48 kick attacks, 42 picked bass entries and 18 mute values per side. Jam Play and Studio matched on all 389 events in the riff and 1,397 in the excerpt. The latter joins the first five sections to the breakdown. The three A/B reels each compare the first 15.5 seconds of Main riff, with half a second to reset. Each decoded window is within 0.002 LU of −22 LUFS. The new E/B reel changes key at 0:08 using the same revised score. Its first half keeps E as the tonic. The phone and desktop speakers still need a human check. Monitoring here used mono reductions and stereo file measurements.

## Boundaries

Guitar-TECHS P1 provides the DI set and Growlybass provides the Studio pick voice. Lowering this guitar to B standard is resampling. A real low B recorded at several pressures and pick angles remains the best next comparison. The source has no separately recorded upstroke layer. The default tuning follows the factory song's key on a standard guitar. Explicit alternative tunings remain intact. Other heavy parts get contact rotation. The Thall preset retains its own note bends and stops and uses the same revised guitar and bass rigs. Existing saved charts retain their own patterns. No player data or recordings are involved.

## Reproduce from the checkout

Use a frozen app root for each side. Start in the integration checkout with Node, Playwright, Chrome and ffmpeg available. Set FFMPEG to the executable path for the comparison. The rig writer merges only the Djent entry. Regenerate the app from its sources.

```
python -I dev/tools/bass/write_rigs.py.txt . dev/sound-lab/heavy-jam/djent-bass.json
node dev/tools/build_node.mjs build
node dev/tools/build_node.mjs check
node --test dev/tests/heavy_playing.mjs dev/tests/heavy_punch.cjs
node dev/sound-lab/heavy-jam/capture.cjs OLD_ROOT oldD djent band,gtr,bass
node dev/sound-lab/heavy-jam/capture.cjs NEW_ROOT appD djent band,live,gtr,bass
node dev/sound-lab/heavy-jam/capture.cjs NEW_ROOT fullD djent band,live "" studio 0,1,2,3,4,9
node dev/sound-lab/heavy-jam/capture.cjs NEW_ROOT alternateD djent band "" studio 1 E
node dev/sound-lab/heavy-jam/playing-review.mjs
```
