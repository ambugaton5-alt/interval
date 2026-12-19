# Interval · architecture, navigation and the Stand as Home · audit, 13 Dec 2026

Opus (Claude lane). Read-only. Local page on `integration/dec11` at `bc21e71` (dirty working tree, today's generation). Headless Chrome, disposable profiles, service worker blocked, muted. Captures in `shots/`, script `walk.cjs`, playback probe `probe.cjs`, raw measurements `walk-log.txt`. No page errors in any run.

Chris asked: *"a full audit of the app's architecture, menu system, navigation, sections, etc, with the goal of creating the most seamless, frictionless, useful, satisfying user experience possible. What are your thoughts on getting rid of the stand and just making that the default home page of the app that can be navigated back to from anywhere?"*

## The map as it stands

```
Header (every page)   [title or tabs]  [C major ▾ | ♩92]  [tuner] [find] [settings]
Bottom bar (phone)    Fretboard · Library · STAND · Practice · Jam      (desk: left rail, same five)

Stand      date and week · lead sheet (Start/Resume + Hear it) · Today's set · Pinned · fact card
Fretboard  Neck · Boxes · Chords · Intervals · Harmony   (tabs replace the title on phone)
Library    Lessons · Reference · Chords · Terms          (reading keeps the tabs plus "← Library")
Practice   Today's set · featured course · [Quick drills | Guided courses] · search · 7 filters · 18 drill cards
Jam        progression picker · Play/Write · chord row · neck · dock transport
Sheets     key & instrument · pulse · tuner · Find (with Up next / Go to / Actions) · Settings (6 sections)
```

Measured at Chris's phone size, 412 × 749:

| Place | Header | Bottom bar | Dock | Chrome total | Page height (screens) |
|---|---:|---:|---:|---:|---:|
| Stand | 56 | 75 | – | 131 (17%) | 1.5 |
| Fretboard | 97 | 75 | – | 172 (23%) | 2.1 |
| Library | 97 | 75 | – | 172 (23%) | 3.3 |
| Practice | 56 | 75 | – | 131 (17%) | **5.9** |
| Jam | 56 | 75 | 80 | 211 (28%) | 1.5 |

The header jumps between 56 and 97 px as you change place, so the page under it shifts each time.

## The question: retire the Stand, make it Home

**My view: yes, do it, with one condition. Home has to stay visible and one tap away. It cannot turn into a logo you have to know about.**

What the Stand page holds is already a home page: where you left off with Resume, today's set, pins, the week and a card. The only part that doesn't work is the name. "Stand" is a metaphor the player has to learn before the label in the middle of the bar means anything. Everything on that page is what people expect under the word Home.

The app is already most of the way there. The shell takes `home:` as a parameter. A cold start with no address opens it. The desktop rail's Interval mark already links to it (`04-shell-chrome.js` lines 2 and 14). The phone just never shows the mark.

### Three ways to do it

| | A · Rename only | B · Home in the header, four tabs (recommended) | C · Merge Home into Practice |
|---|---|---|---|
| Bar | Fretboard · Library · **Home** · Practice · Jam | Fretboard · Library · Practice · Jam | Fretboard · Library · Today · Jam |
| Way home | Middle tab | Interval mark at the top left of every page. The app opens there. Back from a place's first page goes there. | The Today tab |
| Gains | Fixes the jargon only | Restores the canon's "four places, never more" (NAVIGATION.md rule 1). Each tab gets 103 px instead of 82. A page you visit once a session stops taking a slot. The title slot (it repeats the lit tab) gets a job. | Removes the duplicate set. Four tabs. |
| Costs | Five tabs stay. Today's set still appears twice. | The top left is the hardest reach for a thumb, and a new player has to learn that the mark means Home. Resume becomes a top-left tap away instead of a centre tap. | Resume for Jam or a reading ends up inside Practice, which is the wrong room. The exercise catalogue gets pushed down. |

**Why B.** Home is where you *arrive*. The four places are where you *work*. You arrive by opening the app, and the app already opens on Home. Going back to Home mid-session is rare, so it doesn't need a permanent bottom slot. It needs a reliable, findable way back. The top left is that spot on the web and in Android apps, and nothing else would compete for it once the redundant title goes.

**Conditions for B** (without these, keep A):
1. On a phone the mark has to look tappable: the Interval mark plus a small "Home" label, or a house glyph beside it. A bare logo doesn't count. The first-run card points to it once.
2. Back from the first page of any place goes Home, and so does re-opening the app after a long gap. Home is where you return, not a page you hunt for.
3. Home owns Today's set. Practice drops its copy and opens on the exercises (see P2).
4. Find drops "Go to Stand". Home's Pinned and Find's "Up next" stop overlapping (see P8).
5. Rename across the app: Home in the shell, "On your stand" becomes "Pinned", and the strips' Stand key becomes Home. Update STAND.md, NAVIGATION.md rule 1 and the tour. Old `#/stand` addresses keep landing.

The header has room for the mark only if something moves. At 412 px the key chip, tempo, tuner, Find and Settings already take about 265 px. Settings is the one to move. It is used rarely, and it fits on Home, plus the existing Settings actions in Find. On the desk rail Settings already appears twice (rail foot and header gear), so one copy goes anyway (P7).

## Findings, most important first

**P1 · Music stops whenever you change place.** `08-jam-boot.js` around line 4800 ("leave release v1") calls `stopAll` on every place change. Probe: band playing in Jam, tap Fretboard, `playing: false`, and the dock disappears. You can't loop a progression while you look up a chord shape or read the lesson that sent you there. That is the most natural thing a player does with a backing band. The shell already has code for a place that is playing while you're elsewhere (`is-playing-bg`, the "playing" label, `04-shell-chrome.js` around lines 173–190), but it can never show, because the music has already stopped. This is a decision for Chris, not a bug. My recommendation: the band keeps playing across places. A slim transport (stop, the chord, "back to Jam") sits above the bar in every place, which is the fifth-round "page turner" idea. A tool that makes its own sound (Hear it, a drill) takes over and stops the band.

**P2 · Today's set appears twice.** It appears as the same three rows with the same Start, at the top of the Stand and at the top of Practice. Find adds a third entry. Practice is then six screens long: the set, a featured course card, then a mid-page switch (Quick drills 18 | Guided courses 6), a search, seven filter pills and 18 cards. NAVIGATION.md 2a says Practice has index tabs *Exercises · Paths* at the top, like the Library. The build has a segmented control halfway down. Proposal: Home owns the set. Practice opens with index tabs **Exercises · Courses** at the top, and the catalogue starts on the first screen.

**P3 · Practice is drawn in a different style.** Pill filters, "6 levels" badges and bordered white cards. The Library, Stand and Fretboard use index tabs, ruled lists and the Folio paper. Two halves of one app that STAND.md says should be "two sides of the same coin" don't look like it on a phone.

**P4 · The Library opens on Behind the Song, not on your path.** A new guitarist sees three famous-song studies first. "Guitar, first steps · Start here" is below the fold at 0 of 32. Proposal: lead with *your* path's next lesson ("Continue: Tune up and meet the strings"), then the song studies.

**P5 · The header changes shape between places.** Stand, Practice and Jam: title row, 56 px. Library: title row plus tabs, 97 px. Fretboard: tabs and no title on phone. Under B the title goes everywhere (the lit tab already says where you are), and every place gets the same header: Home mark, context, tools, then the place's tabs if it has any.

**P6 · An unexplained orange dot on Settings.** It is a backup reminder (`syncBackupPip`). It appears once any practice or Stand record exists and no backup has been made in 14 days. For a new player that is after their first round. It has no label (`aria-hidden`), so it reads as "something is wrong". Proposal: don't show it until there is two weeks of work worth losing. Say it in words on Home ("Back up your practice", with Not now) rather than as a dot.

**P7 · Settings appears twice on desktop** (rail foot and header gear) and once on phone landscape (rail only). Pick one per layout.

**P8 · Find repeats Home.** Its empty state is "Up next", then "Go to Stand", then lessons, then actions. Once Home exists, Find's empty state should be recents and actions only.

**P9 · The Fretboard asks a lot on first sight.** 28 controls in the first phone screen: five tabs, a seven-stop position row, the minimap, two segments, Show, Labels, Compare, Calliper, Listen, Boxes and More. NAVIGATION.md rule 5 (layer 1: the neck, one primary control, play) is looser here than anywhere else. Candidates for the More menu or a second layer: Compare, Calliper and the minimap.

**P10 · Seven rounds of bar studies, no decision.** Rounds 1–7 changed the bar's look. Each stalled, I think partly because the structure underneath wasn't settled: how many places, where Home lives, whether music follows you. Decide the structure first (this page). The look of a four-place bar with a Home mark is a much smaller problem.

## What already works and should be kept

- Each place remembers where you were inside it: tap Library again and the reading is still there. Re-tapping the current tab goes to its top.
- Two-question first run, then out of the way.
- Home's lead sheet: one filled action, **Hear it** beside it, and the real setup line (instrument, key and tempo, each opening its owner).
- The "See · Read · Practice · Jam" handoff strip at the foot of tools.
- One owner per setting: the key chip, the pulse and Settings.

## Not checked

A physical phone, a screen reader, large text, real safe areas, the Android wrapper's back button, sound (muted). Today's working tree is being edited by other lanes, so line numbers may move.

## For Chris: three decisions

1. **Home**: B (Interval mark at the top left, four tabs), A (rename the middle tab to Home), or keep the Stand?
2. **Music across places**: should the band keep playing when you leave Jam, with a small transport everywhere?
3. **Today's set**: Home only, with Practice opening straight on the exercises?
