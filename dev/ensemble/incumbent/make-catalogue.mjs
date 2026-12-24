// Reads the running app, not a copy of its source: every style, meter and chord quality it knows, and what the current band
// does with each. Writes catalogue.json beside this file (lists) and out/coverage.json (measurements).
//   node dev/ensemble/incumbent/make-catalogue.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chrome, serve, sleep, here } from './harness.mjs';

async function inPage() {
  const B = window.IntervalBand, { theory, songs, arranger, styles } = B.mods, warnings = [];
  const warn = console.warn; console.warn = (...a) => { warnings.push(a.map((x) => x?.message || String(x)).join(' ')); warn(...a); };
  await Promise.all([B.ensureRigs(), B.ensureTracksV2(), window.IntervalRhythm?.feelReady, B.ensureBandV2(), styles.ensureTurns()]);
  for (let i = 0; !window.IntervalBrain && i < 200; i++) await new Promise((r) => setTimeout(r, 50));
  const V2 = window.IntervalBandV2, mod = (n) => ((n % 12) + 12) % 12;
  const list = Object.entries(B.STYLES).map(([id, s]) => ({ id, label: s.name, genre: s.genre ?? null, tempo: s.tempo, meters: s.meters, swing: s.swing ?? 0, v2Family: V2.classifyStyle(id) }));
  const meters = Object.entries(B.METERS).map(([id, m]) => ({ id, beats: m.beats, grouping: m.groups ?? null, unitScale: m.scale ?? 1, tempoUnitInQuarters: m.qpm ?? null }));
  const qualities = Object.entries(theory.QUALITIES).map(([id, q]) => ({ id, suffix: q.sfx ?? q.suffix ?? '', intervals: q.iv }));

  const key = { tonic: 'C', mode: 'major' };
  const arrange = (style, meter, bars, seed, k = key, count = 4, engine) => {
    const s = songs.song('t', k.tonic, k.mode, style, meter, [songs.section('A', { bars }, count, 3)], { tempo: 100 });
    s.seed = seed;
    const mark = warnings.length;
    let arr, error = null;
    try { arr = arranger.arrange(songs.normalizeSong(s), { spice: 0, ending: false, ...(engine && { engine }), conductor: new window.IntervalBrain.EnergyConductor({ arc: 'flat' }) }); } catch (e) { error = e.message; }
    return { arr, error, warned: warnings.slice(mark) };
  };
  const attacks = (arr) => arr.events.filter((e) => ['on', 'pluck', 'hit'].includes(e.k));
  const barOf = (e, a) => Math.floor((e.t + 0.08) / a.barSec);

  // 1. One chart, every style: what is really different, and is the chart there at all?
  const am = { tonic: 'A', mode: 'minor' }, four = ['Am', 'F', 'C', 'G'].map((n) => [theory.parseChord(n, am)]), roots = [9, 5, 0, 7];
  const styleRows = [], seen = { drums: {}, bass: {}, comping: {}, whole: {} };
  for (const st of list) {
    const meter = st.meters.includes('4/4') ? '4/4' : st.meters[0];
    const { arr, error, warned } = arrange(st.id, meter, four, 7001, am, 16);
    if (!arr) { styleRows.push({ id: st.id, meter, error }); continue; }
    const at = attacks(arr), beat = arr.secPerBeat;
    const text = (f) => at.filter(f).map((e) => (e.p || e.n) + '@' + Math.round(e.t / beat * 12)).sort().join(' ');
    const parts = { drums: text((e) => e.inst === 'drums'), bass: text((e) => e.inst === 'bass'), comping: text((e) => !['drums', 'bass'].includes(e.inst)) };
    parts.whole = Object.values(parts).join('|');
    for (const p in parts) if (parts[p]) (seen[p][parts[p]] ??= []).push(st.id);
    const rootBars = [], chordBars = [];
    for (let b = 0; b < 16; b++) {
      const here = at.filter((e) => e.inst !== 'drums' && barOf(e, arr) === b), r = roots[b % 4], third = mod(r + (r === 9 ? 3 : 4));
      rootBars.push(here.some((e) => e.inst === 'bass' && mod(e.n) === r)); chordBars.push([r, third].every((pc) => here.some((e) => mod(e.n) === pc)));
    }
    const change = (v) => [1, 2, 3].reduce((n, i) => n + [0, 4, 8, 12].filter((b) => v[b + i]).length, 0) + '/12';
    styleRows.push({ id: st.id, family: st.v2Family, meter, engine: arr.engine || 'classic', warned, players: [...new Set(at.map((e) => e.inst))], bassPlaysRoot: change(rootBars), rootAndThirdHeard: change(chordBars) });
  }
  const same = (m) => Object.values(m).filter((v) => v.length > 1);

  // 1b. Does the chosen style matter more than the dice? Average hit pattern (lane x sixteenth) over 16 bars, compared style against style
  //     (same seed) and seed against seed (same style). 1 is the same pattern. `classic` is the older arranger each v2 pass is laid over.
  const profile = (st, seed, engine, role) => {
    const { arr } = arrange(st, '4/4', four, seed, am, 16, engine), h = {};
    if (arr) for (const e of attacks(arr)) if (role === 'drums' ? e.inst === 'drums' && !'CTMF'.includes(e.p) : e.inst === role) { const k = (e.p || (e.inst === 'bass' ? mod(e.n - roots[Math.max(0, barOf(e, arr)) % 4]) : '')) + '@' + (Math.round(e.t / arr.secPerBeat * 4) % 16 + 16) % 16; h[k] = (h[k] || 0) + 1 / 16; }
    return h;
  };
  const alike = (a, b) => { let d = 0, t = 0; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { d += Math.abs((a[k] || 0) - (b[k] || 0)); t += (a[k] || 0) + (b[k] || 0); } return t ? 1 - d / t : null; };
  const mean = (v) => { const x = v.filter((n) => n != null); return x.length ? +(x.reduce((a, b) => a + b, 0) / x.length).toFixed(2) : null; };
  const dice = {}, seeds = [7001, 7002, 7003, 7004];
  for (const engine of ['v2', 'classic']) for (const role of ['drums', 'bass']) {
    const table = {}, by = {}; for (const st of list) if (st.meters.includes('4/4')) (by[st.v2Family] ??= []).push(st.id);
    const P = {}; for (const ids of Object.values(by)) for (const id of ids) P[id] = seeds.map((x) => profile(id, x, engine, role));
    for (const [fam, ids] of Object.entries(by)) { const across = [], within = [];
      for (let i = 0; i < ids.length; i++) { for (let j = i + 1; j < ids.length; j++) for (let k = 0; k < 4; k++) across.push(alike(P[ids[i]][k], P[ids[j]][k])); for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) within.push(alike(P[ids[i]][a], P[ids[i]][b])); }
      table[fam] = { styles: ids.length, differentStyleSameSeed: mean(across), sameStyleDifferentSeed: mean(within) }; }
    const names = Object.keys(by), far = []; for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (const a of by[names[i]]) for (const b of by[names[j]]) far.push(alike(P[a][0], P[b][0]));
    dice[engine + ' ' + role] = { families: table, betweenFamilies: mean(far) };
  }

  // 2. Every chord quality in one style of each family: which written notes does nobody play in four bars, three seeds?
  const reps = { rock: 'rock', funk: 'funk', jazz: 'jazz', neosoul: 'neosoul', blues: 'shuffle', bossa: 'bossa', reggae: 'reggae', metal: 'metal' }, missing = {};
  for (const q of qualities) { missing[q.id] = {}; for (const [fam, st] of Object.entries(reps)) {
    if (!B.STYLES[st]) continue;
    const meter = B.STYLES[st].meters[0], heard = new Set(), other = new Set();
    for (const seed of [7001, 7002, 7003]) { const { arr } = arrange(st, meter, [[{ root: 2, q: q.id }]], seed); if (arr) for (const e of attacks(arr)) if (e.inst !== 'drums') (['bass'].includes(e.inst) ? other : heard).add(mod(e.n - 2)); }
    const lost = q.intervals.filter((i) => !heard.has(mod(i)) && !other.has(mod(i)));
    missing[q.id][fam] = lost;
  } }
  // 3. Written bass notes: how often is C/E, C/G, F/C heard with that bass note first in the bar?
  const slash = {};
  for (const [fam, st] of Object.entries(reps)) { if (!B.STYLES[st]) continue; let hit = 0, all = 0; for (const seed of [7001, 7002, 7003]) {
    const bars = [{ root: 0, q: 'maj', bass: 4 }, { root: 5, q: 'maj', bass: 0 }, { root: 0, q: 'maj', bass: 7 }, { root: 7, q: '7', bass: 11 }];
    const { arr } = arrange(st, B.STYLES[st].meters[0], bars.map((c) => [c]), seed); if (!arr) continue;
    for (let b = 0; b < 4; b++) { const first = attacks(arr).filter((e) => e.inst === 'bass' && barOf(e, arr) === b).sort((x, y) => x.t - y.t)[0]; all++; if (first && mod(first.n) === bars[b].bass) hit++; }
  } slash[fam] = hit + '/' + all; }
  // 4. Every style in every meter: which engine answered, and does it complain?
  const grid = {}; let combos = 0; const odd = [];
  for (const st of list) for (const m of meters) {
    const { arr, error, warned } = arrange(st.id, m.id, four, 7001, am); combos++;
    const name = error ? 'error' : arr.engine || 'classic';
    grid[name] = (grid[name] || 0) + 1;
    const late = arr ? attacks(arr).filter((e) => !Number.isFinite(e.t) || e.t > arr.length + 0.05 || e.t < -0.2).length : 0;
    if (error || warned.length || name !== 'v2' || late) odd.push({ style: st.id, meter: m.id, listed: st.meters.includes(m.id), engine: name, error, warned, late });
  }
  // 5. The factory arrangements: whose notes are heard? Share of each player's attacks that the authored score (the older arranger,
  //    which reads patterns and parts) also has, at the same instant. 1 is wholly authored, 0 wholly replaced by v2's own vocabulary.
  const tracks = [];
  for (const t of (await B.ensureTracksV2(), await (await fetch('tracks-v2.json')).json()).tracks) {
    const song = B.buildTrackV2Song(t, { roleId: t.playerRole?.default }); song.seed = t.seed || 7001;
    const go = (engine) => arranger.arrange(song, { spice: 0, ending: false, engine, conductor: new window.IntervalBrain.EnergyConductor({ arc: t.arc || 'flat' }) });
    const a = go('classic'), b = go('v2'), id = (e) => e.inst + (e.p || e.n) + '@' + e.t.toFixed(4), had = new Set(attacks(a).map(id)), row = { id: t.id, style: t.style, family: V2.classifyStyle(t.style), patterns: Object.keys(t.patterns || {}).length, seeded: !!t.seed, kept: {} };
    for (const role of ['drums', 'bass', 'gtr', 'keys', 'synth']) { const mine = attacks(b).filter((e) => e.inst === role); if (mine.length) row.kept[role] = +(mine.filter((e) => had.has(id(e))).length / mine.length).toFixed(2); }
    tracks.push(row);
  }
  return { list, meters, qualities, coverage: { factoryTracks: tracks, styleAgainstDice: dice, chart: 'Am F C G, 16 bars, tempo 100, seed 7001', styles: styleRows,
    distinct: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Object.keys(v).length])), identical: { drums: same(seen.drums), bass: same(seen.bass), comping: same(seen.comping), whole: same(seen.whole) },
    missingChordTones: { note: 'Intervals of the written chord that no player sounds in four bars at any of three seeds', byQuality: missing }, slashBassFirstInBar: slash, everyStyleInEveryMeter: { combos, engines: grid, exceptions: odd } } };
}

