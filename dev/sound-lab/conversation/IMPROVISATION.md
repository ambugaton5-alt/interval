# Can the improviser get there?

Yes, in stages. There is already enough information in a written melody to decide what deserves an answer, which part of the idea to preserve, and when the courteous choice is to rest. A player listening to a live band can also decide to interrupt, redirect or withdraw halfway through an exchange. That second ability needs a different test.

## Hearing an idea

**What to remember.** Gulz and Holzapfel asked four professional players to rehearse and improvise on five short compositions, then reflect on their decisions. One detailed example has the clarinettist drawing on a particular interval and the bassist taking material from the opening. A shared reference can be smaller than a phrase. The useful question is which property was retained. [Paper and annotated musical examples](https://journals.sagepub.com/doi/10.1177/10298649251385738)

The paired examples in Donnay and colleagues’ trading-fours study are also instructive. A small repeated-note figure returns with its contour changed at the end. This is evidence that related gestures can differ in interval and destination. The imaging results cannot tell us which generated melody a musician would want to keep. [Trading fours](https://pmc.ncbi.nlm.nih.gov/articles/PMC3929604/)

**Our decision.** Keep an attack pattern, the relative emphasis and the direction of the intervals. On selected turns, fit those intervals jointly over the written chord changes. A third moving to a seventh can outweigh the closest available pitch. Do not force a quotation under every input. In a whole occupied response window the player gets silence, and the invented phrase stays out of the partner’s motif memory.

**A limitation.** Regular alternation between direct answers and freer responses is still an arrangement decision. A skilled musician might ignore the obvious last phrase and seize on a much older fragment. The older Oracle can recall material. A future choice between references should account for which ones a partner has actually picked up or declined.

## Who owns the next entrance?

An early computer participant in improvisation used ideas from conversation analysis to follow changes of role and synchronise contributions. [A Computer Participant in Musical Improvisation](https://chi1997.acm.org/proceedings/paper/wfw.html) Later work on human communication in improvisation explicitly asks what signals people use to negotiate the performance. [H2H Music Improv, preprint](https://arxiv.org/abs/2608.13957) A note-off is only one possible signal. A held note can invite another line, and a breath can be part of one continuing thought.

Scarlatos and colleagues’ ReaLJam studies real-time chord accompaniment under a human melody and separates how far the agent plans from how much it commits to play. [ReaLJam](https://arxiv.org/html/2502.21267v1) This distinction matters more to Interval than choosing a new model today. A speculative line should remain replaceable until the audio engine needs its next attack. A real held note has no known end until an ending is observed.

**Our decision.** 09E knows the written call at planning time. In that setting, preserve the release independently of the last quantised onset. Clear a held line before scheduling a reply. Leave the pulse alone. Count grace notes and performance offsets when checking that boundary. The studio band can anticipate a foreground entry because the foreground score is available. Do not describe this as live listening or prediction.

**Next experiment.** Supply an event stream with just the onsets and releases that have arrived so far. Keep a very short committed horizon on the band clock, track sounding notes by identity, and log only synthetic cue times during development. Withhold a release, inject a new attack or change the chord while an answer is pending. Require identical events before the first changed observation, no duplicated attacks, paired note-offs, and an unchanged bar line. Compare a sustained answer, a brief interjection and an intentional rest. A locked backing with precomputed replies is a useful control.

## Technique changes meaning

| Player | Observation and consequence |
| --- | --- |
| Alto | Yamaha describes connecting sax notes without rearticulating the reed in its sampled instrument. [Articulation demonstration](https://hub.yamaha.com/keyboards/workstations/insider-tips-super-articulation-part-1-saxophone-voices/) Our planner eases neighbouring attacks, leaves a place for breath, and retains a tongued repeat. The offline renderer fades into the sustaining portion on a close slur. The current two layers and separate recordings cannot reproduce all the air, pitch and embouchure transitions of a real phrase. |
| Bowed strings | Speed, pressure and position are separate controls in measured violin technique. [Bowing study, preprint](https://arxiv.org/abs/2505.04446) A connected run can carry through a note change, and a lift can divide it. The current model only adjusts touch and duration. A bow-direction and remaining-length model with audible bow changes is still missing. |
| Synth leads | Envelope retrigger under legato is instrument-dependent. [Ableton instrument reference](https://www.ableton.com/en/manual/live-instrument-reference/) A gliding line can carry more energy across a change. An articulated brass patch can leave a gap. Pulse leads get their own attack. Current score checks cannot certify actual glide and retrigger in the worklet. |
| Piano and EP | The melody can emerge through relative hammer velocity. A Rhodes voicing can become clearer when the bass player already owns the bottom. See [keyboard evidence](KEYS.md). The answer may be monophonic even when the accompaniment has a moving inner line. Independent left-hand responses during a piano solo are still open. |
| Guitar | Pick, hammer, slide and delayed vibrato have different attack costs. See [fretted sources](STRINGS.md). We soften connected attacks and avoid imposing vibrato on thall. The direct guitar recording path only realises a subset of the ornaments. The same measured register does not imply that every fingering or articulation is convincing. |
| Rhythm section | Bass placement, note strength, kick and cymbal accents can tell different stories. See [the rhythm review](RHYTHM.md). Keep the written riff and its stops. An extended exercise in displaced grouping needs memory over bar lines as well as bar-local accents. |

These are musical choices to audition, including the hand-tuned duration and velocity limits. No cited study specifies those constants. No individual setting defines a genre.

## What would count as human interaction?

A study of improvising jazz pianists compared simultaneous duets with playing to a recording. Mutual adaptation improved temporal alignment and consonance, and blind listeners preferred the coupled interactions. [Coordination and Consonance Between Interacting, Improvising Musicians](https://pmc.ncbi.nlm.nih.gov/articles/PMC8412203/) Those are useful measurements in that particular experiment. Discord and rough time can be deliberate in another performance.

For Interval, keep a third reference alongside the live and recorded conditions. Let the nominally responsive player hear the wrong take at matching tempo and loudness. Then a listener can prefer one line for its writing while recognising that another actually follows the partner. Separate three judgments in the review notes.

- Did a recognizable idea survive the answer and return later with purpose?
- Did either musician leave the other a good place to play, even across a changed chord or a surprise stop?
- Would someone choose to keep playing with this band after the first striking example?

The previous [field study](../dialogue/FIELD.md) covers the surrounding research, including Voyager, scenario planning, Somax2, expressive clocks and earlier Interval controls. Nothing here establishes expert equivalence. The immediate engineering advance is a small per-turn causal comparison and a shared performance model that can be challenged by listening.
