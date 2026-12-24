# Interval navigation, second round

Open [the comparison](review.html) locally. Pick a bar and switch between Stand in Paper and Jam in Black paper. Phone and desktop use the same five links. Original shows the current app for comparison. The two [day](samples/day.png) and [night](samples/night.png) sheets are sized for a phone.

| Key | Study | What to look for |
| --- | --- | --- |
| Alt+1 | D · One string | Stand is the root. The moving fifth completes the mark at home. Watch the blue disc on a route change. At 58 px, this leaves the most room for music. |
| Alt+2 | E · In print | A nut and strings, spines, the mark, a repeat sign and a beamed pair each use the same three shapes. Look for the red underline when switching. |
| Alt+3 | F · Inlays | The selected inlay becomes a diamond on a wound string. Check how easily you can distinguish a destination from the notes in Jam. |
| Alt+4 | G · Songbooks | Each cloth cover keeps its color. The selected volume lifts and gets a gold rule. Check how the colors read next to chord cards. |
| Alt+0 | Original | Restore the original navigation. |

## Try the links

With Node, Chrome and Playwright available, run `node dev/design/navigation-interval/preview.cjs` from the checkout root. Add `--desk` for desktop and `--dark` for Black paper. The preview opens a fresh loopback origin in a temporary context. The microphone is unavailable and playback is muted. Close the window to stop it. Only that context gets the study CSS and pictograms.

Run the same command with `--check` to refresh samples and [measurements](samples/checks.json). Use `--sheets` to re-render the comparison using existing captures. The check visits the five places by touch and click, checks one current route, visible cues, 44 px minimum targets, center hits, label bounds and separation from the main pane. It also decodes all review combinations at two window widths. Original is measured for context only.

The desktop layout keeps the side rail and the compact landscape layout uses pictograms. These are explorations. Physical device behavior, assistive technology, tool return, playback and release readiness are outside this comparison. No production imports or publishing.
