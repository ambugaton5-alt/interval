"""Scan and extract genuine swung blues shuffle human drum grooves and fills
from Magenta Groove MIDI Dataset v1.0.0 (CC-BY 4.0).
"""
import argparse
import csv
import json
import pathlib
import statistics
import mido

GMD_ROOT = pathlib.Path(r"C:\Users\chris\.cache\interval-gpu\groove-midi\groove-v1.0.0\groove")
OUT_PATH = pathlib.Path(__file__).resolve().parent / "grooves" / "blues-shuffle-grooves.json"

# GM drum note -> Interval kit lane
NOTE_TO_LANE = {
    35: "K", 36: "K",
    38: "S", 40: "S",
    37: "X",
    42: "H", 22: "H",
    44: "P",
    46: "O", 26: "O",
    51: "R", 59: "R",
    53: "B",
    49: "C", 57: "C", 55: "C", 52: "C",
    48: "T", 50: "T",
    45: "M", 47: "M",
    41: "F", 43: "F",
}


def parse_midi_beats(mid_path: pathlib.Path, declared_bpm: float):
    mid = mido.MidiFile(str(mid_path))
    tpb = mid.ticks_per_beat or 480
    # Convert all note_on events with vel > 0 into beat units using MIDI tick timing.
    # Also inspect any set_tempo messages just in case, though GMD files encode at declared BPM.
    events_ticks = []
    tempos = []
    for tr in mid.tracks:
        tick = 0
        for msg in tr:
            tick += msg.time
            if msg.type == "set_tempo":
                tempos.append((tick, mido.tempo2bpm(msg.tempo)))
            elif msg.type == "note_on" and msg.velocity > 0:
                lane = NOTE_TO_LANE.get(msg.note)
                if lane:
                    events_ticks.append((tick, lane, msg.velocity / 127.0, msg.note))
    events_ticks.sort(key=lambda x: x[0])
    midi_bpm = tempos[0][1] if tempos else declared_bpm
    events = []
    for tick, lane, vel, raw_note in events_ticks:
        beat = tick / tpb
        events.append({
            "beat": beat,
            "lane": lane,
            "vel": round(vel, 4),
            "note": raw_note,
        })
    return events, midi_bpm


def analyze_bar(bar_events):
    """Measure swing ratio on H/O/R/B offbeats and groove fidelity inside one 4/4 bar."""
    cym = [e for e in bar_events if e["lane"] in ("H", "O", "R", "B", "P")]
    offbeats = []
    for e in cym:
        frac = e["beat"] % 1.0
        # Shuffle triplet third note lives in 0.56..0.77; straight 8th in 0.44..0.55
        if 0.40 <= frac <= 0.78:
            offbeats.append(frac)
    swing_med = statistics.median(offbeats) if len(offbeats) >= 2 else None

    kicks = [e for e in bar_events if e["lane"] == "K"]
    snares = [e for e in bar_events if e["lane"] in ("S", "X")]
    has_backbeat2 = any(abs(e["beat"] - 1.0) < 0.14 and e["vel"] >= 0.42 for e in snares)
    has_backbeat4 = any(abs(e["beat"] - 3.0) < 0.14 and e["vel"] >= 0.42 for e in snares)
    has_downbeat_k = any(e["beat"] < 0.14 or e["beat"] > 3.88 for e in kicks)

    hat_count = sum(1 for e in bar_events if e["lane"] in ("H", "O", "P"))
    ride_count = sum(1 for e in bar_events if e["lane"] in ("R", "B"))
    ghost_count = sum(1 for e in snares if e["vel"] < 0.40)
    tom_count = sum(1 for e in bar_events if e["lane"] in ("T", "M", "F"))

    return {
        "n": len(bar_events),
        "swing_med": swing_med,
        "n_offbeats": len(offbeats),
        "has_backbeat": has_backbeat2 and has_backbeat4,
        "has_downbeat_k": has_downbeat_k,
        "hat_count": hat_count,
        "ride_count": ride_count,
        "ghost_count": ghost_count,
        "tom_count": tom_count,
    }


