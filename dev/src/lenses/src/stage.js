// ===================================================================== stage: one lens on one neck
// A stage is a lens state drawn on a neck. The Fretboard view, the reading figures and the demonstrations
// all draw through it, so a lens looks and behaves the same wherever it appears.
function stage(api, { setup = null, st = {}, cls = '', onPress = null, frets = null } = {}) {
  const S = { setup, st: Object.assign({ scope: 'fingering', lens: null, anchor: null, fg: null, dir: 1, bridgeKind: 'horizontal', fingers: false }, st), m: null, res: null };
  const nk = neck(press, { cls, onString: (s) => { if (nk.board?.scene?.selectString) chooseString(s); } });
  function compute() {
    S.m = model(api, S.st, S.setup);
    try { S.res = LN.apply(S.m); } catch (e) { console.warn('Lenses: lens failed', e); S.st.lens = null; S.m = model(api, S.st, S.setup); S.res = LN.compose(S.m); }
    return S.res;
  }
  function draw({ refit = true, selectString = false } = {}) {
    const res = S.res || compute(), m = S.m;
    const id = S.st.lens?.id, opts = S.st.lens?.opts || {};
    const single = id === 'string' && !(opts.fold && m.fg);
    let view = res.view || (m.fg ? LN.viewOf(m.fg.notes, 1, m) : { from: 0, to: Math.min(12, m.tun.frets) });
    // Include a reach just beyond the printed frame.
    const reach = res.scene.notes.filter((n) => n.ring === 'lane').map((n) => n.f);
    if (reach.length) view = { from: Math.max(0, Math.min(view.from, Math.min(...reach) - 1)), to: Math.min(m.tun.frets, Math.max(view.to, Math.max(...reach) + 1)) };
    // narrow screens: a lens wider than the screen is centred on what it is about (the anchor, else the hand), not the nut
    if (!single && view && view.to - view.from > 6 && nk.host.clientWidth && nk.host.clientWidth < 700) {
      const fo = res.scene.notes.find((n) => n.emph && !n.dim) || (m.anchor ? { f: m.anchor.f } : null);
      const c = fo ? fo.f : m.fg ? (m.fg.frame.from + m.fg.frame.to) / 2 : null;
      if (c != null) view = Object.assign({}, view, { center: Math.max(view.from + 2.5, Math.min(view.to - 2.5, c)) });
    }
    if (res.scene.axis?.length > 1 && nk.host.clientWidth < 700) {
      const frets = res.scene.axis.map(p=>p.f);
      const from = Math.min(...frets), to = Math.max(...frets);
      view = {from, to, center:(from+to)/2};
    }
    // Scope comes from the lesson, never from whichever guides happened
    // to survive a redraw. Questions and broad comparisons are evenly lit.
    let study=null;
    if (!res.hideStudy && (single || S.st.scope!=='neck')) {
      if (single) study='lane';
      else if (S.st.scope==='bridge') study='route';
      else if (S.st.scope==='fingering') {
        if (!id) study='hand';
        if (id==='grow'||(id==='caged'&&opts.form!=='all')) study='grip';
        if (id==='same'&&!opts.octaves) study='pitch';
        if (id==='seam'||id==='common') study=res.voicingOnly?'voicing':'route';
      }
    }
    nk.show((sounding) => ({...toUdf(m, res.scene, { label: res.caption ? plain(res.caption) : keyText(m), sounding, frets }),
      study, question: !!res.hideStudy, selectString: selectString && id === 'string' && !res.hideStudy }), view, { refit });
  }
  function chooseString(s) {
    if (!S.changed || S.res?.hideStudy || S.st.lens?.id !== 'string' || !Number.isInteger(s) || s < 0 || s >= S.m.tun.n) return;
    if (S.res?.scene.isolate?.has(s)) return;
    if (playing?.nk === nk) stop(api);
    S.set({ lens: { id: 'string', opts: { ...S.st.lens.opts, string: s } }, anchor: null });
    S.changed('string');
  }
  function press(s, f, info) {
    const m = S.m || model(api, S.st, S.setup);
    audition(api, m, s, f);
    if (onPress && onPress(s, f, m, info) === false) return;
    const L = S.st.lens && LN.byId[S.st.lens.id];
    if (L && L.anchor) { S.st.anchor = { s, f }; S.res = null; S.changed && S.changed('anchor'); return; }
    if (L && L.id === 'string') chooseString(s);
  }
  S.chooseString = chooseString;
  S.nk = nk;
  S.compute = compute;
  S.draw = draw;
  S.set = (patch, { setup: su } = {}) => { Object.assign(S.st, patch); if (su !== undefined) S.setup = su; S.res = null; };
  S.hear = (item, opts = {}) => hear(api, item, nk, Object.assign({ bpm: 84 }, opts));
  return S;
}

