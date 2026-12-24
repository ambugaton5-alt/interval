// S0: inspect the actual score and requested signal path, without playing audio.
// No browser profile, network, generated page or saved player settings.
import { readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const parts = 'dev/src/page/band/';

// Expose internal selectors only in this isolated source copy.
function expose(src, marker, replacement) {
  if (src.split(marker).length !== 2) throw Error('Expected one audit hook at ' + marker);
  return src.replace(marker, replacement);
}

export async function session({ engine } = {}) {
  const files = ['music-brain.js', 'moments.js', 'groove.js', 'feel.json', 'turns.json', 'bassrigs.json', 'rig/rigs.json',
    'dev/src/page/blocks/14-fw-amp.js', 'dev/src/band/tracks-v2.json'];
  const order = read(parts + 'ORDER.txt').trim().split(/\r?\n/);
  const inputs = Object.fromEntries([...files, ...order.map(f => parts + f)].map(f => [f, read(f)]));
  const sourceHash = sha(inputs);
  // A private library per session. Exercise the same checked writes as Jam.
  const data = new Map();
  const ctx = vm.createContext({
    structuredClone, location: { host: 'interval.invalid' },
    localStorage: {
      get length() { return data.size; },
      key: i => [...data.keys()][i], getItem: k => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k),
    },
    URL, Blob, performance, addEventListener() {}, setTimeout() {}, clearTimeout() {},
    document: { baseURI: 'https://interval.invalid/' },
    fetch: async url => {
      const path = new URL(url).pathname.slice(1);
      if (!Object.hasOwn(inputs, path)) throw Error('Unexpected asset ' + path);
      return { ok: true, json: async () => JSON.parse(inputs[path]) };
    }
  });
  ctx.window = ctx;
  if (engine) ctx.IntervalBandV2 = engine;
  vm.runInContext(read('dev/src/page/blocks/00-iv-store.js'), ctx);
  for (const path of ['music-brain.js', 'moments.js', 'groove.js']) vm.runInContext(inputs[path], ctx);
  if (!ctx.IntervalGroove.setFeel(JSON.parse(inputs['feel.json']))) throw Error('Missing feel map');
  vm.runInContext(expose(inputs['dev/src/page/blocks/14-fw-amp.js'],
    'const api = window.IntervalAmp = {', 'const api = window.IntervalAmp = { resolveSpec,'), ctx);
  vm.runInContext(expose(order.map(f => inputs[parts + f]).join('\n'),
    'mods: { theory:', 'mods: { transport: __mods.transport, theory:'), ctx);
  const band = ctx.IntervalBand;
  await band.mods.styles.ensureTurns();
  const rigs = await band.ensureRigs();
  if (!rigs || !band.mods.styles.bassRigs() || !band.mods.styles.turnsReady()) throw Error('Missing sound tables');
  const { tracks, pilotIds } = JSON.parse(inputs['dev/src/band/tracks-v2.json']);
  return { sourceHash, band, brain: ctx.IntervalBrain, amp: ctx.IntervalAmp, rigs, tracks, pilotIds };
}

export function routing({band, amp, rigs}, song) {
  const {configMessage, guitarRigFor} = band.mods.transport;
  const msg = configMessage(song);
  const voice = msg.voices.gtr;
  const requested = guitarRigFor(msg);
  const spec = msg.gtrOn ? amp.resolveSpec(voice, requested) : null;
  const route = !msg.gtrOn ? 'off' : !spec ? 'bypass' :
    spec.rigId !== requested ? 'fallback' : rigs[requested]?.voice !== voice ? 'review' : 'match';
  return {voice, explicit: song.rigId ?? null, requested, route, resolved: spec?.rigId ?? null,
    model: spec?.model ?? null, bass: song.band.bass.on ? msg.bassRig?.id ?? null : null};
}

function profile(score) {
  const parts = {};
  for (const e of score.events) {
    if (!Number.isFinite(e.t) || (e.v != null && !Number.isFinite(e.v))) throw Error('Invalid event');
    if (!['on','pluck','hit'].includes(e.k)) continue;
    const part = parts[e.inst] ??= { attacks: 0 };
    part.attacks++;
    for (const key of ['n','v']) {
      const x = e[key];
      if (x == null) continue;
      if (!Number.isFinite(x)) throw Error('Invalid note or velocity');
      const [lo, hi] = part[key] ?? [x, x];
      part[key] = [Math.min(lo, x), Math.max(hi, x)];
    }
  }
  return {eventHash: sha(score.events), seconds: score.length, parts};
}

export function auditTrack(env, entry, seed = 21) {
  const {band} = env;
  const song = band.buildTrackV2Song(entry);
  song.seed = seed;
  const {arranger, theory} = band.mods;
  const loop = arranger.arrange(song);
  const finite = arranger.arrange(song, { ending: true });
  const chord = finite.marks.at(-1).chord;
  const expected = song.band.bass.on ? theory.mod12(theory.tonicPc(song.key) + (chord.bass ?? chord.root)) : null;
  const ending = finite.events.find(e => e.inst === 'bass' && e.k === 'on' && Math.abs(e.t - loop.length) < 1e-7);
  const actual = ending ? theory.mod12(ending.n) : null;
  return {id: entry.id, seed, tempo: song.tempo, bars: loop.bars, marks: loop.marks.length,
    routing: routing(env, song), endingBass: {expected, actual}, loop: profile(loop), finite: profile(finite)};
}

