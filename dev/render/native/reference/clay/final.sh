#!/bin/bash
cd "$(dirname "$0")"
for v in B C A; do for m in night day; do GLOW=8 ./shoot.sh $v $m close 200 1400 v1; GLOW=8 ./shoot.sh $v $m play 100 2120 v1; done; done
echo finished
