# Interval · the Stand, its fact cards, and index tabs (canon, stand v1 and index tabs v1, 1 Dec 2026)

Source: Chris, 1 Dec 2026, after the Practice UI audit ("Interval Practice: UI audit and architecture plan",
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


## Proposed: the Stand as the hub (5 Dec 2026, awaiting Chris)

Chris: "let's move on to the next phase, while implementing an expertly and well researched music stand system design as
the central hub of the app". Proposal: https://claude.ai/artifact/SRCQGkBNFFVZE9tjVXkYY6 (mock: `dev/design/mocks/stand-hub.html`).
The app opens on the Stand; it becomes the first of five places (rule 1 of NAVIGATION.md would change); zones: On the
stand, Today's set (played in order), Pencil, Pinned, Clipped on, This week (needs his yes: rule 4 above forbids counts),
Fact card. Three decisions are his before any code.
