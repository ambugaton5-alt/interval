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

    // Detect whether the string span crosses a 4-semitone major-3rd tuning pair (G-B warp) vs 5-semitone fourths
    let bWarp = false;
    let reentrantCross = false;
    if (Array.isArray(openMidis) && typeof a.s === 'number' && typeof b.s === 'number' && a.s !== b.s) {
      const lo = Math.min(a.s, b.s), hi = Math.max(a.s, b.s);
      const asc = openMidis[openMidis.length - 1] >= openMidis[0];
      for (let s = lo; s < hi; s++) {
        if (openMidis[s] == null || openMidis[s + 1] == null) continue;
        const gap = asc ? (openMidis[s + 1] - openMidis[s]) : (openMidis[s] - openMidis[s + 1]);
        if (gap === 4) bWarp = true;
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
    else renderOverlay();
  }

  function openMidisForScroller(scroller) {
    try {
      if (window.__fwTouch && typeof window.__fwTouch.openStrings === 'function' && scroller) {
        const arr = window.__fwTouch.openStrings(scroller);
        if (Array.isArray(arr) && arr.length) return arr;
      }
      const inst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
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
      document.querySelectorAll('.fb-calliper-layer, .fb-calliper-overlay, .iv-fb-calliper-card').forEach((n) => n.remove());
    }
  }

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('iv-fb-calliper-css')) return;
    const st = document.createElement('style');
    st.id = 'iv-fb-calliper-css';
    st.textContent = `@layer theme.chrome {
.fb-calliper-overlay{position:absolute;pointer-events:none;z-index:6;overflow:visible}
.fb-calliper-arc{fill:none;stroke:var(--iv-ink);stroke-width:1.9;stroke-linecap:round}
.fb-calliper-chord{fill:none;stroke:var(--iv-b);stroke-width:1.35;stroke-dasharray:4 3;opacity:.75}
.fb-calliper-pin-a{fill:none;stroke:var(--iv-accent);stroke-width:2.5}
.fb-calliper-pin-b{fill:none;stroke:var(--iv-b);stroke-width:2.5}
.fb-calliper-pill{fill:var(--iv-surface,var(--c-surface));stroke:var(--iv-ink);stroke-width:1.3}
.fb-calliper-txt{font:700 12px/1 var(--fw-mono,var(--iv-sans));fill:var(--iv-ink);text-anchor:middle;dominant-baseline:central}
.iv-fb-calliper-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin:8px 0 4px;padding:8px 12px;border-radius:var(--iv-radius,12px);border:1px solid var(--iv-line);border-left:3px solid var(--iv-accent);background:var(--iv-surface);color:var(--iv-ink);font-family:var(--iv-sans);font-size:var(--iv-t-s,.875rem)}
.iv-fb-calliper-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.iv-fb-calliper-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--iv-ink);color:var(--iv-paper);font:700 12.5px/1.3 var(--fw-mono,var(--iv-sans))}
.iv-fb-calliper-warp{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;border:1px solid var(--iv-b);color:var(--iv-b);font:600 12px/1.25 var(--fw-mono,var(--iv-sans))}
.iv-fb-calliper-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px}

}`;
    document.head.appendChild(st);
  }

  function renderOverlay() {
    if (typeof document === 'undefined') return;
    injectCss();
    document.querySelectorAll('.fb-calliper-layer, .fb-calliper-overlay, .iv-fb-calliper-card').forEach((n) => n.remove());
    const a = state.anchor, b = state.target;
    if (!a && !isModeActive()) return;

    const board = (a && a.board && a.board.isConnected ? a.board : document.querySelector('.iv-place-fretboard .udf-board')) || null;
    const svg = (a && a.svg && a.svg.isConnected ? a.svg : (board && board.querySelector('svg.udf-neck'))) || null;

    if (svg && a && !Number.isNaN(a.cx) && !Number.isNaN(a.cy)) {
      const host = svg.parentElement;
      const overlay = elSvg('svg', {
        class: 'fb-calliper-overlay',
        'aria-hidden': 'true',
        viewBox: svg.getAttribute('viewBox') || '',
        preserveAspectRatio: svg.getAttribute('preserveAspectRatio') || 'xMidYMid meet',
      });
      const layer = elSvg('g', { class: 'fb-calliper-layer', 'aria-hidden': 'true' });
      layer.appendChild(elSvg('circle', { class: 'fb-calliper-pin-a', cx: a.cx.toFixed(1), cy: a.cy.toFixed(1), r: '15.5' }));
      if (b && !Number.isNaN(b.cx) && !Number.isNaN(b.cy) && state.result) {
        const r = state.result;
        const dx = b.cx - a.cx, dy = b.cy - a.cy;
        const dist = Math.hypot(dx, dy);
        const mx = (a.cx + b.cx) * 0.5;
        const lift = Math.min(44, Math.max(18, dist * 0.24));
        const my = Math.min(a.cy, b.cy) - lift;
        layer.appendChild(elSvg('line', { class: 'fb-calliper-chord', x1: a.cx.toFixed(1), y1: a.cy.toFixed(1), x2: b.cx.toFixed(1), y2: b.cy.toFixed(1) }));
        layer.appendChild(elSvg('path', { class: 'fb-calliper-arc', d: `M${a.cx.toFixed(1)} ${a.cy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.cx.toFixed(1)} ${b.cy.toFixed(1)}` }));
        layer.appendChild(elSvg('circle', { class: 'fb-calliper-pin-b', cx: b.cx.toFixed(1), cy: b.cy.toFixed(1), r: '15.5' }));
        const label = `${r.short}${r.bWarp ? ' · B-warp' : ''}`;
        const pw = Math.max(38, label.length * 7.6 + 14);
        const py = Math.max(14, my + lift * 0.36);
        layer.appendChild(elSvg('rect', { class: 'fb-calliper-pill', x: (mx - pw * 0.5).toFixed(1), y: (py - 11).toFixed(1), width: pw.toFixed(1), height: '22', rx: '11' }));
        layer.appendChild(elSvg('text', { class: 'fb-calliper-txt', x: mx.toFixed(1), y: py.toFixed(1) }, label));
      }
      overlay.appendChild(layer);
      if (host) {
        const sr = svg.getBoundingClientRect(), hr = host.getBoundingClientRect();
        overlay.style.left = (sr.left - hr.left + host.scrollLeft - host.clientLeft) + 'px';
        overlay.style.top = (sr.top - hr.top + host.scrollTop - host.clientTop) + 'px';
        overlay.style.width = sr.width + 'px';
        overlay.style.height = sr.height + 'px';
        host.appendChild(overlay);
      } else {
        svg.appendChild(layer);
      }
    }

    if (!board) return;
    const card = document.createElement('div');
    card.className = 'iv-fb-calliper-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'Interval Calliper');
    card.dataset.k = 'fb-calliper-card';

    const meta = document.createElement('div');
    meta.className = 'iv-fb-calliper-meta';

    if (!a) {
      meta.innerHTML = '<strong>Interval Calliper</strong><span>Tap a first note, then a second note (or Alt/Shift+drag across any two frets).</span>';
    } else if (!b || !state.result) {
      meta.innerHTML = `<strong>Interval Calliper</strong><span>Anchor: <b>${noteNameFor(a.midi)}</b> (${a.f === 0 ? 'open' : 'fret ' + a.f}) — now tap or drag to a second note.</span>`;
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
        renderOverlay();
        auditionCalliper('melodic');
      }));
    }
    acts.appendChild(mkBtn('cal-close', isModeActive() ? 'Exit Calliper' : 'Clear', () => {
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
    renderOverlay();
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
          renderOverlay();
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
          if (pt && pt.s !== d.start.s && pt.f !== d.start.f) {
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
      if ((d.mode === 'drag' || d.moved || d.active) && state.result) {
        auditionCalliper('melodic');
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
          if (isModeActive()) renderOverlay();
        } else {
          setModeActive(false);
        }
        return;
      }
      if (ev.key === 'Enter' && isModeActive()) {
        const cell = ev.target && ev.target.closest && ev.target.closest('.iv-place-fretboard .udf-scroller [data-s][data-f]');
        if (!cell) return;
        const scroller = cell.closest('.udf-scroller');
        const pt = resolvePoint(cell, scroller);
        if (!pt) return;
        ev.preventDefault();
        ev.stopPropagation();
        if (!state.anchor || (state.anchor && state.target)) {
          state.anchor = pt; state.target = null; state.result = null; renderOverlay();
        } else {
          setPair(state.anchor, pt, true);
        }
      }
    }, { capture: true });

    window.addEventListener('iv:fb-state', () => {
      if (isModeActive()) renderOverlay();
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
    if (isModeActive()) renderOverlay();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
