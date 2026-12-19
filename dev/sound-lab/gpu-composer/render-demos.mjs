// Stage 7 Pre-Rendered Studio Audio Suite + Two-Tab Local RTX 4080 Co-Composer Workbench
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measureWav, decodeWav } from '../../tools/loudness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(root, 'dev/sound-lab/out/gpu-composer');
const audioDir = path.join(outDir, 'audio');
const midiDir = path.join(outDir, 'midi');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(audioDir, { recursive: true });
mkdirSync(midiDir, { recursive: true });

const VENV_PY = 'C:\\Users\\chris\\.cache\\interval-gpu\\venv\\Scripts\\python.exe';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DEMO_SPECS = [
  {
    id: '01-jazz-turnaround',
    title: '01 · Jazz Turnaround Accompaniment (Gm9 · C13 · Fmaj9 · D7)',
    mode: 'accompany',
    preset: 'jazz-p24',
    seed: 11,
    temperature: 0.95,
    topP: 0.96,
    maxEvents: 220,
    style: 'jazz',
    band: {
      drums: { on: true, vol: 0.80, kit: 'jazz' },
      bass:  { on: true, vol: 0.84, voice: 'upright' },
      keys:  { on: true, vol: 0.78, voice: 'piano', part: 'comp' },
      gtr:   { on: true, vol: 0.62, voice: 'clean', part: 'none' },
      synth: { on: true, vol: 0.68, voice: 'k_mallet', part: 'none' },
    },
    desc: 'Anticipatory Music Transformer receives Bar 0 style cues + upcoming D7/Gm9/C13 guide controls (`DELTA=5s` lookahead). Compare the Raw neural pass against Interval Harmonic Guard.',
  },
  {
    id: '02-neosoul-infill',
    title: '02 · Neo-Soul Section Infill (Ebmaj9 · Cm11 · Abmaj9#11 · G7alt)',
    mode: 'infill',
    preset: 'neosoul-mediant',
    seed: 22,
    temperature: 0.94,
    topP: 0.96,
    maxEvents: 220,
    style: 'neosoul',
    band: {
      drums: { on: true, vol: 0.80, kit: 'tight' },
      bass:  { on: true, vol: 0.84, voice: 'finger' },
      keys:  { on: true, vol: 0.78, voice: 'ep', part: 'comp' },
      gtr:   { on: true, vol: 0.64, voice: 'clean', part: 'none' },
      synth: { on: true, vol: 0.66, voice: 'k_fmep', part: 'none' },
    },
    desc: 'Bookends Bar 0 and Bars 6–7 while asking the RTX 4080 Transformer to infill the middle chromatic mediant turnaround coherently.',
  },
  {
    id: '03-metal-continue',
    title: '03 · Phrygian Dominant Metal Continuation (E5 · F5 · G5 · Dm · B7)',
    mode: 'continue',
    preset: 'metal-riff',
    seed: 33,
    temperature: 0.92,
    topP: 0.95,
    maxEvents: 240,
    style: 'metal',
    band: {
      drums: { on: true, vol: 0.84, kit: 'metal' },
      bass:  { on: true, vol: 0.84, voice: 'pick' },
      keys:  { on: true, vol: 0.48, voice: 'organ', part: 'comp' },
      gtr:   { on: true, vol: 0.76, voice: 'heavy', part: 'none' },
      synth: { on: true, vol: 0.52, voice: 'l_soft', part: 'none' },
    },
    desc: 'Primes Bar 0 double-kick riffing and lets the Transformer continue across Bars 1–7 through high-gain V30 guitar + pick bass + tight kit.',
  },
];

// 1. Run RTX 4080 neural generation batch
const tmpWork = mkdtempSync(path.join(tmpdir(), 'iv-gpu-render-'));
const specPath = path.join(tmpWork, 'specs.json');
const genPath = path.join(tmpWork, 'generated.json');
writeFileSync(specPath, JSON.stringify(DEMO_SPECS));

