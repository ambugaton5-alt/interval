// Hears one note at a time from the microphone, or from MIDI, and says what it is. The sound is measured where it arrives and then forgotten: nothing is kept, nothing leaves this page.
// const ear = await listen({ inst, heard, stop, aim })   from the player's own press. heard(note) or heard(null) as things change, stop(words) when it ends by itself. ear.on, ear.words, ear.stop(), ear.use(inst), ear.aim('play' or 'tune'), ear.at(s, f).
// One ear cannot tell a slipped string from a fretted note, so the player says which they are doing. aim 'play': the neck lights the place they most likely play and names the note, and strings and pegs are never spoken of. aim 'tune': measure open strings and their octave harmonics. Only settled readings reach heard().
// note is { midi, key, s, f, on: [{ key, s, f, others?, hint? }] the place that lights, others: the same pitch elsewhere, cents from true, meant: a note of the key, or on show, tuned: within 8 cents, or 3 while tuning, string: null when playing along, and in tuning { s, n, name, harmonic, off, way } (off in half steps, way 'tighten', 'loosen' or null), words: a few words, empty until the note has settled, said: the same as a sentence, ready to print, sure: enough to draw tuning lines (clear .65 and within 35 cents), clear 0 to 1, level }. In tuning midi is the string's own pitch. A harmonic measures the error an octave above it. A pitch with nowhere to light has on: [] and no key, s or f. It comes about thirty times a second while a note sounds.

