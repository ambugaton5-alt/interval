// The band, live, with the studio sounds: the same recordings, amps and mix a finished track gets, played while you listen.
// Every player works on a thread of their own, a moment ahead of your ears. The page adds the room and the master, so a mute or a fader answers at once,
// and a change to the music arrives at the next bar line.
import { Worker } from 'node:worker_threads'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path';
process.env.IV_STUDIO ??= '1'; process.env.IV_AMPS ??= 'full';
const { banksFor } = await import('../host.mjs'), { here, HOME } = await import('../studio.mjs'), { drummers } = await import('../try-band.mjs'), { Transport } = await import('../../src/ensemble/transport.mjs'), { Song } = await import('../../src/ensemble/song.mjs'), { decisive } = await import('../../src/ensemble/explain.mjs'), { toMidi } = await import('../../src/ensemble/midi.mjs'), { desk2 } = await import('../../src/ensemble/mix.mjs');
/** What this song would use from the app's own instruments, for a player whose studio recording isn't on this computer. */
const plain = song => { const was = desk2.studio; desk2.studio = false; try { return song.sheet({ faders: false }); } finally { desk2.studio = was; } };
const PLAYER = { drums: 'drums', bass: 'bass', gtr: 'rhythm guitar', gtrR: 'second take', gtr2: 'second guitar', gtr3: 'harmony guitar', keys: 'keys', keys2: 'second keys', lead: 'lead' };
{ const { Fluent } = await import('../../src/ensemble/fluent/fluent.mjs'), { speakWith } = await import('../../src/ensemble/ensemble.mjs'); speakWith(new Fluent(fs.readFileSync(new URL('../../src/ensemble/fluent/fluent.bin', import.meta.url))), { tunes: false }); await (await import('../written/home.mjs')).readBook(); }
export const CHUNK = 2048, SR = 48000; const at = f => new URL(f, import.meta.url), soon = () => new Promise(ok => setImmediate(ok));

/** What changes who is heard, and not what is played. */
const SAME = ['mute', 'take', 'setFader', 'setDesk'];
/** The recordings, read once for everybody. The ones used longest ago are let go when they pass 1.5 GB together: from disk they are back in about a second. */
const library = {
  w: null, n: 0, wait: new Map(), kept: new Map(), most: 1.5e9, open() { if (this.w) return this.w; this.w = new Worker(at('./library.mjs')); this.w.on('message', m => { const p = this.wait.get(m.id); this.wait.delete(m.id); if (!this.wait.size) this.w.unref(); m.error ? p.no(Error(m.error)) : p.ok(m.bank); }); return this.w; },
  get(key) { const had = this.kept.get(key); if (had) { this.kept.delete(key); this.kept.set(key, had); return had.bank; } const it = { size: 0 }; this.kept.set(key, it); it.bank = new Promise((ok, no) => { const id = ++this.n; this.wait.set(id, { ok, no }); this.open().ref(); this.w.postMessage({ id, key }); }).then(b => { it.size = b.L.byteLength + (b.R?.byteLength || 0); this.tidy(key); return b; }, e => { this.kept.delete(key); throw e; }); return it.bank; },
  tidy(now) { let all = 0; for (const x of this.kept.values()) all += x.size; for (const [k, x] of this.kept) { if (all <= this.most) break; if (k === now || !x.size) continue; this.kept.delete(k); all -= x.size; } },
};

/** How loud each amp is with each guitar, measured the first time and remembered. */
const levels = { f: path.join(process.env.IV_MADE || 'G:/interval-band', 'cache', 'live-levels.json'), all: null, read() { if (!this.all) try { this.all = JSON.parse(fs.readFileSync(this.f, 'utf8')); } catch { this.all = {}; } return this.all; }, keep(k, v) { if (v == null || this.read()[k] === v) return; this.all[k] = v; try { fs.mkdirSync(path.dirname(this.f), { recursive: true }); fs.writeFileSync(this.f, JSON.stringify(this.all)); } catch { /* measured again next time */ } } };

