# Return to the same music

14 December 2026 · [Milestone 1 delivery order](next-phase.md#delivery-order) · [Original acceptance criteria](actions.psv) · **Local web build, release on hold**

The first four actions in the current group are implemented locally. The most important fix protects an open song. With a C major loop loaded, following **Natural minor → A minor on the neck** used to rewrite the saved song to A major. The neck now labels the example separately. Jam offers Am–Dm–Am–Dm as a four-bar preview. Saving a new song takes an explicit **Keep as new**.

## B6 · Follow a definition and come back

| Example on the neck | Temporary backing | Back at the definition |
|---|---|---|
| [![The shared key remains C major above an A minor example](returns/neck.png)](returns/neck.png) | [![Jam previews four bars in A minor](returns/jam.png)](returns/jam.png) | [![The original link has focus on the Natural minor card](returns/return.png)](returns/return.png) |

1. Select the third bar of a stopped song. In Library, open Terms and choose Natural minor. Follow the neck link, keep one string and fret for comparison, then select a second note.
2. Follow Jam and play the preview. Press Escape or choose Back to neck. Check that playback stops and both contacts survive. Browser Forward reopens the silent preview. Discard clears it.
3. Return through the definition. Closing the card returns focus to the word. Back through the Library visits reaches the selected bar. The test compares the active song, stored song, key and selection before and after all four keyed examples, including both pentatonic scales and the blues scale.

The [return tests](../../../tests/return_flow.cjs) also cover a sentence in B03, the guitar reading in B11R, a related term, a Home pin, an E33 table cell and a B04 lesson preview. A visit can restore focus and scroll within this tab. Only an opaque identifier goes into history. Up to 64 origins stay in memory. A reload or copied URL does not recover that trail. A live band or different song and section never receives an old cursor.

## B7 · Find the chord before changing the key

| Search | First action |
|---|---|
| Am or A minor | Open Am in the Chord book. Arrow Down selects the separate key change. |
| C♯ or Db | Open the requested spelling. Local filters can match its equivalent. |
| buzzing, tune, change chords | Open Fix buzzing strings, Tune by ear or Change chords, respectively. |

The [search tests](../../../tests/search_flow.cjs) cover Enter, arrows, query retention, empty results, Practice level and a blocked reading download. Terms can load independently. The Practice tuning path requested no microphone. Track results have their own checks. [See the A minor results](returns/find.png). On narrow screens the filter row scrolls horizontally. A long list previously cut off the filter labels.

## C9 · Reach a track in landscape

At 808 × 325 the previous sheet showed the title, jobs and filters. The revised layout puts the results alongside them. Both captures show the first view before scrolling.

| Before | After |
|---|---|
| [![The first result is below the screen](returns/track-before.png)](returns/track-before.png) | [![Hear it and the search field both fit](returns/track-after.png)](returns/track-after.png) |

| Control, bottom edge in CSS pixels | Before | After |
|---|---:|---:|
| Search | 359 | 302 |
| First Hear it | 534 | 160 |
| Hear it after searching for two chords | 514 | 113 |
| Saved version action | 241 | 248 |

In one paired local trial, search entry to preview took 1,708 ms before and 1,783 ms after. Versions to a restored, settled song took 624 ms and 488 ms. The integrated build repeated those tasks in 1,780 ms and 417 ms. The layout improvement is clear. These timings include browser and loading work and do not establish a speed gain. Measure player time and first audible sound separately on a device.

The [track tests](../../../tests/track_flow.cjs) check that changing filters cancels the previous audition, Enter reaches Hear it, arrows change rows and Tab stays within the active row's controls. They also cover renaming, MIDI export, saved versions, cancellation, failed downloads and the edited draft.

## C10 · Reset one preference

[Settings → Data → Reset one setting](returns/settings.png) replaces the broad reset button. Choose theme, motion, study light, term cards or fret spacing. Review the default before confirming. Cancel keeps the existing values. A failed write leaves the previous value in place and allows a retry.

The [Settings tests](../../../tests/settings_flow.cjs) exercise a left-handed ukulele with capo, a muted player, an unfinished draft and practice progress. The reset preserves them through reload. Preference edits merge with the latest stored preferences independently of instrument changes. The existing programmatic reset remains available. The cross-tab test covers sequential stale edits. Simultaneous writes still need separate verification.

## Verification

Local integration/dec11 at bc21e71 with concurrent uncommitted work. Hashes identify the tested pages, including the accompanying renderer work. The earlier [implementation](implementation.md) and [audit](README.md) retain their original measurements.

| Page | SHA-256 of index.html |
|---|---|
| Before this group | `e32096bf7c4e4cecaf469fc61030172f3f306532f0825a7e08cf1d8739658356` |
| With Find filter spacing and the integrated renderer | `779b2583904d67ca39a1dd4db48b0bc799b634fbc0a18653cc3aab92024b1d52` |

| Check | Result |
|---|---|
| Source and assembly | Generated files match the sources. The live library check found 183 readings, 209 examples and 11 advisories. Corpus preservation passed 5/5. The staging dry run left 12 staged items and four existing warnings. |
| Private snapshot | The original list omitted inputs needed by three tests. The [snapshot tool](../../../tools/candidate.mjs) now includes five performance modules, three ukulele fixtures and both ignore files. Two builds and the Python checks agreed. The corrected copy passed all six Node suites, including 106/106 tests. |
| Main flows | Muted Chrome passed 10 return, 5 search, 8 Settings and 8 track checks. The paired theme check also covered B04, Settings and all 40 distinct E33 chart headings. |
| [Cold starts](returns/cold.json) | All five places opened in both themes without requesting recordings. All twelve instrument and starting-choice combinations reached the intended destination and daily set. A run spanning a build change was rejected and repeated on frozen files. |
| Browser runner | **13/14 suites, 100/101 tests.** Circle sketch recovery exceeded the 20-second action limit. Keep this failure open. The earlier page `5c3b7ea4e00ca2b8` passed 14/14 before the last Find spacing and renderer updates. |

### Circle recovery still needs a timing fix

The [Jam handoff test](../../../tests/jam_handoff.cjs) opens Circle, sends four chords to Jam, plays and stops them, refuses a write, retries, reloads the saved song, edits its second bar and uses Undo. In the full run Chrome timed out after clicking Audition. In separate runs it reached the correct saved song after reload, then timed out on Write or the bar. A diagnostic saw the first page script on reload at 26.65 seconds into that navigation. The other eleven Jam tests passed. A disposable copy of the suite with WebGL disabled passed 12/12.

An instrumented copy with a 90-second allowance per action finished in 60.17 seconds with normal graphics on an RTX 4080. On the first reload, the script started at 26.66 seconds and the browser then reported a 28.22-second long task. Write received the click at 55.37 seconds. The next two reloads reached the script in 104 and 33 ms. The edited chords, Undo and reopening in a second tab all passed. This diagnostic leaves the standard failure open.

Recheck cold graphics startup and repeated reloads on the same PC with the standard clock. Compare the first interaction and the first rendered frame after each reload. Disabling WebGL changes the result here. These observations do not isolate a shader, driver or browser cause. The normal runner and its limits are unchanged.

Run from the checkout root with the project build and browser dependencies available. The last two checks use disposable output by default.

```sh
node dev/tools/build_node.mjs check
node dev/tools/candidate.mjs
node dev/tests/run.mjs
node dev/tests/run.mjs --browser
node --test --test-name-pattern=recover dev/tests/jam_handoff.cjs
node dev/project/audit/dec14-roadmap/check-cold.mjs
node dev/project/audit/dec14-roadmap/ux-check.cjs
```

**Remaining checks.** Android's [activity](../../../android/src/IntervalActivity.java) delegates Back to WebView history. Repeat the return sequence with hardware and gesture Back, the software keyboard, TalkBack and an interrupted preview on an installed build. Check task time with a player, test a cold restart and rehearse backup recovery and rollback. The next group in the [delivery order](next-phase.md#delivery-order) covers C1–C5, including assistive technology, directional labels and activation consistency. No installation, listening verdict or deployment is claimed here.