// ---- Pitch ----  McLeod's method: how well the last few hundredths of a second line up with themselves, slid along by each possible period. The best slide alone is often an octave too low, so the first good one is taken, and only if the string's upper partials agree.
// Give it low and high (MIDI numbers the instrument can reach): a short range is both quicker and surer. push(samples) returns readings, one every hundredth of a second: { t, midi, clear 0 to 1, level, same: how well the last wave matches the one before it, 1 for a string left to ring }. It uses nothing outside itself, so that its text can be handed to the audio thread.
export function makeDetector(rate, low = 23, high = 88) {
  const hz = m => 440 * 2 ** ((m - 69) / 12), far = Math.ceil(rate / hz(low - 1.5)), near = Math.max(4, Math.floor(rate / hz(high + 1.5))), N = Math.max(1024, Math.ceil(far * 2.5)), HOP = Math.round(rate / 100); let size = 1024; while (size < N + far + 4) size *= 2;
  const ring = new Float32Array(N), under = new Float32Array(N), full = new Float32Array(N), kept = new Float64Array(far + 3), seen = new Int32Array(far + 3), soften = 1 - Math.exp(-2 * Math.PI * hz(low) * 4 / rate), dc = Math.exp(-2 * Math.PI * hz(low) * .3 / rate), re = new Float64Array(size), im = new Float64Array(size), n = new Float64Array(far + 3), cos = new Float64Array(size / 2), sin = new Float64Array(size / 2), flip = new Uint32Array(size); for (let i = 0; i < size / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / size); sin[i] = Math.sin(2 * Math.PI * i / size); } for (let i = 1; i < size; i++) flip[i] = flip[i >> 1] >> 1 | (i & 1 ? size >> 1 : 0);
  const fft = () => { for (let i = 0; i < size; i++) { const j = flip[i]; if (j > i) { let v = re[i]; re[i] = re[j]; re[j] = v; v = im[i]; im[i] = im[j]; im[j] = v; } } for (let h = 1, st = size >> 1; h < size; h *= 2, st >>= 1) for (let a = 0; a < size; a += 2 * h) for (let k = 0, w = 0; k < h; k++, w += st) { const p = a + k, q = p + h, x = re[q] * cos[w] + im[q] * sin[w], y = im[q] * cos[w] - re[q] * sin[w]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } };
  // A guitar's own body thumps near 100 Hz when a string is struck, louder than a soft note, so the bottom is turned down first: a low string is still known by its upper partials. Hiss above the highest note goes too.
  const rum = Math.exp(-2 * Math.PI * Math.min(600, hz(low) * 4) / rate), K = Math.tan(Math.PI * Math.min(6000, hz(high) * 3.5, rate * .4) / rate), nrm = 1 / (1 + Math.SQRT2 * K + K * K), b0 = K * K * nrm, a1 = 2 * (K * K - 1) * nrm, a2 = (1 - Math.SQRT2 * K + K * K) * nrm; let turn = 0, g1 = 0, d1 = 0, x1 = 0, h1 = 0, u1 = 0, u2 = 0, v1 = 0, v2 = 0, at = 0, since = 0, wave = 0, total = 0;
  const hann = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / N)), flat = new Float64Array(far + 3), fade = new Float64Array(far + 3); for (let l = 0; l < far + 3; l++) { let s = 0; for (let i = 0; i + l < N; i++) s += hann[i] * hann[i + l]; fade[l] = s; }
  // The top of a hill, to a fraction of a sample, climbing from i. Null if it wanders off.
  const summit = (f, i, reach) => { const i0 = i; let b = f(i); while (f(i + 1) > b) b = f(++i); while (i > 2 && f(i - 1) > b) b = f(--i); if (Math.abs(i - i0) > reach) return null; const a = f(i - 1), c = f(i + 1), d = a - 2 * b + c, m = d < 0 ? Math.max(-1, Math.min(1, .5 * (a - c) / d)) : 0; return [i + m, b - .25 * (a - c) * m]; };
  // One period of a high note is only a few dozen samples, so count over as many periods as still agree.
  const count = (f, lag, y) => { for (let k = 2; k * lag < Math.min(far, N * .5); k *= 2) { const p = summit(f, Math.round(k * lag), Math.max(1.5, k * lag * .012)); if (!p || p[1] < y * .9) break; lag = p[0] / k; } return lag; };
  // The upper partials of a thick string are a little sharp, so its tuning is read from the sound with its bottom left in, wherever that agrees.
  const deep = l => { if (l < 1 || l >= far + 3) return 0; if (seen[l] === turn) return kept[l]; let s = 0, m = 0; for (let i = 0, j = l; j < N; i++, j++) { const p = full[i], q = full[j]; s += p * q; m += p * p + q * q; } seen[l] = turn; return kept[l] = m > 1e-12 ? 2 * s / m : 0; };
  // Two strings ringing together, C and the G above it, also line up at a third note that nobody played, the C below. It is caught by what it lacks: a string has its own first partial, or on a small microphone at least the second, third and fifth.
  const tone = new Float64Array(size / 2 + 1), part = (lag, k) => { const c = size / lag * k, w = Math.max(1, size / lag * .22); let b = 0; for (let i = Math.ceil(c - w); i <= c + w && i <= size / 2; i++) b = Math.max(b, tone[i]); return Math.sqrt(b); }, real = lag => { const p = [1, 2, 3, 4, 5, 6, 7, 8].map(k => part(lag, k)), m = Math.max(...p) * .04; return p[0] > m || p[1] > m && p[2] > m && (p[4] > m || p[6] > m); };
  const measure = () => {
    let e = 0; for (let i = 0; i < N; i++) { const v = ring[(at + i) % N]; re[i] = v; im[i] = v * hann[i]; e += v * v; } if (e < 1e-10) return [0, 0]; re.fill(0, N); im.fill(0, N); fft();
    // Two answers from one transform. n is the plain one, true to a hair but easily led by one loud partial: the thump of a guitar's body, or a string whose octave rings louder than its note. flat hears every partial nearly alike, so it knows which note they all belong to.
    for (let i = 0; i <= size / 2; i++) { const j = (size - i) % size, a = re[i], b = im[i], c = re[j], d = im[j]; re[i] = re[j] = ((a + c) ** 2 + (b - d) ** 2) / 4; tone[i] = ((b + d) ** 2 + (a - c) ** 2) / 4; im[i] = im[j] = tone[i] ** .3; } fft();
    let m = 2 * e; for (let l = 0; l < far + 3; l++) { if (l) { const p = ring[(at + l - 1) % N], q = ring[(at + N - l) % N]; m -= p * p + q * q; } n[l] = m > 1e-12 ? 2 * re[l] / size / m : 0; flat[l] = im[l] / im[0] * fade[0] / fade[l]; }
    let l = 1, best = 0, even = 0; const peaks = []; while (l < far && n[l] > 0) l++; while (l < far) { while (l < far && n[l] <= 0) l++; let p = l; while (l < far && n[l] > 0) { if (n[l] > n[p]) p = l; l++; } if (p >= near && p < far && p > 1 && n[p] >= n[p - 1] && n[p] >= n[p + 1]) { const [x, y] = summit(l => n[l], p, 1) ?? [p, n[p]]; peaks.push([x, y, Math.max(flat[p - 1], flat[p], flat[p + 1])]); best = Math.max(best, y); } }
    for (l = 1; l < far && flat[l + 1] < flat[l];) l++; for (; l < far; l++) if (l >= near && flat[l] > even && flat[l] >= flat[l - 1] && flat[l] >= flat[l + 1]) even = flat[l]; const first = peaks.find(p => p[1] >= best * .6 && p[2] >= even * (p[0] > rate / 100 ? .84 : .88));      // the lowest strings are the stiffest, and their waves match one another a little less
    if (!first || !real(first[0])) return [0, 0];
    let [lag, y] = first; turn++; for (let i = 0; i < N; i++) full[i] = under[(at + i) % N]; const base = summit(deep, Math.round(lag), Math.max(1.5, lag * .02)); lag = base && base[1] > .9 ? count(deep, ...base) : count(l => n[l], lag, y); return [69 + 12 * Math.log2(rate / lag / 440), Math.max(0, Math.min(1, y))];
  };
  // How loud it is, and how like the wave before it the last wave is. A low string moves in slow, separate pushes, up to three hundredths of a second apart, so its loudness holds still only when it is taken over whole waves: over the longest wave there is, until the note is known. A string picked again starts a new wave in the middle of the old one, and for that moment the two do not match.
  const back = j => ring[(at + N - j) % N], body = (midi, clear) => {
    if (clear > .8) wave = rate / hz(midi); const w = clear > .8 ? Math.round(Math.ceil(HOP / wave) * wave) : far; let e = 0; for (let j = 1; j <= w; j++) e += back(j) ** 2; const level = Math.sqrt(e / w); if (!wave) return [level, 1];
    const gap = Math.round(Math.max(1, Math.floor(HOP / wave)) * wave), span = Math.min(N - gap, Math.max(HOP, Math.round(wave))); let s = 0, m = 1e-12; for (let j = 1; j <= span; j++) { const p = back(j), q = back(j + gap); s += p * q; m += p * p + q * q; } return [level, 2 * s / m];
  };
  return { size: N, hop: HOP, push(block) {
    const out = []; for (let i = 0; i < block.length; i++) {
      const x = block[i], h = rum * (h1 + x - x1); g1 = dc * (g1 + x - x1); d1 += (g1 - d1) * soften; under[at] = d1; x1 = x; h1 = h; const v = b0 * (h + 2 * u1 + u2) - a1 * v1 - a2 * v2; u2 = u1; u1 = h; v2 = v1; v1 = v; ring[at] = v; at = (at + 1) % N; total++;
      if (++since >= HOP) { since = 0; const [midi, clear] = total < N * .6 ? [0, 0] : measure(), [level, same] = body(midi, clear); out.push({ t: total / rate, midi, clear, level, same }); }
    } return out; } };
}

