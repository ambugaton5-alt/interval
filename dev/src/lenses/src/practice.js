// ===================================================================== Practice → Guided paths
// Programs P01-P05 and exercises E01-E16 on one round runner. A round starts from the hand position
// you last looked at in Lenses, so practice picks up where looking left off. Help is one dial the
// player sets (Full → Landmarks → Start only → Blank). Screen answers are checked; playing on the
// guitar is your own call. A wrong answer blooms the right one, gently; no buzzer, no points.
const PR = { view: null, id: null, round: null, jam: null };
const toolSt = () => Object.assign({ scope: 'fingering', fg: null, dir: 1 }, (Store.data.last && Store.data.last.tool) || {});
const sessionSetup = (su) => (su ? { tonic: su.tonic, shift: su.shift, scale: su.scale, tuning: su.tuning, fg: su.fg } : null);
// Lens rounds used to copy each result into interval.practice.v1 for a "Recently" list that no screen reads any more
// (Practice reads interval.practice.v3); the write was removed in the 12 Dec audit. Old saved copies stay untouched.
function due() { return Store.due().slice(0, 4); }
// audit set 5: a path is a row like every other on the Practice home: icon, title, one line, status, its dashes
const PATH_ICON = { P01: 'fretboard', P02: 'practice', P03: 'jam', P04: 'ear', P05: 'tuner' };
function progOf(p) { const d = (Store.data.programs[p.id] || { done: [] }).done; return { done: d.length, next: p.sessions.findIndex((_, i) => !d.includes(i)) }; }

// practice-home v2: the shell writes the section's heading and lede (so the section shows before this file
// arrives) and asks for the rest with { head: false }; without it, the whole section as before.
function cards(api, o = {}) {
  const dues = due(), noHead = o.head === false;
  return l(noHead ? 'div' : 'section', noHead ? { class: 'iv-ln-practice-body' } : { class: 'iv-ln-practice', 'aria-labelledby': 'h-ln-pr' },
    noHead ? null : l('header', { class: 'iv-ln-pr-head' },
      l('h2', { class: 'iv-h', id: 'h-ln-pr' }, 'Guided paths'),
      l('p', { class: 'iv-note' }, 'Start from one hand position and learn the way out of it: the same notes elsewhere, the doors between positions, the chord inside the scale. ',
        l('a', { class: 'iv-textlink', href: '#/fretboard', 'data-k': 'ln-pr-tool' }, 'Look first on the Fretboard'))),
    dues.length ? l('div', { class: 'iv-ln-due' },
      l('h3', { class: 'iv-label' }, 'Back again'),
      l('p', { class: 'iv-note' }, 'A few you did without help, ready to try from memory. Skip any you like.'),
      l('ul', null, dues.map((r) => l('li', null, l('a', { class: 'iv-textlink', href: `#/practice/lens.${r.exId}?review=${r.id}&fresh=1`, 'data-k': `ln-due-${r.id}` }, r.title || r.exId), ' ', W({ k: `ln-snooze-${r.id}`, label: 'Later', kind: 'is-link is-small', onClick: (ev) => { Store.snooze(r.id, 24); ev.target.closest('li').remove(); } }))))) : null,
    l('ul', { class: 'iv-ln-programs' }, o.atlas === false ? null : (() => { try { return atlasCard(); } catch (e) { return null; } })(), C.PROGRAMS.slice().sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0)).map((p) => {
      const g = progOf(p), n = p.sessions.length;
      return l('li', null, l('a', { class: 'iv-pr-drill iv-ln-program', href: `#/practice/lens.${p.id}`, 'data-k': `ln-${p.id}` },
        Be(PATH_ICON[p.id] || 'fretboard'),
        l('span', { class: 'iv-pr-drill-t' }, l('strong', null, p.title), l('span', null, p.outcome),
          l('small', null, g.done === n ? 'Done. Revisit any session.' : g.done ? `Next: ${p.sessions[g.next].t}` : `${n} sessions · ${p.first ? 'start here' : 'any order'}`),
          g.done ? l('span', { class: 'iv-ln-meter', role: 'img', 'aria-label': `${g.done} of ${n} sessions` }, p.sessions.map((_, i) => l('i', { class: (Store.data.programs[p.id] || { done: [] }).done.includes(i) ? 'is-done' : '' }))) : null),
        Be('arrow')));
    })));
}

