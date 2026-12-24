# Opus · next development phase · broad outline

12 December 2026 · Opus (Claude) · for Owner, Astra and Fable. This follows the [roadmap](../ROADMAP.md), which still sets the order. Here it is cut into the pieces Opus owns. Lane rules apply: Astra lands shared state first, then hands over the file for the view; Owner decides taste, release and anything heard.

## Where this starts

- **Done today** — Note Finder’s answers fit above the tab bar on upright phones (live since commit `a416bbb`). The note keys now form a two-row keyboard (all twelve stay after an answer), Next sits beside the explanation, and on a short phone the page scrolls just far enough to show them. The Today’s set specification is in [today-set.md](../../design/today-set.md).
- **Still open in the drills** — Find levels 2 and 3 (the button under the neck, on small phones), Target the Chord, the phone on its side, and keyboard order (Today’s line before the keys). Astra has the side keypad and the drill order in hand locally.

## The phases

| # | Phase | What the player gets | Depends on | Done when |
| --- | --- | --- | --- | --- |
| 1 | **Every drill answerable on a phone** | Every answer and Next in view without scrolling, upright and on its side, in both themes. | Astra’s side keypad and drill order in `practice.js`. Opus supplies the layouts and the measurements. | The answer-fit script (`dev/project/audit/claude-dec12/nf-answer.mjs`) passes every drill at 360–412 px wide, 808 × 325 and desktop. Owner plays one round of each daily drill on his phone. |
| 2 | **One Today’s set** | Stand and Practice show the same three rounds, one name, one Start or Resume, the same minutes and tempo. | Astra’s `todaySet()` contract and the files handed back for the views. | The seven checks in today-set.md pass. Owner’s playtest P5: cold open, leave, resume, return the next day. |
| 3 | **B03 as the model lesson** | Hear, guess, play, reveal, vary and carry it elsewhere, with nothing spoiling the guess and a clean way in from search. | Fable’s corpus batch closed. Astra for highlight timing and credit. | Owner’s playtest P6. The pattern is written down so other lessons can follow it. |
| 4 | **Markers and shared controls** | One meaning for each marker colour and shape across Library, Fretboard and Jam; consistent buttons, sliders and selectors with 44 px targets. | The kit on `fable/surface`, the porcelain palette (jade and ivory) from Visual Astra. | A marker table agreed with Owner. One cue in view, headings in place, both themes, keyboard and phone checked (roadmap handoff 2). |
| 5 | **Reviews Owner can do quickly** | Short side-by-side sets: the porcelain Jam trial (the Jam key, F to Fm), night and studio lighting, and the first listening sheet for the sound studies. | Astra’s trials and renders. | Each set takes under five minutes on a phone, with plain questions and Owner’s answers recorded. |
| 6 | **Teaching pass** | The accuracy list and “tools in context” items from roadmap milestone 4, in Tess’s voice. | Fable’s open batches closed and handed over. | Preservation test and dry-run first, each changed field compared after the build, tool audit rerun. |

## Order and rhythm

1. Phases 1 and 2 first: they are the first-practice journey and close roadmap handoff 1.
2. Phase 3 next, because B03 is the model for milestone 4.
3. Phases 4 and 5 run alongside; they wait on other lanes as much as on Opus.
4. Phase 6 runs whenever a corpus batch is free.

Each piece ends the same way:
- Measured in headless Chrome at your phone’s sizes.
- Recorded in `claude.md`.
- Uploaded to GitHub only when you say so, then checked on your phone.

## What this needs from others

- **Astra** — the `todaySet()` contract; the drill order change (the line after the round, so the tab order matches the screen); the handover of `practice.js`, Stand and the Practice stylesheet once the shared state lands; a merge of today’s keypad change into the integration copy.
- **Fable** — the B03 spoiler and the entry from search, or a handover of that batch.
- **Owner** — playtests P5 and P6 when phases 2 and 3 land; the marker table; the review sets.
