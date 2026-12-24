# 09D · Three Ways Home

The performance question is how a player can shape the *approach* to a chord differently once they know where the phrase is going. A louder master cannot answer that question.

## Listen first

In *Three Ways Home*, three four-bar stanzas share a tempo of 76, energy level 3, Gm9–C13 and the written upper notes B♭–G–A–C. The piano supplies the figures between those notes. The ending tag follows all three stanzas.

| Arrival | Third and fourth bars | Intended reading |
| --- | --- | --- |
| 0:06 | Dm9 → Dm9/C | Hold something back. The expected tonic slips away and the bass keeps descending. |
| 0:19 | Fmaj9/A → F7/A | Give the A some weight. Keep the line open while E moves to E♭ above the same bass. |
| 0:32 | Fmaj9 → F6/9 | Lean into C13, ease off on the root and let the last colours ring. |

The contrasts are interpretive choices. Another musician could plausibly build to a strong final resolution. The three stanzas also have different continuations. A separate test changes only the third harmony, keeping the fourth fixed, and checks velocity and onset of the preceding G.

## From listening to implementation

The acoustic rehearsal receives the actual tonic, mode, bass, sounding pitch classes, style and loop flag. It reads adjacent harmonies, then examines paths across three changes. A written break or an inactive piano splits the path. Loop wrap requires a looping arrangement. This reading is local to the optional memory rehearsal. Existing global harmony labels and backing parts remain intact.

| Cue | What the hands do |
| --- | --- |
| Major IV, minor iv, I or iii | Follow the falling third through all three chords. Give a ballad more weight on iv. In bossa keep the surrounding notes quieter. In neo-soul let the moving voice sing through a compact chord. |
| Jazz ii–V, half-diminished preparation, applied or altered dominant | Separate the pickup from the answer. Trace actual thirds and sevenths. Retain more energy if another dominant follows. |
| Chromatic substitute, backdoor approach, suspension | Distinguish the approach by bass direction and the available notes. Bring a moving inner note forward and shorten selected static notes. |
| Blues quick change, V–IV–I | Keep the tonic seventh at home and put weight behind the turn. Preserve the swung attacks. |
| Slash bass, stationary bass, moving seventh | Distinguish a continuing bass line from a settled root. Keep quieter common notes under the change and give a connected inner line more time. |

The model draws on the distinction between [blues harmony](https://viva.pressbooks.pub/openmusictheorycopy/chapter/blues-harmony/) and [ii–V–I motion](https://viva.pressbooks.pub/openmusictheorycopy/chapter/ii-v-i/), and the voice leading in [jazz substitutions](https://viva.pressbooks.pub/openmusictheorycopy/chapter/substitutions/). [Friberg and Battel on structural communication](https://kth.diva-portal.org/smash/get/diva2%3A1246182/FULLTEXT01.pdf) informed the separate controls for phrase shape, articulation and dynamics. The exact weights and genre choices are our own listening hypotheses.

The result is inspectable at `score.brain.ensemble.memory[i].expression`. Look at `enter`, `leave`, `path`, `thread`, `focus`, `weight` and `slope`. A thread describes a possible line in the harmony. It does not guarantee one uninterrupted physical voice. The player can restore up to two missing guide or colour tones at existing gestures when the register and other players leave room. The final F6/9 in *Late Ferry* now sounds D and G in the written bar before the tag.

## Evidence

Compared against 09C with the same backing scores and matched whole-track loudness within 0.2 LU. For each group of four bars, pick the bar with the highest mean stereo power in the isolated piano, excluding the appended tag. A third-bar peak occurred in 21 of 23 groups previously and 9 of 23 here. This diagnoses a fixed accent cycle. No distribution of peaks is a musical goal.

| Piece | 09C peak positions | 09D peak positions | 09D velocity 10th / median / 90th percentile |
| --- | --- | --- | --- |
| Paper Boats | 3 3 3 3 | 3 3 2 2 | .23 / .31 / .52 |
| Turn of Three | 3 1 3 3 | 3 1 2 2 | .25 / .36 / .58 |
| Late Ferry | 3 3 3 3 | 3 2 4 2 | .22 / .40 / .60 |
| After Hours | 3 3 3 3 3 3 | 3 1 1 3 1 1 | .25 / .39 / .60 |
| Half Light | 3 4 3 3 3 | 3 4 2 3 3 | .21 / .39 / .65 |

The five arrangements now use a stronger recorded layer on 19 of 700 non-tag strikes, up from 0 of 680. The more exposed neo-soul peaks deserve attention on speakers. The sampler, mic balance, sustain treatment and backing instruments in the studio retain their 09C settings. Live Jam uses its own sample player. The electric piano is unchanged. Current limits include a declared tonal centre, a small set of style families, and the lack of a player-selected emotional intention. Reassess with unfamiliar songs and longer modulating forms.

## Reproduce

Use the existing approved local banks, encoder and 09C reference files. Keep those files in place. The expression flag directs the new renders to the separate ignored `out/expression/` directory.

```sh
node --test dev/tests/brain_expression.mjs dev/tests/brain_phrasing.mjs
node dev/sound-lab/brain/expressive-audit.mjs --check
node dev/sound-lab/pianist/studio.mjs --expression 5 0 1 2 3 4
node dev/sound-lab/expression/compare.mjs --piano
node dev/sound-lab/pianist/phone.mjs --expression
```

The phone step checks regenerated scores against the recordings, verifies credits, and compares decoded samples before and after tagging. Only the six finished MP3 files are for Owner’s private listening folder.
