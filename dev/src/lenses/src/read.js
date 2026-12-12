// ===================================================================== reading figures: {t:"lens"} blocks
// A lens inside an article or a lesson. Reading pages stay silent and still: nothing sounds or moves
// until the reader touches it, and the neck is only built when the figure scrolls near the screen.
//   { t:"lens", demo:"D01" }                                         a stepped demonstration
//   { t:"lens", lens:"seam", opts:{}, setup:{tonic,scale,tuning,fg}, scope, anchor:[s,f],
//     title, lead, predict:{q,a}, practise:"E04", alt }                  one lens, ready to poke
const LENS_PX_MAP = {
  E01: ['find-note', 1, 'Note Finder'],
  E02: ['find-note', 4, 'Note Finder · Same pitch'],
  E03: ['find-note', 5, 'Note Finder · Octaves'],
  E04: ['find-note', 5, 'Note Finder · Octaves'],
  E05: ['shapes', 3, 'Scale Shapes · Play it from memory'],
  E06: ['shapes', 4, 'Scale Shapes · Find the doorway'],
  E07: ['shapes', 5, 'Scale Shapes · Cross and return'],
  E08: ['shapes', 1, 'Scale Shapes · Play along'],
  E09: ['build', 2, 'Formula Builder · One string'],
  E10: ['play-back', 2, 'Echo & Play Back'],
  E11: ['build', 1, 'Formula Builder · Spell a triad', 'target=triad'],
  E12: ['caged', 4, 'Shape Connections · Grow into the scale'],
  E13: ['land', 4, 'Target the Chord · What stays'],
  E14: ['land', 1, 'Target the Chord'],
  E15: ['hear-degree', 1, 'Tonal Gravity'],
  E16: ['find-note', 4, 'Note Finder · Same pitch'],
};
function openHref(b, d) {
  const su = (d ? d.setup : b.setup) || {};
  const q = new URLSearchParams();
  if (d) q.set('demo', d.id);
  else if (b.lens) q.set('lens', b.lens);
  if (b.lens === 'none' || (!d && !b.lens)) q.set('lens', 'none');
  if (b.opts && Object.keys(b.opts).length) q.set('opts', JSON.stringify(b.opts));
  if (su.tonic) q.set('key', su.tonic);
  if (su.scale) q.set('scale', su.scale);
  if (su.fg && su.fg.from != null) q.set('at', String(su.fg.from));
  if (b.scope) q.set('scope', b.scope);
  if (b.anchor) { q.set('s', String(b.anchor[0])); q.set('f', String(b.anchor[1])); }
  q.set('from', 'library');
  return window.ivFbLensUrl ? window.ivFbLensUrl(Object.fromEntries(q)) : `#/fretboard/lenses?${q.toString()}`;
}
function whenNear(el, fn) {
  if (!('IntersectionObserver' in window)) return fn();
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '320px 0px' });
  io.observe(el);
}
function block(b, api, reading) {
  if (b.lens === 'atlas') return atlasBlock(b, api, reading); // iv-atlas v1: Shapes figure
  const d = b.demo ? C.demo(b.demo) : null;
  if (b.demo && !d) return l('p', { class: 'iv-missing' }, b.caption || b.alt || 'This demonstration is not in this build.');
  const L = b.lens && b.lens !== 'none' ? LN.byId[b.lens] : null;
  if (!d && !L && b.lens !== 'none') return l('p', { class: 'iv-missing' }, b.caption || b.alt || 'This lens is not in this build.');
  const anchor = b.anchor ? { s: b.anchor[0], f: b.anchor[1] } : null;
  const S = stage(api, { setup: d ? d.setup : b.setup || null, st: { lens: L ? { id: L.id, opts: b.opts || {} } : null, scope: b.scope || 'fingering', anchor, fg: (b.setup && b.setup.fg) || (d && d.setup.fg) || null, labels: b.labels || null }, cls: 'is-fig', frets: b.frets || null });
  const D = d ? { i: 0, answered: null } : null;
  const fig = l('figure', { class: `iv-fig iv-ln-fig${d ? ' is-demo' : ''}`, 'data-lens': d ? d.id : L ? L.id : b.scope || 'fingering' });
  const panel = l('div', { class: 'iv-ln-fig-panel' });
  const exId = b.practise === false ? null : b.practise || (d ? d.follow : L && L.exercises && L.exercises[0]);
  const ex = exId && EX.byId[exId];
  // predict, then light: with a question, the lens waits until the reader has guessed
  const P = { asked: !!(b.predict && L), shown: !(b.predict && L) };
  let built = false;
  function render({ refit = false } = {}) {
    if (d) applyDemoStep(S, d, D.i);
    if (!P.shown) S.set({ lens: null });
    else if (L) S.set({ lens: { id: L.id, opts: (S.st.lens && S.st.lens.id === L.id && S.st.lens.opts) || b.opts || {} } });
    const res = S.compute();
    if (!P.shown && anchor) {
      // only the note in question, marked; the answer stays dark
      const n = res.scene.notes.find((x) => x.s === anchor.s && x.f === anchor.f);
      if (n) Object.assign(n, { ring: 'anchor', emph: true }); else res.scene.notes.push({ s: anchor.s, f: anchor.f, kind: 'note', ring: 'anchor', emph: true, label: '' });
      res.scene.notes.forEach((x) => { if (x !== n && !(x.s === anchor.s && x.f === anchor.f)) x.dim = true; });
    }
    if (d) be(panel, demoPanel(api, S, d, D, { embedded: true, rerender: (o) => render(o) }));
    else {
      const hearRow = P.shown ? (res.hear || []).slice(0, 2).map((x, i) => W({ k: `lf-hear-${x.id}`, label: x.label, icon: i === 0 ? 'play' : null, kind: i ? 'is-quiet is-small' : 'is-small', onClick: () => S.hear(x, { label: x.label }) })) : [];
      be(panel,
        P.shown ? l('p', { class: 'iv-ln-caption', 'aria-live': 'polite' }, plain(res.caption)) : null,
        P.shown ? legendRow(res.legend) : null,
        L && L.controls && P.shown ? l('div', { class: 'iv-row iv-ln-controls' }, lensControls(S.m, L, S.st.lens.opts || {}, (p) => { S.set({ lens: { id: L.id, opts: Object.assign({}, S.st.lens.opts, p) } }); render(); })) : null,
        hearRow.length ? l('div', { class: 'iv-row' }, hearRow) : null);
    }
    if (built) S.draw({ refit });
  }
  S.changed = () => render();
  const predict = P.asked ? l('div', { class: 'iv-ln-fig-predict' },
    l('p', null, l('b', { class: 'iv-kicker' }, 'Predict first'), l('span', { html: b.predict.q })),
    (() => {
      const det = l('details', null, l('summary', { 'data-k': 'lf-reveal' }, b.predict.cta || 'I’ve guessed. Show me.'), l('div', { class: 'iv-ln-reveal', html: b.predict.a }));
      det.addEventListener('toggle', () => {
        if (!det.open || P.shown) return;
        P.shown = true; haptic('snap'); render();
        const first = S.res && (S.res.hear || [])[0];
        if (first) S.hear(first, { label: first.label });
      });
      return det;
    })()) : null;
  fig.append(...[
    l('figcaption', { class: 'iv-fig-head' },
      l('div', { class: 'iv-fig-title' },
        l('span', { class: 'iv-kicker' }, d ? 'Demonstration' : L ? `Fretboard · ${L.title}` : 'Fretboard · hand position'),
        l('strong', null, b.title || (d ? d.title : L ? L.short : 'Your hand position')))),
    b.lead || (d && d.question) ? l('p', { class: 'iv-ln-fig-lead', html: b.lead || d.question }) : null,
    predict,
    S.nk.host,
    panel,
    l('div', { class: 'iv-row iv-ln-fig-foot' },
      l('a', { class: 'iv-textlink', href: openHref(b, d), 'data-k': 'lf-open', onclick: () => stop(api) }, d || !L ? 'Open it on the Fretboard' : `Open ${L.title} on the Fretboard`),
      ex ? (() => {
        const mp = LENS_PX_MAP[exId];
        const pxHref = mp
          ? `#/practice/${mp[0]}?level=${mp[1]}${mp[3] ? '&' + mp[3] : ''}&from=${encodeURIComponent('library/' + (reading ? reading.id : ''))}`
          : `#/practice/lens.${exId}?fresh=1&from=${encodeURIComponent('library/' + (reading ? reading.id : ''))}`;
        const pxTitle = mp ? mp[2] : ex.title;
        return l('a', { class: 'iv-textlink', href: pxHref, 'data-k': 'lf-practise', title: ex.objective }, `Practice: ${pxTitle}`);
      })() : null),
    b.caption || b.alt ? l('p', { class: 'iv-ln-alt' }, b.caption || b.alt) : null].filter(Boolean));
  render();
  whenNear(fig, () => { built = true; S.draw({ refit: true }); });
  return fig;
}