class Player {
  constructor(name, c, key) { Object.assign(this, { name, c, key, load: 0, wide: c.kind === 'drums' ? 4 : 2 }); }
  async start(heard) { const banks = {}, rig = this.c.rig ? '1 ' + this.c.bank + JSON.stringify(this.c.rig) : null; for (const k of banksFor({ ch: { [this.name]: this.c } })) if (!k.startsWith('kit:') || this.c.kind === 'drums') banks[k] = await library.get(k); const known = rig ? levels.read()[rig] ?? null : null; this.w = new Worker(at('./player.mjs'), { workerData: { name: this.name, c: this.c, banks, turn: this.name === 'gtrR' ? 1 : this.name === 'gtr3' ? 2 : 0, known } }); this.w.unref(); await new Promise((ok, no) => { this.w.once('error', no); this.w.on('message', m => { if (m.k === 'ready') { if (rig) levels.keep(rig, m.level); ok(); } else { this.load = m.load; heard(this, m); } }); }); this.w.on('error', e => this.failed?.(e)); return this; }
  tell(m) { this.w.postMessage(m); }
  leave() { this.w.postMessage({ k: 'bye' }); }
}

export class Studio {
  constructor({ send, ahead = .45 }) {
    Object.assign(this, { send, ahead, f: 0, ears: 0, run: 0, set: null, next: null, from: Infinity, leaving: [], idle: [], parts: new Map(), desks: 0, mixes: new Map(), late: 0 });
    this.tr = new Transport({ drummers, post: m => this.post(m), tell: m => this.tell(m) }); this.tr.everyone = true; // the page mutes, so a player who comes back is already playing
    this.clock = setInterval(() => this.pump(), 15); this.clock.unref?.();
  }
  /** While nobody is listening there is time to think of a tune. Once the band plays, it thinks between the notes instead (Transport.ponder). */
  muse() { const { tr } = this, song = tr.song, go = () => { if (tr.on || tr.song !== song) return; if (tr.dream(6)) { tr.dreamt = null; return; } if (tr.dreamt && !tr.dreamt.over) setTimeout(go, 1); }; setTimeout(go, 20); }
  close() { clearInterval(this.clock); this.tr.stop(); for (const p of new Set([...Object.values(this.set?.ch || {}), ...Object.values(this.next?.ch || {}), ...this.leaving.map(l => l.p), ...this.idle])) p.leave(); }

  // ─── who plays ───────────────────────────────────────────────────────────
  /** Get the players this song needs, keeping whoever already has the right instrument in hand. */
  async cast(song) {
    const sheet = song.sheet({ faders: false }), T = song.score().tracks, ch = {}, want = Object.entries(sheet.ch).filter(([n]) => n === 'drums' || T[n]?.length), have = [...Object.values(this.set?.ch || {}), ...Object.values(this.next?.ch || {}), ...this.idle]; let done = 0; const step = () => this.send({ k: 'loading', done: ++done, total: want.length }); this.send({ k: 'loading', done: 0, total: want.length });
    await Promise.all(want.map(async ([n, c]) => { const { gain, pan, er, room, width, ...voice } = c, key = n + JSON.stringify(c); void voice; let p = have.find(x => x.key === key); if (!p) {
        const make = async v => { const q = new Player(n, v, key); await q.start((q, m) => this.made(q, m)); q.failed = e => { this.tr.stop(); this.send({ k: 'tell', m: { k: 'error', error: `The ${PLAYER[n]} stopped: ${e.message}` } }); }; return q; };
        try { p = await make(c); } catch (e) { const v = plain(song).ch[n]; if (!v || JSON.stringify(v) === JSON.stringify(c)) throw e; p = await make({ ...v, pan: c.pan ?? v.pan }); this.send({ k: 'tell', m: { k: 'missing', who: n, text: `The studio recording for the ${PLAYER[n]} isn’t here, so the app’s own is playing.`, why: e.message } }); }
      } this.idle = this.idle.filter(x => x !== p); ch[n] = p; step(); }));
    const desk = ++this.desks, D = song.doc, mix = `3 ${D.style} ${D.stay && !D.tune ? 'practice' : 'song'} ${JSON.stringify(D.sound)}`; this.mixes.set(desk, mix); this.send({ k: 'desk', id: desk, make: levels.read()[mix] || 0, known: levels.read()[mix] != null, wet: sheet.wet ?? -9, master: sheet.master || {}, room: sheet.space || 'room', ch: Object.fromEntries(Object.entries(ch).map(([n, p]) => [n, { er: p.c.er ?? .3, room: p.c.room ?? .4 }])) }); return { desk, ch, sheet: JSON.stringify([sheet, Object.keys(ch).sort()]) };
  }
  needs(song) { const sheet = song.sheet({ faders: false }), T = song.score().tracks; return JSON.stringify([sheet, Object.keys(sheet.ch).filter(n => n === 'drums' || T[n]?.length).sort()]); }
  rest(list) { for (const p of list) { p.tell({ k: 'stop', rel: 1 }); this.idle.push(p); } while (this.idle.length > 14) this.idle.shift().leave(); }

