# Ensemble research digest

Compiled 21 December 2026 for the virtual-band engine.

**How to read it.** Each bullet runs: finding, then `→` the design decision it could inform, then the source, then confidence. Every linked page was opened. Where a number comes second-hand, through a review in an opened source, the bullet says so. Lines marked *(derived)* are my own arithmetic or proposal, not a published result. Confidence is about transfer to a band behind a guitarist, not only about the quality of the study.

## 1. Ensemble timing

1. **Soloists place downbeats late and offbeats with the band.** In 456 transcribed solos the typical downbeat delay is about 30 ms, or 9% of a quarter note, at medium tempo (~150 bpm). It shrinks as tempo rises. Offbeats stay with the rhythm section. For jazz musicians, the odds of a higher swing rating were 7.48 times greater with that treatment than with the quantised original. Delaying *every* note by the same amount gave no benefit (p = .44).
   → Lead and answering voices get a position-dependent offset: on-beat eighths about +9% of a beat, offbeats 0. Never implement "laid back" as one global delay on a swung lead.
   Source: Nelias et al. 2022, https://www.nature.com/articles/s42005-022-00995-z
   *High for swung lead lines at roughly 100–200 bpm. Small rating sample, and annotation error is around 20 ms per onset. The authors separate this effect from the audible laid-back style.*

2. **Ride swing ratio is not a constant.** Three professional drummers held about 2.2:1 at beat lengths above ~350 ms (slower than ~170 bpm). The ratio then fell roughly linearly between 350 and 250 ms (170 to 240 bpm). Each drummer was very consistent, and they differed from each other. A wider set of recordings runs from about 3.5:1 when slow to about 1:1 when fast, with the short note near 100 ms, though the first study found no firm 100 ms floor.
   → `swing(beatMs)` is flat above 350 ms and falls below it. Shuffle and slow-swing personas may go above 2.2:1. Give each persona a fixed personal offset, not a per-bar random one.
   Sources: Honing & de Haas 2008, https://mcg.uva.nl/mcg-2023/papers/honing-haas-2008.pdf ; Friberg, https://acoustics.org/pressroom/httpdocs/137th/friberg.html
   *High for jazz ride. Only three players; the Friberg page is a lay summary of a paywalled paper.*

3. **Soloists swing less than drummers.** Most soloists in the 456-solo set stay under 1.5:1, rising to about 160 bpm and then falling. A separate corpus of 300 piano-trio tracks gives soloists a mean near 1.27:1 *(derived from a log2 ratio of 0.34)*.
   → Keep separate swing values for ride and lead. Bullet 1 makes the two compatible: late downbeats with shared offbeats give the lead a lower ratio without flams on the "and".
   Sources: Nelias (above); Cheston et al. 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC11557239/
   *High for jazz. Do not apply to Texas shuffle, where bass, kick, snare and ride lock together (bullet 32).*

4. **The soloist sits behind the band by a stable, personal amount.** Trio pianists play 4.5% of a quarter after the bass (SD 9.7) and 6.0% after the drums (SD 9.3). Individual means run from 2.0% (Junior Mance) to 10.4% (Bud Powell) behind the drums.
   → Make lag a player trait in percent of a beat. It also sets the expected guitarist offset: a human note 5% late is normal, not evidence of a slower tempo.
   Source: Cheston et al. 2024 (above)
   *High for jazz piano trios (mean 195 bpm). Untested for blues guitar.*

5. **The rhythm section barely follows the soloist.** Coupling coefficients: pianist corrects towards the drums 0.59 and the bass 0.40. Bass and drums correct towards the pianist 0.15 and 0.14. Tempo slope across a performance is close to zero (+0.02 bpm per second), and tempo stability is about 26 ms.
   → Hold the clock. If tempo-follow is offered at all, cap correction near 0.15 of the observed error per beat and never react to one note. In play-along mode use 0.
   Source: Cheston et al. 2024 (above)
   *High as a direction, medium as a constant. The model describes timing only.*

