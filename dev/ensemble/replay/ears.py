"""Scores recordings with two models trained on human listeners' ratings. Offline.
    python.exe -X utf8 ears.py out.json file.wav file.wav ... (or @list.txt)
Audiobox Aesthetics, 1 to 10: enjoy (CE), use (CU), complex (PC), quality (PQ).  SongEval, 1 to 5: coherence, musicality, memorability, clarity, naturalness.
A guide for choosing between takes. Not a person."""
import glob, json, os, re, socket, sys, wave
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1")
def refuse(*a, **k): raise OSError("the network is off for this program")
socket.socket.connect = refuse; socket.create_connection = refuse; socket.getaddrinfo = refuse
import numpy as np, torch, torchaudio
R = "G:/interval-ears/"; g = lambda p: glob.glob(R + p)[0]
sys.path[:0] = [g("code/aes/*/src"), g("code/muq/*/src/muq"), g("code/songeval/*")]
from safetensors.torch import load_file
from audiobox_aesthetics.model.aes import AesMultiOutput, Normalize
from muq import MuQ
from model import Generator
def read(f):
    with wave.open(f) as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, w.getnchannels()).astype(np.float32) / 32768
    return torch.from_numpy(x.mean(1).copy())[None], sr
def make_inference_batch(wavs, hop, win, sr):  # ten-second pieces, the last one padded
    W, M, G, n = [], [], [], win * sr
    for x in wavs:
        for i in range(0, x.shape[-1], hop * sr):
            p = x[..., i:i + n]; k = p.shape[-1]; m = torch.zeros(1, n, dtype=torch.bool); m[:, :k] = True; W.append(torch.nn.functional.pad(p, (0, n - k))); M.append(m); G.append(k / n)
    return W, M, G, None
def level(x):  # every file is heard equally loud
    return x * (0.08 / float(x.pow(2).mean().sqrt().clamp(min=1e-6)))
L = [q for a in sys.argv[2:] for q in (open(a[1:], encoding="utf8").read().split("\n") if a[0] == "@" else [a]) if q.strip()]
A = AesMultiOutput.from_pretrained(R + "weights/aes", local_files_only=True).cuda().eval(); N = {k: Normalize(**{q: A.target_transform[k][q] for q in ("mean", "std")}) for k in ("CE", "CU", "PC", "PQ")}
M = MuQ.from_pretrained(R + "weights/muq", local_files_only=True).cuda().eval(); S = Generator(1024, 4096, 5, 4); miss = S.load_state_dict(load_file(g("code/songeval/*/ckpt/model.safetensors")), strict=False); assert not miss.missing_keys, miss; S = S.cuda().eval()
out = json.load(open(sys.argv[1])) if os.path.exists(sys.argv[1]) else {}
for f in L:
    f = f.strip()
    if f in out: continue
    x, sr = read(f); x = level(x); y = torchaudio.functional.resample(x, sr, 16000); r = {}
    with torch.inference_mode():
        w, m, wt, _ = make_inference_batch([y], 10, 10, 16000); wt = torch.tensor(wt).cuda(); P = {k: [] for k in N}
        for i in range(0, len(w), 8):
            p = A({"wav": torch.stack(w[i:i + 8]).cuda(), "mask": torch.stack(m[i:i + 8]).cuda()})
            for k in N: P[k].append(N[k].inverse(p[k].float()))
        for k, n in (("CE", "enjoy"), ("CU", "use"), ("PC", "complex"), ("PQ", "quality")): r[n] = round(float((torch.cat(P[k]) * wt).sum() / wt.sum()), 3)
        z = torchaudio.functional.resample(x, sr, 24000).cuda(); h = M(z, output_hidden_states=True)["hidden_states"][6]; s = S(h.float()).squeeze(0)
        for i, n in enumerate(("coherence", "musicality", "memorability", "clarity", "naturalness")): r[n] = round(float(s[i]), 3)
    out[f] = r; json.dump(out, open(sys.argv[1], "w"), indent=0)
for f in L: r = out[f.strip()]; print(os.path.basename(f).strip().ljust(34), " ".join(f"{k} {v:.2f}" for k, v in r.items()))
