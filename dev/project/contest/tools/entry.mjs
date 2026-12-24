// Backing-track contest: turn an entry file into the Jam song the app plays, and check it against the real arranger.
// Read-only on the app. Loads the band sources through dev/tools/sound_audit.mjs session(); renders no audio.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { session } from '../../../tools/sound_audit.mjs';

export const ROUNDS = JSON.parse(readFileSync(new URL('../rounds.json', import.meta.url), 'utf8'));
export const ENTRANTS = ['claude', 'astra', 'neon'];
const PARTS = ['drums', 'bass', 'gtr', 'keys', 'synth'];
const PLAYER_KEYS = new Set(['on', 'voice', 'kit', 'part', 'vol', 'pan', 'rev', 'tone', 'busy', 'double', 'rig']);
const SECTION_KEYS = new Set(['name', 'bars', 'energy', 'roman', 'mute', 'parts', 'fill', 'beat']);

let envP = null;
export const env = () => (envP ??= session());

export function entryPath(entrant, round) {
  return new URL(`../entries/${entrant}/${round}.json`, import.meta.url);
}
export function listEntries() {
  const out = [];
  for (const who of ENTRANTS) for (const r of ROUNDS.rounds) if (existsSync(entryPath(who, r.id))) out.push({ who, round: r.id });
  return out;
}
export function readEntry(who, round) { return JSON.parse(readFileSync(entryPath(who, round), 'utf8')); }

/** The menu of everything an entry may name, read from the live sources. */
export async function menu() {
  const { band, rigs } = await env();
  const S = band.mods.styles;
  return {
    styles: Object.fromEntries(Object.entries(S.STYLES).map(([id, s]) => [id, `${s.name} · ${s.meters.join(' ')} · ${s.tempo} bpm`])),
    meters: Object.keys(S.METERS),
    gtrVoices: S.GTR_VOICES, gtrParts: S.GTR_PARTS, bassVoices: S.BASS_VOICES,
    keysVoices: S.KEYS_VOICES, keysParts: S.KEYS_PARTS, synthVoices: S.SYNTH_VOICES, synthParts: S.SYNTH_PARTS,
    kits: S.KITS, rigs: Object.fromEntries(Object.entries(rigs).map(([id, r]) => [id, `${r.name} · ${r.voice}`])),
    arcs: ['flat', 'swell', 'verse-chorus', 'breakdown', 'peak-release'],
    reverbs: ['room', 'plate', 'hall', 'none'],
  };
}

/** Steps per bar of the drum grid for a style and metre (what a pattern lane string must fit). */
export async function gridSteps(style, meter) {
  const { band } = await env();
  return band.gridFor ? band.gridFor(style, meter) : null;
}

