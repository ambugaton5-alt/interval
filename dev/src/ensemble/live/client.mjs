// Everything a page needs: load a song, play it, change it, and, when asked, listen.
import { BANKS, AMPS, SR } from '../dsp/bank.mjs'; import { ask, wear } from '../choices.mjs';
const here = p => new URL(p, import.meta.url).href, ROOT = here('../../../../');

/** Phones get the smaller recordings. Add ?light or ?best to choose for yourself. */
export const phone = () => { const q = new URLSearchParams(location.search); return q.has('best') ? false : q.has('light') || (navigator.userAgentData?.mobile ?? /Android|iPhone|iPad/.test(navigator.userAgent)); };
/** Add ?band=old to the page's address to hear the band as it was before the choices in choices.mjs, ?band=new for all of them, and ?band=line for the line through the band in every style. */
const word = () => { try { const v = new URLSearchParams(location.search).get('band'); return v === 'line' ? { line: true } : v === 'old' || v === 'new' ? v : null; } catch { return null; } }; if (word()) ask(word());
export class Band extends EventTarget {
  constructor({ ctx = null, root = ROOT, full = false, small = false, book = null, packs = small ? false : 'dev/ensemble/out/packs' } = {}) { super(); Object.assign(this, { ctx, root, full, small, book, packs, have: new Map(), wait: new Map(), n: 0, playing: false, listening: false, seg: null, times: {}, problems: [] }); }
  emit(k, detail) { this.dispatchEvent(new CustomEvent(k, { detail })); }
  async start() { return this.ready ||= this.boot(); }
  async boot() {
    const t0 = performance.now(), c = this.ctx ||= new AudioContext({ sampleRate: SR, latencyHint: 'interactive' }); if (c.sampleRate !== SR) this.problem(`Your sound card runs at ${c.sampleRate} Hz, and the band needs ${SR}.`);
    const line = new MessageChannel(); this.brain = new Worker(here('./brain.mjs'), { type: 'module' }); this.brain.onmessage = e => this.fromBrain(e.data); this.brain.onerror = e => this.problem('Planning stopped: ' + e.message);
    const [, grooves] = await Promise.all([c.audioWorklet.addModule(here('./worklet.mjs')), fetch(here('../drummers.json')).then(r => r.ok ? r.json() : null).catch(() => null), this.get('rig/nam-engine.wasm', 'bytes').then(b => this.wasm = b), this.ir()]); if (!grooves) this.problem('The played drum grooves didn’t load. The written ones are in use.');
    this.node = new AudioWorkletNode(c, 'interval-ensemble', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] }); this.node.port.onmessage = e => this.fromNode(e.data); this.node.onprocessorerror = () => { this.problem('The sound stopped unexpectedly.'); this.playing = false; this.emit('state'); };
    this.out = c.createGain(); this.node.connect(this.out).connect(c.destination); this.node.port.postMessage({ k: 'brain', port: line.port1 }, [line.port1]); this.node.port.postMessage({ k: 'amps', wasm: this.wasm }); this.node.port.postMessage({ k: 'room', ir: this.room }); await this.ask('start', { port: line.port2, drummers: grooves, ...(this.book ? { book: this.book } : {}) }, [line.port2]); this.times.boot = performance.now() - t0; return this;
  }
  problem(text) { this.problems.push(text); this.emit('problem', text); }
  async get(path, as = 'json') {
    const L = this.loads ||= { done: 0, total: 0 }; L.total++; this.emit('loading', L); try { const r = await fetch(new URL(path, this.root)); if (!r.ok) throw Error(`${path} didn’t load (${r.status}).`); return await (as === 'json' ? r.json() : r.arrayBuffer()); } finally { L.done++; this.emit('loading', L); } // so a page can show how far along it is
  }
  async ir(name = 'room') { const b = new DataView(await this.get(`rooms/${name}.wav`, 'bytes')); let p = 12; const id = q => String.fromCharCode(b.getUint8(q), b.getUint8(q + 1), b.getUint8(q + 2), b.getUint8(q + 3)); while (id(p) !== 'data') p += 8 + b.getUint32(p + 4, true); const n = b.getUint32(p + 4, true) / 8, ch = [0, 1, 2, 3].map(() => new Float32Array(n)); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) ch[k][i] = b.getInt16(p + 8 + i * 8 + k * 2, true) / 32768; this.room = ch; }
  ask(k, o = {}, t = []) { const id = ++this.n; return new Promise((ok, no) => { this.wait.set(id, { ok, no }); this.brain.postMessage({ k, id, ...o }, t); }); }
  tellNode(k, o = {}, t = []) { const id = ++this.n; return new Promise((ok, no) => { this.wait.set(id, { ok, no }); this.node.port.postMessage({ k, id, ...o }, t); }); }
  settle(m) { const w = this.wait.get(m.id); if (!w) return; this.wait.delete(m.id); m.error ? w.no(Error(m.error)) : w.ok(m.value); }
  fromNode(m) { if (m.k === 'ok') return this.settle(m); if (m.k === 'error') { if (m.id != null && this.wait.has(m.id)) return this.settle(m); return this.problem(m.error); } if (m.k === 'meter') { this.off = m.at - m.frame; this.frame = m.frame; this.late = m.late; this.tardy = m.tardy; this.emit('meter', m); } }
  fromBrain(m) {
    if (m.k === 'done') return this.settle(m); if (m.k === 'log') return this.emit('log', m.entry); if (m.k === 'heard') return this.emit('heard', m.facts); if (m.k === 'level') return this.emit('level', m.rms);
    const t = m.m; if (t.k === 'segment') { this.segs = [...(this.segs || []).slice(-2), t]; } else if (t.k === 'ended' || t.k === 'stopped') { this.playing = false; this.emit('state'); } else if (t.k === 'error') { this.playing = false; this.problem(t.error); this.emit('state'); } this.emit('tell', t);
  }

  /** Bring in only the instruments this song uses. */
  async sounds(sheet, wait = false) {
    const need = new Set(['kit:perc', 'kit:mhand']), models = new Set(); for (const c of Object.values(sheet.ch)) { if (c.bank) need.add(c.bank); if (c.bank === 'lead') need.add('chug'); if (c.takes && c.bank === 'lead') need.add('takes'); if (c.bank === 'pickbass') need.add('lowpick'); if (c.kind === 'gtr') models.add(c.rig.model); }
    await Promise.all([...[...need].map(n => this.bank(n)), ...[...models].map(m => this.model(m))]); await this.tellNode('sheet', { sheet, banks: [...need], full: this.full, wait, awake: this.ctx.state === 'running' }); this.sheet = JSON.stringify(sheet);
  }
  /** Amps for a change of style, made ready while the band is silent. */
  async stock() { if (this.stocking) return; this.stocking = true; try { for (const [m, n] of Object.entries(AMPS)) for (let i = 0; i < n; i++) { if (this.playing || this.starting) return; await this.model(m); await this.tellNode('spare', { model: m, n, full: this.full }); } } catch { /* the song itself will say if an amp is missing */ } finally { this.stocking = false; } }
  once(k, f) { if (!this.have.has(k)) this.have.set(k, f().catch(e => { this.have.delete(k); throw e; })); return this.have.get(k); }
  model(m) { return this.once('amp ' + m, async () => { await this.tellNode('model', { name: m, json: new TextDecoder().decode(await this.get(`rig/${m}.json`, 'bytes')) }); }); }
  bank(name) {
    return this.once(name, async () => {
      const s = this.small && BANKS[name]?.small || BANKS[name]; if (!s) return; if (s.made) { const bank = await this.ask('made', { made: s.made }); return this.tellNode('bank', { name, bank }, [bank.L.buffer]); }
      const pre = this.packs === false ? null : await fetch(new URL(`${this.packs}/${name.replace(':', '-')}.json`, this.root)).then(r => r.ok ? r.json() : null).catch(() => null); if (pre) { const buf = await this.get(`${this.packs}/${name.replace(':', '-')}.bin`, 'bytes'); const L = new Int16Array(buf, 0, pre.length), R = pre.stereo ? new Int16Array(buf, pre.length * 2, pre.length) : null; return this.tellNode('bank', { name, bank: { ...pre, L, R } }, [buf]); }
      this.decoded = (this.decoded || 0) + 1; const meta = await this.get(s.file + '.json'), base = s.file.split('/').at(-1), dir = s.file.slice(0, -base.length), n = Math.max(1, (meta.parts || []).length), dec = new OfflineAudioContext(1, 1, SR);
      const parts = await Promise.all(Array.from({ length: n }, async (_, i) => { const p = meta.parts?.[i], f = p ? (typeof p === 'string' ? p : p.file || `${base}-${i}.mp3`) : `${base}.mp3`, b = await dec.decodeAudioData(await this.get(f.includes('/') ? f : dir + f, 'bytes')); return { L: b.getChannelData(0).slice(), R: (meta.channels || 1) === 2 && b.numberOfChannels > 1 ? b.getChannelData(1).slice() : null }; }));
      const packed = await this.ask('bank', { name, meta, parts, small: this.small }, parts.flatMap(p => p.R ? [p.L.buffer, p.R.buffer] : [p.L.buffer])); await this.tellNode('bank', { name, bank: packed }, [packed.L.buffer, ...(packed.R ? [packed.R.buffer] : [])]);
    });
  }
  async load(doc, o = {}) { await this.start(); const t0 = performance.now(), s = await this.ask('load', { doc: wear(doc), ...o }); await this.sounds(s.sheet); this.song = s; this.times.load = performance.now() - t0; this.stands(s); this.emit('song', s); this.stock(); return s; }
  async open(text) { await this.start(); const s = await this.ask('open', { text }); await this.sounds(s.sheet); this.song = s; this.emit('song', s); return s; }
  save() { return this.ask('save'); }
  async play(o = {}) { this.starting = true; try { return await this.begin(o); } finally { this.starting = false; } }
  async begin(o) { await this.line; if (this.ctx.state !== 'running') await this.ctx.resume(); await this.tellNode('warm'); await this.lag(); this.segs = []; await this.ask('play', o); this.playing = true; this.emit('state'); }
  /** Move somebody on the stage while they play. Heard within a few hundredths of a second. Say it again with edit('setDesk', …) to keep it in the song. */
  desk(who, db = 0, pan = 0) { for (const ch of who === 'gtr' ? ['gtr', 'gtrR'] : who === 'gtr2' ? ['gtr2', 'gtr3'] : [who]) this.node?.port.postMessage({ k: 'gain', ch, db, pan }); }
  /** Where everybody stands in this song. */
  stands(s) { for (const w of ['drums', 'bass', 'gtr', 'gtr2', 'keys', 'keys2', 'lead', 'you']) { const o = s.doc?.desk?.[w]; if (o || this.stood?.has(w)) this.desk(w, o?.db || 0, o?.pan || 0); if (o) (this.stood ||= new Set()).add(w); } }
  /** While it plays: nod at a section, stay in it, or bring the song home. */
  cue(to, how) { return this.ask('cue', { to, how }); } hold(on = true) { return this.ask('stay', { on }); } finish() { return this.ask('finish'); }
  /** What somebody plays in a section now, as a rhythm to change and give back in a song's `form` and `rhythms`. */
  lift(who, section, bars = 2) { return this.ask('lift', { who, section, bars }); }
  /** Warming the amps can leave the browser with a burst of sound to catch up on, and a band that starts inside it is late. Wait until both clocks agree twice running, half a second at most. */
  async settled() {
    const c = this.ctx, t0 = performance.now(); for (let good = 0; good < 2 && performance.now() - t0 < 500;) { const now = performance.now(), at = c.currentTime; await new Promise(r => setTimeout(r, 25)); const { frame } = await this.ask('stats'), gone = performance.now() - now, sound = (c.currentTime - at) * 1000, behind = (c.currentTime * SR - this.off - frame) * 1000 / SR; good = Math.abs(sound - gone) < 16 && Math.abs(behind) < 25 ? good + 1 : 0; }
  }
  /** How long it takes from your string to your ears, so that what you play is put where you meant it. */
  lag() { const c = this.ctx; return this.ask('latency', { seconds: (c.baseLatency || 0) + (c.outputLatency || 0) + (this.inLat || 0) }); }
  async stop() { await this.ask('stop'); this.playing = false; this.emit('state'); this.stock(); }
  /** One change at a time, in the order they were asked for. */
  edit(verb, ...args) { const p = (this.line || Promise.resolve()).then(() => this.change(verb, ...args)); this.line = p.catch(() => {}); return p; }
  async change(verb, ...args) {
    let s = await this.ask('edit', { verb, args }); if (s.hold) { try { await this.sounds(s.sheet, true); } catch (e) { await this.ask('adopt', { drop: true }); throw e; } s = { ...s, ...await this.ask('adopt', { why: s.hold }) }; } else if (JSON.stringify(s.sheet) !== this.sheet) await this.sounds(s.sheet); this.song = s; this.stands(s); this.emit('song', s); return s; }
  mode(mode, full = true, instrument = null) { return this.ask('mode', { mode, full, instrument }); }

  /** Where the ears are now, for drawing. */
  position() {
    if (!this.playing || !this.segs?.length || this.off == null) return null; const c = this.ctx, st = c.getOutputTimestamp?.(), at = st?.contextTime ? st.contextTime + (performance.now() - st.performanceTime) / 1000 : c.currentTime - (c.outputLatency || 0), f = at * SR - this.off;
    const S = this.segs; let s = S[0]; for (const x of S) if (f >= x.zero + (x.start / 1680 * 60 / x.bpm + x.lead) * SR - 1) s = x; const t = ((f - s.zero) / SR - s.lead) * s.bpm / 60 * 1680; if (t < s.start) return { counting: true, seg: s, t }; let a = 0, z = s.bars.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (s.bars[k].at <= t) a = k; else z = k - 1; }
    const b = s.bars[a]; let ci = 0; b.chords.forEach((c, i) => { if (t - b.at >= c.t) ci = i; }); const n = b.chords[ci + 1] || s.bars[a + 1]?.chords[0]; return { seg: s, t, bar: a, chartBar: b.ci, slot: ci, beat: Math.floor((t - b.at) / 1680), chord: b.chords[ci].sym, next: n?.sym, section: s.sections[b.s], n: b.n };
  }

  // ─── the input: off until somebody asks ─────────────────────────────────
  /** Two listeners work side by side. The careful one is fetched once; if it will not load, the quick one carries on alone. */
  carefulEar() { return this.once('careful ear', async () => { const [wasm, numbers] = await Promise.all([fetch(here('../careful/careful.wasm')), fetch(here('../careful/careful.bin'))].map(async p => { const r = await p; if (!r.ok) throw Error(`didn’t load (${r.status})`); return r.arrayBuffer(); })); await this.ask('careful', { wasm, numbers }, [wasm, numbers]); return true; }).catch(e => { this.problem('The careful ear ' + e.message + '. Chords you play won’t be recognised.'); return false; }); }
  async inputs() { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); }
  async listen(on, { deviceId = null, sensitivity = 1, stream = null } = {}) {
    if (!on) { this.stream?.getTracks().forEach(t => t.stop()); this.src?.disconnect(); this.src = this.stream = null; if (this.listening) await this.ask('listen', { on: false }); this.listening = false; this.emit('state'); return; }
    await this.start(); const s = stream || await navigator.mediaDevices.getUserMedia({ audio: { deviceId: deviceId ? { exact: deviceId } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }); this.stream = s; const t = s.getAudioTracks()[0]; this.inLat = t?.getSettings?.().latency || 0;
    if (t) t.onended = () => { this.listening = false; this.ask('listen', { on: false }); this.problem('The input went away. The band is still playing.'); this.emit('state'); }; this.src = this.ctx.createMediaStreamSource(s); this.src.connect(this.node); await this.carefulEar(); await this.lag(); await this.ask('listen', { on: true, sensitivity }); this.listening = true; this.emit('state');
  }
}
