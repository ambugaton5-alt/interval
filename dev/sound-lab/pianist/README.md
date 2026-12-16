# Interval Sessions 09C · At the Piano

Chris still heard a rigid pianist after 09B. Start with *Paper Boats* alone, then *Late Ferry* with a bassist and drummer. Compare the last sixteen seconds of *Half Light* with the previous piano study. These are original arrangements realized with the existing recorded instruments. No new recordings or training.

## What to hear

| Performance | Musical decision | Time to listen |
| --- | --- | --- |
| Paper Boats | The right hand sings over a moving left hand. A later cadence borrows time, and the two hands exchange notes across the middle of the keyboard. | Opening, then 0:25 |
| Turn of Three | The ride supplies the swing. The pianist answers across three beats and drops out of the way on the fourth bar of the phrase. | 0:00–0:11 |
| Late Ferry | Two bars of syncopation in the left hand support a longer melody. A held harmony can leave the next downbeat to the rhythm section. | 0:00–0:17 |
| After Hours | A short minor third overlaps the major third in a shuffle. The second chorus answers the first with a longer blues figure. | 0:26–0:37 |
| Half Light | Keep the earlier guitar, bass and drum contacts. The piano returns to a different touch in the duet and the unaccompanied closing section. | 0:22 and 0:45 |

The first three pieces supply a written soprano on each harmony through the existing topNotes option. The engine chooses the internal motion, attacks, lifts and dynamics. The shuffle and *Half Light* use the arranger's own voicings. All five scores come from the same Jam rehearsal call with ensemble memory enabled. They demonstrate phrasing over a known song. Listening to live player input remains separate work.

## Boundaries

- The acoustic player in `music-brain.js` receives harmonic context and position within the section. It uses the actual subdivision times. Ensemble entrances follow nearby bass and kit contacts. The elastic timing curve applies only in the exposed piano part. The hands write gestures independently and reconcile shared keys in time order.
- Phrases can connect chord tones with a step from the next harmony. Shuffle ornaments are restricted to dominant harmony. Written tops exclude the blues embellishment. Explicit timing locks suppress the expressive shifts. The original electric piano, standard arrangements and saved defaults are unchanged.
- Studio recording uses the same Salamander bank and 09B mic balance. A short, velocity-dependent filter softens connected attacks and close restrikes. The damper catches selected gestures and releases across the arrival of the solo hand. The silent rendering tail adds no pedal time. These treatments are offline only. No sample alternation, pitch detuning or randomized time offsets.
- The mixes use the existing finger bass and tight DRS kit even where a Jam preset requests upright bass. Rendered bass notes are bounded by sample length. The five MP3s contain the relevant recording credits. The studio and live players have different sounds.

## Listening checks

The first pass exposed repetitive two-bar exchanges, particularly the shuffle. The second revealed audible spaces between piano chords from early pedal lifts. The final prints retain breaths at stanza endings while carrying selected releases through changes. In mono excerpts I still hear regularity in the repeated accompaniment figures. Check longer pieces and unfamiliar keys before promoting these choices.

Compared each final chart under the frozen 09B and 09C engines. All emitted non-keyboard events matched on all five. Group piano attacks within 50 ms of the first note in each group, excluding the appended tag. Count consecutive groups with identical pitch sets. A lower count alone says little about how convincing the performance feels.

| Piece | 09B identical repeats / groups | 09C identical repeats / groups | MP3 LUFS | dBTP |
| --- | ---: | ---: | ---: | ---: |
| Paper Boats | 0 / 44 | 0 / 74 | −20.90 | −2.52 |
| Turn of Three | 16 / 32 | 2 / 51 | −19.90 | −3.49 |
| Late Ferry | 32 / 48 | 2 / 66 | −19.90 | −3.59 |
| After Hours | 21 / 62 | 0 / 104 | −19.90 | −2.54 |
| Half Light | 0 / 50 | 0 / 59 | −19.90 | −2.39 |

## Local replay

Keep the approved local assets and ignored 09B reference in place. Use the local encoder and the existing studio dependencies. From the checkout root run

```sh
node --test dev/tests/brain_phrasing.mjs dev/tests/brain_memory.mjs dev/tests/brain_grand.mjs dev/sound-lab/pianist/hammer.test.mjs
node dev/sound-lab/brain/expressive-audit.mjs --check
node dev/sound-lab/pianist/studio.mjs 0 1 2 3 4
node dev/sound-lab/pianist/phone.mjs
```

The packaging check regenerates the scores, verifies attacks, releases, pedal windows and master hashes, and checks that credit tagging leaves decoded audio identical. Only the five finished files in `out/pianist/phone/` belong in the private listening folder. Keep raw assets, diagnostics and project data local.