const server = await serve(), browser = await chrome();
try {
  const page = await browser.page(server.base + 'index.html', "try{localStorage.setItem('interval.tour.v1','done')}catch(e){}");
  for (let i = 0; ; i++) { await sleep(100); if (await page.eval('!!(window.IntervalBand?.mods)').catch(() => false)) break; if (i > 300) throw Error('Interval did not load'); }
  const r = await page.eval(`(${inPage})()`);
  const families = {}; for (const s of r.list) (families[s.v2Family] ??= []).push(s.id);
  writeFileSync(path.join(here, 'catalogue.json'), JSON.stringify({ source: 'IntervalBand.STYLES, IntervalBand.METERS, mods.theory.QUALITIES and IntervalBandV2.classifyStyle, read from the running app by make-catalogue.mjs',
    counts: { styles: r.list.length, meters: r.meters.length, qualities: r.qualities.length }, v2Families: families, styles: r.list, meters: r.meters, qualities: r.qualities }, null, 1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g, (_, x) => '[' + x.replace(/\s*\n\s*/g, ' ') + ']') + '\n');
  mkdirSync(path.join(here, 'out'), { recursive: true });
  writeFileSync(path.join(here, 'out/coverage.json'), JSON.stringify(r.coverage, null, 1));
  const c = r.coverage;
  console.log(JSON.stringify({ counts: [r.list.length, r.meters.length, r.qualities.length], families: Object.fromEntries(Object.entries(families).map(([k, v]) => [k, v.length + ': ' + v.join(' ')])), distinct: c.distinct, identical: c.identical, slash: c.slashBassFirstInBar, meters: { combos: c.everyStyleInEveryMeter.combos, engines: c.everyStyleInEveryMeter.engines, exceptions: c.everyStyleInEveryMeter.exceptions.length, first: c.everyStyleInEveryMeter.exceptions.slice(0, 6) } }, null, 1));
  console.log(c.styles.map((s) => `${s.id} ${s.family} ${s.meter} ${s.engine} ${s.players?.join('+')} bassRoot ${s.bassPlaysRoot} root+3rd ${s.rootAndThirdHeard}${s.error || ''}${s.warned?.length ? ' ' + s.warned : ''}`).join('\n'));
  for (const role of ['drums', 'bass', 'gtr', 'keys', 'synth']) { const v = c.factoryTracks.filter((t) => t.kept[role] != null).map((t) => t.kept[role]); console.log('tracks', role, 'on in', v.length, 'authored (>.9)', v.filter((x) => x > .9).length, 'mixed', v.filter((x) => x <= .9 && x >= .1).length, 'replaced (<.1)', v.filter((x) => x < .1).length); }
  console.log('tracks', c.factoryTracks.length, 'without a fixed seed', c.factoryTracks.filter((t) => !t.seeded).length);
  for (const [k, v] of Object.entries(c.styleAgainstDice)) console.log(k, 'between families', v.betweenFamilies, JSON.stringify(v.families));
  for (const [q, f] of Object.entries(c.missingChordTones.byQuality)) console.log(q, JSON.stringify(f));
  if (page.console.length) console.log('console', page.console.slice(0, 8));
  await page.shut();
} finally { await browser.close(); await server.close(); }
