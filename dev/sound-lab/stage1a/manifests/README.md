# Prepared shuffle reference · 21 December 2026

The desktop and longv manifests describe six stems per key for Texas Shuffle and Long V Blues. desktop.json is Texas in A. assignment.json records a separate historical comparison.

Keep audio outside Git. Restore dev/sound-lab/out/stage1a from the matching local backup, including the voices folders named in these manifests. Run node dev/sound-lab/stage1a/check-reference.mjs to check all 144 decoded stems against this reference. The launcher reads the manifests under out, never this folder.

For new renders on a machine with the local sample libraries, run node dev/sound-lab/stage1a/desktop-pack.mjs --all --missing --pack and repeat with --long-v. Fresh folder names can differ. Verify audio before updating a reference.
