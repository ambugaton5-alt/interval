# PC day

## Doubts first

**No verdict yet on 60.** Linux Chromium has no RTX here. Nobody tried a double-click in Windows, heard the band, touched a real shelf or timed two complete runs on the PC. Only the timer has a hard limit (285 seconds for both passes together). It reports an incomplete attempt if the limit is reached. A folder or a file of the right length cannot tell us if the samples sound right.

## On the PC

In dev/render/face double-click **Check this PC.cmd** first. It reads the remote head without updating local refs, compares worktree status, briefly binds and releases 41731, checks both decoded locations in host order and never opens a player profile. A separate job branch will correctly say it differs from one-neck. Free space allowances are 4 GB for a fresh decode and 3 GB for the band. Node 22 or newer supplies the WebSocket used for timing. No install step for Playwright.

**Time the neck.cmd** starts its own server on 41760 and a new muted Chrome profile per light and pass. Keep the PC free. The first line gives the verdict. See the table and all 16 full-size pictures under `C:\dev\jobs\pictures\neck-…`, outside the checkout. Each pass takes Chord in its scale, One box, Triads and Follow the light in both lights. The browser names the adapter.

Headless Chrome at 3440 × 1440, device scale 1. Frame intervals come from Face. P99 is the 99th percentile. In all eight playing windows require mean ≤16.75 ms and p99 ≤16.8 ms (one 60 Hz interval with timestamp rounding), advancing audio time and actual chord changes. This measures render cadence, not display scanout. The app band plays Four Chords in G and the fast change in Bebop Blues at 180. A silent band cursor alone cannot pass. An incomplete or software draw cannot pass. An otherwise passing pair with missing timing or over 10% spread against run one is uncertain.

GPU is median timed tracing work, Show the renderer’s smoothed display cost during tracing. Idle tracing has no new GPU samples. At rest measure from navigation to Face settled, keeping the board awake for the first 200 intervals. During music take the first settled view after a change, measured from that change. If the chords keep changing before that happens, both runs may say still tracing. No invented zero.

## Checks on f150d2a

- `node --test dev/render/face/tools/{pc-check,measure}.test.cjs` in Bash gave 12 pass, 0 fail. Before implementation the always-yes timer failed all three original tests and the dummy checker failed five. Planted stale local origin with a newer remote, occupied socket, missing drive, low disk, incomplete stereo file masking a good pair, spaced paths, slow tail, inconsistent and missing run, software GPU and a stale lit flag after loss.
- `node dev/render/face/tools/pc-check.cjs` found Node v24.22.3, 30.0 GB here, 41731 free, local changes, neither Windows Chrome nor G, and 0/93 parts at each location. Repeated without Node write permission. No sounds written.
- `node dev/render/face/tools/measure.cjs` with CHROME pointing to a Chromium wrapper named “No graphics card” with GPU and software rasterizer disabled returned “INCOMPLETE - No hardware graphics card in Chrome.” The plain control walkthrough at 3440 × 1440 separately confirmed all four view choices, song clock at 92 and 180 and six successive two-beat changes. No plain frames count as timing evidence.
