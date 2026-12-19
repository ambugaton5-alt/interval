// S-M · Write the band. Shared helpers for the Jam track library: validate a track, arrange it as the app does, measure it.
// Read-only on the app. Loads the band sources through dev/tools/sound_audit.mjs session(); renders no audio.
import { readFileSync } from 'node:fs';
import { session } from '../../tools/sound_audit.mjs';

export const SRC = new URL('../../src/band/tracks-v2.json', import.meta.url);
export const readLibrary = () => JSON.parse(readFileSync(SRC, 'utf8'));
/** A draft file holds only the fields it changes; this returns the complete track it would become. */
export function fromDraft(file) {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  const old = readLibrary().tracks.find((x) => x.id === d.id);
  const t = old ? { ...old, ...d } : d; delete t.$draft; return t;
}
let envP = null;
export const env = () => (envP ??= session());

const REQUIRED = ['id', 'aliases', 'title', 'family', 'tags', 'metre', 'grouping', 'tempo', 'tempoRange', 'keyPolicy', 'sections', 'parts', 'playerRole', 'invitation', 'mixChain', 'rigId', 'provenance', 'version'];
const SECTION_KEYS = new Set(['name', 'bars', 'energy', 'roman', 'mute', 'parts', 'fill', 'beat', 'prog', 'loopable']);

/** Every problem that would fail lib_v2 or silently drop a written idea. Empty array = ok. */
export async function validate(t) {
  const { band, rigs } = await env();
  const S = band.mods.styles, rn = band.mods.songs.rn;
  const p = [];
  for (const f of REQUIRED) if (t[f] == null) p.push('missing ' + f);
  if (t.version !== 2) p.push('version must be 2');
  if (!rigs[t.rigId]) p.push('rigId not in the Tone Rack: ' + t.rigId);
  if (!S.STYLES[t.style]) p.push('style unknown: ' + t.style);
  else if (!S.STYLES[t.style].meters.includes(t.metre)) p.push(`style ${t.style} has no native ${t.metre} groove (falls back to a generic one)`);
  const P = t.parts || {};
  if (P.drums && !S.KITS[P.drums.kit]) p.push('kit unknown: ' + P.drums.kit);
  if (P.bass && !S.BASS_VOICES[P.bass.voice]) p.push('bass voice unknown: ' + P.bass.voice);
  if (P.gtr && !(S.GTR_VOICES[P.gtr.voice] && S.GTR_PARTS[P.gtr.part])) p.push('gtr voice/part unknown');
  if (P.keys && !(S.KEYS_VOICES[P.keys.voice] && S.KEYS_PARTS[P.keys.part])) p.push('keys voice/part unknown');
  if (P.synth && !(S.SYNTH_VOICES[P.synth.voice] && S.SYNTH_PARTS[P.synth.part])) p.push('synth voice/part unknown');
  for (const k of Object.keys(P)) for (const b of ['busy']) if (P[k][b] != null && ![-1, 0, 1].includes(P[k][b])) p.push(`${k}.busy must be -1, 0 or 1`);
  if (t.seed != null && !(Number.isInteger(t.seed) && t.seed > 0)) p.push('seed must be a positive integer');
  for (const [i, sc] of (t.sections || []).entries()) {
    const at = `section ${i + 1} (${sc.name})`;
    for (const k of Object.keys(sc)) if (!SECTION_KEYS.has(k)) p.push(`${at}: field "${k}" is not read`);
    const toks = String(sc.roman || '').trim().split(/\s+/);
    let bars = null;
    try { bars = rn(sc.roman); } catch (e) { p.push(`${at}: ${e.message}`); }
    if (toks.length !== sc.bars || (bars && bars.length !== sc.bars)) p.push(`${at}: ${sc.bars} bars but ${toks.length} chord tokens`);
    if (bars && !bars.every((b) => b.length > 0 && b.every(Boolean))) p.push(`${at}: a chord did not parse`);
    if (!(sc.energy >= 1 && sc.energy <= 5)) p.push(`${at}: energy 1–5`);
    if (sc.beat && !(t.patterns && t.patterns[sc.beat])) p.push(`${at}: beat "${sc.beat}" has no pattern`);
    for (const [k, v] of Object.entries(sc.parts || {})) {
      const ok = { gtr: S.GTR_PARTS, keys: S.KEYS_PARTS, synth: S.SYNTH_PARTS }[k];
      if (!ok) p.push(`${at}: parts.${k} is not overridable`); else if (!ok[v]) p.push(`${at}: parts.${k} unknown: ${v}`);
    }
  }
  for (const [id, pat] of Object.entries(t.patterns || {})) {
    const g = band.gridFor ? band.gridFor(t.style, t.metre) : null; const steps = g && (g.steps ?? g);
    if (steps && pat.steps !== steps) p.push(`pattern "${id}": steps ${pat.steps}, the ${t.style} ${t.metre} grid is ${steps}`);
    for (const [lane, v] of Object.entries(pat.lanes || {})) {
      const want = v && v.len ? v.len : (pat.bars || 1) * pat.steps;
      if (!v || typeof v.s !== 'string' || v.s.length !== want) p.push(`pattern "${id}" lane ${lane}: ${v && v.s ? v.s.length : 0} steps, needs ${want}`);
      if (v && typeof v.s === 'string' && /[^Xxog.]/.test(v.s)) p.push(`pattern "${id}" lane ${lane}: only X x o g . allowed`);
    }
  }
  const inv = t.invitation && t.invitation.template;
  if (inv && /\{[cr](\d+)\}/.test(inv)) for (const m of inv.matchAll(/\{[cr](\d+)\}/g)) if (+m[1] >= (t.sections || []).reduce((a, s) => a + s.bars, 0)) p.push('invitation names a bar past the end');
  return p;
}

