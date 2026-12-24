// Cold vs warm first-play audio & AudioWorklet profiler across Cab IR rigs.
// Isolated inside dev/performance/neon-start/ using fresh disposable Chrome profiles.
// Usage: node dev/performance/neon-start/ir_first_play.cjs
'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT_PATH = path.join(__dirname, 'ir_report.json');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
const PLAY_SECONDS = 4.2;

const RIGS = [
  { id: 'british_crunch', label: 'British Crunch (IR off)', expectedIr: 'none' },
  { id: 'modern_djent_v30_ir', label: 'Modern Djent V30 SM57 IR', expectedIr: 'mesa_os_v30_57' },
  { id: 'british_greenback_ir', label: 'British Greenback 421 IR', expectedIr: 'marshall_gb_421' },
  { id: 'prog_70s_clean_strat', label: '70s Prog Clean Strat IR', expectedIr: 'room_studio_air' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wasm': 'application/wasm',
};

const sha = (rel) => {
  const p = path.join(ROOT, rel);
  return fs.existsSync(p) ? createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12) : null;
};
const round = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);

function quantileStats(ms) {
  if (!ms.length) return { count: 0, min: null, median: null, p95: null, worst: null };
  const s = ms.slice().sort((a, b) => a - b);
  const q = (p) => round(s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))]);
  return { count: s.length, min: round(s[0]), median: q(0.5), p95: q(0.95), worst: round(s[s.length - 1]) };
}

