"""Automated RTX 4080 CUDA Benchmark for Stage 7 Symbolic Co-Composer."""

from __future__ import annotations

import json
import sys
import time

from composer_engine import _MANAGER, generate_arrangement
from harmonic_guard import PRESET_CHARTS, apply_harmonic_guard, evaluate_notes


def run_benchmark() -> int:
    _MANAGER.ensure_loaded()
    st = _MANAGER.status()
    print(f"GPU Status: {json.dumps(st)}")
    assert st["device"] == "cuda", f"Expected cuda device, got {st['device']}"
    assert "4080" in st["gpuName"] or st["vramTotalMb"] > 8000, f"Unexpected GPU: {st['gpuName']}"

    # 1. All 3 modes verification
    mode_results = {}
    for mode, preset_id, seed in [
        ("accompany", "jazz-p24", 11),
        ("infill", "neosoul-mediant", 22),
        ("continue", "metal-riff", 33),
    ]:
        res = generate_arrangement(
            PRESET_CHARTS[preset_id],
            mode=mode,
            seed=seed,
            temperature=0.95,
            top_p=0.96,
            max_new_events=180,
            guard_strength=0.92,
        )
        raw_m = res["rawMetrics"]
        gd_m = res["guidedMetrics"]
        assert raw_m["pitchedNotes"] >= 8, f"{mode} produced too few pitched notes: {raw_m['pitchedNotes']}"
        assert len(res["rawNotes"]) == len(res["guidedNotes"]), "Guard changed note count"
        assert gd_m["chordToneRatio"] >= raw_m["chordToneRatio"], (
            f"{mode}: guided chordToneRatio ({gd_m['chordToneRatio']}) < raw ({raw_m['chordToneRatio']})"
        )
        assert gd_m["clashRate"] <= raw_m["clashRate"] + 1e-6, (
            f"{mode}: guided clashRate ({gd_m['clashRate']}) > raw ({raw_m['clashRate']})"
        )
        mode_results[mode] = {
            "preset": preset_id,
            "genSec": res["genSec"],
            "vramPeakMb": res["vramPeakMb"],
            "notes": raw_m["totalNotes"],
            "rawChordTone": raw_m["chordToneRatio"],
            "guidedChordTone": gd_m["chordToneRatio"],
            "rawClash": raw_m["clashRate"],
            "guidedClash": gd_m["clashRate"],
        }
        print(f"MODE {mode:9s} | {preset_id:15s} | {res['genSec']:5.2f}s | VRAM {res['vramPeakMb']:6.1f} MB | chordTone {raw_m['chordToneRatio']:.2f}->{gd_m['chordToneRatio']:.2f} | clash {raw_m['clashRate']:.2f}->{gd_m['clashRate']:.2f}")

    # 2. Multi-seed diversity across 4 seeds on Jazz Swing
    signatures = set()
    for seed in (101, 102, 103, 104):
        res = generate_arrangement(
            PRESET_CHARTS["jazz-p24"],
            mode="accompany",
            seed=seed,
            temperature=1.0,
            top_p=0.96,
            max_new_events=120,
            guard_strength=0.9,
        )
        sig = tuple((round(n["start_beat"], 2), n["midi"], n["track"]) for n in res["guidedNotes"][:24])
        signatures.add(sig)
    print(f"Diversity: {len(signatures)}/4 unique 24-note take signatures")
    assert len(signatures) == 4, f"Expected 4 distinct multi-seed takes, got {len(signatures)}"

    # 3. Deterministic Bar-4 turnaround D7 (F#) vs Dm7 (F) guard check
    synth_clash_take = [
        {"start_beat": 12.0, "dur_beats": 1.0, "midi": 65, "vel": 0.85, "is_drum": False, "track": "keys"},  # F clash over D7
        {"start_beat": 12.0, "dur_beats": 1.0, "midi": 42, "vel": 0.85, "is_drum": False, "track": "bass"},  # F# / wrong bass
        {"start_beat": 13.0, "dur_beats": 0.75, "midi": 69, "vel": 0.80, "is_drum": False, "track": "keys"},
    ]
    d7_chart = {
        "tempo": 120, "meter": [4, 4], "key": {"tonic": "F", "mode": "major"},
        "bars": [["Gm9"], ["C13"], ["Fmaj9"], ["D7"]],
    }
    dm7_chart = {
        "tempo": 120, "meter": [4, 4], "key": {"tonic": "F", "mode": "major"},
        "bars": [["Gm9"], ["C13"], ["Fmaj9"], ["Dm7"]],
    }
    g_d7 = apply_harmonic_guard(synth_clash_take, d7_chart, strength=0.95)
    g_dm7 = apply_harmonic_guard(synth_clash_take, dm7_chart, strength=0.95)
    m_d7 = evaluate_notes(g_d7, d7_chart)
    m_dm7 = evaluate_notes(g_dm7, dm7_chart)
    print(f"Bar-4 Turnaround Guard: D7 F#={m_d7['d7Fsharp']} (F={m_d7['d7Fnatural']}) | Dm7 F={sum(1 for n in g_dm7 if n['midi'] % 12 == 5)}")
    assert m_d7["d7Fsharp"] >= 1 and m_d7["d7Fnatural"] == 0, "D7 guard failed to convert F clash to F#"
    assert any(n["midi"] % 12 == 5 for n in g_dm7), "Dm7 guard lost F natural"

    print("GPU_COMPOSER_BENCHMARK PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_benchmark())
