# Interval: state of the project

One page of facts. Last checked 11 December 2026, evening, on Owner's PC, from the `fable/surface` worktree on top of `integration/dec11` at `d3a5f8a`.

Five words that are not the same: **implemented**, **committed**, **tested**, **deployed**, **confirmed by Owner**. Only the last one closes an item. This page uses each word only where it is true. The long version this page replaces is in git at `3752f2f`.

## Where things are

| Thing | Where | State |
| --- | --- | --- |
| Source | This folder, a local git repository since 11 Dec. The baseline is `3752f2f`, "Baseline-Interval-2026-12-11". | No remote is configured. Everything since 6 Dec exists only on this PC, inside OneDrive. |
| Branches | `baseline/2026-12-11` (frozen), `integration/dec11` (the main folder), `astra/safety`, `fable/surface`, `sound/retune-dec11` (parked) | The two agent branches are worktrees under `%USERPROFILE%/.codex/worktrees/`. `integration/dec11` holds four safety commits from Astra. `fable/surface` sits on top of it and has not been merged. |
| GitHub | `github.com/ambugaton5-alt/interval`, branch `main` | Holds the 6 December release. A push to `main` deploys to production. |
| Production | https://interval.ambugaton5.workers.dev | Release `2026-12-06.pc-uke-6`. Nothing from Conversations 01–12 is deployed. |
| `release.json` | Repository root | Names `2026-12-06.pc-uke-6`; its six hashes do not match the files here. The tool that writes it is Python, which this PC does not have. |
| CI | `.github/workflows/ci.yml` | Cheap checks on a push; browser tests by hand only. Not run against this folder's state. |
| Old mirror | Claude artifact "Interval — Fieldwork" | Retired 6 Dec (ADR-074). Shows a banner linking to production. |

## What is in the folder

- The app: `index.html` (1,454,247 bytes) plus late-loaded modules and JSON. `node dev/tools/build_node.mjs check` passes here: every generated file matches its source.
- The library: 183 readings (guitar 149, ukulele 20, bass 8, banjo 6), 209 examples, 10 collections, 320 terms, 136 fact cards, 169 progressions, 162 Partner licks. Two files are staged in `dev/corpus/src/`: the corrected u13 and its figure.
- Work from Conversations 01–12 (6 to 11 Dec): implemented in this folder, in the baseline commit, not deployed. Most of it has not been seen, heard or played by Owner. The list is below.
- A measured picture of the interface as it is: `dev/design/specimen/before-2026-12-11/specimen.html`. 210 distinct treatments across 29 views, 98 of them buttons, 43 type sizes, 42 shadows. On `fable/surface`.
- A proposed component kit: `dev/design/kit/`. One token table over the existing Folio variables and five primitives (button, segment, chip, card, sheet); 8 type sizes, 4 corners, 3 heights. `node dev/design/kit/check.mjs` passes 54 checks in headless Chrome, day and night, desk and phone. The app loads none of it. Not yet seen by Owner. On `fable/surface`.
- **Jam on the kit (prototype).** `dev/design/kit/jam/`: Jam laid out with the kit, Play and Write as one switch, the editor docked beside the neck. Stand-in neck, no sound, nothing stored; the app loads none of it. Its check passes 41 of 41 in headless Chrome. Owner asked for it on 11 December and has not yet seen it.
- u13 (the ukulele FDCAG lesson) is corrected on `fable/surface`: five verified C major grips, sound before explanation, 638 words, a new two-route scale figure. It is the first real build through the fixed corpus builder. `node dev/project/handoffs/u13-correction/verify.mjs` checks every fret group it prints. Not yet read or played by Owner.
- Tests: 104 Python tests with Playwright that cannot run on this PC, and 33 Node tests. Of the 30 older Node tests, 25 were run on 11 Dec: 23 passed, 2 failed because the tests are stale. Astra's three new ones (`corpus_preservation`, `runtime_safety`, `smoke`) pass here.

## What has been checked, and how