// ---- From readings to notes ----  A note is only believed after four hundredths of a second of agreement, so the first instant of a pluck cannot flash an octave away. A jump of an octave or a twelfth with no new pluck behind it is a string fading into its own overtones, and has to last half a second to be believed.
export function makeTracker() {
  const past = [], like = []; let on = null, maybe = null, floor = .0008, lull = 9, rest = 9, wait = 0, hit = -9, hits = 0, cut = -9, was = 0, peak = 0, seen = -9, soft = 0, hi = 0, lo = 9, still = 0;
  return r => {
    // A pluck shows as a jump in loudness, or, when a ringing string is picked again, as a wave that breaks off and starts anew with a fair part of its strength. It is counted once: while it still swells only its loudest moment is kept, and the next one is measured from there. Far below the last pluck there is only its tail, which trembles.
    const same = r.same ?? 1, usual = like.length > 2 ? like.slice().sort((a, b) => a - b)[like.length >> 1] : 0, mends = same > like.at(-1), swells = r.t - hit < .065; like.push(same); if (like.length > 5) like.shift();
    if (swells) { past.splice(0, 9, Math.max(r.level, ...past)); peak = Math.max(peak, past[0]); } else { past.push(r.level); if (past.length > 16) past.shift(); if (r.t - cut > .05 && same < .8 && same < usual - .2) { cut = r.t; was = Math.max(...past.slice(-4)); } }
    const before = Math.min(...past.slice(0, -2)), loud = r.level > Math.max(.0009, floor * 2.2), jumps = r.level > Math.max(before * 1.7, peak * .1), anew = r.t > cut && r.t - cut < .05 && mends && r.level > Math.max(was * .35, peak * .25); if (loud && !swells && (jumps || anew)) { hit = r.t; hits++; cut = -9; past.length = 0; peak = Math.max(r.level, peak * .5); }
    if (!on) { peak *= .99; lull = Math.min(lull, r.level); if (++wait > 100) { floor = Math.min(lull, rest); rest = lull; lull = 9; wait = 0; } floor = Math.max(.0004, Math.min(floor, r.level)); }      // the room is as loud as its quietest moment in the last two seconds; while a note sounds, that waits
    // A string always dies away. A sound that has kept its strength for three seconds is a fan or a mains hum, and becomes part of the room.
    soft += (r.level - soft) * .2; if (on) { if (++still > 20) { hi = Math.max(hi, soft); lo = Math.min(lo, soft); } if (hi > lo * 1.35) { still = 21; hi = lo = soft; } if (still > 320) { floor = soft; on = maybe = null; hit = -9; } } if (!on) { still = 0; hi = 0; lo = 9; }
    const good = r.clear > (on ? .8 : .87) && (loud || on && r.level > floor * 1.3), fresh = r.t - hit < 1;
    if (good) {
      if (on && Math.abs(r.midi - on.note) < .65) { seen = r.t; maybe = null; on.last.push(r.midi); if (on.last.length > 9) on.last.shift(); }
      else { const near = maybe && Math.abs(r.midi - maybe.midi) < .45; maybe = near ? { ...maybe, midi: maybe.midi + (r.midi - maybe.midi) * .4, last: [...maybe.last, r.midi].slice(-9), n: maybe.n + 1, miss: 0 } : { midi: r.midi, last: [r.midi], n: 1, miss: 0 };
        const jump = on ? Math.abs(Math.round(maybe.midi) - on.note) : 0, ghost = [12, 19, 24, 28, 31].includes(jump) && r.t - hit > .25, need = !on ? fresh ? 5 : 14 : ghost ? 50 : 5; if (maybe.n >= need) { on = { note: Math.round(maybe.last.slice().sort((a, b) => a - b)[maybe.last.length >> 1]), last: maybe.last }; maybe = null; seen = r.t; } }
    } else if (maybe && ++maybe.miss > 2) maybe = null;
    if (on && r.t - seen > .14) on = null; if (!on) return { t: r.t, note: null, level: r.level, clear: r.clear, hits };
    const m = on.last.slice().sort((a, b) => a - b), mid = m.length % 2 ? m[m.length >> 1] : (m[m.length / 2] + m[m.length / 2 - 1]) / 2; return { t: r.t, note: on.note, cents: 100 * (mid - on.note), level: r.level, clear: r.clear, hits };
  };
}

