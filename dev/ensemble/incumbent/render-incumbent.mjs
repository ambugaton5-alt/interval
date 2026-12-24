// Render songs through Interval's CURRENT band (default prefs: engine 'v2', audio quality 'studio') in headless Chrome.
// Same path as the app's own WAV export: IntervalBand.renderSong -> arrange -> offline band engine, guitar capture and recorded room.
//
//   node dev/ensemble/incumbent/render-incumbent.mjs --track v2:blues-shuffle
//   node dev/ensemble/incumbent/render-incumbent.mjs --song my-song.json --passes 4 --out dev/ensemble/incumbent/out/mine
//   node dev/ensemble/incumbent/render-incumbent.mjs --list jobs.json            (many songs, one Chrome)
//   options: --tempo 114  --seed 7  --passes 4  --style funk  --solo bass  --stems  --live  --events-only  --verify  --out <file stem or folder>
//
// A song is an app song object (it has `band`), or the short form:
//   { "title":"..", "key":{"tonic":"F","mode":"major"}, "tempo":120, "meter":"4/4", "style":"jazz", "seed":7,
//     "sections":[{ "name":"A", "bars":8, "energy":3, "chords":["Gm9","C13","Fmaj9","D7,Db7"] }] }   // or "roman":"ii9 V13 Imaj9"
// A list is an array of { name, track|song|songFile, tempo, seed, passes, style, solo, stems, live, eventsOnly }.
//
// Writes <name>.wav (48 kHz stereo), <name>.events.json (score as arranged) and <name>.settings.json.
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measureWav } from '../../tools/loudness.mjs';
import { chrome, pull, serve, sleep, here } from './harness.mjs';

const ROLES = ['drums', 'bass', 'gtr', 'keys', 'synth'];
const sha = (b) => createHash('sha256').update(b).digest('hex');

