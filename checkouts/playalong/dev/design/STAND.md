# Interval · the Stand, its fact cards, and index tabs (canon, stand v1 and index tabs v1, 1 Dec 2026)

> **16 December 2026 · [Interview decisions](../project/direction/README.md) · [Design guide](GUIDE.md) · [Current roadmap](../project/ROADMAP.md).** Home keeps pins, recent music and saved setups first. Keep Practice one tap away and offer a named return to active music. A routine is always chosen, never assigned. Preserve Stand links and old setups. See the current design guide before using historical layouts.

## Home starts with music · 21 Dec 2026 · trial, awaiting Owner's choice of layout

Home opens on **Play**: the last Jam track (or the band), the last song or the song list, then Practice. Nothing sounds until a press. The strings card follows with the tuner, key, tempo and Save setup. The side column holds Continue reading, setups, pins, Quick access, Recent and the discovery card, so everything a hand needs fits one desk screen. Jam left Quick access because Play always offers it. In one column the pins come before Continue reading. `LEAD` near the top of `stand.js` swaps Play and the strings.

## Home · 13 Dec 2026

The page is now **Home**. Keep the existing route, storage key, pin IDs, cues and saved setups. The name Stand survives internally for compatibility. The [navigation update](NAVIGATION.md) supersedes older placement and playback rules.

The first action names the task it opens. Offer the chosen beginner path, the next round of today’s set, or a return to the last lesson, exercise, course, neck view or Jam. Browsing a section index leaves the previous task available. Keep the daily plan in one place. A live Jam has its own return control. A recent Jam opens the current draft. Opening a saved pin can restore the setup it captured.

Show saved pins, other recent work, weekly activity when available and the daily discovery. The discovery keeps its own audio. Skip generic sound previews on the main action. Put a readable backup reminder on Home after two weeks, with a direct link to Your data and a one-week postponement.

## Historical guidance

Source: Owner, 1 Dec 2026, after the Practice UI audit ("Interval Practice: UI audit and architecture plan",
https://claude.ai/artifact/RW5WuAcqaRRz9tZDkgBLcU): "make sure practice and library have analagous appearances and
designs. They should feel like two sides of the same coin"; "I'd also like it if the user could pin their own… an
elegant, 'satisfying' dashboard feature the user could have anything app wide pinned for quick access"; on the header
pills, "it took me a bit to even see that it existed. Can you come up with a more elegant solution that both sections
could utilize?"; then "Let's do it, stand included", and a fact feature "that bases itself off of what the user tends
to use most… It should look like it's printed on real, physically printed and lit paper".
Code: `dev/src/stand/` (stand.js, stand.css → `stand.js`), `blocks/64-iv-stand-hook.js`, `blocks/65-iv-index-tabs.css`,
`ivIndexTabs` and Practice's `prNav` in `blocks/16-module.js`, the strip's slot in `dev/src/library/lib2.js`,
`dev/content/facts/facts.py.txt` (→ `facts.json`). Test: `tests/stand.py`.

## The Stand

A music stand holds the few sheets you are working from. The Stand holds up to **eight pins** from anywhere in the app
and **one fact card**.

1. **No place of its own** (NAVIGATION.md rule 1 stands: four places). It opens **at the top of Find** while nothing
   is typed, so it is one tap from every screen. **Practice and the Library each show their own pins as a strip** of
   raised keys (under Today; above Lessons and Reference), led by the Stand's own key, which opens it. A place with
   nothing pinned and nothing opened lately shows no strip.
2. **A pin is a setup, not a bookmark.** It keeps the address (so the level or the tab), and, for the Fretboard, Jam
   and an exercise, the key, scale, instrument, tuning and capo it was pinned in. Opening it restores them. When that
   changes the key, the app's own receipt says so and offers Undo (rule 4, one owner per setting: the pin goes through
   `api.carry`, it does not own the key).
   (keep the work v1, 4 Dec 2026, ADR-035: two pins are the same setup when their addresses match, and an exercise's
   address counts its level and settings, so level 2 and level 3 are two pins.)
3. **Pin this page** is one key in the Stand. It names the page you were on when you opened Find; on a pinned page it
   reads Pinned and takes the pin down. There is no pin button anywhere else yet.
