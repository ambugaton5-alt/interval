# Interval navigation · Contents and Margin

The question is how much of the page should belong to moving between places. Both prototypes use the shell's own five links, stored routes and current page state.

**Contents** opens the index from the title, or the Interval mark where space is tight. It leaves the whole width or height available to the music until you switch. Choosing another place takes two taps. The small drawings are illustrations, not live notation.

**Margin** keeps five printed names on the page with a diamond marking the current one. On a phone this takes 49 CSS pixels, leaving 26 more for Jam than the 75 px original. On a PC it uses a 121 px left column, 37 more than the original. Both measurements are for the supplied examples.

## Try it locally

With Node, Chrome and Playwright available, run `node dev/design/navigation-contents/preview.cjs`. Add `--desk` or `--dark` as needed. Alt+1 shows Contents, Alt+2 shows Margin and Alt+0 restores the original. Close the window to end the local session.

Use `--check` for [browser measurements](samples/checks.json) and screenshots. Checks exercise the five links on phone and desktop, verify minimum 44 px hit areas and current page, and test Escape focus return. The study uses temporary browser profiles and the existing locally generated app. No profile migration, audio evaluation, native device checks or production wiring.
