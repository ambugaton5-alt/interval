# Can a player finish today and know what to do tomorrow?

[Audit summary](README.md) · [Song and playback findings](music.md) · [Remaining work](roadmap.md) · [Checks](verification.md)

The first screen gives a much stronger impression of consistency than the underlying record supports. One daily plan supplies the order and the summary. One exercise can still produce multiple grades, produce no usable next step, or finish with a review that never reached storage.

## What to keep

- Cold tempo and saved tempo agreed across the initial places in the Chrome checks. A Jam link with an explicit tempo took precedence. Preserve the distinction between a player's metronome range and Jam's supported range.
- Stand and Practice share a three-row plan with a day key, Start, Resume, Again and progress. Practice can stay on its exercise and course overview with a compact return action. Do not reintroduce a second queue.
- Standard Note Finder had twelve accessible tap targets in the tested viewports, including 320 × 600 and short landscape. The 375 px test resumed at the next question after a reveal and reload. Showing every answer earned no credit. That is useful evidence for this drill.
- Current protections include invalidating some late microphone requests, disconnect handling, requiring real counts for grades, and preserving old history. Several failures below occur when two individually reasonable pieces interact.

## P1. A self-rated round can strand the daily set

**Reproduced in Chrome.** Seed the first choice as new, open Home and change round two once. It becomes Gap Click. Enter with no microphone, start the eight bars and choose “It vanished”. Return to Home. The round is started, unfinished, and its Change button has disappeared. A positive self-assessment is the strongest response this route allows. The player can use other tools but cannot complete this set through that route.

[Daily selection](../../../src/page/module/07-library-stand-practice.js) lines 680–697 admits `keep-time`, and 769–775 and 813 prevent changes after start. [Time](../../../../play.js) lines 1782–84 and 2275–78 use self-report without a live microphone. [Practice](../../../../practice.js) lines 379–415 correctly reserves daily completion for a graded pass. A source probe with a returning player's Scale Shapes level 3 also left the row open after correct taps and a positive self-rating. Compare Practice line 586, [exercise definitions](../../../src/lenses/engine/exercises.js) 259–288 and [lens grading](../../../src/lenses/src/practice.js) 202–206, 240–245.

**Repair and test.** Give the planner each level's available response types and actual completion condition. Keep Gap Click accessible as a listening exercise. Offer an assessed alternative or an explicit ungraded way to replace that round, including already-started saved rows. Never manufacture a correct answer to make the set advance. For each starting choice, family, eligible level and Change option, finish with taps alone or exercise the fallback. Repeat after reload. The current [Again test](../../../tests/today.cjs) around 175–189 sets `row.done=true` itself. It cannot prove a player can get there.

## P2. Stop can produce two failures or a pass

**Reproduced in Chrome.** On a play starter, open Target the Chord level 2. Start Wait and immediately press Stop without tapping. The review engine recorded two independent failures at 0/8 under `lens.E14` and `practice:land`, each due six hours later. Both records had the same attempt ID. A source probe with six correct first responses followed by Stop before the seventh prompt returned 6/8 and passed the 75% threshold.

[End of round](../../../src/lenses/src/practice.js) 443–463 deliberately scores against the full length even after an early stop. The early flag prevents one completion callback, but drawing the result calls `record` at 206. Lines 240–266 decide independence and emit an outcome. The outer [Practice listener](../../../../practice.js) 967–982 records it again. Full-length scoring blocks a one-hit pass, but it still lets an interruption become evidence.

**Repair and test.** Distinguish a completed round, an explicit submission and a cancelled round. Store progress on Stop. Never have rendering write a result. Exercise Stop at 0, 1, 5, 6 and 7 of 8, during the wait for the next chord and at the end. Check history, due time, course and set together before and after resume. A finished 6/8 may pass under the present rule. Stopping with two unheard prompts should preserve the opportunity to answer.

## P3. One attempt can inflate the review total

