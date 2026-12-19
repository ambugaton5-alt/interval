/* Interval · Lenses — scope ladder and lens registry
   Pure functions: (model) → UDF scene + caption + audible demonstrations. No DOM.
   A lens changes presentation, never the chosen scale, tuning or fingering. One primary lens at a time,
   plus compatible supports (labels, fingers, roots, the selected boundary). */
(function (IL) {
  'use strict';
  const T = IL.T, F = IL.F;
  const { mod } = T;
  const id = T.posId;

  // ---------------------------------------------------------------- tokens
  const fingerText = (n) => (n.finger == null ? '' : String(n.finger));
  function label(m, n) {
    if (m.labels === 'none') return '';
    if (m.labels === 'fingers') {
      // the finger that plays it in the hand position (or its neighbour); outside the hand, the note's name
      if (n.finger != null) return String(n.finger);
      const at = (fg) => fg && fg.notes.find((x) => x.s === n.s && x.f === n.f && x.finger != null);
      const hit = at(m.fg) || at(m.nb);
      return hit ? String(hit.finger) : T.spName(n.sp || T.spellPc(m.key, n.midi));
    }
    if (m.labels === 'degrees') return n.deg || T.degreeLabel(m.key, n.midi);
    return T.spName(n.sp || T.spellPc(m.key, n.midi));
  }
  function token(m, n, extra = {}) {
    const isTonic = n.degIndex === 0 || (n.degIndex == null && m.key.byPc.get(mod(n.midi, 12))?.i === 0);
    const t = { s: n.s, f: n.f, kind: isTonic ? 'tonic' : 'note', label: label(m, n), title: `${T.midiName(n.midi, n.sp || T.spellPc(m.key, n.midi))} · ${T.placeText(m.tun, n)}` };
    if (m.degreeHues) { const d = m.key.byPc.get(mod(n.midi, 12)); if (d) t.hue = d.family + 1; }
    return Object.assign(t, extra);
  }
  const full = (m, s, f) => F.noteAt(m, s, f);
  function scaleNotesIn(m, from, to, filter) {
    const out = [];
    for (let s = 0; s < m.tun.n; s++) for (let f = Math.max(from, T.lowFret(m.tun, s)); f <= Math.min(to, m.tun.frets); f++) if (m.key.has(T.midiAt(m.tun, s, f)) && (!filter || filter(s, f))) out.push(full(m, s, f));
    return out;
  }
  function upsert(scene, t) {
    const k = id(t);
    const i = scene.notes.findIndex((x) => id(x) === k);
    if (i >= 0) scene.notes[i] = Object.assign({}, scene.notes[i], t); else scene.notes.push(t);
  }
  const dimAll = (scene, keep) => scene.notes.forEach((n) => { if (!keep || !keep.has(id(n))) n.dim = true; });
  const viewOf = (list, pad = 1, m) => {
    const fs = list.map((p) => p.f);
    if (!fs.length) return null;
    let a = Math.min(...fs) - pad, b = Math.max(...fs) + pad;
    if (a <= 1) a = 0;
    if (b - a < 4) b = a + 4;
    return { from: Math.max(0, a), to: Math.min(m.tun.frets, b) };
  };
  const span = (fr) => (fr.from === fr.to ? `fret ${fr.from}` : `frets ${fr.from}–${fr.to}`);

  // ---------------------------------------------------------------- the scope ladder
  // Fingering → + Neighbour → Bridge → Whole neck. Reversible; shared markers never move.
  function compose(m) {
    const scene = { notes: [], regions: [], hulls: [], links: [], steps: [], badges: [], annotations: [] };
    const legend = [];
    const res = { scene, legend, caption: '', view: null, hear: [], status: null };
    if (!m.fg) {
      // no reviewed fingering for this instrument: keep the whole map, say so plainly
      for (const n of scaleNotesIn(m, 0, m.tun.frets)) scene.notes.push(token(m, n));
      res.view = { from: 0, to: Math.min(m.tun.frets, 12) };
      res.caption = `${T.keyName(m.key)} across the neck. No suggested fingering for ${m.tun.name} yet, so every note is shown.`;
      res.status = 'nofingering';
      const lowS = m.tun.open.indexOf(Math.min(...m.tun.open));
      const run = F.oneString(m, lowS).slice(0, m.key.degrees.length + 1);
      res.hear.push({ id: 'scale', label: 'Hear the scale', events: run.map((n, i) => ({ beat: i, dur: 1, midi: n.midi, pos: { s: n.s, f: n.f } })) });
      return res;
    }
    const A = m.fg, B = m.nb;
    const aIds = new Set(A.up.concat(A.down));
    const bIds = B ? new Set(B.up.concat(B.down)) : new Set();
    const aNotes = uniq(A.notes.concat((A.shifts || []).flatMap((s) => s.options)));
    const route = (fg, dir) => (dir === 'down' ? fg.down : fg.up);
    const upA = new Set(A.up);
    const showA = (extra) => aNotes.forEach((n) => { if (upA.has(id(n))) upsert(scene, token(m, n, extra && extra(n))); });
    // neck first v5: the open position's frame starts at the nut, where its open strings are (it read "Frets 1–4")
    const open0 = A.kind === 'compact' && A.frame.from === 1 && A.notes.some((n) => n.f === 0);
    const top0 = open0 ? Math.max(...A.notes.filter((n) => !n.lane || n.lane === 'open').map((n) => n.f)) : A.frame.to;
    const frameA = { id: 'A', from: open0 ? 0 : A.frame.from, to: top0, tone: 'sel', label: open0 ? `open position, frets 0–${top0}` : span(A.frame) };
    if (m.scope === 'fingering') {
      // one realisation per pitch: the reach used in the chosen direction; the other stays one tap away
      const useIds = new Set(route(A, m.routeDir === 'down' ? 'down' : 'up'));
      aNotes.forEach((n) => { if (useIds.has(id(n))) upsert(scene, token(m, n, n.lane && n.lane !== 'open' ? { ring: 'lane' } : null)); });
      scene.regions.push(frameA);
      if (m.around) for (const n of scaleNotesIn(m, Math.max(0, A.frame.from - 3), A.frame.to + 3)) if (!aIds.has(id(n))) upsert(scene, token(m, n, { kind: 'ghost', label: m.labels === 'none' ? '' : label(m, n) }));
      if (m.showRoute) scene.links.push({ id: 'route', kind: 'spine', points: route(A, m.routeDir).map(T.parsePos), dim: true });
      res.view = viewOf(A.notes, 1, m);
      res.caption = `${A.name} · ${span(A.frame)}. ${A.root ? `Root on ${T.placeText(m.tun, A.root)}${A.root.finger ? `, finger ${A.root.finger}` : ''}.` : ''}`;
      res.hear.push({ id: 'route-up', label: 'Hear the route', events: routeEvents(m, A, 'up') });
      if (A.shifts && A.shifts.some((x) => !x.extend)) legend.push({ k: 'lane', text: 'Ring for a reach outside the four-fret frame' });
      res.hear[0].events = routeEvents(m, A, m.routeDir === 'down' ? 'down' : 'up');
    } else {
      if (!B) {
        showA();
        scene.regions.push(frameA);
        res.view = viewOf(A.notes, 1, m);
        res.caption = `No reviewed neighbour ${m.dir > 0 ? 'toward the bridge' : 'toward the nut'} from here. The whole neck is one step away.`;
        res.status = 'noneighbour';
        return res;
      }
      const bNotes = uniq(B.notes.concat((B.shifts || []).flatMap((s) => s.options)));
      const upB0 = new Set(B.up);
      const shared = new Set(A.up.filter((x) => upB0.has(x)));
      if (m.scope === 'neighbour' || m.scope === 'bridge') {
        showA();
        const upB = new Set(B.up);
        bNotes.forEach((n) => {
          if (!upB.has(id(n))) return;
          if (shared.has(id(n))) upsert(scene, { s: n.s, f: n.f, ring: 'shared' });
          else upsert(scene, token(m, n, { tone: 'b' }));
        });
        for (const sid of shared) { const p = T.parsePos(sid); const n = full(m, p.s, p.f); upsert(scene, token(m, Object.assign(n, { finger: (A.notes.find((x) => id(x) === sid) || {}).finger }), { ring: 'shared' })); }
        scene.regions.push(frameA, { id: 'B', from: B.frame.from, to: B.frame.to, tone: 'nb', label: span(B.frame) });
        res.view = viewOf(A.notes.concat(B.notes), 1, m);
        legend.push({ k: 'shared', text: 'In both fingerings' }, { k: 'nb', text: `Hexagon: only in the neighbour, ${span(B.frame)}` });
        res.caption = `${A.name} and its neighbour ${m.dir > 0 ? 'toward the bridge' : 'toward the nut'}. ${shared.size} positions are shared, and they stay exactly where they were.`;
        res.hear.push({ id: 'nb', label: 'Hear the neighbour', events: routeEvents(m, B, 'up') });
      }
      if (m.scope === 'bridge') {
        const br = m.bridgeKind === 'cross' ? m.br.cross : m.br.horizontal;
        if (br) {
          const keep = new Set(br.events.map(id));
          dimAll(scene, keep);
          const up = m.bridgeKind === 'cross' ? br.events : br.events.slice(0, Math.ceil(br.events.length / 2) + 0);
          const asc = m.bridgeKind === 'cross' ? br.events : br.events.slice(0, br.events.findIndex((e) => id(e) === br.target) + 1);
          scene.links.push({ id: 'bridge', kind: 'route', points: asc.map((e) => ({ s: e.s, f: e.f })), arrow: true });
          scene.axis = [{ f: T.parsePos(br.entry).f, text: 'start' }, { f: T.parsePos(br.target).f, text: m.bridgeKind === 'cross' ? 'land' : 'turn' }];
          for (const sid of br.overlap || []) { const p = T.parsePos(sid); upsert(scene, { s: p.s, f: p.f, ring: 'shared', emph: true }); }
          legend.unshift({ k: 'route', text: 'Play in arrow order' });
          if(scene.notes.some(n=>n.tone==='b' && n.kind==='tonic')) legend.push({ k:'otherTick', text:'Home in the second position' });
          const pitches = br.events.map((e) => T.midiName(e.midi, e.sp)).join('–');
          res.caption = m.bridgeKind === 'cross'
            ? `Across the strings: ${br.text}. ${pitches}, degrees ${br.events.map((e) => e.deg).join('-')}.${br.seam ? ' It crosses the G–B seam.' : ''}`
            : `Along one string: ${br.text}, sounding ${pitches}. A phrase that crosses the boundary, not a whole scale.`;
          res.hear.unshift({ id: 'bridge', label: 'Hear the bridge', events: br.events.map((e, i) => ({ beat: i, dur: i === br.events.length - 1 ? 2 : 1, midi: e.midi, pos: { s: e.s, f: e.f } })) });
          res.bridge = br;
          void up;
        } else {
          res.caption = `No ${m.bridgeKind === 'cross' ? 'cross-string' : 'single-string'} bridge was found between these two. Try the other kind.`;
          res.status = 'nobridge';
        }
      }
      if (m.scope === 'neck') {
        for (const n of scaleNotesIn(m, 0, m.tun.frets)) {
          const inA = aIds.has(id(n));
          upsert(scene, token(m, n, inA ? {} : { dim: true }));
        }
        if (m.labels === 'fingers') A.notes.forEach((n) => upsert(scene, { s: n.s, f: n.f, label: fingerText(n) }));
        scene.regions.push(frameA);
        res.view = { from: 0, to: Math.min(m.tun.frets, m.compact ? 12 : 15) };
        res.caption = `The whole neck in ${T.keyName(m.key)}. Your fingering is the bright patch at ${span(A.frame)}; nothing else moved.`;
        legend.push({ k: 'dim', text: 'Rest of the scale' });
      }
    }
    if (m.labels === 'fingers') legend.unshift({ k: 'fing', text: 'Numbers are fingers: 1 index, 2 middle, 3 ring, 4 pinky, 0 open' });
    return res;
  }
  function uniq(list) { const seen = new Set(); return list.filter((n) => { const k = id(n); if (seen.has(k)) return false; seen.add(k); return true; }); }
  function routeEvents(m, fg, dir = 'up', { beat = 0, dur = 1 } = {}) {
    const ids = dir === 'down' ? fg.down : fg.up;
    const all = uniq(fg.notes.concat((fg.shifts || []).flatMap((s) => s.options)));
    return ids.map((pid, i) => { const n = all.find((x) => id(x) === pid) || full(m, ...Object.values(T.parsePos(pid))); return { beat: beat + i * dur, dur, midi: n.midi, pos: { s: n.s, f: n.f } }; });
  }

  // ---------------------------------------------------------------- lens registry
  const Q = { where: 'Where is it?', out: 'How else can I play it?', harmony: 'What is the harmony doing?' };
  const L = [];
  const def = (o) => { L.push(o); return o; };
  const need7 = (m) => (m.key.degrees.length === 7 ? true : 'Needs a seven-note scale');
  const needGuitar = (m) => (m.tun.id === 'standard' ? true : 'Uses reviewed standard-tuning shapes');
  const defaultAnchor = (m) => {
    if (m.anchor) return m.anchor;
    const pool = m.fg ? m.fg.notes : scaleNotesIn(m, 0, 7);
    const t = pool.find((n) => n.degIndex === 0) || pool[0];
    return t ? { s: t.s, f: t.f } : { s: 2, f: 2 };
  };

  // L01 + L02 merged: exact unisons, octaves as a separate toggle
  def({
    id: 'same', plan: 'L01+L02', q: 'where', title: 'Same pitch', short: 'Where else this exact note sounds',
    blurb: 'One pitch, several addresses. The string changes; the note does not.',
    anchor: true, controls: [{ id: 'octaves', type: 'toggle', label: 'Octaves too' }], demo: 'D01', exercises: ['E02', 'E03'],
    eligible: () => true,
    compile(m, r, o) {
      const a = m.anchor || richestAnchor(m);
      const rel = T.relations(m.tun, a, [m.tun.capo || 0, m.tun.frets]);
      const an = full(m, a.s, a.f);
      const sp = T.spellPc(m.key, an.midi);
      dimAll(r.scene);
      upsert(r.scene, token(m, an, { ring: 'unison', emph: true, dim: false, reg: T.midiName(an.midi, sp), kind: m.key.has(an.midi) ? (an.degIndex === 0 ? 'tonic' : 'note') : 'chromatic' }));
      for (const u of rel.unisons) {
        const n = full(m, u.s, u.f);
        upsert(r.scene, token(m, n, { ring: 'unison', dim: false, reg: T.midiName(n.midi, sp), kind: m.key.has(n.midi) ? (n.degIndex === 0 ? 'tonic' : 'note') : 'chromatic' }));
      }
      if (o.octaves) for (const q of rel.octaves) {
        const n = full(m, q.s, q.f);
        upsert(r.scene, token(m, n, { dim: false, reg: T.midiName(n.midi, sp), tone: undefined, kind: m.key.has(n.midi) ? (n.degIndex === 0 ? 'tonic' : 'note') : 'chromatic', ring: 'octave' }));
      }
      const list = [a].concat(rel.unisons, o.octaves ? rel.octaves : []);
      r.view = viewOf(list, 1, m);
      const nm = T.midiName(an.midi, sp);
      r.caption = `${nm} sounds in ${rel.unisons.length + 1} place${rel.unisons.length ? 's' : ''}${o.octaves ? `; ${rel.octaves.length} more ${spellName(sp)}s are octaves away, a different pitch` : ''}. Tap any note to make it the anchor.`;
      r.legend = [{ k: 'unison', text: 'Exactly the same pitch' }].concat(o.octaves ? [{ k: 'octave', text: 'Same letter, another octave' }] : []);
      r.hear = [{ id: 'unisons', label: `Hear each ${nm}`, events: [a].concat(rel.unisons).map((p, i) => ({ beat: i * 1.5, dur: 1.4, midi: an.midi, pos: p })) }];
      if (o.octaves && rel.octaves.length) r.hear.push({ id: 'octaves', label: 'Hear the octaves', events: [a].concat(rel.octaves.sort((x, y) => x.midi - y.midi)).map((p, i) => ({ beat: i * 1.2, dur: 1.1, midi: T.midiAt(m.tun, p.s, p.f), pos: p })) });
      return r;
    },
  });
  const spellName = (sp) => T.spName(sp);
  function richestAnchor(m) { // the note in view with the most exact-unison addresses (D01 starts from one like E3)
    const pool = m.fg ? m.fg.notes : scaleNotesIn(m, 0, 7);
    let best = null;
    for (const n of pool) {
      const c = T.positionsOfMidi(m.tun, n.midi, [m.tun.capo || 0, Math.min(12, m.tun.frets)]).length;
      const score = c * 10 + (n.degIndex === 0 ? 2 : 0) - n.s * 0.1;
      if (!best || score > best.score) best = { score, p: { s: n.s, f: n.f } };
    }
    return best ? best.p : defaultAnchor(m);
  }

  // L04 one string
  // The selected string may belong to an instrument with more strings.
  // Use the same playable row for the scale, the score and the selector.
  function stringIndex(m, opts = {}) {
    const s = opts.string ?? m.anchor?.s;
    return Number.isInteger(s) && s >= 0 && s < m.tun.n ? s : 0;
  }
  def({
    id: 'string', plan: 'L04', q: 'where', title: 'One string', short: 'The scale laid out along a single string',
    blurb: 'Play the notes in order. Count how many frets you move each time.',
    controls: [{ id: 'string', type: 'string' }, { id: 'fold', type: 'toggle', label: 'Fold into the fingering' }], demo: 'D03', exercises: ['E09', 'E01'],
    eligible: () => true,
    compile(m, r, o) {
      const s = stringIndex(m, o), fold = o.fold && m.fg;
      const startF = mod(m.key.tpc - m.tun.open[s], 12);
      const notes = F.oneString(m, s, startF);
      if (fold) dimAll(r.scene);
      else r.scene.notes = [];
      for (const n of notes) upsert(r.scene, token(m, n, { dim: false }));
      for (let i = 1; i < notes.length; i++) { const st = notes[i].f - notes[i - 1].f; r.scene.steps.push({ s, f1: notes[i - 1].f, f2: notes[i].f, text: st === 1 ? 'H' : st === 2 ? 'W' : `${st}`, tone: st === 1 ? 'half' : '' }); }
      r.scene.isolate = new Set([s]);
      // neck first v5: one string has no hand position in it unless it is folded into one (its frame named "Frets 1–4"
      // beside a neck showing frets 7–14)
      if (!fold) r.scene.regions = [];
      if (fold) {
        const byMidi = new Map(m.fg.notes.map((n) => [n.midi, n]));
        notes.forEach((n) => { const q = byMidi.get(n.midi); if (q && q.s !== s) r.scene.links.push({ id: 'fold' + id(n), kind: 'unison', a: n, b: q, dim: true }); });
      }
      r.view = viewOf(notes.concat(fold ? m.fg.notes : []), 0, m);
      const pattern = r.scene.steps.map(step => step.text).join(' ');
      r.caption = `${T.keyName(m.key)} on the ${T.stringLabel(m.tun, s)}. ${pattern}`;
      r.legend = [{ k: 'steps', text: 'W = two frets, H = one fret' + (/\d/.test(pattern) ? '. Numbers count frets.' : '') }];
      r.hear = [{ id: 'string', label: 'Hear it up the string', events: notes.map((n, i) => ({ beat: i, dur: 1, midi: n.midi, pos: { s: n.s, f: n.f } })) }];
      return r;
    },
  });

  // L05 intervals
  def({
    id: 'interval', plan: 'L05', q: 'where', title: 'Intervals', short: 'Every place a chosen interval lands',
    blurb: 'Pick a distance, not a fret count. A third is a third wherever your hand is.',
    anchor: true, controls: [{ id: 'iv', type: 'interval' }, { id: 'below', type: 'toggle', label: 'Below too' }], exercises: ['E04'],
    eligible: () => true,
    compile(m, r, o) {
      const a = defaultAnchor(m);
      const iv = T.INTERVALS.find((x) => x.id === (o.iv || 'M3')) || T.INTERVALS[3];
      const an = full(m, a.s, a.f);
      const sp = T.spellPc(m.key, an.midi);
      dimAll(r.scene);
      upsert(r.scene, token(m, an, { emph: true, dim: false, ring: 'anchor', reg: T.midiName(an.midi, sp) }));
      const targets = [];
      const dirs = o.below ? [1, -1] : [1];
      for (const d of dirs) {
        const tm = an.midi + d * iv.semis;
        const tsp = T.transposeSp(sp, d * iv.steps, d * iv.semis);
        for (const p of T.positionsOfMidi(m.tun, tm, [Math.max(m.tun.capo, a.f - 5), Math.min(m.tun.frets, a.f + 5)])) {
          const n = full(m, p.s, p.f);
          const inKey = m.key.has(tm);
          upsert(r.scene, Object.assign(token(m, n), { dim: false, kind: inKey ? (n.degIndex === 0 ? 'tonic' : 'note') : 'chromatic', label: m.labels === 'none' ? '' : (m.labels === 'degrees' ? T.degreeLabel(m.key, tm) : T.spName(tsp)), reg: T.midiName(tm, tsp) }));
          r.scene.links.push({ id: 'iv' + id(p), kind: 'octave', a, b: p, dim: d < 0 });
          targets.push(Object.assign(p, { d }));
        }
      }
      r.view = viewOf([a].concat(targets), 1, m);
      const up = targets.filter((t) => t.d > 0);
      r.caption = `A ${iv.name} above ${T.midiName(an.midi, sp)} lands in ${up.length} place${up.length === 1 ? '' : 's'} near here${o.below ? `, and ${targets.length - up.length} below` : ''}. Same distance, different shapes.`;
      r.hear = [{ id: 'iv', label: `Hear the ${iv.name}`, events: up.length ? [{ beat: 0, dur: 1, midi: an.midi, pos: a }, { beat: 1, dur: 1, midi: an.midi + iv.semis, pos: up[0] }, { beat: 2.2, dur: 2, midi: an.midi, pos: a }, { beat: 2.2, dur: 2, midi: an.midi + iv.semis, pos: up[0] }] : [] }];
      return r;
    },
  });

  // L06 roots and landmarks
  def({
    id: 'roots', plan: 'L06', q: 'where', title: 'Root notes', short: 'Home notes, with their octaves named',
    blurb: 'Find home first. Everything else is a short walk from a root.',
    controls: [{ id: 'all', type: 'toggle', label: 'Across the neck' }], exercises: ['E01', 'E03'],
    eligible: () => true,
    compile(m, r, o) {
      const range = o.all || !m.fg ? [0, m.tun.frets] : [Math.max(0, m.fg.frame.from - 1), m.fg.frame.to + 1];
      const roots = T.positionsOfPc(m.tun, m.key.tpc, range);
      dimAll(r.scene);
      r.scene.notes.forEach((n) => { if (n.kind === 'tonic') n.dim = false; });
      const regs = new Set();
      for (const p of roots) { const n = full(m, p.s, p.f); const nm = T.midiName(n.midi, m.key.tonic); regs.add(nm); upsert(r.scene, token(m, n, { dim: false, reg: nm })); }
      // octave links between neighbouring registers inside the view
      const sorted = roots.map((p) => Object.assign({}, p, { midi: T.midiAt(m.tun, p.s, p.f) })).sort((a, b) => a.midi - b.midi);
      for (let i = 1; i < sorted.length; i++) if (sorted[i].midi - sorted[i - 1].midi === 12 && Math.abs(sorted[i].f - sorted[i - 1].f) <= 4) r.scene.links.push({ id: 'o' + i, kind: 'octave', a: sorted[i - 1], b: sorted[i], dim: true });
      r.view = o.all ? { from: 0, to: Math.min(m.tun.frets, 15) } : (r.view || viewOf(roots, 1, m));
      r.caption = `${regs.size} registers of ${T.spName(m.key.tonic)} ${o.all ? 'on the neck' : 'in reach'}: ${[...regs].sort((a, b) => T.parseNote(a).midi - T.parseNote(b).midi).join(', ')}. Same letter, different heights.`;
      r.hear = [{ id: 'roots', label: 'Hear the roots, low to high', events: sorted.filter((x, i, arr) => arr.findIndex((y) => y.midi === x.midi) === i).map((p, i) => ({ beat: i, dur: 1, midi: p.midi, pos: { s: p.s, f: p.f } })) }];
      return r;
    },
  });

  // L03 + L12 merged: how strings overlap, and where tuning bends shapes
  def({
    id: 'seam', plan: 'L03+L12', q: 'where', title: 'String tuning shifts', short: 'Why shapes bend a fret where string intervals change',
    blurb: 'Wherever two neighbouring strings are not a fourth apart, a shape adjusts across that gap.',
    anchor: true, controls: [{ id: 'shape', type: 'seg', options: [['P4', 'Fourths'], ['P8', 'Octaves']] }], demo: 'D02', exercises: ['E04', 'E16'],
    eligible: () => true,
    compile(m, r, o) {
      const { tun } = m;
      // A short string (the banjo's fifth) is a drone beside the neck, not a step in the chain. tun.open holds its
      // pitch as if it ran to the nut, so the gutter reads its real sounding pitch and the chain leaves it out.
      const isShort = (s) => ((tun.starts && tun.starts[s]) || 0) > 0;
      const snd = tun.sounding || tun.open;
      const fulls = tun.open.map((_, s) => s).filter((s) => !isShort(s));
      let a = defaultAnchor(m);
      if (isShort(a.s)) {
        const t = scaleNotesIn(m, 0, 7).find((n) => n.degIndex === 0 && !isShort(n.s));
        a = t ? { s: t.s, f: t.f } : { s: fulls[0], f: T.lowFret(tun, fulls[0]) };
      }
      const want = o.shape === 'P8' ? 12 : 5;
      dimAll(r.scene);
      // the open-string distances in the gutter
      for (let s = 0; s < tun.n - 1; s++) {
        const d = isShort(s) || isShort(s + 1) ? snd[s + 1] - snd[s] : tun.open[s + 1] - tun.open[s];
        const nm = d === 5 ? 'P4' : d === 4 ? 'M3' : d === 7 ? 'P5' : d === 3 ? 'm3' : d === 2 ? 'M2' : d < 0 ? '↓' + -d : d + '';
        r.scene.badges.push({ id: 'g' + s, text: nm, at: { s: s + 0.5, f: 0 }, tone: d === 5 ? '' : 'seam' });
      }
      // the same interval climbed string by string from the anchor
      let cur = { s: a.s, f: a.f }, chain = [cur];
      const pts = [];
      for (let i = fulls.indexOf(a.s) + (want === 12 ? 2 : 1); i > 0 && i < fulls.length; i += want === 12 ? 2 : 1) {
        const s = fulls[i];
        const prev = chain[chain.length - 1];
        const tm = T.midiAt(tun, prev.s, prev.f) + want;
        const f = tm - tun.open[s];
        if (!T.playable(tun, s, f)) break;
        const next = { s, f };
        const shift = f - prev.f;
        pts.push({ from: prev, to: next, shift });
        chain.push(next);
      }
      // spell the chain as the interval it is (a fourth above F is B♭, never A♯), not by the key's chromatic habit
      let csp = T.spellPc(m.key, T.midiAt(tun, a.s, a.f));
      chain.forEach((p, i) => {
        const n = full(m, p.s, p.f);
        if (i) csp = T.transposeSp(csp, want === 12 ? 7 : 3, want);
        const sp = m.key.has(n.midi) ? T.spellPc(m.key, n.midi) : csp;
        const lab = m.labels === 'none' ? '' : m.labels === 'degrees' ? T.degreeLabel(m.key, n.midi) : m.labels === 'fingers' ? token(m, n).label : T.spName(sp);
        upsert(r.scene, Object.assign(token(m, n), { dim: false, kind: m.key.has(n.midi) ? (n.degIndex === 0 ? 'tonic' : 'note') : 'chromatic', label: lab, reg: T.midiName(n.midi, sp) }));
      });
      for (const p of pts) r.scene.links.push({ id: 'sm' + id(p.to), kind: 'route', a: p.from, b: p.to, tone: want === 5 && p.shift !== 0 ? 'bend' : '', label: (p.shift >= 0 ? '+' : '') + p.shift });
      r.view = viewOf(chain, 2, m);
      if (want === 5) {
        // every neighbouring pair of full-length strings that is not a fourth, in the order the chain meets them
        const bends = [];
        for (let i = 0; i < fulls.length - 1; i++) {
          const d = tun.open[fulls[i + 1]] - tun.open[fulls[i]];
          if (d !== 5) bends.push({ A: T.stringName(tun, fulls[i]), B: T.stringName(tun, fulls[i + 1]), d });
        }
        const semis = (n) => `${n} semitone${n === 1 ? '' : 's'}`, frets = (n) => `${n} fret${n === 1 ? '' : 's'}`;
        const lead = 'Climbing a fourth string by string: ';
        if (!bends.length) {
          r.caption = lead + 'every pair here is a fourth, so the shape stays on the same fret all the way across.';
        } else if (bends.length === 1 && bends[0].d > 0) {
          const b = bends[0], diff = 5 - b.d;
          r.caption = `${lead}the same fret, until the ${b.A}–${b.B} pair, which is ${semis(b.d)} apart. The shape moves ${frets(Math.abs(diff))} ${diff > 0 ? 'higher' : 'lower'} to make up the difference.`;
        } else {
          const parts = bends.map((b) => (b.d < 0
            ? `the ${b.A} string is re-entrant, tuned ${semis(-b.d)} above the ${b.B} string, so the fourth above it sits ${frets(5 - b.d)} up on ${b.B}`
            : `the ${b.A}–${b.B} pair is ${semis(b.d)} apart, so the shape moves ${frets(Math.abs(5 - b.d))} ${5 - b.d > 0 ? 'higher' : 'lower'}`));
          const rest = bends.length < fulls.length - 1 ? ' Every other pair keeps the same fret.' : '';
          r.caption = lead + parts.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p)).join('. ') + '.' + rest;
        }
        const shorts = tun.open.map((_, s) => s).filter(isShort);
        if (shorts.length) r.caption += ` The short ${T.stringLabel(tun, shorts[0])} is a re-entrant drone and stays out of the chain.`;
      } else {
        r.caption = `Octaves two strings apart: the jump in frets depends on which pair you cross. Count it from the tuning, not from a rule of thumb.`;
      }
      r.legend = [{ k: 'seam', text: 'Intervals between open strings' }];
      r.hear = [{ id: 'seam', label: 'Hear the chain', events: chain.map((p, i) => ({ beat: i, dur: 1, midi: T.midiAt(tun, p.s, p.f), pos: p })) }];
      return r;
    },
  });

  // L10 repeating fragments
  def({
    id: 'fragment', plan: 'L10', q: 'out', title: 'Same pattern elsewhere', short: 'A small idea, found again elsewhere',
    blurb: 'Three notes you can already play, hiding all over the neck. Where they bend, the tuning did it.',
    anchor: true, controls: [{ id: 'len', type: 'seg', options: [['3', 'Three notes'], ['2', 'Two notes']] }], exercises: ['E10'],
    eligible: (m) => (m.fg ? true : 'Choose a fingering first'),
    compile(m, r, o) {
      const len = +(o.len || 3);
      const route = m.fg.up.map(T.parsePos).map((p) => full(m, p.s, p.f));
      const a = defaultAnchor(m);
      let k = route.findIndex((n) => n.s === a.s && n.f === a.f);
      if (k < 0 || k > route.length - len) k = 0;
      const frag = route.slice(k, k + len);
      const steps = frag.slice(1).map((n, i) => n.midi - frag[i].midi);
      const shapeOf = (ps) => ps.map((p) => `${p.s - ps[0].s}:${p.f - ps[0].f}`).join('|');
      const orig = shapeOf(frag);
      const found = [];
      for (let s = 0; s < m.tun.n; s++) for (let f = T.lowFret(m.tun, s); f <= Math.min(m.tun.frets, 17); f++) {
        const n0 = full(m, s, f);
        if (!m.key.has(n0.midi)) continue;
        // follow the same pitch steps on this string or the next, within a four-fret reach
        const walk = (ps) => {
          if (ps.length === len) return [ps];
          const last = ps[ps.length - 1], want = T.midiAt(m.tun, last.s, last.f) + steps[ps.length - 1];
          const outs = [];
          for (const s2 of [last.s, last.s + 1]) { if (s2 >= m.tun.n) continue; const f2 = want - m.tun.open[s2]; if (f2 >= T.lowFret(m.tun, s2) && f2 <= m.tun.frets && Math.abs(f2 - ps[0].f) <= 4) outs.push(...walk(ps.concat({ s: s2, f: f2 }))); }
          return outs;
        };
        for (const ps of walk([{ s, f }])) {
          if (!ps.every((p) => m.key.has(T.midiAt(m.tun, p.s, p.f)))) continue;
          if (ps.every((p, i) => p.s === frag[i].s && p.f === frag[i].f)) continue;
          // one realisation per starting note: prefer staying on one string, then fewer frets
          found.push({ ps, shape: shapeOf(ps), bent: shapeOf(ps) !== orig });
        }
      }
      const byStart = new Map();
      for (const x of found) { const k2 = id(x.ps[0]); const cur = byStart.get(k2); if (!cur || (x.shape === orig && cur.shape !== orig)) byStart.set(k2, x); }
      const list = [...byStart.values()].sort((x, y) => Math.abs(x.ps[0].f - frag[0].f) - Math.abs(y.ps[0].f - frag[0].f)).slice(0, 8);
      dimAll(r.scene);
      frag.forEach((n) => upsert(r.scene, token(m, n, { dim: false, emph: true })));
      r.scene.hulls.push({ id: 'frag', points: frag, tone: 'sel' });
      list.forEach((x, i) => {
        x.ps.forEach((p) => upsert(r.scene, token(m, full(m, p.s, p.f), { dim: false })));
        r.scene.hulls.push({ id: 'f' + i, points: x.ps, tone: x.bent ? 'bend' : 'same' });
      });
      r.view = viewOf(frag.concat(list.flatMap((x) => x.ps)), 1, m);
      const nb = list.filter((x) => x.bent).length;
      r.caption = `The ${steps.map((st) => (st === 1 ? 'H' : st === 2 ? 'W' : st + 'st')).join('–')} fragment from ${T.midiName(frag[0].midi, frag[0].sp)} turns up ${list.length} more times nearby. ${nb ? `${nb} of them change shape: the strings they cross are tuned differently.` : 'Every copy keeps its shape here.'}`;
      r.legend = [{ k: 'hull', text: 'Outlines group a fragment; dashed outlines changed shape' }];
      r.hear = [{ id: 'frag', label: 'Hear the fragment, then its copies', events: [frag].concat(list.slice(0, 3).map((x) => x.ps.map((p) => full(m, p.s, p.f)))).flatMap((g2, gi) => g2.map((n, i) => ({ beat: gi * (len + 1) + i, dur: 1, midi: n.midi, pos: { s: n.s, f: n.f } }))) }];
      return r;
    },
  });

  // L11 alternate routes through the same notes
  def({
    id: 'routes', plan: 'L11', q: 'out', title: 'Other fingerings', short: 'The same notes, fingered another way',
    blurb: 'Same melody, different road. Your hand decides which one feels like home.',
    controls: [{ id: 'alt', type: 'seg', options: [['nps', 'Three per string'], ['string', 'One string'], ['shift', 'Other shift']] }], exercises: ['E08'],
    eligible: (m) => (!m.fg ? 'Choose a fingering first' : m.key.degrees.length !== 7 ? 'Needs a seven-note scale' : true),
    compile(m, r, o) {
      const alt = o.alt || 'nps';
      const route = m.fg.up.map(T.parsePos).map((p) => full(m, p.s, p.f));
      const t0 = route.findIndex((n) => n.degIndex === 0);
      const phrase = route.slice(Math.max(0, t0), Math.max(0, t0) + 8);
      let altPs = null, note = '';
      if (alt === 'string') {
        let best = null;
        for (let s = 0; s < m.tun.n; s++) { const ps = phrase.map((n) => ({ s, f: n.midi - m.tun.open[s] })); if (ps.every((p) => p.f >= T.lowFret(m.tun, s) && p.f <= m.tun.frets)) { const spanF = ps[ps.length - 1].f; if (!best || spanF < best.spanF) best = { ps, spanF }; } }
        altPs = best && best.ps;
        note = altPs ? `All on the ${T.stringLabel(m.tun, altPs[0].s)}: exact same pitches, one long slide.` : 'No single string covers this phrase.';
      } else if (alt === 'nps') {
        const at = F.atlas(m);
        let best = null;
        for (const fg of at.nps) { const have = new Map(fg.notes.map((n) => [n.midi, n])); if (phrase.every((n) => have.has(n.midi))) { const ps = phrase.map((n) => have.get(n.midi)); const d = Math.abs(fg.frame.from - m.fg.frame.from); if (!best || d < best.d) best = { ps, d, fg }; } }
        altPs = best && best.ps;
        note = altPs ? `${best.fg.name}: the same eight pitches, three to a string.` : 'No three-per-string pattern holds this exact phrase; register would change.';
      } else {
        const sh = (m.fg.shifts || []).filter((x) => phrase.some((n) => n.midi === x.midi));
        if (sh.length) {
          altPs = phrase.map((n) => { const x = sh.find((y) => y.midi === n.midi); if (!x) return n; const other = x.options.find((q) => id(q) !== x.up) || x.options[0]; return other; });
          note = 'The other index/pinky choice for the stretch notes: same pitches, different hand movement.';
        } else note = 'No stretch notes in this phrase, so there is no shift to swap.';
      }
      dimAll(r.scene);
      phrase.forEach((n) => upsert(r.scene, token(m, n, { dim: false })));
      r.scene.links.push({ id: 'cur', kind: 'spine', points: phrase.map((n) => ({ s: n.s, f: n.f })) });
      if (altPs) {
        altPs.forEach((p) => upsert(r.scene, token(m, full(m, p.s, p.f), { dim: false, tone: 'a' })));
        r.scene.links.push({ id: 'alt', kind: 'route', points: altPs.map((p) => ({ s: p.s, f: p.f })), arrow: true });
      }
      r.view = viewOf(phrase.concat(altPs || []), 1, m);
      r.caption = note;
      r.legend = [{ k: 'spine', text: 'Dotted: your fingering' }, { k: 'route', text: 'Line with an arrow: the other route' }];
      r.hear = [{ id: 'a', label: 'Hear yours', events: phrase.map((n, i) => ({ beat: i * 0.75, dur: 0.75, midi: n.midi, pos: { s: n.s, f: n.f } })) }];
      if (altPs) r.hear.push({ id: 'b', label: 'Hear the other', events: altPs.map((p, i) => ({ beat: i * 0.75, dur: 0.75, midi: T.midiAt(m.tun, p.s, p.f), pos: p })) });
      return r;
    },
  });

  // L13 build around a chord
  def({
    id: 'grow', plan: 'L13', q: 'harmony', title: 'Build around a chord', short: 'Chord tones first, then the scale grows around them',
    blurb: 'The chord gives you landing notes. The scale gives you ways to travel between them.',
    controls: [{ id: 'stage', type: 'seg', options: [['1', 'Chord'], ['2', '+ Pentatonic'], ['3', '+ Scale']] }, { id: 'deg', type: 'chord' }], demo: 'D05', exercises: ['E11', 'E12'],
    eligible: need7,
    compile(m, r, o) {
      const stage = +(o.stage || 1);
      const ch = T.diatonicChord(m.key, +(o.deg || 0));
      const range = m.fg ? [Math.max(0, m.fg.frame.from - 1), m.fg.frame.to + 1] : [0, 5];
      const chordPcs = new Map(ch.roles.map((x) => [x.pc, x.role]));
      const pentaAdd = (ch.quality.sym === 'm' ? [5, 10] : [2, 9]).map((k) => mod(ch.root.pc + k, 12));
      r.scene.notes = [];
      const pool = m.fg ? m.fg.notes : scaleNotesIn(m, range[0], range[1]);
      const added = [];
      for (const n of pool) {
        const role = chordPcs.get(n.pc);
        if (role) upsert(r.scene, token(m, n, { kind: 'note', home:n.pc===m.key.tpc, shape: role === 'R' ? 'diamond' : undefined, tone: role === 'R' ? 'root' : undefined, label: m.labels === 'notes' ? label(m, n) : m.labels === 'none' ? '' : role }));
        else if (stage >= 2 && pentaAdd.includes(n.pc)) { upsert(r.scene, token(m, n, { kind: 'note', tone: 'b', available: true, emph: stage === 2, label: m.labels === 'notes' ? label(m, n) : m.labels === 'none' ? '' : T.degreeLabel({ ...m.key, tpc: ch.root.pc, byPc: new Map() }, n.midi) })); added.push(n); }
        else if (stage >= 3) { upsert(r.scene, token(m, n, { kind: 'note', tone: 'b', available: true, emph: true, label: m.labels === 'notes' ? label(m, n) : m.labels === 'none' ? '' : T.degreeLabel({ ...m.key, tpc: ch.root.pc, byPc: new Map() }, n.midi) })); added.push(n); }
      }
      // a playable triad grip inside the region (three adjacent strings)
      const grip = findGrip(m, ch, range);
      if (grip) {
        // the grip's own notes are shown, so its outline never circles empty frets
        for (const p of grip) { const n = full(m, p.s, p.f), role = chordPcs.get(n.pc != null ? n.pc : mod(n.midi, 12)); if (role) upsert(r.scene, token(m, n, { kind: 'note', dim: false, home:mod(n.midi,12)===m.key.tpc, shape: role === 'R' ? 'diamond' : undefined, tone: role === 'R' ? 'root' : undefined, label: m.labels === 'notes' ? label(m, n) : m.labels === 'none' ? '' : role })); }
        r.scene.hulls.push({ id: 'grip', points: grip, tone: 'chord', label: `${ch.symbol} grip` });
      }
      if (m.fg) r.scene.regions.push({ id: 'A', from: m.fg.frame.from, to: m.fg.frame.to, tone: 'sel' });
      r.view = viewOf(pool.concat(grip || []), 1, m);
      const names = ['', `${ch.symbol}: ${ch.roles.map((x) => T.spName(x.sp)).join('–')}`, '', ''];
      r.caption = stage === 1 ? `${names[1]}. Diamonds are the chord's root, circles its other tones. These are your landing notes.`
        : stage === 2 ? `Add two neighbours and ${ch.symbol} becomes a pentatonic: still mostly chord, with two passing notes (hexagons).`
          : `The full ${T.keyName(m.key)} scale, grown around ${ch.symbol}. The chord tones never moved.`;
      r.legend = [{ k: 'dia', text: 'Chord root' }, { k: 'dot', text: 'Chord tone' }];
      if (r.scene.notes.some(n=>n.home)) r.legend.push({ k:'homeTick', text:'Home in the key' });
      if (added.length) r.legend.push({ k: 'openHex', text: 'A note added around the chord' });
      const arp = pool.filter((n) => chordPcs.has(n.pc)).sort((a, b) => a.midi - b.midi);
      r.hear = [];
      if (grip) r.hear.push({ id: 'grip', label: `Hear ${ch.symbol}`, events: (grip.map((p, i) => ({ beat: i * 0.06, dur: 2.4, midi: T.midiAt(m.tun, p.s, p.f), pos: p }))) });
      r.hear.push({ id: 'arp', label: 'Hear the chord tones', events: arp.map((n, i) => ({ beat: i * 0.75, dur: 0.75, midi: n.midi, pos: { s: n.s, f: n.f } })) });
      r.chord = ch;
      return r;
    },
  });
  function findGrip(m, ch, range) {
    // iv-chords-shared v1: the chord book places the triad (top string set first, inside the hand); this search is the fallback
    try {
      const B = window.IntervalChords;
      if (B && B.triadNear && ch && ch.root) {
        const r = ch.root.pc, k = ch.roles.slice(0, 3).map((x) => mod(x.pc - r, 12)).sort((a, b) => a - b).join(',');
        const qid = { '0,4,7': '', '0,3,7': 'm', '0,3,6': 'dim', '0,4,8': 'aug' }[k];
        if (qid !== undefined) { const g = B.triadNear(r, qid, range); if (g) return g; }
      }
    } catch (e) {}
    const pcs = new Set(ch.roles.slice(0, 3).map((x) => x.pc));
    const sets = triadSets(m.tun);
    let best = null;
    for (const set of sets) {
      for (let f = range[0]; f <= range[1]; f++) {
        // each string: the chord tone nearest fret f inside the range
        const ps = set.map((s) => { let best2 = null; const loS = T.lowFret(m.tun, s); for (let g = Math.max(loS, f - 2); g <= Math.min(m.tun.frets, f + 2); g++) if (g >= Math.max(loS, range[0] - 1) && g <= range[1] + 1 && pcs.has(mod(T.midiAt(m.tun, s, g), 12))) { if (!best2 || Math.abs(g - f) < Math.abs(best2.f - f)) best2 = { s, f: g }; } return best2; });
        if (ps.some((p) => !p)) continue;
        const got = new Set(ps.map((p) => mod(T.midiAt(m.tun, p.s, p.f), 12)));
        if (got.size !== 3) continue;
        const sp = Math.max(...ps.map((p) => p.f)) - Math.min(...ps.map((p) => p.f));
        if (sp > 3) continue;
        const score = sp + (set[0] === m.tun.n - 3 ? 0 : 0.5);
        if (!best || score < best.score) best = { ps, score };
      }
      if (best) break;
    }
    return best && best.ps;
  }
  // QC:T01: derive adjacent 3-string triad sets dynamically for any 3..8-string instrument
  function triadSets(tun) {
    const out = [];
    for (let s = (tun && tun.n ? tun.n : 0) - 3; s >= 0; s--) out.push([s, s + 1, s + 2]);
    return out;
  }

  // L14 CAGED landmarks
  def({
    id: 'caged', plan: 'L14', q: 'harmony', title: 'CAGED chord shapes', short: 'The five chord forms hiding in the scale',
    blurb: 'Five chord shapes, linked end to end. C-A-G-E-D is the order they appear, not a song.',
    controls: [{ id: 'form', type: 'seg', options: [['near', 'Nearest'], ['all', 'All five']] }], exercises: ['E11'],
    eligible: (m) => needGuitar(m) === true ? (m.key.scale.quality ? true : 'Needs a major or minor home') : needGuitar(m),
    compile(m, r, o) {
      const q = m.key.scale.quality === 'min' ? 'min' : 'maj';
      const forms = F.cagedForms(m, m.key.tpc, q);
      const ref = m.fg ? (m.fg.frame.from + m.fg.frame.to) / 2 : 5;
      const near = forms.slice().sort((a, b) => Math.abs((a.frame.from + a.frame.to) / 2 - ref) - Math.abs((b.frame.from + b.frame.to) / 2 - ref))[0];
      const show = o.form === 'all' ? forms.filter((f) => f.frame.to <= 17) : [near];
      dimAll(r.scene);
      for (const fm of show) {
        for (const p of fm.positions) {
          const n = full(m, p.s, p.f);
          upsert(r.scene, token(m, n, { dim: false, kind: 'note', shape: p.role === 'R' ? 'diamond' : undefined, tone: p.role === 'R' ? 'root' : undefined, label: m.labels === 'degrees' || m.labels === 'fingers' ? p.role : label(m, n) }));
        }
        r.scene.hulls.push({ id: fm.id, points: fm.positions, tone: fm === near ? 'chord' : 'form', label: `${fm.form} shape` });
      }
      r.view = o.form === 'all' ? { from: 0, to: Math.min(m.tun.frets, 17) } : viewOf(near.positions.concat(m.fg ? m.fg.notes : []), 1, m);
      const chordName = T.spName(m.key.tonic) + (q === 'min' ? 'm' : '');
      r.caption = o.form === 'all'
        ? `${chordName} five ways: ${show.map((f) => f.form).join(' → ')} up the neck. Each form's root is a diamond you already know.`
        : `The ${near.form} shape of ${chordName} sits in ${span(near.frame)}, overlapping your fingering. A form names a shape; the chord is still ${chordName}.`;
      r.legend = [{ k: 'hull', text: 'Outline: a chord form, not a fingering' }, { k: 'dia', text: 'Chord root' }];
      r.hear = [{ id: 'form', label: `Hear the ${near.form} shape`, events: near.positions.slice().sort((a, b) => a.s - b.s).map((p, i) => ({ beat: i * 0.07, dur: 2.5, midi: T.midiAt(m.tun, p.s, p.f), pos: p })) }];
      return r;
    },
  });

  // L15 common tones
  // One E shape, with the same low root on both sides of the change.
  // Read the actual tuning and fret limit before offering a six-string example.
  function parallelGrip(m) {
    if (m.key.scale.id !== 'major' || !F.isStd6Gaps(m.tun) || m.tun.capo) return;
    return F.cagedForms(m, m.key.tpc).find(x => x.form === 'E');
  }
  function parallelChange(m, r, grip) {
    const minor = T.makeKey(m.key.tonic, 'minor');
    const from = grip.positions, to = F.cagedForms(m, m.key.tpc, 'min').find(x => x.id === grip.id).positions;
    const name = T.spName(m.key.tonic), third = from.find(p => p.role === '3');
    const target = to[third.s];
    // This example has its own hand frame. Do not bring across the player's
    // range washes, route or any fingers from a different scale position.
    const mark = (p, key) => {
      const n = F.noteAt({ ...m, key }, p.s, p.f);
      n.finger = p.f ? (grip.rootFret ? [1, 3, 4, 2, 1, 1][p.s] : [0, 2, 3, 1, 0, 0][p.s]) : 0;
      if (p === target && p.f) n.finger = 1;
      return token(m, n, { sp: n.sp, kind: 'note', shape: p.role === 'R' ? 'diamond' : undefined,
        ring: p === third || p === target ? undefined : 'held', tone: p === target ? 'b' : undefined,
        sub: p === target && m.labels === 'both' ? n.deg : '' });
    };
    r.scene = { notes: [...from.map(p => mark(p, m.key)), mark(target, minor)],
      links: [{ id: 'third', kind: 'route', a: third, b: target, arrow: true }] };
    r.view = viewOf(from, 1, m);
    r.parallel = true;
    r.legend = [{ k: 'held', text: 'Same pitch and place' }, { k: 'dia', text: name + ' root' }, { k: 'hex', text: 'Minor third' }];
    r.caption = `${name} → ${name}m. Let five strings ring. On string 3, lower ${T.spName(m.key.degrees[2].sp)} to ${T.spName(minor.degrees[2].sp)}.`;
    const note = (pos, beat, end) => ({ pos, beat, dur: end - beat, midi: T.midiAt(m.tun, pos.s, pos.f) });
    const start = from.map(p => note(p, p.s * .03, p === third ? 2 : 4));
    r.hear = [
      { id: 'tie', label: 'Hold five', exact: true, events: [...start, note(target, 2, 4)] },
      { id: 'strum', label: 'Strum both', exact: true, events: [
        ...from.map(p => note(p, p.s * .03, 1.8)), ...to.map(p => note(p, 2 + p.s * .03, 4))] },
    ];
    return r;
  }
  def({
    id: 'common', plan: 'L15', q: 'harmony', title: 'Common tones', short: 'What stays still when the chord changes',
    blurb: 'Two stay, one moves. Your fingers can do less work than the chord names suggest.',
    controls: [{ id: 'to', type: 'chord', label: 'Change to' }], demo: 'D06', exercises: ['E13'],
    parallelGrip,
    eligible: (m) => (need7(m) === true ? (m.tun.n >= 3 ? true : 'Needs at least three strings') : need7(m)),
    compile(m, r, o) {
      const I = T.diatonicChord(m.key, 0);
      const grip = o.to === 'minor' && parallelGrip(m);
      if (grip) return parallelChange(m, r, grip);
      const to = T.diatonicChord(m.key, o.to != null && o.to !== 'minor' ? +o.to : 5);
      const range = m.fg ? [m.fg.frame.from - 1, m.fg.frame.to + 2] : [2, 8];
      const g1 = (o.voicing && o.voicing.map((p) => ({ s: p.s, f: p.f }))) || findGrip(m, I, range) || findGrip(m, I, [0, 12]);
      if (!g1) { r.caption = 'No three-string grip found here.'; return r; }
      const toPcs = new Set(to.roles.map((x) => x.pc));
      const g2 = g1.map((p) => {
        const pc = mod(T.midiAt(m.tun, p.s, p.f), 12);
        if (toPcs.has(pc)) return { ...p, held: true };
        // move to the nearest chord tone of the new chord on the same string
        let best = null; for (let d = 1; d <= 3; d++) for (const sgn of [1, -1]) { const f = p.f + sgn * d; if (f >= 0 && toPcs.has(mod(T.midiAt(m.tun, p.s, f), 12)) && !best) best = { s: p.s, f }; } return { ...best, moved: true, from: p };
      });
      const missing = [...toPcs].filter((pc) => !g2.some((p) => mod(T.midiAt(m.tun, p.s, p.f), 12) === pc));
      r.scene.notes = r.scene.notes.map((n) => Object.assign(n, { dim: true }));
      g2.forEach((p) => {
        const n = full(m, p.s, p.f);
        const root = mod(n.midi,12) === to.root.pc;
        upsert(r.scene, token(m, n, { dim:false, kind:'note', shape:root ? 'diamond' : undefined,
          home:mod(n.midi,12) === m.key.tpc, ring:p.held ? 'held' : undefined,
          tone:p.moved ? 'b' : undefined, emph:p.moved }));
        if (p.moved) { upsert(r.scene, token(m, full(m, p.from.s, p.from.f), { dim: true, kind: 'ghost' })); r.scene.links.push({ id: 'mv' + id(p), kind: 'route', a: p.from, b: p, arrow: true }); }
      });
      const heldN = g2.filter((p) => p.held).length;
      const bass = g2.slice().sort((a, b) => T.midiAt(m.tun, a.s, a.f) - T.midiAt(m.tun, b.s, b.f))[0];
      const bassSp = T.spellPc(m.key, T.midiAt(m.tun, bass.s, bass.f));
      const inv = mod(T.midiAt(m.tun, bass.s, bass.f), 12) !== to.root.pc ? `${to.symbol}/${T.spName(bassSp)}` : to.symbol;
      r.view = viewOf(g1.concat(g2), 2, m);
      r.caption = `${I.symbol} to ${inv}: ${heldN} note${heldN === 1 ? '' : 's'} hold their exact pitch and position, ${3 - heldN} move${3 - heldN === 1 ? 's' : ''}.${missing.length ? ` (${missing.map((pc) => T.spName(T.spellPc(m.key, pc))).join(', ')} is left out of this voicing.)` : ''}`;
      r.legend = [{ k:'held', text:'Same pitch and place' }, { k:'route', text:'Moving voice' }];
      if (g2.some(p => mod(T.midiAt(m.tun,p.s,p.f),12) === to.root.pc)) r.legend.push({ k:'dia', text:to.symbol+' root' });
      if (r.scene.notes.some(n=>n.home)) r.legend.push({ k:'homeTick', text:'Home in the key' });
      const c1 = g1.map((p) => T.midiAt(m.tun, p.s, p.f)), c2 = g2.map((p) => T.midiAt(m.tun, p.s, p.f));
      r.hear = [{ id: 'change', label: `Hear ${I.symbol} → ${inv}`, events: g1.map((p, i) => ({ beat: i * 0.05, dur: 1.8, midi: c1[i], pos: p })).concat(g2.map((p, i) => ({ beat: 2 + i * 0.05, dur: 1.8, midi: c2[i], pos: { s: p.s, f: p.f } }))) }];
      return r;
    },
  });

  // L16 follow the chords (Jam clock)
  def({
    id: 'follow', plan: 'L16', q: 'harmony', title: 'Follow the chords', short: 'Current chord tones, marked on your scale',
    blurb: 'Keep the scale still. Let the chord tell you where to land.',
    controls: [{ id: 'next', type: 'toggle', label: 'Show the next chord' }, { id: 'thirds', type: 'toggle', label: 'Aim for thirds' }], demo: 'D08', exercises: ['E14'],
    eligible: () => true, jam: true,
    compile(m, r, o) {
      const cur = m.chord, nxt = m.nextChord;
      if (!cur) { r.caption = 'Start a groove and the current chord’s tones appear here, in time.'; return r; }
      const curPc = new Map(cur.roles.map((x) => [x.pc, x.role]));
      const nxtPc = nxt ? new Map(nxt.roles.map((x) => [x.pc, x.role])) : new Map();
      r.scene.notes.forEach((n) => {
        if (n.ring === 'lane') n.ring = undefined;
        const pc = mod(T.midiAt(m.tun, n.s, n.f), 12);
        const role = curPc.get(pc);
        if (role) {
          const aim = o.thirds ? /3/.test(role) : true;
          Object.assign(n, { dim: !aim, kind: 'note', shape: role === 'R' ? 'diamond' : undefined, tone: role === 'R' ? 'root' : (/3/.test(role) && o.thirds ? 'b' : undefined), label: m.labels === 'none' ? '' : m.labels === 'degrees' ? role : n.label, emph: aim });
        } else {
          Object.assign(n, { kind: n.kind === 'tonic' ? 'tonic' : 'note', dim: true });
          if (o.next && nxtPc.has(pc)) Object.assign(n, { ring: 'next' });
        }
        if (o.next && nxtPc.has(pc) && role) n.ring = 'next';
      });
      r.caption = `Now ${cur.symbol}${nxt ? `, next ${nxt.symbol}` : ''}. ${o.thirds ? 'Hexagons are its thirds: land on one at the change.' : 'Bright notes belong to the chord. Land on one when it changes.'}`;
      r.legend = [{ k: 'dia', text: 'Chord root' }, { k: 'dim', text: 'Scale notes to travel through' }].concat(o.next ? [{ k: 'next', text: 'In the next chord' }] : []);
      return r;
    },
  });

  // L17 voice-leading lines (generalized in Slice FB3 across all 7-note keys/modes, wired to IntervalBrain.guideToneThreads)
  def({
    id: 'voice', plan: 'L17', q: 'harmony', title: 'Voice-leading lines', short: 'Guide tones moving through changes',
    blurb: 'Two quiet lines (3rds and 7ths) tell the whole progression. One holds while the other steps.',
    controls: [{ id: 'prog', type: 'seg', options: [['cadence', 'Cadence'], ['turn', 'Turnaround'], ['vamp', 'Modal vamp']] }], exercises: [],
    eligible: (m) => (m.key.degrees.length === 7 ? true : 'Uses a seven-note scale'),
    compile(m, r, o = {}) {
      const scId = m.key.scale.id;
      const modeKind = o.prog || 'cadence';
      const degSeq = modeKind === 'vamp'
        ? (scId === 'dorian' ? [0, 3, 0] : scId === 'mixolydian' ? [0, 6, 0] : scId === 'lydian' ? [0, 1, 0] : scId === 'phrygian' || scId === 'phrygianDominant' ? [0, 1, 0] : [0, 3, 0])
        : modeKind === 'turn'
          ? [0, 5, 1, 4]
          : [1, 4, 0];
      const chords = degSeq.map((d) => T.diatonicChord(m.key, d, true));
      // In minor / Aeolian cadences, raise V's 3rd to the harmonic leading tone when IntervalBrain is active or minor V7 is implied
      const isMinorCad = (scId === 'minor' || scId === 'harmonicMinor') && modeKind === 'cadence';
      const brainBars = chords.map((ch, idx) => {
        const rootSemi = mod(ch.root.pc - m.key.tpc, 12);
        // ch.quality is { sym, name } from CHORD_Q; map its symbol to the brain's quality names
        const sq = ch.quality && ch.quality.sym;
        const q = (isMinorCad && degSeq[idx] === 4) ? '7' : sq === 'm7' ? 'm7' : sq === 'ø7' ? 'm7b5' : sq === '°7' ? 'dim7' : sq === 'm(maj7)' ? 'mmaj7' : sq === '7' ? '7' : 'maj7';
        return { segs: [{ root: rootSemi, q }] };
      });
      let brainThreads = null;
      if (typeof window !== 'undefined') {
        if (window.IntervalBrain && window.IntervalBrain.guideToneThreads) {
          brainThreads = window.IntervalBrain.guideToneThreads(brainBars, { tonic: m.key.tpc, mode: scId });
        } else if (!window.__ivBrainLoading && typeof document !== 'undefined') {
          window.__ivBrainLoading = true;
          const sc = document.createElement('script'); sc.src = 'music-brain.js'; sc.async = true; document.head.appendChild(sc);
        }
      }
      const range = m.fg ? [Math.max(m.tun.capo || 0, m.fg.frame.from - 1), m.fg.frame.to + 2] : [Math.max(m.tun.capo || 0, 2), Math.max(m.tun.capo || 0, 2) + 6];
      const gt = (ch, idx) => {
        if (brainThreads && brainThreads[idx] && Array.isArray(brainThreads[idx].guidePcs)) return brainThreads[idx].guidePcs;
        return [ch.roles[1].pc, ch.roles[3].pc];
      };
      const placeNear = (pc, nearMidi) => { let best = null; for (let mm = nearMidi - 6; mm <= nearMidi + 6; mm++) if (mod(mm, 12) === pc && (!best || Math.abs(mm - nearMidi) < Math.abs(best - nearMidi))) best = mm; return best; };
      const start = gt(chords[0], 0);
      let v1 = placeNear(start[0], 60), v2 = placeNear(start[1], 65);
      const lines = [[v1], [v2]];
      for (let i = 1; i < chords.length; i++) {
        const [pa, pb] = gt(chords[i], i);
        const c1 = Math.abs(placeNear(pa, v1) - v1) + Math.abs(placeNear(pb, v2) - v2);
        const c2 = Math.abs(placeNear(pb, v1) - v1) + Math.abs(placeNear(pa, v2) - v2);
        [v1, v2] = c1 <= c2 ? [placeNear(pa, v1), placeNear(pb, v2)] : [placeNear(pb, v1), placeNear(pa, v2)];
        lines[0].push(v1); lines[1].push(v2);
      }
      const prefHi = Math.min(m.tun.n - 1, m.tun.n >= 6 ? 4 : m.tun.n - 1);
      const prefLo = Math.max(0, prefHi - 1);
      const pos = (midi, pref) => { const c = T.positionsOfMidi(m.tun, midi, [range[0], range[1]]); return c.sort((a, b) => Math.abs(a.s - pref) - Math.abs(b.s - pref))[0] || T.positionsOfMidi(m.tun, midi)[0]; };
      const P = lines.map((ln, li) => ln.map((mm) => pos(mm, li ? prefHi : prefLo)));
      if (P.flat().some((p) => !p)) { r.caption = 'These guide tones fall outside this instrument\u2019s range.'; return r; }
      dimAll(r.scene);
      P.forEach((ln, li) => ln.forEach((p, i) => {
        const n = full(m, p.s, p.f);
        const roleObj = chords[i].roles.find((x) => x.pc === mod(lines[li][i], 12));
        upsert(r.scene, token(m, n, { dim: false, kind: 'note', tone: li ? 'b' : undefined, emph: true, label: m.labels === 'degrees' ? (roleObj ? roleObj.role : chords[i].roles[li ? 3 : 1].role) : label(m, n) }));
        if (i) r.scene.links.push({ id: `v${li}${i}`, kind: lines[li][i] === lines[li][i - 1] ? 'spine' : 'route', a: ln[i - 1], b: p, arrow: lines[li][i] !== lines[li][i - 1], curve: lines[li][i] === lines[li][i - 1] });
      }));
      r.view = viewOf(P.flat(), 2, m);
      const nm = (mm) => T.spName(T.spellPc(m.key, mm));
      r.caption = `${chords.map((c, idx) => (isMinorCad && degSeq[idx] === 4 ? T.spName(c.root.sp) + '7' : c.symbol)).join(' → ')}: ${lines[0].map(nm).join('→')} and ${lines[1].map(nm).join('→')}. A voice path is a sound path; your fingers may take another way.`;
      r.legend = [{ k: 'route', text: 'Arrow: the voice steps' }, { k: 'spine', text: 'Arc: the voice holds' }];
      r.hear = [{ id: 'lines', label: 'Hear the two lines', events: chords.flatMap((_, i) => [{ beat: i * 2, dur: 2, midi: lines[0][i], pos: P[0][i] }, { beat: i * 2, dur: 2, midi: lines[1][i], pos: P[1][i] }]) }];
      return r;
    },
  });

  // L18 same notes or changed notes
  def({
    id: 'home', plan: 'L18', q: 'harmony', title: 'Relative & parallel keys', short: 'The same notes with a new home, or one note nudged',
    blurb: 'Same pitches, different gravity. Or the same home with one note nudged.',
    controls: [{ id: 'kind', type: 'seg', options: [['relative', 'Relative'], ['parallel', 'Parallel']] }, { id: 'flip', type: 'toggle', label: 'Show the other home' }], demo: 'D07', exercises: ['E15'],
    eligible: (m) => (['major', 'minor', 'dorian', 'mixolydian', 'lydian', 'phrygian', 'locrian'].includes(m.key.scale.id) ? true : 'Compares diatonic modal homes'),
    compile(m, r, o) {
      const kind = o.kind || 'relative';
      let k2, changed = [];
      if (kind === 'relative') {
        // QC:K5: map each mode to its own parent major (Dorian -> bVII [deg 6], minor -> bIII [deg 2], etc.)
        const REL = { major: { deg: 5, scale: 'minor' }, minor: { deg: 2, scale: 'major' }, dorian: { deg: 6, scale: 'major' }, phrygian: { deg: 5, scale: 'major' }, lydian: { deg: 4, scale: 'major' }, mixolydian: { deg: 3, scale: 'major' }, locrian: { deg: 1, scale: 'major' } };
        const rel = REL[m.key.scale.id] || { deg: 2, scale: 'major' };
        k2 = T.makeKey(m.key.degrees[rel.deg].sp, rel.scale);
      } else {
        const parMap = { lydian: 'major', major: 'mixolydian', mixolydian: 'major', dorian: 'minor', minor: 'dorian', phrygian: 'minor', locrian: 'phrygian' };
        const tgt = o.target || parMap[m.key.scale.id] || 'mixolydian';
        k2 = T.makeKey(m.key.tonic, tgt);
        changed = k2.degrees.filter((d) => !m.key.has(d.pc));
      }
      const show = o.flip ? k2 : m.key;
      const pool = m.fg ? uniq(m.fg.notes) : scaleNotesIn(m, 0, 5);
      const m2 = Object.assign({}, m, { key: show });
      r.scene.notes = [];
      // QC:K6: track the actually displayed notes so r.hear plays the flipped/moved pitches
      const shownPool = [];
      if (kind === 'relative') {
        for (const n of pool) {
          upsert(r.scene, token(m2, F.noteAt(m2, n.s, n.f), { finger: n.finger }));
          shownPool.push(n);
        }
      } else {
        for (const n of pool) {
          const sameInB = k2.has(n.midi);
          if (o.flip && !sameInB) {
            // the note moves one fret; draw where it goes and use that moved note in audio
            const up = [1, -1].map((d) => ({ s: n.s, f: n.f + d })).find((p) => p.f >= 0 && changed.some((c) => c.pc === mod(T.midiAt(m.tun, p.s, p.f), 12)));
            if (up) {
              const moved = F.noteAt(m2, up.s, up.f);
              upsert(r.scene, token(m2, moved, { tone: 'b', emph: true }));
              upsert(r.scene, { s: n.s, f: n.f, kind: 'ghost', label: '' });
              r.scene.links.push({ id: 'mv' + id(n), kind: 'route', a: n, b: up, arrow: true });
              shownPool.push(moved);
              continue;
            }
          }
          const kept = F.noteAt(m2, n.s, n.f);
          upsert(r.scene, token(m2, kept, !sameInB && !o.flip ? { tone: 'b' } : {}));
          shownPool.push(kept);
        }
      }
      if (m.fg) r.scene.regions.push({ id: 'A', from: m.fg.frame.from, to: m.fg.frame.to, tone: 'sel' });
      r.view = viewOf(pool, 1, m);
      r.caption = kind === 'relative'
        ? (o.flip ? `${T.keyName(m.key)} and ${T.keyName(k2)} share every note. Now showing ${T.keyName(show)}: the squares (home) and the degree numbers moved; the notes did not.` : `${T.keyName(m.key)} and ${T.keyName(k2)} share every note. Show the other home and watch what moves: only the squares and the numbers.`)
        // content sweep v1: the note each key has in place of the other's, a semitone either side (Dorian's F♯ for minor's F,
        // major's B for Mixolydian's B♭); it read "F instead of E" from A Dorian
        : `${T.keyName(m.key)} versus ${T.keyName(k2)}: same home, ${changed.map((c) => T.spName(c.sp)).join(', ')} instead of ${changed.map((c) => { const own = [1, -1].map((d) => c.pc + d).find((pc) => m.key.has(pc) && !k2.has(pc)); return T.spName(T.spellPc(m.key, own != null ? own : c.pc - 1)); }).join(', ')}. ${changed.length === 1 ? 'That one note is the whole difference.' : `Those ${changed.length} notes are the whole difference.`}`;
      r.legend = kind === 'relative' ? [{ k: 'sq', text: 'Home in the key shown' }] : [{ k: 'hex', text: changed.length === 1 ? 'The note that differs' : 'The notes that differ' }];
      r.other = k2;
      const sorted = shownPool.slice().sort((a, b) => a.midi - b.midi);
      const diffPcs = new Set(kind === 'parallel' ? (o.flip ? changed.map((c) => c.pc) : m.key.degrees.filter((d) => !k2.has(d.pc)).map((d) => d.pc)) : []);
      let phrase = sorted.slice(0, 8);
      if (diffPcs.size && !phrase.some((n) => diffPcs.has(mod(n.midi, 12)))) {
        const idx = sorted.findIndex((n) => diffPcs.has(mod(n.midi, 12)));
        if (idx >= 0) phrase = sorted.slice(Math.max(0, idx - 5), Math.max(8, idx + 3)).slice(0, 8);
      }
      r.hear = [{ id: 'home', label: `Hear it over ${T.spName(show.tonic)}`, drone: show.tpc, events: phrase.map((n, i) => ({ beat: 1 + i * 0.75, dur: 0.75, midi: n.midi, pos: { s: n.s, f: n.f } })) }];
      return r;
    },
  });

  const byId = Object.fromEntries(L.map((l) => [l.id, l]));
  function apply(m) {
    // A folded run uses one hand position. A previous bridge must not
    // leave its arrows or labels on this string.
    const base = compose(m.lens?.id === 'string' ? { ...m, scope: 'fingering' } : m);
    if (!m.lens || !byId[m.lens.id]) return base;
    const lens = byId[m.lens.id];
    const ok = lens.eligible(m);
    if (ok !== true) { base.caption = `${lens.title} isn’t available here: ${ok}.`; base.blocked = ok; return base; }
    const out = lens.compile(m, base, m.lens.opts || {});
    out.lens = lens;
    if (m.degreeHues && lens.id === 'home') out.notice = 'Degree hues are paused: this lens uses colour to mark the changed note.';
    return out;
  }

  IL.Lenses = { compose, apply, list: L, byId, Q, routeEvents, token, label, scaleNotesIn, findGrip, triadSets, viewOf, stringIndex };
})(IL);

