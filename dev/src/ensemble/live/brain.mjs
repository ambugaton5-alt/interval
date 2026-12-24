// Planning runs here, away from both the page and the audio thread.
import { Transport } from '../transport.mjs';
import { Hearing } from '../hearing.mjs';
import { pack, align, BANKS, SR } from '../dsp/bank.mjs';
import { harmonise, alternatives, treatments } from '../harmony.mjs';
import { decisive, because } from '../explain.mjs';
import { audit, MODES, NAME, Song } from '../song.mjs';
import { toMidi } from '../midi.mjs';
import { machine } from '../dsp/machine.mjs';
let port = null, tr = null, ear = new Hearing(), frame = 0, worst = 0, stall = 0, drummers = null, heardAt = 0; const say = (m, t) => postMessage(m, t || []);

/** What the page needs to draw. Never the band's private plans. */
function sketchOf(song) { const s = song.score(), d = decisive(s); return { doc: song.doc, chart: song.chart.bars.map(b => b.chords.map(c => ({ sym: c.sym, t: c.t, d: c.d }))), key: song.chart.key.name, meter: song.chart.m.sig, beats: song.chart.m.beats, notes: song.notes, bars: s.tl.bars.length, sections: s.sections.map(x => ({ label: x.label, role: x.role, from: x.from, n: x.n, you: x.you })), players: Object.keys(s.tracks).filter(k => s.tracks[k].length && !['gtrR', 'gtr3'].includes(k)), decisive: d, changes: song.past.map(p => p.why), sheet: song.sheet(), style: song.style.name, seconds: s.len / 1680 * 60 / s.bpm }; }
const TODO = {
  start: async m => { drummers = m.drummers; port = m.port; port.onmessage = e => hear(e.data); tr = new Transport({ drummers, post: x => port.postMessage(x), tell }); },
  bank: m => { const s = m.small && BANKS[m.name].small || BANKS[m.name], parts = m.parts.map(p => { const L = align(p.L, m.meta.mark, m.meta.sr || 44100), R = p.R ? align(p.R, m.meta.mark, m.meta.sr || 44100) : undefined; return R ? { L, R } : { L }; }), b = pack(m.meta, parts, { ...s, name: m.name }); say({ k: 'done', id: m.id, value: b }, [b.L.buffer, ...(b.R ? [b.R.buffer] : [])]); return SENT; },
  load: async m => { const was = tr.on; if (was) tr.stop(); tr.load(m.doc); if (m.first) tr.song.first = m.first; return sketchOf(tr.song); }, made: m => machine(m.made),
  open: m => { if (tr.on) tr.stop(); tr.load(Song.open(m.text, { drummers })); return sketchOf(tr.song); }, save: () => tr.song.save(),
  play: m => { worst = stall = 0; if (m.range !== undefined) tr.range = m.range; tr.countIn = !!m.countIn; tr.now = () => frame + Math.round((performance.now() - heardAt) * SR / 1000); tr.play(tr.now(), { bar: m.bar }); return true; }, stop: () => { tr.stop(); return true; },
  /** Any of the song's own verbs: setChord, setKey, lock, tell, extend, undo … */
  edit: m => busy = busy.catch(() => {}).then(() => edit(m)),
  adopt: m => { tr.frozen = null; if (m.drop) tr.song.undo(); else { tr.fresh = true; tr.adopt(m.why); } return sketchOf(tr.song); },
  mode: m => { tr.setMode(m.mode, m.full); if (m.instrument) tr.setInstrument(m.instrument); return true; }, latency: m => { tr.latency = Math.round(m.seconds * SR); return true; }, inject: m => { tr.hear(m.facts.map(f => ({ ...f, f: f.f + (m.now ? frame : 0), seen: (f.seen ?? f.f) + (m.now ? frame : 0) }))); return true; },
  listen: m => { ear = new Hearing(); port.postMessage({ k: 'listen', on: m.on, sensitivity: m.sensitivity }); if (!m.on) tr.hear(ear.lost(frame)); else tr.hear(ear.back(frame)); return true; },
  harmonise: m => harmonise(m.melody, m.options), alternatives: m => alternatives(tr.song.chart, m.bar, m.slot, m.melody), treatments: m => treatments(m.sym, m.midi, tr.song.chart.key), explain: () => decisive(tr.song.score()), because: m => because(tr.song.score(), m.bar, m.who), audit: () => audit(tr.song.score()), modes: () => ({ MODES, NAME }),
  midi: () => toMidi(tr.song.score(), tr.song.events(), { title: tr.song.doc.title }), events: m => ({ events: tr.song.events(m.options), seconds: tr.song.score().len / 1680 * 60 / tr.song.score().bpm, sheet: tr.song.sheet() }),
  log: m => (tr.leg?.ses.log || []).slice(m.from || 0), stats: () => ({ worst, stall, on: tr.on, frame }),
};
const SENT = Symbol('sent'); let busy = Promise.resolve();
/** Work the edit out a few milliseconds at a time, so the notes already under way are never late. */
async function edit(m) {
  const t0 = performance.now(), before = tr.song.doc, was = tr.on ? JSON.stringify(tr.song.sheet()) : null, old = tr.on ? tr.song.twin() : null; tr.song[m.verb](...m.args); tr.frozen = old; const changed = tr.song.doc !== before; if (['mute', 'take', 'undo', 'restore'].includes(m.verb)) { const q = tr.song.silent(); for (const ch of Object.keys(tr.song.sheet().ch)) port.postMessage({ k: 'mute', ch, on: q.includes(ch) }); }
  const why = m.verb === 'setTempo' ? 'tempo' : m.verb; await ready(tr.song); if (was && tr.on && JSON.stringify(tr.song.sheet()) !== was) return { ...sketchOf(tr.song), took: performance.now() - t0, changed, hold: why }; // other instruments: they are fetched first
  tr.frozen = null; if (changed && !['mute', 'take'].includes(m.verb)) tr.adopt(why); await rest(); return { ...sketchOf(tr.song), took: performance.now() - t0, changed };
}
const rest = () => new Promise(done => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(); }; c.port2.postMessage(0); });
async function ready(song) { const g = song.steps(); for (;;) { const t = performance.now(); while (performance.now() - t < 5) if (g.next().done) return; if (tr.on) await rest(); } }
function tell(m) { say({ k: 'tell', m }); }
function hear(m) {
  if (m.k === 'clock') { const was = heardAt; frame = m.frame; heardAt = performance.now(); if (tr.on && was) stall = Math.max(stall, heardAt - was); const t = heardAt; try { tr.advance(frame); } catch (e) { tr.stop(); say({ k: 'tell', m: { k: 'error', error: e.message } }); } const d = performance.now() - t; if (d > worst) worst = d; news(); }
  else if (m.k === 'heard') { const F = ear.take(m.e, m.zero); if (F.length) { tr.hear(F); say({ k: 'heard', facts: F }); } else if (m.e.type === 'frame') say({ k: 'level', rms: m.e.rms }); } else if (m.k === 'cancelled') say({ k: 'tell', m });
}
let told = 0, whose = null; function news() { const L = tr.leg?.ses.log; if (!L) return; if (L !== whose) { whose = L; told = Math.min(told, L.length); if (L.length < told) told = 0; } while (told < L.length) say({ k: 'log', entry: JSON.parse(JSON.stringify(L[told++])) }); if (told > L.length) told = L.length; }
onmessage = async e => { const m = e.data; try { const v = await TODO[m.k](m); if (v !== SENT) say({ k: 'done', id: m.id, value: v }); } catch (err) { say({ k: 'done', id: m.id, error: err.message }); } };
