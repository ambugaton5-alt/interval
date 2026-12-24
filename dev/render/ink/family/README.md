# Afterlight on the printed fretboard

Open [the comparison](index.html) locally. Earlier is the intermediate ink update. Afterlight uses the same synthetic positions and a fixed lamp envelope on page `1ccc66514af6`, core `cf34b53e9f90`, studio `688b4b9ac933`. Each plate comes from the app at 860 × 800, High quality, 2× screen pixels. The [other studies](../scene/index.html) cover the guides, Study light and flat fallback.

## Where the light comes from

These historical captures used the full 512 × 1024 linear atlas from the [studio bake](../../truth/set-1121/afterlight/assets/README.md). The [current polished pieces](../motion/index.html) use separate 512 × 512 day and night maps under paper/folio with their SHA-256 prefixes. The renderer builds levels in linear light and develops each sample after adding its live light. The window in each face comes from the bake.

Five directions to an area light sample each extruded silhouette at its foot, crown and nearest approach. The lamp shadows also march the shared distance field. The two nearest visible pigments are approximated on each shoulder. Six external lamps can illuminate the paper and nearby pieces while up to sixteen faces can sound. The printed string receives light along its actual orientation.

The new emitter model places a strip behind a rounded transparent foot. Seven refracted rays in cross section project onto the paper using the measured gap to the edge. This is a local caustic approximation. The original under-mounted source could not light the lip. The projection does not trace a full 3D scene or compute indirect paths between every pair of surfaces. The simplified shadow tier skips this calculation.

## Reproduce

Use the normal Node build, then run these commands with Playwright on NODE_PATH. The first writes matched captures when MARKER_EVIDENCE points at a directory. Reserve --before for a separate baseline with INK_DIR set. The second checks a cold Standard touch session, the existing instrument, texture upload, canvas count and Jam's audio Studio.

```text
node dev/render/ink/family/check.cjs
node dev/render/ink/family/touch.cjs
node --test dev/tests/marker_pixels.cjs
node dev/tests/marker_roles.cjs
```

Standard and High request the studio module at startup. The first touch leaves the finish alone. A delayed optical map waits for a quiet surface if it arrives during a note. Use ?afterlight=off before the route hash to compare the procedural fallback. The tests use disposable browser profiles. Hardware timing and physical phone review remain open.
