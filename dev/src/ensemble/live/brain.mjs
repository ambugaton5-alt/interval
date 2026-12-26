// Planning runs here, away from both the page and the audio thread.
import { Transport } from '../transport.mjs';
import { Hearing } from '../hearing.mjs';
import { Both } from '../both.mjs';
import { Careful } from '../careful/careful.mjs';
import { pack, align, BANKS, SR } from '../dsp/bank.mjs';
import { harmonise, alternatives, treatments } from '../harmony.mjs';
import { decisive, because } from '../explain.mjs';
import { audit, MODES, NAME, Song } from '../song.mjs';
import { toMidi } from '../midi.mjs';
import { machine } from '../dsp/machine.mjs';
import { Fluent } from '../fluent/fluent.mjs'; import { speakWith } from '../ensemble.mjs'; import { open } from '../people/book.mjs'; import { learnFrom } from '../people/live.mjs'; import { open as openSolos } from '../leads/book.mjs'; import { listenTo } from '../leads/player.mjs';
/** What the band and its soloist learned from people is on this computer only, so only a page on this computer asks for it. Without it they play the way they did. */
const home = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(globalThis.location?.hostname || ''), book = (what, use) => home ? fetch('/dev/ensemble/live/' + what).then(r => r.status === 200 ? r.arrayBuffer() : null).then(b => { if (b?.byteLength) use(b); }).catch(() => {}) : null, people = () => book('people', b => learnFrom(open(b))), solos = () => book('solos', b => listenTo(openSolos(b)));
/** The soloist's language is a file of its own. Without it the band simply has no soloist. */
const speak = () => fetch(new URL('../fluent/fluent.bin', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) speakWith(new Fluent(b), { tunes: false }); }).catch(() => {});
/** A page can name a book of its own: one that may leave this computer, because everything in it is openly licensed. */
const learn = own => Promise.all([speak(), own ? fetch(own).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b?.byteLength) learnFrom(open(b)); }).catch(() => {}) : people(), own ? null : solos()]);
let learned = null, port = null, tr = null, ear = new Hearing(), careful = null, frame = 0, worst = 0, stall = 0, drummers = null, heardAt = 0; const say = (m, t) => postMessage(m, t || []);

