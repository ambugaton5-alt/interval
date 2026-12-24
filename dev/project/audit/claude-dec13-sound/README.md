# The sound plan and the Jam preset library · audit

**13 December 2026 · Claude (Opus lane)** · integration/dec11 at bc21e71, dirty working tree · Read-only. Nothing in the app, the plan, the tracks or the rigs was changed.

**Owner’s brief.** “Thoroughly [review] the new audio quality plan, and the existing preset library. The library currently lacks musical interest, nuance, depth, emotional diversity, and overall quality.”

**Short answer.** The measurements back Owner up. The cause is mostly the writing, not the samples. The tracks use a small part of what the arranger can do, several of their settings never reach playback, and the variety the engine does have is held back from the preview and the first pass. The plan as written won’t fix it, because it treats the library as the *last* step after five sound studies, and the heavy study can’t finish yet. The plan is a good way to check whether the sound is *correct*. It has almost nothing that makes the music *interesting*. The fix is a second track of work, run beside the sound studies, that rewrites the music with what the engine can already do.

[What was checked](#what-was-checked) · [The library: eight findings](#the-library-eight-findings) · [The plan: what works, what’s missing](#the-plan-what-works-whats-missing) · [Engine limits](#what-the-engine-can-and-cant-say) · [Recommendations](#recommendations) · [Decisions for Owner](#decisions-for-owner)

---

## What was checked

- **Every factory track.** All 66 entries in [tracks-v2.json](../../../src/band/tracks-v2.json): form, harmony, parts, rigs, roles and provenance.
- **What the band actually plays.** [metrics.mjs](metrics.mjs) loads the real arranger through `session()` in [sound_audit.mjs](../../../tools/sound_audit.mjs), arranges each track at seed 21 and measures the note events. It renders no audio. The output is [metrics-seed21.json](metrics-seed21.json), and a second run matched it byte for byte. Run it with `node dev/project/audit/claude-dec13-sound/metrics.mjs out.json`.
- **The Tone Rack.** All 24 records in [rig/rigs.json](../../../../rig/rigs.json), and the shipped sample folders in `inst/` and `kits/`.
- **The plan.** [SOUND_ROADMAP.md](../../SOUND_ROADMAP.md), the roadmap’s sound phase and library commitments, [PLAYING-CHECK.md](../../PLAYING-CHECK.md) D7, D10, D11, P2, P12 and P13, the [6 December library brief](../../briefs/preset-library-2026-12-06.md), the [Gate 11 notes](../../../content/library/gate11-listening-notes.md), [coverage.md](../../../content/library/coverage.md) and Owner’s verdicts in [rig-listening](../rig-listening/README.md).

**Not done.** No listening (I can’t hear), no browser playback, no device test. Every musical claim below rests on the score or on the data, never on a heard result.

---

## The library: eight findings

### 1 · The songs are too short to stay interesting

| Measure | Value |
| --- | --- |
| Median form | **20 bars, 38 seconds**, then it loops |
| Tracks under 40 s per loop | **35 of 66** |
| Shortest | Celtic jig **17 s**, desert blues **18 s**, jazz waltz **20 s**, salsa and Ethio-jazz **21 s** |
| Tracks with three sections or fewer | 47 of 66 |

A 17-second form repeated for ten minutes is about 35 identical laps. The brief asks: “Would I choose this track again tomorrow?” With a 38-second median lap, most tracks have told their whole story before the player has settled in.

### 2 · Sections change their label, not their music

Each section has an `energy` value from 1 to 5. I measured the mean velocity of each part per section and compared the quietest section with the loudest.

| Contrast between a track’s quietest and loudest section | |
| --- | --- |
| Drums, median across tracks | **1.4 dB** |
| Tracks where the drums vary by less than 1 dB | **27 of 58** with drums |
| Every metal, jazz, Latin and regional track | **0.2 to 0.7 dB** on every part |

1 dB is around the smallest change most listeners notice. In *’80s Bay Area Thrash* the drums play 16.5, 16.5 and 16.8 hits per bar in the riff, the “Half-Time Stomp” and the solo. Something called a half-time stomp should feel like half as many hits. *Funk Pocket* moves 0.4 dB between “Pocket Vamp” (energy 4) and “Bridge Turn” (energy 5).

**Nobody ever rests.** Outside whole sections muted by the track, in 47 of 66 tracks no part leaves out a single bar on the first pass. No track writes a stop, break, hit, drop-out or answering gap inside a section. The engine can add random stops on later passes, but never where the writer intended ([see below](#why-the-first-listen-is-the-plainest)). The quiet-loud contrast of grunge, the “stop-start” section in *Angular ’90s Indie* and the post-metal “drop” all play continuously.

**The drums play like a machine.** Hit velocity varies very little: standard deviation 0.067 in salsa, 0.068 in Stockholm death metal, 0.076 in hardcore and rumba. Accents, ghost notes and the difference between a backbeat and a hat tick are what make a drummer sound like a person, and they barely exist here.

### 3 · The harmony moves at one speed and repeats across genres

- **One chord per bar, almost everywhere.** Only four tracks have a bar with two chords (Four Chords bridge, Heavy Riff Pocket, Bebop Blues, Choro). Only one has a slash chord (Post-Rock Build). No track has a pedal point, a pushed chord, a key change or a modulation. *Chorus Lift* in Four Chords in G lifts energy but stays in G with the same four chords.
- **The same chords under different names.** The exact 8-bar progression `IVmaj7 V iii7 vi7 IVmaj7 V Imaj7 Imaj7` is the B section of *Math Rock 5/8*, the B section of *Twinkly 4/4 Interlock* and the chorus of *Dreamwave Horizon*. The pilot *Post-Rock 32-Bar Build* opens with the same eight bars as *Four Chords in G* (`vi IV I V` twice). `i bVI bIII bVII` appears in five tracks across synthwave, prog, post-metal, whalecore and Italo. `i5 bVII5 bVI5 V5` drives hardcore, stoner, thrash and death metal.
- **Major tracks barely leave the diatonic chords.** Of 34 major tracks, borrowed colour (♭VII, iv, ♭VI, secondary dominants) appears in a handful: shoegaze, Canterbury, the jazz and soul tracks. The progression library has 169 entries, 16 in harmonic minor and two in Lydian. No track uses either mode except the V7 in the rumba and minor jazz.

### 4 · A few grooves wear many costumes

A track’s genre is mostly its title. Several unrelated genres share one engine style:

| Engine style | Tracks that share it |
| --- | --- |
| `sixeight` | Post-rock 6/8, shoegaze drift, Memphis soul, post-metal monolith, Ethio-jazz, desert blues |
| `indie` | Post-Rock Build (a pilot), Twinkly 4/4 math rock, shoegaze pop, shoegaze mediant, college jangle, angular indie |
| `prog` | 7/8 math rock, 7/8 prog, 11/8 riff |
| `folk` | Bluegrass waltz, Balkan 9/8 karşılama |
| `slowblues` | Slow minor blues, *Whalecore Oceanic Surge* |
| `jazz` | Club swing, bebop blues, the 5/4 jazz-rock groove |

Tuareg desert blues and Memphis deep soul feel nothing alike. An oceanic metal surge should not run on a slow blues shuffle. It is worse than sharing: `sixeight` is a 6/8 *soul* style, and the four tracks in 5/4, 7/4, 11/8 and 9/8 lose their style entirely and play a generic metre groove ([engine section](#what-styles-really-are)).

### 5 · The band leaves the player no room

The brief’s test is whether a small contribution from the player *improves* the music. I counted band attacks per bar in the guitar’s own register (MIDI 52–76, roughly the open D string to the 12th fret of the top string).

| Track | Band attacks per bar in the guitar register |
| --- | --- |
| Andalusian Rumba | **90.7** |
| Eleven-Eight Kinetic Riff | 69.2 |
| Honky-Tonk Two-Step | 65.5 |
| Two-Chord Dorian Funk | 63.3 |
| Balkan 9/8 | 62.3 |
| **Four Chords in G (the one-tap quick start)** | **59.3** |
| Math Rock 5/8, for comparison | 12.1 |

The beginner’s quick start has an acoustic strum, a second strummed guitar in half the bars and piano eighth-note triads, all in the same octave as the player. A beginner strumming once per bar into that will not hear their own guitar. The piano’s left hand also plays E2 and other notes under MIDI 48 alongside the bass, 334 times in one loop. That clouds the low end.

### 6 · The emotional range is narrow and lopsided

I sorted all 66 tracks by mood, from the harmony, tempo, part writing and title. That is my judgement, not a listening result.

| | Calm | Driving |
| --- | --- | --- |
| **Bright** | about 14: warm-up, ballad, dreamwave, shoegaze drift and mediant, indie folk, bossa, choro, jazz waltz, neo-soul, gospel, Memphis soul, lo-fi, 6/8 post-rock | about 27: pop, rock, punk, funk, Motown, country, bluegrass, highlife, salsa, celtic, outrun, Italo, house, the three math rock tracks |
| **Dark** | about 6: slow minor blues, 6/8 post-metal, dub, Ethio-jazz, desert blues, 5/4 cool jazz | about 13: every metal track, darksynth, grunge, angular indie, 7/8 and 11/8 prog |

- **Dark almost always means aggressive.** E minor alone is the key of 13 tracks, nearly all heavy. Minor-key tenderness, grief, loneliness or quiet unease barely exist. The one slow, sad piece is a 58 bpm 12/8 minor blues in G minor, which is hard for a beginner.
- **Missing moods:** wonder (no Lydian track), mystery or suspense (no harmonic-minor, chromatic-mediant or noir piece), playfulness (no ska, surf, second line, jump swing or calypso), bittersweet nostalgia (a major song that turns to iv), lonesome (a minor country waltz), meditative (a drone with no changes), sensual (a slow R&B ballad), triumph in a major key, and the intimate duet (one instrument and the player).
- **No song changes mood.** No key change, no move between major and its relative minor, no section that turns the corner emotionally. The arc is always energy up, energy down.

### 7 · Nobody has heard any of it

- **0 of 133** provenance claims are marked heard. 67 are marked “published”, but **none of them cites a source**: no link, book, timestamp or recording. The other 66 are “inferred”.
- 59 of 66 tracks are marked `rebuilt-v2`. The coverage map says they were written in one pass in Conversation 12, after the six pilots, and the pilots themselves are still waiting for Gate 11.
- Owner’s only verdict so far on the band’s raw material found most isolated guitar “unlistenable” and two takes “flimsy” ([rig-listening](../rig-listening/README.md)). Every track is built on those same sources.

### 7a · The instruments limit what can be honest

The shipped sources are acoustic, nylon, electric, chug and lead guitars, ukulele, finger, pick and upright bass, piano, electric piano, strings, saxophone, and four kits (studio, jazz, lo-fi, metal). Organs, pads and synths are synthesised. So:

- **Bluegrass** has no banjo, mandolin or fiddle. The coverage map says so honestly. A drumless break carried by one acoustic guitar and upright bass is not yet a string band.
- **Highlife, Ethio-jazz, salsa and Motown** have no horns other than saxophone, and no hand percussion: no congas, clave, shaker, tambourine, bodhrán or pandeiro. Salsa plays on a drum kit. The Irish jig plays on a rock kit.
- That makes the regional tracks the most at risk of sounding like a costume. The brief says to “avoid dumping unrelated traditions in ‘World’”. It also says: “Never promise a recorded instrument that is being approximated by an unrelated patch.”

### 8 · Tone and naming

- **20 electric rigs share two amp captures** (`riffsmith-clean` and `riffsmith-distorted`) and three cabinet voicings. Differences come from the pre-drive, EQ and effects.
- **The “chorus” block is on in 14 of 20 electric rigs**, including all five metal rigs. It is a modulated doubler (`doublerMs` 12–16 ms with a 0.2–0.25 Hz LFO). On tight palm-muted chugs that is likely to smear the attack and comb-filter in mono, which MX8 should check. Real heavy records get width from two separately played takes, which Interval doesn’t have yet (S6).
- **Effects are thin.** Reverb is one plate. Delay is dotted eighth on most rigs that use it. Modulation is a phaser twice. There is no spring reverb (surf, country, dub, soul), tape echo (dub, rockabilly), tremolo, vibrato, fuzz voicing, octave or wah in use.
- **Rig pairings don’t match the part.** Nine tracks request `edge_breakup_blues`, including *Four Chords in G* (an acoustic strum), the nylon-string choro and rumba, and the 3/4 bluegrass waltz. When the guitar is acoustic or nylon the rig is bypassed, so the track has no tone decision at all. The plan’s PR1 already flags nine label mismatches.
- **Names that point at real things.** *Ipanema Bossa Nova* uses `Imaj7 Imaj7 II7 II7 ii7 ♭II7 Imaj7`, the A-section changes of a famous standard, under that standard’s name. Chord changes aren’t ownable, but the title plus the changes invites the comparison the brief asks us to avoid. Rig names use an artist (`gilmour_lead_soar`), an album (“Texas Flood”) and a pedal (“HM-2”). PR4 already plans descriptive names. These should be first.

---

## The plan: what works, what’s missing

### What works

- **Honest about evidence.** Planned, tested, heard, played, approved and integrated are kept separate. A missing reference blocks a realism claim. A tie leaves the accepted version in place. This is the right discipline, and the library has broken it (finding 7).
- **One variable at a time, with controls and a failure rule.** MX3 and IN1 are well designed. The −85 / −60 dBFS residual pair is a good positive and negative control.
- **Protects saved music.** PR3 before any change to a sound that a song or preset can depend on.
- **A good question at the top.** “Would you stay for another pass?” is exactly the right test, and it is Owner’s complaint turned into a goal.
- **Sensible order for the sound itself.** Acoustic → trio → clean → crunch → heavy lets each study reuse the last.

### What’s missing

**1 · The plan checks for faults. It never writes music.** Of 35 experiments, I count about seven that touch musical content: BR2 parts, BR3 repeats, BR4 form, BR5 shape, BR6 space, BR7 feel and PR7 library. Nearly all their acceptance tests are about absence: “no drift, duplicate pickup or finite ending”, “reject new range violations”, “no late note”. Nothing asks for a hook, a motif that comes back, a section that surprises, a mood, or a reason to stay. A track can pass every test in the plan and still be the 38-second loop that bored Owner. The S2–S6 study pieces (twelve bars in C, 8–16 bars of trio, a blues shuffle, eight bars of E minor) are short diagnostic phrases. They are the right tool for the sound and the wrong scale for the music.

**2 · The library is last, behind a blocked stage.** S7 Library comes after S6 Heavy. S6 can’t start until there is a reference recording and a second independent heavy performance, and D10 governs getting one. As written, the part Owner is unhappy with has no start date.

**3 · Music and sound are tangled together.** Most of findings 1–6 above are about composition and arrangement: form length, dynamics, rests, harmony, register and mood. None of them needs a better sample, a new amp capture or DSP. They can be fixed and heard on today’s instruments, separately from the sound studies, as long as they go through the same audition, Apply and Undo and saved-music protection (PR3, PR5).

**4 · No musical measurements.** BR1 lists the right raw material (attacks by part, velocity spans, recurring figures, exact repeats) but sets no target and treats repetition as a “listening prompt”. The numbers in this report took one script and a few seconds to produce. They can become checks with a target per style: a riff that should repeat (motorik, house, a shuffle) gets a different target from a ballad.

**5 · Emotion isn’t mentioned.** Mood is the first thing a player chooses by (“something sad and slow”, journey 1 in the brief) and the plan has no experiment, coverage target or acceptance test for it.

**6 · The approval bottleneck.** Every audible change needs Owner’s ears and a play-along. With 66 tracks, five journeys and nine families, at one question per sitting, Owner would need hundreds of sittings. Owner is a beginner who doesn’t record and answers short sets on a phone. The plan needs a cheaper way to rank many pieces (see [recommendation 5](#5--make-listening-cheap-for-owner)).

**7 · Hard to read for the person who has to approve it.** D7 asks Owner to approve the order. The plan reads as an engineering spec: 35 IDs, acronyms (dBTP, LU, BBD, HD map), and dense cross-references. A one-screen plain summary for D7 would help.

**8 · Smaller points.**
- MX4’s single −16 LUFS reference and the per-track `targetLufs` in the tracks (−18 bluegrass, −13.5 heavy) need reconciling. Playback never reads `targetLufs`, so Gate 11 question 1 is about a setting that doesn’t exist yet.
- PR1 should add `mixChain.room` (overwritten), `mixChain.bassRig` (ignored) and the global `arc` that outlives its track.
- BR3 (repeats) should say that a factory track has no fixed seed, so “seek and resume must reproduce the chosen pass” can’t hold across loads.
- IN6 asks to “label stand-ins honestly”. The Celtic kit and salsa kit fall under that now.
- MX8 should explicitly include the metal doubler (finding 8).
- PR4 (labels) should include the IP-adjacent names.
- D11 asks after two studies whether Owner wants a steady repeat or small changes. That question can be tested now on existing tracks. It doesn’t need to wait for the studies.

---

## What the engine can and can’t say

I traced each track field from [track-browser.js](../../../src/band/track-browser.js) through `buildTrackV2Song` (06:662), `normalizeSong` (04:279), `buildSong` (06:144) and `arrange` (03:404). File numbers refer to `dev/src/page/band/0N-*.js`. I rechecked the important ones in source.

### The track says it, the band never hears it

| Field in the track | What actually happens |
| --- | --- |
| `mixChain.targetLufs`, `truePeakMaxDbTP` | **Never read.** The Gate 11 loudness plan (−18 / −16 / −13.5 LUFS) doesn’t exist in playback. |
| `mixChain.room` | Set, then overwritten by the global `prefs.room` in `buildSong` (06:158). It only affects previews. |
| `mixChain.bassRig` | Never read. The bass rig comes from the style (04:828). |
| `arc` | Stored on the song, but the arranger reads the **global** `prefs.arc` (03:414). The curve is added by position, on top of the authored section energies (03:424), so `verse-chorus` counts the chorus twice. Previews never set it, and it stays on after you leave the track. |
| `grouping` | Honoured, but all 66 values equal the metre’s default, so it changes nothing. |
| `tempoRange`, `loopable`, `invitation.barRefs`, `provenance`, `notes` | Never read by playback. `loopable` is dropped at 04:290. |
| `section.parts` | Honoured for guitar, keys and synth only. Two sections in the library use it. No override exists for drums or bass. |
| **seed** | **Not stored in the track.** Each fresh load gets `1 + random × 10⁶` (04:266). Motifs, riffs and moments change every time. A track you loved yesterday can’t be found again unless you saved it. |

### Why the first listen is the plainest

The engine has variety: random stops, breaks, half-time, double-time, gallops, risers, “alone” bars and metal riffs (`moments.js`), plus a seeded synth call-and-answer motif (03:78). But moments are **never** in previews, **never** on the first pass (`moments.js:190, 238`) and **never** in a section with any `mute`. So the preview and the first lap, which are exactly when a player decides whether to stay, get none of it. My measurements are of that first pass, and so is the impression Owner has formed. Later passes may vary, at random, without the writer choosing where.

### What styles really are

- **57 styles, one shape.** Drums, bass and strum each have three levels: energy 1–2 is low, 3 is mid, 4–5 is high (03:214). **Energy 1 and 2, and 4 and 5, differ only in velocity.** That is why five energy values produce about 1.4 dB of contrast (finding 2).
- **Odd metres lose their style.** When a style doesn’t list the metre, its grooves are thrown away for a generic metre groove (03:152). That hits *Cool 5/4* (jazz), *Seven-Four Heavy Blues* (rock), *Eleven-Eight* (prog) and *Balkan 9/8* (folk). Those four are genre in name only.
- **`sixeight` is “6/8 Soul”.** It has a native tempo of 58 bpm, an organ and shuffle fills (02:719). It is what Ethio-jazz, desert blues, the post-metal monolith, shoegaze drift and the 6/8 post-rock actually play.
- **The jazz walk isn’t a walk.** It is a fixed root-third-fifth-approach line (02:101).
- **Timing is quantised on purpose.** Random drift and jitter are zeroed (03:443–460). Feel comes only from the style’s `laidBack`, groove templates and velocity scatter.

### Tools the tracks could use today, without engine work

- **`busy` per part (−1, 0, +1).** It shifts the pattern level. Setting `keys.busy = −1` and `gtr.busy = −1` is the cheapest fix for player space. No track sets it.
- **`patterns` with section `beat`.** Authored drum grids with chance, repeat, every-n and fill conditions (03:288–321). **This is the one authoring channel for drum hooks, stops and hits that exists now.** No track uses it.
- **Section `fill: false`** to keep a written transition clean, and section `prog`.
- **`gtr.double`, `rev`, `tone`** per part, song `swing`, `feel` and `spice`.
- **Unused parts.** Keys `block`. Synth `answer`, `riff`, `stabs` and `chip` (tracks use only `pad`, `arp` and `lead`, `pad` 57 times). The four ukulele guitar parts, for a ukulele player.
- **Two chords per bar, and slash bass** (`V/7`, and `-` to hold), both supported and almost unused.

### What needs Astra’s engine work

Listed in the order the music needs them:

1. **A fixed seed per factory track**, so a track is the same piece every time and “yesterday’s exact version” works. Small, and PR3 applies.
2. **Authored band stops, hits and drop-outs** inside a section, for the whole band, not only drums.
3. **Section overrides for drums and bass**, and bass part types beyond style role strings.
4. **Pickups and written endings.**
5. **Authored moments**: let the writer place a half-time, break or riser, rather than only chance.
6. **Key change at a section boundary.** Tempo and metre changes can wait.
7. **Beat placement for chords** (pushes and anticipations), and a pedal bass.
8. **Distinct energy levels**: five real levels, or an energy that changes the arrangement, not only velocity.
9. **Native odd-metre grooves** for the styles that claim them.

---

## Recommendations

### 1 · Start a music track now, beside the sound studies

Call it **S-M · Write the band**, owned by Opus as the plan already assigns (“Opus writes parts”), with Astra for engine changes and tests. It uses today’s instruments, needs no new samples, DSP or D10 decision, and goes through PR3, PR5 and the saved-music rules. Sound studies continue unchanged. When a study improves an instrument, every rewritten track benefits.

### 2 · Give every full track a minimum musical standard

These are checks to write toward and to measure with [metrics.mjs](metrics.mjs), not formulas. A style can earn an exception with a reason (a motorik or house track *should* stay put).

| Standard | Today | Proposed target |
| --- | --- | --- |
| Form length before it loops | median 38 s | **2–4 minutes**, or a short loop explicitly labelled as a vamp |
| Dynamic contrast between quietest and loudest section | median 1.4 dB | **6 dB or more** for arc-based styles |
| Bars where at least one part lays out | 0 in 47 tracks | **every section** has a breath, stop, hit or drop-out somewhere |
| Harmonic rhythm | one chord per bar | **at least one change of pace** per track: a two-chord bar, a held chord, a pedal or a push |
| Hook | none written | **one recognisable figure** (bass, drums, keys or guitar) that returns and identifies the song with the guitars muted, as the brief asks |
| Player space | up to 90 band attacks per bar in the guitar register | **a measured opening**, the invitation points to it, and the quick start is thinned first |
| Ending | plain final chord | **written ending or a clear loop return** |

### 3 · Consolidate, then rewrite

Not every piece needs saving. Proposed starting dispositions, for Owner and Astra to confirm under PR3:

- **Merge or make different.** *Math Rock 5/8* and *Twinkly 4/4 Interlock* share a B section and a rig. *Dreamwave Horizon* shares it too. *Shoegaze mediant* and *Dreamwave* both run four maj7 bars at mid tempo. *Whalecore Abyssal Stoner*, *Hardcore Sprint* and *Bay Area Thrash* share their main cell.
- **Fix the genre’s engine.** Every track on a borrowed style (table in finding 4) either gets its own groove or is honestly renamed.
- **Mark unfinished.** Bluegrass, highlife, salsa, Ethio-jazz and the Celtic jig until the instruments that carry those traditions exist (finding 7a). Keep them playable, label them as sketches.
- **Rename.** *Ipanema Bossa Nova* and the three rig names that cite an artist, album or pedal.
- **Thin first.** *Four Chords in G* is the front door. Rewrite it before anything else: one guitar or one piano, not both (`keys.busy = −1` or keys off is available today), no piano left hand under the bass, and a gap in bar 4 of every phrase for the player to fill (a drum `pattern` with a stop can do that today).
- **Fix the seed first.** Ask Astra for a fixed seed per factory track before any rewrite is auditioned. Otherwise Owner can hear a different piece from the one we wrote.

### 4 · Write for emotion, and measure coverage

Add a mood axis next to genre in the inventory, with at least two moods per family and the empty cells from finding 6 filled first. Twelve new pieces would cover most of the gap. Each is original writing and fits today’s instruments:

| Mood | Piece |
| --- | --- |
| Wonder | A slow Lydian piece: piano and strings over a pedal, the ♯4 left for the player |
| Lonesome | A minor country waltz, upright and brushes, 3/4 at 84 |
| Bittersweet | A major ballad that turns to iv in the chorus (C → Fm), for the F → Fm study Owner already knows |
| Mystery | A noir piece in harmonic minor with chromatic-mediant turns, upright and brushes |
| Playful | A ska or surf piece with a spring-reverb clean guitar and offbeat skank |
| Meditative | A one-chord drone in D with slow pads, nothing to follow but the pulse |
| Tender, minor | A minor bossa for nylon and the player alone |
| Grief | A slow 6/8 piano and strings lament in E minor at 60 for beginners |
| Triumph, major | A major-key anthem in E at 140 with a modulation up a step in the last chorus |
| Sensual | A slow R&B groove at 68 with electric piano and space |
| Unease | A 7/8 ostinato that never resolves, for practising holding a pulse |
| Intimate | One piano, no drums, at the player’s tempo, for the first week |

### 5 · Make listening cheap for Owner

- **Tournament, not verdicts.** Two 20-second excerpts at matched level, one question: “Which would you rather play over tomorrow?” Ten pairs a sitting, on the phone. A ranking falls out of a few sittings without any approval vocabulary.
- **Composition before sound.** Use the best instrument we have for each part when judging writing, so a weak sample doesn’t sink a good arrangement and vice versa. State which one in each pair.
- **One family a sitting.** Never compare a string band to a wall of guitars for liking.
- **Keep heard, played and approved separate**, as the plan already says, and write the verdict into the track’s provenance so finding 7 can’t recur.

### 6 · Changes to the plan text (for Sound Astra to accept, change or refuse)

1. Add S-M beside S2–S6, not after S6. S7 consolidates whatever S-M has rewritten and the studies have improved.
2. Add **BR10 · Musical interest**, with the standard in recommendation 2 and the metric script as its check.
3. Add **BR11 · Mood coverage**: a mood field per track and per progression, and the empty cells as a writing queue.
4. Add the doubler to MX8 and IN8, and the IP-adjacent names to PR4.
5. Move D11’s steady-versus-varied question onto existing tracks now.
6. Write a plain one-screen summary at the top for Owner’s D7 decision.

---

## Decisions for Owner

Three questions. Short answers are enough.

1. **Run the music track now?** Rewrite the library on today’s instruments beside the sound studies, instead of waiting for all five studies. *Recommended: yes.*
2. **Fewer, better tracks?** Merge or retire the near-duplicates and label the regional sketches as unfinished, so the library is smaller for a while but every track is distinct. *Recommended: yes, with old saves kept recoverable.*
3. **Which moods first?** Pick up to three from the twelve: wonder, lonesome, bittersweet, mystery, playful, meditative, tender, grief, triumph, sensual, unease, intimate.
