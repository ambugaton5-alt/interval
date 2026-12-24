# Prompt: take the first photoreal fretboard as far as it can go

Paste everything below the line into a new thread opened on `%USERPROFILE%\OneDrive\Desktop\Interval`.

---

Take the vibe of Interval's first photoreal fretboard render and improve everything about it to the greatest extent possible. I'm not attached to the specifics of the design. It's the overall vibe I'm after.

**The reference for the vibe**
- Pictures: `dev/render/native/reference/first/first-night.png` and `first-day.png`. Open both before doing anything.
- To reproduce it, run this from `dev/render/native/reference`. Leave out `--night` for day.
  `./Reference.exe --shader first/FirstClay.hlsl --in first --night --adapt --light 7 --sound 7 --spp 160 --w 1400 --view 0 22 56 40 --out out/base-night.png`
- Never edit the `first` folder. Work on copies.

**The vibe, as the last thread read it (correct this with me if it's off)**
- A sophisticated, calm diagram that looks like a real, beautifully made object on a desk.
- Small, solid, touchable pieces resting on printed paper, with soft edges, one clean window highlight and true shadows.
- A few rich colours on a quiet ground, with plenty of space.
- Sound as warm light from inside a piece, spilling a little onto the paper.

**Open to change**
- Marker shapes, proportions, materials, colours, lettering and how they light up.
- The ink: lines, weights, octave links, scale notes, textures and how it responds to sound.
- The paper, lighting, camera and composition.
- `dev/design/MARKERS.md` and `dev/design/INK_CANON.md` explain what today's cues mean. Use them for the meanings, not as limits on the look. Don't edit them until I approve a design.

**What has to hold**
- It still reads as a fretboard diagram: strings, frets and notes in their true places.
- At a glance I can tell the root, the chord notes, the colour notes, the scale behind them and what is sounding. Colour is never the only clue.
- Letters are easy to read at playing size, night and day, quiet and sounding. Aim for a contrast of 4.5. The first version falls short: 1.3 to 1.5 on the sounding G, 2.6 to 2.8 on the green F, and 3.2 to 3.4 on the night B and D.
- Light and materials stay physically accurate. Speckle is unfinished rendering, not texture.

**How to work**
1. Write down what makes the first pictures work, and what holds them back, in a few lines.
2. Make three ambitious versions with the same vibe that differ in real ways. Improve the whole picture in each: markers, ink, paper and light together.
3. Show me all three beside the first version, night and day, close up and at playing size. Tell me which you'd pick and why.
4. Push the one I choose as far as it will go. Show me each real step forward, not every small tweak.
5. If a version measures better but loses the vibe, it has failed. Say so and drop it.
6. Once I approve the look, plan the real-time version for my RTX 4080 at 3440 × 1440. Stop that work if it disturbs the audio or doesn't clearly beat the app's current look.

**What the last thread learned**
- These lost the vibe: a glass neck, ink wells, a single liquid ink body, and a dense layered glaze (Style 5 in `Reference.hlsl`) that made the pieces harder and flatter.
- Cast glass, enamel in brass, lantern and jewel markers were also tried, and I still prefer the first version. Single ideas from any of these are fair game if they serve the vibe.
- The inner glow is also what washes out the letter. That is the main problem to solve.
- I called real vibrating strings "extremely cool", but I haven't asked for them back.

**Limits**
- Follow `CLAUDE.md` and `AGENTS.md`, and read the team handoff first.
- Leave the app's sources and built files alone until I approve a look.
- Don't commit, push, publish or download anything without my clear yes.
- Log graphics card use in `dev/project/handoffs/team/claude.md`, because other agents time frames on the same card.
