// The new band behind the same door. It answers every call band.js answers, so the page never has to know which band is playing.
// It takes two kinds of song: a track made from a scale (over.js), which is already in its own words, and a song in the app's form, whose chords, key, tempo and players are carried across.
// On the PC it plays through the sample library, if the program that serves this page can reach it. Anywhere else it uses the app's own recordings.
import { wear } from '../../src/ensemble/choices.mjs';
import * as sound from './sound.js'; import * as over from './over.js'; import { keyOf } from './kit.js'; import { Band, phone } from '../../src/ensemble/live/client.mjs';
const SR = 48000, T = 1680, told = new Set(), moves = new Set(), tell = () => { for (const f of told) f(); }; let B = null, opening = null, state = 'closed', why = '', doc = null, how = {}, loaded = '', rounds = null, struck = [], loud = 1, turn = 0, pending = null, face = null, news = null;
export const on = f => { told.add(f); return () => told.delete(f); }, status = () => state, reason = () => why, ready = () => !!B, playing = () => !!B && state === 'playing', busy = () => called && (state === 'opening' || state === 'loading'), studio = () => !!B?.studio;
/** Told when the band moves on by itself: a new key, a new speed. */
export const onMove = f => { moves.add(f); return () => moves.delete(f); };

async function start() {
  const ctx = sound.clock(); if (ctx.sampleRate !== SR) console.info(`The sound card runs at ${ctx.sampleRate} Hz; the new band is written for ${SR}.`); const able = globalThis.STAGE_HOSTED ? null : await fetch('dev/ensemble/live/able').then(r => r.ok ? r.json() : null).catch(() => null); let b;
  if (able?.able) { const { StudioBand } = await import('../../ensemble/practice/studio-band.mjs'); b = new StudioBand({ ctx }); b.studio = true; } else b = new Band({ ctx, small: phone() || !!globalThis.STAGE_HOSTED, ...(globalThis.STAGE_FILES?.packs === undefined ? {} : { packs: globalThis.STAGE_FILES.packs }) });
  await b.start(); await b.ask('watch', { on: true }); b.addEventListener('tell', e => hear(e.detail)); b.addEventListener('problem', e => { news = e.detail; console.info('The band: ' + e.detail); }); b.addEventListener('state', () => { if (!b.playing && state === 'playing') { state = 'ready'; tell(); } }); b.addEventListener('song', e => { face = e.detail; }); return b;
}
export function open() { if (opening) return opening; state = 'opening'; opening = start().then(b => { B = b; why = ''; state = 'ready'; tell(); return true; }, e => { opening = null; state = 'closed'; why = e.message; console.info('No new band: ' + e.message); tell(); return false; }); tell(); return opening; }
export const expect = () => { if (!called) { called = true; tell(); } };
let called = false; // somebody pressed Play. The band also comes in by itself, and says nothing about it
// News can be late: the band may have moved on once more before it heard Stop. The page then stays where it is, and the band is told the song again before it next plays.
function hear(m) {
  if (state !== 'playing' && (m.k === 'struck' || m.k === 'drill')) { if (m.now) loaded = ''; return; } if (m.k === 'struck') { for (const n of m.notes) struck.push(n); if (struck.length > 900) struck = struck.slice(-500); } else if (m.k === 'song') face = m.song; else if (m.k === 'drill') { if (m.now) pending = m.doc; coming = m.now ? null : m; } else if (m.k === 'segment') { if (pending && state === 'playing') land(); } else if (m.k === 'changed') waiting = false; else if (m.k === 'error') news = m.error;
}
let coming = null; // the change was worked out in the last bar and lands where the chords start again, so the page turns then and not before
 function land() { const d = pending; pending = null; loaded = key(d); how.tempo = d.bpm; if (doc?.page) doc = over.landed(d, doc); if (want) want = { ...want, ...over.moved(d) }; for (const f of moves) f(d); }

// ---- Songs ----
const bare = d => { const { page, ...rest } = d; void page; return rest; }, key = d => JSON.stringify(Object.keys(d).sort().filter(k => !LEAVE.includes(k)).map(k => [k, d[k]]));
/** Whatever the page hands over, in this band's own words. */
export const docOf = form => form.page ? form : over.fromApp(form), forms = () => ({ doc, face });
const dressed = (form, bpm = how.tempo) => { const d = bare(docOf(form)); return !form.page && bpm && bpm !== d.bpm ? { ...d, bpm, pace: d.pace || d.bpm } : d; };
export const build = () => { throw new Error('the page builds these itself'); }, yours = () => [], shelf = () => ({ favs: [], recents: [] });

