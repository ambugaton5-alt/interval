# Songs by skill

[songs.json](../../../src/library/songs.json) includes the 16 preview selections from the [Beginner section draft](../../../project/handoffs/beginners-dec14/README.md). Each ID links one title, artist, instrument, skill, listening cue, YouTube video ID, expected channel and start time in seconds. The cue is written for this preview. No video, lyrics or audio from the uploads are copied into the mockup. The [Reference player](../../reference-songs/README.md) draws from the wider catalogue. The preview build selects the original 16 by ID. Each reference names a reading and a section, with an optional short phrase to locate a particular paragraph.

Three IDs also have local practice arrangements in [sessions.js](../sessions.js). Chord search uses the shapes from each practice loop so the diagram and search results agree. The other 13 entries remain listening suggestions without inferred chord lists.

| Study | Listening cue and scope | Reference |
| --- | --- | --- |
| [Creep](https://www.youtube.com/watch?v=XFkzRNyygfk&t=12s) | 0:12 leads into the change. Compare the two triads, then follow the middle note through G, B, C, Cm. The three-string voicings are for practice. | [StudyBass](https://www.studybass.com/lessons/harmony/borrowed-chords/) |
| [Riptide](https://www.youtube.com/watch?v=uJ_1HMAGb4k) | Reduced to the main Am, G, C pattern with an optional first-fret capo. | [Live Ukulele](https://liveukulele.com/songs/riptide-vance-joy/) |
| [Knockin’ on Heaven’s Door](https://www.youtube.com/watch?v=rm9coqlk8fY) | Follow the different endings after G and D. The loop simplifies the rhythm for chord changes. | [Fender](https://www.fender.com/articles/chords/learn-to-play-knockin-on-heavens-door) |

## Recheck

From the checkout root, run `node dev/design/beginners/songs/check.cjs` for offline validation. The local HTML build also runs this check. To request public metadata for each video from YouTube, run `node dev/design/beginners/songs/check.cjs --online`. The script reports the ID of any mismatch and exits with a failure code. Check the channel and recording before changing an entry, then rebuild the standalone preview and run the browser checks.

On 14 December 2026 all 16 returned matching titles and uploaders via YouTube oEmbed. That check covers metadata only. Test actual playback, lead-in timing, regional availability and rights again before product integration. YouTube may change or withdraw a video.

On 15 December a live check found the previous Foggy Mountain Breakdown upload unavailable. The replacement played in the Reference article. The portable preview changed only that video ID. The shared catalogue now has 45 titles, of which 42 appear in Reference.
