// band polish v1 (1 Dec 2026): the fourth bar of each four-bar phrase. Only pop, neo-soul, lo-fi and synth-pop had a
// variation (drumsB); every other style played the same bar until a section ended, which is what makes a backing track
// sound like a loop. Each style now turns its phrase round the way its drummers do: a kick or snare pickup into the
// one, an open hat on the last "and", a comping snare and a dropped bomb in jazz, a rim pickup in a one-drop, a
// timbale or bodhrán flourish. Only the lanes that change are written; a section's last bar still takes the fill.
// The table is turns.json (3 KB), fetched when the band is first asked to play (ensureTurns), so the page's first load
// does not carry it; if it cannot be fetched the grooves play as they did.
let turnsState = 0, turnsP = null;
function ensureTurns() {
  if (!turnsP) {
    turnsState = 1;
    const got = fetch(new URL('turns.json?v=@@HASH:turns.json@@', document.baseURI).href).then((r) => (r.ok ? r.json() : {}))
      .then((T) => { for (const id in T) if (STYLES[id] && !STYLES[id].drumsB) STYLES[id].drumsB = T[id]; }).catch(() => {});
    // band moments v1: what a band may do of its own accord (moments.js: the table and Jam's director, 9 KB) comes the
    // same way; without it the band plays as written
    // (?v=2: bump it when the page asks the file for something new. Its name carries no hash, F-023, so a browser may
    // hold an older copy.)
    const mo = new Promise((res) => { if (window.IntervalMoments) return res(); const sc = document.createElement('script'); sc.src = new URL('moments.js?v=3', document.baseURI).href; sc.onload = sc.onerror = res; document.head.appendChild(sc); })
      .then(() => { const M = window.IntervalMoments; if (M && M.table && M.table.pat && M.table.who) MOMENTS = M.table; }).catch(() => {});
    // bass rigs v1: each style's bass rig (bassrigs.json) comes the same way; without it the bass plays its old chain
    const br = fetch(new URL('bassrigs.json?v=@@HASH:bassrigs.json@@', document.baseURI).href).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.rigs && j.for) BASSRIGS = j; }).catch(() => {});
    // never hold Play for it: four seconds at most, and a late arrival still lands for the next play
    // Music Brain v2: late-loaded alongside moments.js (0 bytes on first load, ADR-029/ADR-053)
    const mb = new Promise((res) => { if (window.IntervalBrain) return res(); const sc = document.createElement('script'); sc.src = new URL('music-brain.js?v=@@HASH:music-brain.js@@', document.baseURI).href; sc.onload = sc.onerror = res; document.head.appendChild(sc); }).catch(() => {});
    turnsP = Promise.race([Promise.all([got, mo, br, mb]), new Promise((r) => setTimeout(r, 4000))]).then(() => { turnsState = 2; });
  }
  return turnsP;
}
const turnsReady = () => turnsState === 2;
let MOMENTS = null;
const moments = (set) => (set !== undefined ? (MOMENTS = set) : MOMENTS);
let BASSRIGS = null;
const bassRigs = (set) => (set !== undefined ? (BASSRIGS = set) : BASSRIGS);