6. **Bass and ride agree on average; the foot hi-hat leads.** In measured trios the bass–ride mean difference is about 2 ms. The foot hi-hat lands 2–26 ms ahead of the pulse. Listeners preferred versions with asynchronies *reduced* to under 19 ms, over both the original and full quantisation.
   → Bass-to-ride mean offset 0–5 ms, foot hat about −8 ms, and a hard ceiling of 19 ms on any intended rhythm-section spread.
   Source: Hofmann, Wesolowski & Goebl 2017, https://pmc.ncbi.nlm.nih.gov/articles/PMC5706983/
   *High for swing. Values vary by pairing of players. Listeners tolerated more with a saxophone on top.*

7. **Original microtiming is optional; exaggeration is harmful.** With swing at 150 bpm and funk at 100 bpm, quantised and original timing were rated equally high for groove. The fitted peak sat near 40% of the performed deviations. Expanding them by 40% irritated experts, and by 80% irritated everyone.
   → Scale any captured human timing template by about 0.4–0.6. Do not expose a "humanise" control that goes past 1.0. Look elsewhere for groove.
   Source: Senn et al. 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC5050221/
   *High. It agrees with its own reviews of Davies 2013 (large deviations rated worst) and Frühauf 2013 (up to 25 ms displacement lowered groove at 120 bpm). I did not open those two papers.*

8. **Shifts inside the kit hurt; bass-against-kit shifts barely register.** Moving the whole bass by ±8, 16 or 24 ms against quantised drums had no measurable effect. A fixed snare displacement of the same size lowered enjoyment and raised irritation. Mean performed deviations were 27 ms in the swing excerpt and 16 ms in the funk excerpt.
   → Spend the timing budget on player-against-player feel. Keep kick, snare and hat tight to each other, and make any snare lag small and genre-specific.
   Source: Senn et al. 2017, https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01709/full
   *High. Effects are small, with two excerpts.*

9. **Backbeat delay is smaller and rarer than folklore says.** Across 14 early funk grooves, seven delays were low-level, five imperceptible, two absent, and four grooves placed a backbeat early. Charlie Watts's beat 2 averaged 2.4% of a beat late in 1967–73 and 0.4% outside it. Beat 4 averaged 1.7% and 0.6%. Drummers *asked* for a laid-back feel at 96 bpm delayed the snare 17.4 ms, or 2.8% of a beat *(derived)*.
    → Default snare delay 0. A "laid-back" persona gets 1.5–2.5% of a beat on beat 2, less on beat 4, and never more than about 2.8%. Funk may place beat 4 slightly early.
    Sources: Ainsworth 2025, https://www.gmth.de/zeitschrift/artikel/1224.aspx ; Carter & von Appen, https://tnp.mtsnys.org/assets/articles/carter-von-appen/carter-von-appen.pdf
    *High as description of these recordings. Watts's own hit-to-hit SD is 10–20 ms, so a mean is not a per-hit rule. The 17.4 ms is Danielsen et al. 2015 as reported by Carter & von Appen.*

10. **Funk sixteenths swing lightly, by song.** Measured ratios: Cold Sweat and Funky Drummer 1.07:1, Cissy Strut 1.3:1, Funky President 1.6:1, Papa Was Too 1.8:1. None reached 2:1. The only truly straight one used a drum machine.
    → Expose sixteenth swing as a per-tune value from 1.0 to 1.8. Default funk 1.1–1.3. All players must share it.
    Source: Ainsworth 2025 (above)
    *High. Fourteen grooves, 1967–74.*

11. **How small a timing change can be heard.** With dense hi-hats, drummers detected sixteenth swing at about 8 ms displacement and non-drummers at about 18 ms. With sparse hats, 14 and 31 ms. Displacement in milliseconds, not ratio, is the stable threshold across 60–140 bpm.
    → Ignore differences under about 5 ms *(derived)* and let timing regressions alarm at 8 ms. Denser hats make swing more obvious.
    Source: Frane & Shams 2017, https://docdrop.org/download_annotation_doc/swing-density-2017-z7zg5.pdf
    *High for swing in drum patterns. 8 drummers, 14 non-drummers. Thresholds varied widely between people, and the authors warn that finer swing might still be felt.*

