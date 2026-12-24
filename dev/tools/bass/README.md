# Bass rig bench (bass rigs v1, 5 Dec 2026)

The bass guitar through a rig per style, offline, the way the electric bench (`../electric`) does it for guitars.
Research and findings: `dev/project/research/bass-tone.md`.

    python3 -I prep.py.txt <app> /tmp/bb/new                 # studio bass sets + this engine (again after engine changes)
    # an old engine to compare with: prep.py from a worktree of the build before, into /tmp/bb/old
    node render.mjs.txt /tmp/bb/new <app> funk funk /tmp/bb/x.wav bass 12   # (copy it to .mjs first; rig, 'old' or 'di')
    python3 -I feat.py.txt a.wav b.wav                       # loudness, eight octave bands, low-band swing, crest
    python3 -I rigs.py.txt <app> /tmp/bb [--trim]            # every style: today against its rig; --trim levels them
    python3 -I fit.py.txt <app> /tmp/bb rigs-start.json targets.json /tmp/fit.json   # fit the graphic EQs
    python3 -I write_rigs.py.txt <app> /tmp/fit.json [trims.json]                    # into bassrigs.json

`rigs-start.json` is each rig's stages before its EQ was fitted (compressors, tube, split, drive, cabinet);
`targets.json` the moves each genre's rig was fitted to, in eight octave bands from today's balance. A trim from
`rigs.py --trim` is measured with the mix cut (`mix` in bassrigs.json) in place: subtract it before writing.
