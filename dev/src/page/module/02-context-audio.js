function So({ storage: t = ba() } = {}) {
  let e = Mo("context", Rn, t),
    n = Mo("prefs", xo, t);
  (Ft[e.tuning] || (e.tuning = Rn.tuning), ve[e.scale] || (e.scale = Rn.scale));
  let o = new Set(),
    s = [],
    i = (r, keys = null) => o.forEach((c) => c({ kind: r, keys, context: e, prefs: n })),
    a = () => {
      try {
        (t?.setItem(vs.context, JSON.stringify(e)), t?.setItem(vs.prefs, JSON.stringify(n)));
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
    setPrefs(r) {
      let keys = Object.keys(r || {});
      ((n = { ...n, ...r }), a(), i("prefs", keys));
    },
    reset() {
      let r = { ctx: e, prefs: n };
      return (
        (e = structuredClone(Rn)),
        (n = structuredClone(xo)),
        a(),
        i("context"),
        i("prefs"),
        () => {
          (({ ctx: e, prefs: n } = r), a(), i("context"), i("prefs"));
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
function $s(t, e, { seed: n = 1 } = {}) {
  let o = 440 * Math.pow(2, (e - 69) / 12),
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
function To(t) {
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
        window.IntervalBand?.unlock();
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
      window.IntervalBand?.unlock();
    } catch {}
  };
  (globalThis.addEventListener?.("pointerdown", c, { capture: !0 }),
    globalThis.addEventListener?.("keydown", c, { capture: !0 }));
  let d = () => t.prefs().sound && r();
  function f(k) {
    if (!o.has(k)) {
      let T = $s(e.sampleRate, k, { seed: k * 7 + 3 }),
        C = e.createBuffer(1, T.length, e.sampleRate);
      (C.copyToChannel(T, 0), o.set(k, C));
    }
    return o.get(k);
  }
  function p() {
    let k = e.createGain();
    return (k.connect(n), k);
  }
  function u(k, T, C, { dur: L = 1.6, vel: _ = 0.8, str: Sx = null, exact: ex = !1 } = {}) {
    if (window.IntervalBand?.note(T, C - e.currentTime, { vel: _, dur: L, str: Sx, exact: ex })) return;
    let q = e.createBufferSource();
    q.buffer = f(T);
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
      return;
    }
    (ee.gain.setValueAtTime(_ * 0.55, C),
      ee.gain.setTargetAtTime(0, C + L, 0.08),
      q.connect(ee).connect(k),
      q.start(C),
      q.stop(C + L + 0.6));
  }
  function m(k, T, C, { strum: L = 0.014, dur: _ = 1.6, vel: q = 0.7, down: ee = !0, strings: ss = null, exact: ex = !1 } = {}) {
    // the hand v1: a chord is strummed by the band's guitarist's hand when the recorded guitar is ready
    if (T.length > 1 && window.IntervalBand?.strum?.(T, C - e.currentTime, { vel: q, down: ee, dur: _, roll: L, strings: ss, exact: ex })) return;
    (ee ? [...T].sort((D, V) => D - V) : [...T].sort((D, V) => V - D)).forEach((D, V) =>
      u(k, D, C + V * L, { dur: _, vel: q * (1 - V * 0.04), exact: ex }),
    );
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
  function y(k, T, C, L = 0.8) {
    if (window.IntervalBand?.drum(T, C - e.currentTime, L)) return;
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
    if (((i = null), T.timers.forEach(clearTimeout), clearInterval(T.tick), e)) {
      let C = e.currentTime;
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
    audition(k, { strum: T = 0.012, src: S = "audition" } = {}) {
      let _ = [].concat(k);
      if (window.IntervalFeel?.pressed?.(_)) return;
      if (!d()) return;
      let C = n,
        L = e.currentTime + 0.002;
      _.length > 1 ? m(C, _, L, { strum: T }) : u(C, _[0], L);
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
        onStep: q,
        onDone: ee,
        place: Q,
        href: D,
        exact: ex = !1,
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
      let Hin = new Set(), Hall = new Set();
      for (let H of Hs.values()) for (let J of H.all) Hall.add(J);
      // a tune written over the chords: a string the tune has just taken (up to 0.6 of a beat before the stroke, or
      // with it) is left to the tune, as one guitar would; the stroke plays the chord's other strings
      const lone = k.filter((J) => J.midi !== void 0 && Number.isInteger(J.str) && !Hall.has(J));
      for (let [J0, H] of Hs) {
        const P0 = U + J0.at * ce, dur = Math.max(...H.all.map((J) => Math.max(0.25, (J.len ?? 1) * ce * 1.1)));
        const play = H.all.filter((J) => !lone.some((N) => N.str === J.str && J0.at - N.at <= 0.6 && J0.at - N.at >= -0.06));
        if (play.length >= 2 && window.IntervalBand?.strum?.(play.map((J) => J.midi), P0 - e.currentTime, { vel: 0.7, down: H.down, dur, strings: play.map((J) => J.str) }))
          for (let J of H.all) Hin.add(J);
      }
      for (let J of k) {
        let Pe = U + J.at * ce,
          Ie = ex ? Math.max(0.015, (J.len ?? 1) * ce) : Math.max(0.25, (J.len ?? 1) * ce * 1.1),
          Vv = J.vel ?? 0.8;
        (Hin.has(J)
          ? 0
          : J.chunk
          ? (window.IntervalBand?.chunk?.(J.midis || (J.midi != null ? [J.midi] : [64]), Math.max(0, Pe - e.currentTime), { vel: Vv }) || y(V, "rim", Pe, Vv * 0.65))
          : J.midis
          ? ex
            ? (window.IntervalBand?.strum?.(J.midis, Pe - e.currentTime, { vel: Vv, down: J.down !== !1, dur: Ie, roll: J.roll ?? 0.018, strings: J.strings || null, exact: !0 }) || J.midis.forEach((mm) => u(V, mm, Pe, { dur: Ie, vel: Vv, exact: !0 })))
            : m(V, J.midis, Pe, { dur: Ie, vel: J.vel ?? 0.7, strings: J.strings || null, down: J.down !== !1, strum: J.roll ?? 0.014 })
          : J.midi !== void 0 && u(V, J.midi, Pe, { dur: Ie, vel: Vv, str: J.str, exact: ex }),
          (J.midis || J.midi !== void 0) &&
            x(Pe, () =>
              globalThis.dispatchEvent?.(
                new CustomEvent("ivl-notes", {
                  detail: { midis: J.midis || [J.midi], vel: ex ? Vv : J.vel ?? 0.7, dur: Ie, src: "score" },
                }),
              ),
            ),
          J.drum && y(V, J.drum, Pe, Vv),
          x(Pe, () => q?.(J)),
          (re = Math.max(re, Pe + Ie)));
      }
      ($({ playing: !0, owner: C, label: L, beats: 0, beat: -1, tempo: T, place: Q, href: D }),
        x(re + 0.1, () => v(60)));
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
    ["Stand", "Your lead sheet, today\u2019s set, pins and daily card", "#/stand", "fretboard", "stand home resume pins cue today daily card"],
    ["Fretboard", "Every note of the key on the neck", "#/fretboard", "fretboard", "neck explore"],
    ["Library", "Lessons, reference and studies", "#/library", "library", "read lessons articles"],
    [
      "Library \xB7 Chord book",
      "Every grip for every chord, on the instrument in your hands",
      "#/library/chords",
      "library",
      "chord chords grips grip shapes voicings dictionary chart barre open caged triads drop shell power arpeggio",
      !0,
    ],
    [
      "Library \xB7 Terms",
      "Musical terms explained in plain language for your instrument",
      "#/library/terms",
      "library",
      "terms glossary dictionary words definitions vocabulary what is meaning",
      !0,
    ],
    [
      "Practice",
      "Short sessions that test what you know",
      "#/practice",
      "practice",
      "exercise drill quiz ear training",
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
      "The scale on the whole neck, roots in red; step from box to box",
      "#/fretboard",
      "fretboard",
      "neck whole neck scale shapes scale shapes positions step walk caged pentatonic 3 per string three notes per string 3nps map notes where",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes",
      "Every box of the scale: stacked up the neck, close up, and joined to its neighbours",
      "#/fretboard/boxes",
      "fretboard",
      "boxes box sheet shapes scale shapes caged positions patterns pentatonic boxes 3 per string three notes per string 3nps fingering fingers finger box one box one shape hand memorise memorize stack close-ups",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: Joins",
      "Each pair of neighbouring boxes in one drawing, and the notes they share",
      "#/fretboard/boxes?mode=join",
      "fretboard",
      "joins join connect route bridge next shape shift position change seams seam overlap shared notes doorway doorways compare neighbours other fingerings alternative routes slide",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: How 3 per string is built",
      "Three notes per string, fragment by fragment",
      "#/fretboard/build",
      "fretboard",
      "build 3nps three notes per string construct pattern shape how it is built",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: Same note elsewhere",
      "Tap a note on the whole neck: rings mark everywhere it sounds again",
      "#/fretboard/shapes?box=all",
      "fretboard",
      "same note elsewhere map notes octaves octave unison where repeats",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: One string",
      "The scale laid out along a single string",
      "#/fretboard/string",
      "fretboard",
      "one string single string linear horizontal along the string",
      !0,
    ],
    [
      "Fretboard \xB7 Chords",
      "Chords of the key, CAGED chord shapes, voice leading",
      "#/fretboard/chords",
      "fretboard",
      "chords caged voice leading triads inversions chord box",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: What stays",
      "The notes two chords share, held in place",
      "#/fretboard/common",
      "fretboard",
      "common tones what stays shared notes pivot chord change voice leading",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: Guide tones",
      "Thirds and sevenths leading through ii\u2013V\u2013I",
      "#/fretboard/guide",
      "fretboard",
      "guide tones voice leading lines thirds sevenths ii v i jazz",
      !0,
    ],
    [
      "Fretboard \xB7 Intervals",
      "How far apart? Every place an interval lands, its shape, spelling and sound",
      "#/fretboard/intervals",
      "fretboard",
      "interval guide distance third fifth octave tritone shape inversion fragment pattern patterns repeat motif sequence g b shift seam b string major third tuning bend",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony: Mode Rule",
      "Modal slide rule: compare modes from the same root or the same notes",
      "#/fretboard/modes",
      "fretboard",
      "harmony modes mode rule mode atlas slide rule dorian lydian mixolydian phrygian aeolian locrian parallel relative chords stacked thirds exotic scales scale names melodic minor harmonic minor harmonic major altered lydian dominant phrygian dominant spanish gypsy hungarian byzantine hirajoshi neapolitan",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony: Fifths Compass",
      "Circle of fifths: keyhole, modes, neighbours and chords by function",
      "#/fretboard/keys",
      "fretboard",
      "harmony fifths compass circle of fifths keys key signature relative minor sharps flats",
      !0,
    ],
    [
      "Jam \xB7 Follow the chords",
      "Each chord\u2019s tones, marked on your scale as the progression moves",
      "#/jam?follow=1&fit=1",
      "jam",
      "follow the changes follow chords chord tones progression targets arpeggio",
      !0,
    ],
    [
      "Jam \xB7 ii\u2013V\u2013I study",
      "Three chords, one set of notes, three perspectives",
      "#/jam/ii-v-i",
      "jam",
      "ii v i two five one jazz dorian mixolydian improvise",
      !0,
    ],
    [
      "Jam \xB7 Dorian vamp",
      "Improvise over a vamp that carries the major 6th",
      "#/jam/vamp-dorian",
      "jam",
      "dorian vamp modal improvise",
      !0,
    ],
  ].map(([o, s, i, a, r, c]) => ({ group: "Go to", title: o, sub: s, href: i, icon: a, kw: r, deep: c }));
  // practice v3: every exercise, and each level by name ("Name the changes", "Against the clock")
  for (let x of PX3)
    n.push({ group: "Go to", title: `Practice \xB7 ${x.title}`, sub: x.purpose, href: `#/practice/${x.id}`, icon: "practice", kw: `${x.kw} ${x.lv.join(" ").toLowerCase()}`, deep: !0 });
  n.push({ group: "Go to", title: "Practice \xB7 Today", sub: "Three short rounds, mixed: what\u2019s due, what\u2019s weakest, then music", href: "#/practice/today", icon: "practice", kw: "today daily routine session warm up mixed", deep: !0 });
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
        title: `Colour check: ${name}`,
        sub,
        run: () => {
          window.__ivSessionCheck = v === "off" ? null : v;
          document.documentElement.dataset.check = v;
        },
        icon: "gear",
        kw: "colour color check preview blind blindness cvd accessibility greyscale grayscale deutan protan red green " + v,
      })),
      {
        group: "Actions",
        title: "Settings",
        sub: "Paper or black paper, text size, motion, sound, your data",
        run: () => t.openSettings(),
        icon: "gear",
        kw: "settings preferences dark light theme graphite paper text size volume mute motion reset",
      },
      {
        group: "Actions",
        title: "Feel diagnostics",
        sub: "Tap-to-sound delay, light and sound sync, timing",
        run: () => window.IntervalFeel?.diagnostics?.open(),
        icon: "gear",
        kw: "feel diagnostics latency delay lag timing sync calibration tap",
      },
    ),
    n
  );
}
/* app audit v1: Find's "Up next": the lesson your path is on (the one the Library's path card points at) and today's
   practice. Reads the same records the Library and Practice keep; nothing new is stored. */
function ivUpNext(t) {
  let out = [];
  try {
    let lib = JSON.parse(IntervalStore.get("interval.library.v1") || "{}"),
      seen = (lib && lib.visited) || {},
      rd = new Map((t?.content?.readings ?? []).map((r) => [r.id, r])),
      ps = ivMyPaths(window.__ivPathsAll),
      p = ps.find((c) => c.items.some((id) => seen[id]) && c.items.some((id) => !seen[id])) || ps[0];
    if (p) {
      let k = p.items.findIndex((id) => !seen[id]),
        id = p.items[k < 0 ? 0 : k],
        r = rd.get(id);
      r && out.push({ group: "Up next", title: r.title, sub: `${p.title} \u00B7 ${k <= 0 ? "start here" : `lesson ${k + 1} of ${p.items.length}`}`, href: `#/library/${id}`, icon: "library" });
    }
  } catch (err) {}
  out.push({ group: "Up next", title: "Practice \u00B7 Today", sub: "Three short rounds, mixed: what\u2019s due, what\u2019s weakest, then music", href: "#/practice/today", icon: "practice" });
  return out;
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
var Ma = ["Go to", "Chords", "Terms", "Readings", "Sections", "Actions"],
  Sa = { "Go to": 4, Chords: 8, Terms: 5, Readings: 8, Sections: 5, Actions: 3 };
function Ao(t, e) {
  let scope = "all",
    scopes = window.ivFindScopes || [
      { id: "all", label: "All" },
      { id: "practice", label: "Practice" },
      { id: "library", label: "Library" },
      { id: "terms", label: "Terms" },
      { id: "chords", label: "Chords" },
    ],
    n = l("input", {
      type: "search",
      placeholder: "Find a lesson, exercise, term, chord, or key",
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
                if (scope === "terms" && window.ivTermsLoad && !window.ivTermsReady?.()) {
                  window.ivTermsLoad().then(() => { i = null; a = d(n.value); r = 0; f(); }, () => {});
                }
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
      for (let m of e.content?.readings ?? []) {
        let h = {
          lesson: "Lesson",
          reference: "Reference",
          song: "Learning songs",
          study: "Study",
          question: "Question",
        }[m.kind];
        u.push({
          group: "Readings",
          title: m.title,
          sub: `${h}${m.instrument === "ukulele" ? " \xB7 ukulele" : ""} \xB7 ${m.summary}`,
          href: `#/library/${m.id}`,
          icon: "library",
          kw: `${(m.keywords || []).join(" ")} ${m.topic ?? ""} ${m.id}`,
        });
        for (let w of m.sections || [])
          u.push({
            group: "Sections",
            title: w.title,
            sub: `in ${m.title}`,
            href: `#/library/${m.id}?s=${w.id}`,
            icon: "read",
            kw: "",
            weak: !0,
          });
      }
      return u.map((m) => ({ ...m, hay: `${m.title} ${m.kw ?? ""}`.toLowerCase(), sum: (m.sub ?? "").toLowerCase() }));
    };
  function d(u) {
    !i &&
      window.ivContentText &&
      !window.ivContentTextReady?.() &&
      window.ivContentText().then(
        () => (i = null),
        () => {},
      );
    !i && window.ivTermsLoad && !window.ivTermsReady?.() && (u.trim() || scope === "terms") && window.ivTermsLoad().then(() => (i = null, (a = d(n.value)), (r = 0), f()), () => {});
    i ??= c();
    let m = u.trim().toLowerCase(),
      inScope = (x) => (window.ivFindMatchScope ? window.ivFindMatchScope(x, scope) : !0);
    if (!m) {
      if (scope === "chords") return window.ivFindChords ? window.ivFindChords("") : [];
      if (scope === "terms") return i.filter((x) => inScope(x)).slice(0, 12);
      if (scope === "practice") return i.filter((x) => inScope(x)).slice(0, 14);
      if (scope === "library") return [...xa(e), ...i.filter((x) => x.group === "Readings").slice(0, 10)];
      return [...ivUpNext(e), ...xa(e), ...i.filter((x) => x.group === "Go to" && !x.deep && !/^#\/(fretboard|library|practice|jam)$/.test(x.href || "")), ...i.filter((x) => x.group === "Actions")];
    }
    let h = window.ivSearchTokens ? window.ivSearchTokens(m) : m.split(/[\s/]+/).filter(Boolean),
      w = [];
    if ((scope === "all" || scope === "chords") && window.ivFindChords) {
      for (let ch of window.ivFindChords(u)) w.push(ch);
    }
    for (let x of i) {
      if (!inScope(x)) continue;
      let k = 0,
        T = x.title.toLowerCase();
      T === m ? (k += 200) : T.startsWith(m) && (k += 120);
      for (let C of h) {
        let Cs = window.ivSyn ? window.ivSyn(C) : [C],
          E = (z) => z.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          L0 = new RegExp(`(^|[^a-z0-9])${E(C)}`),
          L = new RegExp(`(^|[^a-z0-9])(${Cs.map(E).join("|")})`);
        if (L0.test(T)) k += 40;
        else if (L.test(T)) k += 30;
        else if (L0.test(x.hay)) k += 22;
        else if (L.test(x.hay)) k += 18;
        else if (Cs.some((z) => x.sum.includes(z))) k += 8;
        else {
          k = 0;
          break;
        }
      }
      k && w.push({ ...x, score: k - (x.weak ? 15 : 0) });
    }
    w.sort((x, k) => k.score - x.score);
    let y = [],
      v = scope === "all" ? $a(u) : null;
    if (v) {
      let x = fe(v.tonic, v.scale);
      y.push({
        group: "Key",
        title: `Make ${x.name()} the key`,
        sub: "Every place follows; Undo is one tap away",
        icon: "key",
        run: () =>
          e.context.set(v) &&
          e.receipt({
            text: `${x.name()} is now the key`,
            detail: "The fretboard, readings, practice and Jam all follow.",
            undo: () => e.context.undo(),
          }),
      });
    }
    let $ = w[0];
    $ && y.push({ ...$, group: scope === "all" ? "Best match" : $.group });
    for (let x of Ma) y.push(...w.filter((k) => k.group === x && k !== $).slice(0, scope === "all" ? Sa[x] : 14));
    return y;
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
              onmousemove: () => {
                r !== w && ((r = w), f());
              },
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
              ),
            ],
      ),
      (srStatus.textContent = `${a.length} ${a.length === 1 ? "result" : "results"} in ${scopes.find((x) => x.id === scope)?.label || "All"}`),
      n.setAttribute("aria-activedescendant", a.length ? `iv-find-${r}` : ""),
      o.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }));
  }
  function p(u) {
    let m = a[u];
    m && (s.close(), m.href && (location.hash = m.href.replace(/^#/, "")), m.run?.());
  }
  return (
    paintScopes(),
    n.addEventListener("input", () => {
      ((a = d(n.value)), (r = 0), f());
    }),
    n.addEventListener("keydown", (u) => {
      u.key === "ArrowDown"
        ? (u.preventDefault(), (r = Math.min(a.length - 1, r + 1)), f())
        : u.key === "ArrowUp"
          ? (u.preventDefault(), (r = Math.max(0, r - 1)), f())
          : u.key === "Enter" && (u.preventDefault(), p(r));
    }),
    {
      open(u = "", sc = "all") {
        ((scope = sc || "all"), paintScopes(), (n.value = u), (a = d(u)), (r = 0), f(), s.open || s.showModal(), n.focus());
      },
      search: d,
      setScope(sc) {
        ((scope = sc || "all"), paintScopes(), (a = d(n.value)), (r = 0), f());
      },
    }
  );
}
var Io = {
    find: "#/practice/find-note?level=3",
    "one-string": "#/practice/find-note?level=2",
    ear: "#/practice/hear-interval",
    degree: "#/library/E02",
    "ps.root-bass": "#/library/E03",
    "ps.mode-compare": "#/fretboard/modes",
    "ps.transpose": "#/library/ML10",
  },
  Lt = {
    modes: "#/fretboard/modes",
    circle: "#/fretboard/keys",
    chords: "#/fretboard/chords",
    intervals: "#/fretboard/intervals",
    positions: "#/fretboard/boxes?mode=join",
    changes: "#/fretboard/common",
    connections: "#/fretboard/shapes?box=all",
    rhythm: "#/jam",
  };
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
      return u && Ca(e, f, u[1], u[2])
        ? { to: `#/library/${f.id}?fig=${u[1]}&v=${u[2]}`, exact: !0 }
        : { to: `#/library/${f.id}`, exact: !s };
    }
    if (r === "ukulele" && c && d(c)) {
      let f = d(c).id,
        p = `uke-${f}`;
      return i[3] === "neck" && i[4] && e.examples?.[p]?.variants.some((u) => u.id.startsWith(`${i[4]}-`))
        ? { to: `#/library/${f}?fig=${p}&v=${i[4]}`, exact: !0 }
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
  if (a === "practice") {
    let f = r === "exercises" ? c : r;
    return f
      ? PX3_BY[f] || PX3_OLD[f]
        ? { to: `#/practice/${f}`, exact: !0 }
        : Io[f]
          ? { to: Io[f], exact: !1 }
          : { to: "#/practice", exact: !1 }
      : { to: "#/practice", exact: !0 };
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