// ---- Playing ----
// What the page wants and what the band has. A change is heard at the next bar line, or when its instruments have come in. Pressed quickly one after another, only the last one is asked for.
const LEAVE = ['page', 'title', 'v', 'level', 'pace'], parts = k => Object.fromEntries(JSON.parse(k || '[]')); let want = null, running = false, gen = 0, waiting = false;
async function run() {
  if (running) return; running = true; const g = gen; try { while (g === gen && state === 'playing' && want && key(want) !== loaded) {
    const d = want, was = parts(loaded), diff = Object.keys(d).filter(k => !LEAVE.includes(k) && JSON.stringify(d[k]) !== JSON.stringify(was[k])), go = (verb, ...a) => g === gen ? B.edit(verb, ...a) : null; waiting = diff.some(k => k !== 'quiet' && k !== 'fader');
    // Who plays and how loud is heard at once, and is asked for in its own words, so that nothing else is worked out again.
    if (diff.includes('quiet')) for (const w of new Set([...Object.keys(d.quiet), ...Object.keys(was.quiet || {})])) if (!!d.quiet[w] !== !!was.quiet?.[w]) await go('mute', w, !!d.quiet[w]); if (diff.includes('fader')) for (const w of new Set([...Object.keys(d.fader || {}), ...Object.keys(was.fader || {})])) if ((d.fader?.[w] || 0) !== (was.fader?.[w] || 0)) await go('setFader', w, d.fader?.[w] || 0);
    const rest = diff.filter(k => !['quiet', 'fader', 'bpm'].includes(k)); if (rest.length) await go('set', Object.fromEntries([...rest, ...(diff.includes('bpm') ? ['bpm', 'pace'] : [])].map(k => [k, d[k] ?? null]))); else if (diff.includes('bpm')) await go('setTempo', d.bpm); if (g !== gen) return; loaded = key(d); if (rounds && doc.page && diff.includes('bpm')) B.ask('practise', over.orders(rounds, d.bpm)).catch(() => {});
  } } catch (e) { if (g === gen) { loaded = ''; want = null; waiting = false; news = e.message; console.info('The band did not take that: ' + e.message); tell(); } } finally { if (g === gen) running = false; }
}
export async function play(form, h = {}) {
  const mine = ++turn; called = true; tell(); if (!await open() || mine !== turn) return false; gen++; running = waiting = false; if (B.playing) await B.stop(); how = h; state = 'loading'; tell(); struck = []; news = null; pending = coming = null; let ok = false;
  try { doc = form; let d = want = dressed(form); for (let i = 0; i < 4 && key(d) !== loaded; i++) { loaded = ''; await load(d); if (mine !== turn) return false; loaded = key(d); d = want; } await B.ask('practise', rounds && form.page ? over.orders(rounds, d.bpm) : { drill: null, gaps: null }); B.out.gain.value = loud; const map = over.barsOf(form), at = map.at(h.section || 0, h.bar || 0); if (mine !== turn) return false; await B.play({ bar: h.performanceBar, chart: at, seg: h.seg, win: h.win, range: null, only: h.only ? map.part(h.section || 0) : null, countIn: !!h.countIn }); ok = true; } catch (e) { why = e.message; console.info('The band could not play: ' + e.message); }
  if (mine !== turn) { if (ok && state !== 'loading') B.stop(); return false; } state = ok ? 'playing' : 'ready'; tell(); if (ok) run(); return ok;
}
let loading = Promise.resolve(); const load = d => { const p = loading.catch(() => {}).then(() => B.load(d)); loading = p; return p; };
/** Bring in the players for a track that is open, so that Play answers at once. */
/** Rhythm reads drum strikes in chart order, without changing playback. */
export async function drumScore(form, tempo) {
  if (!await open()) return null;
  const d = dressed(form, tempo), live = key(d) === loaded;
  const p = live && spot();
  const i = p ? barAt(p.s, Math.max(p.t, p.s.start)) : 0;
  const at = p ? Math.max(0, i - p.s.bars[i].ci) : 0;
  const rows = await B.ask('drumBars', { doc: live ? null : wear(d), at });
  const result = [], map = over.barsOf(form);
  rows.forEach((hits, k) => {
    const { section, bar } = map.of(k);
    (result[section] ??= [])[bar] = hits;
  });
  return result;
}
export async function warm(form) { if (!await open() || state !== 'ready') return; const d = dressed(form), k = key(d); if (k === loaded) return; loaded = ''; try { await load(d); if (state === 'ready') loaded = k; } catch { /* Play will say what is wrong */ } }
export function stop() { turn++; gen++; if (running) loaded = ''; running = waiting = called = false; if (!B) return tell(); coming = null; if (pending) { pending = null; loaded = ''; } if (state !== 'ready') { state = 'ready'; B.stop().catch(() => {}); struck = []; tell(); } }
export function edit(form) { doc = form; want = dressed(form); run(); }
export function tempo(v) { how.tempo = v; if (!doc) return; if (doc.page) doc = over.tempo(doc, v); if (state === 'playing' || state === 'loading') { want = dressed(doc); run(); } }
export const volume = v => { loud = v; if (B?.out) B.out.gain.setTargetAtTime(v, B.ctx.currentTime, .02); };
/** What happens each time round. */
export function round(r) { rounds = r; coming = null; if (B && doc?.page) B.ask('practise', r ? over.orders(r, doc.bpm) : { drill: null, gaps: null }).catch(() => {}); }
const send = (data, type, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
/** The track as notes, or as a finished recording. The recording is made by the program on the PC that has the full amps, so a page without it says so. */
export async function save(form, kind, bpm) {
  if (globalThis.STAGE_HOSTED) throw new Error('This copy lives on a web page that isn’t allowed to save files. The one on your PC is.'); if (!await open()) throw new Error('The band is not here.'); if (bpm) how = { ...how, tempo: bpm }; const d = dressed(form), name = (form.page ? over.name(form) : form.title || 'song').toLowerCase().replace(/♭/g, ' flat').replace(/♯/g, ' sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (key(d) !== loaded) { if (state === 'playing') throw new Error('Wait for the change to come in, or press Stop.'); await load(d); loaded = key(d); }
  if (kind === 'midi') return send(await (B.studio ? B.midi() : B.ask('midi')), 'audio/midi', name + '.mid');
  const j = JSON.parse(await B.save()); Object.assign(j.saved, { loop: false, ending: true }); const r = await fetch(`/dev/ensemble/render?what=track&sounds=${B.studio ? 'studio' : 'app'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(j) }).catch(() => null); if (!r || r.status === 404 || r.status === 405) throw new Error('Sound files are made on the PC, where the page has its own program beside it.'); if (!r.ok) throw new Error(await r.text()); send(await r.arrayBuffer(), 'audio/wav', name + '.wav');
}
/** What went wrong last, said once. */
export const trouble = () => { const t = news; news = null; return t; };
export const score = () => null, raw = () => B, players = () => face?.players || null;

// ---- Where the music is ----  As heard: the client keeps the distance between the sound card's clock and the band's own count.
const seat = (s, t) => (s.zero + (t / T * 60 / s.bpm + s.lead) * SR + B.off) / SR;
function spot(ahead = 0) {
  if (!playing() || !B.segs?.length || B.off == null) return null; const f = (sound.heard() + ahead) * SR - B.off, S = B.segs; let s = S[0]; for (const x of S) if (f >= x.zero + (x.start / T * 60 / x.bpm + x.lead) * SR - 1) s = x; let t = ((f - s.zero) / SR - s.lead) * s.bpm / 60 * T;
  if (how.win && t >= s.end) t = how.win.a * T + (t - s.end) % ((how.win.z - how.win.a) * T);
  return { s, t };
}
const barAt = (s, t) => { let a = 0, z = s.bars.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (s.bars[k].at <= t + 1e-6) a = k; else z = k - 1; } return a; }, slotAt = (b, into) => { let i = 0; b.chords.forEach((c, k) => { if (into >= c.t - 1e-6) i = k; }); return i; }, place = (b, i) => { const p = over.barsOf(doc).of(b.ci); return { section: p.section, bar: p.bar, seg: i }; };
export function where(ahead = 0) {
  const p = spot(ahead); if (!p) return null; const { s, t } = p, first = s.bars[barAt(s, s.start)]; if (t < s.start - 1e-6) { const n = first.beats, to = (s.start - t) / T; return { counting: true, beat: Math.max(0, Math.min(n - 1, n - Math.ceil(to))), beats: n }; } const b = s.bars[barAt(s, t)], into = t - b.at; if (!b) return null; return { counting: false, ...place(b, slotAt(b, into)), name: b.chords[slotAt(b, into)].sym, beat: Math.max(0, Math.min(b.beats - 1, Math.floor(into / b.len * b.beats))), beats: b.beats };
}
export function next() { const p = spot(); if (!p || p.t < p.s.start) return null; const { s, t } = p, k = barAt(s, t); for (let i = k; i < s.bars.length; i++) { const b = s.bars[i], j = b.chords.findIndex(c => b.at + c.t > t + 1e-4 && b.at + c.t < s.end); if (j >= 0) return { ...place(b, j), in: (b.at + b.chords[j].t - t) / T * 60 / s.bpm }; } const n = B.segs.find(x => x.zero > s.zero) || s, start = how.win ? how.win.a * T : n.start, b = n.bars[barAt(n, start)]; return { ...place(b, how.win ? slotAt(b, start - b.at) : 0), in: Math.max(0, (s.end - t) / T * 60 / s.bpm) }; }
export function beats(within) { const p = spot(), c = sound.context(); if (!p || !c || p.t < p.s.start) return null; const out = [], now = c.currentTime; for (const s of B.segs) for (let i = barAt(s, Math.max(s.start, p.s === s ? p.t - T * 2 : s.start)); i < s.bars.length; i++) { const b = s.bars[i]; if (seat(s, b.at) > now + within) break; if (b.at >= s.end) break; for (let k = 0; k < b.beats; k++) { const at = b.at + b.len * k / b.beats; if (at < s.start - 1 || at >= s.end) continue; const t = seat(s, at); if (t >= now && t < now + within) out.push({ t, first: !k }); } } return out; }
/** Which part of the arrangement this is, whose turn it is, and what is about to change. */
export function moment() { const p = spot(); if (!p || p.t < p.s.start) return null; const { s, t } = p, b = s.bars[barAt(s, t)], part = face?.sections?.[b.s]?.label || s.sections?.[b.s]?.label || '', them = s.solo?.some(([a, z]) => t >= a - T && t < z - T / 2), g = rounds?.gaps && doc?.page ? rounds.gaps.split(',').map(Number) : null, i = barAt(s, t); return { part, turn: s.solo ? them ? 'them' : 'you' : null, alone: !!g && i % g[0] >= g[0] - g[1], coming, waiting }; }

// ---- What lights the neck ----  With a soloist it is their notes, so that you can see what you are answering. Without one it is the guitarist's.
const RING = 1.15, CHOKED = .13;
function reach(n, inst) { const at = s => s >= 0 && s < inst.n && n.m - inst.midi[s] >= Math.max(inst.capo || 0, inst.starts?.[s] || 0) && n.m - inst.midi[s] <= inst.frets ? { s, f: n.m - inst.midi[s] } : null, want = n.s + inst.n - 6; let b = at(want); for (let d = 1; !b && d < inst.n; d++) b = at(want - d) ?? at(want + d); return b; }
export function strings(inst) {
  if (!playing() || B.off == null || !/guitar/.test(inst.family || inst.id)) return []; const now = sound.heard() * SR - B.off, who = doc && docOf(doc).soloist ? 'lead' : 'gtr', by = new Map(); for (const n of struck) { if (n.ch !== who || n.k !== 'on' || n.f > now) continue; const p = reach(n, inst); if (!p) continue; const was = by.get(p.s); if (!was || was.n.f <= n.f) by.set(p.s, { n, f: p.f }); }
  const out = []; for (const [s, { n, f }] of by) { const t = (now - n.f) / SR, len = n.d / SR, tau = n.art === 'dead' || n.art === 'palm' ? CHOKED : RING, a = Math.min(1, (n.v ?? .7) * 1.15) * Math.exp(-t / tau) * (t > len ? Math.exp(-(t - len) / .05) : 1); if (a > .004) out.push({ id: n, s, f, a, t, at: n.f / SR, bend: 0 }); } return out;
}
export function levels(into, inst) { let n = 0; for (const x of strings(inst)) { const k = keyOf(x.s, x.f), v = sound.light(x.a, x.t); if (v > (into[k] || 0)) into[k] = v; n++; } return n; }
