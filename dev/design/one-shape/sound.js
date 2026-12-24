/* One Shape · a guitar to hear it on. A small set of recorded notes (sound/guitar.wav, CC0), or a plucked-string
   model while that loads and wherever it can't. Nothing starts before the first touch. globalThis.OneShape.Guitar */
(function (G) {
  'use strict';
  class Guitar {
    constructor(base) { this.base = base; this.live = new Map(); this.last = -9; if (base != null) this.fetched = Promise.all([fetch(base + 'guitar.json').then(r => r.json()), fetch(base + 'guitar.wav').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]).catch(() => null); }
    get on() { return !!this.ctx && this.ctx.state === 'running'; }
    later(f) { this.waiting = f; }                                          // a phone gives sound only once the finger lifts: play the last thing then
    wake() {                                                                // call from a tap or a key press
      if (!this.ctx) {
        const C = G.AudioContext || G.webkitAudioContext; if (!C) return null;
        this.ctx = new C({ latencyHint: 'interactive' }); const c = this.ctx;
        this.out = c.createGain(); this.out.gain.value = .8; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 3; k.attack.value = .006; k.release.value = .2;
        this.out.connect(k).connect(c.destination); c.onstatechange = () => { if (this.on && this.waiting) { const f = this.waiting; this.waiting = null; f(); } }; this.load(); this.made = new Map();
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    async load() {
      const got = await this.fetched; if (!got || !this.ctx) return;
      try {
        const [map, wav] = got, pcm = new Int16Array(wav, 44), hold = z => { const b = this.ctx.createBuffer(1, z.len, map.sr), d = b.getChannelData(0); for (let i = 0; i < z.len; i++) d[i] = pcm[z.start + i] / 32768; return Object.assign({}, z, { b }); };
        this.zones = map.zones.map(hold);
      } catch (e) { this.zones = null; }
    }
    voice(p) {
      if (this.zones) { const z = this.zones.reduce((a, b) => Math.abs(b.root - p) < Math.abs(a.root - p) ? b : a); return { b: z.b, rate: Math.pow(2, (p - z.root) / 12 + (z.tune || 0) / 1200), gain: z.gain }; }
      if (!this.made.has(p)) {                                              // Karplus–Strong: a burst of noise going round a string's length
        const sr = this.ctx.sampleRate, n = Math.floor(sr * 2.4), b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), per = sr / (440 * Math.pow(2, (p - 69) / 12)), len = Math.floor(per - .5), fr = per - .5 - len, line = new Float32Array(len + 1);
        let lp = 0; for (let i = 0; i <= len; i++) { lp += (Math.random() * 2 - 1 - lp) * .45; line[i] = lp; }
        const loss = Math.pow(.001, per / sr / (p < 55 ? 4 : 2.6)); let i = 0, a = 0;
        for (let t = 0; t < n; t++) { const x = line[i], y = line[(i + 1) % len], v = (x + y) * .5 * loss; d[t] = x * Math.min(1, (n - t) / 4000); line[i] = v * (1 - fr * .5) + a * fr * .5; a = v; i = (i + 1) % len; }
        this.made.set(p, { b, rate: 1, gain: .6 });
      }
      return this.made.get(p);
    }
    /* a bass and a small kit, for the exercises: fetched the first time one is opened */
    band() {
      this.kitAsked ||= this.base == null ? Promise.resolve() : Promise.all([fetch(this.base + 'band.json').then(r => r.json()), fetch(this.base + 'band.wav').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]).then(([map, wav]) => {
        const pcm = new Int16Array(wav, 44); this.kit = {}; for (const z of map.zones) { const b = new AudioBuffer({ length: z.len, sampleRate: map.sr }), d = b.getChannelData(0); for (let i = 0; i < z.len; i++) d[i] = pcm[z.start + i] / 32768; (this.kit[z.lane] ||= []).push(Object.assign({}, z, { b })); }
      }).catch(() => { this.kit = null; }); return this.kitAsked;
    }
    under(b, rate, vol, at, long) {
      const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = Math.max(c.currentTime + .002, at); if (!this.floor) { this.floor = c.createGain(); this.floor.gain.value = 1; this.floor.connect(this.out); } s.buffer = b; s.playbackRate.value = rate; g.gain.value = 0; g.gain.setValueAtTime(vol, t); if (long) g.gain.setTargetAtTime(0, t + long, .05); s.connect(g).connect(this.floor); s.start(t); if (long) s.stop(t + long + .4);
      const me = { s, g }; (this.hits ||= new Set()).add(me); s.onended = () => { this.hits.delete(me); s.disconnect(); g.disconnect(); }; return me;
    }
    drum(lane, at, vel) { const l = this.kit && this.kit[lane]; if (!l || !this.ctx) return; this.turn = (this.turn || 0) + 1; this.under(l[this.turn % l.length].b, 1, vel, at); }
    bass(p, at, vel, long) {
      if (!this.ctx) return; const l = this.kit && this.kit.B; if (!l) { this.pluck('low', p, at, vel * .8, long); return; }
      const z = l.reduce((a, b) => Math.abs(b.root - p) < Math.abs(a.root - p) ? b : a); if (this.low) { this.low.g.gain.cancelScheduledValues(at); this.low.g.gain.setTargetAtTime(0, at, .02); } this.low = this.under(z.b, Math.pow(2, (p - z.root) / 12 + (z.tune || 0) / 1200), z.gain * vel, at, long);
    }
    pluck(key, p, at = 0, vel = 1, long = 2.8) {                            // one string sounds one note at a time, like the real thing
      const c = this.wake(); if (!c) return 0; const t = Math.max(c.currentTime + .004, at), v = this.voice(p), s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      this.hush(key, t); s.buffer = v.b; s.playbackRate.value = v.rate; f.type = 'lowpass'; f.frequency.value = 1800 + 7000 * vel; f.Q.value = .3;
      g.gain.value = 0; g.gain.setValueAtTime(v.gain * (.3 + .7 * vel), t); g.gain.setTargetAtTime(0, t + long, .16); s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + long + 1);
      const me = { s, g, t }; this.live.set(key, me); (this.hits ||= new Set()).add(me); s.onended = () => { this.hits.delete(me); if (this.live.get(key) === me) this.live.delete(key); s.disconnect(); f.disconnect(); g.disconnect(); }; this.last = t; return t;
    }
    hush(key, at) { const l = this.live.get(key); if (l) { const t = at || this.ctx.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, .018); try { l.s.stop(t + .2); } catch (e) {} this.live.delete(key); } }
    quiet() { if (!this.ctx) return; for (const k of [...this.live.keys()]) this.hush(k); for (const h of this.hits || []) { h.g.gain.cancelScheduledValues(this.ctx.currentTime); h.g.gain.setTargetAtTime(0, this.ctx.currentTime, .03); try { h.s.stop(this.ctx.currentTime + .3); } catch (e) {} } }
    ringing(sec = 1.8) { return !!this.ctx && this.ctx.currentTime - this.last < sec; }
  }
  G.OneShape = Object.assign(G.OneShape || {}, { Guitar });
})(globalThis);
