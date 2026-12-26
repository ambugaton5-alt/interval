# Second look at One Neck

Job 9 · `codex/second-look` · based on `one-neck` at `62baca181ae47002979bbd3fd6595878c044787f`

**47 reproduced findings, ranked by harm to the player.** The highest risk is losing a song after the page says it was saved. Even a normal volume change in another tab can do it. The four existing Node checks passed. The probes below exercise additional combinations, failures and transitions.

I read [ONE-NECK.md](../../../render/face/ONE-NECK.md), [OVER.md](../../../render/face/OVER.md) and all 13 requested modules in full. The remote advanced during review. I rebased the report branch, read the additions and changes, and reran the checks at the new tip. On a fresh check after the push, GitHub still pointed to the same commit. All 15 files matched the reviewed versions. I replayed the earlier proofs and added the speed check in finding 30.

I used the return guarantees in [ONE-NECK.md:12,47](../../../render/face/ONE-NECK.md#L12) and the rule for showing chord changes at line 15. Source links point to the first cited line. Each proof link leads to a runnable command and its observed output. The steps describe how to reach the code from the page. I ran the checks in Node.

## Lost work and settings

### 1. A second tab can erase a saved song

Open two tabs before saving. In A use **Save a copy**. In B change the volume. Reload A. The fresh page goes from one saved song to zero. Each tab reads `interval-stage` once. B writes its whole older copy when saving a single setting, removing A’s new `mine` entry. This also works with a successful storage write in both tabs.

[stage.js:13,67–68,381,506](../../../render/face/stage.js#L13) · [Proof 1](#proof-1)

### 2. A failed save still says the song is safe

With storage full, paste a song into **Write your own** and choose **Hand it to the band**. The page clears the working draft. The page catches the storage error and still tells the player it kept the song under Yours. The song count is one in memory and zero on reopening. The only remaining copy can disappear when the tab closes.

[stage.js:13,381,386](../../../render/face/stage.js#L13) · [Proof 1](#proof-1)

### 3. Bring one back skips kept tracks and settings

Keep a D Dorian track, set Each time round, bass and Count in, favorite a song and choose **Settings → Save to a file**. Bring it back on an empty page. The file contains the kept track and settings. The app announces success and restores the favorite, but the track shelf, round settings, desk and count-in flag are missing. Restore imports only songs, pins, favorites, drafts and drills. The file still contains the data.

[stage.js:339,419–420](../../../render/face/stage.js#L339) · [track.js:11–13,74](../../../render/face/track.js#L11) · [Proof 2](#proof-2)

### 4. The 25th changed song drops the first draft

Add a bar to each of 25 distinct catalogue or old-app songs without making separate copies. Reopen the first one. The first edit was saved, then disappeared. Each new draft keeps just the last 24 entries. The probe uses 25 synthetic old-app IDs. Only the new page’s drafts are affected. The old originals and songs created here under `me:` have separate storage.

[stage.js:203,208–209,310–311,365](../../../render/face/stage.js#L203) · [Proof 3 · A8](#proof-3)

### 5. Keep it overwrites the player’s bars above 160 bpm

Open **Three frets, six chords → Keep it**. Replace the first chord with E, raise the tempo to 164, End, reopen the exercise and choose Keep it again. The saved E D E D at 164 becomes A D E D at 76. The page allows 240 and accepts the save at 160. The reader rejects 164, then the tempo change while loading defaults writes them over the player’s save.

[stage.js:67,104–107,252,255,276–278](../../../render/face/stage.js#L67) · [drills.js:49–52,88–90](../../../render/face/drills.js#L49) · [Proof 3 · A6](#proof-3)

### 6. Split it deletes the last chord of a three-chord bar

Paste `C,D,E` as one bar. In Edit choose **Split it**. The button is offered for fewer than four parts. Doubling each entry makes six, then taking the first four leaves C C D D. E disappears. The editor immediately adopts the result, including writing it back to a song created here.

[stage.js:209,393–394,400](../../../render/face/stage.js#L209) · [write.js:7](../../../render/face/write.js#L7) · [Proof 4](#proof-4)

### 7. A drill overwrites the tempo of a kept track

Start a kept D Dorian funk track on bass at 120 bpm. Open **Three frets, six chords**, then choose another song directly from Songs and reopen the track. The saved track is now 96 bpm and the instrument is standard guitar. The exercise’s temporary tempo goes through the track save function. A normal End restores the earlier values. Direct song selection skips that restoration.

[stage.js:67–68,100,204,249–255](../../../render/face/stage.js#L67) · [drills.js:52](../../../render/face/drills.js#L52) · [track.js:13,86](../../../render/face/track.js#L13) · [Proof 3 · A10](#proof-3)

### 8. Switching bands discards the new band’s arrangement

On a song under Yours, give the new band Swing, silence the guitar and set the soloist to Trades fours. Choose the first band and then the new band again. All three settings disappear. The first button deletes the entire `next` object and switching back creates an empty one. For a song created here, adoption saves that deletion to `mine`. Undo can help before a reload.

[track.js:27–28,49–55,61](../../../render/face/track.js#L27) · [stage.js:209–211](../../../render/face/stage.js#L209) · [Proof 5](#proof-5)

## Blocked controls and altered copies

### 9. Write your own can stop the page responding after a band load failure

Let the band load fail and leave **Songs → Write your own** open. The writer schedules another panel draw on every resolved open, including false. Each draw attaches another callback to the same settled promise. The test cuts off the redraws at 100. A single failed fetch scheduled all 100 before the next event-loop turn. Without the cutoff this path keeps queuing microtasks.

[band.js:15–19](../../../render/face/band.js#L15) · [stage.js:309,341,384–385](../../../render/face/stage.js#L309) · [Proof 6](#proof-6)

### 10. The new Band panel retries a failed startup indefinitely

Open Band on a scale track when the new engine cannot start. Failure clears the opening promise and notifies the page. The open panel redraws and immediately calls open again. One panel request starts four attempts in the bounded test. The fourth is where the test stops requesting redraws. A permanent error has no retry limit in this path.

[stage.js:236,315](../../../render/face/stage.js#L236) · [track.js:57–58](../../../render/face/track.js#L57) · [ensemble.js:15](../../../render/face/ensemble.js#L15) · [bands.js:7](../../../render/face/bands.js#L7) · [Proof 7](#proof-7)

### 11. A rejected backup keeps breaking Songs and Settings after reload

Choose **Settings → Bring one back** with `{"data":{"mine":[{}]}}`. The importer writes the empty song before redrawing. The redraw throws, and the caption rejects the file. A fresh read still contains `[{}]` and fails on `x.form.title`. Both panels and the successful band startup path call that same reader. Existing songs need not be erased for the shelf to become inaccessible.

[stage.js:310,339,365,420,514](../../../render/face/stage.js#L310) · [Proof 1](#proof-1)

### 12. Typing chords runs page shortcuts

With a song open, focus the Chords text area and type C, space, slash, m or B. The capture listener prevents every one. C requests Edit, space toggles playback, slash opens Find, m toggles Click and B opens Band. Ctrl-Z also invokes page undo. The guard exempts `input` only. The textarea listener runs too late. G passes as a control. The existing browser check sets the value directly.

[stage.js:386–388,491–496](../../../render/face/stage.js#L386) · [tools/places.cjs:20](../../../render/face/tools/places.cjs#L20) · [Proof 8](#proof-8)

### 13. Undo after adding a bar throws during redraw

With playback stopped, create a one-bar song, Edit, **Add one after**, then Ctrl-Z while still editing. Undo restores one event and clamps the play position to zero. The edit cursor remains 1. Drawing the strip reads `song.events[1].bar` and throws. The probe calls the strip directly after undo because automatic drawing is stubbed.

[stage.js:68,70,147,173,394,400,484,493](../../../render/face/stage.js#L68) · [Proof 3 · A5](#proof-3)

### 14. Deleting the final bar of a track throws after saving the deletion

Stop a four-bar C major pop track, edit the last bar and choose **Take it out**. The page adopts and saves three bars, then redraws while event 3 is still selected. Reading its bar throws. The button catches that error before it can move the cursor, leaving index 3 selected in a three-event song. This test runs the actual button and the failing expression with a synchronous redraw.

[track.js:71–72](../../../render/face/track.js#L71) · [stage.js:68,147,173,209–211,393,484](../../../render/face/stage.js#L68) · [Proof 9](#proof-9)

### 15. Start from throws for scale tracks

Open a D Dorian funk track, then **Songs → Write your own → Start from** the current track. The shared reader supplies bars, but the callback reads the name from `whole().sections[0]`. This track stores text. Only the page’s projection has sections. Accessing index 0 throws before any text is copied.

[stage.js:206,309,389](../../../render/face/stage.js#L206) · [forms.js:3](../../../render/face/forms.js#L3) · [over.js:45,69](../../../render/face/over.js#L45) · [Proof 10](#proof-10)

### 16. Start from changes chords in seven catalogue songs

With the original key selected, use **Start from** and hand the text back unchanged. Of 96 songs, three gain chords from section headings and three lose 6/9 chords. For example, the A in “A Part (Fiddle Form)” becomes a bar, and Late Lunch loses C6/9. The preview flags unread fragments but still accepts the rest. Math Rock 5/8 loses all twelve ♯11 extensions with no warning because the writer takes the simplified symbol. These changes affect the new copy. The check compares chord counts and ♯11 counts only.

[stage.js:386,388–389](../../../render/face/stage.js#L386) · [write.js:20–24](../../../render/face/write.js#L20) · [songs.js:11](../../../render/face/songs.js#L11) · [Proof 10](#proof-10)

### 17. Pasted chords can disappear without a warning

Paste `C,D,E,F,G Imaj7#11` in C. The first bar silently stops at F. The fifth item is cut before validation. The second becomes Cmaj7 because numeral parsing uses the simplified symbol, losing the raised eleventh F♯. The unread list is empty. The probe includes the three-chord bar as a control.

[write.js:21,24](../../../render/face/write.js#L21) · [songs.js:11](../../../render/face/songs.js#L11) · [stage.js:386,388](../../../render/face/stage.js#L386) · [Proof 4](#proof-4)

### 18. Harmonic major is selectable but throws on a track

On a D Dorian funk track choose **Key → Harmonic major**. This enabled menu item reaches rekey without the availability check used to start a track. There is no harmonicMajor entry in MODE. The engine is asked for a mode named “undefined” and rejects it.

[stage.js:177–178](../../../render/face/stage.js#L177) · [track.js:22,27](../../../render/face/track.js#L22) · [over.js:6,23,54–55](../../../render/face/over.js#L6) · [Proof 11](#proof-11)

### 19. An exercise can claim to be playing before a band exists

On the documented `?strum` page, go straight to **Practice → Three frets, six chords**. This mode skips the usual band startup. The drill sets its playing flag and constructs the form before calling band playback. It reads `loopSong` on null and rejects. The band is closed and the drill still reports playing. The same precondition holds while the initial load is pending.

[stage.js:17,255,330,514](../../../render/face/stage.js#L17) · [drills.js:48,65–68](../../../render/face/drills.js#L48) · [band.js:25–26](../../../render/face/band.js#L25) · [Proof 6](#proof-6)

## Playback and band changes

### 20. Stop and Undo can leave the new band in the wrong key

Play C major funk, change Key to D, stop while the change is being processed, undo to C and play again. The probe requests C twice. The player’s song is in C on the first start and D on the second. The worker can apply the change before it replies. Stop invalidates the pending reply but leaves C cached as loaded, so replaying C skips the reload. The probe uses the real Song object and delays the edit reply to force that order.

[stage.js:70,177,209–211](../../../render/face/stage.js#L70) · [ensemble.js:35–46,51–52](../../../render/face/ensemble.js#L35) · [ensemble/live/brain.mjs:41–43](../../../src/ensemble/live/brain.mjs#L41) · [ensemble/live/client.mjs:57–59](../../../src/ensemble/live/client.mjs#L57) · [ensemble/transport.mjs:35](../../../src/ensemble/transport.mjs#L35) · [Proof 12](#proof-12)

### 21. Switching songs leaves a lesson playing through Stop

Start on guitar. In u12 choose **A over Am**, then use Songs to open a different song without first going Back. Play and stop the new song. The page still has ukulele and the drone enabled. A 3,300 ms timer sends MIDI 64 and 60 again after Stop. Opening a song drops the figure through its optional end method. That skips the normal instrument restore and the timer cancellation in `endPiece`. The Stop path also omits that timer.

[stage.js:100,204,221,250,259,262,311](../../../render/face/stage.js#L100) · [hands.js:144–148](../../../render/face/hands.js#L144) · [Proof 3 · A2](#proof-3)

### 22. A lesson rhythm keeps tapping under the song

With a song open, play the u02 rhythm, close the lesson and press the footer Play. The rhythm ID survives and the next timer callback sends two lesson taps while the song is playing. Closing the panel leaves the timer intact. The footer ignores rhythm playback and starts the band directly. A later explicit Stop clears this timer.

[reader.js:39–43](../../../render/face/reader.js#L39) · [stage.js:102–103,215–223,299,304,358](../../../render/face/stage.js#L102) · [Proof 3 · A7](#proof-3)

### 23. Changing bands during loading cancels Play

Press Play, then choose **Band → Played by → The new band** while the first band is still loading its sounds. The switch cancels the old request. It only starts the replacement if the first band already had a playing position. The new band ends up selected, idle and silent. The normal handoff test below checks that switching after playback starts does issue the new play call.

[track.js:53–55](../../../render/face/track.js#L53) · [stage.js:209–211,315–316](../../../render/face/stage.js#L209) · [bands.js:6,11](../../../render/face/bands.js#L6) · [band.js:37–40](../../../render/face/band.js#L37) · [blocks/09-iv-band.js:7631,7887–7897](../../../src/page/blocks/09-iv-band.js#L7631) · [Proof 13](#proof-13)

### 24. Changes made while the first band loads miss the first playback

Start at 80 bpm with guitar on. During “The band is coming in”, raise the tempo to 100 and turn off guitar. The first band still starts at 80 with guitar on. Its initial specification has already been built. Both update handlers require playing status and the pending start never reapplies those changes.

[stage.js:67,104,209,315–316](../../../render/face/stage.js#L67) · [band.js:35–43](../../../render/face/band.js#L35) · [blocks/09-iv-band.js:7842–7853,7887–7897](../../../src/page/blocks/09-iv-band.js#L7842) · [Proof 13](#proof-13)

### 25. Export can give the second song the first song’s tempo

With the new band, play an 80 bpm song, stop, open a different 130 bpm song and choose **Save as MIDI** before playing it. The document sent to the MIDI request says Second, 80. Opening a different song sets the on-screen tempo directly. The new band retains the previous play options after Stop and uses that tempo when preparing the export. The test captures the document at the request boundary.

[stage.js:67,204,377](../../../render/face/stage.js#L67) · [bands.js:14](../../../render/face/bands.js#L14) · [ensemble.js:29,44,51,59–62](../../../render/face/ensemble.js#L29) · [Proof 14](#proof-14)

## Returning to the song

### 26. Back from a play-along can restore the figure’s key and drone

In **Four Chords in G**, use bass at 108 bpm. In u12 open **A over Am**, then the **Am and G** play-along, then Back to the song. The title, position, bass and 108 return. The neck changes from G with the drone off to A with the drone on. The visit saved the figure state before ending the figure. There is no figure, loan or visit left to go back through.

[stage.js:74–76,111,249–250,259,358](../../../render/face/stage.js#L74) · [reader.js:28](../../../render/face/reader.js#L28) · [Proof 3 · A1](#proof-3)

### 27. Moving a temporary loop loses the way back to the song

Drag over two bars of a C song. Stop, pick D under Key and choose **Move the song to D**. The handler reopens the loop as an ordinary selection. It clears the return record and persists the temporary `bars:` ID. Back now returns false. The original song is still saved, but its return path and position are gone. The same handler applies to a lesson loop.

[stage.js:74–75,111,133–136,177–178,202–204,493,506](../../../render/face/stage.js#L74) · [Proof 3 · A9](#proof-3)

### 28. The Mode ruler can take away the return to the original scale

Start **Follow the light** from a major-key song. While the exercise is open, choose Dorian in **Tools → Mode ruler**. Close the panel and press Esc. The tool creates a return record, then ending the exercise restores the previous empty record over it. The neck stays Dorian and `giveBack()` returns false.

[bench.js:58](../../../render/face/bench.js#L58) · [stage.js:71–72,101,249–251,477,493](../../../render/face/stage.js#L71) · [Proof 3 · A4](#proof-3)

### 29. Dragging a practice loop cancels the slower tempo

Open a 92 bpm song, slow it to 64 and drag across two bars. The loop request says 64 but the selected form still says 92. Opening it takes 92 from the form. This is the tempo sent to playback. The selected bars are supposed to keep the same speed.

[stage.js:67,133–136,203–204,218](../../../render/face/stage.js#L67) · [write.js:14–15](../../../render/face/write.js#L14) · [songs.js:27](../../../render/face/songs.js#L27) · [Proof 3 · A9](#proof-3)

### 30. The band speeds up while the display stays at 240 bpm

Start a C major rock track at 240 bpm with fresh practice settings. Choose **Each time round → 10 faster → Every time** and leave the automatic top speed alone. The band schedules 240, 250, 260 and 270 bpm. The footer still reads 240 each time. The controls set a ceiling of 270, but the page model caps incoming speeds at 240. With the previous displayed value already 240, the tempo handler sees no change and sends no correction.

[track.js:40–41](../../../render/face/track.js#L40) · [over.js:90,93](../../../render/face/over.js#L90) · [ensemble/transport.mjs:45,51–55,76–80](../../../src/ensemble/transport.mjs#L45) · [ensemble.js:20,23](../../../render/face/ensemble.js#L20) · [stage.js:21,66–67,104,211,500](../../../render/face/stage.js#L21) · [model.js:29,39](../../../render/face/model.js#L29) · [Proof 24](#proof-24)

### 31. Each time round shows a saved change the band never receives

Choose **Each time round → Up a half step → Every time** and reload with that track selected. The row still says “up a half step”. At startup the page submits the order before opening any song. It sends null. Opening the saved track never resubmits it, so playback requests no drill and no gaps until another selection.

[stage.js:20,499–506](../../../render/face/stage.js#L20) · [track.js:14,31,40](../../../render/face/track.js#L14) · [ensemble.js:45,56](../../../render/face/ensemble.js#L45) · [Proof 15](#proof-15)

### 32. Follow the light leaves the song at the exercise tempo

Start on bass at 108 bpm. Enter **Follow the light**, press Faster once and End. The bass returns at 112. The End handler explicitly keeps the exercise tempo for this one exercise, contrary to the documented return to the original song settings.

[ONE-NECK.md:12,47](../../../render/face/ONE-NECK.md#L12) · [stage.js:104–107,250–251](../../../render/face/stage.js#L104) · [Proof 3 · A4](#proof-3)

## Notes, positions and lesson controls

### 33. Changing figure versions can play the wrong tuning or chord

In E26 **Three tunings, three sounds**, start on Drop D and use the next button below the neck or Right arrow to reach DADGAD. Nine of twelve steps use different pitches from the drawing. The first string shows D4 (62) while the player still uses E4 (64). In u12 advance twice from **A over Am** to **G over G**. The new backing calls for G, D and B. The root remains A and the backing sends E and C. Both navigation paths change only the view index, skipping the tuning and backing setup used by the lesson buttons.

[stage.js:125,259,262,274,494](../../../render/face/stage.js#L125) · [figures.js:14,52,69](../../../render/face/figures.js#L14) · [hands.js:10,125,128](../../../render/face/hands.js#L10) · [Proof 3 · A3](#proof-3)

### 34. Both bands can point to a fret behind the capo

Put a capo at fret 5 on standard guitar. Take the first guitar event on a C major rock track, MIDI 48 (C3). Both position functions select the A string at fret 3 (45 + 3), behind the capo. The low E string at fret 8 (40 + 8) is available. The functions check the string’s starting fret and neck length but omit the capo.

[stage.js:26,450,453,521](../../../render/face/stage.js#L26) · [ensemble.js:84–87](../../../render/face/ensemble.js#L84) · [band.js:67–73](../../../render/face/band.js#L67) · [Proof 16](#proof-16)

### 35. Retuning can turn a lesson’s G chord into a wrong grip

Open B05C **G to C, then D** on standard guitar and let the G grip display. Switch to Drop D in Settings. The cached 320003 now starts on F2 (38 + 3 = 41), down from G2 (40 + 3 = 43). Switching to four-string bass gives two nonnumeric pitches. Recomputing the grip rejects it on both tunings. The cache is attached to the loop without a tuning or string count.

[stage.js:32–36,67,142,339,358](../../../render/face/stage.js#L32) · [loops.js:18–23](../../../render/face/loops.js#L18) · [Proof 17](#proof-17)

### 36. Practice gives different chords from the selected change

Choose **Late Lunch → Practice → Dm9 to G13**. The change generator produces Dm9 to plain G. The quality table has no 13, so the fallback loses the seventh F and thirteenth E. In **Four Chords in G**, D/F♯ to Em becomes D to Em because the displayed bass is separate from the symbol passed to Practice. The probe shows the pair before each chord is repeated.

[stage.js:297,331,333](../../../render/face/stage.js#L297) · [songs.js:11,21](../../../render/face/songs.js#L11) · [Proof 18](#proof-18)

### 37. Starting at the second chord of a split bar starts the first chord

Put C and Dm in the first bar of a scale track. Select Dm, then Play. The page passes segment 1. The new band sends exactly the same chart start for segments 0 and 1. The transport takes a bar number and starts at that bar’s beginning, so C comes first.

[stage.js:154–156,218](../../../render/face/stage.js#L154) · [ensemble.js:43–46](../../../render/face/ensemble.js#L43) · [ensemble/transport.mjs:30–31](../../../src/ensemble/transport.mjs#L30) · [Proof 14](#proof-14)

### 38. A ukulele comparison asks for a fret beyond the neck and can omit the chord’s third

Use high-G ukulele, key C. On the D chord page pick **D shape, fret 12 → Change it to Dmaj7**. The result 14,14,14,16 needs C♯ at fret 16 on a 15-fret neck. The picture filters that fret out but the playback steps retain it. The search allows 22. On **C7 → Open → Cm7**, it returns 0031 (G C G B♭), omitting the required E♭. Missing a required tone only adds a cost. The reachable 3333 contains all four tones.

[stage.js:289–293,327–328](../../../render/face/stage.js#L289) · [changes.js:90–93](../../../render/face/changes.js#L90) · [figures.js:18–19](../../../render/face/figures.js#L18) · [model.js:68](../../../render/face/model.js#L68) · [Proof 19](#proof-19)

### 39. Show it on the neck ignores the lesson’s starting note

From a fresh neck, u09 **One A, four places** calls for the ukulele’s open A. It opens guitar C positions. B06 requests string 3 fret 2, A3, up three semitones to C4. It shows G to B♭. B09 requests B at fret 4 on the G string and shows G. The converter fixes the instrument to standard guitar and never passes the supplied anchor to the model.

[reader.js:24](../../../render/face/reader.js#L24) · [figures.js:59–62](../../../render/face/figures.js#L59) · [stage.js:264](../../../render/face/stage.js#L264) · [readings/u09.md:8,35](../../../corpus/src/readings/u09.md#L8) · [readings/B06.md:131](../../../corpus/src/readings/B06.md#L131) · [readings/B09.md:34](../../../corpus/src/readings/B09.md#L34) · [Proof 20](#proof-20)

### 40. Two mode links both open major

Press **See it on the neck** on the two rule cards in LX-NAMES. Both URLs say major. Rotating harmonic minor to degree 5 gives E Phrygian dominant with F natural. E major uses F♯. Rotating melodic minor to degree 4 gives C Lydian dominant with F♯ and B♭. C major has neither. The link builder only knows the diatonic family.

[reader.js:16,20–21](../../../render/face/reader.js#L16) · [addresses.js:12](../../../render/face/addresses.js#L12) · [stage.js:284](../../../render/face/stage.js#L284) · [Proof 20](#proof-20)

### 41. The Circle plays a different root for V

Set C major pentatonic and press **Hear V fall to I**. The first chord sent is A7. The fifth above C is G, seven semitones up, and ordinary C major sends G7. The circle labels its degrees from major or minor but takes array entry five from the active scale for playback. In C minor pentatonic the same calculation sends B♭m for v, whose root should also be G.

[bench.js:35,38–41,51](../../../render/face/bench.js#L35) · [Proof 21](#proof-21)

### 42. Track explanations can still name the old notes or bars

Move D Phrygian in Prog metal to E Phrygian. The chords change to Em and F but the explanation says E♭ is a half step above home. The flat second above E is F. Separately, drag bars 3–4 of the default A blues shuffle into a loop. Both bars are A7, yet the sentence says IV comes in bar two. The same-mode key change and the shortened loop both retain the old explanation.

[stage.js:136,147,177](../../../render/face/stage.js#L136) · [track.js:27,32](../../../render/face/track.js#L27) · [over.js:54–55,78](../../../render/face/over.js#L54) · [Proof 5](#proof-5)

### 43. The lesson player drops whole strums

In B13 **One string at a time**, six individual picks survive but the final six-string group disappears. In N06 **Inside the shapes you know**, two groups of five and three notes become a three-note fallback. Individual string/fret pairs and drum taps have paths through the converter. Grouped contacts have neither. The bs01 control confirms all twelve drum hits now survive.

[figures.js:50–52,69](../../../render/face/figures.js#L50) · [lab.js:524–550](../../../../lab.js#L524) · [readings/B13.md:148–152](../../../corpus/src/readings/B13.md#L148) · [Proof 20](#proof-20)

### 44. Accented beats vanish from four lessons

The first HV06 **Same tempo, half the feel** pattern has snare accents at 4 and 12 and kick accents at 0, 8 and 10. Both hit lists are empty. The original engine accepts an accent or a hit. Both the new grid and playback require a hit before considering an accent. Counting such omitted entries across states gives 66 in LX-POLY, HV06, HX-DRUMS and HX-POLY.

[reader.js:39–43](../../../render/face/reader.js#L39) · [stage.js:299](../../../render/face/stage.js#L299) · [lab.js:1013–1014](../../../../lab.js#L1013) · [Proof 22](#proof-22)

### 45. Changing a rhythm version leaves the old pattern running

Play u02 **With the rest**, then choose **Without the rest** while it runs. The displayed rim pattern includes 8 and ends at 10. The recorded tap positions still skip 8 and end at 12. The version button redraws the card while the timer still reads the old layers.

[reader.js:39–43](../../../render/face/reader.js#L39) · [stage.js:299,358](../../../render/face/stage.js#L299) · [Proof 22](#proof-22)

### 46. Moving an exercise changes the notes but leaves the old instructions

In Keep it move the key up two frets. **Two boxes, one line** now has B roots in every bar while the caption calls all the diamonds A. **The hand that stays** says string 2 uses only frets 3, 4 and 5. The actual bars use 5, 6, 7 and 6. Both moves are available. The bars are rebuilt while the caption stays fixed.

[stage.js:112,269](../../../render/face/stage.js#L112) · [drills.js:52,57,80,89](../../../render/face/drills.js#L52) · [shape/exercises.js:30,78](../../../render/face/shape/exercises.js#L30) · [Proof 23](#proof-23)

### 47. Lesson chord diagrams disappear or collapse to one position

Open u13 **C major in five places**. None of the five named grips reaches the chart renderer. The same happens to the explicit grips in B12. The reader sends the entire colon suffix to the chord-name parser, which rejects it. For N05 it removes fret suffixes before deduplication, reducing five C positions to one C and three D entries to one D.

[reader.js:31](../../../render/face/reader.js#L31) · [stage.js:358](../../../render/face/stage.js#L358) · [readings/u13.md:28](../../../corpus/src/readings/u13.md#L28) · [Proof 20](#proof-20)

## Not sure

- A1 also writes the temporary ukulele to the saved desk. [stage.js:19–20,68,506](../../../render/face/stage.js#L19) reads that setting at startup. I did not establish whether reloading in the middle of a figure should resume the figure’s instrument or the earlier instrument.

- With the first band the current tempo goes into playback. Save a copy and the MIDI and sound exports use the stored form’s tempo ([stage.js:206,218,377–381](../../../render/face/stage.js#L206) and [band.js:58](../../../render/face/band.js#L58)). I found no rule about whether these should keep a practice tempo, so I left this outside the count.

## What I did not check

No browser, device, microphone, actual audio output, real player storage, rendered export or deployment. The proofs check state, pitches, selected chords, queued calls and error paths. They do not measure audible overlap, browser timing or graphics. I did not run the separate scale-loop audit or try every device, tuning or scheduling order. I left app files and tests unchanged.

## Commands and observed output

Run from the repository root on the commit above using Node 24.22.3. The snippets read the checked-out sources by line number. They leave the checkout untouched. The inventory counts non-trailing lines. The Git output records the initial checkout, the update during review and the fresh fetch after the first report commit. The handoff excerpt is marked separately.

<details>
<summary>Checkout, remote tip and file inventory</summary>

```sh
git fetch --no-tags origin refs/heads/one-neck:refs/remotes/origin/one-neck && git switch -c codex/second-look origin/one-neck && git status -sb && git rev-parse HEAD && node -v
```

```text
From https://github.com/ambugaton5-alt/interval
 * [new branch]      one-neck   -> origin/one-neck
Switched to a new branch 'codex/second-look'
## codex/second-look
e0f5071ab97f26c87c669374ee22d654a9861350
v24.22.3
```

```sh
git fetch --no-tags origin refs/heads/one-neck:refs/remotes/origin/one-neck && git log --oneline HEAD..origin/one-neck && git diff --stat HEAD origin/one-neck -- dev/render/face AGENTS.md content-text.json tracks-v2.json && git ls-tree -r --name-only origin/one-neck -- dev/project/handoffs/jobs/second-look.md
```

```text
From https://github.com/ambugaton5-alt/interval
   e0f5071..62baca1  one-neck   -> origin/one-neck
62baca1 Over a scale: true explanations, the mode's own note in green, lesson checks 3 and 4, the Saturday page [skip ci]
d3aed43 The rest of over-a-scale: the PC's sample library, finished recordings, the careful ear and the band's own tests [skip ci]
a772f00 The over-a-scale branch itself, in place of the page I had put back together [skip ci]
599653d Playing over a scale joins the page: the new band, 59 styles, a soloist, and a chosen scale that stays on the neck [skip ci]
60be589 Make room for playing over a scale: two names it uses [skip ci]
6749adc Play over a scale: the page part of the over-a-scale branch, put back together from its phone copy [skip ci]
3c2a152 Lessons: 29 corrections from lesson checks 1 and 2, drums back in six lessons, whole bars left for an answer [skip ci]
0c227e8 Play over a scale: the new band behind the one-neck page's band door, with its styles, chords, soloist and practice changes [skip ci]
 content-text.json                 |   2 +-
 dev/render/face/ONE-NECK.md       |  15 ++---
 dev/render/face/OVER.md           |  53 ++++++++++++++++++
 dev/render/face/One neck.cmd      |   7 +++
 dev/render/face/SATURDAY.md       |  56 +++++++++++++++++++
 dev/render/face/bands.js          |  14 +++++
 dev/render/face/bench.js          |   6 +-
 dev/render/face/changes.js        |  10 +++-
 dev/render/face/ensemble.js       |  89 +++++++++++++++++++++++++++++
 dev/render/face/figures.js        |  22 ++++++--
 dev/render/face/forms.js          |   9 +++
 dev/render/face/hands.js          |  11 ++--
 dev/render/face/over.js           | 115 ++++++++++++++++++++++++++++++++++++++
 dev/render/face/serve.mjs         |  11 ++--
 dev/render/face/sound.js          |   2 +-
 dev/render/face/stage.css         |   2 +-
 dev/render/face/stage.html        |   2 +-
 dev/render/face/stage.js          | 103 +++++++++++++++++++---------------
 dev/render/face/tools/changes.cjs |   4 +-
 dev/render/face/tools/figures.cjs |   9 ++-
 dev/render/face/tools/over.cjs    |  89 +++++++++++++++++++----------
 dev/render/face/tools/playing.cjs |  32 +++++++++++
 dev/render/face/tools/scale.cjs   |  37 ++++++++++++
 dev/render/face/track.css         |  17 ++++++
 dev/render/face/track.js          |  87 ++++++++++++++++++++++++++++
 25 files changed, 695 insertions(+), 109 deletions(-)
```

```sh
git rebase origin/one-neck && git status -sb && git rev-parse HEAD
```

```text
Successfully rebased and updated refs/heads/codex/second-look.
## codex/second-look
?? dev/project/handoffs/jobs/second-look.md
62baca181ae47002979bbd3fd6595878c044787f
```

```sh
git ls-remote --heads origin refs/heads/one-neck && git rev-parse HEAD && git status -sb
```

```text
62baca181ae47002979bbd3fd6595878c044787f	refs/heads/one-neck
62baca181ae47002979bbd3fd6595878c044787f
## codex/second-look
?? dev/project/handoffs/jobs/second-look.md
```

```sh
git fetch --no-tags origin refs/heads/one-neck:refs/remotes/origin/one-neck && git rev-parse origin/one-neck HEAD^ && git diff --name-status origin/one-neck HEAD && git ls-tree -r --name-only origin/one-neck -- dev/render/face/OVER.md dev/render/face/track.js dev/render/face/over.js dev/render/face/ensemble.js dev/render/face/bands.js && node -v
```

```text
62baca181ae47002979bbd3fd6595878c044787f
62baca181ae47002979bbd3fd6595878c044787f
A	dev/project/handoffs/jobs/second-look.md
dev/render/face/OVER.md
dev/render/face/bands.js
dev/render/face/ensemble.js
dev/render/face/over.js
dev/render/face/track.js
v24.22.3
```

```sh
node <<'NODE'
const fs=require('node:fs')
for(const file of ['AGENTS.md','dev/project/handoffs/jobs/README.md','dev/project/ROADMAP.md','dev/project/direction/NAMES.md']){
 if(fs.existsSync(file))console.log(file,fs.readFileSync(file,'utf8').split('\n')[0])
}
console.log('existing report',fs.existsSync('dev/project/handoffs/jobs/second-look.md'))
NODE
```

```text
AGENTS.md # Interval · start every implementation here
dev/project/handoffs/jobs/README.md # Jobs for ChatGPT
dev/project/ROADMAP.md # Interval roadmap
dev/project/direction/NAMES.md # Interval · Names and feel
existing report true
```

```sh
node <<'NODE'
const fs=require('node:fs'),dir='dev/render/face/'
for(const f of 'ONE-NECK.md OVER.md stage.js track.js over.js ensemble.js bands.js band.js changes.js bench.js drills.js figures.js reader.js write.js songs.js'.split(' '))console.log(f,fs.existsSync(dir+f)?fs.readFileSync(dir+f,'utf8').trimEnd().split('\n').length+' lines':'missing')
NODE
```

```text
ONE-NECK.md 72 lines
OVER.md 53 lines
stage.js 523 lines
track.js 87 lines
over.js 115 lines
ensemble.js 89 lines
bands.js 14 lines
band.js 78 lines
changes.js 100 lines
bench.js 97 lines
drills.js 107 lines
figures.js 71 lines
reader.js 45 lines
write.js 25 lines
songs.js 28 lines
```

```sh
node dev/tools/handoff.mjs
```

Output excerpt from lines 1–2 and 192–193

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
## codex/second-look · current checkout · /workspace/interval
62baca1 Over a scale: true explanations, the mode's own note in green, lesson checks 3 and 4, the Saturday page [skip ci]
```

</details>

### Existing Node checks

```sh
node dev/render/face/tools/write.cjs && node dev/render/face/tools/bench.cjs && node dev/render/face/tools/changes.cjs && node dev/render/face/tools/figures.cjs
```

```text
checks 56 failed 0
718 checked, 0 wrong
57652 checked, 0 wrong
figure 134 of 134, lab 103 of 103, lens 33 of 33 | views 956 | notes played 16787 | drums 190
checks 20904 failed 0
```

### Controls that passed

The ordinary first → new → first band switch stopped each outgoing player and restarted at the same bar in a test with two silent players. Both were stopped at the end. The failures during loading and after an interrupted edit depend on different timing.

<details>
<summary>Ordinary band handoff</summary>

```sh
node <<'NODE'
const fs=require('fs'),read=f=>fs.readFileSync('dev/render/face/'+f+'.js','utf8')
const glue=read('bands').split('\n').slice(3).join('\n').replace('export { ours };','').replaceAll('export ','')
const events=[]
function player(name){
 let on=false
 return {stop(){events.push(name+' stop');on=false},play(f,h){events.push(name+' start '+h.bar);on=true},playing:()=>on,where:()=>({section:0,bar:3,seg:0}),edit(){}}
}
const app=player('first'),ours=player('new')
const t=Function('app','ours',glue+';return {play,edit,stop}')(app,ours)
t.play({},{bar:0});t.edit({next:{}});t.edit({});t.stop()
console.log(events.join(', '),app.playing(),ours.playing())
NODE
```

```text
first start 0, first stop, new start 3, new stop, first start 3, first stop false false
```

</details>

The revised C blues fit now keeps G♭ over C7 and F7. The bs01 control in the lesson probe also retains all twelve drum hits. I excluded both earlier discrepancies from the findings.

<details>
<summary>C blues after the update</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('loops','changes','songs').then(({kit,loops,changes:c,songs})=>{
 const l=loops.progression(require('./band-catalogue.json').progressions.find(p=>p.id==='blues12'),'C')
 const s=l.bars.map(r=>songs.chord(r,'C').symbol), k=c.home(l.tonic,l.neck,s)
 console.log(k.degrees.map(d=>kit.show(d.sp)).join(' '))
 for(const i of [0,4]){
  const f=c.fits(k,s[i],c.chord(k,s.find((n,j)=>j>i&&n!==s[i])).pc)
  console.log(s[i],f.notes.map(n=>n.name).join(' '),c.fitWords(k,f))
 }
})
NODE
```

```text
C E♭ F G♭ G B♭
C7 C E♭ E F G♭ G B♭ E joins in. Your E♭ rubs against the E, and that’s the blues.
F7 F G♭ G A B♭ C E♭ A joins in. All of C blues stays.
```

</details>

### Proof 1

**Saves and malformed imports** · Findings 1, 2, 11

Two independent page stores share one in-memory disk. The quota flag makes only the write throw. The import redraw calls the same song reader as Settings.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const L=require('node:fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
let disk='{}',full=false,input
const db={getItem:()=>disk,setItem:(k,v)=>{if(full)throw Error('quota');disk=v}}
const doc={createElement:()=>input={click(){},files:[{text:()=>JSON.stringify({data:{mine:[{}]}})}]}}
const start=Function('localStorage','document','fill','band','withBand','type','state','noop',
  [L[12],L[364],L[380],L[419],
  'const panel=()=>mineOf(),openSong=noop,$=noop,draw=noop,say=noop,words=noop,setTimeout=noop',
  'return {store,keep,copyOf,restore,mineOf}'].join('\n'))
const tab=()=>start(db,doc,(_,v)=>console.log(v),{yours:()=>[]},f=>f(),x=>x,{},()=>{})
console.log('storage listeners',L.filter(l=>/addEventListener\(['"]storage/.test(l)).length)
const a=tab(),b=tab()
a.copyOf({key:{tonic:'C'}},'New song')
console.log('saved songs',tab().mineOf().length)
b.keep({desk:{volume:0.7}})
console.log('after other tab',tab().mineOf().length)
full=true
b.copyOf({key:{tonic:'C'}},'Take 1')
console.log('in memory',b.mineOf().length,'reloaded',tab().mineOf().length)
full=false
tab().restore()
input.onchange().then(()=>{
  console.log(disk)
  try{tab().mineOf()}catch(e){console.log(e.message)}
})
NODE
```

```text
storage listeners 0
Kept as “New song”. It is under Yours in Songs.
saved songs 1
after other tab 0
Kept as “Take 1”. It is under Yours in Songs.
in memory 1 reloaded 0
That file is not one of Interval’s copies.
{"desk":{"volume":0.7},"mine":[{}],"pins":[],"favs":[],"drafts":{},"drills":{}}
Cannot read properties of undefined (reading 'title')
```

</details>

### Proof 2

**Restoring an ordinary backup** · Findings 3

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const L=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
let file,link,disk='{}'
const doc={createElement:()=>link={click(){},files:[file]}}
const tab=Function('localStorage','document','URL','setTimeout','panel','$','fill',
 [L[12],L[418],L[419],'return {keep,backup,restore}'].join('\n'))
const noop=()=>{}
const open=()=>tab({getItem:()=>disk,setItem:(k,v)=>disk=v},doc,{createObjectURL:b=>{file=b}},noop,noop,noop,(_,s)=>console.log(s))
require('./dev/render/face/tools/engines.cjs').load('over').then(async({over})=>{
const a=open(),form=over.make({tonic:'D',scale:'dorian',style:'funk'})
a.keep({over:[{id:'over:x',form,kept:true}],rounds:{turn:'up',every:1}})
a.keep({desk:{inst:'bass',tuning:'bassStandard'},far:'desk',count:true,favs:['a']})
a.backup()
const saved=JSON.parse(await file.text()).data
console.log('in file',saved.over[0].kept,saved.over[0].form.key,saved.desk,saved.count,saved.rounds)
disk='{}'
open().restore()
link.onchange().then(()=>console.log('after',disk))
})
NODE
```

```text
in file true D dorian { inst: 'bass', tuning: 'bassStandard' } true { turn: 'up', every: 1 }
Brought back. Nothing you already had was replaced.
after {"mine":[],"pins":[],"favs":["a"],"drafts":{},"drills":{}}
```

</details>

### Proof 3

**Stage controls** · Findings 4, 5, 7, 13, 21, 22, 26, 27, 28, 29, 32, 33

Each A case uses a fresh page state. Keep the common setup and the desired run block to isolate one case. This executes the numbered stage handlers with a small stand-in for the DOM, silent playback, in-memory settings and manually advanced intervals. A1 builds a form from the lesson bars and skips autoplay. A2 supplies a playing band for the Stop action. A3 compares each step against the string pitch used by hands.js. A5 calls the real strip renderer. A7 records calls after a successful simulated band start. A9 uses the Move button body from line 178. A10 reads the saved track at each step. A7 and A9 print their asynchronous results after the synchronous ones.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const fs=require('node:fs'), dir='./dev/render/face/'
const stage=fs.readFileSync(dir+'stage.js','utf8').split('\n')
const L=(a,b=a)=>stage.slice(a-1,b).join('\n')
const {bodies,examples}=require('./content-text.json')
const {tracks}=require('./tracks-v2.json')
const log=console.log
require(dir+'tools/engines.cjs').load('model','menu','forms','track','over','write','drills','figures','follow','view-chords','changes','loops').then(m=>{
  require('node:vm').runInThisContext(fs.readFileSync('dev/src/library/caged.js','utf8'))
  function run(test){
    const noop=()=>{}, timers=new Map(), heard=[], doc={querySelectorAll:()=>[]}
    const sound={use:noop,volume:noop,open:noop,context:()=>({currentTime:1}),play:async(k,s,f,p)=>heard.push(p)}
    const band={expect:noop,use:noop,ours:{round:noop},stop:noop,edit:noop,busy:()=>false,playing:()=>false,tempo:noop,ready:()=>true,open:async()=>true,yours:()=>[]}
    const env={model:m.model,menu:m.menu,songs:m.forms,trackUI:m.track.tracks,music:m.over,write:m.write,figures:m.figures,drills:m.drills,loops:m.loops,...m.kit,course:m.follow.course,book:m['view-chords'],turns:m.changes,
      flat:()=>({wake:noop}),$:noop,document:doc,asked:new URLSearchParams(),muted:false,same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
      panel:noop,bars:noop,draw:noop,paint:noop,heads:noop,tools:{forget:noop},strumOf:()=>[],say:noop,
      el:()=>({classList:{add:noop},style:{setProperty:noop}}),grips_:noop,big:()=>true,widthOf:()=>180,band,sound,log,tracks,bodies,examples,timers,heard,noop,
      setInterval:(fn,ms)=>{timers.set(fn,ms);return fn},clearInterval:fn=>timers.delete(fn),
      localStorage:{getItem:()=>null,setItem:noop}}
    const core=[L(13,76),L(107),L(125),L(136),L(158),L(143,150),L(196,223),L(249,262),L(295,299),L(303,304),L(365),L(400),'const over=trackUI({ui,band,store,keep,song:()=>song,state:()=>state,whole,reform,openSong,halt,draw,panel,el,start,begun:noop})','const move=()=>{'+L(178).split('on: () => { ')[1].split(' } },')[0]+'}','const tool={'+L(477)+'}'].join('\n')
    Function(...Object.keys(env),core+'\n'+
      'M={panel:0,foot:900,under:550};player={playing:()=>null,stop:noop,play:noop,changed:noop,damp:noop};\n'+test)(...Object.values(env))
  }
  run(` // A1
    openSong(tracks[0])
    change({inst:'bass',tuning:'bassStandard',tempo:108,pos:2})
    const report=()=>log(song.title,state.pos,state.inst,state.tempo,state.tonic,state.drone)
    report()
    const lab=bodies.u12.blocks.find(b=>b.id==='u12-endings')
    showFigure(figures.figure(lab),0,{title:'u12'},lab.id)
    log('saved desk in figure',store.desk.inst)
    report()
    const b=bodies.u12.blocks.find(b=>b.tool==='play')
    band.loop=l=>({key:{tonic:l.tonic,mode:l.scale},tempo:l.tempo,sections:write.typed(l.bars.join(' '),l.tonic).sections})
    visitSong(track(loops.card(b).versions[0]),'u12',false)
    leave()
    report()
    log('remaining ways back',!!ex,!!lent,!!visit)
  `)
  run(` // A2
    openSong(tracks[0])
    const lab=bodies.u12.blocks.find(b=>b.id==='u12-endings')
    showFigure(figures.figure(lab),0,{title:'u12'},lab.id)
    openSong(tracks[1])
    band.playing=()=>true;band.stop=()=>{band.playing=()=>false}
    toggle()
    log('after Stop',state.inst,state.drone,[...timers.values()])
    heard.length=0
    for(const fn of timers.keys())fn()
    log('later MIDI',heard)
    bed()
  `)
  run(` // A3
    openSong(tracks[0])
    const lab=bodies.u12.blocks.find(b=>b.id==='u12-endings')
    showFigure(figures.figure(lab),0,{title:'u12'},lab.id)
    along(1); along(1)
    heard.length=0
    for(const fn of timers.keys())fn()
    log(scene.title,'wants',ex.fig.views[state.leg].bed,'has',state.tonic,heard)
    endPiece()
    const f=figures.figure(bodies.E26.blocks.find(b=>b.example==='e26-tunings'),examples)
    showFigure(f,0,{title:'E26'},'e26')
    along(1)
    const midi=model.instrument(state).midi,steps=scene.plays[0].steps
    log(scene.title,state.tuning,steps.filter(x=>scene.strings[x.s].midi!==midi[x.s]).length,'of',steps.length,scene.strings[5].midi,midi[5])
  `)
  run(` // A4
    openSong(tracks[0])
    change({inst:'bass',tuning:'bassStandard',tempo:108})
    log("before",state.inst,state.tempo,state.scale)
    startCourse({}); tempo(1); endPiece()
    log('after light',state.inst,state.tempo)
    startCourse({})
    tool.mode('dorian')
    log('after tool',state.inst,state.scale,'gave back?',giveBack(),state.scale)
  `)
  run(` // A5
    const form={key:{tonic:'C',mode:'major'},tempo:92,...write.typed('C','C')}
    openSong({id:'me:a',title:'Test',form})
    ui.edit=0
    shape_(write.addBar(song.form,0,0),[0,1,0])
    back(-1)
    log('events',song.events.length,'pos',state.pos,'edit',ui.edit)
    try{strip()}catch(e){log(e.message)}
  `)
  run(` // A6
    const reopen=()=>{startDrill('finger');ex.to(3)}
    band.loop=noop;band.play=async()=>true
    reopen()
    ex.press(0);ex.swap(4)
    while(state.tempo<160)tempo(1)
    log('at 160 reads save?',!!ex.kept());tempo(1)
    const dump=()=>log('saved',store.drills.finger.names.join(' '),store.drills.finger.bpm)
    dump()
    endPiece();reopen();dump();endPiece()
  `)
  run(` // A7
    const lab=bodies.u02.blocks.find(b=>b.kind==='pulse')
    let on=false,taps=0
    Object.assign(band,{open:async()=>true,reason:()=>'',play:async()=>on=true,playing:()=>on,volume:noop,tap:()=>++taps})
    sound.heard=()=>0
    openSong(tracks[0])
    band.build=()=>({key:{tonic:'G',mode:'major'},tempo:92,sections:write.typed('G','G').sections})
    ui.panel={id:'reading'}
    rhythm.play({id:'u02.'+bodies.u02.blocks.indexOf(lab)+':p',n:lab.pulses,bpm:lab.bpm,layers:lab.states[0].layers})
    open(null);toggle()
    setImmediate(()=>{for(const fn of timers.keys())fn();log(going(),rhythm.on,'taps',taps)})
  `)
  run(` // A8
    const ids=tracks.slice(0,25).map(t=>'my:'+t.id)
    for(const id of ids){
      const form={key:{tonic:'C',mode:'major'},tempo:92,sections:write.typed('C','C').sections}
      openSong({id,title:id,form})
      adopt(write.addBar(form,0,0))
      if(id===ids[0])log('first saved',!!draftOf(id))
    }
    log('edited',ids.length,'kept',Object.keys(store.drafts).length,'first saved',!!draftOf(ids[0]))
  `)
  run(` // A9
    const form={key:{tonic:'C',mode:'major'},tempo:92,sections:write.typed('C G','C').sections}
    openSong({id:'me:test',title:'Test',form})
    change({tempo:64})
    log('before drag',song.id,state.tempo)
    Object.assign(band,{reason:()=>'',play:async()=>true,volume:noop})
    loopBars(0,1)
    setImmediate(()=>{
      log('loop',song.raw.tempo,state.tempo,visit.song.id)
      halt()
      lent={back:state,strip:ui.strip,from:'your own key'}
      change({tonic:'D',symbol:null,over:null})
      log('move offered',song.key.tonic!==state.tonic&&song.key.scale===state.scale)
      move()
      log('moved',song.id,state.tonic,'saved id',store.song,'Back?',leave())
    })
  `)
  run(` // A10
    const form=music.make({tonic:'D',scale:'dorian',style:'funk',tempo:120})
    const id='over:x'
    keep({over:[{id,form,kept:true}]})
    openSong(over.get(id))
    change({inst:'bass',tuning:'bassStandard'})
    const report=()=>log(song.id,store.desk.inst,state.tempo,over.get(id).form.bpm)
    report()
    band.loop=noop;band.play=async()=>true
    startDrill('finger')
    report()
    openSong(tracks[0])
    openSong(over.get(id))
    report()
  `)

})
NODE
```

```text
Four Chords in G 2 bass 108 G false
saved desk in figure ukulele
Four Chords in G 2 ukulele 108 A true
Four Chords in G 2 bass 108 A true
remaining ways back false false false
after Stop ukulele true [ 3300 ]
later MIDI [ 64, 60 ]
G over G wants [ 'G2', 'D3', 'B3' ] has A [ 64, 60 ]
DADGAD · a tune over ringing strings dropD 9 of 12 62 64
before bass 108 major
after light bass 112
after tool bass dorian gave back? false dorian
events 1 pos 0 edit 1
Cannot read properties of undefined (reading 'bar')
at 160 reads save? true
saved E D E D 164
saved A D E D 76
first saved true
edited 25 kept 24 first saved false
before drag me:test 64
over:x bass 120 120
over:x guitar 96 96
over:x guitar 96 96
song u02.1:p taps 2
loop 64 92 me:test
move offered true
moved bars:me:test:0:0:1 D saved id bars:me:test:0:0:1 Back? false
```

</details>

### Proof 4

**Writer and bar splitter** · Findings 6, 17

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('write','songs').then(({write:w,songs:s})=>{
 const r=w.typed('C,D,E C,D,E,F,G Imaj7#11','C')
 const f={key:{tonic:'C'},sections:r.sections}
 const names=x=>s.fromBand(x).sections[0].bars.map(b=>b.map(c=>c.name).join(',')).join(' ')
 console.log('not read',r.bad)
 console.log('saved',names(f))
 console.log('split',names(w.split(f,0,0)))
})
NODE
```

```text
not read []
saved C,D,E C,D,E,F Cmaj7
split C,C,D,D C,D,E,F Cmaj7
```

</details>

### Proof 5

**Band settings and changed tracks** · Findings 8, 42

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('track','over').then(({track,over})=>{
 let f={next:{soloist:'trade',style:'swing',quiet:{gtr:true}}}
 const t=track.tracks({band:{ours:{}},song:()=>({form:f}),whole:()=>f,reform:x=>{f=x},keep:()=>{},store:{},el:(k,p,...kids)=>p?.on||kids})
 const b=t.which().flat(Infinity).filter(x=>typeof x==='function')
 console.log(f.next)
 b[0]();b[1]();console.log(f.next)
 const song=over.make({tonic:'A',scale:'blues',style:'shuffle'}),loop=over.some(song,2,3)
 console.log(loop.text,loop.page.why)
 const x=over.make({tonic:'D',scale:'phrygian',style:'lowriff'}),y=over.rekey(x,'E','phrygian')
 console.log(y.key,y.text,y.page.why)
})
NODE
```

```text
{ soloist: 'trade', style: 'swing', quiet: { gtr: true } }
{}
| A7 | A7 | The quick change: the IV comes in bar two. Every chord is a seventh, so the blues scale rubs against all of them. That rub is the sound.
E phrygian | Em | F | Em | F | E♭ stands on the flat second, a half step above home.
```

</details>

### Proof 6

**Band unavailable** · Findings 9, 19

The drill runs before opening the band. The writer then sees a local fetch stub that always rejects. Its panel callback stops the test at 100 redraw requests.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('band','drills').then(async({band,drills:{Drill}})=>{
 const d=new Drill({state:()=>({tempo:96}),refresh(){},band},'finger')
 try{await d.play()}catch(e){console.log(e.message,band.status(),d.playing)}
 global.Storage=class {}
 let calls=0,n=0
 global.fetch=async()=>{calls++;throw Error('offline')}
 const ui={panel:{id:'songs'}},el=()=>{}
 const L=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
 const writer=eval('('+L.slice(383,390).join('\n')+')')
 function panel(){if(++n<100)writer()}
 writer();setImmediate(()=>console.log(band.status(),calls,n))
})
NODE
```

```text
Cannot read properties of null (reading 'loopSong') closed true
No band: offline
closed 1 100
```

</details>

### Proof 7

**New band startup failure** · Findings 10

The fake driver rejects startup locally. The redraw callback has a four-attempt limit in this probe only.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('bands','track').then(async({bands:b,track})=>{
 global.STAGE_HOSTED=true;global.location={};global.AudioContext=class{sampleRate=48000}
 const {Band}=await import('./dev/src/ensemble/live/client.mjs')
 let calls=0
 Band.prototype.start=async()=>{calls++;throw Error('offline')}
 const t=track.tracks({band:b,song:()=>({over:true}),el(){}})
 b.use({page:{}})
 b.on(()=>{if(calls<4)t.panel()})
 t.panel()
 setImmediate(()=>console.log('attempts',calls,b.status()))
})
NODE
```

```text
No new band: offline
No new band: offline
No new band: offline
No new band: offline
attempts 4 closed
```

</details>

### Proof 8

**Text area shortcuts** · Findings 12

True means the capture handler called preventDefault on a textarea key. The z case sends Ctrl-Z.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const src=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
const document={activeElement:{},addEventListener:(k,h,c)=>{if(c)document.key=h}}
const noop=()=>{}
Function('document','song','ex','$','edit','toggle','open','back','ui','click',src.slice(490,496).join('\n'))(document,{},null,noop,noop,noop,noop,noop,{},noop)
for(const key of ['C',' ','/','m','B','z','G']){
 let blocked=false
 document.key({key,ctrlKey:key==='z',target:{closest:s=>s==='textarea'},preventDefault(){blocked=true},stopImmediatePropagation(){}})
 console.log(JSON.stringify(key),blocked)
}
NODE
```

```text
"C" true
" " true
"/" true
"m" true
"B" true
"z" true
"G" false
```

</details>

### Proof 9

**Track editor** · Findings 14

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const a=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
require('./dev/render/face/tools/engines.cjs').load('track','over','forms').then(({track,over,forms})=>{
 const shape=eval('('+a[199]+')'),build=f=>shape(forms.fromBand(f),{},f)
 let song=build(over.make({tonic:'C',scale:'major',style:'pop'})),ui={edit:song.events.length-1},click
 const t=track.tracks({ui,band:{},song:()=>song,el(_,o){if(o?.['data-k']==='nobar')click=o.on},tell:console.log,reform(f){song=build(f);console.log('new events',song.events.length,'selected',ui.edit);eval(a[146].match(/song\.events\[ui\.edit\]\.bar/)[0])}})
 t.builder();click();console.log('still selected',ui.edit)
})
NODE
```

```text
new events 3 selected 3
Cannot read properties of undefined (reading 'bar')
still selected 3
```

</details>

### Proof 10

**Copying all 96 songs** · Findings 15, 16

This reads local catalogue data using the project’s Node band session. The two counts for each ID are total chords before and after passing the Start from text through the writer. Only differences in these counts or in ♯11 counts are printed.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('write','forms').then(async({write,forms:songs})=>{
 const {band}=await (await import('./dev/tools/sound_audit.mjs')).session()
 const line=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')[388]
 const start=Function('whole','song','songs','return '+line.split('area.value = ')[1].split('; name.value')[0])
 const names=s=>s.sections.flatMap(x=>x.bars.flat().map(c=>c.name))
 const f=(await require('./dev/render/face/tools/engines.cjs').load('over')).over.make({tonic:'D',scale:'dorian',style:'funk'})
 try{start(()=>f,songs.fromBand(f),songs)}catch(e){console.log('track Start from',e.message)}
 const tracks=require('./tracks-v2.json').tracks
 console.log('tracks',tracks.length)
 for(const t of tracks){
  const f=band.buildTrackV2Song(t,{keepKey:true}), song=songs.fromBand(f)
  const r=write.typed(start(()=>f,song,songs),song.key.tonic)
  const a=names(song),b=names(songs.fromBand({...f,sections:r.sections}))
  const lost=a.filter(c=>c.includes('♯11')).length-b.filter(c=>c.includes('♯11')).length
  if(a.length!==b.length||lost)console.log(t.id,a.length,b.length,'#11 lost',lost,'unread',r.bad.join(' ')||'none')
 }
})
NODE
```

```text
track Start from Cannot read properties of undefined (reading '0')
tracks 96
v2:bluegrass-break 106 112 #11 lost 0 unread Pass 1 · A: Pass 1 · again: Pass 1 · B: Pass 1 · again: Pass 2 (your break) · A: Pass 2 · again: Pass 2 · B: Pass 2 · again: Pass 3 · A: Pass 3 · again: Pass 3 · B: Pass 3 · again:
v2:math-rock-58 110 110 #11 lost 12 unread none
v2:bluegrass-modal 16 17 #11 lost 0 unread Part (Fiddle Form):
v2:jazz-standard 16 17 #11 lost 0 unread Section (ii–V–I):
v2:late-lunch 82 81 #11 lost 0 unread C6/9
v2:long-shade 67 63 #11 lost 0 unread F6/9 F6/9 F6/9 F6/9
v2:last-train 67 66 #11 lost 0 unread A6/9
```

</details>

### Proof 11

**Harmonic major in Key** · Findings 18

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('over','model').then(({over,model})=>{
 const st=model.clean({tonic:'D',scale:'dorian'}),items=model.controls(st).find(c=>c.id==='scale').items
 const item=items.find(i=>i.set?.scale==='harmonicMajor')
 console.log(item)
 const f=over.make({tonic:'D',scale:'dorian',style:'funk'})
 try{console.log(over.rekey(f,st.tonic,item.set.scale).key)}catch(e){console.log(e.message)}
})
NODE
```

```text
{
  id: 'harmonicMajor',
  name: 'Harmonic major',
  sub: null,
  group: 'Harmonic and melodic',
  on: false,
  off: null,
  set: { scale: 'harmonicMajor' }
}
I don’t know the mode “undefined”.
```

</details>

### Proof 12

**Changing key with a delayed reply** · Findings 20

The driver supplies a silent Band with the project’s Song. The only delay is a held promise after the key change. Both play calls receive the identical C form.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('bands','over').then(async({bands:b,over})=>{
 global.STAGE_HOSTED=true;global.location={};global.AudioContext=class{sampleRate=48000}
 const {Band}=await import('./dev/src/ensemble/live/client.mjs')
 const {Song}=await import('./dev/src/ensemble/song.mjs')
 let done
 Object.assign(Band.prototype,{start(){this.out={gain:{}}},ask(){},load(d){this.s=new Song(d)},
  edit(k,...args){this.s[k](...args);return new Promise(r=>done=r)},play(){console.log(this.s.doc.key)},stop:async()=>{}})
 const c=over.make({tonic:'C',scale:'major',style:'funk'})
 await b.play(c);b.edit(over.rekey(c,'D','major'));b.stop();done()
 b.edit(c);await b.play(c)
})
NODE
```

```text
C major
D major
```

</details>

### Proof 13

**First band loading and handoff** · Findings 23, 24

The stub delays completion of the first band’s playSong call, then exercises the actual band adapters. The first trial completes normally. In the second, Stop cancels the pending load.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('bands').then(async({bands:b})=>{
 global.Storage=class{};global.STAGE_FILES={band:[]}
 const noop=()=>{}
 let done,spec
 global.IntervalBand={ensureTracksV2:noop,subscribe:noop,setPrefs:noop,usePlayers:noop,useBeat:noop,
  playSong:s=>new Promise(r=>{spec=s;done=r}),updateLoop:s=>Object.assign(spec,s),stop:()=>done(false)}
 const f={tempo:80,band:{gtr:{on:true}}}
 await b.open()
 const first=b.play(f,{tempo:80})
 await Promise.resolve()
 console.log(b.status())
 b.tempo(100);b.edit({tempo:100,band:{gtr:{on:false}}});done(true)
 console.log(await first,b.status(),spec.tempo,spec.song.band.gtr.on)
 b.stop()
 const second=b.play(f,{tempo:80})
 await Promise.resolve()
 console.log(b.status())
 b.edit({...f,next:{}})
 console.log('result, new, playing, busy',await second,b.isNew(),b.playing(),b.busy())
})
NODE
```

```text
loading
true playing 80 true
loading
result, new, playing, busy false true false false
```

</details>

### Proof 14

**Split-bar starts and export tempo** · Findings 25, 37

The driver records the arguments at the playback and MIDI request boundaries. The stub sends no audio, MIDI or network request. The first two calls use a split track. The export case uses two ordinary songs assigned to the new band.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('bands','write','over','forms').then(async({bands:b,write,over,forms})=>{
 global.STAGE_HOSTED=true;global.location={};global.AudioContext=class{sampleRate=48000}
 const {Band}=await import('./dev/src/ensemble/live/client.mjs')
 Object.assign(Band.prototype,{start(){this.out={gain:{}}},ask(k){if(k==='midi')console.log(this.d.title,this.d.bpm)},load(d){this.d=d},play(h){if(this.d.title!=='First')console.log(h)},stop:async()=>{}})
 let f=over.make({tonic:'C',scale:'major',style:'pop'})
 f=over.swap(over.bar(f,'split',0),0,1,'Dm')
 for(const [seg,c] of forms.fromBand(f).sections[0].bars[0].entries()){
  console.log(c.name,seg)
  await b.play(f,{section:0,bar:0,seg});b.stop()
 }
 const song=(title,tempo)=>({title,tempo,next:{},key:{tonic:'C',mode:'major'},...write.typed(title==='First'?'C G':'C F','C')})
 await b.play(song('First',80),{tempo:80});b.stop()
 global.STAGE_HOSTED=false;global.document={createElement:()=>({click(){}})};global.setTimeout=()=>{}
 await b.save(song('Second',130),'midi')
})
NODE
```

```text
C 0
{ chart: 0, range: null, only: null, countIn: false }
Dm 1
{ chart: 0, range: null, only: null, countIn: false }
Second 80
```

</details>

### Proof 15

**Stored practice settings** · Findings 31

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('track').then(({track})=>{
 let song,order
 const store={rounds:{turn:'up',every:1}}
 const t=track.tracks({band:{ours:{round:r=>order=r}},store,song:()=>song,ui:{},el:(...a)=>a,arrow(){}})
 t.order()
 song={over:true,form:{style:'funk'}}
 console.log(t.head()[4][3],order)
})
NODE
```

```text
up a half step null
```

</details>

### Proof 16

**Fret limits in both bands** · Findings 34

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('model','over').then(async({model,over})=>{
 const {Song}=await import('./dev/src/ensemble/song.mjs')
 const i=model.instrument(model.clean({capo:5}))
 const e=new Song(over.make({tonic:'C',scale:'major',style:'rock'})).events().find(e=>e.ch==='gtr'&&e.k==='on')
 const fn=(f,n)=>eval('('+require('fs').readFileSync('dev/render/face/'+f+'.js','utf8').split('\n')[n-1]+')')
 console.log(e.m,i.capo,fn('ensemble',84)(e,i),fn('band',67)({s:e.s,n:e.m},i),e.m-i.midi[0])
})
NODE
```

```text
48 5 { s: 1, f: 3 } { s: 1, f: 3 } 8
```

</details>

### Proof 17

**Retuning the same play-along** · Findings 35

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const src=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
require('./dev/render/face/tools/engines.cjs').load('model','loops','view-chords').then(({model,kit,loops,'view-chords':book})=>{
 const {makeKey,mod}=kit
 const b=require('./content-text.json').bodies.B05C.blocks.find(x=>x.grips?.startsWith('G:320003'))
 const loop=loops.card(b).versions[0],song={raw:{loop}}
 const grip=eval(src.slice(31,33).join('\n')+';gripNotes')
 let state
 for(const [inst,tuning] of [['guitar','standard'],['guitar','dropD'],['bass','bassStandard']]){
  state=model.clean({inst,tuning})
  console.log(tuning,grip('G').map(n=>n.midi),loops.grips(loop.grips,model.instrument(state).midi).has('G'))
 }
})
NODE
```

```text
standard [ 43, 47, 50, 55, 59, 67 ] true
dropD [ 41, 47, 50, 55, 59, 67 ] false
bassStandard [ 31, 35, 38, 43, NaN, NaN ] false
```

</details>

### Proof 18

**Changes taken from songs** · Findings 36

The script stops the change builder just before playback and prints its two generated chords.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('songs').then(({songs,kit})=>{
 const L=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
 const own=Function('song',L[330]+';return own')
 const change=Function('songs','mod','parse',L[296].split(' return withBand')[0]+' return bars_};return changes')(songs,kit.mod,kit.parse)
 for(const id of ['v2:late-lunch','v2:four-chords-g']){
  const song=songs.read(require('./tracks-v2.json').tracks.find(t=>t.id===id))
  song.events=song.sections.flatMap(s=>s.bars.flat())
  const [a,b]=own(song).find(([a,b])=>a.bass||b.name==='G13')
  const h=a.symbol.match(/^[A-G][#b]?/)[0]
  console.log(a.name,b.name,'->',change([a.symbol,b.symbol]).map(n=>songs.chord(n,h).name).join(' '))
 }
})
NODE
```

```text
Dm9 G13 -> Dm9 G
D/F♯ Em -> D Em
```

</details>

### Proof 19

**Ukulele comparisons** · Findings 38

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('changes','menu','model','view-chords').then(({changes:c,kit:k,model:m,menu,'view-chords':book})=>{
 const turns=c,{chordsOf,ascii}=k
 const src=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
 const pair=eval(src.filter(l=>l.startsWith('const symbolIn')||l.startsWith('const partners')).join('\n')+';partners')
 const t=k.tuningFor('ukulele','ukuleleHighG'),key=k.makeKey('C','major')
 for(const [symbol,where,to] of [['C7','Open','Cm7'],['D','D shape, fret 12','Dmaj7']]){
  const st=m.clean({inst:'ukulele',tuning:t.id,tab:'chords',view:'shapes',symbol})
  const grip=menu.where(st).items.find(i=>i.name===where&&!i.off)
  const src=m.scene(m.clean({...st,...grip.set})).notes.filter(n=>n.solid&&!n.dim)
  const dst=c.nearest(src,c.chord(key,to),t.open)
  if(to==='Cm7')console.log('3333',t.open.map(n=>c.chord(key,to).tones.find(h=>h.pc===(n+3)%12).name).join())
  console.log("listed?",pair(symbol,key).some(i=>i.symbol===to),symbol,src.map(n=>n.f).join(),to,dst.map(n=>n.f).join(),dst.map(n=>c.chord(key,to).tones.find(h=>h.pc===(t.open[n.s]+n.f)%12).name).join(),t.frets)
 }
})
NODE
```

```text
3333 B♭,E♭,G,C
listed? true C7 0,0,0,1 Cm7 0,0,3,1 G,C,G,B♭ 15
listed? true D 14,14,14,12 Dmaj7 14,14,14,16 A,D,F♯,C♯ 15
```

</details>

### Proof 20

**Lesson views, charts, playback events and links** · Findings 39, 40, 43, 47

The last two rows calculate scale offsets by rotating the parent scales and subtracting the new root. For the sequence checks, the numbers after each slash are beat offsets.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const {bodies}=require('./content-text.json')
require('./dev/render/face/tools/engines.cjs').load('figures','model','reader','view-chords','addresses').then(m=>{
 const {figures,model,reader,addresses}=m
 for(const id of ['u09','B06','B09']){
  const b=bodies[id].blocks.find(b=>b.t==='lens'&&b.anchor),st=model.clean(figures.figure(b).state),sc=model.scene(st)
  console.log(id,b.title,b.anchor,st.inst,sc.title,[...new Set(sc.notes.filter(n=>n.solid).map(n=>n.name))])
 }
 for(const id of ['u13','N05','B12','u11S']){
  const blocks=bodies[id].blocks.filter(b=>b.tool==='chords'&&/[:@]/.test(b.chords)),seen=[]
  reader.lesson({blocks},{id},{},{el:()=>1,link(){},book:m['view-chords'],chart:c=>seen.push(c)})
  console.log(id,blocks.map(b=>b.chords).join(' | '),'->',seen.join(',')||'none')
 }
 for(const id of ['bs01','B13','N06']){
  const b=bodies[id].blocks.find(b=>['bs01-kick','b13-echo','n06-inside'].includes(b.id)),src=b.states[0].seq,v=figures.figure(b).views[0],steps=v.steps
  console.log(b.id,src.filter(x=>x.drum).length,'drums, chord sizes',src.filter(x=>x.contacts).map(x=>x.contacts.length),'-> drums',v.taps.length,'string/beat',steps.map(x=>x.string+'/'+(x.t*b.bpm/60)).join(' '))
 }
 for(const b of bodies['LX-NAMES'].blocks.filter(b=>b.kind==='rule')){
  reader.lesson({blocks:[b]},{id:'LX-NAMES'},{},{
   el(tag,p){p?.on?.();return tag},link(){},key:()=>'',open(h){
    const s=model.clean(addresses.place(h).set)
    const seq={harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11]}[b.fam]
    const expected=seq.map((_,i)=>(12+seq[(i+b.m-1)%7]-seq[b.m-1])%12)
    console.log(b.fam,b.m,expected.join(),h,model.scene(s).title)
   }
  })
 }
})
NODE
```

```text
u09 One A, four places [ 3, 0 ] guitar Matching notes in C major [ 'C' ]
B06 One minor third, more than one place [ 3, 2 ] guitar B♭, a minor 3rd above G [ 'G', 'B♭' ]
B09 Every address for this B [ 3, 4 ] guitar Matching notes in G major [ 'G' ]
u13 C:0003,C:5433,C:5787,C:9787,C:12.12.12.10 -> none
N05 C@1,C@3,C@5,C@8,C@10 | D,D@2,D@5 -> C,D
B12 E5:022xxx/x12xxx,Em:022000/x12xxx | E5:022xxx/x12xxx,G5:355xxx/134xxx,A5:577xxx/134xxx | A5:x022xx/xx12xx,C5:x355xx/x134xx,D5:x577xx/x134xx -> none
u11S C,F,G7,C7:0001,D7:2020 -> C,F,G7
bs01-kick 12 drums, chord sizes [] -> drums 12 string/beat 3/0 3/1 3/2 3/3 4/4 4/5 4/6 4/7
b13-echo 0 drums, chord sizes [ 6 ] -> drums 0 string/beat 6/0 5/2 4/4 3/6 2/8 1/10
n06-inside 0 drums, chord sizes [ 5, 3 ] -> drums 0 string/beat 3/0 2/0.5 1/1
harmonicMinor 5 0,1,4,5,7,8,10 #/fretboard/modes?tonic=E&view=relative&mode=major E major beside C♯ minor
melodicMinor 4 0,2,4,6,7,9,10 #/fretboard/modes?tonic=C&view=relative&mode=major C major beside A minor
```

</details>

### Proof 21

**Circle cadences** · Findings 41

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('bench').then(({bench:{bench}})=>{
 const el=()=>({isConnected:true,addEventListener(){},querySelector:el,querySelectorAll:()=>[],classList:{toggle(){}},replaceChildren(){},content:{firstChild:{childNodes:[]}}})
 global.document={createElement:el}
 for(const scale of ['major','majorPentatonic','minorPentatonic','locrian']){
  const t=bench({el,type:()=>[],svg:el,state:()=>({tonic:'C',scale}),playing:()=>false,walk(){},night(){},hear:c=>console.log(scale,c)})
  t.circle();t.cadence();t.forget()
 }
})
NODE
```

```text
major G7
majorPentatonic A7
minorPentatonic Bbm
locrian Gbm
```

</details>

### Proof 22

**Rhythm grids and active patterns** · Findings 44, 45

The first check counts omitted accents. The second uses a clock and logs the rim calls from the current timer after switching versions.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
const {bodies}=require('./content-text.json'),lost={}
for(const [id,body] of Object.entries(bodies))for(const b of body.blocks.filter(b=>b.kind==='pulse'))
 for(const s of b.states)for(const l of s.layers||[])for(const i of l.accents||[])
 if(!l.hits.includes(i))lost[id]=(lost[id]||0)+1
console.log(lost)
console.log(bodies.HV06.blocks.find(b=>b.kind==='pulse').states[0].layers)
const src=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
require('./dev/render/face/tools/engines.cjs').load('reader').then(({reader})=>{
 const noop=()=>{},buttons={},clock={currentTime:0},heard=[]
 const sound={context:()=>clock,heard:()=>0},band={tap:(drum,t)=>{if(drum==='rim')heard.push(Math.round((t-.12)*160/60));return true}}
 const rhythm=Function('halt','open_','heads','sound','band','setInterval',src[298]+';return rhythm')(noop,noop,noop,sound,band,f=>f)
 const b=bodies.u02.blocks.find(b=>b.kind==='pulse')
 const app={kept:new Map(),again(){reader.lesson({blocks:[b]},{id:'u02'},{},app)},going:()=>!!rhythm.on,pulse:p=>rhythm.play(p),el(tag,p,...x){if(p?.on)buttons[x[0]]=p.on;return tag}}
 app.again();buttons.Play();buttons['Without the rest']();clock.currentTime=5.5;rhythm.t()
 console.log('display',b.states[app.kept.get('u02.0')].layers[1].hits.join(),'rim',heard.join())
})
NODE
```

```text
{ 'LX-POLY': 4, HV06: 10, 'HX-DRUMS': 38, 'HX-POLY': 14 }
[
  {
    name: 'Cymbal',
    hits: [
      0,  2,  4,  6,
      8, 10, 12, 14
    ],
    accents: [],
    sound: 'hat'
  },
  { name: 'Snare', hits: [], accents: [ 4, 12 ], sound: 'snare' },
  { name: 'Kick', hits: [], accents: [ 0, 8, 10 ], sound: 'kick' }
]
display 0,2,3,4,6,8,10 rim 0,2,3,4,6,10,12
```

</details>

### Proof 23

**Exercise transposition** · Findings 46

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('drills','model').then(({drills:{Drill},model})=>{
 const st=model.clean({})
 for(const id of ['boxes','small']){
  const d=new Drill({saved(){},tempo(){},refresh(){},pluck(){},save(){},state:()=>st},id)
  console.log(id,"key available",!d.still&&d.reach[0]+2>=1&&d.reach[1]+2<=17)
  d.to(3);d.up(2)
  console.log(d.key,d.scene(st).caption)
  console.log(d.bars.map((b,i)=>{d.i=i;d.shown='all';const a=d.scene(st).notes;return id==='boxes'?a.find(n=>n.role==='root').name:a.find(n=>n.s===4).f}).join(' '))
 }
})
NODE
```

```text
boxes key available true
Bm Start on a diamond, cross to the other box, and finish on a diamond. They’re all A, so any of them can end the sentence.
B B B B
small key available true
A Six chords, one patch of neck. Tap the bars and write string 2 a tune of its own. It only ever sits on 3, 4 or 5.
5 6 7 6
```

</details>

### Proof 24

**Practice tempo and the displayed speed** · Findings 30

The probe presses the two practice options through their own handlers, then advances the real transport for 13 simulated seconds. Each row gives the scheduled speed and the corresponding page value in bpm.

<details>
<summary>Command and output</summary>

```sh
node <<'NODE'
require('./dev/render/face/tools/engines.cjs').load('model','track','over').then(async({model,track,over})=>{
 const {Transport}=await import('./dev/src/ensemble/transport.mjs')
 const form=over.make({tonic:'C',scale:'major',style:'rock',tempo:240})
 const store={},page=track.tracks({store,song:()=>({over:true,form}),band:{ours:{round(){}}},
  keep:p=>Object.assign(store,p),under(){},el:(k,p)=>p?.on,choices:(title,groups)=>groups})
 for(const id of ['faster10','every1'])page.sheet('round').flatMap(g=>g.items).find(i=>i.id===id).act()
 const t=new Transport({tell:m=>{if(m.k==='segment')console.log(m.bpm,model.clean({tempo:m.bpm}).tempo)}}).load(form)
 t.drill=over.orders(store.rounds,240).drill
 console.log(t.drill)
 t.play(0)
 for(let f=480;f<48000*13;f+=480)t.advance(f)
})
NODE
```

```text
{ every: 1, faster: 10, top: 270, key: null }
240 240
250 240
260 240
270 240
```

</details>
