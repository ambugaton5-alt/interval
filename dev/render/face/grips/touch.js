// A chart is played with one finger, and how it is touched says how it sounds.
//   Press the paper         the chord, at once. From the side you press: near the thin strings it is an upstroke.
//   Press a finger, a ring or a letter   that note alone.
//   Keep holding            one note after another, in the page's tempo, up and back, until you let go. From the note you hold, or from the lowest.
//   Run across the strings  you play them: slowly an arpeggio, fast a strum. The faster, the louder.
// A press can't be told from the start of a slow run: people rest about an eighth of a second before they drag. So what sounds first depends on where the press is, never on waiting. Beside the strings nothing sounds yet, as a pick does that has not arrived: a run from there is clean, and a press that goes nowhere is the chord.
// This file knows no page and no clock of its own, so that it can be tested: tools/touch.test.mjs.
const GATE = 24, SLOP = 5, REST = 95, HOLD = .36, AHEAD = .12, NEAR = .5, EDGE = .27, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// One stroke over strings, as six players make it (GuitarSet, 2,633 sweeps, dev/project/research/strum-anatomy.md): 7 ms from string to string, an upstroke quickening towards its end and 1.7 dB softer. The hand is still arriving at the first string and leaving at the last, so the middle is loudest. No two are quite alike.
export function stroke(notes, up = false, v = .76, luck = Math.random) {
  const l = [...notes].sort((a, b) => up ? b.s - a.s : a.s - b.s), n = l.length; let t = 0; return l.map((q, i) => { const x = n > 1 ? i / (n - 1) : .5, first = n > 5 ? -1.7 : up ? -.5 : -.3, last = up ? -.8 : -1.1, mid = up ? .8 : .9, dB = (x < .5 ? first + (mid - first) * x * 2 : mid + (last - mid) * (x * 2 - 1)) - (up ? 1.7 : 0) + (luck() - .5) * 1.6; if (i) t += (up ? .0085 - .0045 * x : .007) + (luck() - .5) * .0016; return { s: q.s, f: q.f, t: +t.toFixed(5), v: clamp(v * 10 ** (dB / 20), .2, 1), up }; });
}
// The time between two notes of an arpeggio: the page's beat, halved or doubled until it is neither a blur nor a wait. And how long a press has to last before they start: the first of those steps that is no tap.
export const pace = beat => { let T = beat; while (T >= .38) T /= 2; while (T < .19) T *= 2; return T; }, waits = T => T * Math.ceil(HOLD / T - 1e-9);
// Up the strings and back, without saying either end twice. from: the string it starts on.
export function* climb(notes, from = null) { const l = [...notes].sort((a, b) => a.s - b.s), n = l.length; let i = Math.max(0, l.findIndex(q => q.s === from)), d = i === n - 1 && n > 1 ? -1 : 1; for (;;) { yield { ...l[i], low: i === 0 }; if (n < 2) continue; if (i + d < 0 || i + d >= n) d = -d; i += d; } }

// Where on a chart a press lies. w: { x, y } in string gaps, c: the chart.
export function spot(c, w) {
  const g = c.gap, G = c.grip, X = s => c.X(s) / g, top = c.Y(G.from) / g - .5, foot = top + c.rows, q = G.notes.find(q => Math.abs(w.x - X(q.s)) <= NEAR && (w.y > foot ? c.below : q.finger ? Math.abs(w.y - c.Y(q.f) / g) <= NEAR : w.y < top)); if (q) return { note: q };
  const all = G.notes.map(q => X(q.s)), a = Math.min(X(0), X(G.n - 1)), z = Math.max(X(0), X(G.n - 1)); if (w.x < a - EDGE || w.x > z + EDGE) return { beside: true };
  const end = G.notes.find(q => (X(q.s) === Math.min(...all) || X(q.s) === Math.max(...all)) && Math.abs(w.x - X(q.s)) <= EDGE); if (end) return { note: end }; const low = X(G.notes[0].s) <= X(G.notes.at(-1).s) ? a : z; return { paper: true, up: Math.abs(w.x - low) > .6 * (z - a) };
}

