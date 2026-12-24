// Dry-Sound Blind A/B WAV Renderer & Self-Contained Listening Room Generator
// Uses Interval's exact offline Studio renderer with matched dry room (0.12) and matched LUFS.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { randomInt } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure, measureWav } from '../../tools/loudness.mjs';
import { ROUNDS, buildPlayerTake, toBaselineSong } from './rounds.mjs';
import { arrangeRoundVocab } from './benchmark.mjs';
import { writeMidi } from './midi-io.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(root, 'dev/sound-lab/out/vocab-engine');
const listenDir = path.join(outDir, 'listen');
const audioDir = path.join(listenDir, 'audio');
const midiDir = path.join(outDir, 'midi');
rmSync(listenDir, { recursive: true, force: true });
mkdirSync(audioDir, { recursive: true });
mkdirSync(midiDir, { recursive: true });

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

function appendReferenceSoloist(plan, playerEvents, tempo) {
  const spb = 60 / tempo;
  for (const p of playerEvents) {
    const t = p.globalBeat * spb;
    if (t >= plan.length - 0.08) continue;
    const dampT = Math.min(plan.length - 0.005, t + (p.dur || 0.36) * spb);
    plan.events.push({ inst: 'gtr', k: 'pluck', s: 4, n: p.midi, t, v: 0.72, mute: 0.05 });
    plan.events.push({ inst: 'gtr', k: 'damp', s: 4, t: dampT, fast: false, relMs: 75 });
  }
  plan.events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return plan;
}

