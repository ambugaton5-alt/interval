# Navigation studies · 12 December

[Compare the five places in context](review.html) · [Day](samples/day.png) · [Night](samples/night.png)

**Start with B, Porcelain keys.** The selected key sits below the other four, and its symbol catches the light. The silhouette remains clear even when viewed in monochrome. The chief risk is competition with the transport and the keys in Jam. Compare the night view first. If the bottom row draws the eye away from the music, try A.

| Study | On a 412 × 749 phone | At 1366 × 768 | Tradeoff |
| --- | --- | --- | --- |
| [A · Paper index](samples/412-light-stand-paper.png) | 62 px · a notch, ink and weight mark the current place | [84 px rail](samples/1366-light-stand-paper.png) | Quiet against the page. The small edge mark is easy to miss at a distance. |
| [B · Porcelain keys](samples/412-light-stand-keys.png) | 68 px · a colored pressed key with a lit symbol | [84 px rail](samples/1366-dark-jam-keys.png) | Strongest physical cue. Five sculpted keys give the bar more visual weight. |
| [C · Studio strip](samples/412-dark-jam-studio.png) | 48 px · names and a brass light | [54 px top strip](samples/1366-dark-jam-studio.png) | Frees 27 px on the phone and 84 px of width on desktop. Costs 54 px of desktop height. |

## What to try

Start on Stand, open Library, switch to Jam, then return to Stand. Try finding Practice while looking at the neck. Which bar makes the active place easy to find in the corner of your eye? Does the second row of controls in Jam still feel distinct from navigation?

The five links keep their live order and behavior, including returning to the last route and tapping the current place again. The study keeps the shared tempo, tuner, Find and one Settings control. On a short landscape screen each direction uses icons in the side rail with accessible names. The wide screen version of C moves the rail to the top.

## Run locally

Open `review.html` directly for the screenshot comparison. For live links, run `node dev/design/navigation-dec12/preview.cjs` from the checkout root with Chrome and Playwright available. Add `--desk` for desktop or `--dark` for night. Use Alt+1, Alt+2 and Alt+3 to switch, or Alt+0 for the original. Close the window to end the temporary session. It runs muted against a new loopback origin. The phone copies in Drive are still images.

Use `--check` to regenerate the local shots, sheets and [measurements](samples/checks.json). The study injects scoped CSS and symbols into a disposable copy in Chrome. No shipping file changes or additional production requests.

## What was checked

All three directions completed five route changes each on a simulated phone and desktop. Nine original views, 27 alternative views and 30 route changes made 66 observations. Each alternative had five links, one correct current page, a visible center hit on each link, and no overlap between navigation and the main area. The smallest tested link was 46 × 46 CSS pixels in landscape. The full comparison viewer passed 32 image and width checks. At 3440 × 1440 the app used its normal 2× scale.

These are visual studies. Thumb reach, large text, real safe areas, background playback cues, assistive technology, focus restoration after panels and a full rehearsal still need a separate check before adoption.
