// What the player does to the neck: press, strum, slide, bend, pan, zoom and the keyboard, and hearing what the page offers to play.
// Timings and distances are the app's own (dev/src/interaction/gesture.js). Pressing any fret sounds its true pitch, on the scale or off it. With Shift or Alt a press measures instead: the first note, then the distance to the second.
import * as sound from './sound.js'; import * as model from './model.js'; import { makeKey, nameOf, keyOf, clamp } from './kit.js';
const GATE = 24, HOLD = 140, SLOP = 8, REACH = 12, BEND = 2, GUEST = 2200, AHEAD = .22, SOFT = .34;

// step(±1) moves the page's main stepper, degree(0 to 6) picks a chord of the key, close() shuts whatever is open and says whether it did. soon(set, wait) starts on the picture for the next bar, which is heard in wait seconds, lead() seconds before it is due. struck() hears of every note the player starts, aimed(s, f) of a place pressed on purpose, not strummed over. drop(s, from, to) hears where a slide along a string ended, and says whether it was a move. slips(s, f) says a piece there moves at once with the pointer, with no need to hold it first. take(s, f, asking) may answer a press in place of the model: true if it does, false if nothing should, undefined to leave it to the model. change(part, how): how is 'follow' when a play turns the neck, which is not the player's own step.
export function hands({ canvas, face, state, scene, change, say, step = () => {}, degree = () => {}, close = () => false, soon = () => {}, lead = () => 0, struck = () => {}, aimed = () => {}, take = () => undefined, drop = () => false, slips = () => false, knock = () => {}, muted = false }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fingers = new Map(), guests = new Map(), told = new Set(), ear = new Float32Array(512);
  let one = null, two = null, theirs = null, cursor = null, seen = false, goal = null, coast = 0, run = null, resting = 0, inst = null, of = null, bass = null, coming = [], sounding = []; const out = new Set(), at_ = l => l.map(p => p.s * 32 + p.f + p.text).join();
  const it = () => { const s = state(); if (of !== s) { of = s; inst = model.instrument(s); } return inst; }, low = s => Math.max(it().capo || 0, it().starts?.[s] || 0), midi = (s, f) => it().midi[s] + f;
  const real = p => p && p.s < it().n && p.f >= low(p.s) && p.f <= it().frets ? p : null, noteAt = (s, f) => scene().notes.find(n => n.s === s && n.f === f), settle = (ms = 170) => { clearTimeout(resting); resting = setTimeout(() => { resting = 0; face.settle(); }, ms); };

  // ---- Sound and the marks that come and go ----
  const open = () => { const first = !sound.context(); Promise.resolve(sound.open(muted)).catch(() => {}); if (first) sound.volume(state().volume); };
  // Everything the player or a play has started, so that it can be damped while the home note goes on.
  const ours = v => { const now = sound.context().currentTime; for (const o of out) if (o.end < now) out.delete(o); if (v) out.add(v); return v; }, damp = () => { for (const v of out) sound.stop(v); out.clear(); face.wake(); };
  const ink = () => face.overlay([...coming.map(p => written(p.s, p.f) ? { t: 'ring', s: p.s, f: p.f, kind: 'octave' } : { t: 'name', s: p.s, f: p.f, text: p.text, soon: true }), ...sounding.filter(p => !written(p.s, p.f) && !coming.some(c => c.s === p.s && c.f === p.f)).map(p => ({ t: 'name', s: p.s, f: p.f, text: p.text })), ...heardInk(), ...[...guests.values()].map(g => ({ t: 'name', s: g.s, f: g.f, text: g.text })), ...(goal ? [{ t: 'ring', ...goal, kind: 'next' }] : []), ...(seen && cursor ? [{ t: 'ring', ...cursor, kind: 'selected' }] : [])]);
  const written = (s, f) => { const n = noteAt(s, f); return !!n && !!(n.solid || n.label); };
  function heardInk() {
    if (!theirs) return [];
    const { on, others, name } = theirs;
    const marks = others.map(({ s, f }) => ({ t: 'ring', s, f, kind: 'same', r: written(s, f) ? undefined : 3 }));
    for (const { s, f } of on) {
      const known = written(s, f);
      if (!known) marks.push({ t: 'name', s, f, ring: !others.length, text: name ?? nameOf(makeKey(state().tonic, state().scale), midi(s, f)) });
      if (others.length) marks.push({ t: 'ring', s, f, kind: 'selected', r: known ? undefined : 5 });
    }
    return marks;
  }
  const samePlaces = (a, b) => a === b || (a?.length === b?.length && a.every((p, i) => p.s === b[i].s && p.f === b[i].f));
  function follow(h) {
    // A bend, vibrato or a second attack in the same place needs no fresh ink.
    const first = h?.on[0], others = first?.others ?? h?.others;
    if (h?.name === theirs?.name && samePlaces(h?.on, theirs?.on) && samePlaces(others, theirs?.others)) return;
    theirs = h && { ...h, others };
    ink();
    if (first?.hint) say(first.hint);
  }
  // A place with nothing written on it shows its name while it sounds.
  function guest(s, f) {
    if (written(s, f)) return; guests.set(keyOf(s, f), { s, f, text: nameOf(makeKey(state().tonic, state().scale), midi(s, f)), until: performance.now() + GUEST }); ink(); clearTimeout(guest.t); guest.t = setTimeout(sweep, 200);
  }
  function sweep() { const now = performance.now(), n = guests.size; for (const [k, g] of guests) if (g.until < now && one?.key !== k) guests.delete(k); if (guests.size !== n) ink(); if (guests.size) guest.t = setTimeout(sweep, 200); }
  function strike(s, f, v = .8, delay = 0, up = false) {
    open(); struck(); return sound.play(keyOf(s, f), s, f, midi(s, f), delay ? sound.context().currentTime + delay : 0, v).then(x => { x.up = up; ours(x); setTimeout(() => { if (!x.cut && x.key === keyOf(s, f)) guest(s, f); }, Math.max(0, x.t - sound.heard()) * 1000); face.wake(); return x; }, () => null);      // the name is printed as the note is heard, never before
  }
  const tell = (s, f, title = '') => { const t = model.speak(state(), scene(), s, f); say(t, false, title ? title + '. ' + t : t); };
  // The words come after the change a press makes, so that they are true of what is on show: 'first note', not what it was before. A new title is spoken with them.
  const after = (s, f, part) => { const was = scene().title; change(part); tell(s, f, scene().title === was ? '' : scene().title); }, does = (s, f) => take(s, f, true) ?? !!model.touch(state(), s, f), act = (s, f) => { aimed(s, f); if (take(s, f) !== undefined) return; const t = model.touch(state(), s, f); if (t) after(s, f, t); };

  // ---- One finger ----
  const measure = ({ s, f }) => after(s, f, { tab: 'intervals', measure: [...(state().tab === 'intervals' && state().measure?.length === 1 ? state().measure : []), { s, f }] });
  const start = p => { if (p.voice || !p.at) return; p.voice = strike(p.at.s, p.at.f); p.key = keyOf(p.at.s, p.at.f); p.does = p.ruler || does(p.at.s, p.at.f); if (!p.does) tell(p.at.s, p.at.f); };
  const choke = p => { p.voice?.then(v => v && sound.stop(v)); if (p.key != null) { guests.delete(p.key); ink(); } };
  const quit = p => { face.press(); if (!p) return; clearTimeout(p.gate); clearTimeout(p.held_); if (p.mode === 'bend') { goal = null; ink(); } };
  const rows = () => scene().strings.map((_, s) => face.where(s, 1).y), fretAt = (s, x, y) => { const p = face.pick(x, y); if (p) return Math.max(p.f, low(s)); const a = face.where(s, low(s)).x, z = face.where(s, it().frets).x; return Math.abs(x - a) < Math.abs(x - z) ? low(s) : null; };
  // When the picture is a chord to hold, a strum plays that chord, and strings without a note stay silent. Anywhere else it plays straight across the fret under the hand.
  const grip = () => { if (state().tab !== 'chords') return null; const by = new Map(); for (const n of scene().notes) if (n.solid && !n.dim) { if (by.has(n.s)) return null; by.set(n.s, n.f); } return by.size > 2 ? by : null; };
  function strum(p, x, y, t) {
    const way = Math.sign(y - p.ly), ys = rows(), hit = ys.map((v, s) => ({ s, v })).filter(o => way > 0 ? o.v > p.ly && o.v <= y : o.v < p.ly && o.v >= y).filter(o => o.s !== p.skip).sort((a, b) => way * (a.v - b.v));
    if (hit.length) {
      const dt = Math.max(4, t - p.lt), v = clamp(.35 + .45 * Math.abs(y - p.ly) / dt * 44 / face.where(0, 1).gap, .35, 1), gap = clamp(dt / 1000 / hit.length, .008, .03), shape = grip(); p.skip = null; p.lt = t;
      hit.forEach((o, i) => { const f = shape ? shape.get(o.s) : fretAt(o.s, x, o.v); if (f != null) strike(o.s, f, v * (1 - .03 * i), i * gap, way > 0 === ys[0] > ys.at(-1)); });
    } p.ly = y;
  }
  function slide(p, x) {
    const { s, f: from } = p.at, f = fretAt(s, x, rows()[s]); if (f == null) return; const to = clamp(f, Math.max(low(s), from - REACH), Math.min(it().frets, from + REACH)); if (to === p.f) return;
    face.press(s, to); guests.delete(keyOf(s, p.f)); p.f = to; p.key = keyOf(s, to); p.voice.then(v => { if (v) { sound.bend(v, p.f - from, .0053); sound.move(v, keyOf(s, p.f)); face.wake(); } }); guest(s, to); ink();
  }
  // Up to two semitones. When the bent note is in tune with a fret further up, that fret is ringed: it is the note the bend is reaching for.
  function bend(p, dy) {
    const u = Math.round(BEND * Math.min(1, Math.abs(dy) / face.where(0, 1).gap) * 20) / 20; if (u === p.u) return; p.u = u; const way = Math.sign(dy); p.voice.then(v => { if (v) { v.way = way; sound.bend(v, p.u, .0083); } });
    const n = Math.round(u), f = p.at.f + n, next = n && Math.abs(u - n) < .08 && f <= it().frets ? { s: p.at.s, f } : null; if (JSON.stringify(next) !== JSON.stringify(goal)) { goal = next; ink(); }
  }
  const pan = (p, x, t) => { const dx = x - p.lx, dt = Math.max(1, t - p.lt); p.v = .6 * (p.v || 0) + .4 * dx / dt; p.lx = x; p.lt = t; face.drag(dx, 1, x); };
  function glide(v) { let last = performance.now(); const go = t => { const dt = clamp(t - last, 0, 40); last = t; v *= Math.exp(-dt / 170); face.drag(v * dt, 1, 0); coast = Math.abs(v) > .03 ? requestAnimationFrame(go) : 0; if (!coast) face.settle(); }; coast = requestAnimationFrame(go); }

  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0) return; open(); seen = false; const late = !!resting; clearTimeout(resting); resting = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} const x = e.clientX, y = e.clientY, moving = !!coast; if (coast) { cancelAnimationFrame(coast); coast = 0; }
    fingers.set(e.pointerId, { x, y }); if (fingers.size > 1) { if (one) { quit(one); if (one.mode !== 'pan') choke(one); one = null; } two = fingers.size === 2 ? spread() : two; return; }
    const p = one = { id: e.pointerId, x, y, lx: x, ly: y, t: e.timeStamp, lt: e.timeStamp, at: real(face.pick(x, y)), mode: moving ? 'caught' : 'tap', ruler: e.shiftKey || e.altKey, far: 0, u: 0, owed: moving || late }; p.f = p.at?.f; p.skip = p.at?.s; face.hover(-1); ink(); if (moving || !p.at) return; face.press(p.at.s, p.at.f);
    p.gate = setTimeout(() => { if (one === p && p.mode === 'tap') start(p); }, GATE); p.held_ = setTimeout(() => { if (one === p && p.mode === 'tap' && p.far <= SLOP) { p.held = true; start(p); } }, HOLD);
  });
  canvas.addEventListener('pointermove', e => {
    const x = e.clientX, y = e.clientY, t = e.timeStamp; if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x, y });
    if (two && fingers.size === 2) { const n = spread(); face.drag(n.x - two.x, n.d / two.d, n.x); two = n; return; }
    const p = one; if (!p || p.id !== e.pointerId) { if (!fingers.size && e.pointerType !== 'touch') { const at = real(face.pick(x, y)); canvas.style.cursor = at ? 'pointer' : 'default'; face.hover(at?.on?.solid && !calm.matches ? keyOf(at.s, at.f) : -1); } return; }
    const dx = x - p.x, dy = y - p.y, along = Math.abs(dx), across = Math.abs(dy); p.far = Math.max(p.far, Math.hypot(dx, dy));
    if (p.mode === 'tap' || p.mode === 'caught') {
      const go = (mode, f) => { clearTimeout(p.gate); clearTimeout(p.held_); p.mode = mode; if (mode === 'pan' || mode === 'strum') face.press(); f?.(); };
      if (p.at && p.mode === 'tap' && along > 6 && along > across * 1.15 && slips(p.at.s, p.at.f)) go('slide', () => start(p)); else if (!p.voice && along > 6 && along > across * 1.15) go('pan'); else if (p.far > SLOP) {
        if (p.mode === 'caught') { if (along >= across) go('pan'); else return; }
        else if (p.at && (p.held || t - p.t >= HOLD)) go(along >= across ? 'slide' : 'bend', () => start(p)); else if (across > along) go('strum', () => { const g = p.at && grip(); if (g && g.get(p.at.s) !== p.at.f) { choke(p); const f = g.get(p.at.s); p.voice = f == null ? null : strike(p.at.s, f); } else start(p); const ys = rows(), up = dy > 0 === ys[0] > ys.at(-1); p.voice?.then(v => { if (v) v.up = up; }); }); else go('pan', () => choke(p));
      } else return; if (p.mode === 'pan') { p.lx = x; p.lt = t; canvas.style.cursor = 'grabbing'; }
    }
    if (p.mode === 'pan') pan(p, x, t); else if (p.mode === 'strum') strum(p, x, y, t); else if (p.mode === 'slide') slide(p, x); else if (p.mode === 'bend') bend(p, dy);
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId)) return; if (two) { if (fingers.size < 2) { two = null; face.settle(); } else if (fingers.size === 2) two = spread(); return; } const p = one; if (!p || p.id !== e.pointerId) return; one = null; quit(p); open(); if (p.owed && p.mode !== 'pan') face.settle();      // the glide or the zoom this press cut short still owes the neck its picture
    if (e.type === 'pointercancel') { if (p.mode === 'pan') face.settle(); else choke(p); return; }
    if (p.mode === 'tap' && p.at) { start(p); if (p.ruler) measure(p.at); else act(p.at.s, p.at.f); } else if (p.mode === 'slide') { if (p.f === p.at.f || !drop(p.at.s, p.at.f, p.f)) tell(p.at.s, p.f); } else if (p.mode === 'bend') { if (p.does) tell(p.at.s, p.at.f); p.voice.then(v => v && sound.bend(v, 0, .023)); }
    else if (p.mode === 'pan') { canvas.style.cursor = 'default'; const v = e.timeStamp - p.lt < 60 ? p.v : 0; if (Math.abs(v) > .25 && !calm.matches) glide(v); else face.settle(); }
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('pointerleave', () => { if (!fingers.size) face.hover(-1); });
  // Back to the whole picture. Not on a piece: there, two quick presses are two notes.
  canvas.addEventListener('dblclick', e => { const at = face.pick(e.clientX, e.clientY); if (!at?.on) face.fit(); });
  canvas.addEventListener('contextmenu', e => { if (e.pointerType === 'touch' || fingers.size) e.preventDefault(); });

  // ---- Two fingers, and the wheel ----
  function spread() { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; }
  canvas.addEventListener('wheel', e => {
    const k = e.deltaMode === 1 ? 16 : 1, dy = e.deltaY * k, dx = (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * k; if (e.ctrlKey) face.drag(0, Math.exp(-dy * (Math.abs(dy) < 40 ? .01 : .00182)), e.clientX); else if (dx) face.drag(-dx, 1, e.clientX); else return; e.preventDefault(); settle();
  }, { passive: false });

  // ---- The keyboard ----  One visible ring moves over every place on the neck, up and down as the strings are drawn.
  const first = () => { const p = scene().plays[0]?.steps[0] || scene().notes.find(n => n.solid) || scene().notes[0]; return p ? { s: p.s, f: p.f } : { s: 0, f: low(0) }; };
  function look(s, f) { cursor = { s, f }; seen = true; ink(); const w = face.where(s, f), m = w.gap, W = canvas.clientWidth, d = w.x < m * .7 ? m * 1.5 - w.x : w.x > W - m * .7 ? W - m * 1.5 - w.x : 0; if (d) { face.drag(d, 1, 0); settle(250); } tell(s, f); }
  function walk(dx, dy, far) {
    if (!cursor || !seen) return look(...Object.values(cursor || first())); let { s, f } = cursor; const n = it().n, up = state().top === 'thick' ? -1 : 1, way = dx * (state().hand === 'left' ? -1 : 1);
    if (dy) { s = clamp(s - dy * up, 0, n - 1); f = clamp(f, low(s), it().frets); } if (dx) { const on = far && scene().notes.filter(x => x.s === s && x.role !== 'rest' && (x.f - f) * way > 0).sort((a, b) => (a.f - b.f) * way)[0]; f = on ? on.f : clamp(f + way, low(s), it().frets); } look(s, f);
  }
  const zoom = z => { const w = seen && cursor && face.where(cursor.s, cursor.f); face.drag(0, z, w ? w.x : canvas.clientWidth / 2); settle(); };
  canvas.addEventListener('focus', () => { if (canvas.matches(':focus-visible') && !fingers.size) look(...Object.values(cursor || first())); });
  canvas.addEventListener('blur', () => { seen = false; ink(); });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey && !/^Arrow/.test(e.key) || e.target.closest?.('input, select, textarea')) return; const at = document.activeElement, neck = !at || at === document.body || at === canvas, far = e.shiftKey || e.ctrlKey, k = e.key; let did = true;
    if (k === '[') step(-1); else if (k === ']') step(1); else if (k === '+' || k === '=') zoom(1.2); else if (k === '-' || k === '_') zoom(1 / 1.2); else if (k === '0') face.fit(); else if (/^[1-7]$/.test(k)) degree(+k - 1); else if (k === 'Escape') escape();
    else if (!neck) did = false; else if (k === 'ArrowLeft') walk(-1, 0, far); else if (k === 'ArrowRight') walk(1, 0, far); else if (k === 'ArrowUp') walk(0, -1); else if (k === 'ArrowDown') walk(0, 1);
    else if ((k === 'm' || k === 'M') && cursor && seen) measure(cursor); else if (k === 'Home' || k === 'End') { const c = cursor || first(); look(c.s, k === 'Home' ? low(c.s) : Math.min(it().frets, Math.max(scene().frets.to ?? 0, low(c.s)))); }
    else if (k === 'Enter' || k === ' ') { if (!cursor || !seen) look(...Object.values(cursor || first())); if (!e.repeat) { const c = { ...cursor }; strike(c.s, c.f); act(c.s, c.f); } } else did = false;
    if (did) e.preventDefault();
  });
  // First it stops what is playing. A string left ringing is damped on the way to closing or clearing, so nobody presses twice.
  function escape() {
    if (run) return stop(); let rang = false; if (sound.context()) { sound.levels(ear); if (bass) ear[bass.key] = 0; rang = ear.some(v => v > .02); } if (rang) damp(); if (close() || rang) return;
    seen = false; cursor = null; guests.clear(); ink(); const s = state(), gone = {}; if (s.measure) gone.measure = null; if (s.held?.length) gone.held = []; if (Object.keys(gone).length) change(gone);
  }

  // ---- Playing ----  A fifth of a second is handed over at a time, so stop and tempo answer at once.
  const sorted = p => p.steps.slice().sort((a, b) => a.t - b.t), end = r => Math.max(...r.steps.map(x => x.t + (x.d || 1.2)), ...r.taps.map(x => x.t + .3)), beats = p => (p.taps || []).slice().sort((a, b) => a.t - b.t);
  // The i-th thing to come, counting on through every time round. A play without a loop simply runs out.
  const nth = (list, i, loop) => { const m = list.length, x = m && (loop || i < m) ? list[i % m] : null; return x && { ...x, t: x.t + Math.floor(i / m) * (loop || 0) }; };
  async function play(id) {
    stop(); const p = scene().plays.find(x => x.id === id) || scene().plays[0]; if (!p?.steps.length) return; const r = run = { id: p.id, bpm: p.bpm || 1, steps: sorted(p), i: 0, taps: beats(p), j: 0, follow: p.follow || [], k: 0, ask: 1, loop: p.loop || 0 }; report(); open(); if (r.follow[0]?.t <= 0) turn(r, r.follow[r.k++].set);      // the neck goes to the first chord at once, however long its notes take to load
    await sound.ready(r.steps.map(x => ({ s: x.s, f: x.f, midi: midi(x.s, x.f) }))).catch(() => {}); if (run !== r) return; r.t0 = sound.context().currentTime + .06; pump(r);
  }
  function pump(r) {
    if (run !== r) return; const now = sound.context().currentTime - r.t0; for (let x; (x = nth(r.steps, r.i, r.loop)) && x.t < now + AHEAD; r.i++) sound.play(keyOf(x.s, x.f), x.s, x.f, midi(x.s, x.f), r.t0 + x.t, x.v ?? .8, x.d || 0).then(v => run === r ? ours(v) : sound.stop(v)).catch(() => {});
    for (let x; (x = nth(r.taps, r.j, r.loop)) && x.t < now + AHEAD; r.j++) knock(x.drum, r.t0 + x.t, x.v);      // a lesson's own drums, under its notes
    // A progression turns the neck to each chord as it is heard, so the picture is asked for as long before as pictures have been taking.
    const due = sound.heard() - r.t0 + .04; let to = null; for (let x; (x = nth(r.follow, r.k, r.loop)) && x.t <= due; r.k++) to = x.set; if (to) { r.ask = Math.max(r.ask, r.k); turn(r, to); } const x = nth(r.follow, r.ask, r.loop); if (x && x.t <= due + lead()) { r.ask++; soon(x.set, x.t - due + .04); }
    face.wake(); if (!r.loop && r.i >= r.steps.length && r.j >= r.taps.length && now > end(r)) { run = null; return report(); } r.timer = setTimeout(pump, r.follow.length ? 25 : 50, r);
  }
  function stop() { if (!run) return; clearTimeout(run.timer); run = null; damp(); report(); }
  const held = set => JSON.stringify(Object.keys(set).map(k => state()[k])), turn = (r, set) => { r.led = true; change(set, 'follow'); r.led = false; r.at = held(set); };
  const report = () => { for (const f of told) f(run?.id ?? null); };
  // After the page changes. The play's own turns of the neck go by. The same notes at another tempo, or with other labels, carry on from where they are. Different notes stop, and so does taking the neck to another bar.
  function changed(tuned) {
    hold(tuned); if (tuned) { theirs = null; guests.clear(); goal = null; out.clear(); if (cursor) { cursor.s = clamp(cursor.s, 0, it().n - 1); cursor.f = clamp(cursor.f, low(cursor.s), it().frets); } } else for (const [k, g] of guests) { if (written(g.s, g.f)) guests.delete(k); else g.text = nameOf(makeKey(state().tonic, state().scale), midi(g.s, g.f)); } ink(); if (!run || run.led) return;
    const mine = run.at != null && held(run.follow[(run.k - 1) % run.follow.length].set) !== run.at, p = scene().plays.find(x => x.id === run.id), next = p && sorted(p); if (tuned || mine || !next || next.length !== run.steps.length || next.some((x, i) => x.s !== run.steps[i].s || x.f !== run.steps[i].f)) return stop();
    const due = nth(run.steps, run.i, run.loop), then = nth(next, run.i, p.loop); if (run.t0 != null && due && then) { const now = sound.context().currentTime, wait = Math.max(0, run.t0 + due.t - now); run.t0 = now + wait * run.bpm / (p.bpm || run.bpm) - then.t; } run.bpm = p.bpm || run.bpm; run.steps = next; run.taps = beats(p); run.follow = p.follow || []; run.loop = p.loop || 0;
  }
  // ---- The home note, held ----  Struck softly on a low string, and again each time it has nearly faded, in time with nothing else. It is on no string of its own as far as sound.js can tell (hence String), so a scale played over it never cuts it short.
  const home = () => { const t = makeKey(state().tonic, state().scale).tpc, on = new Set(scene().notes.filter(n => n.solid && !n.dim).map(n => keyOf(n.s, n.f))), all = []; for (let s = 0; s < it().n; s++) for (let f = low(s); f <= Math.min(it().frets, low(s) + 12); f++) if (midi(s, f) % 12 === t) all.push({ s, f, midi: midi(s, f), key: keyOf(s, f) }); const cost = p => p.midi * 100 + p.f + (on.has(p.key) ? -30 : 0); return all.sort((a, b) => cost(a) - cost(b))[0]; };
  function hold(anew) {
    clearTimeout(hold.t); const h = state().drone && !document.hidden && home(), old = bass?.v ?? bass?.old; if (!h) { bass = null; if (old) { sound.stop(old); face.wake(); } return; } open();
    if (bass && !anew && bass.midi === h.midi) { if (bass.key !== h.key) { if (bass.v) sound.move(bass.v, h.key); Object.assign(bass, h); face.wake(); } sound.levels(ear); const v = bass.v; if (!v || v.end - sound.context().currentTime > .4 && (ear[bass.key] > .48 || sound.context().currentTime - v.t < 1.5)) return void (hold.t = setTimeout(hold, 200)); }
    const b = bass = { ...h, v: null, old }; sound.play(h.key, String(h.s), h.f, h.midi, 0, SOFT).then(v => { if (bass !== b) return sound.stop(v); if (old) sound.stop(old); b.v = v; b.old = null; face.wake(); }, () => { if (bass !== b) return; if (old) sound.stop(old); bass = null; }); hold.t = setTimeout(hold, 200);
  }
  // Leaving the page stops it all, and the switch says so. Nothing starts again by itself when the player comes back.
  const hush = () => { stop(); if (state().drone) change({ drone: false }); hold(); if (sound.context()) sound.silence(); }; document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); addEventListener('pagehide', hush);
  return { play, stop, damp, playing: () => run?.id ?? null, leading: () => !!run?.follow.length, on: f => { told.add(f); return () => told.delete(f); }, changed, get held() { return bass && { s: bass.s, f: bass.f }; }, follow, hint: l => { if (at_(l) !== at_(coming)) { coming = l; ink(); } }, name: l => { if (at_(l) !== at_(sounding)) { sounding = l; ink(); } }, written, get cursor() { return seen ? cursor : null; }, get mode() { return one?.mode ?? null; } };
}