// ---------------------------------------------------------------- routes
function route(view, id, q = {}, api) {
  const ctxKey = (() => { try { const c = api && api.context && api.context.get(); return c ? `${c.tonic && c.tonic.letter}:${c.tonic && c.tonic.acc}|${c.scale}|${c.instrument}|${c.tuning}|${c.capo}|${c.hand}` : ''; } catch (e) { return ''; } })();
  const wasInRound = !!(PR.round && PR.id === id);
  const changed = PR.id !== id || PR.view !== view || q.fresh || PR.ctxKey !== ctxKey;
  if (changed) { stopRound(api); const mn = document.getElementById('iv-main'); mn && (mn.scrollTop = 0); }
  PR.view = view; PR.id = id; PR.ctxKey = ctxKey; PR.api = api; PR.back = q.back || null;
  PR.host = typeof q.checkpoint === 'function' ? q : null;
  view.classList.add('px-on');
  if (/^lens\.atlas(\.go)?$/.test(id)) return atRoute(view, id, q, api); // iv-atlas v1: Shape memory
  const [, a, b] = /^lens\.([A-Z]\d\d)(?:\.(\d+))?$/.exec(id) || [];
  if (!a) return renderMissing(api, id);
  if (a[0] === 'P') return b != null ? startSession(api, a, +b, wasInRound ? Object.assign({}, q, { skip: 1 }) : q) : renderProgram(api, a);
  if (a[0] === 'E') {
    // practice v3 hosts a round as a level of an exercise: support, vary and setup come with it ("A:major:4")
    const su = q.setup ? (String(q.setup).startsWith('shift:') ? { shift: +String(q.setup).split(':')[1] || 5 } : (([t, sc, f]) => ({ tonic: t, scale: sc || 'major', fg: f ? { kind: 'compact', from: +f } : undefined }))(String(q.setup).split(':'))) : null;
    if (changed || !PR.round) startRound(api, a, { review: q.review || null, support: q.support != null ? +q.support : undefined, vary: q.vary != null ? +q.vary : undefined, setup: su, st: su && su.fg ? { fg: su.fg } : null, from: q.from });
    else drawRound(api);
  }
  return true;
}
function head(kicker, title, lede, back = '#/practice', backLabel = 'Practice') {
  return l('header', { class: 'iv-pr-head px-head' },
    W({ k: 'pr-back', label: backLabel, icon: 'back', kind: 'is-quiet is-small', href: back }),
    l('div', { class: 'iv-pr-title' }, l('span', { class: 'iv-kicker' }, kicker), l('h2', { class: 'iv-h' }, title)),
    lede ? l('p', { class: 'px-lede' }, lede) : null);
}
function renderMissing(api, id) { be(PR.view, head('Practice', 'Not in this build'), l('p', { class: 'iv-note' }, `“${id}” isn’t a practice here.`)); }
function renderProgram(api, pid0) {
  const p = C.program(pid0);
  if (!p) return renderMissing(api, pid0);
  const done = (Store.data.programs[p.id] || { done: [] }).done;
  be(PR.view,
    head(`Guided path · ${p.sessions.length} sessions`, p.title, p.outcome),
    l('ol', { class: 'iv-ln-sessions' }, p.sessions.map((s, i) => l('li', { class: done.includes(i) ? 'is-done' : '' },
      l('a', { class: 'iv-ln-session', href: `#/practice/lens.${p.id}.${i}?fresh=1`, 'data-k': `ln-ses-${i}` },
        l('span', { class: 'iv-ln-session-n', 'aria-hidden': 'true' }, done.includes(i) ? Be('check') : String(i + 1)),
        l('span', { class: 'iv-ln-session-t' }, l('strong', null, s.t), l('span', null, s.note || ''), l('small', null, [s.demo ? 'Watch, then play' : null, s.transfer ? 'New conditions' : null, s.recall ? 'From memory' : null].filter(Boolean).join(' · ') || EX.byId[s.ex].title)),
        Be('arrow'))))),
    l('p', { class: 'iv-note' }, 'Sessions are a suggested order, not a schedule. A session counts once you finish its round; your own judgement is the record when you play on the guitar.'));
}
function startSession(api, pid0, idx, q) {
  const p = C.program(pid0), s = p && p.sessions[idx];
  if (!s) return renderMissing(api, `${pid0}.${idx}`);
  PR.session = { pid: p.id, idx, s, transfer: !!s.transfer, recall: !!s.recall };
  if (s.demo && !q.skip) return renderSessionDemo(api, p, s, idx);
  const sst = s.setup && (s.setup.scope || s.setup.fg) ? Object.assign({}, s.setup.scope ? { scope: s.setup.scope } : null, s.setup.fg ? { fg: s.setup.fg } : null) : null;
  startRound(api, s.ex, { support: s.support, vary: s.vary, setup: sessionSetup(s.setup), st: sst, session: PR.session });
}
function renderSessionDemo(api, p, s, idx) {
  const d = C.demo(s.demo);
  const S = stage(api, { setup: d.setup, st: {} });
  const D = { i: 0, answered: null };
  const draw = (o = {}) => {
    applyDemoStep(S, d, D.i); S.compute();
    be(PR.view, head(`${p.title} · session ${idx + 1}`, s.t, s.note, `#/practice/lens.${p.id}`, p.title), S.nk.host,
      demoPanel(api, S, d, D, { rerender: draw, embedded: true, follow: s.ex, followHref: `#/practice/lens.${p.id}.${idx}?skip=1&fresh=1` }),
      l('div', { class: 'iv-row' }, W({ k: 'ses-skip', label: `Go to the round: ${EX.byId[s.ex].title}`, kind: 'is-quiet', href: `#/practice/lens.${p.id}.${idx}?skip=1&fresh=1` })));
    S.draw({ refit: o.refit !== false });
  };
  draw();
}