**Reproduced in Chrome.** Open `#/practice/find-note?level=1&from=library%2FB11R` and complete one perfect round. B11R actually contains a level-one Note Finder tool. The global right counter became 2. The exercise and the reading each stored the same attempt. A separate source probe with five correct answers and one reveal produced a practice ratio of .833 and a perfect reading ratio. This is a second effect of the identity problem in P2.

[Practice](../../../../practice.js) 398–403, 1542–1577 derives the attempt from drill, level and seed, then awards the referring reading on a pass. [Review engine](../../../src/page/module/07-library-stand-practice.js) 1696 and 1741–1766 deduplicates within one item and increments global totals for each item. A syntactically valid `from=library/…` is enough to attribute a pass. It does not verify a lesson objective. [Read tools](../../../../readtools.js) 286–290 and 611–616 constructs real return links.

**Decision to make explicit.** It is useful for a lesson and a drill to both show progress. Count the unique attempt once. Let the lesson reference that result with its original assistance and score. Check an actual lesson objective before declaring a reading learned. If the intended metric is completed objectives, label that separately. Test assisted, mixed and independent passes, repeated dispatch, a stale link and two tabs. The identical ID must be traceable through every view.

## P4. A completed set can lose the review it promises

**Reproduced in Chrome with injected storage refusal.** Reject only the write to `interval.srs.v1`. Complete Note Finder correctly. The browser refused one write, persisted the row as done, returned `unsaved=false` and had no review on reload. With the refusal reversed, a source probe retained the review and an unfinished practice row.

[Review writer](../../../src/page/module/07-library-stand-practice.js) 1677–1683 ignores the storage result. The independent daily writer at 661–667 only knows whether its own key succeeded. [Practice](../../../../practice.js) 398–415 updates both without a recoverable transaction. A second source probe opened two lens stores, added a review in A, then saved a tool change from B. The persisted review count fell from one to zero. See [lens store](../../../src/lenses/engine/content.js) 160–193 and [tool](../../../src/lenses/src/tool.js) 20–31.

**Repair and test.** Persist one immutable attempt first. Derive or replay dependent changes by ID. If the first write itself fails, keep the attempt in memory with a visible retry. Merge against the current persisted revision. Inject a failure at each write, reload between writes, replay twice, change a tool from a second tab, and compare count, latest row, due date and unsaved status. Include a full disk and a generic rejected write as separate cases.

## P5. Tomorrow's plan can skip every due level

**Reproduced with synthetic dates and state.** Give Note Finder level 1 a perfect score and make that level due on the next day. Its level-one reason reads “Due review”, but the next set can choose level 2 as “Not tried yet”. With three simulated perfect beginner rounds on December 14 and a clock advance of 24 hours and one minute, the set offered Note Finder 2, Tonal Gravity 1 and Target the Chord 2. None was the original due pair. This probes the planner. It does not claim that a human completed all three rounds.

[Daily planner](../../../src/page/module/07-library-stand-practice.js) 673–707 chooses a suggested level before scoring need. The third slot rotates by day. Review intervals are recorded by level at 1727–1738. The [lens queue](../../../src/lenses/engine/content.js) 175–193 also has its own schedule. A fresh variation may be valuable for transfer, but it cannot by itself verify retrieval of a specific due item.

**Repair and test.** Select eligible due pairs before proposing progression. Show the player where remaining due work lives if the set is full. Give each review a stable objective, instrument, tuning, question identity and support conditions. Label deliberate variation. Try the evening before and morning after midnight, exactly before and after due time, a second local profile, and a change from guitar to banjo. Retain history and refresh the instrument-specific explanation. The starter stores the instrument and tuning, but lines 714–730 and 763–765 can preserve an old “On your guitar” reason.

## P6. The drill can use a different clock or sound after Stop