12. **Human drift is small and correlated.** Beat-interval SD without a click was 14.3 ms in jazz and 11.9 ms in rock and pop. With a click it was 14.6 and 9.2 ms. Deviations are correlated over long spans, not independent.
    → Generate timing variation as a slow correlated process (AR or 1/f) at 5–9 ms SD, clamped by bullet 6. White noise is the wrong model.
    Source: Sogorski, Geisel & Priesemann, https://pmc.ncbi.nlm.nih.gov/articles/PMC5783353
    *High for the statistics. Reduced SD is a proposal based on bullet 7.*

## 2. Groove and syncopation

13. **Medium syncopation wins.** Fifty drum breaks at 120 bpm gave an inverted U for wanting to move (R² = .35) and pleasure (R² = .43). Medium beat low, and low beat high. Onset count did not explain it.
    → Score each groove with a syncopation index and aim for the middle band. Add intensity by moving onsets off the grid's strong positions, not by adding notes. Always keep a steady timekeeping layer.
    Source: Witek et al. 2014, https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446
    *Medium–high. A steady eighth hi-hat was present throughout.*

14. **With patterns taken from real records, the syncopation effect nearly vanishes.** Across 248 reconstructed drum patterns and 665 listeners, syncopation explained 1.0% of variance and event density 1.1%. Microtiming, beat salience and variability explained nothing measurable. Liking the style explained 12.3%.
    → Do not optimise a single groove score. Genre fit and sound will dominate a player's response. Use syncopation as a guard-rail against extremes.
    Source: Senn et al. 2018, https://pmc.ncbi.nlm.nih.gov/articles/PMC6025871/
    *High. It tempers bullet 13 directly.*

15. **Rhythm drives groove; harsh harmony spoils it.** Low and medium chords (triads, four-note chords with extensions) were rated alike. Chords containing a ♭9 interval lowered pleasure and weakened the rhythm's effect. Medium rhythms were claves.
    → Extensions are free in groove music. Block an exposed ♭9 between chord tone and extension, except where the chart calls for it (7♭9).
    Source: Matthews et al. 2019, https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0204539
    *High for single repeated chords. Not tested in progressions.*

16. **A late low note is less noticeable than a late high one.** Listeners tolerated a low tone lagging a high one better than the reverse. The same study refuted an earlier claim (tapping shifted 14 ms after an early low tone, 11 ms after an early high one) that low pitches are timed more precisely.
    → When bass and ride must separate, put the bass behind, not ahead. Do not justify a bass-led clock with "low notes are timed better".
    Sources: https://pmc.ncbi.nlm.nih.gov/articles/PMC5293018 ; Hove et al. 2014, https://pmc.ncbi.nlm.nih.gov/articles/PMC4104866
    *Medium. Laboratory tones, not instruments.*

## 3. Turn-taking and interaction

17. **Do not echo the soloist's licks.** Motivic exchange is only intermittent in jazz. Rollins, Donaldson, Monk and Gillespie are all on record objecting to accompanists who copied or fed them. What is constant is shared tempo and dynamics, and usually shared intensity and style.
    → Three layers with different duties. Time and dynamics: always. Intensity and density: over sections. Motif quotation: rare, budgeted, and only in the player's gaps.
    Source: Givan 2016, https://www.mtosmt.org/issues/mto.16.22.3/mto.16.22.3.givan.php
    *High as musicological evidence. No published rate for "rare"; I suggest at most one quotation per chorus (derived).*