// ---- The neck ----
const lowest = (i, s) => Math.max(i.capo || 0, i.starts?.[s] || 0), openPitch = (i, s) => i.midi[s] + lowest(i, s), everywhere = i => i.midi.flatMap((m, s) => Array.from({ length: Math.max(0, i.frets - lowest(i, s) + 1) }, (_, k) => ({ s, f: lowest(i, s) + k, midi: m + lowest(i, s) + k })));
// What to listen for: every place on the neck, and two half steps under the lowest string, because a string that has slipped is just when a player needs an ear.
export const range = i => { const p = everywhere(i).map(x => x.midi); return [Math.min(...p) - 2, Math.max(...p)]; };

// ---- From a pitch to a place ----  The same pitch lives in several places, and only the hand can say which. A hand is the fret of its first finger. It covers four frets, and one more either way at a stretch; an open string is free while it is near the nut; the next string costs little, moving costs more the further it goes, and a place that is not in front costs most of a move.
// Every hand that could have played what was heard is followed at once, and the cheapest history wins, so a later note can put right where the hand was thought to be. What pitch alone cannot settle falls on the cheapest beginning, and that is the nut, or the box or grip in front.
const FINGER = [.5, .04, .05, .06, .1, .5], ASIDE = 1.2;      // from one fret behind the first finger to four in front of it. Fretting costs a hair more than an open string beside it, and the little finger a hair more again.
export function makeHand(i) {
  const nut = (i.capo || 0) + 1, at = new Map(); for (const p of everywhere(i)) at.set(p.midi, [...(at.get(p.midi) ?? []), p]); let ways, box, last;
  const reach = (h, p) => p.f === lowest(i, p.s) ? Math.min(2, Math.max(0, h - nut - 2) * .4) : FINGER[p.f - h + 1] ?? Infinity, start = h => { ways = [{ h, s: null, c: 0 }]; last = null; }; start(nut);
  // What the view puts in front: the box, where the rest of the neck is set back, or else whatever is raised. When it is one hand wide the hand is taken to be there, and a new one brings it along.
  const look = marks => { const back = marks.some(n => n.role === 'rest'), front = marks.filter(n => back ? n.role !== 'rest' : n.solid && !n.dim), f = front.map(n => n.f).filter((f, k) => f > lowest(i, front[k].s)), a = Math.min(...f), z = Math.max(...f), now = f.length && z - a < 7 ? a + ' ' + z : null; if (now && now !== box) start(Math.max(nut, a)); box = now; return new Set(front.map(n => n.s * 32 + n.f)); };
  const keep = all => { const least = Math.min(...all.map(w => w.c)); ways = all.filter(w => w.c < least + 4); for (const w of ways) w.c -= least; return ways.reduce((b, w) => w.c < b.c - 1e-9 || w.c < b.c + 1e-9 && w.f < b.f ? w : b); };
  return {
    // The place for a pitch, first, and then its other places.
    find(midi, marks = []) {
      const all = at.get(midi) ?? [], front = look(marks); if (!all.length) return []; if (last?.midi !== midi) {      // the same note again says nothing new
        const next = []; for (const p of all) for (let h = nut; h <= i.frets; h++) { const r = reach(h, p); if (r === Infinity) continue; let c = Infinity; for (const w of ways) c = Math.min(c, w.c + (w.h === h ? 0 : .8 + .1 * Math.abs(w.h - h)) + (w.s == null || w.s === p.s ? 0 : .04 * Math.min(3, Math.abs(w.s - p.s)))); next.push({ h, s: p.s, f: p.f, c: c + r + (front.has(p.s * 32 + p.f) ? 0 : ASIDE) }); }
        const best = keep(next); last = { midi, s: best.s, f: best.f };
      } return [...all].sort((a, b) => (b.s === last.s && b.f === last.f) - (a.s === last.s && a.f === last.f));
    },
    // The player has shown where the hand is. The first finger most likely, though it may be another.
    at(s, f, marks = []) { look(marks); ways = []; for (let h = nut; h <= i.frets; h++) { const c = reach(h, { s, f }) + (h === f ? 0 : .3); if (c < Infinity) ways.push({ h, s, f, c }); } keep(ways); last = { midi: i.midi[s] + f, s, f }; }
  };
}

