# Interval navigation · sixth round: consolidation (13 December)

Chris on the fifth round: “I don’t find any of these visually appealing, but optimally consolidating information and functionality into it is a great idea to make things more intuitive and save screen space.”

In Jam today, three strips sit around the music: the header, the transport and the place bar, 186 px in all. These three live phone studies combine them, in a satin-ink console material with ivory keys:

| Study | Structure | Bars in Jam |
| --- | --- | --- |
| A · Capsule | No header. A large title in the page. Two floating capsules: places (only the current one is named) and music (key, tempo, play; tap for a sheet with key, instrument, tempo and the tuner). | 134 px with the title, 74 px once it scrolls away |
| B · Spine and deck | Places as words in a 46 px spine at the top. A dark deck at the bottom on every page: key, tempo −/+, chord, beat lights, play. | 122 px |
| C · Island | One floating island: places at rest, and it becomes the transport while the band plays. Tap the place icon to switch places. | 136 px with the title, 76 px once it scrolls away |

Run `node dev/design/navigation-console/shots.cjs` from the checkout root, with Playwright on `NODE_PATH`. It captures every study by day and night: at rest, in Jam, playing, playing away from Jam, and the open states. These are visual studies only, and nothing in the app changed.
