# Navigation, seventh round · a modular bar (13 Dec 2026)

Owner on round six: not every page needs play; wanted something universally useful, or modular per page, and more cohesive with the app.

**Proposal.** The five places stay fixed. Above them, a shelf holds only the keys a page uses, chosen from a kit of seven modules (Key, Tempo, Play, Now playing, Find, Reading, Today's set). The Stand has no shelf. The header keeps only title, Find and Settings, and scrolls away. A switch compares putting the page keys in the header instead.

**Cohesion.** Built from the app's own baked paper sprites (key, well, card, sheet, tab, tooth, copied from `paper/`), its place icons (`15-fw-icons.js`), 10/12/18 px corners, no pills, no glow (CUT_PAPER light rule). Round six broke these.

**Measured (412 × 749, header scrolled away).** Stand 67, other places 126 px; today 130, Jam 210. Keys in header: 123 / 182 px.

`node shots.cjs` (Playwright, installed Chrome) writes `samples/` for both placements, day and night, every place, reading, playing away, key sheet. No page errors, no horizontal overflow at 412. Not checked: a real phone, screen readers, large text. No app source changed.
