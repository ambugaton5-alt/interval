// A lesson as this page prints it: words on the left, and every figure, loop and chord one press from the neck. Nothing in a lesson draws a neck of its own.
// app: { el, type, chip, link(node), small(view), figure(fig, view, block), view(state, from), loop(card, version, from), open(address), pulse(state, on), going(key), book }
import { figure } from './figures.js'; import { card } from './loops.js'; import { ROUTINES } from './routines.js'; import { FAMILIES } from './kit.js';
const clean = h => String(h ?? '').replace(/<(\/?)(script|style|iframe|object|embed)[^>]*>/gi, ''), plain = h => String(h ?? '').replace(/<[^>]+>/g, '');
export function lesson(body, r, data, app) {
  const { el } = app, out = [], linked = new Set(), rich = (tag, h, cls = '') => { const n = el(tag + cls, { html: clean(h) }); app.link(n, r, linked); return n; }, box = (kind, title, ...kids) => el('section.fig', { 'data-kind': kind }, title ? el('h4', {}, title) : null, ...kids), again = new Set(); let n = 0;
  for (const b of body.blocks) { const k = `${r.id}.${n++}`, x = one(b, k); if (x) out.push(...[x].flat().filter(Boolean)); }
  if (body.sources?.length) out.push(el('details.more', {}, el('summary', {}, 'Where this comes from'), el('ul', {}, body.sources.map(s => rich('li', typeof s === 'string' ? s : s.html || [s.author, s.title, s.year].filter(Boolean).join(', '))))));
  return out;
  function one(b, k) {
    switch (b.t) {
      case 'h2': case 'h3': return el('h3', { id: 's-' + (b.id || '') }, b.text); case 'p': return rich('p', b.html); case 'quote': return rich('blockquote', b.html); case 'ul': case 'ol': return el(b.t, {}, b.items.map(i => rich('li', typeof i === 'string' ? i : i.html || i.text)));
      case 'table': return el('div.tablebox', {}, el('table', {}, b.head ? el('thead', {}, el('tr', {}, b.head.map(h => rich('th', h)))) : null, el('tbody', {}, b.rows.map(row => el('tr', {}, row.map(c => rich('td', c)))))));
      case 'check': return el('details.check', {}, el('summary', {}, 'See the answer'), rich('p', b.html)); case 'img': return el('figure.print', {}, el('img', { src: b.src, alt: plain(b.alt || b.title || ''), loading: 'lazy' }), b.caption ? el('figcaption.q.s', {}, plain(b.caption)) : null);
      case 'video': return box('video', plain(b.title), b.lead ? rich('p', b.lead) : null, el('p', {}, el('a', { href: `https://www.youtube.com/watch?v=${b.youtube}`, target: '_blank', rel: 'noreferrer' }, 'Open the recording on YouTube'))); case 'checkpoint': return box('video', plain(b.title), rich('p', b.listen || b.lead || ''), el('p', {}, el('a', { href: `https://www.youtube.com/watch?v=${b.youtube}&t=${b.sec | 0}s`, target: '_blank', rel: 'noreferrer' }, 'Hear it at that moment')));
      case 'figure': case 'lens': return onNeck(b, k); case 'lab': return b.kind === 'neck' ? onNeck(b, k) : b.kind === 'pulse' ? pulse(b, k) : b.kind === 'rule' ? box('view', plain(b.title), b.listen ? el('p', {}, 'Notice', plain(b.listen)) : null, b.explanation ? rich('p', b.explanation) : null, go('See it on the neck', rule(b))) : box('view', plain(b.title), go('See it on the neck', '#/fretboard/shapes?box=all&key=' + (b.tonic || 'G')));
      case 'tool': return tool(b, k);
    } return null;
  }
  function rule(b) { const M = { diatonic: ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'locrian'], harmonicMinor: FAMILIES.find(f => f.id === 'harmonicMinor').modes, melodicMinor: FAMILIES.find(f => f.id === 'melodicMinor').modes }[b.fam]; return b.view === 'relative' ? `#/fretboard/modes?tonic=${b.tonic}&view=relative&mode=${M?.[b.m - 1] || 'major'}` : `#/fretboard/modes?tonic=${b.tonic}&view=parallel&mode=${M?.[b.m - 1] || 'major'}`; }
  function go(name, address) { return el('div.chips', {}, el('button.chip', { on: () => app.open(address.replace('{KEY}', app.key()), r) }, name)); }
  // A figure: a small picture of what it holds, its words, and one button for each of its versions. Pressing one puts it on the neck and plays it.
  function onNeck(b, k) {
    const f = figure(b, data.examples, r); if (f.why) return box('none', plain(b.title || ''), el('p.q', {}, 'This figure is not on the neck yet.')); if (f.state) return box('view', f.title, f.words ? el('p', {}, f.words) : null, el('div.chips', {}, el('button.chip', { 'data-k': 'f' + k, 'data-g': k + ':v', 'aria-pressed': String(app.going(k + ':v')), on: () => app.view(f.state, r, k + ':v') }, 'Show it on the neck'), el('button.chip', { 'data-lens': k + ':v', hidden: true })), el('p.q', { 'data-lens-cue': true, hidden: true }));
    const sets = [...new Set(f.views.map(v => v.set))], many = f.views.length > 1, btn = (v, i) => el('button.chip', { 'data-k': `f${k}.${i}`, 'data-g': k + ':' + i, 'aria-pressed': String(app.going(k + ':' + i)), title: v.words, on: () => app.figure(f, i, r, k) }, many ? v.label || String(i + 1) : 'Show it on the neck');
    return box('neck', f.title, el('div.figrow', {}, el('button.thumb', { title: 'Show it on the neck', on: () => app.figure(f, 0, r, k) }, app.small(f)), el('div', {}, f.words ? el('p', {}, f.words) : null, f.ask ? el('details.check', {}, el('summary', {}, f.ask.q), el('p', {}, f.ask.a)) : null, sets.map(s => [s ? el('p.q.s', {}, s) : null, el('div.chips', {}, f.views.map((v, i) => v.set === s ? btn(v, i) : null))]))));
  }
  function loop(b, k) { const c = card(b, data.catalogue, k); if (c.track) return box('loop', c.title, c.words ? el('p', {}, c.words) : null, el('div.chips', {}, el('button.chip', { on: () => app.song(c.track, r) }, 'Open the song'))); return box('loop', [el('span.q', {}, 'Play along '), c.title], c.words ? el('p', {}, c.words) : null, el('ul.loops', {}, c.versions.map((v, i) => el('li', {}, el('button.play_', { 'data-k': `l${k}.${i}`, 'data-g': v.id, 'aria-pressed': String(app.going(v.id)), on: () => app.loop(v, r) }, app.mark(app.going(v.id)), el('span', {}, c.versions.length > 1 ? el('b', {}, v.name) : null, el('span.q', {}, app.names(v)))), v.words ? el('p.q.s', {}, v.words) : null)))); }
  function tool(b, k) {
    const t = b.tool; if (t === 'play' || t === 'scene') return loop(t === 'scene' ? { ...b, name: b.title || b.name } : b, k);
    if (t === 'chords') { const own = app.gripsOf(b.chords, plain(b.title), r, k); if (own) return box('chords', plain(b.title), b.lead ? rich('p', b.lead) : null, el('div.charts', {}, own)); const l = String(b.chords).split(/[ ,|]+/).map(c => c.split('@')[0]).filter((c, i, a) => a.indexOf(c) === i && app.book.read(c)); if (!l.length || again.has(l.join())) return null; again.add(l.join()); return box('chords', plain(b.title), b.lead ? rich('p', b.lead) : null, el('div.charts', {}, l.map(c => app.chart(c, r)))); }
    if (t === 'changes') { const l = b.set.split(/[,\s]+/).map(s => s.trim().split(/[@:]/)[0]).filter(c => app.book.read(c)); if (l.length < 2) return null; return box('chords', plain(b.title) || `${l.map(c => app.book.read(c)?.name ?? c).join(' to ')}, back and forth`, b.lead ? rich('p', b.lead) : null, el('div.charts', {}, l.map(c => app.chart(c, r))), el('div.chips', {}, el('button.chip', { on: () => app.changes(l, r, +b.tempo || null) }, l.length > 2 ? 'Practice the changes' : 'Practice the change'), el('button.chip', { on: () => app.lines(l, r) }, 'See what moves'))); }
    if (t === 'circle') { const tonic = b.mode === 'minor' ? { C: 'A', G: 'E', D: 'B', F: 'D', A: 'F#', E: 'C#', Bb: 'G', Eb: 'C', Ab: 'F' }[b.key] ?? b.key : b.key, to = `#/fretboard/keys?key=${encodeURIComponent(tonic)}&mode=${b.mode}`;      // the old wheel named a minor key by the slice it sits in
      return box('view', plain(b.title), rich('p', b.prompt || ''), b.hear ? go(plain(b.hear), to + '&hear=1') : null, go('Open the Circle of Fifths', to)); } if (t === 'tuner') return box('view', 'Tuner', rich('p', b.lead), go('Open the tuner', '#/tuner')); if (t === 'sliderule') return box('view', plain(b.title), rich('p', b.lead), go('Open the Mode ruler', '#/fretboard/ruler?key=' + b.key)); if (t === 'whatchord') return box('chords', plain(b.title), rich('p', b.lead), el('div.charts', {}, b.presets.split(/\s+/).filter(c => app.book.read(c)).map(c => app.chart(c, r))), go('Press your own', '#/fretboard/name'));
    if (t === 'routine') { const x = ROUTINES[b.id]; if (!x) return null; return box('routine', `${x.title}, ${x.minutes} minutes`, el('p', {}, x.why), b.lead ? rich('p', b.lead) : null, el('ol.steps_', {}, x.steps.map(s => el('li', {}, el('button.link', { on: () => app.open(s.href.replace('{KEY}', app.key()), r) }, s.title), el('span.q.s', {}, ` ${s.min} min`), el('p', {}, s.cue))))); } return null;
  }
  // A rhythm: one row for each layer, counted underneath, with the beat you are on marked while it plays.
  function pulse(b, k) {
    const id = k + ':p', title = plain(b.title), selected = () => app.kept.get(k) ?? 0;
    const choices = b.states.map((s, i) => el('button.chip', {
      'data-k': `p${k}.${i}`, 'aria-pressed': String(i === selected()),
      on: () => {
        if (selected() === i) return;
        const playing = app.going(id);
        app.kept.set(k, i);
        choices.forEach((button, index) => button.setAttribute('aria-pressed', String(index === i)));
        const next = example(i);
        chart.replaceWith(next);
        chart = next;
        if (playing) app.pulse(id, b, i, true);
      }
    }, plain(s.label)));
    function example(i) {
      const s = b.states[i], say = s.listen && plain(s.listen), large = app.large?.(b, i, title, say);
      return el('div', {}, app.mini(b, i, id), say ? el('p', {}, 'Listen for ' + say) : null,
        el('div.chips', {}, el('button.chip', { 'data-k': 'pp' + k, 'data-g': id, 'aria-pressed': String(app.going(id)), on: () => app.pulse(id, b, i) }, app.going(id) ? 'Stop' : 'Play'),
          large ? el('button.chip', { 'data-k': 'pl' + k, on: large }, 'See it large') : null));
    }
    let chart = example(selected());
    return box('pulse', title, b.predict ? el('details.check', {}, el('summary', {}, plain(b.predict.q)), el('p', {}, plain(b.predict.a))) : null,
      choices.length > 1 ? el('div.chips', {}, choices) : null, chart);
  }
}
