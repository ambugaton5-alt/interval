#!/bin/sh
# sh tools/wafer.sh DIR   Traces the lamps of the small marks and leaves them in grips/clay. Start serve.mjs first (41760). Needs node with Playwright, a C compiler, and python3 with numpy, Pillow and scipy. About three minutes on two cores.
set -e; D=$(mkdir -p "$1" && cd "$1" && pwd); cd "$(dirname "$0")/.."; node tools/wafer-shapes.cjs "$D"
python3 - "$D" <<'P'
import sys, numpy as np; from PIL import Image; from scipy.ndimage import distance_transform_edt as edt
for k in ['circle', 'diamond', 'square', 'hex', 'mid', 'end']:
    a = np.pad(np.asarray(Image.open(f'{sys.argv[1]}/{k}.png').convert('L')) > 127, 200, mode='edge'); d = (edt(~a) - edt(a)) / 36; d[200:-200, 200:-200][::2, ::2].astype('float32').tofile(f'{sys.argv[1]}/{k}.sdf')
P
cp tools/wafer.c.txt "$D/wafer.c"; cc -O3 -march=native -ffast-math -fopenmp "$D/wafer.c" -o "$D/wafer" -lm
for s in circle diamond square hex mid end; do "$D/wafer" "$D/$s.sdf" "$D/$s-0.f32" 5000 0 2.7; "$D/wafer" "$D/$s.sdf" "$D/$s-1.f32" 5000 1 3.5; done
python3 - "$D" grips/clay < tools/lamps.py.txt
