# Lesson wording on one-neck

**294 wording changes across the 102 Markdown lessons.** I found 190 sentences with a missing name and 104 where the name survives but the player needs a different action or location. I set aside 63 cases under **Not sure**. Another 618 sentences refer to controls or versions I would leave alone.

## Where a player could get stuck

1. **The four-chord exercise loses half the chords.** FS05.md lines 111–118 ask for Am, F, Dm, G, one bar each, then two beats each. The card accepts four names but Practice the change builds Am, Am, F, F in 4/4. Click is separate. Replacing Start with Practice the change would still give the wrong exercise. See `reader.js` line 32 and `stage.js` line 297.
2. **Some instructions lead to missing controls.** FS01 and FS05 call for checkboxes and a shuffle on routine cards. The cards have step links. bs04 and bs07 ask for kick steps in Write › Drums. Band offers a Drums switch and volume. In the additional lessons bj05 and ub05, the player is asked to keep a loop and trade twos. Even Save a copy is hidden during a lesson visit. See `reader.js` line 35 and `stage.js` lines 315–316 and 376–378.
3. **Changing version starts from the first chord.** HLS-KEYS.md line 63, N02.md line 91, N10.md line 119 and u04.md line 46 describe changing in place. The version button calls `visitSong`, which halts playback and calls `start(0)`. See `stage.js` lines 74 and 358. Press Play beside the new version. There is no separate Play along button.
4. **Some named charts disappear.** The reader drops an unreadable symbol, strips positions after `@` and keeps only one of repeated symbols. For example, the five C charts in N05.md line 46 become one. The five named shapes in the figure above still play. In B12 the custom E5 and Em charts both disappear. See `reader.js` lines 30–32. The chart probe below prints the affected inputs.

## How to read the table

- The first part covers `dev/corpus/src/readings/*.md`. The additional part covers the other 37 lessons in the page’s 139-lesson library, as requested in the job notes. Those add 20 missing-name changes, 3 changes to the action or location, 19 doubtful cases and 93 unchanged references. HV05 is the only lesson with no named control or version in its prose.
- Each line number is one-based. For the additional lessons, `content136.json` means `dev/content/layers/content136.json`. Where the words differ or lack an exact match there, I cite the loaded `content-text.json` at the repository root. Its bodies are on line 1. The three items after either filename give lesson ID, one-based block and field.
- The sentence column preserves the words and punctuation, including repeated instructions. Link destinations, emphasis and HTML have been stripped. I included instructions in prompts, descriptions, answer text and embedded cards, and close references such as “Press each one” when the preceding chart or version identifies the control. A musical term alone or a direction to fret a string does not count.
- **Yes** means the name or identified control survives. **No** means at least one required name or local control is missing. For example, Play still exists for replay. A player starting a figure presses its version name or Show it on the neck. A grid can still have its own Play button. A dash means leave the sentence alone. Where the name survives but the procedure changed, the last column gives just the revised sentence.
- **Not sure** gives the obstacle or the verified part of a route. I have not supplied a substitute that would require guessing what to teach. The yes/no answer there concerns the control, separately from the unverified action or result.
- **Captions and links** covers 44 short items in Markdown and 19 in the additional lessons. **Stored link text** covers 83 front-matter links and four embedded carry labels. These are separate from the sentence totals. The latter labels live in source metadata. The reader omits them. For these rows the answer concerns the named destination. The suggested text is only for reuse of the caption.

## Lesson inventory

