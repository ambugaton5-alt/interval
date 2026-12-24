# Jam evidence · 16 December 2026

Frozen copy VUy4YQ · Windows · Chrome · disposable local profiles. The captures are 412 × 749 CSS pixels with touch emulation. Chrome was muted. App playback, state and generated files were checked. Speaker output, input, live monitoring, physical playability and player preference remain open.

## Repeat

From this folder, with Playwright on the Node module path, run each probe with the frozen checkout as its first argument. Use a private duplicate of the evidence folder to preserve the original captures.

```
node overview.cjs PATH_TO_FROZEN_CHECKOUT
node session.cjs PATH_TO_FROZEN_CHECKOUT
node touch.cjs PATH_TO_FROZEN_CHECKOUT
```

- [Overview](overview.json) records the first screen, editor, mixer, browser and export menu. Each control tuple gives the key or title, label, top edge, height and width in CSS pixels.
- [Session](session.json) records the song and mixer before and after changing the final F to Fm, undoing it, visiting Drums, Section, Band and Rig and switching off guitar. During Play, Library opened from the bottom navigation. The probe navigated directly to E07 and used the bottom Jam button to return. The song and mixer at start and return matched. The Jam position changed from C to G. The article showed Back to Jam. Continuous sound needs a listening check.
- [Touch](touch.json) records elapsed milliseconds and the topmost element at the centre of each control in the band of interest. At 449 ms and 942 ms the Fm explanation intercepted six chord buttons. At 942 ms Undo had already restored F major. At 1,404 ms Customize beat was obstructed. At 8,061 ms it was clear. This samples individual moments and does not establish the exact duration. Compare [Undo](undo.jpg), [Drums after Undo](drums-undo.jpg) and [Drums after the message cleared](drum-panel.jpg). The same probe also chose Regent, adjusted master by keyboard and began Trade.

## Existing checks

From the frozen checkout with Playwright available, the following command passed 13 of 13 checks in 139.6 seconds.

```
node --test --test-concurrency=1 dev/tests/jam_export.cjs dev/tests/jam_recall.cjs dev/tests/track_flow.cjs dev/tests/studio_cabinets.cjs
```

Export covered the eight-bar exchange, matching combined and standalone MIDI, signal in both halves, export counts and the muted-keys summary. Recall covered a rejected write, reload, version recovery and Undo. Track checks covered 320, 375, 808 and 1366 widths, dismissal, preview, filters, focus, spelling and draft preservation. The rig test checked the running transport through amp selection, cabinet art, fallback and offline retrieval of previously viewed art.

## Comparison limits

Tasks chosen first were playing a loop, changing F to Fm, muting guitar, adjusting the rig, opening a guide, previewing alternatives, restoring and exporting. The linked competitor materials in [cards](cards.json) were read on 16 December. The initial JoinMyJam attempt in benchmark.cjs lacked network access. The [follow-up](../probe/compare-sites.cjs) opened C–G–Am–F at 100 bpm in Pop at 412 × 749. Play reached Loading. There was no speed ranking or listening comparison. Forum comments are individual examples.
