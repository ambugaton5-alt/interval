# Interval in one page

> **16 December 2026 · [Interview decisions](direction/README.md) · [Design guide](../design/GUIDE.md) · [Current roadmap](ROADMAP.md).** Interval helps musicians learn through playing. The Library explains, Practice builds skill and Jam gives the musician room to improvise. Start anywhere. Keep a fast answer, a chosen routine and an open jam equally available.

**14 December 2026** · [Full roadmap](ROADMAP.md) · [Chris’s decisions and tests](CHRIS.md) · [Evidence](STATE.md) · [Handoff](HANDOFF.md)

**Interval is a resource and toolbox for guitar, bass, ukulele and banjo.** A musician can look up a chord, see where its notes sit, hear a voicing, change a progression or play with a band. Each tool is useful on its own. The musician decides what comes next. [Chris’s direction and removal plan](handoffs/direction-dec14/README.md) governs the work below.

## What happens next

| Order | Astra | Opus | What the player should notice |
| --- | --- | --- | --- |
| Direct access | Route old links to their useful destination. Remove the assignment engine from player flows while preserving existing files and saves. | Replace quizzes, guided drills and answer reveals with clear reference writing and optional examples. | Home offers music and tools. A lookup answers the question straight away. |
| Fretboard | Drive [Fine nib](../design/FINE_NIB.md) from exact sounding contacts, preserving the audio clock. | Compare same-pitch notes on different strings, chords, mutes and releases at playing distance. | The line identifies the string and leads the eye to the note. |
| Play and write | Protect the clock, events, versions, editable loops, Undo and export. | Compare arrangements and review sound with room for the player. | Hearing a variation never overwrites the original. |
| Review and release | Prove a clean rebuild, migration, offline recovery, device behaviour and rollback. | Review instructions, access, musical intent and remaining player trials. | Chris can decide on a named build with known limits. |

**[Maximum PC fidelity](ROADMAP.md#maximum-pc-fidelity)** is a standing goal. Astra builds and measures real-time sound and photorealistic rendering. Opus directs the materials, performance and listening comparisons. Start with a playable Jam passage on Chris’s 3440 × 1440 monitor. Verify both systems together, then extend the result across the app while preserving phone responsiveness.

**Reference work.** Keep the articles, musical explanations and interactive tools that answer real questions. Prioritize ukulele, retain useful links and protect existing instrumental differences. The isolated u14 comparison and seventeen proposed song studies remain separate.

**[Audio quality](AUDIO_REBUILD.md)** starts with a convincing, editable band. Keep the shared music engine ahead of improvisation and repertoire expansion. Compare the live player and export from the same arrangement.

**Release remains on hold.** The checkout includes uncommitted work. The three budgeted routes passed on recent local builds. Release hashes, populated upgrades, rollback and sustained physical-device checks still need a named candidate.

Start implementation with `node dev/tools/handoff.mjs`. Use the [roadmap](ROADMAP.md) for ordering, the [archive](ROADMAP-archive.md) for historical specifications and the [decision log](DECISIONS.md) for settled choices.