4. **One live fact a pin.** An exercise shows how its level went last time ("last time 7 of 8", or the best where the
   clock is the point); anything else shows when it was last opened. No streaks, no counts of visits.
5. **Eight at most.** The ninth is refused and the key says the stand is full. Arrange shows Earlier and Take down
   under each pin. (Dragging to reorder is not built.)
6. **Lately.** Until something is pinned, the Stand lists the last three things opened, and a place's strip shows its
   own, marked "Lately". They are remembered after 2.5 seconds on a page, never for a glance.
7. **It stays on the device.** Pins, the counts below and the cards seen live in `localStorage` (`interval.stand.v1`).
   Every change starts from what is stored, and a tab takes another tab's change when it sees one (keep the work v1):
   two tabs no longer erase each other's pins.
8. **It costs a new player nothing.** `stand.js` (23 KB with its styles) loads on the first tap or key, or with a
   strip once there is something on the stand. `facts.json` (32 KB) loads when the Stand first opens.

## The fact card

One card lies on the Stand. It stays for the day, so the Stand is the same each time it opens, until **Another** deals
the next. A card may lead somewhere: a term, an exercise, a view of the neck, the tuner.

**The deck** is `facts.json`: 118 cards at launch, each a fact, a piece of history or a thought, 240 characters at
most, in Tess's voice (TESS_VOICE.md), tagged with instruments (guitar, bass, ukulele, banjo), genres (the partner's
twelve styles) and topics. Nothing goes in that a standard reference would not back; where the record is disputed the
card says so. Add a line to `dev/content/facts/facts.py.txt` and run it.

**How a card is chosen.** Every page left open for 2.5 seconds adds one to each tag it is about (an exercise, a neck
view, a reading by its title and summary, the scale in the key chip); pinning adds two; choosing a style for the band
or the partner adds two to that genre. Each count halves every ten days, so last month fades. A card scores by its
tags' counts (divided by the square root of how many tags it has), plus a bonus if it is for the instrument in hand
and a penalty if it is for another one, plus one if it has never been shown, minus up to 1.4 if it was shown recently
(fading over three weeks), plus a little chance that changes daily. When a tag earned the card its place, the card
says which: "Picked for rhythm, which you've had open lately."

