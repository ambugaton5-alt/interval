# Where to hear it

`codex/real-music` from `one-neck` at `62baca1`. The [single data file](../../../render/face/heard/heard.json) covers all 96 songs and 169 progressions in their catalogue keys. It has examples for 99 of the 118 ideas in harmony, melody, form and rhythm. Only [heard](../../../render/face/heard/) and this report changed.

## Open

Run `python -m http.server 41763 --bind 127.0.0.1` from the repository root. Open [Borrowed chord](http://127.0.0.1:41763/dev/render/face/heard/index.html) or [Enclosure](http://127.0.0.1:41763/dev/render/face/heard/index.html?night&idea=enclosure). Pick an idea, then a passage on the left. The first three are the clearest I found where there were three. Other examples opens the remaining choices. The bar numbers over the chords count from the start of the song. The section and its local bars sit above them.

![Hearing the borrowed third](../../../render/face/heard/images/borrowed-chord.jpg)
![The upper guitar approaches its target](../../../render/face/heard/images/enclosure.jpg)

[Modal AABA](../../../render/face/heard/images/aaba.jpg) · [Syncopation](../../../render/face/heard/images/syncopation.jpg) · [Without a clear example](../../../render/face/heard/images/missing.jpg)

## What supports a match

- `sources.mjs` loads Face's own engines through `tools/engines.cjs`. It reads each track through `songs.read` and each catalogue entry through `loops.progression` and `songs.chord`. The chord book supplies pitch classes and spellings. A printed major seventh with a raised fourth retains its extra note even though the lookup symbol drops the extension.
- Harmony checks chord quality, roots, spelled bass and position in the section. A secondary dominant must move to its target. For instance, the catalogue ID `secdom` is titled *Major II to IV* and moves from II7 to IV. That change was excluded. Muted bass parts originally gave five misleading pedal points. The matcher now checks the bass part and a test turns it off.
- Melody checks the two written leads, their onsets, lengths, rests, chord membership and intervals. It also compares written guitar figures and bass movement. The hook needs an actual return with a changed ending. Headings such as Motif and Answer can locate those passages but cannot establish individual lead pitches. A section for the player to solo in cannot establish what the player will play.
- Form checks sections, lengths, returns, instrumentation and mutes. Rhythm uses the chart’s tempo and metre, explicit feels, active drum and hand patterns, sustain marks and the duet durations. Only 20 songs supply custom patterns. A seven-sixteenth kick against a four-beat ride is verified across seven bars. An entire song labelled metal cannot on its own establish a blast beat.
- `find.mjs` prefers exact musical evidence, then moderate tempos, simpler charts and short passages. It gives each source one place per idea. Where there are fewer than three sources, it can also include another non-overlapping passage with a different cue. Six such additional passages bring the total to 4,147. This is a listening selection. Repeated instances of the same change do not fill the list.

## Ideas without a clear example

| Topic | What the written material leaves open |
| --- | --- |
| Harmony | Drone |
| Melody | Sequence, passing tone, lick, improvisation, chord melody, playing over changes |
| Form | AAB lyric form, road-map signs, fermata, ritardando |
| Rhythm | Metronome, gap click, triplet, tie, anticipation, count-in, pickup, blast beat |

A 12-bar form does not supply AAB lyrics. In compound metre three eighths make an ordinary beat. A tie requires evidence of a join between notes. Both sections called Pickup have full written bars. Some of these ideas could occur in a performance. I left them open wherever the chart could not establish them.

## Checks

From `dev/render/face/heard`, Node 24. Each set of checks first rejects a planted mistake. The index test compares every location and chord against the source and checks regeneration and ordering.

```text
node build.mjs
99 ideas · 4147 passages · 19 without a match
drone, sequence, passing-tone, lick, improvisation, chord-melody, playing-over-changes, aab, road-map, fermata, ritardando, metronome, gap-click, triplet, tie, anticipation, count-in, pickup, blast-beat
node check.mjs
Index · 265 sources · 4315 bars · 4147 passages verified · 4645 planted errors caught
node harmony.test.mjs
Harmony · 36/37 ideas located · 42 planted errors caught
node melody.test.mjs
Melody · 29 planted errors caught · lead lines, bass, section names and changed parts checked
node form.test.mjs
Form · 18 planted errors caught · 12 terms with chart evidence · 4 without
node rhythm.test.mjs
Rhythm OK · 35 ideas · 46 planted mistakes rejected
```

In a fresh Chromium preview at 1720 × 900 and 3440 × 1440 in Paper and Night, `await (await import('./browser.js')).check()` returned the same line each time.

```text
268 leading examples fit. Planted small print rejected.
```

I checked the pictures of the charts and the written parts. I could not hear the performances or inspect the installed app. Whether one line stands out in the mix, how strongly a cadence feels final and the order of equally clear examples need a listener. For charts over eight bars the preview keeps chord names in sight and moves numerals to the title of each chord. The first 32-bar view ran past the bottom of the window. The revised one fits at both sizes.

## Joining to Face

Load `heard/heard.json` on demand and look up `ideas` by the term id. Each entry has id, idea, topic and ordered examples. `missing` has the same identifiers. Hide the listening link for those entries. Use `examples.slice(0,3)` first.

- Use kind and id to open the existing song or progression. `song` is its display title. `sectionIndex` and `endSectionIndex` are zero-based. `bar` and `endBar` are one-based and inclusive inside their own sections. `songBar` is one-based from the start. The progression has one section.
- The chords and numerals arrays each contain one array per bar, in playing order, including every split. `listen` is the one sentence to show. Use the original key, tempo and metre for the text as stored. Regenerate the cue for a transposition before showing pitch names in a different key.
- Let the existing player open and loop that range, borrowing the neck and returning to the same term. The standalone page only browses the index. It never starts a second band or touches a save. Rebuild when either catalogue or the terms change.

Chris’s choice is whether to open directly on one example or keep the three choices in view. I favour three choices with only the selected passage laid out.