  // ─── the notes ───────────────────────────────────────────────────────────
  post(m) {
    if (m.k === 'post') { const S = m.fresh && this.next ? this.next : this.set; if (m.fresh && this.next) this.from = Math.min(this.from, ...m.list.filter(e => e.k === 'on').map(e => e.f), m.from); for (const e of m.list) { const p = S.ch[e.ch]; if (p) (p.list ||= []).push(e); if (e.ch === 'drums' && e.lane === 'K' && e.k === 'on' && S.ch.bass) (S.ch.bass.list ||= []).push({ ...e }); } }
    else if (m.k === 'swap') { if (!this.tr.on) this.swap(); } else if (m.k === 'cancel') for (const p of Object.values(this.set.ch)) p.tell(m); else if (m.k === 'stop') this.hush();
  }
  /** The next set of instruments takes over at the bar line where its first notes fall. */
  swap(cut = null) { if (!this.next) return; const old = this.set; this.set = this.next; this.next = null; this.from = Infinity; const stay = new Set(Object.values(this.set.ch)); for (const p of Object.values(old?.ch || {})) if (!stay.has(p)) { if (cut == null) this.rest([p]); else { p.list = null; this.leaving.push({ p, desk: old.desk, stopAt: cut, until: this.f + SR * 1.7 }); } } }
  hush() { this.run++; for (const p of Object.values(this.set?.ch || {})) { p.list = null; p.tell({ k: 'stop', rel: 40 }); for (let i = 0; i < 3; i++) p.tell({ k: 'go', run: -1, f: 0 }); } this.rest(this.leaving.map(l => l.p)); this.leaving = []; this.parts.clear(); if (this.next) this.swap(); this.send({ k: 'hush' }); }

  // ─── the sound, a moment ahead ───────────────────────────────────────────
  pump() {
    if (!this.tr.on) return; this.hurry(); const want = this.ears + this.ahead * SR; let n = 0; for (const [k, P] of this.parts) { if (P.f + CHUNK > this.ears - SR) break; this.parts.delete(k); }
    while (this.tr.on && this.f < want && this.parts.size < 40 && n++ < 24) {
      const f = this.f; this.tr.advance(f); if (!this.tr.on) break; if (this.next && f + CHUNK > this.from) this.swap(Math.max(0, this.from - f));
      const who = [...Object.values(this.set.ch).map(p => ({ p, desk: this.set.desk })), ...this.leaving], key = this.run + ':' + f; this.parts.set(key, { run: this.run, f, left: who.length, got: [], who: who.map(w => w.p) });
      for (const w of who) { w.p.tell({ k: 'go', run: this.run, f, list: w.p.list || null, stopAt: w.stopAt ?? null }); w.p.list = null; w.p.desk = w.desk; w.stopAt = null; (this.parts.get(key).desk ||= {})[w.p.key] = w.desk; } this.f += CHUNK;
      const gone = this.leaving.filter(l => l.until <= this.f); if (gone.length) { this.leaving = this.leaving.filter(l => l.until > this.f); this.rest(gone.map(l => l.p)); }
    }
  }
  /** One player has finished a stretch. When everybody has, it goes to the page. */
  made(p, m) {
    const k = m.run + ':' + m.f, P = this.parts.get(k); if (!P) return; P.got.push([p, m.x]); if (!--P.left) this.out(k, P);
  }
  /** A player on the way out, whose sound is only fading, never holds up the rest: a stretch that is needed soon goes without them. */
  hurry() { for (const [k, P] of this.parts) { if (P.f > this.ears + .12 * SR) break; if (P.got.length && P.who.every(p => P.got.some(([q]) => q === p) || !Object.values(this.set.ch).includes(p))) this.out(k, P); } }
  out(k, P) {
    this.parts.delete(k); const G = P.got, head = Buffer.alloc(4 * (4 + G.length * 2)); let i = 0; const u = v => head.writeUInt32LE(v >>> 0, 4 * i++); u(P.run); u(Math.floor(P.f / 0x80000000)); u(P.f % 0x80000000); u(G.length); for (const [q] of G) { u(P.desk[q.key]); u(NAMES.indexOf(q.name) | q.wide << 8); }
    const ok = this.send(Buffer.concat([head, ...G.map(([, x]) => Buffer.from(x.buffer, x.byteOffset, x.byteLength))])); void ok;
  }

