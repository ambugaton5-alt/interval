/* Interval · Lenses — fingerings, neighbours and bridges
   A fingering is first-class state: per-string positions, suggested fingers, a home frame,
   index/pinky lanes, ascent/descent routes, recorded shift alternatives and provenance.
   A rectangular crop of scale notes is NOT a fingering; every record here carries a route. */
(function (IL) {
  'use strict';
  const T = IL.T;
  const { mod } = T;

  // ---------------------------------------------------------------- helpers
  const keyOf = (ctx) => ctx.key;
  function noteAt(ctx, s, f) {
    const midi = T.midiAt(ctx.tun, s, f);
    const pc = mod(midi, 12);
    const d = ctx.key.byPc.get(pc);
    return { s, f, midi, pc, deg: d ? d.label : null, degIndex: d ? d.i : -1, sp: T.spellPc(ctx.key, pc) };
  }
  const inScale = (ctx, s, f) => ctx.key.has(T.midiAt(ctx.tun, s, f));
  function scaleMidisBetween(ctx, lo, hi) { // scale pitches strictly between lo and hi
    const out = [];
    for (let m = lo + 1; m < hi; m++) if (ctx.key.has(m)) out.push(m);
    return out;
  }
  function nextScaleMidi(ctx, m, dir = 1) { let x = m + dir; while (!ctx.key.has(x)) x += dir; return x; }
  const isStd6Gaps = (tun) => tun.n === 6 && tun.open.slice(1).map((m, s) => m - tun.open[s]).join(',') === '5,5,5,4,5';
  const supported = (ctx) => ctx.tun.family === 'guitar' && (ctx.tun.id === 'standard' || isStd6Gaps(ctx.tun));

  // ---------------------------------------------------------------- compact (hand-frame) fingerings
  // Frame: index finger at fret i, fingers 1-4 on frets i..i+3. Lanes: index reach at i-1, pinky reach at i+4.
  // At i = 1 the index lane is the open string. Lane notes are added only to fill a missing scale step.
  function compact(ctx, i, opts = {}) {
    if (!supported(ctx)) return null;
    const { tun } = ctx;
    const lo = i, hi = i + 3;
    if (hi > tun.frets) return null;
    const core = [];
    // open position (neck first v2): with the hand at fret 1 an open string is always the way to its note. A fretted
    // note that only repeats the next string's open note (fret 5, or fret 4 on the G string) is left out, and a
    // missing step goes to an open string before a little-finger reach. Fingers are the fret numbers.
    const dupOpen = (s, f) => i === 1 && s + 1 < tun.n && tun.open[s] + f === tun.open[s + 1] && ctx.key.has(tun.open[s + 1]);
    for (let s = 0; s < tun.n; s++) for (let f = lo; f <= hi; f++) if (f >= 1 && inScale(ctx, s, f) && !dupOpen(s, f)) core.push({ ...noteAt(ctx, s, f), finger: f - i + 1, lane: null });
    if (core.length < 6) return null;
    core.sort((a, b) => a.midi - b.midi);
    const shifts = [];
    const all = core.slice();
    const lanePos = (m) => {
      const opts2 = [];
      for (let s = 0; s < tun.n; s++) {
        const f = m - tun.open[s];
        if (f === i - 1 && f >= 0) opts2.push({ ...noteAt(ctx, s, f), finger: f === 0 ? 0 : 1, lane: f === 0 ? 'open' : 'index' });
        if (f === i + 4 && f <= tun.frets) opts2.push({ ...noteAt(ctx, s, f), finger: 4, lane: 'pinky' });
      }
      return opts2;
    };
    for (let k = 0; k < core.length - 1; k++) {
      for (const m of scaleMidisBetween(ctx, core[k].midi, core[k + 1].midi)) {
        const o = lanePos(m);
        if (!o.length) return null; // a hole the hand frame cannot reach: not a usable fingering
        // ascending tends to stay on the lower string (pinky reach); descending on the higher string (index reach);
        // an open string wins both ways
        const open = o.find((x) => x.lane === 'open');
        const up = open || o.find((x) => x.lane === 'pinky') || o[0];
        const down = open || o.find((x) => x.lane === 'index') || o[0];
        shifts.push({ midi: m, options: o, up: T.posId(up), down: T.posId(down) });
      }
    }
    // the open-position frame may also start on open strings below the first fretted note
    if (i === 1) {
      for (let s = 0; s < tun.n; s++) {
        const m = tun.open[s];
        if (ctx.key.has(m) && m < core[0].midi && s === 0) shifts.push({ midi: m, options: [{ ...noteAt(ctx, s, 0), finger: 0, lane: 'open' }], up: `s${s}f0`, down: `s${s}f0`, extend: true });
      }
    }
    const pick = (dir) => {
      const list = core.slice();
      for (const sh of shifts) {
        const id = dir === 'up' ? sh.up : sh.down;
        list.push(sh.options.find((o) => T.posId(o) === id));
      }
      return list.sort((a, b) => a.midi - b.midi);
    };
    const upNotes = pick('up');
    const downNotes = pick('down').reverse();
    const perString = Array.from({ length: tun.n }, (_, s) => upNotes.filter((n) => n.s === s).length);
    if (perString.some((c) => c === 0)) return null;
    // iv-atlas v1 (fingers): a reach never shares a finger with a fretted note on its string. With the pinky
    // reaching to i+4 and a note at i+3, the hand shifts up a fret (1-3-4); with the index reaching back to
    // i-1 and a note at i, it shifts down (1-2-4). One finger, one fret, which is what the hand can play.
    for (let s = 0; s < tun.n; s++) {
      const row = upNotes.filter((n) => n.s === s), pk = row.find((n) => n.lane === 'pinky'), ix = row.find((n) => n.lane === 'index');
      if (pk && row.some((n) => n !== pk && n.f > 0 && n.finger === 4)) row.forEach((n) => { if (n !== pk && n.f > 0) n.finger = Math.max(1, n.f - i); });
      if (ix && row.some((n) => n !== ix && n.f > 0 && n.finger === 1)) row.forEach((n) => { if (n !== ix && n.f > 0) n.finger = Math.min(4, n.f - i + 2); });
      // still doubled (four notes on one string, as in harmonic minor): fingers follow the frets in order
      const fr = row.filter((n) => n.f > 0).sort((a, b) => a.f - b.f), fs = fr.map((n) => n.finger);
      if (fs.some((x, k) => k && x <= fs[k - 1])) {
        const g = fr.slice(1).map((n, k) => n.f - fr[k].f);
        const set = fr.length >= 4 ? [1, 2, 3, 4] : fr.length === 3 ? (g[0] === 2 && g[1] === 1 ? [1, 3, 4] : g[0] === 1 && g[1] === 1 ? [1, 2, 3] : [1, 2, 4]) : fr.length === 2 ? (g[0] >= 3 ? [1, 4] : g[0] === 2 ? [1, 3] : [1, 2]) : [1];
        fr.forEach((n, k) => { n.finger = set[Math.min(k, set.length - 1)]; });
      }
    }
    const stretches = shifts.filter((s) => !s.extend && s.options.every((o) => o.lane !== 'open')).length;
    const tonicLow = upNotes.find((n) => n.degIndex === 0);
    const name = i === 1 && core.some((n) => n.f <= 3) ? 'Open position' : `Hand at fret ${i}`;
    const fg = {
      id: `cmp:${ctx.key.scale.id}:${T.spName(ctx.key.tonic)}:${i}`,
      version: 1, kind: 'compact', name, style: 'compact',
      tuning: ctx.tun.id, frame: { from: i, to: i + 3 }, lanes: { index: i - 1, pinky: i + 4 },
      notes: upNotes, up: upNotes.map(T.posId), down: downNotes.map(T.posId), shifts,
      perString, stretches, root: tonicLow ? { s: tonicLow.s, f: tonicLow.f, finger: tonicLow.finger } : null,
      span: [Math.min(...upNotes.map((n) => n.f)), Math.max(...upNotes.map((n) => n.f))],
      provenance: { source: 'computed', rule: 'one finger per fret in a four-fret frame; index/pinky reach only to fill a missing step', review: 'pending' },
    };
    fg.score = scoreFingering(ctx, fg);
    return fg;
  }
  function scoreFingering(ctx, fg) {
    const n = ctx.key.degrees.length;
    const ideal = n === 7 ? [2, 3] : [2, 2];
    let s = 0;
    fg.perString.forEach((c) => { s += c >= ideal[0] && c <= ideal[1] ? 2 : c === 1 ? -1 : 0; });
    s -= fg.stretches * 1.5;
    s += fg.notes.length >= (n === 7 ? 15 : 11) ? 2 : 0;
    if (fg.root && fg.root.s <= 1) s += 1;
    return s;
  }

  // ---------------------------------------------------------------- three notes per string
  // Fingers by span: within four frets W+H → 1-3-4, H+W → 1-2-4; W+W spans five frets → 1-2-4 with an index-middle stretch.
  function nps(ctx, startDegIndex, minFret = 0) {
    if (!supported(ctx) || ctx.key.degrees.length !== 7) return null;
    const { tun } = ctx;
    const deg = ctx.key.degrees[startDegIndex];
    let f0 = mod(deg.pc - tun.open[0], 12);
    while (f0 < minFret) f0 += 12;
    if (f0 > 14) return null;
    let m = tun.open[0] + f0;
    const notes = [];
    for (let s = 0; s < tun.n; s++) {
      const row = [];
      for (let k = 0; k < 3; k++) {
        const f = m - tun.open[s];
        if (f < 0 || f > tun.frets) return null;
        row.push(noteAt(ctx, s, f));
        m = nextScaleMidi(ctx, m, 1);
      }
      const g1 = row[1].f - row[0].f, g2 = row[2].f - row[1].f;
      const fingers = g1 === 2 && g2 === 2 ? [1, 2, 4] : g1 === 2 && g2 === 1 ? [1, 3, 4] : g1 === 1 && g2 === 2 ? [1, 2, 4] : [1, 2, 3];
      row.forEach((n, k) => { n.finger = n.f === 0 ? 0 : fingers[k]; n.lane = g1 === 2 && g2 === 2 && k === 1 ? 'stretch' : null; });
      notes.push(...row);
    }
    if (notes.some((n, k) => k && n.midi <= notes[k - 1].midi)) return null;
    const fr = [Math.min(...notes.map((n) => n.f)), Math.max(...notes.map((n) => n.f))];
    const tonic = notes.find((n) => n.degIndex === 0);
    const fg = {
      id: `nps:${ctx.key.scale.id}:${T.spName(ctx.key.tonic)}:${startDegIndex}:${f0}`, version: 1, kind: 'nps',
      name: `Three per string · from ${deg.label}`, style: '3nps', tuning: tun.id,
      frame: { from: fr[0], to: fr[1] }, lanes: null, notes, up: notes.map(T.posId), down: notes.slice().reverse().map(T.posId),
      shifts: [], perString: Array(tun.n).fill(3), stretches: notes.filter((n) => n.lane === 'stretch').length / 1,
      root: tonic ? { s: tonic.s, f: tonic.f, finger: tonic.finger } : null, span: fr, startDegree: startDegIndex,
      provenance: { source: 'computed', rule: '3 notes per string; fingers by span (1-2-4 / 1-3-4)', review: 'pending' },
    };
    fg.score = 0;
    return fg;
  }

  // ---------------------------------------------------------------- CAGED landmarks of the tonic chord
  const CAGED = {
    maj: {
      C: { root: 1, off: [null, 0, -1, -3, -2, -3], roles: [null, 'R', '3', '5', 'R', '3'] },
      A: { root: 1, off: [null, 0, 2, 2, 2, 0], roles: [null, 'R', '5', 'R', '3', '5'] },
      G: { root: 0, off: [0, -1, -3, -3, -3, 0], roles: ['R', '3', '5', 'R', '3', 'R'] },
      E: { root: 0, off: [0, 2, 2, 1, 0, 0], roles: ['R', '5', 'R', '3', '5', 'R'] },
      D: { root: 2, off: [null, null, 0, 2, 3, 2], roles: [null, null, 'R', '5', 'R', '3'] },
    },
    min: {
      C: { root: 1, off: [null, 0, -2, -3, -2, null], roles: [null, 'R', '♭3', '5', 'R', null] },
      A: { root: 1, off: [null, 0, 2, 2, 1, 0], roles: [null, 'R', '5', 'R', '♭3', '5'] },
      G: { root: 0, off: [0, -2, -3, -3, 0, 0], roles: ['R', '♭3', '5', 'R', '5', 'R'] },
      E: { root: 0, off: [0, 2, 2, 0, 0, 0], roles: ['R', '5', 'R', '♭3', '5', 'R'] },
      D: { root: 2, off: [null, null, 0, 2, 3, 1], roles: [null, null, 'R', '5', 'R', '♭3'] },
    },
  };
  const CAGED_ORDER = ['C', 'A', 'G', 'E', 'D'];
  function cagedForms(ctx, chordRootPc, quality = 'maj') {
    if (!supported(ctx)) return [];
    const { tun } = ctx;
    const out = [];
    for (const form of CAGED_ORDER) {
      const t = CAGED[quality][form];
      let r = mod(chordRootPc - tun.open[t.root], 12);
      for (; r <= 15; r += 12) {
        const pos = t.off.map((o, s) => (o === null ? null : { s, f: r + o, role: t.roles[s] })).filter(Boolean);
        if (pos.some((p) => p.f < 0 || p.f > tun.frets)) continue;
        const fr = [Math.min(...pos.map((p) => p.f)), Math.max(...pos.map((p) => p.f))];
        out.push({ form, rootFret: r, rootString: t.root, positions: pos, frame: { from: fr[0], to: fr[1] }, id: `caged:${form}:${r}` });
      }
    }
    return out.sort((a, b) => a.frame.from - b.frame.from || CAGED_ORDER.indexOf(a.form) - CAGED_ORDER.indexOf(b.form));
  }

  // ---------------------------------------------------------------- the atlas: useful choices near a fret
  function atlas(ctx) {
    if (!supported(ctx)) return { compact: [], nps: [], positions: [], supported: false };
    const all = [];
    for (let i = 1; i <= 15; i++) { const fg = compact(ctx, i); if (fg) all.push(fg); }
    const byFrom = new Map(all.map((fg) => [fg.frame.from, fg]));
    // standard positions: a chain that walks the neck the way hands do, two or three frets at a time
    const startCands = all.filter((fg) => fg.frame.from <= 4).sort((a, b) => b.score - a.score || a.frame.from - b.frame.from);
    const picked = [];
    let cur = startCands[0] || all[0];
    while (cur) {
      picked.push(cur);
      cur = stepFrom(byFrom, cur, 1);
    }
    const npsList = [];
    if (ctx.key.degrees.length === 7) for (let d = 0; d < 7; d++) { const fg = nps(ctx, d, 0) || nps(ctx, d, 1); if (fg) npsList.push(fg); }
    npsList.sort((a, b) => a.frame.from - b.frame.from);
    return { compact: all, positions: picked, nps: npsList, supported: true, byFrom };
  }
  // the next hand position: two or three frets along; ties go to the frame that shares exactly one fret column
  function stepFrom(byFrom, fg, dir) {
    const a = byFrom.get(fg.frame.from + dir * 2), b = byFrom.get(fg.frame.from + dir * 3);
    const ok = (x) => x && x.score >= 6;
    if (ok(a) && ok(b)) return b.score >= a.score ? b : a;
    return ok(b) ? b : ok(a) ? a : null;
  }
  function nearest(list, fret) {
    return list.slice().sort((a, b) => Math.abs(a.frame.from - fret) - Math.abs(b.frame.from - fret) || b.score - a.score)[0] || null;
  }
  function neighbour(ctx, fg, dir) { // dir: +1 toward bridge, -1 toward nut
    const at = atlas(ctx);
    if (!at.supported || !fg) return null;
    if (fg.kind === 'nps') {
      const list = at.nps.filter((x) => (dir > 0 ? x.frame.from > fg.frame.from : x.frame.from < fg.frame.from));
      list.sort((a, b) => (dir > 0 ? a.frame.from - b.frame.from : b.frame.from - a.frame.from));
      return list[0] || null;
    }
    return stepFrom(at.byFrom, fg, dir);
  }
  function sharedPositions(a, b) {
    const ids = new Set(a.up.concat(a.down));
    return b.up.concat(b.down).filter((id, k, arr) => ids.has(id) && arr.indexOf(id) === k);
  }

  // ---------------------------------------------------------------- bridges between a fingering and its neighbour
  const allIds = (fg) => new Set(fg.up.concat(fg.down));
  function horizontalBridge(ctx, A, B, prefer = [5, 4, 3, 2, 1, 0]) {
    const a = A.notes, bset = B.notes;
    for (const s of prefer) {
      const inA = a.filter((n) => n.s === s).sort((x, y) => x.f - y.f);
      const inB = bset.filter((n) => n.s === s).sort((x, y) => x.f - y.f);
      if (!inA.length || !inB.length) continue;
      const dir = B.frame.from > A.frame.from ? 1 : -1;
      const start = inA.find((n) => n.degIndex === 0) || (dir > 0 ? inA[0] : inA[inA.length - 1]);
      const end = dir > 0 ? inB[inB.length - 1] : inB[0];
      if (dir > 0 ? end.f <= Math.max(...inA.map((n) => n.f)) : end.f >= Math.min(...inA.map((n) => n.f))) continue;
      const path = [];
      for (let f = start.f; dir > 0 ? f <= end.f : f >= end.f; f += dir) if (inScale(ctx, s, f)) path.push(noteAt(ctx, s, f));
      const back = path.slice(0, -1).reverse();
      const events = path.concat(back);
      return {
        id: `hbr:${A.id}>${B.id}:${s}`, kind: 'horizontal', string: s, events,
        entry: T.posId(path[0]), target: T.posId(path[path.length - 1]),
        overlap: sharedPositions(A, B).filter((id) => T.parsePos(id).s === s),
        text: `${T.stringLabel(ctx.tun, s)} frets ${events.map((e) => e.f).join('-')}`,
        provenance: { source: 'computed', review: 'pending' },
      };
    }
    return null;
  }
  function crossBridge(ctx, A, B) {
    const { tun } = ctx;
    const dir = B.frame.from > A.frame.from ? 1 : -1;
    const pairs = [[3, 4], [2, 3], [4, 5], [1, 2], [0, 1]];
    const inFrame = (fg, f, slack = 1) => f >= fg.frame.from - slack && f <= fg.frame.to + slack;
    for (const [s1, s2] of pairs) {
      const targets = B.notes.filter((n) => n.s === s2 && n.degIndex === 0);
      for (const t of targets) {
        const seq = [t.midi];
        for (let k = 0; k < 5; k++) seq.unshift(nextScaleMidi(ctx, seq[0], -1));
        for (const k of [3, 2, 4]) {
          const lowPart = seq.slice(0, k).map((m) => ({ s: s1, f: m - tun.open[s1] }));
          const highPart = seq.slice(k).map((m) => ({ s: s2, f: m - tun.open[s2] }));
          const ok = lowPart.every((p) => p.f >= 0 && inFrame(dir > 0 ? A : B, p.f, 0) || inFrame(dir > 0 ? B : A, p.f, 0)) &&
            highPart.every((p) => p.f >= 0 && inFrame(B, p.f, 1)) &&
            inFrame(A, lowPart[0].f, 0) && lowPart.some((p) => p.f > A.frame.to || allIds(B).has(T.posId(p)));
          if (!ok) continue;
          // a bridge keeps moving the hand one way: no doubling back at the crossing, and it ends outside home
          const lastLow = lowPart[lowPart.length - 1].f, firstHigh = highPart[0].f, end = highPart[highPart.length - 1].f;
          if ((dir > 0 ? lastLow - firstHigh : firstHigh - lastLow) > 2) continue;
          if (dir > 0 ? end <= A.frame.to : end >= A.frame.from) continue;
          const events = lowPart.concat(highPart).map((p) => noteAt(ctx, p.s, p.f));
          return {
            id: `xbr:${A.id}>${B.id}:${s1}`, kind: 'cross', strings: [s1, s2], events,
            entry: T.posId(events[0]), target: T.posId(events[events.length - 1]),
            overlap: sharedPositions(A, B).filter((id) => [s1, s2].includes(T.parsePos(id).s)),
            seam: (s1 === 3 && s2 === 4 && tun.id === 'standard'),
            text: `${T.stringLabel(tun, s1)} frets ${lowPart.map((p) => p.f).join('-')}, then ${T.stringLabel(tun, s2)} frets ${highPart.map((p) => p.f).join('-')}`,
            provenance: { source: 'computed', review: 'pending' },
          };
        }
      }
    }
    return null;
  }

  // ---------------------------------------------------------------- reviewed fixtures (the plan's G-major proof)
  // Fixtures pin exact content that a reviewer has signed off; computed records never overwrite them.
  const FIXTURES = {
    'G:major': {
      home: 2, neighbour: 5,
      bridges: {
        horizontal: { string: 5, frets: [3, 5, 7, 8, 7, 5, 3] },
        cross: { parts: [{ s: 3, frets: [4, 5, 7] }, { s: 4, frets: [5, 7, 8] }] },
      },
      note: 'Plan v1.0 page 5 fixture: G major, standard tuning, selected region frets 2-5, neighbour 5-8.',
    },
  };
  function fixtureBridges(ctx, A, B) {
    const fx = FIXTURES[`${T.spName(ctx.key.tonic)}:${ctx.key.scale.id}`];
    if (!fx || ctx.tun.id !== 'standard' || A.kind !== 'compact' || A.frame.from !== fx.home || B.frame.from !== fx.neighbour) return null;
    const h = fx.bridges.horizontal;
    const hEvents = h.frets.map((f) => noteAt(ctx, h.string, f));
    const c = fx.bridges.cross;
    const cEvents = c.parts.flatMap((p) => p.frets.map((f) => noteAt(ctx, p.s, f)));
    const shared = sharedPositions(A, B);
    return {
      horizontal: { id: 'fx:G-major:h', kind: 'horizontal', string: h.string, events: hEvents, entry: T.posId(hEvents[0]), target: T.posId(hEvents[3]), overlap: shared.filter((id) => T.parsePos(id).s === h.string), text: `${T.stringLabel(ctx.tun, h.string)} frets ${h.frets.join('-')}`, provenance: { source: 'fixture', review: 'plan v1.0 p5' } },
      cross: { id: 'fx:G-major:x', kind: 'cross', strings: [3, 4], seam: true, events: cEvents, entry: T.posId(cEvents[0]), target: T.posId(cEvents[cEvents.length - 1]), overlap: shared.filter((id) => [3, 4].includes(T.parsePos(id).s)), text: 'G string frets 4-5-7, then B string frets 5-7-8', provenance: { source: 'fixture', review: 'plan v1.0 p5' } },
    };
  }
  function bridges(ctx, A, B) {
    if (!A || !B) return { horizontal: null, cross: null };
    return fixtureBridges(ctx, A, B) || { horizontal: horizontalBridge(ctx, A, B), cross: crossBridge(ctx, A, B) };
  }

  // ---------------------------------------------------------------- one-string construction (L04, D03, E09)
  function oneString(ctx, s, startFret) {
    const { tun } = ctx;
    const tpc = ctx.key.tpc;
    let f0 = startFret != null ? startFret : mod(tpc - tun.open[s], 12);
    // trust v1: begin where the string begins. Behind a capo, or below a short string's start, there is nothing to
    // play: the run starts on the lowest scale note the hand can reach (the tonic whenever the tonic is reachable).
    const lo = T.lowFret(tun, s);
    if (f0 < lo) { f0 = lo; while (f0 <= tun.frets && !ctx.key.has(tun.open[s] + f0)) f0++; }
    if (f0 > tun.frets) return [];
    const out = [noteAt(ctx, s, f0)];
    let m = tun.open[s] + f0;
    for (let k = 0; k < ctx.key.degrees.length; k++) { m = nextScaleMidi(ctx, m, 1); const f = m - tun.open[s]; if (f > tun.frets) break; out.push(noteAt(ctx, s, f)); }
    return out;
  }

  IL.F = {
    noteAt, inScale, nextScaleMidi, supported, compact, nps, cagedForms, CAGED_ORDER, atlas, nearest, neighbour,
    sharedPositions, horizontalBridge, crossBridge, bridges, FIXTURES, oneString,
  };
})(IL);