/** Entry → { song, prefs }, or throws with every problem found. */
export async function toSong(entry, roundId) {
  const { band } = await env();
  const { rn, normalizeSong, newId } = band.mods.songs;
  const S = band.mods.styles;
  const problems = [];
  const round = ROUNDS.rounds.find((r) => r.id === roundId);
  if (!round) throw Error('Unknown round ' + roundId);
  const e = entry || {};
  const s = e.song || {};
  const p = e.prefs || {};
  if (!e.title || typeof e.title !== 'string') problems.push('title missing');
  if (!S.STYLES[p.style]) problems.push('prefs.style must be one of the styles in the menu');
  if (p.rig != null && !(await env()).rigs[p.rig]) problems.push('prefs.rig is not a Tone Rack rig: ' + p.rig);
  if (p.arc != null && !['flat', 'swell', 'verse-chorus', 'breakdown', 'peak-release'].includes(p.arc)) problems.push('prefs.arc unknown');
  if (!Number.isInteger(s.seed) || s.seed < 1) problems.push('song.seed must be a positive integer (fixes the performance)');
  if (!s.key || !s.key.tonic || !s.key.mode) problems.push('song.key {tonic, mode} missing');
  if (!S.METERS[s.meter]) problems.push('song.meter must be one of ' + Object.keys(S.METERS).join(' '));
  if (!(s.tempo >= 40 && s.tempo <= 240)) problems.push('song.tempo must be 40–240');
  const sections = [];
  for (const [i, sec] of (s.sections || []).entries()) {
    for (const k of Object.keys(sec)) if (!SECTION_KEYS.has(k)) problems.push(`section ${i + 1}: field "${k}" is not read by the engine`);
    let chords = null;
    try { chords = rn(String(sec.roman || '')); } catch (err) { problems.push(`section ${i + 1}: ${err.message}`); }
    if (chords && chords.length !== sec.bars) problems.push(`section ${i + 1}: ${sec.bars} bars but ${chords?.length} chord bars`);
    if (chords && chords.some((b) => b.length > 2)) problems.push(`section ${i + 1}: at most two chords in a bar`);
    if (!(sec.bars >= 1 && sec.bars <= 32)) problems.push(`section ${i + 1}: bars must be 1–32`);
    if (!(sec.energy >= 1 && sec.energy <= 5)) problems.push(`section ${i + 1}: energy must be 1–5`);
    if (sec.beat && !(s.patterns && s.patterns[sec.beat])) problems.push(`section ${i + 1}: beat "${sec.beat}" has no pattern`);
    sections.push({ id: newId(), name: sec.name || 'Section ' + (i + 1), bars: sec.bars, energy: sec.energy, chords: chords || [],
      mute: sec.mute || {}, ...(sec.parts ? { parts: sec.parts } : {}), ...(sec.fill === false ? { fill: false } : {}), ...(sec.beat ? { beat: sec.beat } : {}) });
  }
  if (!sections.length) problems.push('no sections');
  // Added 13 Dec, before any other entrant started: a lane without its own len must fill bars × steps exactly.
  for (const [id, p] of Object.entries(s.patterns || {})) for (const [lane, v] of Object.entries((p && p.lanes) || {})) {
    const want = v && v.len ? v.len : (p.bars || 1) * p.steps;
    if (!v || typeof v.s !== 'string' || v.s.length !== want) problems.push(`pattern "${id}" lane ${lane}: ${v && v.s ? v.s.length : 0} steps, needs ${want}`);
  }
  const bandIn = s.band || {};
  for (const k of Object.keys(bandIn)) if (!PARTS.includes(k)) problems.push('band.' + k + ' is not a player');
  for (const k of PARTS) {
    const b = bandIn[k];
    if (!b) continue;
    for (const f of Object.keys(b)) if (!PLAYER_KEYS.has(f)) problems.push(`band.${k}.${f} is not read by the engine`);
    if (k === 'drums' && b.kit && !S.KITS[b.kit]) problems.push('band.drums.kit unknown: ' + b.kit);
    const voices = { gtr: S.GTR_VOICES, bass: S.BASS_VOICES, keys: S.KEYS_VOICES, synth: S.SYNTH_VOICES }[k];
    if (voices && b.voice && !voices[b.voice]) problems.push(`band.${k}.voice unknown: ${b.voice}`);
    const partsOk = { gtr: S.GTR_PARTS, keys: S.KEYS_PARTS, synth: S.SYNTH_PARTS }[k];
    if (partsOk && b.part && !(Array.isArray(partsOk) ? partsOk.includes(b.part) : partsOk[b.part])) problems.push(`band.${k}.part unknown: ${b.part}`);
    if (b.busy != null && ![-1, 0, 1].includes(b.busy)) problems.push(`band.${k}.busy must be -1, 0 or 1`);
  }
  if (problems.length) { const err = Error(problems.join('\n')); err.problems = problems; throw err; }
  const raw = { title: e.title, key: s.key, tempo: s.tempo, meter: s.meter, style: p.style, swing: s.swing ?? null, feel: s.feel ?? null,
    seed: s.seed, reverb: s.reverb || 'room', sections, band: bandIn, patterns: s.patterns || {}, click: false };
  const song = normalizeSong(raw);
  if (p.rig) song.rigId = p.rig;
  return { song, prefs: { style: p.style, rig: p.rig ?? null, arc: p.arc ?? 'flat', room: p.room ?? 0.3, bleed: p.bleed ?? 0 } };
}

/** Arrange the song once (first pass, as written) and report the facts the rules check. */
export async function arrangeFacts(song, prefs) {
  const { band } = await env();
  // No arc here: the conductor caches the first arc it sees for the life of the page (03:410). The renderer uses a fresh page.
  const L = band.mods.arranger.arrange(structuredClone(song));
  return { bars: L.bars, seconds: L.length, marks: L.marks, events: L.events, barSec: L.barSec };
}

export function romanBars(roman) { return String(roman).trim().split(/\s+/); }
