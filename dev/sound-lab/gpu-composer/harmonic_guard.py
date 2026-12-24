"""Interval Harmonic & Playability Guard for Symbolic Neural Co-Composition.

Evaluates and lightly steers raw neural symbolic notes against an explicit
Interval chord chart (supporting up to 4 chords per bar, tempo, meter, key)
without altering phrasing, rhythmic onsets, velocities, or drum grooves.
"""

from __future__ import annotations

import copy
import re
from typing import Any

NOTE_TO_PC = {
    "C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3,
    "E": 4, "Fb": 4, "E#": 5, "F": 5, "F#": 6, "Gb": 6,
    "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10,
    "B": 11, "Cb": 11, "B#": 0,
}

PC_NAMES_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]

MODE_SCALES = {
    "major": [0, 2, 4, 5, 7, 9, 11],
    "ionian": [0, 2, 4, 5, 7, 9, 11],
    "dorian": [0, 2, 3, 5, 7, 9, 10],
    "phrygian": [0, 1, 3, 5, 7, 8, 10],
    "lydian": [0, 2, 4, 6, 7, 9, 11],
    "mixolydian": [0, 2, 4, 5, 7, 9, 10],
    "minor": [0, 2, 3, 5, 7, 8, 10],
    "aeolian": [0, 2, 3, 5, 7, 8, 10],
    "locrian": [0, 1, 3, 5, 6, 8, 10],
    "harmonicMinor": [0, 2, 3, 5, 7, 8, 11],
    "melodicMinor": [0, 2, 3, 5, 7, 9, 11],
    "phrygianDominant": [0, 1, 4, 5, 7, 8, 10],
}