// ---- One player, heard over time ----  hear() takes each reading as it comes, and null when it stops, and gives back the note as listen() reports it. It needs no page, so tools/more.cjs can play it every note of every neck.
const LETTER = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], FINE = .08, TRUE = .03, LOOSE = .05, FAR = 2.5, ASKED = 3.5, NOWHERE = { key: null, s: null, f: null };
const amount = x => x < .5 ? 'a little' : x < .8 ? 'nearly half a step' : x < 1.2 ? 'half a step' : x < 1.7 ? 'more than half a step' : x < 2.3 ? 'a whole step' : 'more than a whole step';
export function makeSense({ inst, notes = null, key = null, midi = false, name = null, aim = 'play' }) {
  let hand = makeHand(inst), tuning, was, peg, asked; const forget = () => { was = peg = asked = null; }, call = m => name?.(m) ?? LETTER[((m % 12) + 12) % 12], marks = () => notes?.() ?? [], lit = p => ({ key: p.s * 32 + p.f, s: p.s, f: p.f }), to = which => { tuning = !midi && which === 'tune'; forget(); }; to(aim);
  // Told nothing of the key or the marks, the ear takes every note as meant.
  const known = note => { const all = [...(key?.() ?? []), ...marks().map(n => n.midi)]; return !all.length || all.some(m => (m - note) % 12 === 0); };
  // Keep the same choice for the life of this note. The stage passes only the lit place to the hands,
  // so carry its alternatives with it. They get ink, never a light. Explain the rings once per Listen.
  let explained = false;
  const locate = m => {
    const [first, ...rest] = hand.find(m, marks()), others = rest.map(lit);
    if (!first) return { ...NOWHERE, on: [], others };
    const p = lit(first), lead = { ...p, others };
    if (others.length && !explained) { lead.hint = 'The bold ring is my best guess. Double rings show the same pitch.'; explained = true; }
    return { ...p, on: [lead], others };
  };
  // Playing along: the place, the name, and how true it is.
  const along = (pitch, soft, settled) => {
    const m = was.note, c = soft - m, off = Math.abs(c), place = was.places ??= locate(m), words = midi ? off <= FINE ? '' : c < 0 ? 'bent down' : 'bent up' : !settled ? '' : off <= FINE ? 'in tune' : off <= .35 ? `a little ${c < 0 ? 'flat' : 'sharp'}` : 'between two notes';
    return { midi: m, ...place, cents: pitch - m, meant: was.meant ??= known(m), tuned: midi ? !words : words === 'in tune', string: null, words, said: words === 'between two notes' ? `This is between ${call(Math.floor(soft))} and ${call(Math.ceil(soft))}.` : `This is ${call(m)}${words && ', ' + words}.` };
  };
  // Tuning: the open string a pitch belongs to. The one the player asked for, or the one whose peg is being turned, struck again while its pitch creeps, or the nearest. Between two, the higher: strings slip down far more often than they climb.
  const which = (pitch, t) => {
    const off = s => Math.abs(pitch - openPitch(inst, s)), octave = s => Math.abs(pitch - openPitch(inst, s) - 12) <= .35 + 1e-9;
    if (asked != null && off(asked) > ASKED && !octave(asked)) asked = null;
    if (asked != null) return asked;
    const all = inst.midi.map((_, s) => s), least = Math.min(...all.map(off));
    // A 12th-fret harmonic uses the same 35-cent window as the tuning lines. Prefer an open note within
    // a semitone, including an exact overlap such as the two Ds in Drop D.
    const harmonic = least > 1 ? all.find(octave) : null;
    if (harmonic != null) return harmonic;
    if (peg && t - peg.t < 12 && Math.abs(pitch - peg.pitch) < .6 && off(peg.s) <= FAR) return peg.s;
    return least > FAR ? null : all.filter(s => off(s) < least + .2).reduce((a, b) => openPitch(inst, b) > openPitch(inst, a) ? b : a);
  };
  const open = (pitch, soft, settled, t) => {
    // A ringing string stays the same string while its peg is turned, within reason.
    if (!settled || was.s == null || Math.abs(soft - was.target) > (was.harmonic ? .5 : ASKED)) {
      was.s = which(soft, t);
      if (was.s != null) {
        const base = openPitch(inst, was.s);
        was.harmonic = soft - base > ASKED;
        was.target = base + (was.harmonic ? 12 : 0);
      }
    }
    const s = was.s, m = s == null ? Math.round(soft) : openPitch(inst, s);
    if (s == null) return { midi: m, ...NOWHERE, on: [], others: [], cents: pitch - m, meant: false, tuned: false, string: null, words: settled ? 'play one open string at a time' : '', said: settled ? `This is ${call(m)}. Play one open string at a time.` : '' };
    const { harmonic, target } = was;
    // Never carry a previous direction across a reading of zero cents.
    const off = Math.abs(pitch - target) < .005 ? 0 : soft - target;
    const own = was.own = Math.abs(off) <= (was.own ? LOOSE : TRUE) + 1e-9;
    peg = { s, pitch: soft, t }; if (settled && own && asked === s) asked = null;
    const p = lit({ s, f: lowest(inst, s) }), string = { s, n: inst.midi.length - s, name: inst.names?.[s] ?? LETTER[((inst.midi[s] % 12) + 12) % 12], harmonic, off: Math.round(off * 100) / 100, way: !settled || own ? null : off < 0 ? 'tighten' : 'loosen' };
    const words = settled ? `string ${string.n}, ${string.name}${harmonic ? ' harmonic' : ''}: ${own ? 'in tune' : `${amount(Math.abs(off))} ${off < 0 ? 'flat, tighten' : 'sharp, loosen'}`}` : '';
    return { midi: m, ...p, on: [p], others: [], cents: pitch - target, meant: true, tuned: settled && own, string, words, said: words ? `S${words.slice(1)}.` : '' };
  };
  return {
    use(i) { inst = i; hand = makeHand(i); forget(); }, aim: to,
    at(s, f) { if (!(f >= lowest(inst, s) && f <= inst.frets)) return; if (!tuning) return hand.at(s, f, marks()); if (f === lowest(inst, s)) { asked = s; peg = null; } was = null; },
    hear(h) {
      if (!h || h.note == null) { if (was) forget(); return null; }
      const t = h.t ?? 0, pitch = h.note + h.cents / 100, struck = !was || was.hits !== h.hits || tuning && Math.abs(pitch - was.pitch) > .6;      // a pluck while another string still rings can go uncounted, but no peg leaps like that between two readings
      if (struck || !tuning && was.note !== h.note) was = { hits: h.hits, from: t, at: t, soft: pitch, began: struck ? t : was.began }; was.note = h.note; was.pitch = pitch;
      // A long attack can still be moving. Start the tuning wait afresh if
      // the pitch strays four cents from its anchor or the signal breaks up.
      if (tuning && (h.clear < .8 || was.anchor == null || Math.abs(pitch - was.anchor) > .04)) {
        was.from = t; was.anchor = was.soft = pitch; was.own = false;
      }
      // The figures are eased, so that the words stand still, though quickly at first, because a plucked string starts a little sharp. MIDI is exact.
      was.soft += (pitch - was.soft) * (midi ? 1 : t - was.began < .12 ? .5 : 1 - Math.exp((was.at - t) / .25)); was.at = t; const settled = t - was.from >= .4, n = tuning ? open(pitch, was.soft, settled, t) : along(pitch, was.soft, settled);
      return { ...n, from: was.from, cents: Math.round(n.cents * 1000) / 10, clear: h.clear, level: h.level, sure: h.clear >= .65 && Math.abs(n.cents) <= .35 };
    }
  };
}

