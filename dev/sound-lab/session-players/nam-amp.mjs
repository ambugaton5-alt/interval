/**
 * Interval · Shared Neural Amp Modeler (NAM WASM) Runner & Studio Tone Shaper
 * Modeled on `dev/sound-lab/source-study/capture.mjs` + `dev/sound-lab/connected/studio.mjs`,
 * verifying `rig/PROVENANCE.json` SHA-256 checksums before loading WASM/models.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SR } from './bank-loader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const RIG_DIR = path.join(REPO_ROOT, 'rig');

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function loadVerifiedRigFile(file) {
  const buf = fs.readFileSync(path.join(RIG_DIR, file));
  const prov = JSON.parse(fs.readFileSync(path.join(RIG_DIR, 'PROVENANCE.json'), 'utf8'));
  const entry = (prov.assets || []).find((a) => (a.servedAs ?? a.file) === file);
  if (entry && entry.sha256) {
    assert.equal(sha256(buf), entry.sha256, `SHA-256 mismatch on rig/${file}`);
  }
  return buf;
}

function mkBq(type, freq, sr, q = 0.7071, gainDb = 0) {
  const f = Math.max(12, Math.min(sr * 0.46, freq));
  const w0 = (2 * Math.PI * f) / sr;
  const c = Math.cos(w0), s = Math.sin(w0);
  const A = Math.pow(10, gainDb / 40);
  const al = s / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else if (type === 'low') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) - (A - 1) * c + sq);
    b1 = 2 * A * ((A - 1) - (A + 1) * c);
    b2 = A * ((A + 1) - (A - 1) * c - sq);
    a0 = (A + 1) + (A - 1) * c + sq;
    a1 = -2 * ((A - 1) + (A + 1) * c);
    a2 = (A + 1) + (A - 1) * c - sq;
  } else if (type === 'hs') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) + (A - 1) * c + sq);
    b1 = -2 * A * ((A - 1) + (A + 1) * c);
    b2 = A * ((A + 1) + (A - 1) * c - sq);
    a0 = (A + 1) - (A - 1) * c + sq;
    a1 = 2 * ((A - 1) - (A + 1) * c);
    a2 = (A + 1) - (A - 1) * c - sq;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, z1: 0, z2: 0 };
}

function runEq(src, bands) {
  const out = Float64Array.from(src);
  for (const [type, hz, q, db = 0] of bands) {
    const b = mkBq(type, hz, SR, q, db);
    for (let i = 0; i < out.length; i++) {
      const x = out[i];
      const y = b.b0 * x + b.z1;
      b.z1 = b.b1 * x - b.a1 * y + b.z2;
      b.z2 = b.b2 * x - b.a2 * y;
      out[i] = y;
    }
  }
  return out;
}

let _namClassPromise = null;
let _wasmBytes = null;
const _modelJsonCache = new Map();

async function getNamProcessorClass() {
  if (!_namClassPromise) {
    _namClassPromise = (async () => {
      _wasmBytes = loadVerifiedRigFile('nam-engine.wasm');
      loadVerifiedRigFile('nam-worklet.js');
      let NamClass = null;
      globalThis.sampleRate = SR;
      globalThis.AudioWorkletProcessor = class {
        constructor() { this.port = { postMessage: (v) => { this.reply = v; } }; }
      };
      globalThis.registerProcessor = (name, p) => {
        if (name === 'nam-processor') NamClass = p;
      };
      await import(pathToFileURL(path.join(RIG_DIR, 'nam-worklet.js')).href);
      assert.ok(NamClass, 'Failed to register nam-processor');
      return NamClass;
    })();
  }
  return _namClassPromise;
}

function getModelJson(model = 'clean') {
  const key = model === 'distorted' ? 'riffsmith-distorted.json' : 'riffsmith-clean.json';
  if (!_modelJsonCache.has(key)) {
    const txt = loadVerifiedRigFile(key).toString('utf8');
    _modelJsonCache.set(key, txt);
  }
  return _modelJsonCache.get(key);
}

/**
 * Run a mono DI signal through Interval's real NAM WASM amp+cab capture at 48 kHz.
 */