CHORD_TEMPLATES = {
    "maj":       {"chord": [0, 4, 7],        "guides": [4],     "tensions": [2, 9]},
    "":          {"chord": [0, 4, 7],        "guides": [4],     "tensions": [2, 9]},
    "6":         {"chord": [0, 4, 7, 9],     "guides": [4, 9],  "tensions": [2]},
    "69":        {"chord": [0, 4, 7, 9, 2],  "guides": [4, 9],  "tensions": [2]},
    "6/9":       {"chord": [0, 4, 7, 9, 2],  "guides": [4, 9],  "tensions": [2]},
    "maj7":      {"chord": [0, 4, 7, 11],    "guides": [4, 11], "tensions": [2, 9]},
    "maj9":      {"chord": [0, 4, 7, 11, 2], "guides": [4, 11], "tensions": [9]},
    "maj7s11":   {"chord": [0, 4, 7, 11, 6], "guides": [4, 11], "tensions": [2, 6, 9]},
    "maj9#11":   {"chord": [0, 4, 7, 11, 2, 6], "guides": [4, 11], "tensions": [6, 9]},
    "add9":      {"chord": [0, 4, 7, 2],     "guides": [4],     "tensions": [9]},
    "m":         {"chord": [0, 3, 7],        "guides": [3],     "tensions": [2, 5, 9]},
    "min":       {"chord": [0, 3, 7],        "guides": [3],     "tensions": [2, 5, 9]},
    "m6":        {"chord": [0, 3, 7, 9],     "guides": [3, 9],  "tensions": [2, 5]},
    "m7":        {"chord": [0, 3, 7, 10],    "guides": [3, 10], "tensions": [2, 5, 9]},
    "min7":      {"chord": [0, 3, 7, 10],    "guides": [3, 10], "tensions": [2, 5, 9]},
    "mmaj7":     {"chord": [0, 3, 7, 11],    "guides": [3, 11], "tensions": [2, 9]},
    "madd9":     {"chord": [0, 3, 7, 2],     "guides": [3],     "tensions": [5, 9]},
    "m9":        {"chord": [0, 3, 7, 10, 2], "guides": [3, 10], "tensions": [5, 9]},
    "min9":      {"chord": [0, 3, 7, 10, 2], "guides": [3, 10], "tensions": [5, 9]},
    "m11":       {"chord": [0, 3, 7, 10, 5], "guides": [3, 10], "tensions": [2, 9]},
    "7":         {"chord": [0, 4, 7, 10],    "guides": [4, 10], "tensions": [2, 9]},
    "dom7":      {"chord": [0, 4, 7, 10],    "guides": [4, 10], "tensions": [2, 9]},
    "9":         {"chord": [0, 4, 7, 10, 2], "guides": [4, 10], "tensions": [9]},
    "13":        {"chord": [0, 4, 7, 10, 9], "guides": [4, 10], "tensions": [2]},
    "7b9":       {"chord": [0, 4, 7, 10, 1], "guides": [4, 10], "tensions": [8]},
    "7#9":       {"chord": [0, 4, 7, 10, 3], "guides": [4, 10], "tensions": [8]},
    "7b13":      {"chord": [0, 4, 7, 10, 8], "guides": [4, 10], "tensions": [2]},
    "7alt":      {"chord": [0, 4, 6, 10, 1], "guides": [4, 10], "tensions": [3, 8]},
    "7sus4":     {"chord": [0, 5, 7, 10],    "guides": [5, 10], "tensions": [2, 9]},
    "13sus":     {"chord": [0, 5, 7, 10, 2], "guides": [5, 10], "tensions": [9]},
    "sus4":      {"chord": [0, 5, 7],        "guides": [5],     "tensions": [2, 10]},
    "sus2":      {"chord": [0, 2, 7],        "guides": [2],     "tensions": [9]},
    "dim":       {"chord": [0, 3, 6],        "guides": [3, 6],  "tensions": [9]},
    "dim7":      {"chord": [0, 3, 6, 9],     "guides": [3, 9],  "tensions": [2]},
    "m7b5":      {"chord": [0, 3, 6, 10],    "guides": [3, 10], "tensions": [5, 8]},
    "hdim7":     {"chord": [0, 3, 6, 10],    "guides": [3, 10], "tensions": [5, 8]},
    "aug":       {"chord": [0, 4, 8],        "guides": [4, 8],  "tensions": [2, 10]},
    "aug7":      {"chord": [0, 4, 8, 10],    "guides": [4, 10], "tensions": [2, 8]},
    "5":         {"chord": [0, 7],           "guides": [7],     "tensions": [2, 3, 5, 8, 10]},
}

TRACK_RANGES = {
    "bass": (28, 57),
    "keys": (45, 84),
    "gtr": (40, 81),
    "synth": (55, 91),
}