// Injected inside Chrome page to render exact Interval WAV blob (matching dry sounds!)
async function inPageRender(song, overridePlan) {
  const B = window.IntervalBand;
  for (let i = 0; i < 200 && !(B && B.ensureRigs); i++) await new Promise((r) => setTimeout(r, 100));
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;
  B.setPrefs({ style: song.style, room: 0.12, bleed: 0.03, arc: 'flat', moments: 'off' });
  for (const [k, p] of Object.entries(song.band)) {
    const patch = { on: !!p.on, vol: p.vol };
    if (k === 'drums') patch.kit = p.kit;
    else { patch.voice = p.voice; if (p.part) patch.part = p.part; }
    B.setPlayer(k, patch);
  }
  B.setRig(song.style === 'metal' ? 'high-gain-tight' : null);
  const built = B.buildSong(song, {});
  await B.ensureSounds(built.band, 60000, built.rigId, { offline: true });

  const origArrange = B.mods.arranger.arrange;
  let capturedEvents = null;
  let usedOverride = 0;
  B.mods.arranger.arrange = (s, o) => {
    if (overridePlan) {
      usedOverride++;
      capturedEvents = overridePlan.events;
      return overridePlan;
    }
    const res = origArrange(s, o);
    capturedEvents = res.events;
    return res;
  };
  let raw;
  try {
    raw = await B.renderSong(song, {});
  } finally {
    B.mods.arranger.arrange = origArrange;
  }
  if (overridePlan && usedOverride === 0) throw Error('Custom arrangement override was not invoked');
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  return { bytes: window.__wav.length, events: capturedEvents || [] };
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

const server = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), '0'], { cwd: root, windowsHide: true });
const [msg] = await once(server.stdout, 'data');
const base = msg.toString().match(/http:\/\/(127\.0\.0\.1|localhost):\d+\//)[0];
const profile = mkdtempSync(path.join(tmpdir(), 'iv-vocab-blind-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true });

let port = null;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}
if (!port) throw Error('Chrome did not start');

const key = { made: new Date().toISOString(), rounds: {} };
const uiRounds = [];

try {
  for (const round of ROUNDS) {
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

      const song = toBaselineSong(round, 7);
      let candidates;
      if (round.swappedPair) {
        const busyTake = buildPlayerTake('busy');
        const sparseTake = buildPlayerTake('sparse');
        const planBusy = appendReferenceSoloist(arrangeRoundVocab(round, 7, busyTake), busyTake, round.tempo);
        const planSparse = appendReferenceSoloist(arrangeRoundVocab(round, 7, sparseTake), sparseTake, round.tempo);
        const resBusy = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(song)}, ${JSON.stringify(planBusy)})`);
        const wavBusy = await pullWav(page, resBusy.bytes);
        const resSparse = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(song)}, ${JSON.stringify(planSparse)})`);
        const wavSparse = await pullWav(page, resSparse.bytes);
        writeFileSync(path.join(midiDir, `${round.id}-busy.mid`), writeMidi(resBusy.events, round.tempo, round.meter, round.title + ' (Busy Solo)'));
        writeFileSync(path.join(midiDir, `${round.id}-sparse.mid`), writeMidi(resSparse.events, round.tempo, round.meter, round.title + ' (Sparse Solo)'));
        candidates = [
          { tag: 'vocab-busy-soloist', wav: wavBusy },
          { tag: 'vocab-sparse-soloist', wav: wavSparse },
        ];
      } else {
        const planVocab = arrangeRoundVocab(round, 7);
        const resBase = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(song)}, null)`);
        const wavBase = await pullWav(page, resBase.bytes);
        const resVocab = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(song)}, ${JSON.stringify(planVocab)})`);
        const wavVocab = await pullWav(page, resVocab.bytes);
        writeFileSync(path.join(midiDir, `${round.id}-baseline.mid`), writeMidi(resBase.events, round.tempo, round.meter, round.title + ' (Baseline)'));
        writeFileSync(path.join(midiDir, `${round.id}-vocab.mid`), writeMidi(resVocab.events, round.tempo, round.meter, round.title + ' (VocabEngine v2)'));
        candidates = [
          { tag: 'baseline', wav: wavBase },
          { tag: 'vocab-engine-v2', wav: wavVocab },
        ];
      }

      // Loudness-match both tracks to identical LUFS (turn louder one down cleanly, zero limiter)
      const dec = candidates.map((c) => decodeWav(c.wav));
      const meas = dec.map((d) => measure(d.channels, d.rate));
      const targetLUFS = Math.min(...meas.map((m) => m.integratedLUFS));
      const flip = randomInt(2);
      const order = flip ? [candidates[1], candidates[0]] : [candidates[0], candidates[1]];
      const orderDec = flip ? [dec[1], dec[0]] : [dec[0], dec[1]];
      const orderMeas = flip ? [meas[1], meas[0]] : [meas[0], meas[1]];

      const labels = {};
      const audioFiles = {};
      ['A', 'B'].forEach((L, idx) => {
        const gainDb = targetLUFS - orderMeas[idx].integratedLUFS;
        const matched = encodeWav(orderDec[idx].channels, orderDec[idx].rate, 10 ** (gainDb / 20));
        const after = measureWav(matched);
        const fname = `${round.id}-${L}.wav`;
        writeFileSync(path.join(audioDir, fname), matched);
        audioFiles[L] = 'audio/' + fname;
        labels[L] = {
          system: order[idx].tag,
          lufs: +after.integratedLUFS.toFixed(2),
          truePeakDBTP: +after.truePeakDBTP.toFixed(2),
          seconds: +(orderDec[idx].channels[0].length / orderDec[idx].rate).toFixed(1),
        };
      });

      key.rounds[round.id] = labels;
      uiRounds.push({
        id: round.id,
        title: round.title,
        genre: round.genre,
        note: round.note,
        swappedPair: !!round.swappedPair,
        files: audioFiles,
        seconds: labels.A.seconds,
      });
      console.log(`ok   ${round.id.padEnd(18)} | matched ${targetLUFS.toFixed(1)} LUFS | A:${labels.A.truePeakDBTP} dBTP | B:${labels.B.truePeakDBTP} dBTP`);
    } finally {
      page.close();
    }
  }
} finally {
  chrome.kill();
  server.kill();
  await sleep(400);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}