// ---------------------------------------------------------------- demonstrations D01-D08
// The same examples work as independent views in the reader and tool. Only Hear plays a view.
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
function demoPanel(api, S, d, D, { onExit, embedded = false, rerender }) {
  const step = d.steps[D.i];
  const play = () => {
    let item = null;
    if (typeof step.play === 'string') { const hid = step.play.split(':')[1]; item = (S.res.hear || []).find((x) => x.id === hid) || (S.res.hear || [])[0]; }
    else if (typeof step.play === 'function') item = { events: step.play(S.m) };
    if (item) S.hear(item, { bpm: 80, label: d.title });
  };
  const go = (i) => {
    stop(api);
    D.i = i;
    rerender({ refit: true });
    S.nk.host.parentElement?.querySelector(`[data-k="demo-view:${i}"]`)?.focus({ preventScroll: true });
  };
  const views = chipRow('demo-view', 'Compare', D.i, d.steps.map((x, i) => ({ value: i, label: x.title })), go);
  // Rebuilding a sideways strip would scroll the selected view out of sight on a phone.
  views.style.flexWrap = 'wrap';
  const {scene} = S.res;
  if (d.id==='D01' && D.i<=2) {
    const pos=S.st.anchor;
    if (innerWidth<700) S.res.view={from:Math.max(0,pos.f-2),to:Math.min(pos.f+2,S.m.tun.frets),center:pos.f};
    S.res.caption='';
  }
  if (d.id === 'D06' && D.i===0) {
    S.res.voicingOnly=true;
    const voicing=step.state.lens.opts.voicing;
    scene.notes=voicing.map(p=>{
      const midi=T.midiAt(S.m.tun,p.s,p.f), home=mod(midi,12)===S.m.key.tpc;
      return {...p,kind:'note',shape:home?'diamond':undefined,home,
        label:T.spName(T.spellPc(S.m.key,midi))};
    });
    scene.links=[];
    S.res.caption='C major on the top three strings.';
    S.res.legend=[{k:'dia',text:'C root'}, {k:'homeTick',text:'Home in the key'}];
  }
  if (d.id==='D02' && D.i<2) {
    const s=S.st.anchor.s;
    scene.notes=[s,s+1].map(s=>({s,f:0,kind:'note',label:T.spName(S.m.tun.openSp[s])}));
    scene.links=[{id:'pair',kind:'route',a:scene.notes[0],b:scene.notes[1]}];
    scene.regions=[];
    S.res.caption='The letters in the margin name the intervals between open strings.';
  }
  return l('section', { class: `iv-ln-demo${embedded ? ' is-embedded' : ''}`, 'aria-label': `Demonstration: ${d.title}` },
    l('div', { class: 'iv-ln-demo-head' },
      l('span', { class: 'iv-kicker' }, 'Compare'),
      onExit ? W({ k: 'demo-exit', title: 'Leave the demonstration', icon: icon('close') || 'back', kind: 'is-quiet is-small', onClick: () => { stop(api); onExit(); } }) : null),
    views,
    l('p', { class: 'iv-ln-say', 'aria-live': 'polite' }, step.say),
    !embedded ? legendRow(S.res.legend) : null,
    step.play ? l('div', { class: 'iv-row iv-ln-demo-bar' },
      W({ k: 'demo-hear', label: 'Hear it', icon: 'play', kind: 'is-ink is-small', onClick: play })) : null);
}

