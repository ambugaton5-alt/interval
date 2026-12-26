// The app's own recordings, one per string and fret, and how loud each note is from moment to moment. That loudness is what lights the pieces.
let ctx, out, wet, bus, last, inst, set, opening; const sets = new Map(), voices = [], HOP = 200; let era = 0;      // goes up each time everything is silenced, so that a note still loading does not start afterwards
// A busy PC now and then drops a file halfway. It is asked for again, and what failed is never kept.
const get = async (u, as, n = 4) => { for (let i = 1; ; i++) try { const r = await fetch(u); if (!r.ok) throw Object.assign(new Error(r.status + ' ' + u), { final: true }); return await r[as](); } catch (e) { if (e.final || i === n) throw e; await new Promise(r => setTimeout(r, 250 * i)); } }, keep = (map, k, p) => { map.set(k, p); p.catch(() => { if (map.get(k) === p) map.delete(k); }); return p; };
// Which recording each instrument plays, how it is shaped, and its level. Banjo has no recording: it borrows the steel strings, brighter and shorter.
const EQ = { steel: [['highpass', 82, .7, 0], ['peaking', 290, .9, -1.6], ['highshelf', 5500, .7, 1.2]], uke: [['highpass', 150, .7, 0], ['peaking', 215, 1.1, 1.6], ['peaking', 920, .9, -1], ['highshelf', 5100, .7, 1.4]], baritone: [['highpass', 110, .7, 0], ['peaking', 165, 1.1, 1.4], ['peaking', 620, .9, -1.8], ['highshelf', 4300, .7, 1.2]], bass: [['highpass', 34, .7, 0], ['peaking', 850, .9, 2.4], ['lowpass', 5200, .7, 0]], banjo: [['highpass', 210, .7, 0], ['peaking', 1150, .8, 5], ['peaking', 3200, .9, 4], ['lowpass', 9000, .7, 0]] };
const KIND = { guitar: ['acoustic-hd', 'steel', 1], bass: ['bass-hd', 'bass', 1.7], ukulele: ['uke', 'uke', 3.6], baritone: ['nylon-hd', 'baritone', 2.3], banjo: ['acoustic-hd', 'banjo', 1.1, .42] };
const kindOf = i => /bass/.test(i.family || i.id) ? 'bass' : /banjo/.test(i.family || i.id) ? 'banjo' : /uku/.test(i.family || i.id) ? (Math.min(...i.midi) < 54 ? 'baritone' : 'ukulele') : 'guitar';
export const context = () => ctx, tap = () => { const d = ctx.createMediaStreamDestination(); last.connect(d); return d.stream; };      // for recording a clip

