# Theory map

## Doubts first

Nobody has tried learning from this page. A list is faster if you know the word. For the question “How does a fifth get me to a power chord?” I’d keep the map. It shows the direction, keeps the word you left in sight and gives a musical reason for the step. The sketches support that choice for finding a connection. They tell us nothing about recall tomorrow. Nobody has heard it, played a real instrument against it or seen it on the intended graphics card.

**What counts as necessary is a judgement.** I took the shortest set of ideas needed to explain each card on its own terms. That can depend on the route in. For instance, this natural minor card starts by lowering three steps of major. You could teach minor first by ear. And a bass can play an octave shape without the guitar’s G to B shift. The map keeps that shift beside the grip. Anyone joining this work can change one decision and rerun the independent checks.

## Open it

On `codex/theory-map`, based on `one-neck` at `bf04732`, run `node dev/render/face/serve.mjs`. Open [the page](http://127.0.0.1:41760/stage.html) in Chrome. **Library → Pictures → Theory → Theory map**, or type **Theory map** in Find.

- **First notes** begins at Pitch. Pluck one string. Shorten it, then follow Semitone to Interval. Compare that small move with the octave beside Pitch.
- **Metal and prog** begins at Perfect fifth. Press Power chord, go back and take the same fifth round the circle. For a rhythm route, find Polymetre and compare Polyrhythm beside it.
- **Rhythm** begins at Beat. Follow Bar to group beats or Subdivision to split one.
- Point to a name or tab to it for the reason. Press or use Enter to walk and play its example. Space on the page plays or stops it. More turns just that group. Back restores the previous choice and pages. The search field also knows the glossary’s other names.
- One piece is raised. When the example has pitches, the piece carries the first one and the neck prints the exact matches in view. These are places to try that sound. A recorded chord can contain more voices than the instrument has strings. No grip is implied.
- Word, Picture and Lesson use the existing shelf. A missing destination has no key. The map keeps a path only until you leave it. No saved progress. The separate word panel still uses the unedited glossary, including its old links and simpler sound player.

## What changed

[The review](../../../render/face/map/review.js) records each original prerequisite, each addition and every empty starting point. Each line begins with = to keep, − to cut, + to add or 0 to leave free. [The order](../../../render/face/map/order.js) applies only those edits to a copy. Each new edge gives an opening in reverse. A reference in either direction makes a neighbour unless there is already a direct branch. That gives 498 sideways pairs. Only the local branches are drawn. No term file changed.

One example is Gallop. Palm muting changes its sound. Sixteenths give the two short notes their length. Another is a circle progression within a key. One step can be a diminished fifth, so working through the circle of key signatures first asks for the wrong thing.

The longest walks are a warning about reading this as a course. One runs from Pitch through Semitone, Octave, Scale, Scale degree, Tonic, Key, Parallel key and Borrowed chord to the Backdoor progression. You can start anywhere.

## Sources and sketches

- The old [lenses](../../../src/lenses/engine/lenses.js) play a route or a neighbour in place. The [old lesson shelf](../../../src/page/module/07-library-stand-practice.js) keeps related reading and the path through lessons distinct. The [old card](../../../src/terms/terms.js) separates Built on and Related and understands the whole sound notation. I kept those distinctions and added the return direction. The current word panel combines the two lists and skips the percussion in a word’s sound.
- [Novak and Cañas](https://cmap.ihmc.us/docs/theory-of-concept-maps.php) give a concept map a focus question and use linking phrases. I kept a reason for the link. Showing all the cross-links would cost the space needed to read it.
- [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/) and [musictheory.net](https://www.musictheory.net/lessons) distinguish interval number from quality. That suggested the two branches into a perfect fifth. I left the staff out of the route to it. [Ableton Learning Music](https://learningmusic.ableton.com/) invites playing early and separates the routes into beats, pitch and chords. I took that invitation without making anyone finish a chapter.
- [Three interactive sketches](../../../render/face/map/sketches.html) compare the same perfect fifth by day and night. The list wins on density. The orbit makes a side link look like a prerequisite and leaves little space for longer names. The branches give a sentence a reading direction. Gold marks the first part and violet the second. Headings and position do the same job without colour. The name keeps its ink ID as it changes place. The traced page can walk it. The plain renderer and reduced motion go straight to the new place.

## Checks

From `dev/render/face` with the server running. Node 24, Playwright and system Chromium in temporary profiles. PW pointed to a launcher that selects this computer’s Chromium. The first preservation run could not write npm’s default cache. With a workspace cache, `node dev/tests/corpus_preservation.mjs` passed 5/5 and `node dev/corpus/cli.mjs build --dry-run` passed across 162 staged files. No corpus writes.

```
$ node map/order.test.mjs
320 terms, 224 theory. Original { links: 310, roots: 91, depth: 7 } Revised { links: 438, roots: 39, depth: 9 }
237 kept, 73 removed, 201 added. 54 roots gained prerequisites, 2 became roots.
102400 ordered pairs checked, 1880 planted faults caught.

$ node map/score.test.mjs
Cards × instruments 1920 with sound 1428 events 8528 planted faults caught 4350
Replacement and stop during loading, six simultaneous voices on four strings, centre light and stop after scheduling passed

$ node map/walk.cjs
Library, two starts, sound, Stop, keyboard, Back, word, lesson, search, Mode ruler, rhythm and return passed.
{ words: 320, sounds: 238, lessons: 266, pictures: 115, wrong: [] }
```

The graph check builds the order again by applying just the changes. It inspects every ordered pair and strips off the roots one generation at a time. Planted faults include cycles, a missing decision and dropping each neighbour in turn. Dyad and Motif now stand alone. You can play two notes together without naming the distance. A motif can be a rhythm.

The sound check runs the original card reader separately. The page keeps its pauses, simultaneous notes, percussion, rests, lengths, bass octave and instrument exceptions. The actual press test counted links on guitar and took a sample of the routes there and back. A picture count is a count of links. More than one word can share a picture.

`node map/page.cjs` checked every card at both sizes and in both lights on the plain renderer. It also checked the longest names and busiest branches on guitar with six, seven and eight strings, bass, ukulele and banjo, right and left handed. It reads the composed marks, measures the actual fonts and checks pointer targets. The fret check enumerates the frets in view from the source pitch. It caught missing positions above fret 12. The first night render also exposed a problem the bounds missed. The light over just the middle left the neighbours too dark. The picture now stays lit while the study lamp picks out the places on the neck.

| Light and size | Views | More presses | Neighbours visited | Pitch marks | Smallest type in picture | Planted faults caught | Errors |
|---|---:|---:|---:|---:|---:|---:|---:|
| Day 1720 × 900 | 760 | 332 | 3024 | 748 | 17.13 px | 6 | 0 |
| Night 1720 × 900 | 760 | 332 | 3024 | 748 | 17.13 px | 6 | 0 |
| Day 3440 × 1440 | 760 | 332 | 3024 | 917 | 27.88 px | 6 | 0 |
| Night 3440 × 1440 | 760 | 332 | 3024 | 917 | 27.88 px | 6 | 0 |

Each run ended with `Left-handed banjo, More, chord → open-tuning on the same paper.` The neck, centre, scale and window positions matched before and after.

`CHROME=/usr/bin/chromium node map/sound.cjs` measured the first channel at the output in a fresh page using the map’s player. The strongest line around the expected A was 440 Hz on all three guitars, ukulele and banjo, 220 on bass. Compound metre gave six starts and first-140-ms RMS values `0.04326 0.02455 0.02456 0.04330 0.02455 0.02456`. Backbeat gave twelve starts at eight times, 0.3 seconds apart. Pickup mixed clicks and strings with peak 0.81840. Stopping Backbeat after 140 ms left a peak of zero in the 300 ms window starting at 280 ms in this run. Another run gave 0.00001. Groove at zero volume measured zero. Banjo uses the page’s shortened steel samples.

```
Measured six instruments, accent and click, kick, snare, hats, mixed example, Stop and zero volume.
```

`node tools/ideas.cjs` returned `checks 1056 failed 0`. Both requested sizes and lights were inspected on the plain page. For the press and clay I also ran the existing software tracer with `node tools/traced.cjs fifth.png 1720 900 "" 4 170 "stage.showIdea('map',{term:'perfect-fifth'})"`. It reported `27s the page says lit`, `59s passes 4` and saved at 91 seconds. The result is grainy. This was before the final copy and spelling changes. At 3440 × 1440 by day the first attempt fell back to plain and the trace tool failed reading a null board. The retry reached `41s the page says lit` and `41s passes 2`, saved at 311 seconds and showed the printed Pitch branches and raised C3 piece clearly. I would judge the light on the PC. The tracer also logged an unidentified HTTP 404 at startup. The browser matrix rejected failed resource responses and had none.

The stage supplies both books, the picture opener and the return slot through its public object. If that contract moves, those are the dependencies to pass through to the map. The only edits in ideas.js register the import, shelf, subject, thumbnail and factory. No player data, merge or deployment.
