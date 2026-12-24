// Stage 8 Loudness-Matched Blind A/B Audio Listening Pack (Classic vs Vocab v2)
// Uses Interval's exact offline Studio renderer with matched dry room (0.12) and matched LUFS.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { randomInt } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure, measureWav } from '../../tools/loudness.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(root, 'dev/sound-lab/out/stage8-ab');
const listenDir = path.join(outDir, 'listen');
const audioDir = path.join(listenDir, 'audio');
rmSync(listenDir, { recursive: true, force: true });
mkdirSync(audioDir, { recursive: true });

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROUNDS = [
  {
    id: '01-bossa-clave',
    title: '01 · Bossa Nova Clave',
    genre: 'Bossa Nova · 4/4 · 132 BPM · F major (Gm7 – C7 – Fmaj7 – Dm7)',
    note: 'Listen for cross-stick clave, surdo root–5th bass, and light Brazilian syncopated chordal comping vs heavy snare backbeats.',
    style: 'bossa',
    meter: '4/4',
    tempo: 132,
    key: { tonic: 'F', mode: 'major' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 3, chords: [[{ root: 2, q: 'm7' }], [{ root: 7, q: '7' }], [{ root: 0, q: 'maj7' }], [{ root: 9, q: 'm7' }]] }],
    enableGuitar: true,
  },
  {
    id: '02-blues-shuffle',
    title: '02 · Chicago Blues Shuffle',
    genre: 'Blues Shuffle · 4/4 · 104 BPM · A (A7 – D7 – A7 – E7)',
    note: 'Listen for deep triplet shuffle swing on ride/hats, laid-back backbeat, walking/boogie bass, and chordal comping.',
    style: 'blues',
    meter: '4/4',
    tempo: 104,
    key: { tonic: 'A', mode: 'major' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 4, chords: [[{ root: 0, q: '7' }], [{ root: 5, q: '7' }], [{ root: 0, q: '7' }], [{ root: 7, q: '7' }]] }],
    enableGuitar: true,
  },
  {
    id: '03-reggae-onedrop',
    title: '03 · Reggae One-Drop',
    genre: 'Reggae · 4/4 · 84 BPM · A minor (Am – Dm – E7 – Am)',
    note: 'Listen for the beat-3 One-Drop kick+rimshot (open beat 1), offbeat skank guitar/keys on "&", and dub bass spacing.',
    style: 'reggae',
    meter: '4/4',
    tempo: 84,
    key: { tonic: 'A', mode: 'minor' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 3, chords: [[{ root: 0, q: 'm' }], [{ root: 5, q: 'm' }], [{ root: 7, q: '7' }], [{ root: 0, q: 'm' }]] }],
    enableGuitar: true,
  },
  {
    id: '04-rock-drive',
    title: '04 · Straight-8th Rock Drive',
    genre: 'Rock · 4/4 · 122 BPM · G major (G – D – Em – C)',
    note: 'Listen for straight-8th kick/bass lock, solid snare backbeats, open rhythm guitar strums, and voice-led keys.',
    style: 'rock',
    meter: '4/4',
    tempo: 122,
    key: { tonic: 'G', mode: 'major' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 4, chords: [[{ root: 0, q: 'maj' }], [{ root: 7, q: 'maj' }], [{ root: 9, q: 'm' }], [{ root: 5, q: 'maj' }]] }],
    enableGuitar: true,
  },
  {
    id: '05-odd-5-4',
    title: '05 · Odd-Meter 5/4 Jazz',
    genre: 'Jazz · 5/4 · 144 BPM · E Dorian (Em7 – Bm7 – Em7 – Bm7)',
    note: 'Listen across beat 5 of every bar: continuous ride/walking-bass pulse and asymmetrical comping with zero tail dropouts.',
    style: 'jazz',
    meter: '5/4',
    tempo: 144,
    key: { tonic: 'E', mode: 'dorian' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 3, chords: [[{ root: 0, q: 'm7' }], [{ root: 7, q: 'm7' }], [{ root: 0, q: 'm7' }], [{ root: 7, q: 'm7' }]] }],
    enableGuitar: false,
  },
  {
    id: '06-compound-12-8',
    title: '06 · Compound 12/8 Slow Blues',
    genre: 'Blues · 12/8 · 66 BPM · C (C7 – F7 – C7 – G7)',
    note: 'Listen for 12/8 dotted-quarter triplet subdivisions on ride/hats, patient bass weight, and wide blues chord voicings.',
    style: 'blues',
    meter: '12/8',
    tempo: 66,
    key: { tonic: 'C', mode: 'major' },
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 3, chords: [[{ root: 0, q: '7' }], [{ root: 5, q: '7' }], [{ root: 0, q: '7' }], [{ root: 7, q: '7' }]] }],
    enableGuitar: true,
  },
  {
    id: '07-energy-build',
    title: '07 · Dynamic Section Energy (1 → 5)',
    genre: 'Rock · 4/4 · 118 BPM · D major · Sparse Intro (1) → Peak Chorus (5)',
    note: 'Listen to the transition from bars 1–2 (Sparse: cross-stick, quarter hats, space) into bars 3–4 (Peak: crash, ride lift, full drive).',
    style: 'rock',
    meter: '4/4',
    tempo: 118,
    key: { tonic: 'D', mode: 'major' },
    sections: [
      { id: 'v', name: 'Verse', bars: 2, energy: 1, chords: [[{ root: 0, q: 'maj' }], [{ root: 7, q: 'maj' }]] },
      { id: 'c', name: 'Chorus', bars: 2, energy: 5, chords: [[{ root: 9, q: 'm7' }], [{ root: 5, q: 'maj' }]] },
    ],
    enableGuitar: true,
  },
];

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

