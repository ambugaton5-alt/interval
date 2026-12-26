// The band itself, for the room: the same calls as a recorded take (take.js), and everything a recording can't do. On the PC it is the studio band, with the sample library, when that is running.
import { Band, phone } from '../../src/ensemble/live/client.mjs'; import { NAMES, STRENGTH } from './take.js'; import { get } from './settings.js'; import { read, write } from './song.js';
/** The page's list of styles, sounds and parts reads its songs with the app's own theory, which the page has already loaded. On a page of its own the room fetches it. */
let over = null; const lists = async () => { if (over) return over; if (!globalThis.IL?.T) { globalThis.IL ||= {}; for (const f of ['page/blocks/05-iv-instruments.js', 'page/blocks/56-iv-marks.js', 'lenses/engine/theory.js', 'lenses/engine/fingering.js', 'lenses/engine/lenses.js', 'fretboard/chords.js', 'fretboard/fb-calliper.js', 'fretboard/fb-ribbon.js', 'library/caged.js']) await new Promise((yes, no) => { const e = document.createElement('script'); e.src = new URL('../../src/' + f, import.meta.url).href; e.onload = yes; e.onerror = () => no(Error('missing ' + f)); document.head.append(e); }); } return over = await import('../../render/face/over.js'); };
const SR = 48000, T = 1680, UNDER = { gtrR: 'gtr', gtr3: 'gtr2' };
export class Live extends EventTarget {
  constructor(doc, { book = null, light = false } = {}) { super(); Object.assign(this, { doc, book, light, kind: 'live', playing: false, cards: [], order: 'song', solo: 'off', room: .6, loading: 1, heardOf: [] }); }
  emit(k, d) { this.dispatchEvent(new CustomEvent(k, { detail: d })); }
  async open() {
    this.lists = await lists();
    const ctx = this.ctx = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' }), able = await fetch('/dev/ensemble/live/able').then(r => r.ok ? r.json() : null).catch(() => null); let B; if (able?.able) { const { StudioBand } = await import('../practice/studio-band.mjs'); B = new StudioBand({ ctx }); this.studio = true; } else B = new Band({ ctx, small: phone() || this.light, book: this.book }); this.B = B;
    B.addEventListener('loading', e => { const L = B.loads || e.detail; this.loading = L.total ? L.done / L.total : 0; this.emit('loading', this.loading); }); B.addEventListener('song', e => this.take(e.detail)); B.addEventListener('state', () => { this.playing = B.playing; if (!B.playing) this.heardOf = []; this.emit('state'); }); B.addEventListener('problem', e => this.emit('problem', e.detail));
    B.addEventListener('tell', e => { const m = e.detail; if (m.k === 'played') for (const n of m.notes) this.heardOf.push(n); else if (m.k === 'segment' || m.k === 'changed') this.emit('moved', m); }); await B.start(); await B.ask('watch', { on: 'all' }); await B.load({ loop: true, ending: false, tune: false, stay: true, seconds: 100, controls: { space: .6, variation: .4, energy: .5 }, ...this.doc }); return this;
  }
  take(s) {
    this.face = s; this.doc = s.doc; this.song = { title: s.doc.title || s.style, key: s.key, bpm: s.doc.bpm, style: s.doc.style, text: s.doc.text }; this.players = s.players.filter(w => w !== 'you'); if (!this.players.includes('lead')) this.players.push('lead'); this.solo = s.doc.soloist === 'whole' ? 'whole' : s.doc.soloist || 'off'; this.room = s.doc.controls.space; this.written = read(s.doc, s.sections); this.cards = this.written.places; for (const w of Object.keys(Object.assign({}, ...this.cards.map(c => c.play)))) if (!this.players.includes(w)) this.players.push(w); this.emit('song');
  }
  put(w, o) { const was = this.asked?.[w]?.off ?? (w === 'lead' ? this.solo === 'off' : !!this.doc.quiet?.[w]), s = (this.asked ||= {})[w] = { db: 0, pan: 0, off: !!this.doc.quiet?.[w], ...this.doc.desk?.[w], ...this.asked?.[w], ...o }; if ('off' in o && o.off !== was) { if (w === 'lead') { if (o.off) this.setSolo('off'); else if (this.solo === 'off') this.setSolo('trade'); } else this.B.edit('mute', w, o.off); } this.B.desk(w, s.db, s.pan); }
  keep(w) { const s = this.asked?.[w]; if (s) this.B.edit('setDesk', w, { db: s.db, pan: s.pan }); }
  setSolo(how) { this.solo = how; if (how === 'answer') { this.B.edit('set', { soloist: null }); this.B.mode('fours'); } else { this.B.mode('off'); this.B.edit('set', { soloist: how === 'off' ? null : how }); } }
  setRoom(x, done) { this.room = x; if (done) this.B.edit('set', { controls: { ...this.doc.controls, space: x } }); }
  arrange(cards, done = true) { this.cards = cards; this.emit('cards'); if (done) return this.write({ ...this.written, places: cards }); }
  /** The song as you changed it (song.js). It stands here at once, and the band has it at the next bar line. */
  write(S) { this.written = S; this.cards = S.places; return this.B.edit('set', write(S)); }
  lift(who, i) { const S = this.face.sections.map((x, k) => ({ ...x, k })).filter(x => x.role !== 'end' && x.role !== 'intro'); return this.B.lift(who, S[i]?.k ?? 0, 2); }
  load(doc) { this.cards = []; return this.B.load({ stay: true, ...doc }); } midi() { return this.B.midi ? this.B.midi() : this.B.ask('midi'); }
  set(patch) { return this.B.edit('set', patch); } undo() { return this.B.edit('undo'); } tempo(v) { return this.B.edit('setTempo', v); }
  sounds(w) { return Object.entries(this.lists.soundsOf(w)); } parts(w) { return this.lists.parts(this.doc, w); }
  async play(from = 0) { const b = this.cards.slice(0, from).reduce((a, c) => a + c.bars, 0); await this.B.play({ bar: b, countIn: !!get('count') }); if (this.order === 'stay') this.B.hold(true); }
  stop() { return this.B.stop(); }
  async cue(id) { const i = this.cards.findIndex(c => c.id === id); if (!this.playing) return this.play(i); const r = await this.B.cue(i, { stay: this.order === 'stay', whole: get('land') === 'round' }); return r?.at ? { at: (r.at + this.B.off) / SR } : null; }
  finish() { return this.B.finish(); } setOrder(o) { this.order = o; if (this.playing) this.B.hold(o === 'stay'); this.B.mode(o === 'you' ? 'open' : 'off'); }
  async listen(on) { await this.B.listen(on, { deviceId: get('input') || null, sensitivity: get('sense') }); return this.B.listening; }
  time() { const c = this.ctx, o = c.getOutputTimestamp?.(); return o?.contextTime ? o.contextTime + (performance.now() - o.performanceTime) / 1000 : c.currentTime; }
  current() {
    const p = this.playing && this.B.position(); if (!p) return null; const S = p.seg, b = S.bars[Math.max(0, p.bar ?? 0)], sec = S.sections[b.s], roles = S.sections.map((x, i) => ({ ...x, i })).filter(x => x.role !== 'end' && x.role !== 'intro'), card = this.cards[roles.findIndex(x => x.i === b.s)] || this.cards[0], frac = p.counting ? 0 : Math.max(0, Math.min(.9999, (p.t - b.at) / b.len)), ci = b.chords.findLastIndex(c => p.t - b.at >= c.t), nx = b.chords[ci + 1] || S.bars[(p.bar ?? 0) + 1]?.chords[0] || S.bars[0].chords[0], bar = (p.bar ?? 0) - sec.from;
    return { card, barInCard: bar, bars: sec.n, frac, beat: Math.floor(frac * b.beats), beats: b.beats, ci: b.ci, chord: b.chords[Math.max(0, ci)].sym, next: nx.sym, counting: !!p.counting, into: (bar + frac) / sec.n };
  }
  strikes() { const B = this.B; if (!this.playing || B.off == null) return []; const now = this.time() * SR - B.off, out = [], left = []; for (const n of this.heardOf) { if (n.f > now) { left.push(n); continue; } if (now - n.f > SR * .5 || n.ch === 'gtrR') continue; const w = UNDER[n.ch] || n.ch, s = this.asked?.[w]; if (s?.off) continue; out.push({ w, m: n.lane || n.m, v: n.v * 10 ** ((s?.db || 0) / 40), d: n.d / SR, art: n.art, t: (n.f - now) / SR, pan: s?.pan || 0, bend: n.bend, vib: n.vib, leg: n.leg, from: n.from, gms: n.gms, swell: n.swell }); } this.heardOf = left; return out; }
  can() { return true; }
}
void T;
