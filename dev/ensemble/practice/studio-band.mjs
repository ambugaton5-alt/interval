// The same band as the app's, played with the studio library on this PC. The page talks to it in the same words.
import { Band } from '../../src/ensemble/live/client.mjs'; import { SR } from '../../src/ensemble/dsp/bank.mjs'; import { wear } from '../../src/ensemble/choices.mjs';
const here = p => new URL(p, import.meta.url).href;
export class StudioBand extends Band {
  /** Is the library on this computer, and is the program that plays it running? */
  static async there() { try { const r = await fetch('/dev/ensemble/live/able'); return r.ok ? await r.json() : null; } catch { return null; } }
  async boot() {
    const c = this.ctx ||= new AudioContext({ sampleRate: SR, latencyHint: 'playback' }), line = new MessageChannel(); if (c.sampleRate !== SR) this.problem(`Your sound card runs at ${c.sampleRate} Hz, and the band needs ${SR}.`);
    await Promise.all([c.audioWorklet.addModule(here('./desk.mjs')), this.ir()]); this.node = new AudioWorkletNode(c, 'interval-desk', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] }); this.node.port.onmessage = e => this.fromNode(e.data); this.node.onprocessorerror = () => { this.problem('The sound stopped unexpectedly.'); this.playing = false; this.emit('state'); };
    this.out = c.createGain(); this.node.connect(this.out).connect(c.destination); this.node.port.postMessage({ k: 'room', ir: this.room }); this.node.port.postMessage({ k: 'wire', port: line.port1 }, [line.port1]);
    this.brain = new Worker(here('./wire.mjs'), { type: 'module' }); await new Promise((ok, no) => { this.brain.onmessage = e => { const m = e.data; if (m.k === 'open') return ok(); if (m.k === 'closed') { no(Error('The band’s program isn’t running. Start it again, then reload this page.')); this.playing = false; this.problem('The band’s program stopped. Start it again, then reload this page.'); return this.emit('state'); } if (m.k === 'loading') return this.emit('loading', m); this.fromBrain(m); }; this.brain.postMessage({ k: 'open', url: `ws://${location.host}/dev/ensemble/live`, desk: line.port2 }, [line.port2]); });
    this.hello = await this.ask('hello'); this.node.port.postMessage({ k: 'hello', chunk: this.hello.chunk, names: this.hello.names }); return this;
  }
  ask(k, o = {}) { const id = ++this.n; return new Promise((ok, no) => { this.wait.set(id, { ok, no }); this.brain.postMessage({ k, id, ...o }); }); }
  quiet(s) { const q = s.silent || []; for (const ch of this.hello.names) this.node.port.postMessage({ k: 'mute', ch, on: q.includes(ch) || ch === 'gtr3' && q.includes('gtr2') }); const f = this.fades = s.doc.fader || {}, D = s.doc.desk || {}; for (const ch of this.hello.names) { const w = ch === 'gtrR' ? 'gtr' : ch === 'gtr3' ? 'gtr2' : ch; this.node.port.postMessage({ k: 'gain', ch, db: (f[w] || 0) + (D[w]?.db || 0), pan: D[w]?.pan || 0 }); } }
  desk(who, db = 0, pan = 0) { super.desk(who, db + (this.fades?.[who] || 0), pan); }
  async load(doc) { await this.start(); const s = await this.ask('load', { doc: wear(doc) }); this.quiet(s); this.song = s; this.emit('song', s); return s; }
  async open(text) { await this.start(); const s = await this.ask('open', { text }); this.quiet(s); this.song = s; this.emit('song', s); return s; }
  async begin(o) { await this.line; if (this.ctx.state !== 'running') await this.ctx.resume(); this.segs = []; await this.ask('play', o); this.playing = true; this.emit('state'); }
  async stop() { await this.ask('stop'); this.playing = false; this.emit('state'); }
  async change(verb, ...args) { const s = await this.ask('edit', { verb, args }); this.quiet(s); this.song = s; this.emit('song', s); return s; }
  async midi() { const b = atob(await this.ask('midi')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
}
