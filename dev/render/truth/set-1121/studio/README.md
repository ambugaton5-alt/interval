# Studio lighting · Interval 1121

**Recommendation.** Keep the simple shapes and change how the scene is lit. Use this trace as a reference for motion. Before chasing finer surface detail, photograph a glazed object on actual stock under one measured source. A matched photograph would tell us whether the remaining error comes from the material, light size, exposure or camera angle.

[Open the offline comparison](compare.html) · [Launch the local app preview](preview.cmd) · [Previous study](../radiance/compare.html)

In the large view, select **At rest**, then **Light from right**. The highlight should move right while the contact shadow moves left. Select **E** and vary **Lift**. Watch the amber patch on the sheet and the glancing reflection on the adjacent jade edge. **Previous** returns to the saved Radiance frame. Reset before comparing custom settings. The small pairs are fixed captures. Live controls need WebGL2. Alt+P toggles the PC trace in the app preview.

## Findings and implementation

### A single light for the window and its shadow

Radiance varied the shadow direction with the lamp but painted a separate reflected window and grazing strip. A reflected neighbour was approximated by its pigment. The physical cue that breaks first is motion. The shadow, the highlight and the reflection on the adjacent edge should all respond to the same change in the scene.

The [area light examples in Physically Based Rendering](https://pbr-book.org/4ed/Light_Sources/Area_Lights) show how increasing the apparent size of a source widens penumbrae and changes highlight definition. Studio defines one finite rectangular panel in board space. The diffuse path samples positions across its transmission pattern and tests visibility to the sampled point. It weights by source area, both directional cosines and inverse squared distance. Changing panel size or pose also changes the light visible to a reflected ray. The wall near the stock blocks more of the panel than a lifted piece does. The spread of the partial shadow follows that geometry. The night panel is smaller and warmer. Broad room fill represents the rest of the space.

### A glaze that can reflect the sheet and other notes

[Microfacet reflection theory](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) accounts for masking and shadowing among tiny facets. [Heitz’s visible GGX sampling](https://jcgt.org/published/0007/04/01/) concentrates samples on facets visible to the viewer. The new PC shader samples a visible normal in stretched coordinates, reflects about it and weights the result by Schlick Fresnel and the ratio of correlated masking terms. Painted lettering stays much less reflective. A separate primary reflection path can hit the actual paper, ink, neighbouring piece or panel. Subsequent material bounces are diffuse. Grazing surfaces and the illuminated edges of neighbours therefore affect the image without a separate drawn rim.

[PBRT’s path tracing discussion](https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/A_Better_Path_Tracer) explains the variance of sampling a sharp lobe with light samples alone. Here the two primary components are split. The panel is sampled directly for diffuse response and encountered by reflection for the glossy response. Each component counts it once. This is a limited split estimator, with no full multiple importance sampling or recursive glossy caustics. Pixel-scrambled progressive samples distribute the light, coat and underside samples over the existing 96 camera samples. [PBRT on stratification](https://www.pbr-book.org/4ed/Sampling_and_Reconstruction/Stratified_Sampler) describes why distributing low-dimensional sample sets separately helps. The extra reflected branch costs work even with the same camera sample count.

### A pool of colour that follows the lift

The old source was a small jittered patch near the centre and an exponential term based on distance to the outline. The new source is a circular diffuser on the underside. A first test with uniform radiance spread too much light across the night sheet. A shallow baffle now weights emitted radiance by the squared cosine to the source normal. Radii range from 0.715 to 0.79 of nominal marker radius. These are design assumptions. The camera, note envelope, face pigments, film response and +2.25 stop source setting carry over.

For parallel planes let a denote disk radius, h separation and d lateral distance. Write b = d² + h² − a² and D = √(b² + 4a²h²). The uniform disk gives Q = (1 − b/D)/2, the integral of h²/(πr⁴) over emitter area for point-to-point distance r. Differentiating the integrand in h gives the baffled integral of h⁴/(πr⁶) as Q/2 − h(dQ/dh)/4. This calculation avoids a noisy point sample where the paper is closest to the lamp. [integral.cjs](integral.cjs) checks the formula against direct numerical integration at 45 combinations of height, radius and distance. The largest relative discrepancy was 0.0093%.

The flat unblocked result is exact for that idealized disk. Multiplying by sampled visibility and a local paper slope correction is approximate under partial occlusion. Tilted receivers sample the disk directly. The paper and guide ink have separate response limits and night cast has artistic compensation. The room and source spectra are RGB estimates.

### What a measured reference would resolve

[Papas, de Mesa and Jensen’s paper measurements](https://graphics.ucsd.edu/~henrik/papers/paper_appearance.pdf) include surface reflection and scattering in the sheet. Here the stock has fibre relief, print coverage and a weak directional sheen. There is no measured transmission through a stack of stock. [Jensen and colleagues on subsurface transport](https://graphics.stanford.edu/papers/bssrdf/) show how light entering at one point can emerge elsewhere. Interval still uses an approximate refracted path, pigment extinction and local diffusion for the porcelain. It can look too even when fully lit. The new disk and the face emission share an envelope but lack a calibrated energy balance.

For the next study, lock exposure, white balance, distance and lens. Photograph a glazed ivory button and coloured tile on uncoated stock with printed lines and a grey reference. Capture a seated object, a known small gap and a higher gap, first unlit and then backlit. Include a diffuse and reflective reference sphere at the object position in a separate bracketed exposure. [Debevec’s image-based lighting work](https://ict.usc.edu/wp-content/uploads/2011/02/debevec-siggraph98.pdf) describes using captured incident illumination for synthetic objects. Fit the light pose, apparent size and relative colour first. Then fit highlight width, shadow profile and colour falloff on one frame, and verify against a second lighting angle without retuning. Compare the resulting material at 20 px before attempting full volumetric scattering.

### Phone and interactive PC

The fast shader projects the same panel and approximates its blurred reflection and shadow spread. Its paper pass uses the disk integral with the existing visibility estimate and exposure. An inexpensive directional response approximates neighbouring glazes. No extra phone pass. A first mobile attempt lost the cast by bypassing the sheet renderer’s intensity scale. The final version uses that scale. [Linearly transformed cosines](https://eheitzresearch.wordpress.com/415-2/) provide a possible next step for integrating glossy polygonal lights interactively. They would still need a visibility solution. Test that cost against a small precomputed response table before using it on phones.

## Evidence

Chrome on an RTX 4080, disposable profiles. The 14 new close-ups use the same masks, framing and resolution as Radiance. The 24 Jam Write captures use one frozen public build, 412 × 749 simulated viewport, 2× density, 22 CSS px string spacing and matched note times. The two lit pieces in Jam are jade C and ivory E. Physical device speed and player preference remain open.

- Moving the panel from left to right reversed the paired luminance readings at the two shoulders of C (0.680 / 0.107 to 0.092 / 0.604) and on the stock beside E (0.637 / 0.135 to 0.185 / 0.656). The brighter shoulder and darker shadow moved in opposite directions.
- Raising E from 1 to 7 board units at night changed the nearby paper sample from RGB (39, 34, 30) to (86, 64, 45). The farther sample reached (60, 46, 35).
- Across the eight close-up comparisons, the peak minus rest luminance change was 92–106% of Radiance. Neither new peak reached pure white in all channels. Distant paper changed by 0.90 levels in daylight and 1.54 at night, previously 2.30 and 0.84. The night spread is wider.
- Jam brightness changes at 180 ms were 88–101% of the previous study. Daylight PC ivory lost the most contrast. At 6.5 seconds the fast frames matched rest and the PC differed by at most two 8-bit levels. See [the test](check.cjs) for sample positions and tolerances. These measurements check behaviour. They do not establish photographic accuracy.
- Both local launch checks passed. The PC preview reached 96 samples in one reported 648 ms run. This is a settling trace. Sustained real-time path tracing while playing remains unproven.

## Reproduce

From the checkout root with Chrome, Node, Playwright and pngjs available. Use fresh output directories for render and pair. The viewer reads the previous Radiance frames too.

```
node dev/render/truth/set-1121/studio/render.cjs dev/render/truth/set-1121/studio/frames
node dev/render/truth/set-1121/studio/pair.cjs dev/render/truth/set-1121/studio/paired
node dev/render/truth/set-1121/studio/review.cjs
node dev/render/truth/set-1121/studio/integral.cjs
node dev/render/truth/set-1121/studio/check.cjs
dev\render\truth\set-1121\studio\preview.cmd --check
dev\render\truth\set-1121\studio\preview.cmd --phone --check
```

Local renderer study only. The production app is unchanged.
