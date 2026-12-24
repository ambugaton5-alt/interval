# Interval

Guitar, bass, ukulele and banjo theory and practice. A static web app: one page, late-loaded modules, no server, no framework.

**Start with `dev/project/STATE.md`**: what is true now, the roadmap, the decisions and the latest handoff.

## Where things are

| What | Where |
| --- | --- |
| The app as served | Everything at the top level except `dev/`, `tools/` and this file |
| Source of record for the page, content, tools and tests | `dev/` (start with `dev/README.md`) |
| What the site serves | The repository root minus `.assetsignore` (same set as `bash tools/site.sh` builds into `public/`) |
| Tests | `python3 -I dev/tests/run_all.py.txt` (fast tier), `--slow` for more, or name tests |

## History

The first commit is a byte-for-byte copy of the Claude artifact "Interval — Fieldwork", version `1796220129-ead2` (2 Dec 2026). Every file's SHA-256 was checked against the artifact's manifest. Six drum kits (`kits/drs`, `jazz`, `rock`, `tight`, `vintage`, `virtuosity` `.mp3`) were over the size a session can read back and were added afterwards.

## Deploying

Live at **https://interval.ambugaton5.workers.dev**: a Cloudflare Worker (Workers Builds) connected to this repository. Every push to `main` redeploys; the check "Workers Builds: interval" on each commit shows the result.

To verify a deploy, fetch `/release.json` from the live address and compare it with the one in the commit (`tools/release.py`). From a Claude session, fetch it with a query string not used before (`/release.json?check=<label>`): the session's fetch tool can return a stale copy of the bare address (5 Dec 2026). Cloudflare also tries to build every other branch and fails (red mark on branch commits, 3 Dec 2026): previews are not set up, only the `main` check matters, and the fix is one switch in the Worker's build settings (see F-026 in the roadmap).

Cloudflare serves the repository root as static files. `.assetsignore` keeps `dev/`, `tools/` and these notes off the site. `tools/site.sh` builds the same set into `public/` for CI and for any host that wants a folder.

## Rules carried over from `dev/README.md`

- Run the fast tier before merging to `main`; CI runs the quick checks on every push.
- Lighting changes stay pixel-identical unless asked (`lit_fidelity_hash.py`).
- Every CC BY recording keeps its attribution in its map and in Settings › Credits, in the same commit.
- Git now replaces the "one writer at a time" rule and the patch-script workflow: one change, one commit, with a message that says what changed and why.

## Known test differences on GitHub's runner

`desktop` ("Intervals neck fills its frame", 0.93 at 1440 px) and `press` ("after the slide nothing is left pressed", dark) pass in a Claude session's headless Chrome but failed once on GitHub's Ubuntu runner (3 Dec 2026). They are left out of the push checks until someone looks at why; `gesture` fails in both places.
Since film-1 (5 Dec 2026), `folio`'s "a lamp's white, not a candle's amber" reads 0.71 to 0.73 on the runner against
0.79 in a session's Chrome (floor 0.74), on `main` and on branches alike; it is still in the push checks and fails there.
