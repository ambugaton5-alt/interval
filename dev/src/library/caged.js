/* Follow the light: the CAGED exercise (24 Dec 2026).
   One line up the neck, through the five shapes of a chord or the chords of a song. It is played on the app's own neck:
   the study light rests on the shape your hand is in and moves on a beat before you do, the ink draws the line that
   carries you into the next one, and a note lights only when it sounds. Nothing is asked, scored or timed.
   Loaded by ivStudyLoad (module 07) for #/library/practice?step=caged. The music below has no page and no sound in it
   (window.IVCagedMusic); dev/tests/caged.mjs checks it in every key. */
"use strict";
(function () {
  /* ── the music ── */
  const mod = (a, n = 12) => ((a % n) + n) % n;
  const ALONG = ["C", "A", "G", "E", "D"], ACROSS = ["E", "A", "D", "G", "C"];
  const x = null;
  // Frets counted from the open chord, low string first. [major, minor]. The minor C and G leave out or move the one
  // note a hand can't reach.
  const GRIP = {
    C: [[x, 3, 2, 0, 1, 0], [x, 3, 1, 0, 1, x]], A: [[x, 0, 2, 2, 2, 0], [x, 0, 2, 2, 1, 0]], G: [[3, 2, 0, 0, 0, 3], [3, 1, 0, 0, 3, 3]],
    E: [[0, 2, 2, 1, 0, 0], [0, 2, 2, 0, 0, 0]], D: [[x, x, 0, 2, 3, 2], [x, x, 0, 2, 3, 1]],
  };
  const LOW = { C: 1, A: 1, G: 0, E: 0, D: 2 };                             // the string of each shape's lowest root
  // One hand position of the major scale round each shape, counted the same way.
  const BOX = {
    C: [[0, 1, 3], [0, 2, 3], [0, 2, 3], [0, 2], [0, 1, 3], [0, 1, 3]], A: [[0, 2], [-1, 0, 2], [-1, 0, 2], [-1, 1, 2], [0, 2, 3], [0, 2]],
    G: [[0, 2, 3], [0, 2, 3], [0, 2], [-1, 0, 2], [0, 1, 3], [0, 2, 3]], E: [[-1, 0, 2], [-1, 0, 2], [-1, 1, 2], [-1, 1, 2], [0, 2], [-1, 0, 2]],
    D: [[0, 2, 3], [0, 2], [-1, 0, 2], [-1, 0, 2], [0, 2, 3], [0, 2, 3]],
  };
  const LET = "CDEFGAB", LPC = [0, 2, 4, 5, 7, 9, 11], STEP = [1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 7];
  const DEG = ["R", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];
  const MAJ = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"], MIN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
  const pcOf = n => mod(LPC[LET.indexOf(n[0])] + [...n.slice(1)].reduce((a, c) => a + (c === "♯" || c === "#" ? 1 : -1), 0));
  function above(name, semis) {
    const i = mod(LET.indexOf(name[0]) + STEP[mod(semis)] - 1, 7), pc = mod(pcOf(name) + semis), d = mod(pc - LPC[i] + 6) - 6;
    return Math.abs(d) < 2 ? LET[i] + ["♭", "", "♯"][d + 1] : (d < 0 ? MAJ : MIN)[pc];
  }
  const chord = (name, minor) => ({ name, minor: !!minor, pc: pcOf(name), text: name + (minor ? "m" : "") });
  const STANDARD = { midi: [40, 45, 50, 55, 59, 64], from: 0, top: 17 };

  function form(c, shape, base, T = STANDARD) {
    const notes = [];
    GRIP[shape][+c.minor].forEach((o, s) => {
      if (o === null) return;
      const f = base + o, midi = T.midi[s] + f, d = mod(midi - c.pc);
      notes.push({ s, f, midi, deg: DEG[d], name: above(c.name, d), root: d === 0 });
    });
    const fr = notes.map(n => n.f);
    return { shape, base, c, notes, lo: Math.min(...fr), hi: Math.max(...fr), roots: notes.filter(n => n.root), T };
  }
  /* every place the chord's five shapes fit, from the nut up */
  function forms(c, T = STANDARD) {
    const out = [];
    for (const sh of ALONG) for (let b = mod(c.pc - T.midi[LOW[sh]] - GRIP[sh][0][LOW[sh]]); b <= T.top; b += 12) {
      const f = form(c, sh, b, T);
      if (f.lo >= T.from && f.hi <= T.top) out.push(f);
    }
    return out.sort((a, b) => a.base - b.base || a.lo - b.lo);
  }
  const shared = (a, b) => a.roots.filter(p => b.roots.some(q => q.s === p.s && q.f === p.f));
  const nextDown = sh => ALONG[(ALONG.indexOf(sh) + 4) % 5];
  const KEEP = { penta: [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10]], scale: [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]] };

  /* what the hand can play without moving: the chord, its pentatonic or its scale. `key` (pitch classes) keeps a scale in
     the song's key instead of the chord's own */
  function around(f, kind, key) {
    const c = f.c, T = f.T;
    if (kind === "chord") return [...f.notes].sort((a, b) => a.midi - b.midi || a.s - b.s);
    const put = (s, fr) => { const midi = T.midi[s] + fr, d = mod(midi - c.pc); return { s, f: fr, midi, deg: DEG[d], name: above(c.name, d), root: d === 0 }; };
    const out = new Map();
    if (kind === "scale" && key) {
      for (let s = 0; s < 6; s++) for (let fr = Math.max(T.from, f.lo - 1); fr <= f.hi + 1 && fr <= T.top + 1; fr++) {
        const n = put(s, fr); if (!key.includes(mod(n.midi))) continue;
        const old = out.get(n.midi), mid = (f.lo + f.hi) / 2; if (!old || Math.abs(fr - mid) < Math.abs(old.f - mid)) out.set(n.midi, n);
      }
      return [...out.values()].sort((a, b) => a.midi - b.midi);
    }
    let sh = f.shape, base = f.base;
    if (c.minor) { sh = nextDown(sh); base = mod(c.pc + 3 - T.midi[LOW[sh]] - GRIP[sh][0][LOW[sh]]); while (base < f.base - 5) base += 12; while (base > f.base + 6) base -= 12; }
    BOX[sh].forEach((l, s) => l.forEach(o => {
      let S = s, F = base + o;
      if (F < T.from) { if (!S) return; F += T.midi[S] - T.midi[S - 1]; S--; }
      const n = put(S, F); if (KEEP[kind][+c.minor].includes(mod(n.midi - c.pc)) && F <= T.top + 1) out.set(n.midi, n);
    }));
    return [...out.values()].sort((a, b) => a.midi - b.midi);
  }

  /* The line out of one shape: up to a bar of eighths that arrives on a root of the next shape, on its first beat.
     It runs one way if it can. With only chord tones to use it goes over the top, or under, and comes back. */
  function line(a, b, kind, key) {
    const l = around(a, kind, key), same = shared(a, b), ends = same.length ? same : b.roots, up = b.base > a.base || (b.base === a.base && b.lo >= a.lo);
    let best = null;
    for (const t of ends) {
      const under = l.filter(n => n.midi < t.midi), over = l.filter(n => n.midi > t.midi).reverse();
      const at = n => Math.abs(n.f - t.f) + 2 * Math.max(0, Math.abs(n.s - t.s) - 1) + Math.max(0, Math.abs(n.midi - t.midi) - 4);
      const tries = [[under.slice(-8), up ? .2 : 0], [over.slice(-8), up ? 0 : .2]];
      if (kind === "chord") {                                               // over the top and back down, or under and back up
        const top = [...l].reverse();
        for (let k = 0; k < l.length - 1; k++) { const p = [...l.slice(k), ...over.slice(1)]; if (p.length <= 8 && over.length > 1) tries.push([p, -.6]); }
        for (let k = 0; k < l.length - 1; k++) { const p = [...top.slice(k), ...under.slice(1)]; if (p.length <= 8 && under.length > 1) tries.push([p, -.6]); }
      }
      for (const [p, taste] of tries) { if (!p.length) continue; const score = Math.min(p.length, 8) + taste - .7 * at(p[p.length - 1]); if (!best || score > best.score) best = { score, notes: p, end: t }; }
    }
    return { notes: best.notes, end: best.end, rest: (8 - best.notes.length) / 2, stays: same.length > 0 };
  }

  const mid = f => (f.lo + f.hi) / 2, FUSS = { E: 0, A: 0, D: .12, C: .16, G: .3 };
  function nearest(home, c, T) {
    let best = null, cost = 99;
    for (const f of forms(c, T)) { const k = Math.abs(f.base - home.base) + .3 * (Math.max(home.lo - f.lo, 0) + Math.max(f.hi - home.hi, 0)) + FUSS[f.shape]; if (k < cost) { cost = k; best = f; } }
    return best;
  }
  /* the round trip, as shapes in order: [C A G E D C D E G A] */
  function lap({ chords, way, at = 0, T = STANDARD }) {
    if (chords.length === 1) {
      const six = forms(chords[0], T).slice(0, 6); if (way === "two") { const i = Math.min(at, six.length - 2); return [six[i], six[i + 1]]; }
      return [...six, ...six.slice(1, -1).reverse()];
    }
    if (way === "two") {
      const first = forms(chords[0], T), home = first[Math.min(at, first.length - 1)]; return chords.map((c, i) => i ? nearest(home, c, T) : home);
    }
    // Climb: always the next place up. Turn round where the neck ends, and close the loop where it began.
    const out = []; let here = forms(chords[0], T)[0], dir = 1, laps = 0; out.push(here);
    for (let n = 1; n < 64; n++) {
      const c = chords[n % chords.length], all = forms(c, T), go = d => all.filter(f => d * (mid(f) - mid(here)) > .4).sort((p, q) => d * (mid(p) - mid(q)))[0];
      let f = go(dir); if (!f) { dir = -dir; laps++; f = go(dir) || nearest(here, c, T); }
      if (laps >= 2 && n % chords.length === 0) break; here = f; out.push(f);
    }
    return out;
  }
  function parse(text) {
    const good = [], bad = [];
    for (const w of String(text).replace(/[|,;–—]/g, " ").split(/\s+/).filter(w => w && w !== "-")) {
      const m = /^([A-Ga-g])([#♯b♭]?)(.*)$/.exec(w), rest = m && m[3].split("/")[0];
      if (!m || /dim|°|o7|ø|m7b5|aug|\+|sus|^5$/i.test(rest)) { bad.push(w); continue; }
      good.push(chord(m[1].toUpperCase() + m[2].replace("#", "♯").replace("b", "♭"), /^(m(?!aj)|min|-)/.test(rest)));
    }
    return { good, bad };
  }
  /* the seven notes the chords have most in common with, for a scale that stays in the song's key */
  function keyOf(chords) {
    let best = 0, top = -1;
    for (let k = 0; k < 12; k++) {
      const set = KEEP.scale[0].map(d => mod(d + k)); let n = 0;
      chords.forEach((c, i) => { const all = [0, c.minor ? 3 : 4, 7].every(d => set.includes(mod(c.pc + d))); n += all ? 2 : 0; if (i === 0 && (c.pc === k && !c.minor || c.minor && mod(c.pc + 3) === k)) n += 1; });
      if (n > top) { top = n; best = k; }
    }
    return KEEP.scale[0].map(d => mod(d + best));
  }
  const music = { mod, ALONG, ACROSS, GRIP, MAJ, MIN, chord, form, forms, shared, around, line, nearest, lap, parse, keyOf, STANDARD, pcOf, above };
  globalThis.IVCagedMusic = music;
  if (typeof document === "undefined") return;

  /* ── the page ── */
  const KEY = "interval.caged", OWNER = "Follow the light";
  const START = { text: "C", way: "all", at: 0, spot: null, line: "penta", guitar: "trade", show: "all", backing: "bass", bpm: 76 };
  const PICK = { way: ["all", "two"], line: ["chord", "penta", "scale"], guitar: ["trade", "on", "off"], show: ["all", "shape", "light"], backing: ["click", "bass", "band"] };

  window.IVCaged = function ({ l, W, Be, ivPinButton }) {
    const H = window.IVHost, menu = H.menu;
    function mount(view, api, query) {
      const st = Object.assign({}, START); try { Object.assign(st, JSON.parse(window.IntervalStore.get(KEY) || "{}")); } catch {}
      for (const k in PICK) if (!PICK[k].includes(st[k])) st[k] = START[k];
      if (query.chords && parse(query.chords).good.length) st.text = parse(query.chords).good.map(c => c.text).join(" ");
      if (typeof st.text !== "string" || !parse(st.text).good.length) st.text = "C"; if (!(st.bpm >= 40 && st.bpm <= 180)) st.bpm = 76;
      const keep = () => { try { window.IntervalStore.set(KEY, JSON.stringify(st)); } catch {} };
      const inst = () => window.IntervalInstruments.current(api.context.get());
      const fits = () => { const i = inst(); return !!(i.caged || i.strings === 6 && [5, 5, 5, 4, 5].every((d, s) => i.midi[s + 1] - i.midi[s] === d)); };
      const table = () => { const i = inst(); return { midi: i.midi, from: i.capo || 0, top: Math.min(17, i.frets - 1) }; };

      let board, path = [], key = null, i = 0, yours = false, bar = 0, ahead = false, playing = false, counting = false, scene = null;
      const chords = () => parse(st.text).good, single = () => chords().length === 1;
      function plan() {
        const cs = chords(), T = table(); if (cs.length > 1 && !(st.spot >= 0 && st.spot !== null)) { const f = forms(cs[0], T); st.spot = f.reduce((b, x, n) => Math.abs(x.base - 5) < Math.abs(f[b].base - 5) ? n : b, 0); }
        path = lap({ chords: cs, way: st.way, at: cs.length > 1 ? st.spot : st.at, T }); key = cs.length > 1 ? keyOf(cs) : null; i = Math.min(i, path.length - 1);
      }
      const leg = n => { const a = path[mod(n, path.length)], b = path[mod(n + 1, path.length)]; return { a, b, run: line(a, b, st.line, key) }; };

      /* ── the neck ── raised is what to play, print is everything else. The light follows the printed hand position */
      function draw() {
        const I = inst(), L = leg(i), { a, b, run } = L, all = forms(a.c, table()), notes = new Map();
        const put = (n, o) => { const id = n.s + ":" + n.f; notes.set(id, Object.assign({ id, s: n.s, f: n.f, midi: n.midi, kind: "note", label: "", sub: "", title: "" }, notes.get(id), o)); };
        const root = n => n.root ? "diamond" : undefined, here = ahead ? b : a;
        if (st.show !== "light") {
          for (const f of all) for (const n of f.notes) put(n, { label: n.name, shape: root(n), dim: true, mini: true });
          if (st.line !== "chord") for (const n of around(a, st.line, key)) put(n, { label: n.name, shape: root(n), dim: false, mini: false, available: true });
          for (const n of a.notes) put(n, { label: n.name, shape: root(n), dim: false, mini: false, available: false });
          const e = run.end; put(e, { label: e.name, shape: "diamond", dim: false, mini: false, available: notes.get(e.s + ":" + e.f)?.available ?? !a.notes.some(n => n.s === e.s && n.f === e.f), ring: "next" });
        }
        // The contour is what the light rests on. With only the light, it is the hand's frets and says nothing of the shape.
        const hull = (f, id, tone) => ({ id, tone, label: "", points: st.show === "light" ? [[0, f.lo], [0, f.hi], [I.strings - 1, f.hi], [I.strings - 1, f.lo]].map(([s, f]) => ({ s, f })) : f.notes.map(n => ({ s: n.s, f: n.f })) });
        const spans = all.map((f, k) => ({ f, k }));
        const next = { ...{ label: `${a.c.text}, ${a.shape} shape` }, labelMode: "notes", selectString: false, question: false,
          inst: { strings: I.strings, tuning: I.tuning.id || I.tuning, frets: I.frets, capo: I.capo || 0 }, neck: { from: 0, to: I.frets }, orientation: "h", leftHanded: api.context.get().hand === "left",
          fretNumbers: "physical", stringNumbers: true, stringNames: I.midi.map(m => MAJ[mod(m)]), notes: [...notes.values()],
          regions: [], hulls: [hull(here, "here", "bxf-" + here.shape), ...(st.show === "light" || Math.abs(a.base - b.base) < 2 ? [] : [hull(ahead ? a : b, "next", "bxn-" + (ahead ? a : b).shape)])],
          steps: [], barres: [], badges: [], marks: [], annotations: [], rail: null, isolate: null, activeString: null,
          links: st.show === "all" ? [{ id: "line" + i % 2, kind: "route", points: [...run.notes, run.end].map(n => ({ s: n.s, f: n.f })), arrow: true, tone: "path" }] : [],
          ribbons: spans.map(({ f, k }) => ({ id: "at" + f.base + f.shape, from: Math.round(mid(f)), to: Math.round(mid(f)), chip: true, label: f.shape, span: [f.lo, f.hi], title: `${f.shape} shape, frets ${f.lo} to ${f.hi}`, tone: "bx-" + f.shape, active: f.base === here.base && f.shape === here.shape, row: k % 2 })),
          study: "grip", stringSpacing: innerWidth >= 1100 && innerHeight >= 800 ? Math.min(80, Math.round((innerHeight - 400) / 7)) : undefined,
          describe: (s, f) => { const n = notes.get(s + ":" + f); return `String ${I.strings - s}, ${f ? "fret " + f : "open"}${n ? ": " + n.label : ""}`; } };
        scene = next; board.update(next);
      }

      /* ── words ── */
      const now = l("strong"), then = l("span"), say = l("p", { class: "cg-say", "aria-live": "polite" }), beats = l("span", { class: "cg-beats", "aria-hidden": "true" }, [0, 1, 2, 3].map(() => l("i")));
      const turn = l("small");
      const str = n => inst().strings - n.s;
      function words() {
        const { a, b, run } = leg(i), one = single(), on = `string ${str(run.end)}`;
        now.textContent = one ? `${a.shape} shape` : a.c.text; then.textContent = one ? `next, ${b.shape}` : `${a.shape} shape · next chord, ${b.c.text}`;
        turn.textContent = counting ? "Count in" : playing ? (yours ? "Your turn" : st.guitar === "trade" ? "The guitar’s turn" : st.guitar === "on" ? "Play along" : "Play") : hearing() ? "Take your time" : "";
        say.textContent = st.show === "light" ? `Your frets are in the light. Play ${a.c.text} there, then find your own way to the next patch.`
          : !playing && hearing() ? `Play the line. When you land on ${on}, fret ${run.end.f}, the light moves on.`
          : one ? `Play the chord, then run the line to ${on}, fret ${run.end.f}. The ${b.shape} shape starts on that same note.`
          : `Play ${a.c.text}, then run the line to ${on}, fret ${run.end.f}. That’s the root of ${b.c.text}, in the ${b.shape} shape.`;
      }
      const tick = n => [...beats.children].forEach((e, k) => e.classList.toggle("on", k === n));

      /* ── sound ── one clock, laid down a little ahead. Every note names its string and fret, so the neck lights with it */
      const B = window.IntervalBand; let timer = 0, frame = 0, began = 0, at = 0, pos = 0, slot = null, seen = [];
      const ctx = () => B.clock.ctx, contact = n => ({ board: board.el.querySelector(".udf-scroller"), s: n.s, f: n.f });
      const kinds = () => st.guitar === "trade" ? 2 : 1;                    // each leg once, or once for the guitar and once for you
      function lay() {
        if (!playing || !ctx()) return; const T0 = ctx().currentTime;
        while (at < T0 + (document.hidden ? 1.5 : .6)) {
          const spb = 60 / st.bpm, t = at, q = mod(pos, 4), b = Math.floor(pos / 4), gone = t < T0 - .03;   // a beat the page was too busy to lay is dropped, never played late
          if (pos === 0) { const s = slot, L = s.L = leg(s.i); seen.push([t, () => { counting = false; i = mod(s.i, path.length); yours = s.yours; bar = 0; ahead = false; draw(); words(); }]); void L; }
          if (pos === 4) seen.push([t, () => { bar = 1; }]);
          // The light goes first, a beat before you. When it's your turn at the same line, it stays.
          if (pos === 7 && (kinds() === 1 || slot.yours)) seen.push([t, () => { ahead = true; draw(); }]);
          seen.push([t, () => { tick(q); api.audio.update({ beat: q }); }]);
          const loud = st.guitar === "on" || st.guitar === "trade" && !slot?.yours;
          if (!gone && (pos < 0 || st.backing !== "band")) B.drum(q ? "click" : "accent", 0, pos < 0 ? .7 : q ? .28 : .42, t);
          if (pos >= 0 && !gone) {
            const { a, run } = slot.L;
            if (st.backing === "band") { if (q % 2 === 0) B.drum("kick", 0, q ? .6 : .78, t); else B.drum("snare", 0, .55, t); B.drum("hat", 0, .42, t); B.drum("hat", 0, .26, t + spb / 2); }
            if (st.backing !== "click" && q % 2 === 0) low(a.c.pc, t, spb * 1.8, q ? .62 : .78);
            if (loud && pos === 0) strum(a, t, spb * 3.4, .72); if (loud && pos === 2) strum(a, t + spb / 2, spb * 1.4, .42);
            if (loud && b === 1) run.notes.forEach((n, k) => { const w = run.rest + k * .5; if (w >= q && w < q + 1) B.note(n.midi, 0, { at: t + (w - q) * spb, vel: k % 2 ? .62 : .76, dur: spb * .62, str: n.s, contact: contact(n) }); });
          }
          pos++; at = t + spb;
          if (pos >= 8) { slot = kinds() === 2 && !slot.yours ? { i: slot.i, yours: true } : { i: slot.i + 1, yours: st.guitar === "off" }; pos = 0; }
        }
      }
      const strum = (f, t, dur, vel) => B.strum(f.notes.map(n => n.midi), 0, { at: t, vel, dur, down: true, strings: f.notes.map(n => n.s), contact: { board: board.el.querySelector(".udf-scroller"), positions: f.notes.map(n => ({ s: n.s, f: n.f })), dir: 1 } });
      function low(pc, t, dur, vel) { const n = 28 + mod(pc - 28), f = B.clock.frameAt(t); B.transport.post({ type: "events", gen: B.transport.gen, list: [{ inst: "bass", k: "on", n, v: vel, art: "pluck", f }, { inst: "bass", k: "off", n, f: f + Math.round(dur * B.clock.sr) }] }); }
      function look() { if (!playing) return; const t = ctx().currentTime - (window.IntervalFeel?.audioLatency?.(ctx()) || 0); while (seen.length && seen[0][0] <= t) seen.shift()[1](); frame = requestAnimationFrame(look); }
      async function play() {
        if (playing) return stop(); if (!api.context.prefs().sound) return api.receipt({ text: "Sound is off", detail: "Turn sound on in the volume controls." });
        if (api.audio.isPlaying()) api.audio.stopAll(60); B.unlock();
        playing = counting = true; ahead = false; bar = 0; yours = st.guitar === "off"; paint(); words(); const mine = play.id = {};
        if (st.backing !== "click") await B.ensureSounds({ drums: { on: true, kit: B.prefs.players.drums.kit, vol: .8 }, bass: { on: true, voice: "finger", vol: .8 }, gtr: { on: false }, keys: { on: false }, synth: { on: false } }, 2500).catch(() => {});
        for (let n = 0; n < 40 && !B.note(0, 0, { vel: 0 }) && play.id === mine; n++) await new Promise(r => setTimeout(r, 60));
        if (play.id !== mine || !playing) return; if (!ctx()) return stop();
        api.audio.adopt({ owner: OWNER, label: chords().map(c => c.text).join(" "), place: "library", beats: 4, beat: -1, href: location.hash, tempo: st.bpm }, () => ended());
        seen = []; slot = { i, yours: st.guitar === "off" }; pos = -4; at = began = ctx().currentTime + .15; clearInterval(timer); timer = setInterval(lay, 25); cancelAnimationFrame(frame); frame = requestAnimationFrame(look); lay();
      }
      function ended() { if (!playing) return; playing = counting = false; play.id = null; clearInterval(timer); cancelAnimationFrame(frame); seen = []; ahead = false; bar = 0; tick(-1); try { B.stopNotes(60); } catch {} paint(); draw(); words(); }
      function stop() { if (api.audio.current()?.owner === OWNER && api.audio.isPlaying()) api.audio.stopAll(); ended(); }

      /* ── listening ── with Listen on, what you play lights the neck where your hand is. With the band stopped the light
         waits: it moves on when you land on the note that starts the next shape. Nothing is judged or kept */
      const hearing = () => { try { return !!window.IntervalListen?.getState?.().active; } catch { return false; } };
      let heard = new Set();
      function hear(ev) {
        const d = ev.detail || {}; if (d.type === "state") return words(); if (d.type !== "noteOn" || !Number.isFinite(d.midi) || playing && st.guitar !== "off" && !yours || counting) return;
        const { a, b, run } = leg(i), here = ahead ? b : a, near = [...run.notes, run.end, ...a.notes].find(n => n.midi === d.midi);
        let spot = near; if (!spot) { const I = inst(), all = I.midi.map((m, s) => ({ s, f: d.midi - m })).filter(n => n.f >= (I.capo || 0) && n.f <= I.frets); spot = all.sort((p, q) => Math.abs(p.f - mid(here)) - Math.abs(q.f - mid(here)))[0]; }
        const c = ctx() || window.IntervalBand.transport?.ctx; if (spot && c) window.IntervalNib?.local?.(c, c.currentTime, .7, Math.max(.35, d.vel || .6), contact(spot));
        if (playing) return; if (run.notes.some(n => n.midi === d.midi)) heard.add(d.midi);
        if (d.midi === run.end.midi && heard.size >= Math.min(3, run.notes.length)) { i = mod(i + 1, path.length); draw(); words(); heard = new Set(); }
      }

      /* ── controls ── */
      const bars = l("div", { class: "cg-set" }), main = W({ k: "caged-play", label: "Play", icon: "play", kind: "is-primary", onClick: play }); main.dataset.main = "";
      const steps = l("div", { class: "cg-steps" }), tempo = l("div", { class: "cg-tempo" });
      function change(patch, again) { const was = playing; if (was && again) stop(); Object.assign(st, patch); keep(); plan(); controls(); draw(); words(); if (was && again) play(); }
      const pick = (k, label, options) => menu({ k: "caged-" + k, label, value: st[k], options: options.map(([value, text, hint]) => ({ value, label: text, hint })), onChange: v => { change({ [k]: v }, false); bars.querySelector(`[data-k="caged-${k}-pop"] summary`)?.focus(); } });
      /* the song you have open, a section at a time, in chords these shapes can play */
      function songs() {
        try {
          const spec = window.IntervalBand.jamSpec(), song = spec?.song, home = pcOf(song.key.tonic.replace("b", "♭").replace("#", "♯")), flat = /♭|b|^F$/.test(song.key.tonic) || song.key.mode === "minor" && /^[CDFG]$/.test(song.key.tonic), seen = new Set();
          return song.sections.map(x => {
            const cs = []; for (const bar of x.chords || []) for (const c of bar) { if (/dim|aug|sus|b5|^5$/.test(c.q || "")) continue; const pc = mod(home + c.root), t = (flat ? MAJ : MIN)[pc].replace(/^G♯$/, "A♭") + (/^(min|m(?!aj))/.test(c.q || "") ? "m" : ""); if (cs[cs.length - 1] !== t) cs.push(t); }
            if (cs.length > 1 && cs[0] === cs[cs.length - 1]) cs.pop(); return { name: x.name || "Section", text: cs.slice(0, 16).join(" ") };
          }).filter(x => x.text && !seen.has(x.text) && seen.add(x.text)).slice(0, 5).map(x => ({ value: x.text, label: x.text, hint: `${spec.title || "This song"}, ${x.name.toLowerCase()}` }));
        } catch { return []; }
      }
      let typing = false;
      function field() {
        const done = e => { if (!typing) return; typing = false; const { good, bad } = parse(e.target.value); if (bad.length) api.receipt({ text: `Left out ${bad.join(", ")}`, detail: "These are major and minor shapes only." }); i = 0; change(good.length ? { text: good.map(c => c.text).join(" "), spot: null } : {}, true); };
        return l("input", { type: "text", value: st.text, placeholder: "C, or C Am F G", "aria-label": "One chord, or a few", autocomplete: "off", spellcheck: "false", onblur: done, onkeydown: e => { e.stopPropagation(); if (e.key === "Enter") e.target.blur(); if (e.key === "Escape") { typing = false; controls(); } } });
      }
      function controls() {
        const one = single(), mine = songs();
        const list = [{ sep: "One chord, up the neck" }, ...["C", "G", "D", "A", "E", "F", "Am", "Em", "Dm", "Bm"].map(v => ({ value: v, label: v })),
          ...(mine.length ? [{ sep: "The song you have open" }, ...mine] : []), { sep: "A few chords" }, ...["C Am F G", "G D Em C", "Em C G D", "Am F C G"].filter(v => !mine.some(m => m.value === v)).map(v => ({ value: v, label: v })),
          { value: "own", label: "Type your own…" }];
        bars.replaceChildren(typing ? field() : menu({ k: "caged-text", label: "Chords", value: st.text, show: st.text, options: list, onChange: v => { if (v === "own") { typing = true; controls(); bars.querySelector("input").select(); return; } i = 0; change({ text: v, spot: null }, true); } }),
          pick("line", "Line", [["chord", "Chord notes"], ["penta", "Pentatonic"], ["scale", "Whole scale"]]),
          pick("guitar", "Guitar", [["trade", "Takes turns", "It plays the line, then you do"], ["on", "Plays along"], ["off", "Silent"]]),
          pick("show", "On the neck", [["all", "Shape and line"], ["shape", "Shape only"], ["light", "Only the light", "You remember the rest"]]),
          pick("backing", "Backing", [["click", "Click"], ["bass", "Click and bass"], ["band", "Bass and drums"]]));
        steps.replaceChildren(H.segmented({ k: "caged-way", label: "How far", value: st.way, options: [{ value: "all", label: one ? "Whole neck" : "Climb the neck" }, { value: "two", label: one ? "Two shapes" : "Stay in one place" }], onChange: v => { i = 0; change({ way: v }, true); } }),
          W({ k: "caged-back", title: st.way === "two" ? "Lower on the neck (←)" : "Back a shape (←)", icon: "back", kind: "is-quiet", onClick: () => move(-1) }), W({ k: "caged-on", title: st.way === "two" ? "Higher on the neck (→)" : "On a shape (→)", icon: "next", kind: "is-quiet", onClick: () => move(1) }));
        tempo.replaceChildren(W({ k: "caged-slow", label: "−", title: "Slower", kind: "is-quiet", onClick: () => pace(-4) }), l("b", null, String(st.bpm)), l("span", null, "bpm"), W({ k: "caged-fast", label: "+", title: "Faster", kind: "is-quiet", onClick: () => pace(4) }));
      }
      const pace = d => { st.bpm = Math.max(40, Math.min(180, st.bpm + d)); keep(); tempo.querySelector("b").textContent = st.bpm; };
      function move(d) {
        const was = playing; if (was) stop();
        if (st.way === "two") { const n = forms(chords()[0], table()).length; if (!single()) st.spot = mod((st.spot || 0) + d, n); else st.at = mod(st.at + d, 5); i = 0; plan(); keep(); } else i = mod(i + d, path.length);
        draw(); words(); if (was) play();
      }
      function paint() { main.querySelector(".iv-btn-t").textContent = playing ? "Stop" : "Play"; const ic = main.querySelector(".iv-btn-t").previousElementSibling; ic?.replaceWith(Be(playing ? "stop" : "play")); api.room?.setStudy?.({ el: page, title: OWNER, sub: chords().map(c => c.text).join(" ") }); }

      const tabs = l("nav", { class: "iv-itabs", "aria-label": "Practice" }, H.studies.map(s => l("a", { "data-k": "study-" + (s.step || "minor"), href: s.href, title: s.hint, "aria-current": s.step === "caged" ? "page" : null }, s.name)));
      const outside = api.visit?.outside?.("#/library/practice") || { label: "Library", href: "#/library" };
      const top = window.IVRoom?.on && !window.IVRoom.desk ? void queueMicrotask(() => api.setLocalNav("library", tabs)) : l("div", { class: "is-top" }, W({ k: "lib-back", label: outside.label, icon: "back", kind: "is-small is-quiet", href: outside.href }), tabs, ivPinButton());
      const host = l("div", { class: "iv-ln-neck cg-neck" });
      const page = l("section", { class: "iv-study is-caged", "aria-label": "Practice" }, top, host,
        l("div", { class: "cg-foot" }, l("div", { class: "cg-now" }, l("div", { class: "cg-line" }, now, then), l("div", { class: "cg-count" }, beats, turn), say),
          l("div", { class: "cg-keys" }, l("div", { class: "cg-go" }, main, steps, tempo), bars)));
      view.replaceChildren(page);
      if (!fits()) { host.replaceWith(l("p", { class: "cg-say" }, "These five shapes belong to a six-string guitar tuned the usual way. Choose that instrument to use this page.")); return () => {}; }
      board = H.neck(host, { onCell: (s, f) => api.audio.audition(inst().midi[s] + f, { contact: { board: host.querySelector(".udf-scroller"), s, f } }), onRibbon: id => { const n = path.findIndex(f => "at" + f.base + f.shape === id); if (n < 0) return; const was = playing; if (was) stop(); i = n; if (st.way === "two" && single()) { st.at = Math.min(n, 4); i = 0; plan(); } draw(); words(); if (was) play(); } });
      board.el ||= host.querySelector(".udf-board"); plan(); controls(); draw(); words(); tick(-1); paint();
      requestAnimationFrame(() => { try { board.fitRange({ from: 0, to: Math.min(17, inst().frets), center: 0 }, { animate: false }); } catch {} });
      const onKey = e => { if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.querySelector("dialog[open]") || host.contains(document.activeElement)) return; if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); } };
      document.addEventListener("keydown", onKey); window.addEventListener("iv:listen", hear);
      let was = JSON.stringify([inst().midi, inst().capo, api.context.get().hand]);
      const off = api.context.subscribe(() => { const n = JSON.stringify([inst().midi, inst().capo, api.context.get().hand]); if (n === was) return; was = n; stop(); if (!fits()) return mount(view, api, query); plan(); draw(); words(); });
      page.__caged = { st, get start() { return began; }, get at() { return { i, bar, yours, ahead, playing, counting, path: path.map(f => f.c.text + f.shape + f.base) }; }, leg, scene: () => scene, board };
      return () => { off(); document.removeEventListener("keydown", onKey); window.removeEventListener("iv:listen", hear); stop(); board.destroy?.(); };
    }
    return { mount };
  };

  const style = document.createElement("style");
  // Each shape keeps the ink it has in Boxes. These are the Boxes' own rules, for a page that opens without them.
  const INK = { C: ["#7A53B4", "#C3A5F9"], A: ["#0B7B7E", "#63CACD"], G: ["#4E7B1E", "#9FC67F"], E: ["#596E86", "#A7B9CE"], D: ["#AC3A75", "#F694C0"] };
  style.textContent = ALONG.map(k => `.iv .cg-neck :is(.t-bx-${k},.t-bxf-${k},.t-bxn-${k}) {--at-dye:${INK[k][0]}} .iv[data-theme=dark] .cg-neck :is(.t-bx-${k},.t-bxf-${k},.t-bxn-${k}) {--at-dye:${INK[k][1]}}`).join("\n") + `
.iv .cg-neck .udf-ribbon {pointer-events:auto;cursor:pointer}
.iv .cg-neck .udf-ribbon .udf-ribbon-bar {fill:var(--udf-board);stroke:var(--at-dye);stroke-width:1.45;opacity:1}
.iv .cg-neck .udf-ribbon.is-active .udf-ribbon-bar {fill:var(--at-dye)}
.iv .cg-neck .udf-ribbon .udf-span {fill:none;stroke-width:2.2;opacity:.75} .iv .cg-neck .udf-ribbon.is-active .udf-span {fill:none;opacity:1;stroke-width:3}
.iv .cg-neck .udf-ribbon .udf-ribbon-label {fill:var(--udf-ink);font-family:var(--iv-sans);font-style:normal;font-weight:750;font-size:12px}
.iv .cg-neck .udf-ribbon.is-active .udf-ribbon-label {fill:#fff} .iv[data-theme=dark] .cg-neck .udf-ribbon.is-active .udf-ribbon-label {fill:#15130f}
.iv .cg-neck .udf-hull:is([class*=" t-bxf-"],[class*=" t-bxn-"]) .udf-hull-a {fill:none;stroke:var(--at-dye);stroke-opacity:1;stroke-width:2}
.iv .cg-neck .udf-hull[class*=" t-bxn-"] .udf-hull-a {stroke-width:1.6;stroke-dasharray:5 4}
.iv .iv-lib .iv-study.is-caged {max-width:none;padding-bottom:0}
/* The neck sizes itself. The other studies' zoom for a tall window would crop it. */
.iv .iv-lib .iv-study.is-caged>* {zoom:1 !important}
.iv .iv-study.is-caged {
  & .cg-neck {margin:0 0 6px}
  & .cg-neck .udf-scroller {border-radius:12px}
  & .cg-neck .fw-neckmap {display:none}
  & .cg-foot {display:grid;grid-template-columns:minmax(300px,1fr) minmax(0,1.35fr);gap:8px 40px;align-items:start}
  & .cg-line {display:flex;align-items:baseline;gap:14px;font-family:"Newsreader",Georgia,serif;letter-spacing:-.02em;white-space:nowrap}
  & .cg-line strong {font-size:44px;font-weight:560;line-height:1.05}
  & .cg-line span {font-size:26px;color:var(--iv-muted)}
  & .cg-count {display:flex;align-items:center;gap:10px;min-height:24px}
  & .cg-count small {font-size:15px;font-weight:640;color:var(--iv-ink)}
  & .cg-beats {display:flex;gap:6px}
  & .cg-beats i {width:10px;height:10px;border-radius:50%;border:1.5px solid currentColor;opacity:.45}
  & .cg-beats i.on {background:currentColor;opacity:1}
  & .cg-say {margin:4px 0 0;font-size:18px;line-height:1.4;max-width:34em;min-height:2.8em}
  & .cg-keys {display:grid;gap:10px}
  & .cg-go, & .cg-set, & .cg-steps, & .cg-tempo {display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px}
  & .cg-steps, & .cg-tempo {gap:2px}
  & .cg-go .is-primary {min-width:120px;min-height:46px;justify-content:center}
  & .cg-tempo b {font-size:18px;min-width:2.2em;text-align:right} & .cg-tempo span {color:var(--iv-muted);font-size:14px;margin-left:5px}
  & .cg-set summary.iv-mbtn {padding:3px 11px 4px !important;min-height:44px}
  & .cg-set input {font:600 16px var(--iv-sans);color:inherit;background:none;border:0;border-bottom:1px solid currentColor;min-height:40px;width:14em}
  @media(max-width:900px) {& .cg-foot {grid-template-columns:minmax(0,1fr)} & .cg-line strong {font-size:34px}}
}`;
  document.head.append(style);
})();
