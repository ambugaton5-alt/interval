// ===================================================================== stage: one lens on one neck
// A stage is a lens state drawn on a neck. The Fretboard view, the reading figures and the demonstrations
// all draw through it, so a lens looks and behaves the same wherever it appears.
function stage(api, { setup = null, st = {}, cls = '', onPress = null, frets = null } = {}) {
  const S = { setup, st: Object.assign({ scope: 'fingering', lens: null, anchor: null, fg: null, dir: 1, bridgeKind: 'horizontal', fingers: false }, st), m: null, res: null };
  const nk = neck((s, f, info) => press(s, f, info), { cls });
  function compute() {
    S.m = model(api, S.st, S.setup);
    try { S.res = LN.apply(S.m); } catch (e) { console.warn('Lenses: lens failed', e); S.st.lens = null; S.m = model(api, S.st, S.setup); S.res = LN.compose(S.m); }
    return S.res;
  }
  function draw({ refit = true } = {}) {
    const res = S.res || compute(), m = S.m;
    let view = res.view || (m.fg ? LN.viewOf(m.fg.notes, 1, m) : { from: 0, to: Math.min(12, m.tun.frets) });
    // a reach just outside the hand (dashed ring) is part of the hand: never cut it in half at the edge
    const reach = res.scene.notes.filter((n) => n.ring === 'lane').map((n) => n.f);
    if (reach.length) view = { from: Math.max(0, Math.min(view.from, Math.min(...reach) - 1)), to: Math.min(m.tun.frets, Math.max(view.to, Math.max(...reach) + 1)) };
    // narrow screens: a lens wider than the screen is centred on what it is about (the anchor, else the hand), not the nut
    if (view && view.to - view.from > 6 && nk.host.clientWidth && nk.host.clientWidth < 700) {
      const fo = res.scene.notes.find((n) => n.emph && !n.dim) || (m.anchor ? { f: m.anchor.f } : null);
      const c = fo ? fo.f : m.fg ? (m.fg.frame.from + m.fg.frame.to) / 2 : null;
      if (c != null) view = Object.assign({}, view, { center: Math.max(view.from + 2.5, Math.min(view.to - 2.5, c)) });
    }
    nk.show((sounding) => toUdf(m, res.scene, { label: res.caption ? plain(res.caption) : keyText(m), sounding, frets }), view, { refit });
  }
  function press(s, f, info) {
    const m = S.m || model(api, S.st, S.setup);
    audition(api, m, s, f);
    if (onPress && onPress(s, f, m, info) === false) return;
    const L = S.st.lens && LN.byId[S.st.lens.id];
    if (L && L.anchor) { S.st.anchor = { s, f }; S.res = null; S.changed && S.changed('anchor'); return; }
    if (L && L.id === 'string') { S.st.lens = { id: 'string', opts: Object.assign({}, S.st.lens.opts, { string: s }) }; S.res = null; S.changed && S.changed('string'); }
  }
  S.nk = nk;
  S.compute = compute;
  S.draw = draw;
  S.set = (patch, { setup: su } = {}) => { Object.assign(S.st, patch); if (su !== undefined) S.setup = su; S.res = null; };
  S.hear = (item, opts = {}) => hear(api, item, nk, Object.assign({ bpm: 84 }, opts));
  return S;
}

