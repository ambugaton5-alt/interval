/* Interval · MP3 -> 48 kHz Float32 PCM Decoder
 * Uses FFMPEG if available on env/PATH, otherwise decodes via Headless Chrome Web Audio
 * (AudioContext({ sampleRate: 48000 }).decodeAudioData) over a temporary localhost HTTP bridge.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const DEFAULT_OUT = path.resolve(__dirname, '../out/metal-overhaul/decoded');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function collectTargets() {
  const items = [];
  for (const name of ['strokes', 'chug', 'electric-hd', 'lead', 'pick-hd']) {
    const jPath = path.join(REPO_ROOT, 'inst', `${name}.json`);
    if (!fs.existsSync(jPath)) continue;
    const meta = JSON.parse(fs.readFileSync(jPath, 'utf8'));
    (meta.parts || []).forEach((p, idx) => {
      items.push({
        key: `${name}-${idx}`,
        relPath: `inst/${p.file}`,
        absPath: path.join(REPO_ROOT, 'inst', p.file),
        outPath: `${name}-${idx}.f32`,
      });
    });
  }
  for (const kitName of ['punch', 'metal', 'rock', 'vintage']) {
    const kitJson = path.join(REPO_ROOT, 'kits', `${kitName}.json`);
    if (fs.existsSync(kitJson)) {
      items.push({
        key: `${kitName}-0`,
        relPath: `kits/${kitName}.mp3`,
        absPath: path.join(REPO_ROOT, 'kits', `${kitName}.mp3`),
        outPath: `${kitName}-0.f32`,
      });
    }
  }
  return items;
}

function tryFfmpeg(items, outDir) {
  const bin = process.env.FFMPEG || 'ffmpeg';
  const probe = spawnSync(bin, ['-version'], { windowsHide: true });
  if (probe.error || probe.status !== 0) return false;
  for (const item of items) {
    const dest = path.join(outDir, item.outPath);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
    const res = spawnSync(bin, ['-v', 'error', '-i', item.absPath, '-ac', '1', '-ar', '48000', '-f', 'f32le', dest], { windowsHide: true });
    if (res.status !== 0) throw new Error(`FFmpeg failed on ${item.relPath}: ${res.stderr?.toString()}`);
  }
  return true;
}

async function decodeViaChrome(pending, outDir) {
  if (!fs.existsSync(CHROME)) {
    throw new Error(`Neither FFmpeg nor Chrome found at ${CHROME}`);
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-decode-'));
  let server = null;
  let child = null;

  try {
    const donePromise = new Promise((resolve, reject) => {
      server = http.createServer((req, res) => {
        const u = new URL(req.url, 'http://127.0.0.1');
        if (u.pathname === '/decode.html') {
          const listJson = JSON.stringify(pending.map((p) => ({ key: p.key, url: '/asset/' + p.relPath })));
          const html = `<!doctype html><meta charset="utf-8"><script>
(async () => {
  try {
    const items = ${listJson};
    const ctx = new AudioContext({ sampleRate: 48000 });
    for (const item of items) {
      const resp = await fetch(item.url);
      if (!resp.ok) throw new Error('Fetch failed: ' + item.url);
      const ab = await resp.arrayBuffer();
      const audio = await ctx.decodeAudioData(ab);
      const ch0 = audio.getChannelData(0);
      let mono = ch0;
      if (audio.numberOfChannels > 1) {
        const ch1 = audio.getChannelData(1);
        mono = new Float32Array(ch0.length);
        for (let i = 0; i < ch0.length; i++) mono[i] = 0.5 * (ch0[i] + ch1[i]);
      }
      await fetch('/pcm?key=' + encodeURIComponent(item.key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: mono.buffer,
      });
    }
    await fetch('/done', { method: 'POST', body: 'ok' });
  } catch (err) {
    await fetch('/error', { method: 'POST', body: String(err && err.stack || err) });
  }
})();
</script>`;
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(html);
          return;
        }
        if (u.pathname.startsWith('/asset/')) {
          const rel = u.pathname.slice('/asset/'.length);
          const abs = path.resolve(REPO_ROOT, rel);
          if (!abs.startsWith(REPO_ROOT) || !fs.existsSync(abs)) {
            res.writeHead(404); res.end('Not found'); return;
          }
          res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
          fs.createReadStream(abs).pipe(res);
          return;
        }
        if (u.pathname === '/pcm' && req.method === 'POST') {
          const key = u.searchParams.get('key');
          const target = pending.find((p) => p.key === key);
          if (!target) { res.writeHead(400); res.end('Unknown key'); return; }
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            fs.writeFileSync(path.join(outDir, target.outPath), Buffer.concat(chunks));
            res.writeHead(200); res.end('ok');
          });
          return;
        }
        if (u.pathname === '/done' && req.method === 'POST') {
          res.writeHead(200); res.end('ok');
          resolve();
          return;
        }
        if (u.pathname === '/error' && req.method === 'POST') {
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            res.writeHead(500); res.end('err');
            reject(new Error('Chrome decode error: ' + Buffer.concat(chunks).toString('utf8')));
          });
          return;
        }
        res.writeHead(404); res.end();
      });

      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        child = spawn(CHROME, [
          '--headless=new',
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          '--autoplay-policy=no-user-gesture-required',
          `--user-data-dir=${userDataDir}`,
          `http://127.0.0.1:${port}/decode.html`,
        ], { windowsHide: true, stdio: 'ignore' });
        child.on('exit', (code) => {
          if (code && code !== 0) {
            // Only reject if not already resolved
          }
        });
      });
    });

    await Promise.race([
      donePromise,
      new Promise((_, rej) => setTimeout(() => rej(new Error('Chrome decode timed out after 45s')), 45000)),
    ]);
  } finally {
    try { if (child && !child.killed) child.kill(); } catch {}
    try { if (server) server.close(); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

export async function ensureDecodedBanks(outDir = DEFAULT_OUT) {
  fs.mkdirSync(outDir, { recursive: true });
  const items = collectTargets();
  const pending = items.filter((item) => {
    const dest = path.join(outDir, item.outPath);
    return !fs.existsSync(dest) || fs.statSync(dest).size === 0;
  });
  if (pending.length > 0) {
    const usedFfmpeg = tryFfmpeg(pending, outDir);
    if (!usedFfmpeg) {
      await decodeViaChrome(pending, outDir);
    }
  }
  return {
    outDir,
    decodedCount: items.length,
    files: items.map((i) => ({ key: i.key, path: path.join(outDir, i.outPath), bytes: fs.statSync(path.join(outDir, i.outPath)).size })),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = await ensureDecodedBanks(process.argv[2] || DEFAULT_OUT);
  console.log(JSON.stringify(res, null, 2));
}
