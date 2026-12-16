# Interval · start every implementation here

This applies to Astra, Claude (including Fable or Opus), Neon and anyone working in an Interval checkout. It applies again when resuming a task or changing phases.

1. Before editing, run `node dev/tools/handoff.mjs` at the checkout root. Read the **entire** shared handoff, all current lane notes, open requests and risks. The reader follows the linked worktrees, including pending notes. If unavailable, use `git worktree list` and read `dev/project/HANDOFF.md` in the integration checkout and `dev/project/handoffs/team/*.md` in each checkout manually. Check the relevant roadmap row and source in the working tree. Historical audit findings need rechecking.
2. Check `git status -sb` and the branch heads. Before your first edit, record an **In progress** entry in your own checkout under `dev/project/handoffs/team/<lane>.md` using the template in the handoff. Record what you read and what you are taking on. Name the actual files, dependencies and decisions other lanes need. Do not acknowledge on someone else’s behalf.
3. If paths or decisions overlap, leave a named request, work on independent files and reconcile ownership before editing the shared part. Reread the handoff before integration, after switching branches and whenever work resumes. Record discoveries, failed checks and changed assumptions as they happen.
4. At each pause, blocker or finish, close the entry with the exact change, evidence, remaining risks, next step and a request or “no action” for each other lane. Keep prior decisions visible. Distinguish uncommitted, committed, merged, tested, heard and deployed. Never include credentials, private recordings or real player data.

## Explore names and feel with Chris

Chris chose spare, precise names for tools, actions and system states. Keep conversational prompts out of controls. Write explanations and articles like an expert teacher and friend who enjoys exploring a musician’s curiosity. Treat this as the default for every review.

With every implementation, check the [naming and feel guide](dev/project/direction/NAMES.md). For player-facing work, involve Chris while choices are still inexpensive to change. Show two or three selectable directions in the actual task, including the current version where useful. Pair each name with the look, wording, touch or sound that would go with it. Make the comparison readable on a phone. Recommend one with a reason. Invite a mix, a different idea or keeping what works. Group related choices into one short review.

Keep reversible work moving. Carry forward choices Chris already made. A trial stays provisional until Chris chooses. Record the result, open questions and evidence in the lane handoff, then show the selected direction in the working flow. For internal changes with no perceptible effect, record that finding instead of inventing a naming decision. Product choices and release approval remain separate.

Use the source and corpus rules in [CLAUDE.md](CLAUDE.md) and the [roadmap](dev/project/ROADMAP.md). Preserve others’ edits. Use disposable profiles and regenerate derived files from source. No publishing or deployment without Chris’s explicit instruction.