  // ─── what a page can ask for ─────────────────────────────────────────────
  tell(m) { this.send({ k: 'tell', m }); if (m.k === 'drill' && m.now) { const song = this.tr.song; this.ready(song).then(() => { if (this.tr.song === song) this.send({ k: 'tell', m: { k: 'song', song: this.face(song) } }); }); } }
  face(song = this.tr.song) { return { ...song.face(), sheet: undefined, decisive: decisive(song.score()), silent: song.silent() }; }
  /** Work a song out a little at a time, so the sound is never late for it. */
  async ready(song) { const g = song.steps(); for (;;) { const t = performance.now(); while (performance.now() - t < 6) if (g.next().done) return; await soon(); } }
  /** Another instrument in the same chair should be as loud as the one it replaces. Both play a few bars of the part, out of your hearing, and the difference is remembered. */
  async even(song) {
    const d = song.doc, level = { ...d.level }; let moved = false; for (const n of Object.keys(d.sound)) {
      const k = `2 ${d.style} ${n} ${d.sound[n]} ${d.stay && !d.tune ? 'practice' : 'song'}`; let v = levels.read()[k]; if (v == null) {
        const now = song.instruments().ch[n], own = new Song({ ...d, sound: {} }, { drummers }).instruments().ch[n]; if (!now || !own) continue; const ev = song.events({ only: [n] }).filter(e => e.k === 'on'), f0 = ev[0]?.f || 0, list = ev.filter(e => e.f < f0 + SR * 7).map(e => ({ ...e, f: e.f - f0 })); if (!list.length) continue;
        const hear = async c => { const p = new Player(n, { ...c, gain: 0 }, 'level'); let e = 0, m = 0, left = Math.ceil(SR * 7 / CHUNK), done = null; const all = new Promise(ok => done = ok); await p.start((q, x) => { const L = x.x, w = []; for (let i = 0; i < CHUNK; i += 512) { let s = 0; for (let j = 0; j < 512; j++) s += L[i + j] ** 2 + L[CHUNK + i + j] ** 2; w.push(s / 1024); } for (const s of w) if (s > 1e-7) { e += s; m++; } if (!--left) done(); }); for (let i = 0; i < Math.ceil(SR * 7 / CHUNK); i++) p.tell({ k: 'go', run: 0, f: i * CHUNK, list: list.filter(q => q.f >= i * CHUNK && q.f < (i + 1) * CHUNK) }); await all; p.leave(); return 10 * Math.log10(e / Math.max(1, m) + 1e-12); };
        try { const [a, b] = await Promise.all([hear(own), hear(now)]); v = Math.max(-15, Math.min(24, Math.round(((own.gain || 0) + a - (now.gain || 0) - b) * 10) / 10)); levels.keep(k, v); } catch { continue; }
      } if (level[n] !== v) { level[n] = v; moved = true; } } if (moved) song.doc = { ...song.doc, level };
  }
  async settle(song) { await this.ready(song); if (Object.keys(song.doc.sound).length) await this.even(song); if (this.set && this.needs(song) === this.set.sheet) return false; const s = await this.cast(song); if (this.tr.on) { if (this.next) this.rest(Object.values(this.next.ch).filter(p => !Object.values(this.set.ch).includes(p) && !Object.values(s.ch).includes(p))); this.next = s; } else { const old = this.set; this.set = s; this.rest(Object.values(old?.ch || {}).filter(p => !Object.values(s.ch).includes(p))); } return true; }
  async edit(m) {
    const tr = this.tr, before = tr.song.doc, old = tr.on ? tr.song.twin() : null, first = !tr.song.past.length; void first; tr.song[m.verb](...m.args); tr.frozen = old; const changed = tr.song.doc !== before, why = m.verb === 'setTempo' ? 'tempo' : m.verb; let fresh = false;
    try { fresh = changed && !SAME.includes(m.verb) ? await this.settle(tr.song) : false; } catch (e) { tr.song.undo(); tr.frozen = null; throw e; } tr.frozen = null; if (changed && !SAME.includes(m.verb)) { if (fresh && tr.on) tr.fresh = true; tr.adopt(why); } return this.face();
  }
  async ask(m) {
    const tr = this.tr; switch (m.k) {
      case 'hello': return { able: here, home: HOME, threads: os.availableParallelism?.() || os.cpus().length, names: NAMES, chunk: CHUNK };
      case 'load': if (tr.on) tr.stop(); tr.load(m.doc); await this.settle(tr.song); this.muse(); return this.face();
      case 'open': if (tr.on) tr.stop(); tr.load(Song.open(m.text, { drummers })); await this.settle(tr.song); this.muse(); return this.face();
      case 'drumBars': return tr.drumBars(m);
      case 'play': { if (tr.on) tr.stop(); if (m.range !== undefined) tr.range = m.range; tr.countIn = !!m.countIn; this.run++; this.ears = this.f; this.send({ k: 'run', run: this.run, f: this.f }); tr.play(this.f, m); this.pump(); return { run: this.run }; }
      case 'stop': tr.stop(); return true; case 'save': return tr.song.save(); case 'midi': return toMidi(tr.song.score(), tr.song.events(), { title: tr.song.doc.title }).toString('base64');
      case 'edit': return this.line = (this.line || Promise.resolve()).catch(() => {}).then(() => this.edit(m)); case 'practise': tr.drill = m.drill || null; tr.gaps = m.gaps || null; tr.rounds = 0; return true; case 'watch': tr.watch = m.on === 'all' ? 'all' : !!m.on; return true;
      case 'lift': return tr.song.lift(m.who, m.section, m.bars); case 'cue': return tr.cue(m.to, m.how || {}); case 'stay': return tr.stay(m.on !== false); case 'finish': return tr.finish();
      case 'load?': return Object.fromEntries(Object.entries(this.set?.ch || {}).map(([n, p]) => [n, +p.load.toFixed(3)])); default: throw Error('The band doesn’t know how to “' + m.k + '”.');
    }
  }
  /** The desk has measured the whole band. A finished track sits at -16 LUFS, so the first time a style is played it is eased there and starts there from then on. After that a longer listen only corrects what is remembered: nothing moves while you play.
   *  Energy is left alone, because it is meant to change how loud they play. */
  level({ id, lufs, seconds }) {
    const k = this.mixes.get(id), d = this.tr.song?.doc; if (!k || !Number.isFinite(lufs) || Math.abs((d?.controls?.energy ?? .5) - .5) > .01) return; const was = levels.read()[k], fit = x => Math.max(-4, Math.min(6, Math.round(x * 10) / 10));
    if (was == null) { const db = fit(-16 - lufs); levels.keep(k, db); this.send({ k: 'make', id, db }); } else if (seconds >= 30) levels.keep(k, fit(was + (-16 - lufs) / 2));
  }
  message(m) { if (m.k === 'level') return this.level(m); if (m.k === 'ears') { if (m.run === this.run) { this.ears = m.f; if (m.late > this.late) { this.late = m.late; this.ahead = Math.min(1.6, this.ahead * 1.5); } this.pump(); } return; } this.ask(m).then(value => this.send({ k: 'done', id: m.id, value }), e => this.send({ k: 'done', id: m.id, error: e.message })); }
}
export { here, library };
export const NAMES = ['drums', 'bass', 'gtr', 'gtrR', 'gtr2', 'gtr3', 'keys', 'keys2', 'lead', 'you'];
