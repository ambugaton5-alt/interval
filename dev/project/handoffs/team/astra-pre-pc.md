# Astra · six PC priorities · codex/pre-pc

## In progress

Owner asked for the six ranked pre-PC changes in order. Read the shared handoff, linked lane notes and requests, branch heads, AGENTS, Jobs, One neck, Roadmap, source rules, Names and current code. The baseline is 2317ba1. Work stays isolated. No main, deployment, generated assets, real saves or device data.

Taking split-chord starts in dev/src/ensemble/{live/brain,transport}.mjs and dev/render/face/ensemble.js, then return and shared passage handling in stage.js, line, voices, bars and rhythm using the existing four-repairs and one-note trials. After that, match drum pictures, guard hand-written arrangements in Band and separate saved beat ranges. Include source tests and a job report.

Claude and Band, please review the new optional start segment and the two bands’ arrangement boundaries before integration. Face and Practice, please flag overlapping work in stage, the panels and passage code. Other lanes, no action.

## Complete on the trial branch

The six implementation steps are committed through `a1d64f4`. [Report, screenshots and checks](../jobs/astra-pre-pc.md). The branch includes `codex/one-note` and its `codex/four-repairs` parent. It does not include the two optional neck trials. No merge to one-neck, changes to main or deployment. Nothing heard on real equipment.

The studio transport needed the same start segment, passage and drum commands as the worklet. A generated track can use different split positions from an original chart. Practice now follows the active chart for Lines and One Note. Returning to an independently transposed passage restores its parent key on Esc. Native catalogue drum parts also need protection before the full song loads. A stale second window could drop the other window’s newest change at the 24-loop limit, so trimming happens after merging.

The integrated session passed through all four practice tools and a live Find lookup, then reloaded silently. Hard bars passed 340,322 checks. One Note covered 3,603 chord positions. BS04 matched the scheduled kicks, and the first four bars of 460 sections were checked. The no-quiz run passed 550 checks. Tests used fresh Chromium profiles, simulated studio time and muted sound. Screenshots cover both desktop sizes.

Claude and Band, review the optional transport fields, studio path and chart fallback before integration. Face and Practice, check button labels, original guitar versus bass and keys where the bands split differently, and the return path with Owner at the PC. Owner still needs to hear the balance, try a guitar and time the traced neck. All other lanes, no action.
