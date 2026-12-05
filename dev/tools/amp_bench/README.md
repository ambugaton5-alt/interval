# Amp bench (heavy guitar v3, 4 Dec 2026)

Runs a track's guitars through an amp capture in Node, in seconds, and measures what can be measured. Nobody in a
session can hear; this is how a session compares the amp Interval ships with another one before a clip goes to Chris.

    cp prep.py.txt /tmp/b/prep.py; cp render.mjs.txt /tmp/b/render.mjs; cp feat.py.txt /tmp/b/feat.py; cp lk.py.txt /tmp/b/lk.py
    python3 -I /tmp/b/prep.py <app dir> /tmp/b/sets electric chug          (again after every engine change)
    node /tmp/b/render.mjs /tmp/b/sets <app dir> <app dir>/rig/riffsmith-distorted.json /tmp/b/now.wav thrash 16 1.4
    node /tmp/b/render.mjs /tmp/b/sets <app dir> some-real-rig.nam /tmp/b/ref.wav thrash 16 0.35
    python3 -I /tmp/b/feat.py /tmp/b/now-amps.wav /tmp/b/ref-amps.wav

What it found (the figures are in dev/CHANGELOG.md, heavy guitar v3):

- The capture Interval ships for crunch and high gain ("RiffSmith Distorted", MIT, gear not stated) is saturated at
  any input from -26 dBFS up: its output level does not move. `namIn` is not a gain control for it.
- Against two captures of real metal rigs it is 10 dB down from 2.5 to 5 kHz and 14 dB down from 5 to 10 kHz.
- The two guitars of a double track are independent before and after the amps (correlation 0.0); the 0.63 between the
  speakers was the pan law.

Reference captures: github.com/pelennor2170/NAM_models (the Neural Amp Modeler community's collection, GPL v3). They
load in the vendored engine as they are. They are measured against here and are not in this repository (ADR-006,
ADR-030). A capture needs its input inside +-1: about `namIn` 0.35 for a real rig.

**Known gap (found 5 Dec 2026):** `render.mjs` does not load `moments.js`, so a heavy band plays without its riffs
(the Metal song's notes differ from the app's after the first bar). `dev/tools/electric/di.mjs.txt` loads it:
`require(path.join(app, 'moments.js')); mods.styles.moments(g.IntervalMoments.table)` after the arranger.
