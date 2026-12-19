#!/usr/bin/env python3
"""release.json: what is deployed, in a form anyone can fetch and compare.
    python3 tools/release.py write <label>   # before a release: record the label and the hashes of the built files
    python3 tools/release.py check           # CI: release.json matches the files in this commit (exit 1 if not)
Production serves it at /release.json. To verify a deploy, fetch it and compare with the repository's copy."""
import hashlib, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["index.html", "lenses.js", "practice.js", "partner.js", "play.js", "content.json", "lib2.js", "readtools.js", "sliderule.js", "band-v2.js", "fb.js", "compare.js", "chords.js"]
def sha(p): return hashlib.sha256(open(os.path.join(ROOT, p), "rb").read()).hexdigest()
def now(): return {f: sha(f) for f in FILES}
path = os.path.join(ROOT, "release.json")
if sys.argv[1:2] == ["write"] and len(sys.argv) == 3:
    json.dump({"app": "interval", "release": sys.argv[2], "sha256": now()}, open(path, "w"), indent=1); open(path, "a").write("\n")
    print("release.json:", sys.argv[2])
elif sys.argv[1:2] == ["check"]:
    have = json.load(open(path)); want = now()
    bad = [f for f in FILES if have.get("sha256", {}).get(f) != want[f]]
    if bad: print("release.json is stale for:", ", ".join(bad), "- run: python3 tools/release.py write <label>"); sys.exit(1)
    print("release.json matches:", have["release"])
else:
    print(__doc__); sys.exit(2)
