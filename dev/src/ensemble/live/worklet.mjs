import './shim-on.mjs';
// Each script must run under this shim even when the app has already
// registered its own processor in the same AudioWorkletGlobalScope.
import '../../../../rig/nam-worklet.js?ensemble';
import '../../../../listen-worklet.js?ensemble';
import './shim-off.mjs';
import { Core } from '../core.mjs';
import { index, SR } from '../dsp/bank.mjs';
import { BLOCK } from '../dsp/fx.mjs';
const { 'nam-processor': Nam, 'interval-listen': Listen } = globalThis.__iv.classes;

const QUIET = new Float32Array(BLOCK), SPARE = new Float32Array(BLOCK);
class Ensemble extends AudioWorkletProcessor {
  constructor() {
    super(); this.banks = {}; this.models = {}; this.live = {}; this.l = new Float32Array(BLOCK); this.r = new Float32Array(BLOCK); this.n = 0; this.cold = []; this.idle = []; this.spare = {}; this.retired = [];
    this.core = new Core({ send: m => this.brain?.postMessage(m), makeEar: s => { const d = new Listen({ processorOptions: { sensitivity: s || 1 } }).dsp; return d; } });
    this.port.onmessage = e => this.hear(e.data).catch(err => this.port.postMessage({ k: 'error', id: e.data.id, error: String(err?.message || err) }));
  }
  async hear(m) {
    if (m.k === 'brain') { this.brain = m.port; this.brain.onmessage = e => this.core.message(e.data); return; }
    if (m.k === 'bank') { this.banks[m.name] = index(m.bank); }
    else if (m.k === 'amps') { this.wasm = m.wasm; }
    else if (m.k === 'model') { this.models[m.name] = m.json; }
    else if (m.k === 'room') { this.ir = m.ir; }
    else if (m.k === 'sheet') {
      const amps = {}, use = {}; for (const [n, c] of Object.entries(m.sheet.ch)) if (c.kind === 'gtr') { const key = n + ' ' + c.rig.model + (m.full ? '' : ' light'); use[key] = (m.wait && this.core.sounding ? null : this.live[key]) || await this.amp(c.rig.model, m.full); amps[n] = use[key]; }
      for (const k in this.live) if (use[k] !== this.live[k]) this.retired.push({ run: this.live[k], key: k.slice(k.indexOf(' ') + 1), stage: this.liveOn }); this.live = use; const banks = {}; for (const k of m.banks) if (this.banks[k]) { banks[k] = this.banks[k]; if (!m.wait) banks[k].rr.clear(); } this.liveOn = this.core.load({ banks, amps, ir: this.ir, sheet: m.sheet, wait: !!m.wait }); if (m.awake) await this.warm();
    } else if (m.k === 'warm') await this.warm();
    else if (m.k === 'spare') { const S = this.spare[m.model + (m.full ? '' : ' light')] ||= []; if (!this.core.sounding && S.length < m.n) S.push(await this.build(m.model, m.full)); }
    else this.core.message(m);
    if (m.id != null) this.port.postMessage({ k: 'ok', id: m.id });
  }
  /** Building an amp stops the audio thread for about 30 ms, so a few stand ready, built while nothing plays. */
  async amp(model, full) { const run = this.spare[model + (full ? '' : ' light')]?.pop() || await this.build(model, full); this.cold.push({ run: () => run(QUIET, SPARE), n: 160 }); return run; }
  async build(model, full) {
    const u = new Nam(), ask = async q => { u.reply = null; await u.handleRequest(q); if (!u.reply?.ok) throw Error(u.reply?.error || q.type); }; await ask({ type: 'init', wasmBytes: this.wasm }); await ask({ type: 'load-model', json: this.models[model], ...(full ? {} : { slimSize: .49 }) });
    const run = (x, y) => { u.process([[x]], [[y]]); }; return run;
  }
  /** Resolves once everything new has been played in. That happens on the audio clock, which a browser holds still until the first click. */
  warm() { return this.cold.length ? new Promise(ok => this.idle.push(ok)) : Promise.resolve(); }
  process(inputs, outputs) {
    const [L, R] = outputs[0], c = this.core; c.block(inputs[0]?.[0] || null, L, R || this.r); if ((++this.n & 1) === 0) this.brain?.postMessage({ k: 'clock', frame: c.frame });
    if (this.cold.length) { const w = this.cold[0]; for (let i = c.sounding ? 1 : 6; i-- && w.n > 0; w.n--) w.run(); if (w.n <= 0) { this.cold.shift(); if (!this.cold.length) this.idle.splice(0).forEach(f => f()); } } // one block at a time while something is playing, so it carries on
    if (this.n % 48 === 0) { if (this.retired.length) this.retired = this.retired.filter(r => { if ([c.stage, c.next, c.old].includes(r.stage)) return true; (this.spare[r.key] ||= []).push(r.run); return false; }); this.port.postMessage({ k: 'meter', peak: c.peak, frame: c.frame, at: currentFrame, late: c.stage?.late || 0, tardy: c.stage?.tardy, parts: c.stage?.meter }); c.peak = 0; } return true;
  }
}
registerProcessor('interval-ensemble', Ensemble);
export { SR };
