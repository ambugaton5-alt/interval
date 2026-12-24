/**
 * Interval · Frontier Virtual Electric Guitar Engine for Session Players (v10)
 * Seamlessly integrates Interval's new guitar architecture from `dev/sound-lab/metal-overhaul/`:
 *   - `StringPhys8` (`PhysicalGuitar8`, `../metal-overhaul/string-phys.js`): 48 kHz dual-polarization
 *     physical waveguide strings with stiffness dispersion, nonlinear tension modulation, sympathetic
 *     bridge coupling, and magnetic RLC humbucker/PAF pickup modeling.
 *   - Disjoint-RR `GuitaristEngine` (`../metal-overhaul/guitarist-engine.js`): articulation-aware
 *     multi-string sample engine reusing decoded 48 kHz `electric-hd` / `strokes` / `chug` / `lead`.
 *   - `MetalRigChannel` (`../metal-overhaul/metal-dsp.js`): 4x-oversampled white-box `hiwatt_clean`
 *     amp, cabinet IR convolution (`marshall_gb_421` / `lead_v30_warm`), 15 IPS tape, and optional reverb.
 *   - Provenance-verified NAM WASM (`processCleanGuitarNam`, Fender Deluxe Reverb clean voicing).
 *
 * The optional fretted take uses the physical string supplied to selectZone.
 */
import { createRequire } from 'node:module';
import { DECODED_DIR } from './decode-banks.mjs';
import { SR } from './bank-loader.mjs';
import { processCleanGuitarNam } from './nam-amp.mjs';
import { eq, filter } from '../pressure/amp.mjs';
import { PhysicalGuitar8, DEFAULT_8_STRING_TUNING, PICKUP_MODELS } from '../metal-overhaul/string-phys.js';
import { GuitaristEngine, loadMetalDIBank } from '../metal-overhaul/guitarist-engine.js';

const require = createRequire(import.meta.url);
const { MetalRigChannel, METAL_PRESETS } = require('../metal-overhaul/metal-dsp.js');

export const OPEN_MIDIS = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
export { DEFAULT_8_STRING_TUNING, PICKUP_MODELS };

let _sharedBank = null;
export function getSharedGuitarBank() {
  if (!_sharedBank) {
    _sharedBank = loadMetalDIBank({
      diManifestPath: null,
      decodedCacheDir: DECODED_DIR,
      targetSr: SR,
    });
  }
  return _sharedBank;
}

/**
 * Convert session-players 6-string guitar events (`s: 0..5`) into `metal-overhaul` events
 * mapped onto `strings: [s + 2]` on `DEFAULT_8_STRING_TUNING` (`[F#1, B1, E2, A2, D3, G3, B3, E4]`)
 * so every string gets its exact physical gauge (`0.046/0.036/0.026` wound, `0.017/0.013/0.010` plain),
 * stiffness dispersion, and natural decay.
 */
export function toMetalGuitarEvents(events) {
  const out = [];
  for (const ev of events || []) {
    const s = ev.s ?? ev.str ?? 0;
    if (s < 0 || s > 5) continue;
    const at = ev.at ?? ev.t ?? 0;
    const off = ev.off ?? (at + (ev.dur ?? 0.3));
    const dur = Math.max(0.06, off - at);
    const midi = ev.midi ?? (OPEN_MIDIS[s] + (ev.f ?? 0));
    const vel = Math.max(0.15, Math.min(1.0, ev.v ?? ev.vel ?? 0.72));
    const durBeats = ev.durBeats ?? 0.5;
    out.push({
      t: at,
      dur,
      notes: [midi],
      strings: [s + 2],
      vel,
      dir: ev.up ? 'up' : 'down',
      art: ev.palm ? 'tight_mute' : 'open',
      stopMs: ev.stopMs ?? (durBeats <= 0.25 ? 10 : 18),
      ...(ev.slideFrom ? { slideFrom: ev.slideFrom, slideMs: ev.slideMs ?? 75 } : {}),
      vibrato: (ev.solo && ev.vibrato) ? { depthCents: 18, rateHz: 5.2, delayMs: 120 } : null,
      legato: !!ev.legato,
      palmLift: false,
      chord: ev.chord || '',
      barIdx: ev.barIdx ?? 0,
    });
  }
  out.sort((a, b) => a.t - b.t || a.strings[0] - b.strings[0]);
  return out;
}

