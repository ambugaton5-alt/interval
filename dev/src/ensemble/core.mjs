// The part that lives on the audio clock: the stage, and an ear on the input.
// The browser's audio thread and the offline tests both run this file.
import { Stage } from './dsp/stage.mjs';
import { BLOCK } from './dsp/fx.mjs';
import { SR } from './dsp/bank.mjs';

export class Core {
  /** `makeEar` returns the app's own listener. `send` goes back to whoever is planning. */
  constructor({ send = () => {}, makeEar = null } = {}) { Object.assign(this, { send, makeEar, stage: null, old: null, frame: 0, ear: null, earAt: 0, k: 0, lag: [], peak: 0, clip: 0, quiet: 0 }); }
  /** With `wait`, the new instruments stand by, and take over at the bar line the planner names. */
  load({ banks, amps = {}, ir = null, sheet, wait = false }) {
    const s = new Stage({ banks, amps, ir, sheet }); s.frame = this.frame; if (wait && this.sounding) { this.next = s; this.from = Infinity; this.stand(s); return s; } this.next = null; if (this.stage && this.sounding) { this.old = this.stage; this.old.stop(90); this.oldLeft = SR * 1.6; } this.stage = s; this.stand(s); return s;
  }
  /** Everybody on a new stage starts where you had put them. */
  stand(s) { this.muted?.forEach(ch => s.mute(ch, true, 1)); this.lifts?.forEach(([dB, pan], ch) => s.lift(ch, dB, pan, 1)); }
  swap() { if (!this.next) return; this.old = this.stage; this.old.stop(160); this.oldLeft = SR * 1.6; this.stage = this.next; this.stage.frame = this.frame; this.next = null; }
  message(m) {
    const s = this.stage; if (m.k === 'listen') { this.ear = m.on && this.makeEar ? this.makeEar(m.sensitivity) : null; this.earAt = this.frame; this.pass = m.on && m.careful ? new Float32Array(1024) : null; this.passed = 0; return; } if (!s) return;
    if (m.k === 'post') { this.sounding = true; if (m.fresh && this.next) { this.from = Math.min(this.from, ...m.list.filter(e => e.k === 'on').map(e => e.f), m.from); this.next.frame = this.frame; this.next.post(m.list); } else s.post(m.list); }
    else if (m.k === 'swap') { if (!this.sounding) this.swap(); }
    else if (m.k === 'cancel') { const r = s.cancel(m), q = this.next?.cancel(m); if (q) for (const k in q) if (typeof q[k] === 'number' && typeof r[k] === 'number') r[k] += q[k]; this.send({ k: 'cancelled', tag: m.tag, frame: this.frame, heard: m.heard, ...r }); }
    else if (m.k === 'stop') { s.stop(90); this.old?.stop(90); this.sounding = false; if (this.next) { this.next.stop(1); this.swap(); } }
    else if (m.k === 'mute') { this.muted ||= new Set(); m.on ? this.muted.add(m.ch) : this.muted.delete(m.ch); s.mute(m.ch, m.on); this.next?.mute(m.ch, m.on, 1); }
    else if (m.k === 'gain') { (this.lifts ||= new Map()).set(m.ch, [m.db || 0, m.pan || 0]); s.lift(m.ch, m.db || 0, m.pan || 0); this.next?.lift(m.ch, m.db || 0, m.pan || 0, 1); }
  }
  block(input, L, R) {
    if (this.ear && input) { const ev = this.ear.pushBlock(input); for (const e of ev) if (e.type !== 'frame' || (++this.k & 1) === 0) this.send({ k: 'heard', e: { ...e, chroma: undefined }, zero: this.earAt }); }
    if (this.pass && input) { this.pass.set(input, this.passed); if ((this.passed += BLOCK) === this.pass.length) { this.send({ k: 'sound', x: this.pass.slice(), zero: this.earAt }); this.passed = 0; } } // the careful ear works elsewhere, away from the audio thread
    if (this.next && this.frame + BLOCK > this.from) this.swap();
    if (!this.stage) { L.fill(0); R.fill(0); } else this.stage.process(L, R);
    if (this.old) { this.tL ||= new Float32Array(BLOCK); this.tR ||= new Float32Array(BLOCK); this.old.process(this.tL, this.tR); for (let i = 0; i < BLOCK; i++) { L[i] += this.tL[i]; R[i] += this.tR[i]; } if ((this.oldLeft -= BLOCK) <= 0) this.old = null; }
    for (let i = 0; i < BLOCK; i += 4) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > this.peak) this.peak = a; }
    this.frame += BLOCK; if (this.stage) this.stage.frame = this.frame;
  }
}