/** Arrange one first pass as written (moments never play on a first pass). */
export async function arrangeTrack(t, seedFallback = 21) {
  const { band } = await env();
  const song = band.buildTrackV2Song(t);
  if (!(Number.isInteger(t.seed) && t.seed > 0)) song.seed = seedFallback;
  // Match the response the track opens with in Jam, including handoffs.
  const options = song.jamResponse ? {ensemble:{pass:0,jam:song.jamResponse}} : {};
  const L = band.mods.arranger.arrange(structuredClone(song), options);
  return { song, L };
}

const ATTACK = new Set(['on', 'pluck', 'hit']);
const PITCHED = new Set(['gtr', 'gtr2', 'keys', 'bass', 'synth']);
const db = (a, b) => (a > 0 && b > 0 ? 20 * Math.log10(a / b) : 0);

/** The musical scorecard: the measured version of the standard in the audit (recommendation 2). */
export async function measure(t) {
  const { song, L } = await arrangeTrack(t);
  const nb = L.bars, bs = L.barSec;
  const secOf = []; let b0 = 0;
  t.sections.forEach((s, i) => { for (let k = 0; k < s.bars; k++) secOf[b0 + k] = i; b0 += s.bars; });
  const atk = L.events.filter((e) => ATTACK.has(e.k) && e.t >= 0);
  const barOf = (e) => Math.min(nb - 1, Math.floor((e.t + 1e-6) / bs));
  // A loudness proxy per bar: sum of velocity² over all attacks (louder and busier both count), drums and band together.
  const power = new Array(nb).fill(0);
  for (const e of atk) power[barOf(e)] += (Number.isFinite(e.v) ? e.v : 0.6) ** 2;
  const secPow = t.sections.map(() => ({ s: 0, n: 0 }));
  power.forEach((w, b) => { secPow[secOf[b]].s += w; secPow[secOf[b]].n++; });
  const secMean = secPow.map((x) => (x.n ? x.s / x.n : 0));
  const live = secMean.filter((x) => x > 0);
  const contrastDb = live.length > 1 ? +(10 * Math.log10(Math.max(...live) / Math.min(...live))).toFixed(1) : 0;
  // Rests: bars in which a player who is switched on for the track plays nothing.
  const on = Object.entries(song.band).filter(([, b]) => b.on).map(([k]) => k);
  const playing = Object.fromEntries(on.map((k) => [k, new Array(nb).fill(false)]));
  for (const e of atk) { const k = e.inst === 'gtr2' ? 'gtr' : e.inst; if (playing[k]) playing[k][barOf(e)] = true; }
  const restBars = new Array(nb).fill(0);
  for (const k of on) playing[k].forEach((p, b) => { if (!p) restBars[b]++; });
  const secRest = t.sections.map((s, i) => restBars.filter((_, b) => secOf[b] === i).some((n) => n > 0));
  // Harmony: pace changes.
  const toks = t.sections.flatMap((s) => String(s.roman).trim().split(/\s+/));
  const twoChord = toks.filter((x) => x.includes(',')).length, slash = toks.filter((x) => x.includes('/')).length, held = toks.filter((x) => x === '-').length;
  const uniqueChords = new Set(toks.flatMap((x) => x.split(','))).size;
  // Room for the player: band attacks per bar in the guitar's middle register; non-bass notes under the bass's floor.
  const mid = atk.filter((e) => PITCHED.has(e.inst) && e.n >= 52 && e.n <= 76).length;
  const low = atk.filter((e) => ['keys', 'synth'].includes(e.inst) && e.n < 40).length; // a guitar's own low strings are fine; a piano left hand under the bass is not
  // Drum feel: velocity spread (a machine sits near 0.07).
  const dv = atk.filter((e) => e.inst === 'drums' && Number.isFinite(e.v)).map((e) => e.v);
  const dm = dv.reduce((a, b) => a + b, 0) / (dv.length || 1);
  const drumSD = dv.length ? +Math.sqrt(dv.reduce((a, b) => a + (b - dm) ** 2, 0) / dv.length).toFixed(3) : null;
  return {
    id: t.id, title: t.title, bars: nb, seconds: +L.length.toFixed(1), sections: t.sections.length,
    contrastDb, secLevelDb: secMean.map((x) => +(x > 0 ? 10 * Math.log10(x / Math.max(...secMean)) : -99).toFixed(1)),
    sectionsWithRest: `${secRest.filter(Boolean).length}/${t.sections.length}`, restBars: restBars.filter((n) => n > 0).length,
    twoChordBars: twoChord, slashBars: slash, heldBars: held, uniqueChords,
    midPerBar: +(mid / nb).toFixed(1), lowNonBass: low, drumVelSD: drumSD, seed: song.seed,
  };
}

