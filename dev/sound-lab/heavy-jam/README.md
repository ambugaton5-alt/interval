# Punch in Jam · 20.6c

Chris chose [Punch](../drum-production/README.md) and requested the weight of Room, the finish of Close, a stronger foot and further guitar and mix work. This pass moves the sound into the app. Future sound work includes app playback and export checks.

## Play

In Jam open **Heavy Riff Metal (Djent Pocket)**. Listen to Main riff after the ambient intro. Try **’80s Bay Area Thrash** for rapid attacks. In **Write → Band → Players**, use the sound control beside Drums to swap between Punch kit and Metal kit. Eight factory backing tracks now use Punch, including the two above. Nine style defaults use it. Existing saved kit IDs stay as written. The high-gain voice processing applies to existing high-gain parts too.

| Review | Start | Change |
| --- | --- | --- |
| 01 Dead Stop · Drums | 0:00 / 0:10 | Previous Punch, then the app's Punch engine on the same drum part. This is a diagnostic score from the lab. |
| 02 Djent · Band | 0:00 / 0:10 / 0:20 | Prior Jam, new guitars with Metal, then new guitars with Punch and bass clearance. |
| 03 Djent · Guitars | 0:00 / 0:08 | Old and new rhythm pair alone. |
| 04 Thrash · Band | 0:00 / 0:08 | Prior and revised Jam. |

These are local Studio WAV exports for the factory sections, trimmed and level matched for the phone. The Dead Stop comparison runs its existing hits through the built processor with no extra room send. Stereo 320 kbps review MP3s. All nine decoded passages within 0.01 LU of −22. Use the same volume within each clip.

## Sound

The new [kit builder](kit.mjs) combines matching DRSKit microphone mixes during the first part of each kick, snare and tom strike. The lowest two-channel correlation against the studio mix in the first 64 ms was 0.741. The hat bank order differed, so the cymbals and hats use studio takes alone. The kick gets a lower pitch, a brief room contribution and a shorter tail. The player reads one recording per strike. Fast accents use nearby layers without consecutive identical hits. Bass ducking in Punch focuses on the low end, leaving upper pick attack clearer. The original Metal kit is still selectable.

In 01, across the 20 kick positions clear of the end fade, the median 43–98 Hz drum signal was 1.48 dB stronger 40–78 ms after the strike and 5.94 dB lower at 135–173 ms. The measurement includes any other drums playing then. I hear more body with a shorter decay. The fast guitar figure still shows repeat patterns, especially on the low open string.

The high-gain guitar sends more low midrange into the captured amp, with a smaller high shelf afterwards. The fifth is quieter on muted answers and stronger on accents. Firmer recorded palm strokes have a different release from soft ones. Existing rigs, player levels, note choices and stereo sides remain available. The isolated pair loses about 2.7 LU in mono. Judgements here use downmixed excerpts. Physical speakers and phone playback remain open.

## Evidence and repeat

Use existing installed DRSKit banks, Node with Playwright and Chrome, and FFmpeg via FFMPEG or PATH. Work from the checkout root. Rebuild the kit when its source changes with `node dev/sound-lab/heavy-jam/kit.mjs --install`, then regenerate with `node dev/tools/build_node.mjs build`. The app reads kits/punch.json and kits/punch.mp3 on demand. Attribution and licence are in the map and the music credits.

A prior snapshot at 5c31d7889e7c and the shared build at 60a7ab619511 used Node and both Python checks. Branch integration/dec11 at bc21e71 with local changes. Frozen roots DMU44z and 5F4VWu. Use their full local paths in place of OLD and NEW below. Outputs stay in ignored dev/sound-lab/out/heavy-jam/. The first keypress loads the groove data as it does when choosing a song. A direct call before this interaction changed only bass placement by up to 1.4 ms. The reviewed band renders use loaded groove data. Jam Play and the Studio export input matched exactly at 405 and 706 events. The earlier isolated guitar passes have identical guitar events to the corresponding band renders. Both examples use seed 8088 for repeatability. Djent ships with this seed and Thrash normally varies.

```sh
node dev/sound-lab/heavy-jam/capture.cjs OLD old djent,thrash band
node dev/sound-lab/heavy-jam/capture.cjs NEW metal djent band metal
node dev/sound-lab/heavy-jam/capture.cjs NEW jam djent,thrash band,live
node dev/sound-lab/heavy-jam/capture.cjs OLD before djent gtr
node dev/sound-lab/heavy-jam/capture.cjs NEW final djent gtr
node dev/sound-lab/heavy-jam/capture.cjs NEW check djent picker
node dev/sound-lab/heavy-jam/review.mjs
node dev/sound-lab/heavy-jam/measure.mjs --kick
node --test dev/tests/heavy_punch.cjs
```

The initial private check of the built-in amp missed the older mid and presence targets. The fallback now retains its own curve when the capture is unavailable. The combined candidate b64ba5162544 passed the legacy heavy mix check plus the four Punch checks. The captured amp keeps the reviewed processing.

Local changes only. No public distribution or installation on a player's device.
