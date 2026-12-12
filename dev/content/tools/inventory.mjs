/**
 * L0 Baseline Inventory Generator for Interval Jam Preset Library Rebuild (Conv 11).
 * Enumerates every factory template, progression, alias, style, meter groove, rhythm,
 * kit, strum/arpeggio pattern, and fill bank from the live source, cross-referencing
 * content-text.json, terms.json, facts.json, 16-module.js, and stand.js.
 *
 * Usage: node dev/content/tools/inventory.mjs
 * Output: dev/content/library/inventory.json
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..', '..', '..');

function loadBandRuntime() {
  const src = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'page', 'blocks', '09-iv-band.js'), 'utf8');
  const timers = [];
  const sandbox = {
    window: {}, self: {}, globalThis: {},
    location: { hash: '' },
    URL: { createObjectURL: () => 'blob:mock' },
    Blob: class {},
    addEventListener: () => {}, removeEventListener: () => {},
    document: { addEventListener: () => {}, createElement: () => ({ style: {} }) },
    performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    setTimeout: (fn, ms) => { const id = timers.length + 1; timers.push(id); return id; },
    clearTimeout: () => {},
    console, Math, Date, Object, Array, Map, Set, Number, String, Boolean, RegExp, JSON, Promise, Error,
    Float32Array, Int16Array, Uint8Array,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const patched = src.replace('window.IntervalBand = {', 'window.__BAND_MODS = __mods; window.IntervalBand = {');
  vm.runInNewContext(patched, sandbox);
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'dev', 'src', 'band', 'progressions.json'), 'utf8'));
  sandbox.__BAND_MODS.progressions.hydrateCatalogue(cat);
  return { mods: sandbox.__BAND_MODS, ib: sandbox.IntervalBand, cat };
}

function collectReferences() {
  const refFiles = [
    ['content', 'content-text.json'],
    ['terms', 'terms.json'],
    ['facts', 'facts.json'],
    ['jam-ui', 'dev/src/page/blocks/16-module.js'],
    ['stand', 'dev/src/stand/stand.js'],
  ];
  const refs = new Map();
  const addRef = (key, source) => {
    if (!refs.has(key)) refs.set(key, new Set());
    refs.get(key).add(source);
  };
  for (const [label, rel] of refFiles) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, 'utf8');
    for (const m of txt.matchAll(/(?:tpl:|prog:|lib:)([a-zA-Z0-9_-]+)/g)) {
      addRef(m[0], label);
      addRef(m[1], label);
    }
  }
  // Extract LOOPS from 16-module.js
  const mod16 = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'page', 'blocks', '16-module.js'), 'utf8');
  const loopsMatch = /LOOPS:\s*\[([^\]]+)\]/.exec(mod16);
  const jamLoops = loopsMatch ? [...loopsMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
  for (const id of jamLoops) addRef('lib:' + id, 'jam-LOOPS');
  return { refs, jamLoops };
}

const PILOT_REWRITES = new Set(['math58', 'synthwave', 'djent', 'metal', 'altrock']);
const PRIORITY_REWRITES = new Set(['prog78', 'symphprog', 'doom', 'stoner', 'poppunk', 'folk', 'americana', 'folkwaltz']);
const CONSOLIDATE_CANDIDATES = new Set(['pop', 'ballad']);

function templateDisposition(t, songObj) {
  if (t.id === 'math58') return { disposition: 'rewrite', reason: 'Delegates to 4/4 indie style over generic 5/8 fallback; needs genuine 3+2 interlocking math-rock writing & dual style/metre discovery (Pilot Six).' };
  if (t.id === 'synthwave') return { disposition: 'rewrite', reason: 'Single eighth-note synthwave patch; needs distinct Outrun (driving 16th bass + gated snare) vs Dreamwave (spacious pads) contrast (Pilot Six).' };
  if (t.id === 'djent' || t.id === 'metal') return { disposition: 'rewrite', reason: 'Baseline heavy guitar templates need Brain v2.8 Tone Rack pairing, kick-locked low end, and clear bass/lead pocket (Pilot Six Heavy Riff anchor).' };
  if (t.id === 'altrock') return { disposition: 'rewrite', reason: 'Uses generic rock style; needs dedicated 90s alt/grunge/indie/college-rock contrast in Conv 12.' };
  if (t.id === 'symphprog') return { disposition: 'rewrite', reason: 'Solid prog70s harmonic base, but restricted to 4/4; expand with pastoral acoustic, melodic bass/organ counterpoint, and Canterbury contrast in Conv 12.' };
  if (t.id === 'folk' || t.id === 'folkwaltz' || t.id === 'americana') return { disposition: 'keep', reason: 'Useful acoustic starting points; keep intact and pair with new drumless Bluegrass Break (Pilot Six) in Conv 11–12.' };
  if (PRIORITY_REWRITES.has(t.id)) return { disposition: 'rewrite', reason: 'Priority family template; keep legacy ID/alias working and upgrade arrangement/mix chain in Conv 12.' };
  if (CONSOLIDATE_CANDIDATES.has(t.id)) return { disposition: 'keep', reason: 'Accessible mainstream starting point; retain and complement with 1-tap Four Chords in G quick-start (Pilot Six).' };
  if (['mbaqanga', 'ground', 'birdblues', 'celtic', 'bossa', 'samba', 'salsa', 'cumbia', 'rumba', 'afrobeat', 'reggae', 'ska'].includes(t.id)) {
    return { disposition: 'keep', reason: 'Valuable regional or stylistic tradition; protect identity and expand regional peers in Conv 12.' };
  }
  return { disposition: 'keep', reason: 'Functional baseline factory template; retain with stable tpl: ID until family batch review in Conv 12.' };
}

function progressionDisposition(p, refs) {
  const hasRef = refs.has('lib:' + p.id);
  if (p.id === 'axis' || p.id === 'sensitive') return { disposition: 'keep', reason: 'Core mainstream 4-chord progression referenced across lessons & Jam LOOPS; paired with Four Chords in G quick-start.' };
  if (hasRef) return { disposition: 'keep', reason: 'Referenced directly by lessons, terms, or Jam LOOPS; keep ID stable and ensure clean audition/transposition.' };
  if (p.genres && p.genres.some((g) => /Prog|Metal|Alt|Indie|Synth/i.test(g))) {
    return { disposition: 'rewrite', reason: 'Priority-family harmonic entry; retain ID and enrich phrasing/style pairing during Conv 12 family batch.' };
  }
  return { disposition: 'keep', reason: 'Valid reusable progression in lazy band-catalogue.json; keep independent of track audition arrangement.' };
}

function styleDisposition(id, s) {
  if (id === 'indie') return { disposition: 'rewrite', reason: 'Currently overloaded as fallback for math58 (5/8) and alt-rock; keep for 4/4 indie drive and add dedicated math/post-rock/bluegrass styles.' };
  if (id === 'synthwave') return { disposition: 'rewrite', reason: 'Single 8th-note synthwave groove; split/extend for Outrun 16th pulse vs Dreamwave ambient space.' };
  if (id === 'prog70s' || id === 'prog') return { disposition: 'rewrite', reason: 'Good foundation for 1970s British Prog; refine counterpoint and odd-metre grouping in Conv 12.' };
  if (id === 'djent' || id === 'metal' || id === 'doom' || id === 'stoner') return { disposition: 'rewrite', reason: 'Pair with calibrated Brain v2.8 Tone Rack rigs and verify kick-locked pocket across tempos.' };
  return { disposition: 'keep', reason: 'Working engine style; keep ID stable for backwards compatibility with saved songs.' };
}

function main() {
  const { mods, ib, cat } = loadBandRuntime();
  const { refs, jamLoops } = collectReferences();
  const M = mods;

  const templates = M.songs.TEMPLATES.map((t) => {
    const s = t.make();
    const disp = templateDisposition(t, s);
    const r = [...(refs.get('tpl:' + t.id) || [])];
    return {
      id: `tpl:${t.id}`,
      rawId: t.id,
      name: t.name,
      desc: t.desc,
      genre: t.genre,
      key: s.key,
      tempo: s.tempo,
      meter: s.meter,
      style: s.style,
      kit: s.band?.drums?.kit || null,
      sections: s.sections.map((sec) => ({ name: sec.name, bars: sec.bars, energy: sec.energy, mute: sec.mute || {} })),
      totalBars: s.sections.reduce((acc, sec) => acc + sec.bars, 0),
      parts: Object.fromEntries(Object.entries(s.band || {}).map(([k, v]) => [k, { on: !!v.on, voice: v.voice || v.kit || null, part: v.part || null }])),
      references: r,
      ...disp,
    };
  });

  const reverseAliases = {};
  for (const [oldId, targetId] of Object.entries(M.progressions.ALIASES || {})) {
    (reverseAliases[targetId] = reverseAliases[targetId] || []).push(oldId);
  }

  const progressions = M.progressions.PROGRESSIONS_LIB.map((p) => {
    const disp = progressionDisposition(p, refs);
    return {
      id: `prog:${p.id}`,
      libId: `lib:${p.id}`,
      rawId: p.id,
      name: p.name,
      aliases: reverseAliases[p.id] || [],
      genres: p.genres || [],
      rarity: p.rarity,
      mode: p.mode,
      scale: p.scale || null,
      style: p.style,
      tempo: p.tempo,
      meter: p.meter || '4/4',
      roman: p.roman,
      inJamLoops: jamLoops.includes(p.id),
      references: [...(refs.get('lib:' + p.id) || [])],
      ...disp,
    };
  });

  const styles = Object.entries(M.styles.STYLES).map(([id, s]) => {
    const disp = styleDisposition(id, s);
    return {
      id,
      name: s.name,
      desc: s.desc || '',
      genre: s.genre || M.genres.STYLE_GENRE?.[id] || 'Other',
      tempo: s.tempo,
      meters: s.meters || ['4/4'],
      sub: s.sub || 4,
      swing: s.swing || 0,
      kit: M.genres.KIT_MORE?.[id] || 'drs',
      gtr: s.gtr || null,
      bass: s.bass ? { voice: M.genres.BASS_MORE?.[id] || 'finger', hasPatterns: typeof s.bass === 'object' } : null,
      keys: s.keys || null,
      synth: s.synth || (M.genres.SYNTH_FOR?.[id] ? { voice: M.genres.SYNTH_FOR[id][0], part: M.genres.SYNTH_FOR[id][1] } : null),
      ...disp,
    };
  });

  const meterGrooves = Object.entries(M.styles.METER_GROOVES).map(([meter, g]) => ({
    meter,
    sub: g.sub,
    defaultGroups: M.styles.METERS?.[meter]?.groups || null,
    hasLowMidHigh: !!(g.drums?.low && g.drums?.mid && g.drums?.high),
    disposition: meter === '5/8' ? 'rewrite' : 'keep',
    reason: meter === '5/8'
      ? 'Current 5/8 mid kick lands on steps 0 & 4 (beats 1 & 3) instead of crisp 3+2 (steps 0 & 6) with flat hi-hat; Pilot Six Math Rock 5/8 fixes 3+2 grouping.'
      : 'Shared odd/compound metre fallback groove; preserve grouping clarity.',
  }));

  const rhythms = M.rhythms.RHYTHMS.map((r) => ({
    id: r.id,
    name: r.name,
    genre: r.genre,
    meter: r.meter,
    swing: r.swing || 0,
    tempo: r.tempo || null,
    kit: r.kit || null,
    disposition: r.id === 'bluegrass' ? 'keep' : 'keep',
    reason: r.id === 'bluegrass'
      ? 'Keep drum rhythm for Rhythm Station, but add true drumless acoustic string-band Bluegrass Break track in tracks-v2.json.'
      : 'Rhythm Station groove pattern; preserve ID for custom drum beats.',
  }));

  const kits = {
    all: ib.KITS,
    recorded: Object.keys(ib.RECORDED_KITS),
    machines: Object.keys(ib.KITS).filter((k) => !ib.RECORDED_KITS[k]),
  };

  const strumsAndPatterns = {
    travisSteps: Object.keys(M.styles.TRAVIS),
    arpSteps: Object.keys(M.styles.ARP),
    gtrParts: ib.GTR_PARTS,
    keysParts: ib.KEYS_PARTS,
    synthParts: ib.SYNTH_PARTS,
  };

  const fills = {
    drumFills: Object.keys(M.styles.DRUM_FILLS),
    buildFills: Object.keys(M.styles.BUILD_FILLS),
    softFills: Object.keys(M.styles.SOFT_FILLS),
    genreFills: Object.keys(M.styles.GENRE_FILLS || {}),
  };

  const diagnostics = {
    math58: {
      verified: true,
      finding: 'Confirmed: tpl:math58 sets style="indie" (4/4-only) with meter="5/8", falling back to METER_GROOVES["5/8"]. In 5/8 mid, kick hits steps 0 and 4 (beats 1 & 3) with flat hi-hat, blurring the 3+2 grouping. TEMPLATE_GENRE places math58 solely under "Odd time", so style-first browsing misses it.',
      remedy: 'Pilot Six track "math-rock-58" (tracks-v2.json) defines explicit 3+2 grouping ("ONE two three FOUR five"), clean interlocking guitar arpeggio + neoclassical_clean_shimmer rig, open answering space on beats 4-5, and dual discovery under both Family="Math Rock" and Metre="5/8".',
    },
    bluegrass: {
      verified: true,
      finding: 'Confirmed: "bluegrass" exists ONLY as a 4/4 drum pattern in RHYTHMS (Country & Folk). Zero factory template or acoustic drumless ensemble exists.',
      remedy: 'Pilot Six track "bluegrass-break" (tracks-v2.json) ships a genuine drumless acoustic ensemble (drums.on=false, acoustic steel guitar boom-chuck, two-feel upright bass, break hand-off sections where rhythm keeps moving during player solos).',
    },
    synthwave: {
      verified: true,
      finding: 'Confirmed: only one tpl:synthwave (A minor, 100 bpm) using 8th-note bass (R.R.R.R.R.R.R.R.) and a single arp/pad arrangement — no Outrun vs Dreamwave vs Darksynth contrast.',
      remedy: 'Pilot Six track "synthwave-outrun-dreamwave" (plus paired Dreamwave companion/variant) contrasts driving 16th-note Outrun bass + punchy gated snare against spacious Dreamwave half-time pads & wide chorus shimmer so they feel unmistakable even before changing rigs.',
    },
    symphprog: {
      verified: true,
      finding: 'Confirmed: tpl:symphprog (D Mixolydian, 104 bpm, prog70s) has Overture/Verse/Bridge/Theme/Coda with organ & strings, but stays strictly in 4/4 without pastoral acoustic or Canterbury contrast.',
      remedy: 'Documented in coverage.md for Conv 12 1970s British Prog batch (pastoral acoustic, melodic bass+organ counterpoint, symphonic reprise, Canterbury odd-metre).',
    },
    altrock: {
      verified: true,
      finding: 'Confirmed: tpl:altrock delegates to generic "rock" style (E minor, 132 bpm) with no distinct grunge, angular indie, or college-rock identity.',
      remedy: 'Flagged for rewrite in Conv 12 90s Alternative Rock family batch with recognizable bass/drum hooks that hold when guitars drop out.',
    },
    oddMetreDiscovery: {
      verified: true,
      finding: 'Confirmed: current Jam presets() only exposes single-genre chips where Odd time is mutually exclusive with Rock/Metal/Indie; users cannot combine Family + Metre filters or search aliases like "shoe gaze", "90s alt", "whalecore", or "British prog".',
      remedy: 'L3 Unified Track Browser (track-browser.js) provides composable Family + Metre + Feel + Tempo filters and alias/chord/feel search across both Whole Tracks and partial Beat/Band/Strum/Chords swaps.',
    },
  };

  const summary = {
    templates: templates.length,
    progressions: progressions.length,
    progressionAliases: Object.keys(M.progressions.ALIASES || {}).length,
    styles: styles.length,
    meters: Object.keys(M.styles.METERS).length,
    meterGrooves: meterGrooves.length,
    rhythms: rhythms.length,
    kits: Object.keys(ib.KITS).length,
    recordedKits: Object.keys(ib.RECORDED_KITS).length,
    jamQuickLoops: jamLoops.length,
    dispositions: {
      templates: templates.reduce((a, x) => ((a[x.disposition] = (a[x.disposition] || 0) + 1), a), {}),
      progressions: progressions.reduce((a, x) => ((a[x.disposition] = (a[x.disposition] || 0) + 1), a), {}),
      styles: styles.reduce((a, x) => ((a[x.disposition] = (a[x.disposition] || 0) + 1), a), {}),
    },
  };

  const out = {
    schema: 'interval.library.inventory.v1',
    generatedAt: '2026-12-11',
    baseline: 'v10-synced-conv08',
    summary,
    diagnostics,
    templates,
    progressions,
    aliases: M.progressions.ALIASES,
    styles,
    meterGrooves,
    rhythms,
    kits,
    strumsAndPatterns,
    fills,
  };

  const dstDir = path.join(ROOT, 'dev', 'content', 'library');
  fs.mkdirSync(dstDir, { recursive: true });
  const dst = path.join(dstDir, 'inventory.json');
  fs.writeFileSync(dst, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('Wrote', dst, JSON.stringify(summary));
}

main();