// One clock for the page. The band plays on it too (band.js), so whichever of them is first makes it.
export const clock = () => ctx ??= new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 });      // both bands' recordings are kept at 48 kHz, so nothing is converted twice
export function open(muted) {
  if (out) return Promise.all([opening, ctx.state === 'suspended' ? ctx.resume() : 0]);
  clock(); out = ctx.createGain(); out.gain.value = level; const c = ctx.createDynamicsCompressor(), l = ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 2.5; c.attack.value = .012; l.threshold.value = -2; l.ratio.value = 20; l.attack.value = .001; l.release.value = .08; last = ctx.createGain(); last.gain.value = .75; out.connect(c).connect(l).connect(last); if (!muted) last.connect(ctx.destination);      // the browser's limiter adds gain of its own: a full strum left it at 1.2, and everything over 1 is distortion
  opening = get('rooms/room.wav', 'arrayBuffer').then(b => ctx.decodeAudioData(b)).then(b => { const v = ctx.createConvolver(); v.buffer = b; wet = ctx.createGain(); wet.gain.value = .20; wet.connect(v).connect(out); if (bus) bus.connect(wet); }).catch(() => {}); if (inst) use(inst); return opening;
}
export const desk = () => out;      // the page's own volume and Mute, for a player that brings its own notes
let level = .8;      // kept from the start: the band may make the clock before this page has made a sound
export const volume = v => { level = v; if (out) out.gain.setTargetAtTime(v, ctx.currentTime, .012); };
const setOf = file => { if (!sets.has(file)) { let m = null; const st = { file, meta: () => m ??= get(`inst/${file}.json`, 'json').catch(e => { m = null; throw e; }), parts: new Map(), notes: new Map() }; sets.set(file, st); st.meta().catch(() => {}); } return sets.get(file); };
// Tell it which instrument is on the neck. Every note on it is then loaded in the background, so any place answers at once.
export function use(i) {
  inst = i; const [file, eq, level, decay] = KIND[kindOf(i)]; if (ctx) silence(); set = { ...setOf(file), store: setOf(file), level, decay }; if (out) route(eq); const mine = set;
  clearTimeout(use.t); use.t = setTimeout(async () => { const all = []; if (!await mine.store.meta().catch(() => null)) return; for (let s = 0; s < i.n; s++) for (let f = 0; f <= i.frets; f++) { if (set !== mine) return; try { all.push([(await zone(mine.store, s, i.midi[s] + f)).part, f, s]); } catch {} } all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);      // file by file, so each recording is unpacked once
    for (const [, f, s] of all) { if (set !== mine) return; await note(s, i.midi[s] + f).catch(() => {}); } }, ctx ? 300 : 1200);      // before the first press too, once the picture has had its turn
}
function route(eq) {
  if (bus) bus.disconnect(); bus = ctx.createGain(); let n = bus; const first = bus; for (const [type, f, q, g] of EQ[eq]) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; n.connect(b); n = b; } n.connect(out); if (wet) n.connect(wet); bus = { input: first, connect: d => n.connect(d), disconnect: () => { try { n.disconnect(); } catch {} } };
}
async function part(st, i) {
  const m = await st.meta(); if (!st.parts.has(i)) { keep(st.parts, i, get('inst/' + m.parts[i].file, 'arrayBuffer').then(b => new OfflineAudioContext(1, 1, m.sr).decodeAudioData(b))); if (st.parts.size > 3) st.parts.delete(st.parts.keys().next().value); } return st.parts.get(i);
}
// Guitar strings are matched from the thinnest down, extra low strings sharing the lowest recording. Elsewhere it is the recorded string nearest in pitch, so a ukulele's high G is played on a thin string. Then the nearest recorded fret on it, struck neither softly nor hard.
async function zone(st, s, midi) {
  const { zones } = await st.meta(), layer = zones.filter(z => z.vlo <= .7 && z.vhi > .7), open = inst.midi[s] + (inst.starts?.[s] || 0); let pool = layer;
  if (layer[0].str != null) { const base = {}; for (const z of layer) base[z.str] = Math.min(base[z.str] ?? 999, z.root); const want = kindOf(inst) === 'guitar' ? Math.max(0, s - (inst.n - 6)) : -1, order = Object.keys(base).sort((a, b) => (+b === want) - (+a === want) || Math.abs(base[a] - open) - Math.abs(base[b] - open)), fits = order.find(k => layer.some(z => z.str === +k && Math.abs(z.root - midi) < 3)) ?? order[0]; pool = layer.filter(z => z.str === +fits); }
  const d = Math.min(...pool.map(z => Math.abs(z.root - midi))); return pool.filter(z => Math.abs(z.root - midi) === d)[0];
}
function note(s, midi) {
  const st = set.store, id = s + ':' + midi + ':' + (inst.midi[s] + (inst.starts?.[s] || 0)); if (!st.notes.has(id)) keep(st.notes, id, (async () => {
    const z = await zone(st, s, midi), zid = z.part + '@' + z.start; if (!st.notes.has(zid)) keep(st.notes, zid, part(st, z.part).then(async src => { const { sr: base } = await st.meta(), k = src.sampleRate / base, from = Math.round(z.start * k), len = Math.min(Math.round(z.len * k), src.length - from), buf = new AudioBuffer({ length: len, sampleRate: src.sampleRate, numberOfChannels: 1 }); buf.copyToChannel(src.getChannelData(0).subarray(from, from + len), 0); return { buf, env: null }; }));
    return { cut: await st.notes.get(zid), rate: 2 ** ((midi - z.root) / 12 + (z.tune || 0) / 1200), gain: Math.min(4, (.7 / (z.v || .7)) ** 1.35) };
  })()); return st.notes.get(id);
}
function shape(c) {      // loudness 200 times a second, 1 at its loudest
  const d = c.buf.getChannelData(0), hop = Math.round(c.buf.sampleRate / HOP), n = Math.floor(d.length / hop), e = new Float32Array(n); let peak = 1e-6, prev = 0; for (let i = 0; i < n; i++) { let q = 0; for (let j = i * hop; j < (i + 1) * hop; j++) q += d[j] * d[j]; e[i] = Math.sqrt((q + prev) / (2 * hop)); prev = q; peak = Math.max(peak, e[i]); } for (let i = 0; i < n; i++) e[i] /= peak; return e;
}
export const ready = places => Promise.all(places.map(p => note(p.s, p.midi ?? inst.midi[p.s] + p.f)));
// One string sounds one note at a time, as on the instrument.
export async function play(key, s, f, midi, when = 0, vel = .8, seconds = 0) {
  const mine = era, n = await note(s, midi); if (mine !== era) throw new Error('silenced'); const t = Math.max(ctx.currentTime + .004, when), g = ctx.createGain(), b = ctx.createBufferSource(), c = n.cut; c.env ??= shape(c); b.buffer = c.buf; b.playbackRate.value = n.rate; g.gain.value = 0; g.gain.setValueAtTime(vel * n.gain * set.level, t); if (set.decay) g.gain.setTargetAtTime(0, t + .03, set.decay); let from = b;
  if (vel < .72) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = .5; l.frequency.value = Math.min(19000, 900 * 2 ** ((vel * .6 + .4) * 4.6) + 35 * midi); b.connect(l); from = l; } from.connect(g).connect(bus.input);
  for (const v of voices) if (v.s === s && v.end > t) stop(v, t); b.start(t); const v = { key, s, f, midi, t, g, b, vel, env: c.env, base: n.rate, rate: n.rate, at: t, pos: 0, decay: set.decay || 0, end: t + c.buf.duration / n.rate }; voices.push(v); b.onended = () => { v.end = Math.min(v.end, ctx.currentTime); }; if (seconds) stop(v, t + seconds); return v;
}
export function stop(v, at = ctx.currentTime) { if (v.cut && v.cut <= at) return; if (v.t > at) { try { v.b.stop(); } catch {} v.cut = at; v.end = 0; return; } v.g.gain.cancelScheduledValues(at); v.g.gain.setTargetAtTime(0, at, .03); try { v.b.stop(at + .24); } catch {} v.end = Math.min(v.end, at + .24); v.cut = at; }
// A hand laid on some strings: what rings there stops, in a moment if that is asked for.
export function hush(strings, wait = 0) { if (!ctx) return; const at = ctx.currentTime + wait; for (const v of voices) if (strings.includes(v.s) && v.t <= at && v.end > at) stop(v, at); }
// Notes that were asked for and have not sounded yet.
export function drop(strings) { if (!ctx) return; const at = ctx.currentTime; for (const v of voices) if (strings.includes(v.s) && v.t > at + .002) stop(v, at); }
export function silence(at = ctx?.currentTime) { era++; for (const v of voices) if (v.end > at) { if (v.t > at) { try { v.b.stop(); } catch {} v.end = 0; } else stop(v, at); } }
// Push a sounding string sharp, or slide it: the same note goes on, and move() hands its light to the next place.
export function bend(v, semitones, glide = .012) { const t = ctx.currentTime, r = v.base * 2 ** (semitones / 12); v.pos += Math.max(0, t - v.at) * v.rate; v.at = Math.max(t, v.t); v.rate = r; v.b.playbackRate.setTargetAtTime(r, t, glide); if (v.end > t) { const end = t + Math.max(.05, v.b.buffer.duration - v.pos) / r + .1; v.end = v.cut ? Math.min(v.end, end) : end; } }      // slid down, a recording runs slower and so lasts longer
export function move(v, key) { if (v.key === key) return; v.old = v.key; v.key = key; v.turned = ctx.currentTime; }
// How much light a note gives. a: how loud it is now, 1 at the loudest moment of a hard pluck. t: seconds since the pluck.
// First, is it sounding at all: a steady base for as long as it can be heard, which goes in the last 16 dB. Then how loud: the rest follows loudness. The pluck itself flares for a moment.
const BASE = .34, EXP = .60, FLARE = .50, FADE = .13, heardAt = a => { const x = Math.min(1, Math.max(0, (20 * Math.log10(Math.max(a, 1e-6)) + 50) / 16)); return x * x * (3 - 2 * x); };
export const light = (a, t = 9) => a <= 0 ? 0 : (BASE * heardAt(a) + (1 - BASE) * a ** EXP) * (1 + FLARE * Math.exp(-Math.max(0, t) / FADE));
// Loudness now, as it leaves the speaker rather than as it is computed.
export const heard = () => { if (!ctx) return 0; const o = ctx.getOutputTimestamp(); return o.performanceTime ? o.contextTime + (performance.now() - o.performanceTime) / 1000 : ctx.currentTime; };
// What each string is doing: its newest note, how loud its recording is right now, how long since the pluck, and how far it is pushed sharp. Nothing for the held home note, which is on no string of its own.
export function strings() {
  const by = new Map(); if (!ctx) return []; const now = heard();
  for (const v of voices) { if (typeof v.s !== 'number' || now < v.t || now > v.end) continue; const s = v.key >> 5, was = by.get(s); if (was && was.at >= v.t) continue; const k = (v.pos + Math.max(0, now - v.at) * v.rate) * HOP, j = Math.floor(k), p = v.env[j] || 0; let a = (p + ((v.env[j + 1] || 0) - p) * (k - j)) * Math.min(1.1, v.vel * 1.25); if (v.decay) a *= Math.exp(-Math.max(0, now - v.t - .03) / v.decay); if (v.cut && now > v.cut) a *= Math.exp((v.cut - now) / .04); const f = v.key & 31; by.set(s, { id: v, s, f, a, t: now - v.t, at: v.t, up: v.up, way: v.way, bend: 12 * Math.log2(v.rate / v.base) - (f - v.f) }); }
  return [...by.values()];
}
export function levels(into) {
  into.fill(0); if (!ctx) return 0; const now = heard(); let live = 0;
  for (let i = voices.length; i--;) {
    const v = voices[i]; if (now > v.end) { voices.splice(i, 1); continue; } live++; if (now < v.t) continue;
    const k = (v.pos + Math.max(0, now - v.at) * v.rate) * HOP, j = Math.floor(k), a = v.env[j] || 0, b = v.env[j + 1] || 0; let q = (a + (b - a) * (k - j)) * Math.min(1, v.vel * 1.25);
    if (v.decay) q *= Math.exp(-Math.max(0, now - v.t - .03) / v.decay); if (v.cut && now > v.cut) q *= Math.exp((v.cut - now) / .03); q = light(q, now - v.t);
    if (v.turned) { const m = Math.min(1, Math.max(0, (now - v.turned) / .07)); if (m < 1) into[v.old] = Math.max(into[v.old], q * (1 - m)); q *= m; } into[v.key] = Math.max(into[v.key], q);
  } return live;
}