[Evidence and commands](#evidence-and-commands) follow the table. Each group starts again in file order after the highest-impact cases.

| File | Line | Sentence or caption as written | Name still there? | Smallest change or reason to check |
| --- | ---: | --- | :---: | --- |
| **Not sure** | | | | |
| FS05.md | 111 | Press Start and strum once as each chord lands, four clicks a chord. | No | Practice the change uses only Am and F for two bars each. Click is separate. The four one-bar chords need a different action. |
| FS05.md | 113 | Start runs the click: one strum on the first beat of each chord. | No | Practice the change uses only Am and F for two bars each. Click is separate. The four one-bar chords need a different action. |
| FS05.md | 118 | Internalization test: set Every to 2 beats and play four loops at 60 with your eyes off the charts. | No | No Every control. This action schedules Am, Am, F, F in whole bars. |
| FS01.md | 67 | Shuffle the constraint button on any routine card above, and run that exact shape in the new key, string set, and starting beat. | No | No constraint shuffle on a routine card. |
| FS01.md | 27 | Check off each block as you finish it today, and notice how much sharper your attention stays when the task switches every few minutes. | No | Routine steps are links without checkboxes. |
| FS05.md | 162 | Tick each one as you finish; the ticks last for this sitting. | No | Routine steps are links without checkboxes. |
| FS05.md | 149 | Put it back on Hidden for the next one. | No | No Hidden choice in the figure’s Labels menu. |
| FS06.md | 271 | Switch the lab from Hidden to Both to see every letter and number, then put it back. | No | Labels › Both survives. No Hidden choice to switch back to. |
| bs04.md | 148 | With Interval set to bass, Write › Drums in Jam lights the steps where the kick lands, so you can see where to aim before you play a note. | No | Band lets you change drum level. No kick-step display was found. |
| bs07.md | 121 | With Interval set to bass, Write › Drums lights the steps where the kick lands, so you can see where to lock before you play. | No | Band lets you change drum level. No kick-step display was found. |
| bs01.md | 107 | The band in these lessons follows that choice until you switch it back on. | Yes | Band changes the current form. No shared mute across lesson cards established. |
| bs04.md | 131 | It stays off in these play-alongs as well, until you switch it back on. | Yes | Band changes the current form. No shared mute across lesson cards established. |
| B05A.md | 168 | Press both charts to hear the gap close. | No | Only Am survives the card filter. The other grip would need another example. |
| B05F.md | 97 | The charts under the bars are the four grips, and each one lights as the band reaches it. | Yes | Charts survives. Check where the four grips appear and which one lights. |
| B05S.md | 60 | The charts under the bars play each grip, and the two fret-2 dots are in both. | Yes | Charts survives. The displayed grips depend on the selected shapes. |
| B07.md | 110 | Turn on Fold into the fingering and each note is tied to its twin near the nut. | No | No folding switch in the lens. The figure G major in open position shows the destination. |
| B09.md | 117 | Tap the open string 1 on the neck at the top to see them all, and Fretboard › Neck shows every address of every note at once. | No | Show › Every note shows a scale. I could not verify every pitch at once. |
| B09S.md | 56 | Press each one. | No | This card omits D and Fmaj7. They have charts on the following change card. |
| B12.md | 45 | Press E5, then the same two fingers with strings 3 to 1 left open. | No | E5 · open survives. The second chart has no button here. |
| B12.md | 92 | Compare Three strings, or six above. | No | Both charts under that title are filtered out. |
| B13S.md | 52 | Press each chart and check your grip against it. | No | A7 is absent from this card. |
| B14B.md | 81 | Open its Options, set Tune to to Any note, then bend and hold. | No | Start listening survives. No Options › Tune to › Any note here. Bend tracking is unverified. |
| bs00.md | 43 | By ear plays each string’s note on a recorded bass for you to match. | No | Tap each string to hear its note for you to match. The reference sound being a recorded bass is unverified. |
| bs07.md | 123 | The Reference articles explain what your hands have been doing: | No | Reference may mean an article category. Library › Lessons is the entry point. |
| BTS-MIAB.md | 46 | Tap these two chords. | No | These grip charts fail the card filter. |
| BTS-MIAB.md | 48 | Tap each chart and listen. | No | These grip charts fail the card filter. |
| BTS-MIAB.md | 271 | Tap them and listen for the one that sounds like news. | No | These grip charts fail the card filter. |
| E02.md | 153 | in Same notes, the letters stay in the same columns from row to row and only the 1 steps along. | No | The relative grid has no equivalent on this ruler. |
| E02.md | 154 | G Ionian on the Mode ruler, switchable between the relative view (same notes, seven homes) and the parallel view (same home, seven modes). | Yes | Description of the old ruler view. No equivalent layout. |
| E02.md | 225 | Switch to 7th and the fourth note shows which kind of seventh. | No | Sevenths in the key strip switches to seventh chords. It does not reproduce the ruler’s stacked fourth note. |
| E02.md | 226 | C major on the Mode ruler in the chords view: seven rows, each stacking every other note of the scale from one degree, Dm selected. | Yes | Description of the old ruler view. No equivalent layout. |
| E03.md | 152 | Watch the first chart as you switch. | Yes | Check whether the first chart stays visible when a different version opens. |
| E03.first-inversion.1.md | 21 | On guitar, the C6 here leaves out the G: press string 1, fret 3 to hear all four. | No | Press your own opens a separate view. No evidence that tapping that fret edits the C6 preset on this card. |
| E05.md | 91 | Press Hear the chain and follow the line: the same step, string after string, stays on one fret until it crosses a closer pair. | No | Hear every pair is outside the two visible sound choices. The remaining buttons play an interval. |
| E05.md | 120 | Press Hear the chain and listen to one letter climbing an octave at a time, two strings per step. | No | Hear every pair is outside the two visible sound choices. The remaining buttons play an interval. |
| E08.md | 59 | Open Chords & modes in C major to see them: C is on sand. | No | Circle of Fifths has numbered slices and Make … home. The old colour display is gone. |
| E08.md | 59 | Press G › to turn the wheel one step, and C moves to the leaving side and turns sage. | No | Circle of Fifths has numbered slices and Make … home. The old colour display is gone. |
| E08.md | 59 | Press ‹ C, then ‹ F, and C ends up pointing back, on mist. | No | Circle of Fifths has numbered slices and Make … home. The old colour display is gone. |
| E08.md | 61 | Open the chord list beside the wheel and watch C: sand in C, sage in G, mist in F. | No | Circle of Fifths has numbered slices and Make … home. The old colour display is gone. |
| E29.md | 84 | Jam does step 1 for you. | No | Just the 3 and 7 is a neck view for a pair. The next sentence describes a guide-tone readout under the chords. |
| E29.md | 86 | Practice the targets over the band here; Open in Jam when you want the names printed under each chord. | No | Show › Just the 3 and 7 shows guide tones on the neck. I found no control to print them under each chord. |
| E34.md | 125 | Drums has plenty. | Yes | Band has Drums for volume and on or off. No groove picker found for this card. |
| FS02.md | 98 | Open Jam from the card and choose Improvise → Short replies → Full band. | No | Open the song opens the tune. No Improvise › Short replies control for this song. |
| FS03.md | 85 | Audiation check: Tap Hear drone + scale on the Mode ruler above, pause after the chord rings, and hear `1`, `5`, `8` and the flipped note (`A♭` vs. `A♮`) in your head before touching a fret (humming quietly is optional, never required). | No | Hold the home note under it and a row give a drone and scale. No chord cue to pause after was established. |
| FS06.md | 137 | Under the two chords is a line that reads Same fifth, Down 1 semitone, Same root. | No | The old comparison panel has gone. |
| FS06.md | 137 | The small buttons below it hold more one-fret moves. | No | The old comparison panel has gone. |
| LX-FIFTHS.md | 93 | Tap a note on string 6 below and the line redraws from there. | No | A tap sets the reference. That interval everywhere has no verified chain starting there. |
| LX-MODES.md | 380 | Tap one window and read that note’s seven different jobs. | No | The new ruler takes row presses, without a seven-job window. |
| LX-MODES.md | 381 | The relative view: C major’s seven notes, with each of its seven modes starting one note higher, D Dorian selected. | No | The Mode ruler keeps one home across its rows. |
| LX-SHAPES.md | 109 | With a box in front, the drawings under it show the way into each neighbour, and Boxes › Joins puts every join on one page. | No | Show › Box edges › Joins exists. Check the two drawings under the box. |
| LX-SHAPES.md | 113 | Under a box in front, the Neck shows that as a hand map: the fingers for each string, thinnest string first, the way tab reads. | No | Check the hand map in the replacement box view. |
| N09.md | 148 | The Chord book lists shells for the everyday seventh chords, for example G7, and the next size up, four notes on the thinner strings, under drop 2. | No | Library › Chords has ways to hold G7. No verified groups called shells and drop 2. |
| N10.md | 129 | Press each chart, then choose In F on the band above and comp through it. | No | Press Play beside In F to comp through it. None of these three custom charts appears here. |
| N10.md | 131 | Press a chart to hear it. | No | None of the three grip charts survives the card filter. |
| N16.md | 105 | Open in Jam prints the notes to aim for under the chord that’s playing, if you want them in front of you. | No | No Open in Jam. Just the 3 and 7 cannot promise this exact line of targets (C, F, G♯, A). |
| N18.md | 96 | Press each and listen for the top note: it is the melody. | No | None of the five grip charts survives the card filter. |
| u00.md | 55 | Then press Play below and switch between High-G and Low-G. | No | High G and Low G are in Settings › Tuning. The local figure has one state and no switch. |
| u00.md | 88 | Choose yours on the switch, and the tuner, the chord charts and every lesson follow it. | No | Choose yours in Settings › Tuning. The promise about every lesson is unverified because figures can set their own tuning. |
| u03.md | 66 | Press both charts and listen: the top note changes, the chord doesn’t. | No | Only the first Am chart survives. |
| u09.md | 22 | Press Hear each A4 under the neck and listen: the place changes, the pitch doesn’t. | No | Two A positions plays a pair. This lesson’s lens defaults to guitar. Check the four-place action on ukulele. |
| u11.md | 18 | Press G7, then G, and listen for the one note that climbs. | No | Only G7 survives on this chart card. |
| u11S.md | 54 | Press each one. | No | C7 and D7 have no charts on this card. |
| u13.md | 26 | Press each chart, lowest first. | No | The five charts are filtered out. |
| **Removed names** | | | | |
| B00.md | 95 | By ear plays each string’s note for you to match. | No | Tap each string to hear its note for you to match. |
| B00.md | 105 | Tap its key in the row of six under the pointer, so the tuner listens for that string alone, then turn slowly towards the note. | No | Tap its key under the pointer to hear the note, then turn slowly towards it. |
| B00.md | 107 | Tap the key at the top of the tuner and choose Standard: these lessons are written for E A D G B E. | No | Open Settings › Tuning and choose Standard: these lessons are written for E A D G B E. |
| B00.md | 109 | To tune by ear instead, choose By ear and pluck your own string along with the tuner’s note. | No | To tune by ear instead, tap a string and pluck your own string along with the tuner’s note. |
| B00.md | 111 | After today, the tuning fork at the top of every screen opens the same tuner. | No | After today, Tools › Tuner opens the same tuner. |
| B00.md | 117 | Press Play along and pluck one open string a bar, on beat 1, the string named after the chord: string 6 under Em, 5 under Am, 4 under D, 3 under G, 2 under Bm, and string 1 under the last Em. | No | Press Play and pluck one open string a bar, on beat 1, the string named after the chord: string 6 under Em, 5 under Am, 4 under D, 3 under G, 2 under Bm, and string 1 under the last Em. |
| B01.md | 48 | Press Play along and play the tune over the band, letting each note sound right up to the next. | No | Press Play and play the tune over the band, letting each note sound right up to the next. |
| B01T.md | 92 | Press Play along and play one note a bar on beat 1, all at fret 5: A, D, G, C, on strings 6, 5, 4 and 3. | No | Press Play and play one note a bar on beat 1, all at fret 5: A, D, G, C, on strings 6, 5, 4 and 3. |
| B02.md | 104 | Press Play along and play the knock again and again, one knock every two bars. | No | Press Play and play the knock again and again, one knock every two bars. |
| B02R.md | 69 | Any chord in Fretboard › Chords shows its box beside the neck, so you can check one against the other until it’s automatic. | No | Any chord in Library › Chords shows its box beside the neck, so you can check one against the other until it’s automatic. |
| B04.md | 43 | Press Play along. | No | Press Play. |
| B05.md | 85 | Press Play along on Em only and strum the 3-3-2 until it sits. | No | Press Play beside Em only and strum the 3-3-2 until it sits. |
| B05A.md | 112 | Press D, then Dm, and watch the numbers. | No | Press “D, then Dm · one note moves” and watch the numbers. |
| B06.md | 145 | Press Play along and play the start of the Saints over and over: C, E and F on beats 2, 3 and 4, then G on the next 1, held through the bar. | No | Press Play and play the start of the Saints over and over: C, E and F on beats 2, 3 and 4, then G on the next 1, held through the bar. |
| B07.md | 83 | Press + beside the key seven times, from C up to G, or drag the tape, and watch the seventh window. | No | Change Key from C to G and watch the seventh note in the Major row. |
| B08.md | 41 | Press Play on each, then Hear G♯ → G for the one note that moved. | No | Press E, then Em and listen for the one note that moved. |
| B08.md | 76 | Switch the lab’s labels to Degrees and the numbers say what happened. | No | Switch the lab’s Labels to Numbers and the numbers say what happened. |
| B08.md | 128 | Compare chords sets any major and minor grip side by side, and Chords and chord symbols moves the third again, then takes it out altogether. | No | Change it to in Library › Chords compares major and minor grips, and Chords and chord symbols moves the third again, then takes it out altogether. |
| B09.md | 21 | Then press Hear each B3 under the neck and listen: the place changes, the pitch doesn’t. | No | Then tap B on string 3, fret 4, press Hear the same pitch and listen: the place changes, the pitch doesn’t. |
| B09.md | 105 | To see every B at once, turn on Octaves too in the neck at the top. | No | To see every B at once, tap B on the neck at the top. |
| B11R.md | 101 | Press Play along and play each chord’s root on beat 1, letting it ring for the bar. | No | Press Play and play each chord’s root on beat 1, letting it ring for the bar. |
| B11R.md | 117 | Choose Open in Jam and change the key there. | No | Choose A in Key, then Move the song to A. |
| B12.md | 62 | Press each to hear what yours should sound like, and strum only the strings the chart shows. | No | Press E5 · open, G5 · fret 3 and A5 · fret 5 to hear what yours should sound like, and strum only the strings the neck shows. |
| B13.md | 96 | Press Play along and strum C and little F with the band, two bars of each, F on strings 4 to 1. | No | Press Play and strum C and little F with the band, two bars of each, F on strings 4 to 1. |
| B13B.md | 53 | The band’s guitar plays a riff too; choose Silence guitar to have it to yourself. | No | The band’s guitar plays a riff too; switch Guitar off in Band to have it to yourself. |
| B13B.md | 112 | Next time round play the riff, with Silence guitar on so it’s yours alone. | No | Next time round play the riff, with Guitar off in Band so it’s yours alone. |
| B14B.md | 63 | Then press Drone in the lab. | No | Then press Whole tone in the lab. |
| B14B.md | 83 | Where the microphone isn’t available, choose By ear, then string 1: its open E is the exact pitch to aim at, and Keep ringing repeats it. | No | Where the microphone isn’t available, press Keep a string ringing, then string 1: its open E is the exact pitch to aim at, and the tuner repeats it. |
| bj00.md | 48 | If the tuner below shows six strings, it’s set to a guitar: press Switch to banjo on its card. | No | If the tuner below shows six strings, it’s set to a guitar: choose Banjo in Settings. |
| bj00.md | 50 | By ear plays each string’s note for you to match. | No | Tap each string to hear its note for you to match. |
| bj01.md | 83 | Press Play along and play thumb first: thumb on string 3 as each bar starts, pinch, thumb on string 4, pinch. | No | Press Play and play thumb first: thumb on string 3 as each bar starts, pinch, thumb on string 4, pinch. |
| bj01.md | 83 | Press the − beside Tempo whenever you need more room. | No | Press the − beside the tempo whenever you need more room. |
| bj02.md | 122 | Press Play along and roll on open strings, eight notes to every bar, thumb on string 3 as each bar starts. | No | Press Play and roll on open strings, eight notes to every bar, thumb on string 3 as each bar starts. |
| bj02.md | 122 | Once it runs without your attention, press the + beside Tempo: each press adds four. | No | Once it runs without your attention, press the + beside the tempo: each press adds four. |
| bs00.md | 47 | To tune by ear, choose By ear and match your string to the note it plays. | No | To tune by ear, tap a string and match your string to the note it plays. |
| bs00.md | 47 | After today, the tuning fork at the top of every screen opens the same tuner. | No | After today, Tools › Tuner opens the same tuner. |
| bs00.md | 94 | Press Play along and pluck one open string on beat 1 of each bar: string 4 under Em, string 3 under Am, string 2 under D and string 1 under G. | No | Press Play and pluck one open string on beat 1 of each bar: string 4 under Em, string 3 under Am, string 2 under D and string 1 under G. |
| bs01.md | 103 | Press Play along and play the roots, four a bar, with the band. | No | Press Play and play the roots, four a bar, with the band. |
| bs01.md | 107 | To have the low end to yourself, choose Open in Jam, then Write, then Band, and switch Bass off. | No | To have the low end to yourself, open Band and switch Bass off. |
| bs02.md | 68 | The band’s bassist plays on 1 and 3 as well, so when you’re together you’ll hear one bass, a little thicker; if you switched the band’s bass off in Jam last time, the low end is all yours. | No | The band’s bassist plays on 1 and 3 as well, so when you’re together you’ll hear one bass, a little thicker; if you switched Bass off in Band for this loop, the low end is all yours. |
| bs03.md | 137 | Press Play along and play octaves through the loop. | No | Press Play and play octaves through the loop. |
| bs03.md | 141 | To carry the line alone, switch the band’s Bass off in Jam, under Write and then Band. | No | To carry the line alone, switch the band’s Bass off in Band. |
| bs04.md | 131 | To be the only bass, choose Open in Jam, then Write › Band, and switch Bass off. | No | To be the only bass, open Band and switch Bass off. |
| bs04.md | 148 | Any groove in Jam works the same way. | No | Any groove in Songs works the same way. |
| bs05.md | 53 | To hear your approach notes on their own, switch that player off as in the last lesson: Open in Jam, then Write › Band, then Bass. | No | To hear your approach notes on their own, switch that player off as in the last lesson: Band, then Bass. |
| bs06.md | 102 | Then choose Open in Jam, Write › Band, and switch Bass off, and the bottom of the band is yours. | No | Then open Band and switch Bass off, and the bottom of the band is yours. |
| bs07.md | 51 | Switch it off as you did for the blues (Open in Jam, Write › Band, Bass) and the riff is the only thing at the bottom. | No | Switch it off as you did for the blues (Band, Bass) and the riff is the only thing at the bottom. |
| bs07.md | 121 | Jam is the band without a lesson around it. | No | Play is the band without a lesson around it. |
| bs07.md | 121 | Its progression library has the Twelve-bar blues and the Four-chord pop loop from this path, and many more. | No | Songs › Progressions has the Twelve-bar blues and the Four-chord pop loop from this path, and many more. |
| bs07.md | 121 | Switch the band’s Bass off under Write › Band and the bottom is yours. | No | Switch the band’s Bass off under Band and the bottom is yours. |
| BTS-MIAB.md | 126 | The Chord book calls the shape C♯sus2. | No | Library › Chords calls the shape C♯sus2. |
| BTS-MIAB.md | 351 | Press Play along and play one shape per bar. | No | Press Play and play one shape per bar. |
| E01.md | 285 | Choose P5 in the lens above to see where a fifth sits on your instrument, and tap an F or a G to start from there. | No | Choose Perfect 5th under Show › Interval to see where a fifth sits on your instrument, and tap an F or a G to start from there. |
| E01.md | 285 | Then press Play along. | No | Then press Play. |
| E02.md | 42 | Press Play along, then switch to Home on A. | No | Press Play beside Home on C, then beside Home on A. |
| E02.md | 54 | Press Hear it over C, then turn on Show the other home and press Hear it over A. | No | Press Hear C major, then Hear A minor. |
| E02.md | 72 | Show the other home to number the same notes from A. | No | Choose A minor in Key to number the same notes from A. |
| E02.md | 82 | Press Hear it up the string. | No | Press Hear the string. |
| E02.md | 110 | Press Play along, then switch from Major to Natural minor. | No | Press Play beside Major, then beside Natural minor. |
| E02.md | 136 | Ion is major, Aeo is natural minor, and the other five rows are the modes, further down this page. | No | Major is Ionian, Natural minor is Aeolian, and the other five rows are the modes, further down this page. |
| E02.md | 136 | Same notes gives each of the seven letters a turn as home. | No | In Show › Same notes, other home, “Modes of the same notes” gives each of the seven letters a turn as home. |
| E02.md | 136 | Same root keeps G as home and changes the letters, so the Ion and Aeo rows show G major against G minor: B, E and F♯ each drop a semitone, the same three degrees as A major to A minor. | No | The Mode ruler keeps G as home and changes the letters, so the Major and Natural minor rows show G major against G minor: B, E and F♯ each drop a semitone, the same three degrees as A major to A minor. |
| E02.md | 153 | In Same root, the 1 stays in the first column and the letters change. | No | On the Mode ruler, the 1 stays in the first column and the letters change. |
| E02.md | 188 | Modes are a colour, not a starting fret hears all seven this way, One scale, many names looks a mode up by any of its names, and Fretboard › Harmony › Modes lays them side by side. | No | Modes are a colour, not a starting fret hears all seven this way, One scale, many names looks a mode up by any of its names, and Tools › Mode ruler lays them side by side. |
| E02.md | 204 | Modes are a colour, not a starting fret does the same for the seven modes, and the Keys tab of the Fretboard draws any of these on the neck. | No | Modes are a colour, not a starting fret does the same for the seven modes, and Key draws any of these on the neck. |
| E03.md | 74 | The chord charts and the band follow the instrument in your hands, and the Chord book has more grips for nearly every chord here. | No | The chord charts and the band follow the instrument in your hands, and Library › Chords has more grips for nearly every chord here. |
| E03.md | 99 | Press Play along and switch between A, Am and A5 while it plays. | No | Press Play beside A, Am and A5 in turn. |
| E03.md | 111 | Compare chords lays G and Gm side by side. | No | In Library › Chords, open G and choose Gm under Change it to. |
| E03.md | 148 | Press Play along and switch between A, A7 and Amaj7. | No | Press Play beside A, A7 and Amaj7. |
| E03.md | 173 | Press each one, then open it in the Chord book for more ways to hold it. | No | Press each one, then open it in Library › Chords for more ways to hold it. |
| E03.md | 210 | Each symbol opens that chord in the Chord book. | No | Each symbol opens that chord in Library › Chords. |
| E03.md | 235 | Press Play along on Plain: A, A, D, A. | No | Press Play beside Plain: A, A, D, A. |
| E03.md | 241 | Choose Open in Jam, move the loop to G, and those become G and C while the numerals stay put. | No | Choose G in Key, then Move the song to G, and those become G and C while the numerals stay put. |
| E03.first-inversion.1.md | 21 | Tap the presets or click frets directly. | No | Tap a chart or choose Press your own. |
| E04.md | 132 | Press Play along and strum once on every beat, four a bar; on bass, play each chord’s root. | No | Press Play and strum once on every beat, four a bar; on bass, play each chord’s root. |
| E04.md | 347 | To practice it, press Play along, strum down on each beat and up on each &, then choose Shuffle without stopping. | No | To practice it, press Play beside Straight, strum down on each beat and up on each &, then press Play beside Shuffle. |
| E04.md | 384 | Press Play along and switch from Once a bar to Twice a bar while the band plays. | No | Press Play beside Once a bar, then beside Twice a bar. |
| E05.md | 43 | Press Hear each under the neck and listen: the place changes, the pitch doesn’t. | No | Tap a note, then press Hear the same pitch under the neck and listen: the place changes, the pitch doesn’t. |
| E05.md | 73 | Press Hear it up the string and listen for the two short steps. | No | Press Hear the string and listen for the two short steps. |
| E05.md | 81 | The letters under the neck choose another string. | No | Use Show › String to choose another string. |
| E05.md | 135 | To see every octave of one note at once, switch on Octaves too in the first lens. | No | To see every octave of one note at once, tap that note on the first neck. |
| E05.md | 169 | Press Play along and play each chord’s root on beat 1, then its octave on beat 3. | No | Press Play and play each chord’s root on beat 1, then its octave on beat 3. |
| E07.md | 37 | This wheel is the same one as in Fretboard › Harmony. | No | This wheel is the same one as in Tools › Circle of Fifths. |
| E07.md | 57 | Press D › or ‹ C to turn one fifth at a time. | No | Press D or C, then make it home, to turn one fifth at a time. |
| E07.md | 98 | Tap any wedge inside the keyhole to hear it: IV, I and V on the outer ring, ii, vi and iii in the middle, vii° inside. | No | Tap a numbered slice of the circle to hear it: IV, I and V on the outer ring, ii, vi and iii in the middle, vii° inside. |
| E07.md | 102 | Press Play along below, then switch between C and G. | No | Press Play beside In C below, then beside In G. |
| E08.md | 41 | Press Play along to hear three bars of C and one bar that changes. | No | Press Play to hear three bars of C and one bar that changes. |
| E08.md | 96 | Press Play along, then switch to In G and In A while the band plays. | No | Press Play beside In C, then In G and In A. |
| E08.md | 180 | Play along, then choose Open in Jam to keep going with the version you like. | No | Press Play beside the version you like. |
| E08.one-note-change.1.md | 11 | Hear a chord change through one moving note and carry the exact loop straight into Jam. | No | Hear a chord change through one moving note and carry the exact loop straight to the band. |
| E08.one-note-change.1.md | 21 | Press Hear loop and hum the target note on each bar. | No | Press Play and hum the target note on each bar. |
| E08.one-note-change.1.md | 27 | Hit Play with band in Jam above. | No | Hit Play above. |
| E26.md | 33 | Switch to one and the Fretboard, the Chord book and Jam’s neck redraw for it. | No | Switch to one and the neck and the charts redraw for it. |
| E26.md | 45 | Its tuning picker, top left, switches Interval to Drop D, DADGAD or Open G, and the Fretboard, the Chord book and Jam follow. | No | Tuning in Settings switches Interval to Drop D, DADGAD or Open G, and the neck and the charts follow. |
| E26.md | 47 | Pick the tuning from the key at the top of the tuner. | No | Pick the tuning from Settings › Tuning. |
| E26.md | 47 | By ear plays each new string’s note if the microphone isn’t available. | No | Tap each string to hear its new note if the microphone isn’t available. |
| E26.md | 68 | Open the Fretboard’s Neck with Find matching notes on (it’s in the Show menu if you need it), then tap a note: a double ring marks each place with exactly that pitch and a dashed single ring each of its octaves, in whichever tuning you’ve chosen. | No | Choose The same note elsewhere in Show, then tap a note: a double ring marks each place with exactly that pitch and a dashed single ring each of its octaves, in whichever tuning you’ve chosen. |
| E29.md | 71 | Voice leading is the full account, and the Chord book lists a shell voicing for most seventh chords. | No | Voice leading is the full account, and Library › Chords lists a shell voicing for most seventh chords. |
| E29.md | 94 | On guitar, A chord, one note at a time puts three of them inside a box you know, and the Chords tab of the Fretboard lights up any chord’s tones across all six strings. | No | On guitar, A chord, one note at a time puts three of them inside a box you know, and Show › On its own lights up any chord’s tones across all six strings. |
| E31.md | 98 | Modes are a colour, not a starting fret covers the rest of the family, and Jam has a Dorian vamp to play over. | No | Modes are a colour, not a starting fret covers the rest of the family, and there’s a Dorian vamp below to play over. |
| E31.md | 112 | The Keys tab of the Fretboard shows a key’s notes and chords together, and Playing over changes turns the habit into a method. | No | Key shows a key’s notes and chords together, and Playing over changes turns the habit into a method. |
| E31.dorian.1.md | 10 | Keep A as home and flip one note — F♯ instead of F — to hear Am–D (Dorian) against Am–Dm (natural minor) straight on the Mode ruler and in Jam. | No | Keep A as home and flip one note — F♯ instead of F — to hear Am–D (Dorian) against Am–Dm (natural minor) straight on the Mode ruler and with the band. |
| E31.dorian.1.md | 11 | Hear and locate the raised 6th that separates Dorian from natural minor, then open the Mode ruler or Jam. | No | Hear and locate the raised 6th that separates Dorian from natural minor, then open the Mode ruler or press Play. |
| E34.md | 11 | Five families, from Renaissance dance grounds to the four-chord loop, with every ancestor and descendant ready to play in Jam. | No | Five families, from Renaissance dance grounds to the four-chord loop, with every ancestor and descendant ready to play with the band. |
| E34.md | 100 | Play it in Jam, slowly and in three. | No | Play it, slowly and in three. |
| E34.md | 123 | Open any of them in Jam and change one thing. | No | Open any of them and change one thing. |
| E34.md | 127 | Move the key chip and the numerals stay put while the chords change. | No | Move the song in Key and the numerals stay put while the chords change. |
| FS01.md | 35 | The figure below opens on Penta: the A minor pentatonic box at fret 5 with every dot lit. | No | The figure below opens on Pentatonic alone: the A minor pentatonic box at fret 5 with every dot lit. |
| FS01.md | 40 | Tap Roots. | No | Tap Home notes in Show. |
| FS01.md | 41 | Commit to a fret, play it, and only then tap Penta to check. | No | Commit to a fret, play it, and only then tap Pentatonic alone in Show to check. |
| FS01.md | 47 | Open Pulse at 72, press Backbeat (2 & 4) and then Start. | No | Open Metronome at 72, press 2 and 4 and then Start the click. |
| FS01.md | 49 | Internalization test: Under Thin the click, choose Silent bars. | No | Internalization test: Under Leave out, choose Every other bar. |
| FS01.md | 55 | Use the day arrows to bump one key clockwise each session. | No | Use the Circle of Fifths to bump one key clockwise each session. |
| FS02.md | 66 | The figure opens on Fourths. | No | The figure opens on Where string 2 shifts. |
| FS02.md | 80 | The figure opens on Chord: A, C and E, the three notes of A minor, everywhere the box at fret 5 holds them. | No | The figure opens on Shapes up the neck: A, C and E, the three notes of A minor, everywhere the box at fret 5 holds them. |
| FS02.md | 85 | Tap Penta. | No | Tap Pentatonic alone in Show. |
| FS02.md | 86 | Internalization test: with the figure on Penta, call `1`, `♭3` or `5` out loud and land on the nearest one without hunting. | No | Internalization test: with the figure on Pentatonic alone, call `1`, `♭3` or `5` out loud and land on the nearest one without hunting. |
| FS03.md | 28 | Tap Aeolian, then Dorian, then Mixolydian. | No | Tap Natural minor, then Dorian, then Mixolydian. |
| FS03.md | 79 | Turn on Show the other home: every note stays put except A♭, which steps up a fret to A, the bright ♮6! | No | Compare Natural minor and Dorian on the Mode ruler in C: every note stays put except A♭, which steps up a fret to A, the bright ♮6! |
| FS03.md | 86 | The second tab stops on `2` for two beats before it lets go. | No | The second version stops on `2` for two beats before it lets go. |
| FS04.md | 27 | Tap Roots, Chord, Penta and Scale, pressing Hear it after each. | No | Tap Home notes, On its own, Pentatonic alone and Every note in Show, playing each in turn. |
| FS04.md | 35 | Guess, then press Play on each tab. | No | Guess, then press each version. |
| FS04.md | 122 | Choose a mystery tab and listen for the distance from the first note to the second. | No | Choose a mystery version and listen for the distance from the first note to the second. |
| FS04.md | 130 | Four mystery tabs play fret 5 and one hidden note over an A drone. | No | Four mystery versions play fret 5 and one hidden note over an A drone. |
| FS04.md | 185 | Internalization test: four out of four, every guess played before you open the answers. | No | Internalization test: four out of four, every guess played before you choose See the answer. |
| FS04.md | 191 | The figure opens on Penta: five landmarks, labelled by degree, and no hexagons. | No | The figure opens on Pentatonic alone: five landmarks, labelled by degree, and no hexagons. |
| FS04.md | 197 | Tap Scale on the figure. | No | Tap Every note in Show. |
| FS04.md | 198 | Turn on Scale to check the notes in this position. | No | Choose Every note in Show to check the notes in this position. |
| FS05.md | 27 | Press Play on each tab to check your ears against it. | No | Press each version to check your ears against it. |
| FS05.md | 57 | Guess, then step through the tabs or press Play the staircase. | No | Guess, then step through the versions or press Play the staircase. |
| FS05.md | 92 | Play each chord as its tab lights. | No | Play each chord as its button lights. |
| FS05.md | 149 | Then switch the lab from Hidden to Both: the letter in the diamond is the name, and the numbers say major, minor or diminished. | No | Then switch Labels to Both: the letter in the diamond is the name, and the numbers say major, minor or diminished. |
| FS06.md | 28 | Press Play on each tab to check your ears against it. | No | Press each version to check your ears against it. |
| FS06.md | 93 | Play each chord as its tab lights and say its kind out loud: “sus two, minor, major, sus four.” | No | Play each chord as its button lights and say its kind out loud: “sus two, minor, major, sus four.” |
| FS06.md | 133 | The last two tabs are the same move in the other direction: from A major, string 2 goes up to fret 6. | No | The last two versions are the same move in the other direction: from A major, string 2 goes up to fret 6. |
| FS06.md | 137 | Open Compare chords on A and press Hear change: A major, then A minor. | No | Open A in Library › Chords and choose Am under Change it to: A major, then A minor. |
| FS06.md | 139 | Each tab below plays two chords on strings 3, 2 and 1 and shows you only the root. | No | Each version below plays two chords on strings 3, 2 and 1 and shows you only the root. |
| FS06.md | 147 | Four mystery tabs each play two three-note chords that differ by one note. | No | Four mystery versions each play two three-note chords that differ by one note. |
| FS06.md | 197 | Internalization test: four out of four, each guess played before you open the answers. | No | Internalization test: four out of four, each guess played before you choose See the answer. |
| FS06.md | 279 | In the third, say which note will move, and which way, before you press Hear change. | No | In the third, say which note will move, and which way, before you press Hear the change. |
| HLS-KEYS.md | 53 | Press Play along and play one note a bar, on beat 1. | No | Press Play and play one note a bar, on beat 1. |
| HLS-KEYS.md | 90 | For a band in that key, choose Open in Jam and change the key there. | No | For a band in that key, choose it in Key and move the song to it. |
| LX-FIFTHS.md | 77 | Press Play along. | No | Press Play. |
| LX-MODES.md | 261 | Try Hear B♭ → B and the whole difference arrives in two notes. | No | Try Aeolian, then Dorian and the whole difference arrives in two notes. |
| LX-MODES.md | 400 | Turn on Show the other home and watch what moves: only the squares and the numbers. | No | Choose A minor in Key and watch what moves: only the squares and the numbers. |
| LX-SHAPES.md | 70 | Switch Show to Scale to hang the rest of the notes on it. | No | Switch Show to Every note to hang the rest of the notes on it. |
| LX-SHAPES.md | 109 | On the Neck, set Boxes to Links to see where each pair of neighbours overlaps, or Map to colour every note by its box. | No | In Show, set Box edges to Links to see where each pair of neighbours overlaps, or Map to colour every note by its box. |
| LX-SHAPES.md | 127 | They’re two ways of cutting up the same neck, and the Neck shows both: switch between them under Boxes. | No | They’re two ways of cutting up the same neck, and the neck shows both: switch between them under Show › Box edges. |
| LX-SHAPES.md | 153 | Open the Neck in your own key and set Show to Roots. | No | Choose your own key and set Show to Home notes. |
| N03.md | 54 | Tap the box above it to bring box 2 to the front, and switch Show to Roots to find the As. | No | Use Where to bring box 2 to the front, and switch Show to Home notes to find the As. |
| N03.md | 67 | Boxes › Joins draws every pair of neighbouring boxes this way. | No | Show › Box edges › Joins draws every pair of neighbouring boxes this way. |
| N04.md | 40 | Tap any box to bring it to the front with its neighbours, and switch Show to Roots to see where the As fall. | No | Choose a box in Where to bring it to the front with its neighbours, and switch Show to Home notes to see where the As fall. |
| N04.md | 40 | The Neck labels each box with a letter, not a number: box 1 is E, box 2 D, box 3 C, box 4 A and box 5 G. | No | Where labels each box with a letter, not a number: box 1 is E, box 2 D, box 3 C, box 4 A and box 5 G. |
| N04.md | 100 | Switch Show to Roots to find the three Es. | No | Switch Show to Home notes to find the three Es. |
| N05.md | 46 | The Chord book’s five Cs, low to high. | No | The figure’s five Cs, low to high. |
| N05.md | 46 | Press each one: same chord, five colours. | No | Press each shape in the figure above: same chord, five colours. |
| N05.md | 65 | Switch to Nearest to see just the shape under the hand position. | No | Choose a shape in Where to see just the shape under the hand position. |
| N05.md | 91 | Switch Show between Chord and Scale below and watch the box grow out of the chord. | No | Switch Show between Shapes up the neck and Every note below and watch the box grow out of the chord. |
| N05.md | 99 | Switch Show to Scale to hang the rest of the box on it. | No | Switch Show to Every note to hang the rest of the box on it. |
| N05.md | 104 | One oddity worth knowing: on the Neck, a box in A minor is labelled by the A minor chord inside it, so box 2 is called D, though it holds C’s E shape. | No | One oddity worth knowing: in Where, a box in A minor is labelled by the A minor chord inside it, so box 2 is called D, though it holds C’s E shape. |
| N06.md | 148 | When yours sits on top of it, press Silence guitar · you carry it and the off-beats are yours. | No | When yours sits on top of it, switch Guitar off in Band and the off-beats are yours. |
| N07.md | 65 | Press Play along and walk the position up and back, one note a beat, while G, C and D go by underneath. | No | Press Play and walk the position up and back, one note a beat, while G, C and D go by underneath. |
| N07.md | 79 | Chord shows only G’s notes, + Pentatonic adds two neighbours, + Scale fills in the rest. | No | In Show, On its own shows only G’s notes, Pentatonic alone adds two neighbours, Every note fills in the rest. |
| N07.md | 87 | Start on Chord and add notes a stage at a time. | No | Start on On its own in Show and add notes a stage at a time. |
| N07.md | 101 | Scales and keys has the reasons the numbers work, and Harmony draws any major scale on the neck. | No | Scales and keys has the reasons the numbers work, and Key draws any major scale on the neck. |
| N08.md | 30 | Press Play along, then switch to In A and In C while the band plays. | No | Press Play beside In G, then In A and In C. |
| N08.md | 126 | When it feels easy, choose Open in Jam and change the key there: find I, and the other three are where the map says. | No | When it feels easy, change Key and move the song with it: find I, and the other three are where the map says. |
| N09.md | 60 | Labels are on Degrees, so each dot shows its job: 1 for the root, 3 or ♭3 for the third, 7 or ♭7 for the seventh. | No | Labels are on Numbers, so each dot shows its job: 1 for the root, 3 or ♭3 for the third, 7 or ♭7 for the seventh. |
| N10.md | 133 | When three keys feel easy, choose Open in Jam on the band and change the key there. | No | When three keys feel easy, change Key and move the song with it. |
| N12.md | 108 | Fretboard › Harmony will draw any minor key’s notes and chords together: open it here. | No | Key will draw any minor key’s notes and chords together: open it here. |
| N13.md | 107 | When yours sit inside its groove, press Silence guitar · you carry it. | No | When yours sit inside its groove, switch Guitar off in Band. |
| N15.md | 140 | Fretboard › Chords lights any chord’s notes across the whole neck. | No | Show › On its own lights any chord’s notes across the whole neck. |
| N17.md | 42 | Press Play along, then switch to Dorian without stopping and listen to the second chord: one note inside it climbs a fret. | No | Press Play beside Natural minor, then beside Dorian, and listen to the second chord: one note inside it climbs a fret. |
| N17.md | 88 | Switch to Relative to see the same notes with another home instead. | No | Switch to Same notes, other home in Show to see the same notes with another home instead. |
| u00.md | 92 | If the tuner below shows six strings, it’s set to a guitar: press Switch to ukulele on its card. | No | If the tuner below shows six strings, it’s set to a guitar: choose Ukulele in Settings. |
| u00.md | 94 | Choose By ear and it plays each string’s note for you to match. | No | Tap a string to hear its note for you to match. |
| u00.md | 102 | To tune by ear instead, choose By ear, pick a string and press Keep ringing: the tuner plays that note every few seconds. | No | To tune by ear instead, press Keep a string ringing and pick a string: the tuner plays that note every few seconds. |
| u00.md | 104 | After today, the tuning fork at the top of every screen opens the same tuner. | No | After today, Tools › Tuner opens the same tuner. |
| u00.md | 110 | Strum all four open strings slowly, then press the first chart and compare. | No | Strum all four open strings slowly, then press All four · strummed and compare. |
| u00.md | 114 | Press the other two charts to hear them. | No | Press the two charts to hear them. |
| u01.md | 99 | Press Play along, let the notes ring the first time and make them short the second. | No | Press Play, let the notes ring the first time and make them short the second. |
| u02.md | 98 | Press Play along, knock it on the body of your ukulele while you count out loud, then play it with the notes. | No | Press Play, knock it on the body of your ukulele while you count out loud, then play it with the notes. |
| u03.md | 54 | Press the − beside Tempo. | No | Press the − beside the tempo. |
| u04.md | 50 | Go back to One bar each for a few rounds, or press the − beside Tempo. | No | Go back to One bar each for a few rounds, or press the − beside the tempo. |
| u08.md | 21 | Press each chart below in turn, and listen for the one note that changes. | No | Press C major then C minor, and listen for the one note that changes. |
| u08.md | 23 | Press C, then Cm. | No | Press C major then C minor. |
| u08.md | 37 | Set that C beside the Chord book’s C minor and two strings change, though only one note of the chord does. | No | Set that C beside C minor in Library › Chords and two strings change, though only one note of the chord does. |
| u08.md | 74 | Chords and chord symbols moves the third, then leaves it out, and Compare chords sets any two grips side by side. | No | Chords and chord symbols moves the third, then leaves it out, and Change it to in Library › Chords compares related grips. |
| u11S.md | 52 | The Chord book also has a fuller D7, 2–2–2–3, with D on string 3. | No | Library › Chords also has a fuller D7, 2–2–2–3, with D on string 3. |
| u12.md | 122 | When you want longer, choose Open in Jam and let it run. | No | When you want longer, press Play and let it run. |
| **Same name, different action or location** | | | | |
| HLS-KEYS.md | 63 | You can do it while the music is running, and the band keeps its place: if it was on the second chord, it goes straight to the second chord in D. | Yes | You can do it while the music is running, and the band starts again on the first chord in D. |
| N02.md | 91 | The band follows the moment you choose, so you can switch keys mid-loop. | Yes | The band starts again the moment you choose, so you can switch keys mid-loop. |
| N10.md | 119 | You can switch while the music is running, and the band keeps its place. | Yes | You can switch while the music is running, and the band starts again. |
| u04.md | 46 | The band keeps its place when you switch. | Yes | The band starts again when you switch. |
| B00.md | 13 | Find out which string is string 1 (it sits nearer the floor than you’d think), tune all six with the tuner right on this page, then check them against a band. | Yes | Find out which string is string 1 (it sits nearer the floor than you’d think), tune all six with the tuner in Tools, then check them against a band. |
| B00.md | 39 | Press Play to hear the target, the six strings as they should sound, thickest first. | Yes | Press All six · thick to thin to hear the target, the six strings as they should sound, thickest first. |
| B00.md | 66 | Press Play on The two Es and listen to string 6 and string 1, apart and then together. | Yes | Press The two Es and listen to string 6 and string 1, apart and then together. |
| B01.md | 22 | Press Play and listen to the ends: here each note rings right up to the next. | Yes | Press Ode to Joy · let it ring and listen to the ends: here each note rings right up to the next. |
| B01.md | 68 | Press Play and listen to that single fret, slow and then fast: a film about a shark got a whole summer of dread out of it. | Yes | Press E–F, slow then fast and listen to that single fret, slow and then fast: a film about a shark got a whole summer of dread out of it. |
| B02.md | 34 | Press Play and listen for it. | Yes | Press Shave and a haircut · two bits and listen for it. |
| B02R.md | 31 | Press Play and watch each marker light as its string sounds. | Yes | Press Em · string by string and watch each marker light as its string sounds. |
| B04.md | 55 | If the change still arrives late, use the tempo controls above to slow the band down. | Yes | If the change still arrives late, use − beside the tempo to slow the band down. |
| B05.md | 71 | Press Play on All eight half-beats and copy it. | Yes | Press All eight half-beats and copy it. |
| B05.md | 93 | Put the strum back when the change is ready, and switch the band to Em and Am. | Yes | Put the strum back when the change is ready, and press Play beside Em and Am. |
| B05A.md | 56 | Press Play on each chord below, from E to Am to A, and listen for what changes. | Yes | Press each chord below, from E to Am to A, and listen for what changes. |
| B05A.md | 118 | Play it with the band in three steps: A and D with two bars each, then Add E for the whole loop, slowly, then Up to speed. | Yes | Play it with the band in three steps: Play beside A and D with two bars each, then Add E for the whole loop, slowly, then Up to speed. |
| B05C.md | 67 | Start on Two bars each of G and C, then Every bar, then Add D. | Yes | Press Play beside Two bars each of G and C, then Every bar, then Add D. |
| B05F.md | 97 | Start on Two bars each, so every chord gets a bar to settle in before it has to move, then switch to One bar each. | Yes | Press Play beside Two bars each, so every chord gets a bar to settle in before it has to move, then play One bar each. |
| B05S.md | 60 | Start on Two bars each, the way the song begins, then move to Every bar. | Yes | Press Play beside Two bars each, the way the song begins, then move to Every bar. |
| B05S.md | 79 | Start on Slow, and move to Song speed when D lands on 1 every time. | Yes | Press Play beside Slow, and move to Song speed when D lands on 1 every time. |
| B06.md | 39 | Press Play and the lab walks it for you, one note for each letter, then step through the other two. | Yes | Press E to G and the lab walks it for you, one note for each letter, then step through the other two. |
| B06.md | 86 | Press Play and step through the three starting notes. | Yes | Press E and step through the three starting notes. |
| B07.md | 22 | Press Play and listen to the last step, smaller than the two before it. | Yes | Press Frets 0 to 5 and listen to the last step, smaller than the two before it. |
| B07.md | 83 | The Mode ruler below shows the same thing without a neck. | Yes | The Mode ruler in Tools shows the same thing without a neck. |
| B07.md | 155 | Press Play and listen for its two small steps. | Yes | Press Show it on the neck and listen for its two small steps. |
| B08.md | 31 | Press Play on G–B–D · separate, then together and listen to three scale notes become one sound. | Yes | Press G–B–D · separate, then together and listen to three scale notes become one sound. |
| B08.md | 90 | Start with two bars of each chord, then switch to One bar each, where your index lifts and lands every bar. | Yes | Start with two bars of each chord, then press Play beside One bar each, where your index lifts and lands every bar. |
| B08S.md | 34 | Press Play and count the bars in threes. | Yes | Press The first half · the tune and count the bars in threes. |
| B08S.md | 82 | Switch to the second half when the first holds together, then try the tune over the band instead of the chords. | Yes | Press Play beside the second half when the first holds together, then try the tune over the band instead of the chords. |
| B09.md | 68 | The lab puts the two routes side by side on the neck: press Play on each and listen to the end of the G. | Yes | The lab puts the two routes side by side on the neck: press One string, then Two strings and listen to the end of the G. |
| B09F.md | 34 | Press Play and listen: four strings, four fingers, and each note still ringing when the next one starts. | Yes | Press Each finger owns a string · Em and listen: four strings, four fingers, and each note still ringing when the next one starts. |
| B09F.md | 57 | Press Play and follow the letters. | Yes | Press C and follow the letters. |
| B09F.md | 128 | Choose Em and Am on the band. | Yes | Press Play beside Em and Am on the band. |
| B09S.md | 34 | Press Play and keep your ear on string 1, the thinnest. | Yes | Press The verse · picked and keep your ear on string 1, the thinnest. |
| B11R.md | 76 | Press Play to hear the four roots in order, then step through the keys. | Yes | Press G to hear the four roots in order, then step through the keys. |
| B12.md | 82 | Start on One a bar: E5, G5, A5, E5, one strum each, letting it ring. | Yes | Press Play beside One a bar: E5, G5, A5, E5, one strum each, letting it ring. |
| B12.md | 82 | Then choose Under the riff, where the band holds E for two bars and leaves the moves to you, and play the riff over it. | Yes | Then press Play beside Under the riff, where the band holds E for two bars and leaves the moves to you, and play the riff over it. |
| B13.md | 148 | Press Play: the lab picks one string at a time and leaves a beat of space after each, so pick yours in the gap. | Yes | Press Full F: the lab picks one string at a time and leaves a beat of space after each, so pick yours in the gap. |
| B13B.md | 53 | Start on the band’s Straight version, then switch to Shuffle without stopping: only the second stroke moves. | Yes | Start on the band’s Straight version, then press Play beside Shuffle: only the second stroke moves. |
| B13S.md | 80 | Start on E, then A, two bars of each, then switch to E7, then A while it plays. | Yes | Start on “E, then A”, two bars of each, then press Play beside “E7, then A”. |
| B13S.md | 125 | Switch to All sevenths: it puts a seventh on all three chords, A7, D7 and E7, and still treats A7 as home. | Yes | Press Play beside All sevenths: it puts a seventh on all three chords, A7, D7 and E7, and still treats A7 as home. |
| B14.md | 118 | Start on Slow, and switch to Up to speed when the lines come round without a scramble. | Yes | Start on Slow, and press Play beside Up to speed when the lines come round without a scramble. |
| B14B.md | 32 | Press Play: D on string 3, fret 7, then the E two frets up that the bend has to reach. | Yes | Press Whole tone: D on string 3, fret 7, then the E two frets up that the bend has to reach. |
| B15.md | 49 | Press Play. | Yes | Press Stops on D. |
| bj00.md | 18 | Press Play and listen to the first note. | Yes | Press All five · string 5 to string 1 and listen to the first note. |
| bj00.md | 40 | Now choose All five together · G and press Play. | Yes | Now choose All five together · G. |
| bj00.md | 58 | Press Play on each: the fretted note, the open note, then both together. | Yes | Press each: the fretted note, the open note, then both together. |
| bj00.md | 90 | Press Play and follow the letters. | Yes | Press Show it on the neck and follow the letters. |
| bj01.md | 18 | Press Play and listen for one sound, not two. | Yes | Press The pinch and listen for one sound, not two. |
| bj01.md | 36 | Press Play in the lab and follow the letters: T is the thumb, m the middle finger. | Yes | Press Pinch first in the lab and follow the letters: T is the thumb, m the middle finger. |
| bj02.md | 18 | Press Play and listen to the notes ripple, eight to a bar, each one still ringing when the next arrives. | Yes | Press Forward roll · slow and listen to the notes ripple, eight to a bar, each one still ringing when the next arrives. |
| bs00.md | 12 | Name them, tune them with the tuner on this page, let one fret check each string against the next, then play them under a band. | Yes | Name them, tune them with the tuner in Tools, let one fret check each string against the next, then play them under a band. |
| bs00.md | 51 | Press Play on each pair: the fretted note, the open string, then both together. | Yes | Press each pair: the fretted note, the open string, then both together. |
| bs01.md | 41 | Press Play on With the kick, then on A hair late, and listen to the front edge of each beat. | Yes | Press With the kick, then A hair late, and listen to the front edge of each beat. |
| bs01.md | 71 | Press Play on Ringing, then Stopped short, and listen to the snare. | Yes | Press Ringing, then Stopped short, and listen to the snare. |
| bs02.md | 24 | Press Play on each and listen for one G at two heights. | Yes | Press each and listen for one G at two heights. |
| bs03.md | 109 | Press Play on Even, then Lean on the low notes. | Yes | Press Even, then Lean on the low notes. |
| bs04.md | 77 | Press Play on each version below. | Yes | Press each version below. |
| bs05.md | 59 | Press Play on both versions and listen to the last beat of each bar. | Yes | Press both versions and listen to the last beat of each bar. |
| bs06.md | 38 | Press Play on each and watch the dots: one shape, moved a string at a time. | Yes | Press each and watch the dots: one shape, moved a string at a time. |
| bs07.md | 57 | Press Play on each and listen to the last note. | Yes | Press each and listen to the last note. |
| E01.md | 48 | Choose how many frets apart and press Play, or press Play all twelve to hear the gap open one fret at a time. | Yes | Choose how many frets apart, or press Play all twelve to hear the gap open one fret at a time. |
| E02.md | 136 | The Mode ruler below lays out G major in rows. | Yes | The Mode ruler in Tools lays out the modes of G in rows. |
| E02.md | 208 | Tap a numeral below to hear its chord. | Yes | Tap a numeral in the Key row to hear its chord. |
| E02.md | 236 | Play along and switch homes, playing any of those seven notes over each loop. | Yes | Press Play beside Home on G, then Home on E, playing any of those seven notes over each loop. |
| E03.md | 235 | Then switch to Moving, where each chord picks up a one-note neighbour on the way: Asus4 to A, Asus2 to A, D to Dm. | Yes | Then press Play beside Moving, where each chord picks up a one-note neighbour on the way: Asus4 to A, Asus2 to A, D to Dm. |
| E08.md | 41 | Switch the last bar between Stay home, Leave and Point back while the band plays, and listen to the moment the loop comes round to C. | Yes | Press Play beside Stay home, Leave and Point back, and listen to the moment the loop comes round to C. |
| E08.md | 63 | In F it’s V: press Hear V → I there and C points straight at F. | Yes | In F it’s V: press Hear V fall to I on the wheel and C points straight at F. |
| E08.md | 73 | Switch between them while the band plays and listen to the last bar, and whether the song could stop there. | Yes | Press Play beside each one and listen to the last bar, and whether the song could stop there. |
| E08.md | 130 | Switch from Natural to Harmonic while the band plays and listen to the last change. | Yes | Press Play beside Natural, then Harmonic, and listen to the last change. |
| E08.md | 144 | Switch from In the key to Borrowed while the band plays. | Yes | Press Play beside In the key, then Borrowed. |
| E08.md | 162 | Switch from One a bar to Two a bar while the band plays: the same four chords, the same tempo and the same beat, and the harmony moves twice as often. | Yes | Press Play beside One a bar, then Two a bar: the same four chords, the same tempo and the same beat, and the harmony moves twice as often. |
| FS03.md | 86 | Press Play on Home below, then on 2 leans home. | Yes | Press Home below, then 2 leans home. |
| FS04.md | 122 | Press Play on Compare first. | Yes | Press Compare first. |
| FS05.md | 149 | Name each chord before you press Play. | Yes | Name each chord before you press One, Two or Three. |
| HLS-KEYS.md | 25 | Press Play to hear your part. | Yes | Press C to hear your part. |
| HLS-KEYS.md | 65 | Pressing Play on the neck stops the band, because two of you in two keys helps nobody. | Yes | Pressing a version on the neck stops the band, because two of you in two keys helps nobody. |
| LX-FIFTHS.md | 26 | Now press Play and stay at fret 5 for one more string. | Yes | Now press Stay at fret 5 and stay at fret 5 for one more string. |
| LX-FIFTHS.md | 67 | Tap a letter to make it home and hear its major chord. | Yes | Tap a letter to hear its major chord, then make it home. |
| LX-MODES.md | 49 | Guess, before you press Play, whether it will sound like the same scale twice. | Yes | Guess, before you press Over a C drone, whether it will sound like the same scale twice. |
| N01.md | 33 | Press Play on the figure and listen to string 3: one note sinks a fret, and a bright chord goes dark. | Yes | Press “F, then Fm · one finger lifts” and listen to string 3: one note sinks a fret, and a bright chord goes dark. |
| N02.md | 31 | Press Play on the figure: open Am, then the same shape two frets higher, with your index finger lying where the nut was. | Yes | Press Am, then Bm · the shape moves two frets: open Am, then the same shape two frets higher, with your index finger lying where the nut was. |
| N02.md | 67 | Press Play, then choose another key and watch the triangle slide without changing shape. | Yes | Press G, then choose another key and watch the triangle slide without changing shape. |
| N02.md | 101 | Hear Bm, G, D, A · four barre chords, then play it with the band, using the charts under the bars. | Yes | Hear Bm, G, D, A · four barre chords, then play it with the band, using Charts. |
| N03.md | 31 | Press Play on the figure and listen to the second box: the same tune of a scale, starting on C. | Yes | Press Box 2 · frets 7 to 10 and listen to the second box: the same tune of a scale, starting on C. |
| N03.md | 85 | Press Play, then choose Stop on the way and listen to the middle note. | Yes | Press Straight through, then choose Stop on the way and listen to the middle note. |
| N04.md | 30 | Press Play on the figure to hear it, from fret 2. | Yes | Press Box 5 · frets 2 to 5 to hear it, from fret 2. |
| N05.md | 30 | Press Play on the last one in the figure: five shapes, from the open strings up to fret 10, and every one of them is C major. | Yes | Press All five, low to high: five shapes, from the open strings up to fret 10, and every one of them is C major. |
| N09.md | 31 | Press Play, then choose Shell and play it again: three strings go quiet, and it still sounds like G7. | Yes | Press Full barre, then choose Shell and play it again: three strings go quiet, and it still sounds like G7. |
| N11.md | 39 | Switch to A push while it plays, and only bar 2 changes: Em becomes E7. | Yes | Press Play beside A push, and only bar 2 changes: Em becomes E7. |
| N11.md | 58 | Switch from In the key to Minor four while the band plays. | Yes | Press Play beside In the key, then Minor four. |
| N11.md | 74 | Step through the three chords and press Play on each. | Yes | Press each of the three chords. |
| N12.md | 48 | Press Play on Box, then step to Natural minor and play it again. | Yes | Press Box, then step to Natural minor and play it again. |
| N13.md | 129 | Choose In D or In G while the band plays, slide the grip, and keep the hand exactly as it was. | Yes | Press Play beside In D or In G, slide the grip, and keep the hand exactly as it was. |
| u00.md | 30 | Press Play and listen to the first note. | Yes | Press Four open strings and listen to the first note. |
| u01.md | 22 | Press Play and listen to the ends of the notes: each one rings right up to the next. | Yes | Press Twinkle · let it ring and listen to the ends of the notes: each one rings right up to the next. |
| u01.md | 50 | Press Play below to hear the four open strings, then choose Fret 1 and play it again. | Yes | Press Open below to hear the four open strings, then choose Fret 1 and play it again. |
| u02.md | 77 | Press Play and listen first, because a rhythm is easier to copy once it’s in your ear. | Yes | Press Shave and a haircut · two bits and listen first, because a rhythm is easier to copy once it’s in your ear. |
| u06.md | 24 | Press Play, then choose On string 1 and listen for what stays the same. | Yes | Press On string 2, then choose On string 1 and listen for what stays the same. |
| u06.md | 78 | Press Play to hear them one after the other and then together. | Yes | Press Fret 3 to hear them one after the other and then together. |
| u07.md | 23 | Press Play and listen for the last step, smaller than the two before it. | Yes | Press String 3 and listen for the last step, smaller than the two before it. |
| u07.md | 121 | Press Play on each to hear the difference it makes to a line. | Yes | Press String 2, then Open string 4 to hear the difference it makes to a line. |
| u11.md | 82 | Switch to C first while it plays to hear the difference, then back again. | Yes | Press Play beside C first to hear the difference, then back again. |
| u11S.md | 34 | Press Play and follow the highest note of each chord. | Yes | Press Into the refrain · strummed and follow the highest note of each chord. |
| **Still there** | | | | |
| B00.md | 85 | The two Es plays E2 on string 6, then E4 on string 1, then both together. | Yes | — |
| B00.md | 85 | All six plays E2, A2, D3, G3, B3 and E4 from string 6 to string 1. | Yes | — |
| B00.md | 93 | Tap Start listening, pluck string 6 and let it ring. | Yes | — |
| B00.md | 95 | Tap Start listening and pluck. | Yes | — |
| B01.md | 62 | Hear Ode to Joy · short and crisp at the top, then play it that way with the band. | Yes | — |
| B01.md | 88 | Up string 2: B, C, C sharp and D at frets 0, 1, 2 and 3. | Yes | — |
| B01.md | 98 | Up string 2 in the lab above plays it first. | Yes | — |
| B01T.md | 33 | Play each pair below: the fretted note, then the open string, then both together. | Yes | — |
| B01T.md | 41 | In tune, both are A at exactly the same height, like String 6 at fret 5 · open 5. | Yes | — |
| B01T.md | 43 | Move across: String 5 at fret 5 · open 4, then String 4 at fret 5 · open 3. | Yes | — |
| B01T.md | 45 | The whole chain hangs from string 6, so tune that one with the tuner first. | Yes | — |
| B01T.md | 50 | Get the open string close with the tuner below, then finish by ear. | Yes | — |
| B01T.md | 59 | Now String 3 at fret 5 · open 2. | Yes | — |
| B01T.md | 61 | String 3 at fret 4 · open 2 matches. | Yes | — |
| B01T.md | 61 | Then String 2 at fret 5 · open 1 goes back to the usual five. | Yes | — |
| B01T.md | 82 | Switch to Octaves to see what that does to a shape. | Yes | — |
| B02.md | 49 | Listen to Shave and a haircut · two bits first, because a rhythm is easier to copy once it’s in your ear, then play along. | Yes | — |
| B02.md | 55 | Press Play below. | Yes | — |
| B02.md | 96 | Then switch to No rest. | Yes | — |
| B02.md | 100 | Listen to With the D left ringing at the top: the rest is there on paper, but the D from beat 4 rings straight through it and blurs the gap. | Yes | — |
| B02.md | 108 | When it sits, press the tempo up a step or two. | Yes | — |
| B02R.md | 37 | Hear Em · strummed, then Em · string by string: six notes, string 6 first. | Yes | — |
| B02R.md | 52 | Read the TAB aloud, string and fret, then play Em · string by string above and follow along: it matches number for number. | Yes | — |
| B02R.md | 56 | Press this one to hear the same Em. | Yes | — |
| B02R.md | 58 | Press the box to hear the chord it describes. | Yes | — |
| B02R.md | 75 | Press this one and listen for the lowest note. | Yes | — |
| B02R.md | 77 | Tap the box to hear Am. | Yes | — |
| B03.md | 56 | In the player above, choose Em, Am · a slow ballad. | Yes | — |
| B04.md | 23 | Press each chart to hear it, then play each one yourself, every string clear, before they have to join up. | Yes | — |
| B05.md | 20 | Press Play and tap your foot with the kick: three strums land with it, on 1, 2 and 3. | Yes | — |
| B05.md | 20 | Then choose 3-3-2 and listen for the strum that arrives between two kicks. | Yes | — |
| B05.md | 79 | Choose On the beats · 1, 2, 3: three downstrums on the numbers, then a beat of rest, with the hand still swinging through it. | Yes | — |
| B05.md | 81 | Then choose The 3-3-2 · 1, 2-and, 4. | Yes | — |
| B05.md | 93 | Choose The 3-3-2 · Em, Am in the guitar player: two bars of each, same rhythm. | Yes | — |
| B05.md | 105 | Switch between the two below: only the last strum moves, from 4 back to 3. | Yes | — |
| B05A.md | 33 | Hear E to Am · the same shape, one string over first. | Yes | — |
| B05A.md | 44 | Hear A · string by string, then together: A, E, A, C♯, E. | Yes | — |
| B05A.md | 44 | Then press the chart and check your grip against it. | Yes | — |
| B05A.md | 54 | Put it on string 3, fret 1, strum all six strings, and you have E major: E · string by string, then together. | Yes | — |
| B05A.md | 110 | Hear Dm · string by string, then together, then D, then Dm · one note moves. | Yes | — |
| B05A.md | 118 | A, D, E, D uses the 3-3-2 strum, one bar each. | Yes | — |
| B05A.md | 160 | Then hear Am, Dm, E, Am, the minor version: the same three roots with A and D turned minor, and a different piece of music. | Yes | — |
| B05C.md | 34 | Hear Am to C · one finger moves and follow the bass. | Yes | — |
| B05C.md | 44 | Hear C · string by string, then together: C, E, G, C, E. | Yes | — |
| B05C.md | 46 | Press Am, then C. | Yes | — |
| B05C.md | 59 | Hear G · string by string, then together: G, B, D, G, B, G. | Yes | — |
| B05C.md | 59 | Press the chart to hear the grip you’re building. | Yes | — |
| B05C.md | 65 | From G to D the ring finger keeps its fret and steps one string over, from string 1 to string 2, and the other two fingers follow it: G to D · the ring finger keeps its fret. | Yes | — |
| B05C.md | 65 | G, C, G, D · one bar each leaves beat 4 free for the move, the way Drunken Sailor did. | Yes | — |
| B05C.md | 90 | Start with The last eight bars · strummed, because that’s where all three chords meet. | Yes | — |
| B05C.md | 90 | Then play The whole song · strummed. | Yes | — |
| B05C.md | 90 | The first line · picked gives you the opening of the tune, if you’d like to find the rest by ear. | Yes | — |
| B05F.md | 30 | Press Play, then choose Old faithful and watch beat 3. | Yes | — |
| B05F.md | 67 | Every swing strums all eight; old faithful leaves out the & of 1 and beat 3. | Yes | — |
| B05F.md | 75 | Hold Em and play All eight half-beats to get the hand swinging: down on every number, up on every “and”. | Yes | — |
| B05F.md | 79 | Hear Old faithful · slow, on Em, copy it, then try Old faithful · up to speed. | Yes | — |
| B05F.md | 91 | Hear With a strum on 3 · for comparison and listen to beat 3. | Yes | — |
| B05F.md | 95 | G, D, Em, C · old faithful gives each chord one bar. | Yes | — |
| B05F.md | 101 | When One bar each sits, press + a step or two at a time. | Yes | — |
| B05S.md | 35 | Hear The whole verse · strummed first: eight bars, two chords, one strum all the way through. | Yes | — |
| B05S.md | 48 | Press the chart to hear the grip, then hear D · string by string: D, A, D, F♯. | Yes | — |
| B05S.md | 58 | Then hear Em to D · one bar each. | Yes | — |
| B05S.md | 77 | Hear The tune · picked to learn the melody, and Tune and chords together to hear how they fit. | Yes | — |
| B05W.md | 32 | Press Play on Four, then choose Three and listen for the bass coming round sooner. | Yes | — |
| B05W.md | 69 | Four has four beats; Three has three, so the bass comes round a beat sooner. | Yes | — |
| B05W.md | 82 | Hear Bass, strum, strum · G and copy it. | Yes | — |
| B05W.md | 88 | Try Bass, strum, strum · G, C, D, then play it with the band, two bars of each chord. | Yes | — |
| B05W.md | 106 | Hear Amazing Grace · the chords and play along with bass, strum, strum. | Yes | — |
| B05W.md | 106 | Then learn Amazing Grace · the tune, and hear how they fit in Tune and chords together. | Yes | — |
| B05W.md | 110 | Second half loops “I once was lost” to the end, eight bars; Whole hymn is all sixteen. | Yes | — |
| B05W.md | 118 | Press Play on 3/4 · three pairs, then choose 6/8 · two threes and listen to the middle of the bar. | Yes | — |
| B05W.md | 159 | On the guitar it’s Six in a bar · two big beats: a bass note on 1 and another on 4, light strums between. | Yes | — |
| B06.md | 20 | Hear E4–G4 · minor third, then E4–G♯4 · major third, and listen to the second note of each pair. | Yes | — |
| B06.md | 62 | E to G on string 1: E open, F at fret 1, G at fret 3. | Yes | — |
| B06.md | 62 | E to G sharp: E open, F at fret 1, G sharp at fret 4. | Yes | — |
| B06.md | 68 | E4–F4 · one semitone and E4–F♯4 · whole step are both seconds, two letters, in their two sizes. | Yes | — |
| B06.md | 68 | E4–E5 · one octave is the open string against fret 12: the same name, twelve semitones higher. | Yes | — |
| B06.md | 70 | In B to D♯, the note at fret 4 of string 2 is D♯ because the count stops at D. | Yes | — |
| B06.md | 78 | Major third · When the Saints: “Oh when the saints” goes C, E, F, G. | Yes | — |
| B06.md | 79 | Minor third · Brahms’ Lullaby: “Lul-la-by” goes E, E, G. | Yes | — |
| B06.md | 80 | Happy Birthday · first line has both seconds in it: “Happy birth-” is a whole step up, “…to you” a semitone down. | Yes | — |
| B06.md | 115 | Tap another note to start from there, or change the interval. | Yes | — |
| B06.md | 149 | Then choose In G, the key you strummed it in. | Yes | — |
| B07.md | 22 | Then choose Frets 7 to 12. | Yes | — |
| B07.md | 62 | Play the halves as one climb: frets 0, 2, 4, 5, 7, 9, 11, 12 on string 3, letting your hand travel up the neck, or press G major · open to fret 12. | Yes | — |
| B07.md | 81 | In the figure, press E4–F♯4–G4 · 2 then 1, then E4–F4–G4 · 1 then 2, and listen to the last step into G. | Yes | — |
| B07.md | 106 | Degree 1 is home: the figure’s Two bars · finish on G3 ends there, and Two bars · finish on A3 stops one step short, on 2. | Yes | — |
| B07.md | 122 | G major in open position plays the same eight notes from there: | Yes | — |
| B07.md | 134 | Listen to Joy to the World · the scale, downwards in the figure above. | Yes | — |
| B07.md | 144 | If the band runs ahead, press Slower. | Yes | — |
| B07.md | 188 | Then choose In D on the band above and play it up and down, one note a beat. | Yes | — |
| B07.md | 190 | What makes major major follows the same pattern into every key, and D major on the neck shows it everywhere at once. | Yes | — |
| B08.md | 80 | Press E, then Em, and listen to string 3. | Yes | — |
| B08.md | 82 | Press E, then Em. | Yes | — |
| B08.md | 88 | Compare Em and E-major arpeggios, the last version of the figure at the top, puts minor first. | Yes | — |
| B08.md | 98 | Play Frère Jacques · major: C, D, E, C twice, then E, F, G twice. | Yes | — |
| B08.md | 110 | Listen to Frère Jacques · minor: the nursery round turns slow and dark. | Yes | — |
| B08.md | 114 | Choose Major for the tune as written and Minor for the one with E♭. | Yes | — |
| B08.md | 124 | Press each pair and follow the one string that changes. | Yes | — |
| B08S.md | 52 | Play The first half · the tune again and follow it on the table, eyes first, then fingers, as slowly as you like. | Yes | — |
| B08S.md | 56 | Play Bars 4 to 7 · G, then G♯. | Yes | — |
| B08S.md | 58 | Now play Bar 4 with G♯ · wrong on purpose: one note changed, the first G raised to G♯. | Yes | — |
| B08S.md | 60 | Press Em, then E, and listen to string 3 in each. | Yes | — |
| B08S.md | 62 | Press each one. | Yes | — |
| B08S.md | 64 | Hear Em, then E · one finger to put the two side by side. | Yes | — |
| B08S.md | 82 | Hear The first half · bass, strum, strum, then play it with the band. | Yes | — |
| B08S.md | 88 | Play The second half · the tune. | Yes | — |
| B09.md | 39 | Tap any other note to ask about that one. | Yes | — |
| B09.md | 47 | Hear B twice · two strings: the B at string 3, fret 4, then the open B. | Yes | — |
| B09.md | 55 | In the figure, hear G–B–D–B · one string, then G–B–D–B · two strings, separate, and try both from the table. | Yes | — |
| B09.md | 68 | Now hear G keeps ringing below B–D–B. | Yes | — |
| B09.md | 97 | One string: G, B and D at string 3, open, fret 4 and fret 7. | Yes | — |
| B09.md | 97 | Two strings: G on the open string 3, held, with B and D on string 2, open and fret 3. | Yes | — |
| B09.md | 105 | B3 to B4 · same name, another height, the figure’s last version, plays the open string 2 and then fret 12. | Yes | — |
| B09F.md | 47 | Play Each finger owns a string · Em: thumb, index, middle, ring, slowly, letting everything ring. | Yes | — |
| B09F.md | 49 | Then play Thumb, index, middle, ring · Em, then Am. | Yes | — |
| B09F.md | 49 | Press each chart to check your grips and hear the chords whole. | Yes | — |
| B09F.md | 55 | Hear Just the thumb · C, then G: strings 5 and 4 for C, strings 6 and 4 for G. | Yes | — |
| B09F.md | 57 | Now add two notes in the gaps: Thumb, index, thumb, middle · C. | Yes | — |
| B09F.md | 110 | Choose G, Am and Em in the lab above to see each one. | Yes | — |
| B09F.md | 112 | The alternating thumb · C, G, Am, Em in the figure plays the whole loop twice. | Yes | — |
| B09F.md | 112 | C only gives the thumb four bars on one chord. | Yes | — |
| B09F.md | 112 | C and G adds the first change, two bars each. | Yes | — |
| B09F.md | 112 | All four is the loop. | Yes | — |
| B09F.md | 112 | Stay on each step until the thumb runs without you watching it, and press Slower whenever you need more room. | Yes | — |
| B09S.md | 44 | Hear Am · thumb, then 3, 2, 1, 2, 3, then play it, counting 1 2 3, 4 5 6 aloud: the thumb on 1, string 1 on 4, everything ringing. | Yes | — |
| B09S.md | 62 | Then hear Am, C, D, F · the first line, one bar each. | Yes | — |
| B09S.md | 74 | Hear The verse · picked, then play it with the band. | Yes | — |
| B09S.md | 80 | Play Only string 1: two notes in sixteen bars, open E, and F♯ in the two D bars. | Yes | — |
| B09S.md | 82 | Now play Only string 3, one note a bar, plucked twice. | Yes | — |
| B10.md | 21 | Press G arrives on 3 and listen to the second bar turn back to the note the first bar started on. | Yes | — |
| B10.md | 40 | Press G arrives on 3, then Rest on 3 · G arrives on 4. | Yes | — |
| B10.md | 42 | G rings under the opening is a third option for the first bar: G keeps sounding while B–D–B moves above it, as it did in Let G keep ringing. | Yes | — |
| B11R.md | 36 | Press String 6 · the natural notes and listen to the steps: most are two frets wide, and two of them are only one. | Yes | — |
| B11R.md | 54 | String 5 runs the same alphabet from A: String 5 · the natural notes, at frets 0, 2, 3, 5, 7, 8, 10 and 12. | Yes | — |
| B11R.md | 58 | Press G, then C, and look at the lowest note of each. | Yes | — |
| B11R.md | 63 | Hear Fret 5 is the next string, open: A on string 6, D on string 5. | Yes | — |
| B11R.md | 64 | Hear Fret 12 is the open string again. | Yes | — |
| B11R.md | 72 | Hear Two strings over, two frets up, and play each pair with your index and ring fingers. | Yes | — |
| B11R.md | 101 | Then choose another key, on the band and on the neck. | Yes | — |
| B11R.md | 109 | Step the neck above to that key and play its four roots alone, slowly, then bring the band back. | Yes | — |
| B12.md | 31 | Press E5 · open, then G5 · fret 3, and listen for the same sound three frets higher. | Yes | — |
| B12.md | 57 | That’s G5 · fret 3. | Yes | — |
| B12.md | 58 | Keep the shape exactly as it is and slide it up two frets: A5 · fret 5. | Yes | — |
| B12.md | 68 | Hear The riff · E5, G5, A5 and listen to the gaps: most chords are cut short. | Yes | — |
| B12.md | 72 | Learn it from The riff · slower: | Yes | — |
| B12.md | 80 | Now hear The riff · everything left ringing: same chords, same timing, nothing stopped. | Yes | — |
| B12.md | 86 | If the jumps arrive late, go back to One a bar for a few rounds, or take the tempo down a few steps. | Yes | — |
| B13.md | 28 | Press E, then F: the whole chord climbs one fret. | Yes | — |
| B13.md | 76 | Choose G and the same hand sits two frets higher still. | Yes | — |
| B13.md | 88 | Hear Little F · four strings. | Yes | — |
| B13.md | 88 | The next version, Full F · six strings, is the same four strings with F and C added underneath. | Yes | — |
| B13.md | 181 | Full F: fret 1 on strings 6, 2 and 1, fret 3 on strings 5 and 4, fret 2 on string 3, played one string at a time from string 6 to string 1, then strummed. | Yes | — |
| B13.md | 181 | Little F: the same top four strings. | Yes | — |
| B13.md | 196 | Press F to hear all six strings together, the sound to aim for. | Yes | — |
| B13.md | 200 | When your F rings more often than not, go back to the C and F band and choose its Full F version. | Yes | — |
| B13.md | 204 | Hear Am, G, F, E · one strum each and follow the lowest note of each chord. | Yes | — |
| B13.md | 210 | When the changes come without a gap, try Am, G, F, E · with the 3-3-2. | Yes | — |
| B13.md | 212 | Easy grips swaps in open G and little F, so the whole loop works today. | Yes | — |
| B13.md | 212 | Barres is the real thing, two bars a chord. | Yes | — |
| B13.md | 212 | One bar each is the loop as the figure plays it, a little slower. | Yes | — |
| B13.md | 260 | Press each chart and match it. | Yes | — |
| B13B.md | 33 | Press The boogie on A · straight first, and listen for the one note that never moves. | Yes | — |
| B13B.md | 49 | Now hear The boogie on A · shuffled. | Yes | — |
| B13B.md | 90 | For the other two chords the riff keeps its shape and changes strings: The same riff on A, D and E. | Yes | — |
| B13B.md | 98 | Hear Twelve-bar blues in A · the shuffle, and count the bars out loud the first few times round. | Yes | — |
| B13B.md | 98 | It doesn’t settle, so it sends you back to bar 1: hear it alone in Bars 11 and 12 · the turnaround. | Yes | — |
| B13B.md | 112 | Twelve bars with A7, D7 and E7 is the same form with last time’s chords, a down-strum on every beat. | Yes | — |
| B13B.md | 112 | Strum on Slow first. | Yes | — |
| B13B.md | 112 | Then try Up to speed. | Yes | — |
| B13S.md | 33 | Hear A, then A7 · one finger lifts, and listen for the one note that changes. | Yes | — |
| B13S.md | 41 | That’s E7: E, then E7 · one finger lifts. | Yes | — |
| B13S.md | 50 | In D, then D7 · the shape flips, the D on string 2 drops to C. | Yes | — |
| B13S.md | 68 | Press both and listen to string 3: open G in A7, G♯ at fret 1 in Amaj7. | Yes | — |
| B13S.md | 76 | Play E to A · without the seventh, then E7 to A · the pull home. | Yes | — |
| B13S.md | 78 | Hear Inside E7 · two notes close in: G♯ rises one fret to A while D falls one fret to C♯. | Yes | — |
| B13S.md | 131 | Strum strings 5 to 1, and compare with B7 · string by string, then together. | Yes | — |
| B13S.md | 133 | Press B7, then E, and listen to E arrive. | Yes | — |
| B14.md | 30 | Press The box, low to high and listen for A, which comes round three times. | Yes | — |
| B14.md | 47 | On the whole neck in A minor, the blue squares mark A, your home note. | Yes | — |
| B14.md | 51 | Hear Start with three notes in the box above. | Yes | — |
| B14.md | 53 | Press A phrase that lands on A below. | Yes | — |
| B14.md | 53 | Then The same phrase, ending on D: the same rhythm, with only the last note changed. | Yes | — |
| B14.md | 57 | Play them one after the other, Ending on D, then on A, and you have a question and its answer. | Yes | — |
| B14.md | 57 | The same pair over a low A rings the open A string underneath, which makes it even clearer which ending is home. | Yes | — |
| B14.md | 71 | Press C over A7, then C over D7, and listen to the top note, C on string 1, fret 8. | Yes | — |
| B14.md | 101 | the same C over D7, where it’s one of the chord’s own notes, its seventh. | Yes | — |
| B14.md | 109 | A over A7: the chord’s own root, and home. | Yes | — |
| B14B.md | 55 | Whole tone: D4 at string 3 fret 7, then E4 at fret 9, over a drone of A2 and E4. | Yes | — |
| B14B.md | 55 | Stops short: D4, then E♭4 at fret 8, over the same drone. | Yes | — |
| B14B.md | 55 | Semitone: D4, then E♭4, over a drone of A2 and E♭4. | Yes | — |
| B14B.md | 55 | On string 2: G4 at string 2 fret 8, then A4 at fret 10, over A2 and A4; string 1 fret 5 is the same A4. | Yes | — |
| B14B.md | 75 | Play that note, let it ring, and bend string 3 up to meet it: Check it against string 2. | Yes | — |
| B14B.md | 79 | Stops short in the lab plays the worst case, a whole fret short, and it grinds. | Yes | — |
| B14B.md | 81 | Use the tuner below. | Yes | — |
| B14B.md | 87 | A semitone bend · D, then E♭ stops at the note in between. | Yes | — |
| B14B.md | 87 | Choose Semitone in the lab to hold E♭ as the drone. | Yes | — |
| B14B.md | 89 | In Up, and back down · D, E, D the release is a note in its own right, so let the string return under control. | Yes | — |
| B14B.md | 95 | Try both ideas in A bending lick, as its targets: bend D up to E and hold it with a little vibrato, play C, and land on A. | Yes | — |
| B14B.md | 105 | Choose On string 2 in the lab at the top to hear the target and hold it as a drone. | Yes | — |
| B14L.md | 32 | Press Hammer-on · C to D and watch string 3: two notes, and in your hands only the first one gets picked. | Yes | — |
| B14L.md | 49 | A pull-off is a small pluck made by the fretting hand: Pull-off · D to C. | Yes | — |
| B14L.md | 51 | Put the two together in Up and back · C, D, C: one pick stroke, three notes, then A. | Yes | — |
| B14L.md | 55 | If the D comes out late or faint, press Slower and play only the hammer-on, C on 1 and D after it, until both land with the band. | Yes | — |
| B14L.md | 59 | The pitch climbs to E: Slide · D up to E, and back. | Yes | — |
| B14L.md | 61 | Hear The same E at two addresses: string 3, fret 9 is exactly the note at string 2, fret 5, which has been in the box all along. | Yes | — |
| B14L.md | 61 | Play In the box, then Slide out. | Yes | — |
| B14L.md | 83 | In the box: D at string 3 fret 7, E at string 2 fret 5, G at string 2 fret 8, A at string 1 fret 5. | Yes | — |
| B14L.md | 83 | Slide out: D at string 3 fret 7 slides to E at fret 9, then G at string 2 fret 8 and A at string 2 fret 10. | Yes | — |
| B14L.md | 91 | A lick with all three: hammer C to D, slide up to E and back, pull off to C, land on A. | Yes | — |
| B15.md | 27 | Press The call and listen to where it stops. | Yes | — |
| B15.md | 39 | Hear Answer · same rhythm, lands on A: C, D, E, then A at string 4, fret 7. | Yes | — |
| B15.md | 45 | Answer · same rhythm, new notes starts higher, on E, G and A, and stays on A. | Yes | — |
| B15.md | 45 | Call, then answer plays the call and this higher answer back to back. | Yes | — |
| B15.md | 76 | Stops on D: C4, D4, E4, then D4 held. | Yes | — |
| B15.md | 76 | Climbs to G: C4, D4, E4, then G4 at string 2 fret 8. | Yes | — |
| B15.md | 76 | Starts late: after half a beat, E4, D4, C4, then G3 at string 4 fret 5. | Yes | — |
| B15.md | 79 | When all three feel steady, press All three calls and answer them one after another without stopping. | Yes | — |
| B15.md | 97 | Answer The call with a phrase that ends on G instead of A, and the conversation keeps going: a reply that asks something back. | Yes | — |
| bj00.md | 40 | Press the chart to compare. | Yes | — |
| bj00.md | 50 | Tap Start listening and pluck. | Yes | — |
| bj01.md | 26 | The pinch in the figure plays G4 and D4 together, the two highest open notes on the banjo, four times. | Yes | — |
| bj01.md | 32 | Choose Pinch, thumb, pinch, thumb · G in the figure to hear it. | Yes | — |
| bj01.md | 36 | Then choose Thumb first. | Yes | — |
| bj01.md | 75 | Pinch first: string 5 and string 1 together on beats 1 and 3, the thumb alone on string 3 on beat 2 and string 4 on beat 4. | Yes | — |
| bj01.md | 75 | Thumb first: string 3 on beat 1, the pinch on 2, string 4 on 3, the pinch on 4. | Yes | — |
| bj01.md | 75 | Thumb climbs: as Thumb first, with string 4 on beat 1 and string 3 on beat 3. | Yes | — |
| bj01.md | 79 | Thumb first is the same two moves with beat 1 moved. | Yes | — |
| bj01.md | 79 | Thumb climbs swaps the thumb’s strings, D first and then G, for a bass line that steps up instead of down. | Yes | — |
| bj01.md | 101 | Play a pass of Thumb climbs with the band, D on 1 and G on 3, then go back to thumb first without stopping. | Yes | — |
| bj02.md | 66 | Forward roll: open strings 3, 2, 1, 5, 2, 1, 3, 2, twice, with the thumb on strings 3 and 5, the index on 2 and the middle on 1. | Yes | — |
| bj02.md | 66 | Low start: the same, with the first note of each bar on open string 4. | Yes | — |
| bj02.md | 74 | Press Play on the grid, then choose Thumb only. | Yes | — |
| bj02.md | 116 | Rhythm and metre has the same rhythm against a kick, as Held over 3. | Yes | — |
| bj02.md | 118 | When it’s comfortable, hear Forward roll · up to speed. | Yes | — |
| bj02.md | 140 | Choose Low start in the lab. | Yes | — |
| bj04.md | 36 | Hear Oh! Susanna · the first line: “Oh I come from Alabama with a banjo on my knee.” | Yes | — |
| bj04.md | 42 | Now play The same line with the fifth string. | Yes | — |
| bs00.md | 20 | Press All four · low to high and listen to the steps from one string to the next. | Yes | — |
| bs00.md | 41 | Tap Start listening, pluck string 4 and let it ring. | Yes | — |
| bs00.md | 43 | Tap Start listening and pluck. | Yes | — |
| bs00.md | 74 | Strings 4 and 3: A1 at string 4, fret 5, then open string 3, A1. | Yes | — |
| bs00.md | 74 | Strings 3 and 2: D2 at string 3, fret 5, then open string 2, D2. | Yes | — |
| bs00.md | 74 | Strings 2 and 1: G2 at string 2, fret 5, then open string 1, G2. | Yes | — |
| bs00.md | 78 | To tune by pairs, get string 4 right with the tuner first. | Yes | — |
| bs01.md | 20 | Press Roots · one per bar and listen to a whole chord loop told by one low note per chord. | Yes | — |
| bs01.md | 39 | Now press Roots · four per bar in the figure: the same notes, four even beats each. | Yes | — |
| bs01.md | 63 | With the kick: each note starts with the kick. | Yes | — |
| bs01.md | 63 | A hair late: each note starts a tenth of a second after it. | Yes | — |
| bs01.md | 93 | Ringing: each note lasts the whole beat. | Yes | — |
| bs01.md | 93 | Stopped short: each note stops after half a beat. | Yes | — |
| bs01.md | 97 | The figure at the top plays the whole loop this way, as Roots · four per bar, stopped short. | Yes | — |
| bs01.md | 109 | Then choose Am first and play the same four roots starting from A. | Yes | — |
| bs02.md | 18 | Press C, then its fifth and listen to the leap up and back. | Yes | — |
| bs02.md | 46 | Fifth above: G2 at string 2, fret 5. | Yes | — |
| bs02.md | 46 | Fifth below: G1 at string 4, fret 3. | Yes | — |
| bs02.md | 64 | Press Root–fifth · the loop in the figure to hear it, then play it with the band. | Yes | — |
| bs02.md | 70 | When the two-beat sits, play Root, root, fifth, root: four notes a bar, the fifth on beat 3. | Yes | — |
| bs02.md | 70 | Then try the fifth below on C and Am, the two chords that have one. | Yes | — |
| bs02.md | 83 | Press All four to hear them in turn over a kick and a click, then choose In D on the band above and play them. | Yes | — |
| bs03.md | 18 | Press C, then C an octave up and listen to the two notes. | Yes | — |
| bs03.md | 24 | Press All four to hear the shape under each chord of the loop, or choose one chord to see it alone. | Yes | — |
| bs03.md | 68 | Press Play on Numbers only, then Numbers and ands, and listen to the kick. | Yes | — |
| bs03.md | 131 | Lean on the low notes: the low notes louder, the high notes softer. | Yes | — |
| bs03.md | 154 | Choose In E on the band above and the loop becomes E, B, C♯m and A: | Yes | — |
| bs04.md | 18 | Press Play, switch between Every beat and 3-3-2, and watch the two rows. | Yes | — |
| bs04.md | 61 | In Every beat, the bass and the kick meet on 1 and 4 and go their own ways in between. | Yes | — |
| bs04.md | 61 | In 3-3-2 they meet on every note. | Yes | — |
| bs04.md | 69 | Hear On the beats · E, the open string 4 on all four beats: steady, a little stiff. | Yes | — |
| bs04.md | 69 | Then The 3-3-2 · E, with notes only on 1, the and of 2, and 4. | Yes | — |
| bs04.md | 115 | Ringing: open E on the same three spots, each held to just before the next. | Yes | — |
| bs04.md | 115 | Stopped short: the same three E notes, each half a beat long. | Yes | — |
| bs04.md | 115 | Fifth in the middle: E, B at string 3 fret 2, E. | Yes | — |
| bs04.md | 119 | Ringing holds each note until just before the next. | Yes | — |
| bs04.md | 119 | Stopped short keeps the same starts and cuts each note off, the way you stopped them in Play the root on the beat: ease the fretting finger, or touch an open string with your plucking finger. | Yes | — |
| bs04.md | 119 | Fifth in the middle keeps the rhythm and moves the note on the “and” of 2 up to B, the fifth from Root and fifth. | Yes | — |
| bs04.md | 123 | Back in the figure, play The 3-3-2 · Em and C: two bars of E, then two of C at string 3, fret 3, all in the same rhythm. | Yes | — |
| bs04.md | 146 | Keep the band going and put the fifth in the middle, as Fifth in the middle does: E, B, E over Em, then C, G, C over C, with C at string 3, fret 3 and G at string 2, fret 5. | Yes | — |
| bs05.md | 18 | Press Roots only · C, F, G, C, then With an approach note on beat 4, and listen to how each new chord arrives. | Yes | — |
| bs05.md | 24 | In Roots only every bar is four beats of its root: | Yes | — |
| bs05.md | 37 | With an approach note on beat 4 swaps the last beat before each change for the note one fret below the next root. | Yes | — |
| bs05.md | 91 | From below, beat 4 of each bar is E (string 4 open), F sharp (string 4 fret 2) and B (string 3 fret 2). | Yes | — |
| bs05.md | 91 | From above, it is F sharp (string 4 fret 2), A flat (string 4 fret 4) and C sharp (string 3 fret 4). | Yes | — |
| bs05.md | 95 | From below climbs into each chord; From above slides down into it. | Yes | — |
| bs05.md | 97 | Back on the band, play From above for a few times round, then mix: below into F, above into G, below into C. | Yes | — |
| bs06.md | 18 | Press The pattern on A · two bars and listen for the top note, the G. | Yes | — |
| bs06.md | 94 | Hear Twelve-bar blues in A. | Yes | — |
| bs06.md | 116 | Choose In E on the band. | Yes | — |
| bs07.md | 18 | Press E minor pentatonic · open position, then The riff · ending on D, and listen to the last note of the riff. | Yes | — |
| bs07.md | 37 | The riff · ending on D goes: bar 1, E, E, G, a longer A, then G, A. | Yes | — |
| bs07.md | 39 | Now press The riff · ending on E: the same riff with only the last note changed, to the open E. | Yes | — |
| bs07.md | 39 | That’s a question and its answer, and Question, then answer plays them back to back. | Yes | — |
| bs07.md | 115 | Back on the band, choose In A and play your riff over A minor, once ending on E and once on A, the open string 3. | Yes | — |
| BTS-MIAB.md | 72 | Step through the lab and listen to what each move does. | Yes | — |
| E01.md | 36 | Press C4 to E4 · major third, then C4 to E♭4 · minor third, and listen for the pair turning from bright to dark. | Yes | — |
| E01.md | 136 | Twinkle, Twinkle: C4 on string 2, fret 1, twice, then G4 on string 1, fret 3, twice, A4 at fret 5 twice, and G4 again. | Yes | — |
| E01.md | 136 | Here Comes the Bride: C4 on string 2, fret 1, then F4 on string 1, fret 1, three times. | Yes | — |
| E01.md | 148 | C4–F4 · perfect fourth and C4–G4 · perfect fifth sound open and stable either way. | Yes | — |
| E01.md | 148 | C4–F♯4 · tritone, squeezed between them, sounds anything but: restless as a leap, properly tense as a chord. | Yes | — |
| E01.md | 148 | C4–C5 · octave is two notes so alike they share a name. | Yes | — |
| E01.md | 156 | Press D: its notes are D, F♯ and A, and the chart marks the F♯ as 3, the chord’s third. | Yes | — |
| E01.md | 166 | Switch between them and listen to the same two letters spread wider. | Yes | — |
| E01.md | 188 | Major third: C3 on string 5, fret 3, and E3 on string 4, fret 2. | Yes | — |
| E01.md | 188 | Major tenth: C3 on string 5, fret 3, and E4 on the open string 1. | Yes | — |
| E01.md | 226 | Major third: C3 on string 5, fret 3, and E3 on string 4, fret 2. | Yes | — |
| E01.md | 226 | Minor sixth: E3 on string 4, fret 2, and C4 on string 2, fret 1. | Yes | — |
| E01.md | 234 | Press C, then Am, and read the labels under the charts. | Yes | — |
| E01.md | 248 | Original · G4–B4–A4–G4 goes up four semitones, down two, down two. | Yes | — |
| E01.md | 248 | Up two frets · A4–C♯5–B4–A4 moves every note by the same amount. | Yes | — |
| E01.md | 250 | Now hear Change only B4 to B♭4. | Yes | — |
| E01.md | 254 | Hear One string, Open high E and Across strings 3 and 2. | Yes | — |
| E01.md | 260 | Change the interval, or tap another note to move the start. | Yes | — |
| E01.md | 277 | Tap any note to start from there instead. | Yes | — |
| E01.md | 289 | When that sits, choose In G. | Yes | — |
| E02.md | 96 | Choose another string and the frets change, but the steps keep their order. | Yes | — |
| E02.md | 100 | On a guitar, choose D major in the figure below: to keep the steps in order, it needs F♯ and C♯. | Yes | — |
| E02.md | 100 | G major, the third version, needs only F♯. | Yes | — |
| E02.md | 114 | Now switch to Harmonic minor. | Yes | — |
| E02.md | 130 | On a guitar, hear G Ionian, then E Aeolian, the old names for major and natural minor. | Yes | — |
| E02.md | 162 | On a guitar, play C major · reference collection, then G major · F becomes F♯ and F major · B becomes B♭: the same eight notes, with one of them moved a fret. | Yes | — |
| E02.md | 162 | The last two versions, C major · framed melody and A natural minor · same melody, are the top of this page in miniature: an identical tune, framed by a C major chord or an A minor chord, and the frame decides where home is. | Yes | — |
| E02.md | 172 | On a guitar, A minor pentatonic · two octaves runs the five notes up the neck, and A minor pentatonic · two-bar phrase gives them a rhythm and a rest. | Yes | — |
| E02.md | 184 | On a guitar, compare D Aeolian with D Dorian, which is D natural minor with its 6th raised from B♭ to B. | Yes | — |
| E03.md | 54 | Press one chart, then the other, and listen for the one note that changes. | Yes | — |
| E03.md | 66 | Step through Open C, C3–E3–G3 · close and C3–G3–E4 · spread. | Yes | — |
| E03.md | 78 | On a guitar’s top three strings, step through C, Cm, Cdim and Caug and watch which dots move. | Yes | — |
| E03.md | 109 | Switch between G major and G minor. | Yes | — |
| E03.md | 115 | A5, the third version of the band above, is a power chord: a root and a perfect fifth, written with a 5, often with the root doubled. | Yes | — |
| E03.md | 131 | Compare G · root position with G/B · first inversion. | Yes | — |
| E03.md | 140 | Press each one. | Yes | — |
| E03.md | 165 | On a guitar, step through all six on strings 5 to 2. | Yes | — |
| E03.md | 179 | Press these four in order and follow the note that moves: B, C, C♯, D. | Yes | — |
| E03.md | 239 | On a guitar or a bass, every one-note move in Moving is one finger on one string. | Yes | — |
| E03.md | 239 | If that finger lands late, go back to Plain for a pass, then switch again and move only in bar 3. | Yes | — |
| E03.md | 241 | And chords have rhythm: in Moving, Asus4 lasts half a bar and A the other half. | Yes | — |
| E03.first-inversion.1.md | 10 | Click G, G/B, C6 and Am7 to hear how the lowest sounding note changes the name — and why shared-note chords have more than one valid label. | Yes | — |
| E04.md | 47 | Press Play and tap your foot with the kick. | Yes | — |
| E04.md | 47 | Then step through the note values from Whole to 16th, and keep listening to the kick. | Yes | — |
| E04.md | 124 | Each button halves the length of the note before it, and the kick goes on at 80 beats a minute throughout. | Yes | — |
| E04.md | 153 | Press Play and tap your foot on the dark cells: three taps a bar in 3/4, two in 6/8. | Yes | — |
| E04.md | 192 | Hear 3/4 · three pairs, then 6/8 · two threes. | Yes | — |
| E04.md | 198 | The five buttons in the first lab are the common note values, lengths measured against the beat. | Yes | — |
| E04.md | 227 | Count along out loud, then hear Tied across 3 · three attacks and Struck again on 3 · four attacks. | Yes | — |
| E04.md | 235 | Press Play, switch between Struck on 3 and Held over 3, and listen to beat 3. | Yes | — |
| E04.md | 290 | Pushed into 1 does the same across a bar line. | Yes | — |
| E04.md | 296 | Compare Straight eighths with Swung eighths · about 2:1, and listen to the notes between the beats. | Yes | — |
| E04.md | 302 | Press Play on Triplets, then switch to Swung: the middle note of each three drops out. | Yes | — |
| E04.md | 339 | Triplets play all six; Swung leaves out each middle note. | Yes | — |
| E05.md | 50 | Tap any other note to ask about that one. | Yes | — |
| E05.md | 129 | Tap another note to start the chain there. | Yes | — |
| E05.md | 135 | On guitar, the figure plays the same ideas with fixed notes: Three places for C4, then G2 to G3 · two frets across, then C4 to C5 · across the B string. | Yes | — |
| E05.md | 175 | Ukulele, in C: choose In C on the band. | Yes | — |
| E07.md | 29 | Press Hear V → I arrival and it falls back to G. | Yes | — |
| E07.md | 31 | Press Hear V → I arrival to hear it fall back to G, the move the whole wheel is built around. | Yes | — |
| E07.md | 114 | Play the root of each chord, or any note of D major, then choose another key. | Yes | — |
| E08.md | 45 | With Stay home, nothing moves and nothing needs to. | Yes | — |
| E08.md | 45 | Leave puts F in the last bar, and the loop steps out and drifts back to C. | Yes | — |
| E08.md | 45 | Point back puts G there, and the C after it lands like an arrival, because G holds B, one semitone under C. | Yes | — |
| E08.md | 61 | Hear V → I plays the pointing-back move in whichever key is home. | Yes | — |
| E08.md | 65 | In C–F–C, as in Leave above, it steps out and comes straight back. | Yes | — |
| E08.md | 84 | Play Authentic once round, then switch to Deceptive. | Yes | — |
| E08.md | 118 | Then switch to In A: the chords move, and what you say stays the same. | Yes | — |
| E08.md | 138 | Play Diatonic, then switch to Secondary. | Yes | — |
| E08.md | 150 | Hear F/C → C, no borrowing, then F/C → Fm/C → C. | Yes | — |
| E08.md | 174 | Hear All three voices, then Lower voice · C–C–C–B–C on its own. | Yes | — |
| E08.one-note-change.1.md | 25 | Loop the card above and hum C – C – C – B before touching your instrument. | Yes | — |
| E26.md | 39 | Hear Drop D · one-finger power chords. | Yes | — |
| E26.md | 53 | Hear DADGAD · a tune over ringing strings: the low strings hold while a simple scale walks up and down string 1. | Yes | — |
| E26.md | 61 | Hear Open G · one finger, three chords. | Yes | — |
| E29.md | 38 | Hear By key · C major, straight through, and listen hardest to its last note. | Yes | — |
| E29.md | 38 | Now hear By chord · land on each third. | Yes | — |
| E29.md | 69 | Hear Thirds and sevenths · the shells. | Yes | — |
| E29.md | 78 | One note a bar, held, with the band playing ii–V–I. | Yes | — |
| E29.md | 82 | Hear The same targets, with more movement. | Yes | — |
| E31.md | 38 | Hear Am, Em, Am · the scale’s own fifth chord, then Am, E, Am · with the raised seventh. | Yes | — |
| E31.md | 90 | Hear Am, F, C, G · all from the scale. | Yes | — |
| E31.md | 94 | Hear Am to Dm · the dark sixth, then Am to D · the bright sixth, and listen for the one note that differs between the two second chords. | Yes | — |
| E31.dorian.1.md | 21 | Open the Mode ruler to compare A Dorian and A natural minor side by side with the same root. | Yes | — |
| E34.md | 41 | Hear Romanesca, Pachelbel’s Canon, in C and The four-chord loop, in that order. | Yes | — |
| E34.md | 60 | Hear The descending four: Am, G, F, E. | Yes | — |
| E34.md | 78 | Hear Passamezzo moderno: G, C, G, D, then G, C, G and D sharing a bar, and home. | Yes | — |
| E34.md | 129 | The descending four starts as a lament at 60; keep pressing + until it turns into something else. | Yes | — |
| FS01.md | 45 | Put the click on beats 2 and 4 like a snare drum, and suddenly you own beats 1 and 3 yourself! | Yes | — |
| FS02.md | 74 | Touch every A in the figure, low to high. | Yes | — |
| FS02.md | 90 | Hit play on this A minor rock groove and constrain yourself to the Rectangle (strings 2 and 1, frets 5 and 8) for four full bars. | Yes | — |
| FS02.md | 90 | Then drop straight into the Stack (strings 5, 4 and 3, frets 5 and 7) for the next four bars. | Yes | — |
| FS02.md | 102 | Practice the quick change with the band. | Yes | — |
| FS02.md | 102 | Then try Long V Blues, where D7 makes you wait until bar five. | Yes | — |
| FS04.md | 108 | Switch the chord to Dm and those two jobs part company. | Yes | — |
| FS04.md | 183 | Press Play again and compare. | Yes | — |
| FS04.md | 187 | Mystery 1 is `6` (F♯, fret 7). | Yes | — |
| FS04.md | 187 | Mystery 2 is `♭6` (F, fret 6). | Yes | — |
| FS04.md | 187 | Mystery 3 is `♭6`. | Yes | — |
| FS04.md | 187 | Mystery 4 is `6`. | Yes | — |
| FS05.md | 97 | Up the staircase and down again with no wrong strum, then press Play the staircase and compare. | Yes | — |
| FS05.md | 113 | Press a chart to hear it. | Yes | — |
| FS06.md | 60 | Guess, then press Play the dial. | Yes | — |
| FS06.md | 196 | If two answers sound alike to you, play both back to back and press Play once more. | Yes | — |
| FS06.md | 199 | Mystery 1: the 3rd rises a fret, major to sus4. | Yes | — |
| FS06.md | 199 | Mystery 2: the 3rd falls a fret, major to minor. | Yes | — |
| FS06.md | 199 | Mystery 3: the 5th falls a fret, minor to diminished. | Yes | — |
| FS06.md | 199 | Mystery 4: the ♭3 falls a fret to the 2, minor to sus2. | Yes | — |
| FS06.md | 269 | Two is Bsus4, one fret further. | Yes | — |
| FS06.md | 269 | Three is B diminished: string 3 level with the root for the `♭3`, and string 2 a fret below for the `♭5`. | Yes | — |
| FS06.md | 269 | One is B major: string 3 is one fret above the root’s fret, as it was for A. | Yes | — |
| HLS-KEYS.md | 61 | To check, choose D on the neck at the top. | Yes | — |
| HLS-KEYS.md | 63 | Now choose In D on the band. | Yes | — |
| HLS-KEYS.md | 80 | It’s at fret 10, and both the neck and the band have F when you want to check. | Yes | — |
| HX-DRUMS.md | 283 | Rock beat: snare on beats 2 and 4, kick on 1 and 3. | Yes | — |
| HX-DRUMS.md | 283 | Skank beat: kick on every beat, snare on every off-beat eighth. | Yes | — |
| HX-DRUMS.md | 283 | D-beat: snare on 2 and 4, kick on 1, the and of 2 and the and of 3. | Yes | — |
| HX-DRUMS.md | 283 | Blast beat: kick and cymbal on every eighth, snare on every sixteenth between. | Yes | — |
| HX-DRUMS.md | 283 | Half-time: snare on beat 3 only. | Yes | — |
| HX-DRUMS.md | 305 | The band is on the D-beat. | Yes | — |
| LX-FIFTHS.md | 59 | Switch between the two and listen to the last step. | Yes | — |
| LX-FIFTHS.md | 75 | Tap A on the wheel and you hear A major. | Yes | — |
| LX-FIFTHS.md | 77 | Then choose A first and play exactly the same thing. | Yes | — |
| LX-MODES.md | 69 | Before you press anything: will the two versions sound like the same scale? | Yes | — |
| LX-MODES.md | 204 | The first version plays them over a C drone, the second over a D drone; the frets never change, only the degree numbers do. | Yes | — |
| LX-MODES.md | 209 | Watch the labels while you switch. | Yes | — |
| LX-MODES.md | 315 | The minor side compares D Aeolian with D Dorian (B flat becomes B) and D Phrygian (E becomes E flat). | Yes | — |
| LX-MODES.md | 315 | The major side compares D Ionian with D Mixolydian (C sharp becomes C) and D Lydian (G becomes G sharp). | Yes | — |
| LX-MODES.md | 320 | Play the scales, then tap single notes on the neck while the drone holds. | Yes | — |
| LX-SHAPES.md | 148 | On the note map, a dot shared by two boxes marks one note on one string. | Yes | — |
| N01.md | 39 | Press one chart, then the other, and listen for the single note that moves. | Yes | — |
| N01.md | 49 | Hear The minor shape at frets 1, 3 and 5 · Fm, Gm, Am: one hand, three chords, and the names come from string 6. | Yes | — |
| N01.md | 61 | Press each one. | Yes | — |
| N01.md | 63 | Now hear Am at fret 5, then open Am. | Yes | — |
| N01.md | 69 | Hear Am, G, F, G · frets 5, 3, 1, 3: the minor shape at fret 5, then the major shape at 3 and 1. | Yes | — |
| N01.md | 83 | Choose In B, In C or In D and find the chords yourself, each with its root on string 6. | Yes | — |
| N02.md | 45 | Hear Am, then Bm · the shape moves two frets, then Bm · string by string, then together. | Yes | — |
| N02.md | 51 | Hear C at fret 3 · the A shape. | Yes | — |
| N02.md | 51 | Now press the two charts below and listen to string 2. | Yes | — |
| N02.md | 65 | Hear G, C, D, G · barres at frets 3 and 5. | Yes | — |
| N02.md | 91 | Then put the barres on those roots and play with the band: in G first, then In A and In B♭. | Yes | — |
| N03.md | 37 | Hear Box 1 · frets 5 to 8, then Box 2 · frets 7 to 10. | Yes | — |
| N03.md | 52 | Hear The six notes they share. | Yes | — |
| N03.md | 73 | Hear Through the door on string 3. | Yes | — |
| N04.md | 36 | Hear The whole scale on string 1: frets 0, 3, 5, 8, 10 and 12. | Yes | — |
| N04.md | 48 | Tap one to bring it to the front. | Yes | — |
| N04.md | 67 | Hear Box 5 · frets 2 to 5. | Yes | — |
| N04.md | 68 | Hear Box 3 · frets 9 to 13. | Yes | — |
| N04.md | 69 | Hear Box 4 · frets 12 to 15. | Yes | — |
| N04.md | 81 | Choose a key on the band above and move the whole map: | Yes | — |
| N04.md | 91 | Choose In E on the band and play down at the nut, frets 0 to 3. | Yes | — |
| N05.md | 36 | Hear All five, low to high. | Yes | — |
| N05.md | 108 | Choose In G on the band above and climb those. | Yes | — |
| N06.md | 31 | Press C major, four times up the neck and listen to the highest note climb while the chord stays the same. | Yes | — |
| N06.md | 50 | Step through them below: each one strums the whole shape first, then only the three strings you keep. | Yes | — |
| N06.md | 106 | Hear C, F, G, C · climbing. | Yes | — |
| N06.md | 115 | Step through them below, or press Play the loop, and watch the arrows: each one says how many frets a note moves. | Yes | — |
| N06.md | 146 | Hear The same chords, chopped on the off-beats: a short strum on every “and”, let go at once. | Yes | — |
| N07.md | 30 | Press G major · frets 2 to 5 and watch the hand: it never has to move. | Yes | — |
| N07.md | 73 | Hear The chord inside it · 1, 3, 5: G, B and D, the notes of the G barre chord at this same fret. | Yes | — |
| N07.md | 75 | Then hear Leave out 4 and 7 · the major pentatonic. | Yes | — |
| N07.md | 79 | Choose C or D instead of G and the landing notes change while the scale stays put. | Yes | — |
| N07.md | 95 | Hear Ode to Joy, in position. | Yes | — |
| N07.md | 97 | Play it with the band below in G, then choose In A and move your hand up two frets. | Yes | — |
| N08.md | 36 | Hear One, five, six, four · in G, then The same numbers · in A: the hand makes the same shapes on the same strings in the same order, two frets higher. | Yes | — |
| N08.md | 52 | Hear The six chords of G, in order, and watch where they fall. | Yes | — |
| N08.md | 59 | Play the six roots below in G, then choose In A: the map slides up two frets, and the tune of the six notes doesn’t change. | Yes | — |
| N08.md | 98 | In C, arranged low: I, ii and iii on string 5 at frets 3, 5 and 7; IV, V and vi on string 6 at frets 1, 3 and 5. | Yes | — |
| N08.md | 110 | Hear The same numbers · in C, arranged low, or step the map above to its third key. | Yes | — |
| N09.md | 60 | Press Play through, or step through the three chords yourself. | Yes | — |
| N09.md | 140 | Choose Am7 to D7 on the figure: two short chords a bar, the second on the “and” of 2. | Yes | — |
| N10.md | 31 | Press Play through and watch strings 4 and 3. | Yes | — |
| N10.md | 71 | The labels below are on Both: each dot shows its name and, under it, its job in the chord. | Yes | — |
| N10.md | 71 | Press Play through and watch F and B. | Yes | — |
| N10.md | 109 | Choose Am7, D7, Gmaj7 · the same thing in G on the figure. | Yes | — |
| N10.md | 117 | Choose With a rhythm on the figure above: each chord on beat 1 and again on the “and” of 2, short both times, then out of the way. | Yes | — |
| N10.md | 119 | Start in C, then choose In G and play the G layout. | Yes | — |
| N11.md | 31 | Hear the first two lines of the figure and listen to Am in each. | Yes | — |
| N11.md | 39 | From the key plays C, Em, Am, F. | Yes | — |
| N11.md | 66 | Switch from In the key to Flat seven. | Yes | — |
| N11.md | 74 | The lab holds C major in the open position. | Yes | — |
| N12.md | 30 | Hear the first line of the figure, Am, Dm, E7 and back to Am, all between frets 5 and 9, and listen to the last change. | Yes | — |
| N12.md | 81 | Natural minor adds B at string 6 fret 7, string 3 fret 4 and string 1 fret 7, and F at string 5 fret 8 and string 2 fret 6. | Yes | — |
| N12.md | 81 | Over E7, G at string 4 fret 5 becomes G♯ at fret 6, and G at string 2 fret 8 becomes G♯ at fret 9. | Yes | — |
| N12.md | 100 | Now choose Over E7 on the lab. | Yes | — |
| N12.md | 104 | On Em as v the fifth chord is minor, and G fits all the way through. | Yes | — |
| N12.md | 104 | Switch to E7 as V and the band raises it: play G♯ in bar 3 only. | Yes | — |
| N13.md | 30 | Press All sixteen · slowly and listen inside one beat: four strums, down, up, down, up, before the next beat arrives. | Yes | — |
| N13.md | 42 | Play along with All sixteen · slowly. | Yes | — |
| N13.md | 52 | Hear Six of the sixteen. | Yes | — |
| N13.md | 54 | Press Play and switch between All sixteen and Six land. | Yes | — |
| N13.md | 115 | Hear The gallop · an eighth and two sixteenths. | Yes | — |
| N13.md | 115 | On the grid above, Gallop lands twelve of the sixteen. | Yes | — |
| N14.md | 31 | Press The two shapes: C with E, then D with F, on the two thinnest strings. | Yes | — |
| N14.md | 39 | Step through all four below and watch the gap between the two dots. | Yes | — |
| N14.md | 67 | Now hear C major in thirds · strings 2 and 1: the whole scale, one pair after another, up the neck and back. | Yes | — |
| N14.md | 77 | Start with Two bars each, which gives the hand a whole bar to get to the next pair. | Yes | — |
| N14.md | 85 | Hear Sixths · strings 3 and 1. | Yes | — |
| N14.md | 85 | Switch between the two below: C stays put on string 3, and A jumps from below it to above it. | Yes | — |
| N14.md | 116 | Hear Double stops in the box. | Yes | — |
| N14.md | 118 | Step through them below. | Yes | — |
| N14.md | 148 | Fret 5 holds a box note on all six strings. | Yes | — |
| N14.md | 148 | Fret 7 holds one on strings 5, 4 and 3. | Yes | — |
| N14.md | 148 | Fret 8 holds one on strings 2 and 1, and on string 6. | Yes | — |
| N15.md | 31 | Press A minor · two octaves and listen: three letters, A, C and E, climbing two octaves and coming back down. | Yes | — |
| N15.md | 37 | Step through the three chords below. | Yes | — |
| N15.md | 86 | Hear Am, Dm, E, Am · one bar each: four notes up and four back on Am, Dm and E, on strings 4 to 1, without the hand moving along the neck, and one held A to finish. | Yes | — |
| N15.md | 86 | Then step through the four chords below. | Yes | — |
| N15.md | 126 | Am again as at the start. | Yes | — |
| N15.md | 136 | Start with Two bars each, which gives every chord two trips. | Yes | — |
| N16.md | 30 | Press Staying in the box and listen to bar 3, where the band moves to E. | Yes | — |
| N16.md | 42 | Press Play the four bars. | Yes | — |
| N16.md | 93 | Hear The three thirds · C, F, G♯ with the bass under them: one long note per bar. | Yes | — |
| N16.md | 97 | Hear A line that follows. | Yes | — |
| N16.md | 105 | Start with Two bars each, which gives every target a whole bar to get ready for. | Yes | — |
| N17.md | 32 | Hear Natural minor, then Dorian · F becomes F♯ and listen to the second note: F the first time round, F♯ the second. | Yes | — |
| N17.md | 40 | Hear A Dorian · fret 5. | Yes | — |
| N17.md | 52 | Hear Major, then Mixolydian · G♯ becomes G. | Yes | — |
| N17.md | 54 | Hear A Mixolydian · fret 5. | Yes | — |
| N17.md | 56 | Switch the band from Major to Mixolydian and listen to the second chord. | Yes | — |
| N17.md | 62 | Over Major, play A major and land on G♯, string 4 at fret 6, as E arrives. | Yes | — |
| N17.md | 62 | Over Mixolydian, the same string at fret 5 gives you G. | Yes | — |
| N17.md | 62 | Then choose One chord, an A9 that never leaves. | Yes | — |
| N18.md | 30 | Hear The tune alone · strings 1 and 2: Ode to Joy, in C, on the same two strings as then. | Yes | — |
| N18.md | 46 | Hear With a bass note on beat 1. | Yes | — |
| N18.md | 50 | Play it once more with the band, then press Stop and keep going on your own: the band’s bottom end is yours now. | Yes | — |
| N18.md | 56 | Hear With a chord under the strong beats. | Yes | — |
| N18.md | 58 | Step through the three chords below with your ear on the top string. | Yes | — |
| u00.md | 80 | That’s a baritone ukulele, tuned like a guitar’s four thinnest strings, and it has its own first steps in the Library. | Yes | — |
| u00.md | 94 | Tap Start listening and pluck. | Yes | — |
| u01.md | 36 | Play along with Twinkle · let it ring and let each note sound right up to the next. | Yes | — |
| u01.md | 44 | Compare with Twinkle · short and bouncy. | Yes | — |
| u01.md | 82 | Fret 1: G sharp, C sharp, F and A sharp on the same four strings. | Yes | — |
| u01.md | 82 | Open: G, C, E and A on strings 4 to 1. | Yes | — |
| u01.md | 88 | Play those two on string 2, E, then F, back and forth, slowly, then faster, and compare with E–F, slow then fast at the top. | Yes | — |
| u01.md | 103 | Then choose In D and play it from D: D, D, A, A, B, B, A. | Yes | — |
| u02.md | 21 | Press Play and watch the two rows. | Yes | — |
| u02.md | 56 | Without the rest, the last two knocks move to beats 1 and 2. | Yes | — |
| u02.md | 64 | Now choose Without the rest. | Yes | — |
| u02.md | 83 | Choose With the D left ringing: the rest is there on paper, but the D from beat 4 rings through it and blurs the gap. | Yes | — |
| u02.md | 102 | In Knock and wait, the knock fills two bars and the next two are empty: count all eight beats and come back in. | Yes | — |
| u02.md | 102 | Knock, knock brings it round every two bars with no break. | Yes | — |
| u02.md | 104 | Once it sits, raise the tempo a couple of steps with +. | Yes | — |
| u03.md | 24 | Press C · string by string, then together and listen to strings 3 and 1: the same name, C, one higher than the other. | Yes | — |
| u03.md | 36 | Press Am · string by string, then together to hear it. | Yes | — |
| u03.md | 40 | Press one to hear it. | Yes | — |
| u03.md | 44 | Now press C, Am · a slow ballad, 4-3-2-1-2-3 twice through on each chord, and listen to strings 3 and 2 in the middle. | Yes | — |
| u04.md | 22 | Press Am, then add one finger: F and listen to string 2, the only string that moves. | Yes | — |
| u04.md | 34 | Press each one and listen for string 2. | Yes | — |
| u04.md | 42 | Am–F · two beats each plays your part. | Yes | — |
| u04.md | 46 | Start on One bar each: a whole bar of Am, then a whole bar of F, so you move during beat 4. | Yes | — |
| u04.md | 46 | When that lands, choose Two beats each and move during beat 2. | Yes | — |
| u04.md | 60 | Am–F–C · round and round plays it. | Yes | — |
| u04.md | 70 | Choose C first on the loop above: the same three chords in another order, C, Am, F, F. | Yes | — |
| u05.md | 21 | Press On the beats · 1, 2, 3, then The 3-3-2 · 1, 2-and, 4, and listen to where the second and third strums land. | Yes | — |
| u05.md | 27 | Play All eight half-beats and count along. | Yes | — |
| u05.md | 33 | Press Play and watch both rows. | Yes | — |
| u05.md | 74 | In 3-3-2 the middle one lands on the “and” of 2, so it’s an upstroke: down, up, down. | Yes | — |
| u05.md | 74 | In 1, 2, 3 every strum falls on a downswing. | Yes | — |
| u05.md | 80 | In 3-3-2, count the half-beats from each strum to the next: three, then three, then two. | Yes | — |
| u05.md | 80 | Same three strums as 1, 2, 3, moved, and the stiffness has gone. | Yes | — |
| u05.md | 84 | The 3-3-2 · C, Am, F, Am puts the rhythm under chords you know, one bar of each. | Yes | — |
| u05S.md | 49 | Press each one. | Yes | — |
| u05S.md | 59 | Listen to The verse · strummed. | Yes | — |
| u05S.md | 69 | Hear The tune · first two lines if you want something to hum over the strum, then play the song with the band. | Yes | — |
| u05S.md | 71 | Start with the verse. | Yes | — |
| u05S.md | 75 | Play Stopping on G7 · wrong on purpose. | Yes | — |
| u05S.md | 79 | Play G7, then C and watch the strings. | Yes | — |
| u05S.md | 81 | Now play Only the two that move a fret. | Yes | — |
| u05S.md | 87 | Play C7, then F, and watch strings 1 and 2 again. | Yes | — |
| u06.md | 68 | Press Semitone · C to C♯, then Whole step · C to D, and play each pair yourself. | Yes | — |
| u06.md | 122 | Back to the birthday tune, played across two strings, as in Happy Birthday · first line: G, G, A, G, C, B. | Yes | — |
| u06.md | 131 | Your “Hap-py” comes just before the first chord, on the last click of the count-in. | Yes | — |
| u06.md | 143 | Press − beside the tempo a few times. | Yes | — |
| u06.md | 143 | Each press is four beats a minute slower. | Yes | — |
| u07.md | 23 | Then choose String 4. | Yes | — |
| u07.md | 74 | Choose Both strings and you’ve played all eight in a row. | Yes | — |
| u07.md | 78 | On string 3, play frets 0, 2, 4, 5, 7, 9, 11, 12, letting your hand travel up the neck, or press C major on one string just below. | Yes | — |
| u07.md | 88 | C major in one place plays the same eight notes without moving your hand along the neck: | Yes | — |
| u07.md | 98 | Listen to Joy to the World · the scale, downwards. | Yes | — |
| u07.md | 115 | Press − beside the tempo a few times. | Yes | — |
| u08.md | 29 | Then listen to C major then C minor, which leaves string 4 out so the change is easier to pick out. | Yes | — |
| u08.md | 39 | Press each. | Yes | — |
| u08.md | 43 | Play Frère Jacques · major: C, D, E, C twice, then E, F, G twice. | Yes | — |
| u08.md | 48 | Listen to Frère Jacques · minor. | Yes | — |
| u08.md | 52 | Choose Major for the tune as written and Minor for the one with E♭. | Yes | — |
| u08.md | 62 | Press − beside the tempo a few times. | Yes | — |
| u08.md | 72 | Press Am, then A. | Yes | — |
| u09.md | 40 | Tap any other note to ask about that one. | Yes | — |
| u09.md | 48 | Play them one after the other, or press Two A positions. | Yes | — |
| u09.md | 59 | The same figure also plays Twinkle · starting on C4, the version you first played, and Twinkle · an octave higher, which climbs string 1 to frets 3, 10 and 12, every note twelve semitones up. | Yes | — |
| u09.md | 69 | Start with Along string 2 and listen to the end of each G. | Yes | — |
| u09.md | 110 | Along string 2 sends your hand from fret 3 to fret 5 and back, and each note cuts off the one before. | Yes | — |
| u09.md | 110 | A on string 1 is the way you first played the tune, and it lets G hang on under A. | Yes | — |
| u09.md | 110 | Open strings needs no fingers at all on a high-G ukulele, because its open string 4 is the very same G. | Yes | — |
| u10.md | 22 | Press C, rest, E, G and count along: C on 1, nothing on 2, E on 3, G on 4. | Yes | — |
| u10.md | 32 | The lab plays the phrase twice As written, then changes one thing at a time. | Yes | — |
| u10.md | 32 | Start with Rest at the end. | Yes | — |
| u10.md | 82 | Keep C, the rest and E where they are and change only the last note: play End on A, then End on high C. | Yes | — |
| u10.md | 88 | Stay on C holds one chord under you, so every ending is heard against home. | Yes | — |
| u10.md | 88 | Then switch to Four chords, the loop you’ll strum yourself next time, and keep the habit: a phrase, then a bar of rest. | Yes | — |
| u10.md | 105 | With Four chords playing, put your phrase in the third bar, over Am, and end it on A. | Yes | — |
| u11.md | 42 | One bar each gives you all of beat 4 to move. | Yes | — |
| u11.md | 42 | When that lands, switch to Two beats each and set off on beat 2, as you did with Am and F. | Yes | — |
| u11.md | 52 | Listen to The island strum on C and copy it. | Yes | — |
| u11.md | 58 | The figure’s first settings go back over G: string by string, strummed, and the changes F to G and G to Am at two beats a chord. | Yes | — |
| u11.md | 62 | C–G–Am–F · one bar each, in the figure above, puts it together: the island strum once through each chord, then round again. | Yes | — |
| u11.md | 66 | Start on Two bars each with one strum on beat 1 of each bar, counting through the rest and moving on beat 4. | Yes | — |
| u11.md | 66 | When the changes land, switch to One bar each and bring in the island strum. | Yes | — |
| u11.md | 70 | When the strum holds, press Faster a few times. | Yes | — |
| u11.md | 82 | The band below starts on Am first. | Yes | — |
| u11S.md | 70 | Start with the verse. | Yes | — |
| u11S.md | 74 | Play D7, G7, C to hear just the climb. | Yes | — |
| u11S.md | 76 | Play Only strings 2 and 1 to hear the two lines alone, one falling while the other climbs. | Yes | — |
| u11S.md | 80 | Play F, G7, C · without the D7, the same line with F in its place. | Yes | — |
| u11S.md | 88 | Play C, C7, then F: string 1 falls C, B♭, A, and string 2 rises a fret, E to F. | Yes | — |
| u11S.md | 94 | Play A7, D7, G7, C · the chain to check. | Yes | — |
| u12.md | 28 | Press Five notes, low to high and listen to the run climb from C to the C above it. | Yes | — |
| u12.md | 42 | Play Start with three: E, G, A. | Yes | — |
| u12.md | 44 | That’s A phrase that lands on A. | Yes | — |
| u12.md | 44 | Then the same rhythm with the last two notes swapped, E, A, G: The same phrase, ending on G. | Yes | — |
| u12.md | 46 | Start with A over Am, step through the four, and listen to the last note each time. | Yes | — |
| u13.md | 59 | In One note at a time the scale runs along the strings, and each note ends just before the next begins. | Yes | — |
| u13.md | 59 | In Across the strings, G, A, B and C take turns between string 4 and string 1, so each one is still sounding when the next arrives. | Yes | — |
| **Captions and links** | | | | |
| B03.md | 66 | Em in the Chord book · How a third changes E major into E minor | No | Em in Library › Chords · How a third changes E major into E minor |
| E03.md | 214 | C | Yes | — |
| E03.md | 215 | Cm | Yes | — |
| E03.md | 216 | Cdim | Yes | — |
| E03.md | 217 | Caug | Yes | — |
| E03.md | 218 | C5 | Yes | — |
| E03.md | 219 | Csus2 | Yes | — |
| E03.md | 220 | Csus4 | Yes | — |
| E03.md | 221 | C6 | Yes | — |
| E03.md | 222 | Cm6 | Yes | — |
| E03.md | 223 | Cadd9 | Yes | — |
| E03.md | 224 | C7 | Yes | — |
| E03.md | 225 | Cmaj7 | Yes | — |
| E03.md | 226 | Cm7 | Yes | — |
| E03.md | 227 | Cm7♭5 | Yes | — |
| E03.md | 228 | Cdim7 | Yes | — |
| E03.md | 229 | C9 | Yes | — |
| E03.md | 230 | Cmaj9 | Yes | — |
| E03.md | 231 | Cm9 | Yes | — |
| E08.md | 79 | Authentic | Yes | — |
| E08.md | 80 | Half | Yes | — |
| E08.md | 81 | Deceptive | Yes | — |
| E08.md | 82 | Plagal | Yes | — |
| E31.md | 67 | Jam | No | Play |
| E31.md | 68 | Jam | No | Play |
| E31.md | 69 | Jam | No | Play |
| E31.md | 70 | Jam | No | Play |
| E34.md | 49 | Jam | No | Play |
| E34.md | 50 | Jam | No | Play |
| E34.md | 51 | Jam | No | Play |
| E34.md | 68 | Jam | No | Play |
| E34.md | 69 | Jam | No | Play |
| E34.md | 82 | Jam | No | Play |
| E34.md | 83 | Jam | No | Play |
| E34.md | 108 | Jam | No | Play |
| E34.md | 109 | Jam | No | Play |
| E34.md | 110 | Jam | No | Play |
| FS01.md | 37 | Fade the dots: Penta, then Roots | No | Fade the dots: Pentatonic alone, then Home notes |
| HX-DRUMS.md | 291 | Rock beat | Yes | — |
| HX-DRUMS.md | 292 | Skank beat | Yes | — |
| HX-DRUMS.md | 293 | D-beat | Yes | — |
| HX-DRUMS.md | 294 | Blast beat | Yes | — |
| HX-DRUMS.md | 295 | Half-time | Yes | — |
| LX-MODES.md | 346 | The ladder on the Mode ruler | Yes | — |
| **Stored link text** | | | | |
| B05A.md | 29 | Open A in the Chord book | No | Open A in Library › Chords |
| B05A.md | 30 | Jam: A, D and E | No | Play: A, D and E |
| B05C.md | 30 | Open C in the Chord book | No | Open C in Library › Chords |
| B05C.md | 31 | Jam: G, C and D | No | Play: G, C and D |
| B05F.md | 27 | Jam: Four-chord loop | No | Play: Four-chord loop |
| B05W.md | 29 | Jam: Amazing Grace | No | Play: Amazing Grace |
| B09F.md | 30 | Open C in the Chord book | No | Open C in Library › Chords |
| B09F.md | 31 | Jam: C, G, Am, Em | No | Play: C, G, Am, Em |
| B11R.md | 33 | Open the neck | No | Open Play |
| B13B.md | 29 | Open A7 in the Chord book | No | Open A7 in Library › Chords |
| B13B.md | 30 | Jam: a blues in A | No | Play: a blues in A |
| B13S.md | 29 | Open A7 in the Chord book | No | Open A7 in Library › Chords |
| B13S.md | 30 | Jam: a blues in A | No | Play: a blues in A |
| B14B.md | 29 | Jam: a blues in A | No | Play: a blues in A |
| B14L.md | 28 | Open the Neck | No | Open Play |
| B14L.md | 29 | Jam: a minor blues in A | No | Play: a minor blues in A |
| BTS-MIAB.md | 38 | Open the neck in C♯ minor | No | Open Play in C♯ minor |
| BTS-MIAB.md | 39 | Practice cross-string accuracy | Yes | Practice survives. The drill title is unverified. |
| BTS-MIAB.md | 40 | Jam the riff’s four chords | No | Play the riff’s four chords |
| E03.md | 45 | Every grip | No | Every way to play it |
| E03.md | 46 | Chords on the neck | No | Show › On its own |
| E03.first-inversion.1.md | 15 | Open G/B in Chord Book | No | Open G/B in Library › Chords |
| E03.first-inversion.1.md | 16 | Open in Jam | No | Play |
| E04.md | 173 | Play with band in 3/4 | No | Play in 3/4 |
| E04.md | 183 | Play with band in 6/8 | No | Play in 6/8 |
| E05.md | 34 | Open Fretboard › Neck | No | Open Show › Every note |
| E07.md | 25 | Open the Circle of Fifths | Yes | — |
| E07.md | 26 | Jam: Circle progression | No | Play: Circle progression |
| E08.one-note-change.1.md | 15 | Play C–Am–F–G in Jam | No | Play C–Am–F–G |
| E08.one-note-change.1.md | 16 | Open C major on Fretboard | No | Open C major in Key |
| E29.md | 29 | Open Chords | Yes | — |
| E29.md | 30 | Practice: build a triad | Yes | Practice survives. The drill title is unverified. |
| E29.md | 31 | Jam: two, five, one in C | No | Play: two, five, one in C |
| E31.md | 29 | Open Harmony | No | Open Key |
| E31.md | 30 | Practice: major, minor or seventh | Yes | Practice survives. The drill title is unverified. |
| E31.md | 31 | Jam: Am, Dm, E, Am | No | Play: Am, Dm, E, Am |
| E31.dorian.1.md | 15 | Compare A Dorian on the Mode ruler | Yes | — |
| E31.dorian.1.md | 16 | Jam A Dorian vamp | No | Play A Dorian vamp |
| E34.md | 30 | Open Harmony | No | Open Key |
| E34.md | 31 | Practice: name the changes | Yes | Practice survives. The drill title is unverified. |
| E34.md | 32 | Jam: the romanesca | No | Play: the romanesca |
| HX-DRUMS.md | 34 | Jam: a hardcore riff on the D-beat | No | Play: a hardcore riff on the D-beat |
| HX-DRUMS.md | 35 | Read: groove and rhythmic feel | No | Library › Lessons |
| LX-MODES.md | 39 | Open the Mode ruler | Yes | — |
| LX-MODES.md | 40 | Jam: Dorian vamp | No | Play: Dorian vamp |
| LX-MODES.md | 305 | Open the Mode ruler | Yes | — |
| LX-MODES.md | 310 | Jam over a D Dorian vamp | No | Play over a D Dorian vamp |
| LX-SHAPES.md | 48 | Open the Neck | No | Open Play |
| LX-SHAPES.md | 49 | Practice: Scale Shapes | Yes | Practice survives. The drill title is unverified. |
| N01.md | 29 | Open Fm in the Chord book | No | Open Fm in Library › Chords |
| N01.md | 30 | Jam: Am, G, F, G | No | Play: Am, G, F, G |
| N02.md | 27 | Open Bm in the Chord book | No | Open Bm in Library › Chords |
| N02.md | 28 | Jam: Bm, G, D, A | No | Play: Bm, G, D, A |
| N03.md | 27 | Open the joins | No | Open Show › Box edges › Joins |
| N03.md | 28 | Jam: a minor blues in A | No | Play: a minor blues in A |
| N04.md | 26 | Open Boxes | No | Open Where |
| N04.md | 27 | Jam: a minor blues in A | No | Play: a minor blues in A |
| N05.md | 26 | Open the Neck with chords | No | Open Show › Shapes up the neck |
| N05.md | 27 | Jam: four chords in C | No | Play: four chords in C |
| N06.md | 27 | Open Chords | Yes | — |
| N06.md | 28 | Jam: reggae in C | No | Play: reggae in C |
| N07.md | 26 | Open Harmony | No | Open Key |
| N07.md | 27 | Jam: four chords in G | No | Play: four chords in G |
| N08.md | 26 | Open Harmony | No | Open Key |
| N08.md | 27 | Jam: one, five, six, four in G | No | Play: one, five, six, four in G |
| N09.md | 27 | Open G7 in the Chord book | No | Open G7 in Library › Chords |
| N09.md | 28 | Jam: Am7 to D7 | No | Play: Am7 to D7 |
| N10.md | 27 | Open Chords | Yes | — |
| N10.md | 28 | Jam: two, five, one in C | No | Play: two, five, one in C |
| N11.md | 27 | Open Harmony | No | Open Key |
| N11.md | 28 | Jam: the minor four | No | Play: the minor four |
| N12.md | 26 | Open Harmony | No | Open Key |
| N12.md | 27 | Jam: Am, Dm, E, Am | No | Play: Am, Dm, E, Am |
| N13.md | 27 | Jam: one chord, E9 | No | Play: one chord, E9 |
| N14.md | 27 | Open Intervals | No | Open Show › An interval from here |
| N14.md | 28 | Jam: a blues in A | No | Play: a blues in A |
| N15.md | 27 | Open Fretboard › Chords | No | Open Library › Chords |
| N15.md | 28 | Jam: Am, Dm, E, Am | No | Play: Am, Dm, E, Am |
| N16.md | 26 | Open Fretboard › Chords | No | Open Library › Chords |
| N16.md | 27 | Jam: Am, Dm, E, Am | No | Play: Am, Dm, E, Am |
| N17.md | 28 | Open Modes | No | Open the Mode ruler |
| N17.md | 29 | Jam: a Dorian vamp | No | Play: a Dorian vamp |
| N18.md | 26 | Open Chords | Yes | — |
| N18.md | 27 | Jam: four chords in C | No | Play: four chords in C |
| u13.md | 21 | See Boxes on Ukulele | No | See Where on Ukulele |
| u13.md | 22 | Practice: Scale Shapes | Yes | Practice survives. The drill title is unverified. |
| u13.md | 23 | Jam: Ukulele four-chord loop | No | Play: Ukulele four-chord loop |
| **Not sure · additional lessons** | | | | |
| content-text.json bj05 14 html | 1 | For a partner, choose Open in Jam, then Keep as new. | No | Play starts the loop. Save a copy is hidden during a lesson visit, so it cannot stand in for Keep as new. |
| content-text.json bj05 14 html | 1 | Press Improvise and pick Trade twos: the band takes two bars, and you answer with the lick, ending on G. | No | No Improvise or Trade twos on a lesson loop. |
| content136.json ub05 12 html | 25074 | For a partner who plays back, choose Open in Jam, then Keep as new. | No | Play starts the loop. Save a copy is hidden during a lesson visit, so it cannot stand in for Keep as new. |
| content136.json ub05 12 html | 25074 | Press Improvise and pick Trade twos: the band plays a phrase for two bars and leaves you the next two. | No | No Improvise or Trade twos on a lesson loop. |
| content136.json HV02 12 html | 37623 | Open Pulse at 132, choose Fade out under Thin the click, and chug E5 on every beat. | No | Pulse is now Metronome. Leave out has no Fade out setting. |
| content136.json HX-STYLES 10 lead | 40532 | Then open it in Jam and change the band’s style to Doom, then Death Metal, keeping the same chords. | No | Style is offered on tracks made over a scale. The linked chord loop uses a different player. |
| content136.json HX-POLY 12 html | 39346 | In Jam’s drum machine, Djent 3+3+3+3+4 is the middle grid above, ready to write over. | No | No drum machine or editable kick grid on this page. |
| content136.json HX-RIFF 3 html | 41319 | If nothing comes, borrow from the drummer: open Jam’s drum machine, choose a groove, and copy the kick drum with your pick. | No | No drum machine or editable kick grid on this page. |
| content136.json ub04 19 lead | 24932 | When every change is clean, bring Every down to 2. | No | No Every control on Practice the change. |
| content136.json E09 19 html | 7813 | Play each through, then compare the hand-travel count. | Yes | Play the progression survives. A travel counter was not found. |
| content136.json E15 21 lead | 10370 | Press each and listen to how little changes from one to the next. | No | No compact-kit chart survives filtering. |
| content-text.json E33 9 prompt | 1 | Tap any spoke on the wheel to see its seven diatonic chords, relative minor, and key signature at once. | Yes | A slice and Make … home set the key. The seven labelled chords, relative minor and signature together need a visual check. |
| content136.json HV03 3 lead | 37718 | Press it to hear the chord. | No | The custom A5 chart is filtered out. |
| content136.json LX-BSTRING 4 html | 15024 | Step through them, or let it walk up the neck, and catch the one pair where the shape changes. | No | The linked interval view has no verified play-through of all six pairs. |
| content136.json LX-CAGED 8 lead | 16029 | Press each one. | No | The repeated C charts collapse to one. Use the shape versions above. |
| content136.json LX-ODDMETER 14 items | 17820 | Use the tempo slider above and keep every pulse the same length. | No | Pulse cards have no tempo slider. The song tempo does not set this card. |
| content136.json LX-ONENOTE 12 listen | 18271 | Tap any other window to read that note instead. | No | No selectable chord windows on the Mode ruler. |
| content136.json LX-ONENOTE 12 alt | 18272 | C major’s seven seventh chords on the Mode ruler with E marked in every row, showing which chords contain E and what number it is in each. | Yes | No selectable chord windows on the Mode ruler. |
| content-text.json ML10 4 a | 1 | Press Hear C → C♯ to compare that single changed note at equal loudness and duration. | No | The figure has versions for whole motifs. No isolated pair control found. |
| **Removed names · additional lessons** | | | | |
| content136.json bj05 22 html | 20625 | Jam is where to keep playing, and The pentatonic is a skeleton shows where the G lick’s notes come from. | No | Play is where to keep playing, and The pentatonic is a skeleton shows where the G lick’s notes come from. |
| content136.json E16 39 html | 10842 | Groove happens between players, and Jam has a band to try it against. | No | Groove happens between players, and Play has a band to try it against. |
| content136.json E27 9 html | 28350 | The open grips for A7, D7 and E7 are in Seventh chords, and the Chord book has the rest. | No | The open grips for A7, D7 and E7 are in Seventh chords, and Library › Chords has the rest. |
| content136.json E27 19 caption | 28476 | Each link opens Jam with the chords loaded. | No | Each link opens Play with the chords loaded. |
| content136.json E27 24 html | 28502 | Jam has an eight-bar one to compare. | No | The lesson has an eight-bar one to compare. |
| content136.json E33 8 html | 31131 | Any chord here opens in the Chord book, and the Keys tab of the Fretboard shows a key’s notes and chords on the neck. | No | Any chord here opens in Library › Chords, and Key shows a key’s notes and chords on the neck. |
| content136.json E35 29 html | 32027 | Interval’s key chip changes the instrument, and the Fretboard, the Chord book and Jam’s neck follow it. | No | Change the instrument in Settings, and the neck and the charts follow it. |
| content136.json E35 30 lead | 32034 | Switch the instrument from the key chip and these redraw for it. | No | Switch the instrument from Settings and these redraw for it. |
| content136.json HV06 9 html | 38650 | Open Pulse at 104, choose Silent bars under Thin the click, and chug through the gap. | No | Open Metronome at 104, choose Every other bar under Leave out, and chug through the gap. |
| content136.json HX-STYLES 4 caption | 40502 | Each link opens Jam on a new track: that progression, played by the band for that style. | No | Each link opens a track in Play: that progression, played by the band for that style. |
| content136.json LX-BSTRING 16 lead | 15652 | Switch between Fourths and Octaves. | No | Choose Perfect 4th or Octave in Show › Interval. |
| content136.json LX-CAGED 7 html | 16022 | All five shapes of C as the Chord book holds them, each one playable. | No | All five shapes of C as Library › Chords holds them, each one playable. |
| content136.json LX-CAGED 15 html | 16182 | On the Neck, tap that box and set Show to With chord tones marked: the chord shape inside your position fills in, and the rest of the scale stays outlined. | No | Choose that box in Where and set Show to Inside its scale: the chord shape inside your position fills in, and the rest of the scale stays outlined. |
| content136.json LX-HOME 4 q | 16315 | Press Drone, then tap the C♯ on string 2, fret 2. | No | Press “Tap and decide”, then tap the C♯ on string 2, fret 2. |
| content136.json LX-PENTA 4 html | 18402 | Guess where two more notes could fit, then switch the tabs and watch: the box doesn’t move. | No | Guess where two more notes could fit, then switch versions and watch: the box doesn’t move. |
| content136.json ub00 8 html | 24234 | By ear, play each string in the figure, or in the tuner’s By ear, and match yours to it, listening for the wobble to slow and stop. | No | By ear, play each string in the figure, or tap it in Tuner, and match yours to it, listening for the wobble to slow and stop. |
| content136.json ub00 13 html | 24257 | If a chord chart was written for a soprano, transpose it, or look the chord up in the Chord book with Interval set to baritone. | No | If a chord chart was written for a soprano, transpose it, or look the chord up in Library › Chords with Interval set to baritone. |
| content-text.json ub01 17 html | 1 | Pulse holds a click under you while you play, so you can hear whether your long notes are really long. | No | The Metronome holds a click under you while you play, so you can hear whether your long notes are really long. |
| content136.json ub02 17 html | 24587 | Here are both as the Chord book draws them for the baritone. | No | Here are both as they appear in Library › Chords for the baritone. |
| content136.json ub02 17 html | 24587 | Every chord you’ll meet after these is in the Chord book too. | No | Every chord you’ll meet after these is in Library › Chords too. |
| **Same name, different action or location · additional lessons** | | | | |
| content136.json E13 30 html | 9713 | Then switch to Quick change, a common variation that visits IV in bar 2. | Yes | Then press Play beside Quick change, a common variation that visits IV in bar 2. |
| content136.json ML10 23 lead | 19667 | Switch the chord while the band plays and hear which one belongs. | Yes | Press Play beside the other chord and hear which one belongs. |
| content136.json ub00 8 html | 24234 | A tuner is quickest, and Interval’s is right here, set to the baritone’s D G B E. | Yes | A tuner is quickest, and Interval’s is in Tools. Choose Baritone in Settings › Tuning for D G B E. |
| **Still there · additional lessons** | | | | |
| content136.json bj03 5 html | 20233 | Hear C · strings 4 to 1 at 2, 0, 1, 2: E, G, C, E. | Yes | — |
| content136.json bj03 5 html | 20233 | Then D · strings 4 to 1 at 0, 2, 3, 4: D, A, D, F♯. | Yes | — |
| content136.json bj03 8 html | 20246 | Hear G, C, G, D, G · one roll each: the forward roll from last time, not changed at all, while the left hand moves to a new chord each bar. | Yes | — |
| content136.json bj05 4 html | 20533 | Hear Hammer-on · G to A on string 3, then try your own. | Yes | — |
| content136.json bj05 7 html | 20546 | Hear Pull-off · A to G on string 3. | Yes | — |
| content136.json bj05 10 html | 20559 | Hear A G lick · hammer, then roll: | Yes | — |
| content-text.json bj05 14 html | 1 | Start the band again. | Yes | — |
| content136.json E09 9 html | 7765 | Hear All three voices, then each line alone: Lower voice · C–C–C–B–C, Middle voice · E–E–F–D–E, Upper voice · G–A–A–G–G. | Yes | — |
| content136.json E09 19 html | 7813 | Both versions below play I–vi–IV–V–I in C on the three thinnest strings with a bass note underneath. | Yes | — |
| content136.json E09 27 html | 8120 | Hear Oblique · C4–F4 and Contrary · B3–F4: the voices sound like two separate lines. | Yes | — |
| content136.json E09 27 html | 8120 | Then Parallel · D4–F♯4: the two notes move as a block. | Yes | — |
| content136.json E09 36 html | 8185 | Hear Thirds and sevenths only. | Yes | — |
| content136.json E09 36 html | 8185 | Then With roots D, G, C underneath adds the bass, and the chords become unmistakable. | Yes | — |
| content136.json E13 15 html | 9537 | Hear Bars 1–4 · A, then Bars 13–16 · A″: the same first bar, a different job. | Yes | — |
| content136.json E13 30 html | 9713 | Play it and count the bars. | Yes | — |
| content136.json E15 13 html | 10333 | Hear Sustained block: one attack, four beats of ring. | Yes | — |
| content136.json E15 13 html | 10333 | Clipped blocks puts an attack on every beat, each cut short: now the guitar is the pulse. | Yes | — |
| content136.json E15 13 html | 10333 | Separated arpeggio spreads the chord into a moving line of eighths: it adds motion without adding volume. | Yes | — |
| content136.json E15 16 html | 10346 | Hear Bass on 1 and 3, chord on 2 and 4. | Yes | — |
| content136.json E15 25 html | 10388 | Hear C arrives on 1, then C anticipated on 4 &. | Yes | — |
| content136.json E15 37 html | 10465 | Turn the Bass on 1 and 3, chord on 2 and 4 pattern into C using the compact grip. | Yes | — |
| content136.json E16 8 html | 10677 | Start the band on Em at 80 and play those four strikes against it. | Yes | — |
| content136.json E16 11 html | 10697 | Hear Short and clipped, then Ringing to the next attack. | Yes | — |
| content136.json E16 16 html | 10720 | Try it over the Em groove above: keep the attacks fixed and move the accent from 1 to 2 &, and the feel shifts without a single note moving. | Yes | — |
| content136.json E16 33 html | 10817 | Hear 3 + 3 + 2, then Three equal parts. | Yes | — |
| content136.json E16 37 html | 10834 | Play 3 + 3 + 2 with a chord: Em on 1, 2 & and 4 of each bar. | Yes | — |
| content136.json E27 3 html | 28293 | Hear C against A7, then inside D7, and listen for which chord the C fights. | Yes | — |
| content136.json E27 13 html | 28389 | Hear The A blues scale · fret 5. | Yes | — |
| content136.json E27 22 html | 28494 | Hear Quick change · D in bar 2 and count the bars. | Yes | — |
| content136.json E27 23 html | 28498 | Then Minor blues · Am7, Dm7, F7, E7. | Yes | — |
| content136.json E27 29 html | 28528 | Hear A turnaround · bars 11 and 12 for a more decorated one. | Yes | — |
| content136.json E35 5 html | 31827 | Hear Guitar · a D chord, top four strings, then The same shape at capo 5 · it sounds G. | Yes | — |
| content136.json E35 19 html | 31959 | Hear Strings 6 to 3, open · E, A, D, G for the four strings, an octave above where a bass sounds them. | Yes | — |
| content136.json E35 21 html | 31968 | Hear Strings 4, 3 and 2, open · D, G, B. | Yes | — |
| content136.json E35 29 html | 32027 | Switch it and look at a chord you know. | Yes | — |
| content136.json HLS-RIFF 6 html | 14457 | Hear On the beats · 1, 2, 3, 4. | Yes | — |
| content136.json HLS-RIFF 6 html | 14457 | Now hear Between the beats · 1, 2&, 3&, 4&. | Yes | — |
| content136.json HLS-RIFF 12 html | 14483 | Hear Original · short notes, then Change the last note to G. | Yes | — |
| content136.json HLS-RIFF 15 html | 14496 | Hear An octave lower: the same riff, moved down to the D string. | Yes | — |
| content136.json HLS-RIFF 15 html | 14496 | Then Let each note reach the next: the same notes, now ringing into each other instead of short and separate. | Yes | — |
| content136.json HLS-RIFF 18 html | 14509 | Hear Same riff over E minor, then Same riff over C major. | Yes | — |
| content136.json HV02 3 lead | 37542 | Press the chart to hear E5 with nothing on it. | Yes | — |
| content136.json HV02 10 html | 37608 | Play along with each version on a muted E5: muted on the pale cells, open on the dark ones. | Yes | — |
| content136.json HV02 15 html | 37636 | In the 3 + 3 + 2 pattern, counted “1 & 2 & 3 & 4 &”, which counts get the open strokes? | Yes | — |
| content136.json HV04 2 alt | 37989 | Gallop: strokes on 1, & and a of every beat. | Yes | — |
| content136.json HV04 2 alt | 37989 | Reverse gallop: strokes on 1, e and &. | Yes | — |
| content136.json HV04 2 alt | 37989 | Straight sixteenths: every cell. | Yes | — |
| content136.json HV06 2 alt | 38611 | Full time: cymbal on every eighth, snare on beats 2 and 4, kick on 1, 3 and the and of 3. | Yes | — |
| content136.json HV06 2 alt | 38611 | Half-time: cymbal on every beat, snare on beat 3 only, kick on 1, the a of 1, the and of 2 and the and of 3. | Yes | — |
| content136.json HV07 4 lead | 40644 | Tap Start listening, pluck the sixth string and bring it down until the low D settles. | Yes | — |
| content136.json HV08 1 html | 40880 | This one is all right hand again, and it is the technique behind the fastest music in the Library. | Yes | — |
| content136.json HV08 3 q | 40904 | The second version plays each note eight times as often. | Yes | — |
| content136.json HX-SCALES 2 html | 39649 | Step through them and name the moved note before the table does. | Yes | — |
| content136.json HX-SCALES 4 alt | 40213 | Natural minor: E string frets 0, 2, 3; A string 0, 2, 3; D string 0, 2. | Yes | — |
| content136.json HX-SCALES 4 alt | 40213 | Phrygian moves the E string's fret 2 to fret 1. | Yes | — |
| content136.json HX-SCALES 4 alt | 40213 | Locrian also moves the A string's fret 2 to fret 1. | Yes | — |
| content136.json HX-SCALES 4 alt | 40213 | Harmonic minor is natural minor with the D string's open note raised to fret 1. | Yes | — |
| content136.json HX-SCALES 4 alt | 40213 | Phrygian dominant is Phrygian with the E string's fret 3 raised to fret 4. | Yes | — |
| content136.json HX-TWIN 4 alt | 42417 | A last version puts the harmony at frets 4, 2, 0, 2, 4 on the B string, always a major third above. | Yes | — |
| content136.json HX-TWIN 6 html | 42425 | The last version is the tempting mistake. | Yes | — |
| content136.json LX-CAGED 3 html | 15763 | Step through the shapes and watch each one pick up a cluster of them. | Yes | — |
| content136.json LX-CAGED 8 lead | 16029 | Low to high: the C, A, G, E and D shapes. | Yes | — |
| content136.json LX-HOME 4 a | 16316 | Now tap the D next to it. | Yes | — |
| content136.json LX-HOME 5 html | 16540 | Step through all three views, and give the third the most time. | Yes | — |
| content136.json LX-NAMES 4 html | 17220 | Put each name’s notes on the Mode ruler and most of them collapse into rows you’ve met. | Yes | — |
| content136.json LX-NAMES 5 alt | 17241 | The harmonic minor family on the Mode ruler, with E Phrygian dominant selected: E F G♯ A B C D, the same notes as A harmonic minor heard from E. | Yes | — |
| content136.json LX-NAMES 15 alt | 17530 | The melodic minor family on the Mode ruler, with C Lydian dominant selected: C D E F♯ G A B♭, the same notes as G melodic minor. | Yes | — |
| content136.json LX-ONENOTE 5 html | 18180 | Play through all seven and listen only to the top. | Yes | — |
| content136.json LX-POLY 5 html | 19026 | The figure’s first version starts the riff over at every bar. | Yes | — |
| content136.json ML10 6 html | 19584 | Hear Original · G4–B4–A4–G4 and Up two frets · A4–C♯5–B4–A4. | Yes | — |
| content136.json ML10 10 html | 19601 | Hear Change only B4 to B♭4. | Yes | — |
| content136.json ML10 17 html | 19631 | Hear G major, then G minor. | Yes | — |
| content136.json ub00 4 html | 24190 | Play All four · string 4 to string 1. | Yes | — |
| content136.json ub00 9 lead | 24240 | Tap Start listening and pluck. | Yes | — |
| content136.json ub00 10 html | 24244 | Play String 3 · G3: it matches string 4 at fret 5. | Yes | — |
| content136.json ub01 6 html | 24384 | Listen to Ode to Joy · let it ring and play along: let each note sound right up to the next. | Yes | — |
| content136.json ub01 9 html | 24397 | Compare with Ode to Joy · short and crisp. | Yes | — |
| content136.json ub01 11 html | 24406 | Play E–F, slow then fast, and see whether a film about a shark comes to mind. | Yes | — |
| content136.json ub02 4 html | 24500 | Pick strings 4, 3, 2 and 1 one at a time, then brush across all four: G · string by string, then together. | Yes | — |
| content136.json ub02 8 html | 24549 | Hear C · string by string, then together. | Yes | — |
| content136.json ub02 11 html | 24562 | Play G, C · a slow ballad: pick 4-3-2-1-2-3 twice through on each chord, then back to G. | Yes | — |
| content136.json ub02 17 html | 24587 | Press one to hear it, then pick your own a string at a time and compare. | Yes | — |
| content136.json ub03 5 html | 24691 | Hear D · string by string: D, A, D and F♯. | Yes | — |
| content136.json ub03 11 html | 24749 | Hear The whole verse · strummed, then The tune · picked. | Yes | — |
| content136.json ub03 12 html | 24753 | If it runs away from you, slow it down with the tempo keys. | Yes | — |
| content136.json ub04 5 html | 24855 | Hear The island strum on G. | Yes | — |
| content136.json ub04 7 html | 24864 | Now G, C, D, G · one bar each. | Yes | — |
| content136.json ub04 9 html | 24873 | Add Em and change the order: G, D, Em, C · round and round. | Yes | — |
| content136.json ub04 10 html | 24877 | Play the loop with the band. | Yes | — |
| content136.json ub05 5 html | 25037 | Play Five notes, low to high. | Yes | — |
| content136.json ub05 7 html | 25046 | Play G and A quickly, G again, then hold E: A phrase that lands on E. | Yes | — |
| content136.json ub05 8 html | 25050 | Now the same rhythm, ending on A: The same phrase, ending on A. | Yes | — |
| content136.json ub05 10 html | 25059 | Start this loop and take turns with it: play for two bars, then leave two empty. | Yes | — |
| **Captions and links · additional lessons** | | | | |
| content136.json E27 19 rows | 28453 | Jam in A | No | Play in A |
| content136.json E27 19 rows | 28458 | Jam in A | No | Play in A |
| content136.json E27 19 rows | 28463 | Jam in A | No | Play in A |
| content136.json E27 19 rows | 28468 | Jam in A minor | No | Play in A minor |
| content136.json E27 19 rows | 28473 | Jam in F | No | Play in F |
| content-text.json E33 9 title | 1 | Interactive key lookup · Circle of Fifths | Yes | — |
| content136.json HX-STYLES 4 rows | 40417 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40426 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40435 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40444 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40453 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40462 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40471 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40480 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40489 | Jam | No | Play |
| content136.json HX-STYLES 4 rows | 40498 | Jam | No | Play |
| content136.json LX-HOME 4 title | 16297 | Tap each note over the drone | Yes | — |
| content136.json ub04 19 title | 24931 | G to D on a click | Yes | — |
| content136.json ub05 6 text | 25042 | Start with three | Yes | — |

## Evidence and commands

I started at `62baca181ae47002979bbd3fd6595878c044787f` on `origin/one-neck` and read AGENTS.md and the job notes. The checks below ran from the repository root. All page source references are under `dev/render/face/`.

- **Selection.** I searched the sentences and fields, including headings, lists, table cells, inline tool text, fenced JSON, accessibility descriptions and link text. I compared candidate wording with the controls and versions in that lesson, then checked the surrounding sentences by hand. The candidate counts include non-instructions and fragments. The counts in the table reflect the decisions after review.
- **Version names.** `reader.js` lines 16–28 and 40–43 distinguish a view, a version, a pulse grid and a loop. `stage.js` lines 102–107, 258–260 and 268–274 show the replay, label and play-through controls. For example, the initial reader prints zero All four buttons, but bs02 block 19 supplies All four to the open figure. The same distinction applies to Play the staircase. The reader probe counts buttons in the initial state using a Node stand-in for the element builder. It does not simulate a click.
- **Controls in context.** `stage.js` lines 112–119, 144–159 and 174–179 show the first two sound choices, key strip, Show, Where and Key. The note-matching view acquires Hear the same pitch after a tap. Box display in the model appears as Box edges under Show. Key alone can leave a song in place. Move the song appears for a different tonic with the same scale. Slower and Faster survive as accessible names on − and +. In Band, press Playing beside Guitar or Bass to switch it off.
- **Nested names.** `bench.js` lines 50–60, 64–74 and 79–83 supply the wheel, ruler, metronome and tuner controls. A lesson’s own Hear V → I caption survives via `reader.js` lines 33–34. On the major wheel itself the name is Hear V fall to I. `stage.js` lines 288–293 and 328 connect Change it to with the comparison. The partner check below uses those actual selection functions.
- **Checks on the report.** The first test deliberately substitutes Launch in memory. The quotation check rejects it. The final check requires a source match for every row, including the exact loaded block and field for additional lessons, plus unique citations, a yes/no answer and a nonempty last column. The separate keyword check found three unmatched lines about musical choices or meanings. Those are not controls.

<details>
<summary>Starting branch and Node version</summary>

```sh
git status -sb && git remote -v && git fetch --no-tags origin refs/heads/one-neck:refs/remotes/origin/one-neck && git ls-remote --heads origin refs/heads/one-neck refs/heads/codex/lesson-wording && git branch --list codex/lesson-wording
```

```text
## codex/scale-loops
origin	https://github.com/ambugaton5-alt/interval.git (fetch)
origin	https://github.com/ambugaton5-alt/interval.git (push)
62baca181ae47002979bbd3fd6595878c044787f	refs/heads/one-neck
```

```sh
git switch -c codex/lesson-wording origin/one-neck && git rev-parse HEAD && git status -sb && node -v
```

```text
Switched to a new branch 'codex/lesson-wording'
62baca181ae47002979bbd3fd6595878c044787f
## codex/lesson-wording
v24.22.3
```

First two lines of the handoff output

```sh
node dev/tools/handoff.mjs
```

```text
Shared handoff · /workspace/interval/dev/project/HANDOFF.md
# Interval Handoff (Capped ≤ 200 lines · Oldest Rolls Off)
```

```sh
git ls-remote --heads origin refs/heads/one-neck refs/heads/codex/lesson-wording && git status -sb
```

```text
62baca181ae47002979bbd3fd6595878c044787f	refs/heads/one-neck
## codex/lesson-wording
?? dev/project/handoffs/jobs/lesson-wording.md
```

</details>

<details>
<summary>Source inventory and candidate extraction</summary>

```sh
node <<'NODE'
const fs=require('fs'),D='dev/corpus/src/readings/',T=require('./content-text.json'),L=fs.readdirSync(D).map(f=>f.slice(0,-3)),all=Object.keys(T.bodies),extra=all.filter(k=>!L.includes(k))
console.log('Markdown',L.length,'absent from library',L.filter(k=>!all.includes(k)))
console.log('Additional',extra.length,extra.sort().join(' '))
for(const [id,b] of Object.entries(T.bodies))for(const x of b.blocks)if(x.tool==='changes')console.log(id,x.set,x.lead)
NODE
```

```text
Markdown 102 absent from library []
Additional 37 E09 E13 E15 E16 E27 E33 E35 HLS-RIFF HV02 HV03 HV04 HV05 HV06 HV07 HV08 HX-POLY HX-RIFF HX-SCALES HX-STYLES HX-TWIN LX-BSTRING LX-CAGED LX-HOME LX-NAMES LX-ODDMETER LX-ONENOTE LX-PENTA LX-POLY ML10 bj03 bj05 ub00 ub01 ub02 ub03 ub04 ub05
u04 Am,F undefined
u11 F,G undefined
ub04 G:0003/0003,D:0232/0132 One strum as each chord lands. When every change is clean, bring <strong>Every</strong> down to 2.
HV03 A5:577xxx/134xxx,D5:x577xx/x134xx,E5:x799xx/x134xx Eighth-note downstrokes on each chord, and move as the next one lands on 1. D5 and E5 have their roots on string 5, at frets 5 and 7.
B09S D:xx0232/000132,Fmaj7:xx3210/003210 undefined
u05S C,G7 undefined
FS05 Am:xxx555/xxx111,F:xxx565/xxx121,Dm:xxx765/xxx321,G:xxx787/xxx121 Press a chart to hear it. <strong>Start</strong> runs the click: one strum on the first beat of each chord.
```

```sh
node <<'NODE'
const fs=require("fs"), D="dev/corpus/src/readings/", names=fs.readdirSync(D).sort(), read=f=>fs.readFileSync(f,"utf8"), data=Object.fromEntries(names.map(n=>[n.slice(0,-3),read(D+n).split(/\r?\n/)]))
let mains=new Set(),rows=[],links=[],miss=[]
const clean=s=>s.replace(/<[^>]+>/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|\*|__/g,'').replace(/&amp;/g,'&').replace(/\\"/g,'"').replace(/&nbsp;/g,' ').replaceAll('&lt;','<').replaceAll('&gt;','>').trim()
for(const [k,lines] of Object.entries(data)){
 let front=lines.indexOf('---',1),code=false
 for (const [i,l] of lines.entries()){
 let n=i+1,id=k+':'+n,a=[]
 if(l.startsWith('~~~')||l.startsWith('\x60\x60\x60')){code=!code;continue}
 if(!l.trim())continue
 if(i<=front){
 if(/#\//.test(l)){links.push({k,n,s:clean(l.split(' | ')[0].replace(/^ *- "/,''))});continue}
 if(!/^(summary|objective|title|kicker):/.test(l))continue
 a=[l.replace(/^\w+: "?/,'').replace(/"$/,'')]
 }else if (code||l.startsWith('[[json')){
 a=[...l.matchAll(/"(lead|ask|listen|note|alt|words|hint|explanation|caption|q|a|prompt|title|text|description|comment)"\s*:\s*"((?:[^"\\]|\\.)+)"/g)].map(m=>m[2])
 }else if(l.startsWith('[[')){
 a=[...l.matchAll(/(?:lead|prompt|listen|caption|text)="((?:[^"\\]|\\.)+)"/g)].map(m=>m[1])
 }else if(l.startsWith('|'))a=l.split('|').map(x=>x.trim())
 else a=[l.replace(/^(?:#+ |[0-9]+\. |> |- )/,'').replace(/ \{#.+\}$/, '')]
 if(mains.has(id)&&!a.length)miss.push([k,n,l.slice(0,100)])
 for(let str of a){
 for(let s of clean(str).split(/(?<=[.?!])\s+(?!(?:[a-z]|Susanna|[0-9]+\b(?!(?:\.|:))|[♭♯]))/)){
 if(!s||s==='---')continue
 rows.push({k,n,s,sel:mains.has(id),code})
 }
 }
 }
}

console.log(Object.keys(data).length,'files,',rows.length,'sentence and field candidates,',links.length,'links')
const T=require('./content-text.json'),C=require('./content.json'),L=read('dev/content/layers/content136.json').split('\n')
let other=[]
for(const [k,b] of Object.entries(T.bodies)){
 if(data[k])continue
 const start=L.findIndex(l=>l==='      "id": "'+k+'",'),end=L.findIndex((l,i)=>i>start&&/^      "id":/.test(l))
 const lines=L.slice(start,end<0?L.length:end)
 function walk(x,i,key=''){
 if(Array.isArray(x)){for(const v of x)walk(v,i,key);return}
 if(x&&typeof x==='object'){for(const [f,v] of Object.entries(x))walk(v,i,f);return}
 if(typeof x!=='string'||!['q','a','html','items','text','lead','head','rows','explanation','title','ask','caption','prompt','listen','note','alt','summary'].includes(key))return
 const found=lines.findIndex(l=>l.includes(JSON.stringify(x)))
 const n=found>=0&&start>=0?start+found+1:1
 const raw=x.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&gt;/g,'>').replace(/&lt;/g,'<')
 for(const s of raw.split(/(?<=[.!?])\s+(?=[A-Z0-9“])/))if(s.trim())other.push({s:s.trim(),k,n,i,key})
 }
 walk(C.readings.find(x=>x.id===k).summary,0,'summary')
 b.blocks.forEach((x,i)=>walk(x,i+1))
}
console.log(new Set(other.map(x=>x.k)).size,'additional lessons,',other.length,'candidates')
NODE
```

```text
102 files, 9878 sentence and field candidates, 83 links
37 additional lessons, 3230 candidates
```

</details>

<details>
<summary>Version inventory and initial buttons in all 139 lessons</summary>

```sh
node <<'NODE'
const T=require('./content-text.json'), catalog=require('./band-catalogue.json')
;(async()=>{
const {figures,loops}=await require('./dev/render/face/tools/engines.cjs').load('figures','loops')
const byId={}
for(const [id,b] of Object.entries(T.bodies)){
 const a=byId[id]=[]
 for(const [i,x] of b.blocks.entries()){
  if(['figure','lens'].includes(x.t)||x.t==='lab'&&x.kind==='neck'){
   const f=figures.figure(x,T.examples)
   a.push({i:i+1,k:x.t,t:f.title,l:f.views?.map(v=>v.label),sets:[...new Set((f.views||[]).map(v=>v.set).filter(Boolean))],a:f.through})
  }else if(x.t==='tool'&&['play','scene'].includes(x.tool)){
   const c=loops.card(x,catalog,id+'.'+i)
   a.push({i:i+1,k:'play',t:c.title,l:c.versions.map(v=>v.name),a:c.track})
  }else if(x.t==='tool'||x.t==='lab'){
   a.push({i:i+1,k:x.tool||x.kind,t:x.title,l:x.states?.map(s=>s.label),a:x.hear})
  }
 }
}
const assert=require('node:assert/strict'),a=Object.values(byId).flat()
console.log(Object.keys(byId).length,'lessons')
for(const k of ['figure','lens','lab','play','pulse','rule','chords','changes','routine','circle']){
 const b=a.filter(x=>x.k===k)
 console.log(k,b.length,'blocks,',b.flatMap(x=>x.l||[]).filter(Boolean).length,'nonempty labels')
}
for(const [id,name] of [['bs02','All four'],['B06','In G'],['E01','Play all twelve'],['E07','Hear V → I arrival'],['B05A','D, then Dm · one note moves'],['FS05','Play the staircase']]){
 const b=byId[id].find(x=>x.l?.includes(name)||x.a===name)
 assert.ok(b,name)
 console.log(id,b.i,b.k,name)
}
})()
NODE
```

```text
139 lessons
figure 134 blocks, 616 nonempty labels
lens 33 blocks, 0 nonempty labels
lab 103 blocks, 340 nonempty labels
play 176 blocks, 197 nonempty labels
pulse 24 blocks, 62 nonempty labels
rule 8 blocks, 0 nonempty labels
chords 65 blocks, 0 nonempty labels
changes 7 blocks, 0 nonempty labels
routine 8 blocks, 0 nonempty labels
circle 7 blocks, 0 nonempty labels
bs02 19 lab All four
B06 28 play In G
E01 8 lab Play all twelve
E07 2 circle Hear V → I arrival
B05A 2 figure D, then Dm · one note moves
FS05 7 lab Play the staircase
```

```sh
node <<'NODE'
const T=require('./content-text.json'), catalogue=require('./band-catalogue.json')
;(async()=>{
 const {reader,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('reader','view-chords')
 const counts={},app={book,kept:new Map(),link(){},going(){return false},small(){},mark(){},names(){},
  chart(c){return c},el(tag,attrs,...kids){
   const key=tag==='button.play_'?'play icon':tag==='button.thumb'?'thumbnail':
    tag==='button.chip'||tag==='summary'?kids[0]:null
   if(typeof key==='string')counts[key]=(counts[key]||0)+1
   return kids.flat().join(' ')
  }}
 let total=0
 for(const [id,b] of Object.entries(T.bodies)){
  reader.lesson(b,{id},{examples:T.examples,catalogue},app)
  total++
 }
 console.log(total,'lesson bodies')
 for(const k of ['play icon','Play along','Play','thumbnail','Show it on the neck','See it on the neck','Open the song','Practice the change','See the answer','Open in Jam','Open the tuner','Open the Mode ruler','Open the Circle of Fifths','Hear V → I','Hear V → I arrival','Hear loop','Play the staircase','All four'])console.log(k,counts[k]||0)
})()
NODE
```

```text
139 lesson bodies
play icon 288
Play along 0
Play 24
thumbnail 237
Show it on the neck 37
See it on the neck 10
Open the song 1
Practice the change 7
See the answer 64
Open in Jam 0
Open the tuner 9
Open the Mode ruler 1
Open the Circle of Fifths 7
Hear V → I 1
Hear V → I arrival 1
Hear loop 0
Play the staircase 0
All four 0
```

</details>

<details>
<summary>Menu labels, available drills and first two sound choices</summary>

```sh
node <<'NODE'
const log=(...args)=>console.log(require('node:util').format(...args).trimEnd())
;(async()=>{const {bench,menu,model}=await require('./dev/render/face/tools/engines.cjs').load('bench','menu','model')
console.log(bench.ruler('major').map(r=>r.name).join(', '))
for(const i of menu.ITEMS){
 const st=model.clean(menu.choose(model.clean({tonic:'G',scale:'major'}),i))
 log(i.name,'|',menu.rest(st).map(c=>c.name).join(', '),'|',menu.where(st)?.id||'-','|',model.scene(st).plays.slice(0,2).map(p=>p.name).join(', '))
}
})()
NODE
```

```text
Lydian, Major, Mixolydian, Dorian, Natural minor, Phrygian, Locrian
Every note | Box edges, Add | box | Walk up the neck, Hear the G chord
A color for each step | Box edges, Add | box | Walk up the neck, Hear the G chord
Pentatonic inside it | Box edges, Add | box | Walk up the neck, Hear the G chord
Pentatonic alone | Box edges, Add | box | Walk up the neck, Hear the G chord
Home notes | Box edges, Add | box | Hear the roots
Up one string | Box edges, Add, String | box | Hear the string
Blocks of the pentatonic | Box edges, Add | box | Walk up the neck
Three-note chunks | Box edges, Add | box | Hear this box, Hear the G chord
Ringing across strings | Box edges, Add | box | Walk up the neck, Hear the G chord
Your own formula | Box edges, Add, Formula | box | Hear the formula
Inside its scale | Chord size, Box edges, Add | box | Hear the D7 chord, Walk up the neck
On its own | Chord size, Box edges, Add | box | Hear the D7 chord, Walk up the neck
Shapes up the neck | Chord size, Progression, Next chord | shape | Hear D7, Hear D7, note by note
Every way to play it | Chord size, Any chord, Progression, Next chord | - | Hear D7, Hear D7, note by note
Three-string triads | Chord size, Box edges, Add, Inversion | box | Hear the D7 chord, Walk up the neck
What each note does | Chord size, Box edges, Add | box | Hear the D7 chord, Walk up the neck
Counted from its root | Chord size, Progression, Next chord | - | Hear D7, Hear D7 up the neck
Name my chord | Chord size, Held notes | - |
How each note moves | To, Strings, Progression | grip | Hear D, then G, Hear what moves
Just the 3 and 7 | To, Strings, Progression | grip | Hear D7, then Gmaj7, Hear what moves
What they share | To, Strings, Progression | grip | Hear D, then G, Hear what moves
Fingers that can stay |  | grip | Hear G, then Em, Hear what moves
An interval from here | Interval, Direction, Inversion | - | Hear the major 3rd, Hear them together
That interval everywhere | Interval, Direction, Inversion | - | Hear the major 3rd, Hear them together
Measure any two |  | - |
Octaves | Box edges | box | Hear the roots
The same note elsewhere | Box edges, Add | box |
Where string 2 shifts | Box edges | box | Walk up the neck, Hear the G chord
Same home, other mood | Compare with, Circle of Fifths, Modes of the same notes, Brighter to darker, Hold the home note | - | Hear G major, Hear G minor
Same notes, other home | Compare with, Circle of Fifths, Modes of the same notes, Brighter to darker, Hold the home note | - | Hear G major, Hear E minor
Against any mode | Compare with, Circle of Fifths, Modes of the same notes, Brighter to darker, Hold the home note | - | Hear G major, Hear G Mixolydian
```

```sh
node <<'NODE'
;(async()=>{const {drills,menu}=await require('./dev/render/face/tools/engines.cjs').load('drills','menu');console.log(drills.list.map(d=>d.id+'='+d.name).join(', '));console.log(menu.ITEMS.map(x=>x.name).join(', '))})()
NODE
```

```text
finger=Three frets, six chords, moods=One fret, two moods, small=The hand that stays, bent=The crooked string, places=One chord, three places, share=Strangers next door, tenths=Two fingers and an open string, doors=The chord with six doors, string=One string, one drone, land=The box with a moving home, boxes=Two boxes, one line, chase=One note tells the story, blues=A blues on two fingers, falls=One note falls
Every note, A color for each step, Pentatonic inside it, Pentatonic alone, Home notes, Up one string, Blocks of the pentatonic, Three-note chunks, Ringing across strings, Your own formula, Inside its scale, On its own, Shapes up the neck, Every way to play it, Three-string triads, What each note does, Counted from its root, Name my chord, How each note moves, Just the 3 and 7, What they share, Fingers that can stay, An interval from here, That interval everywhere, Measure any two, Octaves, The same note elsewhere, Where string 2 shifts, Same home, other mood, Same notes, other home, Against any mode
```

```sh
node <<'NODE'
;(async()=>{const {model,menu}=await require('./dev/render/face/tools/engines.cjs').load('model','menu')
for(const id of ['string','interval','scale','relative']){let st=model.clean({...menu.ITEMS.find(i=>i.id===id).set,tonic:'G',scale:'major'});console.log(id,model.controls(st).filter(c=>/Box|String$|Interval|Modes of/.test(c.name)).map(c=>[c.name,c.items.map(i=>i.name).join('/')]))}})()
NODE
```

```text
string [
  [
    'Box',
    'All/G shape/E shape/D shape/C shape/A shape/G shape/E shape/D shape/C shape'
  ],
  [
    'Box display',
    'Off/Links/Joins/Map/Zones/Bands/CAGED/3 per string'
  ],
  [ 'String', 'String 1/String 2/String 3/String 4/String 5/String 6' ]
]
interval [
  [
    'Interval',
    'Unison/Minor 2nd/Major 2nd/Minor 3rd/Major 3rd/Perfect 4th/Augmented 4th/Diminished 5th/Perfect 5th/Minor 6th/Major 6th/Minor 7th/Major 7th/Octave/Minor 9th/Major 9th/Minor 10th/Major 10th/Perfect 11th/Augmented 11th/Perfect 12th/Minor 13th/Major 13th'
  ]
]
scale [
  [
    'Box',
    'All/G shape/E shape/D shape/C shape/A shape/G shape/E shape/D shape/C shape'
  ],
  [
    'Box display',
    'Off/Links/Joins/Map/Zones/Bands/CAGED/3 per string'
  ]
]
relative [
  [
    'Modes of the same notes',
    'C Lydian/G major/D Mixolydian/A Dorian/E minor/B Phrygian/F♯ Locrian'
  ]
]
```

</details>

<details>
<summary>Charts, settings and lesson views</summary>

```sh
node <<'NODE'
const log=(...args)=>console.log(require('node:util').format(...args).trimEnd())
const T=require('./content-text.json'), cat=require('./band-catalogue.json')
;(async()=>{
const {figures,model,menu,loops,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('figures','model','menu','loops','view-chords')
for(const [id,b] of Object.entries(T.bodies)){
 const again=new Set()
 for(const x of b.blocks){
  if(x.t==='lens'){
   const f=figures.figure(x,T.examples)
   if(f.state){ const st=model.clean(f.state)
    log(id,x.lens,menu.chosen(st).name,model.scene(st).plays.map(p=>p.name).join(' / '))
   }
  }
  if(x.t==='tool'&&x.tool==='chords'){
   const names=x.chords.split(/[ ,|]+/).map(c=>c.split('@')[0])
   const l=names.filter((c,i,a)=>a.indexOf(c)===i&&book.read(c))
   if(!l.length||l.length!==names.length||again.has(l.join()))log(id,x.chords,'=>',again.has(l.join())?'duplicate':l.join(' ')||'none')
   if(l.length) again.add(l.join())
  }
 }
}
for(const inst of ['guitar','ukulele','banjo','bass']) console.log(inst,menu.settings(model.clean({inst})).flatMap(g=>g.items).filter(c=>['tuning','inst'].includes(c.id)).map(c=>[c.name,c.items.map(x=>x.name).join('/')]))
})()
NODE
```

```text
E01 interval An interval from here Hear the major 3rd / Hear them together / Hear the inversion
E02 home Same notes, other home Hear C major / Hear A minor
E02 string Up one string Hear the string
E05 same The same note elsewhere
E05 string Up one string Hear the string
E05 seam That interval everywhere Hear the perfect 4th / Hear them together / Hear the inversion / Hear every pair
E05 seam That interval everywhere Hear the octave / Hear them together / Hear every pair
E09 Cmaj7:x324xx,G7:3x34xx => none
E09 voice How each note moves Hear C, then F / Hear what moves
E15 Em:xx200x,C:xx201x,G:xx000x,D:xx023x,B7:xx120x => none
B04 Em,Am => duplicate
B06 interval An interval from here Hear the minor 3rd / Hear them together / Hear the inversion
B07 string Up one string Hear the string
B09 same The same note elsewhere
u03 Am,Am:2003/2003 => Am
u08 C:0433,Cm:0333 => none
u09 same The same note elsewhere
LX-MODES home Same notes, other home Hear C major / Hear A minor
LX-BSTRING seam That interval everywhere Hear the perfect 4th / Hear them together / Hear the inversion / Hear every pair
LX-CAGED C@1,C@3,C@5,C@8,C@10 => C
LX-SHAPES atlas Shapes up the neck Hear A / Hear A, note by note
LX-SHAPES atlas Every note Hear this box / Hear the G chord / Hear the roots / Down to the G shape box / Up to the D shape box
B01T seam That interval everywhere Hear the perfect 4th / Hear them together / Hear the inversion / Hear every pair
B12 E5:022xxx/x12xxx,Em:022000/x12xxx => none
B12 E5:022xxx/x12xxx,G5:355xxx/134xxx,A5:577xxx/134xxx => none
B12 A5:x022xx/xx12xx,C5:x355xx/x134xx,D5:x577xx/x134xx => none
u00 C6:0000,C,Am => C Am
u11 G7,G:0232/0132 => G7
B05A D:xx0232/000132,Dm:xx0231/000231 => none
B05A Asus2:x02200/xx2300,Am => Am
B13S A7:x02020/001030,D7,E7 => D7 E7
N03 atlas Every note Hear this box / Hear the Am chord / Hear the roots / Down to the G shape box / Up to the D shape box
N04 atlas Every note Walk up the neck / Hear the Am chord / Hear the roots
N04 atlas Every note Hear this box / Hear the Em chord / Hear the roots / Up to the D shape box
N05 C@1,C@3,C@5,C@8,C@10 => C
N05 caged Shapes up the neck Hear C / Hear C, note by note
N05 atlas Shapes up the neck Hear C / Hear C, note by note
N05 D,D@2,D@5 => D
N07 grow Three-string triads Hear the G chord / Walk up the neck / Hear the roots
N10 Gm7:3x33xx,C7:x323xx,Fmaj7:1x22xx => none
N13 E9:x7677x/x2133x => none
N17 home Same home, other mood Hear A Dorian / Hear A major / Hear what changes
N18 C:xxx010,C:xxx553,G:xxx433,G:xx543x,C:xx201x => none
HV03 A5:577xxx/134xxx => none
BTS-MIAB C#m:x46654,C#sus2:x468xx => none
BTS-MIAB A:x02220,D:xx0232,E:022100,F#m:244222 => none
u13 C:0003,C:5433,C:5787,C:9787,C:12.12.12.10 => none
B09S Am,C,D:xx0232/000132,Fmaj7:xx3210/003210,E => Am C E
u11S C,F,G7,C7:0001,D7:2020 => C F G7
LX-FIFTHS Am:x02210/x02310,A:x02220/x01230 => none
LX-FIFTHS seam That interval everywhere Hear the perfect 4th / Hear them together / Hear the inversion / Hear every pair
FS01 atlas Every note Hear the pentatonic / Hear the Am chord / Hear the roots / Down to the G shape box / Up to the D shape box
FS02 seam Where string 2 shifts Walk up the neck / Hear the A chord / Hear the roots
FS02 roots Octaves Hear the roots
FS02 atlas Shapes up the neck Hear Am / Hear Am, note by note
FS03 home Same home, other mood Hear C minor / Hear C major / Hear what changes
FS04 atlas Octaves Hear the roots
FS04 atlas Every note Hear this box / Hear the Am chord / Hear the roots / Down to the G shape box / Up to the D shape box
FS04 atlas Every note Hear the pentatonic / Hear the Am chord / Hear the roots / Down to the G shape box / Up to the D shape box
guitar [
  [
    'Instrument',
    'Guitar/Seven-string guitar/Eight-string guitar/Bass/Ukulele/Banjo'
  ],
  [
    'Tuning',
    'Standard/Drop D/Half step down/D standard/Drop C/DADGAD/Open G/Open D/Open E/Open C/All fourths'
  ]
]
ukulele [
  [
    'Instrument',
    'Guitar/Seven-string guitar/Eight-string guitar/Bass/Ukulele/Banjo'
  ],
  [ 'Tuning', 'High G/Low G/Baritone/D tuning' ]
]
banjo [
  [
    'Instrument',
    'Guitar/Seven-string guitar/Eight-string guitar/Bass/Ukulele/Banjo'
  ],
  [ 'Tuning', 'Open G/Double C/Open D/G modal' ]
]
bass [
  [
    'Instrument',
    'Guitar/Seven-string guitar/Eight-string guitar/Bass/Ukulele/Banjo'
  ],
  [
    'Tuning',
    'Standard/Drop D/Half step down/D standard/B E A D G/E A D G C/B E A D G C'
  ]
]
```

</details>

<details>
<summary>Chord comparison and tapped notes</summary>

```sh
node <<'NODE'
const src=require('fs').readFileSync('dev/render/face/stage.js','utf8').split('\n')
;(async()=>{
const {kit,changes:turns,'view-chords':book}=await require('./dev/render/face/tools/engines.cjs').load('kit','changes','view-chords')
const partners=Function('book','turns','ascii','chordsOf',src.filter(l=>/^const (partners|symbolIn) =/.test(l)).join('\n')+'\nreturn partners')(book,turns,kit.ascii,kit.chordsOf)
for(const c of ['G','A','E','C']) {
 const major=kit.makeKey(c,'major')
 console.log(c,partners(c,major).map(o=>o.c.name).join(' '))
}
})()
NODE
```

```text
G G7 Gmaj7 Gm Gsus4 Bm Em C
A A7 Amaj7 Am Asus4 C♯m F♯m D
E E7 Emaj7 Em Esus4 G♯m C♯m A
C C7 Cmaj7 Cm Csus4 Em Am F
```

```sh
node <<'NODE'
const T=require('./content-text.json')
;(async()=>{
 const {model,menu,figures}=await require('./dev/render/face/tools/engines.cjs').load('model','menu','figures')
 for(const id of ['B06','B09','E05','u09','LX-FIFTHS']){
  const b=T.bodies[id].blocks.find(b=>b.t==='lens')
  const st=model.clean(figures.figure(b,T.examples).state)
  const a=model.touch(st,1,4)
  console.log(id,st.inst,menu.chosen(st).name,a,model.scene(model.clean({...st,...a})).plays.slice(0,2).map(p=>p.name))
 }
})()
NODE
```

```text
B06 guitar An interval from here { ref: { s: 1, f: 4 } } [ 'Hear the minor 3rd', 'Hear them together' ]
B09 guitar The same note elsewhere { ref: { s: 1, f: 4 } } [ 'Hear the same pitch', 'Hear the octaves' ]
E05 guitar The same note elsewhere { ref: { s: 1, f: 4 } } [ 'Hear the same pitch', 'Hear the octaves' ]
u09 guitar The same note elsewhere { ref: { s: 1, f: 4 } } [ 'Hear the same pitch', 'Hear the octaves' ]
LX-FIFTHS guitar That interval everywhere { ref: { s: 1, f: 4 } } [ 'Hear the perfect 4th', 'Hear them together' ]
```

</details>

<details>
<summary>Planted mismatch, quoted sources and missed-line check</summary>

Expected failure, exit 1. The input was in memory only.

```sh
node <<'NODE'
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8').split(/\r?\n/)
const plain=s=>s.replace(/<[^>]*>/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
 .replace(/\*\*|\*|__/g,'').replace(/\\"/g,'"').replaceAll('&amp;','&')
 .replaceAll('&nbsp;',' ').replaceAll('&lt;','<').replaceAll('&gt;','>')
const check=(raw,s,label)=>assert.ok(plain(raw).includes(s),label+' '+s)
check(read('dev/corpus/src/readings/B00.md')[38],'Press Launch to hear the target','B00.md:39')
NODE
```

```text
node:internal/assert/utils:77
    throw err;
    ^

AssertionError [ERR_ASSERTION]: B00.md:39 Press Launch to hear the target
    at check ([stdin]:6:35)
    at [stdin]:7:1
    at runScriptInThisContext (node:internal/vm:219:10)
    at node:internal/process/execution:451:12
    at [stdin]-wrapper:6:24
    at runScriptInContext (node:internal/process/execution:449:60)
    at evalFunction (node:internal/process/execution:283:30)
    at evalTypeScript (node:internal/process/execution:295:3)
    at node:internal/main/eval_stdin:51:5
    at Socket.<anonymous> (node:internal/process/execution:205:5) {
  generatedMessage: false,
  code: 'ERR_ASSERTION',
  actual: false,
  expected: true,
  operator: '==',
  diff: 'simple'
}

Node.js v24.22.3
```

```sh
node <<'NODE'
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8').split(/\r?\n/)
const plain=s=>s.replace(/<[^>]*>/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
 .replace(/\*\*|\*|__/g,'').replace(/\\"/g,'"').replaceAll('&amp;','&')
 .replaceAll('&nbsp;',' ').replaceAll('&lt;','<').replaceAll('&gt;','>')
const check=(raw,s,label)=>assert.ok(plain(raw).includes(s),label+' '+s)
const D='dev/corpus/src/readings/',T=require('./content-text.json')
const md=Object.fromEntries(fs.readdirSync(D).map(n=>[n,read(D+n)]))
const L=read('dev/content/layers/content136.json')
const seen=new Set(),lessons=new Set(),counts={},report=read('dev/project/handoffs/jobs/lesson-wording.md')
let group='', body=0, extra=0
for(const line of report){
 if(line.startsWith('| **')){group=line.split('|')[1].replaceAll('*','').trim();continue}
 if(!/^\| (?:[\w.-]+\.md |content(?:136|-text)\.json )/.test(line))continue
 const cells=line.split('|').slice(1,-1).map(x=>x.trim().replaceAll('&#124;','|'))
 assert.equal(cells.length,5,line)
 const [file,ln,s,y,z]=cells, n=Number(ln)
 assert.ok(n>0&&s&&['Yes','No'].includes(y)&&z&&z!==s,line)
 if(y==='No')assert.notEqual(z,'—')
 const tag=file+':'+ln, u=tag+' '+s
 assert.ok(!seen.has(u),u);seen.add(u)
 if(md[file]){
  check(md[file][n-1],s,tag)
  lessons.add(file.slice(0,-3));body++
 }else{
  const [f,id,idx,key]=file.split(' '),block=T.bodies[id].blocks[Number(idx)-1]
  assert.ok(block,tag);lessons.add(id);extra++
  function values(v){return !v||typeof v!=='object'?[]:Object.entries(v).flatMap(([k,t])=>k===key?[JSON.stringify(t)]:values(t))}
  check(values(block).join('\n'),s,tag)
  if(f==='content136.json')check(L[n-1],s,tag)
  else {assert.equal(f,'content-text.json');assert.equal(n,1)}
 }
 counts[group]=(counts[group]||0)+1
}
assert.equal(Object.keys(md).length,102)
assert.equal(Object.keys(T.bodies).length,139)
assert.deepEqual(Object.keys(T.bodies).filter(k=>!lessons.has(k)),['HV05'])
console.log('Rows checked',seen.size,'Markdown',body,'additional',extra)
console.log('By group',counts)
console.log('Lessons with rows',lessons.size,'of',Object.keys(T.bodies).length)

NODE
```

```text
Rows checked 1260 Markdown 1106 additional 154
By group {
  'Not sure': 63,
  'Removed names': 190,
  'Same name, different action or location': 104,
  'Still there': 618,
  'Captions and links': 44,
  'Stored link text': 87,
  'Not sure · additional lessons': 19,
  'Removed names · additional lessons': 20,
  'Same name, different action or location · additional lessons': 3,
  'Still there · additional lessons': 93,
  'Captions and links · additional lessons': 19
}
Lessons with rows 138 of 139
```

```sh
node <<'NODE'
const fs=require('fs'),D='dev/corpus/src/readings/',report=fs.readFileSync('dev/project/handoffs/jobs/lesson-wording.md','utf8')
const lines=new Set(report.split('\n').filter(x=>/^\| [\w.-]+\.md /.test(x)).map(x=>x.split(' | ').slice(0,2).join(':').slice(2)))
const pattern=/\b(?:Press|Choose|Tap|Switch|Open|Turn on|Change|Hit)\s+\*\*|(?:\*\*|<em>)(?:Play along|Jam|Open in Jam|Show the other home|Pulse|By ear|Hear it|Compare chords|Set up|Silence guitar)/i
let n=0
for(const f of fs.readdirSync(D))fs.readFileSync(D+f,'utf8').split(/\r?\n/).forEach((s,i)=>{
 if(!pattern.test(s))return
 n++
 if(!lines.has(f+':'+(i+1)))console.log(f,i+1,s.slice(0,105))
})
console.log(n,'matching source lines')
NODE
```

```text
B10.md 95 Keep bar one exactly as it is. In bar two, change **one thing**: a note, a length, or where the rest goes
E04.md 128 That kick is a **pulse**, a steady beat you can tap along to. A drum might play it, the band might only i
N12.md 102 Players call the scale with that one change **harmonic minor**, a grand name for one note moved one fret.
292 matching source lines
```

</details>

## What I did not check

I did not open a browser, listen to playback, use a microphone, test timing, or test each device, instrument and screen size. The Node checks establish text and code paths. They cannot establish what a player hears or sees on a particular device. I did not exercise deep links, saving or persistence end to end. I did not audit musical claims, rewrite the lessons, or choose new exercises for features that have gone away. There may be further indirect references without a recognisable label or action word.

Only this report was added.
