// S-M · Write the band. Shrink a listening set for phones: WAV parts in listen/audio become one Ogg Opus file per track.
// There is no encoder on this machine, so headless Chrome's own WebCodecs Opus encoder does the work, and this file writes the Ogg pages.
//   node dev/project/library/encode.mjs [--dir listen|sounds] [--kbps 160]
// Rewrites listen/index.html to point at the .ogg files, checks that each one decodes back to the same length, then deletes the WAV parts.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dirArg = process.argv.find((a, i) => process.argv[i - 1] === '--dir');
const listen = path.join(here, dirArg || 'listen'); // listen/ (old vs new) or sounds/ (sound check)
const kbps = Number((process.argv.find((a, i) => process.argv[i - 1] === '--kbps')) || 160);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Ogg Opus pages (RFC 3533, RFC 7845) ---
const CRC = new Uint32Array(256).map((_, i) => { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; return r >>> 0; });
const crc32 = (b) => { let c = 0; for (const x of b) c = ((c << 8) ^ CRC[((c >>> 24) ^ x) & 0xff]) >>> 0; return c; };
function page(packets, granule, serial, seq, flags) {
  const lace = [];
  for (const p of packets) { let n = p.length; while (n >= 255) { lace.push(255); n -= 255; } lace.push(n); }
  const h = Buffer.alloc(27 + lace.length);
  h.write('OggS', 0); h[4] = 0; h[5] = flags; h.writeBigInt64LE(BigInt(granule), 6);
  h.writeUInt32LE(serial, 14); h.writeUInt32LE(seq, 18); h.writeUInt32LE(0, 22); h[26] = lace.length;
  Buffer.from(lace).copy(h, 27);
  const pg = Buffer.concat([h, ...packets]);
  pg.writeUInt32LE(crc32(pg), 22);
  return pg;
}
function ogg(packets, frames, preSkip, rate) {
  const serial = 0x1f3a5c7e, out = [];
  const head = Buffer.alloc(19); head.write('OpusHead', 0); head[8] = 1; head[9] = 2; head.writeUInt16LE(preSkip, 10); head.writeUInt32LE(rate, 12); head.writeInt16LE(0, 16); head[18] = 0;
  const vendor = Buffer.from('Interval listening set');
  const tags = Buffer.alloc(16 + vendor.length); tags.write('OpusTags', 0); tags.writeUInt32LE(vendor.length, 8); vendor.copy(tags, 12); tags.writeUInt32LE(0, 12 + vendor.length);
  let seq = 0;
  out.push(page([head], 0, serial, seq++, 2), page([tags], 0, serial, seq++, 0));
  let gran = preSkip, i = 0;
  const end = preSkip + frames;
  while (i < packets.length) {
    const group = [];
    let segs = 0;
    while (i < packets.length && group.length < 50) { const s = Math.floor(packets[i].p.length / 255) + 1; if (segs + s > 255) break; segs += s; gran += packets[i].n; group.push(packets[i].p); i++; }
    const last = i >= packets.length;
    out.push(page(group, last ? end : Math.min(gran, end), serial, seq++, last ? 4 : 0));
  }
  return Buffer.concat(out);
}

// --- In the page: join the WAV parts, encode with WebCodecs, hand back the packets; or decode an .ogg to check its length ---
async function encodeIn(urls, bitrate) {
  const bufs = [];
  for (const u of urls) bufs.push(new Uint8Array(await (await fetch(u)).arrayBuffer()));
  const dv0 = new DataView(bufs[0].buffer), rate = dv0.getUint32(24, true), ch = dv0.getUint16(22, true);
  const total = bufs.reduce((n, b) => n + (b.length - 44) / 2 / ch, 0);
  const L = new Float32Array(total), R = new Float32Array(total);
  let f = 0;
  for (const b of bufs) { const d = new DataView(b.buffer, 44); const n = (b.length - 44) / 2 / ch; for (let i = 0; i < n; i++, f++) { L[f] = d.getInt16(i * 2 * ch, true) / 32768; R[f] = d.getInt16(i * 2 * ch + 2, true) / 32768; } }
  const packets = []; let desc = null, err = null;
  const enc = new AudioEncoder({ output: (c, meta) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); packets.push([Array.from(b), Math.round(c.duration * rate / 1e6)]); if (meta && meta.decoderConfig && meta.decoderConfig.description) desc = Array.from(new Uint8Array(meta.decoderConfig.description)); }, error: (e) => { err = String(e); } });
  enc.configure({ codec: 'opus', sampleRate: rate, numberOfChannels: 2, bitrate });
  const N = 4800;
  for (let o = 0; o < total; o += N) {
    const n = Math.min(N, total - o), data = new Float32Array(n * 2);
    data.set(L.subarray(o, o + n), 0); data.set(R.subarray(o, o + n), n);
    enc.encode(new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(o * 1e6 / rate), data }));
  }
  await enc.flush(); enc.close();
  if (err) throw new Error(err);
  return { rate, frames: total, desc, packets };
}
async function decodeIn(url) {
  const ac = new OfflineAudioContext(2, 48000, 48000);
  const b = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
  return { frames: b.length, rate: b.sampleRate, ogg: document.createElement('audio').canPlayType('audio/ogg; codecs=opus') };
}