18. **Follow density over seconds.** Professional duos matched each other's onset density, more strongly when both could hear each other. They also harmonised with what the partner had *just* played. Most players rated mutual duets better (21 of 26 for quality, 23 of 26 for coordination).
    → Drive comping density and dynamics from a smoothed 2–8 s window of the guitarist's activity. Move towards it, not opposite it, except in explicit call-and-answer. The mic must actually matter: players noticed one-way partners.
    Source: Setzler & Goldstone 2020, https://pmc.ncbi.nlm.nih.gov/articles/PMC8412203
    *High for direction. Free improvisation by two pianists, without chart or roles. Window length is my range.*

19. **Turn gaps in conversation are about 170–190 ms.** Mode 169, median 168, mean 187, SD 448 ms. Reluctant replies come later, around 300 ms.
    → In free-time exchange, an answer within ~200 ms of a clear ending feels prompt, and over ~300 ms reads as hesitation. In tempo, the next strong beat matters more than milliseconds, so quantise the entry to the beat.
    Source: Roberts, Torreira & Levinson 2015, https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00509/full
    *Medium–low transfer. Speech, not music. I found no opened study measuring gaps in traded fours.*

20. **Latency has a usable window.** With one-way delays of 1–78 ms, clapping duos slowed progressively above about 12 ms. Very short delays sped them up. Tempo was neutral at roughly 6–15 ms and clearly dragging above 20 ms.
    → Audible band-to-guitarist delay should stay under ~15 ms. The band must run on its own clock and never chase the delayed mic signal, or tempo will sink. Compensate measured input latency before judging the player's timing.
    Source: Cáceres 2013 (Stanford thesis), https://ccrma.stanford.edu/~cc/153resources/theses/jpc_thesis-augmented.pdf
    *High for mutual human coupling. A fixed-clock band removes most of the deceleration risk.*

21. **Jitter costs as much as latency.** Players rated 0 ms above 20 ms, and also above 10 ± 3 ms, on six quality measures. A steady 10 ms was not penalised.
    → Schedule on the audio clock with sample-accurate starts. Prefer a stable larger buffer to a smaller unstable one. Monitor jitter separately, with a target under 1 ms *(derived)*.
    Source: Jack, Stockman & McPherson 2016, https://instrumentslab.org/data/andrew/jack_am2016.pdf
    *High. Struck digital percussion.*

## 4. Computational improvisers

One line each: mechanism, then the weakness for a chart-aware live band.

22. **Commit and lookahead work, tested with players.** ReaLJam plans 4 beats ahead and freezes ("commits") part of that plan. Zero commit gave rapid, unnatural chord changes. A 4-beat commit was stable. Eight beats of listening first made the opening chord fit. Users rated enjoyment 4.3 of 5, but adaptation and control only 2.7, and the system had little sense of 4- or 8-bar form. StreamMUSE adds a sizing rule: generated length must cover the update interval plus the 95th-percentile round trip.
    → Commit horizon of one bar for harmony and pattern, with free replanning beyond it. Horizon ≥ replan interval + p95 planning time, and log every miss. Show upcoming chords. Fix the reported weakness with explicit form, which our chart already supplies.
    Sources: ReaLJam 2025, https://arxiv.org/pdf/2502.21267 ; StreamMUSE, https://arxiv.org/pdf/2606.11886
    *High relevance, small study (6 users).*

23. **Fast phrase-end detection is solved; musical continuation is not.** The Continuator declares a phrase over after a short silence, replies about 30 ms after the last note (40 ms worst), and re-weights its variable-order Markov tree by fitness to the partner's last notes.
    → Copy the idea of style model × context fitness with one blend control. Do not copy the 20 ms threshold: a guitarist breathes longer than that. Require silence *and* a plausible phrase end or bar position.
    Source: Pachet 2002, https://www.francoispachet.fr/wp-content/uploads/2021/01/pachet-02-icmai-final.pdf
    *High. Weakness: no chord chart or form, and it stops when the user plays.*

