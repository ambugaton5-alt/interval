"""Play the test pieces with VIOLET, offline. Nothing here goes online, starts another program or writes outside its own folder.

  G:/interval-violet/python/python.exe -I play.py <check|render> [...]

The network is the authors' own code, unchanged. The model file is a pickle, which can carry instructions, so it is
read through an allow-list: only the class names already listed by inspect_pickle.py, and none of them is ever built.
We keep the numbers and pour them into a network made here from the authors' published settings.
"""
import sys, os, io, json, time, math, pickle, collections
HOME = 'G:/interval-violet'
READY = False
def guard(event, args):
    if event in ('socket.connect', 'socket.getaddrinfo', 'socket.sendto', 'socket.bind', 'socket.gethostbyname', 'urllib.Request'): raise RuntimeError('blocked: ' + event)
    if READY and event in ('subprocess.Popen', 'os.system', 'os.exec', 'os.spawn', 'os.startfile'): raise RuntimeError('blocked: ' + event)
    if READY and event == 'open' and isinstance(args[0], str) and isinstance(args[1], str) and any(c in args[1] for c in 'wax+'):
        if not os.path.abspath(args[0]).replace('\\', '/').lower().startswith((HOME + '/work').lower()): raise RuntimeError('blocked write: ' + args[0])
sys.addaudithook(guard)
os.environ['HF_HUB_OFFLINE'] = '1'
import numpy as np, torch
from src.models.backbones.dit import DiT
from dacvae import DACVAE
READY = True

ALLOWED = {('collections', 'OrderedDict'), ('torch._utils', '_rebuild_parameter'), ('torch._utils', '_rebuild_tensor_v2'), ('torch.storage', '_load_from_bytes')}
BLANK = {('src.models.backbones.dit', n) for n in 'DiT AudioTokenEmbed DiTBlock GatedMlp GLU FinalLayer'.split()} | {('src.models.backbones.conditioner', n) for n in 'TimestepEmbedder TechRollExtractor CCEmbedder MidiHarmonicExtractor'.split()} | {('src.models.backbones.attention_utils', 'Attention')} | {
    ('torch.nn.modules.linear', 'Linear'), ('torch.nn.modules.normalization', 'LayerNorm'), ('torch.nn.modules.container', 'Sequential'), ('torch.nn.modules.container', 'ModuleList'), ('torch.nn.modules.activation', 'SiLU'), ('torch.nn.modules.conv', 'Conv1d'), ('torch.nn.modules.dropout', 'Dropout')}
class Shell:  # an empty stand-in that only remembers what it was given
    def __setstate__(self, s): self.kept = s
class Careful(pickle.Unpickler):
    def find_class(self, module, name):
        if (module, name) in BLANK: return Shell
        if (module, name) == ('torch.storage', '_load_from_bytes'): return lambda b: torch.load(io.BytesIO(b), weights_only=True)
        if (module, name) in ALLOWED: return super().find_class(module, name)
        raise pickle.UnpicklingError(f'not on the list: {module}.{name}')
def numbers(shell, at=''):
    out = {}
    for kind in ('_parameters', '_buffers'):
        for k, v in shell.kept[kind].items():
            if isinstance(v, torch.Tensor): out[at + k] = v.detach()
    for k, v in shell.kept['_modules'].items():
        if v is not None: out.update(numbers(v, at + k + '.'))
    return out

def network(dev):
    with open(HOME + '/downloads/violet-model.pt', 'rb') as f: raw = Careful(f).load()
    kept = numbers(raw)
    net = DiT(input_size=250, in_channels=128, hidden_size=768, depth=12, num_heads=12, use_cc=True, midi_roll_input_pitches=51, midi_roll_top_k=4, midi_roll_cqt_bins=84,
              midi_roll_projection='conv1d', midi_roll_interp_to_latent=True, midi_roll_warmup_frames=0, tech_roll_num_techniques=13, tech_roll_out_channels=13, self_rope_rotary_frac=0.5)
    net.load_state_dict({k: v.float() for k, v in kept.items()}, strict=True)
    return net.eval().to(dev), sum(v.numel() for v in kept.values()), {k: raw.kept.get(k) for k in ('in_channels', 'input_size', 'use_cc', 'midi_roll_interp_to_latent', 'midi_roll_warmup_frames', 'tech_roll_temporal_resize_mode')}
def decoder(dev):
    d = torch.load(HOME + '/downloads/violet-decoder.pth', map_location='cpu', weights_only=True)
    if 'state_dict' in d: d = d['state_dict']
    m = DACVAE(encoder_dim=64, encoder_rates=[2, 8, 10, 12], latent_dim=1024, decoder_dim=1536, decoder_rates=[12, 10, 8, 2], n_codebooks=16, codebook_size=1024, codebook_dim=128, sample_rate=48000)
    m.load_state_dict(d, strict=True)
    return m.eval().to(dev)

