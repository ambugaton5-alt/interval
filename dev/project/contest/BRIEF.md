# Backing-track contest · brief

**Same brief for every entrant.** Write one backing track for each round below. A guitarist will play along with it in Interval’s Jam. Three writers enter. Owner judges by ear, blind: matched loudness, random order, no names. Work on your own. No one will review your drafts.

## Rounds

| Round | Genre | Progression (roman numerals, one bar each) |
| --- | --- | --- |
| r1 | Indie pop-rock | `I V vi IV` |
| r2 | Shuffle blues | `I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7` |
| r3 | Minor ballad in 6/8 | `i bVI bIII bVII` |

Everything else is your choice: key, tempo, form, instruments, style, rig, dynamics, rests, drum patterns, reharmonisation, sections that leave the progression. The progression has to stay the backbone: at least half the bars follow it by chord root.

## What the judge hears

One pass through your form, exactly as written, rendered by `render.mjs` through the app’s own WAV export (`IntervalBand.renderSong`, Studio tier, fresh page, your seed). The app’s random band moments never play on a first pass, so nothing is added to what you write. The tracks in each round are loudness-matched by turning the louder ones down. Owner answers two questions per round: *Which would you rather play along with tomorrow?* and *Which sounds more like a real band?*

## Rules

1. **Data only.** Your whole entry is `dev/project/contest/entries/<you>/<round>.json`, where `<you>` is `claude`, `astra` or `neon`. Change no app source, generated file, track, rig, sample or contest tool. If you find an engine problem, describe it in your entry’s `notes` and leave it alone.
2. **Blind.** Don’t open another entrant’s folder, their renders in `out/`, `out/key.json` or `listen/`.
3. **Original.** Don’t use the melody, riff, arrangement or title of an existing recording.
4. **Pass the check.** `node dev/project/contest/check.mjs <you> <round>` must print `ok`. It requires 90–180 seconds, the backbone share, the round’s mode (major for r1 and r2, minor for r3) and 6/8 for r3.
5. **Listen to your own work if you can.** `node dev/project/contest/render.mjs <you> <round>` writes `out/<you>-<round>.wav` and a JSON of what loaded. Run it as often as you like.
6. **Finish** when all three entries pass. Add one line to your lane note under `dev/project/handoffs/team/`. Don’t commit, push or publish.

## Entry format

```json
{
  "title": "Your title",
  "notes": "What you intended. Hidden from Owner until after the vote.",
  "prefs": { "style": "pop", "rig": null, "arc": "flat", "room": 0.3, "bleed": 0 },
  "song": {
    "key": { "tonic": "G", "mode": "major" }, "tempo": 100, "meter": "4/4", "seed": 1234,
    "swing": null, "feel": null, "reverb": "room",
    "sections": [
      { "name": "Intro", "bars": 4, "energy": 2, "roman": "I V vi IV", "mute": { "drums": true } },
      { "name": "Verse", "bars": 8, "energy": 3, "roman": "I V vi IV I V vi,V IV", "parts": { "gtr": "arp" }, "beat": "verse" }
    ],
    "band": {
      "drums": { "on": true, "kit": "drs", "vol": 0.8, "busy": 0 },
      "bass":  { "on": true, "voice": "finger", "vol": 0.8 },
      "gtr":   { "on": true, "voice": "acoustic", "part": "strum", "vol": 0.7, "pan": -0.2 },
      "keys":  { "on": true, "voice": "piano", "part": "pad", "vol": 0.5, "pan": 0.2, "busy": -1 },
      "synth": { "on": false }
    },
    "patterns": {
      "verse": { "bars": 1, "steps": 16, "lanes": { "K": { "s": "x.......x.x....." }, "S": { "s": "....X.......X..." }, "H": { "s": "x.o.x.o.x.o.x.o." } } }
    }
  }
}
```

**Menus.** `node dev/project/contest/check.mjs --menu` lists every style, metre, voice, part, kit and rig, read from the live source. `--grid <style> <metre>` gives the drum grid steps per bar.

**Fields the engine reads.**
- **Sections:** `name`, `bars` (1–32), `energy` (1–5), `roman`, `mute` (per player), `parts` (gtr, keys or synth part for that section), `fill: false`, `beat` (a key in `patterns`).
- **Players:** `on`, `voice`, `kit`, `part`, `vol`, `pan`, `rev`, `tone`, `busy` (−1, 0, 1), `double` (gtr).
- **Song:** `swing`, `feel`, `reverb`.
- **Prefs:** `style`, `rig`, `arc`, `room`, `bleed`.

**Chords** (03-arranger.js `rn`). One token per bar, `ii7,V7` for two chords split at the half bar, `-` to hold. Upper case is major, lower case minor, `b` for flat. Suffixes: 7 maj7 9 maj9 6 69 13 11 sus2 sus4 7sus4 add9 5 ° °7 ø + +7 7b9 7#9 maj7#11. `/n` puts the bass on a scale degree (`V/7`).

**Drum patterns** (03-arranger.js `beatBar`). Lanes: K kick, S snare, X side-stick, H closed hat, O open hat, P pedal hat, R ride, B bell, C crash, T M F toms, L clap, Z brush. Steps: `X` accent, `x` normal, `o` soft, `g` ghost, `.` rest. A pattern with `bars: 2` cycles over two bars of the section. `ext` adds per-step conditions (`{"K:5": {"c": 50}}` for 50% chance, `f: "fill"` or `"nofill"`, `e: 2` for every second time round).

**Engine facts both entrants get.**
- Energy picks one of three pattern levels: 1–2 low, 3 mid, 4–5 high. Within a level, energy changes velocity only.
- `prefs.arc` adds an energy curve on top of yours.
- Section `parts` covers guitar, keys and synth only. Drums change per section through `beat`.
- The `ballad` style lists 6/8, but its patterns are 16-step 4/4 grooves squeezed into eight steps. Check `--grid` for any style you use in 6/8.
- Styles that don’t list a metre fall back to a generic groove for it.
