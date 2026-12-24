# Astra · Make every part of Interval the best version of itself

I want to stop adding to Interval and perfect what is already there. Audit the whole app as it runs today, research the best version of every tool we have, and show me what each one should become. The result should feel like a single beautifully made instrument, where every tool is worth choosing over the best dedicated app for that job.

Take the circle of fifths. I want ours to look better, feel more satisfying, be more useful and spark more insight than any other circle of fifths anywhere. Hold every tool to that standard.

This round ends with an audit, a design direction and one working example for me to try. The rest of the polishing starts after I've responded. Until then, leave the live app's source alone and start no new features. Work already in progress in other lanes can finish.

## What has gone wrong before

- **We have a lot of audits.** There have been about ten since 11 December, with overlapping lists and numbering. Start from them, recheck what they found against today's app, and finish with one list that replaces them all. Begin with `dev/project/audit/dec14-roadmap/`, `dev/project/audit/2026-12-14-claude-polish-plan.md` and `dev/project/audit/fretboard-dec16/`.
- **Passing checks didn't mean it was good.** A practice prototype passed 169 checks and I still couldn't see anyone using it. Tests show that something works. I also need your judgment on whether someone would enjoy it, learn from it and come back to it.

## What is already decided

Read `dev/project/direction/README.md`, `dev/design/GUIDE.md`, `dev/project/direction/NAMES.md` and ADR-094 to ADR-104 in `dev/project/DECISIONS.md`. Design within them. If you think a decision is holding the app back, make the case to me separately.

Where documents disagree, the newest decision wins, then the running app. One known case: the table in `dev/design/MARKERS.md` still gives red to home and blue to the colour note. The current rule is a red diamond for the chord root, a blue square for home and a green hexagon for the colour note. The greens in `GUIDE.md` and `folio.css` also have different values.

The lane notes have grown to about 2 MB. Read the shared handoff and the current entries in full, and search the older ones when you need them.

## 1 · Use the whole app

Run it and use it the way a player would, with the code as supporting evidence. Build the inventory from the app itself, so that nothing is missed. It should include at least:

- **Fretboard:** Neck, Boxes, Chords, Intervals, Modes, Circle of fifths, Common tones, Guide tones, Inversions, and the neck tools such as Measure two notes and Compare scales
- **Tools:** Compare chords, Tuner, Tune by ear, Pulse
- **Jam:** Play, Write, the rig and band mix, the track browser, and playing with the band
- **Library:** Chord book, guides, terms, song studies, songs by skill, Practice
- **Everything around them:** Home, Find, Settings, first visit, saving and recovery, printing and export

Judge each on usefulness, insight, feel, beauty, legibility, sound, content, and how quickly a newcomer understands it. Then judge the app as a whole: whether one idea carries smoothly from tool to tool, whether the same thing always has the same name, look and behaviour, and what is duplicated or doesn't earn its place.

Look at the architecture and code for whatever limits the experience or makes polishing risky: speed, reliability, duplicated drawing code, accessibility, tests that no longer test anything, and how hard it is to change one thing safely.

Check my own screens first: phone at 412 × 749 and 808 × 325, and ultrawide at 3440 × 1440. Then check 360 × 640 and 1366 × 768. Cover day and night, and every supported instrument, with extra attention to ukulele.

## 2 · Study the best in the world

For each tool, find the strongest versions that exist now, including apps, websites, physical objects and printed pieces. Where another field does the same job better, such as maps, watches, scientific instruments or fine printing, learn from that too.

Try them yourself wherever that is free and needs no account. Read what players praise and complain about. For each tool tell me:

- who is best today, and at what exactly
- what they do better than we do
- what frustrates people about all of them
- what nobody offers that Interval could, because our tools share one neck, one band and one library

Give links and dates, and say whether you used a product, watched it or only read about it. Learn from the ideas without copying anyone's artwork or layout.

Then pick two or three real tasks for each tool and compare ours with the best rival on the same tasks. That comparison is what "better" means here. Where we lose, say so.

## 3 · One material world

I'd like every tool to belong to the same physical world as the fretboard: the same paper, ink, satin pieces, photorealistic light and shadow. Belonging together doesn't mean looking alike. A circle, a tuner and a metronome should each take the form that suits the job.

Start from what already makes the neck work:

- **Paper** holds the map, the things that stay put.
- **Ink** shows relationships, paths and explanations.
- **Pieces** are the things you touch, move or play.
- **Light** shows what is sounding, and a separate study lamp shows where to look.
- **Red, blue and green, and their shapes,** mean the same thing in every tool.

For each tool, decide what should be paper, ink, piece and light, and what each choice helps the player see or do. Where realism adds nothing, as in long reading, dense lists and settings, use the same paper and type and keep it quiet. If an effect makes a note harder to read, the note wins. Everything must still make sense in greyscale, with reduced motion, and without the advanced graphics.

Plan this as one shared system, with one light and one set of drawing parts that every tool uses. Include its cost. The 16 December check put Jam at 2,141,758 of its 2,143,000 byte limit, and High graphics has already missed its smoothness target, so measure today's headroom before you propose anything heavier.

## 4 · Prove it with the circle of fifths

Build a working study of the circle in its own folder, separate from the app. Make two or three genuinely different directions that I can touch and hear on my phone and my wide monitor, beside the current circle and with your recommendation.

Our circle already knows a lot: the one note that changes between neighbouring keys, the chords in a key, modes from bright to dark, chord routes, capo shapes and links into Jam. Before adding knowledge, ask whether a player would find what is there, understand it and enjoy it. Turning the circle should feel good in the hand. Within a minute, a curious beginner should notice something about music they can hear, then find it on the neck. An experienced player should have a reason to keep it open while writing.

Use what you learn here to correct the shared system before applying it to the other tools.

## What to give me

Put it all in `dev/project/audit/2026-12-16-polish/`, with a version that reads well on a phone.

1. **One page for me.** Where Interval stands, the ten changes that would matter most, and the decisions you need from me. Use plain language: I direct this project and I'm a beginner guitarist.
2. **A short page for each tool.** Pictures of it today, how it compares with the best, what it should become, its paper, ink, pieces and light, and how we'll know it got there. Finish with a verdict: keep, polish, rebuild, merge or retire.
3. **The shared design system** on one sheet, with mock-ups of at least the circle, tuner, Pulse, Compare chords and a Jam view side by side, so I can judge whether they belong together.
4. **The circle study.**
5. **One list of work** that replaces the old ones. For each item give the evidence, the benefit to a player, size, risk, dependencies, and the check or playtest that closes it. Say which old findings are fixed, still true or dropped.
6. **A proposed order**, arranged so each step leaves the whole app better and more consistent. Say how it changes the current roadmap, and leave the roadmap itself unedited until I agree.

Rank by how much a player would gain, and be willing to recommend removing things. A few changes argued well are worth more than a long list treated equally.

## How to work

- Follow `AGENTS.md`: record your start, claim your folder and keep your lane note current. If several Astra threads share this, one of them owns the final judgment and the single list.
- Use throwaway profiles and leave my saved data alone. No purchases, accounts, uploads or publishing.
- Keep what you saw, heard, measured and assumed separate. Say what you couldn't check, especially sound, a real phone and playing with an instrument in hand.
- Work through to the finished package without waiting for me. Make reversible choices yourself and note them. If a question only I can answer affects one part, carry on with the rest.

You're done when every part of the app has a verdict backed by having used it, every tool has been compared with named rivals, and I can open the circle, try it and tell you whether this is the standard for everything else.
