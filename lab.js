/* Interval Library demonstrations ("labs").
   One small family of canonical demos, configured declaratively from reading JSON:
     kind "neck"  — any pitch idea on the shared fretboard (UDF renderer), with an optional
                    sound bed (drone or chord), stable A/B comparison, voice-movement arrows,
                    held notes, tap-to-hear, play-through and synchronised highlighting.
     kind "pulse" — rhythm grids on the shared transport: groupings, accents, layers.
   Also renders "check" blocks (answer hidden until the reader asks).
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
.iv-lab-tabs{overflow-x:auto;scrollbar-width:none;max-width:100%;padding:2px 1px}
.iv-lab-tabs::-webkit-scrollbar{display:none}
.iv-lab-tabs .iv-seg{flex-wrap:nowrap}
.iv-lab-tabs .iv-seg button{white-space:nowrap}
.iv-lab-spacer{flex:1 1 auto}
.iv-lab-predict{margin:0 0 10px;padding:10px 14px;border:1px solid var(--iv-rule);border-left:3px solid var(--fw-live,var(--iv-a));border-radius:10px;background:var(--iv-surface)}
.iv-lab-predict p{margin:0;font-size:15px;line-height:1.45;color:var(--iv-ink)}
.iv-lab-predict summary{display:inline-flex;align-items:center;gap:6px;min-height:40px;margin-top:4px;font-size:14px;font-weight:600;color:var(--iv-b);cursor:pointer}
.iv-lab-predict details[open] summary{color:var(--iv-ink-3)}
.iv-lab-predict .iv-lab-reveal{margin-top:2px;font-size:14.5px;color:var(--iv-ink-2)}
.iv-lab-listen{margin:8px 0 0;font-size:14.5px;line-height:1.5;color:var(--iv-ink-2)}
.iv-lab-listen b{font-size:var(--iv-t-xs);font-weight:650;letter-spacing:.09em;text-transform:uppercase;color:var(--iv-ink-3);margin-right:8px}
.iv-lab-metric{display:inline-flex;align-items:baseline;gap:6px;font-size:13px;color:var(--iv-ink-3);font-variant-numeric:tabular-nums}
.iv-lab-metric strong{font-size:15px;color:var(--iv-ink)}
.iv-lab-legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0;font-size:12.5px;color:var(--iv-ink-3)}
.iv-lab-legend i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px;background:var(--udf-marker,var(--iv-ink))}
.iv-lab-legend i.is-a{background:var(--udf-a,#c79422)}
.iv-lab-legend i.is-ghost{background:none;border:1.3px solid var(--iv-ink-3)}
.iv-lab-legend i.is-tonic{border-radius:3px;background:var(--udf-tonic,#c0392b)}
.iv-lab-fallback{margin:8px 0;padding:12px 14px;border:1px dashed var(--iv-line);border-radius:10px;font-size:14px;color:var(--iv-ink-2)}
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
.iv-check{margin:10px 0 18px;padding:0 14px;border:1px solid var(--iv-rule);border-radius:10px;background:var(--iv-surface)}
.iv-check summary{display:flex;align-items:center;gap:8px;min-height:46px;font-family:var(--iv-sans);font-size:14px;font-weight:600;color:var(--iv-b);cursor:pointer}
.iv-check[open] summary{color:var(--iv-ink-3)}
.iv-check>div{padding:0 0 12px}
.iv-check>div p{margin:0}
@media (prefers-reduced-motion:reduce){.iv-pulse-cell{transition:none}}
`;
  function injectCss() {
    if (document.getElementById("iv-lab-css")) return;
    const s = document.createElement("style");
    s.id = "iv-lab-css";
    s.textContent = CSS;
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

  function frameOf(cfg, st) {
    const root = st.root || st.tonic || cfg.tonic || "C";
    const scale = st.root ? "major" : st.frameScale || st.scale || cfg.scale || "major";
    return { key: fe(sp(root), scale), chord: !!st.root, rootPc: pc(midiOf(sp2name(root) + "4")) };
  }
  function sp2name(n) {
    return String(n).replace(/-?\d+$/, "");
  }
  function describeNote(fr, midi) {
    const s = fr.key.spell(midi);
    let d = pretty(s.degree);
    if (fr.chord && CHORDISH[d]) d = CHORDISH[d];
    return { name: F(s.sp), degree: d, octave: oct(midi) };
  }

  /* ---------- state -> fretboard model ---------- */
  function collect(cfg, st) {
    const tun = st.tuning || cfg.tuning || STD;
    const n = tun.length;
    const nk = st.neck || cfg.neck || { from: 0, to: 12 };
    const out = new Map();
    const add = (s, f, extra = {}) => {
      if (s < 0 || s >= n || f < 0) return;
      const id = `${s}:${f}`;
      out.set(id, { id, s, f, midi: tun[s] + f, ...(out.get(id) || {}), ...extra });
    };
    const strs = st.strings || cfg.strings; // guitar string numbers to include for scale fills
    const inStr = (s) => !strs || strs.includes(n - s);
    const fill = (test, extra) => {
      for (let s = 0; s < n; s++) {
        if (!inStr(s)) continue;
        for (let f = Math.max(0, nk.from); f <= nk.to; f++) if (test(tun[s] + f)) add(s, f, extra);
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
    for (const c of st.contacts || []) add(n - c[0], c[1], { fg: true, bg: false });
    for (const c of (st.chord && st.chord.contacts) || []) add(n - c[0], c[1], { chord: true, fg: true, bg: false });
    if (st.held) add(n - st.held[0], st.held[1], { held: true, fg: true, bg: false });
    return { tun, n, nk, notes: out };
  }

  function buildModel(cfg, ver, i, opts) {
    const states = ver.states;
    const st = states[i];
    const C = collect(cfg, st);
    const fr = frameOf(cfg, st);
    const labels = opts.labels;
    const cmpMode = ver.compare || cfg.compare;
    const refIdx = cmpMode === "first" ? 0 : cmpMode === "prev" ? i - 1 : -1;
    const ref = refIdx >= 0 && refIdx !== i ? collect(cfg, states[refIdx]) : null;
    const refFr = ref ? frameOf(cfg, states[refIdx]) : null;
    const prev = i > 0 ? collect(cfg, states[i - 1]) : null;
    const notes = [], links = [], badges = [], hulls = [];
    const changed = [], missing = [];
    const fgOnly = (map) => new Map([...map].filter(([, v]) => !v.bg));
    for (const nn of C.notes.values()) {
      const d = describeNote(fr, nn.midi);
      const isTonic = !nn.bg && pc(nn.midi) === (fr.chord ? fr.rootPc : fr.key.tonicPc);
      let tone = null, emph = false, ring = null, kind = isTonic ? "tonic" : "note", dim = false;
      if (nn.bg) kind = "ghost";
      if (ref && !nn.bg) {
        const r = ref.notes.get(nn.id);
        if (!r || r.bg) { tone = "a"; emph = true; changed.push({ ...nn, ...d }); }
      }
      if ((st.emph || []).includes(d.degree) && !nn.bg) { tone = "a"; emph = true; }
      if (nn.held) { tone = "a"; emph = true; ring = "unison"; }
      if ((ver.shared === "prev" || cfg.shared === "prev") && prev && !nn.bg) {
        const p = prev.notes.get(nn.id);
        if (p && !p.bg) ring = ring || "unison";
      }
      if (st.dimOthers && !nn.held && !nn.bg) dim = true;
      const label = nn.held && st.role ? d.name : labels === "degrees" ? d.degree : labels === "blank" ? "" : d.name;
      const sub = labels === "both" ? d.degree : "";
      notes.push({
        id: nn.id, s: nn.s, f: nn.f, midi: nn.midi, kind, tone, emph, ring, dim,
        label: nn.bg ? (labels === "degrees" ? d.degree : d.name) : label, sub,
        title: `${d.name}${d.octave} (${d.degree}), string ${C.n - nn.s}, ${nn.f ? `fret ${nn.f}` : "open"}`,
        sounding: opts.sounding.has(nn.id),
      });
    }
    if (ref) {
      for (const r of ref.notes.values()) {
        if (r.bg || C.notes.has(r.id) && !C.notes.get(r.id).bg) continue;
        const d = describeNote(refFr, r.midi);
        missing.push({ ...r, ...d });
        notes.push({ id: `g${r.id}`, s: r.s, f: r.f, midi: r.midi, kind: "ghost", label: labels === "degrees" ? d.degree : d.name, title: `${d.name} (${d.degree}) in ${states[refIdx].label}` });
        const tgt = changed.filter((c) => c.s === r.s).sort((a, b) => Math.abs(a.f - r.f) - Math.abs(b.f - r.f))[0];
        if (tgt && Math.abs(tgt.f - r.f) <= 2) links.push({ id: `m${r.id}`, kind: "route", a: { s: r.s, f: r.f }, b: { s: tgt.s, f: tgt.f }, arrow: true });
      }
    }
    // voice movement from the previous state (same string = same voice)
    if (st.voiceFromPrev && prev) {
      const pf = fgOnly(prev.notes), cf = fgOnly(C.notes);
      for (const p of pf.values()) {
        const same = [...cf.values()].find((c) => c.s === p.s);
        if (!same) continue;
        if (same.f === p.f) { const n2 = notes.find((x) => x.id === same.id); if (n2) n2.ring = "unison"; continue; }
        notes.push({ id: `v${p.id}`, s: p.s, f: p.f, midi: p.midi, kind: "ghost", label: "" });
        links.push({ id: `vl${p.id}`, kind: "voice", a: { s: p.s, f: p.f }, b: { s: same.s, f: same.f }, arrow: true });
        badges.push({ id: `vb${p.id}`, text: `${same.f > p.f ? "+" : "−"}${Math.abs(same.f - p.f)}`, between: [{ s: p.s, f: p.f }, { s: same.s, f: same.f }], faint: true });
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
    if (st.held && st.role) badges.push({ id: "role", text: st.role, at: { s: C.n - st.held[0], f: st.held[1] }, after: true });
    if (st.hull) {
      const pts = [...C.notes.values()].filter((x) => x.fg).map((x) => ({ s: x.s, f: x.f }));
      if (pts.length) hulls.push({ id: "h", points: pts, tone: "home" });
    }
    const names = C.tun.map((m) => F(fe(sp("C"), "major").spell(m).sp));
    return {
      model: {
        label: `${cfg.title}: ${st.label}`,
        inst: { strings: C.n, tuning: C.tun, frets: Math.max(C.nk.to + 1, 12), capo: 0 },
        neck: { from: C.nk.from, to: C.nk.to },
        orientation: "h",
        leftHanded: opts.left,
        fretNumbers: "physical",
        stringNames: names,
        notes, regions: [], links, steps: [], ribbons: [], badges, marks: [], annotations: [], hulls,
        rail: null, isolate: null, activeString: null,
        describe: (s, f) => `String ${C.n - s}, ${f ? `fret ${f}` : "open"}: ${describeNote(fr, C.tun[s] + f).name}`,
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
  function chordMidis(cfg, st) {
    const C = collect(cfg, { ...st, scale: null, bg: null });
    const list = [];
    for (const c of (st.chord && st.chord.contacts) || []) list.push(C.tun[C.n - c[0]] + c[1]);
    if (st.held && !(st.chord && st.chord.contacts || []).some((c) => c[0] === st.held[0])) list.push(C.tun[C.n - st.held[0]] + st.held[1]);
    for (const c of st.contacts || []) if (!(st.chord && st.chord.contacts)) list.push(C.tun[C.n - c[0]] + c[1]);
    return list;
  }
  function phrase(cfg, st, built) {
    const mode = st.play || cfg.play || "updown";
    const { C } = built;
    const idOf = (m) => { for (const n of C.notes.values()) if (n.midi === m && !n.bg) return n.id; return null; };
    const ev = [];
    if (mode === "updown" || mode === "up") {
      const pool = [...new Set([...C.notes.values()].filter((n) => !n.bg).map((n) => n.midi))].sort((a, b) => a - b);
      const tp = built.fr.chord ? built.fr.rootPc : built.fr.key.tonicPc;
      let lo = pool.find((m) => pc(m) === tp);
      if (lo === undefined) lo = pool[0];
      let line = pool.filter((m) => m >= lo && m <= lo + 12);
      if (line.length < 5) line = pool;
      const seq = mode === "updown" ? line.concat(line.slice(0, -1).reverse()) : line;
      seq.forEach((m, k) => ev.push({ midi: m, at: 1 + k * 0.5, len: 0.55, vel: 0.85, id: idOf(m) }));
      return { ev, beats: 1 + seq.length * 0.5 + 1 };
    }
    if (mode === "chord" || mode === "held") {
      const ms = chordMidis(cfg, st);
      ev.push({ midis: ms, at: 0, len: 3.6, vel: 0.7, ids: ms.map(idOf) });
      if (st.held) {
        const hm = C.tun[C.n - st.held[0]] + st.held[1];
        ev.push({ midi: hm, at: 2, len: 2, vel: 0.95, id: idOf(hm) });
      }
      if (st.bass) ev.push({ midi: midiOf(st.bass), at: 0, len: 3.6, vel: 0.6 });
      return { ev, beats: 4 };
    }
    if (mode === "seq") {
      for (const [str, f, at, len] of st.seq) {
        const m = C.tun[C.n - str] + f;
        ev.push({ midi: m, at, len: len || 0.5, vel: 0.85, id: `${C.n - str}:${f}` });
      }
      return { ev, beats: Math.max(...st.seq.map((x) => x[2] + (x[3] || 0.5))) + 1 };
    }
    return { ev, beats: 2 };
  }

  /* ---------- the demo's guitar (demo voices v1, 4 Dec 2026) ----------
     A demo names the guitar its subject is played on: `voice` ("clean", "crunch", "heavy") on the lab, or `tones` for a
     switch the lesson is about (HV01: the same chords clean and with gain). Without either it is the instrument in
     hand, as before. The voice is asked for when the demo starts and given back when it stops, so a tap on a neck
     afterwards is the player's own instrument again. */
  const TONE_NAME = { clean: "Clean", crunch: "Crunch", heavy: "High gain" };
  function demoVoice(v) { try { const B = window.IntervalBand; if (B && B.demoVoice) B.demoVoice(v || null); } catch {} }
  /** Run `play` once the demo's guitar has loaded (at once when there is none to load). `still()` says the demo was not
   *  stopped or replaced while it waited. */
  function withVoice(v, api, still, play) {
    const B = window.IntervalBand;
    if (!v || !B || !B.demoVoice || !B.strumReady) { demoVoice(null); return play(); }
    try { api.audio.unlock(); } catch {}
    demoVoice(v);
    let done = false; const go = () => { if (done) return; done = true; if (still()) play(); };
    try { B.strumReady().then(go, go); } catch { go(); }
    setTimeout(go, 4000);
  }

  /* ---------- the neck lab ---------- */
  function neckLab(cfg, api) {
    const saved = memo.get(cfg.id) || {};
    const versions = cfg.versions || [{ id: "only", label: "", states: cfg.states, compare: cfg.compare, shared: cfg.shared }];
    let v = Math.min(saved.v || 0, versions.length - 1);
    let i = Math.min(saved.i || 0, versions[v].states.length - 1);
    let labels = saved.labels || cfg.labels || (api.context.prefs().labels === "degrees" ? "degrees" : "notes");
    let playing = null; // "phrase" | "through" | "diff" | "bed"
    let tone = cfg.tones ? (cfg.tones.includes(saved.tone) ? saved.tone : cfg.tones[0]) : null; // demo voices v1
    const voice = () => tone || cfg.voice || null;
    const sounding = new Set();
    let board = null;
    const root = l("figure", { class: "iv-fig iv-lab", "data-lab": cfg.id, role: "group", "aria-label": cfg.title });
    const head = l("figcaption", { class: "iv-fig-head" });
    const predict = cfg.predict ? l("div", { class: "iv-lab-predict" }) : null;
    const bar = l("div", { class: "iv-lab-bar" });
    const stage = l("div", { class: "iv-fig-stage" });
    const text = l("div", { class: "iv-fig-text" });
    const sr = l("p", { class: "iv-sr", "aria-live": "polite" });
    root.append(head, ...(predict ? [predict] : []), bar, stage, text, sr, l("p", { class: "iv-sr" }, cfg.alt || ""));
    const ver = () => versions[v];
    const st = () => ver().states[i];
    const save = () => memo.set(cfg.id, { i, v, labels, tone });
    const built = () => buildModel(cfg, ver(), i, { labels, sounding, left: api.context.get().hand === "left" });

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
    function playScore(ev, label, beats, kind = "phrase") {
      claim(kind);
      withVoice(voice(), api, () => active === inst && playing === kind, () => api.audio.playScore(ev, {
        tempo: cfg.bpm || 84, owner: "Library", label: `${cfg.title} · ${label}`, place: "library", href: location.hash,
        onStep: (J) => {
          if (J.si !== undefined && J.si !== i) go(J.si, true);
          const ids = J.ids || (J.id ? [J.id] : []);
          if (ids.length) flash(ids);
        },
        onDone: () => { if (active === inst) { active = null; setPlaying(null); demoVoice(null); } },
      }));
    }
    function playPhrase() {
      const b = built();
      const p = phrase(cfg, st(), b);
      const ev = bedEvents(cfg, st(), p.beats).concat(p.ev);
      playScore(ev, st().label, p.beats);
    }
    function playThrough() {
      const states = ver().states;
      let at = 0, ev = [];
      states.forEach((s, k) => {
        const b = buildModel(cfg, ver(), k, { labels, sounding, left: false });
        const p = phrase(cfg, s, b);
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
        const c = b.changed.find((x) => x.s === m.s) || b.changed[0];
        if (c) pairs.push([m, c]);
      }
      if (!pairs.length) return;
      const [m, c] = pairs[0];
      const ev = bedEvents(cfg, st(), 8).concat([
        { midi: m.midi, at: 1, len: 1.6, vel: 0.9, id: `g${m.id}` },
        { midi: c.midi, at: 4, len: 2.4, vel: 0.95, id: c.id },
      ]);
      playScore(ev, `${m.name} then ${c.name}`, 8, "diff");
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
      be(head,
        l("div", { class: "iv-fig-title" }, l("span", { class: "iv-kicker" }, cfg.kicker || "Try it"), l("strong", null, cfg.title)),
        l("div", { class: "iv-fig-actions" },
          cfg.tones ? Ne({ k: `lab-tone-${cfg.id}`, label: cfg.toneLabel || "Sound", size: "is-small", value: tone,
            options: cfg.tones.map((x) => ({ value: x, label: TONE_NAME[x] || x })),
            onChange: (x) => { const was = playing; stop(); tone = x; save(); renderHead(); if (was === "phrase") playPhrase(); } }) : null,
          Ne({ k: `lab-lab-${cfg.id}`, label: "Labels", size: "is-small", value: labels === "degrees" ? "degrees" : "notes",
            options: [{ value: "notes", label: "Names" }, { value: "degrees", label: cfg.degreeWord || "Degrees" }],
            onChange: (x) => { labels = x; save(); draw(); } })));
    }
    function renderPredict() {
      if (!predict) return;
      const d = l("details", null, l("summary", null, cfg.predict.cta || "I’ve guessed. Show me."), l("div", { class: "iv-lab-reveal", html: cfg.predict.a || "" }));
      be(predict, l("p", null, l("b", { class: "iv-kicker", style: "display:block;margin-bottom:2px" }, "Predict first"), l("span", { html: cfg.predict.q })), d);
      d.addEventListener("toggle", () => {
        if (d.open && cfg.predict.state) {
          const k = ver().states.findIndex((s) => s.id === cfg.predict.state);
          if (k >= 0) go(k);
        }
      });
    }
    function renderBar() {
      const states = ver().states;
      const b = built();
      const hasBed = !!(st().bed === undefined ? cfg.bed : st().bed);
      const canDiff = b.changed.length && b.missing.length && hasBed;
      be(bar,
        versions.length > 1 ? l("div", { class: "iv-lab-tabs" }, Ne({ k: `lab-v-${cfg.id}`, label: cfg.versionLabel || "Version", size: "is-small", value: ver().id,
          options: versions.map((x) => ({ value: x.id, label: x.label })),
          onChange: (x) => { stop(); v = versions.findIndex((y) => y.id === x); i = 0; save(); draw(); } })) : null,
        states.length > 1 ? l("div", { class: "iv-lab-tabs" }, Ne({ k: `lab-s-${cfg.id}`, label: cfg.stateLabel || "Example", size: "is-small", value: st().id,
          options: states.map((x) => ({ value: x.id, label: x.label })),
          onChange: (x) => go(states.findIndex((y) => y.id === x)) })) : null,
        l("span", { class: "iv-lab-spacer" }),
        cfg.metric ? metricEl() : null,
        W({ k: `lab-play-${cfg.id}`, label: playing === "phrase" ? "Stop" : cfg.playLabel || "Play", icon: playing === "phrase" ? "stop" : "play", kind: "is-ink is-small",
          onClick: () => (playing === "phrase" ? stop() : playPhrase()) }),
        cfg.through ? W({ k: `lab-thru-${cfg.id}`, label: playing === "through" ? "Stop" : cfg.throughLabel || "Play through", icon: playing === "through" ? "stop" : "play", kind: "is-small",
          onClick: () => (playing === "through" ? stop() : playThrough()) }) : null,
        canDiff ? W({ k: `lab-diff-${cfg.id}`, label: playing === "diff" ? "Stop" : `Hear ${b.missing[0].name} → ${b.changed.find((c) => c.s === b.missing[0].s)?.name || b.changed[0].name}`, icon: playing === "diff" ? "stop" : "play", kind: "is-small",
          onClick: () => (playing === "diff" ? stop() : playDiff()) }) : null,
        hasBed && cfg.hold !== false ? W({ k: `lab-bed-${cfg.id}`, label: playing === "bed" ? "Stop drone" : "Drone", icon: playing === "bed" ? "stop" : "play", kind: "is-small is-quiet",
          title: "Hold the drone, then tap notes on the neck", onClick: () => (playing === "bed" ? stop() : holdBed()) }) : null);
    }
    function metricEl() {
      const states = ver().states;
      let travel = 0;
      for (let k = 1; k < states.length; k++) {
        const a = collect(cfg, states[k - 1]).notes, b = collect(cfg, states[k]).notes;
        for (const p of a.values()) { if (p.bg) continue; const q = [...b.values()].find((x) => !x.bg && x.s === p.s); if (q) travel += Math.abs(q.f - p.f); }
      }
      return l("span", { class: "iv-lab-metric", title: "Total frets moved by the fretting hand, string by string" }, cfg.metric, l("strong", null, `${travel} frets`));
    }
    function renderText() {
      const s = st();
      const b = built();
      const carry = (cfg.carry || []).concat(s.carry || []).map((c, k) =>
        c.patch
          ? W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "fretboard", kind: "is-quiet is-small",
              onClick: () => { stop(); api.carry({ to: c.href, label: c.receipt || c.label, contextPatch: c.patch, why: `from “${cfg.title}”` }); } })
          : W({ k: `lab-go-${cfg.id}-${k}`, label: c.label, icon: c.icon || "fretboard", kind: "is-quiet is-small", href: c.href, onClick: () => stop() }));
      const legend = cfg.legend !== false && (b.changed.length || b.missing.length || s.held)
        ? l("div", { class: "iv-lab-legend", "aria-hidden": "true" },
            l("span", null, l("i", { class: "is-tonic" }), s.root ? "chord root" : "home"),
            b.changed.length || s.held ? l("span", null, l("i", { class: "is-a" }), s.held ? "the held note" : "moved note") : null,
            b.missing.length ? l("span", null, l("i", { class: "is-ghost" }), `where it was in ${ver().states[(ver().compare || cfg.compare) === "prev" ? i - 1 : 0].label}`) : null)
        : null;
      be(text,
        legend,
        s.listen ? l("p", { class: "iv-lab-listen" }, l("b", null, cfg.listenWord || "Listen for"), l("span", { html: s.listen })) : null,
        s.changed || s.stayed ? l("dl", { class: "iv-fig-diff" }, s.changed ? [l("dt", null, "Changed"), l("dd", { html: s.changed })] : null, s.stayed ? [l("dt", null, "Stayed"), l("dd", { html: s.stayed })] : null) : null,
        carry.length ? l("div", { class: "iv-fig-carry" }, carry) : null);
    }
    function draw() {
      renderHead();
      renderBar();
      renderText();
      if (!board) return;
      const m = built().model;
      board.update(m);
      requestAnimationFrame(() => board.fitRange({ from: m.neck.from, to: m.neck.to }));
    }
    const inst = { reset: () => { setPlaying(null); demoVoice(null); } };
    const offT = api.audio.onTransport((t) => {
      if (!root.isConnected && root.__seen) { offT && offT(); return; }
      if (!t.playing && active === inst) { active = null; setPlaying(null); }
    });
    const offC = api.context.subscribe((e) => {
      if (!root.isConnected && root.__seen) { offC && offC(); return; }
      if (e && (e.kind === "prefs" || String(e.kind).startsWith("context"))) board && draw();
    });
    renderPredict();
    draw();
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting) || board) return;
      board = tt(stage, {
        onCell: (s, f) => {
          const m = built().model;
          const midi = m.inst.tuning[s] + f;
          api.audio.audition(midi);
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
    const predict = cfg.predict ? l("div", { class: "iv-lab-predict" }) : null;
    const bar = l("div", { class: "iv-lab-bar" });
    const grid = l("div", { class: "iv-pulse", role: "img" });
    const text = l("div", { class: "iv-fig-text" });
    root.append(head, ...(predict ? [predict] : []), bar, grid, text, l("p", { class: "iv-sr" }, cfg.alt || ""));
    const st = () => cfg.states[i];
    const save = () => memo.set(cfg.id, { i, bpm });
    const inst = { reset: () => { playing = false; now = -1; renderBar(); renderGrid(); demoVoice(null); } };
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
      // demo voices v1: a layer whose sound is "chug" (the palm on the bridge) or "open" (the hand lifted) is a guitar
      // playing `guitar` (note names, a power chord by default), and a grouping demo with `guitar` set is strokes too:
      // muted between the accents, open on them. An accent is a harder stroke, which a driven guitar turns into level.
      const gm = (cfg.guitar || ["E2", "B2"]).map(midiOf);
      const stroke = (snd, acc) => ({ midis: gm, vel: acc ? 0.96 : snd === "open" ? 0.8 : 0.62, mute: snd === "chug" ? 0.88 : 0, dur: (60 / bpm) * (snd === "chug" ? 0.9 : 1.6), down: true });
      withVoice(cfg.voice || null, api, () => active === inst && playing, () => api.audio.startTransport({
        owner: "Library", label: () => `${cfg.title} · ${st().label}`, place: "library", href: location.hash,
        stepsPerBeat: 1, beatsPerBar: N(), tempo: () => bpm,
        steps: (barN, step) => {
          const out = [];
          const layered = !!st().layers;
          layers().forEach((L, li) => {
            const acc = (L.accents || []).includes(step), hit = (L.hits || []).includes(step);
            if (!hit && !acc) return;
            const snd = acc ? L.accentSound || L.sound : L.sound;
            if (snd === "chug" || snd === "open") { out.push(stroke(snd, acc)); return; }
            if (!layered && cfg.guitar) { out.push(stroke(acc ? "open" : "chug", acc)); return; }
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
      }));
    }
    function renderHead() {
      be(head, l("div", { class: "iv-fig-title" }, l("span", { class: "iv-kicker" }, cfg.kicker || "Try it"), l("strong", null, cfg.title)));
    }
    function renderPredict() {
      if (!predict) return;
      be(predict, l("p", null, l("b", { class: "iv-kicker", style: "display:block;margin-bottom:2px" }, "Predict first"), l("span", { html: cfg.predict.q })),
        l("details", null, l("summary", null, cfg.predict.cta || "I’ve guessed. Show me."), l("div", { class: "iv-lab-reveal", html: cfg.predict.a || "" })));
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
        s.listen ? l("p", { class: "iv-lab-listen" }, l("b", null, cfg.listenWord || "Listen for"), l("span", { html: s.listen })) : null,
        carry.length ? l("div", { class: "iv-fig-carry" }, carry) : null);
    }
    const offT = api.audio.onTransport((t) => {
      if (!root.isConnected && root.__seen) { offT && offT(); return; }
      root.__seen = root.__seen || root.isConnected;
      if (!t.playing && active === inst) { active = null; inst.reset(); }
    });
    renderHead(); renderPredict(); renderBar(); renderGrid(); renderText();
    return root;
  }

  function checkBlock(b) {
    return l("details", { class: "iv-check" }, l("summary", null, b.label || "Check your answer"), l("div", { html: b.html }));
  }

  return {
    render(block, api) {
      injectCss();
      try {
        if (block.t === "check") return checkBlock(block);
        if (block.kind === "pulse") return pulseLab(block, api);
        return neckLab(block, api);
      } catch (err) {
        console.warn("Interval lab failed", block && block.id, err);
        return l("div", { class: "iv-lab-fallback" }, block.alt || "This demonstration couldn’t load here; the text around it describes what it shows.");
      }
    },
  };
};
