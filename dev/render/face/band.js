import { cut } from './line/play.js';
import { drumSections } from './rhythm/performance.js';
import { isSong } from './saved-form.js';
// The one door between this page and the app's band. The page asks for a song, a place in it, an edit or a stop, and asks where the music is; nothing else passes.
// The band itself is the app's own, taken whole out of index.html and changed in nothing. A newer band that answers the same few calls can stand behind this door without the page knowing.
// The app's saves are read here and never written: whatever the band tries to store under the app's names is held in memory until the page closes.
import * as sound from './sound.js'; import { keyOf, mod, parse, show } from './kit.js';
export const PARTS = ['iv-store', 'iv-rhythm-hook', 'iv-instruments', 'iv-quality', 'iv-band-engine', 'iv-band', 'fw-amp'];
let B = null, opening = null, state = 'closed', why = '', song = null, how = {}, lastArr = null, plucks = []; const told = new Set(), tell = () => { for (const f of told) f(); };
export const on = f => { told.add(f); return () => told.delete(f); }, status = () => state, reason = () => why, ready = () => !!B, playing = () => !!B && state === 'playing', busy = () => state === 'opening' || state === 'loading';

// ---- Opening ----
let kept = null; function guard() {      // the app's names in this page's storage: read from the disk, written to memory
  if (kept) return; kept = new Map(); const P = Storage.prototype, { getItem, setItem, removeItem } = P, theirs = (s, k) => s === localStorage && /^(interval|iv)\./.test(k);
  P.setItem = function (k, v) { if (theirs(this, k = String(k))) kept.set(k, String(v)); else setItem.call(this, k, v); }; P.removeItem = function (k) { if (theirs(this, k = String(k))) kept.set(k, null); else removeItem.call(this, k); }; P.getItem = function (k) { return theirs(this, k = String(k)) && kept.has(k) ? kept.get(k) : getItem.call(this, k); };
}
async function load() {
  guard(); const files = globalThis.STAGE_FILES?.band, code = files ? await Promise.all(files.map(f => fetch(f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); }))) : await fetch('index.html').then(r => r.text()).then(t => PARTS.map(id => { const m = new RegExp(`<script[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</script>`).exec(t); if (!m) throw new Error(`index.html holds no ${id}`); return m[1]; }));
  for (const c of code) { const s = document.createElement('script'); s.textContent = c; document.head.append(s); s.remove(); if (window.IntervalQuality && !window.IntervalQuality.shared) { window.IntervalQuality.shared = true; window.IntervalQuality.newContext = () => sound.clock(); } }      // one clock: the band plays on the page's own
  if (!window.IntervalBand) throw new Error('the band did not start'); await window.IntervalBand.ensureTracksV2(); return window.IntervalBand;
}
export const open = () => opening ??= (state = 'opening', load().then(b => { B = b; state = 'ready'; B.subscribe(() => { if ((state === 'playing' || state === 'round') && !B.playing && !B.isLoading()) { state = 'ready'; tell(); } }); tell(); return true; }, e => { state = 'closed'; why = e.message; console.info('No band: ' + e.message); tell(); return false; }));

