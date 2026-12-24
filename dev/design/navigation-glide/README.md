# Interval · Glide

[Gesture](samples/gesture.gif) · [Phone](samples/touch.png) · [Desktop](samples/1366-dark-peek.png)

This is a navigation study in a temporary Chrome session. It keeps the five original links, the shell’s saved routes and the shared musical controls. The traveling ivory surface reveals a precisely clipped second rendering of the symbols. Only the original links receive input. Reduced motion removes the travel.

## Try it

With the checkout’s Node environment, Playwright and Chrome available, run `node dev/design/navigation-glide/preview.cjs`. Add `--desk` for the desktop layout or `--dark` for Black paper. Close the window to stop the preview.

1. Open Jam and return to Stand.
2. Hold the Stand link for a moment. Slide over Practice to inspect the set, then Jam to see the loop. Release on Jam to return. Slide off the bar and release to cancel.
3. With a mouse, rest on a destination for a preview or drag across several. With keyboard focus on a link, Space previews it, arrows move focus and preview, Escape dismisses and Enter follows the link.

Preview details are read locally from rendered panels when available. Unvisited panels can show a general description. The preview does not start playback, activate hidden screens or query a player’s files. The visual cards are supplementary and hidden from assistive technology. Screen-reader equivalents for the new details, device feel, native long-press menus and actual playback continuity need dedicated review before integration.

## Checks

Run `node dev/design/navigation-glide/preview.cjs --check` with Sharp 0.35 available to refresh the [measurements](samples/checks.json), captures and animated screenshot. Chrome uses disposable profiles with the microphone unavailable and sound muted. The checks cover direct links, preview without navigation, release, cancel, keyboard, Back, reduced motion and layout. The GIF samples browser animations at controlled times and holds the cards for reading. It is not a frame-rate benchmark.

The floating control and transient detail draw on [Apple’s tab bar presentation](https://developer.apple.com/videos/play/wwdc2025/284/). Consistent icon sizes and a quiet desktop rail draw on [Linear’s UI refresh](https://linear.app/changelog/2026-03-12-ui-refresh).
