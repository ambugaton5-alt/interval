// ===================================================================== core: model, scene, sound, board
// (fragment: runs inside window.IVLENS(h); h carries the app's own helpers)
const { el: l = h.l, setChildren: be = h.be, button: W = h.W, segmented: Ne = h.Ne, icon: Be = h.Be, neck: tt = h.tt, scale: fe = h.fe, tuning: gn = h.gn, neckBar: NB, handoff: HO, toolHead: TH, menu: MN, labelOpts: LO } = h; // IVHost v1 (+ iv-nav v1)
const T = IL.T, FG = IL.F, LN = IL.Lenses, EX = IL.Ex, C = IL.Content, Store = IL.Store;
const { mod } = T;
const pid = (p) => `${p.s}:${p.f}`;
const icon = (n) => (window.IntervalIcons && window.IntervalIcons.app && window.IntervalIcons.app[n] ? n : null);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('[data-motion="reduce"]');
const keyText = (m) => T.keyName(m.key);
const haptic = (k) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k); } catch (e) {} };

// ---------------------------------------------------------------- the model a lens reads
// The key and the instrument are Interval's (fe, gn): the lenses spell, tune and count like every other place.
const atlasCache = new Map();
function model(api, st = {}, setup = null) {
  const c = api.context.get();
  const prefs = api.context.prefs ? api.context.prefs() : {};
  const inst0 = api.instrument();
  let tonic = c.tonic, scale = c.scale, tuning = c.tuning, capo = c.capo || 0;
  if (setup) {
    if (setup.tonic) tonic = typeof setup.tonic === 'string' ? T.parseNote(setup.tonic).sp : setup.tonic;
    else if (setup.shift) {
      const curPc = mod(([0, 2, 4, 5, 7, 9, 11][tonic.letter || 0] || 0) + (tonic.acc || 0) + setup.shift, 12);
      const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
      tonic = T.parseNote(NAMES[curPc]).sp;
    }
    if (setup.scale) scale = setup.scale;
    if (setup.tuning) {
      if (setup.tuning !== c.tuning) capo = 0;
      tuning = setup.tuning;
    }
  }
  let appKey;
  try { appKey = fe(tonic, scale); } catch (e) { appKey = fe(tonic, 'major'); }
  let inst = inst0;
  if (setup && (tuning !== c.tuning || capo !== (c.capo || 0))) { try { inst = gn({ tuningId: tuning, frets: inst0.frets, capo }); } catch (e) { inst = inst0; } }
  const key = T.keyFromApp(appKey), tun = T.tuningFromApp(inst);
  const labelPref = prefs.labels === 'degrees' ? 'degrees' : prefs.labels === 'both' ? 'both' : prefs.labels === 'blank' ? 'none' : 'notes';
  const labels = st.fingers && st.lens?.id !== 'string' ? 'fingers' : st.labels || labelPref;
  const m = {
    key, tun, appKey, inst, labels, fingers: labels === 'fingers', around: !!st.around, routeDir: st.routeDir || 'up',
    scope: st.scope || 'fingering', dir: st.dir === -1 ? -1 : 1, bridgeKind: st.bridgeKind || 'horizontal',
    lens: st.lens || null, anchor: st.anchor || null, compact: innerWidth < 700, degreeHues: false,
  };
  const ak = `${appKey.tonicPc}:${appKey.tonic.letter}:${key.scale.id}:${tun.open.join(',')}:${tun.capo}:${tun.frets}`;
  if (!atlasCache.has(ak)) { try { atlasCache.set(ak, FG.atlas(m)); } catch (e) { atlasCache.set(ak, { supported: false, positions: [], nps: [] }); } }
  m.atlas = atlasCache.get(ak);
  // neck first v5: one box model for the whole Fretboard. The lens views step through the boxes the Neck draws (each
  // anchored to its chord shape, atShapes), not the older chain of best-scoring positions, so a position here is the
  // same box, with the same name and frets, as on the Neck. The chain is kept as atlas.chain.
  if (m.atlas.supported && !m.atlas.anchored) {
    m.atlas.anchored = true;
    try { const list = atExtend(m, atShapes(m, 'caged')).map((x) => x.fg); if (list.length >= 3) { m.atlas.chain = m.atlas.positions; m.atlas.positions = list; } } catch (e) {}
  }
  m.fg = resolveFg(m, st.fg);
  m.nb = m.fg ? FG.neighbour(m, m.fg, m.dir) : null;
  try { m.br = m.fg && m.nb ? FG.bridges(m, m.fg, m.nb) : { horizontal: null, cross: null }; } catch (e) { m.br = { horizontal: null, cross: null }; }
  const hk = harmonyKey(key);
  m.progression = progression(hk, st.prog);
  const ci = Math.max(0, Math.min((m.progression.length || 1) - 1, st.chordI || 0));
  m.chord = st.chord ? T.chordFromSymbol(st.chord) : m.progression[ci] || null;
  m.nextChord = st.nextChord ? T.chordFromSymbol(st.nextChord) : m.progression.length > 1 ? m.progression[(ci + 1) % m.progression.length] : null;
  return m;
}
function resolveFg(m, sel) {
  if (!m.atlas || !m.atlas.supported) return null;
  if (sel && sel.kind === 'nps') return m.atlas.nps.find((x) => x.startDegree === sel.start) || m.atlas.nps[0] || null;
  const from = sel && sel.from != null ? sel.from : m.atlas.positions[0] ? m.atlas.positions[0].frame.from : 2;
  return FG.compact(m, from) || FG.nearest(m.atlas.positions, from);
}
const harmonyKey = (key) => (key.scale.id === 'majorPentatonic' ? T.makeKey(key.tonic, 'major') : key.scale.id === 'minorPentatonic' ? T.makeKey(key.tonic, 'minor') : key);
// progressions in Jam's own forms where one exists, so "Jam with this" lands on the same changes
const PROGS = {
  'I-IV': { name: 'I – IV', degs: [0, 3], jam: null },
  'I-V-vi-IV': { name: 'I – V – vi – IV', degs: [0, 4, 5, 3], jam: 'four-chord' },
  'I-vi-IV-V': { name: 'I – vi – IV – V', degs: [0, 5, 3, 4], jam: 'fifties' },
  'ii-V-I': { name: 'ii – V – I', degs: [1, 4, 0, 0], jam: null },
};
function progression(key, id) {
  const p = PROGS[id] || PROGS['I-IV'];
  if (key.degrees.length !== 7) return [];
  return p.degs.map((d) => T.diatonicChord(key, d));
}
const fgText = (m) => (!m.fg ? 'whole neck' : m.fg.kind === 'nps' ? `3 per string from ${T.spName(m.key.degrees[m.fg.startDegree || 0].sp)}` : atSpan(m.fg));

