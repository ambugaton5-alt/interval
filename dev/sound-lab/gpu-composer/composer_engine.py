"""Local RTX 4080 Symbolic Co-Composer Engine built on stanford-crfm/music-medium-800k.

Uses Anticipatory Music Transformer (`DELTA = 5s` control lookahead) paired
with Interval's explicit chord charts, stylistic opening prompts, and harmonic
evaluation/steering (`harmonic_guard.py`).
"""

from __future__ import annotations

import base64
import io
import json
import math
import os
import sys
import time
from typing import Any

DEFAULT_HF_HOME = r"C:\Users\chris\.cache\interval-gpu\hf"
os.environ.setdefault("HF_HOME", DEFAULT_HF_HOME)

import mido
import torch
import torch.nn.functional as F
from transformers import AutoModelForCausalLM

from anticipation import ops
from anticipation.config import (
    DELTA,
    EVENT_SIZE,
    MAX_DUR,
    MAX_INSTR,
    MAX_NOTE,
    MAX_PITCH,
    MAX_TIME,
    TIME_RESOLUTION,
)
from anticipation.convert import compound_to_midi, events_to_compound
from anticipation.vocab import (
    ADUR_OFFSET,
    ANOTE_OFFSET,
    ANTICIPATE,
    ATIME_OFFSET,
    AUTOREGRESS,
    CONTROL_OFFSET,
    DUR_OFFSET,
    NOTE_OFFSET,
    REST,
    SEPARATOR,
    SPECIAL_OFFSET,
    TIME_OFFSET,
)

from harmonic_guard import (
    PRESET_CHARTS,
    apply_harmonic_guard,
    apply_recovery_policy,
    compile_chart,
    evaluate_notes,
    span_at_beat,
)

MODEL_ID = "stanford-crfm/music-medium-800k"

STYLE_PROGRAMS = {
    "jazz":    {"bass": 32, "keys": 0,  "gtr": 26, "lead": 11},  # Acoustic bass, piano, jazz gtr, vibes
    "neosoul": {"bass": 33, "keys": 4,  "gtr": 27, "lead": 5},   # Finger bass, EP, clean gtr, bell EP
    "funk":    {"bass": 36, "keys": 7,  "gtr": 28, "lead": 62},  # Slap/finger, clav, muted gtr, brass/synth
    "metal":   {"bass": 34, "keys": 81, "gtr": 30, "lead": 30},  # Pick bass, saw synth, distortion gtr
}

GM_DRUM_TO_KIT = {
    35: "K", 36: "K",
    38: "S", 40: "S", 39: "L",
    37: "X",
    42: "H", 44: "P", 54: "Q", 70: "Y",
    46: "O",
    49: "C", 52: "C", 55: "C", 57: "C",
    51: "R", 59: "R", 53: "B",
    48: "T", 50: "T",
    45: "M", 47: "M",
    41: "F", 43: "F",
}

GUITAR_OPEN_STRINGS = [64, 59, 55, 50, 45, 40]  # strings 0..5 (e..E)


class ModelManager:
    def __init__(self, model_id: str = MODEL_ID):
        self.model_id = model_id
        self.model = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.dtype = torch.float16 if self.device == "cuda" else torch.float32
        self.load_seconds = 0.0

    def ensure_loaded(self):
        if self.model is not None:
            return self.model
        t0 = time.perf_counter()
        model = AutoModelForCausalLM.from_pretrained(self.model_id, dtype=self.dtype)
        model = model.to(self.device).eval()
        self.load_seconds = round(time.perf_counter() - t0, 2)
        self.model = model
        return self.model

    def status(self) -> dict[str, Any]:
        gpu_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU"
        vram_alloc = round(torch.cuda.memory_allocated() / 1048576, 1) if torch.cuda.is_available() else 0.0
        vram_peak = round(torch.cuda.max_memory_allocated() / 1048576, 1) if torch.cuda.is_available() else 0.0
        vram_total = (
            round(torch.cuda.get_device_properties(0).total_memory / 1048576, 1)
            if torch.cuda.is_available()
            else 0.0
        )
        return {
            "ready": self.model is not None,
            "modelId": self.model_id,
            "device": self.device,
            "gpuName": gpu_name,
            "dtype": str(self.dtype).replace("torch.", ""),
            "loadSeconds": self.load_seconds,
            "vramAllocatedMb": vram_alloc,
            "vramPeakMb": vram_peak,
            "vramTotalMb": vram_total,
        }