export async function runNamAmp(monoInput, { model = 'clean', drive = 0.86, slimSize = 0.49 } = {}) {
  const NamClass = await getNamProcessorClass();
  const unit = new NamClass();
  const send = async (msg) => {
    unit.reply = null;
    await unit.handleRequest(msg);
    assert.ok(unit.reply?.ok, unit.reply?.error ?? msg.type);
    return unit.reply.modelInfo;
  };
  await send({ type: 'init', wasmBytes: _wasmBytes });
  try {
    const json = getModelJson(model);
    const info = await send({ type: 'load-model', json, slimSize });
    assert.equal(info.expectedSampleRate, SR, `NAM expected ${info.expectedSampleRate} != ${SR}`);

    const n = monoInput.length;
    const y = new Float64Array(n);
    const feed = new Float32Array(128);
    const result = new Float32Array(128);
    const input = [[feed]];
    const output = [[result]];

    // 16384-sample silent warmup settles conv/recurrent history cleanly
    for (let i = -16384; i < n; i += 128) {
      for (let j = 0; j < 128; j++) {
        const idx = i + j;
        feed[j] = idx >= 0 && idx < n ? monoInput[idx] * drive : 0;
      }
      unit.process(input, output);
      if (i >= 0) {
        const lim = Math.min(128, n - i);
        for (let j = 0; j < lim; j++) y[i + j] = result[j];
      }
    }
    for (let i = 0; i < n; i++) {
      if (!Number.isFinite(y[i])) y[i] = 0;
    }
    return y;
  } finally {
    try { await send({ type: 'destroy' }); } catch {}
  }
}

/**
 * Full studio clean blues/jazz guitar chain modeled on `connected/studio.mjs` `clean()`
 * for crisp Fender Deluxe Reverb chime and string sparkle (no muffled blanket).
 */
export async function processCleanGuitarNam(monoDI, { drive = 0.76, warm = false } = {}) {
  const pre = runEq(monoDI, [
    ['hp', 65, 0.72],
    ['low', 198, 0.72, 0.8],
    ['peak', 840, 0.88, -2.0],
    ['peak', 2280, 0.72, 2.4],
    ['lp', 7400, 0.72],
  ]);
  const ampOut = await runNamAmp(pre, { model: 'clean', drive, slimSize: 0.49 });
  return runEq(ampOut, [
    ['hp', 95, 0.72],
    ['peak', 322, 0.88, -2.0],
    ['high', 2650, 0.72, warm ? -1.4 : -0.4],
  ]);
}

/**
 * Controlled crunch / rock guitar chain using `riffsmith-distorted.json` at modest gain.
 */
export async function processCrunchGuitarNam(monoDI, { drive = 0.56 } = {}) {
  const pre = runEq(monoDI, [
    ['hp', 85, 0.74],
    ['low', 280, 0.72, -3.5],
    ['peak', 1100, 0.80, 2.0],
    ['lp', 6800, 0.72],
  ]);
  const ampOut = await runNamAmp(pre, { model: 'distorted', drive, slimSize: 0.49 });
  return runEq(ampOut, [
    ['hp', 95, 0.76],
    ['peak', 340, 0.90, -2.8],
    ['peak', 1900, 1.10, -1.2],
    ['lp', 5600, 0.72],
  ]);
}

/**
 * Clean studio EQ for acoustic steel-string & nylon-string guitars (no amp).
 */
export function processAcousticGuitar(monoDI, { nylon = false } = {}) {
  return runEq(monoDI, nylon ? [
    ['hp', 72, 0.72],
    ['peak', 240, 0.90, -2.0],
    ['peak', 1650, 0.85, 1.2],
    ['lp', 8200, 0.72],
  ] : [
    ['hp', 82, 0.72],
    ['peak', 210, 0.90, -2.4],
    ['peak', 3400, 0.85, 1.5],
    ['lp', 9800, 0.72],
  ]);
}
