# Can the band listen?

## 01 / The experiment | Listen before reading

Play The Listening Test. A piano asks a short question over two bars from Jam. An electric piano takes the next turn. First, listen for the moment when it decides to leave you alone.

At 0:18 and 0:27 you hear two versions of the same exchange. Decide which pair you would rather keep playing with. Then decide which pair seems to follow the pianist. You can give different answers.

**The question for Interval** Can the band remember an idea from the opening, fit its answer to the current chord and give the floor back when you interrupt? This study tests those behaviours with written inputs. The answer key is on page 12.

## 02 / The field | What counts as progress?

A 2026 survey mapped 184 live music agents across research and performance videos. The field includes score followers, autonomous partners and systems a player steers directly. An impressive performance in one role tells us little about the others.

**Our bet** A player should be able to change a single musical decision and hear the band respond, while still recognizing the song several minutes later. That requires separate control over the groove, the form and the next playable note.

Interval’s first step is deliberately small. One keyboard player can change its answer. The drummer keeps time. A fixed chart tells the ensemble where it is going. The evidence can support an engineering claim about this setup. Artistic quality still needs musicians.

- [A Design Space for Live Music Agents, 2026](https://arxiv.org/abs/2602.05064)

## 03 / Improvisation | A partner with a voice

**George Lewis and Voyager** Lewis describes 64 independent MIDI voices organized into changing ensembles. Players can follow different inputs or pursue their own material. His account grounds those choices in Black improvisational practice, where several musical voices can hold the foreground.

**Planning and memory** Nika and colleagues describe musical scenarios that constrain what comes next at different time scales. IRCAM’s Somax2 lets performing agents draw on audio or MIDI collections while influencing one another.

**Design consequence** Separate the chart from the response. Give the drummer continuity and the keyboard room to disagree. An exact echo is one possible gesture. It cannot stand in for a musical conversation.

- [Lewis, Too Many Notes, 2000](https://eamusic.dartmouth.edu/~larry/algoCompClass/readings/george%20lewis/lewis.too_many_notes.pdf)
- [Nika et al., Planning Human-Computer Improvisation](https://www.icmc14-smc14.net/images/proceedings/OS19-B09-PlanningHuman.pdf)
- [IRCAM, Somax2](https://reach.ircam.fr/index.php/2024/01/27/somax2/)

## 04 / Time | Which clock should move?

B-Keeper follows live drum cues near expected beats. The ACCompanion follows a known piano score and adapts expressive timing. Both have useful evidence for where the player is in time. A syncopated soloist poses a different problem.

**Groove depends on relationships** Witek and colleagues found that intermediate syncopation produced the strongest movement and pleasure ratings in their drum-break study. In jazz experiments, a soloist delaying downbeats while aligning offbeats could increase perceived swing.

We keep the pulse fixed and place particular strokes around it. Late Checkout gives its snare and keyboard different delays. Those are musical choices to audition. Neither study supplies a universal timing recipe.

- [Robertson and Plumbley, B-Keeper](https://nime.org/proceedings/2007/nime2007_234.pdf)
- [The ACCompanion, IJCAI 2023](https://www.ijcai.org/proceedings/2023/641)
- [Witek et al., Syncopation and pleasure](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0094446)
- [Downbeat delays and swing, 2022](https://www.nature.com/articles/s42005-022-00995-z)

## 05 / Symbolic systems | What can the band know?

Notochord represents note attacks and releases as separate events. Its authors report MIDI responses below ten milliseconds. A held note illustrates why representation matters as much as speed. Its duration is unknowable when the finger first goes down.

**Two kinds of advance knowledge** The Anticipatory Music Transformer can fill passages around known musical events. ReaLJam predicts chords and distinguishes the near future already promised to a player from later choices it may revise.

Use known future harmony to shape a landing. Keep the player’s future actions private. Six musicians tried ReaLJam. Some noticed weak phrase structure and missed resolutions, a reason to test the end of the eighth bar explicitly.

- [Notochord, sections 3 and 6](https://arxiv.org/html/2403.12000v1)
- [Anticipatory Music Transformer](https://arxiv.org/abs/2306.08620)
- [ReaLJam, sections 3 and 4](https://arxiv.org/html/2502.21267v1)

## 06 / Audio models | Live audio has arrived

Google’s Magenta RealTime 3, introduced on 8 December 2026, listens to audio continuously and generates accompaniment with style and role controls. It works in 40 ms frames and predicts 320 ms ahead. The team identifies longer musical form as an open control problem.

**Read timing numbers carefully** LiveBand reports an average 43.6 ms of generation and decoding per 92.88 ms step on an RTX 3090 over 128 steps. That measures compute on a specific machine. It leaves the player’s total delay unanswered.

Streaming research separates how much current input is visible from how often outputs update. Longer chunks can improve throughput while slowing adaptation. Interval should measure missed attacks and unwanted overlap alongside speed.

- [Magenta RealTime 3, team announcement](https://magenta.withgoogle.com/magenta-realtime-3)
- [LiveBand, section 6.5 and table 5](https://arxiv.org/html/2606.03803v2)
- [Streaming Generation for Music Accompaniment](https://arxiv.org/abs/2510.22105v4)

## 07 / Agency | A rest can mean many things

In a study of free improvisation, paired musicians agreed much more about settling into a shared idea than about who had proposed one. A held note might invite a harmony, mark a climax or ask for silence.

**Give the player a reliable signal** The MIT jam_bot uses a foot switch to mark a prompt. Explicit handoffs can be expressive. Interval’s written turns provide one predictable option. An experimental second policy also looks for gaps without assigned turns.

Hsu and Sosnick observed how rapid responses could provoke increasingly fragmented playing. A seven-player Irish dance music pilot gave the strongest dynamic coupling the lowest average enjoyment. Both results are specific to their participants and repertoire.

- [H2H Music Improv, figure 4](https://arxiv.org/html/2608.13957v1)
- [The jam_bot, NIME 2026](https://nime.org/proceedings/2026/nime2026_73.pdf)
- [Hsu and Sosnick, NIME 2009](https://nime.org/proceedings/2009/nime2009_025.pdf)
- [Amerotti et al., NIME 2024](https://nime.org/proceedings/2024/nime2024_23.pdf)

## 08 / Evaluation | Can a recording fool us?

Setzler and Goldstone compared live jazz piano duos with pianists playing to recorded partners. Of 26 performers who rated the sessions, 21 rated the mutually responsive performances higher in quality. This was a human duet study.

**Test preference and influence separately** A recent melody-to-chord study showed how optimizing a harmony reward could reduce diversity. Its authors compared three anonymized systems with 12 experienced musicians and measured adaptation and agency separately.

We cross the same two answers between different calls. The groove, note inventory and sounds remain familiar. If the swapped version feels better, the response rule needs musical work even when it passes every software check.

- [Coordination and Consonance Between Musicians](https://pmc.ncbi.nlm.nih.gov/articles/PMC8412203/)
- [GAPT, section 4 and interactive study](https://arxiv.org/html/2511.17879v4)

## 09 / Inside Interval | What actually changed

The existing Partner already echoes, inverts and retrieves musical ideas. In a focused check, changing only the last note’s length left its answer unchanged in all 32 seeds. Changing that note’s pitch changed the result in 22. The tap parser infers a length from the next onset or turn boundary.

**New symbolic player** Each attack now opens a note. A matching release closes it. The keyboard waits, groups eligible notes and searches for a playable contour that fits the chord and approaches the next harmony.

Memory holds the opening idea and up to seven more turns. On the return, the old opening takes a new ending from the most recent call. A new attack cancels the rest of the proposal. Previously committed notes can still ring.

## 10 / Composing | Three ways to sit in

**Out of Frame** At 112 bpm, A, C and G open a pop tune in F. The bass leaves space around the chorus kick. Listen for the borrowed B-flat minor colour and then the C-sharp over A7. Take the first guest turn at 0:19.

**Late Checkout** At 84 bpm, piano chords fall behind the beat and the electric piano answers the guitar. The second chorus changes Em7 into a half-diminished chord. B becomes B-flat. Come in at 0:26.

**Parallax** At 120 bpm, count the verse in groups of 3, 2 and 2 eighths. Follow the same pulse into four. The low guitar takes the opening interval down an octave in the break. Start playing at 0:17.

The three phone charts leave real gaps. They play prerecorded audio and cannot hear what you play.

## 11 / A falsifiable test | Change one thing

We tried eight onset patterns in twelve keys with each of three playing styles. Each of the 288 cases used controlled variants. These are scripted checks of known rules, with no human participants.

**Release or hold** All 288 short calls drew a response. All 288 sustained versions kept the keyboard out. An interruption just after commitment left exactly one attack in every case. Suppressing every answer would fail the first check.

**Pitch or chord** Lowering the final pitch seven semitones changed all 288 answers. Changing the response chord from major ninth to minor ninth changed 268. The keyboard currently uses only chord tones. Shared tones allow identical answers.

## 12 / Answer key | What the keyboard heard

**0:00** The piano plays E, G, A. A short final note invites G, A, C-sharp over A7. At 0:04.5 the piano holds A and the keyboard waits out the turn.

**0:09** The pianist interrupts just after the first answer. The keyboard drops the other two notes. At 0:13.6 the question ends on D. The reply now lands on E.

**0:18 and 0:27** The first pair swaps the two responses. The second keeps each response with the phrase that produced it. The two pairs differ by less than 0.01 LU in the uncompressed master.

The crossover is a preference exercise. One order and two examples cannot establish that people can identify, or prefer, this system.

## 13 / Reliability | The hard part is the clock

On the fifth of eight passes through a real Jam arrangement, the last A7 became B7. The preceding bass pickup changed. The answer shifted from A, G, E, G to A, F-sharp, D-sharp, F-sharp. The drum events stayed fixed. This ran in a disposable copy of the arranger.

**A late attack** Muted Chrome trials reproduced the short, sustained and interrupted turns. In two runs the first attack came 3.52 ms late at 48 kHz. Adding a 50 ms reserve hit four of four targets in a separate run. That reserve also delays the response.

A deliberately induced 90 ms stall missed a target by about 84 ms. The test used marker signals. Device, microphone and instrument delays remain unmeasured. Production voice reuse also needs repair.

## 14 / Research agenda | What would convince us?

**First, earn the groove** Move scheduling off the busy interface thread. Check the rhythm under load. Fix the held piano note that an unrelated guitar release can still cut. Keep an uninterrupted backing option.

**Then, test real agency** With consent, invite performers to play against steady backing, matched replay and a responsive player in counterbalanced order. Include a hold, an interruption, a changed chord and an unannounced return. Repeat with a chart the developer never tuned against.

**Finally, give the band initiative** Let one instrument propose an idea. Track whether the player adopts it before passing it to another instrument. Test again after twenty minutes. Progress means the interaction stays recognizable, surprising and worth continuing.

The current study establishes a repeatable starting point. It makes no claim of a new state of the art.