// ── in the page ──
async function inPage(job) {
  const B = window.IntervalBand, songs = B.mods.songs, theory = B.mods.theory, arranger = B.mods.arranger;
  await Promise.all([B.ensureRigs(), B.ensureTracksV2(), window.IntervalRhythm?.feelReady]);
  // needBandV2() -> ensureBandV2(): the same lazy loads as pressing Play
  let song, source;
  if (job.track) {
    const found = B.resolveTrack(job.track);
    if (found?.kind !== 'v2') throw Error('Unknown track ' + job.track);
    const role = found.track.playerRole?.default;
    song = B.buildTrackV2Song(found.track, { roleId: role });
    source = { track: job.track, role: role ?? null, authored: { patterns: Object.keys(found.track.patterns || {}), arc: found.track.arc ?? null } };
  } else if (job.song.band) { song = structuredClone(job.song); source = { appSong: true }; }
  else {
    const c = job.song, key = c.key || { tonic: 'C', mode: 'major' }, style = job.style || c.style || 'pop';
    if (!B.STYLES[style]) throw Error('Unknown style ' + style);
    const sections = c.sections.map((x) => {
      let prog = x.roman;
      if (x.chords) prog = { bars: x.chords.map((bar) => String(bar).split(/[ ,]+/).filter(Boolean).map((name) => {
        const chord = theory.parseChord(name, key);
        if (!chord) throw Error('The app cannot read the chord ' + name);
        return chord;
      })) };
      return songs.section(x.name || 'Section', prog, x.bars || prog.bars.length, x.energy || 3, { ...(x.parts && { parts: x.parts }), ...(x.mute && { mute: x.mute }) });
    });
    song = songs.song(c.title || 'Chart', key.tonic, key.mode, style, c.meter || '4/4', sections, { tempo: c.tempo });
    if (Number.isInteger(c.seed)) song.seed = c.seed;
    source = { chart: true };
  }
  if (job.style && song.style !== job.style) throw Error('--style applies to charts, not to finished songs');
  if (job.tempo) song.tempo = job.tempo;
  if (Number.isInteger(job.seed)) song.seed = job.seed;
  song = songs.normalizeSong(song);
  // What Jam does on open: the song's style, players, rig and energy arc become the current settings.
  B.setPrefs({ style: song.style, engine: 'v2', arc: song.arc || 'flat', moments: job.moments ? 'on' : 'off', rig: song.rigId || null });
  if (typeof song.mixChain?.bleed === 'number') B.setBleed?.(song.mixChain.bleed);
  B.usePlayers(song.band);
  B.setRig?.(song.rigId || null);
  await B.ensureSounds(song.band, 60000, song.rigId, { offline: true });

  const passes = job.passes || 1, one = song.sections.length === 1;
  const spec = passes > 1 && one ? { loopExport: { section: 0, passes } } : {};
  let out;
  const amp = await B.renderSong(song, spec, undefined, { stems: async (s, plan, config, pass) => {
    // With `stems` the app omits the closing hit. A single written pass keeps it, exactly as its ordinary WAV export does.
    const arrange = (opts) => arranger.arrange(s, { spice: s.spice ?? B.prefs.spice ?? 0,
      conductor: new window.IntervalBrain.EnergyConductor({ arc: window.__ivConductor?.arc ?? B.prefs.arc ?? 'flat' }), direct: s.directOnce, ...opts });
    let clean = plan;
    // planJamLoops keeps events and marks but not the engine's name: ask one pass of the same loop for it.
    if (passes > 1 && one) { const p = arrange({ only: 0, loop: true, chorus: 0 }); plan.engine = p.engine; plan.brain = p.brain; plan.secPerBeat ??= p.secPerBeat; plan.beatsPerBar ??= p.beatsPerBar; }
    if (passes === 1) clean = arrange({ ending: !job.live, ...(job.live && { realtime: true }) });
    else if (!one) { // a whole song looping, as Transport.build asks for it: one arrange per pass, chorus = pass number
      const events = [], marks = []; let frames = 0, bars = 0, first;
      for (let p = 0; p < passes; p++) {
        const a = arrange({ chorus: p, ending: false }); first ??= a;
        const shift = frames / 48000;
        for (const e of a.events) events.push({ ...e, t: e.t + shift, ...(e.t0 != null && { t0: e.t0 + shift }) });
        for (const m of a.marks) marks.push({ ...m, t: m.t + shift, bar: m.bar + bars, pass: p });
        frames += Math.round(a.length * 48000); bars += a.bars;
      }
      clean = { ...first, events: events.sort((a, b) => a.t - b.t), marks, bars, length: frames / 48000 };
    }
    if (clean !== plan) { for (const k of Object.keys(plan)) delete plan[k]; Object.assign(plan, clean); }
    const wavs = {}, info = {};
    const print = async (name, cfg) => {
      const r = await pass(cfg);
      window['__wav_' + name] = new Uint8Array(await r.blob.arrayBuffer());
      wavs[name] = window['__wav_' + name].length; info[name] = { amped: r.amped, room: r.room };
    };
    const solo = (role) => { const c = structuredClone(config); for (const k of ['drums', 'bass', 'gtr', 'gtr2', 'keys', 'synth']) if (k !== role && !(role === 'gtr' && k === 'gtr2')) c.mix[k] = { ...c.mix[k], vol: 0 }; return c; };
    if (!job.eventsOnly) {
      if (job.solo) await print(job.solo, solo(job.solo));
      else await print('mix', config);
      if (job.stems) for (const role of ['drums', 'bass', 'gtr', 'keys', 'synth']) if (s.band[role]?.on && plan.events.some((e) => e.inst === role || (role === 'gtr' && e.inst === 'gtr2'))) await print(role, solo(role));
    }
    const brain = plan.brain?.v2;
    out = { wavs, info, length: plan.length, bars: plan.bars, secPerBeat: plan.secPerBeat, beatsPerBar: plan.beatsPerBar,
      engine: plan.engine || 'classic', v2: brain ? { style: brain.style, rawStyle: brain.rawStyle, seed: brain.seed, preservedDrums: brain.preservedDrums, form: brain.formPlan ?? null } : null,
      events: JSON.parse(JSON.stringify(plan.events)), marks: plan.marks.map((m) => ({ t: m.t, bar: m.bar, section: m.si, inSection: m.bi, half: m.seg, chord: m.chord, name: m.name, bass: m.chord ? theory.chordPcs(m.chord, s.key)[0] : null })),
      song: JSON.parse(JSON.stringify(s)), config: JSON.parse(JSON.stringify(config)) };
    return { blob: null };
  } });
  // Proof that this is the app's own export and that it repeats: the same song through renderSong with no hooks.
  if (job.verify && passes === 1 && !job.live && !job.solo) {
    const again = async () => new Int16Array(await (await B.renderSong(song, {})).blob.arrayBuffer());
    const mine = new Int16Array(window.__wav_mix.buffer), one = await again(), two = await again();
    const gap = (x, y) => { let d = 0, e = 0; for (let i = 22; i < Math.min(x.length, y.length); i++) { d += (x[i] - y[i]) ** 2; e += x[i] ** 2; } return { sameLength: x.length === y.length, identical: !d, residualDb: d ? +(10 * Math.log10(d / e)).toFixed(1) : null }; };
    out.verify = { mineVsApp: gap(one, mine), appVsApp: gap(one, two), format: String.fromCharCode(...new Uint8Array(mine.buffer, 8, 4)) + ' ' + mine[17] + ' bit' };
  }
  return { ...out, source, prefs: { engine: B.prefs.engine, arc: B.prefs.arc, moments: B.prefs.moments, room: B.prefs.room, bleed: B.prefs.bleed, spice: B.prefs.spice ?? 0 },
    quality: { audio: window.IntervalQuality?.is('audio', 'studio') ? 'studio' : 'standard' },
    kitState: { ...B.kitState }, instState: { ...B.instState }, hdState: { ...B.instHd }, listening: false };
}

