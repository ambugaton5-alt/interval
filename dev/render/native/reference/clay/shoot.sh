#!/bin/bash
# ./shoot.sh <A|B|C> <night|day> <close|play> <spp> <width> <tag>     close matches the first version's crop, play is frets 0 to 12
# Room light and inner light are traced apart and added on film. Set LIT to choose the sounding pieces, GLOW for its share of samples.
cd "$(dirname "$0")"; V=$1; case $V in A) S=1; P=".0042 .0028 .0032 .034 0 0"; N=.80; D=.57; Q=16;; B) S=2; P=".0036 .0022 .0026 .026 0 .11"; N=.85; D=.50; Q=150;; C) S=3; P=".0050 .0034 .0040 .030 .15 0"; N=.80; D=.50; Q=16;; esac
[ $2 = night ] && { T=--night; E=$N; } || { T=; E=$D; }; [ $3 = close ] && { I=crop; R="0 22 56 40"; L=7; } || { I=neck; R="0 -2 244.85 85"; L=16; }
F=out/$V-$2-$3${6:+-$6}; A="--shader Clay.hlsl --style $S --in out/$V-$I $T --paper $P --w $5 --view $R --linear"
./Clay.exe $A --adapt --spp $4 --out $F-room.png | tail -1; ./Clay.exe $A --glow --light ${LIT:-$L} --sound ${SOUND:-$Q} --spp $(($4*${GLOW:-5})) --out $F-glow.png | tail -1
node film.cjs $F-room.f32 $F-glow.f32 $5 ${EXP:-$E} 1 $F.png; rm -f $F-room.png $F-glow.png
