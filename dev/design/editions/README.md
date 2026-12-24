# Interval · Editions

A local design study of one musical idea across the five places. Both editions use the same playable score, C–F–Fm–C. The exposed melody is G–A–A♭–G.

## Play locally on this PC

Open [open.cmd](open.cmd) with the checkout’s Node, Playwright and Chrome available. From the repository root, `node dev/design/editions/preview.cjs` also starts it when Playwright is on the Node path. Closing the window ends the temporary localhost session. Opening the source HTML by itself bypasses the local server and cannot load the instrument.

On Stand, play all four bars or tap one. In Library, watch the three voices move as the chords sound. Fretboard shows strings 3, 2 and 1. Practice asks whether the high note moves in bar three. Jam loops the example, with a choice of major or minor. Change tempo in the masthead. Escape stops playback. The link at the lower left switches editions on the same page.

## Design decisions

- The engraved edition borrows the pacing of a book. The three swallows introduce the top line in bars two through four. A red figure in the tab marks that voice. On the neck the red diamond retains its usual job of marking the chord root.
- The colour edition borrows the bold, offset geometry of a record sleeve. The three discs are inline SVG. Both editions have a dark playing page with a four-beat guide.
- The five places sit in the running head. A second path in the footer walks through the music in teaching order, from Stand to Library, Fretboard, Practice and Jam.

## Scope and evidence

[Checks](samples/checks.json) are regenerated with `open.cmd --check`. They include eight Chrome sizes, both designs and five places. The harness also checks signal in a muted Web Audio graph, shape changes and both roots, playback position, practice reveal and the loop controls. It does not grade the sound or measure phone latency.

This is a self-contained lesson prototype. No production app routes, files or saved sessions are changed. It does not implement the entire product, key changes, tuner or settings. The local player uses a simple four-beat schedule and the site's original CC0 Meta Open Sound nylon HD parts 4–6. Samples load on first play. Switching sections stops the study. Switching editions reloads the example. A third-bar choice made after a chord is scheduled takes effect audibly on the next pass.

Typography uses the project’s Newsreader, Instrument Sans and Folio accidental fonts. Paper comes from the local Folio assets.

## Artwork

The built-in imagegen tool generated the engraving in [swallows.png](swallows.png). Final prompt follows.

> Create a standalone panoramic, exquisitely printed natural-history wood engraving for the lead illustration of an independent fine-art music journal. A composition about three descending notes. Aspect ratio 2.25:1, horizontal. Three distinct, beautifully engraved fork-tailed barn swallows at different heights swoop in an unmistakable descending diagonal from left to right over the open water of a Pacific Northwest island strait. The nearest, largest bird is left of center, dynamic wings lifted, the two smaller birds continue down toward the right. Keep all three silhouettes distinct against open ivory sky with wonderful lively anatomy. A single solid, perfectly round, muted vermilion orange sun just right of center sits behind the birds. Layered low evergreen islands with a tiny distant lighthouse, finely rippling parallel horizontal lines across the water, a few tall windswept conifers entering the left edge, craggy ink rocks in foreground. Air and negative space between elements. The sky should be open plain off-white paper. Exactly two printing inks on natural warm ivory stock: deep midnight petroleum green-black and the single spot-color vermilion sun. Abundant precise white-line hatching, restrained, intricate handcut texture, rich solid darks, masterly economy. Sophisticated art direction at the intersection of a Japanese woodblock and a vintage bookplate engraving. Flat artwork, landscape runs full bleed right to the four edges. Absolutely no text, lettering, glyphs, musical notation, frames, borders, UI, hands, or mockup. No vignette, no aged sepia filter, no gradients.