// ---------------------------------------------------------------- the round
function startRound(api, exId, { support, vary, seed, review = null, setup = null, st = null, session = null, keepSeed = false, from = null } = {}) {
  const ex = EX.byId[exId];
  if (!ex) return renderMissing(api, exId);
  stopRound(api, true);
  const prev = PR.round && PR.round.exId === exId ? PR.round : null;
  const rv = review ? Store.data.review.find((r) => r.id === review) : null;
  const lst = Object.assign(toolSt(), st || {}, { lens: null });
  if (rv && rv.context && rv.context.fg) lst.fg = rv.context.fg;
  const su = setup || (rv && rv.context && rv.context.setup) || (prev && prev.setup) || null;
  const m = model(api, lst, su);
  const ok = EX.available(ex, m);
  const sup = support != null ? support : prev ? prev.support : rv ? rv.support ?? 3 : ex.evidence === 'self-report' ? 0 : 1;
  const v = vary != null ? vary : prev ? prev.vary : rv?.vary ?? 0;
  const pending = !prev && PR.host?.resume;
  const resume = pending && pending.exId === exId && pending.support === sup && pending.vary === v && pending.ctx === PR.ctxKey ? pending : null;
  const sd = seed != null ? seed : keepSeed && prev ? prev.seed : resume?.seed ?? rv?.seed ?? 1 + Math.floor(Math.random() * 99999);
  let task = null;
  if (ok === true) { try { task = ex.make(m, { support: sup, vary: v, seed: sd }); } catch (e) { console.warn('Lenses: exercise failed', e); } }
  const S = stage(api, { setup: su, st: lst, onPress: (s, f) => { pressRound(api, s, f); return false; } });
  PR.round = { exId, ex, task, ok, m, S, support: sup, vary: v, seed: sd, setup: su, lst, review: rv ? rv.id : null, session: session || (prev && prev.session) || null, from: from || (prev && prev.from) || null, n: prev ? prev.n + 1 : 1, parent: prev ? prev.attemptId : null, heardModel: false, st: { picked: [], checked: false, revealed: false, choice: null, stage: 0, rating: null, result: null } };
  PR.round.host = PR.host;
  if (resume && task && JSON.stringify(resume.conditions) === JSON.stringify(task.conditions)) {
    PR.round.st.resume = resume.jam;
    PR.round.st.picked = resume.picked || [];
    PR.round.st.stage = resume.stage || 0;
    PR.round.st.revealed = !!resume.revealed;
    PR.round.heardModel = !!resume.heardModel;
  }
  drawRound(api, { refit: true });
}
function checkpointRound(r, J) {
  if (!r?.host || r.attemptId || !r.task) return;
  const jam = J && {
    wait:!!J.wait, bar:Math.max(0,J.bar < 0 ? J.offset || 0 : J.bar), landed:[...J.landed],
    taps:J.taps.map(({bar,good})=>({bar,good})),
  };
  if (jam) r.st.resume = jam;
  const count = r.task.bars || r.task.tapOrder?.length || 1;
  r.host.checkpoint({exId:r.exId,seed:r.seed,ctx:PR.ctxKey,support:r.support,vary:r.vary,
    conditions:r.task.conditions,jam:r.st.resume,heardModel:r.heardModel,revealed:r.st.revealed,
    picked:r.st.picked.slice(),stage:r.st.stage,count,answers:jam?.landed || []});
}
function stopRound(api, keep) {
  stop(api);
  const J = PR.jam;
  if (J) {
    checkpointRound(PR.round, J);
    // drop the jam's listeners and step timer too, or the next jam is judged twice (12 Dec audit)
    clearTimeout(J.stepTimer);
    if (J.offListen) { try { J.offListen(); } catch (e) {} }
    if (J.ownMic && window.IVListen) { try { window.IVListen.stop(); } catch (e) {} }
    try { api.audio.stopAll(); } catch (e) {}
    PR.jam = null;
  }
  if (!keep) PR.round = null;
}
function pressRound(api, s, f) {
  const r = PR.round;
  if (!r || !r.task) return;
  const t = r.task, st = r.st, p = { s, f };
  if (t.response === 'jam') { if (PR.jam) judgeJam(api, p); return; }
  if (!['tap', 'tapseq', 'play'].includes(t.response) || st.checked) return;
  const i = st.picked.findIndex((q) => q.s === s && q.f === f);
  if (t.response === 'tap' && i >= 0) st.picked.splice(i, 1);
  else if (!t.maxPicks || st.picked.length < t.maxPicks) st.picked.push(p);
  else { st.picked.shift(); st.picked.push(p); }
  checkpointRound(r);
  drawRound(api);
}
function sceneOfRound(r) {
  const m = r.m, t = r.task;
  let sc = t.scene ? t.scene(m, r.st) : LN.compose(m).scene;
  if (t.supportLens && r.support <= 1) {
    const mm = Object.assign({}, m, { lens: t.supportLens, chord: PR.jam && PR.jam.chord || m.chord, nextChord: PR.jam && PR.jam.next || m.nextChord });
    try { sc = LN.apply(mm).scene; } catch (e) {}
  }
  return sc;
}
function drawRound(api, { refit = false } = {}) {
  const r = PR.round;
  if (!r) return;
  const S = r.S, m = r.m, t = r.task, st = r.st;
  if (!t) {
    be(PR.view, head(`${r.ex.group}`, r.ex.title, r.ex.objective),
      l('p', { class: 'iv-ln-result is-other' }, r.ok === true ? 'Nothing to practice here in this key yet.' : `${r.ok}. Change the key or the tuning, or open the Fretboard to choose a hand position.`),
      l('div', { class: 'iv-row' }, W({ k: 'ln-open-tool', label: 'Open the Fretboard', icon: 'fretboard', href: '#/fretboard' }), W({ k: 'ln-ctx', label: 'Change key', kind: 'is-quiet', onClick: () => api.openContext() })));
    return;
  }
  const back = PR.back || (r.session ? `#/practice/lens.${r.session.pid}` : r.from && /^library\//.test(r.from) ? `#/${r.from}` : r.from === 'fretboard' ? '#/fretboard' : '#/practice');
  const backLabel = r.session ? C.program(r.session.pid).title : /^library/.test(r.from || '') ? 'Back to the reading' : r.from === 'fretboard' ? 'Fretboard' : 'Practice';
  const kicker = `${r.ex.group} · ${keyText(m)}${m.fg ? ` · ${fgText(m)}` : ''}${r.review ? ' · from memory' : ''}${r.session && r.session.transfer ? ' · new conditions' : ''}`;
  const resp = l('div', { class: 'iv-ln-response' });
  const doCheck = () => {
    const res = t.check(st);
    if (!res) return;
    if (res.advance) { st.stage = (st.stage || 0) + 1; st.picked = []; checkpointRound(r); api.announce && api.announce(res.text); drawRound(api); return; }
    st.checked = true; st.result = res;
    if (r.exId === 'E05') st.checkedTaps = true;
    if (st.checkedTaps || (r.ex.evidence !== 'self-report' && !(t.then === 'play' && res.ok && !r.host))) record(api,r,res);
    st.revealed = st.revealed || !res.ok;
    if (res.ok) haptic('snap'); // haptics v2: a right answer lands; a wrong one is told by sound and ink, not a buzz
    // the reveal: the answers light with their own sound, from where you touched
    if (t.answers && t.answers.length) S.hear({ events: t.answers.slice(0, 6).map((p, i) => ({ beat: i * 0.5, dur: 0.9, midi: m.inst.midiAt(p.s, p.f), pos: p, vel: 0.6 })) }, { bpm: 100, label: 'Answer' });
    drawRound(api);
  };
  if (!st.checked) {
    if (t.response === 'choose') {
      resp.append(l('div', { class: 'iv-ln-choices', role: 'group', 'aria-label': 'Answers' }, t.choices.map((c) => W({ k: `ch-${c.id}`, label: c.label, kind: `iv-ln-choice${st.choice === c.id ? ' is-picked' : ''}`, pressed: st.choice === c.id, onClick: () => { st.choice = c.id; haptic('snap'); drawRound(api); } }))),
        l('div', { class: 'iv-row' }, W({ k: 'check', label: 'Check', icon: icon('check'), kind: 'is-primary', disabled: !st.choice, onClick: doCheck })));
    } else if (t.response === 'play') {
      resp.append(l('p', { class: 'iv-note' }, 'Tap the notes in order to check your answer, or play on your instrument and rate yourself.'),
        l('div', { class: 'iv-row' }, W({ k: 'played', label: 'I played it', kind: 'is-primary', onClick: () => { st.checked = true; st.result = null; drawRound(api); } }),
          st.picked.length ? W({ k: 'check', label: 'Check my taps', onClick: doCheck }) : null,
          st.picked.length ? W({ k: 'clear', label: 'Clear', kind: 'is-quiet', onClick: () => { st.picked = []; checkpointRound(r); drawRound(api); } }) : null));
    } else if (t.response === 'jam') {
      resp.append(jamControls(api));
    } else {
      resp.append(l('p', { class: 'iv-note', 'aria-live': 'polite' }, t.response === 'tapseq' ? `Tap them in order. ${st.picked.length} tapped.` : `Tap on the neck. ${st.picked.length} picked; tap one again to take it back.`),
        l('div', { class: 'iv-row' }, W({ k: 'check', label: 'Check', kind: 'is-primary', disabled: !st.picked.length, onClick: doCheck }),
          st.picked.length ? W({ k: 'undo', label: 'Undo', kind: 'is-quiet', onClick: () => { st.picked.pop(); checkpointRound(r); drawRound(api); } }) : null,
          W({ k: 'reveal', label: 'Show me', kind: 'is-quiet', onClick: () => { st.revealed = true; checkpointRound(r); drawRound(api); } })));
    }
  } else {
    const res = st.result;
    if (res) resp.append(l('p', { class: `iv-ln-result ${res.ok ? 'is-ok' : res.unsure ? 'is-unsure' : 'is-other'}`, role: 'status' }, res.text));
    if (t.hearAfter) resp.append(l('div', { class: 'iv-row' }, W({ k: 'hear-after', label: 'Hear it', icon: 'play', onClick: () => S.hear({ events: t.hearAfter() }) })));
    if ((r.ex.evidence === 'self-report' || (t.then === 'play' && res && res.ok)) && !st.rating && !r.attemptId) {
      resp.append(l('p', { class: 'iv-note' }, t.then === 'play' ? 'Hear or play the bridge on your instrument, then rate how it went:' : 'How did it feel?'),
        t.then === 'play' && t.model ? l('div', { class: 'iv-row' }, W({ k: 'model-bridge', label: t.modelLabel || 'Hear the bridge', icon: 'play', kind: 'is-small', onClick: () => { r.heardModel = true; S.hear({ events: t.model() }, { bpm: api.context.get().tempo || 84, label: r.ex.title }); } })) : null,
        l('div', { class: 'iv-ln-choices', role: 'group', 'aria-label': 'How it went' }, ['Nailed it', 'Shaky', 'Needs work'].map((x) => W({ k: `rate-${x}`, label: x, kind: 'iv-ln-choice', onClick: () => { st.rating = x; haptic('snap'); record(api, r, st.result && st.result.of ? st.result : null, { rating: x }); drawRound(api); } }))));
    }
    if (st.result && !st.result.ok && !st.revealed && t.response !== 'choose' && t.response !== 'play') resp.append(W({ k: 'reveal2', label: 'Show the rest', kind: 'is-quiet', onClick: () => { st.revealed = true; drawRound(api); } }));
    if (r.attemptId || st.rating) {
      const nextSes = r.session && (() => { const p = C.program(r.session.pid); const i = p.sessions.findIndex((_, k) => !(Store.data.programs[p.id] || { done: [] }).done.includes(k)); return i >= 0 ? i : null; })();
      resp.append(l('div', { class: 'iv-row iv-ln-next' },
        W({ k: 'repeat', label: 'Again', icon: 'loop', onClick: () => startRound(api, r.exId, { keepSeed: true, setup: r.setup, st: r.lst }) }),
        W({ k: 'vary', label: 'Change one thing', icon: 'next', title: 'A new attempt with one condition changed', onClick: () => startRound(api, r.exId, { vary: r.vary + 1, setup: r.setup, st: r.lst }) }),
        r.support < 3 ? W({ k: 'less', label: 'Less help', kind: 'is-quiet', onClick: () => startRound(api, r.exId, { support: r.support + 1, setup: r.setup, st: r.lst }) }) : null,
        r.session && nextSes != null ? W({ k: 'next-ses', label: `Next session: ${C.program(r.session.pid).sessions[nextSes].t}`, kind: 'is-primary', href: `#/practice/lens.${r.session.pid}.${nextSes}?fresh=1` }) : null,
        W({ k: 'done', label: 'Done', kind: 'is-quiet', href: back, onClick: () => { resolve(api, m); } })));
    }
  }
  const prompt = t.response === 'jam' && (PR.jam?.wait ?? isWaitPrefOn())
    ? `Find ${t.thirds ? 'the third' : 'a chord tone'} for each chord in ${t.prog.map(c => c.symbol).join(' – ')}. Only your first try on each chord counts toward the score.`
    : t.prompt;
  be(PR.view,
    head(kicker, r.ex.title, null, back, backLabel),
    l('p', { class: 'iv-ln-prompt' }, prompt),
    r.session ? l('p', { class: 'iv-note' }, `${C.program(r.session.pid).title} · ${r.session.s.t}`) : null,
    l('div', { class: 'iv-row iv-ln-help' }, l('span', { class: 'iv-label' }, 'Help'),
      Ne({ k: 'ln-support', label: 'How much help', size: 'is-small', value: r.support, options: EX.SUPPORT.map((s, i) => ({ value: i, label: s })), onChange: (v) => startRound(api, r.exId, { support: v, keepSeed: true, setup: r.setup, st: r.lst }) }),
      t.model ? W({ k: 'model', label: t.modelLabel || 'Hear it', icon: 'play', onClick: () => { r.heardModel = true; checkpointRound(r); S.hear({ events: t.model() }, { bpm: api.context.get().tempo || 84, countIn: t.countIn ? 4 : 0, label: r.ex.title }); } }) : null,
      (t.models || []).map((x) => W({ k: `model-${x.id}`, label: x.label, icon: 'play', kind: 'is-quiet', onClick: () => { r.heardModel = true; S.hear({ events: x.events }, { bpm: (api.context.get().tempo || 84) + 10 }); } }))),
    S.nk.host,
    resp);
  const sc = sceneOfRound(r);
  const view = t.view || (m.fg ? LN.viewOf(m.fg.notes, 1, m) : { from: 0, to: 12 });
  // Name always hides the marked note. Find and Keep what stays can also
  // be studied with the labelled map before switching to a recall round.
  const question = !st.checked && !st.revealed && (
    (r.exId === 'E01' && (t.response === 'choose' || r.support >= 2)) ||
    (['E05','E06','E07','E13','E14'].includes(r.exId) && r.support >= 2));
  S.nk.show((sounding) => toUdf(m, sc, { label: plain(prompt), sounding, question }), view, { refit });
}
function record(api, r, result, extra = {}) {
  if (r.attemptId) return;
  const m = r.m;
  const selfRated = (r.ex.evidence === 'self-report' && !r.st.checkedTaps) || (extra.rating && !result?.of);
  const sameTask = !r.host || (r.support >= (r.host.support ?? 0) &&
    (r.exId !== 'E14' || !!r.task.thirds === !!(r.host.vary % 2)));
  const independent = !!(result?.of > 0 && Number.isFinite(result.got) && r.support >= 2
    && sameTask && !selfRated && !r.st.revealed && !r.heardModel);
  const kind = !independent ? 'guided' : r.review ? 'recall' : r.session?.transfer ? 'transfer' : 'independent';
  const rec = Store.addAttempt({
    exId: r.exId, title: r.ex.title, support: r.support, supportName: EX.SUPPORT[r.support], vary: r.vary, seed: r.seed, n: r.n, parent: r.parent,
    evidence: selfRated ? 'self-report' : r.st.checkedTaps ? 'measured' : r.ex.evidence,
    hosted:!!r.host,
    kind, independent, revealed: r.st.revealed, heardModel: r.heardModel, result: result ? { got: result.got, of: result.of, ok: result.ok, wrong: result.wrong || 0 } : null,
    rating: extra.rating || null, choice: r.st.choice || null, conditions: r.task.conditions, context: { fg: r.lst.fg, setup: r.setup }, key: keyText(m),
    session: r.session ? `${r.session.pid}:${r.session.idx}` : null, review: r.review,
  });
  r.attemptId = rec.id;
  if (r.review && independent) Store.dropReview(r.review);
  if (r.session) { Store.markSession(r.session.pid, r.session.idx, true); const p = C.program(r.session.pid); if ((Store.data.programs[p.id] || { done: [] }).done.length === p.sessions.length) resolve(api, m); }
  // F-013 unified SRS sync: write lens attempt outcome into interval.srs.v1 alongside Practice v4
  try {
    const res = rec.result;
    const got = res?.got || 0, of = res?.of || 0;
    const evidence = rec.revealed ? 'reveal' : selfRated ? 'self' : kind;
    const meta = { kind: evidence, source: 'lens', attemptId: rec.id, of, wait:!!result?.wait,
      attempt:{seed:r.seed,support:r.support,vary:r.vary,conditions:r.task.conditions,heardModel:!!r.heardModel,revealed:!!rec.revealed} };
    if (!r.host && typeof window !== 'undefined' && window.IVSRS && window.IVSRS.recordOutcome) {
      window.IVSRS.recordOutcome(`lens.${r.exId}`, 1, of > 0 ? got / of : null, meta);
    }
    dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'lens', id: `lens.${r.exId}`, got, ...meta } }));
    r.host?.checkpoint(null);
  } catch (e) {}
  return rec;
}

