// ===================================================================== Fretboard → Lenses
// One fingering, many ways of looking at it. The scope ladder says how much of the neck is in play;
// a lens says what the notes in it are telling you. Changing either never moves a note that stays.
const SCOPES = [
  { value: 'fingering', label: 'This position', title: 'Just the hand position you chose' },
  { value: 'neighbour', label: '+ Next position', title: 'The next position along, and the notes the two share' },
  { value: 'bridge', label: 'Route across', title: 'A route from this position into the next' },
  { value: 'neck', label: 'Whole neck', title: 'Every note of the key, your position outlined' },
];
const LENS_READ = { same: 'B09', string: 'B01', interval: 'E01', roots: 'E05', seam: 'LX-BSTRING', fragment: 'LX-LENSES', routes: 'B09', grow: 'B08', caged: 'LX-CAGED', common: 'E09', follow: 'E08', voice: 'E09', home: 'LX-MODES' };
// iv-nav v1 (30 Nov 2026): the Neck and Chords tabs reach their views from the toolbar's View menu; the table is the shell's
const NECK_VIEWS = h.views.neck, NECK_VIEW_HREF = h.views.neckHref, CHORD_VIEWS = h.views.chords, CHORD_VIEW_HREF = h.views.chordsHref;
// neck first v5: Common and Guide tones are two readings of Voice leading (View says Voice leading; the switch says which)
const LENS_VIEW = { string: ['neck', 'string'], common: ['chords', 'voices'], voice: ['chords', 'voices'] };
function tool(api) {
  const saved = (Store.data.last && Store.data.last.tool) || {};
  const S = stage(api, { st: Object.assign({ lens: { id: 'same', opts: {} } }, saved) });
  const el = l('section', { class: 'iv-tool iv-ln', 'data-tool': 'lenses' });
  const ui = { demo: null, hosted: null, hostQ: null, hostGroup: null }; // hosted: a Fretboard view shows one lens (iv-fbnav)
  const persist = () => {
    const keep = ['scope', 'lens', 'anchor', 'fg', 'dir', 'bridgeKind', 'fingers', 'prog', 'chordI']; const d = Store.data; d.last = Object.assign({}, d.last, { tool: Object.fromEntries(keep.map((k) => [k, S.st[k]])) });
    // the hand position is the Fretboard's, not this view's: Shapes picks it up from here (and back)
    const f = S.st.fg, o = d.pos || {};
    if (f && (o.kind !== f.kind || (f.kind === 'nps' ? o.start !== f.start : o.from !== f.from))) d.pos = { kind: f.kind, from: f.from, start: f.start, t: Date.now(), by: 'lenses' };
    Store.save();
  };
  S.changed = (kind) => {
    const focus = document.activeElement;
    render({ refit: kind === 'string' });
    if (kind === 'string' && focus?.isConnected && focus.matches('.udf-sname')) focus.focus({ preventScroll: true });
    persist();
  };

  function header(m) {
    const L0 = S.st.lens && LN.byId[S.st.lens.id];
    const read = (ui.hosted ? [LENS_READ[L0 && L0.id]] : ['LX-LENSES', LENS_READ[L0 && L0.id]]).filter((x, i, a) => x && a.indexOf(x) === i).map((id) => api.content.readings.find((r) => r.id === id)).filter(Boolean).slice(0, 2);
    if (ui.hosted) {
      const along = L0?.id === 'string';
      const lv = L0 && LENS_VIEW[L0.id], views = lv && lv[0] === 'chords' ? CHORD_VIEWS : NECK_VIEWS, hrefs = lv && lv[0] === 'chords' ? CHORD_VIEW_HREF : NECK_VIEW_HREF;
      const head = TH({ k: 'ln-th', kicker: `${ui.hostGroup || 'Fretboard'} · ${keyText(m)} · ${S.res?.parallel ? 'E shape' : fgText(m)}`, title: ui.hostQ || (L0 ? L0.title : 'Your hand position'), help: S.res?.parallel ? S.res.caption : L0?.blurb, read });
      const bar = NB({ k: 'ln-nb',
        view: lv ? { value: lv[1], options: views, onChange: (v) => { stop(api); location.hash = hrefs[v]; } } : null,
        extra: L0 && (L0.id === 'common' || L0.id === 'voice') && h.voicesFocus ? [h.voicesFocus(L0.id === 'common' ? 'common' : 'guide')] : null,
        labels: m.fg || along ? { value: !along && S.st.fingers ? 'fingers' : (api.context.prefs && api.context.prefs().labels) || 'notes', options: [{ value: 'notes', label: 'Notes', hint: 'Letter names' }, { value: 'degrees', label: 'Degrees', hint: 'Numbers from the home note' }, { value: 'both', label: 'Both', hint: 'Name with its degree' }, { value: 'fingers', label: 'Fingers', hint: 'Which finger plays it' }, { value: 'blank', label: 'No labels', hint: 'Plain dots without note names' }].filter(o => !along || o.value !== 'fingers'), onChange: (v) => { if (v === 'fingers') S.set({ fingers: true }); else { S.set({ fingers: false }); api.context.setPrefs && api.context.setPrefs({ labels: v }); } render({ refit: false }); persist(); } } : null,
        more: [!S.res?.parallel && m.fg && (!along || S.st.lens.opts?.fold) ? { id: 'fgkind', label: 'Box system', value: S.st.fg && S.st.fg.kind === 'nps' ? 'nps' : 'compact', options: [{ value: 'compact', label: '4-fret box', hint: 'One finger per fret, a stretch where the scale needs it' }, { value: 'nps', label: '3 per string', hint: 'Three notes on every string' }], onChange: (v) => { S.set({ fg: v === 'nps' ? { kind: 'nps', start: 0 } : { kind: 'compact', from: m.fg ? m.fg.frame.from : null }, anchor: null }); render(); persist(); } } : null] });
      return l('div', { class: 'iv-ln-headwrap' }, head, bar);
    }
    return l('header', { class: 'iv-tool-head' },
      l('div', { class: 'iv-tool-titles' },
        l('span', { class: 'iv-kicker' }, `Lenses · ${keyText(m)} · ${fgText(m)}`),
        l('h2', { class: 'iv-h iv-tool-title' }, 'What connects?')),
      l('p', { class: 'iv-tool-lead' }, 'One hand position, many ways of looking at it. Pick a lens; the notes stay where they are, and only what they tell you changes.'),
      l('div', { class: 'iv-row iv-tool-links' }, read.map((r, i) => l('a', { class: 'iv-textlink', href: `#/library/${r.id}`, 'data-k': `ln-read-${i}`, title: r.summary || null }, `Read: ${r.title}`))));
  }
  function ladder(m) {
    if (S.res?.parallel) return null;
    const along = S.st.lens?.id === 'string';
    if (along && !(m.fg && S.st.lens.opts?.fold)) return null;
    const at = m.atlas, list = at && at.supported ? (S.st.fg && S.st.fg.kind === 'nps' ? at.nps : at.positions) : [];
    const cur = m.fg ? list.findIndex((x) => x.id === m.fg.id || (x.frame && m.fg.frame && x.frame.from === m.fg.frame.from && x.kind === m.fg.kind)) : -1;
    const stepFg = (d) => {
      if (!list.length) return;
      const i = cur < 0 ? 0 : Math.max(0, Math.min(list.length - 1, cur + d));
      const x = list[i];
      S.set({ fg: x.kind === 'nps' ? { kind: 'nps', start: x.startDegree } : { kind: 'compact', from: x.frame.from }, anchor: null });
      render(); persist();
    };
    const nbUp = m.fg && FG.neighbour(m, m.fg, 1), nbDown = m.fg && FG.neighbour(m, m.fg, -1);
    return l('div', { class: 'iv-ln-ladder' },
      !along && l('div', { class: 'iv-ln-field' }, l('span', { class: 'iv-label' }, 'Range'),
        Ne({ k: 'ln-scope', label: 'How much of the neck', size: 'is-small', value: S.st.scope, options: SCOPES.map((x) => Object.assign({}, x, { disabled: !m.fg && x.value !== 'neck' })), onChange: (v) => { S.set({ scope: v }); render(); persist(); } })),
      m.fg ? l('div', { class: 'iv-ln-field' }, l('span', { class: 'iv-label' }, 'Hand position'),
        l('div', { class: 'iv-stepper iv-ln-stepper', role: 'group', 'aria-label': 'Hand position' },
          W({ k: 'ln-fg-prev', title: 'Position nearer the nut', icon: 'prev', kind: 'is-quiet', disabled: cur <= 0, onClick: () => stepFg(-1) }),
          l('span', { class: 'iv-ln-stepper-v', 'aria-live': 'polite' }, fgText(m)),
          W({ k: 'ln-fg-next', title: 'Position nearer the body', icon: 'next', kind: 'is-quiet', disabled: cur >= list.length - 1, onClick: () => stepFg(1) })),
        ui.hosted ? null : Ne({ k: 'ln-fgkind', label: 'Fingering style', size: 'is-small', value: S.st.fg && S.st.fg.kind === 'nps' ? 'nps' : 'compact', options: [{ value: 'compact', label: '4-fret box', title: 'Four frets, one finger per fret, with a stretch where the scale needs it' }, { value: 'nps', label: '3 per string', title: 'Three notes on every string', disabled: !(at && at.nps && at.nps.length) }], onChange: (v) => { S.set({ fg: v === 'nps' ? { kind: 'nps', start: 0 } : { kind: 'compact', from: m.fg ? m.fg.frame.from : null }, anchor: null }); render(); persist(); } }),
        ui.hosted || along ? null : toggle('ln-fingers', 'Fingers', S.st.fingers, () => { S.set({ fingers: !S.st.fingers }); render({ refit: false }); persist(); }, 'Label each note with the finger that plays it')) : null,
      !along && m.fg && (S.st.scope === 'neighbour' || S.st.scope === 'bridge') ? l('div', { class: 'iv-ln-field' }, l('span', { class: 'iv-label' }, 'Neighbour'),
        Ne({ k: 'ln-dir', label: 'Which neighbour', size: 'is-small', value: S.st.dir === -1 ? -1 : 1, options: [{ value: -1, label: 'Toward the nut', disabled: !nbDown }, { value: 1, label: 'Toward the body', disabled: !nbUp }], onChange: (v) => { S.set({ dir: v }); render(); persist(); } }),
        S.st.scope === 'bridge' ? Ne({ k: 'ln-bridge', label: 'Bridge', size: 'is-small', value: S.st.bridgeKind, options: [{ value: 'horizontal', label: 'Along a string', disabled: !(m.br && m.br.horizontal) }, { value: 'cross', label: 'Across strings', disabled: !(m.br && m.br.cross) }], onChange: (v) => { S.set({ bridgeKind: v }); render(); persist(); } }) : null) : null);
  }
  function chooser(m) {
    const cur = S.st.lens && S.st.lens.id;
    const groups = Object.entries(LN.Q).map(([q, title]) => l('div', { class: 'iv-ln-group' },
      l('h3', { class: 'iv-label' }, title),
      chipRow(`ln-lens-${q}`, title, cur, LN.list.filter((L) => L.q === q).map((L) => { const ok = L.eligible(m); return { value: L.id, label: L.title, title: ok === true ? L.short : `${L.short}. ${ok}.`, off: ok !== true }; }), (v) => {
        const same = v === cur;
        S.set({ lens: same ? null : { id: v, opts: (S.st.lens && S.st.lens.id === v && S.st.lens.opts) || {} } });
        stop(api); render({ refit: false }); persist();
      })));
    return l('div', { class: 'iv-ln-lenses', role: 'group', 'aria-label': 'Lenses' }, groups);
  }
  function card(m, res) {
    const L = res.lens || null;
    const hearRow = (res.hear || []).slice(0, 3).map((x, i) => W({ k: `ln-hear-${x.id}`, label: x.label, icon: i === 0 ? 'play' : null, kind: i ? 'is-quiet' : '', onClick: () => S.hear(x, { bpm: Math.max(60, (api.context.get().tempo || 92) - 6), label: x.label }) }));
    const links = [];
    if (L && L.demo && C.demo(L.demo)) links.push(W({ k: 'ln-demo', label: 'Show me how it works', icon: 'play', kind: 'is-quiet', title: C.demo(L.demo).question, onClick: () => startDemo(L.demo) }));
    if (L && (L.id === 'common' || L.id === 'follow' || L.id === 'voice')) links.push(W({ k: 'ln-grips', label: 'These chords inside the scale', icon: 'fretboard', kind: 'is-quiet', href: '#/fretboard/shapes?grips=1', onClick: () => stop(api) }));
    if (L && L.id === 'follow') links.push(W({ k: 'ln-jam', label: 'Jam with these changes', icon: 'jam', kind: 'is-quiet', onClick: () => toJam(m) }));
    else links.push(W({ k: 'ln-jam', label: 'Jam in this key', icon: 'jam', kind: 'is-quiet', onClick: () => toJam(m) }));
    const opts = (S.st.lens && S.st.lens.opts) || {};
    const controls = L ? lensControls(m, L, opts, (p) => {
      if (L.id === 'string' && p.string != null) return S.chooseString(p.string);
      S.set({ lens: { id: L.id, opts: Object.assign({}, opts, p) } });
      render({ refit: L.id === 'string' || L.id === 'common' }); persist();
      if (S.res.parallel) {
        S.nk.host.scrollIntoView({block:'start'});
        el.querySelector('[data-k="ln-hear-tie"]')?.focus({ preventScroll: true });
      }
    }) : [];
    if (L && L.id === 'follow' && m.progression.length) {
      controls.unshift(Ne({ k: 'ln-prog', label: 'Progression', size: 'is-small', value: S.st.prog || 'I-IV', options: Object.entries(PROGS).map(([v, p]) => ({ value: v, label: p.name })), onChange: (v) => { S.set({ prog: v, chordI: 0 }); render({ refit: false }); persist(); } }),
        chipRow('ln-chord', 'Chord', Math.min(S.st.chordI || 0, m.progression.length - 1), m.progression.map((c, i) => ({ value: i, label: c.symbol })), (v) => {
          S.set({ chordI: v }); const mm = model(api, S.st); if (mm.chord) { const pcs = new Set(mm.chord.roles.map((x) => x.pc)); const grip = (mm.fg ? mm.fg.notes : []).filter((n) => pcs.has(n.pc)).sort((a, b) => a.midi - b.midi); const voiced = []; const seen = new Set(); for (const n of grip) if (!seen.has(n.s)) { seen.add(n.s); voiced.push(n); } try { api.audio.audition(voiced.slice(0, 4).map((n) => n.midi), { src: 'chord' }); } catch (e) {} }
          render({ refit: false }); persist();
        }));
    }
    const caption = l('p', { class: 'iv-ln-caption', 'aria-live': 'polite' }, plain(res.caption));
    const hear = hearRow.length ? l('div', { class: 'iv-row iv-ln-hear' }, hearRow) : null;
    return [res.parallel ? l('div', { class:'iv-row iv-ln-hear', style:{order:1} }, hear, caption) : null,
      l('section', { class: 'iv-ln-card', 'aria-label': L ? `Lens: ${L.title}` : 'Your hand position' },
      l('div', { class: 'iv-ln-card-head' },
        l('h3', { class: 'iv-h iv-ln-card-title' }, L ? L.title : 'Your hand position'),
        L && L.blurb && !res.parallel ? l('p', { class: 'iv-ln-blurb' }, L.blurb) : null),
      !res.parallel && caption,
      res.blocked ? null : legendRow(res.legend),
      controls.length ? l('div', { class: 'iv-row iv-ln-controls' }, controls) : null,
      !res.parallel && hear,
      L && L.anchor ? l('p', { class: 'iv-note iv-ln-hint' }, 'Tap any note on the neck to move the reference.') : !L && !ui.hosted ? l('p', { class: 'iv-note iv-ln-hint' }, 'Pick a lens above. Tap the same lens again to put it away.') : null,
      ui.hosted ? lensHandoff(m, L) : l('div', { class: 'iv-row iv-ln-links' }, links))].filter(Boolean);
  }
  function lensHandoff(m, L) {
    const chordish = L && !S.res.parallel && (L.id === 'common' || L.id === 'follow' || L.id === 'voice');
    const rd = api.content.readings.find((r) => r.id === LENS_READ[L && L.id]);
    return HO({ k: 'ln-ho',
      see: chordish ? { label: 'These chords inside the scale', href: '#/fretboard/shapes?grips=1', onClick: () => stop(api) } : { label: 'The whole scale', href: '#/fretboard/shapes', onClick: () => stop(api) },
      read: rd ? { label: rd.title, href: `#/library/${rd.id}` } : null,
      jam: { label: L && L.id === 'follow' ? 'Jam with these changes' : 'Jam in this key', onClick: () => toJam(m) } });
  }
  function toJam(m) {
    const p = PROGS[S.st.prog || 'I-IV'];
    const to = S.st.lens && S.st.lens.id === 'follow' && p.jam ? `#/jam/${p.jam}?fit=1&from=lenses` : '#/jam?fit=1&from=lenses';
    stop(api);
    api.carry({ to, label: 'Jam is in the same key', why: null });
  }
  function startDemo(id, at = 0) {
    const d = C.demo(id);
    if (!d) return;
    stop(api);
    ui.demo = { d, i: Math.max(0, Math.min(d.steps.length - 1, at)), snap: JSON.parse(JSON.stringify({ st: S.st, setup: S.setup })) };
    render();
  }
  function exitDemo() {
    if (!ui.demo) return;
    const snap = ui.demo.snap; ui.demo = null;
    S.set(snap.st, { setup: snap.setup });
    render();
  }
  function render({ refit = true } = {}) {
    if (playing?.nk === S.nk && S.st.lens?.id === 'common') stop(api);
    let body;
    if (ui.demo) {
      applyDemoStep(S, ui.demo.d, ui.demo.i);
      const res = S.compute(), m = S.m;
      body = [
        l('header', { class: 'iv-tool-head' }, l('div', { class: 'iv-tool-titles' }, l('span', { class: 'iv-kicker' }, `Demonstration · ${keyText(m)}`), l('h2', { class: 'iv-h iv-tool-title' }, ui.demo.d.title))),
        S.nk.host,
        demoPanel(api, S, ui.demo.d, ui.demo, { onExit: exitDemo, rerender: (o) => render(o) }),
        l('p', { class: 'iv-ln-caption is-quiet' }, plain(res.caption)),
      ];
    } else {
      const res = S.compute(), m = S.m;
      body = [header(m), ladder(m), ui.hosted ? null : chooser(m), S.nk.host, card(m, res)];
    }
    be(el, ...body);
    S.draw({ refit, selectString: !ui.demo });
    // the lens rail keeps the lens in use in sight (phones)
    requestAnimationFrame(() => { const rail = el.querySelector('.iv-ln-lenses'), on = rail && rail.querySelector('.iv-ln-chip.is-on'); if (on && rail.scrollWidth > rail.clientWidth + 2) { const r = on.getBoundingClientRect(), n = rail.getBoundingClientRect(); if (r.right > n.right - 28 || r.left < n.left + 8) rail.scrollLeft += r.left - n.left - 16; } });
    // keep the current view's tab in sight when the local nav scrolls (phones)
    requestAnimationFrame(() => { const nav = document.querySelector('.iv-fb-nav'), on = nav && nav.querySelector('.iv-seg .is-on'); if (on && nav.scrollWidth > nav.clientWidth) { const r = on.getBoundingClientRect(), n = nav.getBoundingClientRect(); if (r.right > n.right || r.left < n.left) nav.scrollLeft += r.left - n.left - 12; } });
  }
  return {
    el,
    render: () => render(),
    refit: () => S.nk.refit(),
    route(q = {}) {
      if (q.key || q.scale) {
        try {
          const a = api.context.set({ tonic: q.key ? T.parseNote(q.key).sp : api.context.get().tonic, scale: q.scale || api.context.get().scale }, { why: 'from the Library', silent: true });
          if (a && a.changes) api.receipt({ text: 'Key set from the Library', detail: `${a.changes.join(', ')}. Every place follows.`, undo: () => api.context.undo() });
        } catch (e) {}
      }
      ui.hosted = q.hosted || null; ui.hostQ = q.hostQ || null; ui.hostGroup = q.hostGroup || null;
      const patch = {};
      const P = Store.data.pos;
      if (ui.hosted && q.at == null && P && P.by !== 'lenses' && P.t > (ui.posT || 0)) { ui.posT = P.t; patch.fg = P.kind === 'nps' ? { kind: 'nps', start: P.start || 0 } : { kind: 'compact', from: P.from }; patch.anchor = null; }
      if (q.lens && LN.byId[q.lens]) { const keep = S.st.lens && S.st.lens.id === q.lens ? S.st.lens.opts : null; let o = null; try { o = q.opts ? JSON.parse(q.opts) : null; } catch (e) {} if (o || !keep) patch.lens = { id: q.lens, opts: o || keep || {} }; }
      if (q.lens === 'none') patch.lens = null;
      if (q.scope && SCOPES.some((x) => x.value === q.scope)) patch.scope = q.scope;
      if (q.at != null && /^\d+$/.test(q.at)) patch.fg = { kind: 'compact', from: +q.at };
      if (q.s != null && q.f != null) patch.anchor = { s: +q.s, f: +q.f };
      if (q.lens === 'string') {
        if (q.s != null) patch.lens = { id: 'string', opts: { ...(patch.lens || S.st.lens)?.opts, string: +q.s } };
        else if (S.st.lens?.id !== 'string') patch.anchor = null;
      }
      if (Object.keys(patch).length) { S.set(patch); persist(); }
      if (q.demo && C.demo(q.demo)) startDemo(q.demo, +(q.step || 0)); else if (ui.demo && !q.demo) exitDemo();
    },
    stop: () => stop(api),
  };
}

