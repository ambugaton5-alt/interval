# Getting a guitar to break up well

14 December 2026 · [Sessions 06 listening guide and measurements](README.md)

Play the last four notes before 0:20 on *Slow Burn*, then the same length of music before 0:50. The first phrase needs a clean edge around a bend. The second needs the sound of the hand closing on the strings to survive two driven guitars. These two problems call for different amounts of bass entering the distortion, different compression and different treatment of the speaker.

The quality references are Archetype John Mayer X and Archetype Misha Mansoor X. This study uses published controls, interviews, hardware documentation, circuit analysis and our own listening tests. We had no direct plugin renders or matched hardware for comparison. The settings below are original listening choices for these pickups. They say nothing about the manufacturers’ internal code.

## 1. Preserve the distinction between touching and digging in

[John Mayer describes](https://www.guitarworld.com/features/john-mayer-in-his-own-words) using pedals to change sustain, volume and the guitar’s place in a mix. In the [Mayer X manual](https://neuraldsp.com/manual/archetype-john-mayer-x), the two Tealbreaker modes serve different jobs. The more neutral mode lets the amp’s own sound come forward. The mid-focused mode sheds some bass and can run with substantial pedal gain while staying near clean volume. The [parallel rig](https://neuraldsp.com/plugins/archetype-john-mayer) gives clean headroom, body and articulate mids different jobs across complete amplifiers.

**Practical starting point.** Play the same double stop three ways, softly, with a hard attack, then with the guitar volume backed down. Fix pickup calibration first. Bring up the pedal until the hard note just frays, then match the speaker level to the bypass sound. Listen for the quieter third in the double stop and whether the pick still changes the length of the note. Bring a quieter high-headroom path underneath if the attack has disappeared. Check polarity and timing before trusting the blend.

**In the render.** Edge and blues use two separate passes through the same family of complete RiffSmith Clean captures. One carries a clearer transient. The other has a progressively saturating pedal, a biased stage and supply compression before the capture. This arrangement borrows the principle of parallel headroom. There is no uncovered direct guitar in the output. The blues setting uses a short 61 ms repeat. In *Undertow* the existing effects sends stay fixed to isolate the change in drive.

## 2. Decide which frequencies are allowed to distort

[Zollner’s circuit analysis](https://www.gitec-forum-eng.de/wp-content/uploads/2019/02/poteg-10-08-05-4-tube-screamer.pdf) explains why a Tube Screamer can sound mid-forward without removing the entire lower part of a note. A high-pass response around 720 Hz applies to the additional gain in the clipping section. A linear contribution also passes through. [Chowdhury’s Klon study](https://arxiv.org/abs/2009.02833) describes another use of separately filtered feed-forward paths and clipping. The circuits have distinct gain laws. Neither suggests one universal shelf after a clipper.

**In the render.** A one-pole split feeds a smooth saturator alongside a scaled direct term *before* the amplifier. The split is 265 Hz at the edge of breakup and 720 Hz for the blues lead. The rock voice admits more unfiltered signal. The metal voices give the filtered path more weight. Trimming after clipping can darken a hard sound, but cannot remove the extra sum and difference frequencies already made by low notes interacting with higher notes.

## 3. Give rock and lead separate ways to sustain

[Marshall’s vintage setup notes](https://www.marshall.com/gb/en/backstage/articles/recreating-hendrix-inspired-tones) describe mixing a brighter and a rounder channel and using the instrument volume to control breakup. The [DAFx gray-box study](https://www.dafx17.eca.ed.ac.uk/papers/DAFx17_paper_35.pdf) places filtering around successive nonlinear blocks. This gives a useful engineering distinction between what starts clipping first, what the next stage receives and how the power section responds.

**In the render.** The rock, lead and heavy paths use three asymmetric stages with evolving bias, coupling filters and separate drive, then a power stage with short-term feedback and a slower load-dependent ceiling. These are simplified, musical approximations. Rock backs away from the third stage so the bass moving against an open string still reads as two notes. The lead compressor gives the decaying bend a little more level going into the pedal. Early versions compressed a 24 dB input change to about 0.3 dB on the 220 Hz test. The final version gives 8.37 dB. The lead remains more compressed than the rhythm sound, by design.

[Neural DSP’s gate guidance](https://neuraldsp.com/getting-started/tips-for-using-your-plugin) highlights the danger of chopping off sustain. Our gate runs only on the two rhythm voices. The lead bend finishes on its own. Check a soft pickup immediately after a held note as well as silence between strokes.

## 4. Separate a precise attack from a big low end

The [Mansoor X manual](https://neuraldsp.com/manual/archetype-misha-mansoor-x) distinguishes pedal attack, drive and volume, separates rhythm from lead, and distinguishes power-stage behaviour from final output. Raising Precision Drive Attack reduces the bass the amp sees. [Mansoor’s account of palm mutes](https://www.musicradar.com/artists/misha-mansoor-talks-signature-jackson-juggernaut-periphery-tone-seeking-and-why-he-needs-guitar-lessons) also makes a case for enough gain to keep low-mid energy after the pick. These are compatible choices. The [Peavey invective.120 manual](https://assets.peavey.com/literature/manuals/118955_36672.pdf#page=4) provides a hardware example of input conditioning and separate low and high power-stage damping controls.

**Practical starting point.** Alternate short mutes, an open fifth and a deliberate gap. With the gate down, raise the boost level and remove just enough low end before the preamp to separate consecutive mutes. Bring back weight later. Sweep the low resonance against the kick and bass, then try the guitar alone. Back off if the previous note is still swelling over the next attack. Bring in a gate only if the spaces need it. Test a higher string through the same rig before deciding the low sound is finished.

**In the render.** The heavy front end uses a 645 Hz split in the pedal branch, moderate low shelving and interstage coupling. The post-speaker response around 104 Hz on six-string and 94 Hz on the lower pair eases off as energy builds. The centre frequencies follow these recordings. They are unrelated to a claimed knob position on a commercial amp. The F♯1 section still uses processed lower sources. A native extended-range player would test different pickup behaviour, pitch movement, mute depth, release and string noise.

## 5. Treat speaker, microphone and double tracking as part of the instrument

[Celestion’s mic and mix notes](https://www.celestionplus.com/ir-mic-mix-info/) document multiple close positions, independent room tracks and different blends for high and low gain. Its [Vintage 30 specification](https://celestion.com/product/Vintage-30/) gives a nominal response range. The recorded angle, cabinet, amplifier and room still matter. A single steep low-pass at the stated top frequency will miss those details.

The [EG-IPT recording documentation](https://zenodo.org/records/15205644) specifies a Gibson SG, EVH 5150 III 50 W 6L6, Mesa 4×12 V30 and a Shure SM57 at 2.5 cm. The previously approved local files include three matching pickup and SM57 pairs. Following the [H1 frequency-response method](https://www.svibs.com/resources/ARTeMIS_Modal_Help_v7/Frequency%20Response%20Function%20estimation.html), we estimated one linear transfer for the **whole recorded chain**. It includes the amplifier’s clean voicing and any differences between the direct and mic recording paths. It cannot identify a separate cabinet or reproduce that amp’s high-gain channel. We place the original nonlinear stages before it. We never stack it on the RiffSmith amp-and-cab captures.

[Neural DSP’s mixing guide](https://neuraldsp.com/getting-started/how-to-mix-electric-guitars) recommends closely played independent doubles. The last two phrases of *Slow Burn* use separate note schedules, source selections, durations and amp states. At 0:40 the pair uses separately recorded guitars. At 0:50 it uses two derived parts. The stereo image narrows and the final section loses 1.33 LU in mono. The listener still needs to judge that trade on speakers.

## 6. Measure the nonlinear path, then listen in context

[Kahles, Esqueda and Välimäki](https://acris.aalto.fi/ws/portalfiles/portal/34665796/ELEC_Kahles2019_Oversampling_JAES.pdf) show why filter design matters to oversampled clipping. Their hard-clipping experiment does not certify our processor. Our custom stages run at 192 kHz between a matched interpolator and decimator. Both NAM instances stay at their required 48 kHz. Feeding them a lower voltage and restoring level afterwards reduced nonharmonic residual on the loud 3.8 kHz probe by about 13–15 dB in the two blues paths. The residual includes any modulation or numerical noise. A single sine cannot establish how a chord sounds.

Listen to the dry part first, then the drive alone, then the same part in the band. Keep input fixed, level-match after the speaker, and check the room tail with the backing removed. In this round the apparent loss of lead dynamics was real. The high-frequency test initially over-reported residual on the measured route because it included the end of a finite render. Keeping the measurement window clear of both ends removed that error. [Results and reproducible checks](README.md) separate these measurements from the listening verdict.
