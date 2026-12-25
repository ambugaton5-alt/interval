import { Band, phone } from '../../src/ensemble/live/client.mjs';
import { STARTS } from './starts.mjs';
import { FAMILY } from '../../src/ensemble/styles.mjs';
import { sketch, MOODS } from '../../src/ensemble/sketch.mjs';
const $ = s => document.querySelector(s), el = (t, o = {}, ...kids) => { const e = Object.assign(document.createElement(t), o); e.append(...kids.filter(k => k != null)); return e; }, band = new Band({ small: phone() }), T = 1680, SR = 48000;
const NAME = { drums: 'Drums', bass: 'Bass', gtr: 'Rhythm guitar', gtr2: 'Second guitar', keys: 'Keys', keys2: 'Second keys', lead: 'Lead' }, sym = s => String(s ?? '').replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(?=\d)/g, '♭').replace(/m7♭5/, 'm7♭5');
let song = null, busy = false, chosen = null, listening = false, last = {};
window.band = band; // for the tests

const notice = t => { const n = $('#notice'); n.hidden = !t; n.textContent = t || ''; };
const safely = f => async (...a) => { try { notice(''); return await f(...a); } catch (e) { notice(e.name === 'NotAllowedError' ? 'The browser didn’t allow the input. The band can still play.' : e.message); draw(); } };
band.addEventListener('problem', e => notice(e.detail));

// ─── the song ─────────────────────────────────────────────────────────────
for (const [i, s] of STARTS.entries()) $('#starts').append(new Option(s.title, i)); $('#starts').append(new Option('Your own', 'own'));
for (const [k, s] of Object.entries(FAMILY).sort((a, b) => a[1].name.localeCompare(b[1].name))) $('#style').append(new Option(s.name, k));
for (const m of ['4/4', '3/4', '6/8', '12/8', '5/4', '7/4', '5/8', '7/8', '9/8', '11/8', '2/4', '6/4']) $('#meter').append(new Option(m));
for (const [k, l] of [['track', 'Backing track'], ['loop', 'Practice loop'], ['study', 'Harmony study'], ['rhythm', 'Rhythm study'], ['jam', 'Long jam']]) $('#mode').append(new Option(l, k));

const load = safely(async doc => { const was = band.playing; busy = true; draw(); try { await band.load(doc); busy = false; if (was) await play(); } finally { busy = false; draw(); } });
const edit = safely(async (verb, ...a) => { await band.edit(verb, ...a); });
band.addEventListener('song', e => { song = e.detail; $('#edit').hidden = true; draw(); });
band.addEventListener('state', () => draw());