// --- Serve listen/ on a free port, drive headless Chrome over the DevTools protocol ---
const server = createServer((req, res) => {
  const f = path.join(listen, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(listen)) { res.writeHead(403); return res.end(); }
  try { const b = readFileSync(f); res.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const prof = mkdtempSync(path.join(tmpdir(), 'iv-enc-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = null; chrome.stderr.on('data', (d) => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m) wsUrl = m[0]; });
for (let i = 0; i < 100 && !wsUrl; i++) await sleep(100);
const port = new URL(wsUrl).port;
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); } };
const send = (method, params = {}) => { const i = ++id; ws.send(JSON.stringify({ id: i, method, params })); return new Promise((ok, no) => wait.set(i, [ok, no])); };
const run = async (fn, ...args) => { const r = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true, timeout: 600000 }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await send('Page.navigate', { url: base + 'index.html' }); await sleep(800);

const html = readFileSync(path.join(listen, 'index.html'), 'utf8');
const m = html.match(/const PAIRS = (\[.*?\]);\n/s);
if (!m) throw Error('PAIRS not found in listen/index.html');
const pairs = JSON.parse(m[1]);
let ok = true;
try {
  for (const p of pairs) for (const a of p.audio) {
    if (!a.parts[0].endsWith('.wav')) continue;
    const r = await run(encodeIn, a.parts, kbps * 1000);
    const preSkip = r.desc && r.desc.length >= 12 ? r.desc[10] | (r.desc[11] << 8) : 312;
    const name = a.parts[0].replace(/(-\d+)?\.wav$/, '') + '.ogg'; // listen: audio/<id>-<A>-0.wav → audio/<id>-<A>.ogg
    const file = ogg(r.packets.map(([b, n]) => ({ p: Buffer.from(b), n })), r.frames, preSkip, r.rate);
    writeFileSync(path.join(listen, name), file);
    const back = await run(decodeIn, name);
    const same = Math.abs(back.frames - r.frames) <= 960;
    if (!same || !back.ogg) ok = false;
    console.log(`${same ? 'ok  ' : 'BAD '} ${name} · ${(file.length / 1048576).toFixed(1)} MB · ${(r.frames / r.rate).toFixed(1)} s in, ${(back.frames / back.rate).toFixed(1)} s back · pre-skip ${preSkip} · ogg ${back.ogg || 'no'}`);
    a.wavParts = a.parts; a.parts = [name];
  }
} finally { ws.close(); chrome.kill(); server.close(); await sleep(500); try { rmSync(prof, { recursive: true, force: true }); } catch {} }
if (!ok) { console.log('stop: an encode did not decode back cleanly; the WAV parts and the page are unchanged'); process.exit(1); }
for (const p of pairs) for (const a of p.audio) { for (const w of a.wavParts || []) rmSync(path.join(listen, w), { force: true }); delete a.wavParts; }
writeFileSync(path.join(listen, 'index.html'), html.replace(m[1], JSON.stringify(pairs)));
const size = readdirSync(path.join(listen, 'audio')).reduce((n, f) => n + statSync(path.join(listen, 'audio', f)).size, 0);
console.log(`listen/ now points at Ogg Opus · ${(size / 1048576).toFixed(1)} MB of audio`);
