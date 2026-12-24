# Interval on desktop and phone

12 December 2026 · Local integration build · Index SHA-256 prefix `a9def84903b2`

## PC

[Open the full 3440 × 1440 Jam view](3440-jam.png)

![Jam on the ultrawide display, light theme](3440-jam.png)

The upper-left light reaches the track selector, the paper in Stand and the lesson and drill cards. Grain stays at the same scale as the sheets change size. High uses the existing Folio stock on a wide screen with a fine pointer. Standard retains its previous treatment. These captures use the current playable markers. The [parallel lighting study](../../../render/truth/set-1121/transfer/README.md) remains separate.

### Dark theme at 1366 × 768

| Place | What to compare |
| --- | --- |
| [Stand](1366-stand.png) | The lead row, one Start action and the three rounds below |
| [Practice](1366-practice.png) | The same round names, levels, reasons, time and tempo next to the guided course |
| [Library](1366-library.png) | The lesson rows align with the desktop margins and retain their baked edges |
| [Fretboard](1366-fretboard.png) | The explanation below the neck shares the paper finish |
| [Jam](1366-jam.png) | The track selector catches the same light above the chart |

## Phone

![Stand and the set side by side in landscape](808-stand.png)

![Note Finder answer keys beside the instrument](808-practice-today.png)

![The full neck overview and confirmation on level three](808-practice-find-note-level-3-today-1.png)

| Viewport | Space below the lowest answer key | Space below the level 3 confirmation |
| --- | ---: | ---: |
| [360 × 640](360-stand.png) | 10 px | 26 px |
| [375 × 667](375-practice-today.png) | 16 px | [58 px](375-practice-find-note-level-3-today-1.png) |
| 412 × 749 | 60 px | 73 px |
| 808 × 325 | 9 px | 22 px |

These distances are to the bottom of the content area above navigation, for the captured questions. Word wrapping changes with the note and the level. Answer buttons were at least 44 CSS pixels tall. Short screens can still scroll for explanations and follow-up actions.

## Verification

The [survey](../cohesion-dec12.cjs) checked eight views at six viewport sizes, with no page errors or measured horizontal overflow. Each desktop place was switched from High to Standard and back. The [measurements](report.json) cover all 48 views. Selected screenshots are included here. With Playwright and Chrome available, run `node dev/project/audit/cohesion-dec12.cjs --shots` for a fresh set in the temporary directory.

[Tempo tests](../../../tests/tempo.cjs) cover six entry routes with and without a saved tempo, plus edits and reloads. The [daily tests](../../../tests/today.cjs) cover real clicks, help without credit, a reload, two tabs and a returning player. The [rig test](../../../tests/rig_audio.cjs) verified the saved amp edit in Standard and Studio. The playback and export difference measured about −96.3 dB for the test signal in both.

The [PC reference](../../../performance/pc/README.md) and the [pluck timing trial](../../../performance/pc/offset.md) used their own matched builds. The trial reduced the delay on the changing third, with 66–84 ms still to recover. Playback frame times missed the 16.7 ms target. These are muted browser checks. Physical display timing, listening and play on a real phone remain open.
