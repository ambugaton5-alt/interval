/* Interval · Fretboard SVG Layers & Geometry Overlays (Slices FB1 + FB2 · 10 Dec 2026)
 * Lightweight progressive enhancement over rendered .udf-neck SVGs:
 *  FB1: Graduated string-gauge weights, B-string warp hairline, Blank (Recall) tap-to-reveal
 *  FB2: Fret Science Rectangle & Stack dual-theme Folio washes (+2 Colour Notes, B-String Warp shear preview),
 *       Pillitiere 3NPS 3-Chunk Outlines (W+W X, W+H Y, H+W Z + +1 tritone / +1 B-warp margin tags).
 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, String(attrs[k]));
    if (text != null) n.textContent = String(text);
    return n;
  }

  const mod12 = (n) => ((n % 12) + 12) % 12;

  function noteCoords(svg) {
    const list = [];
    const curInst = (typeof window !== 'undefined' && window.IntervalInstruments && window.IntervalInstruments.current)
      ? window.IntervalInstruments.current() : null;
    svg.querySelectorAll('.udf-n, .udf-note, [data-s][data-f]').forEach((node) => {
      const mObj = node.__n || null;
      const s = mObj && mObj.s != null ? +mObj.s : (node.dataset.s != null ? +node.dataset.s : null);
      const f = mObj && mObj.f != null ? +mObj.f : (node.dataset.f != null ? +node.dataset.f : null);
      let cx = node.__xy ? +node.__xy.x : NaN;
      let cy = node.__xy ? +node.__xy.y : NaN;
      if (Number.isNaN(cx) || Number.isNaN(cy)) {
        const c = node.querySelector('circle, rect, polygon') || node;
        cx = parseFloat(c.getAttribute('cx') || c.getAttribute('x') || 'NaN');
        cy = parseFloat(c.getAttribute('cy') || c.getAttribute('y') || 'NaN');
      }
      if (Number.isNaN(cx) || Number.isNaN(cy)) {
        const tf = node.getAttribute('transform') || '';
        const m = /translate\(\s*([-\d.]+)[,\s]+([-\d.]+)/.exec(tf);
        if (m) { cx = parseFloat(m[1]); cy = parseFloat(m[2]); }
      }
      let midi = mObj && mObj.midi != null ? +mObj.midi : (node.dataset.midi != null ? +node.dataset.midi : null);
      if (midi == null && curInst && s != null && f != null && curInst.pitch) midi = curInst.pitch(s, f);
      if (!Number.isNaN(cx) && !Number.isNaN(cy)) {
        list.push({
          node, s, f, cx, cy, midi,
          pc: midi != null ? mod12(midi) : null,
          deg: (mObj && (mObj.sub || mObj.label)) || node.dataset.deg || '',
          kind: (mObj && mObj.kind) || (node.classList.contains('k-ghost') ? 'ghost' : 'note'),
          dim: !!(mObj && mObj.dim) || node.classList.contains('is-dim'),
        });
      }
    });
    return list;
  }

  /**
   * Ukulele U1: Campanella cross-string harp path finder for High-G / D-tuning re-entrant ukulele.
   * Finds consecutive rising scale steps (1..3 semitones) played across *different* physical strings
   * so adjacent scale pitches ring over each other like bells rather than cutting off on the same string.
   */
  function computeCampanellaPaths(notes, maxFret = 12) {
    const active = (notes || []).filter((n) => n && n.midi != null && n.s != null && !n.dim && n.kind !== 'ghost' && (n.f == null || n.f <= maxFret));
    if (active.length < 3) return [];
    // Group candidates by MIDI pitch, preferring open strings & lower frets for true campanella resonance
    const byMidi = new Map();
    for (const n of active) {
      if (!byMidi.has(n.midi)) byMidi.set(n.midi, []);
      byMidi.get(n.midi).push(n);
    }
    const pitches = [...byMidi.keys()].sort((a, b) => a - b);
    const chosen = [];
    let prevStr = -1;
    for (const m of pitches) {
      const cands = byMidi.get(m).slice().sort((a, b) => {
        const diffA = a.s !== prevStr ? 0 : 1;
        const diffB = b.s !== prevStr ? 0 : 1;
        if (diffA !== diffB) return diffA - diffB;
        const openA = a.f === 0 ? 0 : 1;
        const openB = b.f === 0 ? 0 : 1;
        if (openA !== openB) return openA - openB;
        return (a.f || 0) - (b.f || 0);
      });
      chosen.push(cands[0]);
      prevStr = cands[0].s;
    }
    const arcs = [];
    for (let i = 0; i < chosen.length - 1; i++) {
      const a = chosen[i], b = chosen[i + 1];
      const step = b.midi - a.midi;
      if (step >= 1 && step <= 3 && a.s !== b.s) {
        arcs.push({ from: a, to: b, step, openBell: a.f === 0 || b.f === 0 });
      }
    }
    return arcs;
  }

  /**
   * FB3: Dual-role note identity badge when scale degree and active chord role diverge
   * (e.g. "D♯ · 3 of B · ♯5 of G").
   */
  function computeDualRoleBadge(midi, keyTonicPc, chordRootPc, preferFlat = false) {
    if (midi == null || keyTonicPc == null) return '';
    const P = (typeof window !== 'undefined' && window.IntervalPitch) || {
      SHARPS: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
      FLATS: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
    };
    const names = preferFlat ? P.FLATS : P.SHARPS;
    const pc = mod12(midi);
    const noteName = names[pc];
    const DEG_NAMES = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♯5', '6', '♭7', '7'];
    const CHORD_ROLES = ['R', '♭9', '9', '♭3', '3', '11', '♯11', '5', '♯5', '6', '♭7', 'maj7'];
    const keyDeg = DEG_NAMES[mod12(pc - keyTonicPc)];
    const keyName = names[mod12(keyTonicPc)];
    if (chordRootPc == null || mod12(chordRootPc) === mod12(keyTonicPc)) {
      return `${noteName} · ${keyDeg} of ${keyName}`;
    }
    const chRole = CHORD_ROLES[mod12(pc - chordRootPc)];
    const chName = names[mod12(chordRootPc)];
    return `${noteName} · ${chRole} of ${chName} · ${keyDeg} of ${keyName}`;
  }

  /**
   * FB4: Position-Aware Live Mic/MIDI Disambiguator.
   * - In Position/Box mode (`opts.posWindow` or `opts.boxMode`): ignites matching fret(s) inside the active frame
   *   at 100% halogen bloom (`primary`), while pulsing outside Unison Twins at 35% opacity (`twins`).
   * - In Whole-Neck mode: tracks nearest-hand-frame continuity from `opts.priorFret` (default 3) & `opts.priorString`,
   *   igniting the closest physical position at 100% and pulsing any remaining unison frets at 35%.
   */
  function disambiguateLiveNote(notes, midi, opts = {}) {
    const matches = (notes || []).filter((n) => n && n.midi === midi);
    if (!matches.length) return { primary: [], twins: [], nextFret: opts.priorFret ?? 3, nextString: opts.priorString ?? null };
    const pw = opts.posWindow && typeof opts.posWindow.from === 'number' && typeof opts.posWindow.to === 'number' ? opts.posWindow : null;
    const isBox = !!opts.boxMode || !!pw;
    if (isBox) {
      const inFrame = matches.filter((n) => {
        if (pw) return (n.f || 0) >= pw.from && (n.f || 0) <= pw.to;
        return !n.dim && n.kind !== 'ghost';
      });
      if (inFrame.length) {
        const inSet = new Set(inFrame);
        const twins = matches.filter((n) => !inSet.has(n));
        return {
          primary: inFrame,
          twins,
          nextFret: inFrame[0].f != null ? inFrame[0].f : (opts.priorFret ?? 3),
          nextString: inFrame[0].s != null ? inFrame[0].s : (opts.priorString ?? null),
        };
      }
    }
    // Whole-Neck mode (or note landed completely outside box): nearest-hand-frame continuity
    const refFret = typeof opts.priorFret === 'number' ? opts.priorFret : (typeof opts.lastFret === 'number' ? opts.lastFret : 3);
    const refStr = typeof opts.priorString === 'number' ? opts.priorString : null;
    const ranked = matches.slice().sort((a, b) => {
      const da = Math.abs((a.f || 0) - refFret) + (refStr != null && a.s != null ? Math.abs(a.s - refStr) * 0.35 : 0) + (a.dim ? 2.5 : 0);
      const db = Math.abs((b.f || 0) - refFret) + (refStr != null && b.s != null ? Math.abs(b.s - refStr) * 0.35 : 0) + (b.dim ? 2.5 : 0);
      return da - db;
    });
    const best = ranked[0];
    return {
      primary: [best],
      twins: ranked.slice(1),
      nextFret: best.f != null ? best.f : refFret,
      nextString: best.s != null ? best.s : refStr,
    };
  }

  /**
   * FB4: Polyphonic 12-Bin Chromagram Chord Recognizer.
   * Delegates to `window.IntervalChords.fromTones(rootName, pcs)` with template fallback for Node tests.
   */
  function recognizeChromagramChord(chroma, opts = {}) {
    if (!Array.isArray(chroma) || chroma.length < 12) return null;
    let peak = 0;
    for (let i = 0; i < 12; i++) if (chroma[i] > peak) peak = chroma[i];
    if (peak < 0.08) return null;
    const thresh = peak * (opts.thresholdRatio || 0.42);
    const rankedPcs = [];
    for (let pc = 0; pc < 12; pc++) {
      if (chroma[pc] >= thresh) rankedPcs.push({ pc, val: chroma[pc] });
    }
    if (rankedPcs.length < 3) return null;
    rankedPcs.sort((a, b) => b.val - a.val);
    const activePcs = rankedPcs.slice(0, 4).map((x) => x.pc);
    const preferFlat = !!opts.preferFlat;
    const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const DISP = preferFlat
      ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
      : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

    const cands = [];
    if (typeof opts.bassPc === 'number' && activePcs.includes(mod12(opts.bassPc))) cands.push(mod12(opts.bassPc));
    if (typeof opts.keyTonicPc === 'number' && activePcs.includes(mod12(opts.keyTonicPc)) && !cands.includes(mod12(opts.keyTonicPc))) {
      cands.push(mod12(opts.keyTonicPc));
    }
    for (const pc of activePcs) if (!cands.includes(pc)) cands.push(pc);

    const IC = typeof window !== 'undefined' ? window.IntervalChords : null;
    const trySet = (pcsSet) => {
      for (const rPc of cands) {
        if (IC && typeof IC.fromTones === 'function') {
          const hit = IC.fromTones(SHARPS[rPc], pcsSet);
          if (hit && hit.symbol) {
            const sym = String(hit.symbol).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
            return { symbol: sym, rootPc: rPc, pcs: pcsSet.slice(), tonesText: pcsSet.map((p) => DISP[p]).join(' ') };
          }
        }
        const rel = [...new Set(pcsSet.map((p) => mod12(p - rPc)))].sort((a, b) => a - b).join(',');
        const TPL = {
          '0,4,7': '', '0,3,7': 'm', '0,3,6': 'dim', '0,4,8': 'aug', '0,2,7': 'sus2', '0,5,7': 'sus4',
          '0,4,7,11': 'maj7', '0,4,7,10': '7', '0,3,7,10': 'm7', '0,3,6,10': 'm7♭5', '0,3,6,9': 'dim7', '0,4,7,9': '6', '0,3,7,9': 'm6',
        };
        if (Object.prototype.hasOwnProperty.call(TPL, rel)) {
          return { symbol: DISP[rPc] + TPL[rel], rootPc: rPc, pcs: pcsSet.slice(), tonesText: pcsSet.map((p) => DISP[p]).join(' ') };
        }
      }
      return null;
    };

    let found = trySet(activePcs);
    if (!found && activePcs.length === 4) found = trySet(activePcs.slice(0, 3));
    return found;
  }

  function renderRectStack(svg, strings, notes, st) {
    if (!notes.length || strings.length < 4) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-rs-layer', 'aria-hidden': 'true' });

    // Group notes by horizontal string y-band
    const yBands = Array.from(strings).map((l, idx) => ({ idx, y: parseFloat(l.getAttribute('y1') || '0') }));
    const byBand = yBands.map(() => []);
    for (const n of notes) {
      let best = 0, bestD = Infinity;
      for (let i = 0; i < yBands.length; i++) {
        const d = Math.abs(n.cy - yBands[i].y);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (bestD < 14) byBand[best].push(n);
    }
    byBand.forEach((row) => row.sort((a, b) => a.cx - b.cx));

    // Estimate average fret spacing
    const xs = notes.map((n) => n.cx).sort((a, b) => a - b);
    let fretDx = 34;
    for (let i = 1; i < xs.length; i++) {
      const d = xs[i] - xs[i - 1];
      if (d > 14 && d < 90) { fretDx = d; break; }
    }

    // Identify 2-note pairs per string: ~2 frets (Stack M2) vs ~3 frets (Rectangle m3)
    const pairs = byBand.map((row, bIdx) => {
      const out = [];
      for (let i = 0; i < row.length - 1; i++) {
        const df = (row[i + 1].f != null && row[i].f != null)
          ? (row[i + 1].f - row[i].f)
          : Math.round((row[i + 1].cx - row[i].cx) / fretDx);
        if (df === 2 || df === 3) out.push({ bIdx, a: row[i], b: row[i + 1], df });
      }
      return out;
    });

    const padX = 11, padY = 9;
    // Draw Rectangle polygons (2 adjacent strings with 3-fret m3 spans)
    for (let b = 0; b < pairs.length - 1; b++) {
      for (const p1 of pairs[b]) {
        if (p1.df !== 3) continue;
        const p2 = pairs[b + 1].find((q) => q.df === 3 && Math.abs(q.a.cx - p1.a.cx) <= fretDx * 1.6);
        if (!p2) continue;
        const pts = [
          `${(p1.a.cx - padX).toFixed(1)},${(p1.a.cy - padY).toFixed(1)}`,
          `${(p1.b.cx + padX).toFixed(1)},${(p1.b.cy - padY).toFixed(1)}`,
          `${(p2.b.cx + padX).toFixed(1)},${(p2.b.cy + padY).toFixed(1)}`,
          `${(p2.a.cx - padX).toFixed(1)},${(p2.a.cy + padY).toFixed(1)}`,
        ].join(' ');
        layer.appendChild(el('polygon', { class: 'fb-rs-rect', points: pts }));
      }
    }

    // Draw Stack polygons (3 adjacent strings with 2-fret M2 spans; 2 on 4-string instruments)
    const need = strings.length >= 5 ? 3 : 2;
    for (let b = 0; b <= pairs.length - need; b++) {
      for (const p1 of pairs[b]) {
        if (p1.df !== 2) continue;
        const chain = [p1];
        let prev = p1;
        for (let k = 1; k < need; k++) {
          const nxt = pairs[b + k].find((q) => q.df === 2 && Math.abs(q.a.cx - prev.a.cx) <= fretDx * 1.6);
          if (!nxt) break;
          chain.push(nxt);
          prev = nxt;
        }
        if (chain.length === need) {
          const left = chain.map((p) => `${(p.a.cx - padX).toFixed(1)},${(p.a.cy).toFixed(1)}`);
          const right = chain.slice().reverse().map((p) => `${(p.b.cx + padX).toFixed(1)},${(p.b.cy).toFixed(1)}`);
          layer.appendChild(el('polygon', { class: 'fb-rs-stack', points: left.concat(right).join(' ') }));
        }
      }
    }

    // +2 Colour Notes -> Mode highlight (non-pentatonic degrees 2/b2, 4/#4, 6/b6, 7/b7 when toggled)
    notes.forEach((n) => n.node.classList.remove('fb-colour-note'));
    if (st.rectColour) {
      const colourDegs = new Set(['2', '♭2', '4', '♯4', '6', '♭6', '7', '♭7']);
      for (const n of notes) {
        const txt = (n.deg || (n.node.textContent || '').trim());
        if (colourDegs.has(txt)) n.node.classList.add('fb-colour-note');
      }
    }

    // Toggle B-String Warp (All-Fourths <-> Standard) shear preview
    if (st.warpShear && strings.length === 6) {
      for (let b = 0; b < 2; b++) {
        for (const n of byBand[b]) {
          n.node.classList.add('fb-warp-sheared');
          n.node.style.setProperty('--fb-shear-dx', `${(-fretDx).toFixed(1)}px`);
        }
      }
    } else {
      notes.forEach((n) => { n.node.classList.remove('fb-warp-sheared'); n.node.style.removeProperty('--fb-shear-dx'); });
    }

    strings[0].parentNode.insertBefore(layer, strings[0]);
  }

  function render3npsChunks(svg, strings, notes) {
    if (!notes.length || strings.length < 4) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-chunks-layer', 'aria-hidden': 'true' });
    const yBands = Array.from(strings).map((l, idx) => ({ idx, y: parseFloat(l.getAttribute('y1') || '0'), x2: parseFloat(l.getAttribute('x2') || '0') }));
    const byBand = yBands.map(() => []);
    for (const n of notes) {
      let best = 0, bestD = Infinity;
      for (let i = 0; i < yBands.length; i++) {
        const d = Math.abs(n.cy - yBands[i].y);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (bestD < 14) byBand[best].push(n);
    }
    const chunks = [];
    byBand.forEach((row, bIdx) => {
      row.sort((a, b) => (a.f != null && b.f != null ? a.f - b.f : a.cx - b.cx));
      if (row.length !== 3) return;
      const g1 = row[1].f != null && row[0].f != null ? row[1].f - row[0].f : Math.round(Math.abs(row[1].cx - row[0].cx) / 30);
      const g2 = row[2].f != null && row[1].f != null ? row[2].f - row[1].f : Math.round(Math.abs(row[2].cx - row[1].cx) / 30);
      const code = (g1 === 2 && g2 === 2) ? 'X' : (g1 === 2 && g2 === 1) ? 'Y' : (g1 === 1 && g2 === 2) ? 'Z' : '';
      if (!code) return;
      const minX = Math.min(row[0].cx, row[2].cx), maxX = Math.max(row[0].cx, row[2].cx);
      const x = minX - 13, w = (maxX - minX) + 26, y = yBands[bIdx].y - 11;
      const lh = row[2].cx < row[0].cx;
      const tagX = lh ? (x - 14) : (x + w + 5);
      layer.appendChild(el('rect', { class: `fb-chunk-cap is-${code.toLowerCase()} fb-chunk-${code.toLowerCase()}`, x: x.toFixed(1), y: y.toFixed(1), width: w.toFixed(1), height: '22', rx: '11' }));
      layer.appendChild(el('text', { class: 'fb-chunk-tag', x: tagX.toFixed(1), y: (yBands[bIdx].y + 3.5).toFixed(1) }, `${code}`));
      chunks.push({ bIdx, s: row[0].s, code, row, minX, maxX, lh });
    });
    // Tag +1 B-warp (between physical strings B [4] and G [3], or 0-based s 4/3 or 1/2) and +1 tritone (X -> Z/Y shift)
    for (let i = 0; i < chunks.length - 1; i++) {
      const hi = chunks[i], lo = chunks[i + 1];
      const midY = (yBands[hi.bIdx].y + yBands[lo.bIdx].y) / 2 + 3;
      const lh = hi.lh || lo.lh;
      const tagX = lh ? Math.min(hi.minX, lo.minX) - 58 : Math.max(hi.maxX, lo.maxX) + 22;
      const sPair = hi.s != null && lo.s != null ? [hi.s, lo.s].sort((a, b) => a - b).join(',') : `${hi.bIdx},${lo.bIdx}`;
      const isBG = strings.length === 6 && (sPair === '3,4' || (hi.s == null && hi.bIdx === 1 && lo.bIdx === 2));
      if (isBG) {
        layer.appendChild(el('text', { class: 'fb-shift-tag is-bwarp fb-shift-bwarp', x: tagX.toFixed(1), y: midY.toFixed(1) }, '+1 B-warp'));
      } else if ((lo.code === 'X' && (hi.code === 'Z' || hi.code === 'Y')) || (hi.code === 'X' && (lo.code === 'Z' || lo.code === 'Y'))) {
        layer.appendChild(el('text', { class: 'fb-shift-tag is-tritone fb-shift-tritone', x: tagX.toFixed(1), y: midY.toFixed(1) }, '+1 tritone'));
      }
    }
    strings[0].parentNode.insertBefore(layer, strings[0]);
  }

  function renderCampanella(svg, strings, notes) {
    const arcs = computeCampanellaPaths(notes, 15);
    if (!arcs.length) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-campanella-layer', 'aria-hidden': 'true' });
    const maxX = Math.max(...Array.from(strings).map((l) => parseFloat(l.getAttribute('x2') || '0')), 320);
    const bellNodes = new Set();
    for (const arc of arcs) {
      const { from: a, to: b, openBell } = arc;
      bellNodes.add(a); bellNodes.add(b);
      const mx = (a.cx + b.cx) * 0.5;
      const bend = (a.cy < b.cy ? -1 : 1) * Math.min(22, 10 + Math.abs(b.cx - a.cx) * 0.16);
      const my = (a.cy + b.cy) * 0.5 + bend;
      layer.appendChild(el('path', {
        class: `fb-camp-arc${openBell ? ' is-open-bell' : ''}`,
        d: `M${a.cx.toFixed(1)} ${a.cy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.cx.toFixed(1)} ${b.cy.toFixed(1)}`,
      }));
    }
    // Cascading harp sustain tails showing overlapping resonance across strings
    for (const n of bellNodes) {
      const tailEnd = Math.min(maxX - 8, n.cx + (n.f === 0 ? 110 : 72));
      if (tailEnd > n.cx + 14) {
        layer.appendChild(el('line', {
          class: 'fb-camp-ring',
          x1: (n.cx + 10).toFixed(1),
          y1: n.cy.toFixed(1),
          x2: tailEnd.toFixed(1),
          y2: n.cy.toFixed(1),
        }));
      }
    }
    strings[0].parentNode.insertBefore(layer, strings[0]);
  }

  function renderOctaves(svg, strings, notes) {
    const roots = notes.filter((n) => !n.dim && n.midi != null && (n.kind === 'tonic' || n.node.classList.contains('k-tonic') || n.node.classList.contains('s-dia')));
    if (roots.length < 2) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-octaves-layer', 'aria-hidden': 'true' });
    const sorted = roots.slice().sort((a, b) => a.midi - b.midi || a.s - b.s || (a.f || 0) - (b.f || 0));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i], b = sorted[j];
        if (b.midi - a.midi === 12 && a.s !== b.s && Math.abs((b.f || 0) - (a.f || 0)) <= 5) {
          const mx = (a.cx + b.cx) * 0.5, my = (a.cy + b.cy) * 0.5 - 10;
          layer.appendChild(el('path', {
            class: 'fb-octave-arc',
            d: `M${a.cx.toFixed(1)} ${a.cy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.cx.toFixed(1)} ${b.cy.toFixed(1)}`,
          }));
        }
      }
    }
    strings[0].parentNode.insertBefore(layer, strings[0]);
  }

  function renderTriadsInBox(svg, strings, notes, st) {
    const active = notes.filter((n) => !n.dim && n.kind !== 'ghost' && n.pc != null && n.s != null);
    if (active.length < 3) return;
    const chordRootNode = active.find((n) => n.node.classList.contains('s-dia')) || active.find((n) => n.kind === 'tonic' || n.node.classList.contains('k-tonic'));
    if (!chordRootNode) return;
    const rootPc = chordRootNode.pc;
    const pcsInView = new Set(active.map((n) => n.pc));
    const thirdPc = pcsInView.has(mod12(rootPc + 4)) ? mod12(rootPc + 4) : pcsInView.has(mod12(rootPc + 3)) ? mod12(rootPc + 3) : null;
    const fifthPc = pcsInView.has(mod12(rootPc + 7)) ? mod12(rootPc + 7) : pcsInView.has(mod12(rootPc + 6)) ? mod12(rootPc + 6) : null;
    if (thirdPc == null || fifthPc == null) return;
    const triadSet = new Set([rootPc, thirdPc, fifthPc]);
    const layer = el('g', { class: 'fb-fb2-layer fb-triadsbox-layer', 'aria-hidden': 'true' });

    // Highlight every 3-adjacent-string close triad grip inside the visible box/window
    const strCount = strings.length;
    for (let s0 = 0; s0 <= strCount - 3; s0++) {
      const g0 = active.filter((n) => n.s === s0 && triadSet.has(n.pc));
      const g1 = active.filter((n) => n.s === s0 + 1 && triadSet.has(n.pc));
      const g2 = active.filter((n) => n.s === s0 + 2 && triadSet.has(n.pc));
      for (const a of g0) for (const b of g1) for (const c of g2) {
        if (new Set([a.pc, b.pc, c.pc]).size !== 3) continue;
        const fs = [a.f || 0, b.f || 0, c.f || 0];
        if (Math.max(...fs) - Math.min(...fs) > 4) continue;
        const inv = a.pc === rootPc ? 'root' : a.pc === thirdPc ? '1st' : '2nd';
        if (st.inversion && st.inversion !== 'all' && st.inversion !== inv) continue;
        layer.appendChild(el('polyline', {
          class: `fb-triad-tie is-inv-${inv}`,
          points: `${a.cx.toFixed(1)},${a.cy.toFixed(1)} ${b.cx.toFixed(1)},${b.cy.toFixed(1)} ${c.cx.toFixed(1)},${c.cy.toFixed(1)}`,
        }));
      }
    }
    active.forEach((n) => {
      if (triadSet.has(n.pc)) n.node.classList.add('fb-in-triad');
      else n.node.classList.add('fb-ghost-under-triad');
    });
    strings[0].parentNode.insertBefore(layer, strings[0]);
  }

  function enhanceNeck(svg) {
    if (!svg || svg.nodeName.toLowerCase() !== 'svg') return;
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;

    // 1. Graduated string-gauge wound class (real widths already computed in 16-module.js)
    const strings = svg.querySelectorAll('line.udf-string, line.udf-str, line[data-str]');
    if (strings.length >= 4) {
      const n = strings.length;
      const playerOrd = st && st.stringOrder === 'player';
      strings.forEach((line, idx) => {
        const wound = n >= 6 && (playerOrd ? idx >= n - 3 : idx < 3);
        if (wound) line.classList.add('fb-str-wound');
        else line.classList.remove('fb-str-wound');
      });
    }
    // Keep overlays live whenever notes redraw inside this SVG
    if (!svg.__fbLayerMo && typeof MutationObserver !== 'undefined') {
      const notesG = svg.querySelector('g.udf-l-notes');
      if (notesG) {
        let q = 0;
        svg.__fbLayerMo = new MutationObserver(() => {
          if (!q) q = requestAnimationFrame(() => { q = 0; if (svg.isConnected) enhanceNeck(svg); });
        });
        svg.__fbLayerMo.observe(notesG, { childList: true });
      }
    }

    // 2. Clean previous FB2/FB3/U1 overlay layers only if state or notes changed (avoids MutationObserver thrash)
    const noteSig = svg.querySelector('g.udf-l-notes')?.childElementCount || 0;
    const stateSig = st ? [st.boxSys, st.rectColour, st.warpShear, st.chunks3nps, st.octaves, st.triadsInBox, st.inversion, st.campanella, st.stringOrder, Array.isArray(st.customDegrees) ? st.customDegrees.join(',') : '', noteSig].join('|') : `none|${noteSig}`;
    if (svg.__fbEnhSig === stateSig) return;
    svg.__fbEnhSig = stateSig;
    svg.querySelectorAll('.fb-warp-seam, .fb-fb2-layer').forEach((n) => n.remove());

    // 3. Slice FB2 + FB3 + Ukulele U1 geometry overlays
    if (st && strings.length >= 4) {
      const notes = noteCoords(svg);
      notes.forEach((n) => n.node.classList.remove('fb-in-triad', 'fb-ghost-under-triad', 'fb-custom-off'));

      if (st.boxSys === 'rectstack' || st.boxSys === 'rectStack') renderRectStack(svg, strings, notes, st);
      else {
        notes.forEach((n) => {
          n.node.classList.remove('fb-colour-note', 'fb-warp-sheared');
          n.node.style.removeProperty('--fb-shear-dx');
        });
        if (st.boxSys === '3nps' && st.chunks3nps) render3npsChunks(svg, strings, notes);
      }

      // FB3: Custom Formula Ribbon degree mask
      if (Array.isArray(st.customDegrees) && st.customDegrees.length) {
        const tonicNode = notes.find((n) => n.kind === 'tonic' || n.node.classList.contains('k-tonic'));
        if (tonicNode && tonicNode.pc != null) {
          const allowed = new Set(st.customDegrees.map((d) => mod12(tonicNode.pc + d)));
          notes.forEach((n) => {
            if (n.pc != null && !allowed.has(n.pc)) n.node.classList.add('fb-custom-off');
          });
        }
      }

      // FB3: Show > Octaves
      if (st.octaves) renderOctaves(svg, strings, notes);

      // FB3: "Show Triads Inside This Box"
      if (st.triadsInBox) renderTriadsInBox(svg, strings, notes, st);

      // Ukulele U1: Campanella View (when toggled on re-entrant ukulele or 4-string uke)
      const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
      if (st.campanella && (!curInst || curInst.reentrant || curInst.family === 'ukulele')) {
        renderCampanella(svg, strings, notes);
      }
    }
  }

  let fbDrone = null;
  function stopFbDrone() {
    if (!fbDrone) return;
    const snap = fbDrone;
    fbDrone = null;
    document.querySelectorAll('.iv-fb-drone-btn').forEach((b) => { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); });
    try {
      const now = snap.ac.currentTime;
      snap.gain.gain.cancelScheduledValues(now);
      snap.gain.gain.setValueAtTime(snap.gain.gain.value, now);
      snap.gain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
      setTimeout(() => {
        snap.oscs.forEach((o) => { try { o.stop(); o.disconnect(); } catch (e) {} });
        try { snap.ac.close && snap.ac.close(); } catch (e) {}
      }, 150);
    } catch (e) {
      try { snap.ac && snap.ac.close && snap.ac.close(); } catch (e2) {}
    }
  }
  function startFbDrone() {
    stopFbDrone();
    const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!C) return;
    try {
      const prefs = window.interval && window.interval.context && window.interval.context.prefs ? window.interval.context.prefs() : {};
      if (prefs.sound === false || prefs.volume === 0) return;
      const volScale = typeof prefs.volume === 'number' ? prefs.volume : 0.8;
      const ctx = window.interval && window.interval.context ? window.interval.context.get() : null;
      const NAT = [0, 2, 4, 5, 7, 9, 11];
      const tpc = ctx && ctx.tonic ? mod12(NAT[mod12(ctx.tonic.letter) % 7] + (ctx.tonic.acc || 0)) : 0;
      const ac = (window.IntervalQuality && window.IntervalQuality.newContext) ? window.IntervalQuality.newContext() : new C();
      if (ac.state === 'suspended') ac.resume();
      const rootMidi = 40 + mod12(tpc - 4);
      const f1 = 440 * Math.pow(2, (rootMidi - 69) / 12);
      const f5 = 440 * Math.pow(2, (rootMidi + 7 - 69) / 12);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
      const gain = ac.createGain(); gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(Math.max(0.005, 0.13 * volScale), ac.currentTime + 0.12);
      const o1 = ac.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f1;
      const o5 = ac.createOscillator(); o5.type = 'sine'; o5.frequency.value = f5;
      const g5 = ac.createGain(); g5.gain.value = 0.65;
      o1.connect(lp); o5.connect(g5).connect(lp); lp.connect(gain).connect(ac.destination);
      o1.start(); o5.start();
      fbDrone = { ac, gain, oscs: [o1, o5] };
      document.querySelectorAll('.iv-fb-drone-btn').forEach((b) => { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); });
    } catch (e) { fbDrone = null; }
  }
  function syncFbDroneContext() {
    if (!fbDrone) return;
    try {
      const prefs = window.interval && window.interval.context && window.interval.context.prefs ? window.interval.context.prefs() : {};
      if (prefs.sound === false || prefs.volume === 0) { stopFbDrone(); return; }
      const volScale = typeof prefs.volume === 'number' ? prefs.volume : 0.8;
      const ctx = window.interval && window.interval.context ? window.interval.context.get() : null;
      const NAT = [0, 2, 4, 5, 7, 9, 11];
      const tpc = ctx && ctx.tonic ? mod12(NAT[mod12(ctx.tonic.letter) % 7] + (ctx.tonic.acc || 0)) : 0;
      const rootMidi = 40 + mod12(tpc - 4);
      const now = fbDrone.ac.currentTime;
      fbDrone.oscs[0].frequency.setTargetAtTime(440 * Math.pow(2, (rootMidi - 69) / 12), now, 0.04);
      fbDrone.oscs[1].frequency.setTargetAtTime(440 * Math.pow(2, (rootMidi + 7 - 69) / 12), now, 0.04);
      fbDrone.gain.gain.setTargetAtTime(Math.max(0.005, 0.13 * volScale), now, 0.05);
    } catch (e) {}
  }
  function syncCompareDroneBtn() {
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;
    if (!st || !st.compareMode) {
      if (fbDrone) stopFbDrone();
      document.querySelectorAll('.iv-fb-drone-btn').forEach((b) => b.remove());
      return;
    }
    document.querySelectorAll('.iv-fb-compare-btn').forEach((cmp) => {
      if (cmp.nextElementSibling && cmp.nextElementSibling.classList.contains('iv-fb-drone-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'iv-btn is-quiet is-small iv-fb-drone-btn' + (fbDrone ? ' is-on' : '');
      btn.setAttribute('aria-pressed', String(!!fbDrone));
      btn.title = 'Sustained 1+5 tonic pedal drone for Compare modal flips';
      btn.dataset.k = 'fb-compare-drone';
      btn.textContent = 'Tonic Drone';
      btn.onclick = () => (fbDrone ? stopFbDrone() : startFbDrone());
      cmp.insertAdjacentElement('afterend', btn);
    });
  }

  function enhanceAll() {
    if (typeof document === 'undefined') return;
    if (window.IntervalFretboardState) window.IntervalFretboardState.applyBodyAttrs();
    syncCompareDroneBtn();
    document.querySelectorAll('svg.udf-neck, .udf-neck svg, svg.udf-svg').forEach(enhanceNeck);
  }

  // Blank (Recall) tap-to-reveal + FB3 Unison Twins + Dual-Role callout badge
  function bindRecallTap() {
    if (typeof document === 'undefined' || document.__ivFbRecallBound) return;
    document.__ivFbRecallBound = true;

    const highlightTwins = (dot) => {
      const svg = dot && dot.closest ? dot.closest('svg') : null;
      if (!svg) return;
      svg.querySelectorAll('.fb-unison-twin').forEach((n) => n.classList.remove('fb-unison-twin'));
      const mObj = dot.__n;
      const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
      const s = mObj && mObj.s != null ? +mObj.s : (dot.dataset.s != null ? +dot.dataset.s : null);
      const f = mObj && mObj.f != null ? +mObj.f : (dot.dataset.f != null ? +dot.dataset.f : null);
      const midi = mObj && mObj.midi != null ? +mObj.midi : (curInst && s != null && f != null && curInst.pitch ? curInst.pitch(s, f) : null);
      if (midi == null) return;
      noteCoords(svg).forEach((n) => {
        if (n.node !== dot && n.midi === midi && !n.dim) n.node.classList.add('fb-unison-twin');
      });
      if (window.IVFbRibbon && window.IVFbRibbon.showDualRole) {
        window.IVFbRibbon.showDualRole(midi, dot);
      }
    };

    document.addEventListener('click', (ev) => {
      const dot = ev.target && ev.target.closest ? ev.target.closest('.udf-n, .udf-note, [data-midi]') : null;
      if (!dot) return;
      const labEl = dot.querySelector('.udf-n-label');
      const wasEmpty = labEl && !labEl.textContent.trim();
      if (wasEmpty) {
        const mObj = dot.__n || null;
        const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
        const s = mObj && mObj.s != null ? +mObj.s : (dot.dataset.s != null ? +dot.dataset.s : null);
        const f = mObj && mObj.f != null ? +mObj.f : (dot.dataset.f != null ? +dot.dataset.f : null);
        const midi = mObj && mObj.midi != null ? +mObj.midi : (curInst && s != null && f != null && curInst.pitch ? curInst.pitch(s, f) : null);
        const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
        if (midi != null) {
          labEl.textContent = NAMES[((midi % 12) + 12) % 12];
          dot.dataset.fbPeekRestore = '1';
        }
      }
      dot.classList.add('fb-recall-peek');
      clearTimeout(dot._fbPeekT);
      dot._fbPeekT = setTimeout(() => {
        dot.classList.remove('fb-recall-peek');
        if (dot.dataset.fbPeekRestore === '1' && labEl) {
          labEl.textContent = '';
          delete dot.dataset.fbPeekRestore;
        }
      }, 1600);
      highlightTwins(dot);
    }, { passive: true });

    document.addEventListener('pointerover', (ev) => {
      if (ev.pointerType === 'touch') return;
      const dot = ev.target && ev.target.closest ? ev.target.closest('.udf-n') : null;
      if (dot) highlightTwins(dot);
    }, { passive: true });
  }

  // FB4: Live Listen illumination state (Position-Aware Disambiguator + Chromagram Chords + Bend-Lock Rings)
  const liveTrack = { priorFret: 3, priorString: null, clearT: 0, lastChord: null };

  function activeNeckSvgs() {
    if (typeof document === 'undefined') return [];
    return [...document.querySelectorAll('.iv-place:not([hidden]) svg.udf-neck, .iv-place:not([hidden]) .udf-neck svg')];
  }

  function clearLiveIllumination() {
    clearTimeout(liveTrack.clearT);
    liveTrack.clearT = 0;
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.fb-live-primary, .fb-live-twin, .fb-live-chord-tone, .fb-live-chord-root').forEach((n) => {
      n.classList.remove('fb-live-primary', 'fb-live-twin', 'fb-live-chord-tone', 'fb-live-chord-root', 'is-sounding');
    });
    document.querySelectorAll('.fb-bend-lock').forEach((n) => n.remove());
  }

  function emitListenReadout(detail) {
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('iv:listen-readout', { detail }));
      }
    } catch (_) {}
  }

  function handleLiveListenEvent(ev) {
    if (!ev || typeof document === 'undefined') return;
    if (ev.type === 'state' && (!ev.active || ev.status === 'off')) {
      clearLiveIllumination();
      emitListenReadout({ kind: 'off', text: '' });
      return;
    }
    if (ev.type === 'noteOff') {
      clearTimeout(liveTrack.clearT);
      liveTrack.clearT = setTimeout(clearLiveIllumination, 140);
      return;
    }
    const svgs = activeNeckSvgs();
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : {};
    const ctx = window.interval && window.interval.context && window.interval.context.get ? window.interval.context.get() : null;
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    const keyTonicPc = ctx && ctx.tonic ? mod12(NAT[mod12(ctx.tonic.letter) % 7] + (ctx.tonic.acc || 0)) : 0;
    const preferFlat = !!(ctx && ctx.tonic && ctx.tonic.acc < 0);
    const DISP = preferFlat
      ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
      : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

    if (ev.type === 'frame' && ev.poly && Array.isArray(ev.chroma)) {
      const bassPc = ev.midi > 0 ? mod12(Math.round(ev.midi)) : undefined;
      const ch = recognizeChromagramChord(ev.chroma, { keyTonicPc, bassPc, preferFlat });
      if (ch) {
        clearLiveIllumination();
        liveTrack.lastChord = ch;
        const pcSet = new Set(ch.pcs);
        for (const svg of svgs) {
          const notes = noteCoords(svg);
          for (const n of notes) {
            if (n.pc == null || !pcSet.has(n.pc) || n.dim) continue;
            n.node.classList.add('fb-live-chord-tone');
            if (n.pc === ch.rootPc) n.node.classList.add('fb-live-chord-root');
          }
        }
        emitListenReadout({ kind: 'chord', symbol: ch.symbol, text: `Chord · ${ch.symbol} (${ch.tonesText})`, chord: ch });
      }
      return;
    }

    if (ev.type === 'noteOn' && ev.midi > 0) {
      clearLiveIllumination();
      let bestSummary = null;
      for (const svg of svgs) {
        const notes = noteCoords(svg);
        const hostBox = svg.closest('[data-zoom]');
        const boxMode = !!(st.posWindow || (hostBox && hostBox.dataset.zoom === 'box'));
        const res = disambiguateLiveNote(notes, ev.midi, {
          posWindow: st.posWindow,
          boxMode,
          priorFret: liveTrack.priorFret,
          priorString: liveTrack.priorString,
        });
        res.primary.forEach((n) => n.node.classList.add('fb-live-primary', 'is-sounding'));
        res.twins.forEach((n) => n.node.classList.add('fb-live-twin'));
        if (res.primary.length) {
          liveTrack.priorFret = res.nextFret;
          liveTrack.priorString = res.nextString;
          if (!bestSummary) bestSummary = res.primary[0];
        }
      }
      const oct = Math.floor(ev.midi / 12) - 1;
      const nm = DISP[mod12(ev.midi)] + oct;
      const where = bestSummary && bestSummary.f != null
        ? ` · ${bestSummary.f === 0 ? 'open' : 'fret ' + bestSummary.f}`
        : '';
      const cts = ev.cents ? ` (${ev.cents > 0 ? '+' : ''}${ev.cents}¢)` : '';
      emitListenReadout({ kind: 'note', midi: ev.midi, text: `${nm}${where}${cts}` });
      clearTimeout(liveTrack.clearT);
      liveTrack.clearT = setTimeout(clearLiveIllumination, 1400);
      return;
    }

    // Tightening bend-target intonation lock ring during sustained pitch bend / vibrato frames
    if (ev.type === 'frame' && !ev.poly && ev.midi > 0 && ev.conf >= 0.65) {
      const targetMidi = Math.round(ev.midi);
      const centsErr = Math.abs((ev.midi - targetMidi) * 100);
      for (const svg of svgs) {
        svg.querySelectorAll('.fb-bend-lock').forEach((n) => n.remove());
        if (Math.abs(ev.bendSemis || 0) >= 0.12 || centsErr <= 35) {
          const notes = noteCoords(svg);
          const hostBox = svg.closest('[data-zoom]');
          const boxMode = !!(st.posWindow || (hostBox && hostBox.dataset.zoom === 'box'));
          const res = disambiguateLiveNote(notes, targetMidi, {
            posWindow: st.posWindow,
            boxMode,
            priorFret: liveTrack.priorFret,
            priorString: liveTrack.priorString,
          });
          if (res.primary.length) {
            const p = res.primary[0];
            const locked = centsErr <= 8;
            const rad = locked ? 15.5 : 15.5 + Math.min(10, centsErr * 0.24);
            const ring = el('circle', {
              class: `fb-bend-lock${locked ? ' is-locked' : ''}`,
              cx: p.cx.toFixed(1),
              cy: p.cy.toFixed(1),
              r: rad.toFixed(1),
              'aria-hidden': 'true',
            });
            svg.appendChild(ring);
          }
        }
      }
    }
  }

  if (typeof window !== 'undefined') {
    window.IntervalFretboardLayers = {
      enhanceNeck,
      enhanceAll,
      computeCampanellaPaths,
      computeDualRoleBadge,
      disambiguateLiveNote,
      recognizeChromagramChord,
      clearLiveIllumination,
      handleLiveListenEvent,
      stopFbDrone,
    };
    if (typeof window.addEventListener === 'function' && typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      window.addEventListener('iv:fb-state', enhanceAll);
      window.addEventListener('iv:listen', (e) => handleLiveListenEvent(e.detail));
      window.addEventListener('hashchange', () => {
        if (fbDrone && typeof location !== 'undefined' && !/^#\/fretboard\b/.test(location.hash || '')) stopFbDrone();
        setTimeout(enhanceAll, 80);
      });
      document.addEventListener('click', (ev) => {
        if (fbDrone && ev.target && ev.target.closest && ev.target.closest('[data-k="dock-stop"]')) stopFbDrone();
      }, { passive: true });
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && fbDrone) stopFbDrone();
      });
      const hookCtx = () => {
        if (window.interval && window.interval.context && window.interval.context.subscribe) {
          window.interval.context.subscribe(() => { syncFbDroneContext(); setTimeout(enhanceAll, 30); });
        } else setTimeout(hookCtx, 400);
      };
      hookCtx();
      bindRecallTap();
      if (document.readyState !== 'loading' && typeof document.querySelectorAll === 'function') enhanceAll();
      else document.addEventListener('DOMContentLoaded', enhanceAll, { once: true });
    }
  }
})();
