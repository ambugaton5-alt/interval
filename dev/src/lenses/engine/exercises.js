/* Interval · Lenses — sixteen exercise contracts on one round runner
   Each exercise makes a task: a prompt, a board scene for the chosen support level, valid answers and a check.
   One Support dial for everything: Full → Landmarks → Start only → Blank (the player sets it).
   Screen answers are measured; playing on the guitar is self-report. Repeat makes a new attempt. */
(function (IL) {
  'use strict';
  const T = IL.T, F = IL.F, LN = IL.Lenses;
  const { mod } = T;
  const id = T.posId;
  const SUPPORT = ['Full', 'Landmarks', 'Start only', 'Blank'];
  const rnd = (seed) => { let x = seed || 1; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
  const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
  const note = (m, p) => F.noteAt(m, p.s, p.f);
  const nm = (m, midi) => T.midiName(midi, T.spellPc(m.key, midi));
  const pcName = (m, pc) => T.spName(T.spellPc(m.key, pc));
  const empty = () => ({ notes: [], regions: [], hulls: [], links: [], steps: [], badges: [], annotations: [] });
  const tok = (m, n, extra) => LN.token(m, n, extra);
  const has = (list, p) => list.some((q) => q.s === p.s && q.f === p.f);
  const picked = (st, p) => has(st.picked, p);

  // shared scene pieces --------------------------------------------------------
  // The string name gives away the pitch of an open string.
  function questionPlace(tun, s, f) {
    const open = f === (tun.starts?.[s] || 0);
    return `String ${tun.n - s}, ${open ? 'open' : 'fret ' + f}`;
  }
  function labelledRegion(m, sc, range, strings, support, opts = {}) {
    for (const s of strings) for (let f = range[0]; f <= range[1]; f++) {
      const n = note(m, { s, f });
      if (!m.key.has(n.midi)) continue;
      if (support === 0) sc.notes.push(tok(m, n, { kind: n.degIndex === 0 ? 'tonic' : 'ghost', label: LN.label({ ...m, labels: opts.labels || 'notes' }, n) }));
      else if (support === 1 && n.degIndex === 0) sc.notes.push(tok(m, n, { label: LN.label({ ...m, labels: 'notes' }, n) }));
    }
  }
  function showPicked(m, sc, st, ok) {
    for (const p of st.picked) {
      const n = note(m, p);
      const good = ok ? ok(p) : null;
      const t = tok(m, n, { kind: 'note', ring: 'picked', label: st.checked ? LN.label({ ...m, labels: 'notes' }, n) : '' });
      if (st.checked && good === false) Object.assign(t, { kind: 'chromatic', ring: 'wrong' });
      const i = sc.notes.findIndex((x) => x.s === p.s && x.f === p.f);
      if (i >= 0) sc.notes[i] = Object.assign(sc.notes[i], t); else sc.notes.push(t);
    }
  }
  function revealAll(m, sc, answers, st) {
    for (const p of answers) if (!picked(st, p)) sc.notes.push(tok(m, note(m, p), { kind: 'target', label: LN.label({ ...m, labels: 'notes' }, note(m, p)) }));
  }
  const scoreSet = (st, answers) => {
    const got = st.picked.filter((p) => has(answers, p)).length;
    const wrong = st.picked.filter((p) => !has(answers, p)).length;
    return { got, of: answers.length, wrong };
  };
  const view = (m, list, pad = 1) => LN.viewOf(list, pad, m);

  const X = [];
  const def = (o) => { X.push(o); return o; };

  // E01 Name or find -------------------------------------------------------------
  def({
    id: 'E01', group: 'Location', title: 'Name or find', objective: 'Find every copy of a note inside a small window, or name a marked one.',
    response: 'tap', evidence: 'measured', demo: 'D03', lens: 'roots',
    make(m, { support, seed, vary }) {
      const r = rnd(seed);
      const mode = vary % 2 ? 'name' : 'find';
      const s0 = pick(r, [0, 1, 2, 3]), strings = [s0, s0 + 1, s0 + 2].filter((s) => s < m.tun.n);
      const a = m.fg ? Math.max(0, m.fg.frame.from - 1) : Math.floor(r() * 6);
      const range = [a, Math.min(m.tun.frets, a + 5)];
      const cands = [];
      for (const s of strings) for (let f = range[0]; f <= range[1]; f++) if (T.playable(m.tun, s, f) && m.key.has(T.midiAt(m.tun, s, f))) cands.push({ s, f });
      if (mode === 'find') {
        // trust v1: one candidate names the note. Two separate picks took the string from one place and the fret from
        // another, which could ask for a note outside the key with nowhere to find it (audit, 4 Dec 2026).
        const asked = pick(r, cands);
        const pc = mod(T.midiAt(m.tun, asked.s, asked.f), 12);
        const answers = cands.filter((p) => mod(T.midiAt(m.tun, p.s, p.f), 12) === pc);
        const landmarks = cands.filter((p) => !has(answers, p));
        const anchor = landmarks.find((p) => mod(T.midiAt(m.tun, p.s, p.f), 12) === m.key.tpc) || landmarks[0];
        return {
          prompt: `Find every ${pcName(m, pc)} on the ${strings.map((s) => T.stringName(m.tun, s)).join(', ')} strings, ${range[0] === 0 ? 'open' : 'fret ' + range[0]} to ${range[1]}.`,
          response: 'tap', conditions: { pc, strings, range, mode },
          view: { from: range[0], to: range[1] },
          scene(mm, st) {
            const sc = empty();
            sc.regions.push({ id: 'w', from: range[0], to: range[1], s: strings[0], s2: strings[strings.length - 1], tone: 'sel' });
            sc.isolate = new Set(strings);
            if (support <= 1) labelledRegion(m, sc, range, strings, support);
            if (support === 2 && anchor) sc.notes.push(tok(m, note(m, anchor), { label: LN.label({ ...m, labels: 'notes' }, note(m, anchor)) }));
            showPicked(m, sc, st, (p) => has(answers, p));
            if (st.revealed) revealAll(m, sc, answers, st);
            return sc;
          },
          check(st) { const sc = scoreSet(st, answers); return { ...sc, ok: sc.of > 0 && sc.got === sc.of && !sc.wrong, text: sc.of > 0 && sc.got === sc.of && !sc.wrong ? (sc.of === 1 ? `Yes! The only ${pcName(m, pc)} in this window.` : `All ${sc.of}! That’s every ${pcName(m, pc)} in this window.`) : `${sc.got} of ${sc.of} found${sc.wrong ? `, and ${sc.wrong} tap${sc.wrong > 1 ? 's that weren’t' : ' that wasn’t'} ${pcName(m, pc)}` : sc.of - sc.got ? `. ${sc.of - sc.got} more to go` : ''}.` }; },
          answers,
        };
      }
      const target = pick(r, cands);
      const place = questionPlace(m.tun, target.s, target.f);
      const tn = note(m, target);
      const letters = m.key.degrees.map((d) => T.spName(d.sp));
      return {
        prompt: `Name the marked note. ${place}.`, response: 'choose', conditions: { target, mode },
        view: { from: range[0], to: range[1] },
        choices: letters.map((l) => ({ id: l, label: l })), answer: T.spName(tn.sp),
        scene(mm, st) {
          const sc = empty();
          if (support <= 1) labelledRegion(m, sc, range, strings, support);
          // A landmark can be the note being asked for. Keep both its ink
          // and its accessible name out of the scene until Check.
          sc.numberStrings = !st.checked;
          sc.notes = sc.notes.filter((n) => !(n.s === target.s && n.f === target.f));
          sc.notes.push(st.checked
            ? tok(m, tn, { kind: 'target', label: LN.label({ ...m, labels: 'notes' }, tn) })
            : { ...target, kind: 'target', label: '?', title: place });
          return sc;
        },
        check(st) { const ok = st.choice === T.spName(tn.sp); return { got: ok ? 1 : 0, of: 1, ok, text: ok ? `Yes! ${nm(m, tn.midi)}.` : st.choice ? `Not ${st.choice}. This one is ${nm(m, tn.midi)}.` : `This one is ${nm(m, tn.midi)}.` }; },
      };
    },
  });

  // E02 Exact unison --------------------------------------------------------------
  def({
    id: 'E02', group: 'Location', title: 'Exact unison', objective: 'Hear a pitch, then find another place with exactly that pitch.',
    response: 'tap', evidence: 'measured', demo: 'D01', lens: 'same',
    make(m, { support, seed }) {
      const r = rnd(seed);
      const pool = [];
      for (let s = 0; s < m.tun.n; s++) {
        const lo = T.lowFret(m.tun, s);
        for (let f = lo; f <= Math.max(lo, 9 + (m.tun.capo || 0)); f++) {
          if (f > m.tun.frets) continue;
          const u = T.positionsOfMidi(m.tun, T.midiAt(m.tun, s, f), [m.tun.capo, Math.min(m.tun.frets, 12 + (m.tun.capo || 0))]);
          if (u.length >= 3) pool.push({ s, f });
        }
      }
      const e3 = { s: Math.min(2, m.tun.n - 1), f: Math.max(2, T.lowFret(m.tun, Math.min(2, m.tun.n - 1))) };
      const anchor = seed === 1 && m.tun.id === 'standard' && !m.tun.capo ? e3 : pick(r, pool.length ? pool : [e3]);
      const midi = T.midiAt(m.tun, anchor.s, anchor.f);
      const hiF = Math.min(m.tun.frets, 12 + (m.tun.capo || 0));
      const answers = T.positionsOfMidi(m.tun, midi, [m.tun.capo, hiF]).filter((p) => !(p.s === anchor.s && p.f === anchor.f));
      const octaves = T.positionsOfPc(m.tun, midi, [m.tun.capo, hiF]).filter((p) => T.midiAt(m.tun, p.s, p.f) !== midi);
      const an = note(m, anchor);
      return {
        prompt: `Hear ${nm(m, midi)} on the ${T.placeText(m.tun, anchor)}. Find another place with exactly this pitch.`,
        response: 'tap', conditions: { anchor, midi }, view: { from: 0, to: 12 },
        model: () => [{ beat: 0, dur: 1.5, midi, pos: anchor }],
        scene(mm, st) {
          const sc = empty();
          sc.notes.push(tok(m, an, { kind: 'note', ring: 'unison', emph: true, reg: support <= 2 ? nm(m, midi) : '' }));
          if (support <= 1) for (const p of answers.concat(octaves)) sc.notes.push(tok(m, note(m, p), { kind: 'ghost', label: T.spName(T.spellPc(m.key, midi)), reg: support === 0 ? nm(m, T.midiAt(m.tun, p.s, p.f)) : '' }));
          showPicked(m, sc, st, (p) => has(answers, p));
          if (st.revealed) revealAll(m, sc, answers, st);
          return sc;
        },
        check(st) {
          const sc = scoreSet(st, answers);
          const oct = st.picked.filter((p) => has(octaves, p));
          return { ...sc, ok: sc.got > 0 && !sc.wrong, text: sc.got ? `${sc.got === 1 ? 'Found one' : `Found ${sc.got}`}: exact unison${sc.got > 1 ? 's' : ''}.${oct.length ? ` ${oct.map((p) => nm(m, T.midiAt(m.tun, p.s, p.f))).join(', ')} is an octave away: same letter, different pitch.` : ''}` : oct.length ? `Close: ${oct.map((p) => nm(m, T.midiAt(m.tun, p.s, p.f))).join(', ')} is the same letter an octave away.` : 'Not this one. Listen again and compare.' };
        },
        answers,
      };
    },
  });

  // E03 Octave relay ---------------------------------------------------------------
  def({
    id: 'E03', group: 'Location', title: 'Octave relay', objective: 'Climb from one octave to the next on different strings.',
    response: 'tap', evidence: 'measured', lens: 'roots',
    make(m, { support, seed, vary }) {
      const r = rnd(seed);
      const pc = vary ? pick(r, m.key.degrees).pc : m.key.tpc;
      const start = T.positionsOfPc(m.tun, pc, [m.tun.capo, 7]).sort((a, b) => T.midiAt(m.tun, a.s, a.f) - T.midiAt(m.tun, b.s, b.f))[0];
      const m0 = T.midiAt(m.tun, start.s, start.f);
      const targets = [m0 + 12, m0 + 24].filter((x) => T.positionsOfMidi(m.tun, x, [m.tun.capo, 15]).length);
      return {
        prompt: `Start on ${nm(m, m0)} (${T.placeText(m.tun, start)}). Find ${targets.map((x) => nm(m, x)).join(', then ')}.`,
        response: 'tap', conditions: { start, pc }, view: { from: 0, to: 15 }, stages: targets.length,
        model: () => [m0].concat(targets).map((x, i) => ({ beat: i, dur: 1, midi: x, pos: i ? null : start })),
        scene(mm, st) {
          const sc = empty();
          sc.notes.push(tok(m, note(m, start), { emph: true, reg: nm(m, m0) }));
          if (support <= 1) for (const p of T.positionsOfPc(m.tun, pc, [m.tun.capo, 15])) if (!(p.s === start.s && p.f === start.f)) sc.notes.push(tok(m, note(m, p), { kind: 'ghost', label: support === 0 ? nm(m, T.midiAt(m.tun, p.s, p.f)) : '' }));
          st.picked.forEach((p, i) => { const ok = targets[i] === T.midiAt(m.tun, p.s, p.f); sc.notes.push(tok(m, note(m, p), { ring: st.checked ? (ok ? 'picked' : 'wrong') : 'picked', reg: st.checked ? nm(m, T.midiAt(m.tun, p.s, p.f)) : '' })); });
          const chain = [start].concat(st.picked);
          if (support === 0 && chain.length > 1) sc.links.push({ id: 'ch', kind: 'octave', points: chain });
          if (st.revealed) targets.forEach((x) => T.positionsOfMidi(m.tun, x, [m.tun.capo, 15]).forEach((p) => sc.notes.push(tok(m, note(m, p), { kind: 'target', label: nm(m, x) }))));
          return sc;
        },
        maxPicks: targets.length,
        check(st) {
          const seen = new Set([start.s]);
          let got = 0, sameStr = false;
          st.picked.forEach((p, i) => {
            if (T.midiAt(m.tun, p.s, p.f) === targets[i]) {
              if (seen.has(p.s)) sameStr = true;
              else { seen.add(p.s); got++; }
            }
          });
          const ok = got === targets.length && targets.length > 0;
          const okText = targets.length === 1 ? 'Octave found on a different string.' : 'Both octaves found, on different strings.';
          const failText = sameStr
            ? `${got} of ${targets.length}. Find each octave on a different string, not twelve frets up the same one.`
            : `${got} of ${targets.length}. An octave is twelve semitones: check the register, not just the letter.`;
          return { got, of: targets.length, ok, text: ok ? okText : failText };
        },
      };
    },
  });

  // E04 Predict the seam -------------------------------------------------------------
  def({
    id: 'E04', group: 'Location', title: 'Predict the seam', objective: 'Predict where an interval lands on the next string before it is revealed.',
    response: 'tap', evidence: 'measured', demo: 'D02', lens: 'seam',
    make(m, { support, seed, vary }) {
      const r = rnd(seed);
      const ivs = [{ semis: 5, name: 'perfect fourth', step: 1 }, { semis: 12, name: 'octave', step: 2 }];
      const iv = ivs[vary % 2];
      let lowS = 0, f = 2, tm = 60, ts = 1, tf = 2;
      for (let tries = 0; tries < 24; tries++) {
        const sPool = iv.step === 1 ? [3, 3, 2, 4, 1, 0].filter((s) => s + 1 < m.tun.n) : [2, 3, 1, 0].filter((s) => s + 2 < m.tun.n);
        lowS = pick(r, sPool.length ? sPool : [0]);
        const loLow = T.lowFret(m.tun, lowS);
        f = Math.max(loLow, (m.tun.capo || 0) + 2) + Math.floor(r() * 5);
        tm = T.midiAt(m.tun, lowS, f) + iv.semis;
        ts = lowS + iv.step;
        tf = tm - m.tun.open[ts];
        if (f <= m.tun.frets && tf >= T.lowFret(m.tun, ts) && tf <= m.tun.frets) break;
      }
      const a = { s: lowS, f };
      const answers = [{ s: ts, f: tf }];
      const pairText = Array.from({ length: iv.step }, (_, k) => `${T.stringName(m.tun, lowS + k)}–${T.stringName(m.tun, lowS + k + 1)} ${m.tun.open[lowS + k + 1] - m.tun.open[lowS + k]}`).join(', ');
      return {
        prompt: `The ${iv.name} above ${nm(m, T.midiAt(m.tun, lowS, f))} (${T.placeText(m.tun, a)}), on the ${T.stringLabel(m.tun, ts)}. Predict the fret, then check.`,
        response: 'tap', conditions: { a, iv: iv.semis }, view: { from: Math.max(0, f - 2), to: f + 5 }, maxPicks: 1,
        model: () => [{ beat: 0, dur: 1, midi: T.midiAt(m.tun, lowS, f), pos: a }, { beat: 1.2, dur: 1.5, midi: tm, pos: null }],
        scene(mm, st) {
          const sc = empty();
          sc.notes.push(tok(m, note(m, a), { kind: 'note', emph: true }));
          sc.isolate = new Set([lowS, ts]);
          if (support === 0) sc.annotations.push({ id: 'hint', at: { s: ts, f: f }, text: `string gap: ${pairText} semitones`, side: 'above' });
          if (support <= 1) for (let s = 0; s < m.tun.n - 1; s++) { const d = m.tun.open[s + 1] - m.tun.open[s]; sc.badges.push({ id: 'g' + s, text: d === 5 ? 'P4' : d === 4 ? 'M3' : String(d), at: { s: s + 0.5, f: 0 }, tone: d === 5 ? '' : 'seam' }); }
          showPicked(m, sc, st, (p) => has(answers, p));
          if (st.checked) sc.links.push({ id: 'ans', kind: 'route', a, b: answers[0], arrow: true, label: (tf - f >= 0 ? '+' : '') + (tf - f) + ' fret' + (Math.abs(tf - f) === 1 ? '' : 's') });
          if (st.revealed || st.checked) revealAll(m, sc, answers, st);
          return sc;
        },
        check(st) {
          const ok = has(answers, st.picked[0] || {});
          const diff = tf - f;
          const why = iv.step === 1 ? (diff === 0 ? 'These strings are a fourth apart, so the fourth sits on the same fret.' : `These strings are only ${m.tun.open[ts] - m.tun.open[lowS]} semitones apart, so the fourth sits ${diff} fret${Math.abs(diff) === 1 ? '' : 's'} higher.`) : `Two string gaps add up to ${m.tun.open[ts] - m.tun.open[lowS]} semitones; the octave needs 12, so it sits ${diff} frets along.`;
          return { got: ok ? 1 : 0, of: 1, ok, text: `${ok ? 'Right.' : `It's fret ${tf}.`} ${why}` };
        },
        answers,
      };
    },
  });

  // E05 Play this fingering -----------------------------------------------------------
  def({
    id: 'E05', group: 'Fingering', title: 'Play this fingering', objective: 'Hear a short route after a count-in, then play it.',
    response: 'play', evidence: 'self-report', lens: null, needsFingering: true,
    make(m, { support, vary }) {
      const fg = m.fg;
      const dir = vary % 2 ? 'down' : 'up';
      const ids = (dir === 'down' ? fg.down : fg.up).slice(0, 8);
      const route = ids.map((x) => note(m, T.parsePos(x)));
      const fingerOf = (p) => (fg.notes.concat((fg.shifts || []).flatMap((s) => s.options)).find((n) => n.s === p.s && n.f === p.f) || {}).finger;
      return {
        prompt: `Play ${dir === 'down' ? 'down' : 'up'} the first ${route.length} notes of ${fg.name.toLowerCase()} after the count-in.`, response: 'play', conditions: { fg: fg.id, dir, len: route.length },
        view: LN.viewOf(fg.notes, 1, m), countIn: 4, tapOrder: route,
        model: () => route.map((n, i) => ({ beat: i, dur: 1, midi: n.midi, pos: { s: n.s, f: n.f } })),
        scene(mm, st) {
          const sc = empty();
          route.forEach((n, i) => {
            const show = support <= 1 || (support === 2 && i === 0) || (support === 1 && n.degIndex === 0);
            if (support === 1 && n.degIndex !== 0 && i) return;
            if (!show) return;
            sc.notes.push(tok({ ...m, labels: support === 0 ? 'fingers' : m.labels }, Object.assign(n, { finger: fingerOf(n) }), support === 0 ? {} : { label: n.degIndex === 0 ? LN.label(m, n) : '' }));
          });
          if (support === 0) sc.links.push({ id: 'r', kind: 'route', points: route.map((n) => ({ s: n.s, f: n.f })), arrow: true });
          sc.regions.push({ id: 'A', from: fg.frame.from, to: fg.frame.to, tone: 'sel' });
          st.picked.forEach((p) => sc.notes.push(tok(m, note(m, p), { ring: 'picked' })));
          return sc;
        },
        check(st) {
          if (!st.picked.length) return null;
          const got = st.picked.filter((p, i) => route[i] && p.s === route[i].s && p.f === route[i].f).length;
          return { got, of: route.length, ok: got === route.length, text: `Tapped ${got} of ${route.length} in order.` };
        },
      };
    },
  });

  // E06 Find the doorway --------------------------------------------------------------
  def({
    id: 'E06', group: 'Fingering', title: 'Find the doorway', objective: 'Locate the shared landmark between two fingerings, then play the bridge through it.',
    response: 'tap', evidence: 'measured', demo: 'D04', lens: null, needsNeighbour: true,
    make(m, { support, vary }) {
      const br = vary % 2 ? m.br.cross : m.br.horizontal;
      if (!br) return null;
      const answers = (br.overlap || []).map(T.parsePos);
      const strs = br.kind === 'cross' ? br.strings : [br.string];
      const tIdx = br.target ? br.events.findIndex((e) => `${e.s}:${e.f}` === br.target) : -1;
      const fwdEvents = tIdx >= 1 ? br.events.slice(0, tIdx + 1) : br.events;
      return {
        prompt: `Where do these two fingerings share a note on the ${strs.map((s) => T.stringLabel(m.tun, s)).join(' or ')}? Tap the doorway, then play the bridge.`,
        response: 'tap', conditions: { bridge: br.id }, view: LN.viewOf(m.fg.notes.concat(m.nb.notes), 1, m),
        model: () => fwdEvents.map((e, i) => ({ beat: i, dur: 1, midi: e.midi, pos: { s: e.s, f: e.f } })), modelLabel: 'Hear the bridge',
        scene(mm, st) {
          const sc = empty();
          sc.regions.push({ id: 'A', from: m.fg.frame.from, to: m.fg.frame.to, tone: 'sel' }, { id: 'B', from: m.nb.frame.from, to: m.nb.frame.to, tone: 'nb' });
          if (support === 0) {
            m.fg.notes.forEach((n) => { if (strs.includes(n.s)) sc.notes.push(tok(m, n)); });
            m.nb.notes.forEach((n) => { if (strs.includes(n.s) && !has(sc.notes, n)) sc.notes.push(tok(m, n, { tone: 'b' })); });
          } else if (support === 1) fwdEvents.forEach((e) => { if (!has(sc.notes, e)) sc.notes.push(tok(m, e)); });
        else if (support === 2 && !has(answers,T.parsePos(br.entry))) sc.notes.push(tok(m, note(m, T.parsePos(br.entry))));
          sc.isolate = new Set(strs);
          showPicked(m, sc, st, (p) => has(answers, p));
          if (st.checked) sc.links.push({ id: 'b', kind: 'route', points: fwdEvents.map((e) => ({ s: e.s, f: e.f })), arrow: true });
          if (st.revealed) revealAll(m, sc, answers, st);
          return sc;
        },
        check(st) {
          const sc = scoreSet(st,answers), ok = sc.got > 0 && !sc.wrong;
          return { got:Number(ok), of:1, wrong:sc.wrong, ok, text:ok
            ? `That's the doorway: ${answers.map((p) => T.placeText(m.tun, p)).join(' and ')} belongs to both. Now play the bridge through it.`
            : `The shared note is ${answers.map((p) => T.placeText(m.tun, p)).join(' or ')}.` };
        },
        then: 'play', answers,
      };
    },
  });

  // E07 Cross and return --------------------------------------------------------------
  def({
    id: 'E07', group: 'Fingering', title: 'Cross and return', objective: 'Reach a degree in the next region and come back a different way.',
    response: 'tapseq', evidence: 'measured', lens: null, needsNeighbour: true,
    make(m, { support, seed, vary }) {
      const r = rnd(seed);
      const degs = m.key.degrees.filter((d) => d.i !== 0 && m.nb.notes.some(n=>n.pc === d.pc && !has(m.fg.notes,n)));
      if (!degs.length) return null;
      const target = pick(r, degs);
      const startDeg = vary % 2 ? m.key.degrees[Math.min(2, m.key.degrees.length - 1)] : m.key.degrees[0];
      const inB = m.nb.notes.filter((n) => n.pc === target.pc && !m.fg.notes.some((a) => a.s === n.s && a.f === n.f));
      const tonicsA = m.fg.notes.filter((n) => n.degIndex === 0);
      const startsA = m.fg.notes.filter((n) => n.pc === startDeg.pc);
      const inHome = (n) => !!n && m.fg.notes.some((a) => a.s === n.s && a.f === n.f);
      return {
        prompt: `Start on degree ${startDeg.label} in the home fingering. Reach the named target ${target.label} (${T.spName(target.sp)}) in the neighbour, come back by at least one position you didn’t use on the way out, and finish on a root in the home fingering.`,
        response: 'tapseq', conditions: { target: target.label, start: startDeg.label }, view: LN.viewOf(m.fg.notes.concat(m.nb.notes), 1, m),
        scene(mm, st) {
          const sc = empty();
          sc.regions.push({ id: 'A', from: m.fg.frame.from, to: m.fg.frame.to, tone: 'sel' }, { id: 'B', from: m.nb.frame.from, to: m.nb.frame.to, tone: 'nb' });
          if (support === 0) { m.fg.notes.forEach((n) => sc.notes.push(tok(m, n, { kind: n.degIndex === 0 ? 'tonic' : 'ghost' }))); m.nb.notes.forEach((n) => { if (!has(sc.notes, n)) sc.notes.push(tok(m, n, { kind: n.pc === target.pc ? 'target' : 'ghost' })); }); }
          else if (support === 1) {
            tonicsA.forEach((n) => sc.notes.push(tok(m, n, { kind: 'tonic' })));
            startsA.forEach((n) => { if (!has(sc.notes, n)) sc.notes.push(tok(m, n)); });
            inB.forEach((n) => sc.notes.push(tok(m, n, { kind: 'target' })));
          }
          else if (support === 2) startsA.slice(0, 1).forEach((n) => sc.notes.push(tok(m, n)));
          st.picked.forEach((p) => { const i = sc.notes.findIndex((x) => x.s === p.s && x.f === p.f); const t = tok(m, note(m, p), { ring: 'picked' }); if (i >= 0) sc.notes[i] = t; else sc.notes.push(t); });
          if (st.picked.length > 1) sc.links.push({ id: 'path', kind: 'route', points: st.picked, arrow: true });
          return sc;
        },
        check(st) {
          const ns = st.picked.map((p) => note(m, p));
          const problems = [];
          if (ns.length < 4) problems.push('make the path at least four notes');
          if (ns.some((n) => !m.key.has(n.midi))) problems.push('stay inside the scale');
          if (ns[0] && (ns[0].pc !== startDeg.pc || !inHome(ns[0]))) problems.push(`start on a ${startDeg.label} in the home fingering`);
          const ti = ns.findIndex((n) => n.pc === target.pc && inB.some((b) => b.s === n.s && b.f === n.f));
          if (ti < 0) problems.push(`reach a ${target.label} in the neighbour`);
          const last = ns[ns.length - 1];
          if (last && (last.degIndex !== 0 || !inHome(last))) problems.push('finish on a root in the home fingering');
          if (ti > 0) { const out = new Set(st.picked.slice(0, ti).map(id)); const back = st.picked.slice(ti + 1); if (back.length && back.every((p) => out.has(id(p)))) problems.push('come back by different notes'); }
          const ok = !problems.length;
          return { got: ok ? 1 : 0, of: 1, ok, text: ok ? 'A real round trip: out through the doorway, back another way.' : `Almost. To finish: ${problems.join('; ')}.` };
        },
      };
    },
  });

  // E08 Choose a shift ----------------------------------------------------------------
  def({
    id: 'E08', group: 'Fingering', title: 'Choose a shift', objective: 'Compare two ways to finger the same phrase and keep the one that suits your hand.',
    response: 'choose', evidence: 'self-report', lens: 'routes', needsFingering: true,
    make(m) {
      let fg = m.fg;
      if (!fg.shifts || !fg.shifts.some((s) => s.options.length > 1)) { const alt = F.atlas(m).compact.find((x) => x.shifts.some((s) => s.options.length > 1)); if (alt) fg = alt; }
      const sh = (fg.shifts || []).find((s) => s.options.length > 1);
      if (!sh) return null;
      const all = fg.notes.concat(fg.shifts.flatMap((s) => s.options));
      const route = fg.up.map((x) => all.find((n) => id(n) === x));
      const k = route.findIndex((n) => n.midi === sh.midi);
      const ph = route.slice(Math.max(0, k - 2), k + 3);
      const optA = sh.options.find((o) => o.lane === 'pinky') || sh.options[0];
      const optB = sh.options.find((o) => o !== optA);
      const realise = (o) => ph.map((n) => (n.midi === sh.midi ? o : n));
      const A = realise(optA), B = realise(optB);
      return {
        prompt: `Same five pitches, two hands. Hear both, then choose the one you'd rather practice.`, response: 'choose', conditions: { fg: fg.id, midi: sh.midi },
        view: LN.viewOf(A.concat(B), 1, m), fgOverride: fg,
        choices: [{ id: 'A', label: `${optA.lane === 'pinky' ? 'Pinky reach' : 'Index reach'} (${T.placeText(m.tun, optA)})` }, { id: 'B', label: `${optB.lane === 'pinky' ? 'Pinky reach' : 'Index reach'} (${T.placeText(m.tun, optB)})` }],
        models: [{ id: 'A', label: 'Hear A', events: A.map((n, i) => ({ beat: i * 0.8, dur: 0.8, midi: n.midi, pos: { s: n.s, f: n.f } })) }, { id: 'B', label: 'Hear B', events: B.map((n, i) => ({ beat: i * 0.8, dur: 0.8, midi: n.midi, pos: { s: n.s, f: n.f } })) }],
        scene(mm, st) {
          const sc = empty();
          A.forEach((n) => sc.notes.push(tok({ ...m, labels: 'fingers' }, n, {})));
          sc.notes.push(tok({ ...m, labels: 'fingers' }, optB, { tone: 'a' }));
          sc.links.push({ id: 'a', kind: 'route', points: A.map((n) => ({ s: n.s, f: n.f })), arrow: true, dim: st.choice === 'B' });
          sc.links.push({ id: 'b', kind: 'spine', points: B.map((n) => ({ s: n.s, f: n.f })), dim: st.choice === 'A' });
          sc.badges.push({ id: 'A', text: 'A', at: optA, below: true }, { id: 'B', text: 'B', at: optB, below: true, tone: 'a' });
          return sc;
        },
        check(st) { return { got: 1, of: 1, ok: true, text: `Kept ${st.choice}. Both are exact unisons; audio can't tell which finger you used, so how it felt is your call.`, keep: st.choice }; },
      };
    },
  });

  // E09 Build the distances -------------------------------------------------------------
  def({
    id: 'E09', group: 'Construction', title: 'Build the distances', objective: 'Build the scale up one string from its formula.',
    response: 'tapseq', evidence: 'measured', demo: 'D03', lens: 'string',
    make(m, { support, seed, vary }) {
      const r = rnd(seed);
      const s = vary ? pick(r, [0, 1, 2, 3, 4, 5].filter((x) => x < m.tun.n)) : (m.tun.n > 3 ? 3 : 0);
      const notes = F.oneString(m, s);
      const answers = notes;
      const formula = notes.slice(1).map((n, i) => (n.f - notes[i].f === 1 ? 'H' : n.f - notes[i].f === 2 ? 'W' : String(n.f - notes[i].f))).join(' ');
      return {
        prompt: `On the ${T.stringLabel(m.tun, s)}, build ${T.keyName(m.key)} from ${T.placeText(m.tun, notes[0])}. Tap each note in order${support <= 1 ? `: ${formula}` : ''}.`,
        response: 'tapseq', conditions: { s, key: T.keyName(m.key) }, view: LN.viewOf(notes, 0, m),
        scene(mm, st) {
          const sc = empty();
          sc.isolate = new Set([s]);
          sc.notes.push(tok(m, notes[0], { emph: true }));
          if (support === 0) notes.slice(1).forEach((n, i) => sc.steps.push({ s, f1: notes[i].f, f2: n.f, text: formula.split(' ')[i], tone: formula.split(' ')[i] === 'H' ? 'half' : '' }));
          st.picked.forEach((p, i) => { const ok = answers[i + 1] && answers[i + 1].f === p.f && p.s === s; sc.notes.push(tok(m, note(m, p), { kind: st.checked && !ok ? 'chromatic' : 'note', ring: st.checked && !ok ? 'wrong' : 'picked' })); });
          if (st.revealed) answers.slice(1).forEach((n) => { if (!has(st.picked, n)) sc.notes.push(tok(m, n, { kind: 'target' })); });
          return sc;
        },
        maxPicks: notes.length - 1,
        check(st) {
          const got = st.picked.filter((p, i) => answers[i + 1] && answers[i + 1].f === p.f && p.s === s).length;
          return { got, of: notes.length - 1, ok: got === notes.length - 1, text: got === notes.length - 1 ? `${formula}: built from distances, no box needed.` : `${got} of ${notes.length - 1} in place. The formula is ${formula}.` };
        },
      };
    },
  });

  // E10 Find the fragment ----------------------------------------------------------------
  def({
    id: 'E10', group: 'Construction', title: 'Find the fragment', objective: 'Find another place where a small interval idea repeats.',
    response: 'tapseq', evidence: 'measured', lens: 'fragment', needsFingering: true,
    make(m, { support, seed }) {
      const r = rnd(seed);
      const route = m.fg.up.map((x) => note(m, T.parsePos(x)));
      const k = Math.floor(r() * Math.max(1, route.length - 3));
      const frag = route.slice(k, k + 3);
      const steps = [frag[1].midi - frag[0].midi, frag[2].midi - frag[1].midi];
      const st2 = steps.map((x) => (x === 1 ? 'H' : x === 2 ? 'W' : x === 3 ? 'm3' : x + '')).join('–');
      return {
        prompt: `Hear the ${st2} fragment from ${nm(m, frag[0].midi)}. Tap three notes somewhere else that make the same intervals.`,
        response: 'tapseq', conditions: { start: id(frag[0]), steps }, view: { from: Math.max(0, m.fg.frame.from - 4), to: Math.min(m.tun.frets, m.fg.frame.to + 5) },
        model: () => frag.map((n, i) => ({ beat: i, dur: 1, midi: n.midi, pos: support < 3 ? { s: n.s, f: n.f } : null })),
        scene(mm, st) {
          const sc = empty();
          if (support < 3) { frag.forEach((n) => sc.notes.push(tok(m, n, { emph: true }))); sc.hulls.push({ id: 'f', points: frag, tone: 'sel' }); }
          if (support === 0) LN.scaleNotesIn(m, Math.max(0, m.fg.frame.from - 4), m.fg.frame.to + 5).forEach((n) => { if (!has(sc.notes, n)) sc.notes.push(tok(m, n, { kind: 'ghost' })); });
          st.picked.forEach((p) => sc.notes.push(tok(m, note(m, p), { ring: 'picked' })));
          if (st.picked.length > 1) sc.links.push({ id: 'p', kind: 'route', points: st.picked, arrow: true });
          return sc;
        },
        maxPicks: 3,
        check(st) {
          const ms = st.picked.map((p) => T.midiAt(m.tun, p.s, p.f));
          const ok = ms.length === 3 && ms[1] - ms[0] === steps[0] && ms[2] - ms[1] === steps[1] && !st.picked.every((p, i) => p.s === frag[i].s && p.f === frag[i].f);
          const reg = ok && ms[0] !== frag[0].midi ? ` It starts on ${nm(m, ms[0])}, a different pitch: same shape of sound, new register or degree.` : '';
          return { got: ok ? 1 : 0, of: 1, ok, text: ok ? `Same intervals, new place.${reg}` : `Those intervals are ${ms.slice(1).map((x, i) => x - ms[i]).join(' and ')} semitones; the fragment is ${steps.join(' and ')}.` };
        },
      };
    },
  });

  const hkOf = (key) => (key.degrees.length === 7 ? key : key.scale.id === 'minorPentatonic' ? T.makeKey(key.tonic, 'minor') : T.makeKey(key.tonic, 'major'));

  // E11 Build the chord ------------------------------------------------------------------
  def({
    id: 'E11', group: 'Harmony', title: 'Build the chord', objective: 'Find a root, third and fifth of the chord inside your region.',
    response: 'tap', evidence: 'measured', lens: 'grow',
    make(m, { support, seed, vary }) {
      const r = rnd(seed), hk = hkOf(m.key), mh = hk === m.key ? m : Object.assign({}, m, { key: hk });
      const deg = vary ? pick(r, [0, 3, 4, 5]) : 0;
      const ch = T.diatonicChord(hk, deg);
      const lo = m.tun.capo || 0;
      const range = m.fg ? [Math.max(lo, m.fg.frame.from - 1), m.fg.frame.to + 1] : [lo, Math.min(m.tun.frets, lo + 5)];
      const pcs = ch.roles.map((x) => x.pc);
      return {
        prompt: `Build ${ch.symbol} (${ch.roles.map((x) => T.spName(x.sp)).join(' – ')}) inside ${range[0] ? 'frets ' + range[0] : 'open'}–${range[1]}: tap one of each, then hear it.`,
        response: 'tap', conditions: { chord: ch.symbol, range }, view: { from: range[0], to: range[1] },
        scene(mm, st) {
          const sc = empty();
          sc.regions.push({ id: 'w', from: range[0], to: range[1], tone: 'sel' });
          if (support === 0) LN.scaleNotesIn(mh, range[0], range[1]).forEach((n) => sc.notes.push(tok(mh, n, { kind: 'ghost', label: LN.label({ ...mh, labels: 'notes' }, n) })));
          if (support === 1) LN.scaleNotesIn(mh, range[0], range[1]).filter((n) => n.pc === ch.root.pc).forEach((n) => sc.notes.push(tok(mh, n, { shape: 'diamond', tone: 'root', kind: 'note' })));
          showPicked(mh, sc, st, (p) => pcs.includes(mod(T.midiAt(m.tun, p.s, p.f), 12)));
          if (st.checked) { const g = LN.findGrip(mh, ch, range); if (g) sc.hulls.push({ id: 'g', points: g, tone: 'chord', label: `${ch.symbol} grip` }); }
          return sc;
        },
        check(st) {
          const got = new Set(st.picked.map((p) => mod(T.midiAt(m.tun, p.s, p.f), 12)).filter((pc) => pcs.includes(pc)));
          const wrong = st.picked.filter((p) => !pcs.includes(mod(T.midiAt(m.tun, p.s, p.f), 12))).length;
          const missing = ch.roles.filter((x) => !got.has(x.pc)).map((x) => `${x.role} (${T.spName(x.sp)})`);
          return { got: got.size, of: 3, wrong, ok: got.size === 3 && !wrong, text: got.size === 3 && !wrong ? `${ch.symbol} complete. Root, third and fifth can sit in any order; the grip outline shows one playable shape.` : missing.length ? `Still missing ${missing.join(', ')}.` : `${wrong} tapped note${wrong > 1 ? 's are' : ' is'} outside ${ch.symbol}.` };
        },
        hearAfter: () => { const g = LN.findGrip(mh, ch, range); return g ? g.map((p, i) => ({ beat: i * 0.05, dur: 2.4, midi: T.midiAt(m.tun, p.s, p.f), pos: p })) : []; },
      };
    },
  });

  // E12 Grow the map ------------------------------------------------------------------------
  def({
    id: 'E12', group: 'Harmony', title: 'Grow the map', objective: 'Add the pentatonic neighbours to a chord, then the rest of the scale.',
    response: 'tap', evidence: 'measured', demo: 'D05', lens: 'grow',
    make(m, { support }) {
      const hk = hkOf(m.key), mh = hk === m.key ? m : Object.assign({}, m, { key: hk });
      const ch = T.diatonicChord(hk, 0);
      const lo = m.tun.capo || 0;
      const range = m.fg ? [Math.max(lo, m.fg.frame.from - 1), m.fg.frame.to + 1] : [lo, Math.min(m.tun.frets, lo + 5)];
      const all = LN.scaleNotesIn(mh, range[0], range[1]);
      const chordPc = new Set(ch.roles.map((x) => x.pc));
      const pentaPc = new Set((ch.quality.sym === 'm' ? [5, 10] : [2, 9]).map((k) => mod(ch.root.pc + k, 12)));
      const stage1 = all.filter((n) => pentaPc.has(n.pc));
      const stage2 = all.filter((n) => !chordPc.has(n.pc) && !pentaPc.has(n.pc));
      const pentaNames = [...pentaPc].map((pc) => pcName(mh, pc)).join(' and ');
      const restNames = [...new Set(stage2.map((n) => n.pc))].map((pc) => pcName(mh, pc)).join(' and ');
      return {
        prompt: `${ch.symbol} is on the board. Tap every ${pentaNames} in the region to make the pentatonic; check; then add every ${restNames}.`,
        response: 'tap', conditions: { chord: ch.symbol }, view: { from: range[0], to: range[1] }, stages: 2,
        scene(mm, st) {
          const sc = empty();
          sc.regions.push({ id: 'w', from: range[0], to: range[1], tone: 'sel' });
          all.filter((n) => chordPc.has(n.pc)).forEach((n) => sc.notes.push(tok(mh, n, { kind: 'note', shape: n.pc === ch.root.pc ? 'diamond' : undefined, tone: n.pc === ch.root.pc ? 'root' : undefined })));
          const want = (st.stage || 0) === 0 ? stage1 : stage2;
          if (support === 0) want.forEach((n) => sc.notes.push(tok(mh, n, { kind: 'ghost', label: '' })));
          if ((st.stage || 0) > 0) stage1.forEach((n) => sc.notes.push(tok(mh, n, { tone: 'b' })));
          showPicked(mh, sc, st, (p) => has(want, p));
          if (st.revealed) revealAll(mh, sc, want, st);
          return sc;
        },
        check(st) {
          const want = (st.stage || 0) === 0 ? stage1 : stage2;
          const sc = scoreSet(st, want);
          const ok = sc.of > 0 && sc.got === sc.of && !sc.wrong;
          return { ...sc, ok, text: ok ? ((st.stage || 0) === 0 ? 'Pentatonic made: chord plus two neighbours. Now the last two notes.' : `Full ${T.keyName(hk)}, and the chord tones never moved. Make a phrase that leaves a chord tone and comes back.`) : `${sc.got} of ${sc.of}${sc.wrong ? `, ${sc.wrong} extra` : ''}.`, advance: ok && (st.stage || 0) === 0 };
        },
        then: 'play',
      };
    },
  });

  // E13 Keep what stays -------------------------------------------------------------------
  def({
    id: 'E13', group: 'Harmony', title: 'Keep what stays', objective: 'Predict which notes hold still when the chord changes.',
    response: 'tap', evidence: 'measured', demo: 'D06', lens: 'common',
    make(m, { support, seed }) {
      const r = rnd(seed), hk = hkOf(m.key), mh = hk === m.key ? m : Object.assign({}, m, { key: hk });
      const I = T.diatonicChord(hk, 0);
      const to = T.diatonicChord(hk, pick(r, [5, 2, 3]));
      const lo = m.tun.capo || 0;
      const range = m.fg ? [Math.max(lo, m.fg.frame.from - 1), m.fg.frame.to + 2] : [Math.max(lo, 2), Math.max(lo, 2) + 6];
      const g = LN.findGrip(mh, I, range) || LN.findGrip(mh, I, [lo, Math.min(m.tun.frets, lo + 12)]);
      if (!g) return null;
      const toPcs = new Set(to.roles.map((x) => x.pc));
      const answers = g.filter((p) => toPcs.has(mod(T.midiAt(m.tun, p.s, p.f), 12)));
      return {
        prompt: `This is ${I.symbol}. The next chord is ${to.symbol}${support <= 1 ? ` (${to.roles.map((x) => T.spName(x.sp)).join(' – ')})` : ''}. Tap the notes that can stay exactly where they are.`,
        response: 'tap', conditions: { from: I.symbol, to: to.symbol }, view: LN.viewOf(g, 2, mh),
        model: () => g.map((p, i) => ({ beat: i * 0.05, dur: 2, midi: T.midiAt(m.tun, p.s, p.f), pos: support < 3 ? p : null })),
        scene(mm, st) {
          const sc = empty();
          g.forEach((p) => sc.notes.push(tok(mh, note(mh, p), { kind: 'note' })));
          if (support === 0) LN.scaleNotesIn(mh, range[0], range[1]).filter((n) => toPcs.has(n.pc) && !has(g, n)).forEach((n) => sc.notes.push(tok(mh, n, { kind: 'ghost' })));
          showPicked(mh, sc, st, (p) => has(answers, p));
          if (st.revealed || st.checked) revealAll(mh, sc, answers, st);
          return sc;
        },
        check(st) { const sc = scoreSet(st, answers); const ok = sc.of > 0 && sc.got === sc.of && !sc.wrong; return { ...sc, ok, text: ok ? `${answers.length} of the three hold. Same pitch, same place, no finger moves.` : `${answers.map((p) => pcName(mh, T.midiAt(m.tun, p.s, p.f))).join(' and ')} ${answers.length === 1 ? 'is' : 'are'} shared with ${to.symbol}.` }; },
        answers,
      };
    },
  });

  // E14 Land with the chord ---------------------------------------------------------------
  def({
    id: 'E14', group: 'Harmony', title: 'Land with the chord', objective: 'Over a loop, tap a chord tone each time the chord changes.',
    response: 'jam', evidence: 'measured', demo: 'D08', lens: 'follow',
    make(m, { support, vary }) {
      const prog = (m.progression || []).length ? m.progression : [T.diatonicChord(m.key, 0), T.diatonicChord(m.key, m.key.degrees.length === 7 ? 3 : 0)];
      return {
        prompt: `Eight bars of ${prog.map((c) => c.symbol).join(' – ')}. In each bar, tap a note that belongs to the chord shown${vary % 2 ? ' (aim for its third)' : ''}. Your score counts the bars where you found one.`,
        response: 'jam', conditions: { prog: prog.map((c) => c.symbol), thirds: !!(vary % 2) }, bars: 8, prog, thirds: !!(vary % 2),
        scene: () => empty(),
        view: m.fg ? LN.viewOf(m.fg.notes, 1, m) : { from: 0, to: 7 }, supportLens: support <= 1 ? { id: 'follow', opts: { next: support === 0, thirds: !!(vary % 2) } } : null,
        judge(pos, chord) {
          const pc = mod(T.midiAt(m.tun, pos.s, pos.f), 12);
          const role = chord.roles.find((x) => x.pc === pc);
          if (vary % 2) return !!role && /3/.test(role.role);
          return !!role;
        },
      };
    },
  });

  // E15 Hear the home ----------------------------------------------------------------------
  def({
    id: 'E15', group: 'Harmony', title: 'Hear the home', objective: 'Listen to one phrase over a held note and say where home is.',
    response: 'choose', evidence: 'measured', demo: 'D07', lens: 'home',
    make(m, { seed }) {
      const r = rnd(seed);
      const isMaj = ['major', 'mixolydian', 'lydian'].includes(m.key.scale.id);
      const rel = isMaj ? m.key.degrees[5] : m.key.degrees[2];
      const homes = [{ id: 'a', pc: m.key.tpc, label: `${T.spName(m.key.tonic)} feels like home` }, { id: 'b', pc: rel.pc, label: `${T.spName(rel.sp)} feels like home` }];
      const ans = pick(r, homes);
      const pool = (m.fg ? m.fg.notes : LN.scaleNotesIn(m, m.tun.capo || 0, (m.tun.capo || 0) + 5)).slice().sort((a, b) => a.midi - b.midi);
      // a phrase that leans on the chosen home: starts and ends on it, passes its third and fifth
      const homeNotes = pool.filter((n) => n.pc === ans.pc);
      const third = mod(ans.pc + (ans.id === 'a' ? (isMaj ? 4 : 3) : (isMaj ? 3 : 4)), 12), fifth = mod(ans.pc + 7, 12);
      const h0 = homeNotes[Math.min(1, homeNotes.length - 1)] || pool[0];
      const near = (pc, around) => pool.filter((n) => n.pc === pc).sort((a, b) => Math.abs(a.midi - around) - Math.abs(b.midi - around))[0];
      const phrase = [h0, near(third, h0.midi + 4), near(fifth, h0.midi + 7), near(third, h0.midi + 4), h0].filter(Boolean);
      let drone = h0.midi; while (drone > 50) drone -= 12;
      return {
        prompt: 'Listen. Which note is home?', response: 'choose', conditions: { home: ans.id }, view: m.fg ? LN.viewOf(m.fg.notes, 1, m) : null,
        choices: homes.map((h) => ({ id: h.id, label: h.label })).concat([{ id: 'unsure', label: 'Not sure yet' }]), answer: ans.id,
        model: () => [{ beat: 0, dur: 6, midi: drone, kind: 'bass' }].concat(phrase.map((n, i) => ({ beat: 0.5 + i, dur: i === phrase.length - 1 ? 2 : 1, midi: n.midi, pos: { s: n.s, f: n.f } }))),
        scene() { const sc = empty(); pool.forEach((n) => sc.notes.push(tok(m, n, { kind: 'ghost', label: '' }))); return sc; },
        check(st) {
          const ansName = homes.find((h) => h.id === ans.id).label.replace(' feels like home', '');
          if (st.choice === 'unsure') return { got: 0, of: 1, ok: false, unsure: true, text: 'Fair. Play it again and listen for where the bass and the last note settle.' };
          const ok = st.choice === ans.id;
          return { got: ok ? 1 : 0, of: 1, ok, text: ok ? `Yes: this phrase keeps leaning back to ${ansName}. That’s home.` : `This one leaned on ${ansName}. Replay and listen for where the bass and the last note settle.` };
        },
      };
    },
  });

  // E16 Repair the tuning ------------------------------------------------------------------
  def({
    id: 'E16', group: 'Construction', title: 'Repair the tuning', objective: 'After a retune, find the same pitches again on the changed string.',
    response: 'tapseq', evidence: 'measured', lens: 'seam',
    make(m, { seed }) {
      if (m.tun.family !== 'guitar') return null;
      const r = rnd(seed);
      const std = T.makeTuning('standard', m.tun.frets), dd = T.makeTuning('dropD', m.tun.frets);
      const minF = Math.max(0, m.tun.capo || 0);
      const cand = [3, 5, 2, 7].map((f) => ({ s: 0, f: Math.max(f, minF) }));
      const start = pick(r, cand);
      const phrase = [start, { s: 0, f: start.f + 2 }, { s: 1, f: start.f }].map((p) => ({ ...p, midi: T.midiAt(std, p.s, p.f) }));
      const changed = phrase.filter((p) => p.s === 0);
      const answers = changed.map((p) => ({ s: 0, f: p.midi - dd.open[0] }));
      return {
        prompt: `In standard tuning this phrase starts at low E fret ${phrase[0].f} (${nm(m, phrase[0].midi)}). Now the low string is tuned down to D. Tap where its ${changed.length} low-string note${changed.length > 1 ? 's' : ''} live now.`,
        response: 'tapseq', tuning: 'dropD', conditions: { start: start.f }, view: { from: 0, to: Math.max(9, start.f + 5) }, maxPicks: answers.length,
        model: () => phrase.map((p, i) => ({ beat: i, dur: 1, midi: p.midi, pos: null })),
        scene(mm, st) {
          const sc = empty();
          phrase.filter((p) => p.s !== 0).forEach((p) => sc.notes.push(tok(mm, F.noteAt(mm, p.s, p.f), { kind: 'note' })));
          changed.forEach((p) => sc.notes.push(tok(mm, F.noteAt(mm, 0, p.f), { kind: 'ghost', label: 'old' })));
          sc.badges.push({ id: 'dd', text: 'now D2', at: { s: 0, f: 0 }, tone: 'seam' });
          st.picked.forEach((p, i) => { const ok = answers[i] && answers[i].f === p.f && p.s === 0; sc.notes.push(tok(mm, F.noteAt(mm, p.s, p.f), { ring: st.checked ? (ok ? 'picked' : 'wrong') : 'picked' })); });
          if (st.revealed || st.checked) answers.forEach((p) => { if (!has(st.picked, p)) sc.notes.push(tok(mm, F.noteAt(mm, p.s, p.f), { kind: 'target' })); });
          return sc;
        },
        check(st) {
          const got = st.picked.filter((p, i) => answers[i] && p.s === 0 && p.f === answers[i].f).length;
          return { got, of: answers.length, ok: got === answers.length, text: got === answers.length ? 'Two frets higher, exactly the same pitches. The other strings never changed.' : `The low string dropped two semitones, so each old note sits two frets higher: fret${answers.length > 1 ? 's' : ''} ${answers.map((p) => p.f).join(' and ')}.` };
        },
      };
    },
  });

  const byId = Object.fromEntries(X.map((x) => [x.id, x]));
  function available(ex, m) {
    if (ex.needsFingering && !m.fg) return 'Choose a fingering first';
    if (ex.needsNeighbour && !m.nb) return 'Needs a neighbouring fingering';
    if (ex.needs7 && m.key.degrees.length !== 7) return 'Needs a seven-note scale';
    if (ex.id === 'E16' && m.tun.family !== 'guitar') return 'Guitar tunings only';
    return true;
  }
  IL.Ex = { list: X, byId, SUPPORT, available, questionPlace };
})(IL);