function startServer() {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(fs.readFileSync(p));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const INIT_SCRIPT = () => {
  localStorage.setItem('interval.tour.v1', 'done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'dark' }));
  localStorage.setItem('interval.quality.visual', 'standard');
  localStorage.setItem('interval.quality.audio', 'standard');
  localStorage.removeItem('interval.amp');

  // Guard against Opal 7-MRT compositor stall noted in measure.cjs
  const origGP = WebGL2RenderingContext.prototype.getParameter;
  WebGL2RenderingContext.prototype.getParameter = function (p) {
    if (p === this.MAX_DRAW_BUFFERS || p === this.MAX_COLOR_ATTACHMENTS) return 4;
    return origGP.call(this, p);
  };

  window.__irProf = { workletMsgs: [], ctxOps: [], errors: [], data: null, finished: false };

  const origPost = MessagePort.prototype.postMessage;
  MessagePort.prototype.postMessage = function (...args) {
    const msg = args[0];
    const d = window.__irProf.data;
    if (d && d.click != null && !window.__irProf.finished && msg?.type && ['init', 'load-model', 'rig'].includes(msg.type)) {
      const entry = { type: msg.type, requestId: msg.requestId ?? null, sentMs: Math.round((performance.now() - d.click) * 100) / 100 };
      d.workletMsgs.push(entry);
      if (msg.requestId != null) {
        const onReply = (e) => {
          if (e.data?.requestId !== msg.requestId) return;
          entry.replyMs = Math.round((performance.now() - d.click) * 100) / 100;
          this.removeEventListener('message', onReply, true);
        };
        this.addEventListener('message', onReply, true);
      }
    }
    return origPost.apply(this, args);
  };
};

async function openSession(port, rigId) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), `iv-ir-${rigId}-`));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${prof}`,
    '--force-device-scale-factor=1',
    `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-ipc-flooding-protection',
    '--disable-hang-monitor',
    '--no-first-run',
    '--no-default-browser-check',
    '--mute-audio',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((res, rej) => {
    let s = '';
    proc.stderr.on('data', (d) => {
      s += d;
      const m = s.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) res(m[1]);
    });
    proc.on('exit', (c) => rej(new Error('chrome exit ' + c)));
  });
  const targets = await (await fetch(wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*/, '/json/list'))).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(`${m.error.code}: ${m.error.message}`));
      else res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || 'exception');
    } else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') {
      const txt = m.params.entry.text || '';
      if (!/favicon\.ico|fonts\.g|manifest\.json/i.test(txt)) errors.push(txt);
    }
  });

  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evalPage = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  };
  const waitFor = async (fnExpr, timeout = 30000, pollMs = 80) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      if (await evalPage(`Boolean(${fnExpr})`)) return;
      await new Promise((r) => setTimeout(r, pollMs));
    }
    throw new Error('Timeout waiting for: ' + fnExpr.slice(0, 120));
  };

  const clickPlayBtn = async () => {
    const box = await evalPage(`(() => {
      const z = window.IntervalScale?.z?.() || 1;
      const el = [...document.querySelectorAll('[data-k="jam-play"]')].find(e => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      });
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: (b.left + b.width / 2) * z, y: (b.top + b.height / 2) * z };
    })()`);
    assert(box && box.x > 0 && box.y > 0, 'visible jam-play button not found');
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { ...VIEWPORT, screenWidth: VIEWPORT.width, screenHeight: VIEWPORT.height });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${INIT_SCRIPT.toString()})()` });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html#/jam` });
  await waitFor('window.IVJam?.snapshot()?.song && document.querySelector(".iv-jam")?.__jam', 30000, 100);

  const rigMeta = await evalPage(`(async () => {
    const B = IntervalBand, jam = document.querySelector('.iv-jam').__jam;
    await B.ensureRigs();
    B.setPrefs({ style: 'rock', room: 0.35, moments: 'off' });
    const id = B.newSong('loop', { bars: ['I','IV','V','I'], tempo: 120, one: true });
    const song = structuredClone(B.songs[id]);
    song.seed = 21;
    song.reverb = 'room';
    Object.assign(song.band.gtr, { on: true, part: 'strum', voice: 'heavy', vol: 0.65 });
    B.saveSong(id, song);
    jam.openSong(id, { quiet: true });
    jam.render();
    B.setRig(${JSON.stringify(rigId)});
    const json = await (await fetch('/rig/rigs.json')).json();
    const active = json?.rigs?.[${JSON.stringify(rigId)}] || null;
    window.__irJam = jam;
    await document.fonts.ready;
    return { id: ${JSON.stringify(rigId)}, cabIr: active?.post?.cab?.ir || 'none', irMix: active?.post?.cab?.irMix ?? null };
  })()`);

  async function runPlay(playSeconds) {
    await evalPage(`(() => {
      const t = IntervalBand.transport;
      const d = window.__irProf.data = {
        click: null, queuedMs: null, runningMs: null, firstOutputMs: null,
        base: null, sr: null, workletMsgs: [], frameGaps: [],
        beginUnderrun: null, endUnderrun: null,
        ampAtClick: null, ampAtQueue: null, ampAtEnd: null, peak: 0,
      };
      window.__irProf.finished = false;
      const underrun = () => {
        const st = t.ctx?.playbackStats || t.ctx?.playoutStats;
        return Number.isFinite(st?.underrunDuration) ? Math.round(st.underrunDuration * 100000) / 100 : null;
      };
      const elapsed = () => Math.round((performance.now() - d.click) * 100) / 100;
      if (!t._irOrigSend) t._irOrigSend = t.send;
      t.send = function(msg) {
        if (t.playing && msg?.type === 'events' && d.base == null && d.click != null) {
          d.base = t.startFrame;
          d.sr = t.sr;
          d.queuedMs = elapsed();
          d.ampAtQueue = window.IntervalAmp?.status?.() || null;
          d.beginUnderrun = underrun();
        }
        return t._irOrigSend.apply(this, arguments);
      };
      let prevStamp = null;
      document.addEventListener('click', function onClick(e) {
        if (!e.target.closest('[data-k="jam-play"]')) return;
        document.removeEventListener('click', onClick, true);
        d.click = performance.now();
        d.clickUnderrun = underrun();
        d.ampAtClick = window.IntervalAmp?.status?.() || null;
        prevStamp = document.timeline.currentTime;
        requestAnimationFrame(function step(stamp) {
          const gap = Math.round((stamp - prevStamp) * 100) / 100;
          prevStamp = stamp;
          if (d.base != null) {
            const ms = (t.nowFrame() - d.base) * 1000 / t.sr;
            if (d.runningMs == null && t.ctx?.state === 'running') d.runningMs = elapsed();
            if (d.firstOutputMs == null && ms >= 0) d.firstOutputMs = elapsed();
            if (ms >= 0) d.frameGaps.push(gap);
            if (ms >= ${playSeconds * 1000}) {
              d.endUnderrun = underrun();
              d.ampAtEnd = window.IntervalAmp?.status?.() || null;
              d.peak = Math.round((t.peak || 0) * 1000) / 1000;
              t.send = t._irOrigSend;
              window.__irProf.finished = true;
              return;
            }
          }
          if (!window.__irProf.finished) requestAnimationFrame(step);
        });
      }, true);
    })()`);

    await clickPlayBtn();
    await waitFor('window.__irProf.finished === true', 20000, 80);
    const d = await evalPage('window.__irProf.data');
    const stopT0 = Date.now();
    if (await evalPage('IntervalBand.playing')) await clickPlayBtn();
    await waitFor('!IntervalBand.playing && !window.__irJam.playing', 10000, 60);
    const stopMs = Date.now() - stopT0;

    return {
      sr: d.sr,
      clickToQueueMs: d.queuedMs,
      clickToRunningMs: d.runningMs,
      clickToFirstOutputMs: d.firstOutputMs,
      ampAtClick: d.ampAtClick?.state ?? null,
      ampAtQueue: d.ampAtQueue?.state ?? null,
      ampAtEnd: d.ampAtEnd?.state ?? null,
      ampRig: d.ampAtEnd?.rig ?? null,
      peak: d.peak,
      underrunClickToEndMs: d.endUnderrun != null && d.clickUnderrun != null ? round(d.endUnderrun - d.clickUnderrun) : null,
      frameMs: quantileStats(d.frameGaps),
      over16_7ms: d.frameGaps.filter((g) => g > 16.7).length,
      over25ms: d.frameGaps.filter((g) => g > 25).length,
      workletMsgs: d.workletMsgs,
      stopClean: true,
      stopMs,
    };
  }

  async function runEarlyStopCheck() {
    await clickPlayBtn();
    await new Promise((r) => setTimeout(r, 180));
    const t0 = Date.now();
    if (await evalPage('IntervalBand.playing || window.__irJam.playing')) {
      await clickPlayBtn();
    }
    await waitFor('!IntervalBand.playing && !window.__irJam.playing', 10000, 60);
    const settleMs = Date.now() - t0;
    await new Promise((r) => setTimeout(r, 250));
    return { stoppedCleanly: true, settleMs };
  }

  async function close() {
    try { ws.close(); } catch {}
    await new Promise((r) => { proc.once('exit', r); proc.kill(); });
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }

  return { rigMeta, runPlay, runEarlyStopCheck, errors, close };
}

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const report = {
    at: new Date().toISOString(),
    node: process.version,
    viewport: `${VIEWPORT.width}x${VIEWPORT.height}`,
    playSeconds: PLAY_SECONDS,
    sha: {
      'index.html': sha('index.html'),
      'rig/fx-worklet.js': sha('rig/fx-worklet.js'),
      'rig/rigs.json': sha('rig/rigs.json'),
      'dev/src/audio/band-engine.js': sha('dev/src/audio/band-engine.js'),
    },
    rigs: [],
  };

  try {
    for (const r of RIGS) {
      const s = await openSession(port, r.id);
      try {
        assert.equal(s.rigMeta.cabIr, r.expectedIr, `Expected cabIr=${r.expectedIr} for ${r.id}, got ${s.rigMeta.cabIr}`);
        const cold = await s.runPlay(PLAY_SECONDS);
        await new Promise((res) => setTimeout(res, 600));
        const warm = await s.runPlay(PLAY_SECONDS);
        await new Promise((res) => setTimeout(res, 400));
        const earlyStop = await s.runEarlyStopCheck();
        assert.deepEqual(s.errors, [], `Errors in ${r.id}: ${s.errors.join(' | ')}`);
        const entry = { ...r, cabIr: s.rigMeta.cabIr, irMix: s.rigMeta.irMix, cold, warm, earlyStop, errors: s.errors };
        report.rigs.push(entry);
        console.log(
          `${r.id.padEnd(22)} ir=${String(s.rigMeta.cabIr).padEnd(16)} ` +
          `cold(q=${cold.clickToQueueMs}ms out=${cold.clickToFirstOutputMs}ms p95=${cold.frameMs.p95}ms max=${cold.frameMs.worst}ms >25=${cold.over25ms} under=${cold.underrunClickToEndMs}ms) ` +
          `warm(q=${warm.clickToQueueMs}ms out=${warm.clickToFirstOutputMs}ms p95=${warm.frameMs.p95}ms max=${warm.frameMs.worst}ms >25=${warm.over25ms}) ` +
          `stop=${earlyStop.stoppedCleanly}(${earlyStop.settleMs}ms) errs=0`
        );
      } finally {
        await s.close();
      }
    }
    fs.writeFileSync(OUT_PATH, JSON.stringify(report, null, 2) + '\n');
    console.log(`WROTE ${OUT_PATH}`);
  } finally {
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
