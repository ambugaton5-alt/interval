# Interval Opal · Windows prototype

[Open the prototype folder](../../../../../../../../prototypes/Interval%20Opal/). Start **Interval Prototype.exe** for Neck or **Open Jam.cmd** for Jam. Use High graphics. Keep the app directory and launcher together. This local copy has its own disposable session. The original app and earlier Exposure build remain independent.

## What to look at

- Hold the E on the G string at fret 9. Compare [at rest](evidence/form/notes-rest.png), [pressed](evidence/form/notes-held.png), [Degrees](evidence/form/degrees-held.png) and [Both](evidence/form/both-held.png). The white inscription and the fine inset channel illuminate together. The shoulder still shows the window. [Night](evidence/neutral/dark-held.png) uses an ivory body.
- In Intervals select Show → Everywhere. Press the [blue E](evidence/print/sounding.png) by the red C. In Neck with roles shown, compare the [jade G](evidence/light/jade.png) with [the same pieces at rest](evidence/light/rest.png). Look at the underside of the quiet red C above G.
- In “A chord grows into a scale”, compare [Auto](evidence/source/source-auto.png) with [Off](evidence/source/source-off.png) in Look & display. Follow the upper right reflection and the shadow below and left. Compare a [compact grip](evidence/spot/grip.png) and a [string passage](evidence/spot/horizontal.png). [Jam](evidence/spot/jam-playing.png) keeps the studio window.

## Rendering

[Projector](projector.cjs) integrates a circular aperture with a weak marginal focus. A finite source softens the boundary. The four aperture samples share their direction with the shadows and reflections. The gate follows the lesson subject and accommodates long passages. Oblique projection affects the light only. The camera and paper registration stay overhead.

[Emission](emission.cjs) keeps the black ceramic opaque outside the inlays. Short and long scattering paths follow the actual glyphs. The coloured enamel also uses the existing diffuse transport field. A finite luminous arc reflects in nearby glaze, with local visibility, diffusion and a weaker paper return. [Caustics](caustics.cjs) traces refraction through the rounded foot for each RGB channel, four shapes and twelve elevations. A broad, displaced diffuser prevents a detached second outline. The projected light interacts with the same stock and ink as the room light.

[The runtime](optics.cjs) reuses Exposure’s 256-sample overhead fields and adds two cached optical tables. It interpolates the traced fields during motion. Scattering, focused light and reflections are approximations. Live transport considers six casting voices and six nearby blockers per source. Additional voices can illuminate their own inscriptions while the casting slots crossfade.

## Measurements

- [Form](evidence/form/form.json) and [Exposure baseline](evidence/exposure.json) at 3440 × 1440. Held E median dark surface measured 41.4 vs 98.3 on the previous build, on a 0–255 scale. Median letter contrast rose from 6.07 to 14.47. The ring measured 1.86 px at half height with a 30 px marker radius. All 360 sampled angles passed in each label mode.
- [Colour transfer](evidence/light/lights.json), [neutral return](evidence/neutral/neutral.json), [print](evidence/print/print.json), [directional light](evidence/source/source.json) and [settings](evidence/spot/spot.json) passed. Auto → Off → Auto restored the same sampled paper.
- [Package check](evidence/report.json) and [ultrawide Jam](evidence/wide.json) verified hover and press registration, release, reduced motion, context recovery, chord changes and the 278-file app manifest. No missing board frames during the four-bar run. Startup can stall, including a 256 ms callback gap near playback start in the standard run.
- [Cold](evidence/cold.json) and [settled](evidence/settled.json) runs used muted headless Chrome and an RTX 4080 at 3440 × 1440. From navigation to the first ready board took 1.30 and 1.05 s. Sustained Jam callback gaps measured 10.3 ms at p95 in both runs. The immediate sweep showed 22 of 23 targets and the settled sweep showed 23.
- [Rapid presses](evidence/presses.json) measured a 165 ms first light. The next 27 presses had median times of 19 ms to downward motion, 39 ms to face emission and 99 ms to a projected light. The longer delay occurs as the six slots fill and fade between notes. Measurements describe browser state. Monitor presentation and audible timing were outside these checks.

## Rebuild and verify

Use the Live and Studio prerequisites with Node dependencies on the module path. From this directory, regenerate missing Exposure fields with `node ../overhead.cjs`. Run `node build.cjs --scratch` for an independent local copy. Optical tables are cached by source hash under the ignored fields directory. Set `INTERVAL_STUDIO_DIR` to the absolute path of the Opal package before running the checks below. The shared checks otherwise select an earlier build.

```text
node ../../../../check.cjs --opal --record
node ../../../../check.cjs --opal --wide --record
node form-check.cjs evidence/form
node press-check.cjs evidence/presses.json
node ../neutral-check.cjs evidence/neutral
node ../source-check.cjs evidence/source
node ../../spot-check.cjs evidence/spot
node ../../marker-check.cjs evidence/marker
node ../../light-check.cjs evidence/light
node ../../print-check.cjs evidence/print
node ../../../bench.cjs --studio evidence/cold.json
node ../../../bench.cjs --studio --settled evidence/settled.json
```

Clear the override to run `node form-check.cjs --baseline` against the installed Exposure build. Each rebuild uses the app sources available at build time. No audio, library or production source was edited for Opal.