**Reproduced using a stub clock.** At context tempo 117, Rhythm Dictation scheduled 84 bpm. Stop before clock readiness and then release readiness. The probe still received eight click and six strum schedules. [Time and ear training](../../../../play.js) 502–509, 627–632, 2060 and 2105–2121 contain the path. Compare the guarded start near 2212. Partial answers stay local until the end at 2164–2175. [Echo and playback](../../../../practice.js) 1437–1446 and 1526–1541 also contain delayed starts and fixed 80/96 bpm prompt rules.

**Repair and test.** A deliberate reference tempo can help teaching. Label it before playback and keep the shared clock unchanged. Otherwise follow the shared pulse. Give each pending start an owner and invalidate it on Stop, Back, a new attempt and navigation. Record each answered step. Measure scheduled attacks and actual audio-clock times under delayed readiness. Confirm no attack survives cancellation and resuming opens the next unanswered question. Preserve release tails belonging to earlier music.

## P7. A preference can claim the microphone is listening when it is off

**Reproduced with mock media objects only.** Backgrounding stopped the live input. Returning left the preference true while the listener was off. The line still offered “Listening. Play, don’t tap.” A simulated failure creating the audio graph after a grant left the stream outside the object that Stop cleans up. A delayed grant after close correctly stopped the tracks, but the later view render could still run after the active drill had been cleared. No physical microphone was opened.

See [Practice](../../../../practice.js) 465–502, 550–551, 862–884. The stream is assigned to the cleanup object at 489 after several operations that can fail. The menu reads preference as well as live state. The async callback renders after the await.

**Repair and test.** Assign cleanup responsibility as soon as a stream arrives. Handle errors at each setup step. Cancel both the request and the view callback on exit. Show actual live, starting, denied, disconnected or off state. Return to Tap with a visible way to restart. Exercise background, deny, late resolve, graph exception, repeated toggles, Wait and native Back. Assert zero live tracks after each exit and no spontaneous prompt on return.

## P8. A landmark can reveal the entire answer

**Engine probe.** In C major, `#/practice/lens.P01.3?fresh=1`, E01 support 2, the labelled anchor sometimes equals the only correct contact. Across seeds 1–1000 with actual instrument data, the reviewer counted 20 such cases on standard guitar, 114 on standard bass, 95 on high-G ukulele and 120 on open-G banjo. Example seeds were 90, 29, 19 and 1 respectively. These counts describe generated tasks. Screen and screen-reader checks on the seeded cases are still needed.

See [lesson program](../../../src/lenses/engine/content.js) 105, [task generator](../../../src/lenses/engine/exercises.js) 73–87, [scene](../../../src/lenses/src/core.js) 102–110 and [grading](../../../src/lenses/src/practice.js) 235–245. Choose an anchor outside the answer set or mark the attempt guided. Also inspect the default scale map on the “nothing lit” Target the Chord level. A scale label and a highlighted answer have different meanings. Check visible marks, keyboard names, accessibility tree, help, resize and release. Preserve the working ordinary Note Finder mask.

## P9. Retry and course credit can change the question

**Source and state probes.** The delayed Practice load retry can call the opener with empty options while the URL still names a level, today, course, custom set or referring lesson. Switching from course step five to level one and passing that level credited both the requested and the completed step in the fixture. Inspect [Practice opening](../../../src/page/module/07-library-stand-practice.js) 2212 and 2241–2243, [level and course logic](../../../../practice.js) 405–410 and 747–756.

Preserve the full request through retry. At grading time compare the completed exercise, level and conditions with the named step. Show which activity counted. Check Back, course resume, offline retry and a different drill with a shared prerequisite.

## Acceptance walk

Start with a clean local profile. Choose an instrument and intent, open Home and verify the same set and tempo in Practice. Decline the mic. Swap a row, answer once, ask for help, then leave while the next sound is loading. Resume from the other place. Confirm the next question, a silent cancelled prompt and an uncredited reveal. Finish each row through its actual controls. Reject one review write and recover it. Reopen tomorrow at the due time and retrieve the intended level. Run the same walk with a keyboard, reader, small touch screen and a background interruption. Record what the player could actually do separately from the automated state checks.
