#!/bin/sh
# sh tools/film.sh NAME QUERY PLAYS SECONDS   one film with its sound, tried again if the graphics card is reset on the way (a small file or a loss in the log)
for i in 1 2 3; do RATE=${RATE:-14000000} MAX=${MAX:-75} node tools/clip.cjs "out/$1.mp4" "$2" 9 "$4" 2064 "$3" > "out/$1.txt" 2>&1; tail -3 "out/$1.txt"; [ "$(stat -c %s "out/$1.mp4" 2>/dev/null || echo 0)" -gt 2500000 ] && exit; done
