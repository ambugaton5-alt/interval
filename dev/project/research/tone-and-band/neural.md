# What the two neural players can actually play

**Opinion.** Try Fu’s model privately on finished tracks. Keep the original take for any required gesture. Neither release can currently answer a live chart edit within a demonstrated half second. No neural audio was generated or judged here.

## Expressive Guitar Synthesis

**Measured here.** I ran the released [MIDI reader][reader] on [our eight bars](render.mjs) with `pretty_midi` 0.2.11.post0. One guitar, 128 of 128 notes retained, **16 assigned to another string** against `events.json` (same pitch, onset within 0.7 ms). I removed all 18 pitch-wheel messages and set every velocity to 90 in a copy. `load_guitar_parts` returned **identical** per-string onset, duration and pitch tuples. Both intended bends disappear as instructions. The 19 palm labels stay outside [the MIDI](timeline.mjs). [GP5 or tab MusicXML][formats] fixes string assignment. The [renderer][render] predicts loudness and pitch afresh. A second seed still shares those performance controls.

**Measured by [Fu, Yeh & Yang, Table 1](https://arxiv.org/pdf/2610.36786#page=4).** Overall preference among 32 listeners over 18 excerpts (six each) averaged 3.04/5 with recording-derived velocity, 2.54 for single-stage, 2.62 for DDSP and 3.91 for real. **No listening score for MIDI-only inference.** With predicted velocity, envelope correlation fell from .88 to .63 and mean pitch error was 25.66 cents.

**Source check.** The training material is [acoustic GuitarSet](../../../tools/make_gs.py.txt#L8-L12). Our [Rock1-90-C# players 00 and 05](score.mjs) are [solo takes](../../../tools/make_gs.py.txt#L77-L79). Neither solo appears in the [validation][val] or [test][test] lists. Assume training overlap. For a held-out test, use a fresh private electric take and a matching new score. Replacing A alone leaves the [pilot chart](method.md#electric-retest) in place.

### PC trial outside Interval

**Proposed, Windows setup untested.** [MIT code][code], [CC BY 4.0 weights][weights] (credit Fu and Xi et al.’s GuitarSet). Personally accept [Stable Audio Open](https://huggingface.co/stabilityai/stable-audio-open-1.0), [royalty-free hobby use §II](https://huggingface.co/stabilityai/stable-audio-open-1.0/blob/main/LICENSE.md) subject to [use policy](https://stability.ai/use-policy). Use a read token with gated access. Only load trusted files because [checkpoint loading allows pickle][load]. Start PowerShell beside `eight.mid`. [Dependency pins](https://pypi.org/pypi/stable-audio-tools/0.0.20/json) · [CUDA wheels](https://pytorch.org/get-started/previous-versions/#v271) · [HF CLI](https://huggingface.co/docs/huggingface_hub/guides/cli)

```powershell
git clone --filter=blob:none --sparse https://github.com/WeiFu3024/ctrl-lfm-guitar-synth.git EGS
Set-Location EGS
git sparse-checkout set config dataset inference model scripts trainer saver
git checkout --detach c80a994ab0d1c88e0db6232f9c54cb04cc9c4731
py -3.10 -m venv .venv
$python = '.\.venv\Scripts\python.exe'
& $python -m pip install torch==2.7.1 torchaudio==2.7.1 --index-url https://download.pytorch.org/whl/cu128
& $python -m pip install -r requirements.txt stable-audio-tools==0.0.20 numpy==1.26.4
& .\.venv\Scripts\hf.exe auth login
$models = @(
  'checkpoints/gain/note_gain_v5_samestring_fixed.pt'
  'checkpoints/perf/pe_note_shape_fixed13.pt'
  'checkpoints/synth/joint_synth_peov_embed.pt'
)
& .\.venv\Scripts\hf.exe download Will3024/ctrl-lfm-guitar-synth @models --revision 7b0d6b7c7176d2428caab284908cf2056d894c55 --local-dir .
& $python -m inference.infer --gp ..\eight.mid --device cuda --out ..\egs-eight --seed 0
```

**Opinion.** Check [manifest and outputs][cli]. Import `egs-eight/guitar/mix.wav` (dry sum) at zero, pad silence without stretching. Match [input calibration by section](render.mjs), amp and listening loudness. Check `fed_curves.npz` against the bends. Keep only blind wins with the required gestures intact. “Can’t tell” earns no upgrade.

<details>
<summary>Repeat the MIDI check without model downloads</summary>

After installing the Python requirements above, run this from `EGS` before logging in. It prints counts for parsed notes, changed strings and pitch-wheel messages, then the equality test.

```powershell
@'
from inference.midi_score import load_guitar_parts
import json, pretty_midi, tempfile, pathlib
part, = load_guitar_parts('../eight.mid')
events = json.load(open('../events.json'))
def intended(t,m):
    v, = [e['s'] for e in events if e['m'] == m and abs(e['f']/48000-t) < .0007]
    return v
print(part.n_notes, sum(s != intended(t,m) for s,rows in part.notes_by_string.items() for t,d,m in rows))
x = pretty_midi.PrettyMIDI('../eight.mid')
print(sum(len(i.pitch_bends) for i in x.instruments))
for i in x.instruments:
    i.pitch_bends = []
    for n in i.notes:
        n.velocity = 90
with tempfile.TemporaryDirectory() as d:
    path = str(pathlib.Path(d)/'flat.mid')
    x.write(path)
    print(load_guitar_parts(path) == [part])
'@ | & $python -
```

</details>

## GuitarFlow

**Measured and heard by [Loth et al., §§4–5](https://arxiv.org/pdf/2510.21872#page=6).** This transfers Guitar Pro 7 RSE audio toward electric DI. Sixteen listeners rated it significantly more realistic than Guitar Pro through Nolly crunch (p < .001), with no significant dry difference. The [authors heard](https://arxiv.org/pdf/2510.21872#page=9) convincing strums and obvious single-note artifacts. They preprocessed 5.75 hours into four-second chunks. Training alone took about 12 minutes on an A5000 (50 epochs, batch 64).

**Source check.** No checkpoint or licence file found in the [tree][flow] or [releases](https://github.com/JackJamesLoth/GuitarFlow/releases). [infer.py][stub] loads weights then prints the input path. [eval_gp.py][eval] decodes a prepared batch. No user-MIDI render command. With permission, use the [preprocessing notebook][train], set [GOAT paths][paths], then `python src/train.py experiment=flow_basic_unet logger.wandb.mode=offline`. Request the missing renderer before attempting this. Test `eight-stage.wav` as a separate input-domain experiment. Never train on plugin prints.

**Owner request draft.** [Paper contacts](https://arxiv.org/pdf/2510.21872#page=1) are j.j.loth@qmul.ac.uk and p.p.sarmento@qmul.ac.uk. [GOAT metadata](https://api.datacite.org/dois/10.5281/zenodo.15690894) says CC BY-NC 4.0, excludes commercial internal tests and lists no fee. [Zenodo 15690894](https://zenodo.org/records/15690894) blocked here. Request the paired DI, tab and aligned MIDI archive. Filename unavailable.

> Jackson and Pedro, may I use GOAT privately for non-commercial research on eight bars of guitar articulation and timing? Data and renders stay on my PC. Could you share access terms, a licensed GuitarFlow checkpoint, its matching configuration and the script for translating a dry WAV?

## RTX 4080 decision

**Opinion.** Treat 16 GB as an offline experiment. Start with two bars, record peak VRAM and elapsed time, then attempt eight. [The codec loads before half conversion][codec]. Try smaller training batches with accumulation for [GuitarFlow][cfg]. No 4080 timings established. Fu uses [future note spacing][future], [50 steps and 256-frame windows][steps] and [decodes after sampling][render]. Require 1,000 live edits under REAPER load, no lookahead past 500 ms, edit-to-queued-audio p99 below 400 ms, every edit below 500 ms, zero dropouts and a fresh blind win.

[code]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/tree/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731
[weights]: https://huggingface.co/Will3024/ctrl-lfm-guitar-synth/tree/7b0d6b7c7176d2428caab284908cf2056d894c55
[formats]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/README.md
[reader]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/midi_score.py#L118-L200
[render]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/pipeline.py#L439-L501
[val]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/dataset/splits/guitarset_ddsp_val_filenames.txt
[test]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/dataset/splits/guitarset_ddsp_tst_filenames.txt
[load]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/pipeline.py#L136-L175
[cli]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/infer.py#L46-L109
[codec]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/dataset/latent/sao3.py#L46-L59
[future]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/pipeline.py#L243-L247
[steps]: https://github.com/WeiFu3024/ctrl-lfm-guitar-synth/blob/c80a994ab0d1c88e0db6232f9c54cb04cc9c4731/inference/pipeline.py#L110-L115
[flow]: https://github.com/JackJamesLoth/GuitarFlow/tree/8df3fe3b3e12cd8db5d0c815db584718926bbaaa
[stub]: https://github.com/JackJamesLoth/GuitarFlow/blob/8df3fe3b3e12cd8db5d0c815db584718926bbaaa/src/infer.py#L47-L63
[eval]: https://github.com/JackJamesLoth/GuitarFlow/blob/8df3fe3b3e12cd8db5d0c815db584718926bbaaa/src/eval_gp.py#L75-L118
[train]: https://github.com/JackJamesLoth/GuitarFlow/blob/8df3fe3b3e12cd8db5d0c815db584718926bbaaa/README.md#how-to-run
[paths]: https://github.com/JackJamesLoth/GuitarFlow/blob/8df3fe3b3e12cd8db5d0c815db584718926bbaaa/configs/data/goat_transfer.yaml
[cfg]: https://github.com/JackJamesLoth/GuitarFlow/blob/8df3fe3b3e12cd8db5d0c815db584718926bbaaa/configs/experiment/flow_basic_unet.yaml