_MANAGER = ModelManager()


def _safe_logits(logits: torch.Tensor, slot: int) -> torch.Tensor:
    logits[CONTROL_OFFSET:SPECIAL_OFFSET] = -float("inf")
    logits[SPECIAL_OFFSET:] = -float("inf")
    if slot % 3 == 0:
        logits[DUR_OFFSET : DUR_OFFSET + MAX_DUR] = -float("inf")
        logits[NOTE_OFFSET : NOTE_OFFSET + MAX_NOTE] = -float("inf")
    elif slot % 3 == 1:
        logits[TIME_OFFSET : TIME_OFFSET + MAX_TIME] = -float("inf")
        logits[NOTE_OFFSET : NOTE_OFFSET + MAX_NOTE] = -float("inf")
    else:
        logits[TIME_OFFSET : TIME_OFFSET + MAX_TIME] = -float("inf")
        logits[DUR_OFFSET : DUR_OFFSET + MAX_DUR] = -float("inf")
        logits[REST] = -float("inf")
    return logits


def _nucleus(logits: torch.Tensor, top_p: float) -> torch.Tensor:
    if top_p < 1.0:
        sorted_logits, sorted_indices = torch.sort(logits, descending=True)
        cumulative_probs = torch.cumsum(F.softmax(sorted_logits, dim=-1), dim=-1)
        sorted_indices_to_remove = cumulative_probs > top_p
        sorted_indices_to_remove[..., 1:] = sorted_indices_to_remove[..., :-1].clone()
        sorted_indices_to_remove[..., 0] = 0
        indices_to_remove = sorted_indices_to_remove.scatter(0, sorted_indices, sorted_indices_to_remove)
        logits[indices_to_remove] = -float("inf")
    return logits


def _sample_triple(
    model,
    prefix: list[int],
    tokens: list[int],
    top_p: float,
    temperature: float,
    current_time: int,
    max_time_bin: int,
) -> list[int]:
    lookback = max(len(tokens) - 1017, 0)
    history = tokens[lookback:].copy()
    if history:
        offset = ops.min_time(history, seconds=False)
        rel = []
        for idx in range(0, len(history), 3):
            tm, dr, nt = history[idx], history[idx + 1], history[idx + 2]
            if nt < CONTROL_OFFSET:
                tm = max(TIME_OFFSET, tm - offset)
            else:
                tm = max(ATIME_OFFSET, tm - offset)
            rel.extend([tm, dr, nt])
        history = rel
    else:
        offset = 0

    instrs = ops.get_instruments(tokens) if tokens else set()
    limit_instrs = len(instrs) >= 14

    new_token: list[int] = []
    temp = max(float(temperature), 0.15)
    with torch.inference_mode():
        for i in range(3):
            inp = torch.tensor([prefix + history + new_token], dtype=torch.long, device=model.device)
            logits = model(inp).logits[0, -1].float()
            slot = inp.shape[1] - 1
            logits = _safe_logits(logits, slot)
            if i == 0:
                min_rel = max(0, current_time - offset)
                if min_rel > 0:
                    logits[TIME_OFFSET : TIME_OFFSET + min_rel] = -float("inf")
                hi_rel = min(MAX_TIME, max_time_bin - offset + 5)
                if hi_rel < MAX_TIME:
                    logits[TIME_OFFSET + hi_rel : TIME_OFFSET + MAX_TIME] = -float("inf")
            elif i == 1:
                logits[DUR_OFFSET + 200 : DUR_OFFSET + MAX_DUR] = -float("inf")
                logits[DUR_OFFSET : DUR_OFFSET + 8] = -float("inf")
            elif i == 2 and limit_instrs:
                for instr in range(MAX_INSTR):
                    if instr not in instrs:
                        logits[NOTE_OFFSET + instr * MAX_PITCH : NOTE_OFFSET + (instr + 1) * MAX_PITCH] = -float("inf")

            logits = logits / temp
            logits = _nucleus(logits, top_p)
            probs = F.softmax(logits, dim=-1)
            if torch.isnan(probs).any() or probs.sum() <= 0:
                tok = int(torch.argmax(logits))
            else:
                tok = int(torch.multinomial(probs, 1))
            new_token.append(tok)

    new_token[0] += offset
    return new_token