function draw() {
  $('#play').textContent = busy ? 'Loading' : band.playing ? 'Playing' : 'Play'; $('#play').disabled = busy || band.playing; $('#stop').disabled = !band.playing; if (!song) return; const d = song.doc;
  $('#title').textContent = d.title || 'Untitled'; $('#facts').textContent = [song.style, sym(song.key), song.meter, d.bpm + ' BPM', d.loop ? (d.seconds > 240 ? 'Keeps going' : 'Loop') : `${Math.floor(song.seconds / 60)}:${String(Math.round(song.seconds % 60)).padStart(2, '0')}`].join(' · ');
  for (const [k, v] of [['style', d.style], ['key', sym(song.key)], ['bpm', d.bpm], ['meter', song.meter], ['text', d.text], ['space', d.controls.space], ['variation', d.controls.variation]]) if (document.activeElement !== $('#' + k)) $('#' + k).value = v;
  $('#remarks').replaceChildren(...song.notes.map(t => el('li', { textContent: t }))); $('#undo').disabled = !song.changes.length;
  const C = $('#chart'), n = song.chart.length; C.style.setProperty('--per', innerWidth < 600 && n > 4 ? 2 : 4); C.replaceChildren(...song.chart.map((b, i) => el('div', { className: 'bar' }, el('small', { textContent: i + 1 }), ...b.map((c, j) => el('button', { type: 'button', textContent: sym(c.sym), title: `Change ${sym(c.sym)}`, onclick: () => open(i, j) })))));
  $('#form').replaceChildren(...song.sections.slice(0, 40).map((s, i) => { const b = el('button', { type: 'button', textContent: s.label, title: `${s.label}, bar ${s.from + 1}`, onclick: () => play({ bar: s.from }) }); b.style.flexGrow = s.n; if (s.you > .6) b.dataset.you = ''; return b; }));
  const p = song.decisive; $('#point').hidden = !p; if (p) { $('#say').textContent = sym2(p.say); $('#try').textContent = sym2(p.try); }
  $('#players').replaceChildren(...song.players.map(w => { const q = !!d.quiet[w], mine = d.yours === w, lock = !!d.locks[w], B = (t, on, f, title) => { const b = el('button', { type: 'button', textContent: t, title, onclick: f }); if (on != null) b.setAttribute('aria-pressed', on); return b; }; return el('div', {}, el('span', {}, NAME[w] || w, mine ? el('small', { textContent: 'You have this part' }) : null), el('span', { className: 'row' }, B('Mute', q, () => edit('mute', w, !q)), B('Play it yourself', mine, () => edit('take', mine ? null : w)), w === 'lead' ? null : B('Lock part', lock, () => lock ? edit('unlock', w) : edit('lock', w), 'Keep this pattern everywhere'), B('Less', d.direct[w] < 0, () => edit('tell', w, d.direct[w] < 0 ? 'free' : 'less')), B('More', d.direct[w] > 0, () => edit('tell', w, d.direct[w] > 0 ? 'free' : 'more')))); }));
}
const sym2 = s => s.replace(/\b([A-G])#/g, '$1♯').replace(/\b([A-G])b(?=[\s,.m\d]|$)/g, '$1♭');

async function open(bar, slot) {
  const box = $('#edit'), c = song.chart[bar][slot], field = el('input', { value: c.sym, size: 10, spellcheck: false, ariaLabel: 'Chord' }), go = s => edit('setChord', bar, slot, s), list = el('ul'); box.hidden = false;
  box.replaceChildren(el('h2', { textContent: `Bar ${bar + 1}` }), el('form', { className: 'row', onsubmit: e => { e.preventDefault(); go(field.value.trim()); } }, el('label', {}, 'Chord ', field), el('button', { textContent: 'Change' }), el('button', { type: 'button', textContent: 'Repeat this section', onclick: () => { const p = band.position(), i = p?.section ? song.sections.indexOf(p.section) : song.sections.findIndex(s => s.you > .6); edit('extend', Math.max(0, band.playing && p?.bar != null ? song.sections.findIndex(s => p.bar >= s.from && p.bar < s.from + s.n) : i), 1); } }), el('button', { type: 'button', textContent: 'Close', onclick: () => box.hidden = true })), list); field.focus(); field.select();
  try { const A = await band.ask('alternatives', { bar, slot, melody: null }); list.replaceChildren(...A.slice(0, 5).map(a => el('li', {}, el('button', { type: 'button', textContent: sym(a.sym), onclick: () => go(a.sym) }), el('span', { textContent: sym2(a.why || a.say || '') })))); } catch { /* suggestions are optional */ }
}

for (const [id, f] of [['style', v => edit('set', { style: v, bpm: FAMILY[v].bpm, sound: {}, locks: {}, cast: {}, direct: {} })], ['key', v => edit('setKey', v.replace(/♯/g, '#').replace(/♭/g, 'b'))], ['bpm', v => edit('setTempo', +v)], ['text', v => load({ ...song.doc, title: song.doc.title, text: v, key: null, edits: [], fixed: [], hook: null })], ['space', v => edit('set', { controls: { space: +v } })], ['variation', v => edit('set', { controls: { variation: +v } })], ['mode', v => edit('mode', v)], ['meter', v => load({ ...song.doc, meter: v, edits: [], fixed: [] })]]) $('#' + id).addEventListener('change', e => f(e.target.value));
$('#starts').onchange = e => { const s = STARTS[e.target.value]; if (s) load(s); else $('#text').focus(); };
$('#another').onclick = () => edit('set', { seed: (song.doc.seed * 7919 + 13) % 99991 }); $('#undo').onclick = () => edit('undo'); $('#restore').onclick = () => edit('restore');

// ─── beginning ────────────────────────────────────────────────────────────
const SCALES = [['major', 'Major'], ['minor', 'Minor'], ['dorian', 'Dorian'], ['mixolydian', 'Mixolydian'], ['lydian', 'Lydian'], ['phrygian', 'Phrygian'], ['phrygianDominant', 'Phrygian dominant'], ['harmonicMinor', 'Harmonic minor'], ['melodicMinor', 'Melodic minor'], ['locrian', 'Locrian']], played = []; let turn = 0;
for (const t of ['A', 'Bb', 'B', 'C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab']) $('#tonic').append(new Option(sym(t), t));
function choices() { const f = $('#from').value, own = f === 'motif' || f === 'melody'; $('#whichwrap').hidden = own; $('#tonicwrap').hidden = own; $('#whichname').textContent = { mood: 'Mood', scale: 'Scale', groove: 'Groove' }[f] || ''; const L = f === 'mood' ? Object.keys(MOODS).map(k => [k, k[0].toUpperCase() + k.slice(1)]) : f === 'scale' ? SCALES : Object.entries(FAMILY).map(([k, s]) => [k, s.name]).sort((a, b) => a[1].localeCompare(b[1])); $('#which').replaceChildren(...L.map(([k, l]) => new Option(l, k))); }
$('#from').onchange = choices; choices();
/** Notes you played, kept only in this page and only as pitches and times. */
function hearNote(f) { if (f.k === 'attack') played.push({ id: f.id, f: f.f, v: f.v }); else { const n = played.findLast(x => x.id === f.id); if (n && f.k === 'pitch') n.m = f.m; if (n && f.k === 'release') n.z = f.f; } if (played.length > 40) played.shift(); }
band.addEventListener('heard', e => e.detail.forEach(hearNote));
function phrase(all) { const beat = 60 / song.doc.bpm * SR, N = played.filter(n => n.m != null); if (N.length < 2) throw Error('Play a few notes with the band first. Then I can build on them.'); let i = N.length - 1; while (i > 0 && (all || N[i].f - (N[i - 1].z ?? N[i - 1].f) < beat * 2.2)) i--; const L = N.slice(i), grid = T / 12, o = L[0].f; return L.map((n, k) => ({ t: Math.round((n.f - o) / beat * T / grid) * grid, d: Math.max(grid * 2, ((n.z ?? L[k + 1]?.f ?? n.f + beat) - n.f) / beat * T), m: n.m, v: n.v ?? .75 })); }
$('#suggest').onclick = safely(async () => { const from = $('#from').value, w = $('#which').value, tonic = $('#tonic').value, seed = ++turn; const L = from === 'mood' ? sketch('mood', { mood: w, seed }) : from === 'scale' ? sketch('scale', { key: tonic + ' ' + w, seed }) : from === 'groove' ? sketch('groove', { style: w, tonic, seed }) : sketch(from, { notes: phrase(from === 'melody'), style: song.doc.style, meter: song.meter, bpm: song.doc.bpm, key: from === 'motif' ? song.doc.key : undefined, seed });
  $('#ideas').replaceChildren(...L.map(d => el('li', {}, el('button', { type: 'button', textContent: 'Try it', onclick: () => load({ ...d, title: `${FAMILY[d.style].name} in ${sym(d.key)}` }) }), el('div', {}, el('b', { textContent: `${FAMILY[d.style].name} · ${sym(d.key)}` }), el('span', { textContent: sym(d.text) }), el('small', { textContent: [d.label, d.why].filter(Boolean).join('. ').replace('..', '.') }))))); });

// ─── playing ──────────────────────────────────────────────────────────────
const play = safely(async (o = {}) => { if (!song || busy) return; band.out.gain.value = +$('#volume').value; await band.play({ countIn: $('#countin').checked, range: null, ...o }); draw(); });
$('#play').onclick = () => play(); $('#stop').onclick = safely(() => band.stop()); $('#volume').oninput = e => { if (band.out) band.out.gain.setTargetAtTime(+e.target.value, band.ctx.currentTime, .02); };
document.querySelectorAll('[data-hear]').forEach(b => b.onclick = safely(async () => { const p = song.decisive, a = p.bar - 1, z = p.to, only = b.dataset.hear === 'alone' ? p[b.dataset.hear].only : null; if (band.playing) await band.stop(); await solo(only); await play({ bar: a, range: [a, z], countIn: false }); }));
async function solo(only) { for (const w of [...song.players, 'gtrR', 'gtr3']) band.node.port.postMessage({ k: 'mute', ch: w, on: !!only && !only.includes(w.replace('R', '')) || !!song.doc.quiet[w] || song.doc.yours === w }); last.solo = !!only; }
band.addEventListener('state', () => { if (!band.playing && last.solo) solo(null); });
addEventListener('keydown', e => { if (e.target.matches('input, textarea, select')) return; if (e.code === 'Space') { e.preventDefault(); band.playing ? band.stop() : play(); } });

function frame() {
  requestAnimationFrame(frame); const p = band.position(); if (!p || p.counting) { if (last.bar != null) { document.querySelectorAll('[data-now], [aria-current]').forEach(x => { delete x.dataset.now; x.removeAttribute('aria-current'); }); document.querySelectorAll('.bar').forEach(x => x.style.removeProperty('--at')); last.bar = null; } $('#where').textContent = p?.counting ? 'Count-in' : ''; if (!p) { $('#chord').textContent = '–'; $('#next').textContent = ''; } return; }
  const bars = document.querySelectorAll('.bar'), b = bars[p.chartBar], S = p.seg, B = S.bars[p.bar]; if (p.bar !== last.bar || p.slot !== last.slot) { document.querySelectorAll('.bar[data-now], .bar button[data-now]').forEach(x => delete x.dataset.now); bars.forEach(x => x !== b && x.style.removeProperty('--at')); if (b) { b.dataset.now = true; const q = b.querySelectorAll('button')[p.slot]; if (q) q.dataset.now = true; } document.querySelectorAll('.form button').forEach((x, i) => i === B.s ? x.setAttribute('aria-current', true) : x.removeAttribute('aria-current')); $('#chord').textContent = sym(p.chord); $('#next').textContent = p.next ? 'then ' + sym(p.next) : ''; last.bar = p.bar; last.slot = p.slot; }
  b?.style.setProperty('--at', ((p.t - B.at) / B.len).toFixed(3)); $('#where').textContent = `${p.section.label} · bar ${p.n + 1} of ${p.section.n}${p.section.you > .6 ? ' · room for you' : ''}`;
}
frame();

// ─── playing together ─────────────────────────────────────────────────────
const setMode = () => band.mode(listening || last.keys ? $('#turns').value : 'off', $('#full').checked, $('#voice').value);
for (const k of ['turns', 'full', 'voice']) $('#' + k).addEventListener('change', safely(setMode));
$('#listen').onclick = safely(async () => {
  if (!listening) { await band.listen(true, { deviceId: $('#input').value || null }); listening = true; const D = await band.inputs(), now = band.stream?.getAudioTracks()[0]?.getSettings().deviceId; $('#input').replaceChildren(...D.map(d => new Option(d.label || 'Input', d.deviceId, false, d.deviceId === now))); } else { await band.listen(false); listening = false; }
  await setMode(); $('#listen').setAttribute('aria-pressed', listening); $('#listenstate').textContent = listening ? 'Listening. Nothing is recorded.' : 'Following the chart. The input is off.'; if (!listening) $('#level').style.width = 0;
});
$('#input').onchange = safely(async e => { if (listening) { await band.listen(false); await band.listen(true, { deviceId: e.target.value }); } });
band.addEventListener('level', e => { $('#level').style.width = Math.min(100, Math.max(0, (20 * Math.log10(e.detail + 1e-6) + 62) * 1.7)) + '%'; });
band.addEventListener('log', e => { const l = e.detail, box = $('#talk'); let t = null; const n = x => sym(x.replace(/-?\d+$/, '')); if (l.k === 'reply') t = [el('b', { textContent: l.heard.length ? l.heard.map(h => n(h.n)).join(' ') : 'a rhythm' }), l.said ? ` → ${l.said.split(' ').map(n).join(' ')}` : ' → left it alone', el('br'), l.said ? `${l.how || l.chose}${l.from ? ', remembered' : ''}` : l.how || 'the space was doing its job']; else if (l.k === 'withdraw') t = [`Stopped: ${l.why}`]; else if (l.k === 'mood' && l.why !== 'back to where we were') t = [`The band moved because ${l.why}`]; else if (l.k === 'offer') t = [`The band offered ${l.how}`]; else if (l.k === 'built') t = ['You picked it up, so the band built on it']; else if (l.k === 'dropped') t = ['Nobody took that up, so it was dropped']; else if (l.k === 'catch') t = [l.why]; if (!t) return; box.prepend(el('li', {}, el('span', { textContent: 'Bar ' + (l.bar + 1) }), el('div', {}, ...t))); while (box.children.length > 30) box.lastChild.remove(); });
/** Computer keys stand in for a guitar: the band hears events, the stage plays them. */
const KEYS = 'asdfghjkl', held = new Map(); let id = 5e8;
addEventListener('keydown', safely(async e => { const i = KEYS.indexOf(e.key); if (i < 0 || e.repeat || e.ctrlKey || e.metaKey || e.target.matches('input, textarea, select') || !band.playing) return; if (!last.keys) { last.keys = true; await setMode(); } const sc = scale(), m = sc[i], n = ++id; held.set(e.key, { n, m }); { const f = Math.round(band.ctx.currentTime * SR); hearNote({ k: 'attack', id: n, f, v: .7 }); hearNote({ k: 'pitch', id: n, f, m }); } band.node.port.postMessage({ k: 'post', list: [{ f: 0, ch: 'lead', k: 'on', id: n, tag: 'you', m, s: m >= 64 ? 5 : m >= 59 ? 4 : m >= 55 ? 3 : 2, v: .72, d: SR * 4 }] }); band.ask('inject', { now: true, facts: [{ k: 'attack', id: n, f: 0, v: .66 }, { k: 'pitch', id: n, f: 0, seen: 240, m, c: .95 }] }); }));
addEventListener('keyup', e => { const h = held.get(e.key); if (!h) return; held.delete(e.key); band.node.port.postMessage({ k: 'post', list: [{ f: 0, ch: 'lead', k: 'off', id: h.n, rel: 60 }] }); hearNote({ k: 'release', id: h.n, f: Math.round(band.ctx.currentTime * SR) }); band.ask('inject', { now: true, facts: [{ k: 'release', id: h.n, f: 0 }] }); });
function scale() { const K = song.key.replace(/♯/g, '#').replace(/♭/g, 'b'), r = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[K[0]] + (K[1] === '#' ? 1 : K[1] === 'b' ? -1 : 0), minor = /minor|dorian|phryg|aeol/i.test(K), blues = ['blues', 'shuffle', 'slowblues'].includes(song.doc.style), P = minor || blues ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; const o = []; for (let k = 0; o.length < KEYS.length; k++) o.push(55 + ((r - 55) % 12 + 12) % 12 + P[k % 5] + 12 * Math.floor(k / 5)); return o; }

// ─── keeping it ───────────────────────────────────────────────────────────
const give = (data, name, type) => { const a = el('a', { href: URL.createObjectURL(new Blob([data], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('#saved').textContent = `Saved ${name}`; }, file = () => (song.doc.title || 'song').toLowerCase().replace(/[^a-z0-9]+/g, '-');
$('#save').onclick = safely(async () => give(await band.save(), file() + '.song.json', 'application/json')); $('#open').onclick = () => $('#file').click(); $('#file').onchange = safely(async e => { const f = e.target.files[0]; if (f) await band.open(await f.text()); e.target.value = ''; });
$('#midi').onclick = safely(async () => give(await band.ask('midi'), file() + '.mid', 'audio/midi'));
document.querySelectorAll('[data-wav]').forEach(b => b.onclick = safely(async () => { b.disabled = true; $('#saved').textContent = 'Rendering…'; try { const r = await fetch('/dev/ensemble/render?what=' + b.dataset.wav, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: await band.save() }); if (!r.ok) throw Error(await r.text()); give(await r.arrayBuffer(), `${file()}${b.dataset.wav === 'loop' ? '-loop' : ''}.wav`, 'audio/wav'); } finally { b.disabled = false; } }));

const q = new URLSearchParams(location.search), first = Math.max(0, STARTS.findIndex(s => s.id === q.get('song'))); $('#starts').value = first; load(STARTS[first]);