/** Targets from the audit. A track can earn an exception with a written reason in provenance (vamp, motorik, drone). */
export const STANDARD = {
  seconds: [120, 240], midPerBarMax: 40, lowNonBassMax: 0, drumVelSDMin: 0.1,
};
export function grade(m, t) {
  const why = (t.provenance && t.provenance.exceptions) || {};
  const out = [];
  const flag = (key, ok, text) => { if (!ok) out.push(why[key] ? `(${key} excused: ${why[key]})` : text); };
  flag('seconds', m.seconds >= STANDARD.seconds[0] && m.seconds <= STANDARD.seconds[1], `form ${m.seconds} s (aim ${STANDARD.seconds.join('–')})`);
  // 13 Dec: no contrast target here. Chris found the section jumps jarring, and the attack-energy proxy (contrastDb) did not
  // predict real loudness (13.9 for math rock, whose render moves 2.6 LU). Loudness is judged on the render by jumps.mjs.
  { const [a, b] = m.sectionsWithRest.split('/').map(Number); flag('rest', a * 2 >= b, `rests in only ${m.sectionsWithRest} sections (a full chorus is fine; most sections should breathe)`); }
  flag('harmony', m.twoChordBars + m.slashBars + m.heldBars > 0, 'one chord per bar throughout');
  flag('midPerBar', m.midPerBar <= STANDARD.midPerBarMax, `${m.midPerBar} band attacks per bar in the guitar register (aim ≤ ${STANDARD.midPerBarMax})`);
  flag('lowNonBass', m.lowNonBass <= STANDARD.lowNonBassMax, `${m.lowNonBass} keys or synth notes below E2 (under the bass)`);
  flag('drumVelSD', m.drumVelSD == null || m.drumVelSD >= STANDARD.drumVelSDMin, `drum velocity spread ${m.drumVelSD} (aim ≥ ${STANDARD.drumVelSDMin})`);
  flag('seed', Number.isInteger(t.seed), 'no fixed seed');
  return out;
}