// ---- Songs, in the band's own form ----
const sign = t => t.replace('b', '♭').replace(/[#s]$/, '♯');
export const build = (track, tonic) => B.buildTrackV2Song(track, { keepKey: true, ...(tonic ? { tonic: sign(tonic) } : {}) });
// A loop with the players its style calls for, in the same form as a song, so that everything that can be done to a song can be done to it.
export function loop(l) {
  const [n, d] = l.meter.split('/').map(Number), s = B.loopSong({ tonic: parse(l.tonic), scale: l.scale, tempo: l.tempo, meter: { n, d }, bars: l.bars, title: l.title, style: B.STYLES[l.style] ? l.style : 'pop', beatId: null, players: B.defaultBand(B.STYLES[l.style] ? l.style : 'pop'), ...(l.strum ? { strum: l.strum } : {}), ...(l.part ? { gtrPart: l.part } : {}) }); s.key.tonic = show(parse(l.tonic)); s.sections[0].name = l.name || 'Loop'; for (const [k, on] of Object.entries(l.parts || {})) if (s.band[k]) s.band[k].on = on && s.band[k].on; if (l.neck) s.neck = l.neck; return s;
}
export const styles = () => Object.entries(B?.STYLES || {}).map(([id, s]) => ({ id, name: s.name || s.label || id, group: B.STYLE_GENRE?.[id] || '', meters: s.meters }));
export const players = style => B.defaultBand(style);
// Never trust the row count alone. The shelf renders a key and tempo
// before a song is even selected. Leave refused records in the old library.
export const yours = () => Object.entries(B?.songs || {}).filter(([, song]) => isSong(song)).map(([id, song]) => ({ id, song })).reverse();
export const shelf = () => { try { const v = JSON.parse(localStorage.getItem('interval.trackBrowser.v1')) || {}; return { favs: v.favs || [], recents: (v.recents || []).map(r => r.id) }; } catch { return { favs: [], recents: [] }; } };

// ---- Playing ----  The band plays with whichever players and style were chosen last, so each song first hands it its own, in the order the app does.
function hand(s) { if (s.style && B.STYLES[s.style]) B.applyStyle(s.style); B.setPrefs({ rig: null, room: s.room ?? .35 }); B.usePlayers(s.band); B.useBeat(s.beatId && B.prefs.beats?.[s.beatId] ? s.beatId : null); }
const spec = () => ({ song, tempo: how.tempo || song.tempo, from: how.section || 0, loop: !!how.only, loopSong: !how.only, countIn: !!how.countIn, source: 'stage', ...(how.bar || how.seg ? { jump: { bar: how.bar || 0, half: how.seg || 0 } } : {}) });
// A passage can start inside a chord. The transport plays time from zero,
// but the chart and the beat light follow the bar in the original score.
function passage(song, tempo, win) {
  const arr = score({ ...song, tempo }), { plan } = cut(arr, win);
  const source = new Map(), key = m => [m.si, m.bi, m.seg].join();
  let beat = 0, bar;
  for (const m of arr.marks) {
    const beatsPerBar = m.beatsPerBar ?? arr.beatsPerBar, secPerBeat = m.secPerBeat ?? arr.secPerBeat;
    if (!m.seg) { bar = { beat, t: m.t }; beat += beatsPerBar; }
    source.set(key(m), { ...m, beatsPerBar, secPerBeat, origin: bar });
  }
  const first = source.get(key(plan.marks[0]));
  const from = first.origin.t + (win.a - first.origin.beat) * first.secPerBeat;
  plan.beatsPerBar = first.beatsPerBar;
  plan.marks = plan.marks.map(m => {
    const old = source.get(key(m));
    return { ...old, ...m, barStart: old.origin.t - from };
  });
  return plan;
}

function counted(plan) {
  const { beatsPerBar: beats, secPerBeat: spb } = plan, intro = beats * spb;
  const clicks = Array.from({ length: beats }, (_, i) => ({ t: i * spb, inst: 'click', k: 'tick', accent: !i, v: .9 }));
  const events = plan.events.map(e => ({ ...e, t: e.t + intro, ...(e.t0 == null ? {} : { t0: e.t0 + intro }) }));
  const marks = plan.marks.map(m => ({ ...m, t: m.t + intro, barStart: m.barStart + intro }));
  return { ...plan, countIn: intro, length: plan.length + intro, events: clicks.concat(events), marks };
}

// The scheduler can be a loop ahead of the speakers. Associate each
// immutable plan with the form and speed used to build it.
const played = new WeakMap();
let serial = 0, request = null;
const requested = () => ({id:++serial,form:song,bpm:how.tempo || song.tempo});
export function landing() {
  if (!playing() || !request) return null;
  const p = now(), heard = played.get(p?.arr);
  if (!heard) return null;
  const queued = played.get(B.transport.arr) === request;
  const pending = heard !== request ? { ...request, loop: queued, seconds: queued ? p.arr.length - p.sec : null } : null;
  return { ...heard, pending };
}
async function playPassage(mine) {
  await Promise.allSettled([B.ensureSounds(song.band, 9000), how.countIn && B.ensureSounds({ drums: { on: true, kit: 'click' } }, 6000),
    B.getEngine() === 'v2' && B.ensureBandV2()]);
  if (turn !== mine) return false;
  let current = song, bpm = how.tempo || song.tempo, clip = passage(song, bpm, how.win);
  const plan = cycle => {
    if (current !== song || bpm !== (how.tempo || song.tempo)) {
      current = song; bpm = how.tempo || song.tempo; clip = passage(song, bpm, how.win);
    }
    const result = !cycle && how.countIn ? counted(clip) : clip;
    played.set(result,request);
    return result;
  };
  return await B.transport.play(B.buildSong(song, { tempo: bpm }), { from: 0, loop: true, plan, alive: () => mine === turn }) !== false;
}
let turn = 0;
export async function play(s, h = {}) {
  const mine = ++turn; if (!await open()) return false; if (mine !== turn) return false; if (B.playing) B.stop(); song = s; how = h; request = requested(); hand(s); state = 'loading'; tell(); const bpm = how.tempo; let ok = false; try { ok = how.win ? await playPassage(mine) : await B.playSong(spec()); } catch (e) { why = e.message; console.info('The band could not play: ' + e.message); } if (mine !== turn) return false;
  if (ok && !how.win && B.transport.arr) played.set(B.transport.arr,request);
  state = ok ? 'playing' : 'ready'; tell(); if (ok && (song !== s || how.tempo !== bpm)) edit(song); return ok;      // what was changed while the players were coming in
}
export function stop() { turn++; if (!B) return; if (state !== 'ready') { state = 'ready'; B.stop(); tell(); } }
// A change to the song that is playing. It goes on from the same place, and is heard when its bar comes round.
function update(patch) {
  if (!song || (state !== 'loading' && !playing())) return;
  if (request?.form === song && request.bpm === (how.tempo || song.tempo) && state === 'playing' && how.win) return;
  request = requested();
  if (playing() && !how.win) {
    const before = B.transport.arr;
    if (before && !played.has(before)) played.set(before, { form: song, bpm: Math.round(60/before.secPerBeat) });
    B.updateLoop(patch);
    if (B.transport.arr && B.transport.arr !== before) played.set(B.transport.arr,request);
  }
  return request.id;
}
export function edit(s) {
  song = s;
  if (playing()) hand(s);
  return update({ song:s, tempo:how.tempo || s.tempo });
}
export function tempo(v) { how.tempo = v; return update({ tempo:v }); }
export const volume = v => B?.setVolume(v);
// What the band would play for this song, as it plays it here. For the tests.
export const score = s => { hand(s); return B.mods.arranger.arrange(B.buildSong(s, { tempo: s.tempo }), { ending: false, realtime: true, engine: 'v2' }); };

// Read the score at the sound card before Rhythm stops the song. If the
// band is stopped or looping a single section, arrange the missing parts.
export async function drumScore(s, tempo) {
  const now = song === s && playing() && (B.clock.position()?.arr ?? B.transport.arr);
  const live = now ? drumSections(now) : [];
  if (s.sections.every((_,i)=>live[i])) return live;
  const engine = B.getEngine();
  if (engine === 'v2' && !await B.ensureBandV2().catch(()=>null)) return live;
  hand(s);
  const fresh = drumSections(B.mods.arranger.arrange(B.buildSong(s,{source:'stage',tempo}),
    {ending:false,realtime:true,engine}));
  return s.sections.map((_,i)=>live[i] ?? fresh[i]);
}

// ---- A rhythm by itself ----  A plan written by groove.js, played on the band's own transport: the click, the drums and the guitar keep one clock with everything else. plan(pass) is asked for each time round, so a change is heard when the bar comes back. It waits for the recordings, or the first bar would be played by stand-ins. Only one thing plays at a time.
// Among a song's players the round's guitar is the one you are to copy. It plays whether or not the song has a guitar, a little in front, and on wood: measured against the full band, the clean electric came out 14 dB lower and gone within a beat.
const fronted = g => ({ ...g, on: true, voice: g?.voice === 'nylon' ? 'nylon' : 'acoustic', vol: Math.max(.95, g?.vol || 0) });
export async function round(plan, bpm = 100, song_ = null) { const mine = ++turn; if (!await open()) return false; if (mine !== turn) return false; if (B.playing) B.stop(); state = 'loading'; tell(); try { if (song_) { song_ = { ...song_, band: { ...song_.band, gtr: song_.own ? { ...song_.band?.gtr, on: true, vol: +song_.own } : fronted(song_.band?.gtr) } }; hand(song_); await B.ensureSounds(song_.band, 9000).catch(() => {}); await B.ensureSounds({ drums: { on: true, kit: 'click' } }, 6000).catch(() => {}); if (mine !== turn) return false; await B.transport.play({ ...B.buildSong(song_, { tempo: bpm }), tempo: bpm, clickVol: .5 }, { from: 0, loop: true, plan }); if (mine !== turn) return false; state = 'round'; tell(); return true; } const kit = kit => ({ drums: { on: true, kit } }); await Promise.all([B.ensureSounds({ ...kit(B.prefs.players?.drums?.kit), gtr: { on: true, voice: 'acoustic' } }, 6000), B.ensureSounds(kit('click'), 6000)]).catch(() => {}); if (mine !== turn) return false; await B.playPlan(plan, { tempo: bpm, clickVol: .5 }); } catch (e) { why = e.message; console.info('The rhythm could not play: ' + e.message); state = 'ready'; tell(); return false; } if (mine !== turn) return false; state = 'round'; tell(); return true; }
/** What the band plays under this song at this speed, bar for bar, so that something else can be laid over it. The first guitar's chair is left empty. Where that leaves no one to say what the chords are, the keys come in quietly. */
// A whole song as the band would play it, with its guitar in it whether the song has one or not, and somebody to say the chords when that guitar is left to you.
export function parts(s, bpm) { const f = { ...structuredClone(s), tempo: bpm || s.tempo }, had = !!f.band.gtr?.on, plays = a => a.events.some(e => e.inst === 'gtr' && e.k === 'pluck'), says_ = a => a.events.some(e => ['keys', 'synth', 'gtr2'].includes(e.inst)); f.band.gtr = { ...f.band.gtr, on: true }; let a = score(f); if (!plays(a)) { f.band.gtr = { ...f.band.gtr, part: 'strum' }; for (const x of f.sections) if (x.parts?.gtr != null) x.parts = { ...x.parts, gtr: 'strum' }; a = score(f); } if (!says_(a)) { f.band.keys = { ...f.band.keys, on: true, voice: f.band.keys?.voice || 'piano', vol: .45 }; a = score(f); } return { arr: a, form: f, had: had && plays(a) }; }
export const seat = (e, inst) => place(e, inst);
export function under(s, bpm) { const f = { ...structuredClone(s), tempo: bpm || s.tempo }, says_ = a => a.events.some(e => ['keys', 'synth', 'gtr2'].includes(e.inst)); let a = score(f); if (!says_(a)) { f.band.keys = { ...f.band.keys, on: true, voice: f.band.keys?.voice || 'piano', vol: .45 }; a = score(f); } return { ...a, form: f, events: a.events.filter(e => e.inst !== 'gtr') }; }
/** Where that rhythm is, as heard: how many beats into it, and the plan that is sounding. */
export const turning = () => { const p = state === 'round' ? B.clock.position() : null; return p?.arr?.hits && !p.inCountIn ? { beat: (p.arr.startBeat || 0) + Math.max(0, p.sec) / p.arr.secPerBeat, plan: p.arr } : null; };
// The style pattern and any strum above it. Song Rhythm replaces the
// template drums with the performance, once the players are ready.
const ORDER = 'CBRYZQOHPLTMFXSK';
export function groove(s, si = 0) {
  hand(s); const A = B.mods.arranger, G = window.IntervalGroove, sec = s.sections[si];
  s = A.forSection(s, sec);
  const g = A.grooveFor(s), style = g.style, mute = sec.mute || {}, meter = { ...G.meterOf(s.meter || '4/4'), ...(s.groups?.length ? { groups: s.groups } : {}) }, steps = meter.beats * g.sub, own = sec.beat && s.patterns?.[sec.beat], energy = sec.energy || 3, bars = own ? Math.min(2, sec.bars, own.bars || 1) : 1, lanes = {}; let doc = null;
  if (s.band.drums?.on && !mute.drums) { const at = own ? Array.from({ length: bars }, (_, b) => A.beatBar(own, (sec.origin?.bi ?? 0) + b, steps, false, (s.seed >>> 0 || 1) * 31 + (sec.origin?.si ?? si)).pat) : [Object.fromEntries(Object.entries(A.beatFromStyle(s, energy, s.band.drums.busy || 0).lanes).map(([k, r]) => [k, r.s]))]; for (const [b, pat] of at.entries()) for (const k in pat) (lanes[k] ||= Array(bars).fill('.'.repeat(steps)))[b] = pat[k].padEnd(steps, '.').slice(0, steps); }
  const rows = Object.entries(lanes).map(([k, l]) => [k, l.join('')]).filter(([, l]) => /[^.]/.test(l)).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])); doc = G.fromBeat({ bars, steps, lanes: Object.fromEntries(rows.map(([k, l]) => [k, { s: l }])) }, meter);
  const part = sec.parts?.gtr || s.band.gtr?.part || style.gtr?.part, written = s.band.gtr?.strum || s.strum, level = A.levelFor(energy, s.band.gtr?.busy || 0); if (s.band.gtr?.on && !mute.gtr && (part === 'strum' || part === 'funk') && !own?.hands) { const pat = typeof written === 'string' && /^[DdUumACP=\-.]+$/.test(written) ? written : g.strum?.[level]; if (pat) { let l = pat; while (l.length < steps) l += pat; doc.lanes.unshift({ ...G.fromStrum(l.slice(0, steps), meter).lanes[0], ...(bars > 1 ? { len: String(meter.beats) } : {}) }); } }
  const swing = s.swing ?? style.swing; if (swing > 0 && g.sub === 4) doc.feel = { swing: { unit: style.swingUnit || (s.style === 'funk' ? 16 : 8), amount: swing }, amount: 1 }; doc.tempo = s.tempo; doc.name = sec.name; return doc;
}

