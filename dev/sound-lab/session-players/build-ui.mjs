/**
 * Interval · Generates the interactive 4-Piece Vetted Band Mixer + Asset Vetting Audition Bench
 * in `dev/sound-lab/out/session-players/index.html` from `metrics.json` and `vetting-report.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../out/session-players');

export function buildListeningRoom() {
  const metrics = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'metrics.json'), 'utf8'));
  const vetPath = path.join(OUT_DIR, 'vetting-report.json');
  const vetting = fs.existsSync(vetPath) ? JSON.parse(fs.readFileSync(vetPath, 'utf8')) : { kits: [], instruments: [], auxiliary: [], recommendedLineup: {} };
  const dataJson = JSON.stringify(metrics);
  const vetJson = JSON.stringify(vetting);
  const ver = encodeURIComponent(metrics.generatedAt || String(Date.now()));

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · Session Players v12 · Studio Console Cohesion &amp; Analog Tape Mastering + Blues Piano + GuitaristEngine</title>
<style>
  :root {
    --paper: #F6F3EB; --surf: #FFFFFF; --ink: #1C1A18; --muted: #5C574E;
    --line: #DFDAD0; --acc: #1B4E8C; --warm: #B84222; --ok: #1E6B4B; --warn: #9B6410;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper: #141311; --surf: #1D1B18; --ink: #EFEBE2; --muted: #A39D92;
      --line: #332F28; --acc: #6BA3EB; --warm: #EC7657; --ok: #4BB888; --warn: #E2A948;
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 72px; font-family: system-ui, -apple-system, sans-serif; background: var(--paper); color: var(--ink); line-height: 1.5; }
  main { max-width: 960px; margin: 0 auto; display: grid; gap: 20px; }
  header h1 { margin: 0 0 6px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(1.4rem, 2.5vw, 1.9rem); }
  header p { margin: 0; color: var(--muted); font-size: 0.94rem; }
  .card { background: var(--surf); border: 1px solid var(--line); border-radius: 14px; padding: 18px 20px; display: grid; gap: 14px; }
  .card h2 { margin: 0; font-size: 1.12rem; }
  .meta { color: var(--muted); font-size: 0.84rem; margin: 0; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  button {
    font: inherit; font-size: 0.84rem; font-weight: 600; padding: 7px 12px; border-radius: 8px;
    border: 1px solid var(--line); background: var(--surf); color: var(--ink); cursor: pointer;
  }
  button.primary { background: var(--acc); color: #fff; border-color: var(--acc); }
  button.muted { background: var(--warm); color: #fff; border-color: var(--warm); }
  button.soloed { background: var(--ok); color: #fff; border-color: var(--ok); }
  button.tab-active { background: var(--ink); color: var(--surf); border-color: var(--ink); }
  .chart-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 6px; }
  .bar-cell {
    border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; font-size: 0.8rem;
    background: var(--paper); display: grid; gap: 2px; cursor: pointer;
  }
  .bar-cell.active { border-color: var(--acc); box-shadow: 0 0 0 2px color-mix(in srgb, var(--acc) 30%, transparent); background: var(--surf); }
  .bar-cell small { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
  .bar-cell strong { font-size: 0.88rem; }
  .stems { display: grid; gap: 8px; }
  .stem { display: grid; grid-template-columns: 156px 40px 40px 1fr 48px; gap: 8px; align-items: center; }
  @media (max-width: 600px) { .stem { grid-template-columns: 112px 34px 34px 1fr 38px; font-size: 0.86rem; } }
  input[type=range] { width: 100%; accent-color: var(--acc); }
  .mono { font-family: ui-monospace, monospace; font-size: 0.8rem; color: var(--muted); }
  audio { width: 100%; }
  .ab-grid { display: grid; gap: 12px; }
  @media (min-width: 640px) { .ab-grid { grid-template-columns: 1fr 1fr; } }
  .take { border: 1px solid var(--line); border-radius: 10px; padding: 12px; display: grid; gap: 8px; }
  .vet-grid { display: grid; gap: 10px; }
  @media (min-width: 660px) { .vet-grid { grid-template-columns: 1fr 1fr; } }
  .vet-item { border: 1px solid var(--line); border-radius: 10px; padding: 12px; background: var(--paper); display: grid; gap: 8px; }
  .vet-head { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
  .badge { font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; letter-spacing: 0.04em; }
  .tier-A { background: color-mix(in srgb, var(--ok) 18%, transparent); color: var(--ok); border: 1px solid var(--ok); }
  .tier-B { background: color-mix(in srgb, var(--warn) 18%, transparent); color: var(--warn); border: 1px solid var(--warn); }
  .tier-C { background: color-mix(in srgb, var(--warm) 18%, transparent); color: var(--warm); border: 1px solid var(--warm); }
  .stats { display: flex; flex-wrap: wrap; gap: 6px 12px; font-family: ui-monospace, monospace; font-size: 0.76rem; color: var(--muted); }
  textarea, select {
    width: 100%; font: inherit; font-size: 0.9rem; padding: 8px 10px; border-radius: 8px;
    border: 1px solid var(--line); background: var(--paper); color: var(--ink);
  }
  .fb-grid { display: grid; gap: 10px; }
  @media (min-width: 640px) { .fb-grid { grid-template-columns: 1fr 1fr; } }
  label { display: grid; gap: 4px; font-size: 0.84rem; color: var(--muted); }
  .status { font-size: 0.86rem; color: var(--ok); min-height: 1.2em; }
</style>
</head>
<body>
<main>
  <header>
    <h1>Session Players v12 · Studio Console Cohesion &amp; Analog Tape Mastering + Blues Piano + GuitaristEngine</h1>
    <p>Complementary Channel EQ &amp; Opto Comp · Shared Wooden Live-Room Early Reflections · Sidechain-HPF Bus Glue · 2x-Oversampled 15 IPS Master Tape · Moonlight Grand + Disjoint-RR <code>GuitaristEngine</code> · Dixon True-Stereo Room.</p>
  </header>

  <section class="card" id="sec-track1">
    <div>
      <h2>1 · Blues Shuffle in A (4-Piece Vetted Band)</h2>
      <p class="meta" id="t1-meta"></p>
    </div>
    <div class="row">
      <button id="mix-play" class="primary" type="button">Play Stems (Synced)</button>
      <button id="mix-stop" type="button">Stop</button>
      <button data-preset="full" type="button">Full 4-Piece Band</button>
      <button data-preset="rhythm" type="button">Drums + Bass</button>
      <button data-preset="drums" type="button">Drums Only</button>
      <button data-preset="bass" type="button">Bass Only</button>
      <button data-preset="comp" type="button">Guitar + Keys</button>
      <span class="mono" id="mix-time">0.0 / --s</span>
    </div>
    <input id="mix-scrub" type="range" min="0" max="60" step="0.1" value="0">
    <div class="stems" id="stems-host"></div>
    <div class="chart-strip" id="t1-chart"></div>
    <details>
      <summary style="cursor:pointer;font-size:0.86rem;color:var(--muted)">Direct Master WAV Fallback (works over file://)</summary>
      <div style="padding-top:10px"><audio controls preload="none" src="audio/01-chicago-shuffle-A.wav?v=${ver}"></audio></div>
    </details>
  </section>

  <section class="card" id="sec-gtr-ab">
    <div>
      <h2>2 · Virtual Guitar Engine A/B/C Comparison (−16.0 LUFS Loudness-Matched)</h2>
      <p class="meta">Same 6-bar A Blues Shuffle comping part rendered through all three engines from <code>dev/sound-lab/metal-overhaul/</code>. Flagship mix uses <strong>C (Disjoint-RR GuitaristEngine + NAM Clean)</strong> for real single-coil Fender sparkle and string resonance.</p>
    </div>
    <div class="vet-grid" id="gtr-ab-host"></div>
  </section>

  <section class="card" id="sec-keys-ab">
    <div>
      <h2>3 · Keyboard Engine A/B/C Comparison (−16.0 LUFS Loudness-Matched)</h2>
      <p class="meta">Same 6-bar A Blues Shuffle comping part (open 3-note voicings, tight two-hand touch, stepwise blues answers). Flagship mix uses <strong>A (Moonlight Salamander Grand 6.3)</strong> with <code>hammers()</code> felt-contact shading.</p>
    </div>
    <div class="vet-grid" id="keys-ab-host"></div>
  </section>

  <section class="card" id="sec-bench">
    <div>
      <h2>4 · Interval Asset Vetting Bench (22 Core Assets + Aux)</h2>
      <p class="meta">Every kit &amp; melodic bank decoded at 48 kHz (markShift = 0), checked for dead/clip zones, tested for autocorrelation f0 pitch accuracy, and loudness-matched to −16.0 LUFS.</p>
    </div>
    <div class="row" id="vet-tabs">
      <button type="button" data-cat="drums" class="tab-active">Drum Kits (9)</button>
      <button type="button" data-cat="bass">Basses (3)</button>
      <button type="button" data-cat="keys">Keys (4)</button>
      <button type="button" data-cat="guitar">Guitars (6)</button>
      <button type="button" data-cat="aux">Auxiliary Inventory</button>
    </div>
    <div class="vet-grid" id="vet-host"></div>
  </section>

  <section class="card">
    <div>
      <h2>5 · Custom-Chord Band Adaptability (E Jazz-Blues @ 114 BPM)</h2>
      <p class="meta" id="t2-meta"></p>
    </div>
    <div class="chart-strip" id="t2-chart"></div>
    <audio controls preload="none" src="audio/02-texas-shuffle-E-custom.wav?v=${ver}"></audio>
  </section>

  <section class="card">
    <div>
      <h2>6 · Before vs After (−16.0 LUFS Loudness-Matched)</h2>
      <p class="meta">Compare Stage 8 Vocab v2 against the vetted 4-piece Session Players Blues Shuffle in A.</p>
    </div>
    <div class="ab-grid">
      <div class="take">
        <strong>Before · Stage 8 Vocab v2</strong>
        <audio controls preload="none" src="audio/03-before-vocab-v2.wav?v=${ver}"></audio>
      </div>
      <div class="take">
        <strong>After · Vetted 4-Piece Session Players</strong>
        <audio controls preload="none" src="audio/03-after-session-players-12bar.wav?v=${ver}"></audio>
      </div>
    </div>
  </section>

  <section class="card">
    <h2>7 · Listening Notes &amp; Asset Approvals</h2>
    <div class="fb-grid">
      <label>Overall Verdict
        <select id="fb-verdict">
          <option value="">Choose verdict...</option>
          <option value="playable-inspiring">Band &amp; assets feel great — ready to expand genres</option>
          <option value="close-needs-tweaks">Close — specific tweaks needed</option>
          <option value="still-not-there">Not there yet</option>
        </select>
      </label>
      <label>Band Mix &amp; Musicality (1–5)
        <input id="fb-score" type="range" min="1" max="5" step="1" value="4">
      </label>
      <label>Drums &amp; Bass<textarea id="fb-drums" rows="2" placeholder="Punch kit, bass tone, pocket lock..."></textarea></label>
      <label>Guitar (NAM) &amp; Rhodes Keys<textarea id="fb-bass" rows="2" placeholder="Balance, breakup, Rhodes tremolo, space..."></textarea></label>
    </div>
    <label>Asset Bench Notes
      <textarea id="fb-notes" rows="2" placeholder="Any kits/instruments to promote, drop, or pair in the next genre..."></textarea>
    </label>
    <div class="row">
      <button id="fb-submit" class="primary" type="button">Submit Feedback to Disk</button>
      <button id="fb-dl" type="button">Download JSON</button>
      <button id="fb-copy" type="button">Copy Summary</button>
      <span class="status" id="fb-status"></span>
    </div>
  </section>

  <p class="meta">${metrics.attribution}</p>
</main>
<script>
const METRICS = ${dataJson};
const VET = ${vetJson};
const t1 = METRICS.tracks.chicagoShuffleA;
const t2 = METRICS.tracks.texasShuffleECustom;
document.getElementById('t1-meta').textContent = t1.tempo + ' BPM · Lineup: ' + (t1.lineup ? [t1.lineup.drums, t1.lineup.bass, t1.lineup.guitar, t1.lineup.keys].join(' / ') : t1.kitName) + ' · ' + t1.lufs + ' LUFS · Peak ' + t1.truePeakDBTP + ' dBTP · Mono ' + (t1.monoChangeLU >= 0 ? '+' : '') + t1.monoChangeLU + ' LU · Pocket ' + t1.pocket.meanMs + ' ms' + (t1.mixMetrics ? ' · Crest ' + t1.mixMetrics.masterCrestDb + ' dB · Bus Glue ' + t1.mixMetrics.busGlueAvgGrDb + '/' + t1.mixMetrics.busGlueMaxGrDb + ' dB GR · Corr ' + t1.mixMetrics.masterCorr : '') + (t1.guitarKeysCollisions != null ? ' · Gtr/Keys Collisions: ' + t1.guitarKeysCollisions : '');
document.getElementById('t2-meta').textContent = t2.tempo + ' BPM · ' + t2.bars + ' bars · ' + t2.lufs + ' LUFS · Peak ' + t2.truePeakDBTP + ' dBTP · Includes B7b9, A#dim7, F#m7, C#7';

function renderChart(elId, bars, onPick) {
  const host = document.getElementById(elId);
  const cells = [];
  for (const b of bars) {
    const d = document.createElement('div');
    d.className = 'bar-cell';
    d.innerHTML = '<small>' + b.bar + ' · ' + b.section.split(' ')[0] + '</small><strong>' + b.chords + '</strong>';
    if (onPick) d.onclick = () => onPick(b.tStart);
    host.appendChild(d);
    cells.push({ ...b, el: d });
  }
  return cells;
}
const t1Cells = renderChart('t1-chart', t1.chartBars, (sec) => seekMixer(sec));
renderChart('t2-chart', t2.chartBars, null);

const VER = '?v=${ver}';
const STEMS = [
  { id: 'drums', label: 'Drums (Punch)', url: 'audio/01-stem-drums.wav' + VER },
  { id: 'bass', label: 'Finger Bass', url: 'audio/01-stem-bass.wav' + VER },
  { id: 'guitar', label: 'Virtual Guitar (GuitaristEngine)', url: 'audio/01-stem-guitar.wav' + VER },
  { id: 'keys', label: 'Blues Piano (Moonlight Grand)', url: 'audio/01-stem-keys.wav' + VER },
];
const state = {};
const stemsHost = document.getElementById('stems-host');
for (const s of STEMS) {
  state[s.id] = { muted: false, solo: false, vol: 1.0, buf: null, src: null, gain: null };
  const row = document.createElement('div');
  row.className = 'stem';
  row.innerHTML = '<strong>' + s.label + '</strong>'
    + '<button type="button" data-m="' + s.id + '">M</button>'
    + '<button type="button" data-s="' + s.id + '">S</button>'
    + '<input type="range" min="0" max="1.2" step="0.02" value="1" data-v="' + s.id + '">'
    + '<span class="mono" data-pct="' + s.id + '">100%</span>';
  stemsHost.appendChild(row);
}

let actx = null, playing = false, offset = 0, startedAt = 0, dur = t1.durationSec, raf = 0;
const scrub = document.getElementById('mix-scrub');
const timeEl = document.getElementById('mix-time');
scrub.max = dur.toFixed(1);
timeEl.textContent = '0.0 / ' + dur.toFixed(1) + 's';

function applyStemGains() {
  const anySolo = STEMS.some((s) => state[s.id].solo);
  for (const s of STEMS) {
    const st = state[s.id];
    const audible = !st.muted && (!anySolo || st.solo);
    if (st.gain && actx) st.gain.gain.setTargetAtTime(audible ? st.vol : 0, actx.currentTime, 0.015);
    stemsHost.querySelector('[data-m="' + s.id + '"]').classList.toggle('muted', st.muted);
    stemsHost.querySelector('[data-s="' + s.id + '"]').classList.toggle('soloed', st.solo);
  }
}

stemsHost.addEventListener('click', (e) => {
  const m = e.target.getAttribute('data-m');
  const s = e.target.getAttribute('data-s');
  if (m) { state[m].muted = !state[m].muted; applyStemGains(); }
  if (s) { state[s].solo = !state[s].solo; applyStemGains(); }
});
stemsHost.addEventListener('input', (e) => {
  const v = e.target.getAttribute('data-v');
  if (v) {
    state[v].vol = Number(e.target.value);
    stemsHost.querySelector('[data-pct="' + v + '"]').textContent = Math.round(state[v].vol * 100) + '%';
    applyStemGains();
  }
});
document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.onclick = () => {
    const p = btn.getAttribute('data-preset');
    for (const s of STEMS) { state[s.id].muted = false; state[s.id].solo = false; }
    if (p === 'rhythm') { state.guitar.muted = true; state.keys.muted = true; }
    if (p === 'drums') { state.bass.muted = true; state.guitar.muted = true; state.keys.muted = true; }
    if (p === 'bass') { state.drums.muted = true; state.guitar.muted = true; state.keys.muted = true; }
    if (p === 'comp') { state.drums.muted = true; state.bass.muted = true; }
    applyStemGains();
  };
});

async function ensureBuffers() {
  actx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') await actx.resume();
  await Promise.all(STEMS.map(async (s) => {
    if (!state[s.id].buf) {
      const resp = await fetch(s.url);
      if (!resp.ok) throw new Error('Load failed: ' + s.url);
      state[s.id].buf = await actx.decodeAudioData(await resp.arrayBuffer());
    }
  }));
  dur = state.drums.buf.duration;
  scrub.max = dur.toFixed(1);
}

function stopSources() {
  cancelAnimationFrame(raf);
  playing = false;
  for (const s of STEMS) {
    if (state[s.id].src) { try { state[s.id].src.stop(); } catch {} state[s.id].src.disconnect(); state[s.id].src = null; }
  }
  document.getElementById('mix-play').textContent = 'Play Stems (Synced)';
}

async function startMixer(at = offset) {
  await ensureBuffers();
  stopSources();
  offset = Math.max(0, Math.min(dur - 0.1, at));
  const t0 = actx.currentTime + 0.04;
  startedAt = t0 - offset;
  for (const s of STEMS) {
    const st = state[s.id];
    st.gain = actx.createGain();
    st.src = actx.createBufferSource();
    st.src.buffer = st.buf;
    st.src.connect(st.gain);
    st.gain.connect(actx.destination);
    st.src.start(t0, offset);
  }
  playing = true;
  applyStemGains();
  document.getElementById('mix-play').textContent = 'Pause';
  const tick = () => {
    if (!playing) return;
    const pos = actx.currentTime - startedAt;
    if (pos >= dur) { stopSources(); offset = 0; scrub.value = 0; return; }
    offset = pos;
    scrub.value = pos.toFixed(1);
    timeEl.textContent = pos.toFixed(1) + ' / ' + dur.toFixed(1) + 's';
    for (const c of t1Cells) c.el.classList.toggle('active', pos >= c.tStart && pos < c.tEnd);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function seekMixer(sec) {
  offset = sec;
  scrub.value = sec.toFixed(1);
  if (playing) startMixer(sec);
}
document.getElementById('mix-play').onclick = () => { if (playing) stopSources(); else startMixer(offset); };
document.getElementById('mix-stop').onclick = () => { stopSources(); offset = 0; scrub.value = 0; timeEl.textContent = '0.0 / ' + dur.toFixed(1) + 's'; };
scrub.oninput = () => seekMixer(Number(scrub.value));

// Virtual Guitar 3-Way A/B/C Comparison
const gtrAbHost = document.getElementById('gtr-ab-host');
if (gtrAbHost && Array.isArray(METRICS.guitarComparison)) {
  for (const g of METRICS.guitarComparison) {
    const card = document.createElement('div');
    card.className = 'vet-item';
    card.innerHTML = '<div class="vet-head"><strong>' + g.label + '</strong><span class="badge ' + (g.winner ? 'tier-A' : 'tier-B') + '">' + (g.winner ? 'Flagship' : 'Compare') + '</span></div>'
      + '<p class="meta">' + g.subtitle + '</p>'
      + '<div class="stats"><span>' + g.engine + ' / ' + g.ampEngine + '</span><span>DI ' + g.diPeakDbfs + ' dBFS</span><span>' + g.lufs + ' LUFS</span><span>TP ' + g.truePeakDBTP + ' dBTP</span></div>'
      + '<audio controls preload="none" src="' + g.url + VER + '"></audio>';
    gtrAbHost.appendChild(card);
  }
}

// Keyboard 3-Way A/B/C Comparison
const keysAbHost = document.getElementById('keys-ab-host');
if (keysAbHost && Array.isArray(METRICS.keysComparison)) {
  for (const k of METRICS.keysComparison) {
    const card = document.createElement('div');
    card.className = 'vet-item';
    card.innerHTML = '<div class="vet-head"><strong>' + k.label + '</strong><span class="badge ' + (k.winner ? 'tier-A' : 'tier-B') + '">' + (k.winner ? 'Flagship' : 'Compare') + '</span></div>'
      + '<p class="meta">' + k.subtitle + '</p>'
      + '<div class="stats"><span>' + k.bankName + '</span><span>' + k.lufs + ' LUFS</span><span>TP ' + k.truePeakDBTP + ' dBTP</span></div>'
      + '<audio controls preload="none" src="' + k.url + VER + '"></audio>';
    keysAbHost.appendChild(card);
  }
}

// Interactive Asset Vetting Bench
const vetHost = document.getElementById('vet-host');
function renderVetCategory(cat) {
  vetHost.innerHTML = '';
  let items = [];
  if (cat === 'drums') items = VET.kits || [];
  else if (cat === 'aux') {
    for (const a of (VET.auxiliary || [])) {
      const card = document.createElement('div');
      card.className = 'vet-item';
      card.innerHTML = '<div class="vet-head"><strong>' + a.id + '</strong><span class="badge tier-B">' + a.kind + '</span></div>'
        + '<p class="meta">' + a.note + '</p>';
      vetHost.appendChild(card);
    }
    return;
  } else {
    items = (VET.instruments || []).filter((i) => i.category === cat);
  }
  for (const it of items) {
    const card = document.createElement('div');
    card.className = 'vet-item';
    const statLine = cat === 'drums'
      ? '<span>' + it.channels + 'ch ' + (it.srcSr / 1000).toFixed(1) + 'kHz</span><span>' + it.zoneCount + ' zones</span><span>crest ' + it.crestDb + ' dB</span><span>hat ' + it.hatVsSnareDb + ' dB</span><span>mono ' + it.monoChangeLU + ' LU</span>'
      : '<span>' + it.channels + 'ch ' + (it.srcSr / 1000).toFixed(1) + 'kHz</span><span>' + it.zoneCount + ' zones</span><span>' + it.vLayers + ' vL</span><span>pitch ±' + (it.meanAbsCents ?? 'n/a') + 'c (max ' + (it.maxAbsCents ?? 'n/a') + 'c)</span><span>mono ' + it.monoChangeLU + ' LU</span>';
    card.innerHTML = '<div class="vet-head"><strong>' + it.id + '</strong><span class="badge tier-' + it.tier + '">Tier ' + it.tier + '</span></div>'
      + '<div class="stats">' + statLine + '</div>'
      + (it.notes ? '<p class="meta">' + it.notes + '</p>' : '')
      + '<div class="stats"><span>' + it.license + '</span></div>'
      + '<audio controls preload="none" src="' + it.auditionUrl + VER + '"></audio>';
    vetHost.appendChild(card);
  }
}
document.querySelectorAll('#vet-tabs button').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('#vet-tabs button').forEach((b) => b.classList.remove('tab-active'));
    btn.classList.add('tab-active');
    renderVetCategory(btn.getAttribute('data-cat'));
  };
});
renderVetCategory('drums');

function collectFeedback() {
  return {
    track: t1.id,
    mode: METRICS.mode,
    kitName: t1.kitName,
    lineup: t1.lineup,
    verdict: document.getElementById('fb-verdict').value,
    mixScore: Number(document.getElementById('fb-score').value),
    drums: document.getElementById('fb-drums').value.trim(),
    guitarAndKeys: document.getElementById('fb-bass').value.trim(),
    notes: document.getElementById('fb-notes').value.trim(),
  };
}
const statusEl = document.getElementById('fb-status');
document.getElementById('fb-submit').onclick = async () => {
  const payload = collectFeedback();
  try {
    const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    statusEl.textContent = 'Saved to disk (' + j.path + ')';
  } catch {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    a.download = 'session-players-feedback.json';
    a.click();
    statusEl.textContent = 'Server offline — downloaded session-players-feedback.json';
  }
};
document.getElementById('fb-dl').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(collectFeedback(), null, 2)], { type: 'application/json' }));
  a.download = 'session-players-feedback.json';
  a.click();
};
document.getElementById('fb-copy').onclick = async () => {
  const txt = JSON.stringify(collectFeedback(), null, 2);
  await navigator.clipboard?.writeText(txt);
  statusEl.textContent = 'Copied feedback JSON to clipboard.';
};
</script>
</body>
</html>`;

  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html);
  console.log('[build-ui] Wrote', path.join(OUT_DIR, 'index.html'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildListeningRoom();
}