24. **Other systems.**
    - **Somax2:** agents navigate a corpus and recombine it while listening. The page documents no chart or form handling. https://reach.ircam.fr/index.php/2024/01/27/somax2/
    - **ReaLchords:** an online model, refined by reinforcement learning, that recovers after a bad chord. It invents chords for a melody rather than honouring a chart. https://arxiv.org/pdf/2506.14723
    - **Notochord:** event-by-event model answering in under 10 ms. No explicit chord or form state. https://arxiv.org/pdf/2403.12000
    - **Magenta RealTime 2:** 2.4B-parameter audio model, 40 ms frames, ~200 ms control latency. Not chart- or section-aware, and listening to live audio is listed as future work. https://magenta.tensorflow.org/magenta-realtime-2
    - **GenJam:** evolves licks genetically to improvise over changes. Only abstract pages opened; its fours-trading mechanism is unverified here. https://ojs.aaai.org/index.php/AIIDE/article/view/12642
    - **Voyager:** a non-hierarchical improviser that mixes response with independent behaviour. Not built for form or changes. https://www.sfu.ca/pasquier/IAT-811/Files/Students/voyager.pdf (slides quoting Lewis)
    - **Band-in-a-Box RealTracks:** splices multi-bar studio recordings to follow typed chords, with shots, holds and pushes from the chart. Phrases are fixed recordings, and nothing listens. https://www.pgmusic.com/manuals/bbw2026full/chapter7.htm
    - **Logic Session Players:** style presets, selectable patterns and parameters that follow a chord track, one region per arrangement marker. The opened guide describes editing and regenerating, not reacting to a live player. https://support.apple.com/en-am/guide/logicpro/lgcpbf624405/mac
    → The open ground is the combination: chart and form known, listening on, and per-player memory across sections. Take from Band-in-a-Box its chart-level notation for shots, holds and pushes.
    *Medium. Weaknesses are read from what the opened pages say or omit.*

## 5. Voice leading and voicing

25. **The 3rd and 7th are the chord.** Smither treats the 3rd–7th dyad as the primary harmonic object. In ii–V–I each 7th falls a half step to the next 3rd. Moves larger than a whole step are unlikely to be heard as voice leading.
    → Voicing search: fix the guide tones first, cost each move, and reject over 2 semitones when a closer option exists. Add colour tones afterwards. This gives rootless voicings directly when a bass is playing.
    Source: Smither 2019, https://www.mtosmt.org/issues/mto.19.25.2/mto.19.25.2.smither.html
    *High for functional jazz and soul. Power-chord genres need a different rule.*

26. **Rhythm guitar can be one or two notes.** James Chirillo, who played this role with Benny Goodman's last band, says Freddie Green often sounded one note on the fourth string. It formed a tenor line above the bass, with two- and three-note chords at slower tempi.
    → With bass and keys present, let the guitar play a connected inner line on the D string (about D3–A3, derived) instead of a full grip. It is the cheapest fix for a muddy band.
    Source: https://m.freddiegreen.org/technique/chirillo.html
    *Medium. First-hand opinion. The "one-note" account is disputed elsewhere on the same site.*

27. **Low close intervals are rough for a physical reason.** Maximum roughness falls at 25% (Plomp & Levelt) to 40% (Greenwood) of a critical band. Critical bands span more semitones in the bass, and older estimates are too wide below 500 Hz. Huron also derives the usual part-writing rules from hearing: tonal fusion, pitch proximity, co-modulation and spacing.
    → Low-interval limits should tighten going down. Proposed starting limits *(derived, tune by ear)*: below C3 only 5ths, octaves and 10ths; thirds from about C3; seconds from about E3–G3. To separate two players, avoid parallel octaves and fifths between them; to fuse them (unison riff, horn stab), use those on purpose.
    Sources: Huron, https://auditory.org/postings/1999/234.html ; https://auditory.org/asamtgs/asa93ott/4aMU/4aMU2.html (abstract)
    *High for the mechanism, low for my note names. The original papers could not be opened.*

## 6. What makes a motif stick