def _encode_event(t_sec: float, dur_sec: float, instr: int, pitch: int, control: bool = False) -> list[int]:
    t_bin = max(0, min(MAX_TIME - 1, round(t_sec * TIME_RESOLUTION)))
    d_bin = max(8, min(MAX_DUR - 1, round(dur_sec * TIME_RESOLUTION)))
    p = max(0, min(127, int(pitch)))
    note_val = max(0, min(MAX_NOTE - 1, int(instr) * MAX_PITCH + p))
    if control:
        return [ATIME_OFFSET + t_bin, ADUR_OFFSET + d_bin, ANOTE_OFFSET + note_val]
    return [TIME_OFFSET + t_bin, DUR_OFFSET + d_bin, NOTE_OFFSET + note_val]


def _chart_to_seed_prompt_and_controls(chart: dict[str, Any], mode: str) -> tuple[list[int], list[int], float, float]:
    compiled = compile_chart(chart)
    tempo = compiled["tempo"]
    spb = 60.0 / tempo
    beats_per_bar = compiled["beats_per_bar"]
    total_beats = min(compiled["total_beats"], 32)
    total_sec = min(40.0, total_beats * spb)
    style = str(chart.get("style") or "jazz").lower()
    progs = STYLE_PROGRAMS.get(style, STYLE_PROGRAMS["jazz"])

    prompt_events: list[int] = []
    controls: list[int] = []

    # Build stylistic Bar 0 groove primer + harmonic control targets across the chart
    bar0_beats = beats_per_bar
    for b_idx in range(int(total_beats // beats_per_bar)):
        b_start = b_idx * beats_per_bar
        # Place chord shell + bass guide controls across the chart for `accompany` & `continue`
        sp = span_at_beat(compiled, b_start + 0.05)
        root_midi = 36 + (sp["bass_pc"] if sp["bass_pc"] >= 4 else sp["bass_pc"] + 12)
        voicing = [60 + sp["root_pc"]] + [60 + pc if (60 + pc) >= 58 else 72 + pc for pc in sorted(sp["guide_pcs"])]

        if b_idx == 0:
            # Bar 0 stylistic primer so the transformer locks into meter, tempo, and genre feel
            for step in range(beats_per_bar):
                t = (b_start + step) * spb
                step_sp = span_at_beat(compiled, b_start + step + 0.01)
                b_note = 36 + (step_sp["bass_pc"] if step_sp["bass_pc"] >= 4 else step_sp["bass_pc"] + 12)
                if step % 2 == 0:
                    prompt_events.extend(_encode_event(t, spb * 0.85, progs["bass"], b_note))
                elif style == "jazz":
                    prompt_events.extend(_encode_event(t, spb * 0.85, progs["bass"], b_note + 7))

                # Drum pocket cue
                if style == "metal":
                    prompt_events.extend(_encode_event(t, 0.12, 128, 36))
                    prompt_events.extend(_encode_event(t + 0.5 * spb, 0.12, 128, 36))
                    if step in (1, 3):
                        prompt_events.extend(_encode_event(t, 0.15, 128, 38))
                    prompt_events.extend(_encode_event(t, 0.12, 128, 49 if step == 0 else 42))
                elif style == "funk":
                    if step in (0, 2):
                        prompt_events.extend(_encode_event(t, 0.12, 128, 36))
                    if step in (1, 3):
                        prompt_events.extend(_encode_event(t, 0.15, 128, 38))
                    prompt_events.extend(_encode_event(t, 0.10, 128, 42))
                    prompt_events.extend(_encode_event(t + 0.5 * spb, 0.10, 128, 42))
                else:
                    if step in (0, 2):
                        prompt_events.extend(_encode_event(t, 0.14, 128, 36))
                    if step in (1, 3):
                        prompt_events.extend(_encode_event(t, 0.14, 128, 44))
                    prompt_events.extend(_encode_event(t, 0.15, 128, 51))
                    if style == "jazz" and step in (1, 3):
                        prompt_events.extend(_encode_event(t + (2.0 / 3.0) * spb, 0.12, 128, 51))

                if step == 0:
                    for v_midi in voicing[:3]:
                        prompt_events.extend(_encode_event(t, spb * 1.4, progs["keys"], v_midi))
        else:
            # Anticipatory chord/melodic control track from Bar 1 onward
            for beat_off in range(beats_per_bar):
                gb = b_start + beat_off
                sp_here = span_at_beat(compiled, gb + 0.01)
                prev_sp = span_at_beat(compiled, max(0.0, gb - 0.1)) if gb > b_start else None
                if beat_off == 0 or (prev_sp and prev_sp["symbol"] != sp_here["symbol"]):
                    t = gb * spb
                    if mode in ("accompany", "infill"):
                        for g_pc in sorted(sp_here["guide_pcs"])[:2]:
                            g_midi = 60 + g_pc
                            if g_midi < 57:
                                g_midi += 12
                            controls.extend(_encode_event(t, spb * 1.2, progs["lead"], g_midi, control=True))
                        b_note = 36 + (sp_here["bass_pc"] if sp_here["bass_pc"] >= 4 else sp_here["bass_pc"] + 12)
                        controls.extend(_encode_event(t, spb * 0.9, progs["bass"], b_note, control=True))

        # Infill mode also anchors the closing bars 6-7 as future events
        if mode == "infill" and b_idx >= max(4, int(total_beats // beats_per_bar) - 2):
            t0 = b_start * spb
            b_note = 36 + (sp["bass_pc"] if sp["bass_pc"] >= 4 else sp["bass_pc"] + 12)
            prompt_events.extend(_encode_event(t0, spb * 1.5, progs["bass"], b_note))
            prompt_events.extend(_encode_event(t0, 0.15, 128, 36))
            prompt_events.extend(_encode_event(t0 + spb, 0.15, 128, 38))
            for v_midi in voicing[:3]:
                prompt_events.extend(_encode_event(t0, spb * 1.5, progs["keys"], v_midi))

    prompt_events = ops.sort(prompt_events)
    controls = ops.sort(controls)
    start_sec = bar0_beats * spb
    return prompt_events, controls, start_sec, total_sec


def _generate_anticipatory(
    model,
    start_sec: float,
    end_sec: float,
    inputs: list[int],
    controls: list[int],
    top_p: float = 0.96,
    temperature: float = 0.95,
    max_new_events: int = 240,
) -> list[int]:
    start_time = int(TIME_RESOLUTION * start_sec)
    end_time = int(TIME_RESOLUTION * end_sec)
    delta_bins = int(DELTA * TIME_RESOLUTION)

    prompt = ops.pad(ops.clip(inputs, 0, start_time, clip_duration=False, seconds=False), start_time)
    future = ops.clip(inputs, start_time + 1, ops.max_time(inputs, seconds=False), clip_duration=False, seconds=False)
    controls = ops.clip(controls, DELTA, ops.max_time(controls, seconds=False), clip_duration=False, seconds=False)

    prefix = [ANTICIPATE] if (controls or future) else [AUTOREGRESS]
    merged_controls = ops.sort(controls + [CONTROL_OFFSET + tok for tok in future])
    tokens, rem_controls = ops.anticipate(prompt, merged_controls, delta=delta_bins)
    current_time = max(start_time, ops.max_time(prompt, seconds=False))

    if rem_controls:
        atime, adur, anote = rem_controls[0:3]
        anticipated_tokens = rem_controls[3:]
        anticipated_time = atime - ATIME_OFFSET
    else:
        anticipated_tokens = []
        anticipated_time = math.inf

    generated_events = 0
    while generated_events < max_new_events:
        while current_time >= anticipated_time - delta_bins:
            tokens.extend([atime, adur, anote])
            if anticipated_tokens:
                atime, adur, anote = anticipated_tokens[0:3]
                anticipated_tokens = anticipated_tokens[3:]
                anticipated_time = atime - ATIME_OFFSET
            else:
                atime = adur = anote = 0
                anticipated_time = math.inf

        new_tok = _sample_triple(
            model,
            prefix,
            tokens,
            top_p=top_p,
            temperature=temperature,
            current_time=current_time,
            max_time_bin=end_time,
        )
        new_time = new_tok[0] - TIME_OFFSET
        if new_time >= end_time:
            break
        tokens.extend(new_tok)
        current_time = max(current_time, new_time)
        generated_events += 1

    events, _ = ops.split(tokens)
    return ops.sort(ops.unpad(events) + future)


def _compound_to_notes(compound: list[int], tempo: float, total_beats: float, style: str) -> list[dict[str, Any]]:
    notes: list[dict[str, Any]] = []
    bps = tempo / 60.0
    for idx in range(0, len(compound), 5):
        t_bin, d_bin, pitch, instr, vel = compound[idx : idx + 5]
        start_beat = (t_bin / TIME_RESOLUTION) * bps
        dur_beats = max(0.12, (d_bin / TIME_RESOLUTION) * bps)
        if start_beat >= total_beats - 0.05:
            continue
        is_drum = instr == 128
        if is_drum:
            track = "drums"
        elif 32 <= instr <= 39 or (pitch < 46 and instr not in range(24, 32)):
            track = "bass"
        elif 24 <= instr <= 31:
            track = "gtr"
        elif 0 <= instr <= 23:
            track = "keys"
        else:
            # In rock/metal, lead/melodic voices map well onto gtr or synth
            track = "gtr" if style == "metal" and 48 <= pitch <= 81 else "synth"

        notes.append({
            "start_beat": round(start_beat, 4),
            "dur_beats": round(min(dur_beats, total_beats - start_beat), 4),
            "midi": int(pitch),
            "instr": int(instr),
            "vel": round(max(0.35, min(0.95, vel / 127.0)), 3),
            "is_drum": is_drum,
            "track": track,
        })

    notes.sort(key=lambda x: (x["start_beat"], x["track"], x["midi"]))
    return notes


def notes_to_interval_events(notes: list[dict[str, Any]], tempo: float) -> list[dict[str, Any]]:
    spb = 60.0 / tempo
    events: list[dict[str, Any]] = []
    string_busy_until = [0.0] * 6

    for n in notes:
        t = round(n["start_beat"] * spb, 4)
        dur_sec = max(0.06, round(n["dur_beats"] * spb, 4))
        end_t = round(t + dur_sec, 4)
        v = float(n.get("vel", 0.78))
        track = n.get("track", "keys")

        if n.get("is_drum"):
            kit_piece = GM_DRUM_TO_KIT.get(int(n["midi"]), "H")
            events.append({"inst": "drums", "k": "hit", "p": kit_piece, "t": t, "v": min(0.95, v * 0.92)})
        elif track == "gtr":
            midi = int(n["midi"])
            candidates = sorted(
                range(6),
                key=lambda s: (string_busy_until[s] > t, abs(midi - (GUITAR_OPEN_STRINGS[s] + 5))),
            )
            s_idx = candidates[0]
            string_busy_until[s_idx] = end_t
            events.append({"inst": "gtr", "k": "pluck", "s": s_idx, "n": midi, "t": t, "v": v, "mute": 0.02})
            events.append({"inst": "gtr", "k": "damp", "s": s_idx, "t": end_t, "fast": False, "relMs": 85})
        else:
            midi = int(n["midi"])
            events.append({"inst": track, "k": "on", "n": midi, "t": t, "v": v})
            events.append({"inst": track, "k": "off", "n": midi, "t": end_t})

    events.sort(key=lambda e: (e["t"], 0 if e["k"] in ("off", "damp") else 1))
    return events


def notes_to_midi_bytes(notes: list[dict[str, Any]], tempo: float) -> bytes:
    mid = mido.MidiFile(ticks_per_beat=480)
    meta_tr = mido.MidiTrack()
    mid.tracks.append(meta_tr)
    meta_tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(tempo), time=0))

    buckets: dict[str, list[tuple[int, int, int, int, int]]] = {
        "drums": [], "bass": [], "keys": [], "gtr": [], "synth": [],
    }
    ch_map = {"drums": 9, "bass": 1, "keys": 0, "gtr": 2, "synth": 3}
    prog_map = {"bass": 33, "keys": 0, "gtr": 27, "synth": 11}

    for n in notes:
        tr = "drums" if n.get("is_drum") else str(n.get("track", "keys"))
        if tr not in buckets:
            tr = "keys"
        t0 = max(0, round(float(n["start_beat"]) * 480))
        t1 = max(t0 + 24, round((float(n["start_beat"]) + float(n["dur_beats"])) * 480))
        pitch = max(0, min(127, int(n["midi"])))
        vel = max(1, min(127, round(float(n.get("vel", 0.78)) * 127)))
        ch = ch_map[tr]
        buckets[tr].append((t0, 1, 0x90 | ch, pitch, vel))
        buckets[tr].append((t1, 0, 0x80 | ch, pitch, 0))

    for tr_name, evs in buckets.items():
        if not evs:
            continue
        mtr = mido.MidiTrack()
        mid.tracks.append(mtr)
        mtr.append(mido.MetaMessage("track_name", name=tr_name, time=0))
        if tr_name in prog_map:
            mtr.append(mido.Message("program_change", channel=ch_map[tr_name], program=prog_map[tr_name], time=0))
        evs.sort()
        last = 0
        for tick, _, status, p, v in evs:
            dt = max(0, tick - last)
            msg_type = "note_on" if (status & 0xF0) == 0x90 else "note_off"
            mtr.append(mido.Message(msg_type, channel=status & 0x0F, note=p, velocity=v, time=dt))
            last = tick

    buf = io.BytesIO()
    mid.save(file=buf)
    return buf.getvalue()


def generate_arrangement(
    chart: dict[str, Any],
    mode: str = "accompany",
    seed: int = 11,
    temperature: float = 0.95,
    top_p: float = 0.96,
    max_new_events: int = 240,
    guard_strength: float = 0.9,
) -> dict[str, Any]:
    model = _MANAGER.ensure_loaded()
    torch.manual_seed(int(seed))
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(int(seed))
        torch.cuda.reset_peak_memory_stats()

    compiled = compile_chart(chart)
    tempo = compiled["tempo"]
    spb = 60.0 / tempo
    total_beats = compiled["total_beats"]
    style = str(chart.get("style") or "jazz").lower()

    prompt_events, controls, start_sec, end_sec = _chart_to_seed_prompt_and_controls(chart, mode)
    if mode == "infill":
        infill_start = min(end_sec * 0.5, 2 * compiled["beats_per_bar"] * spb)
        infill_end = max(infill_start + 2.0, end_sec - 2 * compiled["beats_per_bar"] * spb)
        gen_start = infill_start
        gen_end = infill_end
    else:
        gen_start = start_sec
        gen_end = end_sec

    t0 = time.perf_counter()
    raw_tokens = _generate_anticipatory(
        model,
        start_sec=gen_start,
        end_sec=gen_end,
        inputs=prompt_events,
        controls=controls if mode != "continue" else [],
        top_p=top_p,
        temperature=temperature,
        max_new_events=max_new_events,
    )
    gen_sec = round(time.perf_counter() - t0, 3)

    compound = events_to_compound(raw_tokens)
    raw_notes = _compound_to_notes(compound, tempo=tempo, total_beats=total_beats, style=style)
    guided_notes = apply_harmonic_guard(raw_notes, chart, strength=guard_strength)

    raw_metrics = evaluate_notes(raw_notes, chart)
    guided_metrics = evaluate_notes(guided_notes, chart)

    raw_events = notes_to_interval_events(raw_notes, tempo)
    guided_events = notes_to_interval_events(guided_notes, tempo)

    raw_midi = base64.b64encode(notes_to_midi_bytes(raw_notes, tempo)).decode("ascii")
    guided_midi = base64.b64encode(notes_to_midi_bytes(guided_notes, tempo)).decode("ascii")

    total_sec = round(total_beats * spb, 4)
    vram_peak = round(torch.cuda.max_memory_allocated() / 1048576, 1) if torch.cuda.is_available() else 0.0

    return {
        "mode": mode,
        "seed": int(seed),
        "temperature": float(temperature),
        "topP": float(top_p),
        "genSec": gen_sec,
        "vramPeakMb": vram_peak,
        "lengthSec": total_sec,
        "totalBeats": total_beats,
        "tempo": tempo,
        "meter": compiled["meter"],
        "chart": chart,
        "rawMetrics": raw_metrics,
        "guidedMetrics": guided_metrics,
        "rawNotes": raw_notes,
        "guidedNotes": guided_notes,
        "rawIntervalPlan": {"length": total_sec, "events": raw_events},
        "guidedIntervalPlan": {"length": total_sec, "events": guided_events},
        "rawMidiBase64": raw_midi,
        "guidedMidiBase64": guided_midi,
    }


def generate_causal_turn(
    chart: dict[str, Any],
    player_notes: list[dict[str, Any]] | None = None,
    turn_start_beat: float = 0.0,
    turn_bars: int = 2,
    seed: int = 11,
    temperature: float = 0.92,
    top_p: float = 0.95,
    max_new_events: int = 96,
    guard_strength: float = 0.9,
    confidence: float = 1.0,
) -> dict[str, Any]:
    """Generate a causal 2-bar lookahead continuation conditioned strictly on player notes before `turn_start_beat`."""
    model = _MANAGER.ensure_loaded()
    torch.manual_seed(int(seed))
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(int(seed))

    compiled = compile_chart(chart)
    tempo = compiled["tempo"]
    spb = 60.0 / tempo
    bpb = compiled["beats_per_bar"]
    total_beats = compiled["total_beats"]
    style = str(chart.get("style") or "jazz").lower()

    turn_start = max(0.0, float(turn_start_beat))
    turn_end = min(float(total_beats), turn_start + max(1, int(turn_bars)) * bpb)
    gen_start = turn_start * spb
    gen_end = max(gen_start + spb, turn_end * spb)

    # Build strictly causal prefix from player notes occurring BEFORE turn_start_beat
    causal_player = [
        p for p in (player_notes or [])
        if float(p.get("start_beat", p.get("beat", 0.0))) < turn_start - 1e-4
    ]
    prompt_events, controls, _, _ = _chart_to_seed_prompt_and_controls(chart, "accompany")
    lead_prog = STYLE_PROGRAMS.get(style, STYLE_PROGRAMS["jazz"]).get("lead", 11)
    for p in causal_player[-16:]:
        st = max(0.0, float(p.get("start_beat", p.get("beat", 0.0))) * spb)
        du = max(0.08, float(p.get("dur_beats", p.get("dur", 0.4))) * spb)
        mi = max(21, min(108, int(p.get("midi", 64))))
        t_tok = TIME_OFFSET + min(MAX_TIME - 1, int(round(st * TIME_RESOLUTION)))
        d_tok = DUR_OFFSET + min(MAX_DUR - 1, max(1, int(round(du * TIME_RESOLUTION))))
        n_tok = NOTE_OFFSET + lead_prog * MAX_PITCH + mi
        prompt_events.extend([t_tok, d_tok, n_tok])

    t0 = time.perf_counter()
    raw_tokens = _generate_anticipatory(
        model,
        start_sec=gen_start,
        end_sec=gen_end,
        inputs=prompt_events,
        controls=controls,
        top_p=top_p,
        temperature=temperature,
        max_new_events=max_new_events,
    )
    gen_sec = round(time.perf_counter() - t0, 3)

    compound = events_to_compound(raw_tokens)
    all_raw = _compound_to_notes(compound, tempo=tempo, total_beats=total_beats, style=style)
    turn_raw = [n for n in all_raw if turn_start - 0.05 <= float(n["start_beat"]) < turn_end]
    guarded = apply_harmonic_guard(turn_raw, chart, strength=guard_strength)
    recovered, recovery_applied = apply_recovery_policy(
        guarded,
        chart,
        player_notes=player_notes or [],
        confidence=float(confidence),
        turn_start_beat=turn_start,
    )
    metrics = evaluate_notes(recovered, chart)
    events = notes_to_interval_events(recovered, tempo)

    return {
        "mode": "stream-turn",
        "turnStartBeat": turn_start,
        "turnEndBeat": turn_end,
        "genSec": gen_sec,
        "confidence": float(confidence),
        "recoveryApplied": recovery_applied,
        "causalPlayerNotesUsed": len(causal_player),
        "guidedMetrics": metrics,
        "guidedNotes": recovered,
        "guidedIntervalPlan": {"length": round(turn_end * spb, 4), "events": events},
    }


def _cli() -> int:
    if len(sys.argv) < 2:
        print("Usage: composer_engine.py --spec <json_file> | --status", file=sys.stderr)
        return 1
    if sys.argv[1] == "--status":
        _MANAGER.ensure_loaded()
        print(json.dumps(_MANAGER.status(), indent=2))
        return 0
    if sys.argv[1] == "--spec" and len(sys.argv) >= 3:
        spec_path = sys.argv[2]
        out_path = sys.argv[3] if len(sys.argv) >= 4 else None
        with open(spec_path, "r", encoding="utf-8") as f:
            req = json.load(f)
        items = req if isinstance(req, list) else [req]
        results = []
        for item in items:
            chart = item.get("chart") or PRESET_CHARTS.get(item.get("preset", "jazz-p24"), PRESET_CHARTS["jazz-p24"])
            res = generate_arrangement(
                chart=chart,
                mode=item.get("mode", "accompany"),
                seed=item.get("seed", 11),
                temperature=item.get("temperature", 0.95),
                top_p=item.get("topP", 0.96),
                max_new_events=item.get("maxEvents", 240),
                guard_strength=item.get("guardStrength", 0.9),
            )
            res["id"] = item.get("id", chart.get("id", "custom"))
            results.append(res)
        payload = results if isinstance(req, list) else results[0]
        if out_path:
            with open(out_path, "w", encoding="utf-8") as f:
                json.dump(payload, f)
        else:
            print(json.dumps(payload))
        return 0
    print("Unknown arguments", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(_cli())