// ── score as plain notes ──
const GM = { K: 36, S: 38, X: 37, H: 42, O: 46, P: 44, R: 51, B: 53, C: 49, T: 50, M: 47, F: 43, L: 39, Z: 40, Q: 54, Y: 70 };
const round = (n, p = 5) => (Number.isFinite(n) ? +n.toFixed(p) : n);
/** Attack events paired with the event that ends them. `beat` counts from the first bar line; `dur` null means the engine lets it ring. */
export function notesOf(events, secPerBeat) {
  const notes = [], open = new Map(), strings = new Map();
  const end = (n, t) => { if (n && n.durSec == null) { n.durSec = round(Math.max(0, t - n.sec)); n.dur = round(n.durSec / secPerBeat, 4); } };
  for (const e of [...events].sort((a, b) => a.t - b.t)) {
    const base = { player: e.inst, beat: round(e.t / secPerBeat, 4), sec: round(e.t) };
    const id = e.inst + ':' + e.n + ':' + (e.art === 'spic' || e.art === 'pizz' ? e.art : '');
    if (e.k === 'hit') notes.push({ ...base, midi: GM[e.p] ?? null, lane: e.p, vel: round(e.v, 3), durSec: null, dur: null, ...(e.art && { art: e.art }) });
    else if (e.k === 'on') { end(open.get(id), e.t); const n = { ...base, midi: e.n, vel: round(e.v, 3), durSec: null, dur: null, ...(e.art && { art: e.art }) }; open.set(id, n); notes.push(n); }
    else if (e.k === 'off') { end(open.get(id), e.t); open.delete(id); }
    else if (e.k === 'pluck') {
      const s = e.inst + ':' + e.s; end(strings.get(s), e.t);
      const n = { ...base, midi: e.n, vel: round(e.v, 3), string: e.s, fret: e.fr, durSec: null, dur: null, ...(e.mute && { mute: e.mute }), art: [e.mute >= .9 ? 'dead' : e.mute ? 'palm' : '', e.art, e.partner ? 'partner' : ''].filter(Boolean).join('+') || undefined };
      strings.set(s, n); notes.push(n);
    } else if (e.k === 'damp') { for (const s of e.s == null ? [0, 1, 2, 3, 4, 5, 6, 7] : [e.s].flat()) { end(strings.get(e.inst + ':' + s), e.t); strings.delete(e.inst + ':' + s); } }
  }
  return notes;
}