28. **Contour carries identity.** Short-term recognition of transformed melodies (chance .50): inversion .70, retrograde .64, retrograde inversion .55. Listeners told a transposed copy from a random melody (.89), but hardly from a same-contour variant (.58). An exact transposition and a scale-shifted version were indistinguishable (~.48).
    → Vary by keeping contour and rhythm while changing pitches to fit the chord. Diatonic shifting is safe. Use inversion sparingly. Do not expect retrograde to be heard as the same idea.
    Sources: Dowling 1972, https://bpb-us-e2.wpmucdn.com/labs.utdallas.edu/dist/f/100/files/2021/03/1972.pdf ; Dowling & Fujitani 1971, same folder `/1971-1.pdf` ; Dowling 1978, same folder `/1978-2.pdf`
    *High. Short unaccompanied melodies, tested within seconds.*

29. **Rhythm alone is not enough, and leaps are rare.** For familiar tunes: intact 99% recognised, contour kept 59%, contour plus relative interval size 66%, contour destroyed 28%, rhythm alone 33%. In songs, leaps are only 13% of intervals (heptatonic) or 4% (pentatonic), and about half fall at phrase starts, pickups or repeated patterns.
    → A motif similarity score should weight contour first, relative leap size second, rhythm third. Never count a rhythm-only match as "the band remembered your idea". Lead generator prior: about 85% steps and repeats, with leaps at phrase starts.
    Source: Dowling 1978 (above), which also summarises the earlier familiar-tune tests
    *High for well-known tunes. The leap counts are vocal; blues guitar needs its own prior.*

30. **Two hearings can last a week, and transposition fades as a cost.** Melodies heard twice were still recognised after 10 minutes, a day and a week (AUC about .82–.88). A 6-semitone shift hurt at 10 minutes (.86 to .77) but not after a week. Changing timbre hurt at every delay.
    → State the opening motif at least twice, in the same register and sound, before developing it. Later reprises may move key, but should return to the original timbre when recognition matters.
    Source: Schellenberg & Habashi 2015, https://sites.utm.utoronto.ca/sites/sites.utm.utoronto.ca.glenn_website/files/download/SchellenbergHabachi2015.pdf
    *High. Piano-like laboratory melodies.*

31. **Recognisable hooks are prominent, conventional and repetitive.** In a recognition game with 1,715 song segments, vocal prominence was the strongest predictor. More conventional timbre and melody helped, and so did melodic repetition.
    → For a head or hook: a clear lead voice, ordinary sound, few pitch types, internal repetition. Keep novelty to one dimension at a time.
    Source: Van Balen et al. 2015, https://archives.ismir.net/ismir2015/paper/000148.pdf
    *Medium. Pop recordings. Fixed effects explain about 10% of variance.*

## 7. Genre practice worth encoding

32. **Texas shuffle.** Guitar bass notes fall on the beats, chords only on the upbeats, on the top strings with upstrokes, choked on the next beat. The fretting hand mutes so that a full rake sounds only the intended strings. Bass, kick, snare and ride lock to one shuffle. Bass notes are longer under ride and shorter under hi-hat.
    → Model rakes and chokes as real events with very short decay. Link bass note length to the cymbal choice. Share one swing value across the whole band (unlike bullet 3).
    Sources: https://www.guitarworld.com/lessons/blues-power-texas-boogie-stevie-ray-and-shuffle ; https://hub.yamaha.com/guitars/bass/how-to-play-shuffles-on-bass
    *High as practice. No measured ratios.*

33. **Slow blues lead: use the lyric form.** A very short phrase lands on beat 1 of bar 1, and a longer one answers it across bar 2. Leave bars 3–4 mostly open or fill them with rhythm hits. Repeat the line with small changes in the second four bars, then answer.
    → Phrase planner for 12-bar tunes: about 2 bars on, 2 bars off, AAB. When the band answers the guitarist, bars 3–4, 7–8 and 11–12 are the natural slots *(derived)*.
    Source: David Hamburger, https://www.premierguitar.com/lessons/blue-horizons-the-lyric-form
    *High as practice. This is the most useful rule here for "can I get in?".*

