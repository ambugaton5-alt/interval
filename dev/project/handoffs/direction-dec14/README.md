# Interval · A musical resource and toolbox

14 December 2026 · [ADR-095](../../DECISIONS.md) · [Roadmap](../../ROADMAP.md) · [Fine nib](../../../design/FINE_NIB.md)

**Chris’s direction.** Musicians bring their own reasons for opening Interval. They might want an answer, a voicing, a sound, a useful tool or a band to play with. Give them the thing they came for. Remove quiz mechanics and scripted drills, including ungraded instructions that march them through notes. The ink identifies the string being played and leads the eye to its note.

## What a good entry looks like

**F major and F minor**  
F major contains F, A and C. F minor contains F, A♭ and C. The third drops by a semitone. The root and fifth stay in place. In C major, Fm is the minor iv borrowed from C minor.

*Hear F* · *Hear Fm* · *Compare shapes* · *Open in Jam*

The answer is complete even if the player leaves immediately. The same facts can support a longer article on borrowed harmony. A diagram can stay open beside the text. Every musical action is available independently. A preview leaves the active song untouched unless the player explicitly keeps the change.

## Removal work in order

This is a product plan. The inventory below describes the local inputs at review time. Earlier quiz tests document existing behavior while it is being removed.

| Surface | Remove | Keep or provide |
|---|---|---|
| [Home](../../../src/stand/stand.js) and [tour](../../../src/tour/tour.js) | Daily assignments, overdue prompts, remediation and required note taps. Remove the guided two-note task even if Skip is available. | Current setup, pins, recent work, drafts, tuner and direct access to a tool or song. Optional help explains a control. |
| [Practice and routes](../../../src/page/module/07-library-stand-practice.js) | Course steps, random questions, graded rounds, automatic reviews, streaks and prescription of the next activity. Retire new attempt and mastery writes. | Reuse the existing location for utilities. **Tools** is a proposed label. Keep tempo, click, tuning, player-chosen loops, chord changes and audio controls. A saved link should reach its closest useful tool. |
| [Library](../../../src/library/lib2.js) and [Tess](../../../src/library/tess.js) | Hidden answers, staged hints, “your turn”, mandatory sequence, check and completion cards, prompts spoken over the music. | Search, long-form articles, musical analysis, plain answers, tables, diagrams, optional narration and individually playable examples. Retain a warm human voice. |
| [Neck](../../../src/lenses/src/atlas.js), [Circle](../../../src/fretboard/circle.js) and [other tools](../../../../sliderule.js) | Recall tests, “Test me”, assigned repetitions and concealed targets, including secondary menus and shortcuts. | Direct note and interval lookup, comparison, free panning, optional visual layers, chord function, ear reference, transposition, drones and vamps. The player can choose to hide labels. |
| [Jam](../../../src/page/module/08-jam-boot.js) and [Partner](../../../../partner.js) | Compulsory responses, graded turns and instructions that dictate the next lick. | Listening, editable accompaniment, part removal, looping, arrangement, voluntary musical exchange, reliable Stop, save, versions, Undo, MIDI and WAV. |
| [Find](../../../src/page/blocks/61-iv-search.js), pins, backups and old addresses | Obsolete course suggestions, links that restart a quiz and background prompts from old records. | Redirect old IDs without losing an instrument, key or useful selection. Preserve existing local data, import compatibility and the original music. No destructive cleanup of a player’s profile. |

### Editorial scope

On the reviewed copy, [the index](../../../../content.json) contains **185 readings**. [Reading bodies](../../../../content-text.json) contain **174 answer reveals across 157 readings**, including **52 of the 54 reference pages**. There are **92 direct Practice links**. Counts overlap. The registry includes 18 exercises and six courses. The scope reaches beyond the Practice screen.

1. Review the prompt and the answer together. An Em article can say “The six strings of open Em sound E–B–E–G–B–E from thick to thin. Three different notes make up the chord.” Keep the separate chord sounds and diagram. Hiding the answer block alone would leave a question and remove the useful fact.
2. Keep question-shaped reference titles such as “Why is G/B still a G chord?” The answer belongs immediately below the heading. Keep genuine how-to instructions for setup, technique and troubleshooting. Remove exercises disguised as prose, including a succession of commands ending with a request to report what happened.
3. Inspect all 56 ordered lists in context. Protect the 175 figure placements, 206 tables and 53 musical labs where they convey information. Distinguish a recording timestamp from a knowledge check, musical notation from a grade and a genre called Drill from an exercise. Keep article IDs, instrument-specific detail, credits and source references.
4. Work in the [authoring layers](../../../content/layers/) under the [corpus rules](../../../corpus/README.md). Verify the compiled body, links and variations after each batch. Retire quiz-oriented lint requirements and replace obsolete tests with direct-lookup, audio, link and data-preservation checks. Do not delete historic tests without retaining coverage for shared behavior.

## What the ink communicates

A recognized note can exist in several places. Only an actual string contact justifies string motion. Carry the contact and its timing through the attack, sustain, bend, mute and release. A pitch-only observation can show a pitch without choosing an arbitrary string.

| Internal test | Expected appearance |
|---|---|
| Same pitch on two different strings | Only the struck string moves each time. Its sounding marker stays unambiguous. |
| Rolled chord, ringing common tones and a changed note | Each attack follows the audio. No fresh attack appears on a held neighbor. |
| Stop, mute, restrike or change of instrument | The old movement ends. A previous release cannot cut the new sound. |
| Dense neck, left-handed view, phone, desktop and reduced motion | The active string and note remain distinguishable at playing distance. Keep a static cue for reduced motion. The letter stays readable without relying on color. |

Fine nib is the chosen stroke. The 80% travel film is a starting reference. Judge a trial by how quickly the eye finds the actual string and note. Keep the existing physical paper and marker rule. No extra overlays.

## How to judge the result

- **Access.** From a cold start or an old bookmark, measure time to a useful answer, a usable control and first sound. Count forced interactions. Target zero quizzes, required demonstrations, answer reveals or unsolicited assignments.
- **Depth.** A short answer should stand alone. A musician can also examine the voicing, history, harmony, alternate tunings or a full example without completing anything first.
- **Continuity.** Check a saved song, two tabs, blocked storage, cancel, restart, offline use and restore. A detour must preserve the music, selection, sound and place. No lookup should create a learning record.
- **Sound.** Continue the [band-first audio work](../../AUDIO_REBUILD.md). Judge the ensemble during real playing and edits. Compare the same arrangement live and exported. Keep extended catalogue and improvisation work behind the shared engine.
- **Delivery.** Keep the five places, privacy, free browser access, optional input, device-specific layouts, twelve full PC Jam frets, ukulele editorial priority and the existing release hold. Human listening, hardware and release approval remain separate.

The [earlier proposal and measurements](earlier-proposal.md) are historical. The worksheet is closed as a decision process. No missing answer has been reconstructed or treated as approval.
