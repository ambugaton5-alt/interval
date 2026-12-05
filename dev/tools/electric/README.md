# Electric rig bench (5 Dec 2026)

A guitar rig offline, the way a production chains one: DI, gate, pedal capture, amp capture, post EQ, low-band
control, a hard-panned double. Research and findings: `dev/project/research/electric-tone.md`.

    # once: the amp bench's sets and engine wrapper (dev/tools/amp_bench/prep.py.txt) in /tmp/b/sets
    node di.mjs /tmp/b/sets <app> /tmp/b/metal_di metal 20 7          # both players' clean DI (riffs loaded, as the app)
    python3 -I render_tpl.py <app> /tmp/b/metal_band.wav metal 7 off   # the app's own band, guitars off (or: on, solo)
    python3 -I rig.py modern-metal /tmp/b/metal_di /tmp/b/out.wav       # the rig; presets are in rig.py
    python3 -I tone_feat.py <files>                                     # balance, saturation, low-end swing
    python3 -I master.py -14 19.5 <dir> name=in.wav ...                 # equal loudness behind one limiter, for an A/B

`nam_chain.mjs` runs captures in series in float (no normalising between stages); `nam_run.mjs` runs one capture
on a clip for many models; `ev_cmp.mjs` checks the band plays the same with guitars on and off.
`gpl-captures-classified.json`: the 259 GPL v3 community captures measured on one DI (with or without a cabinet,
saturation). The captures themselves are not in this repository (ADR-006); `rig.py` expects them in
/home/claude/ext/nam_models (github.com/pelennor2170/NAM_models).
