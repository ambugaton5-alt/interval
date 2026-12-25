#!/usr/bin/env python3
"""Learn what a real pick looks like, as two small tables: one for the moment it is heard, one for when its pitch is known.
fit-ear.py <rows.json from ear-feats.mjs> <out earbook.mjs> [players to learn from, e.g. 00,01,02]
Each question is cut into ranges and each range gets one number, so the result can be read, checked and carried in a page."""
import json, sys, numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
ONE = {'gap': [60, 75, 95, 130, 200, 400], 'rise': [-2, -1, -.4, 0, .5, 1.2, 3], 'rise2': [-2, -1, 0, 1, 2.5, 5], 'peak': [-20, -12, -8, -5, -3, -1, 1], 'step': [-12.5, -7.5, -3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5, 7.5, 12.5],
       'sure': [.3, .6, .8, .9, .95, .98], 'was': [.5, .8, .9, .96, .99], 'edge': [-.6, -.2, 0, .2, .6], 'bright': [.5, .8, 1.2, 1.8, 2.6], 'loud': [-14, -9, -5, -2, 1, 4], 'quiet': [1, 30]}
TWO = {**ONE, 'alone': [.5], 'move': ONE['step'], 'off': [.05, .12, .2, .3, .4], 'wait': [1, 15, 25, 35, 50, 80], 'came': [-20, -12, -8, -5, -3, -1, 1, 3]}
def table(R, B):
    cols, names = [], []
    for k, b in B.items():
        v = np.array([np.nan if r.get(k) is None else float(r[k]) for r in R]); i = np.where(np.isnan(v), len(b) + 1, np.digitize(np.nan_to_num(v), b))
        for j in range(len(b) + 2): cols.append(i == j); names.append((k, j))
    return np.array(cols).T.astype(float), names
D = json.load(open(sys.argv[1])); who = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted({d['who'] for d in D}); out = []
for stage, B, name, note in (('one', ONE, 'PICK', 'when the pick is heard'), ('two', TWO, 'PITCH', 'once its pitch is known')):
    tr = [d for d in D if d['who'] in who and d[stage]]; te = [d for d in D if d['who'] not in who and d[stage]]; X, names = table([d[stage] for d in tr], B); m = LogisticRegression(C=.15, max_iter=4000).fit(X, [d['ok'] for d in tr])
    if te: p = m.predict_proba(table([d[stage] for d in te], B)[0])[:, 1]; print(f'{name}: learned from {len(tr)} reports, told real from false {roc_auc_score([d["ok"] for d in te], p):.3f} of the time on players it had not met')
    w = {}
    for c, (k, j) in zip(m.coef_[0], names): w.setdefault(k, []).append(round(float(c), 2))
    out.append(f'/** {note.capitalize()}. */\nexport const {name} = {{ base: {m.intercept_[0]:.2f}, t: [\n' + ',\n'.join(f"  ['{k}', {json.dumps(B[k])}, {json.dumps(w[k])}]" for k in B) + '\n] };')
open(sys.argv[2], 'w').write('// Made by dev/ensemble/fit-ear.py from ' + f'{len(who)} players improvising on GuitarSet. Each line: a question, where its ranges are cut, and what each range is worth. The last number is for "not known".\n' + '\n'.join(out) + '\n')
