// The careful ear. It hears several strings at once and says which notes were struck, about 50 ms after you struck them.
// The quick ear (listen-worklet.js) says when you play. This one says what, chords included. Hearing puts the two together.
const N = 88, LOW = 21, STEP = .02, half = u => { const s = u & 32768 ? -1 : 1, e = u >> 10 & 31, f = u & 1023; return e === 0 ? s * f * 2 ** -24 : e === 31 ? NaN : s * (1 + f / 1024) * 2 ** (e - 15); };
/** `sure`: how likely a pitch must be to have been struck. `ringing`: how clearly it must be sounding. Both chosen on twelve pieces of electric guitar the network had never heard. */
export const JUDGE = { sure: .6, ringing: 0, lag: 2, hold: 3 };

export class Careful {
  /** wasm: careful.wasm as bytes or a compiled module. numbers: careful.bin, half-precision weights. */
  static async make({ wasm, numbers, rate = 48000, judge = {} }) { const m = { cos: Math.cos, sin: Math.sin, pow: Math.pow, log: Math.log }, r = await WebAssembly.instantiate(wasm, { m }), x = (r.instance || r).exports, u = new Uint16Array(numbers.buffer ? numbers.buffer.slice(numbers.byteOffset, numbers.byteOffset + numbers.byteLength) : numbers); new Float32Array(x.memory.buffer, x.numbers(), u.length).set(Float32Array.from(u, half)); return new Careful(x, rate, judge); }
  constructor(x, rate, judge) { Object.assign(this, { x, rate, judge: { ...JUDGE, ...judge }, last: new Int32Array(N).fill(-99), n: 0, t: 0 }); this.hop = x.start(rate); const v = (p, n) => new Float32Array(x.memory.buffer, p, n); this.in = v(x.input(), 4096); this.pres = v(x.presence(), N * 5); this.ons = v(x.onsets(), N * 3); this.level = 0; this.at = 0; }
  reset() { this.x.reset(); this.last.fill(-99); this.n = 0; this.at = 0; this.level = 0; }
  /** The time up to which every note has been judged, in seconds. */
  get now() { return this.n * STEP - this.judge.lag * STEP; }
  /** Sound in, struck notes out: { t, m, sure }, t in seconds since the start or the last reset. Loudness is evened out on the way in, because the network was taught at one level. */
  push(sound) {
    const out = []; for (let i = 0; i < sound.length;) {
      const n = Math.min(this.hop - this.at, sound.length - i); let e = 0; for (let k = 0; k < n; k++) { const s = sound[i + k]; e += s * s; } e = Math.sqrt(e / n); if (e > this.level) this.level += (e - this.level) * .3; else if (e > .002) this.level += (e - this.level) * .004; const g = Math.min(40, .14 / Math.max(.0035, this.level));
      for (let k = 0; k < n; k++) this.in[k] = sound[i + k] * g; i += n; this.at = (this.at + n) % this.hop; if (this.x.push(n)) this.look(out);
    } return out;
  }
  look(out) {
    const { sure, ringing, lag, hold } = this.judge, cut = Math.log(sure / (1 - sure)), j = lag === 1 ? 0 : lag === 2 ? 1 : 2, h = lag === 1 ? 1 : lag === 2 ? 2 : 3; this.n++;
    for (let p = 0; p < 72; p++) { const o = this.ons[p * 3 + j]; if (!(o > cut)) continue; const again = this.n - this.last[p] <= hold; if (!again && !(this.pres[p * 5 + h] >= ringing)) continue; this.last[p] = this.n; if (!again) out.push({ t: (this.n - lag) * STEP - .004, m: LOW + p, sure: +(1 / (1 + Math.exp(-o))).toFixed(3) }); }
  }
  /** What is sounding now, or was a moment ago: 0, 20, 40, 80 or 160 ms. Later is surer. */
  sounding(ago = 2) { const o = []; for (let p = 0; p < 72; p++) if (this.pres[p * 5 + ago] >= 0) o.push(LOW + p); return o; }
}