// ---------------------------------------------------------------- E14: land with the chord, over a loop (or No-Clock Wait Mode)
// The loop runs on the app's transport (audio clock); Wait Mode pauses the clock and fires the live Brain v2.8 chord on target hit.
function voiceChordMidis(c) {
  const root = 48 + mod(c.root.pc - 0, 12);
  const base = (c.ints || [0, 4, 7]).slice(0, 4).map((iv) => root + iv);
  if (base.length === 3) base.push(root + 12);
  return base;
}
function fireLiveBackingChord(api, c) {
  if (!c) return;
  const midis = voiceChordMidis(c);
  try {
    if (typeof window !== 'undefined' && window.IntervalBand && typeof window.IntervalBand.strum === 'function') {
      if (window.IntervalBand.unlock) window.IntervalBand.unlock();
      if (window.IntervalBand.strum(midis, 0, { dur: 1.85, vel: 0.74 })) return;
    }
  } catch (e) {}
  try { api.audio.playScore([{ midis, at: 0, len: 1.8, vel: 0.72 }], { tempo: 90, owner: 'Practice', label: c.symbol || 'Chord' }); } catch (e) {}
}
function isWaitPrefOn() {
  try { return !!(typeof window !== 'undefined' && ((window.IVWaitMode && window.IVWaitMode.isOn && window.IVWaitMode.isOn()) || window.__ivWaitMode)); } catch (e) { return false; }
}
function jamControls(api) {
  const r = PR.round, t = r.task, J = PR.jam;
  const waitOn = J ? !!J.wait : isWaitPrefOn();
  if (!J) {
    const resume = r.st.resume?.wait === waitOn;
    return l('div', null,
      l('p', { class: 'iv-note' }, waitOn
        ? `Wait mode · ${t.bars} chords, no clock. Tap the neck or use an instrument. Try again until you hear the chord.`
        : `${t.bars} bars, one chord a bar. A bar of count-in first.`),
      l('div', { class: 'iv-row' },
        W({ k: 'jam-go', label: resume ? 'Resume' : waitOn ? 'Start Wait mode' : 'Start the loop', icon: 'jam', kind: 'is-primary', onClick: () => (waitOn ? startWaitJam(api) : startJam(api)) }),
        W({ k: 'jam-wait-toggle', label: 'Wait (no clock)', kind: `is-quiet is-small${waitOn ? ' is-on' : ''}`, pressed: waitOn, onClick: () => {
          const nxt = !waitOn;
          if (typeof window !== 'undefined') {
            window.__ivWaitMode = nxt;
            if (window.IVWaitMode && window.IVWaitMode.set) window.IVWaitMode.set(nxt);
          }
          drawRound(api);
        } })));
  }
  if (J.wait) {
    return l('div', null,
      l('p', { class: 'iv-ln-jamnow', 'aria-live': 'polite' },
        `Chord ${J.bar + 1} of ${t.bars} · ${J.chord.symbol}${J.next ? ` · next ${J.next.symbol}` : ''}`,
        J.retry && !J.landed.has(J.bar) ? ` · Try again on ${J.chord.symbol}.` : '',
        l('span', { class: 'iv-ln-score' }, ` · resolved ${J.hits} of ${t.bars}`)),
      l('div', { class: 'iv-row' },
        W({ k: 'jam-hear-chord', label: `Hear ${J.chord ? J.chord.symbol : 'chord'}`, icon: 'play', kind: 'is-quiet is-small', onClick: () => fireLiveBackingChord(api, J.chord) }),
        window.IVListen && !['starting','live'].includes(window.IVListen.state) ? W({ k: 'jam-wait-listen', label: 'Use microphone', kind: 'is-quiet is-small',
          onClick: async () => {
            J.ownMic = true;
            const pending = window.IVListen.start();
            drawRound(api);
            const state = await pending;
            if (PR.jam !== J) return;
            if (state !== 'live') api.announce('Tap a note to continue without the microphone.');
            drawRound(api);
          } }) : J.ownMic && ['live','starting'].includes(window.IVListen?.state)
          ? W({k:'jam-wait-stop-listen',label:'Stop listening',kind:'is-small',onClick:()=>{
              window.IVListen.stop();
              J.ownMic=false;
              drawRound(api);
            }}) : null,
        W({ k: 'jam-stop', label: 'Stop', icon: 'stop', kind: 'is-quiet', onClick: () => endJam(api, true) })));
  }
  return l('div', null,
    l('p', { class: 'iv-ln-jamnow', 'aria-live': 'polite' }, J.bar < 0 ? 'Count-in…' : `Bar ${J.bar + 1} of ${t.bars}: ${J.chord ? J.chord.symbol : ''}${J.next ? ` · next ${J.next.symbol}` : ''}`, l('span', { class: 'iv-ln-score' }, ` · landed ${J.hits} of ${Math.max(0, J.bar + 1)}`)),
    l('div', { class: 'iv-row' }, W({ k: 'jam-stop', label: 'Stop', icon: 'stop', kind: 'is-quiet', onClick: () => endJam(api, true) })));
}
function bindJamLiveListeners(api, m) {
  const offs = [];
  const onMidi = (midi) => {
    if (!PR.jam || !(midi > 0)) return;
    const pc = mod(midi, 12);
    const cand = (m.fg ? m.fg.notes : []).find((n) => n.pc === pc) || (() => {
      for (let s = 0; s < m.tun.n; s++) for (let f = T.lowFret(m.tun, s); f <= Math.min(m.tun.frets, 12); f++) if (mod(T.midiAt(m.tun, s, f), 12) === pc) return { s, f };
      return null;
    })();
    if (cand) judgeJam(api, { s: cand.s, f: cand.f });
  };
  if (typeof window !== 'undefined' && window.IVListen && window.IVListen.on) {
    offs.push(window.IVListen.on((ev) => {
      if (ev?.type === 'note') onMidi(ev.midi);
      if (ev?.type === 'state' && PR.jam?.ownMic && PR.jam.wait) drawRound(api);
    }));
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    const fn = (e) => { if (e && e.detail && e.detail.type === 'noteOn') onMidi(e.detail.midi); };
    window.addEventListener('iv:listen', fn);
    offs.push(() => window.removeEventListener('iv:listen', fn));
  }
  return () => offs.forEach((f) => { try { f && f(); } catch (_) {} });
}
function startWaitJam(api) {
  const r = PR.round, t = r.task, m = r.m, prog = t.prog;
  const prev = r.st.resume?.wait ? r.st.resume : null, landed = new Set(prev?.landed || []);
  const bar = landed.size;
  PR.jam = { wait: true, bar, step: 0, barAt: performance.now(), hits:landed.size, landed, chord:prog[bar % prog.length], next:bar+1<t.bars ? prog[(bar+1) % prog.length] : null, taps:prev?.taps || [], offListen: null, stepTimer: 0 };
  if (bar === t.bars) return endJam(api,false);
  PR.jam.offListen = bindJamLiveListeners(api, m);
  drawRound(api);
}
function startJam(api) {
  const r = PR.round, t = r.task, m = r.m;
  const prog = t.prog;
  const voice = voiceChordMidis;
  const prev = r.st.resume?.wait === false ? r.st.resume : null, landed = new Set(prev?.landed || []);
  const offset = prev ? prev.bar + Number(landed.has(prev.bar)) : 0;
  const owner = PR.jam = { wait: false, offset, bar: -1, step: 0, barAt: 0, hits:landed.size, landed, chord: null, next: null, taps:prev?.taps || [], offListen: null };
  PR.jam.offListen = bindJamLiveListeners(api, m);
  const ok = api.audio.startTransport({
    owner: 'Practice', label: () => 'Target the Chord', beatsPerBar: 4, stepsPerBeat: 1, place: 'practice', href: location.hash,
    tempo: () => api.context.get().tempo || 84, followsTempo: true,
    steps(bar, step) {
      const b = bar ? bar - 1 + offset : -1; // one bar of count-in
      if (b < 0) return [{ drum: step === 0 ? 'accent' : 'click', vel: 0.6 }];
      if (b >= t.bars) return step === 0 && b === t.bars ? [{ midis: voice(prog[0]), dur: 2.6, vel: 0.5 }] : [];
      const c = prog[b % prog.length], out = [{ drum: step % 2 ? 'hat' : 'kick', vel: 0.45 }];
      if (step === 0) out.push({ midis: voice(c), dur: 2.2, vel: 0.5 });
      return out;
    },
    onStep(bar, step) {
      const J = PR.jam; if (J !== owner) return;
      const b = bar ? bar - 1 + offset : -1;
      if (b >= t.bars) { if (step === 3) endJam(api, false); return; }
      J.step = step;
      if (b === -1 && step === 3) { J.next = prog[offset % prog.length]; J.barAt = performance.now(); }
      if (step === 0 && b >= 0) { J.bar = b; J.barAt = performance.now(); J.chord = prog[b % prog.length]; J.next = prog[(b + 1) % prog.length]; if (J.landed.has(b)) J.hits = J.landed.size; checkpointRound(r,J); drawRound(api); }
    },
  });
  if (!ok) { if (PR.jam && PR.jam.offListen) PR.jam.offListen(); PR.jam = null; api.receipt && api.receipt({ text: 'Sound is off', detail: 'Turn sound on in Settings to play the loop.' }); }
  drawRound(api);
}
function judgeJam(api, p) {
  const J = PR.jam, r = PR.round;
  if (!J || !r) return;
  if (J.wait) {
    if (J.landed.has(J.bar)) return;
    if (r.task.judge(p, J.chord)) {
      J.landed.add(J.bar);
      J.hits = J.landed.size;
      J.taps.push({ bar: J.bar, p, good: true });
      checkpointRound(r,J);
      fireLiveBackingChord(api, J.chord);
      haptic('snap');
      drawRound(api);
      clearTimeout(J.stepTimer);
      J.stepTimer = setTimeout(() => {
        if (PR.jam !== J) return;
        const nb = J.bar + 1;
        if (nb >= r.task.bars) { endJam(api, false); return; }
        const prog = r.task.prog;
        J.bar = nb;
        J.retry = false;
        J.barAt = performance.now();
        J.chord = prog[nb % prog.length];
        J.next = nb + 1 < r.task.bars ? prog[(nb + 1) % prog.length] : null;
        drawRound(api);
      }, 650);
    } else {
      J.taps.push({ bar: J.bar, p, good: false });
      checkpointRound(r,J);
      if (!J.retry) { J.retry = true; drawRound(api); }
    }
    return;
  }
  const bpm = api.context.get().tempo || 84;
  const beatMs = 60000 / bpm;
  const elapsedBeats = J.barAt ? (performance.now() - J.barAt) / beatMs : 0;
  // Allow 0.45-beat anticipation before the next bar line
  if (J.bar >= 0 && !J.landed.has(J.bar) && r.task.judge(p, J.chord)) {
    J.landed.add(J.bar); J.hits = J.landed.size; J.taps.push({ bar: J.bar, p, good: true }); checkpointRound(r,J); drawRound(api);
    return;
  }
  const nextBar = J.bar < 0 ? J.offset || 0 : J.bar + 1;
  const nearBarLine = J.bar < 0 ? (J.step === 3 && elapsedBeats >= 0.55) : (elapsedBeats >= 3.55);
  if (nearBarLine && nextBar >= 0 && nextBar < r.task.bars && !J.landed.has(nextBar) && J.next && r.task.judge(p, J.next)) {
    J.landed.add(nextBar); J.hits = J.landed.size; J.taps.push({ bar: nextBar, p, good: true }); checkpointRound(r,J); drawRound(api);
    return;
  }
  if (J.bar >= 0) J.taps.push({ bar: J.bar, p, good: false });
}
function endJam(api, early) {
  const J = PR.jam, r = PR.round;
  if (!J || !r) return;
  clearTimeout(J.stepTimer);
  if (J.offListen) { try { J.offListen(); } catch (e) {} }
  if (J.ownMic && window.IVListen) { try { window.IVListen.stop(); } catch (e) {} }
  const wasWait = !!J.wait;
  PR.jam = null;
  if (!wasWait) { try { api.audio.stopAll(); } catch (e) {} }
  if (early) {
    checkpointRound(r,J);
    drawRound(api);
    return;
  }
  const of = r.task.bars;
  r.st.checked = true;
  const misses = new Set(J.taps.filter(t => !t.good).map(t => t.bar));
  const got = wasWait ? [...J.landed].filter(bar => !misses.has(bar)).length : J.hits;
  const text = wasWait ? `Resolved ${J.hits} of ${of} chords. First try on ${got}.` :
      `Chord tone in ${J.hits} of ${of} bars.${J.hits < of ? ' Watch the chord sounding now and tap one of its notes.' : ''}`;
  r.st.result = { got, of, ok: got >= Math.ceil(of * 0.75), text, wait:wasWait };
  record(api,r,r.st.result);
  // Wait is untimed. A target tap is not an improvised phrase or a guide-tone test.
  resolve(api, r.m);
  drawRound(api);
}

