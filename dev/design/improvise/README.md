# Improvise · Reply

[Watch a four-bar exchange](JamReply.mp4) · [Jam Play](JamReply.png) · [Compare](JamReview.png) · [Setup](ReplySetup.png) · [Expanded](Reply.png) · [Phone](ReplyPhone.png)

Open **Jam → Improvise**, select **Trade twos**, then choose **Play in Jam**. In the regular desktop Play layout the chord grips sit on the left, the fluid and score on the right, and the fretboard below. **Play here** gives the same exchange more room. On a phone, use it for the full score. Select **Mic** or **MIDI** to see your own notes. Leave listening off to follow just the partner.

The partner takes two bars. Follow the gold circles under the left half of the liquid. Pitch sets the height of each attack. The interval from the preceding note steers the flow and a stronger attack adds more force. The two colours share a pool, so the partner’s last note can still be moving when you enter.

The last bar counts down to your turn. When it starts, both cursors return to the left edge of their own halves. The gold one retraces the partner’s phrase in silence. Your notes appear as blue diamonds under the right half. Both sides share the same pitch scale. A line marks the time held when the release is known. An upright stroke is an attack without a clear pitch. The chord names above the notes show how the harmony changed between turns.

Try borrowing the rhythm of the first bar, then changing the ending. The example in the video answers **E4, G4** with **C4, E4** on the same beats. Press **Stop** after answering to inspect your last exchange. Drag either half or use the left and right arrow keys to step through the attacks. The comparison holds one exchange in memory. Restart or stop listening to clear it. [See the expanded comparison](ReplyReview.png).

## Rendering and references

The local implementation in [band-response.js](../../src/band/band-response.js) reads the sounding arrangement and existing Listen events. It adds no audio path, device request, downloaded art or external runtime. The recording uses Interval’s band with a scripted MIDI response in a disposable Chrome profile.

- [ImproViz](https://people.ischool.berkeley.edu/~hearst/papers/improviz.pdf) compares the shapes of jazz phrases and their rests. [Impro-Visor](https://www.cs.hmc.edu/reu/projects/music-software/) explores trading phrases in real time. Both informed the decision to leave the call visible throughout the answer.
- [Bishop and Goebl’s study of ensemble entrances](https://pmc.ncbi.nlm.nih.gov/articles/PMC5718341/) examines how movement communicates tempo and beat position. Here, two continuous cursors lead up to the entrance. Reduced motion advances them on beats.
- [Partitura](https://natansinigaglia.com/work/partitura-000/) and [Music Animation Machine](https://www.musanim.com/Player/MAMPlayerUserGuide.pdf) informed the horizontal score and separation of voices. [FIELD and Imogen Heap](https://field.io/work/ibm-think-2020) informed the idea of giving different parts distinct gestures.
- The WebGL2 implementation uses a projected velocity field, vorticity confinement and dye transport with a limited MacCormack correction. See [GPU Gems on stable fluids](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu), [GPU Gems 3 on advection](https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-30-real-time-simulation-and-rendering-3d-fluids) and [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation).
- The wide Jam surface uses a 640 × 128 flow grid and a 2560 × 512 pigment grid. The larger desktop panel uses 384 × 192 and 1536 × 768. Both simulate a damped surface wave. Refraction, reflections, shadows and light concentration are approximated from the surface height. Related examples include [WebGL Water](https://madebyevan.com/webgl-water/) and [Wave 2D](https://apps.amandaghassaei.com/gpu-io/examples/wave2d/).
- This is a shallow fluid. It does not simulate airborne spray or a full three-dimensional volume. [Splash](https://github.com/matsuoka-601/Splash) is a promising MIT-licensed WebGPU reference for a future volumetric treatment. No third-party renderer code was imported.
- Narrow windows use a smaller flow grid and simpler shading. Without floating-point WebGL2 targets, a Canvas 2D illustration reacts to notes. Reduced motion keeps the artwork still and advances the score on beats.

[Current](Improvise.mp4) shows the earlier single timeline. [Day](Day.png) and [Night](Night.png) compare the three GPU studies before the live fluid renderer. [Studies](Studies.png) records the earlier directions that were set aside.

