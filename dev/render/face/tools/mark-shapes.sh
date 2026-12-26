#!/bin/sh
# sh tools/mark-shapes.sh DIR   Works out how the marks glow and leaves it in grips/clay. Start serve.mjs first (41760). Needs node with Playwright, and python3 with numpy, Pillow and scipy. Half a minute.
set -e; D=$(mkdir -p "$1" && cd "$1" && pwd); cd "$(dirname "$0")/.."; node tools/mark-shapes.cjs "$D"
python3 - "$D" <<'P'
import sys, numpy as np; from PIL import Image; from scipy.ndimage import distance_transform_edt as edt
for k in ['circle', 'diamond', 'square', 'hex']:
    a = np.pad(np.asarray(Image.open(f'{sys.argv[1]}/{k}.png').convert('L')) > 127, 200, mode='edge'); d = (edt(~a) - edt(a)) / 36; d[200:-200, 200:-200][::2, ::2].astype('float32').tofile(f'{sys.argv[1]}/{k}.sdf')
P
python3 - "$D" grips/clay < tools/lamps.py.txt