PRESET_CHARTS = {
    "jazz-p24": {
        "id": "jazz-p24",
        "title": "Jazz Swing Turnaround (Gm9 · C13 · Fmaj9 · D7)",
        "style": "jazz",
        "tempo": 120,
        "meter": [4, 4],
        "key": {"tonic": "F", "mode": "major"},
        "bars": [["Gm9"], ["C13"], ["Fmaj9"], ["D7"], ["Gm9"], ["C13"], ["Fmaj9"], ["F6"]],
    },
    "neosoul-mediant": {
        "id": "neosoul-mediant",
        "title": "Neo-Soul Chromatic Mediant (Ebmaj9 · Abmaj9#11 · Fm11 · G7alt)",
        "style": "neosoul",
        "tempo": 88,
        "meter": [4, 4],
        "key": {"tonic": "Eb", "mode": "major"},
        "bars": [
            ["Ebmaj9"], ["Cm11"], ["Abmaj9#11"], ["G7alt"],
            ["Fm11"], ["Bb13sus"], ["Ebmaj9", "Dbmaj9"], ["Fm9", "Bb7b9"],
        ],
    },
    "funk-dorian": {
        "id": "funk-dorian",
        "title": "D Dorian Funk Pocket (Dm9 · G13)",
        "style": "funk",
        "tempo": 104,
        "meter": [4, 4],
        "key": {"tonic": "D", "mode": "dorian"},
        "bars": [["Dm9"], ["G13"], ["Dm9"], ["G13"], ["Bbmaj7"], ["A7#9"], ["Dm9"], ["G13"]],
    },
    "metal-riff": {
        "id": "metal-riff",
        "title": "E Phrygian Dominant Metal (E5 · F5 · G5 · Dm/F · B7)",
        "style": "metal",
        "tempo": 144,
        "meter": [4, 4],
        "key": {"tonic": "E", "mode": "phrygianDominant"},
        "bars": [["E5"], ["F5"], ["E5", "G5"], ["Dm", "B7"], ["E5"], ["Fmaj7"], ["G5", "F5"], ["E5"]],
    },
    "djent-drop-b": {
        "id": "djent-drop-b",
        "title": "Drop-B1 Djent Syncopated Groove (B5 · C5 · D5 · G5 · F#5)",
        "style": "metal",
        "tempo": 120,
        "meter": [4, 4],
        "key": {"tonic": "B", "mode": "phrygian"},
        "bars": [["B5"], ["C5", "B5"], ["D5", "C5"], ["G5", "F#5"], ["B5"], ["C5"], ["D5", "B5"], ["F#5", "B5"]],
    },
    "prog-70s-78": {
        "id": "prog-70s-78",
        "title": "1970s Prog 7/8 Suite (Em7 · Cmaj7 · D7 · Bm7)",
        "style": "metal",
        "tempo": 112,
        "meter": [7, 8],
        "key": {"tonic": "E", "mode": "minor"},
        "bars": [["Em7"], ["Cmaj7"], ["D7"], ["Bm7"], ["Em7"], ["Gmaj7"], ["Am7"], ["B7"]],
    },
}


def parse_pitch_class(name: str) -> int:
    clean = str(name or "C").strip().replace("♯", "#").replace("♭", "b")
    return NOTE_TO_PC.get(clean, 0)


def parse_chord_symbol(symbol: str) -> dict[str, Any]:
    raw = str(symbol or "C").strip().replace("♯", "#").replace("♭", "b")
    slash = raw.find("/")
    main = raw[:slash] if slash >= 0 else raw
    bass_str = raw[slash + 1 :] if slash >= 0 else None
    m = re.match(r"^([A-G](?:#|b)?)(.*)$", main)
    if not m:
        root_pc, qual = 0, "maj"
    else:
        root_pc = parse_pitch_class(m.group(1))
        qual = m.group(2).strip() or "maj"
    tpl = CHORD_TEMPLATES.get(qual)
    if tpl is None:
        if "m7b5" in qual:
            tpl = CHORD_TEMPLATES["m7b5"]
        elif "maj" in qual:
            tpl = CHORD_TEMPLATES["maj7" if "7" in qual or "9" in qual else "maj"]
        elif qual.startswith("m") or "min" in qual:
            tpl = CHORD_TEMPLATES["m7" if "7" in qual or "9" in qual else "m"]
        elif "7" in qual or "9" in qual or "13" in qual:
            tpl = CHORD_TEMPLATES["7"]
        elif "sus" in qual:
            tpl = CHORD_TEMPLATES["sus4"]
        elif "dim" in qual:
            tpl = CHORD_TEMPLATES["dim7"]
        elif "5" in qual:
            tpl = CHORD_TEMPLATES["5"]
        else:
            tpl = CHORD_TEMPLATES["maj"]

    chord_pcs = sorted({(root_pc + i) % 12 for i in tpl["chord"]})
    guide_pcs = sorted({(root_pc + i) % 12 for i in tpl["guides"]})
    tension_pcs = sorted({(root_pc + i) % 12 for i in tpl["tensions"]})
    bass_pc = parse_pitch_class(bass_str) if bass_str else root_pc
    return {
        "symbol": symbol,
        "root_pc": root_pc,
        "bass_pc": bass_pc,
        "chord_pcs": set(chord_pcs),
        "guide_pcs": set(guide_pcs),
        "tension_pcs": set(tension_pcs),
    }