// o: { sound([{ s, f, t, v, up, at }]), t in seconds from now or at on the clock, hush(strings, in seconds), drop(strings) what has been asked for and not sounded, open() called when a finger comes down, now() in seconds on the clock that sound uses, or on any other until there is one, beat() in seconds, own: the chart is inside a button that answers a plain press itself, later, clear, notes() what may sound }
export function touch(c, o) {
  const later = o.later ?? setTimeout, clear = o.clear ?? clearTimeout, notes = () => o.notes?.() ?? c.grip.notes, X = s => c.X(s) / c.gap; let p = null;
  const chord = up => { const l = notes(); if (!l.length) return; o.hush?.(c.grip.silent); o.sound(stroke(l, up)); }, one = (q, v = .76, at = null) => { if (q) o.sound([{ s: q.s, f: q.f, t: at == null ? 0 : Math.max(0, at - o.now()), v, up: false, ...(at == null ? {} : { at }) }]); };
  // Notes by themselves, on the clock of the sound, each asked for a little before it is due, so that a busy page does not make it late. What has not sounded when the finger lifts is taken back.
  const start = me => { const T = pace(o.beat()), walk = climb(notes(), me.from ?? null); let due = me.t0 + waits(T), seen = me.t0; if (!notes().length) return; if (me.from != null) walk.next(); const soon = () => Math.max(4, Math.min(60, (due - o.now() - AHEAD + .02) * 1000)), go = () => { if (p !== me || me.runs || me.moved && !me.rolls) return; const now = o.now(); if (Math.abs(now - seen) > .7) due += now - seen; seen = now;      // the first touch of the day starts the sound, and with it another clock
      if (due - now < AHEAD) { if (!me.rolls) { me.rolls = true; if (me.rang) o.hush?.(c.grip.notes.map(q => q.s), Math.max(0, due - now)); else if (!me.said) o.hush?.(c.grip.silent); } const q = walk.next().value; one(q, q.low ? .78 : .68, Math.max(now, due)); due += T; if (due < now) due = now + T; } me.timer = later(go, soon()); }; me.timer = later(go, soon()); };
  const say = me => { if (p !== me || me.said) return; me.said = true; clear(me.gate); me.t0 = o.now(); const w = me.at; if (w.note) { o.hush?.(c.grip.silent); one(notes().find(q => q.s === w.note.s)); me.from = me.last = w.note.s; } else { chord(!!w.up); me.rang = true; } start(me); };
  function down(w, t, kind) { stop(); o.open?.(); const me = p = { at: spot(c, w), x: w.x, x0: w.x, t, last: null, t0: o.now() }; if (o.own || me.at.beside) return start(me);
    // A finger on glass may only want to scroll: it is heard once it rests, leaves or runs. A mouse is heard at once, but for a moment on the paper, where a flick may be starting.
    if (kind === 'touch') me.gate = later(() => say(me), REST); else if (me.at.paper) me.gate = later(() => say(me), GATE); else say(me); }
  // l: every place the pointer has been since the last time, with its moment in milliseconds. Until it crosses a string it is still a press, however the hand shakes.
  function move(l) { const me = p; if (!me) return; const z = l.at(-1), hits = []; let x = me.x, t = me.t; if (Math.abs(z.x - me.x0) * c.gap > SLOP) me.moved = true;
    for (const w of l) { const way = w.x > x ? 1 : -1; for (const q of [...notes()].sort((p, r) => way * (X(p.s) - X(r.s)))) { const at = X(q.s); if (way > 0 ? at > x && at <= w.x : at < x && at >= w.x) if (q.s !== me.last) hits.push({ q, t: t + (w.t - t) * Math.abs(at - x) / (Math.abs(w.x - x) || 1), way }); } if (me.last != null && Math.abs(w.x - X(me.last)) > NEAR * .6) me.last = null; x = w.x; t = w.t; }      // a string that was just plucked is not plucked again until the pick has left it
    const quick = Math.abs(z.x - me.x) / Math.max(.004, (z.t - me.t) / 1000); me.speed = me.speed == null ? quick : .5 * me.speed + .5 * quick; me.x = z.x; me.t = z.t; if (!hits.length) return;
    if (!me.runs) { me.runs = true; clear(me.gate); clear(me.timer); if (me.rolls) o.drop?.(c.grip.notes.map(q => q.s)); if (me.rang || me.rolls) o.hush?.(c.grip.notes.map(q => q.s)); else o.hush?.(c.grip.silent); if (!me.said && !o.own && me.at.note && !hits.some(h => h.q.s === me.at.note.s)) { const q = notes().find(q => q.s === me.at.note.s); if (q) hits.unshift({ q, t: hits[0].t - 12, way: hits[0].way }); } me.said = true; }
    const v = clamp(.52 + .0105 * me.speed, .52, .95), low = X(0) < X(1) ? 1 : -1; let at = 0, was = null; o.sound(hits.map(h => { if (was != null) at += clamp((h.t - was) / 1000, .005, .03); was = h.t; return { s: h.q.s, f: h.q.f, t: +at.toFixed(5), v, up: h.way !== low }; })); me.last = Math.abs(z.x - X(hits.at(-1).q.s)) <= NEAR * .6 ? hits.at(-1).q.s : null; }
  // Says whether anything was played by hand, so that a button under the chart knows that this was no plain press.
  function up() { const me = p; if (!me) return false; if (!o.own && !me.said && !me.rolls) say(me); stop(); return !!(me.runs || me.rolls); }
  function stop() { if (!p) return; clear(p.gate); clear(p.timer); if (p.rolls && !p.runs) o.drop?.(c.grip.notes.map(q => q.s)); p = null; }
  // The keyboard has no place to press: the chord, and if the key is kept down, the notes.
  function key(up_) { stop(); o.open?.(); const me = p = { at: { paper: true, up: up_ }, x: 0, x0: 0, t: 0, t0: o.now() }; say(me); }
  return { down, move, up, stop, key, chord, get playing() { return !!p; } };
}
