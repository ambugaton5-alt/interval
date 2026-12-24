/* Interval · Disambiguated Interactive Interval Calliper (Slice FB4 · Conv 08)
 * Collision-free gesture contract with gesture.js:
 *   1. Desktop: Alt+drag or Shift+drag between any two frets [data-s][data-f]
 *   2. Touch: >=220ms stationary long-press + cross-string/cross-fret drag on Fretboard (never fights <140ms pan/strum or 1D slide/bend)
 *   3. Accessible mode: Toolbar toggle (with bespoke `calliper` icon) or `⋯ > Interval Calliper` enables 2-tap / keyboard Enter A -> B measurement.
 * Displays exact interval name, compound extension, inversion (P5 <-> P4), B-string warp crossing flag, and melodic + harmonic studio audition.
 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const HOLD_MS = 220;
  const MOVE_SLOP = 8;

  const SIMPLE_INTERVALS = [
    { st: 0, short: 'P1', name: 'Perfect unison', inv: 'P8' },
    { st: 1, short: 'm2', name: 'Minor 2nd', inv: 'M7' },
    { st: 2, short: 'M2', name: 'Major 2nd', inv: 'm7', comp: 'm9/M9' },
    { st: 3, short: 'm3', name: 'Minor 3rd', inv: 'M6' },
    { st: 4, short: 'M3', name: 'Major 3rd', inv: 'm6' },
    { st: 5, short: 'P4', name: 'Perfect 4th', inv: 'P5', comp: 'P11' },
    { st: 6, short: 'TT', name: 'Tritone (♯4 / ♭5)', inv: 'TT' },
    { st: 7, short: 'P5', name: 'Perfect 5th', inv: 'P4' },
    { st: 8, short: 'm6', name: 'Minor 6th', inv: 'M3' },
    { st: 9, short: 'M6', name: 'Major 6th', inv: 'm3', comp: 'M13' },
    { st: 10, short: 'm7', name: 'Minor 7th', inv: 'M2' },
    { st: 11, short: 'M7', name: 'Major 7th', inv: 'm2' },
  ];

  const COMPOUND_SHORT = {
    12: ['P8', 'Perfect octave'],
    13: ['♭9', 'Minor 9th'],
    14: ['M9', 'Major 9th'],
    15: ['♯9', 'Minor 10th (♯9)'],
    16: ['M10', 'Major 10th'],
    17: ['P11', 'Perfect 11th'],
    18: ['♯11', 'Augmented 11th'],
    19: ['P12', 'Perfect 12th (P5 + 8ve)'],
    20: ['♭13', 'Minor 13th'],
    21: ['M13', 'Major 13th'],
    22: ['m14', 'Compound m7'],
    23: ['M14', 'Compound M7'],
    24: ['P15', 'Double octave'],
  };

  const mod12 = (n) => ((n % 12) + 12) % 12;

  function elSvg(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, String(attrs[k]));
    if (text != null) n.textContent = String(text);
    return n;
  }

  /**
   * Pure interval + inversion + B-string warp analyzer.
   * `openMidis` is ordered by the board's string index `s` (e.g. low-to-high `[40,45,50,55,59,64]` or UDF `[64,59,55,50,45,40]`).
   */
  function measureInterval(a, b, openMidis = null) {
    if (!a || !b || typeof a.midi !== 'number' || typeof b.midi !== 'number') return null;
    const delta = b.midi - a.midi;
    const abs = Math.abs(delta);
    const simple = abs % 12;
    const row = SIMPLE_INTERVALS[simple];
    const invRow = SIMPLE_INTERVALS[(12 - simple) % 12];
    const comp = COMPOUND_SHORT[abs];
    const short = abs === 0 ? 'P1' : (comp ? comp[0] : row.short);
    const fullName = abs === 0 ? 'Perfect unison' : (comp ? comp[1] : (abs > 12 ? `${row.name} (+${Math.floor(abs / 12)} oct)` : row.name));
    const inversion = abs === 0 ? 'P1 ↔ P8' : abs % 12 === 0 ? 'P8 ↔ P1' : `${row.short} ↔ ${invRow.short}`;

    // Detect whether the string span crosses a 4-semitone major-3rd tuning warp (G-B warp on guitar-family) vs fourths
    const isGuitarLike = (() => {
      try {
        const inst = window.IntervalInstruments?.current?.();
        if (inst && inst.family) return inst.family === 'guitar';
      } catch (_) {}
      return !Array.isArray(openMidis) || openMidis.length >= 6;
    })();
    let bWarp = false;
    let reentrantCross = false;
    if (Array.isArray(openMidis) && typeof a.s === 'number' && typeof b.s === 'number' && a.s !== b.s) {
      const lo = Math.min(a.s, b.s), hi = Math.max(a.s, b.s);
      const asc = openMidis[openMidis.length - 1] >= openMidis[0];
      for (let s = lo; s < hi; s++) {
        if (openMidis[s] == null || openMidis[s + 1] == null) continue;
        const gap = asc ? (openMidis[s + 1] - openMidis[s]) : (openMidis[s] - openMidis[s + 1]);
        if (isGuitarLike && gap === 4) bWarp = true;
        if (gap < 0) reentrantCross = true;
      }
    }

    return {
      from: a,
      to: b,
      semitones: delta,
      absSemitones: abs,
      simple,
      short,
      name: fullName,
      inversion,
      invShort: invRow.short,
      direction: delta > 0 ? 'ascending' : delta < 0 ? 'descending' : 'unison',
      fretSpan: (typeof a.f === 'number' && typeof b.f === 'number') ? (b.f - a.f) : 0,
      stringSpan: (typeof a.s === 'number' && typeof b.s === 'number') ? Math.abs(b.s - a.s) : 0,
      bWarp,
      reentrantCross,
    };
  }

  // Live browser state
  const state = {
    anchor: null,
    target: null,
    result: null,
    board: null,
    drag: null,
  };

  function isModeActive() {
    try {
      return !!(window.IntervalFretboardState && window.IntervalFretboardState.get().calliper);
    } catch (_) {
      return false;
    }
  }

  function setModeActive(on) {
    if (window.IntervalFretboardState) {
      window.IntervalFretboardState.set({ calliper: !!on });
    }
    if (!on) clearMeasurement();
    else renderMeasurement();
  }

  function openMidisForScroller(scroller) {
    try {
      if (window.__fwTouch && typeof window.__fwTouch.openStrings === 'function' && scroller) {
        const arr = window.__fwTouch.openStrings(scroller);
        if (Array.isArray(arr) && arr.length) return arr;
      }
      const inst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
      if (inst && Array.isArray(inst.midi)) return inst.midi.slice();
      if (inst && Array.isArray(inst.open)) return inst.open.slice();
      if (inst && Array.isArray(inst.tuning)) return inst.tuning.slice();
    } catch (_) {}
    return [40, 45, 50, 55, 59, 64];
  }

  function noteNameFor(midi) {
    const preferFlat = (() => {
      try {
        const c = window.interval && window.interval.context && window.interval.context.get();
        return !!(c && c.tonic && c.tonic.acc < 0);
      } catch (_) { return false; }
    })();
    const N = preferFlat
      ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
      : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    return N[mod12(midi)] + (Math.floor(midi / 12) - 1);
  }

  function resolvePoint(cell, scroller) {
    if (!cell || !scroller) return null;
    const s = +cell.dataset.s, f = +cell.dataset.f;
    if (Number.isNaN(s) || Number.isNaN(f)) return null;
    const opens = openMidisForScroller(scroller);
    const midi = opens[s] != null ? opens[s] + f : (cell.__n && cell.__n.midi != null ? +cell.__n.midi : null);
    if (midi == null) return null;
    const svg = scroller.querySelector('svg.udf-neck');
    let cx = cell.__xy ? +cell.__xy.x : NaN;
    let cy = cell.__xy ? +cell.__xy.y : NaN;
    if ((Number.isNaN(cx) || Number.isNaN(cy)) && svg) {
      const marker = svg.querySelector(`.udf-n[data-s="${s}"][data-f="${f}"]`) || cell;
      if (marker.__xy) { cx = +marker.__xy.x; cy = +marker.__xy.y; }
      if (Number.isNaN(cx) || Number.isNaN(cy)) {
        const tf = marker.getAttribute('transform') || '';
        const m = /translate\(\s*([-\d.]+)[,\s]+([-\d.]+)/.exec(tf);
        if (m) { cx = parseFloat(m[1]); cy = parseFloat(m[2]); }
      }
      if (Number.isNaN(cx) || Number.isNaN(cy)) {
        const sh = marker.querySelector('circle, rect') || marker;
        cx = parseFloat(sh.getAttribute('cx') || sh.getAttribute('x') || 'NaN');
        cy = parseFloat(sh.getAttribute('cy') || sh.getAttribute('y') || 'NaN');
        if (!Number.isNaN(cx) && sh.tagName.toLowerCase() === 'rect') {
          cx += parseFloat(sh.getAttribute('width') || '0') * 0.5;
          cy += parseFloat(sh.getAttribute('height') || '0') * 0.5;
        }
      }
    }
    return { s, f, midi, cx, cy, opens, svg, board: scroller.closest('.udf-board') };
  }

  function auditionCalliper(kind = 'melodic') {
    const r = state.result;
    if (!r) return;
    const m1 = r.from.midi, m2 = r.to.midi;
    try {
      const B = window.IntervalBand;
      if (B) {
        if (B.unlock) B.unlock();
        if (kind === 'harmonic' && typeof B.strum === 'function') {
          const pair = m1 === m2 ? [m1] : [m1, m2].sort((a, b) => a - b);
          if (B.strum(pair, 0, { dur: 1.6, vel: 0.78 })) return;
        }
        if (kind === 'melodic' && typeof B.note === 'function') {
          if (B.note(m1, 0, { dur: 0.85, vel: 0.78 })) {
            B.note(m2, 0.42, { dur: 1.25, vel: 0.82 });
            return;
          }
        }
      }
    } catch (_) {}
    try {
      const A = window.IntervalAudio;
      if (A && A.audition) {
        if (kind === 'harmonic') A.audition([m1, m2]);
        else { A.audition(m1); setTimeout(() => A.audition(m2), 420); }
      }
    } catch (_) {}
  }

  function clearMeasurement() {
    state.anchor = null;
    state.target = null;
    state.result = null;
    if (typeof document !== 'undefined') {
      removeMeasurement();
    }
  }

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('iv-fb-calliper-css')) return;
    const st = document.createElement('style');
    st.id = 'iv-fb-calliper-css';
    st.textContent = `@layer theme.chrome {
.fb-calliper-layer{fill:none;pointer-events:none;stroke-linecap:round}
.fb-calliper-arc{stroke:var(--udf-ink);stroke-width:1.85}
.fb-calliper-chord{stroke:var(--udf-ink2);stroke-width:1.25;stroke-dasharray:1 4;stroke-opacity:.7}
.fb-calliper-pin-a{stroke:var(--udf-tonic);stroke-width:2.6}
.fb-calliper-pin-b{stroke:var(--udf-b);stroke-width:2.6}
.fb-calliper-txt{font:700 13px/1 var(--fw-mono,var(--iv-sans));fill:var(--iv-ink);text-anchor:middle}
.iv-fb-calliper-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin:8px 0 4px;padding:8px 12px;border-radius:var(--iv-radius,12px);border:1px solid var(--iv-line);border-left:3px solid var(--iv-accent);background:var(--iv-surface);color:var(--iv-ink);font-family:var(--iv-sans);font-size:var(--iv-t-s,.875rem)}
.iv-fb-calliper-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.iv-fb-calliper-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--iv-ink);color:var(--iv-paper);font:700 12.5px/1.3 var(--fw-mono,var(--iv-sans))}
.iv-fb-calliper-warp{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;border:1px solid var(--iv-b);color:var(--iv-b);font:600 12px/1.25 var(--fw-mono,var(--iv-sans))}
.iv-fb-calliper-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px}

}`;
    document.head.appendChild(st);
  }

  let measurementObserver;
  function cursorCell(scroller) {
    const cursor = scroller?.querySelector('.udf-cursor')?.getBBox();
    if (!cursor) return;
    // Both are centred on the same board coordinate, including open strings.
    return Array.from(scroller.querySelectorAll('.udf-cell')).find(cell => {
      const b = cell.getBBox();
      return Math.abs(b.x + b.width / 2 - cursor.x - cursor.width / 2) < .5 &&
             Math.abs(b.y + b.height / 2 - cursor.y - cursor.height / 2) < .5;
    });
  }

  function drawMeasurement(svg, layer, a, b, result) {
    const notes = svg.querySelector('.udf-l-notes');
    const marks = [...notes.querySelectorAll('.udf-n[data-s]:not(.m-was)')].filter(n => n.__xy).map(n => {
      const box = n.querySelector('.udf-n-shape').getBBox();
      return { x:n.__xy.x, y:n.__xy.y, w:box.width, h:box.height };
    });
    function point(ref) {
      if (!ref) return;
      const cell = svg.querySelector('.udf-cell[data-s="' + ref.s + '"][data-f="' + ref.f + '"]');
      if (!cell) return;
      const box = cell.getBBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      const m = marks.find(m => Math.hypot(m.x - x, m.y - y) < .5);
      return {x, y, radius:m ? Math.max(m.w, m.h) / 2 + 4.5 : 0};
    }
    // The initial station has one cap and the destination a pair, even in monochrome.
    // Witness ticks lie just beyond a piece, or at the selected open patch.
    function cap(p, dx, dy, name, offset = 0) {
      const d = Math.hypot(dx, dy) || 1, u = dx / d, v = dy / d;
      const x = p.x + offset * u, y = p.y + offset * v;
      layer.append(elSvg('line', {class:'fb-calliper-pin-' + name,
        x1:x + v*5, y1:y - u*5, x2:x - v*5, y2:y + u*5}));
    }
    function tick(p, dx, dy, name) {
      for (const n of name==='a' ? [0] : [0,4]) cap(p,dx,dy,name,p.radius+n);
    }
    layer.replaceChildren();
    const A = point(a), B = point(b);
    if (!A) return;
    if (!B || !result || (A.x === B.x && A.y === B.y)) {
      tick(A, 1, 0, 'a');
      return;
    }
    // When the measured octave is already printed, put the witness marks
    // on that route. Leave the interval name in the readout. A second bow
    // and diagonal can cross both the inversion ticks and the home stroke.
    if (result.absSemitones === 12) {
      const near = (p,q) => Math.hypot(q.x-p.x,q.y-p.y) < .5;
      for (const arc of svg.querySelectorAll('.fb-octave-arc')) {
        const length = arc.getTotalLength(), at = t => arc.getPointAtLength(t);
        const start = at(0), end = at(length);
        const forward = near(A,start) && near(B,end);
        if (!forward && !(near(A,end) && near(B,start))) continue;
        // Clear the corners of the diamond before turning across the guide.
        const inset = Math.max(A.radius+6,B.radius+6,Math.min(34,length*.205));
        if (length < 2*inset+12) break;
        for (const [name,offset] of [['a',0],['b',0],['b',4]]) {
          const t = (name==='a') === forward ? inset+offset : length-inset-offset;
          const p = at(t-1), q = at(t+1);
          cap(at(t),q.x-p.x,q.y-p.y,name);
        }
        return;
      }
    }
    if (Math.abs(A.y-B.y) > .5 && Math.abs(A.x-B.x) > .5) layer.append(elSvg('line', {class:'fb-calliper-chord', x1:A.x, y1:A.y, x2:B.x, y2:B.y}));

    // Find bare paper along either bow. Keep the same route after swapping A/B.
    const label = result.short, pad = label.length * 4.8 + 3;
    const dx = B.x - A.x, dy = B.y - A.y, length = Math.hypot(dx, dy);
    const dir = dx < 0 || (!dx && dy < 0) ? -1 : 1;
    const nx = dir * dy / length, ny = -dir * dx / length;
    const {width, height} = svg.viewBox.baseVal;
    const obstacles = marks.concat(Array.from(svg.querySelectorAll(
      '.udf-fret,.udf-string,.udf-inlay,.udf-fretnum,.udf-nut,.udf-nutp,.udf-hull-t,.udf-step,.udf-badge,.udf-anno,.udf-ribbon-label'), el => {
      const r = el.getBBox();
      return {x:r.x + r.width / 2, y:r.y + r.height / 2, w:r.width, h:r.height};
    }));
    const clear = p => p.x > pad && p.x < width-pad && p.y > 9 && p.y < height-9 &&
      !obstacles.some(m => Math.abs(m.x - p.x) < pad + m.w/2 && Math.abs(m.y - p.y) < 9 + m.h/2);
    function bow(t, rise) {
      const off = 4*rise*t*(1-t);
      return {x:A.x + t*dx + nx*off, y:A.y + t*dy + ny*off};
    }
    let rise = 22, slot;
    search: for (const h of [22, -22, 32, -32, 42, -42]) {
      for (let k = 0; k <= 16; k++) {
        const t = .5 + dir * (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.min(.04, 6/length);
        const p = bow(t, h);
        if ([A,B].every(m => Math.hypot(p.x-m.x, p.y-m.y) > m.radius + pad + 3) && clear(p)) {
          rise = h;
          slot = {p,t};
          break search;
        }
      }
    }
    // Exact quadratic subcurves on both sides of the inscription. No opaque
    // label backing, no erased patch of paper and no extra presentation layer.
    function segment(s, t) {
      const p = bow(s, rise), q = bow(t, rise), ratio = (t-s)/2, slope = 4*rise*(1-2*s);
      const cx = p.x + ratio*(dx + slope*nx), cy = p.y + ratio*(dy + slope*ny);
      return 'M'+p.x+' '+p.y+' Q'+cx+' '+cy+' '+q.x+' '+q.y;
    }
    let curve = segment(0,1);
    if (slot) {
      const {p,t} = slot;
      function gap(edge) {
        let outer = edge, inner = t;
        for (let i = 0; i < 9; i++) {
          const u = (outer+inner)/2, q = bow(u, rise);
          if (Math.abs(q.x-p.x) > pad || Math.abs(q.y-p.y) > 10) outer = u;
          else inner = u;
        }
        return outer;
      }
      curve = segment(0,gap(0)) + segment(gap(1),1);
      layer.append(elSvg('text', {class:'fb-calliper-txt', x:p.x, y:p.y + 4.5}, label));
    }
    layer.append(elSvg('path', {class:'fb-calliper-arc', d:curve}));
    tick(A, dx + 4*rise*nx, dy + 4*rise*ny, 'a');
    tick(B, -dx + 4*rise*nx, -dy + 4*rise*ny, 'b');
  }

  function mountMeasurement(svg, a, b, result) {
    const notes = svg.querySelector('.udf-l-notes'), cells = svg.querySelector('.udf-l-cells');
    if (!notes || !cells) return;
    const layer = elSvg('g', {class:'fb-calliper-layer', 'aria-hidden':'true'});
    svg.insertBefore(layer, notes);
    const redraw = () => drawMeasurement(svg, layer, a, b, result);
    redraw();
    // Pan is free. Track changing geometry on zoom, flip and relayout without
    // observing our own work or rebuilding the focussed readout during a resize.
    measurementObserver = new MutationObserver(redraw);
    const options = {childList:true, subtree:true, attributeFilter:['x','y','width','height','transform','d']};
    measurementObserver.observe(cells, options);
    measurementObserver.observe(notes, options);
    // Guide toggles can replace a layer after the state event, without
    // moving any cell. Our own pins are descendants, never direct children.
    if (result?.absSemitones === 12) measurementObserver.observe(svg,{childList:true});
  }

  function removeMeasurement() {
    measurementObserver?.disconnect();
    measurementObserver = null;
    document.querySelectorAll('.fb-calliper-layer, .iv-fb-calliper-card').forEach(n => n.remove());
  }

  function renderMeasurement() {
    if (typeof document === "undefined") return;
    injectCss();
    removeMeasurement();
    const a = state.anchor, b = state.target;
    if (!a && !isModeActive()) return;

    const board = (a && a.board && a.board.isConnected ? a.board : document.querySelector('.iv-place-fretboard .udf-board')) || null;
    const svg = (a && a.svg && a.svg.isConnected ? a.svg : (board && board.querySelector('svg.udf-neck'))) || null;

    if (svg && a) mountMeasurement(svg, a, b, state.result);
    if (!board) return;
    const card = document.createElement('div');
    card.className = 'iv-fb-calliper-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'Measure two notes');
    card.dataset.k = 'fb-calliper-card';

    const meta = document.createElement('div');
    meta.className = 'iv-fb-calliper-meta';

    if (!a) {
      meta.innerHTML = '<strong>Measure two notes</strong><span>Tap one note, then another. Or hold Alt or Shift and drag.</span>';
    } else if (!b || !state.result) {
      meta.innerHTML = `<strong>Measure two notes</strong><span>First note <b>${noteNameFor(a.midi)}</b> (${a.f === 0 ? 'open' : 'fret ' + a.f}). Choose a second note.</span>`;
    } else {
      const r = state.result;
      const sign = r.semitones > 0 ? `+${r.semitones}` : String(r.semitones);
      const badge = document.createElement('span');
      badge.className = 'iv-fb-calliper-badge';
      badge.textContent = `${r.short} · ${r.name}`;
      meta.appendChild(badge);

      const notesSpan = document.createElement('span');
      notesSpan.textContent = `${noteNameFor(a.midi)} → ${noteNameFor(b.midi)} (${sign} st · Inverts ${r.inversion})`;
      meta.appendChild(notesSpan);

      if (r.bWarp) {
        const w = document.createElement('span');
        w.className = 'iv-fb-calliper-warp';
        w.dataset.k = 'cal-bwarp';
        w.textContent = '+1 B-string warp crossed';
        meta.appendChild(w);
      } else if (r.reentrantCross) {
        const w = document.createElement('span');
        w.className = 'iv-fb-calliper-warp';
        w.textContent = 'Re-entrant string crossed';
        meta.appendChild(w);
      }
    }
    card.appendChild(meta);

    const acts = document.createElement('div');
    acts.className = 'iv-fb-calliper-acts';
    const mkBtn = (k, label, fn) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'iv-btn is-quiet is-small';
      btn.dataset.k = k;
      btn.textContent = label;
      btn.onclick = fn;
      return btn;
    };
    if (state.result) {
      acts.appendChild(mkBtn('cal-hear-mel', 'Hear melodic', () => auditionCalliper('melodic')));
      acts.appendChild(mkBtn('cal-hear-harm', 'Hear harmonic', () => auditionCalliper('harmonic')));
      acts.appendChild(mkBtn('cal-swap', 'Swap A↔B', () => {
        const prevA = state.anchor;
        state.anchor = state.target;
        state.target = prevA;
        state.result = measureInterval(state.anchor, state.target, state.anchor.opens);
        renderMeasurement();
        auditionCalliper('melodic');
      }));
    }
    acts.appendChild(mkBtn('cal-close', isModeActive() ? 'Done' : 'Clear', () => {
      if (isModeActive()) setModeActive(false);
      else clearMeasurement();
    }));
    card.appendChild(acts);

    board.insertAdjacentElement('afterend', card);
  }

  function setPair(ptA, ptB, audition = true) {
    if (!ptA || !ptB) return null;
    state.anchor = ptA;
    state.target = ptB;
    state.result = measureInterval(ptA, ptB, ptA.opens);
    renderMeasurement();
    if (audition) auditionCalliper('melodic');
    return state.result;
  }

  function cellFromPoint(x, y) {
    const e = document.elementFromPoint(x, y);
    return e && e.closest ? e.closest('.udf-scroller [data-s][data-f]') : null;
  }

  function bindEvents() {
    if (typeof document === 'undefined' || document.__ivCalliperBound) return;
    document.__ivCalliperBound = true;

    document.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0 || !ev.isPrimary) return;
      const scroller = ev.target && ev.target.closest && ev.target.closest('.iv-place-fretboard .udf-scroller');
      if (!scroller) return;
      const cell = ev.target.closest('[data-s][data-f]');
      if (!cell) return;
      const pt = resolvePoint(cell, scroller);
      if (!pt) return;

      const modDrag = !!(ev.altKey || ev.shiftKey);
      const active = isModeActive();

      if (modDrag || active) {
        // Intercept cleanly so gesture.js does not pan/slide while measuring
        ev.stopPropagation();
        state.drag = { mode: modDrag ? 'drag' : 'tap-or-drag', start: pt, scroller, x: ev.clientX, y: ev.clientY, id: ev.pointerId, moved: false };
        if (modDrag || !state.anchor || (state.anchor && state.target)) {
          state.anchor = pt;
          state.target = null;
          state.result = null;
          renderMeasurement();
        } else if (active && state.anchor && !state.target) {
          setPair(state.anchor, pt, true);
          state.drag.completedTap = true;
        }
        return;
      }

      // Passive >=220ms stationary touch hold -> cross-string & cross-fret calliper drag (never interferes with <140ms pan/strum or 1D slide/bend)
      if (ev.pointerType === 'touch') {
        const d = { mode: 'touch-hold', start: pt, scroller, x: ev.clientX, y: ev.clientY, id: ev.pointerId, armed: false, active: false, timer: 0 };
        d.timer = setTimeout(() => {
          if (state.drag === d && !d.cancelled) d.armed = true;
        }, HOLD_MS);
        state.drag = d;
      }
    }, { capture: true });

    window.addEventListener('pointermove', (ev) => {
      const d = state.drag;
      if (!d || d.id !== ev.pointerId) return;
      const dist = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
      if (d.mode === 'touch-hold') {
        if (!d.armed && dist > MOVE_SLOP) {
          clearTimeout(d.timer);
          d.cancelled = true;
          state.drag = null;
          return;
        }
        if (d.armed) {
          const cell = cellFromPoint(ev.clientX, ev.clientY);
          const pt = cell ? resolvePoint(cell, d.scroller) : null;
          // A held one-axis move belongs to the slide or bend. Explicit
          // Calliper mode and modifier drag can measure along either axis.
          if (pt && (d.active || (pt.s !== d.start.s && pt.f !== d.start.f))) {
            d.active = true;
            setPair(d.start, pt, false);
          }
        }
        return;
      }
      if (dist > MOVE_SLOP) {
        d.moved = true;
        const cell = cellFromPoint(ev.clientX, ev.clientY);
        const pt = cell ? resolvePoint(cell, d.scroller) : null;
        if (pt && (pt.s !== d.start.s || pt.f !== d.start.f)) {
          setPair(d.start, pt, false);
        }
      }
    }, { capture: true, passive: true });

    const endDrag = (ev) => {
      const d = state.drag;
      if (!d || (ev && ev.pointerId != null && d.id !== ev.pointerId)) return;
      clearTimeout(d.timer);
      if (d.mode === 'drag' || d.moved || d.active) {
        if (ev.type === 'pointercancel') {
          clearMeasurement();
          if (isModeActive()) renderMeasurement();
        } else if (state.result) auditionCalliper('melodic');
      }
      state.drag = null;
    };
    window.addEventListener('pointerup', endDrag, { capture: true, passive: true });
    window.addEventListener('pointercancel', endDrag, { capture: true, passive: true });

    // Accessible keyboard Enter on focused fret marker when Calliper mode is active, plus Escape to clear
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && (state.anchor || isModeActive())) {
        if (state.anchor) {
          clearMeasurement();
          if (isModeActive()) renderMeasurement();
        } else {
          setModeActive(false);
        }
        return;
      }
      if (ev.key === 'Enter' && isModeActive()) {
        const scroller = ev.target.closest?.('.iv-place-fretboard .udf-scroller');
        const cell = scroller && (ev.target.closest('[data-s][data-f]') || cursorCell(scroller));
        if (!cell) return;
        const pt = resolvePoint(cell, scroller);
        if (!pt) return;
        ev.preventDefault();
        ev.stopPropagation();
        if (!state.anchor || (state.anchor && state.target)) {
          state.anchor = pt; state.target = null; state.result = null; renderMeasurement();
        } else {
          setPair(state.anchor, pt, true);
        }
        const live = pt.board?.querySelector('.udf-sr');
        if (live) live.textContent = state.result ? state.result.name + ', ' + noteNameFor(state.anchor.midi) + ' to ' + noteNameFor(pt.midi) : 'Anchor ' + noteNameFor(pt.midi) + '. Choose a second note.';
      }
    }, { capture: true });

    window.addEventListener('iv:fb-state', () => {
      if (isModeActive()) renderMeasurement();
      else if (!state.anchor) clearMeasurement();
    });
    window.addEventListener('hashchange', () => {
      if (typeof location !== 'undefined' && !/^#\/fretboard\b/.test(location.hash || '')) clearMeasurement();
    });
  }

  const api = {
    HOLD_MS,
    measureInterval,
    isActive: isModeActive,
    setActive: setModeActive,
    toggle: () => setModeActive(!isModeActive()),
    clear: clearMeasurement,
    audition: auditionCalliper,
    measureCells(s1, f1, s2, f2) {
      let scroller = null, aS = s1, aF = f1, bS = s2, bF = f2;
      if (s1 && typeof s1 === 'object') {
        if (s1.querySelector) {
          scroller = s1;
          aS = f1 && f1.s; aF = f1 && f1.f;
          bS = s2 && s2.s; bF = s2 && s2.f;
        } else {
          aS = s1.s; aF = s1.f;
          bS = f1 && f1.s; bF = f1 && f1.f;
        }
      }
      if (!scroller) scroller = typeof document !== 'undefined' && document.querySelector('.iv-place-fretboard .udf-scroller, .udf-scroller');
      if (!scroller) return null;
      let c1 = scroller.querySelector(`[data-s="${aS}"][data-f="${aF}"]`);
      let c2 = scroller.querySelector(`[data-s="${bS}"][data-f="${bF}"]`);
      if (!c1 || !c2) {
        const all = [...scroller.querySelectorAll('.udf-n, .udf-note, [data-s][data-f]')];
        if (!c1) c1 = all.find((n) => (n.__n && n.__n.s === aS && n.__n.f === aF)) || all[0] || null;
        if (!c2) c2 = all.find((n) => (n.__n && n.__n.s === bS && n.__n.f === bF)) || all[Math.min(4, all.length - 1)] || null;
      }
      const p1 = c1 ? resolvePoint(c1, scroller) : null;
      const p2 = c2 ? resolvePoint(c2, scroller) : null;
      return (p1 && p2) ? setPair(p1, p2, false) : null;
    },
    getState: () => ({ active: isModeActive(), anchor: state.anchor, target: state.target, result: state.result }),
  };

  if (typeof window !== 'undefined') {
    window.IVFbCalliper = api;
    bindEvents();
    if (isModeActive()) renderMeasurement();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