def compile_chart(chart: dict[str, Any]) -> dict[str, Any]:
    tempo = float(chart.get("tempo") or 120)
    meter = chart.get("meter") or [4, 4]
    beats_per_bar = int(meter[0] if isinstance(meter, list) else 4)
    bars = chart.get("bars") or [["C"]]
    key_cfg = chart.get("key") or {"tonic": "C", "mode": "major"}
    tonic_pc = parse_pitch_class(key_cfg.get("tonic", "C"))
    mode = str(key_cfg.get("mode", "major"))
    mode_steps = MODE_SCALES.get(mode, MODE_SCALES["major"])
    key_pcs = {(tonic_pc + s) % 12 for s in mode_steps}

    spans: list[dict[str, Any]] = []
    for b_idx, raw_chords in enumerate(bars):
        chords = raw_chords if isinstance(raw_chords, list) and raw_chords else ["C"]
        chords = chords[:4]
        span_len = beats_per_bar / len(chords)
        for c_idx, sym in enumerate(chords):
            start_beat = b_idx * beats_per_bar + c_idx * span_len
            end_beat = start_beat + span_len
            spans.append({
                "bar": b_idx,
                "start_beat": start_beat,
                "end_beat": end_beat,
                **parse_chord_symbol(sym),
            })

    return {
        "tempo": tempo,
        "meter": meter,
        "beats_per_bar": beats_per_bar,
        "total_bars": len(bars),
        "total_beats": len(bars) * beats_per_bar,
        "key_pcs": key_pcs,
        "spans": spans,
    }


def span_at_beat(compiled: dict[str, Any], beat: float) -> dict[str, Any]:
    spans = compiled["spans"]
    total = compiled["total_beats"] or 4
    wrapped = beat % total
    for sp in spans:
        if sp["start_beat"] - 1e-6 <= wrapped < sp["end_beat"] - 1e-6:
            return sp
    return spans[-1]


def _clamp_register(midi: int, lo: int, hi: int) -> int:
    while midi < lo:
        midi += 12
    while midi > hi:
        midi -= 12
    if midi < lo:
        midi = lo
    if midi > hi:
        midi = hi
    return midi


def _nearest_pc_pitch(midi: int, allowed_pcs: set[int], lo: int, hi: int) -> int:
    best = None
    best_dist = 999
    for candidate in range(lo, hi + 1):
        if (candidate % 12) in allowed_pcs:
            d = abs(candidate - midi)
            if d < best_dist:
                best_dist = d
                best = candidate
    return best if best is not None else _clamp_register(midi, lo, hi)


