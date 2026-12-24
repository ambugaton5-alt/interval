/**
 * Interval · Sample-Accurate Stereo & Mono HD Bank Decoder
 * Decodes required Interval MP3 soundbanks at 48 kHz using headless Chrome Web Audio
 * (preserving stereo L/R channels for kits & piano-hd), measures each file's `mark = 4096`
 * alignment impulse if present, aligns PCM frames, and caches `.f32` files in
 * `dev/sound-lab/out/session-players/decoded/`.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
export const DECODED_DIR = path.resolve(__dirname, '../out/session-players/decoded');
const MANIFEST_PATH = path.join(DECODED_DIR, 'decoded-manifest.json');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SR = 48000;

export function collectTargets() {
  const items = [];
  for (const name of [
    'bass-hd', 'pick-hd', 'upright-hd',
    'piano-hd', 'ep-hd', 'moonlight', 'meta',
    'electric-hd', 'lead', 'lead-takes', 'acoustic-hd', 'nylon-hd', 'chug', 'strokes',
  ]) {
    const jPath = path.join(REPO_ROOT, 'inst', `${name}.json`);
    if (!fs.existsSync(jPath)) throw new Error(`Missing manifest: ${jPath}`);
    const meta = JSON.parse(fs.readFileSync(jPath, 'utf8'));
    const stereo = (meta.channels || 1) === 2;
    (meta.parts || []).forEach((p, idx) => {
      items.push({
        key: `${name}-${idx}`,
        bank: name,
        partIndex: idx,
        relPath: `inst/${p.file}`,
        absPath: path.join(REPO_ROOT, 'inst', p.file),
        srcSr: meta.sr || SR,
        expectedMark: idx === 0 && meta.mark ? meta.mark : 0,
        expectedFrames: p.frames || null,
        stereo,
        outMono: `${name}-${idx}.f32`,
        outL: `${name}-${idx}-L.f32`,
        outR: `${name}-${idx}-R.f32`,
      });
    });
  }
  for (const kitName of ['punch', 'rock', 'tight', 'drs', 'virtuosity', 'vintage', 'jazz', 'metal', 'lofi']) {
    const jPath = path.join(REPO_ROOT, 'kits', `${kitName}.json`);
    if (!fs.existsSync(jPath)) throw new Error(`Missing kit: ${jPath}`);
    const meta = JSON.parse(fs.readFileSync(jPath, 'utf8'));
    const stereo = (meta.channels || 2) === 2;
    items.push({
      key: `${kitName}-0`,
      bank: kitName,
      partIndex: 0,
      relPath: `kits/${kitName}.mp3`,
      absPath: path.join(REPO_ROOT, 'kits', `${kitName}.mp3`),
      srcSr: meta.sr || 44100,
      expectedMark: meta.mark || 4096,
      expectedFrames: meta.frames || null,
      stereo,
      outMono: `${kitName}-0.f32`,
      outL: `${kitName}-0-L.f32`,
      outR: `${kitName}-0-R.f32`,
    });
  }
  return items;
}

function alignChannel(ch, expectedMark, srcSr) {
  if (!expectedMark) return { buf: ch, markShift: 0, impulsePeak: 0 };
  const ratio = SR / srcSr;
  const exp48 = Math.round(expectedMark * ratio);
  const lo = Math.max(0, exp48 - 3200);
  const hi = Math.min(ch.length, exp48 + 3200);
  let pk = 0, pkIdx = exp48;
  for (let i = lo; i < hi; i++) {
    const av = Math.abs(ch[i]);
    if (av > pk) { pk = av; pkIdx = i; }
  }
  if (pk < 0.08) return { buf: ch, markShift: 0, impulsePeak: pk };
  const shift = pkIdx - exp48;
  if (shift === 0) return { buf: ch, markShift: 0, impulsePeak: pk };
  if (shift > 0) {
    return { buf: ch.subarray(shift), markShift: shift, impulsePeak: pk };
  }
  const pad = -shift;
  const out = new Float32Array(ch.length + pad);
  out.set(ch, pad);
  return { buf: out, markShift: shift, impulsePeak: pk };
}

async function decodeViaChrome(pending, manifestEntries) {
  if (!fs.existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}`);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-sp-dec-'));
  let server = null;
  let child = null;

  try {
    const donePromise = new Promise((resolve, reject) => {
      server = http.createServer((req, res) => {
        const u = new URL(req.url, 'http://127.0.0.1');
        if (u.pathname === '/decode.html') {
          const listJson = JSON.stringify(pending.map((p) => ({
            key: p.key,
            url: '/asset/' + p.relPath,
            stereo: p.stereo,
          })));
          const html = `<!doctype html><meta charset="utf-8"><script>
(async () => {
  try {
    const items = ${listJson};
    const ctx = new AudioContext({ sampleRate: ${SR} });
    for (const item of items) {
      const resp = await fetch(item.url);
      if (!resp.ok) throw new Error('Fetch failed: ' + item.url);
      const ab = await resp.arrayBuffer();
      const audio = await ctx.decodeAudioData(ab);
      const ch0 = audio.getChannelData(0);
      const ch1 = audio.numberOfChannels > 1 ? audio.getChannelData(1) : ch0;
      if (item.stereo) {
        await fetch('/pcm?ch=L&key=' + encodeURIComponent(item.key), {
          method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: ch0.buffer.slice(ch0.byteOffset, ch0.byteOffset + ch0.byteLength)
        });
        await fetch('/pcm?ch=R&key=' + encodeURIComponent(item.key), {
          method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: ch1.buffer.slice(ch1.byteOffset, ch1.byteOffset + ch1.byteLength)
        });
      } else {
        let mono = ch0;
        if (audio.numberOfChannels > 1) {
          mono = new Float32Array(ch0.length);
          for (let i = 0; i < ch0.length; i++) mono[i] = 0.5 * (ch0[i] + ch1[i]);
        }
        await fetch('/pcm?ch=M&key=' + encodeURIComponent(item.key), {
          method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: mono.buffer.slice(mono.byteOffset, mono.byteOffset + mono.byteLength)
        });
      }
    }
    await fetch('/done', { method: 'POST', body: 'ok' });
  } catch (err) {
    await fetch('/error', { method: 'POST', body: String(err && err.stack || err) });
  }
})();
</script>`;
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(html);
          return;
        }
        if (u.pathname.startsWith('/asset/')) {
          const rel = u.pathname.slice('/asset/'.length);
          const fp = path.join(REPO_ROOT, rel);
          if (!fs.existsSync(fp)) { res.writeHead(404); res.end('not found'); return; }
          res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
          fs.createReadStream(fp).pipe(res);
          return;
        }
        if (u.pathname === '/pcm' && req.method === 'POST') {
          const key = u.searchParams.get('key');
          const chName = u.searchParams.get('ch');
          const item = pending.find((p) => p.key === key);
          if (!item) { res.writeHead(400); res.end('unknown key'); return; }
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            const buf = Buffer.concat(chunks);
            const floats = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength >> 2);
            if (!item._tmp) item._tmp = {};
            item._tmp[chName] = floats;
            if ((item.stereo && item._tmp.L && item._tmp.R) || (!item.stereo && item._tmp.M)) {
              if (item.stereo) {
                const aL = alignChannel(item._tmp.L, item.expectedMark, item.srcSr);
                // Apply same shift to R so L/R remain phase-locked!
                let rAligned = item._tmp.R;
                if (aL.markShift > 0) rAligned = rAligned.subarray(aL.markShift);
                else if (aL.markShift < 0) {
                  const o = new Float32Array(rAligned.length - aL.markShift);
                  o.set(rAligned, -aL.markShift);
                  rAligned = o;
                }
                const len = Math.min(aL.buf.length, rAligned.length);
                fs.writeFileSync(path.join(DECODED_DIR, item.outL), Buffer.from(aL.buf.buffer, aL.buf.byteOffset, len * 4));
                fs.writeFileSync(path.join(DECODED_DIR, item.outR), Buffer.from(rAligned.buffer, rAligned.byteOffset, len * 4));
                manifestEntries[item.key] = {
                  bank: item.bank, part: item.partIndex, stereo: true, srcSr: item.srcSr,
                  decodedFrames: len, markShift48k: aL.markShift, impulsePeak: +aL.impulsePeak.toFixed(4),
                };
              } else {
                const aM = alignChannel(item._tmp.M, item.expectedMark, item.srcSr);
                fs.writeFileSync(path.join(DECODED_DIR, item.outMono), Buffer.from(aM.buf.buffer, aM.buf.byteOffset, aM.buf.byteLength));
                manifestEntries[item.key] = {
                  bank: item.bank, part: item.partIndex, stereo: false, srcSr: item.srcSr,
                  decodedFrames: aM.buf.length, markShift48k: aM.markShift, impulsePeak: +aM.impulsePeak.toFixed(4),
                };
              }
              delete item._tmp;
            }
            res.writeHead(200);
            res.end('ok');
          });
          return;
        }
        if (u.pathname === '/done') {
          req.resume();
          res.writeHead(200); res.end('ok');
          resolve();
          return;
        }
        if (u.pathname === '/error') {
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            res.writeHead(200); res.end('ok');
            reject(new Error(Buffer.concat(chunks).toString('utf8')));
          });
          return;
        }
        res.writeHead(404); res.end('404');
      });
      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        child = spawn(CHROME, [
          '--headless=new', '--no-sandbox', '--disable-gpu', '--mute-audio',
          '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${userDataDir}`,
          `http://127.0.0.1:${port}/decode.html`,
        ], { stdio: 'ignore', windowsHide: true });
        child.on('error', reject);
      });
    });

    let timer = null;
    try {
      await Promise.race([
        donePromise,
        new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('Chrome decode timeout (240s)')), 240000); }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  } finally {
    if (child) { try { child.kill('SIGKILL'); } catch {} }
    if (server) { try { server.closeAllConnections?.(); server.close(); } catch {} }
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

export async function ensureDecodedBanks() {
  fs.mkdirSync(DECODED_DIR, { recursive: true });
  const targets = collectTargets();
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : { sr: SR, entries: {} };
  const missing = targets.filter((t) => {
    if (t.stereo) {
      return !(fs.existsSync(path.join(DECODED_DIR, t.outL)) && fs.existsSync(path.join(DECODED_DIR, t.outR)));
    }
    return !fs.existsSync(path.join(DECODED_DIR, t.outMono));
  });
  if (missing.length > 0) {
    console.log(`[decode-banks] Decoding ${missing.length} HD MP3 bank parts to 48 kHz...`);
    await decodeViaChrome(missing, manifest.entries);
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  }
  return { decodedDir: DECODED_DIR, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = await ensureDecodedBanks();
  console.log('Decoded entries:', Object.keys(res.manifest.entries).length);
  for (const [k, v] of Object.entries(res.manifest.entries)) {
    console.log(`  ${k.padEnd(16)} | ${v.stereo ? '2ch' : '1ch'} | srcSr=${v.srcSr} | frames=${v.decodedFrames} | markShift=${v.markShift48k} | pk=${v.impulsePeak}`);
  }
  process.exit(0);
}
