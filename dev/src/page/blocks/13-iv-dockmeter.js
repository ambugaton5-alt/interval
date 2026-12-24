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
.ivb.is-many .ivb-s { width: 8px; }
.iv[data-theme=dark] .ivb-s:not(.is-past):not(.is-now) { background: var(--iv-raised); }
.ivd-bpm { font-family: var(--fw-num, var(--fw-mono, ui-monospace, monospace)); font-size: 10px; line-height: 1; letter-spacing: .02em; color: var(--iv-ink-3); white-space: nowrap; font-variant-numeric: tabular-nums; }
.ivd-bpm b { font-weight: 600; color: var(--iv-ink-2); }
/* Jam counts at a fixed point in the transport, with a compact echo on the
   current chord. The host flex gap may shrink all the way to zero. */
.ivj-count-space{display:flex;align-items:center;justify-content:center;container-type:inline-size;min-width:0}
.ivj-count{
  --count-ink:var(--c-ink,var(--iv-ink));--count-face:var(--iv-surface);
  display:flex;align-items:center;justify-content:center;gap:13px;max-width:100%;
  color:var(--count-ink);font-size:14px;line-height:1;font-weight:580;
  font-variant-numeric:tabular-nums;pointer-events:none;white-space:nowrap;
}
.ivj-count-label{min-width:4.2em;text-align:center}
.ivj-count-units,.ivj-count-group{display:flex;align-items:center;gap:3px;min-width:0}
.ivj-count-units{gap:8px}
.ivj-count-cell{
  width:clamp(21px,12cqi,32px);height:32px;border-radius:8px;display:grid;place-items:center;
  font-size:16px;color:var(--iv-ink-3);font-weight:520;position:relative;
}
.ivj-count-cell:first-child{font-weight:710;color:var(--count-ink)}
.ivj-count-cell:first-child:after{content:"";position:absolute;bottom:3px;width:10px;height:2px;background:currentColor;border-radius:2px}
.ivj-count-cell.is-past{background:color-mix(in srgb,var(--count-ink) 8%,transparent);color:var(--count-ink)}
.ivj-count-cell.is-now{background:var(--count-ink);color:var(--count-face);font-weight:720}
.ivj-count-read{display:none}
.ivj-count.is-long .ivj-count-cell{width:18px;font-size:14px}
@container(max-width:245px){
  .ivj-count{gap:6px;font-size:13px}
  .ivj-count-cell{width:22px}
  .ivj-count.is-long .ivj-count-cell{width:16px}
}
@container(max-width:210px){
  .ivj-count.is-long .ivj-count-units{display:none}
  .ivj-count.is-long .ivj-count-read{display:flex}
}
@container(max-width:184px){
  .ivj-count:not(.is-long) .ivj-count-label{display:none}
  .ivj-count-cell{width:22px;height:29px;font-size:15px}
}
@container(max-width:136px){
  .ivj-count-units{display:none}
  .ivj-count-read{display:flex}
}
@container(max-width:120px){.ivj-count-label{display:none}}
@container(max-width:64px){.ivj-count{display:none}}
.ivj-count-read{align-items:center;gap:4px;font-size:14px}
.ivj-count-read b{min-width:29px;text-align:center;background:var(--count-ink);color:var(--count-face);border-radius:8px;padding:7px 4px;font-size:16px}
/* Keep the current beat separate from the harmonic function line. */
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar{align-items:center;gap:3px;max-width:100%;height:13px;margin-bottom:3px}
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar .ivb-g{display:contents}
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar .ivb-s{
  display:block;flex:1 1 0;min-width:2px;max-width:19px;height:5px;border:0;border-radius:3px;
  color:transparent;position:relative;box-shadow:none;transition:none;
  background:color-mix(in srgb,var(--iv-ink) 16%,transparent)
}
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar .ivb-s.is-past{background:color-mix(in srgb,var(--iv-ink) 45%,transparent)}
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar .ivb-s.is-now{height:9px;background:var(--iv-ink)}
.iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar .ivb-s.is-one{border-radius:2px}
@media(max-width:640px){
  .iv .iv-jam.ivj2 .iv-jam-rail .ivj-beat .ivb.ivj-beatbar{margin-bottom:0}
  .iv .iv-jam.ivj2 .ivj-index .ivj-beat .ivb.ivj-beatbar:not(.is-long){width:100%;gap:1px}
  .iv .iv-jam.ivj2 .ivj-index .ivj-beat .ivb.ivj-beatbar:not(.is-long) .ivb-s{
    display:grid;place-items:center;font-size:10px;font-weight:600;line-height:1;max-width:16px;
    color:var(--iv-ink-3);background:none;border-radius:4px;height:15px;
  }
  .iv .iv-jam.ivj2 .ivj-index .ivj-beat .ivb.ivj-beatbar:not(.is-long) .ivb-s.is-now{color:var(--iv-surface);background:var(--iv-ink)}
  .iv .iv-jam.ivj2 .ivj-index .ivj-beat .ivb.ivj-beatbar:not(.is-long) .ivb-s:before{content:attr(data-count)}
}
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
    const jam = cls === 'ivj-beatbar';
    if (jam && n > 5) el.classList.add('is-long');
    g.forEach((len) => {
      const grp = document.createElement('span'); grp.className = 'ivb-g';
      for (let k = 0; k < len; k++) {
        const s = document.createElement('span');
        s.className = 'ivb-s' + (segs.length === 0 ? ' is-one' : k === 0 ? ' is-gs' : '');
        if (jam) s.setAttribute('data-count', segs.length + 1);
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
  // A stable transport location. No clock, animation loop, or app state of its own.
  function counter() {
    const span = name => {
      const node = document.createElement('span');
      node.className = 'ivj-count-' + name;
      return node;
    };
    const el = span('space'), face = span('face'), label = span('label');
    face.className = 'ivj-count';
    const units = span('units'), read = span('read'), digit = document.createElement('b'), total = span('total');
    el.setAttribute('role', 'img');
    read.append(digit, total);
    face.append(label, units, read);
    el.append(face);
    let last = '', key = '', cells = [];
    function set(bar, beat, n, d = 4, counting = false, grouping) {
      n = Math.max(1, Math.min(16, n | 0));
      const parts = Array.isArray(grouping) && grouping.every(x=>Number.isInteger(x) && x>0) &&
        grouping.reduce((a,b)=>a+b,0)===n ? grouping : groups(n, Number(d));
      const next = n + '/' + d + ':' + parts.join('+');
      if (next !== key) {
        key = next;
        cells = [];
        units.replaceChildren();
        for (const count of parts) {
          const group = span('group');
          units.append(group);
          for (let i=0; i<count; i++) {
            const cell = span('cell');
            cells.push(cell);
            cell.textContent = cells.length;
            group.append(cell);
          }
        }
        face.classList.toggle('is-long', n > 5);
        total.textContent = '/ ' + n;
        last = '';
      }
      const token = (counting ? 'in' : bar) + ':' + beat;
      if (token === last) return;
      last = token;
      label.textContent = counting ? 'Count-in' : 'Bar ' + (Math.max(0, bar | 0) + 1);
      digit.textContent = beat >= 0 ? beat + 1 : '–';
      cells.forEach((node, i) => {
        node.classList.toggle('is-now', i === beat);
        node.classList.toggle('is-past', i < beat);
      });
      el.setAttribute('aria-label', label.textContent + (beat < 0 ? '' : ', beat ' + (beat+1) + ' of ' + n));
    }
    return { el, set };
  }
  window.IVBeat = { groups, ctxGroups, bar, counter };
  window.IVDockMeter = { mount, update };
})();
