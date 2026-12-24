# The specimen: Interval before the kit

`before-2026-12-11/specimen.html` is one self-contained page: every distinct button, segment, chip, link, field, card, sheet and bar the running app draws, photographed by day and by night, with the type sizes, colours, corners, shadows, paddings and CSS variables actually in use. Open it in any browser. It is the "before" picture for the component kit (roadmap milestone 1).

Nothing on it is designed. It is measured from the app at 1440 × 900 across 29 views, in a fresh Chrome profile.

## Make it again

```
node dev/design/specimen/harvest.mjs            # about four minutes; writes dev/design/specimen/out/
node dev/design/specimen/page.mjs               # writes out/specimen.html
node dev/design/specimen/page.mjs dev/design/specimen/out dev/design/specimen/<name>/specimen.html
```

Needs Node 22 or later and an installed Chrome (`CHROME_PATH` overrides the search). No packages. The harvest serves the repository root from a private port, refuses `sw.js` so no cached shell can answer, and uses a temporary profile, so it never touches a saved session.

## How to read it

- Two elements are the same **treatment** only when family, size, weight, case, text colour, fill, outline, corner radius and shadow all match. Height and padding are listed under each treatment, not counted as new ones.
- Each tile shows one real element, the count of elements that share its treatment, the class names that produce it, and the views it appears in.
- Resting states only. Hover, focus and pressed are not captured. Sheets are captured once each, as they first open.
- `data.json` beside the page holds every number on it, for a later run to be compared against.

## Files

- `cdp.mjs`: a small driver for the installed Chrome over the DevTools protocol, plus a static server. Built-in `WebSocket` and `fetch` only.
- `harvest.mjs`: the list of views and the measuring code.
- `page.mjs`: turns a harvest into the page.