// Guitar-TECHS records each position twice, once open and once palm-muted.
// Keep a chord on the strings the player chose. Fail on missing coverage
// rather than substituting a different guitar or transposing a distant fret.
class FrettedTake extends GuitaristEngine {
  selectZone(midi, art, dir, strIdx) {
    const string = strIdx - 2;
    const zone = this.bank.zones.find(z => z.bank === 'lead' && z.str === string &&
      z.root === midi && z.art === art);
    if (!zone) throw new Error(`Missing recorded ${art} on string index ${string} at MIDI ${midi}`);
    return zone;
  }
}

function measureLevel(buf) {
  let pk = 0;
  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) {
    const a = Math.abs(buf[i]);
    if (a > pk) pk = a;
    sumSq += buf[i] * buf[i];
  }
  return {
    pk,
    rms: Math.sqrt(sumSq / Math.max(1, buf.length)),
    peakDbfs: +(20 * Math.log10(pk + 1e-12)).toFixed(2),
  };
}

function buildBluesWhiteboxPreset({
  gain = 0.32,
  inGain = 0.90,
  reverbOn = true,
  reverbMix = 0.08,
  reverbDecay = 0.38,
  cabBlend = 0.35,
  tapeOn = true,
  bass = 0.38,
  mid = 0.56,
  treble = 0.82,
  presence = 0.80,
} = {}) {
  const base = JSON.parse(JSON.stringify(METAL_PRESETS.prog_70s_clean));
  base.inGain = inGain;
  if (base.amp) {
    base.amp.gain = gain;
    base.amp.bass = bass;
    base.amp.mid = mid;
    base.amp.treble = treble;
    base.amp.presence = presence;
    base.amp.geq = [-2.5, -1.5, 1.5, 3.8, 3.0];
  }
  if (base.cab) {
    base.cab.irA = 'marshall_gb_421';
    base.cab.irB = 'lead_v30_warm';
    base.cab.blend = cabBlend;
  }
  if (base.era) {
    if (base.era.phaser) base.era.phaser.on = false;
    if (base.era.tape) base.era.tape.on = tapeOn;
  }
  if (base.time) {
    base.time.delayOn = false;
    base.time.echorecOn = false;
    base.time.reverbOn = reverbOn;
    base.time.reverbMix = reverbMix;
    base.time.reverbDecay = reverbDecay;
  }
  return base;
}

/**
 * Compensate `StringPhys8`'s dark humbucker displacement-waveguide slope (~ -12 dB/oct,
 * tuned originally for high-gain metal saturation) into a natural bright single-coil
 * clean guitar DI spectrum (matching real Fender Strat/Tele velocity-coil response).
 * Zero changes to `dev/sound-lab/metal-overhaul/string-phys.js`.
 */
function voicePhysCleanDI(buf) {
  const hp = filter('hp', 85, 0.71);
  const mud = filter('peak', 200, 0.9, -4.5);
  const mid = filter('peak', 1150, 0.8, 4.5);
  const bell = filter('peak', 2800, 0.95, 11.5);
  const air = filter('high', 3800, 0.71, 6.0);
  const lp = filter('lp', 8200, 0.71);
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    out[i] = lp(air(bell(mid(mud(hp(buf[i]))))));
  }
  return out;
}

/**
 * Render a 6-string guitar contact score through Interval's frontier `StringPhys8` /
 * Disjoint-RR `GuitaristEngine` and either provenance-verified Fender Deluxe Clean NAM
 * or 4x-oversampled white-box `MetalRigChannel` (`hiwatt_clean`).
 */