// ---------------------------------------------------------------- demonstrations D01-D08
// Every step is a lens state plus a sentence; sound starts only on Hear. A question holds its answer
// and its sound until the learner commits (predict, then light). The last step resolves in key.
function applyDemoStep(S, d, i) {
  const step = d.steps[i], s = step.state || {};
  const su = Object.assign({}, d.setup);
  const st = { scope: 'fingering', lens: null, anchor: null, chord: null, nextChord: null, labels: null, fg: d.setup.fg || null, dir: 1, bridgeKind: 'horizontal' };
  if (s.key) { su.tonic = s.key.tonic; su.scale = s.key.scale; st.fg = { kind: 'compact', from: null }; }
  if (s.tuning) su.tuning = s.tuning;
  if (s.scope) st.scope = s.scope;
  if (s.dir) st.dir = s.dir;
  if (s.bridgeKind) st.bridgeKind = s.bridgeKind;
  if ('lens' in s) st.lens = s.lens ? JSON.parse(JSON.stringify(s.lens)) : null;
  if (s.anchor) st.anchor = s.anchor;
  if (s.labels) st.labels = s.labels;
  if (s.chord) st.chord = s.chord;
  if (s.nextChord) st.nextChord = s.nextChord;
  S.set(st, { setup: su });
}
function demoPanel(api, S, d, D, { onExit, embedded = false, rerender, follow = null, followHref = null }) {
  // D: { i, answered, done }
  const step = d.steps[D.i], n = d.steps.length, last = D.i === n - 1;
  const play = () => {
    let item = null;
    if (typeof step.play === 'string') { const hid = step.play.split(':')[1]; item = (S.res.hear || []).find((x) => x.id === hid) || (S.res.hear || [])[0]; }
    else if (typeof step.play === 'function') item = { events: step.play(S.m) };
    if (item) S.hear(item, { bpm: 80, label: d.title });
  };
  const go = (i) => { stop(api); D.i = i; D.answered = null; rerender({ refit: true }); };
  const asking = step.predict && !D.answered;
  const right = step.predict && D.answered && D.answered === step.predict.answer;
  const exId = follow || d.follow, ex = exId && EX.byId[exId];
  return l('section', { class: `iv-ln-demo${embedded ? ' is-embedded' : ''}`, 'aria-label': `Demonstration: ${d.title}` },
    l('div', { class: 'iv-ln-demo-head' },
      l('span', { class: 'iv-kicker' }, `Step ${D.i + 1} of ${n}`),
      l('ol', { class: 'iv-ln-steps', 'aria-hidden': 'true' }, d.steps.map((_, k) => l('li', { class: k === D.i ? 'is-now' : k < D.i ? 'is-done' : '' }))),
      onExit ? W({ k: 'demo-exit', title: 'Leave the demonstration', icon: icon('close') || 'back', kind: 'is-quiet is-small', onClick: () => { stop(api); onExit(); } }) : null),
    D.i === 0 && !embedded ? l('p', { class: 'iv-ln-q' }, d.question) : null,
    l('p', { class: 'iv-ln-say', 'aria-live': 'polite' }, step.say),
    asking
      ? l('div', { class: 'iv-ln-predict' },
          l('p', { class: 'iv-ln-predict-q' }, 'Decide first, then hear it.'),
          l('div', { class: 'iv-ln-choices', role: 'group', 'aria-label': 'Your answer' }, step.predict.choices.map(([v, t]) => W({ k: `dp-${v}`, label: t, kind: 'iv-ln-choice', onClick: () => { D.answered = v; haptic('snap'); rerender({ refit: false }); play(); } }))))
      : step.predict
        ? l('p', { class: `iv-ln-verdict ${right ? 'is-ok' : 'is-other'}`, role: 'status' }, l('strong', null, right ? 'Yes. ' : 'Here’s what happens. '), step.predict.after)
        : null,
    l('div', { class: 'iv-row iv-ln-demo-bar' },
      W({ k: 'demo-back', title: 'Previous step', icon: 'prev', kind: 'is-quiet', disabled: D.i === 0, onClick: () => go(D.i - 1) }),
      step.play ? W({ k: 'demo-hear', label: 'Hear it', icon: 'play', disabled: !!asking, title: asking ? 'Answer first' : null, onClick: play }) : null,
      last
        ? (ex ? W({ k: 'demo-try', label: `Your turn: ${ex.title}`, icon: 'practice', kind: 'is-primary', href: followHref || `#/practice/lens.${exId}?fresh=1&from=${encodeURIComponent(location.hash.slice(1))}`, onClick: () => { stop(api); resolve(api, S.m); } }) : W({ k: 'demo-done', label: 'Done', kind: 'is-primary', onClick: () => { stop(api); resolve(api, S.m); onExit && onExit(); } }))
        : W({ k: 'demo-next', label: 'Next', icon: 'next', kind: 'is-primary', disabled: !!asking, onClick: () => go(D.i + 1) })));
}

