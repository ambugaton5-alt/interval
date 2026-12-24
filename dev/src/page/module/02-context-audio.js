function So({ storage: t = ba() } = {}) {
  let e = Mo("context", Rn, t),
    n = Mo("prefs", xo, t);
  (Ft[e.tuning] || (e.tuning = Rn.tuning), ve[e.scale] || (e.scale = Rn.scale));
  let o = new Set(),
    s = [],
    i = (r, keys = null) => o.forEach((c) => c({ kind: r, keys, context: e, prefs: n })),
    a = (includePrefs = false) => {
      try {
        t?.setItem(vs.context, JSON.stringify(e));
        if (includePrefs) t?.setItem(vs.prefs, JSON.stringify(n));
      } catch {}
    };
  return {
    get: () => e,
    prefs: () => n,
    set(r, { why: c = null, silent: d = !1 } = {}) {
      let f = va({ ...e, ...r }),
        p = ys(e, f);
      if (!p.length && JSON.stringify(f) === JSON.stringify(e)) return null;
      let u = { before: e, after: f, changes: p, why: c, at: Date.now() };
      return (s.push(u), s.length > 40 && s.shift(), (e = f), a(), i(d ? "context-silent" : "context"), u);
    },
    undo() {
      let r = s.pop();
      return r ? ((e = r.before), a(), i("context"), r) : null;
    },
    setPrefs(r, { requireSave = false } = {}) {
      // A display change must not write this tab's instrument or overwrite a
      // newer mute in another tab. Keep the usual in-memory fallback for edits.
      let saved = false;
      try {
        if (t) {
          const current = JSON.parse(t.getItem(vs.prefs) || "{}");
          t.setItem(vs.prefs, JSON.stringify({ ...current, ...r }));
          saved = true;
        }
      } catch {}
      if (requireSave && !saved) return false;
      n = { ...n, ...r };
      i("prefs", Object.keys(r || {}));
      return saved;
    },
    reset() {
      let r = { ctx: e, prefs: n };
      return (
        (e = structuredClone(Rn)),
        (n = structuredClone(xo)),
        a(true),
        i("context"),
        i("prefs"),
        () => {
          (({ ctx: e, prefs: n } = r), a(true), i("context"), i("prefs"));
        }
      );
    },
    subscribe(r) {
      return (o.add(r), () => o.delete(r));
    },
  };
}
function va(t) {
  {
    let R = window.IntervalInstruments?.resolve(t);
    R && (t = { ...t, instrument: R.inst.id, tuning: R.tun.id });
  }
  let e = ht.find((n) => n.id === t.instrument) || ht[0];
  return (
    e.tunings.includes(t.tuning) || (t = { ...t, tuning: e.tunings[0] }),
    (t.capo = Math.max(0, Math.min(9, t.capo | 0))),
    (t.tempo = Math.max(30, Math.min(260, Math.round(t.tempo)))),
    t
  );
}
function ks({ volume: t = 0.55 } = {}) {
  let e = null,
    n = null,
    o = new Map(),
    s = new Set(),
    i = [],
    a = 0;
  function r() {
    if (!e) {
      let u = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!u) return null;
      e = window.IntervalQuality ? window.IntervalQuality.newContext(u) : new u({ latencyHint: "interactive" });
      let m = e.createDynamicsCompressor();
      ((m.threshold.value = -14),
        (m.ratio.value = 3),
        (n = e.createGain()),
        (n.gain.value = t),
        n.connect(m).connect(e.destination));
    }
    return (e.state === "suspended" && e.resume(), e);
  }
  function c(u) {
    if (o.has(u)) return o.get(u);
    let m = $s(e.sampleRate, u),
      h = e.createBuffer(1, m.length, e.sampleRate);
    return (h.getChannelData(0).set(m), o.set(u, h), h);
  }
  function d(u, { when: m = 0, gain: h = 1, duration: w } = {}) {
    if (!r()) return null;
    let y = e.createBufferSource();
    y.buffer = c(u);
    let v = e.createGain();
    v.gain.value = h;
    let $ = e.createBiquadFilter();
    (($.type = "lowpass"), ($.frequency.value = 2400 + (u - 40) * 60), y.connect($).connect(v).connect(n));
    let x = e.currentTime + Math.max(0, m);
    return (
      y.start(x),
      w &&
        (v.gain.setValueAtTime(h, x + w),
        v.gain.exponentialRampToValueAtTime(1e-4, x + w + 0.12),
        y.stop(x + w + 0.15)),
      s.add(y),
      (y.onended = () => s.delete(y)),
      y
    );
  }
  function f(u, { onStep: m, onDone: h, muted: w = !1 } = {}) {
    p();
    let y = ++a,
      v = w ? null : r(),
      $ = v ? 0.06 : 0;
    u.forEach((k, T) => {
      (v && d(k.midi, { when: $ + k.t, duration: k.dur }),
        i.push(
          setTimeout(() => y === a && m?.(k, T), ($ + k.t + (v ? window.IntervalFeel?.audioLatency(e) || 0 : 0)) * 1e3),
        ));
    });
    let x = u.length ? u[u.length - 1].t + (u[u.length - 1].dur || 0.3) : 0;
    return (i.push(setTimeout(() => y === a && h?.(), ($ + x + 0.1) * 1e3)), { id: y, stop: p });
  }
  function p() {
    (a++, i.forEach(clearTimeout), (i = []));
    for (let u of s)
      try {
        u.stop();
      } catch {}
    s.clear();
  }
  return {
    play: d,
    sequence: f,
    stop: p,
    unlock: r,
    get available() {
      return !!(globalThis.AudioContext || globalThis.webkitAudioContext);
    },
    get context() {
      return e;
    },
  };
}
function $s(t, e, { seed: n = 1, a4: A = 440 } = {}) {
  let o = A * Math.pow(2, (e - 69) / 12),
    s = t / o,
    i = Math.min(2.6, 1.2 + 80 / o),
    a = Math.floor(t * i),
    r = new Float32Array(a),
    c = s - 0.5,
    d = Math.ceil(s) + 2,
    f = n >>> 0 || 1,
    p = () => ((f = (f * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1,
    u = 0,
    m = Math.min(0.85, 0.35 + o / 1600);
  for (let k = 0; k < d && k < a; k++) ((u += m * (p() - u)), (r[k] = u));
  let h = 0;
  for (let k = 0; k < d; k++) h += r[k];
  h /= d;
  for (let k = 0; k < d; k++) r[k] -= h;
  let w = Math.pow(Math.pow(0.001, 1 / (i * o)), 0.5),
    y = (k) => {
      let T = Math.floor(k),
        C = k - T;
      return T < 0 ? 0 : r[T] * (1 - C) + (r[T + 1] || 0) * C;
    };
  for (let k = d; k < a; k++) r[k] = w * 0.5 * (y(k - c) + y(k - c - 1));
  let v = 0;
  for (let k = 0; k < a; k++) v = Math.max(v, Math.abs(r[k]));
  let $ = v > 0 ? 0.9 / v : 1,
    x = Math.floor(t * 0.25);
  for (let k = 0; k < a; k++) {
    let T = $;
    (k < 48 && (T *= k / 48), k > a - x && (T *= (a - k) / x), (r[k] *= T));
  }
  return r;
}
var ya = 0.12,
  ka = 25;
// Set only during a board's onCell callback. A different pitch, an
// ambiguous score or an unrelated audition has no physical contact.
let keyContact;
function inkContact(board, midi, s, f) {
  const inst = board?.parentElement?.__udf?.instrument, open = inst?.midi?.[s];
  if (!Number.isInteger(s) || !Number.isFinite(open)) return;
  f ??= midi - open;
  if (Number.isInteger(f) && open + f === midi && f >= Math.max(inst.capo || 0, inst.starts?.[s] || 0))
    return { board, s, f };
}
function To(t) {
  // Restore the band before the first unlock, including a saved mute.
  const initial = t.prefs();
  window.IntervalBand?.setVolume?.(initial.sound === false ? 0 : initial.volume ?? 0.8);
  let e = null,
    n = null,
    o = new Map(),
    s = new Set(),
    i = null,
    a = { playing: !1 };
  function r() {
    if (e) return e;
    let k = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!k) return null;
    e = (() => {
      try {
        window.IntervalBand?.unlock(false);
        let b = window.IntervalBand?.transport?.ctx;
        if (b) return b;
      } catch {}
      return window.IntervalQuality ? window.IntervalQuality.newContext(k) : new k({ latencyHint: "interactive" });
    })();
    /* audio-lean v1: the band's context */ let T = e.createDynamicsCompressor();
    return (
      (T.threshold.value = -14),
      (T.ratio.value = 3),
      (n = e.createGain()),
      (n.gain.value = t.prefs().volume),
      n.connect(T).connect(e.destination),
      e
    );
  }
  let c = () => {
    let k = r();
    k && k.state !== "running" && k.resume();
    try {
      window.IntervalBand?.unlock(false);
    } catch {}
  };
  (globalThis.addEventListener?.("pointerdown", c, { capture: !0 }),
    globalThis.addEventListener?.("keydown", c, { capture: !0 }));
  let d = () => t.prefs().sound && r();
  function f(k, a4 = 440) {
    let key = a4 === 440 ? k : `${k}:${a4}`;
    if (!o.has(key)) {
      let T = $s(e.sampleRate, k, { seed: k * 7 + 3, a4 }),
        C = e.createBuffer(1, T.length, e.sampleRate);
      (C.copyToChannel(T, 0), o.set(key, C));
    }
    return o.get(key);
  }
  function p() {
    let k = e.createGain();
    return (k.connect(n), k);
  }
  function u(k, T, C, { dur: L = 1.6, vel: _ = 0.8, str: Sx = null, exact: ex = !1, releaseAt, contact, a4 = 440 } = {}) {
    // Written string ends and their marker steps share this context. The
    // local synth below also observes exact durations if the clocks differ.
    const timed = releaseAt != null;
    if (!(a4 && Math.abs(a4 - 440) > 0.05) && (!timed || window.IntervalBand?.transport?.ctx === e) &&
        window.IntervalBand?.note(T, C - e.currentTime, { vel: _, dur: L, str: Sx, exact: ex, at: timed ? C : null, releaseAt, contact })) return;
    let q = e.createBufferSource();
    q.buffer = f(T, a4);
    let ee = e.createGain();
    if (ex) {
      const floor = Math.max(0.015, L),
        ramp = Math.min(0.006, floor * 0.25);
      (ee.gain.setValueAtTime(0, C),
        ee.gain.linearRampToValueAtTime(_ * 0.55, C + ramp),
        ee.gain.setValueAtTime(_ * 0.55, C + Math.max(ramp, floor - ramp)),
        ee.gain.linearRampToValueAtTime(0, C + floor),
        q.connect(ee).connect(k),
        q.start(C),
        q.stop(C + floor + 0.015));
    } else (ee.gain.setValueAtTime(_ * 0.55, C),
      ee.gain.setTargetAtTime(0, C + L, 0.08),
      q.connect(ee).connect(k),
      q.start(C),
      q.stop(C + L + 0.6));
    if (contact) {
      if (i?.bus === k) i.localInk = true;
      try { window.IntervalNib?.local?.(e, C, L, _, contact); } catch {}
    }
  }
  function m(k, T, C, { strum: L = 0.014, dur: _ = 1.6, vel: q = 0.7, down: ee = !0, strings: ss = null, exact: ex = !1, contact } = {}) {
    // the hand v1: a chord is strummed by the band's guitarist's hand when the recorded guitar is ready
    if (T.length > 1 && window.IntervalBand?.strum?.(T, C - e.currentTime, { vel: q, down: ee, dur: _, roll: L, strings: ss, exact: ex, contact })) return;
    // Sort indices so a unison keeps both fingering positions.
    T.map((_, j) => j).sort((a, b) => ee ? T[a] - T[b] : T[b] - T[a]).forEach((j, V) =>
      u(k, T[j], C + V * L, { dur: _, vel: q * (1 - V * 0.04), exact: ex, contact: singleContact(contact, j) }),
    );
  }
  function singleContact(contact, j) {
    return contact && { board: contact.board, ...contact.positions[j], dir: contact.dir };
  }
  let h = null;
  function w() {
    if (!h) {
      h = e.createBuffer(1, e.sampleRate, e.sampleRate);
      let k = h.getChannelData(0),
        T = 12345;
      for (let C = 0; C < k.length; C++) k[C] = ((T = (T * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1;
    }
    return h;
  }
  function y(k, T, C, L = 0.8, timed = false) {
    if (window.IntervalBand?.drum(T, C - e.currentTime, L, timed && window.IntervalBand.transport?.ctx === e ? C : null)) return;
    let _ = e.createGain();
    if ((_.connect(k), T === "kick")) {
      let D = e.createOscillator();
      (D.frequency.setValueAtTime(130, C),
        D.frequency.exponentialRampToValueAtTime(42, C + 0.12),
        _.gain.setValueAtTime(L * 1, C),
        _.gain.exponentialRampToValueAtTime(0.001, C + 0.34),
        D.connect(_),
        D.start(C),
        D.stop(C + 0.36));
      return;
    }
    let q = e.createBufferSource();
    q.buffer = w();
    let ee = e.createBiquadFilter(),
      Q = 0.06;
    if (T === "snare" || T === "rim") {
      ((ee.type = "bandpass"),
        (ee.frequency.value = T === "rim" ? 2600 : 1800),
        (ee.Q.value = T === "rim" ? 4 : 0.7),
        (Q = T === "rim" ? 0.05 : 0.18));
      let D = e.createOscillator(),
        V = e.createGain();
      (D.frequency.setValueAtTime(T === "rim" ? 520 : 190, C),
        V.gain.setValueAtTime(L * 0.5, C),
        V.gain.exponentialRampToValueAtTime(0.001, C + 0.08),
        D.connect(V).connect(k),
        D.start(C),
        D.stop(C + 0.1));
    } else if (T === "hat" || T === "open" || T === "ride")
      ((ee.type = "highpass"),
        (ee.frequency.value = T === "ride" ? 5200 : 7e3),
        (Q = T === "open" ? 0.32 : T === "ride" ? 0.4 : 0.045),
        (L *= T === "ride" ? 0.35 : 0.5));
    else if (T === "click" || T === "accent") {
      let D = e.createOscillator();
      ((D.frequency.value = T === "accent" ? 1760 : 1180),
        _.gain.setValueAtTime(L * 0.45, C),
        _.gain.exponentialRampToValueAtTime(0.001, C + 0.05),
        D.connect(_),
        D.start(C),
        D.stop(C + 0.06));
      return;
    }
    (_.gain.setValueAtTime(L, C),
      _.gain.exponentialRampToValueAtTime(0.001, C + Q),
      q.connect(ee).connect(_),
      q.start(C),
      q.stop(C + Q + 0.02));
  }
  function v(k = 90) {
    if (!i) return;
    let T = i;
    if (T.kind === "external") {
      ((i = null), T.stop?.(), T.onDone?.(), $({ playing: !1 }));
      return;
    }
    try {
      window.IntervalBand?.stopNotes();
    } catch {}
    // A local score can stop before a band node exists to send a retire.
    if (T.localInk) try { window.IntervalNib?.stop?.(e); } catch {}
    if (((i = null), T.timers.forEach(clearTimeout), clearInterval(T.tick), e)) {
      let C = e.currentTime;
      T.speech?.forEach(source => source.stop(C + k / 1e3));
      (T.bus.gain.cancelScheduledValues(C),
        T.bus.gain.setValueAtTime(T.bus.gain.value, C),
        T.bus.gain.linearRampToValueAtTime(0, C + k / 1e3),
        setTimeout(() => T.bus.disconnect(), k + 50));
    }
    (T.onDone?.(), $({ playing: !1 }));
  }
  function $(k) {
    ((a = k), s.forEach((T) => T(k)));
  }
  function x(k, T) {
    let F = window.IntervalFeel,
      L =
        F && F.atAudio
          ? F.atAudio(e, k, T, "score")
          : setTimeout(T, Math.max(0, (k - e.currentTime + (F?.audioLatency(e) || 0)) * 1e3));
    i?.timers.push(L);
  }
  return {
    adopt(k, T) {
      (i && i.kind === "external" ? (i.stop = T) : (v(40), (i = { timers: [], kind: "external", stop: T })),
        $({ playing: !0, ...k }));
    },
    update(k) {
      i && i.kind === "external" && $({ ...a, ...k });
    },
    isExternal: () => i?.kind === "external",
    unlock: c,
    decodeSpeech: bytes => r().decodeAudioData(bytes),
    isPlaying: () => !!i,
    current: () => a,
    setVolume: (k) => {
      try {
        window.IntervalBand?.setVolume(k);
      } catch {}
      n && n.gain.setTargetAtTime(k, e.currentTime, 0.03);
    },
    onTransport(k) {
      return (s.add(k), () => s.delete(k));
    },
    audition(k, { strum: T = 0.012, src: S = "audition", contact = keyContact, a4 = 440 } = {}) {
      let _ = [].concat(k);
      if (window.IntervalFeel?.pressed?.(_)) return;
      if (!d()) return;
      let C = n,
        L = e.currentTime + 0.002;
      if (contact && !inkContact(contact.board, _[0], contact.s, contact.f)) contact = undefined;
      _.length > 1 ? m(C, _, L, { strum: T }) : u(C, _[0], L, { contact, a4 });
      let ev = () =>
        globalThis.dispatchEvent?.(new CustomEvent("ivl-notes", { detail: { midis: _, vel: 0.7, dur: 1.2, src: S } }));
      S === "audition" ? ev() : setTimeout(ev, (window.IntervalFeel?.audioLatency(e) || 0) * 1e3);
    },
    playScore(
      k,
      {
        tempo: T = 90,
        owner: C = "Example",
        label: L = "",
        countIn: _ = 0,
        onStart,
        onStep: q,
        onDone: ee,
        place: Q,
        href: D,
        exact: ex = !1,
        inkBoard,
      } = {},
    ) {
      if ((v(40), !d())) return ee?.();
      let V = p(),
        ce = 60 / T,
        Ee = e.currentTime + 0.08;
      i = { bus: V, timers: [], kind: "score", onDone: ee };
      for (let J = 0; J < _; J++) y(V, J === 0 ? "accent" : "click", Ee + J * ce, 0.7);
      let U = Ee + _ * ce,
        re = U;
      function position(J) {
        if (!inkBoard) return;
        const id = typeof J.id === "string" && /^(\d+):(\d+)$/.exec(J.id);
        const s = J.pos?.s ?? (id ? +id[1] : J.str);
        const contact = inkContact(inkBoard, J.midi, s, J.pos?.f ?? (id ? +id[2] : undefined));
        if (contact && J.art === 'hammer-on') contact.art = J.art;
        return contact;
      }
      function strokeContact(notes, down) {
        if (!inkBoard) return;
        const positions = notes.map(position);
        if (positions.every((p, j) => p && p.s === notes[j].str))
          return { board: inkBoard, positions: positions.map(({ s, f, art }) => ({ s, f, art })), dir: down ? 1 : -1 };
      }
      // the hand v1: a strum a score writes out note by note (three or more notes on neighbouring strings, a few
      // hundredths of a beat apart, or notes at one instant) is one stroke of the band's guitarist's hand. Its lights
      // and steps stay where the score put them; only the sound is the hand's. A note that names its string plays there.
      let Hs = new Map();
      if (!ex) {
        let run = [], dir = 0;
        const shut = () => {
          const inst = run.length > 1 && run.every((J) => J.at === run[0].at);
          if ((run.length >= 3 || inst) && new Set(run.map((J) => J.str)).size === run.length)
            Hs.set(run[0], { all: run, down: inst ? !0 : dir >= 0 });
          ((run = []), (dir = 0));
        };
        for (let J of k) {
          const ok = J.midi !== void 0 && !J.midis && !J.drum && Number.isInteger(J.str);
          if (!ok) { shut(); continue; }
          if (run.length) {
            const P = run[run.length - 1], gap = J.at - P.at, d = Math.sign(J.str - P.str);
            if (gap < 0 || gap > 0.05 || d === 0 || (gap > 0 && dir !== 0 && d !== dir) || (gap === 0 && run.some((X) => X.at !== J.at)) || (gap > 0 && run.length > 1 && run.every((X) => X.at === run[0].at))) shut();
            else if (gap > 0 && dir === 0) dir = d;
          }
          run.push(J);
        }
        shut();
      }
      let Hin = new Set(), Hall = new Set(), stroke = new Map();
      for (let H of Hs.values()) for (let J of H.all) Hall.add(J);
      // a tune written over the chords: a string the tune has just taken (up to 0.6 of a beat before the stroke, or
      // with it) is left to the tune, as one guitar would; the stroke plays the chord's other strings
      const lone = k.filter((J) => J.midi !== void 0 && Number.isInteger(J.str) && !Hall.has(J));
      for (let [J0, H] of Hs) {
        const P0 = U + J0.at * ce, dur = Math.max(...H.all.map((J) => Math.max(0.25, (J.len ?? 1) * ce * 1.1)));
        const play = H.all.filter((J) => !lone.some((N) => N.str === J.str && J0.at - N.at <= 0.6 && J0.at - N.at >= -0.06));
        if (play.length >= 2 && window.IntervalBand?.strum?.(play.map((J) => J.midi), P0 - e.currentTime, { vel: 0.7, down: H.down, dur, strings: play.map((J) => J.str), contact: strokeContact(play, H.down) }))
          for (let J of H.all) {
            Hin.add(J);
            if (play.includes(J)) stroke.set(J, dur);
          }
      }
      for (let J of k) {
        // An occupied melody string keeps ringing. It has no new contact.
        if (Hin.has(J) && !stroke.has(J)) continue;
        let Pe = U + J.at * ce,
          Ie = stroke.get(J) ?? (ex ? Math.max(0.015, (J.len ?? 1) * ce) : Math.max(0.25, (J.len ?? 1) * ce * 1.1)),
          Vv = J.vel ?? 0.8;
        const contact = J.midis
          ? J.strings && strokeContact(J.midis.map((midi, j) => ({ midi, str: J.strings[j] })), J.down !== !1)
          : position(J);
        // A recorded voice replaces the instrument but retains its MIDI
        // cues. A separate contact or spoken cue can sound alongside it.
        const recorded = J.recording && J.recording instanceof AudioBuffer;
        if (recorded || J.speech) for (const buffer of [J.recording, J.speech]) {
          if (!(buffer instanceof AudioBuffer)) continue;
          const source = e.createBufferSource();
          source.buffer = buffer;
          source.connect(V);
          source.start(Pe);
          (i.speech ||= []).push(source);
        }
        (recorded || Hin.has(J)
          ? 0
          : J.chunk
          ? (window.IntervalBand?.chunk?.(J.midis || (J.midi != null ? [J.midi] : [64]), Math.max(0, Pe - e.currentTime), { vel: Vv }) || y(V, "rim", Pe, Vv * 0.65))
          : J.midis
          ? ex
            ? (window.IntervalBand?.strum?.(J.midis, Pe - e.currentTime, { vel: Vv, down: J.down !== !1, dur: Ie, roll: J.roll ?? 0.018, strings: J.strings || null, exact: !0, contact }) || J.midis.forEach((mm, j) => u(V, mm, Pe, { dur: Ie, vel: Vv, exact: !0, contact: singleContact(contact, j) })))
            : m(V, J.midis, Pe, { dur: Ie, vel: J.vel ?? 0.7, strings: J.strings || null, down: J.down !== !1, strum: J.roll ?? 0.014, contact })
          : J.midi !== void 0 && u(V, J.midi, Pe, { dur: Ie, vel: Vv, str: J.str, exact: ex, contact,
              releaseAt: ex && Number.isInteger(J.str) && Number.isFinite(J.end) && J.end > J.at ? U + J.end * ce : undefined }),
          (J.midis || J.midi !== void 0) &&
            x(Pe, () =>
              globalThis.dispatchEvent?.(
                new CustomEvent("ivl-notes", {
                  detail: { midis: J.midis || [J.midi], vel: ex ? Vv : J.vel ?? 0.7, dur: Ie, src: "score" },
                }),
              ),
            ),
          J.drum && y(V, J.drum, Pe, Vv, ex && !!onStart),
          x(Pe, () => q?.(J, Ie)),
          (re = Math.max(re, Pe + Ie)));
      }
      ($({ playing: !0, owner: C, label: L, beats: 0, beat: -1, tempo: T, place: Q, href: D }),
        x(re + 0.1, () => v(60)));
      // A player can tap ahead of a scheduled beat, before its visual cue.
      onStart?.({ context: e, start: U, secondsPerBeat: ce });
    },
    startTransport(k) {
      if ((v(40), !d())) return !1;
      let T = p(),
        C = k.stepsPerBeat || 4,
        L = k.beatsPerBar || 4,
        _ = 0,
        q = 0,
        ee = e.currentTime + 0.1;
      ((i = { bus: T, timers: [], kind: "transport", program: k, onDone: k.onDone }),
        $({
          playing: !0,
          owner: k.owner,
          label: k.label?.(0, 0) ?? "",
          beats: L,
          beat: -1,
          tempo: k.tempo ? k.tempo() : t.get().tempo,
          // the shared tempo drives it (so the dock may change it), or it keeps a tempo of its own
          follows: !k.tempo || !!k.followsTempo,
          place: k.place,
          carryJam: !!k.carryJam,
          href: k.href,
        }));
      let Q = () => {
        for (; i && ee < e.currentTime + ya; ) {
          let D = k.tempo ? k.tempo() : t.get().tempo,
            V = 60 / D / C,
            ce = k.swing && q % 2 === 1 ? V * k.swing : 0,
            Ee = ee + ce;
          for (let J of k.steps(_, q) || [])
            (J.drum && y(T, J.drum, Ee, J.vel ?? 0.8),
              J.midis && m(T, J.midis, Ee, { dur: J.dur ?? V * C * 1.8, vel: J.vel ?? 0.6, down: J.down ?? !0 }),
              J.midi !== void 0 && u(T, J.midi, Ee, { dur: J.dur ?? V * C, vel: J.vel ?? 0.7 }),
              (J.midis || J.midi !== void 0) &&
                x(Ee, () =>
                  globalThis.dispatchEvent?.(
                    new CustomEvent("ivl-notes", {
                      detail: { midis: J.midis || [J.midi], vel: J.vel ?? 0.6, dur: J.dur ?? V * C * 1.8 },
                    }),
                  ),
                ));
          let U = _,
            re = q;
          (x(Ee, () => {
            (k.onStep?.(U, re, Math.floor(re / C)),
              re % C === 0 &&
                $({
                  playing: !0,
                  owner: k.owner,
                  label: k.label?.(U, re) ?? "",
                  beats: L,
                  beat: Math.floor(re / C),
                  tempo: D,
                  follows: !k.tempo || !!k.followsTempo,
                  place: k.place,
                  carryJam: !!k.carryJam,
                  href: k.href,
                }));
          }),
            (ee += V),
            q++,
            q >= L * C && ((q = 0), _++));
        }
      };
      return ((i.tick = setInterval(Q, ka)), Q(), !0);
    },
    stopAll(k) {
      // leave release v1: given a length (leaving a place), whatever is playing lets go over it: the band engine's
      // voices and a partner fade with it, this bus ramps down. A note left ringing from the neck is not "playing"
      // and keeps its own decay, as before.
      if (k > 0 && i) {
        try {
          window.IntervalBand?.release?.(k);
        } catch {}
      }
      v(k > 0 ? k : 90);
    },
  };
}
var Co = {
  major: "major",
  maj: "major",
  ionian: "major",
  minor: "minor",
  min: "minor",
  m: "minor",
  aeolian: "minor",
  dorian: "dorian",
  phrygian: "phrygian",
  lydian: "lydian",
  mixolydian: "mixolydian",
  locrian: "locrian",
  "harmonic minor": "harmonicMinor",
  "melodic minor": "melodicMinor",
  "phrygian dominant": "phrygianDominant",
  "major pentatonic": "majorPentatonic",
  "minor pentatonic": "minorPentatonic",
  pentatonic: "minorPentatonic",
  blues: "minorPentatonic",
};
function $a(t) {
  let e = /^\s*([a-g])\s*(#|♯|b|♭)?\s*(.*?)\s*$/i.exec(t);
  if (!e) return null;
  let n = e[3].toLowerCase().replace(/\s+/g, " "),
    o = n === "" ? "major" : Co[n];
  if (!o || (n && !Co[n])) return null;
  let s = e[2] ? (/[#♯]/.test(e[2]) ? 1 : -1) : 0;
  return { tonic: { letter: "CDEFGAB".indexOf(e[1].toUpperCase()), acc: s }, scale: o };
}
function wa(t) {
  let n = [
    ["Home", "Pinned music and recent discoveries", "#/stand", "home", "stand home resume pins pinned recent"],
    ["Fretboard", "Every note of the key on the neck", "#/fretboard", "fretboard", "neck explore"],
    ["Library", "Reference, guides and studies", "#/library", "library", "read lessons articles"],
    [
      "Library \xB7 Chord book",
      "Every grip for every chord, on the instrument in your hands",
      "#/library/chords",
      "chord-book",
      "chord chords grips grip shapes voicings dictionary chart barre open caged triads drop shell power arpeggio",
      !0,
    ],
    [
      "Library \xB7 Terms",
      "Musical terms explained in plain language for your instrument",
      "#/library/terms",
      "read",
      "terms glossary dictionary words definitions vocabulary what is meaning",
      !0,
    ],
    [
      "Tools",
      "Compare chords, find notes and explore sounds",
      "#/practice",
      "tools",
      "tools toolbox compare chord changes notes",
    ],
    [
      "Jam",
      "Play along with a progression and a groove",
      "#/jam",
      "jam",
      "backing track accompaniment groove drums progression play along",
    ],
    /* app audit v1: the Fretboard as it is (Neck · Boxes · Chords · Intervals · Keys, NAVIGATION.md), each old view
       under the tab that took its job; the old words stay in the keywords, so "shapes" or "seams" still find them */
    [
      "Fretboard \xB7 Neck",
      "Follow the blue home squares from box to box across the neck",
      "#/fretboard",
      "note-map",
      "neck whole neck scale shapes scale shapes positions step walk caged pentatonic 3 per string three notes per string 3nps map notes where",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes",
      "Every box of the scale: stacked up the neck, close up, and joined to its neighbours",
      "#/fretboard/boxes",
      "shape",
      "boxes box sheet shapes scale shapes caged positions patterns pentatonic boxes 3 per string three notes per string 3nps fingering fingers finger box one box one shape hand memorise memorize stack close-ups",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: Joins",
      "Each pair of neighbouring boxes in one drawing, and the notes they share",
      "#/fretboard/boxes?mode=join",
      "caged",
      "joins join connect route bridge next shape shift position change seams seam overlap shared notes doorway doorways compare neighbours other fingerings alternative routes slide",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: How 3 per string is built",
      "Three notes per string, fragment by fragment",
      "#/fretboard/build",
      "build",
      "build 3nps three notes per string construct pattern shape how it is built",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: Same note elsewhere",
      "Tap a note to find the same pitch and its octaves",
      "#/fretboard/shapes?box=all&matches=1",
      "octaves",
      "same note elsewhere map notes octaves octave unison where repeats",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: One string",
      "The scale laid out along a single string",
      "#/fretboard/string",
      "spot",
      "one string single string linear horizontal along the string",
      !0,
    ],
    [
      "Fretboard \xB7 Chords",
      "Chords of the key, CAGED chord shapes, voice leading",
      "#/fretboard/chords",
      "triad",
      "chords caged voice leading triads inversions chord box",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: What stays",
      "The notes two chords share, held in place",
      "#/fretboard/common",
      "common",
      "common tones what stays shared notes pivot chord change voice leading",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: Guide tones",
      "Thirds and sevenths leading through ii\u2013V\u2013I",
      "#/fretboard/guide",
      "phrase",
      "guide tones voice leading lines thirds sevenths ii v i jazz",
      !0,
    ],
    [
      "Fretboard \xB7 Intervals",
      "How far apart? Every place an interval lands, its shape, spelling and sound",
      "#/fretboard/intervals",
      "interval",
      "interval guide distance third fifth octave tritone shape inversion fragment pattern patterns repeat motif sequence g b shift seam b string major third tuning bend",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony · Mode ruler",
      "Compare modes with the same root or the same notes",
      "#/fretboard/modes",
      "mode-rule",
      "harmony modes mode ruler mode rule scale ruler mode atlas slide rule dorian lydian mixolydian phrygian aeolian locrian parallel relative chords stacked thirds exotic scales scale names melodic minor harmonic minor harmonic major altered lydian dominant phrygian dominant spanish gypsy hungarian byzantine hirajoshi neapolitan",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony · Circle of Fifths",
      "Find nearby keys and the chords they share",
      "#/fretboard/keys",
      "fifths-compass",
      "harmony fifths compass circle of fifths keys key signature relative minor sharps flats",
      !0,
    ],
    [
      "Jam \xB7 Follow the chords",
      "Each chord\u2019s tones, marked on your scale as the progression moves",
      "#/jam?follow=1&fit=1",
      "target",
      "follow the changes follow chords chord tones progression targets arpeggio",
      !0,
    ],
    [
      "Jam \xB7 ii\u2013V\u2013I study",
      "Three chords, one set of notes, three perspectives",
      "#/jam/ii-v-i",
      "prog-xray",
      "ii v i two five one jazz dorian mixolydian improvise",
      !0,
    ],
    [
      "Jam \xB7 Dorian vamp",
      "Improvise over a vamp that carries the major 6th",
      "#/jam/vamp-dorian",
      "loop",
      "dorian vamp modal improvise",
      !0,
    ],
  ].map(([o, s, i, a, r, c]) => ({ group: "Go to", title: o, sub: s, href: i, icon: a, kw: r, deep: c }));
  n.push(...ivTools.entries());
  return (
    n.push(
      {
        group: "Actions",
        title: "Key and instrument",
        sub: "Key, scale, instrument and tuning  \xB7  K",
        run: () => t.openContext(),
        icon: "key",
        kw: "key scale mode labels degrees names",
      },
      {
        group: "Actions",
        title: "Pulse \xB7 Metronome",
        sub: "Tempo, metre, subdivisions and feel  \xB7  M",
        run: () => (window.IntervalRhythm?.open ? window.IntervalRhythm.open() : t.openContext()),
        icon: "metronome",
        kw: "pulse metronome tempo bpm tap click beat meter time signature subdivisions groove",
      },
      {
        group: "Actions",
        title: "Instrument and tuning",
        sub: "Guitar, bass, ukulele or banjo, tuning, capo, hand",
        run: () => t.openContext({ expand: "inst" }),
        icon: "fretboard",
        kw: "instrument tuning capo ukulele guitar bass banjo 7-string 8-string extended range left handed drop d dadgad open g low g high g",
      },
      {
        group: "Actions",
        title: "Tuner",
        sub: "Listen to your strings, or tune by ear  \xB7  T",
        run: () => window.IntervalTunerOpen?.(),
        icon: "tuner",
        kw: "tuner tune tuning in tune out of tune flat sharp pitch strings a440 calibration microphone audio interface minifuse scarlett reference note",
      },
      // colour check v2: see the app as people with red-green colour blindness, or no colour vision, see it.
      // For this visit only: it isn't a setting, and a reload ends it.
      ...[
        ["grey", "greyscale", "No colour at all: roots, chord tones and colour notes should still read by shape"],
        ["deutan", "red\u2013green (deutan)", "The most common red\u2013green type"],
        ["protan", "red\u2013green (protan)", "The other common red\u2013green type"],
        ["off", "off", "Back to full colour"],
      ].map(([v, name, sub]) => ({
        group: "Actions",
        searchOnly: !0,
        title: `Colour check: ${name}`,
        sub,
        run: () => {
          window.__ivSessionCheck = v === "off" ? null : v;
          document.documentElement.dataset.check = v;
        },
        icon: "eye",
        kw: "colour color check preview blind blindness cvd accessibility greyscale grayscale deutan protan red green " + v,
      })),
      {
        group: "Actions",
        title: "Settings",
        task: "settings",
        sub: "Paper or black paper, text size, motion, sound, your data",
        run: () => t.openSettings(),
        icon: "gear",
        kw: "settings preferences dark light theme graphite paper text size volume mute motion reset",
      },
      {
        group: "Actions",
        searchOnly: !0,
        title: "Feel diagnostics",
        sub: "Tap-to-sound delay, light and sound sync, timing",
        run: () => window.IntervalFeel?.diagnostics?.open(),
        icon: "band",
        kw: "feel diagnostics latency delay lag timing sync calibration tap",
      },
    ),
    n
  );
}
function xa(t) {
  let e = {};
  try {
    e = JSON.parse(IntervalStore.get("interval.library.v1") || "{}");
  } catch {}
  let n = new Map((t.content?.readings ?? []).map((o) => [o.id, o]));
  return Object.entries(e.visited || {})
    .sort((o, s) => s[1] - o[1])
    .slice(0, 3)
    .map(([o]) => n.get(o))
    .filter(Boolean)
    .map((o) => ({ group: "Recent", title: o.title, sub: o.summary, href: `#/library/${o.id}`, icon: "library" }));
}
var Ma = ["Go to", "Chords", "Tools", "Practice", "Terms", "Readings", "Sections", "Actions"],
  Sa = { "Go to": 4, Chords: 8, Tools: 3, Practice: 5, Terms: 5, Readings: 8, Sections: 5, Actions: 3 };
function Ao(t, e) {
  let scope = "all",
    scopes = window.ivFindScopes || [
      { id: "all", label: "All" },
      { id: "practice", label: "Tools" },
      { id: "library", label: "Library" },
      { id: "terms", label: "Terms" },
      { id: "chords", label: "Chords" },
    ],
    n = l("input", {
      type: "search",
      placeholder: "Find a tool, guide, term, chord or key",
      "aria-label": "Find",
      "aria-controls": "iv-find-list",
      "aria-autocomplete": "list",
      autocomplete: "off",
      spellcheck: "false",
      "data-k": "find-input",
    }),
    scopeBar = l("div", { class: "iv-find-scopes", role: "radiogroup", "aria-label": "Filter Find by scope" }),
    srStatus = l("div", { class: "iv-sr", role: "status", "aria-live": "polite" }),
    o = l("ul", { class: "iv-find-list", id: "iv-find-list", role: "listbox", "aria-label": "Results" }),
    s = l(
      "dialog",
      { class: "iv-find", "aria-label": "Find" },
      l(
        "div",
        { class: "iv-find-in" },
        l(
          "div",
          { class: "iv-find-field" },
          Be("search"),
          n,
          l(
            "button",
            { type: "button", class: "iv-btn is-quiet", "aria-label": "Close", onclick: () => s.close(), html: "" },
            Be("close"),
          ),
        ),
        scopeBar,
        srStatus,
        o,
        l(
          "div",
          { class: "iv-find-hint" },
          "Try a key like \u201Cd dorian\u201D, a chord like \u201CAm7\u201D, or a topic.  \u2191 \u2193 Enter \xB7 Esc",
        ),
      ),
    );
  (s.addEventListener("click", (u) => u.target === s && s.close()), t.appendChild(s));
  let i = null,
    loadingTerms = false,
    indexedTerms = false,
    a = [],
    r = 0,
    paintScopes = () => {
      be(
        scopeBar,
        ...scopes.map((sc) =>
          l(
            "button",
            {
              type: "button",
              role: "radio",
              class: "iv-find-scope",
              "aria-checked": String(scope === sc.id),
              "data-k": `find-scope-${sc.id}`,
              onclick: () => {
                scope = sc.id;
                paintScopes();
                a = d(n.value);
                r = 0;
                f();
                n.focus();
              },
            },
            sc.label,
          ),
        ),
      );
    },
    c = () => {
      let u = wa(e).concat(window.ivExtraFind ? window.ivExtraFind() : [], window.ivTermsFind ? window.ivTermsFind() : []);
      // titles v1 (14 Dec, Owner K4): one lesson keeps one title on every instrument, so a path lesson names its path
      const inPath = new Map();
      for (const p of e.content?.collections ?? []) if (p.kind === "path") for (const id of p.items || []) inPath.has(id) || inPath.set(id, p.title);
      // a reference page keeps its place on the Reference shelf when a guide also uses it (lib2.js, lxGuide)
      for (const m of e.content?.readings ?? []) m.kind === "reference" && inPath.delete(m.id);
      for (let m of e.content?.readings ?? []) {
        let h = {
          lesson: "Lesson",
          reference: "Reference",
          song: "Learning songs",
          howto: "How-to",
          study: "Study",
          question: "Question",
        }[m.kind];
        u.push({
          group: "Readings",
          title: m.title,
          sub: `${inPath.get(m.id) || h + (m.instrument === "ukulele" ? " \xB7 ukulele" : "")} \xB7 ${m.summary}`,
          href: `#/library/${m.id}`,
          icon: "library",
          kw: `${(m.keywords || []).join(" ")} ${(m.asks || []).join(" ")} ${m.topic ?? ""} ${m.id}`,
          first: m.keywords?.[0],
          instrument: m.instrument,
        });
        for (let w of m.sections || [])
          u.push({
            group: "Sections",
            title: w.title,
            sub: `in ${m.title}`,
            href: `#/library/${m.id}?s=${w.id}`,
            icon: "read",
            kw: "",
            instrument: m.instrument,
            weak: !0,
          });
      }
      const n = window.ivNorm;
      return u.map((m) => ({ ...m, name: n(m.title), core: window.ivCore(m.title), hay: n(`${m.title} ${m.kw ?? ""}`), first: n(m.first), sum: n(m.sub) }));
    };
  // Before a word is typed, Find offers what you kept and what you had open last.
  function mine() {
    if (!window.IVRoom?.on) return xa(e);
    let S = {};
    try {
      S = JSON.parse(IntervalStore.get("interval.stand.v1") || "{}");
    } catch {}
    const row = (group) => (p) => ({ group, title: p.title, sub: p.sub || "", href: p.href, icon: { fretboard: "fretboard", jam: "jam", practice: "practice" }[p.place] || "library" });
    const pins = (S.pins || []).map(row("Pinned")), kept = new Set(pins.map((p) => p.href));
    return [
      ...pins,
      ...(S.setups || []).map((s) => ({ group: "Saved setups", title: s.name, sub: s.style || "", icon: "pin", run: () => window.ivStandLoad?.().then((x) => x.applySetup(s.id)) })),
      ...(S.lately || []).filter((p) => !kept.has(p.href)).slice(0, 5).map(row("Recent")),
    ];
  }
  function d(u) {
    !i &&
      window.ivContentText &&
      !window.ivContentTextReady?.() &&
      window.ivContentText().then(
        () => (i = null),
        () => {},
      );
    // Terms and reading bodies load independently. The initial empty query
    // already cached a list, so a populated index cannot stand in for readiness.
    const ready = !!window.ivTermsReady?.();
    if (!ready && !loadingTerms && window.ivTermsLoad && (u.trim() || scope === "terms")) {
      loadingTerms = true;
      window.ivTermsLoad().then(() => {
        loadingTerms = false;
        if (!s.open) return;
        const selected = r > 0 && a[r];
        a = d(n.value);
        r = selected ? Math.max(0, a.findIndex(x => x.title === selected.title && x.href === selected.href)) : 0;
        f();
      }, () => { loadingTerms = false; });
    }
    if (!i || indexedTerms !== ready) {
      i = c();
      indexedTerms = ready;
    }
    let m = u.trim().toLowerCase(),
      inScope = (x) => (window.ivFindMatchScope ? window.ivFindMatchScope(x, scope) : !0);
    if (!m) {
      if (scope === "chords") return window.ivFindChords ? window.ivFindChords("") : [];
      if (scope === "terms") return i.filter((x) => inScope(x)).slice(0, 12);
      if (scope === "practice") return i.filter((x) => inScope(x)).slice(0, 14);
      if (scope === "library") return [...xa(e), ...i.filter((x) => x.group === "Readings").slice(0, 10)];
      return [...mine(), ...i.filter((x) => x.group === "Go to" && !x.deep && !/^#\/(fretboard|library|practice|jam)$/.test(x.href || "")), ...i.filter((x) => x.group === "Actions" && !x.searchOnly)];
    }
    const asked = window.ivQuery(m), typed = window.ivNorm(m), tokens = asked.tokens;
    let w = [], rest = [], answers = [], music = window.ivMusicMatcher(u);
    if ((scope === "all" || scope === "chords") && window.ivFindChords) {
      w.push(...window.ivFindChords(u));
    }
    const task = window.ivTaskName(m);
    for (let x of i) {
      if (!inScope(x)) continue;
      const far = asked.far(x.instrument);
      const answer = x.group === "Readings" ? asked.answer(x.href.slice(10), x.instrument) : -1;
      if (answer >= 0) { answers[answer] = x; continue; }
      if (task && x.task === task) { w.push({...x, score:650}); continue; }
      if (music) {
        const score = music(x.title) ? 40 : music(x.hay) ? 22 : music(x.sum) ? 8 : 0;
        if (score) w.push({ ...x, far, score });
        continue;
      }
      const T = x.name;
      let k = 0, hits = 0;
      for (const { typed: t, any } of tokens) {
        const s = t.test(T) ? 40 : any.test(T) ? 30 : t.test(x.hay) ? 22 : any.test(x.hay) ? 18 : any.test(x.sum) ? 8 : 0;
        // a page's first keyword is what it is about
        s && (hits++, (k += s + (any.test(x.first) ? 6 : 0)));
      }
      if (!hits) continue;
      const all = hits === tokens.length;
      if (all) k += T === typed ? 200 : x.group !== "Sections" && x.core === asked.core ? 190 : x.group !== "Sections" && x.core === asked.about ? 150 : T.startsWith(typed) || (!asked.soft.length && x.core.startsWith(asked.core + " ")) ? 120 : 0;
      for (const s of asked.soft) k += s.test(T) ? 10 : s.test(x.hay) ? 6 : 0;
      if (asked.phrase) k += asked.phrase.test(T) ? 30 : asked.phrase.test(x.hay) ? 20 : 0;
      if (asked.named && x.instrument === asked.named) k += 25;
      // Half the words is enough only when too few pages have them all, and never on a passing mention.
      if (all) w.push({ ...x, far, score: k - (x.weak ? 15 : 0) });
      else if (!x.weak && hits * 2 >= tokens.length && k >= 18 * hits) rest.push({ ...x, far, hits, group: "Closest", score: k });
    }
    answers = answers.filter(Boolean).slice(0, 2);
    w = w.filter((x) => !answers.some((a) => a.href === x.href));
    const direct = {home:"#/stand", stand:"#/stand", pins:"#/stand", pinned:"#/stand", tools:"#/practice", circle:"#/fretboard/keys", chords:"#/fretboard/chords"};
    for (const hit of w) {
      if (hit.group === "Go to" && (hit.title.toLowerCase() === m || (direct[m] && hit.href === direct[m]))) hit.score += 500;
    }
    if (m === "pins" || m === "pinned") {
      const pins = w.find(hit => hit.href === "#/stand");
      if (pins) Object.assign(pins, {title:"Pinned on Home", href:"#/stand?show=pins", sub:"Open your pinned music"});
    }
    w.sort((x, k) => !!x.far - !!k.far || k.score - x.score);
    rest = w.length + answers.length < 3 ? rest.sort((x, k) => !!x.far - !!k.far || k.hits - x.hits || k.score - x.score).slice(0, 8) : [];
    let y = [],
      v = scope === "all" ? $a(u) : null;
    if (v) {
      let x = fe(v.tonic, v.scale);
      y.push({
        group: "Key",
        title: `Make ${x.name()} the key`,
        sub: "Every place follows; Undo is one tap away",
        icon: "key",
        run: () => {
          // Undo restores this key only: the shared history also holds tempo writes from the metronome and pulse.
          let was = e.context.get();
          return (
            e.context.set(v) &&
            e.receipt({
              text: `${x.name()} is now the key`,
              detail: "The fretboard, readings and Jam follow this key.",
              undo: () => e.context.set({ tonic: was.tonic, scale: was.scale }),
            })
          );
        },
      });
    }
    let $ = w[0];
    const best = (x) => ({ ...x, group: scope === "all" ? "Best match" : x.group });
    // A chord, a tool or a place asked for by name comes before the pages that answer a question, and so does the term
    // the question is about.
    if ($ && answers.length && !$.exact && $.score < 500 && $.name !== typed && ($.group !== "Terms" || $.core !== asked.core || asked.named)) $ = null;
    // A term, a tool or a place says what the thing is. The page about it stands beside it.
    if ($ && !v && !answers.length && $.group !== "Chords" && $.score < 500)
      answers = w.filter((x) => x !== $ && x.group === "Readings" && !x.far && x.score >= 28 * tokens.length).slice(0, $.group === "Readings" ? 0 : 1);
    // Enter on a chord opens its grips. Changing every place's key is an
    // explicit second choice, still first for a key with no matching chord.
    if ($) $.group === "Chords" && $.exact ? y.unshift(best($)) : y.push(best($));
    y.push(...answers.map(best));
    for (let x of Ma) y.push(...w.filter((k) => k.group === x && k !== $ && !answers.includes(k)).slice(0, scope === "all" ? Sa[x] : 14));
    return y.concat(rest);
  }
  function sel(w, scroll = false) {
    if (w === r || w < 0 || w >= a.length) return;
    o.querySelector(`#iv-find-${r}`)?.setAttribute("aria-selected", "false");
    r = w;
    let el = o.querySelector(`#iv-find-${r}`);
    el?.setAttribute("aria-selected", "true");
    n.setAttribute("aria-activedescendant", a.length ? `iv-find-${r}` : "");
    scroll && el?.scrollIntoView({ block: "nearest" });
  }
  function f() {
    let u = null,
      m = [];
    (a.forEach((h, w) => {
      (h.group !== u && ((u = h.group), m.push(l("li", { class: "iv-find-group", role: "presentation" }, u))),
        m.push(
          l(
            "li",
            {
              class: "iv-find-item",
              role: "option",
              id: `iv-find-${w}`,
              "aria-selected": String(w === r),
              onclick: () => p(w),
              onmousemove: () => sel(w),
            },
            Be(h.icon || "arrow"),
            l("div", { class: "iv-find-item-t" }, l("strong", null, h.title), h.sub ? l("span", null, h.sub) : null),
          ),
        ));
    }),
      be(
        o,
        m.length
          ? m
          : [
              l(
                "li",
                { class: "iv-find-empty" },
                scope === "all"
                  ? "Nothing matches that. Try a topic (\u201Ctriads\u201D), a chord (\u201CAm7\u201D), or a key (\u201Ca minor\u201D)."
                  : `Nothing in ${scopes.find((x) => x.id === scope)?.label || scope} matches that. Switch scope to All to search everywhere.`,
                W({k:"find-reset", label:scope === "all" ? "Browse topics" : "Search all",
                  onClick:()=>{
                    if (scope === "all") n.value = "";
                    scope = "all";
                    paintScopes();
                    a = d(n.value);
                    r = 0;
                    f();
                    n.focus();
                  }}),
              ),
            ],
      ),
      (srStatus.textContent = `${a.length} ${a.length === 1 ? "result" : "results"} in ${scopes.find((x) => x.id === scope)?.label || "All"}`),
      n.setAttribute("aria-activedescendant", a.length ? `iv-find-${r}` : ""),
      o.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }));
  }
  function p(u) {
    let m = a[u];
    if (!m) return;
    s.close();
    if (m.href) {
      if (location.hash === m.href && m.href === "#/stand") document.getElementById("iv-main").scrollTop = 0;
      // Consume the temporary Find dialog entry. Back should reach the
      // original screen once, without an extra stop on a closed dialog.
      if (history.state?.ivSheet && location.hash !== m.href) location.replace(m.href);
      else location.hash = m.href.replace(/^#/, "");
    }
    m.run?.();
  }
  return (
    paintScopes(),
    n.addEventListener("input", () => {
      ((a = d(n.value)), (r = 0), f());
    }),
    n.addEventListener("keydown", (u) => {
      u.key === "ArrowDown"
        ? (u.preventDefault(), sel(Math.min(a.length - 1, r + 1), true))
        : u.key === "ArrowUp"
          ? (u.preventDefault(), sel(Math.max(0, r - 1), true))
          : u.key === "Enter" && (u.preventDefault(), p(r));
    }),
    {
      open(u = n.value, sc = scope) {
        ((scope = sc || "all"), paintScopes(), (n.value = u), (a = d(u)), (r = 0), f(), s.open || window.IVRoom?.dock(s, "find") || s.showModal(), n.focus());
        n.select();
      },
      search: d,
      setScope(sc) {
        ((scope = sc || "all"), paintScopes(), (a = d(n.value)), (r = 0), f());
      },
    }
  );
}
var Lt = {
    modes: "#/fretboard/modes",
    circle: "#/fretboard/keys",
    chords: "#/fretboard/chords",
    intervals: "#/fretboard/intervals",
    positions: "#/fretboard/boxes?mode=join",
    changes: "#/fretboard/common",
    connections: "#/fretboard/shapes?box=all",
    rhythm: "#/jam",
  };
// The old scene links are resolved at startup, before figure data arrives.
// Alias only u10's known scenes and let the figure choose the active tuning.
function ivU10Scene(example, id) {
  if (example !== "uke-u10") return;
  const scene = /^(explore|compare|transfer|why|try|recall|use)(?:-(?:high|low|baritone))?$/.exec(id)?.[1];
  if (scene) return ({ why: "compare", try: "compare", recall: "compare", use: "explore" })[scene] || scene;
}
function jo(t, e) {
  let n = String(t || "/");
  try {
    n = decodeURI(n);
  } catch {
    return { to: "#/fretboard", exact: !1 };
  }
  let [o, s] = n.split("#"),
    i = o.split("/").filter(Boolean),
    [a, r, c] = i,
    d = (f) => e.readings.find((p) => p.id.toLowerCase() === String(f).toLowerCase());
  if (!a) return { to: "#/fretboard", exact: !0 };
  if (a === "library") {
    if (!r) return { to: "#/library", exact: !0 };
    if (r === "read") {
      let f = e.readings.find((m) => m.slug === c);
      if (!f) return { to: "#/library", exact: !1 };
      let p = s && f.sections?.find((m) => m.id === s);
      if (p) return { to: `#/library/${f.id}?s=${p.id}`, exact: !0 };
      let u = /^example-(.+?)--(.+)$/.exec(s || "");
      let scene = u && f.id === "u10" && ivU10Scene(u[1], u[2]);
      return u && (scene || Ca(e, f, u[1], u[2]))
        ? { to: `#/library/${f.id}?fig=${u[1]}&v=${scene || u[2]}`, exact: !0 }
        : { to: `#/library/${f.id}`, exact: !s };
    }
    if (r === "ukulele" && c && d(c)) {
      let f = d(c).id,
        p = `uke-${f}`,
        scene = ivU10Scene(p, i[4]);
      return i[3] === "neck" && i[4] && (scene || e.examples?.[p]?.variants.some((u) => u.id.startsWith(`${i[4]}-`)))
        ? { to: `#/library/${f}?fig=${p}&v=${scene || i[4]}`, exact: !0 }
        : { to: `#/library/${f}`, exact: i.length === 3 };
    }
    return r === "tools" && Lt[c]
      ? { to: Lt[c], exact: !1 }
      : d(r)
        ? { to: `#/library/${d(r).id}`, exact: i.length === 2 }
        : { to: "#/library", exact: !1 };
  }
  if (a === "fretboard")
    return r
      ? (r === "charts" || r === "tools") && Lt[c]
        ? { to: Lt[c], exact: i.length === 3 && c !== "rhythm" }
        : Lt[r]
          ? { to: Lt[r], exact: !0 }
          : r === "figure"
            ? { to: "#/library/E03", exact: !1 }
            : { to: "#/fretboard", exact: !1 }
      : { to: "#/fretboard", exact: !0 };
  if (a === "practice" || a === "tools") {
    const {href} = ivTools.destination("#/practice/" + i.slice(1).join("/"));
    return {to:href, exact:!r || r === "compare"};
  }
  return a === "jam"
    ? { to: r === "charts" && Lt[c] ? Lt[c] : "#/jam", exact: i.length === 1 }
    : { to: "#/fretboard", exact: !1 };
}
function Ca(t, e, n, o) {
  return (
    e.blocks?.some((s) => s.t === "figure" && s.example === n) && t.examples?.[n]?.variants.some((s) => s.id === o)
  );
}
function Eo(t) {
  return /^#\/(library\/(read|ukulele|tools)\/|fretboard\/(charts|tools|connections|figure)|practice\/(exercises\/|(find|one-string|degree|landmarks|map|transfer)(?=$|[/?])|ear$|ps\.(root-bass|mode-compare|transpose)))/.test(
    t || "",
  );
}
var Po = "http://www.w3.org/2000/svg",
  No = { has: (f) => (window.IntervalInstruments?.inlays()?.single || [3, 5, 7, 9, 15, 17, 19, 21]).includes(f) },
  ws = { has: (f) => (window.IntervalInstruments?.inlays()?.double || [12, 24]).includes(f) },
  _t = 2 ** (-1 / 12),
  xs = 12,
  Lo = { fretSpacing: "compressed" };
