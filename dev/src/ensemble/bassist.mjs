// The bass player's hands. The line says which notes; this says how long each one is held, how hard it is plucked, and which are slid into,
// hammered or muted. Note lengths come from counts of real players (dev/ensemble/mine-bass.mjs); a figure keeps its touch every time it comes round.
import { T, rng } from './theory.mjs';
// Held share of the time to the next note at the 15th, 35th, 50th, 65th and 85th player, by speed: under .16 s, .28 s, .5 s, 1 s, and slower.
const AT = [.15, .35, .5, .65, .85], HOLD = {
  blues: [[.59, .8, .96, .98, 1], [.54, .82, .94, .98, 1], [.54, .78, .89, .98, 1], [.5, .74, .83, .92, 1], [.4, .82, .9, .96, 1]],
  rock: [[.67, .83, .96, 1, 1], [.58, .79, .92, .98, 1], [.5, .76, .89, .98, 1], [.5, .69, .83, .92, 1], [.5, .83, .93, .98, 1]],
  alt: [[.67, .96, .98, 1, 1], [.67, .96, .98, 1, 1], [.63, .8, .97, 1, 1], [.59, .8, .9, .99, 1], [.5, .8, .93, .99, 1]],
  metal: [[.8, .96, .98, 1, 1], [.79, .98, .99, 1, 1], [.67, .98, .98, 1, 1], [.5, .85, .99, 1, 1], [.5, .88, .94, 1, 1]],
  funk: [[.5, .71, .83, .94, 1], [.45, .6, .7, .88, 1], [.39, .57, .73, .87, .99], [.35, .5, .71, .84, .99], [.3, .5, .8, .93, 1]],
  soul: [[.54, .79, .88, .93, 1], [.44, .63, .74, .85, .99], [.43, .57, .75, .86, .99], [.42, .7, .8, .89, .99], [.4, .8, .91, .96, 1]],
  jazz: [[.7, .85, .92, .95, 1], [.8, .88, .92, .95, .99], [.84, .9, .94, .97, 1], [.84, .9, .94, .97, 1], [.8, .9, .94, .97, 1]],
};
/** How often a chance is taken. These rates are set by ear for the style's players, not counted: transcriptions rarely write slides or mutes down. */
const WAY = {
  blues: { slide: .20, shift: .10, hammer: .42, dead: .10, shake: .35, fall: .06 }, rock: { slide: .12, shift: .10, hammer: .22, dead: .05, shake: .25, fall: .12 }, alt: { slide: .14, shift: .10, hammer: .14, dead: .03, shake: .18, fall: .12 },
  metal: { slide: .07, shift: .06, hammer: .10, dead: 0, shake: .22, fall: .10 }, funk: { slide: .16, shift: .08, hammer: .45, dead: .30, shake: .15, fall: .10 }, soul: { slide: .24, shift: .14, hammer: .40, dead: .12, shake: .40, fall: .05 }, jazz: { slide: .05, shift: .04, hammer: .10, dead: .10, shake: .12, fall: 0 },
};
const NEAR = { jazzmetal: 'soul', funkmetal: 'funk', heavyblues: 'blues', shuffle: 'blues', slowblues: 'blues', funk: 'funk', disco: 'funk', afrobeat: 'funk', citypop: 'funk', motown: 'soul', soul68: 'soul', gospel: 'soul', neosoul: 'soul', lofi: 'soul', hiphop: 'soul', reggae: 'soul', ska: 'rock', cumbia: 'rock', grunge: 'alt', indie: 'alt', punk: 'alt', hardcore: 'alt' };
/** Null when nobody's fingers are on a string. */
export const wayOf = s => s.exact || !s.bass || /syn/.test(s.bass.bank) ? null : s.bass.bank === 'upright' ? 'jazz' : NEAR[s.id] || (s.heavy || s.id === 'gallop' || s.id === 'lowriff' || s.id === 'math58' ? 'metal' : 'rock');
const along = (H, u) => { if (u <= AT[0]) return H[0]; for (let i = 1; i < AT.length; i++) if (u <= AT[i]) return H[i - 1] + (H[i] - H[i - 1]) * (u - AT[i - 1]) / (AT[i] - AT[i - 1]); return H.at(-1); };