// ---- Where the music is ----  Always as heard, not as sent: the sound card's delay is in it.
const now = () => state === 'playing' ? B.clock.position() : null, starts = new WeakMap(), startOf = (arr, m) => { let t = starts.get(arr); if (!t) { t = new Map(); for (const x of arr.marks) if (!t.has(x.bar)) t.set(x.bar, x.t); starts.set(arr, t); } return t.get(m.bar); };
export function where(ahead = 0) {
  const p = now();
  if (!p?.arr) return null;
  const { arr } = p, sec = p.sec + ahead, M = arr.marks;
  if (p.inCountIn && ahead === 0 || !M.length) {
    const entry = M.find(m => Math.abs(m.t - B.transport.offsetSec) < 1e-6);
    const beats = entry?.beatsPerBar ?? arr.beatsPerBar, spb = entry?.secPerBeat ?? arr.secPerBeat;
    return { counting: true, beat: Math.floor(Math.max(0, p.countInElapsed ?? p.sec) / spb) % beats, beats };
  }
  let i = -1;
  if (sec >= arr.length) i = 0;
  else for (let j = 0; j < M.length && M[j].t <= sec + 1e-4; j++) i = j;
  if (p.inCountIn && (p.mark == null || i < 0)) return { counting: true, beat: 0, beats: arr.beatsPerBar };
  const m = M[Math.max(0, i)], into = m.barStart != null ? (sec >= arr.length ? m.t : sec) - m.barStart : sec >= arr.length ? 0 : sec - startOf(arr, m);
  const beats = m.beatsPerBar ?? arr.beatsPerBar, spb = m.secPerBeat ?? arr.secPerBeat;
  return { counting: false, section: m.si, bar: m.bi, seg: m.seg, name: m.name,
    beat: Math.max(0, Math.min(beats - 1, Math.floor(into / spb))), beats };
}
// The band's own ruler, for anything that must land on its beat: how many beats have been sent since it began, on the sound card's clock, however often the song has come round.
export function grid() { const T = B?.transport, c = sound.context(), a = T?.arr; if (state !== 'playing' || !a || !c || !B.playing) return null; const total = Math.round(a.length / a.secPerBeat); return { now: c.currentTime, beat: T.cycle * total + (c.currentTime - T.startFrame / T.sr) / a.secPerBeat, spb: a.secPerBeat, total, count: T.cycle === 0 && T.countIn?.length ? T.offsetSec / a.secPerBeat : 0 }; }
// The song as a sound file and as notes for other programs, through the app's own export.
export const save = (s, kind, bpm) => { hand(s); const spec = { song: s, tempo: bpm || s.tempo, source: 'stage' }; return kind === 'midi' ? B.exportMidi(s, spec) : B.exportWav(s, spec); };
// The chord after this one, and how many seconds until it is heard.
export function next() { const p = now(); if (!p?.arr?.marks.length || p.inCountIn) return null; const M = p.arr.marks, m = M.find(x => x.t > p.sec + 1e-4), w = m ?? M[0]; return { section: w.si, bar: w.bi, seg: w.seg, in: m ? m.t - p.sec : Math.max(0, p.arr.length - p.sec) }; }
// The beats between now and so many seconds from now, on the sound card's clock, for a click that keeps the band's time.
export function beats(within) {
  const p = state === 'round' ? B.clock.position() : now(), T = B?.transport, c = sound.context();
  if (!p?.arr || p.inCountIn || p.arr !== T.arr || !c) return null;
  const zero = T.startFrame / T.sr, out = [], { secPerBeat: s, barSec, length, marks } = p.arr;
  if (marks?.[0]?.secPerBeat) {
    for (const m of marks) {
      if (m.t + zero >= c.currentTime + within) break;
      if (m.seg && m !== marks[0] || m.t + zero + m.secPerBeat * m.beatsPerBar < c.currentTime) continue;
      for (let i = 0; i < m.beatsPerBar; i++) {
        const t = zero + (m.barStart ?? m.t) + i * m.secPerBeat;
        if (t >= zero + length - 1e-6) break;
        if (t >= c.currentTime - 1e-6 && t < c.currentTime + within) out.push({ t, first: !i });
      }
    }
  } else {
    for (let k = Math.ceil((c.currentTime - zero) / s - 1e-6); zero + k * s < c.currentTime + within && k * s < length - 1e-3; k++)
      if (k >= 0) out.push({ t: zero + k * s, first: Math.abs(k * s / barSec - Math.round(k * s / barSec)) < 1e-3 });
  }
  return out;
}