34. **Walking bass (48 transcriptions, over 50,000 notes).** 67.9% of chord changes get the root. 62.8% of bars are four plain quarters. Approaches: a semitone from above 26.8%, a semitone from below 21.0%. Steps are 47.5% of motion. The line changes direction every 2.46 notes on average. The commonest four-note cell makes up only 4.6% of cells.
    → Direct priors for the bass generator. A test can check generated choruses against all six numbers. The low cell share is an anti-repetition target.
    Source: FiloBass 2023, https://arxiv.org/pdf/2311.02023
    *High. Several professional bassists, but all on play-along recordings, so probably plainer than live playing.*

35. **Funk, soul and Chic-style guitar.** Cory Wong on Nile Rodgers: the hand keeps constant sixteenths, with each stroke either chord, mute or silence, on small voicings. Rodgers ties funkiness to giving less information. Bootsy Collins: state the One, then be free. Steve Cropper: guitar on the backbeats only, locked to the drummer's hand.
    → Model rhythm guitar as a continuous 16-stroke hand with a three-state mask, so ghost notes come from motion. Beat 1 is mandatory for the bass. A soul preset may reduce the guitar to 2 and 4, glued to the snare.
    Sources: https://www.guitarworld.com/lessons/artist-lessons/cory-wong-on-what-he-learned-from-nile-rodgers ; https://www.guitarworld.com/features/nile-rodgers-to-me-the-less-information-i-throw-at-you-at-once-the-funkier-something-sounds ; https://guitarworld.com/features/bootsy-collins-james-brown-said-son-just-slow-down-and-give-me-the-one ; https://www.songfacts.com/blog/interviews/steve-cropper-booker-t-mgs-blues-brothers
    *High as practice.*

36. **Progressive metal and djent.** Odd-length riff loops run against an explicit 4/4 kept by quarter-note cymbals and backbeat snare. The loop is cut at the end of an 8-, 16- or 32-bar section so the new riff lands on the downbeat. The kick doubles the guitar attacks.
    → Composer rule: loop length of 3, 5, 7 or more units, truncated at the section boundary, with the cymbal never following the riff. This also keeps the guitarist oriented.
    Sources: Lucas 2018, https://mtosmt.org/ojs/index.php/mto/article/view/231/20 ; Garza 2021, https://mtosmt.org/ojs/index.php/mto/article/view/648/144
    *High.*

37. **Other genres, in brief.**
    - *Maiden-style metal:* gallop, with the lead line stated in unison and then harmonised, mixing thirds and fourths. https://guitarworld.com/news/esp-school-of-metal-guitar-how-to-play-guitar-like-iron-maiden *(Medium; a lesson "in the style of".)*
    - *Reggae one-drop:* snare and kick together, with an eighth-note hat. The skank is doubled relative to rocksteady, and the keyboard bubble fills. https://factmag.com/2016/04/02/santa-davis-flying-cymbals-reggae-drummer-interview *(High; the drummer's own account.)*
    - *Bossa:* thumb on steady half notes. The one-bar figure starts with hits on 1, 2 and the "and" of 3, and opens to a two-bar pattern as the tune develops. https://publish.illinois.edu/illinoisjazzguitar/2017/10/22/bossa-nova-guitar/ *(Medium; a teacher's reading of one record.)*
    - *Afrobeat:* four limbs with four parts, and an actively played hi-hat pedal. https://daily.redbullmusicacademy.com/2013/08/when-tony-met-fela *(High.)*
    - *Train beat:* even sixteenth snare stream with accents clearly separated from ghosts. Consistency is the point. https://pas.org/pas-blog/country-music-grooves-variations-on-the-classics/ *(High.)*
    - *Neo-soul:* play it as accurately as possible, then place a deliberate glitch. https://www.yamaha.com/allaccess/artists/issue2-thompson_ahmir.asp?issue=issue2 *(High as intent; no published ms figure opened.)*
    - *House and tropical house:* producer swing settings of about 22–40%, where 100% is triplet. https://www.cambridge.org/core/product/BBC410F9849DB982AEBFACEA14D38F32/core-reader *(Medium; one producer team.)*
    → Encode each as a role contract (who owns the pulse, who owns the offbeat, who may vary), not as one pattern.