def evaluate_notes(notes: list[dict[str, Any]], chart: dict[str, Any]) -> dict[str, Any]:
    compiled = compile_chart(chart)
    pitched = [n for n in notes if not n.get("is_drum")]
    drums = [n for n in notes if n.get("is_drum")]
    if not pitched:
        return {
            "totalNotes": len(notes),
            "pitchedNotes": 0,
            "drumHits": len(drums),
            "chordToneRatio": 0.0,
            "inScaleRatio": 0.0,
            "guideToneRatio": 0.0,
            "clashRate": 0.0,
            "uniquePitchClasses": 0,
            "d7Fsharp": 0,
            "d7Fnatural": 0,
            "tracks": {},
        }

    chord_hits = 0
    scale_hits = 0
    guide_hits = 0
    clashes = 0
    pcs = set()
    d7_fsharp = 0
    d7_fnat = 0
    tracks: dict[str, int] = {}

    for n in notes:
        tr = str(n.get("track", "keys"))
        tracks[tr] = tracks.get(tr, 0) + 1
        if n.get("is_drum"):
            continue
        sp = span_at_beat(compiled, float(n["start_beat"]))
        pc = int(n["midi"]) % 12
        pcs.add(pc)
        dur = float(n.get("dur_beats", 0.5))
        in_chord = pc in sp["chord_pcs"]
        in_tension = pc in sp["tension_pcs"]
        in_key = pc in compiled["key_pcs"]
        in_guide = pc in sp["guide_pcs"]

        if in_chord:
            chord_hits += 1
        if in_chord or in_tension or in_key:
            scale_hits += 1
        if in_guide:
            guide_hits += 1
        # A clash is an outside note held >= 0.35 beats or on a relatively strong beat
        beat_in_bar = float(n["start_beat"]) % compiled["beats_per_bar"]
        on_beat = abs(beat_in_bar - round(beat_in_bar)) < 0.16
        if not (in_chord or in_tension) and (not in_key or (on_beat and dur >= 0.5)):
            if not (in_key and dur < 0.5):
                clashes += 1

        if str(sp["symbol"]).startswith("D7"):
            if pc == 6:
                d7_fsharp += 1
            elif pc == 5:
                d7_fnat += 1

    count = len(pitched)
    return {
        "totalNotes": len(notes),
        "pitchedNotes": count,
        "drumHits": len(drums),
        "chordToneRatio": round(chord_hits / count, 4),
        "inScaleRatio": round(scale_hits / count, 4),
        "guideToneRatio": round(guide_hits / count, 4),
        "clashRate": round(clashes / count, 4),
        "uniquePitchClasses": len(pcs),
        "d7Fsharp": d7_fsharp,
        "d7Fnatural": d7_fnat,
        "tracks": tracks,
    }