writeFileSync(path.join(outDir, 'key.json'), JSON.stringify(key, null, 2));

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · Dry-Sound Blind A/B Listening Room</title>
<style>
  :root { --bg:#f5f2eb; --card:#fffdf8; --ink:#211f1b; --muted:#68635a; --line:#ded8cb; --acc:#174d94; --win:#1e6f4e; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; background:var(--bg); color:var(--ink); padding:28px 18px 64px; }
  main { max-width:860px; margin:0 auto; display:grid; gap:20px; }
  header h1 { margin:0 0 6px; font-size:28px; letter-spacing:-0.01em; }
  header p { margin:0; color:var(--muted); font-family:system-ui, sans-serif; font-size:14px; line-height:1.5; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:18px 20px; display:grid; gap:12px; }
  .meta { display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-family:system-ui,sans-serif; font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:0.06em; }
  h2 { margin:0; font-size:20px; }
  .note { margin:0; font-family:system-ui,sans-serif; font-size:13.5px; color:var(--muted); line-height:1.45; }
  .controls { display:flex; flex-wrap:wrap; align-items:center; gap:10px; font-family:system-ui,sans-serif; }
  button { cursor:pointer; font:inherit; font-size:13px; font-weight:600; padding:8px 14px; border-radius:8px; border:1px solid var(--line); background:#fff; color:var(--ink); }
  button.is-on { background:var(--acc); color:#fff; border-color:var(--acc); }
  .vote { display:flex; gap:8px; align-items:center; margin-left:auto; }
  .vote button.picked { background:var(--win); color:#fff; border-color:var(--win); }
  input[type=range] { flex:1 1 200px; accent-color:var(--acc); }
  .time { font-family:ui-monospace,monospace; font-size:12px; color:var(--muted); min-width:84px; text-align:right; }
  .reveal { padding:14px 18px; background:#ebe5d8; border-radius:10px; font-family:system-ui,sans-serif; font-size:13px; display:none; }
  .reveal.open { display:block; }
  .ans { font-family:ui-monospace,monospace; font-size:12px; background:#f2eee4; padding:8px 10px; border-radius:6px; display:none; }
  .ans.open { display:block; }
</style>
</head>
<body>
<main>
  <header>
    <h1>Interval · VocabEngine v2 vs Baseline (Dry-Sound Blind A/B)</h1>
    <p>Every pair uses identical dry Interval instruments (room = 0.12) and exact equal integrated LUFS. Switch freely between <b>A</b> and <b>B</b> at the same bar position, mark your preference on each round, then reveal the answer key at the bottom. Companion multi-track MIDI files are in <code>dev/sound-lab/out/vocab-engine/midi/</code>.</p>
  </header>
  <div id="rounds"></div>
  <section class="card">
    <div class="controls">
      <button id="reveal-btn" type="button">Reveal Blind Answer Key</button>
      <span id="summary" style="font-size:13px;color:var(--muted)">Pick A or B on rounds above, then reveal.</span>
    </div>
    <div id="reveal-box" class="reveal"></div>
  </section>
</main>
<script>
const ROUNDS = ${JSON.stringify(uiRounds)};
const SECRET_KEY = ${JSON.stringify(key.rounds)};
let ctx = null, activeRound = null;
const votes = {};

async function loadBuf(url) {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') await ctx.resume();
  const res = await fetch(url);
  return ctx.decodeAudioData(await res.arrayBuffer());
}

const host = document.getElementById('rounds');
for (const r of ROUNDS) {
  const card = document.createElement('section');
  card.className = 'card';
  card.innerHTML = \`
    <div class="meta"><span>\${r.genre}</span><span>\${r.seconds}s · LUFS-matched</span></div>
    <h2>\${r.title}</h2>
    <p class="note">\${r.note}</p>
    <div class="controls">
      <button data-ab="A">Play A</button>
      <button data-ab="B">Play B</button>
      <button data-stop>Stop</button>
      <input type="range" min="0" max="\${r.seconds}" step="0.1" value="0">
      <span class="time">0.0 / \${r.seconds}s</span>
      <div class="vote">
        <button data-vote="A">Prefer A</button>
        <button data-vote="B">Prefer B</button>
      </div>
    </div>
    <div class="ans" id="ans-\${r.id}"></div>
  \`;
  host.appendChild(card);

  const btnA = card.querySelector('[data-ab="A"]'), btnB = card.querySelector('[data-ab="B"]');
  const stopBtn = card.querySelector('[data-stop]'), slider = card.querySelector('input[type=range]');
  const timeEl = card.querySelector('.time');
  let bufs = null, curChoice = null, src = null, gain = null, startAt = 0, offset = 0, raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    if (src) { try { src.stop(); } catch {} src.disconnect(); src = null; }
    btnA.classList.remove('is-on'); btnB.classList.remove('is-on');
  };
  const start = async (choice, atSec = offset) => {
    if (activeRound && activeRound !== stop) activeRound();
    activeRound = stop;
    stop();
    curChoice = choice;
    (choice === 'A' ? btnA : btnB).classList.add('is-on');
    bufs ||= { A: await loadBuf(r.files.A), B: await loadBuf(r.files.B) };
    const buf = bufs[choice];
    offset = Math.max(0, Math.min(buf.duration - 0.05, atSec));
    gain = ctx.createGain(); gain.gain.value = 0.95; gain.connect(ctx.destination);
    src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain);
    startAt = ctx.currentTime - offset;
    src.start(0, offset);
    const tick = () => {
      offset = (ctx.currentTime - startAt) % buf.duration;
      slider.value = offset.toFixed(1);
      timeEl.textContent = offset.toFixed(1) + ' / ' + buf.duration.toFixed(1) + 's';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  btnA.onclick = () => start('A');
  btnB.onclick = () => start('B');
  stopBtn.onclick = () => { stop(); offset = 0; slider.value = 0; timeEl.textContent = '0.0 / ' + r.seconds + 's'; };
  slider.oninput = () => { offset = Number(slider.value); timeEl.textContent = offset.toFixed(1) + ' / ' + r.seconds + 's'; if (src && curChoice) start(curChoice, offset); };
  for (const vb of card.querySelectorAll('[data-vote]')) {
    vb.onclick = () => {
      votes[r.id] = vb.dataset.vote;
      card.querySelectorAll('[data-vote]').forEach(x => x.classList.toggle('picked', x === vb));
    };
  }
}

document.getElementById('reveal-btn').onclick = () => {
  const box = document.getElementById('reveal-box');
  box.classList.add('open');
  let vWins = 0, total = 0;
  const rows = ROUNDS.map(r => {
    const k = SECRET_KEY[r.id], pick = votes[r.id];
    const pickedSys = pick ? k[pick].system : '—';
    if (pick && !r.swappedPair) { total++; if (pickedSys === 'vocab-engine-v2') vWins++; }
    const ans = document.getElementById('ans-' + r.id);
    ans.textContent = \`A = \${k.A.system} (\${k.A.lufs} LUFS)   |   B = \${k.B.system} (\${k.B.lufs} LUFS)\`;
    ans.classList.add('open');
    return \`<li><b>\${r.title}:</b> A = <code>\${k.A.system}</code>, B = <code>\${k.B.system}</code> · Your pick: <b>\${pick || 'none'} (\${pickedSys})</b></li>\`;
  });
  box.innerHTML = '<b>Results:</b>' + (total ? \` VocabEngine v2 chosen \${vWins} / \${total} rounds.\` : '') + '<ul>' + rows.join('') + '</ul>';
};
</script>
</body>
</html>`;

writeFileSync(path.join(listenDir, 'index.html'), html);
console.log(`\nBlind listening room ready: ${path.join(listenDir, 'index.html')}`);
console.log(`MIDI exports ready in:      ${midiDir}`);