// ---------------------------------------------------------------- the lens scene, in UDF's own vocabulary
// Ids are string:fret everywhere, so a marker that survives a lens, scope or step change is the same
// marker: the renderer moves, recolours or relabels it in place (morph, don't swap).
const RING = { unison: 'unison', octave: 'octave', anchor: 'selected', selected: 'selected', shared: 'shared', lane: 'lane', held: 'held', next: 'next', picked: 'picked', wrong: 'wrong', added: 'added' };
const REGION = { sel: 'win-cur', nb: 'win-b', a: 'win-a', b: 'win-b', cur: 'cur', same: 'cur', bend: 'win-a' };
const HULL = { sel: 'sel', same: 'same', bend: 'bend', nb: 'nb', home: 'home', chord: 'chord', form: 'form' }; // iv-lens-legible v1: outlines keep their kind
function toUdf(m, sc, { label = '', view = null, sounding = null, frets = null, question = false } = {}) {
  const inst = m.inst, notes = [], seen = new Map();
  const capFrets = frets || inst.frets;
  for (const n of sc.notes || []) {
    if (n.f > capFrets || n.s < 0 || n.s >= inst.strings) continue;
    const id = pid(n);
    const midi = inst.midiAt(n.s, n.f);
    const shape = n.shape === 'diamond' ? 'diamond' : n.shape === 'square' || n.kind === 'tonic' ? 'square' : undefined;
    const tone = n.shape === 'hex' ? 'b' : n.tone === 'root' ? undefined : n.tone;
    const o = { id, s: n.s, f: n.f, midi, kind: n.kind || 'note', label: n.label == null ? '' : String(n.label), sub: n.sub || '', title: n.title || '', shape, tone, available:!!n.available, home:!!n.home, ring: n.ring ? RING[n.ring] || n.ring : undefined, dim: !!n.dim, emph: !!n.emph, small: !!n.small, cls: n.cls || undefined };
    if (question && (!o.label || o.label === '?')) {
      o.title = EX.questionPlace(m.tun, n.s, n.f);
      o.sub = '';
    } else if (o.kind === 'ghost') { o.label = n.label || ''; }
    else if (m.labels === 'both' && o.label && !o.sub) {
      const pc = mod(midi, 12), deg = m.key && m.key.byPc && m.key.byPc.get(pc);
      if (deg && deg.label) {
        o.label = T.spName(T.spellPc(m.key, pc));
        o.sub = deg.label;
      }
    }
    if (sounding && sounding.has(id)) o.sounding = true;
    if (seen.has(id)) Object.assign(notes[seen.get(id)], o); else { seen.set(id, notes.length); notes.push(o); }
  }
  const P = (p) => ({ s: p.s, f: p.f });
  const links = (sc.links || []).map((k) => ({ id: k.id, kind: k.kind === 'unison' ? 'unison' : k.kind === 'octave' ? 'octave' : k.kind === 'spine' ? 'spine' : k.kind === 'grip' ? 'grip' : 'route', a: k.a && P(k.a), b: k.b && P(k.b), points: k.points && k.points.map(P), arrow: !!k.arrow, curve: !!k.curve, dim: !!k.dim, tone: k.tone === 'bend' ? 'corr' : k.tone || undefined }));
  const badges = (sc.badges || []).map((b) => ({ id: b.id, text: b.text, at: b.at && P(b.at), between: b.between && b.between.map(P), tone: b.tone === 'seam' ? 'route' : b.tone || undefined, faint: !!b.faint }));
  const annotations = (sc.annotations || []).map((a) => ({ id: a.id, at: a.at && P(a.at), s: a.s, f: a.f, text: a.text, side: a.side || 'above' }));
  // a route's start and end (start / turn / land) sit in the ribbon row above the neck, never on the fret numbers
  const ax = sc.axis || [];
  const ribbons = ax.map((a, i) => ({ id: 'ax' + i, from: a.f, to: a.f, chip: true, label: a.text, title: `${a.text}: fret ${a.f}`, tone: 'route', active: true, row: 0 }));
  if (ax.length > 1) ribbons.push({ id: 'axbar', from: Math.min(...ax.map((a) => a.f)), to: Math.max(...ax.map((a) => a.f)), label: '', tone: 'route', active: true, row: 1 });
  return {
    label, labelMode: m.labels, labelTonic: m.key.tonic, selectString: false, question,
    inst: { strings: inst.strings, tuning: inst.tuning, frets: capFrets, capo: inst.capo || 0 },
    neck: { from: 0, to: capFrets },
    orientation: 'h',
    leftHanded: !!(m.hand === 'left' || (window.interval && window.interval.context && window.interval.context.get().hand === 'left')),
    fretNumbers: 'physical',
    stringNumbers: !sc.numberStrings,
    stringNames: inst.openSpellings.map((sp, s) => sc.numberStrings ? String(inst.strings - s) : T.spName(sp)),
    notes,
    regions: (sc.regions || []).map((r) => ({ id: r.id, from: r.from, to: r.to, s: r.s != null ? r.s : 0, s2: r.s2 != null ? r.s2 : inst.strings - 1, tone: REGION[r.tone] || r.tone || 'cur' })),
    hulls: (sc.hulls || []).map((u) => ({ id: u.id, points: u.points.map(P), tone: HULL[u.tone] || 'home', label: u.label || '' })),
    links, steps: (sc.steps || []).map((s) => ({ s: s.s, f1: s.f1, f2: s.f2, text: s.text, tone: s.tone })),
    ribbons, badges, marks: sc.marks || [], annotations, rail: null,
    isolate: sc.isolate && sc.isolate.size ? sc.isolate : null, activeString: null,
    describe: question ? (s, f) => EX.questionPlace(m.tun, s, f)
      : (s, f) => `${T.stringLabel(m.tun, s)}, ${f ? `fret ${f}` : 'open'}: ${T.midiName(inst.midiAt(s, f), sc.notes?.find(n => n.s === s && n.f === f)?.sp || T.spellPc(m.key, inst.midiAt(s, f)))}`,
    stringSpacing: innerHeight < 480 && innerWidth > innerHeight ? 26 : undefined,
  };
}

