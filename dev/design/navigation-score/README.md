# Interval navigation · fifth round (13 December)

[Open the study](index.html) · samples in [samples/](samples/)

A design study for the five-place bar. The earlier rounds (A–C, D–G, Glide, Contents and Margin) changed what the buttons were made of. This round asks what the bar knows, when it steps aside and where it lives. It has five live phone mock-ups at 412 × 749, day and night:

| Study | Idea | Bar height |
| --- | --- | --- |
| 1 · Rehearsal marks | Five boxed letters with names. Where you are is filled with ink. | 58 px |
| 2 · Ribbons | Five satin ribbons, each showing the place it is holding (“B04 · ¶ 3”). Jam goes live while the band plays. | 74 px |
| 3 · Running head | The places move to a ruled running head at the top. The thumb zone goes to each place’s main action. | 0 px at the bottom, +38 px on top |
| 4 · Page turner | Today’s bar, plus one new behaviour: it folds to a 32 px foot while the band plays or you scroll down. The chord follows you on its function paper. | 72 → 32 px |
| Marks that remember (recommended) | 1 + 4, plus a short ribbon tail on any place holding unfinished work. Hold a mark to read it. | 58 → 32 px |

Room for the page in Jam while playing: 602 px with the fold, against 562 px for today’s bar.

## Run

Open `index.html` through any static server, since the fonts load by relative path. To capture the samples, run `node dev/design/navigation-score/shots.cjs` from the checkout root. Playwright must be on `NODE_PATH` and Chrome installed. The script serves this folder on a loopback port and captures every study by day and night, at rest, in Jam, playing in Jam, and playing away from Jam. It also captures the whole page at 412 and 1366.

These are visual and interaction studies only. Nothing in the app changed. Not checked: a physical phone, screen readers, large text, real safe areas or the real shell’s routes.

Fonts are the Folio OFL files (see `assets/FOLIO-LICENSES.txt`). The paper is Folio’s day sheet.