async function inPageRender(spec, engineMode) {
  const B = window.IntervalBand;
  for (let i = 0; i < 200 && !(B && B.ensureRigs); i++) await new Promise((r) => setTimeout(r, 100));
  if (engineMode === 'v2' && !window.IntervalBandV2) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'band-v2.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;

  const band = B.defaultBand(spec.style);
  if (spec.enableGuitar && band.gtr) {
    band.gtr.on = true;
    band.gtr.vol = band.gtr.vol || 0.72;
  } else if (!spec.enableGuitar && band.gtr) {
    band.gtr.on = false;
  }
  if (band.synth) band.synth.on = false;

  const song = {
    id: spec.id,
    title: spec.title,
    key: spec.key,
    style: spec.style,
    meter: spec.meter,
    tempo: spec.tempo,
    seed: 19,
    room: 0.12,
    bleed: 0.03,
    band,
    sections: spec.sections,
  };

  B.setPrefs({ style: song.style, room: 0.12, bleed: 0.03, arc: 'flat', moments: 'off', engine: engineMode });
  for (const [k, p] of Object.entries(song.band)) {
    const patch = { on: !!p.on, vol: p.vol };
    if (k === 'drums') patch.kit = p.kit;
    else { patch.voice = p.voice; if (p.part) patch.part = p.part; }
    B.setPlayer(k, patch);
  }
  B.setRig(null);
  const built = B.buildSong(song, {});
  await B.ensureSounds(built.band, 60000, built.rigId, { offline: true });

  const origArrange = B.mods.arranger.arrange;
  let capturedStats = null;
  B.mods.arranger.arrange = (s, o) => {
    const res = origArrange(s, { ...(o || {}), engine: engineMode });
    capturedStats = {
      engine: res.engine || 'classic',
      v2Style: res.brain?.v2?.style || null,
      attacks: res.events.filter((e) => e.k === 'on' || e.k === 'pluck' || e.k === 'hit').length,
      drumHits: res.events.filter((e) => e.inst === 'drums' && e.k === 'hit').length,
    };
    return res;
  };
  let raw;
  try {
    raw = await B.renderSong(song, {});
  } finally {
    B.mods.arranger.arrange = origArrange;
  }
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  return { bytes: window.__wav.length, stats: capturedStats };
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
const profile = mkdtempSync(path.join(tmpdir(), 'iv-stage8-ab-'));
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

      const resClassic = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(round)}, 'classic')`);
      const wavClassic = await pullWav(page, resClassic.bytes);
      const resV2 = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(round)}, 'v2')`);
      const wavV2 = await pullWav(page, resV2.bytes);

      const candidates = [
        { tag: 'classic', wav: wavClassic, stats: resClassic.stats },
        { tag: 'vocab-v2', wav: wavV2, stats: resV2.stats },
      ];

      const dec = candidates.map((c) => decodeWav(c.wav));
      const meas = dec.map((d) => measure(d.channels, d.rate));
      const targetLUFS = Math.min(-15.5, ...meas.map((m) => m.integratedLUFS));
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
          stats: order[idx].stats,
        };
      });

      key.rounds[round.id] = labels;
      uiRounds.push({
        id: round.id,
        title: round.title,
        genre: round.genre,
        note: round.note,
        files: audioFiles,
        seconds: labels.A.seconds,
      });
      console.log(`ok   ${round.id.padEnd(18)} | A:${labels.A.lufs} LUFS (${labels.A.truePeakDBTP} dBTP) | B:${labels.B.lufs} LUFS (${labels.B.truePeakDBTP} dBTP)`);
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
<title>Interval · Stage 8 Blind A/B Listening Room</title>
<style>
  :root{--paper:#F7F4EC;--surf:#FFFFFF;--ink:#1C1B18;--ink2:#5A564D;--line:#E2DDD0;--accent:#C8402A;--b:#2358A6}
  @media(prefers-color-scheme:dark){:root{--paper:#141311;--surf:#1D1B18;--ink:#F2EFE8;--ink2:#B2ACA0;--line:#322F28;--accent:#F06D58;--b:#69A1F8}}
  *{box-sizing:border-box}
  body{margin:0;padding:24px 16px 64px;font-family:system-ui,-apple-system,sans-serif;background:var(--paper);color:var(--ink);line-height:1.5}
  main{max-width:760px;margin:0 auto;display:grid;gap:20px}
  header h1{margin:0 0 6px;font-size:1.5rem}
  header p{margin:0;color:var(--ink2);font-size:.95rem}
  .card{background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:18px;display:grid;gap:12px}
  .card h2{margin:0;font-size:1.1rem}
  .meta{color:var(--ink2);font-size:.86rem;margin:0}
  .note{margin:0;font-size:.92rem}
  .pair{display:grid;gap:10px}
  @media(min-width:620px){.pair{grid-template-columns:1fr 1fr}}
  .take{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;gap:6px}
  .take strong{font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--ink2)}
  audio{width:100%}
  .picks{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  button{font:inherit;font-size:.88rem;padding:7px 13px;border-radius:8px;border:1px solid var(--line);background:var(--surf);color:var(--ink);cursor:pointer}
  button.is-on{background:var(--b);color:#fff;border-color:var(--b)}
  .rev{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-top:6px;border-top:1px solid var(--line)}
  .ans{font-size:.86rem;color:var(--ink2);display:none}
  .ans.show{display:block}
</style>
</head>
<body>
<main>
  <header>
    <h1>Stage 8 · Blind A/B Listening Room</h1>
    <p>Each round pairs <strong>Classic</strong> against <strong>Vocab v2</strong> using identical Interval dry instruments (room 0.12) and matched integrated loudness (LUFS). Order is randomized per round.</p>
  </header>
  <div id="rounds"></div>
</main>
<script>
const ROUNDS = ${JSON.stringify(uiRounds)};
const KEY = ${JSON.stringify(key.rounds)};
const host = document.getElementById('rounds');
for (const r of ROUNDS) {
  const sec = document.createElement('section');
  sec.className = 'card';
  sec.innerHTML = '<h2>' + r.title + '</h2>'
    + '<p class="meta">' + r.genre + ' · ' + r.seconds + 's</p>'
    + '<p class="note">' + r.note + '</p>'
    + '<div class="pair">'
    +   '<div class="take"><strong>Take A</strong><audio controls preload="none" src="' + r.files.A + '"></audio></div>'
    +   '<div class="take"><strong>Take B</strong><audio controls preload="none" src="' + r.files.B + '"></audio></div>'
    + '</div>'
    + '<div class="picks"><span>Prefer:</span>'
    +   '<button type="button" data-pick="A">Take A</button>'
    +   '<button type="button" data-pick="B">Take B</button>'
    +   '<button type="button" data-pick="Tie">Tie</button>'
    +   '<button type="button" class="rev-btn">Reveal mapping</button>'
    + '</div>'
    + '<div class="ans"></div>';
  const picks = sec.querySelectorAll('[data-pick]');
  picks.forEach(b => b.addEventListener('click', () => {
    picks.forEach(x => x.classList.toggle('is-on', x === b));
  }));
  const ans = sec.querySelector('.ans');
  sec.querySelector('.rev-btn').addEventListener('click', () => {
    const k = KEY[r.id];
    ans.textContent = 'Take A = ' + k.A.system + ' (' + k.A.lufs + ' LUFS, ' + k.A.stats.attacks + ' events) · Take B = ' + k.B.system + ' (' + k.B.lufs + ' LUFS, ' + k.B.stats.attacks + ' events)';
    ans.classList.toggle('show');
  });
  host.appendChild(sec);
}
</script>
</body>
</html>`;

writeFileSync(path.join(listenDir, 'index.html'), html);
console.log('STAGE8_AB_COMPLETE ->', listenDir);
