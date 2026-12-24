#!/bin/sh
# Records the neck once with the room lit and once per note with the room dark. The player adds them back together.
A="--style 4 --adapt --linear"
for c in g m; do for r in night day; do
  n=""; S=9; [ $r = night ] && n="--night" || S=18
  ./Reference.exe $n --in out/p$c $A --w 1200 --spp 110 --out out/print/$c-$r-still.png | tail -1
  i=0; tail -n +2 out/p$c/scene.txt | while read -r _ x y _; do
    v=$(awk "BEGIN{printf \"%.3f %.3f\", $x-15, $y-15}")
    ./Reference.exe $n --in out/p$c $A --glow --w 362 --spp 130 --view $v 30 30 --light $i --sound $S --out out/print/$c-$r-$i.png | tail -1; i=$((i+1))
  done
done; done; date +%H:%M