def segment_bars(events, max_bars=None):
    if not events:
        return []
    total_beats = max(e["beat"] for e in events)
    n_bars = int(total_beats // 4.0) + 1
    if max_bars:
        n_bars = min(n_bars, max_bars)
    # Include a small pickup window (-0.06 beats) on each bar's downbeat edge without duplicating hits
    bars = [[] for _ in range(n_bars)]
    for e in events:
        # Quantize bar assignment with 0.08 beat tolerance so slightly early Beat-1 kicks stay in their bar
        bar_idx = int((e["beat"] + 0.08) // 4.0)
        if 0 <= bar_idx < n_bars:
            rel_beat = e["beat"] - bar_idx * 4.0
            bars[bar_idx].append({
                "beat": round(rel_beat, 5),
                "lane": e["lane"],
                "vel": e["vel"],
            })
    return bars


def scan():
    with open(GMD_ROOT / "info.csv", newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    print("=== CANDIDATE 4/4 BLUES / SHUFFLE / SWING / SOUL TRACKS ===")
    matches = []
    for r in rows:
        if r["time_signature"] != "4-4":
            continue
        st = r["style"].lower()
        if any(k in st for k in ("blues", "shuffle", "swing", "soul", "jazz", "rock")):
            mid_p = GMD_ROOT / r["midi_filename"]
            if not mid_p.exists():
                continue
            events, midi_bpm = parse_midi_beats(mid_p, float(r["bpm"]))
            bars = segment_bars(events)
            if r["beat_type"] == "beat":
                swings = []
                backbeat_bars = 0
                hats_tot = 0
                rides_tot = 0
                ghosts_tot = 0
                for b in bars:
                    m = analyze_bar(b)
                    if m["swing_med"] is not None:
                        swings.append(m["swing_med"])
                    if m["has_backbeat"]:
                        backbeat_bars += 1
                    hats_tot += m["hat_count"]
                    rides_tot += m["ride_count"]
                    ghosts_tot += m["ghost_count"]
                med_sw = statistics.median(swings) if swings else 0.0
                if ("blues" in st or "shuffle" in st or "swing" in st) or med_sw >= 0.59:
                    matches.append((med_sw, r, len(bars), backbeat_bars, hats_tot, rides_tot, ghosts_tot))
            elif any(k in st for k in ("blues", "shuffle", "soul", "jazz", "rock")):
                swings = []
                for b in bars:
                    m = analyze_bar(b)
                    if m["swing_med"] is not None:
                        swings.append(m["swing_med"])
                med_sw = statistics.median(swings) if swings else 0.0
                if any(k in st for k in ("blues", "shuffle", "soul")) or med_sw >= 0.59:
                    matches.append((med_sw, r, len(bars), 0, 0, 0, 0))

    matches.sort(key=lambda x: (-x[0], x[1]["style"]))
    for med_sw, r, nb, bb, hc, rc, gc in matches[:80]:
        print(
            f"sw={med_sw:.3f} | {r['beat_type']:4s} | {r['style']:24s} | "
            f"bpm={r['bpm']:>3s} | bars={nb:3d} | bb={bb:3d} | H={hc:4d} R={rc:4d} G={gc:3d} | {r['midi_filename']}"
        )


def inspect_shuffles():
    with open(GMD_ROOT / "info.csv", newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    print("=== ALL 4/4 BLUES & SHUFFLE TRACKS ===")
    for r in rows:
        st = r["style"].lower()
        if r["time_signature"] != "4-4":
            continue
        if not any(k in st for k in ("blues", "shuffle")):
            continue
        mid_p = GMD_ROOT / r["midi_filename"]
        if not mid_p.exists():
            continue
        ev, _ = parse_midi_beats(mid_p, float(r["bpm"]))
        bars = segment_bars(ev)
        ms = [analyze_bar(b) for b in bars]
        bb = sum(1 for m in ms if m["has_backbeat"])
        sws = [m["swing_med"] for m in ms if m["swing_med"] is not None]
        sw = statistics.median(sws) if sws else 0.0
        hats = sum(m["hat_count"] for m in ms)
        rides = sum(m["ride_count"] for m in ms)
        ghosts = sum(m["ghost_count"] for m in ms)
        print(
            f"{r['beat_type']:4s} | {r['style']:20s} | bpm={r['bpm']:>3s} | "
            f"bars={len(bars):3d} | bb={bb:2d} | sw={sw:.3f} | H={hats:3d} R={rides:3d} G={ghosts:3d} | {r['midi_filename']}"
        )

    print("\n=== TOP SHUFFLE BAR INSPECTIONS ===")
    inspect_files = [
        "drummer5/session1/17_blues-shuffle_72_beat_4-4.mid",
        "drummer1/session1/51_rock-shuffle_125_beat_4-4.mid",
        "drummer8/session1/20_rock-shuffle_112_beat_4-4.mid",
        "drummer8/session1/21_rock-shuffle_112_beat_4-4.mid",
        "drummer8/session2/22_rock_96_beat_4-4.mid",
        "drummer8/session2/23_rock_96_beat_4-4.mid",
        "drummer4/session1/8_blues-shuffle_112_beat_4-4.mid",
        "drummer1/session1/239_funk-purdieshuffle_130_beat_4-4.mid",
    ]
    for fn in inspect_files:
        p = GMD_ROOT / fn
        if not p.exists():
            continue
        ev, bpm = parse_midi_beats(p, 100)
        bars = segment_bars(ev)
        print(f"\n-- {fn} (bars={len(bars)}) --")
        for idx, b in enumerate(bars[:36]):
            m = analyze_bar(b)
            sw_s = f"{m['swing_med']:.3f}" if m["swing_med"] else " None"
            lanes = {}
            for e in b:
                lanes[e["lane"]] = lanes.get(e["lane"], 0) + 1
            if m["has_backbeat"] or m["tom_count"] >= 2 or idx < 8:
                print(
                    f"  bar {idx:2d}: n={m['n']:2d} sw={sw_s} bb={int(m['has_backbeat'])} "
                    f"dk={int(m['has_downbeat_k'])} G={m['ghost_count']} TMF={m['tom_count']} lanes={lanes}"
                )


def load_selected_bars(rel_path, bpm_decl, bar_indices, normalize_kick=False):
    mid_p = GMD_ROOT / rel_path
    ev, _ = parse_midi_beats(mid_p, bpm_decl)
    bars = segment_bars(ev)
    out = []
    for bi in bar_indices:
        if bi >= len(bars):
            raise RuntimeError(f"Missing bar {bi} in {rel_path}")
        b = [dict(e) for e in bars[bi]]
        # Clamp earliest edge gently so bar 0 doesn't start deeply negative
        for e in b:
            e["beat"] = round(max(-0.04, min(3.96, e["beat"])), 5)
            if normalize_kick and e["lane"] == "K":
                e["vel"] = round(min(0.88, max(0.35, e["vel"] * 1.45)), 4)
        m = analyze_bar(b)
        out.append({
            "source": rel_path,
            "barIndex": bi,
            "sourceBpm": bpm_decl,
            "swingMed": round(m["swing_med"], 4) if m["swing_med"] is not None else None,
            "hasBackbeat": m["has_backbeat"],
            "events": b,
        })
    return out


def build_corpus():
    """Select verified swung human hat grooves, ride grooves, and fills."""
    hats_bars = load_selected_bars(
        "drummer8/session2/22_rock_96_beat_4-4.mid",
        96,
        [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 24, 26, 28, 29, 30, 32, 33, 34],
    )
    ride_bars = load_selected_bars(
        "drummer8/session2/22_rock_96_beat_4-4.mid",
        96,
        [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
    )
    ghost_hats = load_selected_bars(
        "drummer5/session1/17_blues-shuffle_72_beat_4-4.mid",
        72,
        [1, 2, 3, 4, 6, 17, 21, 25],
        normalize_kick=True,
    )
    fills_a = load_selected_bars(
        "drummer8/session2/23_rock_96_beat_4-4.mid",
        96,
        [7, 19, 23, 27],
    )
    fills_b = load_selected_bars(
        "drummer8/session1/21_rock-shuffle_112_beat_4-4.mid",
        112,
        [11, 15],
    )

    for b in hats_bars:
        if b["swingMed"] is None or b["swingMed"] < 0.60:
            raise AssertionError(f"Hat bar failed swing gate: {b['source']}#{b['barIndex']} sw={b['swingMed']}")
        if not b["hasBackbeat"]:
            raise AssertionError(f"Hat bar missing backbeat: {b['source']}#{b['barIndex']}")
    for b in ride_bars:
        if b["swingMed"] is None or b["swingMed"] < 0.60:
            raise AssertionError(f"Ride bar failed swing gate: {b['source']}#{b['barIndex']} sw={b['swingMed']}")
        if not b["hasBackbeat"]:
            raise AssertionError(f"Ride bar missing backbeat: {b['source']}#{b['barIndex']}")

    hats_sw = statistics.median(b["swingMed"] for b in hats_bars)
    ride_sw = statistics.median(b["swingMed"] for b in ride_bars)
    ghost_sw = statistics.median(b["swingMed"] for b in ghost_hats)

    # Also derive half-bar fills (groove beats 0..2 + fill beats 2..4) for lighter transitions like Intro bar 4
    fills = []
    for fbar in fills_a + fills_b:
        base_bar = hats_bars[len(fills) % 4]
        half_events = [e for e in base_bar["events"] if e["beat"] < 1.95] + [
            e for e in fbar["events"] if e["beat"] >= 1.95
        ]
        fills.append({
            "kind": "full_bar",
            "id": f"fill_full_{fbar['source'].split('/')[-1].split('_')[0]}_b{fbar['barIndex']}",
            **fbar,
        })
        fills.append({
            "kind": "half_bar",
            "id": f"fill_half_{fbar['source'].split('/')[-1].split('_')[0]}_b{fbar['barIndex']}",
            "source": fbar["source"],
            "barIndex": fbar["barIndex"],
            "sourceBpm": fbar["sourceBpm"],
            "swingMed": base_bar["swingMed"],
            "hasBackbeat": True,
            "events": half_events,
        })

    corpus = {
        "format": "interval-session-grooves",
        "version": 1,
        "genre": "blues-shuffle",
        "attribution": "Magenta Groove MIDI Dataset v1.0.0 (Google LLC, CC-BY 4.0) - https://magenta.tensorflow.org/datasets/groove",
        "sha256": "651cbc524ffb891be1a3e46d89dc82a1cecb09a57c748c7b45b844c4841dcc1e",
        "stats": {
            "hatsBars": len(hats_bars),
            "hatsMedianSwing": round(hats_sw, 4),
            "rideBars": len(ride_bars),
            "rideMedianSwing": round(ride_sw, 4),
            "ghostHatsBars": len(ghost_hats),
            "ghostHatsMedianSwing": round(ghost_sw, 4),
            "fills": len(fills),
        },
        "banks": {
            "hats": hats_bars,
            "ride": ride_bars,
            "hats_ghost": ghost_hats,
            "fills": fills,
        },
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(corpus, indent=2), encoding="utf-8")

    print("=== EXPORTED BLUES SHUFFLE GROOVE CORPUS ===")
    print("File:", OUT_PATH)
    print("Stats:", json.dumps(corpus["stats"], indent=2))
    for bank_name, items in corpus["banks"].items():
        lanes = {}
        tot = 0
        for b in items:
            for e in b["events"]:
                lanes[e["lane"]] = lanes.get(e["lane"], 0) + 1
                tot += 1
        print(f"  Bank {bank_name:10s}: {len(items):2d} bars | {tot:4d} hits | lanes={lanes}")


def inspect_detail():
    picks = [
        ("drummer8/session2/22_rock_96_beat_4-4.mid", [0, 1, 2, 4, 8, 12, 13, 14, 15, 16, 17, 24, 25]),
        ("drummer8/session2/23_rock_96_beat_4-4.mid", [7, 19, 23, 27]),
        ("drummer8/session1/21_rock-shuffle_112_beat_4-4.mid", [3, 4, 5, 6, 7, 13, 14, 15, 21, 22, 23]),
        ("drummer5/session1/17_blues-shuffle_72_beat_4-4.mid", [0, 1, 2, 3, 4, 32, 33, 35]),
    ]
    for fn, bar_nums in picks:
        ev, _ = parse_midi_beats(GMD_ROOT / fn, 96)
        bars = segment_bars(ev)
        print(f"\n=== {fn} ===")
        for bi in bar_nums:
            if bi >= len(bars):
                continue
            b = bars[bi]
            m = analyze_bar(b)
            print(f"Bar {bi} (sw={m['swing_med']}):")
            print("  " + " ".join(f"{e['lane']}@{e['beat']:.3f}({e['vel']:.2f})" for e in b))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--scan", action="store_true")
    ap.add_argument("--inspect", action="store_true")
    ap.add_argument("--detail", action="store_true")
    args = ap.parse_args()
    if args.scan:
        scan()
    elif args.inspect:
        inspect_shuffles()
    elif args.detail:
        inspect_detail()
    else:
        build_corpus()