HOW = dict(s=1, l=11, p=12, x=6, b=10, t=5)  # sustain, slur, slide, off the string, joined with a new bow, staccato
AHEAD = dict(s=.10, l=.11, b=.11, p=.20, x=.03, t=.03)  # each bowing speaks this much after its written start (measured), so it is asked for early
def grids(notes, loud, start, seconds=10.0, how=HOW, overlap=0.03, ahead=True):
    """The authors' grids: 10 ms steps for notes and bowing, 40 ms for loudness."""
    if ahead:
        on = [x['t'] - AHEAD[x['how']] for x in notes]; early = []
        for i, x in enumerate(notes):
            end = x['t'] + x['d']
            if i + 1 < len(notes) and notes[i + 1]['t'] - end < .001: end = on[i + 1] if notes[i + 1]['how'] in 'lpb' else min(end, on[i + 1] + .01)
            early.append({**x, 't': on[i], 'd': end - on[i], 'joins': i + 1 < len(notes) and notes[i + 1]['how'] in 'lpb' and notes[i + 1]['t'] - x['t'] - x['d'] < .001})
        notes = early
    F = round(seconds * 100); roll = np.zeros((51, F), np.float32); tech = np.zeros((13, F), np.float32)
    for i, x in enumerate(notes):
        a, b = x['t'] - start, x['t'] + x['d'] - start
        if x['joins'] if ahead else (i + 1 < len(notes) and notes[i + 1]['how'] in 'lpb' and abs(notes[i + 1]['t'] - x['t'] - x['d']) < .001): b += overlap  # joined notes overlap a little, as in the training set
        elif x['how'] == 'x': b = a + min(x['d'] * .5, .16)
        else: b -= .02
        if b <= 0 or a >= seconds: continue
        i0, i1 = max(0, math.floor(a * 100 + 1e-6)), min(F, math.ceil(b * 100 - 1e-6))
        roll[x['n'] - 55, i0:i1] = 1; tech[how[x['how']], i0:i1] = 1
    T = int(seconds * 25); t = np.arange(T) / 25 + start
    cc = np.interp(t, [p[0] for p in loud], [p[1] for p in loud]) / 127
    return [torch.from_numpy(a.astype(np.float32))[None] for a in (roll, tech, cc[:, None])]
@torch.no_grad()
def perform(net, codec, g, seeds, w_cc=1.0, steps=30, dev='cuda'):
    """The authors' sampler: 30 points from noise to sound, each step corrected once. Bowing at full strength, loudness by w_cc."""
    B = len(seeds); roll, tech, cc = [x.to(dev).expand(B, -1, -1) for x in g]
    x = torch.cat([torch.randn(1, 128, 250, generator=torch.Generator().manual_seed(s)) for s in seeds]).to(dev)
    sig = torch.linspace(1, 0, steps, device=dev)
    def v(x, s):
        t = s.expand(B)
        a = net(x, t, midi_roll=roll, tech_roll=tech, cc_tokens=cc, cond_drop_prob=0.0, cc_cond_drop_prob=1.0) if w_cc != 1 else 0
        if w_cc == 0: return a
        b = net(x, t, midi_roll=roll, tech_roll=tech, cc_tokens=cc, cond_drop_prob=0.0)
        return b if w_cc == 1 else a + w_cc * (b - a)
    for i in range(steps - 1):
        h = sig[i + 1] - sig[i]; v0 = v(x, sig[i]); y = x + h * v0
        x = x + .5 * h * (v0 + v(y, sig[i + 1])) if i < steps - 2 else y
    torch.manual_seed(1)
    return torch.cat([codec.decode(z[None].float()) for z in x])[:, 0].cpu().numpy()
def awake(a):  # the authors' silence check: some seeds simply do not play
    c = np.cumsum(np.r_[0, a.astype(np.float64) ** 2]); w = (c[4800:] - c[:-4800])[::1200] / 4800
    return math.sqrt(max(w.max(), 0)) >= 1e-2
def save(name, a):
    p = f'{HOME}/work/takes/{name}.f32'; os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f: f.write(np.asarray(a, np.float32).tobytes())

if __name__ == '__main__':
    dev = 'cuda'; t0 = time.time(); net, count, shape = network(dev); codec = decoder(dev)
    print(f'ready in {time.time() - t0:.1f} s · {count / 1e6:.1f} M numbers · {shape} · {torch.cuda.get_device_name(0)}')
    job = sys.argv[1]
    if job == 'check':
        S = json.load(open(HOME + '/work/line.json')); a, b = S['phrases'][0]; g = grids(S['voices'][0], S['loud'], a - S['lead'])
        for w in (0.0, 1.0, 2.0):
            torch.cuda.synchronize(); t = time.time(); y = perform(net, codec, g, [1234, 2243], w_cc=w); dt = time.time() - t
            for k in range(2): save(f'check-cc{w:g}-{k}', y[k])
            print(f'loudness x{w:g}: {dt:.1f} s for 2 takes of 10 s · peak {np.abs(y).max():.2f} · rms {np.sqrt((y ** 2).mean()):.3f} · memory {torch.cuda.max_memory_allocated() / 1e9:.1f} GB')
    if job == 'render':
        piece, takes, w, to = sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; S = json.load(open(f'{HOME}/work/{piece}.json')); t = time.time(); made = asleep = 0
        if len(sys.argv) > 6: HOW['l'] = int(sys.argv[6])
        for v, notes in enumerate(S['voices']):
            for p, (a, b) in enumerate(S['phrases']):
                g = grids([x for x in notes if a - .01 <= x['t'] < b - .01], S['loud'], a - S['lead'])
                need = {k: 1000 + 997 * v + 101 * p + k for k in range(takes)}
                for attempt in range(4):
                    todo = list(need.items())
                    for i in range(0, len(todo), 4):
                        part = todo[i:i + 4]; y = perform(net, codec, g, [s for _, s in part], w_cc=w); made += len(part)
                        for (k, s), a1 in zip(part, y):
                            save(f'{to}/{piece}-v{v}-p{p}-t{k}', a1)
                            if awake(a1): del need[k]
                            else: need[k] = s + 100003; asleep += 1
                    if not need: break
        print(f'{piece}: {takes} takes per part, {made} tries of 10 s, {asleep} silent, still silent {len(need)}, {time.time() - t:.1f} s')
