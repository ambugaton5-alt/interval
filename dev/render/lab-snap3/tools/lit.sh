#!/bin/sh
# sh tools/lit.sh NAME QUERY [PORT] [TOOL]   the pieces in the middle of the neck, at rest and freshly struck. One at a time: each fills the graphics card
J='0;;face.force(face.cur.all.map((p,i)=>[i,p]).filter(([i,p])=>i<face.cur.pieces.length&&p.px[0]>960&&p.px[0]<1860&&p.px[1]>480&&p.px[1]<1100).map(([i])=>[i,.95])),face.wake(),new Promise(r=>setTimeout(r,3500))'
for i in 1 2 3; do PORT=${3:-41765} MAX=${MAX:-32} node tools/${4:-look.cjs} "$1" "$2" 32 3440,1440 "$J" && exit; done