| Claim | Evidence | Limit |
| --- | --- | --- |
| The build is deterministic | `build_node.mjs check`, run 11 Dec in this worktree | Covers generated files only. Twenty hand-edited root scripts are outside it. |
| The app loads and its five places work | Headless Chrome on this PC, fresh profile, seven screen sizes, day and night (the 11 Dec audit) | Software rendering. No phone, no GPU timing, no screen reader. |
| Lesson examples sound the pitches they print | 14,509 example events, zero mismatches (corpus toolkit, 11 Dec) | Frets written in prose tables are not checked by the toolkit. u13's are, by its own verifier. |
| Circle → Jam → Undo restores the song | Run twice in a fresh profile, with a reload | A handoff still replaces the open song and relies on Undo. |
| Revealing an answer earns no credit | Two reveals give streak 0 | Listening to a demo still counts as a correct answer. |
| A corpus build keeps what it was not asked to change | `node --test dev/tests/corpus_preservation.mjs`: 4 of 4, run 11 Dec. Empty staging leaves the layer alone; a partial edit keeps all 101 patches and both paths; a shrinking path is refused | One real build since the fix (u13, on `fable/surface`): the index, bodies and layer were compared with the commit before it, and only u13 and its new figure differ. |
| An edit shows up on reload; bad audio frames cannot block later notes | `runtime_safety` 5 of 5 and `smoke` (five places in headless Chrome, then a changed `partner.js` picked up on reload), run 11 Dec | The silent-lab fix is tested in Node, not yet heard in a lesson. |
| Sound | Nothing | No agent can hear. Every sound claim waits on Owner. |

Results recorded by earlier sessions in another environment (the Python browser tests, the "21/21" and "30/30" counts) have not been reproduced here. Treat them as reports, not as verification.

## Faults that can destroy work

1. **No off-machine copy** of anything since 6 Dec. Open. Owner decides where it goes.
2. **A corpus build used to delete about a third of the lesson prose.** Fixed in `7869c80` and tested (above). Before any writing build: run the preservation test, run `build --dry-run`, then read the diff afterwards. On the baseline commit and on production's source the old builder is still there.
3. **The service worker could pin stale code.** Fixed in `62b9780` and `f7435a5` for local hosts and for unversioned files; tested (above). Not yet deployed, so installed copies of the 6 December release are unaffected either way.

The full list, with evidence, is `audit/2026-12-11-fable-audit-and-roadmap.md`, sections 3 and 4.

## Waiting on Owner

Implemented, never heard, seen or played by him. Each needs a few minutes of his attention, not more code.

- **Ear:** heavy guitar v3; palm mutes and kick-locked chugs; riffs for nine bands; band moments in Jam and Call and answer; the drummer's measured timing in the app; comping in the pocket; the organ and strings fixes after his last notes; ukulele strokes, baritone voice and low-G warmth (Conversation 10 engineering); the 65-track Jam library.
- **Eye:** marker realism and the brighter night markers (10 Dec); the drum-view mock; anti-aliased card edges.
- **Hands:** Practice in six sections, Arpeggios, Triads, CAGED connections, the guided courses and Wait mode; the u14 ukulele pilot.
- **Device:** offline install in airplane mode; the tuner's microphone at the production address; speed on a real phone; any real banjo or ukulele.

Heard and approved by him already: the Folio look, the Stand as home, the rhythm engine (6 Dec); bass rigs at −2 dB; organ v2 on eight of eight pairs; strings v2.

## Who is doing what

Owner directs: taste, repertoire, release. Astra has the engine room (repository, build, tests, storage, service worker, audio, theory core). Fable has the surface and the meaning (design system, layout, lesson engine and content, the harmony truth set). File ownership and the milestones are in section 5 of the audit named above. `ROADMAP.md` still describes the twelve-conversation plan and has not been folded into that yet.

Content on hold: the nineteen further ukulele readings and the seventeen song studies.

## Rules that are easy to break

- Never test a restore, a migration or a storage change against real saved data. `Interval.exe` uses port 41731 and holds Owner's saves; the dev server is `node dev/tools/serve.mjs` on 41732.
- Edit sources, rebuild, and let `check` compare. Never hand-edit a generated root file.
- Do not weaken a check to get a pass.
- Do not push to `main` to "save work". It publishes.
- Planning lives in three files: this page (facts), `ROADMAP.md` (order), `DECISIONS.md` (why).