**How it looks.** A laid sheet (the baked card sprite, so its shadow is the app's one light), on uncoated stock a
shade under the white keys, with two layers of the full-strength paper tooth at different scales so the grain never
tiles in step, and a sheen that runs the way the window light does (141°). The type is pressed in: the lower right
edge of each letter carries a hairline of that light by day, and by night the bone ink sits on black stock with the
upper left edge in shadow. A ruled head with the kind, the topic and the card's number. No blur without an offset
(glow lint), no props, and the card holds its own controls, so it passes the depth grammar as a tray.

## Index tabs (NAVIGATION.md rule 2a)

The Library's four tabs and Practice's two (**Exercises · Paths**) are **index tabs**: the header's bottom rule is the
top edge of the page, the tabs stand on it, and the one you are on is the same paper as the page and covers the rule.
The others are the sheets behind: a shade down, a little shorter, each with its own drawn shape, so a tab you are not
on is plainly there. One control (`IVHost.indexTabs`, class `iv-itabs`): the same radio group as a segmented control
(roles, roving focus, arrow keys, `data-k`), 44 px to the finger, 40 on a phone on its side. The Fretboard keeps its
own row for now.

Practice's home is now two tabs: **Exercises** (Today, the strip, the five sections) and **Paths**
(`#/practice?tab=paths`, the guided paths). A session shows no tabs.

## Not built yet

Playing the Stand in order as a session; pin buttons on the pages themselves; dragging to reorder; strips on the
Fretboard and Jam; per-exercise settings (the partner's style, a chord pair) inside a pin; the rest of the audit's
plan (the one-row exercise head, the 56 px home rows, Call and answer's Partner sheet, the type roles, the renames).


## The Stand as the hub (stand home v1, 5 Dec 2026; live since integrate-1, ADR-084)

Owner: "implementing an expertly and well researched music stand system design as the central hub of the app"; on the
proposal (https://claude.ai/artifact/SRCQGkBNFFVZE9tjVXkYY6), "Yes to all of those": the Stand first of five places,
This week, and the pencil. The only home since integrate-1 (6 Dec 2026, ADR-084; Owner approved it): no switch, the
old record (`interval.standhome`) cleared, `?stand=` changes nothing, and the Stand inside Find is gone. A page is
pinned from the Stand ("Pin what you last had open"). Code: the hook in `blocks/64-iv-stand-hook.js`,
the place in `blocks/16-module.js` (`ivStandPlace`), the page in `dev/src/stand/stand.js` (`home`), its styles in
`stand.css` ("stand home v1"). Test: `tests/stand_home.py`; the desktop audit covers it (`tests/desktop.py`).

With the switch on:

1. **Five places**: Stand · Fretboard · Library · Practice · Jam. The app opens on the Stand and the mark goes to it.
   This amends NAVIGATION.md rule 1 (the switch was retired in `integrate-1`, ADR-084). Find goes back to finding (no Stand at its top).
2. **One sheet leads.** *On the stand*: the last thing played (the Stand's "Lately", which now keeps the key,
   instrument, tuning and capo it was played in), with the one primary action, **Pick up where you left off**. It opens
   the page in that setup and says so with the app's receipt ("Picked up … from your stand", with Undo). Beside it,
   *Start today's set*. With nothing played yet, the sheet offers today's set.
3. **Today's set** is Practice's Today (`interval.practice.v3`, `today`): its three rounds, ticked, the next marked;
   before it is made, the three kinds of round it will hold. *Play the set* and *Carry on* go to `#/practice/today`, which
   plays the rounds in order. One set, owned by Practice.
4. **Pencil.** One note for next time (280 characters, with what it was written after and when), and *How did today
   go?*: Rough, Getting there, Clean, for today only, a second press takes it back. Plan, play, reflect: the three
   phases of self-regulated practice (McPherson and Zimmerman), the reflection being the one practice apps skip.
5. **Pinned**, as before (eight at most, Arrange), plus *Pin* what you last had open.
6. **Clipped on**: the tuner (the tuning's name), the key (opens the key chip's sheet), and the tempo when the rhythm
   engine is on. No drone: the app has none, and the Stand does not pretend.
7. **This week**: seven bars, today's outlined, and the total. It counts seconds while the app is in front of you and
   you are playing (sound) or touching it (a tap or a key in the last 90 s), in 15 s steps, and not the Stand page
   itself. Fourteen days are kept. No streaks, no badges, no reminders (rule 4 above still holds for pins and visits).
8. **The fact card**, as before.
9. **Layout.** Phone: one column, sheet, set, pencil, pins, clip-ons, week, card. From 1100 px: three columns, the
   pins left, the sheet with the set and the pencil in the middle where the eye lands, clip-ons, week and card right.
10. **Cost.** The page every player loads carries the switch, the place and the Settings field (about 0.6 KB after
    removing 0.7 KB of gradients nobody used); the Stand itself is in `stand.js`, loaded when it opens.

Not built yet: dragging pins on a desktop; the set's rounds handing straight from one to the next without Practice's
page between (Practice's own Today does this already); a note per pin.

Planned to replace parts of the above (5 Dec 2026): "The Stand you can play from", below. Until it is built, the
above is what ships behind the switch.


## The Stand you can play from (stand home v2; planned 5 Dec 2026, not built)

Owner, 5 Dec 2026, sharing "Interval · Music Stand · Design review, 05 Dec 2026" (`dev/project/audit/
music-stand-audit-2026-12-05.pdf`, a review of stand home v1 at `0a86837`): "take what you deem useful and beneficial
from this audit, while keeping the music stand lean and intuitive, creating the best possible heavily researched and
cross-referenced music stand functionally and aesthetically, and integrate that into the next phase of development".
The audit's five code findings were checked again on `main` at `856bb68`; all five hold (roadmap F-078 to F-083).
Plan: the roadmap's Trust 2, Part B. Decision: ADR-069. Mock: `mocks/stand-v2.html`.

**In one sentence:** the Stand shows the one thing to play next, starts it with a sound, and keeps your own cue for it
beside it; everything else waits its turn below.

### What it takes from the audit, and what it leaves

Taken: three records with three meanings (history, checkpoint, pin); a return made by playing, not by lingering; the
set kept on return; pin from the page you are on; one playable instruction and one setup line; one filled action;
**Hear it** in place; the set named by exercise and target, with the real reason each round is there; the cue written
after a round and shown beside the activity; drafts that survive a redraw; one sheet, thin rules; an honest week; a
fact card that can sound; the access targets; the acceptance scenarios.

Left: the swallow print and other commissioned art (the audit calls it a bet; the Stand shows the music itself
instead, and Owner's cut-paper identity stays the app's one art direction); new colour values (the app's tokens
already hold the red and the pencil blue); an Edit mode for reordering the set (one **Change** per round instead);
the three ratings ("How did today go?"); the user-study protocol (its scenarios become tests and Owner's checks).

### Three records, three meanings (built first)

| Record | Made when | Holds | On the Stand |
|---|---|---|---|
| **History** | a page is open 2.5 s (as now) | the page and when | Nothing on the lead. It feeds the fact card's tags and Find's recents only. |
| **Checkpoint** | you *do* something: a Practice round started or answered; Play in Jam; a note sounded on the Fretboard; a reading's example played or its tool used | what that room needs to put you back: Practice, the exercise, level, settings, and the set's id, date and round; Jam, the A2 chart (arrangement, section and loop bars, metre, tempo, key); the Fretboard, the view, key, instrument, tuning, capo; the Library, the reading and its anchor | The lead sheet: the latest checkpoint of any room. One per room is kept. |
| **Pin** | you press Pin | a fixed copy of a checkpoint, plus its cue | Pinned, eight at most. Opening a pin starts from the copy; what you change goes to the checkpoint, never back into the pin. |

Rules. Each room owns its checkpoint (`checkpoint()` and `restore(cp)` on the place); the Stand only shows and
reopens it (NAVIGATION.md rule 4, one owner per setting). **Resume is silent**: it puts you back, it does not play. A
checkpoint that cannot be saved leaves the last good one in place, and says so once. A record from stand v1 that has
only an address says **Open again**, not Resume. Pins, checkpoints and drafts go through `IntervalStore` with A3's
merge-on-write; store format 2 carries them.

### The page

Phone, top to bottom. Wide (from 1100 px): two columns, the lead sheet and the set on the left at reading width, the
pins and the card on the right; capped at 1200 px.

0. **The date line**: "Saturday 5 December · about 40 min on 3 days this week". The week's bars open from it. The
   figure is labelled as what it is: time the app was in front of you with sound playing or a touch in the last 90 s,
   rounded to the quarter minute (F-083).
1. **The lead sheet**, the one raised sheet on the page:
   - kicker: the room and "where you left off", or "next in today's set" when the set has a round left and nothing
     newer was played;
   - the title (Newsreader);
   - **one playable instruction**: the round's own prompt ("Every E on string 5"), Jam's section and loop ("Bars 3 and
     4 of D · A · Bm · G"), the Fretboard's view ("A minor pentatonic, box 1 to box 2");
   - **the setup line**, which is also what the old "Clipped on" did: the tuning (opens the tuner), the key (opens the
     key sheet), the tempo (opens the pulse chip). Three quiet keys in one line;
   - **your cue** for this activity in pencil (Newsreader italic, `--iv-b`), when there is one;
   - **Resume**, the page's only filled button (`--iv-accent`), and **Hear it** beside it: the call, the example or the
     loop's first bars, in place, then silence. Shown only where the room can sound it;
   - the **incipit**: the music itself, small and printed (the chord row, a bar of pulse with its groups, the neck's
     window). Decorative for assistive technology; the instruction says it in words.
2. **Today's set**, owned by Practice. Three rows, each the exercise and its target in words ("Find the note · E on
   string 5"), with the plan's real reason in small type ("not played for 6 days", "last time 5 of 8", "to end on
   music"). Each row opens its round *inside the set*. **Start set** (Carry on, once begun) is the set's one action and
   is hidden while the lead already is the set's next round. **Change** on a row offers another exercise of the same
   kind. Before Start, the plan is a preview and writes nothing; Start commits the rows, their levels and a revision
   once (F-081).
3. **Pinned**: as stand v1 (eight, Arrange, Undo), plus a **Pin** key in each room's head, where the thing is. The
   empty state points there: "Pin anything from its own page: the pin is beside its title." The strip's Stand key goes
   to the Stand when it is home, and to Find's Stand panel only when it is not (F-080).
4. **The card**: as stand v1, filtered by the instrument, its tuning and whether its example can sound; **Hear it**
   when a card carries one; **Another** and **Hide** (Hide drops the card for good).

Off the home page: the Pencil section, the three ratings and Clipped on (their jobs moved into the lead sheet), and
This week (into the date line).

### After a round: one line, and you may skip it

When a round ends, or a Jam loop stops after a few passes, the page offers one field: "Anything for next time?" with
**Keep** and **Skip**. What you write becomes the cue for that activity and comes back on the lead sheet beside it. A
half-written cue is a draft kept per activity until it is kept or cleared, so a redraw or another tab cannot lose it
(F-082).

### The look (Folio, ADR-039 onward)

One sheet carries the light and the shadow; the set, the pins and the card are printed on the page under hairline
rules. One pressed action per screen. **Colour belongs to the Stand** (Owner, 5 Dec, considering): the app's red
(`--iv-accent`) for Resume, the kicker and the set's numerals; pencil blue (`--iv-b`) for your cues; nothing else
coloured. Type: Newsreader for titles and cues, Instrument Sans for controls and the setup line, tabular figures for
times and tempos. Plain mode drops the paper's grain; reduced motion drops motion.

Targets: 44 to 48 px keys (WCAG 2.2 AA's 24 px minimum is the floor, not the aim); 4.5:1 for text and 3:1 for the
keys' edges in every state, pressed and selected included; reflow at 320 px and at 200 % text without loss; focus
visible above the dock; every drag has a key alternative.

### Why (each choice, its evidence, and how strong it is)

| Choice | Evidence | Strength |
|---|---|---|
| Hear it before or while you play | Luciani, Cortelazzo and Proverbio 2022 (*Scientific Reports* 12:19822; 56 guitarists, 59 pianists): listening to a piece improved articulation and smoothness, listening while playing reduced intonation errors, and beginners gained most. Hewitt 2001 (*JRME* 49(4)): a model helped young players only when they also evaluated themselves | Two studies; supports a short model, not this layout |
| The lead shows your last action, plainly | Trafton, Altmann and Brock 2005 (HFES): a blatant cue to the last action sped resumption; a subtle cue was no better than none. Altmann and Trafton 2002 (memory for goals): cues add activation to a decaying goal. Hodgetts and Jones 2006: a cue altered after the interruption impedes recovery | Lab tasks, not music; the reason for one obvious lead and for a cue that stays put |
| The cue is a line you write for next time | Gollwitzer and Sheeran 2006 (meta-analysis, 94 tests): if-then plans raised goal attainment (d = 0.65). Osborne, McPherson, Miksza and Evans 2021 (*Psychology of Music*): a guided practice diary shifted conservatory pianists' self-regulation across a semester. McPherson and Zimmerman's three phases (plan, perform, reflect), already the Pencil's basis | Strong in general (the meta-analysis), small in music (diaries); one optional line, after playing |
| Reflection after the round, never on arrival | The same three-phase model puts self-reflection after performance | Model, not trial |
| Change one round; no streaks; time is no grade | Carter and Grahn 2016 (*Frontiers in Psychology* 7:1251; ten clarinettists): some advantages for interleaving, raters disagreeing. Duke, Simmons and Cash 2009 (*JRME* 56(4); 17 pianists): time and repetitions did not predict next-day performance; fixing an error where it occurred, and varying tempo, did | Small samples; enough to give players control and to keep minutes out of any judgment |
| A pin is fixed; the working copy is separate | Soundslice: clips (saved passages with their loop) and speed saved per piece, separately. Guitar Tricks keeps history apart from favourites (the review's reading; not checked here). Duke 2009's top pianists varied tempo between trials, which needs a working tempo apart from the saved one | Products show it can be done, not that it teaches better |
| One filled action, one sheet | Interval's own depth grammar and NAVIGATION.md (one owner, one primary); the audit's reading of the screenshot ("three starts") | Convention and inspection |

### Acceptance (the audit's scenarios, as tests and as Owner's checks)

Tests (`stand_trust`, `stand_home`): start a round, read an article for five seconds, open the tuner, reload: the lead
is still the round, with its set, round and cue, and Resume makes no sound. Play a loop in Jam for real (not a record
inserted by hand) and come back: the lead is the loop, at its tempo and bars. Pin a loop at 90, practise at 72, come
back: Resume is 72, the pin opens at 90. Replace a ninth pin and Undo: order and cues are kept. Two tabs and a
restore: no pin, draft, cue or set link lost. At 320 px and 200 % text, keyboard only, TalkBack, reduced motion.

Owner's checks, with a guitar in hand: from opening the app, how long to the first sound you meant to make; whether
Resume put you back where you were; whether the set's reasons are true; whether the cue you wrote is the one you see
next day. Required: zero lost pins, drafts, cues or set links in the scripted scenarios before the Stand becomes home.

### The bar, with the Stand at its centre (planned 5 Dec 2026, with stand home v2)

Owner, 5 Dec 2026, on a screenshot of stand home v1 (the Stand circled into the bar's middle slot): "plan to optimize
the look, feel, and functionality of the bottom bar, with music stand as the centerpiece with a legible but
aesthetically pleasing icon and refined design that's seamless with the rest of the app". Applies while the Stand is
home (the switch on); with four places the bar keeps its order. Mock: `mocks/stand-v2.html` (the bar and the icon).

1. **Order: Fretboard · Library · Stand · Practice · Jam.** The places you read from on the left, the places you play
   in on the right, the Stand between them and under the thumb. The app opens on the middle slot.
2. **Equal slots.** Five destinations of equal width and height (the platform guides' three to five, each with icon
   and label). The Stand's emphasis is its place and its home role, not a bigger button: no raised disc, no
   floating action, nothing that reads as a different kind of control.
3. **Labels always.** Five one-word labels under their icons, never truncated or shrunk; the whole slot is the target
   (at least 48 px tall, the bar 64 px plus the safe area).
4. **The selected place is a paper tab, not a dark slab.** The slot you are in is cut from the page's own paper and
   stands a hairline above the bar, lit by the one light, with its icon filled in ink and its label in ink at 600. The
   others are outlined icons in `--iv-ink-2`. Today's selected slab (dark, raised, heavier than anything on the page)
   competes with the page's one filled action; the tab does not. No colour in the bar: the Stand's red stays on the
   Stand's page.
5. **Re-tapping the place you are in** takes you to its top, and on the Stand to the lead sheet. Each place keeps its
   own state when you leave and come back (NAVIGATION.md rule 1's places).
6. **The icon** (`stand` in the shell's icon set, redrawn): a music stand in profile seen square-on: a desk tilted a
   little back with a lip at its foot, one sheet on it with two staff lines, a single mast, three feet. Drawn on the
   24 px grid with the set's 1.75 stroke, round joins; the sheet reads at 18 px (the compact size), the feet keep it from
   reading as a lectern or an easel. Selected, the desk fills and the sheet stays paper with ink lines. The same
   drawing is the Stand's mark on its own page and the strips' Stand key.
6b. **Practice's icon** (ADR-071, 6 Dec; `mocks/icons-practice.html`): the start-repeat sign, a heavy bar, a light bar
   and two dots. Resting, the dots are rings; selected, they fill with the accent, so choosing Practice reads as its
   dots lighting. The metronome it wore before moves to the pulse chip (ROADMAP, "M"); no two destinations, or a
   destination and the chip, share a glyph. The mock also shows the Stand redrawn in the set's filled style beside
   the others, for comparison with this item's stroked drawing; B5b picks one style for all five.
7. **Feel.** A tap gives the app's light haptic and moves the tab in one short step (none with reduced motion); the
   page under it does not slide. Badges: none (nothing on the Stand is a notification).
8. **Access.** Each slot is a link with its label as its name and `aria-current="page"` on the selected one; focus
   visible above the safe area; contrast 4.5:1 for labels and 3:1 for the outlined icons in day and night.

Evidence: the platform guides agree on three to five destinations, icons with short labels, and a selected state
carried by a fill and an indicator (Material 3 navigation bar; Apple's tab bars; SAP's Fiori for both). The centre
slot is a convention from those guides' own apps for a primary place, not a finding: Owner's choice, kept honest by
equal slots.