// A matching grid alone is not a duplicate. Keep groove, feel and
// instrumentation in the performance comparison. No listening verdict.
export function auditLibrary(band) {
  const {progressions} = JSON.parse(read('dev/src/band/progressions.json'));
  const rhythms = band.RHYTHMS;
  const issues = [], shapes = new Map(), performances = new Map();
  const sorted = x => x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])) : x;
  function compare(id, grid, feel) {
    const key = JSON.stringify(grid), full = JSON.stringify([grid,feel]);
    if (!shapes.has(key)) shapes.set(key, []);
    shapes.get(key).push(id);
    if (performances.has(full)) issues.push(id+' repeats '+performances.get(full));
    else performances.set(full,id);
  }
  for (const rows of [progressions, rhythms]) {
    const ids = new Set();
    for (const {id,name} of rows) {
      if (!id || !name || ids.has(id)) issues.push(id+' missing name or repeated ID');
      ids.add(id);
    }
  }
  for (const p of progressions) {
    const meter = p.meter || '4/4';
    if (!band.METERS[meter] || !band.STYLES[p.style] || !band.mods.theory.MODES[p.mode] || !p.why?.trim())
      issues.push(p.id+' check meter, style, mode or lesson');
    const bars = p.roman.trim().split(/\s+/).map(bar => bar.split(',').map(token => {
      if (token === '-') return null;
      const chord = band.chordOf(token);
      if (!Number.isInteger(chord.root) || (chord.bass != null && !Number.isInteger(chord.bass)) ||
          !band.mods.theory.QUALITIES[chord.q]) issues.push(p.id+' invalid '+token);
      return chord;
    }));
    compare(p.id, ['changes',meter,p.mode,bars], [p.style,p.tempo]);
  }
  for (const g of rhythms) {
    const [beats,unit] = g.meter.split('/').map(Number);
    const cells = beats * 16 / unit * (g.bars || 1);
    const widths = g.meter === '12/8' ? [cells,cells/2] : [cells];
    if (!band.METERS[g.meter] || !g.note?.trim() || (g.groups && g.groups.reduce((a,b)=>a+b,0)!==beats))
      issues.push(g.id+' check meter, grouping or study cue');
    for (const [role,lane] of Object.entries(g.lanes)) {
      const steps = lane.s || lane;
      if (!/^[Xxog.]+$/.test(steps) || (lane.s ? steps.length!==lane.len : !widths.includes(steps.length)))
        issues.push(g.id+' invalid '+role+' pattern');
    }
    for (const step of Object.keys(g.ext || {})) {
      const [role,index] = step.split(':'), lane = g.lanes[role];
      if (!lane || !/[Xxog]/.test((lane.s || lane)[index] || '')) issues.push(g.id+' missing hit '+step);
    }
    compare(g.id, ['groove',g.meter,g.bars || 1,sorted(g.lanes)],
      [g.groups, g.swing || 0, g.swingUnit || 8, sorted(g.ext)]);
  }
  return { progressions:progressions.length, rhythms:rhythms.length, issues,
    sharedMaterial:[...shapes.values()].filter(group=>group.length > 1) };
}

export async function report() {
  const env = await session();
  const tracks = env.tracks.map(t => auditTrack(env, t));
  const factory = Object.entries(env.rigs).map(([id, r]) => ({
    id, voice: r.voice, model: r.namModel, selectedBy: tracks.filter(t => t.routing.resolved === id).map(t => t.id)
  }));
  return {sourceHash: env.sourceHash, tracksHash: sha(tracks), pilotIds: env.pilotIds, library:auditLibrary(env.band), tracks, factory};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await report();
  const errors = [...result.library.issues];
  for (const {id, routing: r, endingBass: b} of result.tracks) {
    if (b.expected !== b.actual) errors.push(id + ' wrong ending bass');
    if (r.explicit && !result.factory.some(f => f.id === r.explicit)) errors.push(id + ' unknown rig');
    if (r.route === 'fallback') errors.push(id + ' unexpected fallback');
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    console.log('Score and rig selectors only. No audio rendered. Inputs', result.sourceHash);
    console.log('Seed 21, feel map loaded. Loop and finite reports', result.tracksHash);
    console.table(result.tracks.map(({id,bars,marks,routing:r}) =>
      ({id,bars,marks,voice:r.voice,rig:r.requested,route:r.route,bass:r.bass})));
    console.log(result.tracks.length, 'tracks,', result.factory.length, 'factory rigs. Review = different voice labels.');
    console.log('Library',result.library);
    console.log('Use --json for per-part ranges, event hashes, ending notes and the factory rig index.');
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
}