// For the page to say beside Listen, one for each way.
export const HINT = { play: 'Play one note at a time, and the neck lights where it most likely is.', tune: 'Pluck one open string at a time. To choose which, press its open place on the neck.' };

export const TROUBLE = { NotAllowedError: 'The browser is keeping the microphone closed. Allow it beside the address, then press Listen again.', NotFoundError: 'No microphone here yet. Plug one in, then press Listen again.', NotReadableError: 'Another program is holding the microphone. Close it there, then press Listen again.', press: 'Press Listen to start. It never starts by itself.', midi: 'This browser does not speak MIDI. The microphone will do the job.', gone: 'The microphone went away, so I have stopped listening.', hidden: 'I stop listening when you leave the page. Press Listen to carry on.' };
const worklet = () => `const makeDetector=${makeDetector};const makeTracker=${makeTracker};registerProcessor('face-ear',class extends AudioWorkletProcessor{constructor(o){super();this.on=true;this.n=0;this.tune(o.processorOptions);this.port.onmessage=m=>{if(m.data==='stop')this.on=false;else this.tune(m.data)}}
tune({low,high,channel}){if(low!=null){this.low=low;this.high=high}if(channel!==undefined)this.want=channel;this.d=makeDetector(sampleRate,this.low,this.high);this.k=makeTracker();this.was=null}
pick(all){const e=this.e=this.e&&this.e.length===all.length?this.e:all.map(()=>0);all.forEach((x,c)=>{let s=0;for(let j=0;j<x.length;j++)s+=x[j]*x[j];e[c]+=(s/x.length-e[c])*.05});let c=this.ch||0;if(this.want!=null&&this.want<all.length)c=this.want;else{if(c>=all.length)c=0;all.forEach((_,k)=>{if(e[k]>e[c]*6.3&&e[k]>1e-6)c=k})}if(c!==this.ch||this.of!==all.length){this.ch=c;this.of=all.length;this.k=makeTracker();this.d=makeDetector(sampleRate,this.low,this.high);this.port.postMessage({channel:c,of:all.length})}return c}
process(i){if(!this.on)return false;const all=i[0]||[],x=all.length>1?all[this.pick(all)]:all[0];if(x)for(const r of this.d.push(x)){const h=this.k(r);if(h.note!==this.was||++this.n>=3){this.was=h.note;this.n=0;this.port.postMessage(h)}}return true}})`;

