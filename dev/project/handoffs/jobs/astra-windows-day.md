Before sitting down: yes, if Library opens in the frozen copy, press **Esc** before the first **/**. This branch fixes the first press.

## Doubts first

No RTX, guitar, real G library, player profile, listening verdict or trial of the external score download. A temporary drive contains practice loops exported by Interval itself. They exercise learning, book loading and casting. The check says nothing about the music made from the usual scores. On both runs the instruments are Interval's own recordings. No scores, book, profile, MIDI or WAV leave the machine.

## What actually broke

- With a fresh profile the first slash went into Library's picture filter. I got “No picture by that name” with Four Chords in G still selected. Opening Library automatically now leaves the keyboard free. Opening it on purpose still focuses its search field.
- On [Windows](https://github.com/ambugaton5-alt/interval/actions/runs/51892076342), the Get ready window had already discarded all three headings and the funk result at the pause with G, and the first heading without it. The test reads the console cells. Get ready now keeps just the needed results and prints diagnostics if a step fails. A missing drive is explained before attempting to teach. Both new launchers check Node 22, quote the path, and pause on exit. The launchers use UTF-8. Guidance uses straight quotes.
- The [first probe](https://github.com/ambugaton5-alt/interval/actions/runs/51891841848) read the right text but detached the runner's own console. A separate process now reads it. The PC window showed “Ready    This copy matches origin/one-neck (fdaf0d19).” and “Missing  93 decoded parts.” before setup.
- The repository's separate Ubuntu release check reports stale entries for index.html, practice.js, partner.js, play.js, content.json and readtools.js. No release files are changed here.

## Reproduce

A push to this branch alone starts [the Windows job](../../../../.github/workflows/windows-day.yml). Public repository, [standard hosted runner](https://docs.github.com/en/billing/concepts/product-billing/github-actions), read-only token, no artifact or cache step. It follows **Get it** under a folder called Guitar desk, checks the clean copy, then detaches that worktree at the push under test. It starts again from a clean worktree without G. Each command opens through its Windows shell association. It must retain the expected text, with a pause or a live server. The page test uses the installed Chrome with an empty profile.

Local output from `node --test dev/render/face/tools/{pc-check,measure}.test.cjs` was 12 pass and 0 fail. Faults include an occupied port, missing half of a stereo pair, a moved remote and a stale lit label. The browser test also renames the exported Lead track in memory and requires the check to reject it. The original synthetic fixture used clean guitars and could produce a book without a metal player. With the distortion channel in the fixture, the exact E Phrygian track had learned players and 306 lead notes trading, zero sitting out. Those figures describe the test fixture alone.

On the local test machine the actual Chrome track made a nonzero signal (peak 0.528) and a MIDI Lead. I first tried sound export before all the recordings were decoded and it timed out. With all 93 parts present, the exporter on the same saved request wrote a 36,288,044 byte stereo file at 48,000 Hz, 93 bars, 9,072,000 frames. The separate `node --test dev/tests/finished.mjs` passed both funk and shuffle, including the missing-soloist control. These are checks of the files. I did not listen.

## Windows evidence

On [the paired run](https://github.com/ambugaton5-alt/interval/actions/runs/51893535683), the printed windows retained all three headings, the five style results, final advice and pause. Both timing windows said “INCOMPLETE - No hardware graphics card in Chrome. Enable graphics acceleration and check chrome://gpu.” Neither printed a reading. One problem with my first fixture was instructive. An existing G:/interval-sounds folder was enough to make the server advertise the sample library. The scores now go in a different folder, G:/practice sets. The sound library indication alone does not certify the contents of a real drive.

Chrome's clock advanced, but even an empty audio module stalled under Playwright 1.55.1. Starting audio services made no difference. Switching the test tool to 1.62.1 fixed the [stock Chrome check](https://github.com/ambugaton5-alt/interval/actions/runs/51896698291/job/160450423449). The log reads “First slash opened Find. Enter pressed.” and then “Clock and band both moving”. No audio module or musical code changed.

[Both clean Windows runs passed](https://github.com/ambugaton5-alt/interval/actions/runs/51896698291/job/160450423123) with Chrome 159.0.8154.59. The first used the temporary G drive. The second had no G at all.

| Window or page | With G | Without G |
| --- | --- | --- |
| Players from the book | true | false |
| E Phrygian prog metal peak | 0.567 | 0.524 |
| Lead present in MIDI, removed lead caught | yes | yes |
| Trade fours WAV, bytes | 36,288,044 | 36,288,044 |
| Time the neck | INCOMPLETE, no hardware graphics card | INCOMPLETE, no hardware graphics card |

Both launchers kept “Leave this window open while you play. Close it to stop.” The setup, check and timing windows all kept “Press any key to continue . . .” on screen. Chrome produced the files inside a throwaway session. No Windows save dialog or physical double-click by a person was tested. The temporary audio startup probe has served its purpose and is out of the workflow.

One more [repeat](https://github.com/ambugaton5-alt/interval/actions/runs/51897939495) caught a problem with my setup. The remote advanced to 7b44762 between installs. A second depth-one fetch rejected the update before the no-G check. The workflow now initialises the missing tracking reference once. Each installation still does the ordinary fetch, worktree add and pull from Saturday. Both then test this job's changes on fdaf0d1.
