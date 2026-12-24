# From a remembered phrase to a band that adapts

15 December 2026 · [Listen to the work](README.md) · [Earlier research on interplay](../living/LINEAGE.md)

## What changed this session

**Where a return belongs.** Nika and Bresson describe choosing from musical memory under a planned scenario in [Composing Structured Music Generation Processes with Creative Agents](https://aimc2021.iem.at/wp-content/uploads/2021/06/AIMC_2021_Nika_Bresson.pdf). We separated the places in the form where a guest might be heard from the notes the guest supplies. That lets the same score accommodate several endings. The 88 bars and the seven invitations are composed. The resulting pitches, spacing, voicing, dynamics and some releases depend on the performance.

**How much to bring back.** Frieler and colleagues manually annotated 140 single-line jazz solos. About a quarter of their units referred to earlier material, with considerable variation among soloists. [Their analysis](https://www.mu-on.org/frieler/docs/frieler_et_al_MLA_preprint_2016.pdf) distinguishes repetition, transposition and development. Here the pianist stretches a phrase, inverts it later and answers a short fragment. The rhythm section can retain an accent while discarding the literal melody. The study describes jazz soloists. It supplies no target repetition rate for this band.

**Whose job it is.** [IRCAM’s Somax2](https://www.stms-lab.fr/projects/pages/somax2/) supports multiple interacting musical players. This suggested a useful division of responsibility. At the piano return, the low hand and the written changes stay in place. In the dance groove the bass takes the accents and the electric piano finds the rests. The snare and cymbals keep the original time. Our parts follow a coordinated score and have no separately trained agents.

**Why seven can live inside four.** Olivia Lucas analyses riff rotation and changes to the last repetition at larger formal boundaries in [So Complete in Beautiful Deformity](https://mtosmt.org/issues/mto.18.24.3/mto.18.24.3.lucas.html). The same Interval phrase now has two readings. The immediate response follows a true 7/8 bar. The long version places a 3½-beat cycle at beats 0, 3½, 7, 10½ and 14 while the drummer counts four. Later the breakdown keeps fewer attacks and makes space after the landing. The musical material comes from Interval's own *Split Stone*.

## Next experiments in order

### 13 · Follow the player's time

The automatic turn boundary is a major uncertainty. A guitarist can leave a rest in the middle of a phrase. A band can also be together while steadily speeding up. Cheston, Cross and Harrison describe the trade-off between synchronization and tempo stability in [jazz duos under delay and jitter](https://www.repository.cam.ac.uk/items/a15cc5a1-48d7-430b-914e-2af22e91263a). Networked duets provide hypotheses for local testing. They cannot establish the latency of an audio interface here.

1. First run a controlled stream with short stops, held notes, pickups, double-time, half-time, drifting tempo and a rest followed by a soft re-entry. Compare a steady clock, gradual phase correction and following every onset. Keep the snare clock independent of the bass cycle.
2. Vary detection and scheduling delay separately. Measure the distribution of onset error against the player, cumulative tempo drift, false entrances in rests, time to silence after a fresh pick and missed quiet returns. Compare automatic release to an optional explicit handoff. Test a dry interface with headphones before judging the result.
3. Use the same opening at a new tempo and in a genuinely separate performance. [Guitar-TECHS](https://arxiv.org/abs/2501.03720) documents direct signals, amplifier microphones and per-string MIDI. The earlier local overlapping-string example was a development case. Keep it separate from unseen players. Changing the speed of its waveform cannot show cross-player recognition.

### 14 · Decide when to change harmony

[Wu and colleagues’ ReaLchords](https://proceedings.mlr.press/v235/wu24c.html) investigates how online accompaniment can evaluate both harmonic and temporal fit. [ReaLJam](https://arxiv.org/abs/2502.21267) makes an anticipated plan visible to the musician. We can test the underlying musical questions with the existing symbolic brain.

Give the pianist three candidates over the same bass. Sustain the common tones, change one inner voice, or let a cadence change direction. Compare the same guest note played as a weak pickup, a strong arrival and a suspension held into the next bar. Penalize a wrong collision and a needless chord change separately. Only use observations available at the decision boundary. Record how much scheduled music has to be cancelled after a change of mind. Keep ambiguous harmony open when the bass or melody would make the proposed resolution unsafe.

### 15 · Test whether the band really listened

In [Coordination and Consonance Between Interacting, Improvising Musicians](https://pmc.ncbi.nlm.nih.gov/articles/PMC8412203/), Setzler and Goldstone compare mutually interacting musicians with a prerecorded partner. A similar control for Interval can separate an appealing arrangement from a response to a specific guest.

Use the same recent eight bars, harmony, seed, register, gain and instrumental roles in each trial. Change only the earlier ending. Compare the actual guest, a different equally busy guest, and a version with memory disabled. Randomize playback order and hide the labels. Ask which ending returned, then ask separately whether the resulting music belongs there. Include both long gaps and nearby returns. Compare intact rhythm with changed pitch, intact pitch with displaced accents and a genuinely unrelated idea. Include quiet ballad, dance and heavy examples. Keep the results separate by style.

The software checks in this session establish dependency on an earlier phrase under controlled inputs. The named listening pair is an illustration. A blind player study and an independent live performance remain outstanding. No tab collection, new recordings, model training or automatic publication were used.
