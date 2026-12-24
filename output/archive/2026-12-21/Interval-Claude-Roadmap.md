# Interval · An open roadmap for Claude
*21 December 2026 · Research for Owner’s personal Windows PC*

**What would make Owner pick up his guitar more often, stay with a difficult idea and enjoy the music he makes?** Claude has room to explore that question wherever it leads. Large local sound libraries are welcome. There is no distribution target.

**Research is open. Implementation needs Owner’s explicit approval.** The notes here describe the current app, past decisions and ideas worth questioning. Claude can challenge the priorities, find a better problem, combine ideas or recommend leaving something alone.

## Questions worth exploring

| Page | Where could Interval make a difference? |
| --- | --- |
| [3](#a-band-on-unfamiliar-ground) | What makes a band sound like it knows a new song? |
| [5](#answer-yield-and-remember) | When should a musician answer, wait or lead? |
| [6](#what-makes-a-sound-feel-real) | What makes an instrument feel alive under the hands? |
| [7](#carry-a-phrase-from-ear-to-song) | What helps an idea travel from ear to fretboard to song? |
| [8](#edit-while-the-band-plays) | What lets a player write without breaking the flow? |
| [9](#ten-musical-reference-points) | Which pieces are worth returning to, and why? |
| [10](#read-the-neck-at-a-glance) | What can a guitarist read in a single glance? |

These questions are starting points in any order. The most valuable discovery might be missing from this list.

[Page 13](#a-brief-for-claude) is the short brief. [Page 15](#explore-the-reference-material) opens the reference material. [Page 38](#what-would-change-for-owner) illustrates a proposal Owner could consider.

---

## What’s actually running
*Status · 21 December 2026 · Local development*

**The Windows shortcut** opens `C:\dev\Interval` on `integration/dec18`. The latest local build is `2026-12-21.club-answers`. It includes uncommitted changes over `147148f`. A fresh checkout of that commit alone will miss them.

### The active line

**M0 and M1.** The local checkpoint `6965fc4` preserves Warm guitars, fretboard continuity and Club pocket. Written parts, chord qualities, prepared replies and performed memory have regression coverage. These strengths are useful comparison points.

**Texas and learning.** The integrated `2026-12-21.texas-practice` build adds the Full band lesson, revised recall, Quick change, FS03–06 repairs and desk fixes.

**Club answers.** The shared band now spaces muted guitar and short piano on a funk grid. Organ swells clear space for the slow blues guitar. The team still hears a sampled quality in that exposed guitar. This is the latest reference.

### Work that needs a deliberate handoff

**Claude Ensemble** started from Fretboard continuity in `C:\dev\Interval-ensemble`. It already has players, a session, a transport, exports and comparison tools. Any comparison depends on which baseline it used. Its architecture is one possibility.

**OneDrive trial** has Jam Write at `jam-write-local` and the native clay studies. These are sources of ideas. Their older lessons, audio routes and generated bundles differ from the current app.

**Scope.** Owner’s PC is the sole destination. Earlier phone, web hosting and public distribution goals are retired from this plan. Keep the existing Windows launcher, local songs and rollback path.

---

## A band on unfamiliar ground
*Open question · M3 · Ensemble and Club answers*

**Owner heard weak instruments and weak style in funk and minor blues.** Is the problem in the playing, the writing, the recorded sounds, the mix or the choice of repertoire? The same symptom can have very different causes.

### What do working musicians do?

A rhythm section might recognize a style from note lengths alone. A player might hear it in the space around the snare. Studying a performance, a transcription or an arranger’s explanation could point somewhere the current code never anticipated.

- **Funk.** Owner chose a dry, syncopated sound. Muted guitar and short piano replies interlock. What makes beat four feel open?
- **Slow blues.** Owner likes a small club feel. How do the snare, organ swell and guitar share four broad beats in 12/8?
- **Shuffle.** Take D is his reference for touch. Does a pickup make the next guitarist release differently?

### An example already available

Club answers tried four bars alternating Em7 and A7, without a track ID, at 100 BPM in funk and 60 in 12/8. The separate parts and the whole mix offer clues. A different chart might expose something these four bars miss.

One way to test a promising explanation later would be to vary the pickup while holding the ending steady. What does another musician change? Would the difference survive a change of tempo or instruments?

---

## When a bar changes length
*Observed in the Ensemble experiment · M1 · Timing evidence*

I reproduced these in the experimental engine. They may reflect a shared assumption about time. The current Windows build has a separate Jam exporter.

### One bar, two lengths

The chart `| Gm7 | D7 |` at 60 BPM in 12/8 went through `toMidi` with two groupings. The file declares 960 ticks per quarter note and 12/8 in both cases.

| Input grouping | D7 begins | Bar length |
| --- | --- | --- |
| Implicit compound pulse | 3,840 ticks | 4 quarters |
| Explicit 3 + 3 + 3 + 3 | 5,760 ticks | 6 quarters |

**Expected.** Twelve eighths occupy six quarters. D7 belongs at tick 5,760. The player still feels four dotted beats. How should tempo and ticks relate so a reopened MIDI file, the live band and WAV agree?

### Two chart edits

- `| C Dm Em F | (2/4) % |` produced a final duration of minus one beat. With 3/4 it was zero. What did the musician intend a repeated bar to mean after a meter change?
- `| C | . . . . |` raised a TypeError. A player may expect a held chord. Either interpretation should leave the preceding chart playable.

**Related evidence.** Split bars, pickups, rests, count-ins and ties can reveal the same discrepancy. An event comparison based on sets can also miss a doubled attack or a missing release.

---

## Answer, yield and remember
*Open question · M2 to M5 · What feels like a conversation?*

**The hard part is knowing when a thought is finished.** The current Texas build already answers a call, protects a hold and varies a later reply. The next test is whether the player recognizes the connection.

### A call in Texas Shuffle

In FS02, use Short replies and Full band in A at 114 BPM. Play A on beat one, C on the last triplet of two and A on three. Leave four empty.

| What the player does | What to listen for |
| --- | --- |
| Releases before four | A reply over D7 keeps the rhythm. F♯ makes the change audible. |
| Holds A into D7 | The guitar leaves that space alone. |
| Interrupts the reply | Future notes vanish. Sounding notes release. The pulse continues. |
| Plays a new idea, then rests | The first rhythm returns in a new ending or another voice. |

### What makes the connection audible?

An early muted strum can close a space before the pitch is clear. A reply that never sounded should leave no trace in the band’s memory. What would a human partner take from a breath, a held note or a change in dynamics?

Earlier checks use eight loops at 84, 114 and 144 BPM. The longer M5 idea is a twenty-minute exchange, trading twos and fours, with either musician free to introduce a motif. Missed openings, interruptions and repeated answers are possible clues. Owner may notice something more revealing when the lead instrument changes.

---

## What makes a sound feel real?
*Open question · M3 · Private sound libraries on Owner’s PC*

**There is no project size limit for installed sound banks.** The 856 MB prepared pair covers Texas and Long V in all 12 keys. Multi-gigabyte libraries, longer recordings, independent takes and entirely different approaches to performance are all worth considering.

### Where might the ear notice a difference?

- **Guitar.** The exposed slow blues bend still sounds sampled to the Club team. Is it the attack, the pitch curve or the release? A real low B, upstrokes and palm pressure pose different problems.
- **Drums and bass.** What happens to a repeated hit at the same dynamic? Can a long cymbal tail, a slide or a late pickup change how the pulse feels?
- **Keys.** A piano’s sustain, pedal releases, an organ swell and electric piano attack each shape the space around the guitar.

### Freedom to rethink the sound path

The previous plan mixed prepared performances with individual gestures, preloaded attacks and streamed tails. Claude could find a better approach in instrument design, recording practice or another field. Responsiveness during a change matters more to Owner than how small the installation is.

A convincing comparison would help Owner hear the difference at a similar level and understand any costs in waiting time, memory or reliability. Keep the libraries private. Consider what each source permits for playback, conversion and sampling.

---

## Carry a phrase from ear to song
*Open question · M2 to M4 · Learning and recall*

**A note map loses the tune.** I passed two different lines through `IntervalScene.normalize`. Both C–C–B–C and C–C–C–B returned C and B. Four F♯s returned one F♯. That is useful for highlighting. It cannot carry a rhythm.

### What does the player need to remember?

A separate ordered phrase could preserve spelling, register, timing, rests, ties and tuning while the diagram shows the pitch set. A different approach might let the ear lead and reveal a single contact only when requested. What helps someone recall the phrase tomorrow?

### Two examples from Practice

**Quick change.** FS02 opens the pilot. Library → Practice still opens Major to minor. Hear the C across A7 and D7, find it, mute the rhythm, play a chorus, then try Long V without hints. Texas changes in bar two. Long V waits until bar five. Return to the same step and tempo.

**Transfer.** Make A–A♭–G audible over F–Fm–C. Let the player take that line. Repeat in G as E–E♭–D. A listener should hear the relationship with the diagram hidden.

Repeated pitches, a triplet pickup, a tie and a silent beat four expose what the representation loses. A better idea should still leave room for direct lookup, free play and practice without grading or input.

---

## Edit while the band plays
*Open question · M3 to M4 · Can editing feel like playing?*

**A trial already exists.** The OneDrive Jam Write trial separates the selected chord from the sounding one, marks ranges across sections, previews a resolution, compares alternatives and undoes a drum stroke in one action. Its shortened loops can bypass live replanning. The trial offers evidence about the problem. A different interaction may work better.

### Imagine this rehearsal

1. Start with an edited song. Keep the verse selected as playback enters the chorus. The beat count and sounding ink keep following the band. Stay remains the default.
2. Change F to Fm/C. Transpose from C to G and hear Cm/G. Compare the original and candidate, cancel an alternative, then undo a fill drawn over several cells.
3. Mark a cross-section loop. Ask to hear the next bar once. Re-enter during a reply, change tempo and leave the loop just as the final bar is queued.
4. Save a version, export MIDI and WAV, close, reopen and follow a legacy lesson link. The original song, independent pins, draft, position and return path must survive.

**What would break the flow?** The chart and exports could disagree, an edit could double a pickup or Stop could leave a late attack behind. A prepared fallback or a change to 3/4, 5/4, 6/8 or 7/8 might reveal the problem.

Would a guitarist want the neck and Hear next bar visible? Would the answer change when Jam sits beside a lesson? A keyboard, mouse and a hand occupied by a pick suggest different designs.

---

## Ten musical reference points
*Existing repertoire · M4 · Which ideas deserve more music?*

The catalogue has 96 arrangements. Ten are the musical benchmarks. Long V is a Texas companion. The original aim for each was a harmony study, a rhythm study, an exact loop, an evolving backing and a live exchange under one stable identity.

| Anchor | A moment worth hearing |
| --- | --- |
| Texas Shuffle | Let C become the seventh of D7. Vary the answer on the lift. |
| Dorian funk | Land C♯ over A7, then leave beat four open. |
| Slow minor blues | Bend toward F♯ as E♭7 falls to D7 in 12/8. |
| Classic rock | Hand the pickup to the bass in a new bridge. |
| Alternative rock | Strip out thirds. Earn the return of the loud chorus. |
| Soul ballad | Hold a top note as the bass connects inversions. |
| Neo-soul | Keep one common tone across the inner line. |
| Swing jazz | Follow the guide tones, then trade fours. |
| Progressive metal | Low B carries seven sixteenths over 4/4 into a shared C5. |
| Classic metal | Twin Gallop leaves either harmony playable by the guitarist. |

**Owner chose Low B first within the heavy pair.** Earlier plans reviewed pieces in pairs and kept Low Tide as a 6/8 comparison. What makes a hook, a return or an ending invite the player in? A new piece or an ordinary jam could answer that question better than these benchmarks.

---

## Read the neck at a glance
*Visual research · M6 · Light, legibility and movement*

**The first glazed clay study is a reference.** Owner likes its calm physical presence. He reopened the details of the design. Sound seems to shine through the piece, but the glow can wash out the letter. In the original brief, the sounding G measured only 1.3 to 1.5 against its background.

### What matters at playing distance?

**Today’s app.** Studio, restored Night outlines, home, chord root and colour all need to read quickly, even on a retrigger. One reported stress run had a 70 ms audio underrun and a repeat had none. Isolate the load before attributing a cause.

**The clay study.** Day and Night may call for different treatment of the sounding letter. Prior work aimed for 4.5 to 1 contrast and a shape cue for every role. Could typography, motion, a quieter surface or a different visual language work better?

### An eventual playing check

Test the selected direction at 3440 × 1440 on the RTX 4080 while streaming the largest local kit. Measure movement, input lag, dropped attacks, sustained audio and recovery beside today’s renderer. Avoid GPU timing during the clay renders. Retain the flat path, reduced motion and forced colours.

Opal’s unstable basis cache is disabled. The older DXR prototype contains empty kernels, so its timing cannot establish full rendering cost.

---

## A session at Owner’s desk
*Example scenario · Windows, MiniFuse and ultrawide display*

**Start from Interval.exe.** Use a disposable profile. Find Fm, hear the third fall, play the line, save an edit on a copy, export it and come back. Also try a quick lookup and a free Jam. Repeat with the network disconnected and the library already installed.

**Read it with a guitar in hand.** Check full screen at 3440 × 1440, a half-width window and Windows display scaling. Keep twelve bars, Now, Next and Stop readable with Improvise open. Test focus, keyboard shortcuts, mouse, larger text, mirrored neck and reduced motion.

**Learning.** The playing reviews for FS04–06 are still open. Existing material includes 75 examples without a live figure, 12 unplaced song suggestions, 33 redirects and four instrument families. Which connection would help someone get back to playing faster?

### Proposed PC targets

| Measure | Evidence to collect |
| --- | --- |
| First sound | ≤1.5 s cold, ≤250 ms warm. Change key or tempo within 1 s while the band continues. |
| Input | Measure guitar attack to detection and re-entry to withdrawal. Check channel, bleed, quiet notes and unplugging. |
| Stress | 30 minutes with the full bank and moving fretboard. Zero audible breaks. Aim for 60 Hz and reduce graphics first. |
| Recovery | Sleep and resume, reconnect the interface, stop a load, reopen a song and restore a version. |

---

## What needs Owner’s ear
*Review order · ADR-113 · One open decision at a time*

**Owner’s playing check.** Open Library → FS02 → Texas Shuffle → Improvise. Enable the MiniFuse or microphone only when you want replies. The lesson preselects Short replies and Full band. In a direct Jam, select Full band explicitly. Use 114 BPM or Quick change at 84.

Try the call on page 5. Did the reply arrive in time? Did it leave the held A alone? Was the idea recognizable later? Stop, switch input off and return without saving. Measure physical timing and bleed before adjusting latency.

### Blind listening is reserved for a decision

| Milestone | When an invitation is useful |
| --- | --- |
| M2 · Recognition | 8 pairs, up to 8 minutes. Require 6 matches and no repeated interruptions of held notes. |
| M3 · Sound | Only for a proposed default across the three styles. 6 pairs, up to 6 minutes. Require 5 clear preferences. |
| M5 · Conversation | Only after the 20-minute exchange. 6 pairs, up to 10 minutes. Require 5 clear preferences with no recurring lost handover. |

These are the plan’s proposed thresholds. Keep take D and existing defaults on ties or uncertainty. Skip a comparison that cannot change the decision. Label everyday examples. Match levels around −16 LUFS with peaks below −1 dBTP and verify the playback device.

**No blind session is due.** A listening preference informs the decision. Owner approves any proposed implementation separately.

---

## A brief for Claude
*From Owner · Explore freely and bring the decision back to me*

I want Interval to help me become a better guitarist and make me want to keep playing. It’s for my Windows PC alone. You have room to think big, including using very large sound libraries where they make a real difference.

### Follow your own judgment

What would you explore if you had never seen this roadmap? Look at how Interval works today, then follow the questions that seem most promising. Draw on musicians, research, recordings, instruments, other software or a field I haven’t thought of. Look for evidence that might change your mind.

You can disagree with the priorities, question the architecture, suggest a simpler approach or propose something entirely new. Treat the songs, tests and milestones as context. Feel free to set them aside when a better idea emerges. Tell me what you’d preserve, too.

### Bring me a recommendation

Help me picture the difference during an ordinary evening with my guitar. Show me what supports your idea, what’s uncertain and what I’d gain or give up. A musical example or a sketch is welcome if it helps me decide.

**Research and recommendations are authorized now. Wait for my explicit approval of a specific proposal before implementing it, including a prototype.** If I approve a trial, stay within that scope and bring the result back before integrating it. Keep my recordings, saves and libraries private.

---

## The existing milestones
*Project history · Useful context for independent research*

The project groups its work under M0–M6. They explain earlier choices. Claude can investigate any question or propose a different sequence. This map grants no implementation approval.

| Stage | Earlier goals and open questions |
| --- | --- |
| M0 · Baseline | Local checkpoint preserved. It provides a comparison alongside the current app. |
| M1 · Accuracy | Tests cover the current band. Page 4 records open questions about Ensemble. |
| M2 · Texas | The first lesson and routine are integrated. Recognition, timing and restraint still need real playing. |
| M3 · Range | Can three styles feel distinct while edits and replies stay responsive? |
| M4 · Repertoire | The earlier plan develops ten songs with a musical idea to carry away from each. |
| M5 · Conversation | Could a twenty-minute exchange still feel fresh? |
| M6 · Finish | Owner can open, play, edit, export and recover a full session on his PC, even offline. |

### Evidence behind this edition

**Checked here.** All 221 focused Node tests passed on local Club answers. The inventory covers 96 arrangements, 169 progressions, 209 rhythms and 163 readings. Page 4 reports separate probes of Claude’s experimental code.

**Reported by the integrator.** Texas passed 38 browser suites including four retries. Club passed its seven core suites. The older trust script still has failures. Hardware and listening remain open.

Source paths and repeatable checks are in the Markdown reference.

---

## Explore the reference material
*Reading guide · Pages 16–38 · Follow any thread*

**Use as much of this as helps.** The detail preserves what earlier work found and what Owner values. An unfamiliar song, a different method or a fresh question can be just as useful.

| Pages | Topics and examples |
| --- | --- |
| [16](#how-does-a-lesson-find-a-song) | How lessons locate music and what the four working references tell us. |
| [17–18](#where-can-a-song-begin) | Song form and the way musicians influence one another. |
| [19–20](#hear-the-quick-change) | Texas, Long V, Dorian funk and the 12/8 minor blues. |
| [21–22](#where-does-the-hook-go) | Rock and soul pairs, swing, and a quiet test in 6/8. |
| [23–24](#low-b-against-four) | Low B and Twin Gallop, with exact bars, hand movements and stops. |
| [25–26](#the-twelve-guitar-studies) | The twelve Fret Science studies and a 30-minute workout. |
| [27–28](#practice-on-your-own-terms) | Short and long routines, finding home and building harmony. |
| [29–31](#one-song-across-three-views) | Write, Studio, local sound, recovery and the five places on the PC. |
| [32–33](#other-paths-through-the-music) | Earlier repertoire ideas, working titles and the Library review. |
| [34–37](#the-chorus-worth-saving) | Eight speculative ideas. Claude is free to replace all of them. |
| [38](#what-would-change-for-owner) | How an observation might lead to an approval decision. |

**About the detail.** The exact notes, timings and exercises below make musical questions concrete. Existing decisions are identified where they matter. Suggested methods and targets are open to revision. Every proposed change still needs Owner’s approval.

---

## How does a lesson find a song?
*Current work · M1 and M2 · Score and Practice*

**Four of 460 sections have stable lesson references.** I checked all 96 arrangements. The four references resolved correctly in 12 keys at 84, 114 and 144 BPM, all 144 cases. This checks lesson target resolution in code. The other songs can still play in Jam.

| Arrangement | Existing links or a passage to explore |
| --- | --- |
| Texas Shuffle | `easy` and `lift` each cover 12 bars. |
| Long V | `opening` and `ride` each cover 12 bars. |
| Dorian funk | Pocket Vamp, especially bars 1–2, and Bridge Turn. |
| Slow minor blues | Two distinct choruses. The bend in bars 9–10 of the first is a natural point of interest. |

### Does every passage need an address?

Only a few exercises use these links. That might be appropriate. The more useful question is whether a player reaches the phrase they heard and returns to the same step without losing their song.

One option extends the existing arrangement ID and section reference with a span of bars. Another might follow a musical phrase through a rearrangement, even if the bars move. How should either handle a pickup, a change of key or a deleted bar?

A renamed section or two identical titles could reveal an unreliable match. The bass, attacks and final release can establish whether the lesson and Jam actually reach the same music. The count of unused sections alone is a poor reason to add hundreds of links.

---

## Where can a song begin?
*Composition study · M3 to M4 · Ensemble and the arranger*

**A scale, a mood, a groove, a two-beat riff, a fixed melody or a half-written song** could each be enough. Which would make the best invitation to play? Two pieces might sound unmistakably different even with identical instruments and levels.

### One possible journey from four bars

1. State a short theme and leave a recognizable breath. Repeat its rhythm over different chords. Decide which notes, rests, bass movement and accents must survive.
2. Give the next section a different shape. Let the bassist carry the theme underneath sustained guitar. Bring the drums down for a pickup instead of filling every transition.
3. Return to the opening. Give one part a new ending while another keeps the original figure. Write a clean stop and a separate return for continuous play.
4. Let Owner replace the guitar or edit one chord. Keep his written notes, the ending and any deliberate silence. Revoice only the musicians affected by the edit.

**Protect the score.** Retain all 28 chord qualities, spelling, inversions, optional tensions, explicit bass, durations, ties and articulations. A slash bass must survive a key change even when the bassist is muted.

**What makes it work?** A lead sheet, individual parts or the band with its lead absent might each reveal a different strength. A great eight-bar loop can still make a poor ending. A guitarist might value an inviting gap more than an elaborate form.

---

## Listen to four musicians
*A listening thought experiment · M3 and M5 · From backing to dialogue*

**Imagine a pickup into bar five with Listen off.** The bass enters a sixteenth earlier. The key, ending, seed, melody and mix stay fixed. Would the other three musicians sound different?

| Player | What should change, or stay still |
| --- | --- |
| Drums | Catch the pickup with a kick or deliberately leave it exposed. Keep the backbeat. Check ghost notes, foot changes and whether two hands can play the fill. |
| Bass | Choose a string and an approach that can reach the next root. Shape its release around the kick and the following downbeat. |
| Guitar | Clear the pickup with an earlier release or a muted stroke. Check the grip, pick direction and travel to the next string. |
| Keys | Leave the low register free. Hold a common tone, shorten the pedal or rest a hand. Let an inner voice arrive on the new chord. |

### What changes with Listen on?

Keep the same form. Compare a short call, a sustained bend and a quiet muted strum. The response may be an echo, a counterphrase, a later return or silence. Record the reason and what actually sounded.

Use the same opening twice. Change only the first rhythm on the third run. A later callback should now be different. A cancelled note must never become part of the band’s memory. Repeat with a melody instrument other than guitar.

---

## Hear the quick change
*Playing example · M2 · Texas Shuffle and Long V · FS02 and FS07*

**Match the key and tempo first.** Texas starts in A at 114 BPM. Long V opens in E at 96. Move both to A at 114 or slow both to 84. Now only two harmonic decisions separate the choruses.

| Bars | Texas Shuffle | Long V in A |
| --- | --- | --- |
| 1–4 | A7 · **D7** · A7 · A7 | A7 · **A7** · A7 · A7 |
| 5–8 | D7 · D7 · A7 · A7 | D7 · D7 · A7 · A7 |
| 9–12 | E7 · **D7** · A7 · E7 | E7 · **E7** · A7 · E7 |

**Hear the difference.** In bar two, keep the same C and listen for D in the bass. At bar ten, sing the bass motion E–D in Texas. In Long V keep E. Play both with the chart hidden.

### A ten-minute practice pass

**Ear · 2 min.** Sing C across the first change. Compare C♯ on A7. In bar two of Long V the rub lasts longer.

**Neck · 2 min.** Find A and C in the Rectangle, then C in another position. Play C♯ and G on A7, then F♯ and C on D7.

**Time · 2 min.** Mute the strings. Tap the A–C–A rhythm on page 5. Leave beat four clear.

**Music · 3 min.** Play a chorus with Listen off. Carry the opening up an octave for the lift. Hear bars 9–10 before looking.

**Transfer · 1 min.** Open Long V without hints. Can you hear the first IV and the extra bar of V? Resume the same step after Back. Try the live exchange separately.

---

## Two very different gaps
*Playing examples · M3 · Two possible lesson connections*

### Dorian funk · E Dorian at 106 · FS03

**Pocket Vamp** alternates Em7 and A7 for eight bars. Play B–D–B over Em7 and listen across A7. A reply can land on C♯. It gives E Dorian its natural sixth and A7 its third.

Solo the comping hand. Hear G stay while B–D moves to C♯–E. Restore the bass roots, dry sixteenths, short electric piano and muted upstrokes. A player should have room on beat four. Move into the four-bar Bridge Turn. Test the same call against the busier harmony.

| Pocket Vamp | Bar 1 · Em7 | Bar 2 · A7 |
| --- | --- | --- |
| Bass | E | A |
| Guitar | G · B · D | G · C♯ · E |
| Call and reply | B–D–B | B–D–C♯, then rest |

### Slow minor blues · G minor at 58 · FS04 and FS11

Count four broad pulses in 12/8. Gm7 gives way to Cm7 in bar two. At bars 9–10 play D–C–F over E♭7, then leave space for a bend to F♯ over D7. The flat seventh of G minor has moved up to the third of D7.

Release the E♭7 arpeggio before D7. Keep the organ out of the turnaround. Hear the second twelve bars open up with ride cymbal and more guitar. Give the reply its own gain so a hard bend can roughen the tone without driving the whole mix.

**Check both.** Jam → Change → the song, first alone and then with Short replies and Full band. Sustain the final note once. Does the answer yield? Try the same feel on an unrelated chart.

---

## Where does the hook go?
*Arrangement sketches · M4 · Two pairs from the repertoire*

### Rock · Put the hook in another instrument

**Classic rock · A Mixolydian at 118 · FS08.** The existing 24 bars give eight each to Riff Verse, Arena Chorus and Guitar Solo. Write a pentatonic pickup into A–G–D–A. Hand it to the bassist for a new bridge in a copy. Bring the guitar back on the last push. Can you still sing the pickup with the lead muted?

**Alternative rock · E minor at 110 · FS02 and FS08.** Preserve the 102-bar song. Compare the four opening bars with the quiet verse, then the lift into the eight-bar chorus. Answer E5–G5–D5–A5 without inserting thirds. Let open strings, a wider register and the ride earn the change in weight. Compare verse and chorus at matched levels.

### Soul · Hold still while the harmony moves

**Soul ballad · G at 64 in 6/8 · FS05 and FS09.** Try G–Bm7–C–D from Deep Verse. Sing E against G. Keep an upper note while the bass connects inversions. Harmonize the melody again for Bridge Cry. Can a guitarist play the two voices together?

**Neo-soul · E♭ at 86 · FS06.** Begin with A♭maj7–Gm7–Fm7–E♭maj7. Keep G across the first change. Give a chromatic inner line a higher answer. Let the bass sit out one arrival. Restore it in Pocket Bridge. Check the voicings with the sustain pedal up.

| First pass | Find these bars | Next variation |
| --- | --- | --- |
| Classic rock | 1–8 · Riff Verse | Move the pickup to bass. |
| Alternative | 25–32 · Loud chorus | Drop back to the muted hand. |
| Soul in 6/8 | 9–16 · Bridge Cry | Keep the sung line. Change bass. |
| Neo-soul | 9–12 · Pocket Bridge | Swap the register of the reply. |

---

## Swing and a quiet control
*Listening examples · M3 and M4 · Cadence, breath and return*

### Swing jazz · 132 BPM · FS06 and FS11

In B♭, play Cm7–F7–B♭maj7. Hold E♭ through the first two chords, then let it fall to D. Move B♭ to A on F7. Can the player sing both lines with the piano muted? Hear D7 lead into Gm7 later in the A section. Trade fours through the bridge and bring the opening back with a different ending.

**Check the arranger separately.** Give it eight bars in F at 120 with no track ID. Grow that into 32 bars. Keep the first phrase the same on the repeat.

| Test chart | Play in F |
| --- | --- |
| First four | Gm9 · C13 · Fmaj9 · D7 |
| Next four | Gm9 · C13 · Fmaj9 · F6 |
| Change one fact | Replace D7 with Dm7. Follow F♯ toward G, then hear F natural in the alternative. Keep B♭ resolving to A available to the player. |

### Low Tide · D at 48 in 6/8

Keep this separate from the ten anchors. Each of Opening, Drift, Swell and Return lasts eight bars. Listen to the bass in the slash chords and the suspended dominant releasing into home.

**Can a quieter return recall the opening with fewer attacks?** Loop across the join. Listen for a cut tail, a retriggered held tone or a lost subdivision. Compare playback, preview and both exports with the same phrasing.

---

## Low B against four
*Owner’s first heavy passage · B Phrygian at 120 · FS12*

**This variation fits bars 12–19 of the 85-bar song.** Times exclude the count-in. Start at 0:22. The seven-step cell `x.xx...` travels across 4/4. Accent the first stroke, ghost the second and cut the third short. Keep the snare on three and the ride on quarters.

### Seven bars of moving accents

Each row below gives the sixteenth positions where a group begins, counting from one. Sixteen groups fill 112 steps. Let the pattern cross bar lines, including the middle of the phrase.

| Song bar | Chord | Group starts |
| --- | --- | --- |
| 12 | B5 | 1 · 8 · 15 |
| 13 | B5 | 6 · 13 |
| 14 | C5 | 4 · 11 |
| 15 | B5 | 2 · 9 · 16 |
| 16 | B5 | 7 · 14 |
| 17 | G5 | 5 · 12 |
| 18 | A5 | 3 · 10 |

**Bar 19 · 0:36.** Hit C5 together. Guitars ring nearly a beat and a half, bass nearly two. Keep soft ride time. If a call in bars 17–18 leaves room, the darker guitar answers on two and three, sliding to G. Leave four open. Wide chorus lands on Gmaj7 at 0:38. Keep D natural in this riff. Compare D♯ in a separate study.

---

## Make two guitars possible
*Current work · M3 instruments and M4 heavy pair · FS10 and FS12*

**Low B was Owner’s first choice.** Play B–D–B and leave the opening clear. After a completed G–A–G reply, insert another idea in Wide chorus. Can A–G–A bring back the rhythm 24 bars later? Hold a note through the opening and the answer should disappear.

### Twin Gallop · E minor at 154

Open Hear it on bars 17–24. Play E5–D5–C5–D5, then G5–D5–B5–E5. The second melody enters a beat late. Hear the thirds open to sixths. Separate the bend from D to E over G5 from D♯ resolving to E over the last two chords.

| Bars | Written chords | Listen for |
| --- | --- | --- |
| 17–20 | E5 · D5 · C5 · D5 | First melody, then its partner |
| 21–22 | G5 · D5 | D bends to E and releases |
| 23–24 | B5 · E5 | D♯ resolves up to E |

- **Rhythm only.** Check the low pedal, alternate feet, picked bass and the shift to B. Contrast the gallop with its reverse.
- **Play upper or Play lower.** Remove one part completely. Trace the two guitarists’ strings, frets, pick direction, releases and independent takes.
- **Full band and Improvise.** Put both lines back. Hand the space to Partner. Check its 3 dB lift and the rhythm guitar’s 2 dB dip. Re-entry should never stack the gains.

**The earlier stress check proposed** eight loops of Low B at 86, 120 and 164, then Twin Gallop at 124, 154 and 182. Sweep all keys and role mutes. Listen to the exposed stop in mono. Keep the room tail and the kick distinct from the bass. Keep detector test tones out of the mix.

---

## The twelve guitar studies
*Current work · Library → Practice · Six readings live, six planned*

**The current review order is FS04, FS05, FS06, then FS11.** Owner wants to try each of the first three on an instrument. The six-stage Guides path and direct lookup offer different ways in.

| Live | The musical action to protect |
| --- | --- |
| FS01 | Mix short tasks. Return to one later with a hint removed. Let the player ask for it back. |
| FS02 | Move between Rectangle and Stack. Check the shift across the B string and try Texas in a second position. |
| FS03 | Keep a drone on A. Change F to F♯. Hear Dorian emerge before revealing the name. |
| FS04 | Start at a pentatonic landmark. Play a one-fret neighbour and return. Check all five rings against sound. |
| FS05 | Find seven triads in five frets. Start on strings 3–2–1. Compare notes that can ring together with a line played in succession. |
| FS06 | Change one fret, name the new quality and comp with root, third and seventh. Check which strings must stay silent. |

**Planned · FS11.** Match a note. Find home, fifth and octave. Add thirds, degrees, neighbours and finally modal colour. Hear, sing or imagine, find and reveal. Allow unlimited time between turns.

**As the songs mature.** FS07 compares a position with Gear Shift. FS08 writes a borrowed chord into a song. FS09 pairs double stops with pedals. FS10 crosses strings in threes. FS12 alters one note at a time in harmonic minor, melodic minor and Phrygian dominant.

---

## One loop for half an hour
*An example of a longer Practice routine · Flexible timing*

**Stay with four bars.** Load `sensitive` in C and play Am–F–C–G. Each change of task should leave the bass, pulse, key and return point intact. The times below are suggestions. Nothing interrupts a good take.

| Minutes | What to do with the loop |
| --- | --- |
| 0–3 | Turn the chart away. Sing the bass notes. Try ending on Am and on C. Which one feels settled? |
| 3–7 | Sing C–C–C–B. Keep C on the same string for the first three bars. Hear its role change under your finger. |
| 7–11 | Find the nearest three-note shapes with that line on top. Let common tones ring. Change the string group once. |
| 11–15 | Mute the grips. Anticipate each change on the last eighth of the bar. Add the chords without moving the accent. |
| 15–19 | Play just the thirds, C–A–E–B. Compare the line with the held C. Ask the band to leave that part open. |
| 19–23 | Write a two-bar answer using the rhythm you just played. Change only the last note in a copy. |
| 23–27 | Move to G. Play Em–C–G–D. Hear G–G–G–F♯ above the chords, then the thirds G–E–B–F♯. |
| 27–30 | Close the chart. Start in the middle, recover at the next change and play a deliberate ending. |

**What transfers?** Could Owner still find both lines after a key change, reopen at the same step or skip the remaining prompts and finish the song by ear?

---

## Practice on your own terms
*Practice sketches · Four ways to spend an evening with an instrument*

**Five minutes · Am to F.** On G–C–E–A ukulele, hear E rise to F. Find the one moving finger. Alternate one bar each at 64 and add a softer beat three. Sing the move under a melody. Honor high or low G and use baritone shapes where needed.

**Ten minutes · Major to minor.** At 76 in C, compare F with Fm. Sing A–A♭–G over the turn back to C. Try silence before G. Give the player the top line. Compare both endings on a copy of C–G–Am–F, the proposed Clear Morning.

**Twenty minutes · ii–V–I.** At 106, hold F across Dm7–G7 and release it to E on Cmaj7. Play C–B–B underneath. Trade two bars at a time. In F, find B♭–B♭–A. Use Small Hours and Common Ground when available.

**Forty minutes · Direct the band.** Hear B–B♭–A over Gmaj7–Gm6–D/F♯. Compare clipped funk upbeats with a sustained neo-soul chord. Leave two bars empty. Extend a solo, cue the return and compare two endings. Use Crossing in Crosswalk for the inner line until Two Stops West is available.

### Keep it voluntary

The earlier plan proposed a choice of full, shorter and open sessions. A player could preview, swap, undo or repeat a step, keeping the chosen strings, key and rhythm. Would a simpler route do more? Owner values the six existing presets and voluntary listening, with no scores, streaks or deadlines.

---

## What does that note mean?
*Teaching examples · M3 to M4 · Reference, fretboard and ear*

### Hold one note while the chords move

Keep B in the key of G. Its scale degree stays 3. Against each new bass, hear another interval. Show whether the band plays B or the player is adding it.

| Chord | G | Am | Bm | C | D | Em | F♯dim |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Degree in G | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Above root | 3 | 9 | 1 | 7 | 13 | 5 | 11 |
| In the triad | Yes | No | Yes | No | No | Yes | No |

Play C–D–E–G–A over a ii–V–I in C. Add B and F separately on G7. Hear the third and seventh complete the sound. Resolve F to E. Compare B held on Cmaj7 with B rising to C.

### Same beginning, three homes

Start Am7–D7. Keep the groove, F♯ and voicings identical. Return to Am7 over A for Dorian. Settle on G for ii–V–I. Continue to G7–C and hear D7 as the dominant of G. This comparison could clarify N17. Let an unfinished phrase stay ambiguous.

### Build it, then play it

Raise G to G♯ in A minor. Hear C become augmented, Em become E and the new G♯ triad become diminished. Sing C–F–G♯–A over Am–Dm–E–Am. Find the leading tone on another string. Then try A or Am before Dm. Let the player reverse the change and hear the original immediately.

---

## One song across three views
*Existing Jam Write trial · Open questions for Windows*

**Play keeps time.** Start an edited verse and leave it selected. When the chorus begins, Now and Next follow the band. Move through Chords, Section, Band and Drums without losing the selection. Fold the controls away and play a chorus.

**Write protects the idea.** The trial explores these moments. What could a musician do with fewer interruptions, fewer controls or a completely different editing model?

| Move | What the player is trying to do |
| --- | --- |
| Select | Hear the changed chord and stay on it. Try optional Auto-advance. Keyboard and mouse land on the same chord. |
| Mark a passage | Span two sections. Include a pickup and a split bar. Keep independent pins and distinguish the loop from the selection. |
| Edit a gesture | Draw a kick or fill across several cells. Undo once. Restore the exact original timing and velocities. |
| Hear the join | Play the following bar once. Change the loop while a reply is queued. Release old voices and return on time. |
| Compare | Try Fm/C, hear the alternate resolution, cancel, then keep a version. Reopen and recover both arrangements. |

**Studio shares the clock.** Solo each part, adjust its rig and release it back into the same bar. Compare the live passage with the WAV and MIDI exports. Preserve the loop, selected chord, recent mix and source lesson. Check a draft from before the change. Keep the old version recoverable if a write fails.

---

## Hear the library you chose
*Example investigation · M3 and M6 · Windows audio and Studio*

**Identify the player on each pass.** The prepared route serves the stock two-chorus major shuffles at 84–144 BPM in 4/4. An edit, custom fill, rest or section mute can change the route. Prove what was heard before comparing two banks.

### How might we trace a note?

1. Log the instrument, articulation, sample and attack time for a quiet chord, a hard bend, a muted pick and a ringing low B. Expose the isolated tail as well as the mixed note.
2. Compare dry instrument, amp, cabinet and Shared room in sequence. Keep the input level of one replying guitar independent. Match loudness after each change. Fold to mono and check the centre of the bass.
3. Switch a large instrument during the sustain. Keep the old voice alive, prepare the new attack and report any fallback. Retry with the library drive missing, then Stop while the drive returns.
4. Measure first sound, peak working memory, disk reads and worst audio gap. Test at the actual buffer size. Repeat while moving the fretboard and opening Studio.

**Separate permissions.** Listen can guide a reply without storing audio. An independent take needs an explicit arm, a visible recording state, Stop and Discard. Keep band-only export available. Test with generated signals and disposable files. Live MIDI input and the external guitar host stay retired. Preserve band rigs, independent takes and WAV and MIDI file export.

---

## The everyday Windows session
*Example scenarios · M0 and M6 · Recovery across five places*

**Home.** Resume a saved Jam with its key, tempo, version and position. Sleep the PC and reconnect the MiniFuse. A denied input must leave the song playable. Reopening should be silent until Owner starts the music.

**Library.** Look up Fm. Open a Dorian example and a legacy Jam link. Return to the exact sentence or bar. The original draft should sound unchanged. Keep Reference direct, Practice optional and the main Play action easy to find.

**Tools.** Check Compare chords, Mode ruler and Circle of Fifths. Carry back only an explicit edit. Preserve spelling, redirected readings, favourite tools and the difference between a diagram and a played grip.

**Fretboard.** On standard guitar, check A–A♭–G on string three at frets 2–1–0. Stop before C and look for a lingering hint. Repeat with capo, high-G ukulele, five-string bass and the banjo’s short fifth. Resolve actual pitches before drawing. Leave unreachable contacts empty.

**Jam.** Keep twelve bars legible with Improvise open, Now and Next visible and a 52 px Stop target. In a snapped window, preserve access to all strings, selection and transport. Inspect Day, Night, larger text, keyboard focus, reduced motion and forced colours.

**Finish offline.** Save a version in a disposable profile, interrupt the next save and restart from the Windows shortcut. Recover the last complete version and its source. Verify that neither a late sample nor a returned device starts playback.

---

## Other paths through the music
*Earlier repertoire ideas · Alternative sources of inspiration*

**Keep the music, verify the title.** The earlier teaching collection contains useful scores. Long Shadows and Crosswalk are present in the current arrangement list. The other titles here describe proposals. Open the underlying changes when a named piece is unavailable.

### Five loops, two jams, three studies

- **Clear Morning and Second Window.** Compare C–G–Am–F at 92 with Am–F–C–G at 78. Match the tempo for a second pass. With drums silent, can you tell where home is?
- **Closing Shift, Small Hours and Long Shadows.** Contrast an A minor shuffle, the ii–V–I on page 27 and four bars of Em–Em–Am–Am at 68. Give each its own bass pickup and rest.
- **Side Street and Common Ground.** Let one rhythm migrate through an E minor vamp. Then trade over two passes of the C cadence.
- **Three studies.** Major to minor, the two guide tones on page 27 and the funk versus neo-soul reading of Crosswalk. Use the same voicings when comparing the grooves.

### Three full songs to revisit

**The Last Ferry** gives 48 bars of A minor blues a sung refrain. **Two Stops West** takes a clipped pickup through 56 bars in D with a lighter bridge. **Fault Lines** moves a low E from 7/8 grouped 3+2+2 into 4/4 across 52 bars. In Low B the pulse stays in 4/4. Here the meter itself changes.

---

## Make the Library play better
*Current work · Corpus, lookup and instrument coverage*

**Start with the reader’s question.** Someone looking up Fm should be able to hear the third change, see which finger moves, try the change in a song and come back to that paragraph. Keep a direct lookup short. Let a longer lesson explain what the ear just heard.

### Review the material already here

| Current inventory | Possible lines of inquiry |
| --- | --- |
| 163 live readings | Preserve the six guided stages, retained lessons, P4–P7 labs and Visual theory. Check whether each tool opens on the example it promises. |
| 213 examples | 138 distinct examples appear in figure blocks. Trace the remaining 75 through other tools before deciding to use, revise or retire any. |
| 45 song suggestions | 33 already point to live readings. Check the other 12 for a useful skill, passage and destination. Keep old links and redirects working. |
| 320 terms and 134 facts | Start with words used in the three first styles. Check spelling, chord formulas, audible examples and instrument-specific explanations. |

**For example,** the N17 comparison on page 28 might mean different things in Reference, Practice and a saved Jam. Would the passage still make sense through an old bookmark or on another instrument?

The current plan preserves 147 licks and parks bulk additions, the extra ukulele collection and Behind the Song. A strong case for a different priority is welcome.

---

## The chorus worth saving
*Speculative ideas · Memory and arranging · Open to alternatives*

### Could a good performance survive the next pass?

Sometimes a great chorus disappears as soon as the band plays it again. What would Owner want back? It might be the exact sound. It might be a drummer’s perfectly timed hesitation that belongs in the next version of the song.

One idea is to remember what the band actually played, including timing, releases, mutes and the moment a reply stopped. A saved performance could reference local instruments. A rendered excerpt would trade editability for a more dependable sound. There may be a better option than either.

A useful answer would respect privacy. Owner could choose to keep the band alone without storing microphone audio, detected player notes or take files. A missing bank raises an interesting question about what “the same take” means.

### What if only the bassist had played differently?

Imagine hearing that chorus again with an earlier bass entrance. Everything else stays still. Then the drummer catches the change, and the guitarist lets go a little earlier.

Which version leaves more room? Is the useful thing a way to preserve one unusually good part, a way to change its neighbours or simply a way to hear why that bar worked?

The same question may help Claude separate better musicianship from a better sample library. It might also suggest an idea far simpler than a new editor.

---

## What could a larger bank buy?
*Speculative ideas · Private libraries and performance*

### Where does the illusion fail?

An expensive guitar library can still sound artificial on a particular gesture. Which moments would expose the difference on Owner’s PC? The slow blues release is one possibility. Repeated sixteenths, a quiet entrance after silence, a slide and a low B under different palm pressures offer others.

A useful clue might be a sample repeating, a tone jumping between layers, a transition arriving late or a room tail disappearing. Is the flaw in the recorded material, the articulation chosen by the player model or the way it is mixed?

An isolated sound might be beautiful and disappear in the band. The reverse can happen, too. It would be valuable to know where spending more disk space genuinely improves the experience.

### Can a deep library anticipate a change?

Suppose Owner is choosing between F and Fm before returning to C. Could the instrument prepare either arrival, share the unchanged sounds and let the old chord finish naturally? Would an entirely different playback engine make prediction unnecessary?

The practical question is how it feels when Owner changes his mind near the downbeat. The alternatives have different costs in RAM, loading time and risk of a doubled attack. Existing tools, authorized library players and new approaches are all open to research. A private library can stay on this PC.

---

## Can a riff start a song?
*Speculative ideas · Composition and musical judgment*

### What makes a riff recognizably mine?

Imagine B–D–B followed by a rest. A dry E Dorian groove and a slow minor blues might both grow from that idea. What would carry the family resemblance across a change in tempo, key or meter? The accent, the contour or the breath after the phrase?

If the original riff disappeared, could Owner still hear it in the bass or a drum fill? A thoughtful answer might come from studying how a songwriter develops material or how a small band rehearses. It could start with a written melody, a tapped accent pattern or a different kind of invitation.

Even without a reliable pitch, a muted stroke can tell the band something useful about timing and energy.

### How far should a band follow?

One guitarist plays consistently behind the beat. Another just arrived late once. What could a sensitive accompanist infer, and when would it leave the pulse alone?

The bass and kit might hold time while the comping hand eases back. Or the impression of flexibility might come from note length and emphasis alone. A bend or a silent bar could help distinguish the explanations.

The real MiniFuse delay is still unmeasured. Any claim about the player’s timing has to take that uncertainty seriously. The question is whether Owner feels more connected to the band without losing his place.

---

## Learning inside a Jam
*Speculative ideas · Discovery and recovery at the desk*

### Why did that note sound so good?

In a funk vamp, the answering guitar lands on C♯ over A7. Owner might want to hear that instant again. Would it help to isolate the pickup, bass and landing? To hear a C natural in the same place? To find C♯ under his hand before seeing a name?

C♯ is both the third of A7 and the sixth of E. A different note offered for comparison should be distinguishable from what the band played. A guitarist may need only a replay, or might enjoy a deeper explanation.

If the idea really transfers, Owner might recognize the sound when the key changes. What would make that possible without interrupting the Jam?

### How do I get back in?

A difficult transition keeps going by before the picking hand can reach the mouse. Imagine marking the passage with one key, hearing two bars of lead-in and trying the change again from a different landmark.

Maybe the guide disappears for a bar and the band welcomes the player back at the downbeat. Maybe an existing keyboard shortcut or a keyboard-style footswitch would solve the whole problem.

The useful experience is recovering mid-song, with a clean pickup, the original arrangement intact and no pressure to repeat or record. A good answer could be a practice technique that needs no new software.

---

## What would change for Owner?
*An example of a proposal · No fixed format or required result*

**Imagine the band has just answered a slow blues phrase.** The bend reaches the right pitch at the right time. Owner still hears a sample. Would a larger guitar library help?

### Follow the uncertainty

The Club team heard an artificial quality in the slow guitar. That observation leaves several explanations open. A real guitarist might ease off the bend before releasing the string. A library might lack the transition. An organ swell might hide the attack that makes the hand sound human.

A useful finding could come from studying a player’s technique, tracing the current sound path, listening to existing examples or noticing something nobody has asked about yet. A better question might emerge along the way.

### One possible recommendation

“I’d investigate the release before changing the whole bank. If the same thing happens with several instruments, the phrasing may matter more than the source. The current evidence doesn’t settle it.

“Would you approve an isolated comparison of the same phrase with a different release and a different guitar source? You’d hear which change matters on its own. Your installed sounds and defaults would stay as they are.”

**That is one example.** Claude can recommend a different direction, more research or no change. Owner decides whether to proceed. Approval covers the specific work agreed. A trial does not authorize integration, purchasing or publication.

---

## Engineering reference for Claude

### Permission and scope · 21 December

**Owner has invited independent research and recommendations. Implementation waits for his explicit approval of the proposed scope.** This appendix records evidence, source locations and potential ways to evaluate an idea. The examples, code snippets, test commands, past plans and lane requests below grant no permission to implement changes. An approved experiment stays separate from adoption. Existing project rules apply to any later authorized work.

Claude is free to read the current code and literature, investigate public examples, analyze existing evidence, sketch alternatives and pursue findings outside these topics. Questions worth following may arise in performance, teaching, visual design, accessibility, instrument building or somewhere unexpected. Use the sources that best distinguish competing explanations. Where an external claim matters, link the evidence and explain how well it applies to Owner’s setup. Uncertainty and a recommendation to leave things alone can be useful conclusions.

### The PC decision

Interval is now a personal PC application only. This takes priority over the older multi-platform delivery targets and bank-size concerns in the planning documents. The best result is the one Owner wants to keep playing on his own Windows machine. Preserve his existing launcher, workflow and library. Leave earlier platform implementations untouched unless a PC improvement needs a specific shared change.

### Where the evidence lives

Use paths below relative to `C:\dev\Interval`. The OneDrive trial refers to `%USERPROFILE%\OneDrive\Desktop\Interval`. Keep that checkout for reference when integrating. This is the 21 December handoff. For any approved implementation, first run `node dev/tools/handoff.mjs`, read current requests, check `git status -sb` and `git worktree list` and log your own scope in `dev/project/handoffs/team/`. Use the active `AGENTS.md`, `CLAUDE.md` and `dev/project/{ROADMAP,DECISIONS,LANES,STATE,HANDOFF}.md`. Check `dev/project/direction/NAMES.md` and `dev/project/PLAYING-CHECK.md`. ADR-112 to ADR-114 supersede older listening and live-input instructions.

| Area | Source leads | Existing constraints and open questions |
| --- | --- | --- |
| Claude’s existing experiment | `C:\dev\Interval-ensemble`, `claude/ensemble-dec21`. Read `dev/src/ensemble/{chart,theory,midi,transport,session,partner,agree,ensemble}.mjs`, `dev/ensemble/{parity,proof/versus}.mjs` and `dev/ensemble/player/`. Earlier prompts document the original experiment. | Keep the current engine runnable. Preserve a frozen test set, keep later evaluation material separate and disclose the baseline used for every result. Do not restart the experiment or use the other experimental music folders as production engines. |
| Integrated score and band | `dev/src/page/band/03-arranger.js` through `06-public-api.js`, `dev/src/band/band-v2-entry.js`, `dev/src/band/v2/{retarget,voicing-solver,blues-reply,mir-bus,live-adapt}.mjs` and `listen-worklet.js` | Check which path actually sounds for each mode. Keep all 28 qualities, inversions, slash bass, extensions, intentional silence, written parts, custom beats and stable IDs. An explicit edit wins over a generated part. Never count a forecast as something played. |
| Sound | `dev/src/band/desktop-shuffle.mjs`, `dev/src/audio/band-engine.js`, `dev/src/synth/ivsynth.js`, `dev/sound-lab/stage1a/manifests/README.md`, `dev/project/handoffs/{stage1a-blues-scorecard,stage2a-feasibility}.md` | D retains the preferred guitar and bass with revised drums. Leave the two prepared songs in place. Use the full local library. Prewarm the playing set and cache likely changes. Separate input, monitoring and recording, all voluntary. Keep band rigs, WAV and MIDI files, and independent takes. Live MIDI input and the external REAPER host are retired. |
| Practice and learning | `dev/src/library/{lib2,practice-session}.js`, `readtools.js`, `dev/src/page/module/{01-core-dom-theory,07-library-stand-practice,08-jam-boot}.js` and `dev/corpus/src/readings/FS02.md` | `#/library/practice` is Practice. `#/practice` is Tools. Retain `iv-routines-session` and legacy `lib=` links. Use `lessonTrack`, `previewTrackSection` and `soundingMarks`. A current section preview does not guarantee exact bar playback. Name the full span if a shorter loop cannot be scheduled faithfully. |
| Jam Write | OneDrive checkout `dev/design/arrange/{Implementation,Native}.md`, `dev/tests/jam_write.mjs`, `08-jam-boot.js` and `04-catalogue-templates.js` | Compare the OneDrive `markedPass` path with the current transport. The trial covers selection, passages, gestures, transitions and alternatives on one timeline. Verify the selected and playing bars, Auto-advance, Beat and Fill, Compare, Studio and all six strings in a snapped window. |
| Fretboard | `dev/src/folio/opal/{trace,scene}.js`, `dev/design/{MARKERS,INK_CANON}.md` and the OneDrive-only `dev/project/handoffs/fretboard-clay-prompt.md` | Keep the original `dev/render/native/reference/first/` intact. The study belongs in `clay/`. The current lapis square, vermilion diamond and jade hexagon convey home, chord root and colour. Design alternatives remain provisional pending Owner’s choice. Do not replace the live renderer in this trial. |

### Open questions about sound on this PC

**Where is sound produced?** A useful trace runs from `dev/tools/desktop/IntervalLauncher.cs` through the local app to `desktop-shuffle.mjs`, the arranger, sampler, audio worklet and selected output. Preserve the local origin and saved library. Keep the existing engine as a switchable reference. A desktop target opens up native processing. A real bottleneck would make a much better case for a new host than an architectural preference.

**Which moments benefit from disk space?** Complete stems, deep multisampling, individually performed gestures and combinations of these are all candidates. Other approaches are welcome. An ending that sounds wonderful in isolation can have a rough join when a player changes key on the last beat. A better comparison might focus on the transition itself. Different instruments may deserve different solutions.

**How much has to be ready at once?** The private library can live outside source control. Earlier ideas included indexing velocity layers, round robins, transitions, release samples, articulations and microphone positions. Preloading attacks, streaming tails or caching likely changes are possible tactics. Another approach could eliminate this complexity. The useful outcome is an uninterrupted session, even if a bank goes missing or the player presses Stop during loading.

**What can the machine sustain?** The documented setup includes the Ryzen 7 5800X3D, RTX 4080, 3440 × 1440 display and MiniFuse setup. Verify the live configuration, input channel, sample rate, buffer and output before quoting timings. Record cold and warm time to sound, key changes while playing, missed audio deadlines, worst stalls and recovery after sleep or unplugging. Keep a steady take while changing the fretboard and switching to Write. Distinguish an actual audio interruption from delayed screen drawing.

**Private-use asset choices.** Consider libraries intended for personal or noncommercial use and tools already licensed to Owner. Track the source and permitted operations for each candidate, including local playback, direct file access, conversion, resampling and audio export. If access is limited to an authorized player, evaluate it there. Do not assume permission to extract or repack protected samples. Keep bank files, purchase details and recordings private. A right to redistribute the bank is outside the selection criteria for this local setup. Revisit distribution only if Owner separately changes scope.

### Examples that could disprove a musical claim

**Composition from a small idea.** Try a scale, mood, groove, single riff, sung contour supplied as synthetic notes, locked melody and half-written song. Write two contrasting arrangements for one input. Make them identifiable through the parts alone. Give the hook a different job on its return and let a musician replace a written part without the arrangement collapsing. A full piece and a seamless loop answer different questions. Separate what actually sounds convincing from what only passed structure checks.

**A counterexample for musical judgment.** Let the bassist propose a pickup, the drummer catch its accent, the guitar release early and the keys stay quiet. Move the pickup by one subdivision. Keep a melody and ending locked. Compare that coordinated band with its parts planned independently. If nothing changes, or the coordination always just adds notes, diagnose the reason. Try the opposite case where a busy player needs fewer answers.

**A counterexample for memory.** Keep the later input, key and seed fixed. Change only the opening call and trace the point where it changes a musician’s choice after another phrase. Then cancel the opening answer before it sounds. The player’s audible opening may be remembered, the unsounded answer may not. Let a different player take the next turn. Record only synthetic traces, counts and timings. Try both an eight-loop simulation and a wall-clock rehearsal.

**Safety of the comparison.** The current `dev/ensemble/parity.mjs` uses sets to find missing and extra event signatures. Imagine a case where two identical notes become one and a third attack is duplicated instead. Both the total and the set can agree while the music is wrong. Compare counts per event, including release and part, and trace through the live adapter before attributing an improvement to the planner.

### What might change a recommendation?

**A fair comparison.** The current build, library, seed and actual sound route can matter more than the name of the engine. A new chord chart, an authored piece or a live exchange may expose a difference that a favourite demo conceals. The most helpful evidence could be a single counterexample. Claude can choose how to investigate and what evidence best serves the decision.

**A musical example.** In the swing control `Gm9 | C13 | Fmaj9 | D7 | Gm9 | C13 | Fmaj9 | F6`, changing D7 to Dm7 turns F♯ into F. Does the bass still lead convincingly to G, and can Owner hear B♭ resolving to A? A comparison can be informative without building anything. If new code, audio rendering changes or an implemented demonstration would settle an important question, propose the scope to Owner first.

**A product decision.** A simpler approach might offer more enjoyment on this PC. An ambitious redesign deserves consideration, too. What evidence would justify the work, and what would make it a poor use of time? A research recommendation can conclude here. No implementation follows automatically.

### The ten stable arrangement IDs

| Arrangement | Existing ID | Study link to preserve or develop |
| --- | --- | --- |
| Texas Shuffle | `v2:blues-shuffle` | FS02 and later FS07. Use `easy` and `lift`. The comparison is `v2:long-v-blues` with `opening` and `ride`. |
| Dorian funk | `v2:funk-pocket` | FS03. E Dorian at 106 BPM. |
| Slow minor blues | `v2:blues-slow-128` | FS04 and later FS11. G minor at 58 BPM. |
| Classic rock | `v2:classic-rock` | FS08. Develop a pentatonic pickup. |
| Alternative rock | `v2:alt-grunge` | FS02 and FS08. Contrast quiet and loud. |
| Soul ballad | `v2:soul-68` | FS05 and FS09. Sing the sixth over tonic. |
| Neo-soul | `v2:neo-soul` | FS06. Track the inner voice. |
| Swing jazz | `v2:jazz-standard` | FS06 and FS11. Hear sevenths become thirds. |
| Low B | `v2:heavy-riff-pocket` | FS12. At 120 BPM carry 16 groups of seven sixteenths over seven bars of 4/4. Keep D natural, the C5 stop, soft quarter notes and room on beat four. |
| Twin Gallop | `v2:nwobhm-gallop` | FS10 and FS12. At 154 BPM leave either written lead playable. |

Verify unique section references before linking funk and minor blues. Keep `v2:low-tide` as a separate 6/8 regression case. The ten anchors are a development shortlist. These links include planned teaching work.

### Earlier priorities and choices worth knowing

- Keep `Major to minor`, Five frets, Parallel modes, the six-stage Guides path and the six FS presets reachable. Earlier planning deferred a larger atlas, a modulation course, a performance manager and bulk uke and song additions. These topics remain open to research.
- Preserve the selected labels Mode ruler, Circle of Fifths, Classic / Adaptive, Shared room and Upright piano. Retain one solid main Play action. Use direct answers in Reference, optional help in Practice and spare labels in tools. Check the current rendered app before reusing any older audit issue.
- Set aside phone layouts, Android packaging, public hosting, publish preparation and cross-device size limits. Preserve the existing code and the ability to open the local app offline. Use disposable profiles and synthetic or cleared input. Protect Owner’s normal profile and the stable desktop origin.
- Keep personal asset banks out of Git and publication folders. Retain ADR-006’s recorded-instrument preference and its restriction on bundling GPL samples. No purchases or uploads as part of this plan. No removal of old platforms, profiles, backups or research files.

### Evidence and repeatable checks

These are historical observations and optional ways to reproduce them. The choice of research methods is open. Where a check would modify files or require a new implementation, wait for Owner’s approval.

**Earlier Texas verification.** On the `d8f4055` checkout the following serial Node run passed **143 of 143 tests, zero skipped**. The same nine files passed on the earlier `f8b164f` verification checkout. The latter’s `sound_audit.mjs --json` reported 96 tracks, 31 rigs, 169 progressions, 209 rhythms and no structural library issues. The diff to `d8f4055` changed documentation, a browser test and the synthetic pair lab. The local close at `147148f` changed only the lane note. These checks did not judge sound or run a physical input or desktop UI session.

```sh
node --test --test-concurrency=1 --test-reporter=spec dev/tests/score_contract.mjs dev/tests/texas_partner.mjs dev/tests/band_performance.mjs dev/tests/sounding_segments.mjs dev/tests/jam_loop_export.mjs dev/tests/lesson_tools.mjs dev/tests/heavy_playing.mjs dev/tests/minifuse.mjs dev/tests/practice_recovery.mjs
node dev/tools/sound_audit.mjs --json
```

**Inventory.** The app exposes 57 style presets and 16 meters. The checked candidate contains 163 live readings, 213 examples, 320 terms, 134 facts and 147 licks. I counted 138 distinct examples referenced by figure blocks and 33 of 45 song cards referring to a live reading. Investigate other uses before retiring any example. Preserve the `threechord`, `reggae` and `salsamontuno` treatments and the `popclap` and `gfunk` comparison until auditioned.

**Reproduce page 4 in the isolated Ensemble checkout.** These observations are from uncommitted work. The inspected SHA-256 prefixes were `a903653a5fbb` for `chart.mjs` and `bb30ff7476b9` for `midi.mjs`. Verify again after any change. The following small example uses synthetic chart metadata and no player data or audio output. Run as an ES module from `C:\dev\Interval-ensemble`.

```js
import { parse } from './dev/src/ensemble/chart.mjs'
import { toMidi } from './dev/src/ensemble/midi.mjs'
import { T } from './dev/src/ensemble/theory.mjs'

for (const group of [null, [3, 3, 3, 3]]) {
  const chart = parse('| Gm7 | D7 |', { key: 'Gm', bpm: 60, meter: '12/8', group })
  const bars = chart.bars
  const changes = bars.map(b => ({ t: b.at, sym: b.chords[0].sym }))
  const bytes = toMidi({ chart, bpm: 60, tl: { bars, changes }, sections: [] }, [])
  const ppq = bytes[12] * 256 + bytes[13]
  let i = 22, tick = 0
  const vlq = () => {
    let value = 0
    do { value = 128 * value + (bytes[i] & 127) } while (bytes[i++] & 128)
    return value
  }
  const marks = []
  while (i < bytes.length) {
    tick += vlq()
    if (bytes[i++] !== 255) break
    const type = bytes[i++], length = vlq()
    if (type === 1) marks.push(tick)
    i += length
    if (type === 47) break
  }
  console.log({ group, ppq, marks, expectedBarTwo: 6 * ppq })
}
for (const line of ['| C Dm Em F | (2/4) % |', '| C Dm Em F | (3/4) % |', '| C | . . . . |']) {
  try { console.log(line, parse(line).bars[1].chords.map(c => [c.sym, c.d / T])) }
  catch (err) { console.log(line, err.message) }
}
```

The probe reads the first metadata track produced by this writer. A production test should also decode the actual played notes, tempo map, bends, releases and section markers. Compare event counts, timing and multiplicity. Test the same behavior on the current Jam exporter separately. The experiment has its own time representation.

**Reported by the team.** The M0 and Texas close at `147148f` reports 38 browser suites passing across the initial run and four retries, 144 prepared stems checked, and synthetic input on the launcher. Watch input timing and geometry under load. The separate legacy `trust_engine.js.txt` still reports six assertion failures and a missing play method, also present on the baseline. Classify those before changing assertions. The OneDrive Write close records two failures on its own line, the root publish allowlist and a banjo caption. Do not transfer those conclusions to Texas Practice.

**Local audio check.** Use `node --test dev/sound-lab/stage1a/desktop.test.mjs` and `node dev/sound-lab/stage1a/check-reference.mjs` with the prepared pair installed. Keep the original reference manifests. Compare new banks against the same music and run `node dev/sound-lab/stage1a/desktop-check.mjs` with a disposable profile. Ensure the new bank is really playing and identify any silent fallback. Existing route-byte checks concern the app shell. They must not cap installed PC sounds.

**If Owner authorizes integration.** Follow the current `dev/project/LANES.md`. Rebuild generated assets from authored sources in the owning lane. Recheck build consistency, manifests, default suites, relevant desktop UI flows and recovery. Exercise the actual Windows launcher and the installed banks. Retain existing repository checks and classify platform-specific failures separately from PC listening and performance. For corpus changes run preservation and the dry run before writing, verify fret numbers with the voicing tool, lint staged and live content and inspect the rebuilt diff. Report missing banks, skips, retries, and whether measurements came from a simulated clock, wall clock or hardware. No software pass counts as a listener vote.

**Source trail.** Consult `dev/project/audit/2026-12-21-full-audit.md` as a dated snapshot. Its M0, lesson, Mode ruler and renderer findings have later evidence in the lane notes. Use the current `dev/project/direction/` guides, `dev/project/EXPUNGEMENT_RECONCILIATION.md`, `dev/src/band/tracks-v2.json` and `dev/project/handoffs/team/` across the named checkouts. The 16–17 December design, audio, teaching and Neon briefs supply background where later decisions agree. The active roadmap records the earlier delivery order. This research brief leaves the choice of investigation open.

## Reference index for the extended roadmap

### The Windows build at the time of review

At the latest check the canonical Windows folder contained `2026-12-21.club-answers` on top of `147148f`. The earlier committed checkpoint contains Texas Practice, and `6965fc4` is the pre-lesson reference. A comparison made against the older base of the Ensemble worktree misses both the latest blues lessons and the Club backing. Inspect `release.json`, `git status -sb` and the actual sources on the machine again. Leave the owner's uncommitted patch intact.

| Handoff | Read or run | Decision |
| --- | --- | --- |
| Club answers | The Club close is now at the top of `dev/project/handoffs/team/astra.md` at this snapshot. Inspect `dev/src/band/v2/{vocab,retarget}.mjs`, the arranger, catalogue templates and `dev/tests/band_performance.mjs`. | The local pass spaces the EP and brushes across eight funk bars, leaves split chords clear of the bass, catches a live accent and separates organ from slow guitar in 12/8. The source banks did not change. Its transfer to unfamiliar music is still an open question. |
| A fair comparison | The Club handoff identifies `dev/sound-lab/out/stage1a/listen/comp-funk.wav` at 100 and `comp-blues.wav` at 60 if retained. Keep the four bars, levels, seed and flat energy fixed. | These are labelled development clips. The slow blues guitar is the exposed weakness identified by the Club owner. Follow the same bend from score and fingering through attack, pitch movement and release before changing the bank. |
| Practice transfer | `dev/project/direction/{ROUTINES,FRETBOARD-LEARNING}.md`, `dev/corpus/src/readings/FS01.md` through `FS06.md`, `dev/project/handoffs/fretscience-aug-content-charter.md` and `dev/tests/{lesson_evidence,lesson_tools,next_note,position_study}.mjs` | Use the six existing presets. Carry an ordered, registered phrase, distinguish a playable line from a simultaneous grip and retain the exact step when returning. Preserve a useful result with hints off. |
| Write and recovery | `dev/project/direction/IMPLEMENTATION.md` and the OneDrive Arrange trial. Start in `02-context-audio.js`, `04-shell-chrome.js`, `04a-library-return.js`, `07-library-stand-practice.js` and `08-jam-boot.js` under `dev/src/page/module/`. | Distinguish local audition, explicit edit, new copy and return. Start a saved C Jam, open a Dorian reference, visit `#/jam?band=lib:heavy&key=E&from=library` and come back. Capture changes in focus, scheduled events, drafts and history. The original stays in C. |
| Repertoire and Studio | `dev/project/direction/{REPERTOIRE,MUSIC}.md` and `dev/src/band/tracks-v2.json` | Resolve titles against actual IDs. `v2:long-shadows` opens in E minor at 68. In `v2:crosswalk`, Crossing follows two eight-bar sections. Use bars 17–19 for Gmaj7–Gm6–D/F♯. The proposed titles on page 32 are teaching sources, with no change to the ten anchors. ADR-112 takes precedence over the earlier live-host ideas. |

### Musical sources for the ten anchors

The progression and Rhythm Station keys below open separate studies. They need not match the arrangement bar for bar. Preserve the current ID and verify the actual harmonies when preparing a lesson.

| Arrangement | Progression | Rhythm | What to preserve when moving into Jam |
| --- | --- | --- | --- |
| `v2:blues-shuffle` | `quickchange` | `texas` | Two choruses and the early IV. Keep `v2:long-v-blues` separate. |
| `v2:funk-pocket` | `dorianvamp` | `funk16` | Bars 1–2 then the turn at bar 9. |
| `v2:blues-slow-128` | `minorblues` | `slowblues` | Quick iv in bar 2, descent in bars 9–10 and the second ride chorus. |
| `v2:classic-rock` | `mixorock` | `rockpush` | Save a new form as a variation. The stock piece has three eight-bar sections. |
| `v2:alt-grunge` | `i3iv` | `grunge` | The first loud chorus follows the opening four, quiet sixteen and four-bar build. |
| `v2:soul-68` | `sixeight` | `sixeight` | Keep the two dotted beats and the song’s two eight-bar sections. |
| `v2:neo-soul` | `neosoul` | `neosoul` | Test the change from the eighth bar to the four-bar bridge. |
| `v2:jazz-standard` | `iiVI` | `swingride` | Follow the actual bridge in B♭. The separate F chart on page 22 tests a fresh score. |
| `v2:heavy-riff-pocket` | `phrygiandom` | `sevens` | The seven-step figure can travel through 4/4. Preserve B Phrygian and D natural in the song. |
| `v2:nwobhm-gallop` | `heavy` | `gallop` | Compare `revgallop` separately. Keep each written lead usable on its own. |

### Existing routines

| Preset in `readtools.js` | Existing length | First use |
| --- | --- | --- |
| `interleaved-20` | 20 min | Time, touch and variation of an earlier task |
| `fretscience-4drills` | 16 min | Rectangle, Stack, roots and neighbours on the chosen tuning |
| `cappelletto-12day` | 15 min | A chosen key change without a required daily schedule |
| `aug-ear-modes` | 15 min | Match a tone, then change one modal colour over a drone |
| `triad-changes-15` | 15 min | Compare an upper melody with a playable three-string grip |
| `spaced-review-15` | 15 min | Revisit a passage voluntarily with one hint removed |

### Reproduce the lesson link check

Run as an ES module at the Windows checkout root. Hydrate the catalogue before querying it. A cold, empty resolver returns zero matches even for the four valid references. This checks section identity, spelling and tempo in memory. A successful result says nothing about the UI, exact audio boundaries or played feel.

```js
import { session } from './dev/tools/sound_audit.mjs'
const { band, tracks } = await session()
band.hydrateTracksV2({ tracks })
const rows = tracks.flatMap(t => t.sections.map(s => [t.id, s.ref, s.name]))
const keys = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const links = rows.filter(([, ref]) => ref)
let passed = 0
for (const [id, ref, name] of links) {
  for (const key of keys) for (const tempo of [84, 114, 144]) {
    const r = band.lessonTrack(id, ref, { key, tempo })
    if (r?.song.trackV2Id === id && r.song.key.tonic === key &&
        r.song.tempo === tempo && r.section.name === name) passed++
  }
}
console.log({ songs: tracks.length, sections: rows.length, links, passed })
```

Both the Texas and Club snapshots resolved four links and passed 144 comparisons. For future arrangements sample the valid tempo range of each song. Reject a tempo outside it explicitly. Keep a failed cue local to the lesson so the previous Jam stays playable.

### Expanded check on the latest local build

I ran these 25 files serially against `2026-12-21.club-answers`. **221 passed, zero failed, zero skipped.** The release manifest, retarget source and band performance test kept their SHA-256 prefixes `93d0a9ad8de2`, `628a37416216` and `34815df6fcae` across the run. The 77 cases from the additional 16 files also passed on the clean Texas reference. These are overlapping runs. The total above is for the combined Club run alone.

```sh
node --test --test-concurrency=1 --test-reporter=spec dev/tests/score_contract.mjs dev/tests/texas_partner.mjs dev/tests/band_performance.mjs dev/tests/sounding_segments.mjs dev/tests/jam_loop_export.mjs dev/tests/lesson_tools.mjs dev/tests/heavy_playing.mjs dev/tests/minifuse.mjs dev/tests/practice_recovery.mjs dev/tests/next_note.mjs dev/tests/position_study.mjs dev/tests/harmony_cues.mjs dev/tests/harmony_truth.mjs dev/tests/parallel_modes.mjs dev/tests/bass_intervals.mjs dev/tests/lesson_evidence.mjs dev/tests/low_tide.mjs dev/tests/metal_overhaul.mjs dev/tests/library_redirects.mjs dev/tests/live_library.mjs dev/tests/input_lifecycle.mjs dev/tests/instrument_matrix.mjs dev/tests/edit_release.mjs dev/tests/score_release.mjs dev/tests/master_meter.mjs
```

The Club owner separately reported the seven core suites passing, including 535 tests, plus the Jam browser, release, manifest, build and corpus checks. The earlier Texas browser evidence on page 14 belongs to that earlier build. Neither run establishes the physical latency, the sound of a new bank or Owner’s preference. The earlier proposal for a listening comparison used the current hardware and two unfamiliar charts per style. Other evidence may be more revealing.