return { ensureTurns, turnsReady, moments, bassRigs, FILL_FAMILY, FILL_TRAITS, GENRE_FILLS, fillFamily, fillPattern, METERS, VEL, STYLES, METER_GROOVES, ARP, TRAVIS, BUILD_FILLS, SOFT_FILLS, DRUM_FILLS, GTR_VOICES, GTR_PARTS, BASS_VOICES, KEYS_VOICES, KEYS_PARTS, SYNTH_VOICES, SYNTH_PARTS, SYNTHS, MACHINES, VOICE_GROUPS, VOICE_HIDDEN, VOICE_ALIAS, synthRole, KITS, KIT_ALIAS, BUSY };
})();
__mods["arranger"] = (() => {
// The arranger (performance compiler): song + style + seed → a deterministic list of
// timed performance events for the engine, plus a timeline for the UI.
// Same input → same events → same hash. "Tight" feel adds no timing or velocity changes.

const { chordPcs, chordName, guitarGrip, ukuleleGrip, powerGrip, gripNotes, keysVoicing, bassNote, mod12, STANDARD_TUNING, activeGuitarTuning, activeUkeTuning, QUALITIES, tonicPc } = __mods["theory"];
const { STYLES, METERS, METER_GROOVES, VEL, ARP, TRAVIS, DRUM_FILLS, BUILD_FILLS, SOFT_FILLS, SYNTHS, VOICE_ALIAS, synthRole, fillFamily, fillPattern, moments, FILL_FAMILY } = __mods["styles"];
const { MODES } = __mods["theory"];

// ── the synth player's lines (synth engine v1) ──
// Calls and answers are written for a four-beat bar, in beats: [onset, length]. A section keeps one motif, so its hook
// comes back; each bar fits it to its own chord.
const SYN_CALLS = [
  [[0, 0.5], [0.5, 0.5], [1, 1], [2, 1.5]], [[0, 0.75], [0.75, 0.25], [1, 0.5], [1.5, 1.5]], [[0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 2]],
  [[0, 1.5], [1.5, 0.5], [2, 2]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 1]], [[0, 0.5], [1, 0.5], [1.5, 1], [3, 0.5], [3.5, 0.5]],
];
const SYN_ANSWERS = [
  [[2, 0.5], [2.5, 0.5], [3, 1]], [[2.5, 0.5], [3, 0.5], [3.5, 0.5]], [[2, 0.25], [2.25, 0.25], [2.5, 0.5], [3, 1]],
  [[1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.75]], [[2, 0.75], [2.75, 0.25], [3, 1]], [[2.5, 0.25], [2.75, 0.25], [3, 0.25], [3.25, 0.75]],
];
// scale steps from the first note (the last note always lands on a chord tone)
const SYN_CONTOURS = [[0, 1, 2, 1, 0], [0, -1, -2, -1, 0], [2, 1, 0, -1, -2], [0, 2, 1, 3, 2], [0, 0, 1, -1, 0], [4, 3, 2, 1, 0], [0, 1, 0, -2, -1], [0, 2, 4, 3, 2]];
// riffs: chord-tone roles over the bar, as in the bass patterns (R root, 3 third, 5 fifth, 8 octave, b seventh, 6, 9, 4 from the scale)
const SYN_RIFF = { low: 'R.....5.....8...', mid: 'R..5..8.R..5..3.', high: 'R.58.R5.8.R.5.3.' };
// where each kind of synth sounds, and how much of a bass line slides (a mono synth glides into the next note)
const SYN_CENTER = { lead: 74, chip: 76, arp: 72, keys: 74, brass: 70, pad: 70, organ: 70, bass: 48 };
const BASS_GLIDE = { b_acid: 0.3, b_808: 0.18, b_round: 0.12, b_reese: 0.1 };
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A musician's timing: one slow correlated drift plus small per-note jitter. */
class Feel {
  constructor(seed, amount, driftMs, jitterMs) {
    this.rng = mulberry32(seed);
    this.amount = amount;
    this.driftMs = driftMs;
    this.jitterMs = jitterMs;
    this.drift = 0;
  }
  gauss() {
    const u = Math.max(1e-9, this.rng());
    const v = this.rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  beat() {
    if (!this.amount) return;
    this.drift = Math.max(-1, Math.min(1, this.drift * 0.85 + this.gauss() * 0.35));
  }
  offset(pin = 1) {
    if (!this.amount) return 0;
    return ((this.drift * this.driftMs + this.gauss() * this.jitterMs) * this.amount * pin) / 1000;
  }
  vel(v) {
    if (!this.amount) return v;
    return Math.max(0.05, Math.min(1, v * (1 + this.gauss() * 0.045 * this.amount)));
  }
}

/** A song's grouping of its bar (beats per group), when it counts the bar its own way. */
const STD_GROUPS = {
  '4/4': ['2,2', '4'],
  '3/4': ['3'],
  '2/4': ['2'],
  '6/8': ['2', '3,3'],
  '12/8': ['4', '3,3,3,3'],
};
function regrouped(song) {
  const m = song.meter || '4/4';
  const def = (METERS[m] || {}).groups;
  const g = song.groups;
  if (!Array.isArray(g) || !g.length) return null;
  const beats = (METERS[m] || METERS['4/4']).beats;
  if (g.reduce((a, b) => a + b, 0) !== beats) return null;
  const sig = g.join();
  if (def && sig === def.join()) return null;
  if (STD_GROUPS[m] && STD_GROUPS[m].includes(sig)) return null;
  return g;
}
function grooveFor(song) {
  const style = STYLES[song.style] || STYLES.pop;
  const meter = song.meter || '4/4';
  const rg = regrouped(song);
  if (!rg && style.meters.includes(meter)) return { sub: style.sub, drums: style.drums, drumsB: style.drumsB, bass: style.bass, strum: style.strum, style, meter };
  const g = (!rg && METER_GROOVES[meter]) || meterGroove(meter, rg || (METERS[meter] || {}).groups);
  return { sub: g.sub, drums: g.drums, drumsB: null, bass: g.bass, strum: g.strum, style, meter };
}
/** A plain groove written from a metre's grouping: kick and backbeat alternate on the group starts,
 *  hats keep the pulse, bass and strum mark the groups. Used where no groove is written for the metre. */
const GEN_GROOVES = {};
function meterGroove(meter, groups) {
  const m = METERS[meter] || METERS['4/4'];
  const key = `${meter}|${(groups || []).join('+')}`;
  if (GEN_GROOVES[key]) return GEN_GROOVES[key];
  const beats = m.beats;
  const sub = m.unit === 'eighth' ? 2 : m.unit === 'dotted quarter' ? (beats === 2 ? 6 : 3) : 4;
  const steps = beats * sub;
  const gr = groups && groups.reduce((a, b) => a + b, 0) === beats ? groups : m.unit === 'eighth' ? [beats] : Array(beats).fill(1);
  const G = [];
  { let at = 0; for (const n of gr) { G.push({ at: at * sub, n, end: (at + n) * sub }); at += n; } }
  const blank = () => Array(steps).fill('.');
  const put = (a, i, c) => { if (i >= 0 && i < steps) a[i] = c; };
  const fill = (a, i, c) => { if (i >= 0 && i < steps && a[i] === '.') a[i] = c; };
  const half = sub % 2 === 0 && m.unit !== 'eighth' ? sub / 2 : 0;
  const isStart = (i) => G.some((g) => g.at === i);
  const drums = {}, bass = {}, strum = {};
  for (const lv of ['low', 'mid', 'high']) {
    const K = blank(), B = blank(), H = blank();
    const back = lv === 'low' ? 'o' : lv === 'high' ? 'X' : 'x';
    G.forEach((g, i) => {
      if (i % 2 === 0) { if (lv !== 'low' || i === 0) put(K, g.at, 'x'); }
      else put(B, g.at, back);
      if (lv === 'high' && g.n >= 3) fill(K, g.at + 2 * sub, 'x');
    });
    if (G.length > 1 && G.length % 2 === 1 && G[G.length - 1].n >= 3) put(B, G[G.length - 1].end - sub, back);
    if (lv === 'high') G.forEach((g, i) => { if (i % 2 === 1) fill(B, g.at - 1, 'g'); });
    for (let b = 0; b < beats; b++) {
      put(H, b * sub, lv === 'low' ? 'o' : lv === 'high' && isStart(b * sub) ? 'X' : 'x');
      if (lv !== 'low' && half) put(H, b * sub + half, 'o');
    }
    drums[lv] = { K: K.join(''), [lv === 'low' ? 'X' : 'S']: B.join(''), H: H.join('') };
    const bs = blank(), st = blank();
    G.forEach((g, i) => {
      if (lv === 'low') { if (i === 0) put(bs, g.at, 'R'); else if (i === Math.floor(G.length / 2)) put(bs, g.at, '5'); }
      else { put(bs, g.at, i % 2 === 0 ? 'R' : '5'); if (lv === 'high' && g.n >= 2) fill(bs, g.at + sub, i % 2 ? '8' : 'R'); }
      if (lv === 'low') { if (i === 0 || i === Math.floor(G.length / 2)) put(st, g.at, 'D'); }
      else put(st, g.at, 'D');
    });
    if (lv === 'high') fill(bs, steps - (half || 1), 'A');
    if (lv !== 'low') for (let b = 0; b < beats; b++) {
      const i = b * sub;
      if (half) { if (lv === 'high') fill(st, i, 'D'); fill(st, i + half, 'U'); }
      else if (!isStart(i)) fill(st, i, lv === 'high' ? 'U' : '.');
    }
    bass[lv] = bs.join(''); strum[lv] = st.join('');
  }
  return (GEN_GROOVES[key] = { sub, drums, bass, strum });
}

const LEVELS = ['low', 'mid', 'high'];
/** Pattern level for a section's energy, shifted by a player's busyness (−1 simpler … +1 busier). */
function levelFor(energy, busy = 0) {
  const i = energy <= 2 ? 0 : energy === 3 ? 1 : 2;
  return LEVELS[Math.max(0, Math.min(2, i + (busy | 0)))];
}

/** Metric accent: players lean on downbeats and ease off the in-between notes. */
// ── the hand v1 (5 Dec 2026; dev/project/research/strum-anatomy.md) ──
// How a strummed stroke is played, from 2,447 measured strokes by six players. The arranger says what (chord, pattern,
// strength); the hand says how: which strings, how fast the sweep, how loud, how early or late, when the fretting
// hand lets go. A player has a habit for each place in a pattern, drawn once and kept; what changes from bar to bar is
// slow (the bar a little louder or softer, the time drifting) or occasional (a string more or less at one end).
// Strings missed at the bass end and at the treble end, by direction (shares of strokes missing 0, 1, 2, 3):
const HAND_MISS = { D: [[0.6, 0.28, 0.09, 0.03], [0.79, 0.15, 0.06]], U: [[0.42, 0.36, 0.17, 0.05], [0.86, 0.09, 0.04, 0.01]] };
const HAND_GAP = { D: 0.0066, U: 0.0068 }; // seconds from one string to the next (each string's own channel): 23 ms down, 24 ms up across four strings or more
const HAND_BALANCE = 1.2;                 // dB: each place's own balance between the strings (measured scatter is 3 dB a string; kept as a habit, not redrawn)
const HAND_CONTRAST = 0.55;                // how much of a pattern's written loud-and-soft the hand keeps
const HAND_LIFT = 0.33;                    // a gap this long or longer and a fretted shape is let go before the next stroke
// Inside one stroke, from GuitarSet's per-string recordings (2,633 clean sweeps; each string against its own usual level):
// the first string hit is a little under, the middle of the sweep is strongest and the last string is weakest, in both
// directions (HAND_SHAPE: dB at the first, middle and last place). A quiet downstroke leans on the strings it meets
// first and a loud one follows through to the last; upstrokes lean slightly the other way (HAND_TILT: dB of first over
// last for each dB the stroke is over the player's plain downstroke). A downstroke crosses the strings evenly; an
// upstroke starts slower and ends faster (HAND_RUN: the gap's size at the start and end of the sweep).
// (The measured shapes are -0.3, +0.9, -1.1 down and -0.5, +0.8, -0.8 up around the stroke's mean; they sit 0.7 dB lower
// here so a stroke is as loud in the mix as it was when its strings fell away from the written strength.)
const HAND_SHAPE = { D: [-1.0, 0.2, -1.8], U: [-1.2, 0.1, -1.5] };
const HAND_TILT = { D: -0.45, U: 0.14 };
const HAND_RUN = { D: [1, 1], U: [1.25, 0.7] };
function handShape(dir, j, n) { const c = HAND_SHAPE[dir], x = n > 1 ? (j / (n - 1)) * (c.length - 1) : 1, i = Math.min(c.length - 2, Math.floor(x)); return c[i] + (c[i + 1] - c[i]) * (x - i); }
/** One sweep of n strings: when each is hit (seconds from the first) and how loud (dB against the stroke). `over`: the
 *  stroke's loudness against a plain downstroke, dB; `jit()`: a unit of scatter for the gaps, or nothing. */
function handSweep(dir, n, gap, over, jit) {
  const offs = [0], dbs = [], tilt = Math.max(-2.5, Math.min(2.5, HAND_TILT[dir] * over)), R = HAND_RUN[dir];
  for (let j = 0; j < n; j++) {
    dbs.push(handShape(dir, j, n) + (n > 1 ? tilt * (0.5 - j / (n - 1)) : 0));
    if (j) offs.push(offs[j - 1] + gap * (R[0] + (R[1] - R[0]) * (n > 2 ? (j - 1) / (n - 2) : 0.5)) * (1 + (jit ? 0.04 * jit() : 0)));
  }
  return { offs, dbs };
}
function handDraw(r, w) { let x = r(), i = 0; for (; i < w.length - 1; i++) { x -= w[i]; if (x < 0) break; } return i; }
function handGauss(r) { return Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r()); }
function newHand(seed) { return { rng: mulberry32(seed), habits: {}, drift: 0, barDb: 0, bar: -1 }; }

function accent(st, sub) {
  if (st % sub === 0) return (st / sub) % 2 === 0 ? 1.05 : 1.0;
  if (sub === 4 && st % 2 === 0) return 0.92;
  return 0.85;
}

/** Repeat or cut a pattern string to `n` steps. */
function fit(p, n) {
  if (!p) return '.'.repeat(n);
  let s = p;
  while (s.length < n) s += p;
  return s.slice(0, n);
}

/** Swing warp of a position within the beat (0..1). */
/** The swing ratio (long to short) the ride plays at a tempo, measured on the Groove MIDI Dataset's swung recordings
 *  (rhythm slice 1, ADR-058): the log of the ratio falls linearly from 2.7:1 at 100 bpm to 1.5:1 at 290, held between
 *  1:1 and 3:1; comping keeps 75% of it in the log, a lead 55%. groove.js `swingRatio` is the same (groove_test). */
function swingCurve(bpm, role = 'ride') { const l0 = Math.log(2.7), l1 = Math.log(1.5), ride = Math.max(1, Math.min(3, Math.exp(l0 + ((l1 - l0) * (bpm - 100)) / 190))); return Math.exp(Math.log(ride) * (role === 'comp' ? 0.75 : role === 'lead' ? 0.55 : 1)); }
function swingWarp(x, amount, unit) {
  if (!amount) return x;
  const warp = (y, m) => (y <= 0.5 ? (y / 0.5) * m : m + ((y - 0.5) / 0.5) * (1 - m));
  if (unit === 16) {
    const half = x < 0.5 ? 0 : 0.5;
    return half + warp((x - half) * 2, 0.5 + amount / 6) / 2;
  }
  return warp(x, 0.5 + amount / 6);
}

/** Expand the song's sections into a flat list of bars with chord segments. */
/**
 * One bar of a user beat. Beat: { bars, steps, lanes: { K: { s: 'x...', len? } }, ext: { 'K:5': { c, r, n, f, e } } }
 * c = chance %, r = repeats, n = nudge (% of a step), f = 'fill' | 'nofill', e = every n-th time round.
 * Chance is decided by a seeded generator, so the same song always plays the same way.
 */
function beatBar(beat, barIndex, steps, fillBar, seed) {
  const total = (beat.bars || 1) * steps;
  const ext = beat.ext || {};
  const ownFill = Object.values(ext).some((x) => x && x.f === 'fill');
  const pat = {}, outExt = {};
  const rnd = mulberry32((seed * 977 + barIndex * 131) >>> 0);
  for (const lane in beat.lanes || {}) {
    const row = beat.lanes[lane];
    if (!row || row.mute) continue;
    const s = row.s || '';
    const len = Math.max(1, Math.min(total, row.len || total));
    let out = '';
    for (let st = 0; st < steps; st++) {
      const gs = barIndex * steps + st;
      const i = gs % len;
      let c = s[i] || '.';
      const x = ext[lane + ':' + i];
      if (c !== '.' && x) {
        if (x.f === 'fill' && !fillBar) c = '.';
        else if (x.f === 'nofill' && fillBar) c = '.';
        else if (x.e > 1 && Math.floor(gs / len) % x.e !== x.e - 1) c = '.';
        else if (x.c != null && x.c < 100 && rnd() * 100 >= x.c) c = '.';
        if (c !== '.' && (x.r > 1 || x.n || x.t > 1 || x.fl)) outExt[lane + ':' + st] = { r: x.r, n: x.n, t: x.t, fl: x.fl };
      }
      out += c;
    }
    pat[lane] = out;
  }
  return { pat, ext: outExt, ownFill: ownFill && fillBar };
}

/** A beat that starts as a copy of the style's groove at a given energy. */
function beatFromStyle(song, energy, busy = 0) {
  const g = grooveFor(song);
  const steps = METERS[song.meter || '4/4'].beats * g.sub;
  const lvl = levelFor(energy, busy);
  const lanes = {};
  for (const lane in g.drums[lvl]) lanes[lane] = { s: fit(g.drums[lvl][lane], steps) };
  return { bars: 1, steps, lanes, ext: {} };
}

function songBars(song, opts = {}) {
  const meter = METERS[song.meter || '4/4'];
  const bars = [];
  let last = { root: 0, q: 'maj' };
  const secs = opts.only != null ? [opts.only] : song.sections.map((_, i) => i);
  for (const si of secs) {
    const sec = song.sections[si];
    if (!sec) continue;
    for (let b = 0; b < sec.bars; b++) {
      const cell = (sec.chords && sec.chords[b]) || [null];
      const segs = cell.length > 1 ? [cell[0] || last, cell[1] || cell[0] || last] : [cell[0] || last];
      last = segs[segs.length - 1];
      bars.push({ si, bi: b, segs, last: b === sec.bars - 1, energy: sec.energy || 3, sec });
    }
  }
  return { bars, beats: meter.beats };
}

function hash(events) {
  let h = 0x811c9dc5;
  for (const e of events) {
    const s = `${e.t.toFixed(5)}|${e.inst}|${e.k}|${e.n ?? ''}|${e.p ?? ''}|${e.s ?? ''}|${(e.v ?? 0).toFixed(3)}|${e.mute ?? ''}`;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// ── the organist (organ v2, 6 Dec 2026) ──
// What an organist does besides the notes. Drawbars: a registration for each level of the song (energy 1-2, 3, 4, 5;
// the energy-3 one is the preset's own sound), pulled at the downbeat of a section. The rotary: switched to fast a beat
// or so before the section that needs it, so the horn is up to speed on the downbeat, and back to slow on the downbeat
// of a calmer one (the rotors coast down over several seconds, the bloom players use); fast on the last held chord of a
// gospel or rock song. The expression pedal: a level per energy, a crescendo through the bar before a louder section, a
// small swell into held chords in the quiet parts. Gospel and rock moves: a palm glissando up the scale into a loud
// section, and a grace smear (the top note crushed from a semitone below) on some chord changes.
// reg: drawbar strings, padded with 0 (one string: the same at every energy); perc: bit i on for registration i (third harmonic, fast); fast: the energy
// that wants the fast rotor; smear, gliss: how often (0 to 1); hold: fast on the final chord; ex: the pedal set back
// (the bubble plays four times the notes of a skank and sits under the band, not on it).
const ORGANIST = {
  o_jazz: { reg: ['838', '888', '888', '8886'], perc: 0b1110, fast: 4, smear: 0.25 },
  o_gospel: { reg: ['0088', '888800008', '888800008', '888888888'], fast: 5, smear: 0.35, gliss: 0.7, hold: 1 },
  o_rock: { reg: ['888', '8888', '8888', '888808008'], fast: 5, smear: 0.15, gliss: 0.5, hold: 1 },
  o_soft: { reg: ['0066', '0086', '0088', '608800400'], fast: 9 },
  o_bubble: { reg: ['6088'], fast: 9, ex: -0.12 },
};
// the pedal per energy; 0.8 is each preset's calibrated level. Quiet sections sit only a little under it (Owner, 6 Dec:
// the organ "a little too low in the mix" in a few clips at the first setting, 0.62 to 0.72).
const ORG_EXPR = [0.74, 0.74, 0.8, 0.84, 0.9, 0.96];
const orgReg = (O, e) => { const i = Math.min(e <= 2 ? 0 : e - 2, O.reg.length - 1); return { bars: Array.from(O.reg[i].padEnd(9, '0'), Number), perc: O.perc >> i & 1 ? { h: 3, fast: true } : null }; };
/**
 * Arrange a song.
 * opts: { only: sectionIndex, countIn: bars, ending: bool }
 * returns { events, marks, length, secPerBeat, beatsPerBar, hash }
 */
// ── band moments v1 (3 Dec 2026; Owner: "unexpected genre specific band moments in jam and call and response:
// breakdowns, etc.") ──
// A band that only ever plays its chart sounds like a loop. Now and then a real one does something of its own, and
// what it does depends on the music: a metal band drops into a breakdown or half-time, bursts into a blast or a gallop,
// or lets one guitar play the riff alone before everyone crashes back in; a blues band plays stop-time; a funk band
// leaves the drums alone for two bars; a house track pulls the kick and builds a riser. The figures (drums, guitar
// rhythm, bass), who may play which and how often are data: the table in moments.js.
// A moment is carried by a director's bar plan (`moment: { kind, v, i }`), so Call and answer's director (partner.js)
// and Jam's own (moments.js) ask for them the same way and the arranger plays them the same way. The table and Jam's
// director are moments.js, loaded with the turns at the first play, so the page's first load carries neither.
const momentBar = (m, id) => {
  const T = m && moments() && moments().pat[m.kind]; if (!T) return null;
  const list = T[id] || T[FILL_FAMILY[id] || 'rock'] || T['*']; if (!list) return null;
  const ph = list[(m.v | 0) % list.length];
  return ph[(m.i | 0) % ph.length];
};
function arrange(song, opts = {}) {
  const g = grooveFor(song);
  const style = g.style;
  const { bars, beats } = songBars(song, opts);
  // band director v1: in a loop, a director (Call and answer) can shape each bar of this pass: energy, fills, crashes,
  // stop-time, breaks, a thinner band. Without one the arrangement is exactly as before.
  const _cond = (typeof window !== 'undefined' && window.__ivConductor)
    || (typeof _conductor !== 'undefined' ? _conductor : null)
    || (() => {
      try {
        const a = typeof window !== 'undefined' && window.IntervalBand && window.IntervalBand.prefs && window.IntervalBand.prefs.arc;
        if (a && a !== 'flat' && window.IntervalBrain && window.IntervalBrain.EnergyConductor) {
          window.__ivConductor = new window.IntervalBrain.EnergyConductor({ arc: a });
          return window.__ivConductor;
        }
      } catch (e) {}
      return null;
    })();
  const dir = opts.direct && Array.isArray(opts.direct.bars) ? opts.direct
    : (_cond && _cond.isActive() ? _cond.directBars(bars.length, opts.chorusIndex) : null);
  if (dir) bars.forEach((b, i) => { const D = dir.bars[i]; if (D && D.de) b.energy = Math.max(1, Math.min(5, (b.energy || 3) + D.de)); });
  const sub = g.sub;
  const steps = beats * sub;
  // metres counted in eighths keep their tempo in quarter notes: an eighth lasts half a beat
  const spb = (60 / song.tempo) * ((METERS[song.meter || '4/4'] || {}).scale || 1);
  const stepSec = spb / sub;
  const barSec = beats * spb;
  const swing = song.swing != null ? song.swing : style.swing;
  // a library groove brings its own swing unit (hip-hop, go-go and garage swing sixteenths, a shuffle swings eighths)
  const grooveUnit = (() => {
    if (song.swing == null || !__mods.rhythms) return 0;
    for (const sec of song.sections || []) {
      const b = sec.beat && song.patterns && song.patterns[sec.beat];
      const r = b && b.from && __mods.rhythms.rhythmById(b.from);
      if (r && r.swing != null) return r.swingUnit || 8;
    }
    return 0;
  })();
  const swingUnit = grooveUnit || style.swingUnit || (song.style === 'funk' ? 16 : 8);
  // rhythm slice 1: a measured style's Loose is another drummer, not more randomness (ADR-060)
  // slice 3 (ADR-063): an unset timing is the style's ear default (the score's feelOf), Tight where his ear has not picked
  // Natural; the score is the page's own version (its address carries its hash), so feelOf and feelFor are there with it
  const GR = typeof window !== 'undefined' && window.IntervalGroove, sFeel = GR ? GR.feelOf(song) : song.feel;
  const human = sFeel === 'tight' ? 0 : sFeel === 'loose' && !(GR && GR.feelFor(song.style)) ? 1.8 : 1;
  const band = song.band;
  const seed = song.seed >>> 0 || 1;
  // rhythm engine v1 (phase 5): feel is a layer, measured or none. The players' random drift and
  // jitter go (fixed random displacement lowered groove ratings: Senn et al. 2016, 2017); their written laid-back
  // backbeat stays, and loudness keeps its small variation. A measured template (groove.js, feel.json) replaces this.
  const feel = {
    drums: new Feel(seed * 7 + 1, human, 0, 0),
    bass: new Feel(seed * 7 + 2, human, 0, 0),
    gtr: new Feel(seed * 7 + 3, human, 0, 0),
    gtr2: new Feel(seed * 7 + 4, human, 0, 0),
    keys: new Feel(seed * 7 + 5, human, 0, 0),
    synth: new Feel(seed * 7 + 6, human * 0.35, 0, 0), // sequenced: tighter than the players
  };
  // rhythm engine v1 (phase 5): swing follows the tempo, as drummers' does (Friberg & Sundström 2002): a style written
  // in triplets in 4/4 or 3/4 (jazz's ride on the "let") swings at the ride's measured ratio for this tempo, and the
  // comping players at less of it; a style whose eighths swing by an amount keeps that amount at its own tempo and
  // follows the curve away from it. Sixteenth swing (MPC) is a machine's and stays as written.
  const curveOn = !!song.tempo;
  const tripSwing = curveOn && sub === 3 && ['4/4', '3/4'].includes(song.meter || '4/4');
  const tripShare = { ride: 0, comp: 0 };
  if (tripSwing) for (const r of ['ride', 'comp']) { const x = swingCurve(song.tempo, r); tripShare[r] = x / (1 + x); }
  const swingAt = (role) => {
    if (!(swing > 0 && swingUnit === 8 && song.tempo && style.tempo)) return swing;
    const home = Math.log(swingCurve(style.tempo, 'ride')), here = Math.log(swingCurve(song.tempo, role));
    const r0 = (0.5 + swing / 6) / (0.5 - swing / 6), r = home > 1e-6 ? Math.exp(Math.log(r0) * (here / home)) : r0;
    return Math.max(0, Math.min(1.5, (r / (1 + r) - 0.5) * 6));
  };
  const swingRole = { ride: swingAt('ride'), comp: swingAt('comp') };
  const events = [];
  const marks = [];
  // a style's drum balance (drumBal: lane -> a lighter touch): soul's hats and tambourine are played softer (Owner, 6 Dec,
  // on Motown and 6/8 soul: "High hats and tambourine a little too high in mix")
  const dBal = style.drumBal;
  const push = dBal ? (e) => { if (e.inst === 'drums' && dBal[e.p] && e.v != null) e.v *= dBal[e.p]; events.push(e); } : (e) => events.push(e);
  const countIn = opts.countIn || 0;
  const t0 = countIn * barSec;
  const stepTime = (barStart, step, role = 'comp') => {
    const beat = Math.floor(step / sub);
    const frac = (step % sub) / sub;
    let w = sub === 4 ? swingWarp(frac, swingRole[role], swingUnit) : frac;
    if (tripSwing) { const k = step % 3, m = tripShare[role]; w = k === 2 ? m : k === 1 ? m / 2 : 0; }
    return barStart + (beat + w) * spb;
  };
  // rhythm slice 1 (ADR-060): the score (groove.js `bandFeel`, with feel.json) says where a measured
  // drummer puts each hit (until feel.json arrives, Natural as Tight); null before the score arrives and outside 4/4.
  const FX = GR ? GR.bandFeel({ song, sub, spb, stepTime, R: __mods.rhythms }) : null;
  // Music Brain v2: harmonic syntax, Viterbi voice-leading, phrase expression & coupled 1/f pocket
  const BRAIN = typeof window !== 'undefined' && window.IntervalBrain ? window.IntervalBrain : null;
  const _prefSpice = (typeof prefs !== 'undefined' && prefs && prefs.spice) || (typeof window !== 'undefined' && window.IntervalBand && window.IntervalBand.prefs && window.IntervalBand.prefs.spice) || 0;
  const _spice = Math.max(0, Math.min(2, Number(opts.spice ?? song.spice ?? _prefSpice) || 0));
  if (BRAIN && _spice > 0 && bars.length && typeof BRAIN.reharmonizeProgression === 'function') {
    const _reharm = BRAIN.reharmonizeProgression(bars, song.key, _spice);
    for (let i = 0; i < bars.length; i++) if (_reharm[i]) bars[i].segs = _reharm[i].segs;
  }
  const brainChords = bars.map((b) => {
    const ch = (b.segs && b.segs[0]) || { root: 0, q: 'maj' };
    return { root: ch.root || 0, quality: ch.q || 'maj', q: ch.q || 'maj', bass: ch.bass };
  });
  // B02: segment-level chord stream so split-bar chords never fall back to bar-0-only planning or mismatched telemetry
  const brainSegChords = [];
  const barSegOffset = [];
  for (let i = 0; i < bars.length; i++) {
    barSegOffset.push(brainSegChords.length);
    const segList = (bars[i].segs && bars[i].segs.length) ? bars[i].segs : [{ root: 0, q: 'maj' }];
    for (let j = 0; j < segList.length; j++) {
      const ch = segList[j] || { root: 0, q: 'maj' };
      brainSegChords.push({ bar: i, seg: j, root: ch.root || 0, quality: ch.q || 'maj', q: ch.q || 'maj', bass: ch.bass, _chord: ch });
    }
  }
  const brainKey = { tonic: tonicPc(song.key), mode: (song.key && song.key.mode) || 'major' };
  const brainAnalysis = BRAIN && bars.length ? BRAIN.analyzeProgression(brainChords, brainKey) : null;
  const brainSegAnalysis = BRAIN && brainSegChords.length ? BRAIN.analyzeProgression(brainSegChords, brainKey) : null;
  const brainGuides = BRAIN && bars.length && typeof BRAIN.guideToneThreads === 'function' ? BRAIN.guideToneThreads(bars, brainKey, chordPcs) : null;
  const brainExpr = BRAIN && brainAnalysis ? BRAIN.planPhraseExpression(brainAnalysis, { energy: (bars[0] && bars[0].energy) || 3 }) : null;
  const brainKeys = BRAIN && brainSegChords.length && band.keys && band.keys.on
    ? BRAIN.solveKeysVoicings(brainSegChords.map((sc) => chordPcs(sc._chord, song.key)), {
        lo: 52, hi: 79, maxNotes: 4,
        avoidLo: band.gtr && band.gtr.on ? 52 : 0,
        avoidHi: band.gtr && band.gtr.on ? 64 : 0,
      })
    : null;
  const brainBass = BRAIN && brainSegChords.length && band.bass && band.bass.on
    ? BRAIN.solveBassLine(brainSegChords.map((sc) => mod12(tonicPc(song.key) + (sc.bass ?? sc.root ?? 0))), { lo: 28, hi: 48 })
    : null;
  const brainClock = BRAIN && !FX && human > 0 && typeof BRAIN.CoupledPocketClock === 'function'
    ? new BRAIN.CoupledPocketClock(seed, song.style, song.tempo || 120)
    : null;

  // count-in clicks
  // count-in clicks; in odd metres the first beat of each group is accented, so the 2+2+3 is audible before the band
  const groupStarts = new Set([0]);
  { let at = 0; for (const n of regrouped(song) || (METERS[song.meter || '4/4'] || {}).groups || []) { groupStarts.add(at); at += n; } }
  for (let b = 0; b < countIn; b++) for (let i = 0; i < beats; i++) push({ t: b * barSec + i * spb, inst: 'click', k: 'tick', accent: groupStarts.has(i), v: i === 0 ? 0.9 : groupStarts.has(i) ? 0.8 : 0.7 });
  if (dir && dir.intro && countIn > 0 && band.drums.on) {
    // band director v1: the drummer sets up the first downbeat (the last beat of the count-in), the band lands on the one
    const fp = fillPattern(fillFamily(song.style), sub, Math.min(1, beats), dir.intro.pick || 0);
    const st0 = countIn * steps - fp.len;
    for (const lane in fp.lanes) for (let k = 0; k < fp.len; k++) { const c = fp.lanes[lane][k]; if (c !== '.' && VEL[c]) push({ t: Math.max(0, (Math.floor((st0 + k) / steps) * barSec) + ((st0 + k) % steps) * stepSec), inst: 'drums', k: 'hit', p: lane, v: Math.min(1, (VEL[c] / 127) * 0.8 * fp.traits.vel) }); }
  }

  const keyCtx = song.key;
  const doubleGtr = band.gtr.on && (band.gtr.voice === 'crunch' || band.gtr.voice === 'heavy') && ['power', 'chug', 'boogie'].includes(band.gtr.part || style.gtr.part);
  let prevKeys = null;
  let padHeld = new Map(); // sustained pad notes still sounding: note → its off event (so a repeated note ties over)
  const keysOff = new Map(); // each keys note's off event, by pitch (and short bowing): a later note never outlives its successor's start
  // the synth engine's voices (old saves name the old synths: organ, pad, synth)
  const keysVoice = VOICE_ALIAS[band.keys.voice] || band.keys.voice;
  const bassVoice = VOICE_ALIAS[band.bass.voice] || band.bass.voice;
  const syBass = synthRole(bassVoice) === 'bass';
  const syn = band.synth || { on: false };
  const synVoice = VOICE_ALIAS[syn.voice] || syn.voice;
  let prevSyn = null, synHeld = new Map(), rotFast = null;
  const synOff = new Map(); // the synth player's offs by key, as keysOff
  const orgState = { reg: '', expr: -1 }, orgRnd = mulberry32((seed * 7919 + 17) >>> 0);
  const motifs = new Map();
  const motifOf = (si) => {
    if (!motifs.has(si)) {
      // a motif per section, different for each style and section name (a chorus is not its verse)
      let h = seed * 101 + si * 13 + 7;
      for (const ch of String(song.style) + '|' + ((song.sections[si] || {}).name || '')) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0;
      const r = mulberry32(h), pick = (a) => a[Math.floor(r() * a.length)];
      motifs.set(si, { call: pick(SYN_CALLS), call2: pick(SYN_CALLS), answer: pick(SYN_ANSWERS), answer2: pick(SYN_ANSWERS), cc: pick(SYN_CONTOURS), ac: pick(SYN_CONTOURS), ac2: pick(SYN_CONTOURS), glide: Math.floor(r() * 4) });
    }
    return motifs.get(si);
  };
  const bassLo = style.bassLo || 28, bassHi = style.bassLo ? style.bassLo + 12 : 47;
  let prevBass = style.bassLo ? style.bassLo + 4 : 36;
  let gripPos = song.style === 'funk' ? 7 : 0;
  const gtrState = { gtr: { ringing: new Array(6).fill(false), hand: newHand(seed * 17 + 7) }, gtr2: { ringing: new Array(6).fill(false), hand: newHand(seed * 17 + 11) } };
  const sqRng = mulberry32(seed * 13 + 5);

  const gap = opts.gap && opts.gap.play > 0 && opts.gap.rest > 0 ? opts.gap : null;
  bars.forEach((bar, idx) => {
    const barStart = t0 + idx * barSec;
    const evStart = events.length;
    const level = levelFor(bar.energy);
    const bExpr = brainExpr ? brainExpr[idx] : null;
    const _bMul = bExpr && Number.isFinite(bExpr.dynScale ?? bExpr.velMul) ? (bExpr.dynScale ?? bExpr.velMul) : 1;
    const velScale = (0.72 + 0.07 * bar.energy) * Math.max(0.92, Math.min(1.08, _bMul));
    const D = dir ? dir.bars[idx] || null : null;
    // band moments v1 + Music Brain v2 rational-fraction meter adaptation (3/4, 5/4, 6/8, 7/8, 12/8, 5/8)
    const _rawM = D && D.moment && !(bar.sec.beat && song.patterns && song.patterns[bar.sec.beat]) ? momentBar(D.moment, song.style) : null;
    const M = _rawM ? (steps === 16 ? _rawM : (BRAIN ? BRAIN.adaptMomentToMeter(_rawM, { steps, beats, label: song.meter || '4/4', groups: regrouped(song) || (METERS[song.meter || '4/4'] || {}).groups }) : null)) : null;
    // band director v1: stop-time and a break silence every player; the hits are written at the end of the bar
    const stopped = !!(D && (D.stop || D.tacet));
    const mute = stopped ? { drums: true, bass: true, gtr: true, keys: true, synth: true } : D && D.mute ? { ...(bar.sec.mute || {}), ...D.mute } : bar.sec.mute || {};
    const next = bars[idx + 1];
    const half = Math.round(steps / 2 / sub) * sub;
    const segs = bar.segs.map((c, i) => ({ chord: c, from: i === 0 ? 0 : half, to: bar.segs.length > 1 && i === 0 ? half : steps }));
    const chordAt = (step) => (segs.find((s) => step >= s.from && step < s.to) || segs[0]).chord;
    // in a directed loop the last bar leads into the loop's first (the bass walks there, approach notes aim there)
    const nextChord = next ? next.segs[0] : dir && bars.length ? bars[0].segs[0] : null;
    segs.forEach((s) => marks.push({ t: barStart + s.from * stepSec, si: bar.si, bi: bar.bi, bar: idx, name: chordName(s.chord, keyCtx), chord: s.chord }));
    for (const f of Object.values(feel)) for (let i = 0; i < beats; i++) f.beat();

    // ── drums ──
    const dLevel = levelFor(bar.energy, band.drums.busy);
    const fB = FX ? FX.bar(bar) : null; // rhythm slice 1: a bar whose drummer was measured (no written laid-back backbeat)
    const fC = fB && fB.tpl ? fB.comp : null; // slice 3 (ADR-081): guitar and keys strokes start in the drummer's pocket
    let drumPat = {};
    const beat = bar.sec.beat && song.patterns ? song.patterns[bar.sec.beat] : null;
    let isFill = D ? !!(D.fill && band.drums.on && !mute.drums) : bar.last && next && bar.energy >= 2 && bar.sec.fill !== false && band.drums.on && !mute.drums;
    let stepExt = null;
    if (beat) {
      // the user's own beat: conditions decide what plays in this bar
      const r = beatBar(beat, bar.bi, steps, isFill, seed * 31 + bar.si);
      drumPat = r.pat; stepExt = r.ext;
      if (r.ownFill) isFill = false; // the beat brings its own fill
    } else {
      const base = M ? M.d : g.drums[dLevel];
      for (const lane in base) drumPat[lane] = fit(base[lane], steps);
      // the last bar of each four-bar phrase gets the style's variation
      if (!M && !isFill && g.drumsB && g.drumsB[dLevel] && bar.bi % 4 === 3) for (const lane in g.drumsB[dLevel]) drumPat[lane] = fit(g.drumsB[dLevel][lane], steps);
    }
    if (D && D.moment && D.moment.kind === 'alone') drumPat = {}; // band moments v1: one player alone; the drummer only sets up the return
    const kickPlayed = drumPat.K || ''; // kick lock v1: the bar's kick before a fill or a crash is laid over it
    const nextE = next ? next.energy : bar.energy;
    const fillKind = !isFill ? null : D ? D.fill.kind || 'normal' : next.si !== bar.si && nextE > bar.energy ? 'build' : nextE < bar.energy - 1 ? 'soft' : 'normal';
    let fillCut = steps === 16 ? 8 : Math.round(steps / 2), fillVel = 1;
    if (isFill && D) {
      // band director v1: the style's own fill, as long as the moment asks (a pickup, a beat, half a bar, the bar)
      const fp = fillPattern(fillFamily(song.style), sub, Math.min(beats, D.fill.beats || 1), D.fill.pick || 0);
      fillCut = steps - fp.len; fillVel = fp.traits.vel * (D.fill.vel || 1);
      const keep = fp.traits.keep;
      if (fillKind === 'drop') {
        // a hip-hop drop: the beat falls away for the fill's length, a snare or kick marks the way back
        for (const lane of Object.keys(drumPat)) if (lane !== 'S' && lane !== 'L') drumPat[lane] = drumPat[lane].slice(0, fillCut) + '.'.repeat(steps - fillCut);
      } else for (const lane of Object.keys(drumPat)) if (!keep.includes(lane)) drumPat[lane] = drumPat[lane].slice(0, fillCut) + '.'.repeat(steps - fillCut);
      for (const lane in fp.lanes) { const cur = drumPat[lane] || '.'.repeat(steps); drumPat[lane] = cur.slice(0, fillCut) + fp.lanes[lane]; }
    } else if (isFill) {
      const bank = fillKind === 'build' ? BUILD_FILLS : fillKind === 'soft' ? SOFT_FILLS : DRUM_FILLS;
      const fills = bank[steps] || bank[16];
      const fill = fills[(bar.si * 3 + seed) % fills.length];
      const cut = steps === 16 ? 8 : Math.round(steps / 2);
      for (const lane of Object.keys(drumPat)) if (['S', 'X', 'K', 'T', 'M', 'F'].includes(lane)) drumPat[lane] = drumPat[lane].slice(0, cut) + '.'.repeat(steps - cut);
      for (const lane in fill) {
        const f = fit(fill[lane], steps);
        const cur = drumPat[lane] || '.'.repeat(steps);
        drumPat[lane] = cur.slice(0, cut) + f.slice(cut);
      }
      // hats keep time through the fill's first half only
      for (const lane of ['H', 'O', 'R']) if (drumPat[lane]) drumPat[lane] = drumPat[lane].slice(0, cut) + '.'.repeat(steps - cut);
    }
    const secStart = bar.bi === 0;
    if (D) {
      if (D.crash && !stopped) { drumPat.C = 'X' + (drumPat.C || '.'.repeat(steps)).slice(1); drumPat.K = 'X' + (drumPat.K || '.'.repeat(steps)).slice(1); }
    } else if (secStart && (bar.energy >= 4 || (idx > 0 && bar.energy >= 3 && bars[idx - 1].energy < bar.energy) || (idx > 0 && bars[idx - 1].energy >= 3 && bar.energy >= 3 && bar.si !== bars[idx - 1].si))) {
      drumPat.C = 'X' + (drumPat.C || '.'.repeat(steps)).slice(1);
      drumPat.K = 'X' + (drumPat.K || '.'.repeat(steps)).slice(1);
    }
    if (band.drums.on && !mute.drums) {
      const laidBack = style.laidBack ?? (song.style === 'ballad' || song.style === 'sixeight' ? 5 : song.style === 'funk' ? 3 : 0);
      const cut = steps === 16 ? 8 : Math.round(steps / 2);
      for (const lane in drumPat) {
        const p = drumPat[lane];
        const timeKeeper = 'HORYQP'.includes(lane);
        let tupTo = 0;
        for (let st = 0; st < steps; st++) {
          const c = p[st];
          if (c === '.' || !VEL[c] || st < tupTo) continue;
          const x = stepExt && stepExt[lane + ':' + st];
          const pin = st === 0 ? 0.3 : 1;
          const fT = fB && !(isFill && st >= fillCut); // a fill plays as written (fill templates come later)
          let t = stepTime(barStart, st, 'ride') + feel.drums.offset(pin) + (fT ? fB.off(lane, st) : 0) + (x && x.n ? (x.n / 100) * stepSec : 0);
          if (x && x.t > 1 && st % sub === 0) {
            // rhythm engine v1 (sequencer depth): a tuplet, x.t even hits across this beat, in place of the lane's
            // other steps in it (a triplet in a sixteenth beat; a quintuplet; a sextuplet)
            const v0 = (VEL[c] / 127) * velScale;
            for (let k = 0; k < x.t; k++) push({ t: t + (k * spb) / x.t, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0 * (k ? 0.84 : 1))) });
            tupTo = st + sub;
            continue;
          }
          if (x && x.fl) {
            // a flam (one grace note) or a drag (two), just ahead of the hit and much softer; one on the very first
            // downbeat of a pass falls before the pass and is not played
            const g = Math.max(0.018, Math.min(0.032, stepSec * 0.3)), v0 = (VEL[c] / 127) * velScale * 0.4;
            for (let k = x.fl > 1 ? 2 : 1; k >= 1; k--) if (t - g * k >= 0) push({ t: t - g * k, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0)) });
          }
          if (x && x.r > 1) {
            // ratchet: the step is split into repeats that ease off
            let v0 = (VEL[c] / 127) * velScale;
            for (let k = 0; k < x.r; k++) push({ t: t + (k * stepSec) / x.r, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0 * (1 - k * 0.12))) });
            continue;
          }
          if ((lane === 'S' || lane === 'X') && human && !fB) t += (laidBack * human) / 1000;
          let v = (VEL[c] / 127) * velScale;
          if (timeKeeper) v *= fT ? fB.acc(lane, st, accent(st, sub)) : accent(st, sub);
          // builds swell toward the next section
          if (fillKind === 'build' && st >= fillCut && 'SKTMF'.includes(lane)) v *= 0.7 + 0.45 * ((st - fillCut) / Math.max(1, steps - fillCut));
          if (D && isFill && st >= fillCut && 'SKTMFXLO'.includes(lane)) v *= fillVel;
          if (D && D.moment && D.moment.r) v *= D.moment.r[0] + ((D.moment.r[1] - D.moment.r[0]) * st) / steps; // a riser swells
          push({ t, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v)) });
        }
      }
    }

    // rhythm slice 1: the bass, and chugs written on the kick, sit with the drummer's kick wherever his template puts it
    const fK = fB && band.drums.on && !mute.drums ? (st) => (isFill && st >= fillCut ? 0 : fB.kick(st)) : null;
    // ── bass ──
    if (band.bass.on && !mute.bass) {
      const bLevel = levelFor(bar.energy, band.bass.busy);
      let bp = (M && M.b) || g.bass[bLevel] || 'R';
      let roles;
      if (bp === 'K') {
        const kp = drumPat.K || fit(g.drums[bLevel].K, steps);
        roles = Array.from(kp, (c) => (c === '.' ? '.' : 'R'));
        if (bLevel === 'high') roles = roles.map((r, i) => (r === 'R' && i % 2 === 1 ? '.' : r)); // 8ths under a 16th double-kick
      } else roles = Array.from(fit(bp, steps));
      // walk up into a new section: two scale steps on the last beat (a bass player's pickup)
      const pickup = (D ? !!(D.walk && nextChord) : bar.last && next && next.si !== bar.si) && bLevel !== 'low' && !['metal', 'reggae'].includes(song.style) && !(next && (next.sec.mute || {}).bass);
      let walk = null;
      if (pickup) {
        const lb = (beats - 1) * sub;
        for (let st = lb; st < steps; st++) roles[st] = '.';
        const half = Math.max(1, Math.round(sub / 2));
        roles[lb] = 'W'; roles[lb + half] = 'W';
        const scale = (MODES[keyCtx.mode] || MODES.major).steps;
        const nr = mod12(nextChord.bass ?? nextChord.root);
        let idx = scale.indexOf(nr);
        if (idx < 0) idx = scale.findIndex((x) => x > nr) % 7;
        walk = [scale[(idx + 5) % 7], scale[(idx + 6) % 7]];
      }
      let wi = 0;
      const hits = roles.map((r, i) => (r !== '.' ? i : -1)).filter((i) => i >= 0);
      const bRng = mulberry32(seed * 41 + idx * 7 + 3);
      let lastOff = null, lastSt = -99;
      hits.forEach((st, hi) => {
        const r = roles[st];
        const ch = chordAt(st);
        const pcs = chordPcs(ch, keyCtx);
        const root = mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root));
        const chordRoot = mod12(tonicPc(keyCtx) + ch.root);
        const iv = (QUALITIES[ch.q] || QUALITIES.maj).iv;
        let pc = root;
        let octave = 0;
        let ghost = false;
        if (r === '5') pc = chordRoot + 7;
        else if (r === '8') { pc = root; octave = 12; }
        else if (r === '3') pc = chordRoot + (iv[1] <= 4 ? iv[1] : 4);
        else if (r === '6') pc = chordRoot + 9;
        else if (r === 'b') pc = chordRoot + 10;
        else if (r === 'g') ghost = true;
        else if (r === 'W') pc = tonicPc(keyCtx) + walk[wi++];
        else if (r === 'A') {
          const nxt = hits[hi + 1] != null ? chordAt(hits[hi + 1]) : nextChord;
          if (nxt && (nxt.root !== ch.root || nxt.q !== ch.q)) pc = mod12(tonicPc(keyCtx) + (nxt.bass ?? nxt.root)) - 1;
          else pc = chordRoot + 7;
        }
        const activeSegIdx = Math.max(0, segs.findIndex((s) => st >= s.from && st < s.to));
        const activeSeg = segs[activeSegIdx] || segs[0];
        const bSegSlot = barSegOffset[idx] + activeSegIdx;
        const bBassHit = st === activeSeg.from && r === 'R' && brainBass && brainBass[bSegSlot] != null ? brainBass[bSegSlot] : null;
        let n = bBassHit != null
          ? (typeof bBassHit === 'number' ? bBassHit : (typeof bBassHit.midi === 'number' ? bBassHit.midi : bassNote(mod12(pc), prevBass, bassLo, bassHi)))
          : bassNote(mod12(pc), prevBass, bassLo, bassHi);
        if (style.bassLo) { while (n > bassHi && n - 12 >= bassLo) n -= 12; }
        if (r === 'W') { const target = bassNote(mod12(tonicPc(keyCtx) + (nextChord.bass ?? nextChord.root)), prevBass, bassLo, bassHi); while (n > target) n -= 12; while (n < target - 9) n += 12; while (n < bassLo) n += 12; }
        if (r === 'R' || r === 'A') prevBass = n;
        n += octave;
        if (r === '5' && n - prevBass > 7) n -= 12;
        const nextSt = hits[hi + 1] != null ? hits[hi + 1] : steps;
        const segEnd = segs.find((s) => st >= s.from && st < s.to).to;
        let durSteps = Math.min(nextSt, segEnd) - st;
        const stac = ghost || song.style === 'funk' || song.style === 'metal';
        let dur = durSteps * stepSec * (style.thall ? (durSteps >= 3 ? 0.9 : 0.62) : (stac ? 0.55 : 0.94));
        if (ghost) dur = Math.min(dur, stepSec * 0.6);
        const _bOff = brainClock ? Math.max(-0.012, Math.min(0.012, brainClock.offsetSec('bass', idx, st / sub, false))) : 0;
        const t = stepTime(barStart, st) + feel.drums.offset(st === 0 ? 0.3 : 1) * 0.8 + feel.bass.offset() * 0.4 + (fK ? fK(st) : 0) + _bOff;
        const v = feel.bass.vel((ghost ? 0.4 : r === 'R' && st % sub === 0 ? 0.86 : 0.76) * velScale * (ghost ? 1 : accent(st, sub)));
        // an 808 or a sub rings to the next note
        if (syBass && (bassVoice === 'b_808' || bassVoice === 'b_sub') && !ghost) dur = durSteps * stepSec * 0.98;
        const on = { t, inst: 'bass', k: 'on', n, v, art: ghost ? 'ghost' : 'pluck' }, off = { t: t + dur, inst: 'bass', k: 'off', n };
        if (syBass && !ghost) {
          // a synth line: an acid line accents its strong steps; a mono synth slides into a near note (the note before
          // holds on into it, so the engine glides)
          if (bassVoice === 'b_acid' && bRng() < (st % sub === 0 ? 0.55 : 0.18)) on.acc = true;
          const gl = BASS_GLIDE[bassVoice] || 0;
          if (gl && lastOff && lastOff.n !== n && st - lastSt <= sub && Math.abs(n - lastOff.n) <= 12 && bRng() < gl) { on.slide = true; lastOff.t = Math.max(lastOff.t, t + 0.025); }
        }
        push(on); push(off);
        lastOff = off; lastSt = st;
      });
    }

    // ── guitar(s) ──
    const gLevel = levelFor(bar.energy, band.gtr.busy);
    if (band.gtr.on && !mute.gtr) {
      const part = (bar.sec.parts && bar.sec.parts.gtr) || band.gtr.part || style.gtr.part;
      const acousticDouble = band.gtr.double !== false && (band.gtr.voice === 'acoustic' || band.gtr.voice === 'nylon') && part === 'strum' && bar.energy >= 4;
      const players = band.gtr.double !== false && ((doubleGtr && bar.energy >= 3) || acousticDouble || (band.gtr.double && bar.energy >= 3)) ? ['gtr', 'gtr2'] : ['gtr'];
      for (const who of players) guitarBar(who, part);
      // the left hand moving between chords on an acoustic: an occasional squeak in quieter passages
      const acoustic = band.gtr.voice === 'acoustic';
      if (acoustic && gLevel !== 'high' && idx > 0) {
        const prevChord = bars[idx - 1].segs[bars[idx - 1].segs.length - 1];
        const ch = segs[0].chord;
        if ((prevChord.root !== ch.root || prevChord.q !== ch.q) && sqRng() < 0.35) push({ t: barStart - 0.05 - sqRng() * 0.04, inst: 'gtr', k: 'squeak', v: 0.35 + sqRng() * 0.4 });
      }
    }

    function guitarBar(who, part) {
      const f = feel[who];
      const st8 = gtrState[who];
      let pat = fit((g.strum && g.strum[gLevel]) || 'D', steps);
      // band moments v1: the figure's own guitar rhythm ('K': on its kick, a kick after a gap rings, the rest are muted)
      if (M && M.g && (part === 'power' || part === 'chug' || part === 'strum')) {
        const sk = moments().strokes; if (sk) pat = fit(sk(M, kickPlayed, part), steps);
      }
      // kick lock v1: a band whose chugs are written on its kick (gtr.lock: 'kick') keeps them on the kick that is
      // playing. When that is not the kick the pattern was written against (a beat or groove the player chose, the
      // drummer set busier or quieter than the guitarist), every kick is a muted stroke, the written accents that
      // still land on a kick ring, and nothing is played where the kick is silent. With the written kick the written
      // pattern plays, unchanged.
      if (style.gtr.lock === 'kick' && (part === 'chug' || part === 'power') && band.drums.on && !mute.drums && kickPlayed.length === steps) {
        const written = fit(((g.drums && g.drums[gLevel]) || {}).K || '', steps);
        if (kickPlayed !== written && /[^.]/.test(kickPlayed)) pat = Array.from(kickPlayed, (c, i) => (c === '.' ? '.' : pat[i] === 'A' ? 'A' : 'P')).join('');
      }
      // riffs v1 (Phase 3 step 3): a heavy guitar part that moves. Where the band has riffs (moments.js: the `riffs`
      // table and riffAt, which chooses and places the notes), a section may be played as one: the accents of a power
      // or chug part leave the root for other notes of the song's mode. Not at low energy, in a bar with two chords,
      // or under a director's figure. No table, no riffs: the part plays as it always did.
      const RT = !M && (part === 'power' || part === 'chug') && gLevel !== 'low' && segs.length === 1 ? moments() : null;
      const riff = RT && RT.riffAt ? RT.riffAt(__mods, song, bar, steps) : null;
      if (riff && riff.pat) pat = fit(riff.pat, steps);
      const isUkePart = part === 'uke_chunk' || part === 'uke_split' || part === 'uke_fan' || part === 'uke_tima';
      const isUke = band.gtr.voice === 'uke' || band.gtr.voice === 'baritone' || isUkePart;
      const gtrTunNow = isUke ? activeUkeTuning(band.gtr.voice === 'baritone' ? 'baritone' : 'uke') : activeGuitarTuning();
      const gripFor = (ch, near) => {
        const pcs = chordPcs(ch, keyCtx);
        const bassPc = mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root));
        if (isUke) return ukuleleGrip(pcs, bassPc, near, gtrTunNow);
        return guitarGrip(pcs, bassPc, near, gtrTunNow) || guitarGrip(pcs, pcs[0], near, gtrTunNow) || powerGrip(pcs[0], gtrTunNow);
      };
      const pluck = (t, s, fret, v, muteAmt = 0, lv = null, midiShift = 0) => {
        // heavy guitar v1: a power chord or a chug names its fret, so the engine can play that position's recording
        push({ t, inst: who, k: 'pluck', s, n: (gtrTunNow[s] ?? STANDARD_TUNING[s] ?? 40) + fret + midiShift, v: lv != null ? Math.max(0.05, Math.min(1, v)) : f.vel(v), mute: muteAmt, ...(lv != null ? { lv } : null), ...(part === 'power' || part === 'chug' ? { fr: fret } : null) });
        st8.ringing[s] = true;
      };
      const chunkHit = (t, frets, v) => {
        const midS = Math.min(frets.length - 1, Math.max(0, Math.floor(frets.length / 2)));
        const n = (gtrTunNow[midS] ?? 64) + Math.max(0, frets[midS] || 0);
        for (let s = 0; s < 6; s++) st8.ringing[s] = false;
        push({ t, inst: who, k: 'chunk', n, v: Math.max(0.12, Math.min(1, v)) });
      };
      const damp = (t, s, fast) => {
        if (!st8.ringing[s]) return;
        const relMs = (part === 'chug' || part === 'power') && fast ? 22
          : (song.style === 'funk' || song.style === 'reggae' || song.style === 'ska') ? 42
          : fast ? 32
          : (song.style === 'ambient' || song.style === 'ballad' || song.style === 'shoegaze') ? 165
          : 95;
        push({ t, inst: who, k: 'damp', s, fast: !!fast, relMs });
        st8.ringing[s] = false;
      };
      const strum = (t, frets, dir, v, muteAmt, nStrings, lv = null) => {
        const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
        let use = dir === 'U' ? strings.slice().reverse().slice(0, nStrings || 4) : strings;
        const sweep = Math.max(0.006, 0.03 - v * 0.016) * (dir === 'U' ? 0.8 : 1);
        // strings not in this grip stop when the hand moves
        for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.012, s, true);
        use.forEach((s, i) => pluck(t + (sweep * i) / Math.max(1, use.length - 1), s, frets[s], v * (1 - i * 0.035), muteAmt, lv));
      };

      // the hand v1: one touch for the bar (every string of every stroke from one recorded dynamic), and the stroke
      const touch = 0.52 + 0.06 * bar.energy;
      // (not the high-gain voice: its strokes are hit hard and whole, and its level after the amp follows the written strength)
      const hd = st8.hand, hum = Math.min(1, human), handOn = band.gtr.voice !== 'heavy';
      if (hd.bar !== idx) { hd.bar = idx; hd.barDb = 0.7 * hd.barDb + handGauss(hd.rng) * 0.6; }
      const stroke = (t, frets, st, c, v, nextT, first) => {
        const down = c !== 'U' && c !== 'u', soft = c === 'd' || c === 'u', d = down ? 'D' : 'U', r = hd.rng;
        const key = bar.si + '|' + pat + '|' + st;
        const h = hd.habits[key] || (hd.habits[key] = { lo: handDraw(r, HAND_MISS[d][0]) + (soft && down ? 1 : 0), hi: handDraw(r, HAND_MISS[d][1]) + (soft && !down ? 1 : 0), db: handGauss(r) * 0.8, dt: handGauss(r) * 0.004, gap: HAND_GAP[d] * Math.exp(handGauss(r) * 0.1), lift: 0.8 + r() * 0.1, bal: [0, 0, 0, 0, 0, 0].map(() => handGauss(r) * HAND_BALANCE) });
        const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
        let lo = h.lo, hi = h.hi;
        if (r() < 0.22) { if (r() < 0.5) lo = Math.max(0, lo + (r() < 0.5 ? -1 : 1)); else hi = Math.max(0, hi + (r() < 0.5 ? -1 : 1)); }
        if (first || c === 'A') lo = 0; // a new chord, the bar's first stroke and an accent state the bass
        const least = Math.min(strings.length, soft ? 2 : 3);
        while (strings.length - lo - hi < least) { if (lo > 0 && (down || hi === 0)) lo--; else hi--; }
        const use = strings.slice(lo, strings.length - hi), order = down ? use : use.slice().reverse();
        hd.drift = 0.85 * hd.drift + handGauss(r) * 0.0015;
        // written strengths put an upstroke 5 to 6 dB under a downstroke; players put it about 2 under. Keep the plain
        // downstroke where it is written and bring the rest 45% of the way to it.
        const ref = 0.88 * velScale, vw = ref * Math.pow(Math.max(0.05, v) / ref, HAND_CONTRAST);
        const db = (h.db + hd.barDb + handGauss(r) * 0.5) * hum, vs = vw * Math.pow(10, db / 27);
        const gap = h.gap * Math.exp(handGauss(r) * 0.06) * Math.pow(10, -(db + 27 * Math.log10(Math.max(0.2, v) / 0.7)) / 60);
        const { offs, dbs } = handSweep(d, order.length, gap, db + 27 * Math.log10(vw / ref), () => handGauss(r));
        // the middle of the sweep sits on the beat
        const start = Math.max(0, t + (h.dt + hd.drift) * hum - offs[offs.length - 1] / 2);
        for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(start - 0.012, s, true);
        order.forEach((s, j) => pluck(start + offs[j], s, frets[s], vs * Math.pow(10, (dbs[j] + h.bal[s] * hum) / 27), 0, touch));
        // between strokes: a shape with no open string is let go when there is time to (the chord falls about 20 dB)
        if (nextT - t >= HAND_LIFT && !strings.some((s) => frets[s] === 0)) { const tl = t + (nextT - t) * h.lift; strings.forEach((s, j) => damp(tl + j * 0.0015, s, false)); }
      };

      if (part === 'uke_chunk' || part === 'uke_split' || part === 'uke_fan') {
        // Conv 10 U2: authentic ukulele accompanist stroke parts (chunk backbeat, Formby split stroke, triplet/fan stroke)
        const UKE_PATS = {
          uke_chunk: {
            16: { low: 'D...X...D...X...', mid: 'D...X.u..uX.u...', high: 'D.u.X.u..uX.u.u.' },
            12: { low: 'D..X..D..X..', mid: 'D.uX.uD.uX.u', high: 'D.uX.uD.uX.u' },
          },
          uke_split: {
            16: { low: 'D.u.X.u.D.u.X.u.', mid: 'D.u.t.u.D.u.X.u.', high: 'D.u.X.u.t.u.X.u.' },
            12: { low: 'D.uX.uD.uX.u', mid: 'D.ut.uD.uX.u', high: 'D.uX.ut.uX.u' },
          },
          uke_fan: {
            16: { low: 'D...F...D...F...', mid: 'D.u.F.u.D.u.F.u.', high: 'F.u.X.u.F.u.X.u.' },
            12: { low: 'D..F..D..F..', mid: 'D.uF.uD.uF.u', high: 'F.uX.uF.uX.u' },
          },
        };
        const uTable = (UKE_PATS[part][steps] || UKE_PATS[part][16]);
        const uPat = fit(uTable[gLevel] || uTable.mid, steps);
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, gripPos);
          for (let st = seg.from; st < seg.to; st++) {
            const c = uPat[st];
            if (c === '.') continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1) + (fC ? fC(st) : 0);
            const baseV = velScale * accent(st, sub) * (who === 'gtr2' ? 0.94 : 1);
            if (c === 'X') {
              chunkHit(t, frets, 0.84 * baseV);
            } else if (c === 't') {
              // Formby split thumb catch: crisp thumb on string 4 (s=0) + light upper catch
              pluck(t, 0, frets[0], 0.72 * baseV, 0.12, touch);
              if (frets.length >= 4) pluck(t + 0.012, 3, frets[3], 0.44 * baseV, 0.08, touch);
            } else if (c === 'F') {
              // Triplet / fan flourish: Index down -> Thumb down -> Index up inside one step
              const dt = Math.max(0.032, stepSec * 0.34);
              strum(t, frets, 'D', 0.84 * baseV, 0, 4, touch);
              pluck(t + dt, 0, frets[0], 0.68 * baseV, 0, touch);
              strum(t + dt * 2, frets, 'U', 0.66 * baseV, 0, 3, touch);
            } else {
              let nx = st + 1; while (nx < steps && uPat[nx] === '.') nx++;
              const v = (c === 'D' ? 0.84 : 0.62) * baseV;
              stroke(t, frets, st, c, v, stepTime(barStart, nx), st === seg.from);
            }
          }
        });
      } else if (part === 'uke_tima') {
        // Conv 10 U2: authentic 4-string T-I-M-A fingerpicking (0=G string/Thumb, 1=C/Index, 2=E/Middle, 3=A/Ring)
        const TIMA = {
          16: { low: '0.1.2.3.0.1.2.3.', mid: '0.1.2.3.1.2.3.1.', high: '0123213201232132' },
          12: { low: '0.1.2.3.2.1.', mid: '012321012321', high: '012312012321' },
        };
        const tPat = fit(((TIMA[steps] || TIMA[16])[gLevel]) || TIMA[16].mid, steps);
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, gripPos);
          for (let st = seg.from; st < seg.to; st++) {
            const c = tPat[st];
            if (c === '.') continue;
            const s = Math.min(frets.length - 1, Number(c));
            if (!(s >= 0) || frets[s] < 0) continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1);
            const isThumb = s === 0;
            pluck(t, s, frets[s], (isThumb ? 0.80 : 0.64) * velScale * accent(st, sub), 0, touch);
          }
        });
      } else if (part === 'strum' || part === 'funk') {
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, part === 'funk' ? 7 : gripPos);
          const top = part === 'funk' ? frets.map((fr, s) => (s < 2 ? -1 : fr)) : frets;
          for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.') continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1) + (fC ? fC(st) : 0);
            const down = c === 'D' || c === 'd' || c === 'C' || c === 'A' || (c === 'm' && st % 2 === 0);
            const v = (c === 'D' || c === 'A' || c === 'C' ? 0.88 : c === 'U' ? 0.68 : c === 'm' ? 0.5 : 0.5) * velScale * accent(st, sub) * (who === 'gtr2' ? 0.94 : 1);
            if ((c === 'm' || c === 'X') && isUke) chunkHit(t, top, Math.max(0.65, v * 1.2));
            else if (c === 'm') strum(t, top, down ? 'D' : 'U', v, 1, 4, handOn ? touch : null);
            else if (!handOn) {
              strum(t, top, down ? 'D' : 'U', v, 0, 4);
              if (c === 'C') for (let s = 0; s < 6; s++) if (top[s] >= 0) damp(t + stepSec * 0.9, s, true);
            } else {
              let nx = st + 1; while (nx < steps && pat[nx] === '.') nx++;
              stroke(t, top, st, c, v, c === 'C' ? t : stepTime(barStart, nx), st === seg.from);
              if (c === 'C') for (let s = 0; s < 6; s++) if (top[s] >= 0) damp(t + stepSec * 0.9, s, true);
            }
          }
        });
      } else if (part === 'arp' || part === 'travis') {
        const ap = part === 'arp' ? fit((ARP[steps] || ARP[16])[gLevel], steps) : fit(TRAVIS[steps] || TRAVIS[16], steps);
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, gripPos);
          const sounding = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
          const bassS = sounding[0];
          for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(stepTime(barStart, seg.from) - 0.01, s, true);
          for (let st = seg.from; st < seg.to; st++) {
            const c = ap[st];
            if (c === '.') continue;
            let s;
            if (c === 'b') s = bassS;
            else if (c === 'a') s = sounding[Math.min(sounding.length - 1, sounding.indexOf(bassS) + (bassS === 0 ? 2 : 1))];
            else if (part === 'travis') s = Math.min(5, Number(c) - 1);
            else s = sounding[Math.min(sounding.length - 1, Number(c) - 1)];
            if (s == null || frets[s] < 0) continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1);
            const isBass = c === 'b' || c === 'a';
            pluck(t, s, frets[s], (isBass ? 0.78 : 0.62) * velScale, part === 'travis' && isBass ? 0.35 : 0);
            if (part === 'travis' && st === seg.from && gLevel !== 'low') pluck(t + 0.004, 5, frets[5] >= 0 ? frets[5] : 0, 0.55 * velScale);
          }
        });
      } else if (part === 'power' || part === 'chug') {
        segs.forEach((seg) => {
          const pcs = chordPcs(seg.chord, keyCtx);
          const rootPc = mod12(tonicPc(keyCtx) + (seg.chord.bass != null ? seg.chord.bass : seg.chord.root));
          const chugTun = activeGuitarTuning();
          const frets = powerGrip(rootPc, chugTun, true);
          let dt = style.downtune || 0;
          if (dt) {
            const s0 = frets.findIndex((fr) => fr >= 0);
            if (s0 >= 0) {
              const base = (chugTun[s0] ?? STANDARD_TUNING[s0] ?? 40) + frets[s0];
              while (base + dt > 34 && base + dt - 12 >= 23) dt -= 12;
            }
          }
          for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.') {
              // Thall noise-gate choke: pitch-black dead stop right after a hit
              if (style.thall && st > seg.from && pat[st - 1] !== '.') {
                const tDamp = stepTime(barStart, st) - 0.008;
                for (let s = 0; s < 6; s++) damp(tDamp, s, true);
              }
              continue;
            }
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.3 : 0.7) + (fK && style.gtr.lock === 'kick' && (kickPlayed[st] || '.') !== '.' ? fK(st) : fC ? fC(st) : 0);
            const pm = c === 'P';
            const v = (pm ? 0.8 : 0.95) * velScale;
            if (riff && !pm && !style.thall) { const grip = riff.grip(c, seg.chord, frets); if (grip) { strum(t, grip, 'D', v, 0, 3); continue; } }
            if (part === 'chug' && pm) {
              // chug: just the root string (plus fifth at higher energy), tightly muted
              const s0 = frets.findIndex((fr) => fr >= 0);
              for (let s = 0; s < 6; s++) if (s !== s0 && s !== s0 + 1) damp(t - 0.005, s, true);
              pluck(t, s0, frets[s0], v, style.thall ? 0.91 : 0.88, null, dt);
              if (gLevel !== 'low' && frets[s0 + 1] >= 0) pluck(t + 0.003, s0 + 1, frets[s0 + 1], v * 0.9, style.thall ? 0.91 : 0.88, null, dt);
            } else if (style.thall) {
              // Thall ringing accent: subterranean root + fifth + dissonant b9/tritone grind + pitch-pedal bend
              const s0 = frets.findIndex((fr) => fr >= 0);
              for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.008, s, true);
              if (s0 >= 0) {
                pluck(t, s0, frets[s0], Math.min(1, v * 1.04), 0, null, dt);
                if (frets[s0 + 1] >= 0) pluck(t + 0.004, s0 + 1, frets[s0 + 1], v * 0.92, 0, null, dt);
                if (frets[s0 + 2] >= 0) {
                  // On double-tracked gtr2 or off-beat lurches, grind a minor-2nd (+13) or tritone (+6) dissonance
                  const diss = (who === 'gtr2' && gLevel === 'high') ? 1 : (st > 0 && gLevel !== 'low') ? -6 : 0;
                  pluck(t + 0.008, s0 + 2, frets[s0 + 2], v * 0.8, 0, null, dt + diss);
                }
                // Iconic Buster Odeholm pitch-shifter dive or +1 semitone whine on held accents
                const held = st + 1 < seg.to && pat[st + 1] === '.';
                if (held) {
                  const bendT = t + stepSec * 0.42;
                  const lastAccent = st >= steps - 4 && gLevel === 'high';
                  const semi = lastAccent ? -12 : st === 0 ? -1 : 1;
                  const glide = lastAccent ? 140 : st === 0 ? 95 : 70;
                  push({ t: bendT, inst: who, k: 'bend', s: s0, semi, glide });
                  if (frets[s0 + 1] >= 0) push({ t: bendT, inst: who, k: 'bend', s: s0 + 1, semi, glide });
                  if (frets[s0 + 2] >= 0) push({ t: bendT, inst: who, k: 'bend', s: s0 + 2, semi, glide });
                }
              }
            } else if (dt) {
              const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
              for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.012, s, true);
              strings.forEach((s, i) => pluck(t + (0.012 * i) / Math.max(1, strings.length - 1), s, frets[s], v * (1 - i * 0.035), pm ? 0.75 : 0, null, dt));
            } else strum(t, frets, 'D', v, pm ? 0.75 : 0, 3);
          }
        });
      } else if (part === 'boogie') {
        segs.forEach((seg) => {
          const rootPc = mod12(tonicPc(keyCtx) + seg.chord.root);
          let s0 = 0;
          const chugTun = activeGuitarTuning();
          let fr = mod12(rootPc - chugTun[0]);
          if (fr > 5) { s0 = 1; fr = mod12(rootPc - chugTun[1]); }
          const shape = gLevel === 'high' ? [2, 2, 4, 4, 5, 5, 4, 4] : [2, 2, 4, 4, 2, 2, 4, 4];
          const swung = sub === 3 ? [0, 2, 3, 5, 6, 8, 9, 11] : [0, 2, 4, 6, 8, 10, 12, 14];
          swung.forEach((st, i) => {
            if (st < seg.from || st >= seg.to) return;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.3 : 1);
            const v = (i % 2 === 0 ? 0.85 : 0.7) * velScale;
            pluck(t, s0, fr, v, 0.4);
            pluck(t + 0.006, s0 + 1, fr + shape[i], v * 0.95, 0.4);
          });
        });
      }
    }

    // ── keys ──
    if (band.keys.on && !mute.keys) {
      const part = (bar.sec.parts && bar.sec.parts.keys) || band.keys.part || style.keys.part;
      const kLevel = levelFor(bar.energy, band.keys.busy);
      const f = feel.keys;
      const kRole = synthRole(keysVoice);
      // strings v2: the string section bows each part its own way (kArt: sus, spic, pizz, trem) and can swell into a
      // held chord (kAtk, seconds): long notes sustained, soft ones eased in; eighths and comping spiccato; a quiet
      // arpeggio and a ballad's left hand pizzicato; the bar before a louder section tremolo, the classic build
      const bowed = keysVoice === 'strings';
      let kArt = null, kAtk = 0;
      // in a high-gain band the section digs in to be heard (Power Metal, chosen by Owner at this level); the guitar's
      // sound names the genre, so this holds with the guitar muted too
      // and in an acoustic band it plays under the guitar, not over it (Owner, the folk ground: "a little too loud")
      // (a level, `g`, not a harder bow: the bow's dynamic is the section's, `lv`, so a chord never flips between the
      // soft and the loud recording on a whim of velocity; Owner, round three: "the dynamics still feel stilted")
      const bowG = !bowed ? 1 : band.gtr.voice === 'acoustic' || band.gtr.voice === 'nylon' ? 0.42 : 1;
      const bowLv = bar.energy <= 2 ? 0.4 : 0.9;
      const note = (t, n, v, len) => { const on = { t, inst: 'keys', k: 'on', n, v: Math.min(1, v) }; if (kArt) { on.art = kArt; on.lv = bowLv; if (bowG !== 1) on.g = bowG; if (kAtk) on.atk = kAtk; if (kAtk <= 0.03 && kArt !== 'spic' && kArt !== 'pizz') on.sk = 1; } push(on); const off = { t: t + len, inst: 'keys', k: 'off', n }; const nk = kArt === 'spic' || kArt === 'pizz' ? (off.art = kArt) + n : n;
        // the same key struck again: the earlier note ends there (its off would otherwise land after the new note's
        // start and silence it)
        const was = keysOff.get(nk); if (was && was.t > t) was.t = Math.max(t - 0.002, was.t0 ?? 0); off.t0 = t; keysOff.set(nk, off);
        push(off); return off; };
      const sUp = bowed && !!next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4;
      const piano = keysVoice === 'piano' || keysVoice === 'ep' || !!(SYNTHS[keysVoice] && SYNTHS[keysVoice][2]);
      const O = kRole === 'organ' ? ORGANIST[keysVoice] : null;
      // a grace smear into the top of some chords: the top note crushed from a semitone below
      const smearTop = (vc) => (O && O.smear && orgRnd() < O.smear * (bar.energy >= 3 ? 1 : 0.5) ? Math.max(...vc) : -1);
      if (O) {
        const turn = next && next.si !== bar.si, ne = next ? next.energy : bar.energy;
        // drawbars at the section's downbeat (and the song's first bar, whatever the organ was left on)
        const rg = orgReg(O, bar.energy), rk = rg.bars.join('') + !!rg.perc;
        if (rk !== orgState.reg) { push({ t: barStart, inst: 'keys', k: 'reg', bars: rg.bars, perc: rg.perc }); orgState.reg = rk; }
        // the rotary: up a beat ahead of a fast section, down on the downbeat of a slow one, fast on a final hold
        const want = bar.energy >= O.fast;
        if (want !== rotFast) { push({ t: barStart, inst: 'keys', k: 'rot', fast: want }); rotFast = want; }
        if (turn && ne >= O.fast && !rotFast) { push({ t: barStart + Math.max(0, barSec - Math.max(spb, 0.7)), inst: 'keys', k: 'rot', fast: true }); rotFast = true; }
        // the pedal: this bar's level, then a crescendo (or an easing off) through the last bar of a section
        const ex = (ORG_EXPR[bar.energy] || 0.8) + (O.ex || 0);
        if (orgState.expr !== ex) { push({ t: barStart, inst: 'keys', k: 'expr', v: ex, sec: 0.25 }); orgState.expr = ex; }
        if (turn && ne !== bar.energy) {
          const nx = (ORG_EXPR[ne] || 0.8) + (O.ex || 0), up = ne > bar.energy;
          push({ t: barStart + (up ? 0 : barSec / 2), inst: 'keys', k: 'expr', v: up ? Math.min(1, nx + 0.06) : nx, sec: up ? barSec : barSec / 2 });
          orgState.expr = -1;
        }
        // a palm glissando up the scale into a louder section: the last beat, landing just before the downbeat
        if (O.gliss && turn && ne >= 4 && ne > bar.energy && orgRnd() < O.gliss) {
          const sc = (MODES[keyCtx.mode] || MODES.major).steps.map((x) => mod12(tonicPc(keyCtx) + x));
          const run = [];
          for (let n = 65; n <= 86; n++) if (sc.includes(mod12(n))) run.push(n);
          const w = Math.min(spb, 0.42), at = barStart + barSec - w - 0.02;
          run.forEach((n, i) => note(at + (w * i) / run.length, n, 0.55 + 0.3 * (i / run.length), 0.06));
        }
      }
      // bowed and blown sounds hold a common tone across the change instead of re-attacking it
      const sustains = !piano && (keysVoice === 'strings' || (!!kRole && kRole !== 'arp' && kRole !== 'chip'));
      segs.forEach((seg, segIdx) => {
        const pcs = chordPcs(seg.chord, keyCtx);
        const kSlot = barSegOffset[idx] + segIdx;
        const voicing = (brainKeys && brainKeys[kSlot] && brainKeys[kSlot].length) ? brainKeys[kSlot].slice(0, bar.energy >= 4 ? 4 : 3) : keysVoicing(pcs, prevKeys, 52, 79, bar.energy >= 4 ? 4 : 3);
        prevKeys = voicing;
        const segT = stepTime(barStart, seg.from);
        // the segment ends where its last step ends (stepTime of the fractional step seg.to - 0.001 is already the next
        // step's time, so adding a step ran every held chord a sixteenth into the next one: the overlap soured the
        // change, defeated the ties, and the old chord's late note-off then silenced the re-struck note. Owner, strings
        // v2 rounds three and four: "sour overlap", "goes quiet or silences at strange times")
        const segEnd = stepTime(barStart, seg.to - 1) + stepSec;
        const lhRoot = bassNote(mod12(tonicPc(keyCtx) + (seg.chord.bass ?? seg.chord.root)), 45, band.bass.on ? 40 : 33, band.bass.on ? 52 : 45);
        const fifth = lhRoot + 7;
        // the way this part is bowed, and how long a sustained note takes to swell in: only a slow song's quiet pad eases
        // in, and gently (Owner, 6 Dec: Disco's "attack glides in too slowly for the song" at a third of a second)
        if (bowed) { kArt = part === 'arp' ? (kLevel === 'low' ? 'pizz' : 'spic') : /^(pulse|comp|bubble)$/.test(part) ? 'spic' : sUp && part !== 'ballad' ? 'trem' : 'sus'; kAtk = kArt === 'trem' ? 0.08 : kArt !== 'sus' ? 0 : part === 'pad' && song.tempo < 80 ? (bar.energy <= 2 ? 0.12 : 0.06) : part === 'ballad' ? 0.1 : 0.03; }
        if (part === 'pad') {
          const trem = sUp;
          // a loud, straight, quick song: the top line drives in spiccato octaves (below), and the held chord steps back
          // under them (Owner, round five: "the sustains are loud in the mix, and the stabs are quiet")
          const drive = bowed && !trem && bar.energy >= 4 && sub === 4 && (swing || 0) < 0.1 && song.tempo >= 100;
          const v = (0.5 + bar.energy * 0.06) * f.vel(1) * (trem ? 1.12 : drive ? 0.7 : 1);
          const held = new Map();
          const sm = smearTop(voicing);
          // a held chord lets go as the next arrives (the 0.13 s overlap of round three soured the changes)
          const tail = 0.03;
          voicing.forEach((n, i) => {
            const prev = sustains && !trem ? padHeld.get(n) : null;
            if (prev && Math.abs(prev.t - (segT + tail)) < 0.08) { prev.t = segEnd + tail; held.set(n, prev); return; }
            const t = segT + f.offset(0.5) + i * 0.004, d = n === sm ? 0.06 : 0;
            if (d) note(t, n - 1, v * 0.9, 0.07);
            held.set(n, note(t + d, n, v, segEnd + tail - segT - d));
          });
          padHeld = trem ? new Map() : held;
          if (bar.energy >= 4 || (piano && !band.bass.on)) note(segT + f.offset(0.5), piano ? lhRoot : voicing[0] - 12, v * 0.8, segEnd + tail - segT);
          if (drive) {
            // a loud, straight, quick song: the top line drives in spiccato octaves over the held chord (disco's string
            // chops, symphonic metal's ostinato), eighths, the downbeats leaned on
            kArt = 'spic'; kAtk = 0;
            const top = Math.max(...voicing);
            for (let st = seg.from; st < seg.to; st += 2) { const t = stepTime(barStart, st) + f.offset(1); for (const n of [top, top + 12]) note(t, n, f.vel(0.55 * velScale * accent(st, sub)), stepSec * 1.6); }
          }
        } else if (part === 'block') {
          // half-note chords with the root under them; pedal lifts at the chord change
          const v = (0.48 + bar.energy * 0.06);
          const hits = seg.to - seg.from >= steps && kLevel !== 'low' ? [seg.from, seg.from + Math.round(steps / 2)] : [seg.from];
          hits.forEach((st, k) => {
            const t = stepTime(barStart, st) + f.offset(0.6) + (fC ? fC(st) : 0);
            const len = segEnd + 0.02 - t;
            const sm = k ? -1 : smearTop(voicing);
            voicing.forEach((n, i) => { const d = n === sm ? 0.06 : 0; if (d) note(t + i * 0.006, n - 1, f.vel(v * 0.9), 0.07); note(t + i * 0.006 + d, n, f.vel(v * (k ? 0.85 : 1)), len - d); });
            note(t, lhRoot, f.vel(v * 0.9), len);
          });
        } else if (part === 'ballad') {
          // broken left hand under a held right-hand chord
          const v = 0.42 + bar.energy * 0.06;
          const t0 = segT + f.offset(0.5);
          voicing.forEach((n, i) => note(t0 + 0.01 + i * 0.012, n, f.vel(v * 0.85), segEnd + 0.02 - t0));
          if (bowed) { kArt = 'pizz'; kAtk = 0; } // the cellos pluck the broken left hand
          const fig = kLevel === 'low' ? [lhRoot, fifth] : kLevel === 'mid' ? [lhRoot, fifth, lhRoot + 12, fifth] : [lhRoot, fifth, lhRoot + 12, lhRoot + 12 + ((QUALITIES[seg.chord.q] || QUALITIES.maj).iv[1] || 4), fifth + 12, lhRoot + 12, fifth];
          const every = Math.max(1, Math.round(((seg.to - seg.from) / fig.length)));
          for (let k = 0; k < fig.length; k++) {
            const st = seg.from + k * every;
            if (st >= seg.to) break;
            const t = stepTime(barStart, st) + f.offset(1);
            note(t, fig[k], f.vel(v * (k === 0 ? 0.95 : 0.7) * accent(st, sub)), segEnd + 0.02 - t);
          }
        } else if (part === 'pulse') {
          // eighth-note chords, the left hand on the strong beats
          const v = 0.45 + bar.energy * 0.05;
          const every = sub === 4 ? 2 : sub === 3 ? 3 : 3;
          for (let st = seg.from; st < seg.to; st += every) {
            const t = stepTime(barStart, st) + f.offset(1) + (fC ? fC(st) : 0);
            const len = stepSec * every * 0.8;
            voicing.forEach((n) => note(t, n, f.vel(v * accent(st, sub)), len));
            if (st % (sub * 2) === 0) note(t, lhRoot, f.vel(v * 0.9), stepSec * sub * 1.8);
          }
        } else if (part === 'comp') {
          const pat = fit(g.strum[kLevel], steps);
                    for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.' || c === 'm' || c === 'u' || c === 'd') continue;
            const t = stepTime(barStart, st) + f.offset(1) + (fC ? fC(st) : 0);
            const len = Math.min(stepSec * (c === 'C' ? 1.5 : 2.2), segEnd - t);
            const v = (c === 'U' ? 0.5 : 0.68) * velScale * accent(st, sub);
            voicing.forEach((n, i) => note(t + (piano ? i * 0.003 : 0), n, f.vel(v), len));
            if (piano && st === seg.from && !band.bass.on) note(t, lhRoot, f.vel(v), segEnd - t);
          }
        } else if (part === 'bubble') {
          // the reggae organ bubble: a low chord on the e and the a of each beat framing a higher one on the &, all
          // short and right on the grid (a triplet feel: low on the second triplet, high on the third)
                    const lo = voicing.slice(0, 3).map((n) => n - 12), hiQ = sub === 3 ? 2 : sub / 2;
          for (let st = seg.from; st < seg.to; st++) {
            const q = st % sub;
            if (!q || (kLevel === 'low' && q !== hiQ)) continue;
            const t = stepTime(barStart, st) + f.offset(1);
            (q === hiQ ? voicing : lo).forEach((n) => note(t, n, f.vel((q === hiQ ? 0.62 : 0.54) * velScale), stepSec * 0.55));
          }
        } else if (part === 'arp') {
          const notes = voicing.concat(voicing[0] + 12);
          const order = notes.concat(notes.slice(1, -1).reverse());
          let i = 0;
          const every = sub === 4 ? (kLevel === 'high' ? 1 : 2) : sub === 6 ? 2 : 1;
          for (let st = seg.from; st < seg.to; st += every) {
            const n = order[i++ % order.length];
            const t = stepTime(barStart, st) + f.offset(1);
            note(t, n, f.vel(0.55 * velScale * accent(st, sub)), stepSec * every * 1.6);
          }
        }
      });
    }

    // ── synth ── (synth engine v1: the fifth player, for lines that call and answer, riffs, arpeggios, stabs and pads)
    // (a resting string section comes in on a tremolo in the bar before the louder section, the classic entrance)
    if (syn.on && synVoice && !mute.synth && !(synVoice === 'strings' && bar.energy <= 2 && band.keys.on && !mute.keys && !(next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4))) {
      const part = (bar.sec.parts && bar.sec.parts.synth) || syn.part || 'pad';
      const sLevel = levelFor(bar.energy, syn.busy);
      const f = feel.synth;
      const sRole = synthRole(synVoice);
      const mono = sRole === 'lead' || sRole === 'bass';
      // strings v2: the string section as the fifth player, bowed the way its part asks (a pad sustained, tremolo in the
      // bar before a louder section; stabs, riffs and loud arpeggios spiccato, quiet ones pizzicato; a line legato), the
      // recorded dynamic the section's; beside another chordal player it rests in the quiet sections and enters as the
      // song lifts, as an arranger brings the strings in at the first chorus
      const sBow = synVoice === 'strings';
      const sArt = !sBow ? null : part === 'pad' ? (next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4 ? 'trem' : 'sus') : part === 'stabs' || part === 'riff' ? 'spic' : part === 'arp' || part === 'chip' ? (sLevel === 'low' ? 'pizz' : 'spic') : 'sus';
      const snote = (t, n, v, len, x) => {
        const on = { t, inst: 'synth', k: 'on', n, v: Math.max(0.05, Math.min(1, v)) }; if (x) Object.assign(on, x);
        if (sArt) { on.art = sArt; on.lv = bar.energy <= 2 ? 0.4 : 0.9; if (sArt === 'sus' || sArt === 'trem') { if (song.tempo < 80 && bar.energy <= 2 && part === 'pad') on.atk = 0.12; else { on.atk = 0.03; on.sk = 1; } } }
        push(on); const off = { t: t + len, inst: 'synth', k: 'off', n };
        const nk = sArt === 'spic' || sArt === 'pizz' ? (off.art = sArt) + n : n, was = synOff.get(nk);
        if (was && was.t > t) was.t = Math.max(t - 0.002, was.t0 ?? 0); off.t0 = t; synOff.set(nk, off);
        push(off); return off; };
      const tAt = (st) => stepTime(barStart, Math.floor(st)) + (st - Math.floor(st)) * stepSec;
      const scale = (MODES[keyCtx.mode] || MODES.major).steps.map((x) => mod12(tonicPc(keyCtx) + x));
      segs.forEach((seg) => {
        const pcs = chordPcs(seg.chord, keyCtx);
        const segT = stepTime(barStart, seg.from);
        // the segment ends where its last step ends (stepTime of the fractional step seg.to - 0.001 is already the next
        // step's time, so adding a step ran every held chord a sixteenth into the next one: the overlap soured the
        // change, defeated the ties, and the old chord's late note-off then silenced the re-struck note. Owner, strings
        // v2 rounds three and four: "sour overlap", "goes quiet or silences at strange times")
        const segEnd = stepTime(barStart, seg.to - 1) + stepSec;
        const root = mod12(tonicPc(keyCtx) + seg.chord.root);
        const qiv = (QUALITIES[seg.chord.q] || QUALITIES.maj).iv;
        if (part === 'pad' || part === 'stabs') {
          let voicing = keysVoicing(pcs, prevSyn, part === 'pad' ? 55 : 60, part === 'pad' ? 81 : 84, part === 'pad' && bar.energy >= 4 ? 4 : 3);
          prevSyn = voicing;
          if (mono) voicing = [voicing[voicing.length - 1]];
          if (part === 'pad') {
            const v = (0.48 + bar.energy * 0.05) * f.vel(1);
            const held = new Map();
            voicing.forEach((n, i) => {
              const prev = synHeld.get(n);
              if (prev && Math.abs(prev.t - (segT + 0.03)) < 0.08) { prev.t = segEnd + 0.03; held.set(n, prev); return; }
              held.set(n, snote(segT + f.offset(0.5) + i * 0.003, n, v, segEnd + 0.03 - segT));
            });
            synHeld = held;
          } else {
            // the off-beat of every beat (every other one when it is quiet), and a push into the next at full energy
            const off8 = sub % 2 === 0 ? sub / 2 : sub === 3 ? 2 : 1;
            for (let b = 0; b < beats; b++) {
              const st0 = b * sub + off8;
              if (st0 < seg.from || st0 >= seg.to || (sLevel === 'low' && b % 2 === 0)) continue;
              const t = stepTime(barStart, st0) + f.offset(0.6);
              const v = 0.62 * velScale * (b % 2 ? 1 : 0.9);
              voicing.forEach((n) => snote(t, n, f.vel(v), Math.max(0.04, Math.min(stepSec * (sub === 4 ? 1.3 : 1.1), segEnd - t))));
              if (sLevel === 'high' && sub === 4 && b % 2 === 1 && st0 + 1 < seg.to) { const t2 = stepTime(barStart, st0 + 1); voicing.forEach((n) => snote(t2, n, f.vel(v * 0.8), stepSec * 0.9)); }
            }
          }
        } else if (part === 'arp' || part === 'chip') {
          // the chord's tones from its root (between A3 and G#4) up through two octaves
          const ivs = [...new Set(pcs.map((pc) => mod12(pc - root)))].sort((a, b) => a - b);
          const base = 57 + mod12(root - 9) + (sRole === 'chip' || part === 'chip' ? 12 : 0);
          const pool = []; for (let o = 0; o < 3; o++) for (const iv of ivs) pool.push(base + iv + 12 * o);
          const k = ivs.length;
          // an 8-bit arpeggio plays the chord in turn so fast it sounds as one chord (32nds on a sixteenth grid)
          const seq = part === 'chip' ? (sLevel === 'high' ? [0, 1, 2, k] : [0, 1, 2]) : sLevel === 'low' ? [0, 1, 2, 1] : sLevel === 'mid' ? [0, 1, 2, k, 2, 1] : [0, 2, k, k + 1, k + 2, k + 1, k, 2];
          const every = part === 'chip' ? (sub === 4 ? 0.5 : 1 / 3) : sub === 4 && sLevel === 'low' ? 2 : 1;
          let i = 0;
          for (let st0 = seg.from; st0 < seg.to - 1e-6; st0 += every) {
            const n = pool[Math.min(pool.length - 1, seq[i++ % seq.length])];
            const t = tAt(st0) + f.offset(0.4);
            snote(t, n, f.vel((part === 'chip' ? 0.62 : 0.58) * velScale * (every >= 1 ? accent(st0, sub) : 1)), stepSec * every * (part === 'chip' ? 0.9 : mono ? 0.8 : 0.55));
          }
        } else if (part === 'riff') {
          const pat = fit((style.synthRiff || SYN_RIFF)[sLevel], steps);
          const r0 = 60 + root;
          const near = (semi) => { const pc = mod12(root + semi); return scale.includes(pc) ? semi : scale.includes(mod12(pc - 1)) ? semi - 1 : semi + 1; };
          const iv = { R: 0, 3: qiv[1] || 4, 5: qiv[2] || 7, 8: 12, b: qiv.find((x) => x >= 9 && x <= 11) ?? near(10), 6: near(9), 9: near(14), 4: near(5) };
          for (let st0 = seg.from; st0 < seg.to; st0++) {
            const c = pat[st0];
            if (!(c in iv)) continue;
            let nx = st0 + 1; while (nx < seg.to && !(pat[nx] in iv)) nx++;
            const t = stepTime(barStart, st0) + f.offset(0.5);
            snote(t, r0 + iv[c], f.vel(0.62 * velScale * accent(st0, sub)), Math.max(stepSec * 0.5, (stepTime(barStart, nx) - t) * (mono ? 0.92 : 0.8)));
          }
        }
      });
      if (part === 'answer' || part === 'lead') {
        // call and answer: a line on the even bars of a phrase and its answer on the odd ones ('lead'), or only the
        // answers, in the space the band leaves at the end of a bar ('answer')
        const m = motifOf(bar.si);
        const isAnswer = bar.bi % 2 === 1;
        const play = part === 'lead' || (isAnswer && (sLevel !== 'low' || bar.bi % 4 === 3));
        if (play) {
          // the second answer of a four-bar phrase varies the first (question, answer, question, a different answer)
          const second = bar.bi % 4 === 3;
          const cells = part === 'lead' ? (isAnswer ? m.call2 : m.call) : second ? m.answer2 : m.answer;
          const contour = isAnswer ? (second ? m.ac2 : m.ac) : m.cc;
          const k = beats / 4;
          const center = SYN_CENTER[sRole] || 72;
          const ladder = []; for (let n = center - 15; n <= center + 15; n++) if (scale.includes(mod12(n))) ladder.push(n);
          const chordPcsAt = (st) => chordPcs(chordAt(Math.min(steps - 1, st)), keyCtx);
          const toneNear = (n, pcsSet) => { let best = n, d = 99; for (let x = n - 4; x <= n + 4; x++) if (pcsSet.includes(mod12(x)) && Math.abs(x - n) < d) { d = Math.abs(x - n); best = x; } return best; };
          const st0 = Math.round(cells[0][0] * k * sub);
          const startTone = toneNear(center, chordPcsAt(st0));
          let si0 = ladder.indexOf(startTone); if (si0 < 0) si0 = ladder.findIndex((x) => x >= startTone);
          const notes = [];
          cells.forEach(([at, len], j) => {
            const st = at * k * sub;
            if (st >= steps) return;
            let n = ladder[Math.max(0, Math.min(ladder.length - 1, si0 + contour[j % contour.length]))];
            const last = j === cells.length - 1;
            // on the beat, and at the end, the line lands on the chord (the last note of a section's last bar on its root)
            if (last || Number.isInteger(at)) n = toneNear(n, last && bar.last ? [mod12(tonicPc(keyCtx) + chordAt(Math.min(steps - 1, Math.floor(st))).root)] : chordPcsAt(Math.floor(st)));
            // a line that repeats a note too much stands still: step on instead (toward the contour), still on the chord where it lands
            const prev = notes.length ? notes[notes.length - 1].n : null;
            if (prev === n && (j > 1 && notes[notes.length - 2].n === n || last)) {
              const dir = (contour[j % contour.length] - contour[(j + contour.length - 1) % contour.length]) >= 0 ? 1 : -1;
              const li = ladder.indexOf(n); let alt = ladder[Math.max(0, Math.min(ladder.length - 1, li + dir))] ?? n;
              if (last || Number.isInteger(at)) { const pcsSet = chordPcsAt(Math.floor(st)); for (let x = 1; x <= 7; x++) { const c = n + dir * x; if (pcsSet.includes(mod12(c))) { alt = c; break; } } }
              n = alt;
            }
            notes.push({ st, len: Math.min(len * k * sub, steps - st), n });
          });
          notes.forEach((x, j) => {
            const t = tAt(x.st) + f.offset(0.7);
            const glide = mono && j === m.glide % Math.max(1, notes.length - 1) && j + 1 < notes.length && notes[j + 1].n !== x.n;
            const v = (j === 0 ? 0.78 : Number.isInteger(x.st / sub) ? 0.72 : 0.64) * velScale / 0.93;
            snote(t, x.n, f.vel(v), x.len * stepSec * (glide ? 1.08 : mono ? 0.9 : 0.85));
          });
        }
      }
    }

    // ── band director v1: stop-time and breaks ──
    // Stop-time: the whole band hits together on the given beats and is silent between (the soloist fills the
    // space); a break: the band stops for the bar, after an optional hit on the one.
    if (stopped) {
      const hitBeats = D.stop ? D.stop.hits || [0] : D.tacet.hit ? [0] : [];
      // what was ringing stops with the band
      for (const lane of ['gtr', 'gtr2']) if (band[lane === 'gtr2' ? 'gtr' : lane] && band.gtr.on) { push({ t: barStart - 0.004, inst: lane, k: 'damp', s: -1 }); gtrState[lane].ringing.fill(false); }
      if (band.bass.on) push({ t: barStart - 0.004, inst: 'bass', k: 'off', n: -1 });
      if (syn.on) { push({ t: barStart - 0.004, inst: 'synth', k: 'off', n: -1 }); synHeld = new Map(); }
      padHeld = new Map();
      const hv = (D.stop && D.stop.vel) || 1;
      hitBeats.forEach((hb, hi) => {
        const st = Math.max(0, Math.min(steps - 1, Math.round(hb * sub)));
        const t = stepTime(barStart, st);
        const ch = chordAt(st);
        const pcs = chordPcs(ch, keyCtx);
        const last = hi === hitBeats.length - 1;
        const len = Math.min(spb * (last ? 0.55 : 0.4), ((hitBeats[hi + 1] != null ? hitBeats[hi + 1] * spb : beats * spb) - hb * spb) * 0.8);
        if (band.drums.on && !(bar.sec.mute || {}).drums) {
          push({ t, inst: 'drums', k: 'hit', p: 'K', v: Math.min(1, 0.92 * hv) });
          push({ t, inst: 'drums', k: 'hit', p: hi === 0 && D.stop && D.stop.crash !== false ? 'C' : 'S', v: Math.min(1, (hi === 0 ? 0.9 : 0.8) * hv) });
        }
        if (band.bass.on && !(bar.sec.mute || {}).bass) {
          const n = bassNote(mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root)), prevBass);
          push({ t, inst: 'bass', k: 'on', n, v: Math.min(1, 0.86 * hv), art: 'pluck' }); push({ t: t + len, inst: 'bass', k: 'off', n });
        }
        const kPart = (bar.sec.parts && bar.sec.parts.keys) || band.keys.part || style.keys.part;
        if (band.keys.on && kPart !== 'none' && !(bar.sec.mute || {}).keys) {
          const v = keysVoicing(pcs, prevKeys); prevKeys = v;
          v.forEach((n, i) => { push({ t: t + i * 0.004, inst: 'keys', k: 'on', n, v: Math.min(1, 0.62 * hv) }); push({ t: t + len, inst: 'keys', k: 'off', n }); });
        }
        const gPart = (bar.sec.parts && bar.sec.parts.gtr) || band.gtr.part || style.gtr.part;
        if (band.gtr.on && gPart !== 'none' && !(bar.sec.mute || {}).gtr) {
          const gtrTun = activeGuitarTuning();
          const frets = guitarGrip(pcs, mod12(tonicPc(keyCtx) + ch.root), gripPos, gtrTun) || powerGrip(pcs[0], gtrTun);
          frets.forEach((fr, sI) => fr >= 0 && push({ t: t + sI * 0.008, inst: 'gtr', k: 'pluck', s: sI, n: gtrTun[sI] + fr, v: Math.min(1, 0.85 * hv), mute: 0 }));
          push({ t: t + len, inst: 'gtr', k: 'damp', s: -1 });
        }
        const sPart = (bar.sec.parts && bar.sec.parts.synth) || syn.part || 'pad';
        if (syn.on && synVoice && (sPart === 'pad' || sPart === 'stabs') && !(bar.sec.mute || {}).synth) {
          const v = keysVoicing(pcs, prevSyn, 55, 81, 3); prevSyn = v;
          v.forEach((n) => { push({ t, inst: 'synth', k: 'on', n, v: Math.min(1, 0.6 * hv) }); push({ t: t + len, inst: 'synth', k: 'off', n }); });
        }
      });
    }

    // ── click ──
    const gi = (opts.barOffset || 0) + idx;
    const inGap = gap && gi % (gap.play + gap.rest) >= gap.play;
    if (inGap) {
      // practice gap: the band drops out and only the click keeps time
      events.length = evStart;
      for (let i = 0; i < beats; i++) push({ t: barStart + i * spb, inst: 'click', k: 'tick', accent: i === 0, v: 0.85 });
      for (const lane of ['gtr', 'gtr2']) push({ t: barStart, inst: lane, k: 'damp', s: -1 });
      push({ t: barStart, inst: 'bass', k: 'off', n: -1 });
      push({ t: barStart, inst: 'synth', k: 'off', n: -1 });
    } else if (song.click) for (let i = 0; i < beats; i++) push({ t: barStart + i * spb, inst: 'click', k: 'tick', accent: i === 0, v: 0.8 });
  });

  let length = t0 + bars.length * barSec;

  // ── ending: one final hit, let it ring, then the band stops together ──
  if (opts.ending && bars.length) {
    const lastBar = bars[bars.length - 1];
    const ch = lastBar.segs[lastBar.segs.length - 1];
    const t = length;
    const pcs = chordPcs(ch, keyCtx);
    if (band.drums.on) {
      push({ t, inst: 'drums', k: 'hit', p: 'K', v: 0.95 });
      push({ t, inst: 'drums', k: 'hit', p: 'C', v: 0.95 });
    }
    if (band.bass.on) {
      const n = bassNote(mod12(tonicPc(keyCtx) + ch.root), prevBass);
      push({ t, inst: 'bass', k: 'on', n, v: 0.85, art: 'pluck' });
      push({ t: t + barSec * 1.5, inst: 'bass', k: 'off', n });
    }
    if (band.gtr.on && (band.gtr.part || style.gtr.part) !== 'none') {
      const gtrTun = activeGuitarTuning();
      const frets = guitarGrip(pcs, mod12(tonicPc(keyCtx) + ch.root), 0, gtrTun) || powerGrip(pcs[0], gtrTun);
      frets.forEach((fr, s) => fr >= 0 && push({ t: t + s * 0.012, inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.85, mute: 0 }));
      push({ t: t + barSec * 1.6, inst: 'gtr', k: 'damp', s: -1 });
    }
    if (band.keys.on && (band.keys.part || style.keys.part) !== 'none') {
      const v = keysVoicing(pcs, prevKeys);
      v.forEach((n) => { push({ t, inst: 'keys', k: 'on', n, v: 0.6 }); push({ t: t + barSec * 1.5, inst: 'keys', k: 'off', n }); });
      // the organist leans on the last chord: the rotary spins up under it and the pedal goes down
      const O = synthRole(keysVoice) === 'organ' && ORGANIST[keysVoice];
      if (O && O.hold) { push({ t: t - 0.05, inst: 'keys', k: 'rot', fast: true }); push({ t, inst: 'keys', k: 'expr', v: 0.97, sec: barSec }); }
    }
    if (syn.on && synVoice && (syn.part || 'pad') !== 'none') {
      // a line ends on the key's root; chords on the last chord
      const sRole = synthRole(synVoice);
      const line = sRole === 'lead' || sRole === 'bass' || ['answer', 'lead', 'riff'].includes(syn.part);
      const v = line ? [(SYN_CENTER[sRole] || 72) - 6 + mod12(tonicPc(keyCtx) + ch.root - (SYN_CENTER[sRole] || 72) + 6)] : keysVoicing(pcs, prevSyn, 55, 81);
      v.forEach((n) => { push({ t, inst: 'synth', k: 'on', n, v: 0.62 }); push({ t: t + barSec * 1.5, inst: 'synth', k: 'off', n }); });
    }
    length += barSec * 2;
  }

  // Guard against any non-finite timestamp/velocity poisoning the audio scheduler
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (!Number.isFinite(ev.t)) events.splice(i, 1);
    else if (ev.v != null && !Number.isFinite(ev.v)) ev.v = 0.7;
  }
  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  for (const e of events) if (e.t < 0) e.t = 0;
  if (BRAIN && brainAnalysis) {
    try { BRAIN.emitTelemetry({ analysis: brainAnalysis, segmentAnalysis: brainSegAnalysis, expr: brainExpr, guides: brainGuides, spice: _spice, style: song.style, bars: bars.length, segments: brainSegChords.length }); } catch (_) {}
  }
  return { events, marks, length, secPerBeat: spb, beatsPerBar: beats, barSec, countIn: t0, bars: bars.length, hash: hash(events), brain: brainAnalysis ? { analysis: brainAnalysis, segmentAnalysis: brainSegAnalysis, expr: brainExpr, guides: brainGuides, spice: _spice } : null };
}

