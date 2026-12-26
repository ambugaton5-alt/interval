# Safe hands · Saved songs

**Keep real songs out of this build for now.** Opening the page destroyed the readable prefix of one truncated Stage record. A restore can skip a perfectly good held chord. Tracks made from scales can lose a competing edit. These are disposable reproductions. No personal profile, file, song, microphone or recording was used.

`codex/saved-songs` starts at [one-neck 32a0b79](https://github.com/ambugaton5-alt/interval/commit/32a0b7978b8b0231484995a65f9c8f41e001df5f). [Merge ed9ede1](https://github.com/ambugaton5-alt/interval/commit/ed9ede17995a6c431ae69421f608ba9cc454f323) brings in [both-takes 10a8c22](astra-both-takes.md). The [job card](README.md#saved-songs) reserves app edits for Claude. While the matrix ran, [one-neck advanced to bf04732](https://github.com/ambugaton5-alt/interval/commit/bf047322ce61ec763258622d9883b3d959056b01). [Merge f397d2e](https://github.com/ambugaton5-alt/interval/commit/f397d2eb8875cfd11338bbf0b65e3ed726c1c581) includes it. Relative to that tip, this job adds only test code, two uninstalled patch files and this illustrated report. No integration into one-neck or main, no deployment.

## What happened on both revisions

| Action | Result and source |
|---|---|
| Open the page with a broken final byte sequence | [The reader](../../../render/face/keep.js#L26) returned an empty object for a failed parse. [Opening a song](../../../render/face/stage.js#L219) saved its ID and recent list over the original `interval-stage`. No warning. [The simultaneous truncated legacy record](../../../render/face/tools/saves/risks.cjs#L10) stayed byte-identical. |
| Restore one hold, a 33-bar control, five bad charts and one incomplete scale track | [bring](../../../render/face/keep.js#L95) dropped the hold and accepted all six bad entries. The message said one thing could not be read. [A null cell sustains the previous chord](../../../render/face/songs.js#L24). [The older import check](../../../src/band/track-browser.js#L180) explicitly allows it. Both the original and the rehearsal kept the entire 33-bar section from [the editor](../../../render/face/write.js#L29). [The first band's normalizer](../../../src/page/band/04-catalogue-templates.js#L335) caps a section at 32 for playback. Keeping 33 bars does not show that all 33 will sound. |
| Restore a Stage draft in an empty profile | The chart arrived. Songs had no row for it. [Stage backs up its own store](../../../render/face/stage.js#L449). [The list](../../../render/face/stage.js#L395) needs the song in the older library before [the draft can replace it](../../../render/face/stage.js#L218). A Stage export alone cannot stand in for a copy of the old library. |
| Open Songs with one good and three broken older songs | [The band](../../../render/face/band.js#L30) filtered two without explanation. A title and a nonempty sections array were enough for the third to reach [the row's key lookup](../../../render/face/stage.js#L337). It threw and hid the good song. |
| Open a saved copy and a changed older song in two windows | [The two editors](../../../render/face/tools/saves/windows.cjs) started with the same chart. After A wrote, B received the storage event, changed volume and wrote a different bar from its still-open editor. Both edits survived for each source. The actual pre-edit download restored twice gave exactly one earlier version apiece. Both windows closed. A fresh window on the same storage opened all six IDs from Yours. Each exact form, including an unknown field, and each chord and position matched. The original older library stayed identical. |
| Repeat with a kept track made from a scale | [Track test](../../../render/face/tools/saves/track-windows.cjs) changed 120 to 133 and 144 bpm. Only 144 remained, even after two restores. [The conflict map](../../../render/face/keep.js#L16) covers copies and drafts. [Restore](../../../render/face/keep.js#L106) skips matching track IDs. This failure is independent of the six-version pass. |

On the updated page the caption reported **seven added**. The seven included six malformed items. [The message](../../../render/face/stage.js#L451) now counts additions correctly, while the validator still accepts the wrong charts.

The [damage check](../../../render/face/tools/saves/damage.cjs) also checked 512 other broken entries, 256 copies and 256 drafts. Each was refused by the importer individually. A mixed file through the actual chooser left just the good control. The page gives one aggregate count. The test names each fault, including which field or chord is missing. [The older backup reader](../../../src/page/blocks/00-iv-store.js#L139) gave an exact section and bar for five chords in each of nine chart positions. Four bad envelopes gave four distinct reasons. These tests do not show that every damaged save gets an explanation on the live page.

## Evidence for the good saves

**All 4,000 made-up saves opened, played through the first bar and kept their stored chart bytes.** Some batches needed a repeat under lighter load. The first band took 500 of each of five kinds from Songs. These were v1, v2, a Stage copy, a sibling take and an active draft. Another 500 charts used the second band, 500 were tracks from scales and 500 came through recovery envelopes. Each recovered chart counts only once.

| Path | Opened and played | Chord positions | Raised notes checked |
|---|---:|---:|---:|
| First band | 2,500 | 42,460 | 91,026 |
| Scale tracks | 500 | 2,000 | 16,082 |
| Second band, ordinary songs | 500 | 1,000 | 21,429 |
| Recovered forms | 500 | 1,500 | 17,251 |
| Total | 4,000 | 46,960 | 145,788 |

The [batch list](astra-saved-songs/batches.txt) contains one completed run per range. The main run used `ed9ede1`. The three first-band ranges beginning at 372, 408 and 432 cover 180 forms on `bf04732`. The [intervening changes](https://github.com/ambugaton5-alt/interval/compare/ed9ede17995a6c431ae69421f608ba9cc454f323..bf047322ce61ec763258622d9883b3d959056b01) changed the list and comparison controls. The storage code in `keep.js`, the band storage and the chart readers are identical between those revisions. I reran the damage, restore and window tests on the newer one. I did not repeat all 4,000 there.

[The generator](../../../render/face/tools/saves/fixtures.cjs) uses short mechanical chord and timing probes. No catalogue song is copied into test data. The matrix spans one through twelve sections, one through four cells in a bar, a slash bass, holds, local keys, tempi and metres, 4/4, 3/4 and 6/8, muted players, section mutes and embedded beats. The six necks are standard six-, seven- and eight-string guitars, bass, ukulele and banjo. The run samples combinations of these features.

| What the app wrote | How to find it |
|---|---|
| Earlier song IDs and v1 | [Early public writer](https://github.com/ambugaton5-alt/interval/blob/4d553020247eadd6ce26bb473d4906d5f334afd9/dev/src/page/blocks/09-iv-band.js#L2743), [current v1 form](../../../src/page/band/04-catalogue-templates.js#L251), [retired kit and voice names](../../../src/page/band/04-catalogue-templates.js#L326). A base-36 ID, old timing and aliases exercise a record with no revision. |
| Newer v2 inside the same library | [buildTrackV2Song](../../../src/page/band/06-public-api.js#L974) expands numerals. [keepNewSong](../../../src/page/band/06-public-api.js#L386) and settled writes on the original page put the result in `interval.band.v1.songs`. The version belongs to the chart. Both versions share that storage key. |
| Stage draft, own copy and sibling | [Early drafts](https://github.com/ambugaton5-alt/interval/blob/00ba17783d885037c33bba790b374d1e72d27fed/dev/render/face/stage.js#L154), [local copies](https://github.com/ambugaton5-alt/interval/blob/5aebf33380db3e918ee1a96578c981cbf4e89755/dev/render/face/stage.js#L316), [today's editor](../../../render/face/stage.js#L227), [take ID and number](../../../render/face/keep.js#L17). A draft overlays a different chart. The sibling's label lives outside the form. |
| Track from a scale, or ordinary song handed to the second band | [Track maker](../../../render/face/over.js#L47), [kept or recent](../../../render/face/track.js#L11), [next and spare](../../../render/face/track.js#L55), [band selection](../../../render/face/bands.js#L4), [pass length](../../../src/ensemble/form.mjs#L15). |
| Recovery and portable copies | [Journal](../../../src/page/band/05-transport-io.js#L767), [old full backup](../../../src/page/blocks/00-iv-store.js#L82), [version](../../../src/band/track-browser.js#L267), [single draft file](../../../src/band/track-browser.js#L158), [Stand](../../../src/stand/stand.js#L172) and [Jam](../../../src/page/module/08-jam-boot.js#L449). Some old slots remain readable even though [Jam now strips a nested song](../../../src/page/module/08-jam-boot.js#L951). |

[Recovery check](../../../render/face/tools/saves/copies.cjs) compares eleven representations per chart. They are a journal, the nine supported locations in a format-1 backup and the song inside a standalone Jam draft. Every representation must serialize back to its independent input. Each distinct song then goes through `stage.openSong` once, rotating the source. It has an external [Rhythm Station beat](../../../src/page/band/06-public-api.js#L229). The older band recognised a recovered entry. Its song list exposed only the base. There is no claim that Stage can import these older files or list all their snapshots directly. The single-file check reads the envelope and hands off the chart. It does not exercise the old Jam file picker.

[The page check](../../../render/face/tools/saves/page.cjs) opens the real list buttons for the main matrix and uses both real players. It samples the output node after the count-in, requires a nonzero peak above 0.001 during bar one and waits for the next bar. [The independent checks](../../../render/face/tools/saves/check.cjs) derive root and bass spelling, chord sequence, positions and bar times from the forms, compare the page with the entire scheduled chart, and check the pitch name and MIDI number of every raised note against the open string and fret. The scale-track chord oracle reads the literal bar labels. No test infers the pitches of a full mixed performance from its volume.

[The storage guard](../../../render/face/band.js#L10) can hide attempted writes from a reader in the band's own page. A second document with no app scripts compares the underlying strings after load, open, play and close. It covers every `interval.*` and `iv.*` key, including added and removed keys, and the exact serialized `mine`, `over`, `drafts` and `revisions` fields in `interval-stage`. The whole Stage preference record changes by design when it [remembers the current song](../../../render/face/stage.js#L222). The checks use the writer's compact JSON for that record. They do not claim preservation of arbitrary whitespace in hand-edited Stage JSON.

## What Claude can join

Take the branch once. The both-takes merge is included. **The following fixes exist only as test fixtures.** [Exact keep.js patch](../../../render/face/tools/saves/keep.patch) and [exact stage.js lines](../../../render/face/tools/saves/stage.patch) apply together to bf04732. Review in a scratch checkout, especially with any later Stage or ink work.

1. Keep an unreadable shelf untouched, put this window in memory-only mode and show a warning. Opening an empty new shelf still works. Repair or recover the original separately and reload before writing. Nothing here reconstructs damaged bytes.
2. Accept held slots and long written sections. Reject the malformed imports in the table. Leave damaged neighbours in storage, show a reason and list the good ones. Offer to save a copy of a restored draft whose older original is absent. Keep the draft itself.
3. Apply the existing revision and sibling rules to `over:` IDs too, marking rescued tracks kept so the recent-track limit cannot evict them. My label choice for a rescued scale track is **Take 2**, consistent with the [new labels](../../../render/face/stage.js#L337) and [comparison buttons](../../../render/face/stage.js#L328) already on ordinary songs. The stored title stays unchanged.

[The full lines to change in Stage](../../../render/face/tools/saves/stage.patch) include these exact insertions. Keep the existing `...takes()` call. In the Songs panel the recovery row only offers a copy. It needs an explicit press.

```js
const overTitle = t => {
  const take = store.over?.find(x => x.id === t.id)?.take;
  return take ? `${t.title} · Take ${take}` : t.title;
};
```

From a scratch checkout of this branch, after review, apply the two files and repeat the tests **without** `PROPOSAL`. The rehearsal switches the served modules only in Playwright's disposable contexts. The normal run uses the checkout as it stands.

```sh
git apply --check dev/render/face/tools/saves/keep.patch dev/render/face/tools/saves/stage.patch
git apply dev/render/face/tools/saves/keep.patch dev/render/face/tools/saves/stage.patch
```

## Pictures

The flat renderer in Cloud shows the split bar in daylight and the same shelf at night. I could distinguish the two chord cells at both sizes. On the starting revision [both rows had identical titles](astra-saved-songs/before.jpg). In the new screenshots, the upstream change labels the other take and locates the first difference at bar two. I kept the page's own wording.

| Size | Day | Night |
|---|---|---|
| 3440 × 1440 | [Split bar](astra-saved-songs/3440-day.jpg) | [Songs](astra-saved-songs/3440-night.jpg) |
| 1720 × 900 | [Split bar](astra-saved-songs/1720-day.jpg) | [Songs](astra-saved-songs/1720-night.jpg) |

## Commands and selected output

I used Node 24.22.3, Playwright 1.62.1 and Chromium 156.0.8078.79 on Linux. Run from the repository root. The launcher accepts `CHROME`, `PW` and `PORT`. Use a server in another terminal. With the server below running, use `CHROME=/usr/bin/chromium PORT=41764 node dev/render/face/tools/saves.cjs` to repeat the whole suite except pictures. By default it runs 500 of each form and fails if any part fails. Run the two fast safety checks first when deciding about real data.

The first run used `node dev/render/face/serve.mjs 41760` at `ed9ede1`. The second used port 41764 in a separate checkout of `bf04732`. This avoided changing a file while a browser was loading it. Selected output below preserves failures.

```text
$ node dev/render/face/serve.mjs 41764
The page: http://127.0.0.1:41764/stage.html
Face alone: http://127.0.0.1:41764/
The studio sounds are not available: Cannot find module '/workspace/scratch/current/dev/tools/loudness.mjs' imported from /workspace/scratch/current/dev/ensemble/host.mjs
The new band plays the app’s own recordings: the sample library is not where I looked.

$ export CHROME=/usr/bin/chromium PORT=41764
$ PART=risks node dev/render/face/tools/saves.cjs
Planted faults caught: 13
Restore: Brought back. 7 songs and tracks were added to what was here, and your settings are the file’s. One thing in it could not be read and stayed behind.
Songs: error Cannot read properties of undefined (reading 'tonic')
UNSAFE opening replaced truncated interval-stage
UNSAFE no warning for unreadable Stage storage
UNSAFE restore accepted an incomplete scale track
UNSAFE restore lost a valid hold
UNSAFE restore accepted object meter
UNSAFE restore accepted five chords
UNSAFE restore accepted missing count
UNSAFE restore accepted bare chord
UNSAFE restore accepted empty roman
UNSAFE wrong refusal count
UNSAFE restored draft missing from Songs without the old library
UNSAFE damaged legacy entry hides a good song
UNSAFE no reason for three damaged songs
AssertionError [ERR_ASSERTION]: safety defects

$ PART=track-windows node dev/render/face/tools/saves.cjs
Planted faults caught: 13
Track after two edits: 144
Track after two restores: 144
AssertionError [ERR_ASSERTION]: lost competing scale-track edit

$ PART=damage node dev/render/face/tools/saves.cjs
Planted faults caught: 13
Legacy shelf: 2 damaged entries filtered silently, control present
9 legacy backup paths: Section 1, bar 2 has more than four chords. Keep this backup. Nothing was restored.
4 bad envelopes: not-json, empty, not-interval, newer
512 refused individually and in one mixed file: missing title, missing key, missing tonic, no sections, missing section, missing chords, root is text, missing quality
Brought back. One song or track was added to what was here, and your settings are the file’s. 512 things in it could not be read and stayed behind.

$ PART=windows node dev/render/face/tools/saves.cjs
Planted faults caught: 13
Two windows · saved copy and draft · two restores · all six versions reopened byte-for-byte

$ SHOTS=/workspace/scratch/current-shots PART=pictures node dev/render/face/tools/saves.cjs
Planted faults caught: 13
3440-day.jpg saved bytes unchanged
3440-night.jpg saved bytes unchanged
1720-day.jpg saved bytes unchanged
1720-night.jpg saved bytes unchanged

$ PROPOSAL=1 CASES=2 JOBS=1 node dev/render/face/tools/saves.cjs
Planted faults caught: 13
REHEARSAL ONLY: keep.patch and stage.patch served in disposable contexts
Batch 0 2 10 opened and played 144 chords 375 notes
Total 10 opened and played 144 chords 375 notes
Batch 0 2 2 opened and played 8 chords 63 notes
Total 2 opened and played 8 chords 63 notes
Batch 0 2 2 opened and played 4 chords 97 notes
Total 2 opened and played 4 chords 97 notes
Recovery: 2 × 11 containers matched; 2 distinct songs opened and played, 6 chords, 68 notes
Legacy shelf: 2 damaged entries filtered silently, control present
9 legacy backup paths: Section 1, bar 2 has more than four chords. Keep this backup. Nothing was restored.
4 bad envelopes: not-json, empty, not-interval, newer
512 refused individually and in one mixed file: missing title, missing key, missing tonic, no sections, missing section, missing chords, root is text, missing quality
Brought back. One song or track was added to what was here, and your settings are the file’s. 512 things in it could not be read and stayed behind.
Two windows · saved copy and draft · two restores · all six versions reopened byte-for-byte
Track after two edits: 133, 144
Track after two restores: 120, 133, 144
Three scale-track versions reopened
Restore: Brought back. 2 songs and tracks were added to what was here, and your settings are the file’s. 6 things in it could not be read and stayed behind.
```

The first two commands after the export exited 1. Damage, windows, pictures and the full two-case rehearsal exited 0. The proposal worked on a small sample and on the safety failures. Its wider compatibility remains to be checked. Nothing in the rehearsal installs a fix.

### Playback runs

[Batch output](astra-saved-songs/batches.txt) gives the start index, number per form, number opened, chord count and raised-note count. The ranges below include interrupted runs. I counted only completed batches and checked the ranges for overlaps and gaps. The original matrix used the server on 41760. For a fresh run omit FIRST and CASES and run each PART once. The number of cases in a browser context changed during testing. The song and track checks stay separate.

```sh
cd dev/render/face/tools
export CHROME=/usr/bin/chromium PORT=41760 TRACE=1
PART=songs  JOBS=3 CASES=100 node saves.cjs
PART=songs  JOBS=4 FIRST=72  CASES=428 node saves.cjs
PART=songs  JOBS=2 FIRST=216 CASES=284 node saves.cjs
PART=songs  JOBS=2 FIRST=240 CASES=260 node saves.cjs
PART=tracks JOBS=2 CASES=500 node saves.cjs
PART=tracks JOBS=1 FIRST=192 CASES=168 node saves.cjs
PART=tracks JOBS=1 FIRST=360 CASES=140 node saves.cjs
PART=next   JOBS=1 CASES=12 node saves.cjs
PART=next   JOBS=2 FIRST=12 CASES=488 node saves.cjs
PART=copies CASES=500 node saves.cjs
export PORT=41764
for i in 372 408 432; do PART=songs FIRST=$i CASES=12 JOBS=1 node saves.cjs; done
```

The independent note check initially stopped on `note B𝄫`. I added arithmetic for double flats and sharps and added a false double flat to the planted faults. Under concurrent loads the first observation sometimes saw the second or third chord of a split bar. Other runs reported `silent first bar` for a song, a draft and a scale track. I kept the peak, first-event, timing and storage assertions. Every affected range passed a complete repeat. The last three used one worker on the new revision. Load is a plausible explanation. I cannot distinguish scheduling delay in the browser check from a problem in the audio path in those failed runs. An additional assertion checks the end time of the final bar. It ran on the recovery set and song batches from index 216 onward. Earlier batches checked all bar starts.

The first scale comparison also exposed a test error. It expected one written pass. The actual transport schedules multiple passes. The test now computes and requires every pass. The first scale restore rehearsal assumed the newly restored track would be last. [The list merge](../../../render/face/keep.js#L8) puts new rows first. The check requires the exact order, IDs, take numbers and serialized forms.

### Faults and existing tests

[Thirteen mutations](../../../render/face/tools/saves/check.cjs) include a changed legacy byte, Stage whitespace, a missing chord, wrong pitch, fret, bass, draft selection, level, bar boundary, elapsed time, final duration and mute. A separate destructive mutation is served only to a disposable browser. It removes the sibling-saving condition. The two-window test must fail there.

```text
$ node --test --test-reporter=spec dev/render/face/tools/takes.cjs
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 243.315105

$ node dev/render/face/tools/write.cjs
checks 56 failed 0

$ CHROME=/usr/bin/chromium PORT=41764 node dev/render/face/tools/takes-page.cjs
Aligned browser writes · 20 pairs retained
Two closed windows · C Dm Em G / Cmaj7 Dm Em F
Nonzero band output after count-in · bar 1 · C
Nonzero band output after count-in · bar 1 · Cmaj7
Earlier backup restored twice · three versions
Incomplete paste flagged · no page errors

$ DROP_TAKE=1 CHROME=/usr/bin/chromium PORT=41764 PART=windows node dev/render/face/tools/saves.cjs
Planted faults caught: 13
AssertionError [ERR_ASSERTION]: me:my3ag26d take numbers
+ actual - expected

+ []
- [
-   2
- ]
```

### Limits

I measured Web Audio in muted Chromium. I did not listen. I did not check a PC interface, the studio sample library, RTX tracing or the view from a chair. The `flat&light` runs exercise real playback with the app's available fallback instruments. I checked the first sounding bar and the plan for the rest. I did not audition entire charts, prove the musical character of a beat, or verify the sound of each muted part independently. The bad inputs cover particular faults. Unknown qualities, arbitrary damaged settings, data already lost, unsupported historic forks, an OS crash during a write and every possible event order between processes remain unproved.

My recommendation is to preserve separate copies of the existing browser profile, the older library export and any Stage export before using the real library. In particular, do not open Stage merely to make that first copy if there is any chance the record is damaged. Start with a closed-browser profile copy. Run both safety gates on a throwaway profile after integration before considering a real one.
