// One clock, one transport. Samples come from bank.js. No microphone, network or storage.
'use strict';
const Band = (() => {
  const bank = window.IntervalBank, buf = {}, voices = new Set(), stringOf = new Map();
  let ctx, bus, decoding, timer, run = null, plucks = [];
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const db = v => 10 ** (v / 20);
  // Level of each part at the fader, in dB. Set by measure.cjs, not by ear.
  const TRIM = {keys: 3, guide: 2, guitar: 1, solo: -1, bass: -1.5, drums: 6.5, click: -9};
  const SEND = {keys: .16, guide: .2, guitar: .2, solo: .22, bass: .02, drums: .12, click: .03};
  const LATE = {keys: .009, guide: .006, guitar: .006, bass: .008, drums: 0, click: 0};
  const mix = {keys: 1, guide: 1, guitar: 0, solo: 1, bass: 1, drums: 1, click: 1};

  async function load() {
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100);
    for (const k of Object.keys(bank)) {
      const b = await off.decodeAudioData(bytes(bank[k].mp3)), x = b.getChannelData(0), sr = b.sampleRate;
      let top = 0, at = 0;
      for (let i = 0; i < sr * .17; i++) if (Math.abs(x[i]) > top) { top = Math.abs(x[i]); at = i; }
      buf[k] = {b, shift: at / sr - bank[k].mark, zones: bank[k].zones};
      delete bank[k].mp3;
    }
  }
  const ready = () => decoding ??= load();

  function build(c) {
    const out = c.createGain(), glue = c.createDynamicsCompressor(), stop = c.createDynamicsCompressor();
    Object.assign(glue.threshold, {value: -20}); glue.ratio.value = 2; glue.knee.value = 12; glue.attack.value = .02; glue.release.value = .18;
    stop.threshold.value = -3; stop.ratio.value = 20; stop.knee.value = 0; stop.attack.value = .001; stop.release.value = .08;
    out.gain.value = db(-2.5);
    glue.connect(stop).connect(out).connect(c.destination);
    const room = c.createConvolver(), wet = c.createGain(), z = buf.kit.zones.find(z => z.lane === 'room');
    const sr = buf.kit.b.sampleRate, step = sr / c.sampleRate, n = Math.floor(z.len * c.sampleRate), s = (z.at + buf.kit.shift) * sr;
    const ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      // The room must run at the device's own rate.
      const x = buf.kit.b.getChannelData(ch), y = ir.getChannelData(ch);
      for (let i = 0; i < n; i++) { const p = s + i * step, k = Math.floor(p); y[i] = x[k] + (x[k + 1] - x[k]) * (p - k); }
    }
    room.buffer = ir; wet.gain.value = 1; room.connect(wet).connect(glue);
    const parts = {};
    const eq = (type, f, g = 0, q = .7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; b.Q.value = q; return b; };
    const EQ = {
      keys: () => [eq('highpass', 130), eq('peaking', 330, -2, .9), eq('highshelf', 3200, -3)],
      guide: () => [eq('highpass', 180), eq('peaking', 1700, 1.5, .8)],
      guitar: () => [eq('highpass', 170), eq('highshelf', 2600, -1)],
      solo: () => [eq('highpass', 75)],
      bass: () => [eq('highpass', 34), eq('peaking', 750, 2, .8), eq('lowpass', 3200)],
      drums: () => [eq('highpass', 32), eq('highshelf', 6500, -2.5)], click: () => []
    };
    for (const k of Object.keys(TRIM)) {
      const input = c.createGain(), fader = c.createGain(), send = c.createGain();
      let last = input;
      for (const f of EQ[k]()) last = last.connect(f);
      if (k === 'keys') {
        // A slow drift from side to side, as the suitcase piano does.
        const pan = c.createStereoPanner(), lfo = c.createOscillator(), depth = c.createGain();
        lfo.frequency.value = 2.6; depth.gain.value = .28; pan.pan.value = -.12;
        lfo.connect(depth).connect(pan.pan); lfo.start(); last = last.connect(pan);
      } else if (k === 'guitar') { const pan = c.createStereoPanner(); pan.pan.value = .42; last = last.connect(pan); }
      last.connect(fader); fader.gain.value = db(TRIM[k]) * mix[k];
      fader.connect(glue); fader.connect(send); send.gain.value = SEND[k]; send.connect(room);
      parts[k] = {input, fader};
    }
    return {parts, out, glue};
  }
  async function unlock() {
    if (!ctx || ctx.state === 'closed') { ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'}); bus = null; }
    const up = ctx.state === 'running' ? null : ctx.resume();
    await ready();
    await up;
    bus ??= build(ctx);
    return ctx;
  }

  // ---- one sounding note
  function choke(v, t, fade = .05) {
    if (t >= v.end) return;
    v.env.gain.cancelScheduledValues(t);
    v.env.gain.setValueAtTime(v.level, t);
    v.env.gain.setTargetAtTime(0, t, fade / 3);
    v.end = t + fade * 2; v.src.stop(v.end);
  }
  function sound(pack, zone, o) {
    const c = o.c, b = buf[pack], t = Math.max(o.at, c.currentTime);
    const rate = 2 ** (((o.semi || 0) + (zone.tune || 0) / 100) / 12);
    const src = c.createBufferSource(), env = c.createGain();
    const len = Math.min(zone.len / rate, o.hold + o.release * 3);
    src.buffer = b.b; src.playbackRate.value = rate;
    env.gain.setValueAtTime(o.level, t);
    if (o.hold < zone.len / rate) env.gain.setTargetAtTime(0, t + o.hold, o.release / 2);
    src.connect(env); env.connect(o.bus.parts[o.part].input);
    src.start(t, zone.at + b.shift, zone.len);
    src.stop(t + len);
    const v = {src, env, level: o.level, start: t, end: t + len, part: o.part};
    voices.add(v); src.onended = () => { voices.delete(v); env.disconnect(); };
    return v;
  }
  const curve = v => Math.max(.02, v) ** 1.35;
  const seq = {};
  function fire(e, at, spb, c = ctx, b = bus) {
    const t = at + (e.roll || 0) + (LATE[e.p] || 0);
    const base = {c, bus: b, at: t, part: e.p};
    if (e.p === 'keys' || e.p === 'guide') {
      const k = e.v < .5 ? 0 : e.v < .66 ? 1 : 2, zs = buf.keys.zones.filter(z => z.k === k);
      const z = zs.reduce((a, z) => Math.abs(z.n - e.n) < Math.abs(a.n - e.n) ? z : a);
      return sound('keys', z, {...base, semi: e.n - z.n, level: curve(e.v), hold: e.d * spb, release: .11});
    }
    if (e.p === 'bass') {
      const k = e.v > .68 ? 2 : (seq[e.n] = (seq[e.n] || 0) + 1) % 2;
      const zs = buf.bass.zones.filter(z => z.k === k), z = zs.reduce((a, z) => Math.abs(z.n - e.n) < Math.abs(a.n - e.n) ? z : a);
      return sound('bass', z, {...base, semi: e.n - z.n, level: curve(e.v), hold: e.d * spb, release: .06});
    }
    if (e.p === 'guitar' || e.p === 'solo') {
      const zs = buf.guitar.zones.filter(z => z.s === e.s), z = zs.reduce((a, z) => Math.abs(z.f - e.f) < Math.abs(a.f - e.f) ? z : a);
      const key = e.p + e.s, old = stringOf.get(key);
      if (old && old.start < t) choke(old, t, .02);
      const v = sound('guitar', z, {...base, semi: e.f - z.f, level: curve(e.v), hold: e.d * spb, release: e.p === 'solo' ? .12 : .03});
      stringOf.set(key, v);
      if (e.p === 'solo') plucks.push({t, s: e.s, f: e.f});
      return v;
    }
    const lane = e.lane, zs = buf.kit.zones.filter(z => z.lane === lane);
    const near = zs.slice().sort((a, z) => Math.abs(a.v - e.v) - Math.abs(z.v - e.v)).slice(0, zs.length > 5 ? 2 : 1);
    const z = near[(seq[lane] = (seq[lane] || 0) + 1) % near.length];
    if (lane === 'H') { const open = stringOf.get('hat'); if (open && open.start < t) choke(open, t, .03); }
    const v = sound('kit', z, {...base, level: lane === 'click' ? 1 : Math.min(1.25, Math.max(.35, e.v / z.v)), hold: e.d ? e.d * spb : 9, release: .06});
    if (lane === 'O') stringOf.set('hat', v);
    return v;
  }
  const swing = (t, s) => { const e = Math.floor(t * 2) / 2, r = t - e; return e + (r <= .25 ? r * 2 * s : s / 2 + (r - .25) * 2 * (1 - s)); };

  // ---- transport. `next(i)` returns {events, swing, info} for bar i, read at that bar's start.
  function tick() {
    if (!run) return;
    const ahead = document.hidden ? 1.6 : .22;
    while (run.at < ctx.currentTime + ahead) {
      if (run.beat === 0) run.plan = run.count > 0 ? {events: [], info: {count: true}} : run.next(run.serial);
      if (!run.plan) return stop();
      const spb = 60 / run.bpm(), b = run.beat;
      if (run.count > 0) fire({p: 'click', lane: 'click', v: b ? 0 : 1}, run.at, spb);
      for (const e of run.plan.events) if (Math.floor(e.t) === b) fire(e, run.at + (swing(e.t, run.plan.swing) - b) * spb, spb);
      run.log.push({t: run.at, spb, beat: b, info: run.plan.info});
      if (run.log.length > 24) run.log.shift();
      run.at += spb;
      if (++run.beat === 4) { run.beat = 0; if (run.count > 0) run.count--; else run.serial++; }
    }
  }
  async function play({next, bpm, count = 1}) {
    halt();
    const token = run = {next, bpm, count, beat: 0, serial: 0, log: [], at: Infinity};
    await unlock();
    if (run !== token) return false;
    token.at = ctx.currentTime + .09;
    tick(); timer = setInterval(tick, 25);
    return true;
  }
  function halt() {
    clearInterval(timer); run = null;
    if (!ctx) return;
    for (const v of voices) choke(v, ctx.currentTime, .035);
    plucks = []; stringOf.clear();
  }
  const stop = () => { halt(); ended && ended(); };
  let ended = null;
  const heard = () => ctx ? ctx.currentTime - Math.min(.3, ctx.outputLatency || ctx.baseLatency || 0) : 0;
  function position() {
    if (!run) return null;
    const t = heard();
    for (let i = run.log.length - 1; i >= 0; i--) if (run.log[i].t <= t) return {...run.log[i], phase: Math.min(1, (t - run.log[i].t) / run.log[i].spb)};
    return {wait: true};
  }
  // A short written example on the guitar. Resolves with the marks the page should follow.
  async function example(events, spb = 1) {
    await unlock();
    for (const v of voices) if (v.part === 'solo') choke(v, ctx.currentTime, .03);
    const t0 = ctx.currentTime + .06;
    for (const e of events) fire({p: 'solo', ...e}, t0 + e.t * spb, spb);
    return t0;
  }
  const hush = () => { if (ctx) for (const v of voices) if (v.part === 'solo') choke(v, ctx.currentTime, .04); plucks = []; };
  function set(part, on) {
    mix[part] = on ? 1 : 0;
    if (bus) bus.parts[part].fader.gain.setTargetAtTime(db(TRIM[part]) * mix[part], ctx.currentTime, .02);
  }
  const takePlucks = () => { const t = heard(), due = plucks.filter(p => p.t <= t); plucks = plucks.filter(p => p.t > t); return due; };
  // Offline print of the same events, for measurement.
  async function print(bars, bpm, only, opts = {}) {
    await ready();
    const spb = 60 / bpm, c = new OfflineAudioContext(2, Math.ceil((bars.length * 4 * spb + 2) * 48000), 48000), keep = {...mix};
    for (const k of Object.keys(mix)) mix[k] = !only || only.includes(k) ? 1 : 0;
    const b = build(c); Object.assign(mix, keep);
    if (opts.raw) { b.glue.threshold.value = 0; b.glue.ratio.value = 1; }
    stringOf.clear();
    bars.forEach((p, i) => p.events.forEach(e => fire(e, .1 + (i * 4 + swing(e.t, p.swing)) * spb, spb, c, b)));
    plucks = []; const out = await c.startRendering(); stringOf.clear(); voices.clear();
    return out;
  }
  return {ready, unlock, play, stop, example, hush, set, mix, position, heard, takePlucks, print, get playing() { return !!run; }, set onstop(f) { ended = f; }, get voices() { return voices.size; }};
})();