// inst is what model.js calls the instrument: { n, frets, capo, midi[], starts[], names[] }. Optional: source 'mic' or 'midi'; aim 'play' or 'tune' (MIDI has no pegs, so it only plays along); notes() the marks on show, which say where the hand probably is; key() the pitch classes of the key, 0 for C; name(midi) what the page calls a note, so that said spells it as the neck does; busy() true while the page itself is sounding, so that it does not listen to its own speaker.
// ear.at(s, f) tells it of a place the player has just pressed on the neck: playing along, that is where the hand is now; tuning, an open place chooses the string to measure against.
// input says which sound input to use: { id, channel } as the player chose them, either left out for automatic. An audio interface is taken before the microphone of a laptop or a webcam, and of its inputs the loudest. put(what) hears of it: { id, label, channel, of, inputs: [{ id, label }], note }. a4 is the player's concert pitch.
const INTERFACE = /minifuse|arturia|scarlett|focusrite|clarett|audient|\bevo\b|\bid\d+\b|motu|\bm[24]\b|steinberg|\bur\d|presonus|audiobox|studio ?\d|\bumc|behringer|\bssl\b|apollo|universal audio|\bvolt\b|irig|line ?6|helix|pod go|katana|zoom|tascam|roland|rubix|komplete audio|mackie|onyx|\bag0\d|apogee|duet|quartet|interface|usb audio codec/i, NOTLINE = /built-?in|macbook|imac|iphone|ipad|airpods|headset|hands-?free|webcam|camera|array|realtek/i;
export const lineLike = label => INTERFACE.test(label || '') && !NOTLINE.test(label || ''), plainLabel = label => String(label || '').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, '').replace(/^(Default|Communications)\s*-\s*/i, '').trim();
// strokes(t, v), with share: the page's own audio clock. Then no notes are read at all, only the instant of every stroke of a strum, in that clock's seconds (rhythm/strokes.js).
const added = new WeakSet();
export async function listen({ inst, heard = () => {}, strokes = null, share = null, stop = null, source = 'mic', aim = 'play', notes = null, key = null, name = null, busy = null, input = {}, put = () => {}, a4 = 440 }) {
  const sense = makeSense({ inst, notes, key, name, aim, midi: source === 'midi' }), ear = { on: false, source, words: '', use(i) { inst = i; tell(null); sense.use(i); if (node) { const [low, high] = range(i); node.port.postMessage({ low, high }); } }, aim(which) { tell(null); sense.aim(which); }, at(s, f) { sense.at(s, f); }, stop() { end(''); } }; let stream, ctx, node, midi, link, over = false, was = false, off = 12 * Math.log2(a4 / 440); ear.pitch = v => { tell(null); off = 12 * Math.log2(v / 440); }; ear.channel = c => node?.port.postMessage({ channel: c });
  const true_ = h => { if (!h || h.note == null || !off) return h; const p = h.note + h.cents / 100 - off, note = Math.round(p); return { ...h, note, cents: (p - note) * 100 }; }, tell = h => { if (over) return; const n = sense.hear(busy?.() ? null : true_(h));
    // Stage keeps ear.last for a redraw. One release must clear that too.
    const live = n?.said === '' ? null : n;
    if (live || was) { ear.last = live; heard(live); } was = !!live; };
  const away = () => { if (document.hidden) end(TROUBLE.hidden); }, leave = () => end('');
  const end = words => { if (over) return; if (was) { was = false; ear.last = null; heard(null); } over = true; ear.on = false; ear.words = words; document.removeEventListener('visibilitychange', away); removeEventListener('pagehide', leave); if (stop?.removeEventListener) stop.removeEventListener('abort', leave); if (node) { node.port.onmessage = null; node.port.postMessage('stop'); node.disconnect(); } link?.disconnect(); for (const t of stream?.getTracks() || []) { t.onended = null; t.stop(); } if (ctx && ctx !== share && ctx.state !== 'closed') ctx.close().catch(() => {}); if (midi) { midi.onstatechange = null; for (const i of midi.inputs.values()) { i.onmidimessage = null; i.close?.(); } } if (words && typeof stop === 'function') stop(words); };
  const fail = words => { end(words); return ear; }; if (navigator.userActivation && !navigator.userActivation.isActive) return fail(TROUBLE.press); if (stop?.addEventListener) { if (stop.aborted) return fail(''); stop.addEventListener('abort', leave); } document.addEventListener('visibilitychange', away); addEventListener('pagehide', leave);
  if (source === 'midi') {
    if (!navigator.requestMIDIAccess) return fail(TROUBLE.midi); try { midi = await navigator.requestMIDIAccess({ sysex: false }); } catch { return fail(TROUBLE.midi); } if (over) { over = false; return fail(''); }
    const down = []; let bend = 0, hits = 0; const say = () => { const d = down.at(-1); tell(d ? { note: d.note, cents: bend, clear: 1, level: d.vel, hits: d.hit } : null); };
    const take = e => { const [st, a, b] = e.data, kind = st & 0xf0; if (kind === 0x90 && b) { const i = down.findIndex(d => d.note === a); if (i >= 0) down.splice(i, 1); down.push({ note: a, vel: b / 127, hit: ++hits }); say(); } else if (kind === 0x80 || kind === 0x90) { const i = down.findIndex(d => d.note === a); if (i >= 0) { down.splice(i, 1); say(); } } else if (kind === 0xe0) { bend = ((b << 7 | a) - 8192) / 8192 * 200; say(); } else if (kind === 0xb0 && (a === 120 || a === 123)) { down.length = 0; say(); } };
    const plug = () => { let n = 0; for (const i of midi.inputs.values()) if (i.state !== 'disconnected') { i.onmidimessage = take; n++; } if (!n && down.length) { down.length = 0; say(); } ear.words = n ? '' : 'No MIDI instrument yet. Plug one in and play.'; }; midi.onstatechange = plug; plug(); ear.on = true; return ear;
  }
  const ask = id => navigator.mediaDevices.getUserMedia({ audio: { ...(id ? { deviceId: { exact: id } } : {}), echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 } }, video: false }), told = {}, say_ = more => put(Object.assign(told, more));
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NotFoundError' }; let note = '';
    try { stream = await ask(input.id); } catch (e) { if (!input.id || !['OverconstrainedError', 'NotFoundError'].includes(e?.name)) throw e; note = `${input.label || 'The input you chose'} isn’t plugged in, so this is another one.`; stream = await ask(); }
    // The names of the inputs can only be read once one is open. The first time, an audio interface is taken before whatever the computer calls its default.
    const all = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'audioinput' && d.deviceId !== 'communications'), of = s => s.getAudioTracks()[0]?.getSettings?.().deviceId; let here = all.find(d => d.deviceId === of(stream)) ?? all.find(d => d.deviceId === 'default') ?? all[0];
    if (!input.id && !over) { const line = all.find(d => d.deviceId !== 'default' && lineLike(d.label)); if (line && line.deviceId !== here?.deviceId && !lineLike(here?.label)) { const other = await ask(line.deviceId).catch(() => null); if (other) { for (const t of stream.getTracks()) t.stop(); stream = other; here = line; } } }
    if (over) { for (const t of stream.getTracks()) t.stop(); return ear; } say_({ id: here?.deviceId ?? '', label: plainLabel(here?.label) || 'Microphone', line: lineLike(here?.label), inputs: all.filter(d => d.deviceId !== 'default' || all.length === 1).map(d => ({ id: d.deviceId, label: plainLabel(d.label) || 'Microphone' })), note });
    for (const t of stream.getTracks()) t.onended = () => end(TROUBLE.gone); ctx = strokes ? share : new AudioContext({ latencyHint: 'interactive' }); if (!added.has(ctx)) { const code = strokes ? (await import('./rhythm/strokes.js')).worklet() : worklet(), url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); try { await ctx.audioWorklet.addModule(url); added.add(ctx); } finally { URL.revokeObjectURL(url); } } if (over) return ear; if (ctx.state === 'suspended') await ctx.resume(); if (over) return ear;
    const [low, high] = range(inst); node = new AudioWorkletNode(ctx, strokes ? 'face-strokes' : 'face-ear', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'max', processorOptions: { low, high, channel: input.channel ?? null } }); node.port.onmessage = m => 'channel' in m.data ? say_(m.data) : strokes ? strokes(m.data.t, m.data.v) : tell(m.data); node.onprocessorerror = () => end(TROUBLE.gone); link = ctx.createMediaStreamSource(stream); link.connect(node); ear.on = true; return ear;
  } catch (e) { return over ? ear : fail(TROUBLE[e?.name] ?? TROUBLE.NotFoundError); }
}