export async function renderVirtualGuitar({
  events,
  seconds,
  bankName = 'electric-hd',
  engineMode = 'sampled', // 'sampled' | 'hybrid' | 'phys'
  ampEngine = 'nam_clean', // 'nam_clean' | 'whitebox_blues'
  pickupModel = 'active_emg',
  pickupResShiftHz = 950,
  hybridPickWeight = 0.85,
  pickPos = 0.118,
  humanizeMs = 0.6,
  polyScale = null,
  seed = 1968,
  drive = 0.76,
  warm = false,
  targetRms = 0.060,
  whiteboxOpts = {},
} = {}) {
  const totalFrames = Math.ceil(seconds * SR);
  const metalEvents = toMetalGuitarEvents(events);
  const mode = (engineMode === 'phys' || engineMode === 'hybrid') ? engineMode : 'sampled';
  const amp = ampEngine === 'whitebox_blues' ? 'whitebox_blues' : 'nam_clean';

  let rawDi;
  let usedPickWeight = 0;
  let usedPickup = 'electric-hd-sampled';

  if (mode === 'sampled') {
    const bank = getSharedGuitarBank();
    const Engine = bankName === 'lead-fretted' ? FrettedTake : GuitaristEngine;
    if (Engine === FrettedTake) usedPickup = 'lead-fretted';
    const gSampled = new Engine(bank, {
      sr: SR,
      seed,
      tuning: DEFAULT_8_STRING_TUNING,
      style: 'blues',
      role: 'progCleanL',
      humanizeMs,
    });
    rawDi = gSampled.renderEvents(metalEvents, totalFrames);
  } else {
    const bank = mode === 'hybrid' ? getSharedGuitarBank() : null;
    usedPickWeight = mode === 'hybrid' ? hybridPickWeight : 0;
    usedPickup = PICKUP_MODELS[pickupModel] ? pickupModel : 'active_emg';
    const gPhys = new PhysicalGuitar8({
      sr: SR,
      seed,
      tuning: DEFAULT_8_STRING_TUNING,
      scaleMm: 648, // classic 25.5" Fender scale for snappy blues/jazz bell chime
      style: 'blues',
      role: 'progCleanL',
      pickupModel: usedPickup,
      pickupResShiftHz,
      pickPos,
      humanizeMs,
      bank,
      hybridPickWeight: usedPickWeight,
    });
    rawDi = gPhys.renderEvents(metalEvents, totalFrames);
  }

  // Shape physical string DI to single-coil clean pickup balance before scaling headroom
  const shapedRaw = mode === 'sampled' ? rawDi : voicePhysCleanDI(rawDi);

  // Polyphonic chord headroom calibration before HPF & amp stage (~ -14..-11 dBFS target)
  const defaultScale = mode === 'sampled' ? 0.22 : 0.42;
  const effScale = polyScale ?? defaultScale;
  const scaled = new Float32Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    scaled[i] = shapedRaw[i] * effScale;
  }
  const di = eq(scaled, ['hp', 39, 0.66]);
  const diStats = measureLevel(di);

  let outL;
  let outR;
  if (amp === 'whitebox_blues') {
    const preset = buildBluesWhiteboxPreset(whiteboxOpts);
    const rig = new MetalRigChannel(SR, preset, { oversampleMode: '4x' });
    const rawL = new Float64Array(totalFrames);
    const rawR = new Float64Array(totalFrames);
    rig.processBlock(di, rawL, rawR);
    outL = rawL;
    outR = rawR;
  } else {
    const ampOut = await processCleanGuitarNam(di, { drive, warm });
    outL = new Float64Array(totalFrames);
    outR = new Float64Array(totalFrames);
    for (let i = 0; i < totalFrames; i++) {
      outL[i] = ampOut[i];
      outR[i] = ampOut[i];
    }
  }

  // Match stereo RMS to `targetRms` so downstream LUFS desk sits cleanly in the band pocket
  let outSumSq = 0;
  for (let i = 0; i < totalFrames; i++) {
    outSumSq += 0.5 * (outL[i] * outL[i] + outR[i] * outR[i]);
  }
  const outRms = Math.sqrt(outSumSq / Math.max(1, totalFrames));
  const normScale = outRms > 1e-5 ? Math.min(8.0, targetRms / outRms) : 1.0;

  const L = new Float64Array(totalFrames);
  const R = new Float64Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    L[i] = outL[i] * normScale;
    R[i] = outR[i] * normScale;
  }

  const stats = {
    engine: mode,
    ampEngine: amp,
    pickupModel: usedPickup,
    hybridPickWeight: usedPickWeight,
    totalNotes: metalEvents.length,
    diRms: +diStats.rms.toFixed(4),
    diPeakDbfs: diStats.peakDbfs,
    handContacts: 0,
    slides: metalEvents.filter(e => e.slideFrom).length,
    'lead-pm': usedPickup === 'lead-fretted' ? metalEvents.filter(e => e.art === 'tight_mute').length : 0,
  };

  return {
    L,
    R,
    dry: di,
    diPeakDbfs: diStats.peakDbfs,
    stats,
    events: metalEvents,
    bankName,
    engineMode: mode,
    ampEngine: amp,
  };
}
