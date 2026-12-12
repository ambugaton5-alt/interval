# Step S1 · listening sheet

Proposed 12 December 2026, Fable. For Chris, on his phone, when Astra has rendered the two studies. **It is not a request to listen now.** Astra’s 12 December note holds new listening until a complete musical example is ready, and this sheet waits for that.

**What S1 is for** (roadmap): find the stage where each instrument stops sounding real, so the work goes there.

## How it runs

- Two sets, one sitting each, about five minutes a set. Acoustic first.
- Clips are numbered, not named. Each is 10 to 20 seconds. Every clip in a set is matched in loudness.
- Listen in order. Each clip adds one stage to the one before, so the first clip that sounds wrong is the answer.
- Phone speaker or earbuds, whichever is used for practicing. Say which.
- “None of these sounds real” is a full answer. So is “they all sound fine”.

## What to answer, per set

1. **Which clip is the first that stops sounding like a real instrument?** A number, or “none”.
2. **Which clip would you rather play along with?** A number, or “none”.
3. **Does anything annoy you?** In your own words, with the clip number.

A reply as short as “Set 1: first wrong 3, play along 2, clicking in 4” is enough.

## Set 1 · acoustic guitar · [study 1](study-1-acoustic.md)

| Clip | What it is | The stage it tests |
| --- | --- | --- |
| 1 | A real guitar, strummed slowly. From GuitarSet, CC BY 4.0. A different piece from the rest. | What real sounds like, on this phone |
| 2 | One note from Interval’s recordings, played back alone | The recording |
| 3 | Bars 1 to 4, the picked notes | Single notes performed and left to ring |
| 4 | Bars 5 to 8, the strumming | The strumming hand |
| 5 | Bars 9 to 12, the fall from A to A♭ and the way home | Strings held through a change |
| 6 | The whole piece, twice round, as the app exports it | The room and the final mix, and the loop’s join |

## Set 2 · heavy guitar · [study 5](study-5-heavy-riff.md)

| Clip | What it is | The stage it tests |
| --- | --- | --- |
| 1 | One palm-muted note from Interval’s recordings, with no amp | The recording |
| 2 | Bars 1 and 2, both guitars, with no amp | The performance |
| 3 | The same two bars through the amp | The amplifier |
| 4 | The same two bars with the effects after the amp | The effects |
| 5 | All eight bars with bass and drums, as the app exports it | The mix |

**Set 2 has no real recording to start from.** The search found no openly licensed recording of a real heavy rhythm guitar ([sound-sources.md](sound-sources.md), section 3). Two guitars with no amp will sound thin and odd to anyone; that is normal for clips 1 and 2, and the question there is only whether they sound like a guitar plugged straight in. If a trained Marshall capture exists by then, it goes in as a sixth clip: the same two bars through it.

## For whoever renders

- Astra’s `dev/tools/sound_trace.cjs` already writes these stages for the existing tracks. The sets need it pointed at the two studies.
- The GuitarSet clip is one file out of a 657 MB zip. It can be read out by position without fetching the rest, as section 5 of sound-sources.md describes. Fetching it needs Chris’s yes.
- Keep the answer key (which stage each number is) out of what Chris sees until he has answered. The order is fixed, so the key is this file.
- Each set is at most six clips. The roadmap’s limit is ten minutes and never twenty pairs.

## What happens with the answers

| Answer | Work goes to |
| --- | --- |
| First wrong is the lone recorded note | The recordings: another source, or the way they are cut and encoded |
| First wrong is a performed clip (acoustic 3 to 5, heavy 2) | Astra: the performance plan |
| First wrong is the amp or the effects | Neon, and the amp question F-033 |
| First wrong is the full mix | Neon: room and master |
| None is wrong | The step passes for that instrument |
| All are wrong from clip 2 | The recordings first. Nothing later can be judged until they pass |
