"""Has a local audio model play a written track again. Offline: every network connection is refused.

    G:/interval-ace/python/python.exe replay.py jobs.json

jobs.json: {"model": folder name, "jobs": [{"src": wav, "out": folder, "name": str, "caption": str, "bpm": int, "key": str, "meter": "4",
  "takes": [{"id": str, "mode": "cover" | "full", "noise": 0..1, "strength": 0..1, "seed": int, "steps": int}]}]}
mode: "cover" passes the track through the model's coarse summary, "full" gives it the whole detail.
"""
import json, math, os, socket, sys, time, wave
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", DO_NOT_TRACK="1", TOKENIZERS_PARALLELISM="false")
def refuse(*a, **k): raise OSError("the network is off for this program")
socket.socket.connect = refuse; socket.create_connection = refuse; socket.getaddrinfo = refuse
import glob
import numpy as np, torch
ROOT = "G:/interval-ace"; CODE = glob.glob(ROOT + "/code/ACE-Step-1.5-*")[0]; sys.path.insert(0, CODE)
from loguru import logger; logger.remove()
from transformers import AutoModel, AutoTokenizer
from diffusers.models import AutoencoderOobleck
HOP = 1920; SR = 48000; DEV = "cuda"; DT = torch.bfloat16
PROMPT = "# Instruction\n{}\n\n# Caption\n{}\n\n# Metas\n{}<|endoftext|>\n"
COVER = "Generate audio semantic tokens based on the given conditions:"; FREE = "Fill the audio semantic mask based on the given conditions:"

def read(f):
    with wave.open(f) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, "expects 48 kHz 16-bit"
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, w.getnchannels()).T.astype(np.float32) / 32768
    return torch.from_numpy(np.repeat(x, 2, 0) if x.shape[0] == 1 else x[:2].copy())
def write(f, x):
    x = np.clip(x.T, -1, 1); y = (x * 32767).round().astype("<i2")
    with wave.open(f, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())

class Player:
    def __init__(self, folder):
        W = ROOT + "/weights/"; t = time.time(); kind = "turbo" if "turbo" in folder else "sft" if "sft" in folder else "base"; xl = "xl_" if "xl" in folder else ""; self.kind = kind
        mod = __import__(f"acestep.models.{xl}{kind}.modeling_acestep_v15_{xl}{kind}", fromlist=["x"])
        self.model = mod.AceStepConditionGenerationModel.from_pretrained(W + folder, attn_implementation="sdpa", dtype=DT, use_safetensors=True, local_files_only=True).to(DEV).to(DT).eval()
        self.vae = AutoencoderOobleck.from_pretrained(W + "vae", use_safetensors=True, local_files_only=True).to(DEV).to(torch.float16).eval()
        self.tok = AutoTokenizer.from_pretrained(W + "Qwen3-Embedding-0.6B", local_files_only=True); self.txt = AutoModel.from_pretrained(W + "Qwen3-Embedding-0.6B", use_safetensors=True, local_files_only=True, dtype=DT).to(DEV).eval()
        self.silence = torch.load(W + folder + "/silence_latent.pt", weights_only=True).transpose(1, 2).to(DEV).to(DT); print("loaded in %.0f s, %.1f GB" % (time.time() - t, torch.cuda.memory_allocated() / 1e9), flush=True)
    @torch.inference_mode()
    def encode(self, x, size=20, lap=2):
        n = x.shape[1] // HOP; x = x[:, :n * HOP]; out = []; s, l = size * 25, lap * 25
        for a in range(0, n, s):
            p, q = max(0, a - l), min(n, a + s + l); z = self.vae.encode(x[None, :, p * HOP:q * HOP].to(DEV).to(torch.float16)).latent_dist.mode(); out.append(z[:, :, a - p:a - p + min(s, n - a)])
        return torch.cat(out, 2).transpose(1, 2).to(DT)
    @torch.inference_mode()
    def decode(self, z, size=20, lap=2):
        z = z.transpose(1, 2).to(torch.float16); n = z.shape[2]; s, l = size * 25, lap * 25; out = []
        for a in range(0, n, s):
            p, q = max(0, a - l), min(n, a + s + l); y = self.vae.decode(z[:, :, p:q]).sample[0]; out.append(y[:, (a - p) * HOP:(a - p + min(s, n - a)) * HOP].float().cpu())
        return torch.cat(out, 1).numpy()
    @torch.inference_mode()
    def words(self, text, n):
        t = self.tok(text, truncation=True, max_length=n, return_tensors="pt"); return t.input_ids.to(DEV), t.attention_mask.bool().to(DEV)
    @torch.inference_mode()
    def play(self, src, job, k):
        n = src.shape[1]; metas = f"- bpm: {job['bpm']}\n- timesignature: {job.get('meter', '4')}\n- keyscale: {job['key']}\n- duration: {n // 25} seconds\n"
        i, m = self.words(PROMPT.format(COVER, job["caption"], metas), 256); th = self.txt(input_ids=i).last_hidden_state; i2, m2 = self.words(PROMPT.format(FREE, job["caption"], metas), 256); th2 = self.txt(input_ids=i2).last_hidden_state
        j, q = self.words("# Languages\nunknown\n\n# Lyric\n[Instrumental]<|endoftext|>", 2048); lh = self.txt.embed_tokens(j); reps = math.ceil(n / self.silence.shape[1]); sil = self.silence.repeat(1, reps, 1)
        a = dict(text_hidden_states=th.to(DT), text_attention_mask=m, lyric_hidden_states=lh.to(DT), lyric_attention_mask=q, refer_audio_acoustic_hidden_states_packed=self.silence[:, :750], refer_audio_order_mask=torch.zeros(1, dtype=torch.long, device=DEV),
                 src_latents=src, chunk_masks=torch.ones(1, n, src.shape[2], dtype=torch.bool, device=DEV), is_covers=torch.tensor([k["mode"] == "cover"], device=DEV), silence_latent=sil, attention_mask=torch.ones(1, n, device=DEV, dtype=DT), seed=k["seed"], infer_steps=k.get("steps", 8), shift=k.get("shift", 3.0),
                 audio_cover_strength=k.get("strength", 1.0), non_cover_text_hidden_states=th2.to(DT), non_cover_text_attention_mask=m2, cover_noise_strength=k.get("noise", 0.0))
        if self.kind != "turbo": a["diffusion_guidance_scale"] = k.get("guide", 7.0)
        return self.model.generate_audio(**a)["target_latents"]

J = json.load(open(sys.argv[1])); P = Player(J.get("model", "acestep-v15-turbo"))
for job in J["jobs"]:
    x = read(job["src"]); src = P.encode(x); os.makedirs(job["out"], exist_ok=True)
    if job.get("check"): write(f"{job['out']}/{job['name']}-decoder-only.wav", P.decode(src))
    for k in job["takes"]:
        t = time.time(); f = f"{job['out']}/{job['name']}{job.get('join', '-')}{k['id']}.wav"
        if os.path.exists(f): continue
        y = P.decode(P.play(src, job, k)); bad = not np.isfinite(y).all(); y = np.nan_to_num(y); pk = float(np.abs(y).max()); write(f, y * (.89 / pk if pk > .89 else 1)); json.dump({**k, "model": J.get("model"), "caption": job["caption"], "src": job["src"], "peak": pk}, open(f[:-4] + ".json", "w"))
        print(job["name"], k["id"], "%.1f s for %.0f s of music, peak %.2f%s" % (time.time() - t, y.shape[1] / SR, pk, " BROKEN" if bad else ""), "%.1f GB" % (torch.cuda.max_memory_allocated() / 1e9), flush=True)
