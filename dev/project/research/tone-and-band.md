# Where Interval loses the guitarist

25 December 2026 · [one-neck bf04732](https://github.com/ambugaton5-alt/interval/tree/bf047322ce61ec763258622d9883b3d959056b01) · [band-brain c9504a3, read only][brain] · Research and private listening only

**Part 1 is inconclusive. Exclude the pilot from decisions.** I substituted [edited electric mutes and steel-string acoustic pickup phrases](tone-and-band/method.md#what-is-on-the-page) for the continuous electric performances. A and C change the instrument and pickup along with the player. Matching notes and loudness cannot remove those differences. Use the files only to check the workflow. Set aside any pilot votes. Defer buying Odin III, replacing the guitar player or redesigning the rig until the [electric retest](tone-and-band/method.md#electric-retest).

**What still stands.** The [rig documentation](#the-four-rigs), [touch measurements](#how-much-of-the-hand-survives), [code checks and published mix notes](tone-and-band/band.md) and [MIDI reader test](tone-and-band/neural.md) stand on separate evidence. They identify things to test. The proposed settings, player route and arrangement choices still need listening tests.

## My call

**Opinion. Start with what the hands play.** My leading explanation for the mechanical sound is that Interval can lose a gesture before it reaches any amp. My first suspect for the thin blues sound is a second layer of EQ. The band’s biggest risk is rewriting the part that made a section work in the first place. These are testable explanations. I cannot hear the clips.

| Measured here | Why I would test it |
|---|---|
| Two opposite [31 ms strums](tone-and-band/band.md#where-the-stroke-goes) became the same ascending 3 ms grip. [64 of 64 pairs](tone-and-band/band.md#where-the-doubles-come-from) of low built-in mutes selected the same recorded attack on both sides. | A more expensive rig receives the same lost direction and repeated attack. |
| In built-in shuffle the [two EQ stages](tone-and-band/band.md#where-the-low-mids-go) together cut 8.22 dB at 320 Hz and 0.57 dB at 3.5 kHz. The studio shuffle has a different curve. | A loss of body can expose an edge even without adding much treble. This may explain the complaint. It does not identify the offending sound. |
| [The heavy live path](tone-and-band/band.md#what-the-other-branch-actually-compares) can keep a musician’s rhythm while replacing the riff notes. [Converting 4/4 to 7/8](tone-and-band/band.md#where-the-stroke-goes) dropped the last eighth of every synthetic bar tested. | The version called “written” can still lose its pickup or pedal note. Verify the notes before judging the writing. |

**The route I would take.** Fit a section written by musicians to the key, scale and metre. Preserve its answers, rests, fingering and rhythm. Use a real recorded gesture when the chord and hand position fit, and have the string player ready when the chart changes. Play through open rigs live. For a finished track, print through an activated Archetype only where it wins blind. Keep the bass rigs fixed. This preserves [the flexibility Owner chose](../DECISIONS.md#L54) and leaves a reason to practise with the band after the first chorus.

### The first three jobs

1. **Redo the three comparisons.** Verify a continuous dry electric performance for each part. Rebuild C from each take’s notes, timing and articulations. Render fresh A/C pairs through identical Interval strips. Use those same dry inputs for [B/D in REAPER](tone-and-band/REAPER.md). Keep the new votes separate from the pilot.
2. **Keep one section intact.** After the [pending owner auditions][brain], hold the section and mix still and compare fitted versus rewritten heavy parts. Keep stroke direction, the pickup and the guitarist’s actual stops. Try independent left and right performances only where the section opens out. [Genre tests and five mixes](tone-and-band/band.md#what-i-would-change-first).
3. **Isolate the strip.** In blues bypass only the guitar channel EQ and rematch loudness. If that fails, compare one mic position, then gain, then a short room, changing one thing per pass. Use [the touch test](#how-much-of-the-hand-survives) to choose contrasts. Do not use it to pick a winner.

**What would prove me wrong.** In the electric retest, if the plugin wins consistently on both the played and sequenced sources, prioritise the chain. If the two sources tie on a clean rig as well as a driven one, downgrade the player hypothesis. If the guitar still grates with channel EQ out, drop that hypothesis. If a rewritten section beats the faithful version in a new key and with the player joining in, keep the rewrite. My practical benchmark is which accompaniment Owner returns to for another chorus with the solo part removed, against a favourite backing track at the same key, tempo and level. A tie gives no reason to replace what already works.

---

## Evidence and limits

**Heard by Owner.** In this brief Owner reports earlier electric versions lacked warmth and low mids and later retained a grating quality. [Earlier listening notes](../contest/RESULTS.md#L12) also mention the guitar edge. Owner called the [recorded strums](../DECISIONS.md#L54) “a huge improvement in every respect” and still wanted flexible strumming. The rework [won none of six][brain]. The older D Dorian funk over Dm7–G7 is the reference to preserve. Those phone comparisons used the small library. In rock and metal [Owner preferred the band over ACE-Step](../../sound-lab/studio-takes/README.md#L3). These are reasons to retain controls, never to promote a measurement to a listening verdict.

**What changed after 21 December.** [The 22 December tests](../../ensemble/RESOURCES-sounds.md#L11-L43) put real breakup options on the PC. The [studio mapping](../../ensemble/studio.mjs#L44-L48) now has them and the [PC decision](../DECISIONS.md#L125-L126) removes the old phone budget. The [25 December handoff][brain] changes the arrangement question. I checked the named model releases and current plugin [downloads](https://neuraldsp.com/downloads). I found no newer checkpoint resolving [GuitarFlow’s missing weights](tone-and-band/neural.md#guitarflow). [Fu’s releases](tone-and-band/neural.md#expressive-guitar-synthesis) are concrete enough to test the reader today. Their October release predates the cutoff. The new evidence here is how that reader handles **our** chart.

**What ran here.** [Three A/C comparisons and the exact controls](tone-and-band/method.md) · [Four player routes on the same eight bars](tone-and-band/player.md) · [Neural evidence and GPU trial](tone-and-band/neural.md) · [Five published mix accounts and checks on the band code](tone-and-band/band.md). A/C are 13, 9 and 9 seconds, each side at −20.00 LUFS. The actual PC, licensed plugins, G: library, paid instrument and neural audio were unavailable here. The private kit includes the sources and [reproduction instructions](tone-and-band/REAPER.md). The [public template](tone-and-band/listen.html) contains no audio or answer key.

## The four rigs

**Licence check before any plugin work.** I read the Neural DSP Technologies Oy Software License Agreement in `Resources/en.lproj/license.rtf` from the official [Mansoor][mPkg], [Mayer][jPkg], [Gojira][gPkg] and [Plini][pPkg] macOS installers. All four texts had SHA-256 `59923c3a60f0982b58b1b1ee9a5e18c488928840171772f18ddf83f8598e035a`. LICENSE covers one computer at a time. OWNERSHIP reserves ungranted rights. OTHER RESTRICTIONS limits reverse engineering subject to applicable law. **I found no clear right to capture a plugin or train on its prints.** Check the actual Windows installer agreement too. No plugin was installed, sampled, reverse engineered or used for training. My recommendation is personal listening, level comparisons and printing your own tracks only. For new open models require documented, permitted real hardware sources. A filename alone is insufficient provenance.

**Reading the sheets.** The linked manuals establish panels and controls. The sheets label interview evidence, reported hardware, routing uncertainty, measured open substitutes and my suggested starting positions separately. All twelve settings are unheard. Each JSON file contains a schema version and ordered blocks with parameters, units, roles and [Interval style IDs](../../src/ensemble/styles.mjs). These are data for a future loader and for manual entry. No preset importer or host was added.

| Rig sheet | The controls I would set first | Clean / rhythm / lead data |
|---|---|---|
| [Misha Mansoor X](tone-and-band/misha.md) | Precision Drive attack, rhythm saturation, V30 mic | [misha.json](tone-and-band/misha.json) |
| [John Mayer X](tone-and-band/mayer.md) | Pedal drive, clean versus breaking-up amp balance, short echo | [mayer.json](tone-and-band/mayer.json) |
| [Gojira X](tone-and-band/gojira.md) | RUST or HOT gain, mic position, gate threshold | [gojira.json](tone-and-band/gojira.json) |
| [Plini X](tone-and-band/plini.md) | Crunch gain, mic blend, post delay | [plini.json](tone-and-band/plini.json) |

### How much of the hand survives

**Measured.** The [December baseline](../../ensemble/RESOURCES-sounds.md#L35-L42) was 16.1 dB clean, roughly 0–0.7 driven and 4.7–11.9 at breakup. I repeated [the musical level test](../../ensemble/sounds/vet-amps.mjs#L14-L20), using [the same six electric notes](tone-and-band/player.mjs) once at −8 and once at −26 dBFS peak. For each note take 20 log10 of the ratio of hard to soft RMS over its first 200 ms. Report the median of the six, with the sign. This measures level sensitivity on identical copied attacks. It cannot measure a change of pick angle, harmonic texture, latency or enjoyment.

| Signal path | Median of 18 dB retained | What changed |
|---|---:|---|
| [Bare built-in models](tone-and-band/render.mjs) | Clean 16.05, distorted 0.03, 2203 0.72, SLO −0.04, Herbert −0.40 | Some hard copies came out slightly quieter in the measurement window |
| [Other open rigs](tone-and-band/open-touch.mjs) | JMP 4.66, Texas 2 6.59, JVM 2 7.68, Texas 1 11.90, Twin 17.92 | Different captures and operating points. The JMP here and the built-in 2203 are different settings |
| [Actual comparison strips](tone-and-band/method.md#signal-path) | Metal 1.53, breakup 12.12, lead 0.41 | Includes drive trim, filtering and dynamics. These are the paths in the listening page |
| [Archetypes](tone-and-band/REAPER.md#measure-touch-on-a-separate-pass) | Pending | Render `Touch.RPP` per preset. Keep the raw six readings, amp-only and with intended pedals |

**Opinion.** I would look for Mayer’s clean-to-grit transition in that middle group. The number is a search range. Whether a quiet dyad stays intelligible and the harder stroke develops an edge is for Owner. [The level test](tone-and-band/misha.md) also found a 6 dB input cut increased the JVM 4 span but reduced the boosted 5153 span. Recheck gain on each path.

### What a row of fixed captures leaves out

**Engineering judgment from the linked designs.** A [nonlinear capture](https://www.tone3000.com/guides/impulse-responses) can retain substantial touch at one operating point. Input trim moves the signal through that point. It does not turn a gain pot inside a stage, move a tone stack or change the master’s relationship with a power section. Prefer a [control-conditioned model or circuit](tone-and-band/plini.md) where those controls matter. Otherwise pick a documented hardware setting and leave the controls you do not have unlabelled.

- **Power amp and speaker.** A [reactive load](https://www.suhr.com/electronics/tone-tools/suhr-reactive-load/) presents frequency-dependent impedance to the amp. A capture can reflect that particular load. A later feed-forward IR cannot make a different load pull on the virtual power stage. Pair a head with one compatible cabinet. Never add another speaker to [a complete rig](https://github.com/guitarlum/VoLum/blob/main/docs/user-guide.en.md#custom-irs).
- **Microphones and parallel amps.** Use measured [mic positions and mixes](https://www.celestionplus.com/ir-mic-mix-info/) with gain, delay, polarity and pan. Check the mono sum and every sustained note. [The Mayer experiment](tone-and-band/mayer.md) lost 12.04 dB on G3 in one parallel combination. The opposite polarity failed on another. A single composite snapshot fixes the balance.
- **Transitions and space.** Place the [gate detector](../../src/ensemble/dsp/stage.mjs#L373-L381) where a quiet pickup still opens it. Test release on a held bend. Keep [separate takes](https://neuraldsp.com/getting-started/how-to-mix-electric-guitars) for rhythmic width. A doubler is a switchable effect. Use separate stereo delay and room returns with controllable tails and ducking where appropriate. Compare in mono and with the solo chair occupied. [The mix notes](tone-and-band/band.md#five-records-five-decisions) show when one narrower part also works.

## One PC, two uses

**My recommendation.** Keep the [existing open live path](../../ensemble/host.mjs) and use [dry export](../../sound-lab/own-amps/README.md) plus a private REAPER template for finished parts that win. That keeps [plugin hosting outside the app](../DECISIONS.md#L121). Commit the dry performance to the private session, keep FX settings, plugin version, sample rate and wet stem nearby, and bypass the parallel app rig for that stem. A printed track recalls the sound after an update or expired trial. Changing notes, tempo or key requires printing again. External hosting adds iLok, plugin updates and routing to every live session. It earns that upkeep only if the live result matters enough.

**Timing.** At 48 kHz, 64 frames occupy 1.33 ms and 128 occupy 2.67 ms in one buffer. Actual round-trip latency remains unmeasured. On the MiniFuse measure the actual loopback with an appropriate line-level cable and monitoring off, inspect [REAPER’s performance meter and delay compensation](https://www.reaper.fm/userguide.php), and check for dropouts with the full band at both sizes. Test pitch effects separately. Offline renders can compensate delay. A player monitoring live still waits through conversion, buffers and processing. The [half-second arrangement horizon](tone-and-band/player.md) cannot hide that wait.

## Decisions that belong to Owner

**Vendor terms checked 25 December.** Listed prices, before any local tax or eligible discount. All Neural DSP pages below advertise a 14-day trial. Availability for an existing account is unverified. The [December inventory](../../sound-lab/score-band/SOURCES.md#L46) found Mansoor X, Mayer X, Gojira and Petrucci X. Check the exact Gojira edition. Plini X was not listed. I made no purchase, account, licence change or request.

| Decision | Listed cost | What it buys or unlocks |
|---|---|---|
| Check [iLok and License Manager](https://neuraldsp.com/getting-started/ilok-account-and-license-manager) first | Free account | Verify existing licences before starting a trial. No USB key required |
| [Mansoor X](https://neuraldsp.com/plugins/archetype-misha-mansoor) · [Mayer X](https://neuraldsp.com/plugins/archetype-john-mayer) | €125 · €169, trial €0 | Tight rhythm and special effects · parallel breakup reference |
| [Gojira X](https://neuraldsp.com/plugins/archetype-gojira) · [Plini X](https://neuraldsp.com/plugins/archetype-plini) | €129 · €119, trial €0 | Driven lead and pitch effects · crunch and spatial comparison. Defer Plini’s trial until the dry takes are ready |
| [Odin III](https://solemntones.com/products/odin-iii) | US$169 list. Vendor says no demo or refund | Eight-string VST3 with raw DI and routable takes. Defer until low mutes or repeats fail with a working rig |
| [Fu checkpoints and Stable Audio Open access](tone-and-band/neural.md#pc-trial-outside-interval) | No model fee for qualifying personal use under the linked terms | Accept gated codec terms personally. Try two bars on the 4080 before allocating time to eight |
| [GOAT request and GuitarFlow](tone-and-band/neural.md#guitarflow) | No listed fee. Access and checkpoint permission unknown | Zenodo 15690894 was blocked. Request the paired DI, tab and aligned MIDI archive plus checkpoint, matching configuration and licence. The public metadata gave no reliable archive filename. Draft linked above |
| [Three original electric WAVs](tone-and-band/method.md#electric-retest) or [a new take on the existing chart](tone-and-band/REAPER.md#optional-pc-run-with-the-real-studio-banks) | No new purchase | Supply the dry recordings and vote on the rebuilt blind pairs. No pilot vote is needed |

**Prior work used.** [Guitar library](../library/sound-research/guitar.md) · [gain research](../../sound-lab/gain/RESEARCH.md) · [own amps](../../sound-lab/own-amps/README.md) · [approved sounds](../../ensemble/RESOURCES-sounds.md) · [models](../../ensemble/RESOURCES-models.md) · [band-brain][brain]. The new work tests these particular routes. Nothing was merged or deployed.

[brain]: https://github.com/ambugaton5-alt/interval/blob/c9504a33c295e928e0efeb6572a6ee04e5e479ec/dev/project/handoffs/band-brain.md
[mPkg]: https://downloads.neuraldsp.com/file/archetype-misha-mansoor-x-installers/v_1.1.0/mac/Archetype%20Misha%20Mansoor%20X%20v1.1.0.pkg
[jPkg]: https://downloads.neuraldsp.com/file/archetype-john-mayer-x-installers/v_1.1.0/mac/Archetype%20John%20Mayer%20X%20v1.1.0.pkg
[gPkg]: https://downloads.neuraldsp.com/file/archetype-gojira-x/v_1.0.2/mac/Archetype%20Gojira%20X%20v1.0.2.pkg
[pPkg]: https://downloads.neuraldsp.com/file/archetype-plini-x-installers/v_1.0.2/mac/Archetype%20Plini%20X%20v1.0.2.pkg