return { mulberry32, grooveFor, levelFor, beatBar, beatFromStyle, songBars, arrange, momentBar, swingCurve, hand: { gap: HAND_GAP, sweep: handSweep } };
})();
__mods["songs"] = (() => {
// Song model, progression presets and starting templates.
const { KIT_MORE, BASS_MORE, SYNTH_FOR } = __mods["genres"];
const { STYLES, VOICE_ALIAS, KIT_ALIAS, SYNTHS } = __mods["styles"];
const { MODES } = __mods["theory"];
const C = (root, q = 'maj', bass) => (bass == null ? { root, q } : { root, q, bass });
const bars = (...chords) => chords.map((c) => (Array.isArray(c) ? c : [c]));

/**
 * Roman-numeral chord notation, relative to the key:  "I V/7 vi7 IVmaj7"  — one token per bar,
 * "ii7,V7" for two chords in a bar, "-" to hold. Upper case = major, lower = minor; ♭ written as b.
 * Suffixes: 7 maj7 9 maj9 6 69 13 11 sus2 sus4 7sus4 add9 5 ° °7 ø + +7 7b9 7#9 maj7#11 (lower-case maj7 = minor-major 7).  Slash = bass on a degree of the key (in C: V/7 = G/B, IV/1 = F/C, I/b7 = C/B♭).
 */
const DEG = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
function rn(text) {
  return text.trim().split(/\s+/).map((bar) => (bar === '-' ? [null] : bar.split(',').map(parseRoman)));
}
function parseRoman(tok) {
  const m = /^([b#]?)([IViv]+)([^/]*)(?:\/([b#]?)(\d))?$/.exec(tok);
  if (!m) throw new Error('Bad chord ' + tok);
  const [, acc, num, sfx, bacc, bdeg] = m;
  const minor = num === num.toLowerCase();
  const root = (DEG[num.toUpperCase()] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0) + 12) % 12;
  const Q = minor
    ? { '': 'min', 7: 'm7', 9: 'm9', 6: 'm6', 11: 'm11', add9: 'madd9', '°': 'dim', '°7': 'dim7', ø: 'm7b5', ø7: 'm7b5', 5: '5', sus2: 'sus2', sus4: 'sus4', maj7: 'mmaj7' }
    : { '': 'maj', 7: '7', maj7: 'maj7', 9: '9', maj9: 'maj9', 6: '6', 69: '69', 13: '13', sus2: 'sus2', sus4: 'sus4', '7sus4': '7sus4', add9: 'add9', 5: '5', '+': 'aug', '+7': 'aug7', '7b9': '7b9', '7#9': '7#9', 'maj7#11': 'maj7s11' };
  const q = Q[sfx];
  if (!q) throw new Error('Bad quality ' + tok);
  const c = { root, q };
  if (bdeg) c.bass = ([0, 2, 4, 5, 7, 9, 11][Number(bdeg) - 1] + (bacc === 'b' ? -1 : bacc === '#' ? 1 : 0) + 12) % 12;
  return c;
}

// Progressions are written relative to the tonic, so they work in any key.