## 8. Loudness and mix

38. **The lead equals the rest of the band.** Across about 60 engineers and 900 number-one singles, the lead sits about as loud as everything else summed. It sits 3–8 LU above any single part, held at a constant difference. In a separate multitrack study, lead vocal was −2.7 ± 1.6 LU relative to the full mix.
    → When the generated lead plays, target lead ≈ sum of the band. When the *guitarist* is the lead, leave that space empty: drop the band's own melodic parts by 3–8 LU and do not fill it. Ride the level, do not compress harder.
    Sources: Pestana & Reiss 2014, https://joshreiss.github.io/documents/2014/Pestana%20Reiss%20-%20AES53.pdf ; De Man et al. 2014, https://archives.ismir.net/ismir2014/paper/000293.pdf
    *High for vocal pop. Applying it to a live guitarist is an inference.*

39. **Placement, space and spectrum.** Kick, bass, snare and lead centred. Little width below 200 Hz. Other parts off-centre, with about a third of pan positions hard. Reverb return about 9 LU under the dry sound, with a send band of roughly 200 Hz–5 kHz. No support for high-passing everything. Average hit spectra fall about 5 dB per octave from 100 Hz to 4 kHz, more steeply above, with a sharp cut below ~60 Hz. Genres differ reliably only in the low end.
    → Default pan and reverb table for the mixer. Comping guitar and keys go to opposite sides. Check each render: flag a 100 Hz–4 kHz slope outside about −4 to −6 dB per octave *(tolerance derived)*.
    Sources: Pestana & Reiss 2014 (above); Pestana et al. 2013, https://joshreiss.github.io/documents/2013/Pestana%20Ma%20Reiss%20-%20AES135.pdf
    *High for finished pop. A backing track without its lead may sit slightly low between 1 and 4 kHz (derived).*

40. **Loudness measurement.** BS.1770-5: 400 ms blocks with 75% overlap, an absolute gate at −70 LKFS and a relative gate 10 LU below. True peak needs 4× oversampling. AES TD1008, as explained by a contributor, puts music near −16 LUFS for track-normalised streaming.
    → The −16 LUFS comparison level is well founded. Measure per section as well as whole, because gating hides quiet intros.
    Sources: https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.1770-5-202311-I!!PDF-E.pdf ; https://productionadvice.co.uk/td1008/
    *High. The TD1008 figure is from an explainer, not the AES text.*

## Conflicts and gaps

- **Microtiming matters less than players say, except in the lead.** Bullets 7, 8 and 14 find little groove value in rhythm-section microtiming. Bullet 1 finds a large effect for a systematic soloist offset. Put the care there.
- **Syncopation:** bullet 13 (50 breaks at one tempo) finds a clear middle optimum; bullet 14 (248 patterns from records) finds almost no effect. Use it to avoid extremes, not to rank grooves.
- **No opened primary numbers for:** gaps in traded fours, 6/8 soul ballad, 12/8 slow-blues comping, disco drumming, samba microtiming, neo-soul lag in ms, phrase lengths in jazz solos, or crest factor by genre. Use ear and reference tracks, and do not present defaults there as researched.

## Could not be opened (not used, or used only as stated)

Friberg & Sundström 2002 (full text); Butterfield 2010; Davies et al. 2013; Frühauf et al. 2013; Câmara et al. 2020; Danielsen et al. 2015; Chafe et al. 2010; Plomp & Levelt 1965; Huron 2001; Margulis on repetition; Gerdes & Siedenburg 2023; Pieslak 2007; Naveda and Gouyon on samba; Biles 1994 (GenJam); Lewis 2000 (Voyager article); Monson's *Saying Something*; Somax2 book chapter; IRCAM's Assayag interview loaded without its text, so OMax and the factor oracle are not described here; Earl Young interviews (disco); Logic's page on following the rhythm of another track (rate-limited).
