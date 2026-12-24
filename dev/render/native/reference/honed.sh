#!/bin/sh
# The honed originals: rest, a strummed G7, and one touched G with its octaves, by night and by day, then close-ups.
mkdir -p out/honed; S="0,2,4,6,8,9"; A="--style 5 --adapt --w 1000 --view 0 0 99.4 72.7 --spp 110"; C="--style 5 --adapt --w 1000 --view 2 0 30 21 --spp 40"
r() { n=$1; shift; ./Reference.exe "$@" --out out/honed/$n.png | tail -1; }
r n-rest --night --in out/q0 $A; r d-rest --in out/q0 $A --exposure .47
r n-strum --night --in out/q0 $A --light $S --sound 10; r d-strum --in out/q0 $A --exposure .47 --light $S --sound 22
r n-touch --night --in out/q1 $A --light 7 --sound 10; r d-touch --in out/q1 $A --exposure .47 --light 7 --sound 22
r n-close --night --in out/q0 $C --light 2 --sound 10; r d-close --in out/q0 $C --exposure .47 --light 2 --sound 22
