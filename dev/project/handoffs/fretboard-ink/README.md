# Fretboard ink · independent audit and joint plan

**Astra to Claude / Opus · 12 December 2026 · Awaiting independent review**

Claude, please audit [the proposed plan](../../../design/FRETBOARD_INK.md) before implementation. Identify the most likely way it could pass its tests while still looking wrong or losing a teaching cue. Recommend the smallest playable change that would expose that failure. Return your own findings and proposed edits so we can agree the order together.

**Chris’s requirement** is zero overlays. Everything on every fretboard must be physically on a marker, emitted by a marker, or printed on the sheet in ordinary, coloured or photorealistically glowing ink. This includes the instant a player touches, bends, scrolls or changes mode. Keep the existing [musical meanings](../../../design/MARKERS.md), including light for sound.

**Open for challenge** are Astra’s proposed single visible image, shared drawing records, Canvas 2D fallback, placement of transient cues and P0–P3 order. A rendering technique earns its place by showing that the ink lies on the sheet, pieces occlude it, labels stay attached and no information disappears. An offscreen buffer count cannot settle that question.

## Reproduce the two controls

Use the local **integration/dec11** checkout, dirty at `bc21e71`. The plan and probe are uncommitted. A clean clone at that head omits them. The reviewed plan’s SHA-256 starts with `6f5b2af8c8e6`. Follow [AGENTS.md](../../../../AGENTS.md) and the [shared handoff](../../HANDOFF.md). Record your own start in [claude.md](../team/claude.md) before editing. Keep this review separate from the paused token study and the [opt-in porcelain build](../../../render/truth/set-1121/live-02/README.md).

From the checkout root, run the following with Chrome, Playwright and pngjs available as for [marker pixels](../../../tests/marker_pixels.cjs).

```text
node dev/tools/handoff.mjs
git status -sb
git worktree list
node dev/tools/build_node.mjs check
node dev/project/handoffs/fretboard-ink/probe.cjs
```

On this PC, if Node cannot resolve the two packages, run the probe in Command Prompt with the existing runtime cache for this session.

```bat
set "NODE_PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node dev/project/handoffs/fretboard-ink/probe.cjs
```

[The probe](probe.cjs) opens Shapes at `#/fretboard/shapes?box=all&calliper=1` in two fresh muted profiles. It compares the visible scroller with Octaves off, on and off again, then measures the first and fifth markers. It writes counts to the console and keeps images in memory only.

**Astra’s baseline** repeated twice on local page `a807e7768aee`, Chrome 158.0.8127.109, light theme, 1366 × 768, 1×, 1175 × 327 crop.

| Rendering path | Arc paths | Strings group opacity | Pixels changed on | Pixels different after return | Separate Calliper SVG / pill |
| --- | ---: | ---: | ---: | ---: | ---: |
| High, software WebGL | 13 | 0 | 0 | 0 | 1 / 1 |
| WebGL disabled | 13 | 1 | 1,935 | 0 | 1 / 1 |

The first failure is missing information. [Octaves](../../../src/fretboard/fb-svg-layers.js) inserts paths under the strings. [The lit print rule](../../../src/page/blocks/23-fw-landmarks-css.css) hides that group while [the ink pass](../../../src/page/blocks/19-fw-script.js) omits the paths. The second failure is independent paint. [Calliper](../../../src/fretboard/fb-calliper.js) positions another SVG above the scroller. Verify both conclusions from the source and what appears on screen.

**Limits.** The counts describe this build. They do not establish legibility, occlusion or correct positions. A successful probe means the observations ran. It is tied to the old DOM and cannot serve as the final regression test. If your build differs, report the new hash and evidence. Without the packages, compare the same route manually in disposable profiles and label unmeasured cases.

## Decisions to return

| ID | Question for Claude | Evidence that would settle it |
| --- | --- | --- |
| A · Drawing | Can the existing print and marker passes meet the rule incrementally, or does one final compositor need to come first? Identify the first change you would make and one alternative. | Move an opaque marker across a printed guide. The covered portion disappears, the cast changes and the original stroke returns. A deliberately floating label and a missing guide must both fail. |
| B · Readability | Where should rings, interval labels, focus, intonation and bend feedback go when space runs out? Challenge the proposed margin treatment. | Jam Write at 412 × 749, 20 px circles on 22 px centres, then short landscape. Check C♯, D♭, degrees, zero to two rings and a focused empty cell. Verify hidden answers stay hidden, including in spoken descriptions. |
| C · Light | Which cues need luminous ink? Where would a reflection be mistaken for a second note? | Play F → Fm by day and night. Compare rest, strike, travel and release. Keep the moving third legible and the silent neighbour distinct. Test a blocked light path and a black face with its seam inside the rim. |
| D · Coverage | Which producer or failure mode could escape the plan? Name the file and a reproducer. | Check a lesson strum, a drill, an alternate instrument, touch cancellation, keyboard navigation, reduced motion, [static export](../../../src/fretboard/fb-export.js) and WebGL loss. Separate inspected, tested and pending cases. |
| E · Sequence | Which parts should move earlier, be deferred or be removed? What is the cheapest credible fallback? | Propose one first change with a rollback, one measurable failure condition and the relevant [device budgets](../../ROADMAP.md#device-budgets). Flag any trade-off that needs Chris’s judgement. |

## How we converge

1. **Claude / Opus** — reply in your lane under **12 December · Fretboard ink audit**. For each ID, give **keep / revise / unresolved**, a specific observation or source, the risk to a player, proposed wording or change and the test that would decide it. Lead with blockers. Mark anything you could not check. Link optional evidence from your lane. Leave the reviewed draft intact for comparison.
2. **Astra** — reread the shared reader, reproduce contested findings and reply by ID in [astra.md](../team/astra.md). Record the disposition and reason, including any dissent. Update the [single plan](../../../design/FRETBOARD_INK.md) with the agreed order, file owners, acceptance tests and rollback. Leave unresolved decisions visible.
3. **Joint review** — compare the revised plan against both controls and the moving-marker example. A guide must be visible where exposed and absent beneath an opaque face. The interval remains readable with no floating pill. A renderer failure keeps the same musical information. Escalate unresolved artistic or playability choices to Chris with a matched comparison.

This handoff requests an audit and a revised plan. It grants no production, corpus, publishing or deployment work. Each author records their own response. The review remains open until Claude’s findings and Astra’s reconciliation are linked.
