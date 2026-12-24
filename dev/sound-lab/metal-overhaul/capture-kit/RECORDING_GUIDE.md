# DIY MiniFuse + REAPER Metal DI Capture Guide ($0 Core)

Record a cohesive, 100%-owned metal guitar DI bank on your Arturia MiniFuse 1 and REAPER in one sitting—no commercial samples or outreach needed.

---

## 1. Hardware & Interface Checklist
1. **Guitar:** Bridge humbucker selected, **volume & tone pots at 10**. Fresh strings make the single biggest difference in palm-mute clarity.
2. **MiniFuse 1:**
   - Plug directly into Input 1 (front jack).
   - **Inst ON**, **Direct Monitor OFF** (so you hear zero dry bleed), **48 kHz / 24-bit** in ASIO settings.
   - Set Input 1 gain while chugging your hardest open chord so peaks land around **−10 to −6 dBFS** (never clip!). Leave the gain knob fixed for the entire session.
3. **Noise discipline:** Sit slightly angled away from your PC/monitor to minimize single-coil/EMI hum, and mute unused strings lightly with your fretting hand between takes.

---

## 2. Generate & Open the REAPER Session
Run from the checkout root:

```powershell
node dev/sound-lab/metal-overhaul/capture-kit/generate-reaper-session.mjs
```

This creates three ready-to-record projects under `dev/sound-lab/out/metal-overhaul/capture-kit/`:
- **`capture-pilot-15min.rpp`** — Fast 15-minute pilot covering low E2 & B1 strings (open down/up, half-mute, tight mute, dead chokes). **Start here!**
- **`capture-session-e2.rpp`** — Full standard 6-string neck (E2–E4, every 2 semitones, `$0`).
- **`capture-session-b1.rpp`** — Extended Drop B1 / A1 range (using a `$12` heavy baritone string pack on a 6-string, or your 7/8-string).

### Inside REAPER:
1. Open `capture-pilot-15min.rpp`. Track 1 (`Guitar DI`) is armed in mono; Track 2 plays the locked cue clicks.
2. *(Optional monitoring while recording)* Put one of your local Neural DSP plugins on Track 1's **Input FX? NO—put it on normal Track FX** (not Input FX!) so you hear high-gain metal tone in your headphones while REAPER still records **100% clean dry DI** to disk.
3. Press **Record** (`Ctrl+R`) and follow the 4-beat count-in markers:
   - **Open:** Let ring cleanly for the full window.
   - **Half-mute:** Light heel pressure near the bridge—throaty thrash chunk with low-end bloom.
   - **Tight mute:** Firm palm mute—crisp, percussive djent/metalcore stop.
   - **Choke / dead rake:** Left hand lightly touching strings across frets 1–3, sharp percussive pick strike.
4. Export/Glue Track 1 to a single mono 48 kHz 24-bit WAV (e.g., `dev/sound-lab/out/metal-overhaul/capture-kit/pilot-di.wav`).

---

## 3. Slice, QA, & Audition Automatically in Interval
Run:

```powershell
node dev/sound-lab/metal-overhaul/capture-kit/slice-di-pack.mjs `
  --wav dev/sound-lab/out/metal-overhaul/capture-kit/pilot-di.wav `
  --manifest dev/sound-lab/out/metal-overhaul/capture-kit/capture-pilot-15min-manifest.json
```

This trims every strike to `< 0.5 ms` onset alignment, checks clipping & noise floor, polarity-aligns round robins, calibrates tuning in cents, writes `dev/sound-lab/metal-overhaul/di/metal-di.json` (plus `.opus` if `FFMPEG` is set), and **automatically activates your new DIY DI bank** the next time you run:

```powershell
node dev/sound-lab/metal-overhaul/render-benchmark.mjs
```