export async function renderIncumbent(jobs, { outDir = path.join(here, 'out'), log = console.log } = {}) {
  mkdirSync(outDir, { recursive: true });
  const server = await serve(), browser = await chrome(), done = [];
  try {
    for (const job of jobs) {
      const started = Date.now(), stem = job.outStem || path.join(outDir, job.name);
      mkdirSync(path.dirname(stem), { recursive: true });
      const before = "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}";
      const mark = server.log.length;
      // A fresh page per song (one Chrome): no loaded bank, preference or conductor leaks from one song to the next.
      const page = await browser.page(server.base + 'index.html', before);
      try {
        for (let i = 0; ; i++) { await sleep(100); if (await page.eval('!!(window.IntervalBand?.renderSong && window.IntervalBand.mods)').catch(() => false)) break; if (i > 300) throw Error('Interval did not load'); }
        const r = await page.call(inPage.toString(), job);
        const files = {};
        for (const name of Object.keys(r.wavs)) {
          const wav = await pull(page, '__wav_' + name), m = measureWav(wav);
          const file = stem + (name === 'mix' ? '' : '.' + name) + '.wav';
          writeFileSync(file, wav);
          files[name] = { file: path.basename(file), sha256: sha(wav), seconds: round(m.frames / m.rate, 3), rate: m.rate, integratedLUFS: round(m.integratedLUFS, 2), truePeakDBTP: round(m.truePeakDBTP, 2), ...r.info[name] };
        }
        const notes = notesOf(r.events, r.secPerBeat), counts = {};
        for (const n of notes) counts[n.player] = (counts[n.player] || 0) + 1;
        writeFileSync(stem + '.events.json', JSON.stringify({ name: job.name, tempo: r.song.tempo, meter: r.song.meter, key: r.song.key, style: r.song.style, seed: r.song.seed,
          secPerBeat: r.secPerBeat, beatsPerBar: r.beatsPerBar, bars: r.bars, length: r.length, engine: r.engine, v2: r.v2, counts, marks: r.marks,
          notes, raw: r.events }, null, 0).replace(/\},\{/g, '},\n{'));
        const urls = server.log.slice(mark), asset = /\.(mp3|wav|json|js|wasm|nam)$/;
        const c = r.config, fallbacks = page.console.filter((x) => /fallback|failed|unavailable|exception|error/i.test(x));
        for (const [group, states] of [['kit', r.kitState], ['instrument', r.instState], ['studio set', r.hdState]]) for (const [id, v] of Object.entries(states)) if (/missing|fail|error/i.test(String(v))) fallbacks.push(`${group} ${id}: ${v}`);
        if (r.engine !== 'v2') fallbacks.push('arrangement: classic, not v2');
        const settings = { name: job.name, source: r.source, chrome: browser.version, quality: r.quality, prefs: r.prefs, engine: r.engine, v2: r.v2,
          passes: job.passes || 1, closingHit: (job.passes || 1) === 1 && !job.live, seed: r.song.seed, tempo: r.song.tempo, meter: r.song.meter, style: r.song.style, key: r.song.key,
          kit: c.voices.kit, voices: c.voices, players: Object.fromEntries(ROLES.map((k) => [k, r.song.band[k]])),
          rigs: { guitar: c.rigId, bass: c.bassRig?.id ?? null, authoredBass: r.song.mixChain?.bassRig ?? null }, room: { type: c.reverb, amount: c.room, bleed: c.bleed, recorded: Object.values(r.info)[0]?.room ?? null },
          guitarCapture: Object.values(r.info)[0]?.amped ?? null, mix: c.mix, kitState: r.kitState, instState: r.instState, hdState: r.hdState, fallbacks,
          warnings: page.console, ...(r.verify != null && { verify: r.verify }), files, counts,
          filesRequested: [...new Set(urls.filter((u) => asset.test(u.url)).map((u) => `${u.url}${u.code === 200 ? '' : ' [' + u.code + ']'}`))],
          renderMs: Date.now() - started };
        writeFileSync(stem + '.settings.json', JSON.stringify(settings, null, 1));
        const f = files.mix || Object.values(files)[0];
        log(`ok   ${job.name} · ${r.engine}${r.v2 ? '/' + r.v2.style : ''} · ${r.bars} bars · ${f ? `${f.seconds} s · ${f.integratedLUFS} LUFS · ${f.truePeakDBTP} dBTP · capture ${f.amped} · room ${f.room}` : 'events only'} · ${JSON.stringify(counts)}${r.verify != null ? ' · against app export ' + JSON.stringify(r.verify) : ''}${fallbacks.length ? ' · FALLBACKS ' + fallbacks.join(' | ') : ''}`);
        done.push({ name: job.name, stem, settings, notes, song: r.song, marks: r.marks });
      } catch (err) { log(`FAIL ${job.name}: ${err.message}`); done.push({ name: job.name, error: err.message }); }
      finally { await page.shut(); }
    }
  } finally { await browser.close(); await server.close(); }
  return done;
}

// ── command line ──
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = {}, argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); a[k] = argv[i + 1] === undefined || argv[i + 1].startsWith('--') ? true : argv[++i]; }
  if (!a.track && !a.song && !a.list) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 18).join('\n')); process.exit(1); }
  const common = { ...(a.tempo && { tempo: +a.tempo }), ...(a.seed && { seed: +a.seed }), ...(a.passes && { passes: +a.passes }), ...(a.style && { style: a.style }),
    ...(a.solo && { solo: a.solo }), ...(a.stems && { stems: true }), ...(a.live && { live: true }), ...(a['events-only'] && { eventsOnly: true }), ...(a.verify && { verify: true }) };
  if (a.solo && !ROLES.includes(a.solo)) throw Error('--solo ' + ROLES.join('|'));
  let jobs, outDir = path.join(here, 'out');
  const folder = a.out && (existsSync(a.out) && statSync(a.out).isDirectory() || /[\\/]$/.test(a.out) || a.list);
  if (folder) outDir = path.resolve(a.out);
  if (a.list) {
    const file = path.resolve(a.list);
    jobs = JSON.parse(readFileSync(file, 'utf8')).map((j) => ({ ...common, ...j, ...(j.songFile && { song: JSON.parse(readFileSync(path.resolve(path.dirname(file), j.songFile), 'utf8')) }) }));
  } else {
    const name = (a.track ? a.track.replace(/^v2:/, '') : path.basename(a.song, '.json')) + (a.style ? '-' + a.style : '') + (a.solo ? '.' + a.solo : '');
    jobs = [{ name, ...common, ...(a.track ? { track: a.track } : { song: JSON.parse(readFileSync(a.song, 'utf8')) }), ...(a.out && !folder && { outStem: path.resolve(a.out).replace(/\.wav$/, '') }) }];
  }
  const done = await renderIncumbent(jobs, { outDir });
  process.exitCode = done.some((d) => d.error) ? 1 : 0;
}
