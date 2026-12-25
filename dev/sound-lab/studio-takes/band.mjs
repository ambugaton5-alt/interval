// Interval's own band, rendered by the app itself in a hidden Chrome.
// Same route as ../stage8-ab: the real page, the real sounds, the app's own offline render.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const chromePath = () => [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(p => p && existsSync(p));

async function connect(url) {
  const ws = new WebSocket(url), waiting = new Map();
  let id = 0;
  ws.onmessage = m => {
    const d = JSON.parse(m.data), w = waiting.get(d.id);
    if (!w) return;
    waiting.delete(d.id);
    d.error ? w.no(Error(d.error.message)) : w.ok(d.result);
  };
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(Error('Chrome closed the connection')); });
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  return {
    send, close: () => ws.close(),
    async run(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout: 600000 });
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
  };
}

// These run inside the page.

/** Choose a tune the way Jam does. Without this the app plays the chart with whatever band was used last. */
async function pickInPage(id) {
  const B = window.IntervalBand;
  await B.ensureTracksV2();
  const list = B.tracksV2();
  const track = (list.tracks ?? Object.values(list)).find(t => t?.id === 'v2:' + id);
  if (!track) throw Error('The app has no tune called ' + id);
  const song = B.buildTrackV2Song(track);
  // Most tunes carry no seed, so the band plays them differently every time. Two renders have to be the same performance.
  if (!(Number.isInteger(track.seed) && track.seed > 0)) song.seed = 19;
  B.applyStyle(song.style);
  B.usePlayers(song.band);
  B.useBeat(null);
  B.setRig(track.rigId || null);
  B.setArc(track.arc || 'flat');
  const plays = B.buildSong(song, {});
  for (const part of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const want = song.band[part], got = plays.band[part];
    if (!!want.on !== !!got.on || (want.on && part !== 'drums' && want.voice !== got.voice)) throw Error(`${id}: ${part} should be ${want.on ? want.voice : 'off'} and the app is playing ${got.on ? got.voice : 'nothing'}`);
  }
  return song;
}

async function renderInPage(id) {
  const { blob, amped, room } = await window.IntervalBand.renderSong(await window.__pick(id), {});
  window.__wav = new Uint8Array(await blob.arrayBuffer());
  return { bytes: window.__wav.length, amped, room };
}

/** Render each tune and hand its WAV to `done` as it finishes. */
export const renderBand = (tunes, done) => withInterval(async page => {
  for (const id of tunes) {
    const info = await page.run(`(${renderInPage})(${JSON.stringify(id)})`);
    await done(id, await page.wav(info.bytes), info);
  }
});

/** Open the app in a hidden Chrome with a throwaway profile, do some work in it, and clean up. */
export async function withInterval(work) {
  const exe = chromePath();
  if (!exe) throw Error('Chrome was not found. Set CHROME to its full path and try again.');
  const server = spawn(process.execPath, [join(root, 'dev/tools/serve.mjs'), '0'], { cwd: root, windowsHide: true });
  const [hello] = await once(server.stdout, 'data');
  const base = String(hello).match(/http:\/\/(127\.0\.0\.1|localhost):\d+\//)[0];
  const profile = mkdtempSync(join(tmpdir(), 'iv-takes-'));
  const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--no-first-run', '--no-default-browser-check', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  try {
    let port;
    for (let i = 0; i < 150 && !port; i++) {
      await sleep(100);
      try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
    }
    if (!port) throw Error('Chrome did not start');
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const page = await connect(target.webSocketDebuggerUrl);
    await page.send('Page.enable');
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}" });
    await page.send('Page.navigate', { url: base + 'index.html' });
    let ready = false;
    for (let i = 0; i < 300 && !ready; i++) {
      await sleep(100);
      ready = await page.run('!!window.IntervalBand?.renderSong').catch(() => false);
    }
    if (!ready) throw Error('Interval did not finish loading');
    await page.run(`window.__pick = ${pickInPage}; 1`);
    // Whatever the page left in window.__wav, in pieces small enough for the debugger connection.
    page.wav = async bytes => {
      const parts = [];
      for (let i = 0; i < bytes; i += 3 << 20) {
        parts.push(Buffer.from(await page.run(`(() => { const a = window.__wav.subarray(${i}, ${Math.min(bytes, i + (3 << 20))}); let s = ''; for (let j = 0; j < a.length; j += 32768) s += String.fromCharCode.apply(null, a.subarray(j, j + 32768)); return btoa(s); })()`), 'base64'));
      }
      return Buffer.concat(parts);
    };
    await work(page);
    page.close();
  } finally {
    chrome.kill();
    server.kill();
    await sleep(400);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}
