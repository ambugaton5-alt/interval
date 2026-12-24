# Today’s set · one name, one plan, one start

**Opus, 12 December 2026.** Specification for milestone 1, Opus column: “one primary action and the same rows on Stand and Practice.” Astra’s set contract supplies the data; this page says what every surface shows from it. Sources: [Claude review C2](../project/audit/2026-12-12-claude-review.md), [Astra’s app review](../project/audit/2026-12-12-app-review.md), [PLAYING-CHECK.md D1](../project/PLAYING-CHECK.md). Nothing here is built yet.

## What is wrong today

Four places describe the daily exercises, and they do not agree.

| Where | Name | Start button | Length | Rows come from |
| --- | --- | --- | --- | --- |
| Stand, lead card (`stand.js` `leadSheet`) | Start today’s set | **Start today’s set**, red, large | none | — |
| Stand, set section (`stand.js` `setSheet`) | Today’s set | **Start set** / **Carry on**, small | “about ten minutes” (screen reader only) | its own preview: first of each pool, level 1, fixed reasons |
| Practice home (`07-library-stand-practice.js`) | Today’s session | **Start session** / **Continue session**, black | “~8 min” | its own preview: `find-note`, `hear-degree` at their stored levels |
| Inside a drill (`practice.js`) | TODAY · 0 OF 3 DONE | — | — | the saved plan |
| Search (`02-context-audio.js`) | Practice · Today | — | — | — |

The start buttons all go to `#/practice/today`, which builds a third plan (`practice.js` `buildToday`: most needed exercise from each pool, suggested level, a reason). For a new player the three plans happen to match. For a returning player they need not: Stand can list Note Finder · Name the note while Start opens Shapes at level 3. That breaks the promise of a preview.

## The rule

1. **One plan.** The day’s plan is built once, by one function (today: `buildToday`), and saved the first time any surface shows it. Every surface reads that saved plan. No surface makes its own preview. A row the player changes is changed in the plan.
2. **One name.** “Today’s set” everywhere: Stand, Practice, the drill line, search, screen-reader labels. A row is a *round*. (D1. If Owner chooses “session”, swap the word; the rest stands.)
3. **One start per screen.** The only filled button for the set says **Start** before anything is done and **Resume** after one round. Both open the plan’s first unfinished round. When all three are done there is no filled button; a quiet **Again** link builds a fresh plan.
4. **The same rows.** Number (or ✓), exercise name, level name, reason. Same order, same words, same link, same Change control in both places.
5. **One length, one tempo.** Both come from the plan, not from the surface.

## What each surface shows

**The summary line** (both places, and the accessible name of the list):

| State | Line |
| --- | --- |
| Nothing done | Today’s set · three short rounds · about 8 min |
| One or two done | Today’s set · 1 of 3 done · about 5 min left |
| All done | Today’s set · done. Well played. |

“About N min” is the sum of the rounds’ estimates, rounded to whole minutes. Until exercises carry their own estimate, use about 3 minutes a round less any finished round. Stand’s hidden “about ten minutes” and Practice’s “~8 min” both go.

**A row:**

```
1  Note Finder                      Change
   Name the note · Not tried yet
```

- Title from the exercise registry; level name from the plan’s level, never level 1 by default.
- Reason from the plan (`needReason`), in Tess’s words: *Not tried yet*, *Due · 3 days since last*, *Your weakest lately (62%)*, *To end on music*. Stand’s fixed “for the neck or hands / for the ears or time / to end on music” go.
- Done rows show ✓ and *Done*; the next round is marked as next; the rest are plain.
- **Change** swaps the round for the next one in its pool, at that exercise’s suggested level, reason *Swapped in*. Offered on rounds not yet started, in both places, or in neither: not one place only.

**Stand.** If the set is the lead card, its **Start** / **Resume** is the screen’s one filled button and the set section below shows the rows with no button of its own. If something else is the lead (an unfinished song, a pinned tool), the set section keeps its rows and a quiet **Start** / **Resume** link; the lead keeps the one filled button. `stand-set` (“Start set”, “Carry on”) is removed. Stand’s card stops saying “open any room”: the app calls them places.

**Practice home.** The today card: summary line as its heading, rows, one filled **Start** / **Resume**. Kicker drops the key (“Today’s session · C major”): the key is already in the bar.

**Inside a drill.** The Today line reads `Today’s set · 1 of 3`, then the three round names with the current one in ink and finished ones ticked. On an upright phone it is one line (CSS of 12 December); below 720 px tall it follows the round.

**Search and Up next.** “Practice · Today” becomes “Today’s set”, sub line “Three short rounds: what’s due, what’s weakest, then music”.

## What Astra’s contract needs to expose

One read, shared by Stand, Practice home, the drill line and search:

```
todaySet() → {
  day, rows: [{ ex, lv, title, level, why, done, href }],
  done, total, minutes,          // minutes left, already rounded
  next,                          // href of the first unfinished round, or null when all are done
  tempo                          // the shared clock’s tempo, never a surface default
}
changeRound(i), again()          // both rewrite the saved plan and notify every surface
```

Credit stays as the roadmap says: a round is done only on the player’s own right answer, not after help or reveal.

## How to check it

Fixtures, each opened cold at 412 × 749 and 1366 × 768, light and dark:

1. **New player.** Stand rows = Practice rows = drill line names, word for word. Start opens row 1. Summary says about 8 min in both. Exactly one filled button on each screen.
2. **Returning player** with Note Finder at level 3 and a weak Shapes score stored. Both places show the same three rounds with the plan’s levels and reasons; Start opens the first of them, not `find-note?level=1`.
3. **One round done.** Both say 1 of 3 done and Resume; Resume opens round 2; the drill line ticks round 1.
4. **Changed round.** Change on Stand; Practice shows the swap; Start opens it.
5. **All done.** No filled set button anywhere; Again builds a new plan and both places show it.
6. **Tempo.** Clock, chip, accessible name and summary show the same tempo on a cold open of each place (Astra’s C1 fix).
7. **Words.** No “session”, “Start set”, “Carry on”, “Continue session” or “room” left in the set’s surfaces or search.

`data-k` keys `stand-today`, `stand-today-row-*`, `stand-chg-*`, `pr-today`, `pr-today-row-*` stay, so existing tests keep their handles.