def apply_harmonic_guard(
    notes: list[dict[str, Any]],
    chart: dict[str, Any],
    strength: float = 0.9,
) -> list[dict[str, Any]]:
    """Snap non-passing neural harmonic clashes onto valid chord/guide tones while keeping timing & drums intact."""
    compiled = compile_chart(chart)
    out = copy.deepcopy(notes)
    bass_on_downbeat_seen: set[int] = set()

    for n in out:
        if n.get("is_drum"):
            continue
        track = str(n.get("track", "keys"))
        lo, hi = TRACK_RANGES.get(track, (40, 88))
        orig_midi = _clamp_register(int(n["midi"]), lo, hi)
        n["midi"] = orig_midi
        if strength <= 0.0:
            continue

        start_beat = float(n["start_beat"])
        dur = float(n.get("dur_beats", 0.5))
        sp = span_at_beat(compiled, start_beat)
        pc = orig_midi % 12
        bar_idx = int(start_beat // compiled["beats_per_bar"])

        # Bass downbeat anchor: lock strong beat 1 notes to chord bass/root/5th
        if track == "bass":
            beat_in_bar = start_beat % compiled["beats_per_bar"]
            if beat_in_bar < 0.25 and bar_idx not in bass_on_downbeat_seen:
                bass_on_downbeat_seen.add(bar_idx)
                allowed_down = {sp["bass_pc"], sp["root_pc"], (sp["root_pc"] + 7) % 12}
                if pc not in allowed_down:
                    n["midi"] = _nearest_pc_pitch(orig_midi, {sp["bass_pc"], sp["root_pc"]}, lo, hi)
                continue
            allowed = sp["chord_pcs"] | ({next(iter(sp["tension_pcs"]))} if sp["tension_pcs"] and dur < 0.6 else set())
            if pc not in allowed:
                n["midi"] = _nearest_pc_pitch(orig_midi, sp["chord_pcs"], lo, hi)
            continue

        # Short passing/chromatic 16th-note pickups may stand outside when strength < 1.0
        beat_in_bar = start_beat % compiled["beats_per_bar"]
        on_strong = abs(beat_in_bar - round(beat_in_bar)) < 0.16
        is_short_passing = dur < 0.34 and not on_strong and strength < 0.99

        if is_short_passing and pc in (sp["chord_pcs"] | sp["tension_pcs"] | compiled["key_pcs"]):
            continue

        # Sustained tones or downbeats on keys/gtr/synth prefer chord + guide tones
        if dur >= 0.45 or on_strong or strength >= 0.8:
            allowed = sp["chord_pcs"] | sp["tension_pcs"]
            if pc not in allowed:
                # Favor guide tones slightly on dominant / turnaround bars (3rd & 7th)
                targets = sp["guide_pcs"] | sp["chord_pcs"]
                n["midi"] = _nearest_pc_pitch(orig_midi, targets, lo, hi)
        else:
            allowed = sp["chord_pcs"] | sp["tension_pcs"] | compiled["key_pcs"]
            if pc not in allowed:
                n["midi"] = _nearest_pc_pitch(orig_midi, sp["chord_pcs"] | sp["tension_pcs"], lo, hi)

    return out


def apply_recovery_policy(
    notes: list[dict[str, Any]],
    chart: dict[str, Any],
    player_notes: list[dict[str, Any]] | None = None,
    confidence: float = 1.0,
    turn_start_beat: float = 0.0,
) -> tuple[list[dict[str, Any]], bool]:
    """ReaLchords-style causal recovery & player-unmasking policy.

    - Re-anchors beat 1 bass on `turn_start_beat` if missing after hesitation/interruption.
    - Thins dense mid-bar accompaniment when mic confidence < 0.45 so glitches never derail pulse.
    - Unmasks keys/gtr notes colliding within +/-5 semitones of active upper-register player lines.
    """
    compiled = compile_chart(chart)
    bpb = compiled["beats_per_bar"]
    p_notes = player_notes or []
    out: list[dict[str, Any]] = []
    recovery_applied = False
    has_downbeat_bass = False

    for n in copy.deepcopy(notes):
        sb = float(n.get("start_beat", 0.0))
        dur = float(n.get("dur_beats", 0.5))
        track = str(n.get("track", "keys"))
        is_drum = bool(n.get("is_drum"))
        rel_beat = sb - float(turn_start_beat)

        if track == "bass" and not is_drum and abs(rel_beat) < 0.25:
            has_downbeat_bass = True

        # Low-confidence hesitation guard: keep beat-1 chord/bass anchor and core drums, rest mid-bar chatter
        if confidence < 0.45 and not is_drum and track in ("keys", "gtr", "synth"):
            beat_in_bar = sb % bpb
            if beat_in_bar > 0.35:
                recovery_applied = True
                continue

        # Player register unmasking for keys/gtr during active player phrases
        if not is_drum and track in ("keys", "gtr") and p_notes:
            midi = int(n["midi"])
            active_player = [
                int(p["midi"])
                for p in p_notes
                if float(p.get("start_beat", p.get("beat", 0.0))) <= sb + 0.1
                and float(p.get("start_beat", p.get("beat", 0.0))) + float(p.get("dur_beats", p.get("dur", 0.4))) > sb - 0.05
            ]
            if active_player and any(pm >= 60 and abs(midi - pm) <= 5 for pm in active_player):
                lo = TRACK_RANGES.get(track, (45, 81))[0]
                if midi - 12 >= lo:
                    n["midi"] = midi - 12
                    recovery_applied = True
                else:
                    recovery_applied = True
                    continue

        out.append(n)

    # Guarantee a dependable beat-1 bass root re-anchor at the turn boundary
    if not has_downbeat_bass and compiled["spans"]:
        sp = span_at_beat(compiled, float(turn_start_beat))
        bass_midi = 36 + int(sp["bass_pc"])
        if bass_midi > 48:
            bass_midi -= 12
        out.append({
            "track": "bass",
            "is_drum": False,
            "midi": bass_midi,
            "start_beat": round(float(turn_start_beat), 4),
            "dur_beats": min(1.5, float(bpb) * 0.5),
            "vel": 0.84,
        })
        recovery_applied = True

    out.sort(key=lambda x: (float(x.get("start_beat", 0.0)), int(x.get("midi", 0))))
    return out, recovery_applied