/** What the page needs to draw, and the one bar worth hearing. */
const sketchOf = song => ({ ...song.face(), decisive: decisive(song.score()) });
const TODO = {
  start: async m => { learned = learn(m.book); drummers = m.drummers; port = m.port; port.onmessage = e => hear(e.data); tr = new Transport({ drummers, post: x => port.postMessage(x), tell }); },
  bank: m => { const s = m.small && BANKS[m.name].small || BANKS[m.name], parts = m.parts.map(p => { const L = align(p.L, m.meta.mark, m.meta.sr || 44100), R = p.R ? align(p.R, m.meta.mark, m.meta.sr || 44100) : undefined; return R ? { L, R } : { L }; }), b = pack(m.meta, parts, { ...s, name: m.name }); say({ k: 'done', id: m.id, value: b }, [b.L.buffer, ...(b.R ? [b.R.buffer] : [])]); return SENT; },
  load: async m => { await learned; const was = tr.on; if (was) tr.stop(); tr.load(m.doc); if (m.first) tr.song.first = m.first; const it = sketchOf(tr.song); idle(); return it; }, made: m => machine(m.made),
  open: m => { if (tr.on) tr.stop(); tr.load(Song.open(m.text, { drummers })); return sketchOf(tr.song); }, save: () => tr.song.save(),
  play: m => { worst = stall = 0; if (m.range !== undefined) tr.range = m.range; tr.countIn = !!m.countIn; tr.now = clockNow; tr.play(tr.now(), m); return true; }, stop: () => { tr.stop(); return true; },
  /** Any of the song's own verbs: setChord, setKey, lock, tell, extend, undo … */
  edit: m => busy = busy.catch(() => {}).then(() => edit(m)),
  /** While it plays: go to a section, stay in it, or bring the song home. Each answers with where it will land. */
  /** What somebody plays in a section now, as a rhythm that can be changed (own.mjs). */
  lift: m => tr.song.lift(m.who, m.section, m.bars),
  cue: m => tr.cue(m.to, m.how || {}), stay: m => tr.stay(m.on !== false), finish: () => tr.finish(),
  adopt: m => { tr.frozen = null; if (m.drop) tr.song.undo(); else { tr.fresh = true; tr.adopt(m.why); } return sketchOf(tr.song); },
  mode: m => { tr.setMode(m.mode, m.full); if (m.instrument) tr.setInstrument(m.instrument); return true; }, latency: m => { tr.latency = Math.round(m.seconds * SR); return true; }, inject: m => { tr.hear(m.facts.map(f => ({ ...f, f: f.f + (m.now ? frame : 0), seen: (f.seen ?? f.f) + (m.now ? frame : 0) }))); return true; },
  /** The careful ear, fetched the first time somebody listens. Without it the quick ear does the whole job. */
  careful: async m => { careful = await Careful.make({ wasm: m.wasm, numbers: m.numbers }); return true; },
  listen: m => { ear = careful ? new Both() : new Hearing(); careful?.reset(); port.postMessage({ k: 'listen', on: m.on, sensitivity: m.sensitivity, careful: !!careful }); if (!m.on) tr.hear(ear.lost(frame)); else tr.hear(ear.back(frame)); return true; },
  harmonise: m => harmonise(m.melody, m.options), alternatives: m => alternatives(tr.song.chart, m.bar, m.slot, m.melody), treatments: m => treatments(m.sym, m.midi, tr.song.chart.key), explain: () => decisive(tr.song.score()), because: m => because(tr.song.score(), m.bar, m.who), audit: () => audit(tr.song.score()), modes: () => ({ MODES, NAME }),
  drumBars: async m => { await learned; return tr.drumBars(m); },
  midi: () => toMidi(tr.song.score(), tr.song.events(), { title: tr.song.doc.title }), events: m => ({ events: tr.song.events(m.options), seconds: tr.song.score().len / 1680 * 60 / tr.song.score().bpm, sheet: tr.song.sheet() }),
  /** Practice help: drill = { every, faster, top, key }, gaps = { every, out }. Leave one out to turn it off. */
  practise: m => { tr.drill = m.drill || null; tr.gaps = m.gaps || null; tr.rounds = 0; return true; }, watch: m => { tr.watch = m.on === 'all' ? 'all' : !!m.on; return true; },
  log: m => (tr.leg?.ses.log || []).slice(m.from || 0), stats: () => ({ worst, stall, on: tr.on, frame }),
};
/** Where the sound is now. On a busy computer word of the clock arrives late, so the last word is always a little behind: the promptest one of the past second is nearer the truth. */
let seenAt = []; const clockNow = () => { const t = performance.now(), last = frame + (t - heardAt) * SR / 1000, best = Math.max(...seenAt.filter(([at]) => t - at < 1000).map(x => x[1])); return Math.round(Math.min(last + .15 * SR, Math.max(last, Number.isFinite(best) ? (t + best) * SR / 1000 : 0))); };
const SENT = Symbol('sent'); let busy = Promise.resolve();
/** Work the edit out a few milliseconds at a time, so the notes already under way are never late. */
async function edit(m) {
  const t0 = performance.now(), before = tr.song.doc, was = tr.on ? JSON.stringify(tr.song.sheet()) : null, old = tr.on ? tr.song.twin() : null; tr.song[m.verb](...m.args); tr.frozen = old; const changed = tr.song.doc !== before; if (['mute', 'take', 'undo', 'restore'].includes(m.verb)) { const q = tr.song.silent(); for (const ch of Object.keys(tr.song.sheet().ch)) port.postMessage({ k: 'mute', ch, on: q.includes(ch) }); }
  const why = m.verb === 'setTempo' ? 'tempo' : m.verb, d = tr.song.doc;
  // Another key with the same instruments: the old band writes two bars at a time, so it can go now and make the next bar line. The rest is worked out for the page while it plays.
  if (was && before.key !== d.key && before.style === d.style && !d.soloist && !d.pair && !d.edits.length && !d.tune && !tr.song.players() && JSON.stringify(tr.song.sheet()) === was) { tr.frozen = null; tr.adopt(why); await ready(tr.song); return { ...sketchOf(tr.song), took: performance.now() - t0, changed }; }
  await ready(tr.song); if (was && tr.on && JSON.stringify(tr.song.sheet()) !== was) return { ...sketchOf(tr.song), took: performance.now() - t0, changed, hold: why }; // other instruments: they are fetched first
  tr.frozen = null; if (changed && !['mute', 'take', 'setDesk'].includes(m.verb)) tr.adopt(why); await rest(); return { ...sketchOf(tr.song), took: performance.now() - t0, changed };
}
/** While nobody is listening yet there is time to think of a tune. Once the band plays it thinks between the notes instead (Transport.ponder). */
async function idle() { const song = tr.song; await rest(); while (!tr.on && tr.song === song) { if (tr.dream(8)) { tr.dreamt = null; return; } if (tr.dreamt?.over || !tr.dreamt) return; await rest(); } }
const rest = () => new Promise(done => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(); }; c.port2.postMessage(0); });
async function ready(song) { const g = song.steps(); for (;;) { const t = performance.now(); while (performance.now() - t < 5) if (g.next().done) return; if (tr.on) await rest(); } }
function tell(m) { say({ k: 'tell', m }); if (m.k === 'drill' && m.now) { const song = tr.song; ready(song).then(() => { if (tr.song === song) say({ k: 'tell', m: { k: 'song', song: sketchOf(song) } }); }); } } // the band changed the song by itself, so the page is told what it is now
function hear(m) {
  if (m.k === 'clock') { const was = heardAt; frame = m.frame; heardAt = performance.now(); seenAt.push([heardAt, m.frame * 1000 / SR - heardAt]); if (seenAt.length > 48) seenAt.shift(); if (tr.on && was) stall = Math.max(stall, heardAt - was); const t = heardAt; try { tr.advance(frame); } catch (e) { tr.stop(); say({ k: 'tell', m: { k: 'error', error: e.message } }); } const d = performance.now() - t; if (d > worst) worst = d; news(); }
  else if (m.k === 'sound') { if (careful && ear.careful) { const N = careful.push(m.x), F = ear.careful(N, careful.sounding(), careful.now, m.zero); if (F.length) { tr.hear(F); say({ k: 'heard', facts: F }); } } }
  else if (m.k === 'heard') { const F = ear.take(m.e, m.zero); if (F.length) { tr.hear(F); say({ k: 'heard', facts: F }); } else if (m.e.type === 'frame') say({ k: 'level', rms: m.e.rms }); } else if (m.k === 'cancelled') say({ k: 'tell', m });
}
let told = 0, whose = null; function news() { const L = tr.leg?.ses.log; if (!L) return; if (L !== whose) { whose = L; told = Math.min(told, L.length); if (L.length < told) told = 0; } while (told < L.length) say({ k: 'log', entry: JSON.parse(JSON.stringify(L[told++])) }); if (told > L.length) told = L.length; }
onmessage = async e => { const m = e.data; try { const v = await TODO[m.k](m); if (v !== SENT) say({ k: 'done', id: m.id, value: v }); } catch (err) { say({ k: 'done', id: m.id, error: err.message }); } };