// ---- What the band's guitarist is playing ----  Only this lights the neck: a note glows because it was struck, and as long as it rings.
// The guitarist reports a string and a pitch. A pitch that string cannot reach on this neck, as when a low riff is read on a guitar in standard tuning, goes to the nearest string that can.
const RING = 1.15, CHOKED = .13;
function place(e, inst) { const at = s => s >= 0 && s < inst.n && e.n - inst.midi[s] >= Math.max(inst.capo || 0, inst.starts?.[s] || 0) && e.n - inst.midi[s] <= inst.frets ? { s, f: e.n - inst.midi[s] } : null, want = e.s + inst.n - 6; let b = at(want); for (let d = 1; !b && d < inst.n; d++) b = at(want - d) ?? at(want + d); return b; }
function struck(arr, inst) {
  if (arr === lastArr?.arr && inst.midi.join() === lastArr.tuned) return plucks; lastArr = { arr, tuned: inst.midi.join() }; plucks = Array.from({ length: inst.n }, () => []); if (!/guitar/.test(inst.family || inst.id)) return plucks;
  for (const e of arr.events) if (e.inst === 'gtr' && e.s != null) { if (e.k === 'pluck') { const p = place(e, inst); if (p) plucks[p.s].push({ t: e.t, f: p.f, v: e.v ?? .7, tau: (e.mute || 0) > .28 ? CHOKED : RING }); } else if (e.k === 'damp') { const l = plucks[e.s + inst.n - 6]; if (l?.length) l.push({ t: e.t, off: true }); } } for (const l of plucks) l.sort((a, b) => a.t - b.t); return plucks;
}
export function strings(inst) {
  const p = now(); if (!p?.arr || p.inCountIn) return []; const out = []; struck(p.arr, inst).forEach((l, s) => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].t <= p.sec) a = m + 1; else b = m; } let x = l[a - 1]; if (!x) return; let cut = null; if (x.off) { cut = x.t; let j = a - 2; while (j >= 0 && l[j].off) cut = l[j--].t; x = l[j]; if (!x) return; } const t = p.sec - x.t, v = Math.min(1, x.v * 1.15) * Math.exp(-t / x.tau) * (cut == null ? 1 : Math.exp(-(p.sec - cut) / .04)); if (v > .004) out.push({ id: x, s, f: x.f, a: v, t, at: x.t, bend: 0 }); }); return out;
}
export function levels(into, inst) { let n = 0; for (const x of strings(inst)) { const k = keyOf(x.s, x.f), v = sound.light(x.a, x.t); if (v > (into[k] || 0)) into[k] = v; n++; } return n; }
// One drum, now or at a moment on the sound card's clock. False when there is no kit to hit.
export const tap = (name, at, v) => { if (!B || state === 'opening') return false; try { return B.drumAt(name, at, v) !== false; } catch { return false; } };
export const raw = () => B;