console.log('Running RTX 4080 symbolic generation for 3 Studio demo pairs...');
const pyRes = spawnSync(VENV_PY, [path.join(here, 'composer_engine.py'), '--spec', specPath, genPath], {
  cwd: here,
  stdio: 'inherit',
  env: { ...process.env, HF_HOME: 'C:\\Users\\chris\\.cache\\interval-gpu\\hf' },
});
if (pyRes.status !== 0) {
  rmSync(tmpWork, { recursive: true, force: true });
  throw new Error(`composer_engine.py failed with status ${pyRes.status}`);
}
const generatedList = JSON.parse(readFileSync(genPath, 'utf8'));

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.wait = new Map();
    this.ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && this.wait.has(d.id)) {
        const [ok, no] = this.wait.get(d.id);
        this.wait.delete(d.id);
        d.error ? no(Error(d.error.message)) : ok(d.result);
      }
    };
  }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, no) => this.wait.set(id, [ok, no]));
  }
  async eval(expr, timeout = 300000) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout });
    if (r.exceptionDetails) throw Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

function encodeWav(channels, rate, gain) {
  const n = channels[0].length, data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) {
    const v = Math.max(-1, Math.min(1, channels[c][i] * gain));
    data.writeInt16LE(Math.round(v * 32767), (i * 2 + c) * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

async function inPageRender(song, overridePlan) {
  const B = window.IntervalBand;
  for (let i = 0; i < 200 && !(B && B.ensureRigs); i++) await new Promise((r) => setTimeout(r, 100));
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;
  B.setPrefs({ style: song.style, room: 0.12, bleed: 0.03, arc: 'flat', moments: 'off' });
  for (const [k, p] of Object.entries(song.band)) {
    const patch = { on: !!p.on, vol: p.vol };
    if (k === 'drums') patch.kit = p.kit;
    else { patch.voice = p.voice; if (p.part != null) patch.part = p.part; }
    B.setPlayer(k, patch);
  }
  B.setRig(song.style === 'metal' ? 'high-gain-tight' : null);
  const built = B.buildSong(song, {});
  await B.ensureSounds(built.band, 60000, built.rigId, { offline: true });

  const origArrange = B.mods.arranger.arrange;
  let usedOverride = 0;
  B.mods.arranger.arrange = () => { usedOverride++; return overridePlan; };
  let raw;
  try {
    raw = await B.renderSong(song, {});
  } finally {
    B.mods.arranger.arrange = origArrange;
  }
  if (!usedOverride) throw Error('Custom arrangement override was not invoked');
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  return { bytes: window.__wav.length };
}

async function pullWav(page, n) {
  const parts = [];
  const step = 3 << 20;
  for (let i = 0; i < n; i += step) {
    const b64 = await page.eval(`(() => { const a = window.__wav.subarray(${i}, ${Math.min(n, i + step)}); let s = ''; for (let j = 0; j < a.length; j += 0x8000) s += String.fromCharCode.apply(null, a.subarray(j, j + 0x8000)); return btoa(s); })()`);
    parts.push(Buffer.from(b64, 'base64'));
  }
  return Buffer.concat(parts);
}

// 2. Render both Raw Neural and Interval-Guided Neural WAVs via Interval Studio
const server = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), '0'], { cwd: root, windowsHide: true });
const [msg] = await once(server.stdout, 'data');
const base = msg.toString().match(/http:\/\/(127\.0\.0\.1|localhost):\d+\//)[0];
const profile = mkdtempSync(path.join(tmpdir(), 'iv-gpu-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true });

let port = null;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}
if (!port) throw Error('Chrome did not start');

const renderedCards = [];
try {
  for (let idx = 0; idx < DEMO_SPECS.length; idx++) {
    const spec = DEMO_SPECS[idx];
    const gen = generatedList[idx];
    const song = {
      id: spec.id,
      title: spec.title,
      style: spec.style,
      tempo: gen.tempo,
      meter: `${gen.meter[0]}/${gen.meter[1]}`,
      key: {
        tonic: String(gen.chart.key.tonic).replace(/b/g, '♭').replace(/#/g, '♯'),
        mode: gen.chart.key.mode,
      },
      band: spec.band,
      sections: [{
        name: 'A',
        bars: gen.chart.bars.length,
        energy: 2,
        chords: gen.chart.bars.map(() => [{ root: 0, q: 'maj' }]),
      }],
      seed: spec.seed,
    };

    const variants = {};
    for (const kind of ['raw', 'guided']) {
      const plan = kind === 'raw' ? gen.rawIntervalPlan : gen.guidedIntervalPlan;
      const midiB64 = kind === 'raw' ? gen.rawMidiBase64 : gen.guidedMidiBase64;
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      const page = new CDP(target.webSocketDebuggerUrl);
      await page.open();
      try {
        await page.send('Page.enable');
        await page.send('Page.addScriptToEvaluateOnNewDocument', {
          source: "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}",
        });
        await page.send('Page.navigate', { url: base + 'index.html' });
        for (let i = 0; i < 300; i++) {
          await sleep(100);
          if (await page.eval('!!(window.IntervalBand && window.IntervalBand.renderSong)').catch(() => false)) break;
        }
        const res = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(song)}, ${JSON.stringify(plan)})`);
        const rawWav = await pullWav(page, res.bytes);
        const dec = decodeWav(rawWav);
        const meas = measureWav(rawWav);
        const finalGainDb = Math.min(-16.0 - meas.integratedLUFS, -1.15 - meas.truePeakDBTP);
        const normalized = encodeWav(dec.channels, dec.rate, 10 ** (finalGainDb / 20));
        const finalMeas = measureWav(normalized);

        const wavName = `${spec.id}-${kind}.wav`;
        const midName = `${spec.id}-${kind}.mid`;
        writeFileSync(path.join(audioDir, wavName), normalized);
        writeFileSync(path.join(midiDir, midName), Buffer.from(midiB64, 'base64'));
        variants[kind] = {
          wavFile: 'audio/' + wavName,
          midiFile: 'midi/' + midName,
          lufs: +finalMeas.integratedLUFS.toFixed(2),
          truePeakDBTP: +finalMeas.truePeakDBTP.toFixed(2),
        };
        console.log(`Rendered ${wavName}: ${finalMeas.integratedLUFS.toFixed(2)} LUFS, ${finalMeas.truePeakDBTP.toFixed(2)} dBTP`);
      } finally {
        page.close();
        await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
      }
    }

    renderedCards.push({
      id: spec.id,
      title: spec.title,
      mode: spec.mode,
      style: spec.style,
      tempo: gen.tempo,
      bars: gen.chart.bars,
      desc: spec.desc,
      genSec: gen.genSec,
      vramPeakMb: gen.vramPeakMb,
      rawMetrics: gen.rawMetrics,
      guidedMetrics: gen.guidedMetrics,
      guidedNotesSample: gen.guidedNotes.slice(0, 120),
      raw: variants.raw,
      guided: variants.guided,
    });
  }
} finally {
  chrome.kill();
  server.kill();
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
  try { rmSync(tmpWork, { recursive: true, force: true }); } catch {}
}

writeFileSync(path.join(outDir, 'metrics.json'), JSON.stringify(renderedCards, null, 2));

const presetsList = [
  { id: 'jazz-p24', title: 'Jazz Swing (Gm9 · C13 · Fmaj9 · D7)', style: 'jazz', tempo: 120, bars: ['Gm9', 'C13', 'Fmaj9', 'D7', 'Gm9', 'C13', 'Fmaj9', 'F6'], key: { tonic: 'F', mode: 'major' } },
  { id: 'neosoul-mediant', title: 'Neo-Soul Mediant (Ebmaj9 · Cm11 · Abmaj9#11 · G7alt)', style: 'neosoul', tempo: 88, bars: ['Ebmaj9', 'Cm11', 'Abmaj9#11', 'G7alt', 'Fm11', 'Bb13sus', 'Ebmaj9|Dbmaj9', 'Fm9|Bb7b9'], key: { tonic: 'Eb', mode: 'major' } },
  { id: 'funk-dorian', title: 'D Dorian Funk (Dm9 · G13)', style: 'funk', tempo: 104, bars: ['Dm9', 'G13', 'Dm9', 'G13', 'Bbmaj7', 'A7#9', 'Dm9', 'G13'], key: { tonic: 'D', mode: 'dorian' } },
  { id: 'metal-riff', title: 'Phrygian Dominant Metal (E5 · F5 · G5 · Dm · B7)', style: 'metal', tempo: 144, bars: ['E5', 'F5', 'E5|G5', 'Dm|B7', 'E5', 'Fmaj7', 'G5|F5', 'E5'], key: { tonic: 'E', mode: 'phrygianDominant' } },
];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interval · Stage 7 Local RTX 4080 Co-Composer</title>
<style>
  :root { --bg:#f5f2eb; --card:#fffdf8; --ink:#1c1a17; --muted:#686055; --line:#ddd6c9; --accent:#1b5748; --accent2:#9b4827; --soft:#efeae0; }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.48 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--ink); }
  .wrap { max-width:980px; margin:0 auto; padding:18px 14px 52px; }
  header h1 { font-size:22px; margin:0 0 4px; letter-spacing:-0.02em; }
  header p { margin:0 0 16px; color:var(--muted); font-size:13.5px; }
  .tabs { display:flex; gap:8px; margin-bottom:18px; border-bottom:1px solid var(--line); padding-bottom:10px; flex-wrap:wrap; }
  .tab { appearance:none; border:1px solid var(--line); background:var(--card); color:var(--ink); padding:8px 14px; border-radius:999px; font-weight:600; cursor:pointer; font-size:13.5px; }
  .tab.active { background:var(--accent); color:#fff; border-color:var(--accent); }
  .panel { display:none; }
  .panel.active { display:block; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px; margin-bottom:16px; }
  .card h2 { font-size:17px; margin:0 0 4px; }
  .meta { font-size:12.5px; color:var(--muted); margin-bottom:10px; }
  .ab-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:12px; margin:10px 0; }
  .ab-box { background:#f8f5ee; border:1px solid var(--line); border-radius:10px; padding:12px; }
  .ab-box h3 { margin:0 0 6px; font-size:14px; }
  audio { width:100%; height:38px; margin:6px 0; }
  .pills { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; font-size:11.5px; }
  .pill { background:var(--soft); border:1px solid var(--line); border-radius:999px; padding:2px 8px; }
  .pill.good { background:#deede7; border-color:#b2d4c7; color:#134739; font-weight:600; }
  .row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:10px; }
  input.inp, select.sel { padding:8px 10px; border-radius:8px; border:1px solid var(--line); background:#fff; color:var(--ink); font:inherit; font-size:13.5px; }
  input.chart-inp { width:100%; font-family:ui-monospace,Consolas,monospace; }
  button.btn { padding:8px 13px; border-radius:8px; border:1px solid var(--line); background:var(--card); color:var(--ink); font:inherit; font-size:13.5px; font-weight:600; cursor:pointer; }
  button.btn.primary { background:var(--accent); color:#fff; border-color:var(--accent); }
  .notice { background:var(--soft); border-radius:8px; padding:10px 12px; font-size:12.5px; color:var(--muted); margin-bottom:12px; }
  .notice.ok { background:#deede7; color:#134739; }
  svg.roll { width:100%; height:180px; background:#fbf9f4; border:1px solid var(--line); border-radius:8px; display:block; margin-top:8px; }
  a.dl { color:var(--accent); font-weight:600; font-size:12.5px; text-decoration:none; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>Interval · Stage 7 Local RTX 4080 Symbolic Co-Composer</h1>
    <p>Hybrid Neural-Symbolic architecture: <code>stanford-crfm/music-medium-800k</code> (RTX 4080 CUDA FP16) steered by Interval Harmonic & Playability Guard and rendered via Interval Studio DSP.</p>
  </header>

  <div class="tabs">
    <button class="tab active" data-tab="demos">Pre-Rendered RTX 4080 A/B Demos (3)</button>
    <button class="tab" data-tab="live">Live RTX 4080 Co-Composer</button>
  </div>

  <section id="panel-demos" class="panel active"></section>

  <section id="panel-live" class="panel">
    <div class="card">
      <h2>Live GPU Co-Composer</h2>
      <div id="gpu-status" class="notice">Checking local GPU server at <code>http://127.0.0.1:41737/health</code>...</div>
      <div class="row">
        <select id="live-preset" class="sel"></select>
        <select id="live-mode" class="sel">
          <option value="accompany">Mode: Accompany (DELTA=5s lookahead)</option>
          <option value="infill">Mode: Section Infill (middle bars)</option>
          <option value="continue">Mode: Continue Motif (Bar 0 cue)</option>
        </select>
        <label>Seed <input id="live-seed" class="inp" type="number" value="11" style="width:74px"></label>
        <label>Temp <input id="live-temp" class="inp" type="number" step="0.05" min="0.4" max="1.3" value="0.95" style="width:74px"></label>
        <label>Guard <input id="live-guard" class="inp" type="number" step="0.1" min="0" max="1" value="0.9" style="width:70px"></label>
      </div>
      <div style="margin-bottom:10px">
        <label style="display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px">Chord Chart (comma-separated bars, use <code>|</code> for multiple chords/bar up to 4)</label>
        <input id="live-bars" class="inp chart-inp" value="Gm9, C13, Fmaj9, D7, Gm9, C13, Fmaj9, F6">
      </div>
      <div class="row">
        <button id="btn-gen" class="btn primary">Generate on RTX 4080</button>
        <button id="btn-play" class="btn" disabled>Audition Preview</button>
        <button id="btn-stop" class="btn" disabled>Stop</button>
        <a id="btn-dl-mid" class="dl" href="#" download="stage7-take.mid" style="display:none">Download Guided MIDI</a>
      </div>
      <div id="live-metrics" class="pills"></div>
      <svg id="live-roll" class="roll" viewBox="0 0 800 180"></svg>
    </div>
  </section>
</div>

<script>
const DEMOS = ${JSON.stringify(renderedCards)};
const PRESETS = ${JSON.stringify(presetsList)};

function el(tag, props, children) {
  const n = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (k === 'textContent') n.textContent = v;
    else if (k === 'className') n.className = v;
    else n.setAttribute(k, v);
  }
  if (children) for (const c of children) if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return n;
}

document.querySelectorAll('.tab').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + b.dataset.tab));
  });
});

function renderPianoRoll(svg, notes, totalBeats) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const trackColor = { bass: '#8c4324', keys: '#1b5748', gtr: '#36588c', synth: '#7a3b7e', drums: '#7c7568' };
  const NS = 'http://www.w3.org/2000/svg';
  const maxB = Math.max(8, totalBeats || 32);
  for (let b = 0; b <= maxB; b += 4) {
    const x = (b / maxB) * 800;
    const ln = document.createElementNS(NS, 'line');
    ln.setAttribute('x1', x); ln.setAttribute('x2', x); ln.setAttribute('y1', 0); ln.setAttribute('y2', 180);
    ln.setAttribute('stroke', b % 8 === 0 ? '#cfc7b7' : '#e7e1d5');
    svg.appendChild(ln);
  }
  for (const n of notes || []) {
    const x = (n.start_beat / maxB) * 800;
    const w = Math.max(3, (n.dur_beats / maxB) * 800);
    const y = n.is_drum ? 168 : Math.max(6, Math.min(162, 165 - ((n.midi - 28) / 60) * 155));
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x.toFixed(1));
    r.setAttribute('y', y.toFixed(1));
    r.setAttribute('width', w.toFixed(1));
    r.setAttribute('height', n.is_drum ? '4' : '5');
    r.setAttribute('rx', '1.5');
    r.setAttribute('fill', trackColor[n.track] || '#333');
    svg.appendChild(r);
  }
}

const demosEl = document.getElementById('panel-demos');
for (const d of DEMOS) {
  const card = el('div', { className: 'card' });
  card.appendChild(el('h2', { textContent: d.title }));
  card.appendChild(el('div', { className: 'meta', textContent: d.tempo + ' bpm · mode: ' + d.mode + ' · ' + d.genSec + 's RTX 4080 · peak VRAM ' + d.vramPeakMb + ' MB' }));
  card.appendChild(el('p', { textContent: d.desc }));
  const grid = el('div', { className: 'ab-grid' });
  for (const [label, key, m] of [
    ['A · Raw Neural Output', 'raw', d.rawMetrics],
    ['B · Interval-Guided Neural', 'guided', d.guidedMetrics],
  ]) {
    const info = d[key];
    const box = el('div', { className: 'ab-box' });
    box.appendChild(el('h3', { textContent: label }));
    box.appendChild(el('audio', { controls: '', preload: 'metadata', src: info.wavFile }));
    box.appendChild(el('a', { className: 'dl', href: info.midiFile, download: '', textContent: 'Download MIDI (' + info.lufs + ' LUFS)' }));
    const pills = el('div', { className: 'pills' }, [
      el('span', { className: key === 'guided' ? 'pill good' : 'pill', textContent: 'Chord tones: ' + Math.round(m.chordToneRatio * 100) + '%' }),
      el('span', { className: 'pill', textContent: 'Guide tones: ' + Math.round(m.guideToneRatio * 100) + '%' }),
      el('span', { className: key === 'guided' ? 'pill good' : 'pill', textContent: 'Clash: ' + Math.round(m.clashRate * 100) + '%' }),
      el('span', { className: 'pill', textContent: 'Notes: ' + m.totalNotes }),
    ]);
    box.appendChild(pills);
    grid.appendChild(box);
  }
  card.appendChild(grid);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'roll');
  svg.setAttribute('viewBox', '0 0 800 180');
  renderPianoRoll(svg, d.guidedNotesSample, d.bars.length * 4);
  card.appendChild(svg);
  demosEl.appendChild(card);
}

// Tab 2: Live GPU Bench
const selPreset = document.getElementById('live-preset');
const inpBars = document.getElementById('live-bars');
for (const p of PRESETS) selPreset.appendChild(el('option', { value: p.id, textContent: p.title }));
selPreset.addEventListener('change', () => {
  const p = PRESETS.find((x) => x.id === selPreset.value);
  if (p) inpBars.value = p.bars.join(', ');
});

const gpuStatusEl = document.getElementById('gpu-status');
const baseApi = location.protocol.startsWith('http') && location.port === '41737' ? '' : 'http://127.0.0.1:41737';

async function checkGpuHealth() {
  try {
    const r = await fetch(baseApi + '/health');
    if (!r.ok) throw Error('HTTP ' + r.status);
    const h = await r.json();
    gpuStatusEl.className = 'notice ok';
    gpuStatusEl.textContent = 'Connected: ' + h.gpuName + ' (' + h.modelId + ' loaded, VRAM ' + h.vramAllocatedMb + ' / ' + h.vramTotalMb + ' MB).';
    return h;
  } catch {
    gpuStatusEl.className = 'notice';
    gpuStatusEl.innerHTML = 'Local GPU server offline. Start it from PowerShell: <code>C:\\Users\\chris\\.cache\\interval-gpu\\venv\\Scripts\\python.exe dev/sound-lab/gpu-composer/server.py</code> and open <code>http://127.0.0.1:41737/</code>.';
    return null;
  }
}
checkGpuHealth();

let lastResult = null;
let audioCtx = null;
let activeNodes = [];

function stopPreview() {
  for (const n of activeNodes) { try { n.stop(); } catch {} }
  activeNodes = [];
}

function playPreview(notes, tempo) {
  stopPreview();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audioCtx = audioCtx || new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime + 0.08;
  const spb = 60 / (tempo || 120);
  for (const n of notes || []) {
    const t = now + n.start_beat * spb;
    const dur = Math.max(0.06, Math.min(2.0, n.dur_beats * spb));
    if (n.is_drum) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = n.midi <= 36 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(n.midi <= 36 ? 95 : 220, t);
      o.frequency.exponentialRampToValueAtTime(n.midi <= 36 ? 42 : 90, t + 0.07);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      o.connect(g).connect(audioCtx.destination);
      o.start(t); o.stop(t + 0.1);
      activeNodes.push(o);
      continue;
    }
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = n.track === 'bass' ? 'triangle' : n.track === 'gtr' ? 'sawtooth' : 'sine';
    const freq = 440 * Math.pow(2, (n.midi - 69) / 12);
    o.frequency.setValueAtTime(freq, t);
    const amp = n.track === 'bass' ? 0.16 : 0.08;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.02);
    activeNodes.push(o);
  }
}

document.getElementById('btn-gen').addEventListener('click', async () => {
  const preset = PRESETS.find((x) => x.id === selPreset.value) || PRESETS[0];
  const bars = inpBars.value.split(',').map((s) => s.trim().split('|').map((c) => c.trim()).filter(Boolean)).filter((b) => b.length);
  const chart = { id: preset.id, style: preset.style, tempo: preset.tempo, meter: [4, 4], key: preset.key, bars: bars.length ? bars : [['C']] };
  const btn = document.getElementById('btn-gen');
  btn.disabled = true;
  btn.textContent = 'Generating on RTX 4080...';
  try {
    const resp = await fetch(baseApi + '/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chart,
        mode: document.getElementById('live-mode').value,
        seed: Number(document.getElementById('live-seed').value) || 11,
        temperature: Number(document.getElementById('live-temp').value) || 0.95,
        guardStrength: Number(document.getElementById('live-guard').value),
      }),
    });
    const data = await resp.json();
    if (!resp.ok || data.error) throw Error(data.error || ('HTTP ' + resp.status));
    lastResult = data;
    const mEl = document.getElementById('live-metrics');
    while (mEl.firstChild) mEl.removeChild(mEl.firstChild);
    for (const txt of [
      'Latency: ' + data.genSec + 's',
      'VRAM Peak: ' + data.vramPeakMb + ' MB',
      'Raw Chord: ' + Math.round(data.rawMetrics.chordToneRatio * 100) + '%',
      'Guided Chord: ' + Math.round(data.guidedMetrics.chordToneRatio * 100) + '%',
      'Clash: ' + Math.round(data.rawMetrics.clashRate * 100) + '% -> ' + Math.round(data.guidedMetrics.clashRate * 100) + '%',
    ]) mEl.appendChild(el('span', { className: 'pill good', textContent: txt }));
    renderPianoRoll(document.getElementById('live-roll'), data.guidedNotes, data.totalBeats);
    document.getElementById('btn-play').disabled = false;
    document.getElementById('btn-stop').disabled = false;
    const dl = document.getElementById('btn-dl-mid');
    dl.href = 'data:audio/midi;base64,' + data.guidedMidiBase64;
    dl.style.display = 'inline';
    window.__lastGpuResult = { genSec: data.genSec, guidedMetrics: data.guidedMetrics, rawMetrics: data.rawMetrics };
  } catch (e) {
    alert('GPU Server Error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Generate on RTX 4080';
  }
});

document.getElementById('btn-play').addEventListener('click', () => {
  if (lastResult) playPreview(lastResult.guidedNotes, lastResult.tempo);
});
document.getElementById('btn-stop').addEventListener('click', stopPreview);
</script>
</body>
</html>`;

writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`Built ${path.join(outDir, 'index.html')} cleanly.`);
