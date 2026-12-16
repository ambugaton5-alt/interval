/* Interval · Fretboard SVG Layers & Geometry Overlays (Slices FB1 + FB2 · 10 Dec 2026)
 * Lightweight progressive enhancement over rendered .udf-neck SVGs:
 *  FB1: Graduated string-gauge weights, B-string warp hairline, Blank (Recall) tap-to-reveal
 *  FB2: Fret Science Rectangle & Stack dual-theme Folio washes (+2 Colour Notes, B-String Warp shear preview),
 *       Pillitiere 3NPS 3-Chunk Outlines (W+W X, H+W Y, W+H Z + +1 tritone / +1 B-warp margin tags).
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

  const figureFor = node => node.closest?.('.udf-board')?.__udf?.instrument || window.IntervalInstruments?.current();

  function noteCoords(svg) {
    const list = [];
    const curInst = figureFor(svg);
    svg.querySelectorAll(svg.querySelector('.udf-l-notes') ? '.udf-l-notes .udf-n:not(.m-was)' : '.udf-n, .udf-note, [data-s][data-f]').forEach((node) => {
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

  // A redraw puts keyed lines first inside the strings group. Keep the
  // guides outside it so a second layout cannot reverse the overprint.
  function underStrings(layer, strings) {
    const first = strings[0];
    (first.closest('.udf-l-strings') || first).before(layer);
  }

  const inPosition = n => !n.dim && n.kind !== 'ghost' && !n.node.__n?.hidden && !n.node.classList.contains('fb-custom-off');

  function renderRectStack(svg, strings, notes, st, boxes) {
    const board = svg.closest('.udf-board')?.__udf, g = board?.geometry;
    if (!g || !notes.length) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-rs-layer', 'aria-hidden': 'true', 'pointer-events': 'none' });
    const point = (x,y) => {
      const p = g.P(x,y);
      return p.x.toFixed(1) + ',' + p.y.toFixed(1);
    };
    const rows = Array.from(strings, () => []);
    const home = notes.find(n => n.kind === 'tonic')?.pc;
    // Match Atlas: take scale degrees by pitch from home, independently
    // of spelling, finger numbers or the label shown on the piece.
    const pcs = [...new Set(notes.filter(n => n.pc != null && n.kind !== 'ghost').map(n => n.pc))]
      .sort((a,b) => mod12(a-home) - mod12(b-home));
    const colours = boxes && st.rectColour && home != null && pcs.length === 7
      ? (mod12(pcs[2]-home) === 3 ? [pcs[1],pcs[5]] : [pcs[3],pcs[6]]) : [];
    const inst = board.instrument;
    const seam = st.warpShear && inst && !inst.reentrant
      ? inst.midi.findIndex((m,i) => inst.midi[i+1] - m === 4) : -1;
    const sign = Math.sign(g.lane(1) - g.lane(0));
    for (const n of notes) {
      if (!inPosition(n)) continue;
      const x = g.vert ? n.cy : g.lh ? g.length - n.cx : n.cx, y = g.vert ? n.cx : n.cy;
      const r = +n.node.querySelector('.udf-n-shape')?.dataset.radius || g.r;
      if (colours.includes(n.pc)) {
        // Short paired brackets leave the string and all ring counts intact.
        const d = [-1,1].map(k => {
          const u = x + k*(r+3);
          return 'M'+point(u-k*2,y-r*.55)+' Q'+point(u+k*3,y)+' '+point(u-k*2,y+r*.55);
        }).join(' ');
        layer.appendChild(el('path', { class:'fb-colour-note', d }));
      } else if (boxes) rows[n.s].push({x,y,f:n.f});
      // A tuning preview is a registration mark one fret towards the
      // nut. Keep each playable piece, pitch and hit cell where it is.
      if (seam >= 0 && n.s > seam && n.f > Math.max(g.from, inst.capo || 0, inst.starts[n.s] || 0)) {
        const u = g.center(n.f - 1), v = y + sign * Math.min(g.ss*.42, r+4);
        const d = 'M'+point(x,y)+' Q'+point(x,v)+' '+point(u,v)+' M'+point(u+4,v-3)+' L'+point(u,v)+' '+point(u+4,v+3);
        layer.appendChild(el('path', { class:'fb-warp-sheared', d }));
      }
    }
    // Adjacent strings with m3 pairs form a rectangle. M2 pairs form a
    // stack of three (two on four-string instruments). Use physical fret
    // indices for both, also on tapered, mirrored or vertical necks.
    const pairs = rows.map(row => {
      row.sort((a,b) => a.f-b.f);
      return row.slice(1).map((n,i) => ({ a:row[i], b:n, span:n.f-row[i].f }));
    });
    pairs.forEach((row,s) => {
      for (const p of row) {
        if (p.span !== 2 && p.span !== 3) continue;
        const rect = p.span === 3, count = rect || strings.length === 4 ? 2 : 3;
        let pair = p;
        const left = [], right = [];
        for (let j = 0; j < count; j++) {
          if (j) pair = pairs[s+j]?.find(q => q.span === p.span && Math.abs(q.a.f - pair.a.f) <= 1);
          if (!pair) break;
          const offset = rect ? sign * (j ? 9 : -9) : 0;
          left.push(point(pair.a.x - 11, pair.a.y + offset));
          right.unshift(point(pair.b.x + 11, pair.b.y + offset));
        }
        if (left.length === count) layer.prepend(el('polygon', {
          class:rect ? 'fb-rs-rect' : 'fb-rs-stack', points:left.concat(right).join(' ')
        }));
      }
    });
    if (layer.childElementCount) underStrings(layer, strings);
  }

  function render3npsChunks(svg, strings, notes) {
    const g = svg.closest('.udf-board')?.__udf?.geometry;
    if (!g) return;
    // The other scale notes remain on the sheet as context. Only the selected
    // hand position supplies fingers, even when a name or a digit is hidden.
    const selected = notes.filter(inPosition), rows = Array.from(strings, () => []);
    for (const n of selected) rows[n.s]?.push(n);
    if (rows.some(row => row.length && row.length !== 3)) return;
    const layer = el('g', { class:'fb-fb2-layer fb-chunks-layer', 'aria-hidden':'true', 'pointer-events':'none' });
    const captions = el('g', { class:'fb-chunk-labels', 'aria-hidden':'true', 'pointer-events':'none' });
    const tag = (cls, u, v, text) => {
      const p = g.P(u, v);
      captions.appendChild(el('text', { class:cls, x:p.x.toFixed(1), y:(p.y + 4).toFixed(1), 'text-anchor':'middle' }, text));
    };
    const above = Math.sign(g.lane(1) - g.lane(0)) * Math.min(9, g.ss * .24);
    rows.forEach((row, s) => {
      if (!row.length) return;
      row.sort((a,b) => a.f - b.f);
      const [a,b,c] = row, d = b.f-a.f, e = c.f-b.f;
      // Studio and the printed key use X = W–W, Y = H–W, Z = W–H.
      const code = d===2 && e===2 ? 'X' : d===1 && e===2 ? 'Y' : d===2 && e===1 ? 'Z' : '';
      if (!code) return;
      const y = g.lane(s), from = g.center(a.f), to = g.center(c.f);
      const r = Math.min(g.ss*.42, g.r+2.5);
      const p = g.P(from-r, y-r), q = g.P(to+r, y+r);
      const dye = code.toLowerCase();
      layer.appendChild(el('rect', {
        class:'fb-chunk-cap is-'+dye+' fb-chunk-'+dye, rx:r.toFixed(1),
        x:Math.min(p.x,q.x).toFixed(1), y:Math.min(p.y,q.y).toFixed(1),
        width:Math.abs(p.x-q.x).toFixed(1), height:Math.abs(p.y-q.y).toFixed(1)
      }));
      // Every group has a whole step. Its empty fret keeps the letter
      // inside the row and away from the outline, in either hand.
      tag('fb-chunk-tag', g.center(e === 2 ? c.f-1 : a.f+1), y+above, code);

      // The two causes of a forward shift can coincide. Changing the
      // printed letter alone says nothing about the distance moved.
      const prev = rows[s-1]?.[0];
      if (!prev || a.f <= prev.f) return;
      const step = a.midi - prev.midi, gap = step - (a.f - prev.f);
      const warp = gap === 4, tritone = step === 6;
      if ((gap !== 4 && gap !== 5) || (step !== 5 && step !== 6)) return;
      const cls = 'fb-shift-tag' + (warp ? ' is-bwarp fb-shift-bwarp' : '') + (tritone ? ' is-tritone fb-shift-tritone' : '');
      tag(cls, (from+g.center(prev.f))/2, (y+g.lane(s-1))/2, '+'+(a.f-prev.f));
    });
    if (!layer.childElementCount) return;
    underStrings(layer, strings);
    // Print the inscriptions after the hull so its diagonal cannot cross a letter.
    (svg.querySelector('.udf-l-annos') || layer).appendChild(captions);
  }

  function renderCampanella(svg, strings, notes) {
    const g = svg.closest('.udf-board')?.__udf?.geometry;
    if (!g) return;
    // Lay out the same route in every reading direction. Distance along
    // the string increases from the nut, across from the first lane.
    const stops = notes.map(n => ({ ...n, cx:g.center(n.f), cy:n.s*g.ss }));
    const arcs = computeCampanellaPaths(stops, 15);
    if (!arcs.length) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-campanella-layer', 'aria-hidden': 'true', 'pointer-events':'none' });
    const project = (u,v) => g.P(u, g.lane(v/g.ss));
    // A same-fret handoff can cross two unrelated stops. Bow around
    // them before projecting the endpoints and controls together.
    const reserves = stops.map(note => ({
      note, x:note.cx, right:note.cx, y:note.cy,
      radius:(+note.node.querySelector('.udf-n-shape')?.dataset.radius || g.r)+.75
    }));
    const bellNodes = new Set();
    for (const arc of arcs) {
      const { from: a, to: b, openBell } = arc;
      bellNodes.add(a); bellNodes.add(b);
      layer.appendChild(el('path', {
        class: `fb-camp-arc${openBell ? ' is-open-bell' : ''}`,
        d: guidePath(a,b,reserves,project),
      }));
    }
    // Stop the ringing stroke just inside the final wire, independent of pan.
    const limit = g.wire(g.to)-2;
    for (const n of bellNodes) {
      const tailEnd = Math.min(limit, n.cx + (n.f === 0 ? 110 : 72));
      if (tailEnd > n.cx + 14) {
        const p=project(n.cx+10,n.cy), q=project(tailEnd,n.cy);
        layer.appendChild(el('line', {
          class: 'fb-camp-ring',
          x1:p.x.toFixed(1), y1:p.y.toFixed(1),
          x2:q.x.toFixed(1), y2:q.y.toFixed(1),
        }));
      }
    }
    underStrings(layer, strings);
  }

  // Work in sheet coordinates. Keep the usual quadratic if there is paper
  // around it. A shallower bow clears nearby stops, an asymmetric shoulder
  // lets one end turn clear of home without pushing the other into a finger.
  function guidePath(a, b, reserves, project) {
    const dx=b.cx-a.cx, dy=b.cy-a.cy, len=Math.hypot(dx,dy) || 1;
    const side=dx<0 ? -1 : 1;
    const point=(t,offset)=>[a.cx+t*dx+side*dy*offset, a.cy+t*dy-side*dx*offset];
    const xy=([x,y])=>{
      if(project) ({x,y}=project(x,y));
      return x.toFixed(1)+' '+y.toFixed(1);
    };
    const start='M'+xy([a.cx,a.cy]), end=' '+xy([b.cx,b.cy]);
    const bow=Math.min(40/len,.28);
    const original=start+' Q'+xy(point(.5,bow))+end;
    if (!reserves) return original;

    // Every control point stays within 48 sheet units of the segment.
    // Exclude distant stops once, before scoring the possible bows.
    const left=Math.min(a.cx,b.cx)-48, right=Math.max(a.cx,b.cx)+48;
    const top=Math.min(a.cy,b.cy)-48, bottom=Math.max(a.cy,b.cy)+48;
    const avoid=reserves.filter(r=>r.note!==a && r.note!==b &&
      r.right+r.radius+4>=left && r.x-r.radius-4<=right &&
      r.y+r.radius+4>=top && r.y-r.radius-4<=bottom);
    // Evaluate only at layout time. Check the continuous stroke, including
    // gaps in the 5/4 dash sequence, so the rule holds during exposure.
    function clearance([x1,y1],[x2,y2]) {
      let gap=Infinity;
      for (let i=1;i<48;i++) {
        const t=i/48, u=1-t, p=3*u*u*t, q=3*u*t*t;
        const x=u**3*a.cx+p*x1+q*x2+t**3*b.cx, y=u**3*a.cy+p*y1+q*y2+t**3*b.cy;
        for (const r of avoid) {
          const sx=Math.max(r.x-x,0,x-r.right), sy=y-r.y;
          const d=Math.sqrt(sx*sx+sy*sy)-r.radius-.9;
          if (d<=best) return d;
          gap=Math.min(gap,d);
        }
      }
      return gap;
    }
    // Degree elevation lets both quadratic and cubic paths use one check.
    const score=h=>clearance(point(1/3,2*h/3),point(2/3,2*h/3));
    let best=-Infinity, path=original;
    const scale=Math.min(1,180/len);
    // Upright and mirrored diagrams can put the open side of a grip on
    // the opposite flank. Change sides only if the original is crowded.
    for (const flank of [1,-1]) {
      for (const h of [bow, bow*.72, bow*.55]) {
        const gap=score(flank*h);
        if (gap>best) {best=gap; path=start+' Q'+xy(point(.5,flank*h))+end;}
        if (best>=2.5) return path;
      }
      for (const reverse of [false,true]) {
        const shoulder=(t,h)=>point(reverse?1-t:t,flank*h*scale);
        const pair=[shoulder(.36,.07),shoulder(.86,.185)];
        if (reverse) pair.reverse();
        const g=clearance(...pair);
        if (g>best) {best=g; path=start+' C'+pair.map(xy).join(' ')+end;}
      }
      if (best>=2) break;
    }
    // Two intervening strings can put stops on both sides of the chord.
    // Try a late or early turn through the gap, then a wider arch around
    // both stops. Cap the control offsets at a third of the span and 48px.
    if (best<2) {
      const unit=Math.min(4/len,1/36);
      const turns=[[8,4],[4,8],[10,-1],[-1,10],[12,12],[11,12],[12,11]];
      // A long Campanella handoff can face stops on opposite sides at
      // either end. Try an S turn and a narrower same-fret arch as well.
      if (project) turns.push([11,-11],[9,9]);
      for (const [h,k] of turns) {
        for (const flank of [1,-1]) {
          const pair=[point(.45,flank*h*unit),point(.55,flank*k*unit)];
          const gap=clearance(...pair);
          if (gap>best) {best=gap; path=start+' C'+pair.map(xy).join(' ')+end;}
          if (best>=2.5) return path;
        }
      }
    }
    return path;
  }

  function renderOctaves(svg, strings, notes) {
    const roots = notes.filter((n) => !n.dim && n.midi != null && (n.kind === 'tonic' || n.node.classList.contains('k-tonic') || n.node.classList.contains('s-dia')));
    if (roots.length < 2) return;
    const layer = el('g', { class: 'fb-fb2-layer fb-octaves-layer', 'aria-hidden': 'true' });
    // Protect stops and home strokes on the full map as well as a position.
    // Read each sign once in sheet coordinates, before choosing the routes.
    const reserves=svg.closest('.iv-at-neck') ? [] : null;
    if (reserves) for (const note of notes) {
      const {node,cx:x,cy:y}=note;
      const radius=+node.querySelector('.udf-n-shape')?.dataset.radius || 13;
      reserves.push({x,y,right:x,radius:radius+.75,note});
      const home=node.querySelector('.home-cue');
      if (home) {
        const p=home.getPointAtLength(0), q=home.getPointAtLength(home.getTotalLength());
        reserves.push({x:x+p.x,y:y+p.y,right:x+q.x,radius:1.2});
      }
    }
    const sorted = roots.slice().sort((a, b) => a.midi - b.midi || a.s - b.s || (a.f || 0) - (b.f || 0));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i], b = sorted[j];
        if (b.midi - a.midi === 12 && a.s !== b.s && Math.abs((b.f || 0) - (a.f || 0)) <= 5) {
          layer.appendChild(el('path', {
            class: 'fb-octave-arc',
            d: guidePath(a,b,reserves),
          }));
        }
      }
    }
    underStrings(layer, strings);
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

    // Count the shared edges first. Always walk in string order so both
    // neighbours use the same normal, even on a mirrored or vertical neck.
    const grips = [], edges = new Map(), participants = new Set();
    function edge(a, b) {
      const key = [a.s, a.f, b.f].join(':');
      if (!edges.has(key)) edges.set(key, []);
      const lane = {a, b, lanes:edges.get(key)};
      lane.lanes.push(lane);
      return lane;
    }
    const strCount = strings.length;
    for (let s0 = 0; s0 <= strCount - 3; s0++) {
      const g0 = active.filter((n) => n.s === s0 && triadSet.has(n.pc));
      const g1 = active.filter((n) => n.s === s0 + 1 && triadSet.has(n.pc));
      const g2 = active.filter((n) => n.s === s0 + 2 && triadSet.has(n.pc));
      for (const a of g0) for (const b of g1) for (const c of g2) {
        if (new Set([a.pc, b.pc, c.pc]).size !== 3) continue;
        const fs = [a.f || 0, b.f || 0, c.f || 0];
        if (Math.max(...fs) - Math.min(...fs) > 4) continue;
        const bass = [a,b,c].reduce((x,y) => x.midi <= y.midi ? x : y);
        const inv = bass.pc === rootPc ? 'root' : bass.pc === thirdPc ? '1st' : '2nd';
        if (st.inversion && st.inversion !== 'all' && st.inversion !== inv) continue;
        grips.push({ inv, spans:[edge(a,b), edge(b,c)] });
        for (const note of [a,b,c]) participants.add(note);
      }
    }
    // One complete sign per exposed span. Short spans cannot hold two
    // repeats of a broken rule, so cut one or two cross-strokes instead.
    const pt = (x,y) => x.toFixed(2) + ',' + y.toFixed(2);
    for (const {inv, spans} of grips) {
      for (const span of spans) {
        const {a,b,lanes} = span;
        const dx=b.cx-a.cx, dy=b.cy-a.cy, len=Math.hypot(dx,dy);
        if (!len) continue;
        const shift = (lanes.indexOf(span) - (lanes.length-1)/2) * 5;
        const p = (d, across=0) => pt(a.cx+(dx*d-dy*(shift+across))/len, a.cy+(dy*d+dx*(shift+across))/len);
        const radius = n => +n.node.querySelector('.udf-n-shape')?.dataset.radius || 13;
        const ra=radius(a), rb=radius(b), gap=len-ra-rb;
        const short = inv !== 'root' && gap < (inv === '1st' ? 30 : 42);
        const cls = ' is-inv-' + inv + (short ? ' is-short' : '');
        layer.append(el('polyline', {
          class:'fb-triad-tie'+cls, points:p(0)+' '+p(len),
          'data-edge':[a.s,a.f,b.f].join(':'), 'data-offset':shift
        }));
        if (short) {
          const mid = ra+gap/2;
          const ticks = inv === '1st' ? [mid] : [mid-2,mid+2];
          // Leave paper between the tick and a parallel voice. Preserve
          // the tick length and the 5 px spacing of the two centre lines.
          const out=lanes.length===2 ? Math.sign(shift) : 0;
          layer.append(el('path', {class:'fb-inversion'+cls,
            d:ticks.map(t=>'M'+p(t,out-2.6)+'L'+p(t,out+2.6)).join(' ')}));
        }
      }
    }
    active.forEach((n) => {
      if (participants.has(n)) n.node.classList.add('fb-in-triad');
      else n.node.classList.add('fb-ghost-under-triad');
    });
    underStrings(layer, strings);
  }

  function enhanceNeck(svg) {
    if (!svg || svg.nodeName.toLowerCase() !== 'svg') return;
    const st = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;

    // 1. Graduated string-gauge wound class (real widths already computed in 16-module.js)
    const strings = svg.querySelectorAll('line.udf-string, line.udf-str, line[data-str]');
    if (strings.length >= 4) {
      const n = strings.length;
      // String indices stay fixed when the displayed order reverses.
      strings.forEach((line, idx) => line.classList.toggle('fb-str-wound', n >= 6 && idx < n - 3));
    }
    // Keep overlays live whenever notes redraw inside this SVG
    if (!svg.__fbLayerMo && typeof MutationObserver !== 'undefined') {
      const notesG = svg.querySelector('g.udf-l-notes');
      if (notesG) {
        let q = 0;
        svg.__fbLayerMo = new MutationObserver(() => {
          if (!q) q = requestAnimationFrame(() => { q = 0; if (svg.isConnected) enhanceNeck(svg); });
        });
        svg.__fbLayerMo.observe(notesG, { childList:true,subtree:true,attributeFilter:['data-id','data-s','data-f','data-label','transform'] });
        svg.__fbLayerMo.observe(svg, { attributeFilter:['data-question'] });
      }
    }

    // 2. Clean previous FB2/FB3/U1 overlay layers only if state or notes changed (avoids MutationObserver thrash)
    const notes = noteCoords(svg);
    const boxes = st?.boxSys === 'rectstack' || st?.boxSys === 'rectStack';
    const study = !!svg.closest('.iv-place-fretboard') && !svg.closest('[data-question],.iv-ln:not(.iv-at),.iv-ln-demo') &&
      !svg.closest('.iv-practice,[data-place="practice"]') &&
      !svg.closest('.iv-tool,.udf,.iv-page')?.querySelector('[data-k$="guess"][aria-pressed="true"],.udf-predict');
    const guides = study && (boxes || st?.warpShear);
    const chunks = study && st?.boxSys === '3nps' && st.chunks3nps && !!svg.closest('.iv-at[data-zoom="box"]');
    const noteSig = JSON.stringify([
      study, guides, chunks, guides && figureFor(svg)?.midi,
      notes.map(n=>[n.s,n.f,n.midi,n.kind,n.deg,n.cx,n.cy,n.dim,n.node.__n?.hidden,n.node.classList.contains("s-dia")]),
      Array.from(strings,l=>[l.getAttribute("y1"),l.getAttribute("x2")])
    ]);
    const stateSig = st ? [st.boxSys, st.rectColour, st.warpShear, st.chunks3nps, st.octaves, st.triadsInBox, st.inversion, st.campanella, st.stringOrder, Array.isArray(st.customDegrees) ? st.customDegrees.join(',') : '', noteSig].join('|') : `none|${noteSig}`;
    if (svg.__fbEnhSig === stateSig) return;
    svg.__fbEnhSig = stateSig;
    svg.querySelectorAll('.fb-warp-seam, .fb-fb2-layer, .fb-chunk-labels').forEach((n) => n.remove());

    // 3. Slice FB2 + FB3 + Ukulele U1 geometry overlays
    notes.forEach((n) => n.node.classList.remove('fb-in-triad', 'fb-ghost-under-triad', 'fb-custom-off'));
    if (st && study && strings.length >= 4) {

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

      if (guides) renderRectStack(svg, strings, notes, st, boxes);
      if (chunks) render3npsChunks(svg, strings, notes);

      // FB3: Show > Octaves
      if (st.octaves) renderOctaves(svg, strings, notes);

      // FB3: "Show Triads Inside This Box"
      if (st.triadsInBox) renderTriadsInBox(svg, strings, notes, st);

      // Ukulele U1: Campanella View (when toggled on re-entrant ukulele or 4-string uke)
      const curInst = figureFor(svg);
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
      btn.title = 'Hold the home note and its fifth under both scales, so you hear what changes';
      btn.dataset.k = 'fb-compare-drone';
      btn.textContent = 'Drone';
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
      const curInst = figureFor(dot);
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
        const curInst = figureFor(dot);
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

  function pitchGauge(p,locked,centsErr){
    const face=p.node.querySelector('.udf-n-shape')?.getBBox();
    const rings=[...p.node.querySelectorAll('.udf-n-ring > *')];
    const r=Math.max((face?.width||30)/2+4,...rings.map(n=>Number(n.getAttribute('r')||n.dataset.r||0)+4));
    const x=r+(locked?0:Math.min(9,centsErr*.22)), h=Math.min(8,r*.4);
    const d=[-1,1].map(sign=>'M'+(-h)+' '+sign*x+' H'+h).join(' ');
    return el('path',{class:'fb-bend-lock'+(locked?' is-locked':''),d,
      transform:'translate('+p.cx+' '+p.cy+')'+(p.node.closest('.udf-board')?.dataset.orient==='v'?' rotate(90)':''),'aria-hidden':'true'});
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

    // Tightening bend-target intonation gauge during sustained pitch bend / vibrato frames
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
            svg.insertBefore(pitchGauge(p,locked,centsErr), svg.querySelector('.udf-l-notes'));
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
