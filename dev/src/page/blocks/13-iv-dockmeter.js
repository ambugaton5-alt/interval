/* Interval · the beat meter. One segment per beat, grouped the way the bar is counted (7/8 as 2+2+3), beat 1
 * tallest and each group's first beat a step taller. A segment takes the amber of "sounding now" the instant its
 * beat is reported, and the beats already played stay half-lit until the bar line, so how full the bar is says
 * where you are. Nothing moves between beats. The tempo sits underneath; the meter opens the tempo control.
 * window.IVBeat.groups(n, d) is shared with the Practice screens so every beat indicator counts the same way. */
(() => {
  'use strict';
  const CSS = `
.ivd { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; min-height: 44px; padding: 4px 8px; margin: 0 -2px;
  border: 0; border-radius: 10px; background: none; color: inherit; cursor: pointer; flex: none; -webkit-tap-highlight-color: transparent; }
.ivd:hover { background: var(--iv-sunken); }
.ivd:focus-visible { outline: 2px solid var(--iv-focus); outline-offset: 1px; }
.ivb { display: flex; align-items: flex-end; gap: 3px; }
.ivb-g { display: flex; align-items: flex-end; gap: 3px; }
.ivb-g + .ivb-g { margin-left: 4px; }
.ivb-s { display: block; width: 11px; height: 7px; border-radius: 2px; background: var(--iv-sunken); box-shadow: inset 0 0 0 1px var(--iv-line);
  transition: background-color 220ms ease-out, box-shadow 220ms ease-out; }
.ivb-s.is-gs { height: 10px; }
.ivb-s.is-one { height: 13px; box-shadow: inset 0 0 0 1px var(--iv-ink-3); }
/* one light v1: a beat meter counts, so it is ink: the beat you are on is solid ink, the ones behind it a tint */
.ivb-s.is-past { background: color-mix(in srgb, var(--c-ink, var(--iv-ink)) 28%, var(--iv-sunken)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c-ink, var(--iv-ink)) 30%, transparent); }
.ivb-s.is-now { background: var(--c-ink, var(--iv-ink)); box-shadow: inset 0 0 0 1px var(--c-ink, var(--iv-ink)); transition: none; }
/* a count-in fills the same beats in the tint: nothing is played yet */
.ivb.is-count .ivb-s.is-now { background: color-mix(in srgb, var(--c-ink, var(--iv-ink)) 28%, var(--iv-sunken)); }
.ivb.is-many .ivb-s { width: 8px; }
.iv[data-theme=dark] .ivb-s:not(.is-past):not(.is-now) { background: var(--iv-raised); }
.ivd-bpm { font-family: var(--fw-num, var(--fw-mono, ui-monospace, monospace)); font-size: 10px; line-height: 1; letter-spacing: .02em; color: var(--iv-ink-3); white-space: nowrap; font-variant-numeric: tabular-nums; }
.ivd-bpm b { font-weight: 600; color: var(--iv-ink-2); }
`;
  const add = () => { if (document.getElementById('ivd-style')) return; const s = document.createElement('style'); s.id = 'ivd-style'; s.textContent = '@layer components {' + CSS + '}'; document.head.appendChild(s); };
  if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);

  /** How a bar of n beats is counted. d = 8 meters count in eighths, grouped in twos and threes. */
  function groups(n, d) {
    n = Math.max(1, Math.min(16, n | 0 || 4));
    const E = { 3: [3], 5: [3, 2], 6: [3, 3], 7: [2, 2, 3], 8: [3, 3, 2], 9: [3, 3, 3], 10: [3, 3, 2, 2], 11: [3, 3, 3, 2], 12: [3, 3, 3, 3] };
    const Q = { 5: [3, 2], 6: [3, 3], 7: [4, 3], 9: [3, 3, 3], 10: [3, 3, 4] };
    if (d === 8 && E[n]) return E[n];
    if (d !== 8 && Q[n]) return Q[n];
    if (n > 8 && n % 4 === 0) return Array(n / 4).fill(4);
    if (n > 6 && n % 3 === 0) return Array(n / 3).fill(3);
    return [n];
  }
  /** The meter the context is set to, for a bar of n beats (when they agree). */
  function ctxGroups(n) {
    let m = null;
    try { m = (JSON.parse(IntervalStore.get('interval.context.v1') || '{}') || {}).meter; } catch (e) {}
    return groups(n, m && m.n === n ? m.d : 4);
  }
  /** A segmented bar; returns { el, set(beat) }. Shared by the dock and the Practice screens. */
  function bar(g, cls = '') {
    const el = document.createElement('span');
    const n = g.reduce((a, b) => a + b, 0);
    el.className = `ivb${n > 9 ? ' is-many' : ''}${cls ? ' ' + cls : ''}`;
    el.setAttribute('aria-hidden', 'true');
    const segs = [];
    g.forEach((len) => {
      const grp = document.createElement('span'); grp.className = 'ivb-g';
      for (let k = 0; k < len; k++) {
        const s = document.createElement('span');
        s.className = 'ivb-s' + (segs.length === 0 ? ' is-one' : k === 0 ? ' is-gs' : '');
        grp.appendChild(s); segs.push(s);
      }
      el.appendChild(grp);
    });
    let last = -2;
    return {
      el, segs, n,
      set(beat) {
        if (beat === last) return;
        last = beat;
        segs.forEach((s, i) => { s.classList.toggle('is-now', i === beat); s.classList.toggle('is-past', beat >= 0 && i < beat); });
      },
    };
  }
  function mount(beats, onTempo, grp) {
    const g = grp && grp.length ? grp : ctxGroups(beats);
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'ivd'; el.dataset.k = 'dock-meter'; el.title = onTempo ? 'Change tempo' : 'The beat';
    el.addEventListener('click', () => onTempo && onTempo());
    if (!onTempo) el.setAttribute('aria-disabled', 'true');
    const b = bar(g);
    const bpm = document.createElement('span'); bpm.className = 'ivd-bpm'; bpm.innerHTML = '<b></b> bpm';
    el.append(b.el, bpm);
    return { el, bar: b, bpm: bpm.querySelector('b'), tempo: 0, canSet: !!onTempo };
  }
  function update(m, g) {
    if (!m || !g) return;
    const tempo = Math.round(g.tempo || 0);
    if (tempo && tempo !== m.tempo) { m.tempo = tempo; m.bpm.textContent = tempo; m.el.setAttribute('aria-label', m.canSet ? `${tempo} beats per minute. Change tempo` : `${tempo} beats per minute`); }
    m.bar.set(Number.isInteger(g.beat) && g.beat >= 0 && g.beat < m.bar.n ? g.beat : -1);
  }
  window.IVBeat = { groups, ctxGroups, bar };
  window.IVDockMeter = { mount, update };
})();