// ---------------------------------------------------------------- one neck per surface
// The lighting layer (fw-script) finds every .udf-board by itself; is-sounding drives the glow, so the
// light follows the sound's own envelope. Presses go through audition: sound, then light after the
// device's output latency (IntervalFeel), the same press as every other neck in the app.
function neck(onCell, { cls = '', onString } = {}) {
  const host = l('div', { class: `iv-ln-neck ${cls}` });
  let board = null, last = null, lastFit = null, sounding = new Set(), timers = [], edgeQ = 0;
  // ink tabs at the neck's edges count the lens marks beyond each side (iv-lens-legible v1)
  const edges = ['l', 'r'].map((side) => {
    const b = l('button', { type: 'button', class: `iv-ln-edge is-${side}`, hidden: true }, l('span', null, ''));
    b.addEventListener('click', () => {
      const sc = host.querySelector('.udf-scroller'); if (!sc || !b._to) return;
      const r = sc.getBoundingClientRect();
      sc.scrollBy({ left: b._to - (r.left + r.width / 2), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    host.appendChild(b);
    return b;
  });
  function edgesNow() {
    edgeQ = 0;
    const sc = host.querySelector('.udf-scroller'), svg = sc && sc.querySelector('svg.udf-neck');
    const lens = svg && sc.scrollWidth > sc.clientWidth + 2 && svg.querySelector('g.udf-n.is-dim');
    const L = [], R = [];
    let r = null;
    if (lens) {
      r = sc.getBoundingClientRect();
      for (const g of svg.querySelectorAll('g.udf-n:not(.is-dim):not(.k-ghost)')) {
        const b = g.getBoundingClientRect(); if (!b.width) continue;
        const x = b.left + b.width / 2;
        if (x < r.left + 6) L.push(x); else if (x > r.right - 6) R.push(x);
      }
    }
    const hr = host.getBoundingClientRect();
    [[edges[0], L, true], [edges[1], R, false]].forEach(([b, xs, left]) => {
      if (!xs.length || !r) { b.hidden = true; b._to = null; return; }
      b.hidden = false;
      b._to = left ? Math.max(...xs) : Math.min(...xs);
      b.firstChild.textContent = left ? `‹ ${xs.length}` : `${xs.length} ›`;
      b.setAttribute('aria-label', `${xs.length} more ${xs.length === 1 ? 'mark' : 'marks'} ${left ? 'to the left' : 'to the right'}; show the nearest`);
      if (left) { b.style.left = `${Math.round(r.left - hr.left)}px`; b.style.right = ''; } else { b.style.right = `${Math.round(hr.right - r.right)}px`; b.style.left = ''; }
    });
  }
  const edgesSoon = () => { if (!edgeQ) edgeQ = requestAnimationFrame(edgesNow); };
  // Start a long run at its first note. Counting columns from a nominal
  // fret width clips the first few notes on a tapered neck.
  function frame(fit) {
    if (!board.scene?.selectString || board.scene.study !== 'lane') return fit;
    if (!fit.from) return { ...fit, center: 0 };
    const g = board.geometry, sc = board.scroller;
    const k = board.fitFw(fit) / g.fw;
    const span = (g.vert ? sc.clientHeight : sc.clientWidth) / k;
    const left = g.wire(fit.from - 1), right = g.wire(fit.to);
    const mid = left + Math.min(right - left, span) / 2;
    let f = fit.from;
    while (f < fit.to && g.wire(f) < mid) f++;
    return { ...fit, center: f - .5 + (mid - g.wire(f - 1)) / g.fwAt(f) };
  }
  // 12 Dec 2026 (Opus): inside a Practice drill on an upright phone under 800 px tall the neck gives height back, so
  // the answer under it stays above the tab bar (the same rule as practice.js). Other lens necks keep the board's own.
  const drill = (sc) => {
    if (!sc.stringSpacing && innerWidth <= 640 && innerHeight > innerWidth && innerHeight < 800 && host.closest('.iv-x3-stage')) sc.stringSpacing = innerHeight < 700 ? 26 : innerHeight < 760 ? 32 : 34;
    return sc;
  };
  const api = {
    host,
    show(build, fit, { refit = true } = {}) {
      last = build;
      const first = !board;
      if (!board) {
        board = tt(host, { onString, onCell: (s, f, info) => onCell && onCell(s, f, info) });
        const sc = host.querySelector('.udf-scroller');
        if (sc) sc.addEventListener('scroll', edgesSoon, { passive: true });
        addEventListener('resize', edgesSoon);
        edges.forEach((b) => host.appendChild(b));
      }
      board.update(drill(build(sounding)));
      if (fit && (refit || !lastFit || fit.from !== lastFit.from || fit.to !== lastFit.to || fit.center !== lastFit.center)) {
        lastFit = fit;
        // arrive fitted v1: the first drawing is put at its fit, not flown there (see atlas.js)
        requestAnimationFrame(() => { try { board.fitRange(frame(fit), first ? { animate: false } : undefined); } catch (e) {} });
      }
      edgesSoon(); setTimeout(edgesSoon, 450); setTimeout(edgesSoon, 900);
    },
    redraw() { if (board && last) board.update(drill(last(sounding))); },
    refit() { if (board && lastFit) requestAnimationFrame(() => { try { board.fitRange(frame(lastFit)); } catch (e) {} }); edgesSoon(); setTimeout(edgesSoon, 450); },
    lit(id, ms) {
      sounding.add(id); api.redraw();
      timers.push(setTimeout(() => { sounding.delete(id); api.redraw(); }, Math.max(220, ms)));
    },
    voices(ids) { sounding = new Set(ids); api.redraw(); },
    dark() { timers.forEach(clearTimeout); timers = []; sounding = new Set(); api.redraw(); },
    get board() { return board; },
  };
  return api;
}

// ---------------------------------------------------------------- sound
// Events {beat, dur, midi, pos?, vel?, chord?} go to the app's score player: one clock, and onStep
// fires when the sound leaves the speaker, so the marker lights with its own note.
let playing = null;
function hear(api, item, nk, { bpm = 84, countIn = 0, onDone, owner = 'Fretboard', label = '' } = {}) {
  if (!item || !item.events || !item.events.length) return;
  stop(api);
  const along = item.id === 'string', exact = !!item.exact;
  const evs = item.events.map((e, i) => ({ midi: e.chord ? undefined : e.midi, midis: e.chord || undefined, at: e.beat, len: e.dur || 1, vel: e.vel || (e.kind === 'bass' ? 0.5 : 0.8), pos: e.pos, str: along || exact ? e.pos?.s : undefined, i }));
  // Group releases at the same score boundary. Schedule a silent step only
  // where no attack already marks that boundary, including the last release.
  if (exact) {
    const ends = new Set(evs.map(e => e.end = +(e.at + e.len).toFixed(6)));
    for (const at of ends) if (!evs.some(e => e.at === at)) evs.push({ at, len: 0 });
    evs.sort((a, b) => a.at - b.at);
  }
  if (item.drone != null) {
    let d = 36 + mod(item.drone - 36, 12);
    const end = Math.max(...item.events.map((e) => e.beat + (e.dur || 1)));
    evs.unshift({ midis: [d, d + 7], at: 0, len: end + 0.5, vel: 0.32, drone: true });
  }
  const me = { nk, api };
  playing = me;
  if (along && nk?.board?.scene?.selectString) nk.board.nudge(item.events[0].pos.f);
  api.audio.playScore(evs, {
    tempo: bpm, countIn, owner, exact, label: label || item.label || '', place: 'fretboard', href: location.hash,
    inkBoard: nk?.host?.querySelector?.('.udf-scroller'),
    onStep: (e) => {
      if (playing !== me || !nk) return;
      if (exact) return nk.voices(evs.filter(n => n.pos && n.at <= e.at && n.end > e.at).map(n => pid(n.pos)));
      if (!e.pos) return;
      nk.lit(pid(e.pos), Math.min(1200, (e.len || 1) * (60 / bpm) * 1000 * 0.92));
      // Give the next note room before it sounds. A hand on the neck
      // parks the camera, so a deliberate pan still takes precedence.
      if (along && nk.board?.scene?.selectString) nk.board.nudge(item.events[e.i + 1]?.pos?.f ?? e.pos.f);
    },
    onDone: () => { if (playing === me) { playing = null; nk && nk.dark(); } onDone && onDone(); },
  });
}
function stop(api) {
  if (playing) { const p = playing; playing = null; try { (api || p.api).audio.stopAll(); } catch (e) {} p.nk && p.nk.dark(); }
}
// Endings that resolve: a quiet dominant-to-tonic in the key, never a hard cut.
function resolve(api, m) {
  try {
    if (api.context.prefs && api.context.prefs().sound === false) return;
    const t = 48 + mod(m.key.tpc, 12), third = m.key.has(m.key.tpc + 3) && !m.key.has(m.key.tpc + 4) ? 3 : 4, v = t - 5;
    api.audio.playScore([
      { midis: [v, v + 4, v + 7], at: 0, len: 0.7, vel: 0.26 },
      { midis: [t, t + third, t + 7], at: 0.75, len: 2.4, vel: 0.3 },
    ], { tempo: 96, owner: 'Fretboard', label: 'Resolve', place: 'fretboard', href: location.hash });
  } catch (e) {}
}
function audition(api, m, s, f) {
  const midi = m.inst.midiAt(s, f);
  try { api.audio.audition(midi); } catch (e) {}
  return midi;
}

// ---------------------------------------------------------------- small UI pieces in Interval's own controls
// marker table v1 (29 Nov 2026): a key entry for a mark on the neck draws the mark itself (window.IntervalMarks); the
// swatches below stay for things that aren't marks (outlines, routes, seams, grips)
const MK_ROLE = { sq: 'home', dia: 'root', dot: 'tone', hex: 'colour', openHex:'other', pn: 'scale', dim: 'scale', next:'next', octave: 'octave', held: 'next', ring: 'next', shared: 'next', unison: 'same' };
const lnSw = (k, home = false) => {
  const r = MK_ROLE[k], M = window.IntervalMarks;
  if (r && M) { const x = l('span', { class: 'iv-ln-mk', 'aria-hidden': 'true' }); x.innerHTML = M.symbol(r, home); return x; }
  return l('span', { class: `iv-ln-sw is-${k}`, 'aria-hidden': 'true' });
};
const legendRow = (items) => (items && items.length ? l('ul', { class: 'iv-ln-legend', 'aria-label': 'Key to the neck' }, items.map((x) => l('li', null, lnSw(x.k), x.text))) : null);
const toggle = (k, label, on, onClick, title) => W({ k, label, pressed: !!on, kind: 'is-small iv-toggle', title, onClick });
function chipRow(k, label, value, options, onChange) {
  return l('div', { class: 'iv-ln-chips', role: 'radiogroup', 'aria-label': label },
    options.map((o) => l('button', { type: 'button', role: 'radio', 'aria-checked': String(o.value === value), class: `iv-chip iv-ln-chip${o.value === value ? ' is-on' : ''}${o.off ? ' is-off' : ''}`, 'data-k': `${k}:${o.value}`, title: o.title || null, disabled: o.disabled || null, onclick: () => onChange(o.value) }, o.label)));
}
function lensControls(m, L, opts, set) {
  const out = [];
  for (const c of L.controls || []) {
    if (L.id === 'string' && c.id === 'fold' && !m.fg) continue;
    if (c.type === 'toggle') out.push(toggle(`lc-${c.id}`, c.label, opts[c.id], () => set({ [c.id]: !opts[c.id] })));
    else if (c.type === 'seg') out.push(Ne({ k: `lc-${c.id}`, label: c.label || c.id, size: 'is-small', value: opts[c.id] || c.options[0][0], options: c.options.map(([v, t]) => ({ value: v, label: t })), onChange: (v) => set({ [c.id]: v }) }));
    else if (c.type === 'interval') {
      const list = (T.INTERVALS || []).filter((x) => x.semis > 0 && x.semis <= 12);
      out.push(Ne({ k: 'lc-iv', label: 'Interval', size: 'is-small iv-ln-ivseg', value: opts.iv || 'M3', options: list.map((x) => ({ value: x.id, label: x.id, title: x.name })), onChange: (v) => set({ iv: v }) }));
    } else if (c.type === 'chord') {
      if (m.key.degrees.length !== 7) continue;
      const hk = harmonyKey(m.key), def = c.id === 'to' ? 5 : 0;
      const parallel = L.parallelGrip?.(m);
      const cur = opts[c.id] === 'minor' ? (parallel ? 'minor' : def) : +(opts[c.id] ?? def);
      const options = [0, 1, 2, 3, 4, 5].filter((d) => c.id !== 'to' || d !== 0).map((d) => { const ch = T.diatonicChord(hk, d); return { value: d, label: ch.symbol, title: ch.roman }; });
      if (parallel) options.unshift({ value: 'minor', label: T.spName(hk.tonic) + 'm', title: 'Parallel minor · six strings' });
      out.push(chipRow(`lc-${c.id}`, c.label || 'Chord', cur, options, (v) => set({ [c.id]: v })));
    } else if (c.type === 'string') {
      out.push(Ne({ k: 'lc-string', label: 'String', size: 'is-small', value: LN.stringIndex(m, opts), options: m.tun.openSp.map((sp, s) => ({ value: s, label: T.stringName(m.tun, s, 'glyph'), title: T.stringLabel(m.tun, s) })).reverse(), onChange: (v) => set({ string: v }) }));
    }
  }
  return out;
}
// one sentence of text for "Describe this" and for a missing board
const plain = (html) => String(html || '').replace(/<[^>]+>/g, '');

