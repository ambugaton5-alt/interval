/* Interval Library demonstrations ("labs").
   One small family of canonical demos, configured declaratively from reading JSON:
     kind "neck"  — any pitch idea on the shared fretboard (UDF renderer), with an optional
                    sound bed (drone or chord), stable A/B comparison, voice-movement arrows,
                    held notes, tap-to-hear, play-through and synchronised highlighting.
     kind "pulse" — rhythm grids on the shared transport: groupings, accents, layers.
   Legacy reading blocks show their explanation immediately.
   Uses only the app's own systems: UDF renderer (tt), theory engine (fe, pt, F, hs),
   audio engine (api.audio.playScore / startTransport / audition), context carry (api.carry).
   Loaded as a classic script before the app module; the module hands in its helpers on first use. */
window.IVLAB = function (h) {
  "use strict";
  // IVHost v1: plain names first (dev/HOST.md), the bundle's minified names as a fallback
  const { el: l = h.l, setChildren: be = h.be, button: W = h.W, segmented: Ne = h.Ne, icon: Be = h.Be, neck: tt = h.tt, scale: fe = h.fe, parseNote: pt = h.pt, spell: F = h.F, midiOf: hs = h.hs } = h;
  const STD = [40, 45, 50, 55, 59, 64];
  const memo = new Map(); // lab id -> { i, v, labels } survives re-renders in a session
  let active = null; // the lab currently making sound

  const CSS = `
.iv-lab{position:relative}
.iv-lab .iv-fig-head{align-items:flex-end}
.iv-lab-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:10px 0 8px}
.iv-lab-bar.is-sub{margin:0 0 10px;padding-top:8px;border-top:1px solid var(--c-line,var(--iv-rule))}
.iv-lab-ctrl{display:inline-flex;align-items:center;gap:6px}
.iv-lab-ctrl-l{font-family:var(--iv-sans);font-size:var(--iv-t-xs,11px);font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3))}
.iv-lab-tabs{overflow-x:auto;scrollbar-width:none;max-width:100%;padding:2px 1px}
.iv-lab-tabs::-webkit-scrollbar{display:none}
.iv-lab-tabs .iv-seg{flex-wrap:nowrap}
.iv-lab-tabs .iv-seg button{white-space:nowrap}
.iv-lab-spacer{flex:1 1 auto}
.iv-lab-reference{margin:10px 0;padding:12px 14px;border:1px solid var(--c-line,var(--iv-rule));border-left:3px solid var(--fw-live,var(--iv-a));border-radius:10px;background:var(--c-surface,var(--iv-surface))}
.iv-lab-listen{margin:10px 0 0;font-family:var(--iv-read,var(--iv-sans));font-size:var(--iv-t-k,14.5px);line-height:1.5;color:var(--c-ink-2,var(--iv-ink-2))}
.iv-lab-listen b{font-family:var(--iv-sans);font-size:var(--iv-t-xs,11px);font-weight:650;letter-spacing:.09em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3));margin-right:8px}
.iv-lab-metric{display:inline-flex;align-items:baseline;gap:6px;font-family:var(--iv-sans);font-size:var(--iv-t-s,13px);color:var(--c-ink-3,var(--iv-ink-3));font-variant-numeric:tabular-nums}
.iv-lab-metric strong{font-size:var(--iv-t-m,15px);color:var(--c-ink,var(--iv-ink))}
.iv-lab-legend{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin:8px 0 0;font-family:var(--iv-sans);font-size:var(--iv-t-xs,12px);color:var(--c-ink-3,var(--iv-ink-3))}
.iv-lab-legend > span{display:inline-flex;align-items:center;gap:6px}
.iv-lab-legend i{display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--udf-marker,var(--c-ink,var(--iv-ink)))}
.iv-lab-legend i.is-a{background:var(--udf-b,#2d5c8f)}
.iv-lab-legend i.is-ghost{background:none;border:1.3px solid var(--c-ink-3,var(--iv-ink-3))}
.iv-lab-legend i.is-tonic{border-radius:3px;background:var(--udf-tonic,#c0392b)}
.iv-lab-fallback{margin:8px 0;padding:12px 14px;border:1px dashed var(--c-line,var(--iv-line));border-radius:10px;font-size:var(--iv-t-k,14px);color:var(--c-ink-2,var(--iv-ink-2))}
.iv-pulse{display:grid;gap:10px;padding:16px 4px 6px;overflow-x:auto}
.iv-pulse-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(30px,1fr);gap:4px;align-items:end}
.iv-pulse-name{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--iv-ink-3);margin-bottom:2px}
.iv-pulse-cell{position:relative;height:44px;border-radius:8px;background:var(--iv-sunken);border:1px solid var(--iv-rule);transition:background-color .08s}
.iv-pulse-cell.is-start{margin-left:8px}
.iv-pulse-cell.is-start:first-child{margin-left:0}
.iv-pulse-cell.is-hit{background:color-mix(in srgb,var(--iv-ink) 22%,var(--iv-sunken))}
.iv-pulse-cell.is-accent{background:var(--iv-ink);border-color:var(--iv-ink);height:52px}
.iv-pulse-cell.is-b.is-hit{background:color-mix(in srgb,var(--udf-b,#2d5c8f) 55%,var(--iv-sunken))}
.iv-pulse-cell.is-b.is-accent{background:var(--udf-b,#2d5c8f);border-color:var(--udf-b,#2d5c8f)}
.iv-pulse-cell.is-now{outline:3px solid var(--udf-a,#c79422);outline-offset:1px}
.iv-pulse-count{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(30px,1fr);gap:4px;font:600 13px/1 var(--iv-mono,ui-monospace,monospace);color:var(--iv-ink-2);text-align:center}
.iv-pulse-count span.is-start{margin-left:8px;color:var(--iv-ink)}
.iv-pulse-count span.is-start:first-child{margin-left:0}
.iv-pulse.is-dense .iv-pulse-row,.iv-pulse.is-dense .iv-pulse-count{grid-auto-columns:minmax(17px,1fr);gap:3px}
.iv-pulse.is-dense .iv-pulse-cell{border-radius:5px}
.iv-pulse.is-dense .iv-pulse-cell:nth-child(4n+1),.iv-pulse.is-dense .iv-pulse-count span:nth-child(4n+1){margin-left:4px}
.iv-pulse.is-dense .iv-pulse-cell:first-child,.iv-pulse.is-dense .iv-pulse-count span:first-child{margin-left:0}
.iv-pulse.is-dense .iv-pulse-count{font-size:var(--iv-t-xs,11px)}
.iv-lab-tempo{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--iv-ink-3);min-width:220px;flex:0 1 300px}
.iv-lab-tempo input{flex:1}
.iv-lab-refs{display:flex;flex-wrap:wrap;gap:6px 10px;margin:8px 0 4px}
.iv-lab-ref{display:inline-flex;align-items:baseline;gap:6px;padding:4px 10px;border-radius:999px;background:var(--iv-sunken);border:1px solid var(--iv-rule);font-family:var(--iv-sans);font-size:var(--iv-t-s,.82rem);color:var(--iv-ink-2)}
.iv-lab-ref span{font-size:var(--iv-t-xs,.72rem);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--iv-ink-3)}
.iv-lab-ref strong{font-weight:650;color:var(--iv-ink)}
.iv-check>div p{margin:0}
.iv-fold-scrub{display:inline-flex;align-items:center;gap:8px;font-family:var(--iv-sans);font-size:var(--iv-t-s,13px);color:var(--c-ink-2,var(--iv-ink-2));flex:0 1 240px;min-width:180px}
.iv-fold-scrub input{flex:1}
.iv-fold-credit{margin:10px 0 0;font-family:var(--iv-sans);font-size:var(--iv-t-xs,12px);line-height:1.45;color:var(--c-ink-3,var(--iv-ink-3))}
.iv-fold-credit details{margin-top:4px}
.iv-fold-credit summary{cursor:pointer;color:var(--iv-b);font-weight:600}
.iv-fold-credit p{margin:6px 0 0;font-family:var(--iv-read,var(--iv-sans));font-size:var(--iv-t-s,13.5px);color:var(--c-ink-2,var(--iv-ink-2))}
@media (prefers-reduced-motion: reduce) {.iv-pulse-cell{transition:none}}
`;
  function injectCss() {
    if (document.getElementById("iv-lab-css")) return;
    const s = document.createElement("style");
    s.id = "iv-lab-css";
    s.textContent = '@layer components{' + CSS + '}';
    document.head.appendChild(s);
  }

  /* ---------- music helpers (thin wrappers over the canonical engine) ---------- */
  const sp = (n) => pt(n).sp;
  const midiOf = (name) => {
    const p = pt(name);
    return hs(p.sp, p.octave);
  };
  const pc = (m) => ((m % 12) + 12) % 12;
  const pretty = (s) => String(s).replace(/b/g, "♭").replace(/#/g, "♯");
  const oct = (m) => Math.floor(m / 12) - 1;
  const CHORDISH = { "2": "9", "♭2": "♭9", "♯2": "♯9", "4": "11", "♯4": "♯11" };

  const NATURAL = [0, 2, 4, 5, 7, 9, 11];
  /* "spell": ["♯5"] on a state (or on the lab, for every state) names a note the frame would spell another way.
     Out of the scale, the engine reads eight semitones above the root as ♭6 on the sixth's letter. An augmented
     chord's raised fifth is ♯5 on the fifth's letter (A+ is A C♯ E♯), and so is the D♯ of a B chord in G.
     Each entry is a major-scale degree with its accidentals: "♯5", "♭5", "♯4". It wins over the frame for that pitch. */
  function spellOverrides(cfg, st, tonic) {
    const list = [].concat(st.spell || cfg.spell || []);
    if (!list.length) return null;
    const out = new Map(), home = NATURAL[tonic.letter] + tonic.acc;
    for (const raw of list) {
      const m = /^([♯♭]{0,2})([1-7])$/.exec(pretty(String(raw).trim()));
      if (!m) continue;
      const idx = +m[2] - 1, shift = [...m[1]].reduce((a, c) => a + (c === "♯" ? 1 : -1), 0);
      const letter = (tonic.letter + idx) % 7, p = pc(home + NATURAL[idx] + shift);
      const acc = pc(p - NATURAL[letter] + 6) - 6;
      if (Math.abs(acc) <= 2) out.set(p, { sp: { letter, acc }, degree: m[1] + m[2] });
    }
    return out.size ? out : null;
  }
  function frameOf(cfg, st) {
    const root = st.root || st.tonic || cfg.tonic || "C";
    const scale = st.frameScale || (st.root ? "major" : st.scale || cfg.scale || "major");
    // "degrees": "plain" keeps 2 and 4 as written, for sus chords, where 9 and 11 would name a different thing.
    return { key: fe(sp(root), scale), chord: !!st.root, plain: (st.degrees || cfg.degrees) === "plain", rootPc: pc(midiOf(sp2name(root) + "4")), spell: spellOverrides(cfg, st, sp(root)) };
  }
  function sp2name(n) {
    return String(n).replace(/-?\d+$/, "");
  }
  function describeNote(fr, midi) {
    const s = (fr.spell && fr.spell.get(pc(midi))) || fr.key.spell(midi);
    let d = pretty(s.degree);
    if (fr.chord && !fr.plain && CHORDISH[d]) d = CHORDISH[d];
    return { name: F(s.sp), degree: d, octave: oct(midi) };
  }

  /* ---------- E1e + Conv 10 U2: shared instrument, dual-edition ukulele & adapt-to-instrument resolution ---------- */
  const sOf = (c, n) => (Array.isArray(c) ? n - c[0] : n - c.s);
  const fOf = (c) => (Array.isArray(c) ? c[1] : c.f);
  const vOf = (c) => (Array.isArray(c) ? (typeof c[2] === "string" ? c[2] : undefined) : c && typeof c === "object" ? c.voice : undefined);
  const UKE_TUNING_IDS = ["ukuleleHighG", "ukuleleLowG", "ukuleleBaritone", "ukuleleD"];
  const UKE_SHORT = { ukuleleHighG: "high", ukuleleLowG: "low", ukuleleBaritone: "baritone", ukuleleD: "d" };
  const PC_SHARP = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  function transposeRootStr(name, semi) {
    if (!name || !semi) return name;
    const m = String(name).match(/^([A-Ga-g])([#b♯♭]?)(.*)$/);
    if (!m) return name;
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
    const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
    return PC_SHARP[((base + acc + semi) % 12 + 12) % 12] + m[3];
  }
  function isDualUkuleleLab(cfg, reading) {
    if (cfg.dualEdition === true) return true;
    if (cfg.dualEdition === false) return false;
    if (cfg.instrument === "ukulele" || UKE_TUNING_IDS.includes(cfg.tuning)) return true;
    if (reading && reading.instrument === "ukulele" && (!cfg.tuning || cfg.tuning === "current" || UKE_TUNING_IDS.includes(cfg.tuning))) return true;
    return false;
  }
  function activeUkeTuningId(cfg, api) {
    const ctx = api && api.context && api.context.get ? api.context.get() : null;
    if (ctx && UKE_TUNING_IDS.includes(ctx.tuning)) return ctx.tuning;
    return UKE_TUNING_IDS.includes(cfg.tuning) ? cfg.tuning : "ukuleleHighG";
  }
  function effectiveState(cfg, st, opts) {
    if (!st) return st;
    let out = st;
    if (opts && opts.dualUke && opts.ukeTunId) {
      const tunId = opts.ukeTunId, sh = UKE_SHORT[tunId];
      const by = (st.byTuning && (st.byTuning[tunId] || st.byTuning[sh])) || null;
      if (by) {
        out = { ...st, ...by, tuning: tunId };
      } else {
        out = { ...st, tuning: tunId };
        const shift = tunId === "ukuleleBaritone" && cfg.baritoneTranspose !== false ? -5 : tunId === "ukuleleD" && cfg.dTranspose !== false ? 2 : 0;
        if (shift) {
          if (out.tonic) out.tonic = transposeRootStr(out.tonic, shift);
          else if (cfg.tonic) out.tonic = transposeRootStr(cfg.tonic, shift);
          if (out.root) out.root = transposeRootStr(out.root, shift);
          else if (cfg.root) out.root = transposeRootStr(cfg.root, shift);
          if (out.chord && out.chord.root) out.chord = { ...out.chord, root: transposeRootStr(out.chord.root, shift) };
        }
      }
    } else if (opts && opts.adaptCurrent) {
      out = { ...st, tuning: "current", _adaptFrom: st.tuning !== undefined ? st.tuning : cfg.tuning };
    }
    return out;
  }
  /** Project authored contacts from their original tuning onto a different active instrument neck (E1e Adapt-to-Instrument). */
  function adaptContacts(contacts, origInst, tgtInst) {
    if (!Array.isArray(contacts) || !contacts.length) return [];
    const wanted = contacts.map((c) => {
      const s0 = sOf(c, origInst.n), f0 = fOf(c), v = vOf(c);
      const midi = s0 >= 0 && s0 < origInst.n ? origInst.tun[s0] + f0 : 60;
      return { midi, pc: pc(midi), voice: v };
    });
    const usedS = new Set();
    const out = [];
    for (const w of wanted) {
      let best = null;
      for (let s = 0; s < tgtInst.n; s++) {
        if (usedS.has(s) && tgtInst.n > 1 && out.length < tgtInst.n) continue;
        const lo = tgtInst.lowFret(s), hi = Math.min(tgtInst.frets, 12);
        for (let f = lo; f <= hi; f++) {
          const m = tgtInst.tun[s] + f;
          if (pc(m) !== w.pc) continue;
          const octDist = Math.abs(m - w.midi) / 12;
          const cost = octDist * 2.2 + f * 0.45 + (usedS.has(s) ? 12 : 0);
          if (!best || cost < best.cost) best = { s, f, cost };
        }
      }
      if (best) {
        usedS.add(best.s);
        out.push(w.voice ? [tgtInst.n - best.s, best.f, w.voice] : [tgtInst.n - best.s, best.f]);
      }
    }
    return out;
  }

  function resolveInstrument(cfg, st, api) {
    const II = typeof window !== "undefined" ? window.IntervalInstruments : null;
    const raw = st.tuning !== undefined ? st.tuning : cfg.tuning;
    let tun = STD.slice(), starts = null, capo = 0, frets = 22, bound = null;
    if (raw === "current" || (!raw && (st.bindInstrument || cfg.bindInstrument))) {
      bound = II ? II.current(api && api.context && api.context.get ? api.context.get() : undefined) : null;
      if (bound) {
        tun = bound.midi.slice();
        starts = bound.starts.slice();
        capo = bound.capo || 0;
        frets = bound.frets || 22;
      }
    } else if (typeof raw === "string" && II && II.tuning(raw)) {
      const t = II.tuning(raw);
      tun = t.midi.slice();
      starts = t.starts.slice();
      const instObj = II.instrument && II.instrument(t.instrument);
      frets = (instObj && instObj.frets) || 22;
    } else if (Array.isArray(raw) && raw.length) {
      tun = raw.map((x) => (typeof x === "number" ? x : midiOf(x)));
    }
    if (st.starts || cfg.starts) starts = (st.starts || cfg.starts).slice();
    if (!starts || starts.length !== tun.length) starts = tun.map(() => 0);
    if (st.capo != null) capo = +st.capo || 0;
    else if (cfg.capo != null) capo = +cfg.capo || 0;
    const lowFret = (s) => Math.max(capo, starts[s] || 0);
    const playable = (s, f) => s >= 0 && s < tun.length && f >= lowFret(s) && f <= frets;
    const open = tun.map((m, s) => m + (starts[s] || 0));
    return { tun, open, starts, capo, frets, n: tun.length, lowFret, playable, bound };
  }

  /* ---------- state -> fretboard model ---------- */
  function collect(cfg, st, api) {
    const inst = resolveInstrument(cfg, st, api);
    const { tun, n, starts, capo, frets, playable, open } = inst;
    const nk = st.neck || cfg.neck || { from: Math.max(0, capo), to: Math.min(frets, Math.max(12, capo + 12)) };
    const out = new Map();
    const add = (s, f, extra = {}) => {
      if (s < 0 || s >= n || f < (starts[s] || 0)) return;
      const id = `${s}:${f}`;
      out.set(id, { id, s, f, midi: tun[s] + f, ...(out.get(id) || {}), ...extra });
    };
    const strs = st._adaptFrom ? null : (st.strings || cfg.strings); // drop source string filter when adapting across instruments
    const inStr = (s) => !strs || strs.includes(n - s);
    const fill = (test, extra) => {
      for (let s = 0; s < n; s++) {
        if (!inStr(s)) continue;
        for (let f = Math.max(inst.lowFret(s), nk.from); f <= Math.min(frets, nk.to); f++) {
          if (playable(s, f) && test(tun[s] + f)) add(s, f, extra);
        }
      }
    };
    if (st.scale) {
      const key = fe(sp(st.tonic || cfg.tonic), st.scale);
      fill((m) => key.has(m), {});
    }
    if (st.bg) {
      const set = new Set(st.bg.map((x) => pc(midiOf(x + "4"))));
      fill((m) => set.has(pc(m)), { bg: true });
    }
    const origInst = st._adaptFrom ? resolveInstrument(cfg, { ...st, tuning: st._adaptFrom, _adaptFrom: null }, api) : null;
    const contacts = origInst && st.contacts ? adaptContacts(st.contacts, origInst, inst) : (st.contacts || []);
    const chordContacts = origInst && st.chord && st.chord.contacts ? adaptContacts(st.chord.contacts, origInst, inst) : ((st.chord && st.chord.contacts) || []);
    const heldC = origInst && st.held ? (adaptContacts([st.held], origInst, inst)[0] || null) : st.held;
    for (const c of contacts) add(sOf(c, n), fOf(c), { fg: true, bg: false, ...(vOf(c) ? { voice: vOf(c) } : {}) });
    for (const c of chordContacts) add(sOf(c, n), fOf(c), { chord: true, fg: true, bg: false, ...(vOf(c) ? { voice: vOf(c) } : {}) });
    if (heldC) add(sOf(heldC, n), fOf(heldC), { held: true, fg: true, bg: false, ...(vOf(heldC) ? { voice: vOf(heldC) } : {}) });
    let fitNk = nk;
    if (origInst && out.size) {
      const fs = [...out.values()].filter((x) => !x.bg).map((x) => x.f);
      if (fs.length) {
        const loF = Math.min(...fs), hiF = Math.max(...fs);
        fitNk = { from: loF <= 3 ? 0 : Math.max(0, loF - 1), to: Math.min(frets, Math.max(hiF + 1, (loF <= 3 ? 0 : loF - 1) + 5)) };
      }
    }
    return { tun, open, starts, capo, frets, n, nk: fitNk, playable, notes: out, origInst };
  }

  function buildModel(cfg, ver, i, opts, api) {
    const states = ver.states;
    const st = effectiveState(cfg, states[i], opts);
    const C = collect(cfg, st, api);
    const fr = frameOf(cfg, st);
    const labels = opts.labels;
    const cmpMode = ver.compare || cfg.compare;
    const refIdx = cmpMode === "first" ? 0 : cmpMode === "prev" ? i - 1 : -1;
    const refSt = refIdx >= 0 && refIdx !== i ? effectiveState(cfg, states[refIdx], opts) : null;
    const ref = refSt ? collect(cfg, refSt, api) : null;
    const refFr = ref ? frameOf(cfg, refSt) : null;
    const prevSt = i > 0 ? effectiveState(cfg, states[i - 1], opts) : null;
    const prev = prevSt ? collect(cfg, prevSt, api) : null;
    const notes = [], links = [], badges = [], hulls = [];
    const changed = [], missing = [];
    const fgOnly = (map) => new Map([...map].filter(([, v]) => !v.bg));
    for (const nn of C.notes.values()) {
      const d = describeNote(fr, nn.midi);
      const isTonic = !nn.bg && pc(nn.midi) === (fr.chord ? fr.rootPc : fr.key.tonicPc);
      let tone = null, emph = false, ring = null, kind = isTonic ? "tonic" : "note", dim = false;
      const shape = isTonic && fr.chord ? "diamond" : undefined;
      if (nn.bg) kind = "ghost";
      if (ref && !nn.bg) {
        const r = ref.notes.get(nn.id);
        if (!r || r.bg) { tone = "b"; emph = true; changed.push({ ...nn, ...d }); }
      }
      if ((st.emph || []).includes(d.degree) && !nn.bg) { tone = "b"; emph = true; }
      if (nn.held) { tone = "b"; emph = true; ring = "unison"; }
      if ((ver.shared === "prev" || cfg.shared === "prev") && prev && !nn.bg) {
        const p = prev.notes.get(nn.id);
        if (p && !p.bg) ring = ring || "unison";
      }
      if (st.dimOthers && !nn.held && !nn.bg) dim = true;
      const label = nn.held && st.role ? d.name : labels === "degrees" ? d.degree : labels === "blank" ? "" : d.name;
      const sub = labels === "both" ? d.degree : "";
      notes.push({
        id: nn.id, s: nn.s, f: nn.f, midi: nn.midi, kind, shape, tone, emph, ring, dim, voice: nn.voice || null,
        label: nn.bg ? (labels === "degrees" ? d.degree : d.name) : label, sub,
        title: `${d.name}${d.octave} (${d.degree}), string ${C.n - nn.s}, ${nn.f === (C.starts[nn.s] || 0) ? "open" : `fret ${nn.f}`}${nn.voice ? `, voice ${nn.voice}` : ""}`,
        sounding: opts.sounding.has(nn.id),
      });
    }
    if (ref) {
      for (const r of ref.notes.values()) {
        if (r.bg || C.notes.has(r.id) && !C.notes.get(r.id).bg) continue;
        const d = describeNote(refFr, r.midi);
        missing.push({ ...r, ...d });
        notes.push({ id: `g${r.id}`, s: r.s, f: r.f, midi: r.midi, kind: "ghost", voice: r.voice || null, label: labels === "degrees" ? d.degree : d.name, title: `${d.name} (${d.degree}) in ${states[refIdx].label}` });
        const byVoice = r.voice ? changed.find((c) => c.voice === r.voice) : null;
        const tgt = byVoice || changed.filter((c) => c.s === r.s).sort((a, b) => Math.abs(a.f - r.f) - Math.abs(b.f - r.f))[0];
        if (tgt && (byVoice || Math.abs(tgt.f - r.f) <= 2)) links.push({ id: `m${r.id}`, kind: byVoice ? "voice" : "route", a: { s: r.s, f: r.f }, b: { s: tgt.s, f: tgt.f }, arrow: true });
      }
    }
    // E1d: voice movement from the previous state (authored voice ID first; fall back to same string)
    if (st.voiceFromPrev && prev) {
      const pf = fgOnly(prev.notes), cf = fgOnly(C.notes);
      for (const p of pf.values()) {
        const same = p.voice
          ? [...cf.values()].find((c) => c.voice === p.voice)
          : [...cf.values()].find((c) => !c.voice && c.s === p.s);
        if (!same) continue;
        const dm = same.midi - p.midi;
        if (dm === 0 && same.s === p.s && same.f === p.f) { const n2 = notes.find((x) => x.id === same.id); if (n2) n2.ring = "unison"; continue; }
        notes.push({ id: `v${p.id}`, s: p.s, f: p.f, midi: p.midi, kind: "ghost", label: "" });
        links.push({ id: `vl${p.id}`, kind: "voice", a: { s: p.s, f: p.f }, b: { s: same.s, f: same.f }, arrow: true });
        const delta = dm === 0 ? "0" : `${dm > 0 ? "+" : "−"}${Math.abs(dm)}`;
        badges.push({ id: `vb${p.id}`, text: delta, between: [{ s: p.s, f: p.f }, { s: same.s, f: same.f }], faint: true });
      }
    }
    // pulls: degree -> degree arrows to the nearest resolution
    if (st.pulls) {
      // one arrow per pull: the resolution a step away, preferring the same string, then the shortest reach
      const all = notes.filter((x) => x.kind !== "ghost");
      const deg = (n2) => describeNote(fr, n2.midi).degree;
      for (const [a, b] of st.pulls) {
        let best = null;
        for (const x of all.filter((n2) => deg(n2) === a))
          for (const y of all.filter((n2) => deg(n2) === b)) {
            if (Math.abs(y.midi - x.midi) > 2) continue;
            const cost = (x.s === y.s ? 0 : 10) + Math.abs(x.f - y.f) + Math.abs(x.s - y.s) * 3;
            if (!best || cost < best.cost) best = { x, y, cost };
          }
        if (best) links.push({ id: `p${best.x.id}`, kind: "route", a: { s: best.x.s, f: best.x.f }, b: { s: best.y.s, f: best.y.f }, arrow: true });
      }
    }
    for (const g of st.ghosts || []) {
      const s = C.n - g[0];
      notes.push({ id: `x${s}:${g[1]}`, s, f: g[1], midi: C.tun[s] + g[1], kind: "ghost", label: g[2] || "", title: g[3] || "" });
    }
    for (const a of st.arrows || []) links.push({ id: `a${a[0]}${a[1]}${a[2]}${a[3]}`, kind: "route", a: { s: C.n - a[0], f: a[1] }, b: { s: C.n - a[2], f: a[3] }, arrow: true });
    for (const b of st.badges || []) badges.push({ id: `b${b.at[0]}:${b.at[1]}`, text: b.text, at: { s: C.n - b.at[0], f: b.at[1] }, after: b.after !== false, tone: b.tone || null });
    if (st.held && st.role) badges.push({ id: "role", text: st.role, at: { s: sOf(st.held, C.n), f: fOf(st.held) }, after: true });
    if (st.hull) {
      const pts = [...C.notes.values()].filter((x) => x.fg).map((x) => ({ s: x.s, f: x.f }));
      if (pts.length) hulls.push({ id: "h", points: pts, tone: "home" });
    }
    // Conv 10 U2: automatic unison ("same") & octave ("8ve") ties on 4-string ukulele labs, updating live across High-G / Low-G / Baritone / D
    if (C.n === 4 && !st.voiceFromPrev && !(st.arrows && st.arrows.length) && st.showTies !== false) {
      const fgNotes = notes.filter((x) => x.kind !== "ghost");
      const byPc = new Map();
      for (const nv of fgNotes) {
        const pcc = pc(nv.midi);
        if (!byPc.has(pcc)) byPc.set(pcc, []);
        byPc.get(pcc).push(nv);
      }
      for (const [, grp] of byPc) {
        if (grp.length < 2) continue;
        for (let gi = 0; gi < grp.length; gi++) {
          for (let gj = gi + 1; gj < grp.length; gj++) {
            const na = grp[gi], nb = grp[gj];
            if (na.s === nb.s) continue;
            const dm = Math.abs(na.midi - nb.midi);
            if (dm === 0) {
              na.ring = "unison"; nb.ring = "unison";
              links.push({ id: `uu-${na.id}-${nb.id}`, kind: "unison", a: { s: na.s, f: na.f }, b: { s: nb.s, f: nb.f } });
              badges.push({ id: `uub-${na.id}-${nb.id}`, text: "same", between: [{ s: na.s, f: na.f }, { s: nb.s, f: nb.f }], faint: true });
            } else if (dm === 12) {
              links.push({ id: `uo-${na.id}-${nb.id}`, kind: "octave", a: { s: na.s, f: na.f }, b: { s: nb.s, f: nb.f } });
              badges.push({ id: `uob-${na.id}-${nb.id}`, text: "8ve", between: [{ s: na.s, f: na.f }, { s: nb.s, f: nb.f }], faint: true });
            }
          }
        }
      }
    }
    // Conv 10 U2: Campanella cross-string sustain links connecting consecutive sequence notes on alternating strings
    if ((st.campanella || cfg.campanella) && Array.isArray(st.seq) && st.seq.length > 1) {
      let prevPt = null;
      st.seq.forEach((item, si) => {
        if (!Array.isArray(item)) return;
        const s0 = C.n - item[0], f0 = item[1];
        if (s0 < 0 || s0 >= C.n) return;
        if (prevPt && prevPt.s !== s0) {
          links.push({ id: `camp-${si}`, kind: "route", a: { s: prevPt.s, f: prevPt.f }, b: { s: s0, f: f0 }, arrow: true });
        }
        prevPt = { s: s0, f: f0 };
      });
    }
    const P = typeof window !== "undefined" && window.IntervalPitch;
    const names = C.open.map((m) => (P ? P.pcName(pc(m)) : F(fe(sp("C"), "major").spell(m).sp)));
    return {
      model: {
        label: `${cfg.title}: ${st.label}`,
        inst: { strings: C.n, tuning: C.tun, frets: Math.max(C.nk.to + 1, C.frets || 12), capo: C.capo || 0, starts: C.starts },
        neck: { from: C.nk.from, to: C.nk.to },
        orientation: "h",
        leftHanded: opts.left,
        fretNumbers: "physical",
        stringNames: names,
        notes, regions: [], links, steps: [], ribbons: [], badges, marks: [], annotations: [], hulls,
        rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${C.n - s}, ${f === (C.starts[s] || 0) ? "open" : `fret ${f}`}: ${describeNote(fr, C.tun[s] + f).name}`,
      },
      C, fr, changed, missing,
    };
  }

  /* ---------- sound ---------- */
  function bedEvents(cfg, st, beats) {
    const ev = [];
    const bed = st.bed === undefined ? cfg.bed : st.bed;
    if (!bed) return ev;
    if (bed.kind === "drone") {
      const ms = bed.notes.map(midiOf);
      for (let b = 0; b < beats; b += 2) ms.forEach((m) => ev.push({ midi: m, at: b, len: 2.4, vel: bed.vel || 0.42 }));
    }
    return ev;
  }
  function chordVoicing(cfg, st, api) {
    const C = collect(cfg, { ...st, scale: null, bg: null }, api);
    const items = [];
    const seen = new Set();
    const pushContact = (c) => {
      const s0 = sOf(c, C.n), f0 = fOf(c);
      if (s0 < 0 || s0 >= C.n || seen.has(s0)) return;
      seen.add(s0);
      items.push({ s: s0, f: f0, midi: C.tun[s0] + f0, id: `${s0}:${f0}` });
    };
    for (const c of (st.chord && st.chord.contacts) || []) pushContact(c);
    if (st.held) pushContact(st.held);
    for (const c of st.contacts || []) if (!(st.chord && st.chord.contacts)) pushContact(c);
    items.sort((a, b) => a.s - b.s);
    return {
      midis: items.map((x) => x.midi),
      strings: items.every((x) => x.s >= 0 && x.s < 6) ? items.map((x) => x.s) : null,
      ids: items.map((x) => x.id),
    };
  }
  function chordMidis(cfg, st, api) {
    return chordVoicing(cfg, st, api).midis;
  }
  function phrase(cfg, st, built, api) {
    const mode = st.play || cfg.play || "updown";
    const { C } = built;
    const noteOf = (m) => { for (const n of C.notes.values()) if (n.midi === m && !n.bg) return n; return null; };
    const idOf = (m) => { const n = noteOf(m); return n ? n.id : null; };
    const strOf = (m) => { const n = noteOf(m); return n && n.s >= 0 && n.s < 6 ? n.s : null; };
    const ev = [];
    if (mode === "updown" || mode === "up") {
      const pool = [...new Set([...C.notes.values()].filter((n) => !n.bg).map((n) => n.midi))].sort((a, b) => a - b);
      const tp = built.fr.chord ? built.fr.rootPc : built.fr.key.tonicPc;
      let lo = pool.find((m) => pc(m) === tp);
      if (lo === undefined) lo = pool[0];
      let line = pool.filter((m) => m >= lo && m <= lo + 12);
      if (line.length < 5) line = pool;
      const seq = mode === "updown" ? line.concat(line.slice(0, -1).reverse()) : line;
      seq.forEach((m, k) => ev.push({ midi: m, str: strOf(m), at: 1 + k * 0.5, len: 0.55, vel: 0.82, id: idOf(m) }));
      return { ev, beats: 1 + seq.length * 0.5 + 1 };
    }
    if (mode === "chord" || mode === "held") {
      const v = chordVoicing(cfg, st, api);
      ev.push({ midis: v.midis, strings: v.strings, at: 0, len: st.len || 3.6, vel: st.vel || 0.74, roll: st.roll, ids: v.ids });
      if (st.held) {
        const hs0 = sOf(st.held, C.n), hf0 = fOf(st.held);
        const hm = C.tun[hs0] + hf0;
        ev.push({ midi: hm, str: hs0 >= 0 && hs0 < 6 ? hs0 : null, at: 2, len: 2, vel: 0.9, id: `${hs0}:${hf0}` });
      }
      if (st.bass) ev.push({ midi: midiOf(st.bass), str: 0, at: 0, len: st.len || 3.6, vel: 0.64 });
      return { ev, beats: st.beats || 4 };
    }
    if (mode === "seq") {
      let maxEnd = 1;
      for (const item of st.seq || []) {
        if (Array.isArray(item)) {
          const [str, f, at, len, vel] = item;
          let s0 = C.n - str, f0 = f;
          if (C.origInst) {
            const ad = adaptContacts([[str, f]], C.origInst, C)[0];
            if (ad) { s0 = C.n - ad[0]; f0 = ad[1]; }
          }
          const m = C.tun[s0] + f0;
          const d = len || 0.5;
          ev.push({ midi: m, str: s0 >= 0 && s0 < 6 ? s0 : null, at, len: d, vel: vel || 0.82, id: `${s0}:${f0}` });
          maxEnd = Math.max(maxEnd, at + d);
        } else if (item && typeof item === "object") {
          const at = item.at || 0, d = item.len || 1.8, vel = item.vel || 0.74;
          if (item.chunk) {
            const refPts = Array.isArray(item.contacts) && item.contacts.length
              ? (C.origInst ? adaptContacts(item.contacts, C.origInst, C) : item.contacts).map((c) => { const s0 = sOf(c, C.n), f0 = fOf(c); return { s: s0, f: f0, midi: C.tun[s0] + f0, id: `${s0}:${f0}` }; })
              : [...C.notes.values()].filter((x) => !x.bg);
            ev.push({ chunk: true, midis: refPts.map((p) => p.midi), at, len: 0.25, vel: item.vel || 0.78, ids: refPts.map((p) => p.id) });
          } else if (Array.isArray(item.contacts) && item.contacts.length) {
            const rawC = C.origInst ? adaptContacts(item.contacts, C.origInst, C) : item.contacts;
            const pts = rawC.map((c) => {
              const s0 = sOf(c, C.n), f0 = fOf(c);
              return { s: s0, f: f0, midi: C.tun[s0] + f0, id: `${s0}:${f0}` };
            }).sort((a, b) => a.s - b.s);
            if (item.strum === "fan") {
              const mList = pts.map((p) => p.midi), sList = pts.every((p) => p.s >= 0 && p.s < 6) ? pts.map((p) => p.s) : null, idList = pts.map((p) => p.id);
              ev.push({ midis: mList, strings: sList, down: true, at, len: 0.35, vel, roll: 0.008, ids: idList });
              if (pts[0]) ev.push({ midi: pts[0].midi, str: pts[0].s, at: at + 0.18, len: 0.3, vel: vel * 0.85, id: pts[0].id });
              ev.push({ midis: mList, strings: sList, down: false, at: at + 0.36, len: Math.max(0.4, d - 0.36), vel: vel * 0.8, roll: 0.008, ids: idList });
            } else {
              ev.push({
                midis: pts.map((p) => p.midi),
                strings: pts.every((p) => p.s >= 0 && p.s < 6) ? pts.map((p) => p.s) : null,
                down: item.down !== false && item.strum !== "up",
                at, len: d, vel, roll: item.roll,
                ids: pts.map((p) => p.id),
              });
            }
          } else if (item.note) {
            ev.push({ midi: midiOf(item.note), str: item.str ?? null, at, len: d, vel });
          }
          if (item.bass) ev.push({ midi: midiOf(item.bass), str: 0, at, len: d, vel: item.bassVel || 0.62 });
          if (item.drum) ev.push({ drum: item.drum, at, vel: item.drumVel || 0.72 });
          maxEnd = Math.max(maxEnd, at + d);
        }
      }
      return { ev, beats: st.beats || (maxEnd + 0.8) };
    }
    return { ev, beats: 2 };
  }

  /* ---------- the neck lab ---------- */
  // Existing lab records keep the explanation under predict.a. Some replies
  // assume a question or direct a sequence of taps. Keep those self-contained.
  const references = {
    "ml10-dia-vs-chrom": "One step up in G major moves G–A–B–D to A–B–C–E. Moving each pitch up two semitones gives A–B–C♯–E. Only the C♯ leaves the key.",
    "one-note-many-jobs": "The same open E is the root of Em, the third of C, the fifth of Am and the major seventh of Fmaj7. Against B♭ it’s a tritone.",
    "odd-seven": "Seven even pulses can lean different ways. In 2+2+3 the long group ends the bar. In 3+2+2 it opens the bar. In 2+3+2 it sits in the middle.",
    "home-pulls": "In D major, C♯ is the seventh degree. It sits a semitone below D, which gives it a strong pull toward home.",
    "hv-third-out": "E5 leaves out the third. E, B and another E make an open sound that works in both major and minor.",
    "hv-gallop": "Both patterns use three strokes. The gallop opens with the longer note. The reverse gallop puts the two quick strokes first.",
    "hv-dark-notes": "A perfect fifth above E is B. One semitone lower, B♭ splits the octave in half. That’s the tritone.",
    "hv-halftime": "The tempo stays the same. Moving the snare from beats 2 and 4 to beat 3 gives the second version its half-time feel.",
    "hx-drums-five": "The tempo stays the same in all five grooves. The snare goes from eight hits a bar in the blast beat to one in half-time.",
    "hx-poly-squared": "The kick moves against the bar. The cymbal and snare keep the same 4/4 underneath it.",
    "hx-scales-one-string": "Phrygian lowers just one note of natural minor. Its second degree sits a semitone above home.",
    "hv-tremolo": "The melody moves at the same speed in both versions. Eight strokes on each note turn four separate notes into a continuous line.",
    "hx-twin-thirds": "A major third spans four semitones. A minor third spans three. A harmony in thirds often needs both to stay in the key.",
  };
  function reference(cfg) {
    const html = cfg.explanation || (cfg.predict?.a && (references[cfg.id] || cfg.predict.a));
    return html ? [l("div", { class: "iv-lab-reference", html })] : [];
  }

  function neckLab(cfg, api, reading) {
    if (cfg.id === "home-pulls" && cfg.predict && cfg.states) {
      cfg = { ...cfg, title: "How notes pull toward home", states: cfg.states.map(s => s.id === "tap"
        ? { ...s, label: "D major", listen: "the different amounts of tension each note creates over D." } : s) };
    }
    if (cfg.id === "creep-ch6-job" && cfg.versions) {
      cfg = { ...cfg, versions: cfg.versions.map(v => ({ ...v, states: v.states.map(s => s.id === "d-lean-ds"
        ? { ...s, label: "D rising to D♯", listen: "D rubbing against the B chord. It rises a semitone to D♯, the major third." } : s) })) };
    }
    const saved = memo.get(cfg.id) || {};
    const versions = cfg.versions || [{ id: "only", label: "", states: cfg.states, compare: cfg.compare, shared: cfg.shared }];
    let v = Math.min(saved.v || 0, versions.length - 1);
    let i = Math.min(saved.i || 0, versions[v].states.length - 1);
    let labels = saved.labels || cfg.labels || (api.context.prefs().labels === "degrees" ? "degrees" : "notes");
    let adapted = !!saved.adapted;
    let playing = null; // "phrase" | "through" | "diff" | "bed"
    const sounding = new Set();
    let board = null;
    const dualUke = isDualUkuleleLab(cfg, reading);
    const root = l("figure", { class: "iv-fig iv-lab", "data-lab": cfg.id, role: "group", "aria-label": cfg.title });
    const head = l("figcaption", { class: "iv-fig-head" });
    const bar = l("div", { class: "iv-lab-bar" });
    const stage = l("div", { class: "iv-fig-stage" });
    const text = l("div", { class: "iv-fig-text" });
    const sr = l("p", { class: "iv-sr", "aria-live": "polite" });
    root.append(head, ...reference(cfg), bar, stage, text, sr, l("p", { class: "iv-sr" }, cfg.alt || ""));
    const ver = () => versions[v];
    const labOpts = () => {
      const ctx = api.context.get();
      const II = typeof window !== "undefined" ? window.IntervalInstruments : null;
      const curInst = II ? II.current(ctx) : null;
      const canAdapt = !dualUke && cfg.adaptable !== false && typeof cfg.tuning === "string" && cfg.tuning !== "current" && !cfg.bindInstrument && !!(curInst && curInst.tuning && curInst.tuning.id !== cfg.tuning);
      return {
        labels, sounding, left: ctx.hand === "left",
        dualUke, ukeTunId: dualUke ? activeUkeTuningId(cfg, api) : null,
        canAdapt, adaptCurrent: canAdapt && adapted, curInst,
      };
    };
    const st = () => effectiveState(cfg, ver().states[i], labOpts());
    const save = () => memo.set(cfg.id, { i, v, labels, adapted });
    const built = () => buildModel(cfg, ver(), i, labOpts(), api);

    function stop() { if (active === inst) api.audio.stopAll(); }
    function setPlaying(p) { playing = p; renderBar(); }
    function go(k, quiet) {
      i = Math.max(0, Math.min(ver().states.length - 1, k));
      save();
      draw();
      if (!quiet) sr.textContent = `${st().label}.${st().listen ? ` ${cfg.listenWord || "Listen for"} ${strip(st().listen)}` : ""}`;
    }
    function strip(x) { return String(x).replace(/<[^>]+>/g, ""); }
    function flash(ids) {
      ids.filter(Boolean).forEach((id) => sounding.add(id));
      board && board.update(built().model);
      setTimeout(() => { ids.forEach((id) => sounding.delete(id)); board && board.update(built().model); }, 340);
    }
    function claim(kind) {
      api.audio.stopAll(); // stop whatever is sounding first, so its "stopped" signal can't reset this demo
      if (active && active !== inst) active.reset();
      active = inst;
      setPlaying(kind);
    }
    function playScore(ev, label, beats, kind = "phrase", forceExact = false) {
      claim(kind);
      api.audio.playScore(ev, {
        tempo: cfg.bpm || 84, owner: "Library", label: `${cfg.title} · ${label}`, place: "library", href: location.hash, exact: !!(forceExact || cfg.exact || st().exact),
        onStep: (J) => {
          if (J.si !== undefined && J.si !== i) go(J.si, true);
          const ids = J.ids || (J.id ? [J.id] : []);
          if (ids.length) flash(ids);
        },
        onDone: () => { if (active === inst) { active = null; setPlaying(null); } },
      });
    }
    function playPhrase() {
      const b = built();
      const p = phrase(cfg, st(), b, api);
      const ev = bedEvents(cfg, st(), p.beats).concat(p.ev);
      playScore(ev, st().label, p.beats);
    }
    function playThrough() {
      const states = ver().states, lo = labOpts();
      let at = 0, ev = [];
      states.forEach((sRaw, k) => {
        const s = effectiveState(cfg, sRaw, lo);
        const b = buildModel(cfg, ver(), k, { ...lo, left: false }, api);
        const p = phrase(cfg, s, b, api);
        bedEvents(cfg, s, p.beats).forEach((e) => ev.push({ ...e, at: e.at + at, si: k }));
        p.ev.forEach((e) => ev.push({ ...e, at: e.at + at, si: k }));
        ev.push({ at, si: k });
        at += cfg.barBeats || p.beats;
      });
      ev.sort((a, b) => a.at - b.at);
      playScore(ev, ver().label || "all", at, "through");
    }
    function playDiff() {
      const b = built();
      const pairs = [];
      for (const m of b.missing) {
        const c = (m.voice && b.changed.find((x) => x.voice === m.voice)) || b.changed.find((x) => x.s === m.s) || b.changed[0];
        if (c) pairs.push([m, c]);
      }
      if (!pairs.length) return;
      const [m, c] = pairs[0];
      // E1a: equal duration, velocity, and identical relative support bed so ONLY MIDI pitch varies
      const bed = st().bed === undefined ? cfg.bed : st().bed;
      const ev = [];
      if (bed && bed.kind === "drone" && bed.notes && bed.notes.length) {
        const ms = bed.notes.map(midiOf), bv = bed.vel || 0.42;
        ms.forEach((bm) => ev.push({ midi: bm, at: 0, len: 2.8, vel: bv }));
        ms.forEach((bm) => ev.push({ midi: bm, at: 3.5, len: 2.8, vel: bv }));
      }
      ev.push(
        { midi: m.midi, at: 0.5, len: 2.0, vel: 0.9, id: `g${m.id}` },
        { midi: c.midi, at: 4.0, len: 2.0, vel: 0.9, id: c.id },
      );
      ev.sort((a, b) => a.at - b.at);
      playScore(ev, `${m.name} then ${c.name}`, 6.5, "diff", true);
    }
    function holdBed() {
      const bed = st().bed === undefined ? cfg.bed : st().bed;
      if (!bed) return;
      claim("bed");
      const ms = bed.notes.map(midiOf);
      api.audio.startTransport({
        owner: "Library", label: () => `${cfg.title} · drone`, place: "library", href: location.hash,
        stepsPerBeat: 1, beatsPerBar: 2, tempo: () => cfg.bpm || 84,
        steps: (bar, step) => (step === 0 ? ms.map((m) => ({ midi: m, dur: (60 / (cfg.bpm || 84)) * 2.4, vel: bed.vel || 0.42 })) : []),
        onDone: () => { if (active === inst) { active = null; setPlaying(null); } },
      });
    }
    function renderHead() {
      const lo = labOpts();
      const ukeLabel = { ukuleleHighG: "Ukulele · High-G", ukuleleLowG: "Ukulele · Low-G", ukuleleBaritone: "Baritone ukulele", ukuleleD: "Ukulele · D tuning" };
      const kicker = lo.dualUke ? (ukeLabel[lo.ukeTunId] || "Ukulele") : (cfg.kicker || "Try it");
      const adaptBtn = lo.canAdapt
        ? W({
            k: `lab-adapt-${cfg.id}`,
            label: lo.adaptCurrent ? "Original tuning" : `Adapt to my ${(lo.curInst && lo.curInst.instrument && (lo.curInst.instrument.short || lo.curInst.instrument.name)) || "instrument"}`,
            icon: "fretboard",
            kind: "is-small is-quiet",
            pressed: lo.adaptCurrent,
            onClick: () => { stop(); adapted = !adapted; save(); draw(); },
          })
        : null;
      be(head,
        l("div", { class: "iv-fig-title" }, l("span", { class: "iv-kicker" }, kicker), l("strong", null, cfg.title)),
        l("div", { class: "iv-fig-actions" },
          adaptBtn,
          // A lab that opens with its labels hidden says so, and can be put back that way.
          Ne({ k: `lab-lab-${cfg.id}`, label: "Labels", size: "is-small", value: labels === "blank" && cfg.labels === "blank" ? "blank" : labels === "both" ? "both" : labels === "degrees" ? "degrees" : "notes",
            options: [...(cfg.labels === "blank" ? [{ value: "blank", label: "Hidden" }] : []), { value: "notes", label: "Notes" }, { value: "degrees", label: cfg.degreeWord || "Degrees" }, { value: "both", label: "Both" }],
            onChange: (x) => { labels = x; save(); draw(); } })));
    }
    function renderBar() {
      const states = ver().states;
      const b = built();
      const hasBed = !!(st().bed === undefined ? cfg.bed : st().bed);
      const canDiff = b.changed.length && b.missing.length && (hasBed || cfg.diff === true);
      const mx = ver().matrix || cfg.matrix;
      let stateControls = null;
      const mkTabs = (kid) => {
        const wrap = l("div", { class: "iv-lab-tabs" }, kid);
        const syncFade = () => wrap.classList.toggle("iv-more-r", wrap.scrollWidth - wrap.clientWidth - wrap.scrollLeft > 4);
        wrap.addEventListener("scroll", syncFade, { passive: true });
        if (typeof ResizeObserver !== "undefined") new ResizeObserver(syncFade).observe(wrap);
        else requestAnimationFrame(syncFade);
        return wrap;
      };
      if (mx && mx.a && mx.b) {
        const liveA = () => {
          const p0 = String(st().id || "").split("_")[0];
          return mx.a.options.some((o) => o.id === p0) ? p0 : mx.a.options[0].id;
        };
        const liveB = () => {
          const p1 = String(st().id || "").split("_")[1];
          return mx.b.options.some((o) => o.id === p1) ? p1 : mx.b.options[0].id;
        };
        const pickMx = (na, nb) => {
          const want = `${na}_${nb}`;
          const idx = states.findIndex((s) => s.id === want);
          if (idx >= 0) {
            go(idx);
            if (mx.autoPlay) playPhrase();
          }
        };
        stateControls = [
          l("div", { class: "iv-lab-ctrl" },
            mx.a.label ? l("span", { class: "iv-lab-ctrl-l" }, mx.a.label) : null,
            Ne({ k: `lab-mxa-${cfg.id}`, label: mx.a.label || "First choice", size: "is-small", value: liveA(),
              options: mx.a.options.map((o) => ({ value: o.id, label: o.label })),
              onChange: (na) => pickMx(na, liveB()) })),
          l("div", { class: "iv-lab-ctrl" },
            mx.b.label ? l("span", { class: "iv-lab-ctrl-l" }, mx.b.label) : null,
            Ne({ k: `lab-mxb-${cfg.id}`, label: mx.b.label || "Second choice", size: "is-small", value: liveB(),
              options: mx.b.options.map((o) => ({ value: o.id, label: o.label })),
              onChange: (nb) => pickMx(liveA(), nb) })),
        ];
      } else if (states.length > 1) {
        stateControls = [mkTabs(Ne({ k: `lab-s-${cfg.id}`, label: cfg.stateLabel || "Example", size: "is-small", value: st().id,
          options: states.map((x) => ({ value: x.id, label: x.label })),
          onChange: (x) => go(states.findIndex((y) => y.id === x)) }))];
      }
      const lo = labOpts();
      const ukeOpts = [
        { value: "ukuleleHighG", label: "High-G" },
        { value: "ukuleleLowG", label: "Low-G" },
        { value: "ukuleleBaritone", label: "Baritone" },
        ...((cfg.includeD || lo.ukeTunId === "ukuleleD") ? [{ value: "ukuleleD", label: "D" }] : []),
      ];
      const ukeSwitch = lo.dualUke
        ? mkTabs(Ne({
            k: `lab-uke-${cfg.id}`,
            label: "Ukulele tuning",
            size: "is-small",
            value: lo.ukeTunId,
            options: ukeOpts,
            onChange: (tid) => {
              stop();
              try { api.context.set({ instrument: "ukulele", tuning: tid }, { why: "from the lesson" }); } catch {}
              draw();
            },
          }))
        : null;
      be(bar,
        ukeSwitch,
        versions.length > 1 ? mkTabs(Ne({ k: `lab-v-${cfg.id}`, label: cfg.versionLabel || "Version", size: "is-small", value: ver().id,
          options: versions.map((x) => ({ value: x.id, label: x.label })),
          onChange: (x) => { stop(); v = versions.findIndex((y) => y.id === x); i = 0; save(); draw(); } })) : null,
        ...(stateControls || []),
        l("span", { class: "iv-lab-spacer" }),
        cfg.metric ? metricEl() : null,
        W({ k: `lab-play-${cfg.id}`, label: playing === "phrase" ? "Stop" : (st().playLabel || cfg.playLabel || "Play"), icon: playing === "phrase" ? "stop" : "play", kind: "is-ink is-small",
          onClick: () => (playing === "phrase" ? stop() : playPhrase()) }),
        cfg.through ? W({ k: `lab-thru-${cfg.id}`, label: playing === "through" ? "Stop" : cfg.throughLabel || "Play through", icon: playing === "through" ? "stop" : "play", kind: "is-small",
          onClick: () => (playing === "through" ? stop() : playThrough()) }) : null,
        canDiff ? W({ k: `lab-diff-${cfg.id}`, label: playing === "diff" ? "Stop" : `Hear ${b.missing[0].name} → ${b.changed.find((c) => c.s === b.missing[0].s)?.name || b.changed[0].name}`, icon: playing === "diff" ? "stop" : "play", kind: "is-small",
          onClick: () => (playing === "diff" ? stop() : playDiff()) }) : null,
        hasBed && cfg.hold !== false ? W({ k: `lab-bed-${cfg.id}`, label: playing === "bed" ? "Stop drone" : "Drone", icon: playing === "bed" ? "stop" : "play", kind: "is-small is-quiet",
          title: "Hold the drone, then tap notes on the neck", onClick: () => (playing === "bed" ? stop() : holdBed()) }) : null);
    }
    function metricEl() {
      const states = ver().states, lo = labOpts();
      let travel = 0;
      for (let k = 1; k < states.length; k++) {
        const a = collect(cfg, effectiveState(cfg, states[k - 1], lo), api).notes, b = collect(cfg, effectiveState(cfg, states[k], lo), api).notes;
        for (const p of a.values()) {
          if (p.bg) continue;
          const q = (p.voice && [...b.values()].find((x) => !x.bg && x.voice === p.voice))
            || [...b.values()].find((x) => !x.bg && x.s === p.s);
          if (q) travel += Math.abs(q.f - p.f);
        }
      }
      return l("span", { class: "iv-lab-metric", title: "Total frets moved by the fretting hand, string by string" }, cfg.metric, l("strong", null, `${travel} frets`));
    }
    function renderText() {
      const s = st();
      const b = built();
      const rawRefs = s.refs || ver().refs || cfg.refs || null;
      const refsEl = Array.isArray(rawRefs) && rawRefs.length
        ? l("div", { class: "iv-lab-refs", role: "group", "aria-label": "Musical reference frames" },
            rawRefs.map(([rk, rv]) => l("span", { class: "iv-lab-ref" }, l("span", null, rk), l("strong", null, rv))))
        : null;
      const keepSpec = s.keep || cfg.keep || null;
      const carry = (cfg.carry || []).concat(s.carry || []).map((c, k) =>
        c.checkpoint != null
          ? W({ k: `lab-cp-${cfg.id}-${k}`, label: c.label, icon: c.icon || "play", kind: "is-quiet is-small",
              onClick: () => { stop(); if (typeof window !== "undefined" && window.ivSeekLessonVideo) window.ivSeekLessonVideo(c.checkpoint, c.videoId); } })
          : c.patch
          ? W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "fretboard", kind: "is-quiet is-small",
              onClick: () => { stop(); api.carry({ to: c.href, label: c.receipt || c.label, contextPatch: c.patch, why: `from “${cfg.title}”` }); } })
          : W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "fretboard", kind: "is-quiet is-small", href: c.href, onClick: () => stop() }));
      if (keepSpec) {
        const rid = (reading && reading.id) || (location.hash.match(/^#\/library\/([^?#/]+)/) || [])[1] || "";
        const pinHref = keepSpec.href || (rid ? `#/library/${rid}?lab=${encodeURIComponent(cfg.id)}` : location.hash);
        const pinTitle = keepSpec.title || `${(reading && reading.title) || "Study"} · ${s.label || cfg.title}`;
        const pinCue = keepSpec.cue || `${s.label ? s.label + " — " : ""}${(s.listen || "").replace(/<[^>]+>/g, "").slice(0, 130)}`;
        const isKept = () => !!(typeof window !== "undefined" && window.IVStand && ((window.IVStand.isPinned && window.IVStand.isPinned(pinHref)) || (window.IVStand.find && window.IVStand.find(pinHref))));
        carry.push(W({
          k: `lab-keep-${cfg.id}`,
          label: isKept() ? "Pinned to Home" : (keepSpec.label || "Pin to Home"),
          icon: "pin",
          kind: "is-quiet is-small",
          pressed: isKept(),
          onClick: (ev) => {
            const btnEl = ev && ev.currentTarget;
            const applyPin = (ST) => {
              if (!ST || !ST.pin) return;
              ST.pin({ href: pinHref, title: pinTitle, place: "library" });
              if (pinCue && ST.setCue) ST.setCue(pinHref, pinCue, pinTitle);
              if (btnEl) {
                const lblEl = btnEl.querySelector(".iv-btn-t") || btnEl.querySelector("span:last-child");
                if (lblEl && lblEl !== btnEl) lblEl.textContent = "Pinned to Home";
                else btnEl.textContent = "Pinned to Home";
                btnEl.setAttribute("aria-pressed", "true");
              }
              if (api && api.receipt) api.receipt({ text: "Pinned to Home", detail: pinTitle });
            };
            if (window.IVStand) applyPin(window.IVStand);
            else if (window.ivStandLoad) window.ivStandLoad().then(applyPin, () => {});
          },
        }));
      }
      const mkSym = (role, cls) => {
        if (typeof window !== "undefined" && window.IntervalMarks && window.IntervalMarks.symbol) {
          return l("span", { class: "iv-ln-mk", "aria-hidden": "true", html: window.IntervalMarks.symbol(role) });
        }
        return l("i", { class: cls });
      };
      const legend = cfg.legend !== false && (b.changed.length || b.missing.length || s.held)
        ? l("div", { class: "iv-lab-legend", "aria-hidden": "true" },
            l("span", null, mkSym(s.root ? "root" : "home", "is-tonic"), s.root ? "chord root" : "home"),
            b.changed.length || s.held ? l("span", null, mkSym("colour", "is-a"), s.held ? "the held note" : "moved note") : null,
            b.missing.length ? l("span", null, mkSym("scale", "is-ghost"), `where it was in ${ver().states[(ver().compare || cfg.compare) === "prev" ? i - 1 : 0].label}`) : null)
        : null;
      be(text,
        refsEl,
        legend,
        s.listen ? l("p", { class: "iv-lab-listen" }, l("b", null, cfg.listenWord || "Listen for"), " ", l("span", { html: s.listen })) : null,
        s.changed || s.stayed ? l("dl", { class: "iv-fig-diff" }, s.changed ? [l("dt", null, "Changed"), l("dd", { html: s.changed })] : null, s.stayed ? [l("dt", null, "Stayed"), l("dd", { html: s.stayed })] : null) : null,
        carry.length ? l("div", { class: "iv-fig-carry" }, carry) : null);
    }
    function neckFitRange(m) {
      let rng = { from: m.neck.from, to: m.neck.to };
      const w = stage && stage.clientWidth;
      if (w > 0 && w < 560 && rng.to - rng.from > 6 && Array.isArray(m.notes)) {
        const fg = m.notes.filter((n) => n.kind !== "ghost" && !n.bg && !n.dim && Number.isFinite(n.f));
        if (fg.length) {
          const loF = Math.min(...fg.map((n) => n.f));
          const hiF = Math.max(...fg.map((n) => n.f));
          if (hiF > 5) {
            // A phone shows about six frets. Asking the board for more than it can draw sends it back to the nut and
            // the note that moved falls off the edge (E01's ruler from 5 frets apart). So try the whole span, with a
            // fret of air and then edge to edge; when even that is too wide, follow the higher note and keep as much
            // of the way back to the lower one as fits.
            const fits = (r) => !board || !board.fitsRange || board.fitsRange(r);
            const lo = Math.max(rng.from, loF - 1), hi = Math.min(rng.to, hiF + 1);
            const whole = [{ from: lo, to: hi }, { from: Math.max(rng.from, loF), to: hi }, { from: Math.max(rng.from, loF), to: hiF }].find(fits);
            if (whole) rng = { from: whole.from, to: Math.min(rng.to, Math.max(whole.from + 5, whole.to)) };
            else {
              let from = Math.max(rng.from, hiF - 1);
              while (from - 1 >= rng.from && fits({ from: from - 1, to: hi })) from--;
              rng = { from, to: hi };
            }
          }
        }
      }
      return rng;
    }
    function draw() {
      renderHead();
      renderBar();
      renderText();
      if (!board) return;
      const m = built().model;
      board.update(m);
      requestAnimationFrame(() => board.fitRange(neckFitRange(m)));
    }
    const inst = { reset: () => { setPlaying(null); } };
    const offT = api.audio.onTransport((t) => {
      if (!root.isConnected && root.__seen) { offT && offT(); return; }
      if (!t.playing && active === inst) { active = null; setPlaying(null); }
    });
    const offC = api.context.subscribe((e) => {
      if (!root.isConnected && root.__seen) { offC && offC(); return; }
      if (e && (e.kind === "prefs" || String(e.kind).startsWith("context"))) board && draw();
    });
    draw();
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting) || board) return;
      board = tt(stage, {
        onCell: (s, f) => {
          const m = built().model;
          const midi = m.inst.tuning[s] + f;
          if (!(typeof window !== "undefined" && window.IntervalBand && window.IntervalBand.note && window.IntervalBand.note(midi, 0, { vel: 0.78, dur: 1.6, str: s >= 0 && s < 6 ? s : null }))) {
            api.audio.audition(midi);
          }
          flash([`${s}:${f}`]);
        },
      });
      io.disconnect();
      root.__seen = true;
      draw();
    }, { rootMargin: "240px" });
    io.observe(stage);
    return root;
  }

  /* ---------- the pulse lab ---------- */
  function pulseLab(cfg, api) {
    const saved = memo.get(cfg.id) || {};
    let i = Math.min(saved.i || 0, cfg.states.length - 1);
    let bpm = saved.bpm || cfg.bpm || 200;
    let playing = false, now = -1;
    const root = l("figure", { class: "iv-fig iv-lab", "data-lab": cfg.id, role: "group", "aria-label": cfg.title });
    const head = l("figcaption", { class: "iv-fig-head" });
    const bar = l("div", { class: "iv-lab-bar" });
    const grid = l("div", { class: "iv-pulse", role: "img" });
    const text = l("div", { class: "iv-fig-text" });
    root.append(head, ...reference(cfg), bar, grid, text, l("p", { class: "iv-sr" }, cfg.alt || ""));
    const st = () => cfg.states[i];
    const save = () => memo.set(cfg.id, { i, bpm });
    const inst = { reset: () => { playing = false; now = -1; renderBar(); renderGrid(); } };
    const N = () => st().pulses || cfg.pulses;
    function layers() {
      const s = st();
      if (s.layers) return s.layers;
      const starts = [];
      let k = 0;
      for (const g of s.groups) { starts.push(k); k += g; }
      return [{ name: s.name || "", accents: starts, hits: [...Array(N()).keys()], starts }];
    }
    function stop() { if (active === inst) api.audio.stopAll(); }
    function start() {
      api.audio.stopAll();
      if (active && active !== inst) active.reset();
      active = inst;
      playing = true;
      renderBar();
      api.audio.startTransport({
        owner: "Library", label: () => `${cfg.title} · ${st().label}`, place: "library", href: location.hash,
        stepsPerBeat: 1, beatsPerBar: N(), tempo: () => bpm,
        steps: (barN, step) => {
          const out = [];
          const layered = !!st().layers;
          layers().forEach((L, li) => {
            const acc = (L.accents || []).includes(step), hit = (L.hits || []).includes(step);
            if (!hit && !acc) return;
            if (!layered) {
              // grouping: kick on the downbeat, rim on other group starts, soft hat between; a click marks every group start
              out.push({ drum: step === 0 ? "kick" : acc ? "rim" : "hat", vel: acc ? 0.95 : 0.4 });
              if (acc) out.push({ drum: "accent", vel: step === 0 ? 0.8 : 0.55 });
            } else {
              out.push({ drum: acc ? L.accentSound || L.sound || "rim" : L.sound || "hat", vel: acc ? 0.95 : 0.38 });
            }
          });
          return out;
        },
        onStep: (b, step) => { now = step % N(); paintNow(); },
        onDone: () => { if (active === inst) { active = null; inst.reset(); } },
      });
    }
    function renderHead() {
      be(head, l("div", { class: "iv-fig-title" }, l("span", { class: "iv-kicker" }, cfg.kicker || "Try it"), l("strong", null, cfg.title)));
    }
    function renderBar() {
      be(bar,
        cfg.states.length > 1 ? l("div", { class: "iv-lab-tabs" }, Ne({ k: `lab-s-${cfg.id}`, label: cfg.stateLabel || "Grouping", size: "is-small", value: st().id,
          options: cfg.states.map((x) => ({ value: x.id, label: x.label })),
          onChange: (x) => { i = cfg.states.findIndex((y) => y.id === x); save(); now = -1; renderGrid(); renderBar(); renderText(); if (playing) { start(); } } })) : null,
        l("span", { class: "iv-lab-spacer" }),
        cfg.tempo !== false ? l("label", { class: "iv-lab-tempo" }, l("span", null, cfg.tempoWord || "Tempo"),
          l("input", { type: "range", class: "iv-range", min: cfg.min || 80, max: cfg.max || 300, step: 4, value: bpm, "aria-label": "Tempo",
            oninput: (e) => { bpm = +e.target.value; save(); e.target.nextSibling.textContent = `${bpm}`; } }), l("span", { style: "min-width:3ch;font-variant-numeric:tabular-nums" }, `${bpm}`)) : null,
        W({ k: `lab-play-${cfg.id}`, label: playing ? "Stop" : "Play", icon: playing ? "stop" : "play", kind: "is-ink is-small", onClick: () => (playing ? stop() : start()) }));
    }
    function renderGrid() {
      const Ls = layers();
      const s = st();
      grid.setAttribute("aria-label", `${s.label}: ${N()} pulses. ${s.alt || ""}`);
      grid.classList.toggle("is-dense", N() > 12); // heavy library v1: sixteen sixteenths fit a phone, a gap before each beat
      const rows = Ls.map((L, li) => {
        const starts = new Set(L.starts || L.accents || []);
        return l("div", null,
          L.name ? l("div", { class: "iv-pulse-name" }, L.name) : null,
          l("div", { class: "iv-pulse-row" }, [...Array(N()).keys()].map((k) => l("div", {
            class: `iv-pulse-cell${li === 1 ? " is-b" : ""}${starts.has(k) && li === 0 && !s.layers ? " is-start" : ""}${(L.hits || []).includes(k) ? " is-hit" : ""}${(L.accents || []).includes(k) ? " is-accent" : ""}`,
            "data-k": k,
          }))));
      });
      const count = s.count ? l("div", { class: "iv-pulse-count", "aria-hidden": "true" }, s.count.split(" ").map((c, k) => {
        const starts = new Set(Ls[0].starts || []);
        return l("span", { class: starts.has(k) && !s.layers ? "is-start" : "" }, c);
      })) : null;
      be(grid, ...rows, count);
      paintNow();
    }
    function paintNow() {
      grid.querySelectorAll(".iv-pulse-cell").forEach((c) => c.classList.toggle("is-now", playing && +c.dataset.k === now));
    }
    function renderText() {
      const s = st();
      const carry = (cfg.carry || []).concat(s.carry || []).map((c, k) =>
        c.patch
          ? W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "jam", kind: "is-quiet is-small", onClick: () => { stop(); api.carry({ to: c.href, label: c.receipt || c.label, contextPatch: c.patch, why: `from “${cfg.title}”` }); } })
          : W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "jam", kind: "is-quiet is-small", href: c.href, onClick: () => stop() }));
      be(text,
        s.listen ? l("p", { class: "iv-lab-listen" }, l("b", null, cfg.listenWord || "Listen for"), " ", l("span", { html: s.listen })) : null,
        carry.length ? l("div", { class: "iv-fig-carry" }, carry) : null);
    }
    const offT = api.audio.onTransport((t) => {
      if (!root.isConnected && root.__seen) { offT && offT(); return; }
      root.__seen = root.__seen || root.isConnected;
      if (!t.playing && active === inst) { active = null; inst.reset(); }
    });
    renderHead(); renderBar(); renderGrid(); renderText();
    return root;
  }

  /* ---------- Continuous Scale ("fold") pure math + 6-state interactive lab ---------- */
  const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];
  const FOLD_STATES = [
    { id: "strip", num: 1, label: "The strip", concept: "A scale is a step pattern (W W H W W W H), not a box shape." },
    { id: "three", num: 2, label: "Groups of three", concept: "Grouped in threes, only three 3nps hand shapes exist: W+W (X), W+H (Y), and H+W (Z)." },
    { id: "fold", num: 3, label: "Fold", concept: "Folding onto fourths cycles 1→4→7→3→6→2→5 — all seven starts appear before repeating because gcd(3, 7) = 1." },
    { id: "drift", num: 4, label: "The drift", concept: "Seven 3nps rows span 36 semitones (3 octaves), while seven fourths span 35 — so row 8 lands at row 1 +1 fret." },
    { id: "warp", num: 5, label: "The real neck", concept: "In standard tuning, G to B spans four semitones instead of five. The same notes on the B and high E strings sit one fret closer to the bridge than in all fourths." },
    { id: "play", num: 6, label: "Two routes", concept: "Both fingerings follow the same pitches. One stays in the box. The other travels up the neck." },
  ];
  const FOLD_KEYS = [
    { name: "G", pc: 7, rootFret: 3 },
    { name: "A", pc: 9, rootFret: 5 },
    { name: "C", pc: 0, rootFret: 8 },
    { name: "D", pc: 2, rootFret: 10 },
    { name: "E", pc: 4, rootFret: 0 },
    { name: "F", pc: 5, rootFret: 1 },
  ];
  function chunkTypeOf(s1, s2) {
    if (s1 === 2 && s2 === 2) return { code: "X", label: "W+W" };
    if (s1 === 2 && s2 === 1) return { code: "Y", label: "W+H" };
    return { code: "Z", label: "H+W" };
  }
  function buildFoldRows(opts = {}) {
    const rowsCount = opts.rows || 8;
    const baseFret = opts.baseFret != null ? opts.baseFret : 3; // G on low E = fret 3
    const standardWarp = !!opts.standardWarp;
    const rows = [];
    let semi = 0;
    let degIdx = 0;
    for (let r = 0; r < rowsCount; r++) {
      const startDeg = (degIdx % 7) + 1;
      const stepA = MAJOR_STEPS[degIdx % 7];
      const stepB = MAJOR_STEPS[(degIdx + 1) % 7];
      const chunk = chunkTypeOf(stepA, stepB);
      const warpOffset = standardWarp && r >= 4 ? 1 : 0;
      const stringOffset = r * 5 - warpOffset; // all-fourths = +5 per string; B string loses 1 semitone so fret adds +1
      const noteSemis = [semi, semi + stepA, semi + stepA + stepB];
      const frets = noteSemis.map((x) => baseFret + x - stringOffset);
      const degrees = [((degIdx) % 7) + 1, ((degIdx + 1) % 7) + 1, ((degIdx + 2) % 7) + 1];
      rows.push({
        row: r + 1,
        startDeg,
        chunk: chunk.code,
        chunkLabel: chunk.label,
        steps: [stepA, stepB],
        semis: noteSemis,
        frets,
        degrees,
        warpOffset,
        driftFromRow1: r === 7 ? frets[0] - rows[0].frets[0] : 0,
      });
      semi += stepA + stepB + MAJOR_STEPS[(degIdx + 2) % 7];
      degIdx += 3;
    }
    return rows;
  }
  function study02Routes(keyPc = 7) {
    const delta = ((keyPc - 7) % 12 + 12) % 12;
    const shift = delta > 5 ? delta - 12 : delta;
    const clampShift = shift < -2 ? shift + 12 : shift; // keep open/low frets playable
    const baseInBox = [
      { s: 4, f: 5, voice: "v1" },
      { s: 3, f: 2, voice: "v2" },
      { s: 3, f: 4, voice: "v3" },
      { s: 3, f: 5, voice: "v4" },
      { s: 2, f: 3, voice: "v5" },
      { s: 2, f: 5, voice: "v6" },
      { s: 1, f: 2, voice: "v7" },
      { s: 1, f: 3, voice: "v8" },
    ];
    const baseOutward = [
      { s: 4, f: 5, voice: "v1" },
      { s: 4, f: 7, voice: "v2" },
      { s: 3, f: 4, voice: "v3" },
      { s: 3, f: 5, voice: "v4" },
      { s: 3, f: 7, voice: "v5" },
      { s: 2, f: 5, voice: "v6" },
      { s: 2, f: 7, voice: "v7" },
      { s: 2, f: 8, voice: "v8" },
    ];
    const mapRoute = (arr) => arr.map((n) => {
      const f = n.f + clampShift;
      const si = 6 - n.s;
      return { s: n.s, f, voice: n.voice, midi: STD[si] + f };
    });
    return {
      id: "STUDY:02",
      keyPc,
      inBox: mapRoute(baseInBox),
      outward: mapRoute(baseOutward),
    };
  }
  const foldMath = { FOLD_STATES, FOLD_KEYS, MAJOR_STEPS, chunkTypeOf, buildFoldRows, study02Routes };

  function foldLab(cfg, api) {
    const saved = memo.get(cfg.id || "fold") || {};
    let stateIdx = Math.min(saved.i || 0, FOLD_STATES.length - 1);
    let foldRowsShown = saved.foldRows != null ? saved.foldRows : 6; // 1..6 strings folded in State 3
    let keyName = saved.key || cfg.tonic || "G";
    let region = saved.region != null ? saved.region : 0; // position chip offset (0 = Low, 1 = Mid, 2 = High)
    let warpOn = !!saved.warpOn;
    let routeMode = saved.route || "outward"; // "inBox" | "outward"
    let labels = saved.labels || (api.context.prefs().labels === "degrees" ? "degrees" : "notes");
    let playing = false;
    const sounding = new Set();
    let board = null;

    const root = l("figure", { class: "iv-fig iv-lab iv-fold", "data-lab": cfg.id || "fold", "data-lab-kind": "fold", role: "group", "aria-label": cfg.title || "Continuous Scale" });
    const head = l("figcaption", { class: "iv-fig-head" });
    const bar = l("div", { class: "iv-lab-bar" });
    const subBar = l("div", { class: "iv-lab-bar is-sub" });
    const stage = l("div", { class: "iv-fig-stage" });
    const text = l("div", { class: "iv-fig-text" });
    const sr = l("p", { class: "iv-sr", "aria-live": "polite" });
    root.append(head, bar, subBar, stage, text, sr);

    const save = () => memo.set(cfg.id || "fold", { i: stateIdx, foldRows: foldRowsShown, key: keyName, region, warpOn, route: routeMode, labels });
    const keyInfo = () => FOLD_KEYS.find((k) => k.name === keyName) || FOLD_KEYS[0];
    const inst = { reset: () => { playing = false; renderBar(); } };
    function stop() { if (active === inst) api.audio.stopAll(); }

    function flash(ids) {
      ids.filter(Boolean).forEach((id) => sounding.add(id));
      board && board.update(buildFoldModel().model);
      setTimeout(() => { ids.forEach((id) => sounding.delete(id)); board && board.update(buildFoldModel().model); }, 320);
    }

    function setState(idx) {
      stop();
      stateIdx = Math.max(0, Math.min(FOLD_STATES.length - 1, idx));
      if (stateIdx === 2) foldRowsShown = Math.max(2, foldRowsShown);
      save();
      draw();
      sr.textContent = `${FOLD_STATES[stateIdx].label}: ${FOLD_STATES[stateIdx].concept}`;
    }

    function buildFoldModel() {
      const k = keyInfo();
      const fr = { key: fe(sp(k.name), "major"), chord: false, rootPc: k.pc };
      const baseFret = k.rootFret + region * 2;
      const left = api.context.get().hand === "left";
      const notes = [], links = [], badges = [], hulls = [];
      let tun = STD.slice(), sNames = ["E", "A", "D", "G", "B", "E"], nk = { from: 0, to: 12 };
      const lblOf = (m, degFallback) => {
        const d = describeNote(fr, m);
        return labels === "degrees" ? (degFallback || d.degree) : d.name;
      };

      if (stateIdx === 0 || stateIdx === 1) {
        // States 1 & 2: real 1-string UDF fretboard (low E string) showing the 1D strip & 3-note chunks
        tun = [40];
        sNames = ["E"];
        const startF = Math.min(8, baseFret);
        const stepCount = stateIdx === 0 ? 7 : 8; // 8 notes (1 octave) or 9 notes (3 chunks of 3)
        let f = startF;
        const pts = [];
        for (let idx = 0; idx <= stepCount; idx++) {
          const midi = 40 + f;
          const deg = (idx % 7) + 1;
          const id = `0:${f}`;
          pts.push({ s: 0, f, midi, deg, id });
          notes.push({
            id, s: 0, f, midi,
            kind: deg === 1 ? "tonic" : "note",
            tone: null, emph: false, ring: null, dim: false,
            label: lblOf(midi, String(deg)), sub: "",
            title: `${describeNote(fr, midi).name} (degree ${deg}), fret ${f}`,
            sounding: sounding.has(id),
          });
          if (idx < stepCount) {
            const st = MAJOR_STEPS[idx % 7];
            if (stateIdx === 0) {
              badges.push({ id: `st-${idx}`, text: st === 2 ? "W" : "H", between: [{ s: 0, f }, { s: 0, f: f + st }], faint: true });
            }
            f += st;
          }
        }
        if (stateIdx === 1) {
          const chunkNames = ["X · W+W", "X · W+W", "Z · H+W"];
          const tones = ["home", "a", "b"];
          for (let g = 0; g < 3; g++) {
            const grp = pts.slice(g * 3, g * 3 + 3);
            if (grp.length === 3) {
              hulls.push({ id: `ch-${g}`, points: grp.map((p) => ({ s: 0, f: p.f })), tone: tones[g], label: chunkNames[g] });
            }
          }
        }
        nk = { from: Math.max(0, startF - 1), to: Math.min(22, f + 1) };
      } else if (stateIdx === 2) {
        // State 3: Fold onto real 6-string All-Fourths UDF fretboard (scrub 1..6 rows)
        tun = [40, 45, 50, 55, 60, 65];
        sNames = ["E", "A", "D", "G", "C", "F"];
        const rows = buildFoldRows({ rows: 6, baseFret, standardWarp: false });
        let lo = 99, hi = 0;
        const shown = Math.max(1, Math.min(6, foldRowsShown));
        for (let r = 0; r < shown; r++) {
          const row = rows[r];
          const hullPts = [];
          row.frets.forEach((f, ni) => {
            if (f < 0 || f > 22) return;
            lo = Math.min(lo, f); hi = Math.max(hi, f);
            const midi = tun[r] + f;
            const deg = row.degrees[ni];
            const id = `${r}:${f}`;
            hullPts.push({ s: r, f });
            notes.push({
              id, s: r, f, midi,
              kind: deg === 1 ? "tonic" : "note",
              tone: row.chunk === "Y" ? "a" : null, emph: false, ring: null, dim: false,
              label: lblOf(midi, String(deg)), sub: "",
              title: `Row ${r + 1} (${row.chunk} ${row.chunkLabel}): ${describeNote(fr, midi).name}, fret ${f}`,
              sounding: sounding.has(id),
            });
          });
          if (hullPts.length) {
            hulls.push({ id: `fr-${r}`, points: hullPts, tone: row.chunk === "X" ? "home" : row.chunk === "Y" ? "a" : "b" });
            badges.push({ id: `fb-${r}`, text: `${row.chunk} (${row.chunkLabel})`, at: hullPts[hullPts.length - 1], after: true, faint: true });
          }
        }
        nk = { from: Math.max(0, lo - 1), to: Math.min(22, Math.max(lo + 7, hi + 2)) };
      } else if (stateIdx === 3) {
        // State 4: The drift — real 8-string All-Fourths virtual UDF neck (Row 8 = Row 1 + 1 fret)
        tun = [40, 45, 50, 55, 60, 65, 70, 75];
        sNames = ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8"];
        const rows = buildFoldRows({ rows: 8, baseFret, standardWarp: false });
        let lo = 99, hi = 0;
        rows.forEach((row, r) => {
          const isDrift = r === 7;
          row.frets.forEach((f, ni) => {
            if (f < 0 || f > 22) return;
            lo = Math.min(lo, f); hi = Math.max(hi, f);
            const midi = tun[r] + f;
            const deg = row.degrees[ni];
            const id = `${r}:${f}`;
            notes.push({
              id, s: r, f, midi,
              kind: deg === 1 ? "tonic" : "note",
              tone: isDrift ? "a" : null, emph: isDrift, ring: r === 0 && ni === 0 ? "unison" : null, dim: r > 0 && r < 7,
              label: lblOf(midi, String(deg)), sub: "",
              title: `Row ${r + 1}: ${describeNote(fr, midi).name}, fret ${f}`,
              sounding: sounding.has(id),
            });
          });
        });
        // Ghost reference on Row 8 at Row 1's starting fret + arrow showing +1 fret drift
        const f1 = rows[0].frets[0], f8 = rows[7].frets[0];
        if (f1 >= 0 && f8 <= 22) {
          notes.push({ id: `g7:${f1}`, s: 7, f: f1, midi: tun[7] + f1, kind: "ghost", label: "" });
          links.push({ id: "drift-arr", kind: "voice", a: { s: 7, f: f1 }, b: { s: 7, f: f8 }, arrow: true });
          badges.push({ id: "drift-b", text: "+1 drift", at: { s: 7, f: rows[7].frets[2] }, after: true });
        }
        nk = { from: Math.max(0, lo - 1), to: Math.min(22, Math.max(lo + 7, hi + 2)) };
      } else if (stateIdx === 4) {
        // State 5: The real neck — toggle All Fourths vs Standard (G-B +1 warp with ghost notes & arrows)
        tun = warpOn ? STD.slice() : [40, 45, 50, 55, 60, 65];
        sNames = warpOn ? ["E", "A", "D", "G", "B", "E"] : ["E", "A", "D", "G", "C", "F"];
        const rows = buildFoldRows({ rows: 6, baseFret, standardWarp: warpOn });
        const rowsP4 = buildFoldRows({ rows: 6, baseFret, standardWarp: false });
        let lo = 99, hi = 0;
        rows.forEach((row, r) => {
          const shifted = warpOn && r >= 4;
          row.frets.forEach((f, ni) => {
            if (f < 0 || f > 22) return;
            lo = Math.min(lo, f); hi = Math.max(hi, f);
            const midi = tun[r] + f;
            const deg = row.degrees[ni];
            const id = `${r}:${f}`;
            notes.push({
              id, s: r, f, midi,
              kind: deg === 1 ? "tonic" : "note",
              tone: shifted ? "a" : null, emph: shifted, ring: null, dim: false,
              label: lblOf(midi, String(deg)), sub: "",
              title: `${sNames[r]} string, fret ${f}: ${describeNote(fr, midi).name}`,
              sounding: sounding.has(id),
            });
          });
          if (shifted) {
            const gF = rowsP4[r].frets[0], nF = row.frets[0];
            if (gF >= 0) {
              notes.push({ id: `gw${r}:${gF}`, s: r, f: gF, midi: tun[r] + gF, kind: "ghost", label: "" });
              links.push({ id: `lw${r}`, kind: "voice", a: { s: r, f: gF }, b: { s: r, f: nF }, arrow: true });
              badges.push({ id: `bw${r}`, text: "+1 B-warp", at: { s: r, f: row.frets[2] }, after: true });
            }
          }
        });
        nk = { from: Math.max(0, lo - 1), to: Math.min(22, Math.max(lo + 7, hi + 2)) };
      } else {
        // State 6: Play it — STUDY:02 two routes (In-box vs Outward through 3/7, 2/7, 2/8) on real Standard UDF fretboard
        tun = STD.slice();
        sNames = ["E", "A", "D", "G", "B", "E"];
        const st02 = study02Routes(k.pc);
        const activeR = routeMode === "inBox" ? st02.inBox : st02.outward;
        const ghostR = routeMode === "inBox" ? st02.outward : st02.inBox;
        let lo = 99, hi = 0;
        activeR.forEach((n, idx) => {
          const s = 6 - n.s;
          lo = Math.min(lo, n.f); hi = Math.max(hi, n.f);
          const id = `${s}:${n.f}`;
          const g = ghostR[idx];
          const moved = g && (g.s !== n.s || g.f !== n.f);
          notes.push({
            id, s, f: n.f, midi: n.midi,
            kind: pc(n.midi) === k.pc ? "tonic" : "note",
            tone: moved ? "a" : null, emph: moved, ring: moved ? null : "unison", dim: false, voice: n.voice,
            label: lblOf(n.midi), sub: "",
            title: `${describeNote(fr, n.midi).name}, string ${n.s}, fret ${n.f}`,
            sounding: sounding.has(id),
          });
          if (moved) {
            const gs = 6 - g.s;
            lo = Math.min(lo, g.f); hi = Math.max(hi, g.f);
            notes.push({ id: `gr${gs}:${g.f}:${idx}`, s: gs, f: g.f, midi: g.midi, kind: "ghost", label: lblOf(g.midi) });
            links.push({ id: `lr${idx}`, kind: "voice", a: { s: gs, f: g.f }, b: { s, f: n.f }, arrow: true });
          }
        });
        nk = { from: Math.max(0, lo - 1), to: Math.min(22, Math.max(lo + 7, hi + 1)) };
      }

      return {
        model: {
          label: `${cfg.title || "Continuous Scale"}: ${FOLD_STATES[stateIdx].label}`,
          inst: { strings: tun.length, tuning: tun, frets: Math.max(nk.to + 1, 15), capo: 0 },
          neck: nk,
          orientation: "h",
          leftHanded: left,
          fretNumbers: "physical",
          stringNames: sNames,
          notes, regions: [], links, steps: [], ribbons: [], badges, marks: [], annotations: [], hulls,
          rail: null, isolate: null, activeString: null,
          describe: (s, f) => `String ${tun.length - s}, ${f ? `fret ${f}` : "open"}: ${describeNote(fr, tun[s] + f).name}`,
        },
        tun,
      };
    }

    function playCurrent() {
      api.audio.stopAll();
      if (active && active !== inst) active.reset();
      active = inst;
      playing = true;
      renderBar();
      const k = keyInfo();
      let ev = [];
      if (stateIdx === 5) {
        const st02 = study02Routes(k.pc);
        const seq = routeMode === "inBox" ? st02.inBox : st02.outward;
        ev = seq.map((n, idx) => ({ midi: n.midi, at: idx * 0.45, len: 0.42, vel: 0.85, id: `${6 - n.s}:${n.f}` }));
      } else {
        const bm = buildFoldModel();
        const playableNotes = bm.model.notes.filter((n) => n.kind !== "ghost").sort((a, b) => a.midi - b.midi);
        const uniq = [];
        for (const n of playableNotes) if (!uniq.length || uniq[uniq.length - 1].midi !== n.midi) uniq.push(n);
        const slice = uniq.slice(0, 8);
        const seq = stateIdx === 0 ? slice.concat(slice.slice(0, -1).reverse()) : slice;
        ev = seq.map((n, idx) => ({ midi: n.midi, at: idx * 0.42, len: 0.4, vel: 0.85, id: n.id }));
      }
      api.audio.playScore(ev, {
        tempo: 96, owner: "Library", label: `${cfg.title || "Continuous Scale"} · ${FOLD_STATES[stateIdx].label}`, place: "library", href: location.hash, exact: true,
        onStep: (J) => { if (J.id) flash([J.id]); },
        onDone: () => { if (active === inst) { active = null; playing = false; renderBar(); } },
      });
    }

    function renderHead() {
      be(head,
        l("div", { class: "iv-fig-title" },
          l("span", { class: "iv-kicker" }, cfg.kicker || "Concept lab · Continuous Scale"),
          l("strong", null, cfg.title || "One step pattern folded onto strings")),
        l("div", { class: "iv-fig-actions" },
          Ne({
            k: `lab-lab-${cfg.id || "fold"}`, label: "Labels", size: "is-small", value: labels === "degrees" ? "degrees" : "notes",
            options: [{ value: "notes", label: "Notes" }, { value: "degrees", label: "Degrees" }],
            onChange: (x) => { labels = x; save(); draw(); },
          })));
    }

    function renderBar() {
      be(bar,
        l("div", { class: "iv-lab-tabs" },
          Ne({
            k: `lab-s-${cfg.id || "fold"}`, label: "View", size: "is-small", value: FOLD_STATES[stateIdx].id,
            options: FOLD_STATES.map((s) => ({ value: s.id, label: s.label })),
            onChange: (val) => setState(FOLD_STATES.findIndex((s) => s.id === val)),
          })),
        l("span", { class: "iv-lab-spacer" }),
        W({
          k: "fold-play", label: playing ? "Stop" : stateIdx === 5 ? `Play ${routeMode === "inBox" ? "In-box" : "Outward"}` : "Play",
          icon: playing ? "stop" : "play", kind: "is-ink is-small",
          onClick: () => (playing ? stop() : playCurrent()),
        }));
    }

    function renderSubBar() {
      // Strict gesture separation: Fold rows = fold; Region chip = hand position; Key chip = transpose
      const keyCtrl = l("div", { class: "iv-lab-ctrl" },
        l("span", { class: "iv-lab-ctrl-l" }, "Key"),
        Ne({
          k: "fold-key", label: "Key", size: "is-small", value: keyName,
          options: FOLD_KEYS.map((k) => ({ value: k.name, label: k.name })),
          onChange: (val) => { keyName = val; save(); draw(); },
        }));
      const posCtrl = l("div", { class: "iv-lab-ctrl" },
        l("span", { class: "iv-lab-ctrl-l" }, "Region"),
        Ne({
          k: "fold-pos", label: "Region", size: "is-small", value: String(region),
          options: [{ value: "0", label: "Low" }, { value: "1", label: "Mid" }, { value: "2", label: "High" }],
          onChange: (val) => { region = +val; save(); draw(); },
        }));
      const extras = [];
      if (stateIdx === 2) {
        extras.push(l("label", { class: "iv-fold-scrub" },
          l("span", { class: "iv-lab-ctrl-l" }, "Fold"),
          l("input", {
            type: "range", class: "iv-range", min: 1, max: 6, step: 1, value: foldRowsShown, "aria-label": "Fold scale rows onto strings",
            oninput: (e) => { foldRowsShown = +e.target.value; save(); e.target.nextSibling.textContent = `${foldRowsShown} / 6`; drawBoard(); },
          }),
          l("span", { style: "min-width:4ch;font-variant-numeric:tabular-nums" }, `${foldRowsShown} / 6`)));
      }
      if (stateIdx === 4) {
        extras.push(l("div", { class: "iv-lab-ctrl" },
          l("span", { class: "iv-lab-ctrl-l" }, "Tuning"),
          Ne({
            k: "fold-tuning", label: "Tuning", size: "is-small", value: warpOn ? "std" : "p4",
            options: [{ value: "p4", label: "All fourths" }, { value: "std", label: "Standard (G–B +1)" }],
            onChange: (val) => { warpOn = val === "std"; save(); draw(); },
          })));
      }
      if (stateIdx === 5) {
        extras.push(l("div", { class: "iv-lab-ctrl" },
          l("span", { class: "iv-lab-ctrl-l" }, "Route"),
          Ne({
            k: "fold-route", label: "Route", size: "is-small", value: routeMode,
            options: [{ value: "inBox", label: "In-box" }, { value: "outward", label: "Outward" }],
            onChange: (val) => { routeMode = val; save(); draw(); },
          })));
      }
      be(subBar, keyCtrl, posCtrl, ...extras);
    }

    function drawBoard() {
      if (!board) return;
      const m = buildFoldModel().model;
      board.update(m);
      requestAnimationFrame(() => board.fitRange({ from: m.neck.from, to: m.neck.to }));
    }

    function renderText() {
      const s = FOLD_STATES[stateIdx];
      const rows = buildFoldRows({ rows: 8, baseFret: keyInfo().rootFret + region * 2, standardWarp: warpOn });
      const cycleText = rows.slice(0, 7).map((r) => `${r.startDeg}(${r.chunk})`).join(" → ");
      const hasMoved = stateIdx === 3 || (stateIdx === 4 && warpOn) || stateIdx === 5;
      const legend = l("div", { class: "iv-lab-legend", "aria-hidden": "true" },
        l("span", null, l("i", { class: "is-tonic" }), "home"),
        hasMoved ? l("span", null, l("i", { class: "is-a" }), stateIdx === 3 ? "row 8 (+1 drift)" : stateIdx === 4 ? "shifted by G–B warp" : "moved to alternate string") : null,
        hasMoved ? l("span", null, l("i", { class: "is-ghost" }), stateIdx === 3 ? "row 1 fret" : stateIdx === 4 ? "all-fourths position" : "other route (same pitch)") : null);
      const credit = l("div", { class: "iv-fold-credit" },
        "Original interactive treatment crediting Michael Pillitiere (", l("em", null, "Building the Better Guitar Scale"), ").",
        l("details", null,
          l("summary", null, "Explain further"),
          l("p", null, "Another complementary lens is the tetrachord approach (two 4-note W-W-H halves joined by a whole step). Here we fold the full 7-note strip into three-note chunks so every string uses only W+W, W+H, or H+W, cycling ", cycleText, ".")));
      const openNeck = W({
        k: "fold-open-neck", label: "Open 3NPS chunks on Neck", icon: "fretboard", kind: "is-quiet is-small",
        onClick: () => {
          stop();
          if (window.IntervalFretboardState) window.IntervalFretboardState.set({ boxSys: "3nps", chunks3nps: true });
          location.hash = "#/fretboard/shapes";
        },
      });
      be(text,
        legend,
        l("p", { class: "iv-lab-listen" }, l("b", null, "Scale pattern"), " ", l("span", null, s.concept)),
        l("div", { class: "iv-fig-carry" }, openNeck),
        credit);
    }

    function draw() {
      renderHead();
      renderBar();
      renderSubBar();
      renderText();
      drawBoard();
    }

    const offT = api.audio.onTransport((tr) => {
      if (!root.isConnected && root.__seen) { offT && offT(); return; }
      if (!tr.playing && active === inst) { active = null; playing = false; renderBar(); }
    });
    const offC = api.context.subscribe((e) => {
      if (!root.isConnected && root.__seen) { offC && offC(); return; }
      if (e && (e.kind === "prefs" || String(e.kind).startsWith("context"))) board && draw();
    });
    draw();
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting) || board) return;
      board = tt(stage, {
        onCell: (s, f) => {
          const bm = buildFoldModel();
          const midi = bm.tun[s] + f;
          if (Number.isFinite(midi)) {
            if (window.IntervalBand && window.IntervalBand.note) window.IntervalBand.note(midi);
            else api.audio.audition(midi);
            flash([`${s}:${f}`]);
          }
        },
      });
      io.disconnect();
      root.__seen = true;
      draw();
    }, { rootMargin: "240px" });
    io.observe(stage);
    return root;
  }

  const out = {
    foldMath,
    resolveInstrument,
    render(block, api, reading) {
      injectCss();
      try {
        if (block.t === "check") return l("div", { class: "iv-lab-reference", html: block.html || "" });
        if (block.kind === "pulse") return pulseLab(block, api);
        if (block.kind === "fold") return foldLab(block, api);
        return neckLab(block, api, reading);
      } catch (err) {
        console.warn("Interval lab failed", block && block.id, err);
        return l("div", { class: "iv-lab-fallback" }, block.alt || "This demonstration couldn’t load here; the text around it describes what it shows.");
      }
    },
  };
  if (typeof window !== "undefined") window.IVLAB.foldMath = foldMath;
  return out;
};