/** Gives the notes of one stretch, from a to z, a player's hands. Returns extra muted notes to add. Notes you wrote yourself are left alone. */
export function bassHands(style, all, a, z, { tl, bpm, seed, sec }) {
  const kind = wayOf(style); if (!kind) return []; const W = WAY[kind], H = HOLD[kind], sorted = all.filter(n => n.t < z).sort((p, q) => p.t - q.t), N = sorted.filter(n => n.t >= a), more = [], secs = t => t / T * 60 / bpm, tick = s => s * bpm / 60 * T, pick = style.bass.bank === 'pickbass', un = T / (tl.bars[0].m.comp ? 3 : style.grid), stop = sec.role === 'stop';
  if (N.some(n => n.hand)) return []; const same = (n, what) => rng(seed, 'bass', what, sec.i, (n.t - sec.at) % (tl.bars[0].m.len * 2), n.tok); let finger = 0;
  N.forEach((n, i) => {
    n.hand = 1; const x = N[i + 1], p = N[i - 1] || sorted.filter(q => q.t < a).at(-1), C = tl.at(n.t), bar = tl.bars.find(b => n.t >= b.at && n.t < b.at + b.len) || tl.bars.at(-1), pos = n.t - bar.at, g = rng(seed, 'bass note', n.t), mine = n.by === 'yours', gap = (x ? x.t : z) - n.t;
    if (mine || n.art === 'ghost') return; const beat = pos % T === 0, first = C.t0 === n.t, short = n.art === 'short', d0 = n.d;
    // How long it rings.
    if (n.over && !stop) n.d = Math.round(Math.min(T * 1.2, x ? gap : z - n.t + T * .7) * .94); // a note that belongs to the next bar rings into it
    else if (!stop) {
      let want; if (short) want = gap <= T * .52 ? gap * (.82 + .1 * same(n, 'hold')()) : Math.min(gap, n.d * 1.5);
      else { let u = .2 + .6 * same(n, 'hold')() + (g() - .5) * .1; if (x) u += x.m === n.m ? -.1 : Math.abs(x.m - n.m) <= 2 ? .14 : 0; if (n.tok === 'a') u += .1; const room = Math.max(Math.min(d0, gap), Math.min(gap, C.end - n.t)), s = secs(gap), k = s < .16 ? 0 : s < .28 ? 1 : s < .5 ? 2 : s < 1 ? 3 : 4; want = along(H[k], u) * room; if (d0 < gap * .8) want = Math.max(d0, Math.min(want, d0 * 2.4)); }
      // The finger that plucks next has to land on the string first, and that stops it.
      if (x && Math.abs(x.m - n.m) < 5) want = Math.min(want, gap - tick(.018 + .016 * g())); n.d = Math.max(Math.round(tick(.05)), Math.round(want)); }
    // How hard. A down stroke or a first finger is a little firmer, a repeated note a little lighter, and a phrase leans toward its end.
    const run = p && p.m === n.m && n.t - p.t <= T * .52; finger = p && n.t - p.t < T * 1.1 ? finger ^ 1 : 0; let dB = (pos === 0 ? .7 : first ? .6 : beat ? .2 : pos % (T / 2) === 0 ? -.4 : -.9) - (run ? .4 : 0) + (n.tok === '8' ? .6 : n.tok === 'a' ? -.3 : 0) - (pick ? (pos / un % 2 ? .6 : 0) : finger ? .35 : 0) + (((bar.n ?? bar.i) % 4) / 3 - .5) * .7 + (g() - .5) * 1.1;
    // Left hand. Never on the note that names a new chord, unless it slides into it.
    const step = p ? n.m - p.m : 99, since = p ? n.t - p.t : Infinity, silent = p ? n.t - p.t - p.d : Infinity, L = same(n, 'left hand');
    if (p && p.hand && p.t >= a && !mine && p.by !== 'yours' && p.art !== 'ghost' && !p.leg && !first && pos !== 0 && !short && Math.abs(step) >= 1 && Math.abs(step) <= 2 && secs(since) < .45 && L() < W.hammer * (step > 0 ? 1 : .5)) { n.leg = true; p.d = since; dB -= 1.2; }
    else if (p && p.hand && p.t >= a && p.by !== 'yours' && p.art !== 'ghost' && !short && Math.abs(step) >= 2 && Math.abs(step) <= 5 && secs(since) > .3 && secs(n.d) > .4 && silent < T * .3 && L() < W.shift) { n.leg = true; n.from = p.m; n.gms = Math.round(45 + 45 * g()); p.d = since; }
    else if ((first || pos === 0) && !short && !stop && secs(n.d) > .4 && secs(Math.min(silent, since)) > .1 && n.m - style.bass.range[0] >= 3 && L() < W.slide) { n.from = n.m - (g() < .7 ? 2 : 3); n.gms = Math.round(60 + 55 * g()); }
    if (secs(n.d) > 1.1 && !n.bend && n.m > style.bass.range[0] + 2 && g() < W.shake) n.vib = [4.5 + .9 * g(), 8 + 8 * g(), 420, 1];
    else if (x && !n.vib && gap - n.d > T * .4 && secs(n.d) > .45 && (bar.n ?? bar.i) % 4 === 3 && g() < W.fall) { const e = secs(n.d) * 1000; n.bend = [[Math.round(e - 130), 0], [Math.round(e), -450]]; }
    n.v = Math.max(.3, Math.min(1, n.v * 10 ** (dB / 28)));
    // A muted pluck on the way in, in the time the last note left free.
    if (beat && p && !stop && !short && secs(un) > .085 && n.t - un >= a && n.t - un - p.t - Math.min(p.d, un) >= un * .9 && silent > un * .5 && !(n.from != null) && L() < W.dead) { const t = n.t - un; if (p.t + p.d > t) p.d = t - p.t; more.push({ ...n, t, d: Math.round(un * .4), v: .3 + .08 * g(), art: 'ghost', tok: 'g', first: false, leg: undefined, from: undefined, vib: undefined, bend: undefined, hand: 1 }); }
  });
  return more;
}
