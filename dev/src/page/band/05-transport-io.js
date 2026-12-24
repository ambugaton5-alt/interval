// ───────────────────────── recorded melodic instruments ─────────────────────────
// Each is a JSON zone map plus a few MP3 parts. The compressed bytes stay cached here; the
// decoded PCM is handed (transferred) to the engine, and rebuilt from the bytes if it needs it again.

/** Which recorded instrument (if any) plays a band part's chosen voice. */
const REC_FOR = { synth: { strings: 'strings' }, keys: { piano: 'piano', moonlight: 'moonlight', meta: 'meta', ep: 'ep', strings: 'strings' }, gtr: { acoustic: 'acoustic', nylon: 'nylon', uke: 'uke', baritone: 'nylon', clean: 'electric', crunch: 'electric', heavy: 'electric' }, bass: { finger: 'bass', pick: 'bass', upright: 'bass' } }; // audio-rule v1 + Conv 10 U2: baritone uke uses nylon set through mahogany baritone body EQ
// Decode and audit the same IDs the band can request. Settings lists all
// credits without loading audio. Individual maps credit the precise takes.
const RECORDED_INSTS = Object.fromEntries(Object.values(REC_FOR).flatMap(voices =>
  Object.values(voices).map(name => [name, {name}])));

const instBytes = new Map();
function fetchInst(id) {
  if (instBytes.has(id)) return instBytes.get(id);
  const p = (async () => {
    const pack = 'inst/' + id;
    const meta = await fetch(recordingFiles(pack).map, id.endsWith('-hd') ? { priority: 'low' } : undefined).then((r) => { if (!r.ok) throw new Error('inst map ' + r.status); return r.json(); });
    if (RECORDED_INSTS[id]) RECORDED_INSTS[id].credit = meta.attribution;
    const parts = await Promise.all(recordingFiles(pack, meta).audio.map(url => url && fetch(url).then((r) => { if (!r.ok) throw new Error('inst audio ' + r.status); return r.arrayBuffer(); })));
    return { meta, parts };
  })();
  instBytes.set(id, p);
  p.catch(() => instBytes.delete(id));
  return p;
}

/** Decode a recorded instrument into a fresh engine message ({type:'inst', ..., pcm}). Parts decode one at a time. */
async function instMessage(id, file = id) {
  // quality v2: `file` is the map to decode (the studio set of an instrument is inst/<id>-hd); the engine knows it as `id`
  const { meta, parts } = await fetchInst(file);
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ch = meta.channels;
  let total = 0;
  for (let i = 0; i < parts.length; i++) if (parts[i]) total += meta.parts[i].frames;
  const pcm = new Int16Array((total + 8192 * parts.length) * ch);
  const offs = [];
  let at = 0;
  for (let i = 0; i < parts.length; i++) if (parts[i]) await pcmTurn(async () => { // pcm-turns v1
    const ctx = new OAC(ch, 128, meta.sr);
    const bytes = parts[i].slice(0); // decodeAudioData detaches its input
    const buf = await new Promise((res, rej) => { const q = ctx.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
    const chans = [];
    for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)));
    const n = Math.min(chans[0].length, pcm.length / ch - at);
    for (let k0 = 0; k0 < n; k0 += PCM_SLICE) { // main-lean v1: the same arithmetic, a channel pair at a time
      if (k0) await breathe();
      const k1 = Math.min(n, k0 + PCM_SLICE);
      if (ch === 2) {
        const A = chans[0], B = chans[1];
        for (let k = k0, o = (at + k0) * 2; k < k1; k++, o += 2) {
          const x = A[k] * 32767, y = B[k] * 32767;
          pcm[o] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; pcm[o + 1] = y > 32767 ? 32767 : y < -32768 ? -32768 : y;
        }
      } else for (let k = k0; k < k1; k++) for (let c = 0; c < ch; c++) { const x = chans[c][k] * 32767; pcm[(at + k) * ch + c] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; }
    }
    offs[i] = at + markShift(chans[0], meta.mark);
    at += n;
  });
  const zones = [];
  for (const z of meta.zones) if (offs[z.part] != null) {
    const zone = { ...z, start: z.start + offs[z.part] };
    if (id === 'lead-takes') { zone.lo = zone.hi = z.root; zone.v = .8; }
    zones.push(zone);
  }
  return { type: 'inst', id, sr: meta.sr, ch, rel: meta.rel, layers: meta.layers, gainDb: meta.gainDb || 0, zones, pcm };
}

return { RECORDED_KITS, dropKit, loadKit, markShift, kitMessage, RECORDED_INSTS, REC_FOR, instMessage, recordingFiles };
})();
__mods["exporters"] = (() => {
// Exports: WAV (rendered by the same engine code in a Worker), Standard MIDI File, song JSON.
const { METERS, SYNTHS } = __mods["styles"];
const { arrange } = __mods["arranger"];
function wavBlob(L, R, sr) {
  const n = L.length;
  const buf = new ArrayBuffer(44 + n * 4);
  const d = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
  d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, sr, true);
  d.setUint32(28, sr * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    // triangular dither to 16-bit
    const dl = (Math.random() - Math.random()) / 32768, dr = (Math.random() - Math.random()) / 32768;
    d.setInt16(o, Math.max(-32768, Math.min(32767, Math.round((L[i] + dl) * 32767))), true);
    d.setInt16(o + 2, Math.max(-32768, Math.min(32767, Math.round((R[i] + dr) * 32767))), true);
    o += 4;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

/**
 * Render the whole song offline in a Worker using the engine source text.
 * onProgress(0..1). Resolves to a WAV Blob.
 */
/** quality v3 (studio sound): render a song through the captured amps. The worker below runs the engine alone, so
 *  an electric guitar came out through the engine's modelled amp whatever the band was playing through. studio-export.js
 *  (fetched only for this) builds the live graph on an offline context instead: engine, a capture per guitar, the
 *  one-block return. Resolves to null wherever that cannot be done; the caller then renders as before. */
async function renderWavAmped(song, engineSource, config, zones, onProgress, withAmp = true, plan) {
  const A = window.IntervalAmp;
  if (withAmp) await A?.ensureRigs?.();
  const amp = withAmp && A?.offlineSpec
    ? A.offlineSpec(song.band.gtr.voice, plan ? config.rigId : __mods.transport.guitarRigFor(config), song.tempo) : null;
  // quality v5: the recorded room or hall, as heard (studio-room.js); the plate is the engine's own
  const type = song.reverb || 'room', room = config.studio && (type === 'room' || type === 'hall') && typeof ConvolverNode !== 'undefined'
    ? { type, amount: song.room ?? 0.35, mod: await import(new URL('studio-room.js', document.baseURI).href) } : null;
  if (!amp && !room) return null;
  const sr = 48000, arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const m = await import(new URL('studio-export.js', document.baseURI).href);
  return m.render({ engineSource, config, zones, sr, amp, room, onProgress, wavBlob, events: arr.events.map((e) => ({ ...e, f: Math.round(e.t * sr) + 256 })), frames: Math.ceil(((arr.length + 0.5) * sr) / 128) * 128 });
}
function renderWav(song, engineSource, config, zones, onProgress, plan) {
  const sr = 48000;
  const arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const events = arr.events.map((e) => ({ ...e, f: Math.round(e.t * sr) + 256 }));
  const seconds = arr.length + 0.5;
  const workerSrc = `
    self.sampleRate = ${sr};
    ${engineSource}
    self.onmessage = (m) => {
      const { events, config, zones, seconds } = m.data;
      const P = self.__BandProcessor;
      const e = new P();
      e.port.postMessage = () => {};
      e.port.onmessage({ data: config });
      for (const z of zones) e.port.onmessage({ data: z });
      e.port.onmessage({ data: { type: 'events', gen: 0, list: events } });
      const n = Math.ceil(seconds * ${sr} / 128) * 128;
      const L = new Float32Array(n), R = new Float32Array(n);
      const bl = new Float32Array(128), br = new Float32Array(128);
      for (let i = 0; i < n; i += 128) {
        e.process([], [[bl, br]]);
        L.set(bl, i); R.set(br, i);
        if ((i & 0x3ffff) === 0) self.postMessage({ progress: i / n });
      }
      self.postMessage({ done: true, L, R }, [L.buffer, R.buffer]);
    };`;
  const url = URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' }));
  return new Promise((resolve, reject) => {
    const wk = new Worker(url);
    wk.onerror = (e) => { wk.terminate(); URL.revokeObjectURL(url); reject(new Error(e.message || 'Render failed')); };
    wk.onmessage = (m) => {
      if (m.data.progress != null) onProgress && onProgress(m.data.progress);
      if (m.data.done) {
        wk.terminate();
        URL.revokeObjectURL(url);
        onProgress && onProgress(1);
        resolve(wavBlob(m.data.L, m.data.R, sr));
      }
    };
    wk.postMessage({ events, config, zones: zones || [], seconds });
  });
}

// ───────────────── MIDI ─────────────────

// keep the work v1: every lane has its own General MIDI note. The tambourine (Q) and the shaker (Y) had none and fell
// through to the kick's 36, so an exported groove played them as bass drum. 54 is GM's tambourine, 70 its maracas.
const GM_NOTE = { K: 36, S: 38, X: 37, H: 42, O: 46, P: 44, R: 51, B: 53, C: 49, T: 50, M: 47, F: 43, L: 39, Z: 40, Q: 54, Y: 70 };

function vlq(n) {
  const bytes = [n & 0x7f];
  while ((n >>= 7)) bytes.unshift((n & 0x7f) | 0x80);
  return bytes;
}

function track(name, evs) {
  // evs: [{tick, bytes}]
  evs.sort((a, b) => a.tick - b.tick || (a.order || 0) - (b.order || 0));
  const out = [];
  const nameBytes = Array.from(new TextEncoder().encode(name));
  out.push(0, 0xff, 0x03, ...vlq(nameBytes.length), ...nameBytes);
  let last = 0;
  for (const e of evs) {
    out.push(...vlq(Math.max(0, e.tick - last)), ...e.bytes);
    last = Math.max(last, e.tick);
  }
  out.push(0, 0xff, 0x2f, 0);
  return [0x4d, 0x54, 0x72, 0x6b, (out.length >>> 24) & 255, (out.length >>> 16) & 255, (out.length >>> 8) & 255, out.length & 255, ...out];
}

const GM_ROLE = { bass: 38, organ: 16, pad: 89, keys: 90, brass: 62, arp: 81, lead: 81, chip: 80 };
const GM_SYNTH = { b_acid: 39, b_fm: 37, b_808: 38, o_rock: 18, o_gospel: 16, o_combo: 17, p_strings: 50, p_choir: 91, p_glass: 94, p_air: 88, p_dark: 95,
  k_fmep: 5, k_bell: 14, k_mallet: 11, k_dusty: 4, k_stab: 16, k_pluck: 81, l_square: 80, l_sine: 80, l_chip: 80, l_chip12: 80, c_square: 80 };
function midiBlob(song, plan) {
  const arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const PPQ = 480;
  const meterBeats = /^\d+\/\d+$/.test(song.meter || '') ? song.meter.split('/').map(Number) : [4, 4];
  // in 6/8 the song tempo counts dotted quarters
  const qpm = song.tempo * ((METERS[song.meter] || {}).qpm || (song.meter === '6/8' ? 1.5 : 1));
  const clock = arr.loopExport?.clock;
  const tick = (sec) => {
    const c = clock?.findLast(point => point.at <= sec);
    return Math.round((c ? c.elapsed + (sec-c.at)*c.ratio : sec) * qpm * PPQ / 60);
  };
  const tempo = (t,ratio) => {
    const us = Math.round(60000000 / (qpm*ratio));
    return {tick:tick(t),bytes:[0xff,0x51,3,us>>16 & 255,us>>8 & 255,us & 255]};
  };
  const conductor = [
    tempo(0,clock?.[0].ratio ?? 1),
    { tick: 0, bytes: [0xff, 0x58, 0x04, meterBeats[0], Math.log2(meterBeats[1]), 24, 8] },
  ];
  for (const c of clock?.slice(1) || []) conductor.push(tempo(c.at,c.ratio));
  let lastSi = -1, lastPass;
  for (const m of arr.marks) {
    if (m.si !== lastSi || m.pass !== lastPass) {
      const txt = Array.from(new TextEncoder().encode(song.sections[m.si].name));
      conductor.push({ tick: tick(m.t), bytes: [0xff, 0x06, ...vlq(txt.length), ...txt] });
      lastSi = m.si;
      lastPass = m.pass;
    }
  }
  const tracks = { drums: [], bass: [], gtr: [], gtr2: [], rhythm: [], keys: [], synth: [] };
  const guitars = { gtr:1, gtr2:4, rhythm:5 };
  const ringing = { gtr: [], gtr2: [], rhythm: [] };
  const v = (x) => Math.max(1, Math.min(127, Math.round(x * 127)));
  for (const e of arr.events) {
    const t = tick(e.t);
    if (e.inst === 'drums') {
      const n = GM_NOTE[e.p] ?? 36;
      tracks.drums.push({ tick: t, bytes: [0x99, n, v(e.v)], order: 1 });
      tracks.drums.push({ tick: t + 60, bytes: [0x89, n, 0], order: 0 });
    } else if (e.inst === 'bass') {
      if (e.n >= 0) tracks.bass.push({ tick: t, bytes: e.k === 'on' ? [0x90, e.n, v(e.v)] : [0x80, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'keys') {
      if (e.k === 'rot') tracks.keys.push({ tick: t, bytes: [0xb2, 1, e.fast === true ? 127 : 0], order: 0 }); // the rotary's speed on the mod wheel
      else if (e.k === 'expr') tracks.keys.push({ tick: t, bytes: [0xb2, 11, Math.round(e.v * 127)], order: 0 }); // the swell pedal is expression
      else if (e.k === 'reg') continue;
      else tracks.keys.push({ tick: t, bytes: e.k === 'on' ? [0x92, e.n, v(e.v)] : [0x82, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'synth') {
      if (e.n >= 0) tracks.synth.push({ tick: t, bytes: e.k === 'on' ? [0x93, e.n, v(e.v)] : [0x83, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'gtr' || e.inst === 'gtr2' || e.inst === 'rhythm') {
      // Only omit the doubled rhythm take. Independent harmony and
      // answer notes need their own channel and note-off ownership.
      if (e.inst==='gtr2' && !e.lead && !e.partner) continue;
      const r = ringing[e.inst], lane = tracks[e.inst], ch = guitars[e.inst];
      const end = (s) => { if (r[s] != null) { lane.push({ tick: t, bytes: [0x80+ch, r[s], 0], order: 0 }); r[s] = null; } };
      if (e.k === 'pluck') {
        end(e.s);
        lane.push({ tick: t, bytes: [0x90+ch, e.n, v(e.v * (1 - (e.mute || 0) * 0.3))], order: 1 });
        r[e.s] = e.n;
        if (e.mute > 0.5) { lane.push({ tick: t + 80, bytes: [0x80+ch, e.n, 0], order: 0 }); r[e.s] = null; }
      } else if (e.k === 'chunk') {
        for (let s = 0; s < 6; s++) end(s);
        const cn = e.n || 64;
        lane.push({ tick: t, bytes: [0x90+ch, cn, Math.max(1, Math.min(127, Math.round((e.v || 0.7) * 90)))], order: 1 });
        lane.push({ tick: t + 45, bytes: [0x80+ch, cn, 0], order: 0 });
      } else if (e.k === 'damp') {
        if (e.s < 0) for (let s = 0; s < 6; s++) end(s); else end(e.s);
      }
    }
  }
  const endT = tick(arr.length);
  // A last bar of silence still belongs to the exported loop.
  if (arr.loopExport) conductor.push({tick:endT, bytes:[0xff,0x06,3,69,110,100]}); // End
  for (const id in guitars) for (const note of ringing[id]) if (note!=null)
    tracks[id].push({tick:endT,bytes:[0x80+guitars[id],note,0]});
  // General MIDI programs: the recorded sounds by name, a synth preset by its role
  const gm = (id, own) => own[id] ?? GM_SYNTH[id] ?? GM_ROLE[(SYNTHS[id] || [])[1]] ?? 0;
  const programs = {
    bass: [0xc0, gm(song.band.bass.voice, { finger: 33, pick: 34, upright: 32, synth: 38 }) || 33],
    gtr: [0xc1, { acoustic: 25, nylon: 24, uke: 24, baritone: 24, clean: 27, crunch: 29, heavy: 30 }[song.band.gtr.voice] ?? 25],
    keys: [0xc2, gm(song.band.keys.voice, { piano: 0, moonlight: 0, meta: 0, ep: 4, organ: 16, pad: 89, strings: 48 })],
    synth: [0xc3, gm((song.band.synth || {}).voice, {}) || 80],
  };
  for (const id of ['gtr2','rhythm']) programs[id] = [0xc0+guitars[id], programs.gtr[1]];
  for (const k in programs) tracks[k].push({ tick: 0, bytes: programs[k], order: -1 });
  const names = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', gtr2: 'Second guitar', rhythm: 'Rhythm guitar', keys: 'Keys', synth: 'Synth' };
  const chunks = [track(song.title || 'Song', conductor)];
  for (const k in tracks) if (tracks[k].length > 1 || (k === 'drums' && tracks[k].length)) chunks.push(track(names[k], tracks[k]));
  const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, chunks.length, (PPQ >> 8) & 255, PPQ & 255];
  return new Blob([new Uint8Array([...header, ...chunks.flat()])], { type: 'audio/midi' });
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// ───────────────── saving files ─────────────────

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** A stored (uncompressed) zip of [{name, data: Uint8Array}]. */
function zipBlob(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = new TextEncoder().encode(f.name);
    const crc = crc32(f.data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true); head.setUint16(4, 20, true); head.setUint32(14, crc, true);
    head.setUint32(18, f.data.length, true); head.setUint32(22, f.data.length, true); head.setUint16(26, name.length, true);
    parts.push(new Uint8Array(head.buffer), name, f.data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint32(16, crc, true);
    cd.setUint32(20, f.data.length, true); cd.setUint32(24, f.data.length, true); cd.setUint16(28, name.length, true); cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

let hostDownloads;
async function host() {
  if (hostDownloads !== undefined) return hostDownloads;
  hostDownloads = null;
  try { if (window.claude && window.claude.use) hostDownloads = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]); } catch { hostDownloads = null; }
  return hostDownloads;
}

const HOST_OK = ['json', 'zip', 'txt', 'csv', 'webm', 'mp4'];

/** Save files: a normal download in a browser tab; through the host when embedded. */
async function saveFiles(files, zipName) {
  const d = await host();
  if (d) {
    const single = files.length === 1 && HOST_OK.includes(files[0].name.split('.').pop());
    const name = single ? files[0].name : zipName;
    const blob = single ? files[0].blob : zipBlob(await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) }))));
    return IntervalStore.saveBlob(blob, name, d);
  }
  // inside Claude without the downloads capability, a plain download goes nowhere: say so instead
  if (window.claude && window.claude.use && window.top !== window) throw { code: 'unavailable', message: 'Saving files isn’t switched on for this page yet (it needs the artifact’s “downloads” capability).' };
  let result = 'confirmed';
  for (const f of files) {
    const state = await IntervalStore.saveBlob(f.blob, f.name);
    if (state === 'requested') result = state;
    else if (state !== 'confirmed') return state;
  }
  return result;
}

return { wavBlob, renderWav, renderWavAmped, midiBlob, download, zipBlob, saveFiles };
})();
__mods["rhythms"] = (() => {
// The rhythm library: grooves from across the world, each a starting point for the Rhythm Station.
// One bar per groove, on the metre's own grid: 4/4 and 3/4 in sixteenths (16, 12 steps), 6/8 in sixteenths
// (12), 12/8 in eighth-note triplets (12), 5/4 and 7/4 in sixteenths (20, 28), and 5/8 7/8 9/8 11/8 in
// sixteenths (10, 14, 18, 22). Clave-based Latin and Caribbean grooves follow the usual cut-time
// convention: the whole two-bar clave fits in one bar of sixteenths.
//   swing      the feel the whole band takes on, on the arranger's scale: 0 straight … 1 full triplet
//              (the off-beat lands at 50% + swing/6 of the beat: 0.24 ≈ 54%, 0.48 ≈ 58%, 0.72 ≈ 62%, 1 ≈ 67%)
//   swingUnit  16 when the sixteenths swing (MPC-style hip-hop, go-go, garage); eighths otherwise
// Lanes: K kick, S snare, X side stick, L clap, H hat, O open hat, P pedal hat, R ride, B bell/cowbell,
// C crash, T M F toms, Q tambourine, Y shaker/güiro, Z brush. Velocity: X accent, x, o soft, g ghost.
// A lane can be { s, len } to cycle on its own length (polymeter). Per-step extras (ext, 'LANE:step'):
// c = chance %, n = nudge (% of a step, + is late), e = only every n-th time round, r = repeats.
// Edition 2 (library commission, 28 Nov 2026): swing values rescaled to the arranger's 0..1 scale (the old
// 0.33 "triplet" values played at about 55%), the half-time shuffle and train beat corrected, the cáscara
// corrected to the 2–3 clave it sits on, pocket (late backbeats, ghost-note chance, phrase variations) added
// where players do it, and Balkan, Middle Eastern, Caribbean and polyrhythm grooves added.

const RHYTHM_GENRES = ['Rock', 'Pop', 'Metal & Punk', 'Funk & Soul', 'Hip-hop & R&B', 'Electronic', 'Jazz', 'Blues', 'Country & Folk', 'Latin', 'Brazilian', 'Caribbean', 'African', 'Middle Eastern', 'Balkan & Anatolian', 'Odd time', 'Polyrhythm'];

const G = (id, name, genre, meter, lanes, extra = {}) => ({ id, name, genre, meter, lanes, ...extra });

const RHYTHMS = [
  // ── rock ──
  G('rock8', 'Straight rock', 'Rock', '4/4', { K: 'x.......x.x...x.', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { ext: { 'K:14': { e: 2 } }, note: 'The backbeat everything else is measured against; every second bar the kick pushes into the next. 90–140 bpm' }),
  G('rockopen', 'Rock, open hat', 'Rock', '4/4', { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x...', O: '..............x.' }, { note: 'The open hat on the last off-beat lifts every bar into the next' }),
  G('rock16', 'Sixteenth rock', 'Rock', '4/4', { K: 'x.....x.x.....x.', S: '....x.......x...', H: 'xoxoxoxoxoxoxoxo' }, { note: 'One-handed sixteenths on the hat, accents on the eighths. 80–110 bpm' }),
  G('halftime', 'Half-time', 'Rock', '4/4', { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on three: the bar feels twice as long' }),
  G('motorik', 'Motorik', 'Rock', '4/4', { K: 'x...x...x.x.x...', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The krautrock pulse that never lets go. 120–150 bpm' }),
  G('tomrock', 'Floor-tom rock', 'Rock', '4/4', { K: 'x.....x...x.....', S: '....x.......x...', F: 'x.x.x.x.x.x.x.x.' }, { note: 'Time on the floor tom instead of the hat: big and tribal' }),
  G('grunge', 'Ride-heavy grunge', 'Rock', '4/4', { K: 'x..x..x...x.....', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Ride straight eighths over the snare on two and four. Catch the kick just before two with a short downstroke.' }),
  G('powerballad', 'Power ballad', 'Rock', '4/4', { K: 'x.......x.x.....', S: '....X.......X...', H: 'x...x...x...x...' }, { note: 'Quarter-note hat and a heavy backbeat. 60–80 bpm' }),
  G('rock34', 'Three-four rock', 'Rock', '3/4', { K: 'x.....x.....', S: '....X.......', H: 'x.x.x.x.x.x.' }, { note: 'Play a low chord on one, cut it off on two and answer on the and of two. Let beat three breathe.' }),
  G('sixeightrock', 'Six-eight rock', 'Rock', '6/8', { K: 'x...x.x.....', S: '......X.....', R: 'x.x.x.x.x.x.' }, { note: 'Count ONE two three FOUR five six. Catch the kick on three, then land with the snare on four.' }),
  G('bodiddley', 'Bo Diddley beat', 'Rock', '4/4', { F: 'X..x..x...x.x...', K: 'o...o...o...o...', Y: 'xoxoxoxoxoxoxoxo' }, { swing: 0.48, swingUnit: 16, note: 'The 3–2 clave as rock and roll: floor tom, maracas and a strong swing. 100–130 bpm' }),
  // ── pop ──
  G('fourfloor', 'Four on the floor', 'Pop', '4/4', { K: 'x...x...x...x...', S: '....x.......x...', H: '..x...x...x...x.' }, { note: 'Kick on every beat, hat on every off-beat: disco and dance-pop' }),
  G('popclap', 'Pop clap', 'Pop', '4/4', { K: 'x......x..x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Clap on two and four. Catch the last sixteenth of two with a low note and leave beat three empty.' }),
  G('popshuffle', 'Pop shuffle', 'Pop', '4/4', { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.72, note: 'A straight pattern played with swung eighths (about 62%). 100–130 bpm' }),
  G('tompop', 'Tom-tom pop', 'Pop', '4/4', { K: 'x...x...x...x...', T: '..x...x.....x...', F: 'x.x...x.x.x...x.', L: '....x.......x...' }, { note: 'Keep a chord pulsing on the quarters while the toms move around it. Try answering the low tom on the offbeats.' }),
  G('popballad', 'Pop ballad', 'Pop', '4/4', { K: 'x.........x.....', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Side stick instead of snare, so the voice has room. 60–80 bpm' }),
  // ── metal & punk ──
  G('gallop', 'Gallop', 'Metal & Punk', '4/4', { K: 'x.xxx.xxx.xxx.xx', S: '....X.......X...', R: 'x...x...x...x...' }, { note: 'One eighth and two sixteenths, the horse-hoof figure of classic metal' }),
  G('doublekick', 'Double kick', 'Metal & Punk', '4/4', { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Start with a downstroke on every second kick. Fill the gaps with upstrokes while the snare stays on two and four.' }),
  G('blast', 'Blast beat', 'Metal & Punk', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', C: 'x...x...x...x...' }, { note: 'Kick and snare alternating sixteenths under a crash. Fast, and very loud' }),
  G('chug', 'Half-time chug', 'Metal & Punk', '4/4', { K: 'x.xx...x.x.x....', S: '........X.......', H: 'x...x...x...x...' }, { note: 'Mute the strings and play just the kick pattern. Keep the snare on three clear, then answer on the next sixteenth.' }),
  G('punk8', 'Punk eighths', 'Metal & Punk', '4/4', { K: 'x.x...x.x.x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Count steady eighths. Hit with the kick everywhere except on two and four, where the snare takes over.' }),
  G('skatepunk', 'Skate punk', 'Metal & Punk', '4/4', { K: 'x...x...x...x...', S: '..X...X...X...X.', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on every off-beat, kick on every beat: the polka beat at full tilt' }),
  G('dbeat', 'D-beat', 'Metal & Punk', '4/4', { K: 'x..xx...x..xx...', S: '....x.......x...', C: 'x.x.x.x.x.x.x.x.' }, { note: 'Hardcore\'s driving beat under a wash of crash' }),
  // ── funk & soul ──
  G('funk16', 'Syncopated funk', 'Funk & Soul', '4/4', { K: 'x.x...x...x..x..', S: '....X..g.g..X..g', H: 'xoxoxoxoxoxoxoxo' }, { ext: { 'S:7': { c: 80 }, 'S:9': { c: 70 }, 'S:15': { c: 85 } }, note: 'Ghost notes come and go the way a drummer\'s do. 90–110 bpm' }),
  G('linear', 'Linear funk', 'Funk & Soul', '4/4', { K: 'x..x...x..x.....', S: '....X.g.....X..g', H: '.xo..x..xo.x.xo.' }, { note: 'No two limbs at once' }),
  G('motownbeat', 'Motown backbeat', 'Funk & Soul', '4/4', { K: 'x.x...x.x.x.....', S: 'x...X...x...X...', Q: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on all four beats, tambourine doubling two and four. 110–130 bpm' }),
  G('secondline', 'Second line', 'Funk & Soul', '4/4', { K: 'x..x..x...x..x..', S: '..g.x.gg..g.X.gg', H: 'x...x...x...x...' }, { swing: 0.48, swingUnit: 16, ext: { 'S:6': { c: 75 }, 'S:15': { c: 75 } }, note: 'The New Orleans street-parade beat, sixteenths swung' }),
  G('gogo', 'Go-go', 'Funk & Soul', '4/4', { K: 'x..x...x..x.....', S: '....X.......X...', B: 'x.x.x.x.x.x.x.x.', L: '...x.......x....' }, { swing: 0.72, swingUnit: 16, note: 'Washington DC\'s go-go: cowbell time and heavily swung sixteenths. 90–110 bpm' }),
  G('hshuffle', 'Half-time shuffle (Purdie)', 'Funk & Soul', '4/4', { K: 'x.....x.......x.', S: '.g...g..Xg...g..', H: 'x.o.x.o.x.o.x.o.' }, { swing: 1, note: 'Hats on the first and last note of each triplet, a ghosted snare on the middle one, and the backbeat only on three. 80–100 bpm' }),
  G('pocket', 'Lazy pocket', 'Funk & Soul', '4/4', { K: 'x......x..x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.36, swingUnit: 16, ext: { 'S:4': { n: 8 }, 'S:12': { n: 8 }, 'K:14': { c: 60 } }, note: 'The backbeat sits a hair behind the beat. 80–95 bpm' }),
  G('gospelshout', 'Gospel shout', 'Funk & Soul', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The praise break: everyone on the eighths. Fast' }),
  G('gospel128', 'Gospel 12/8', 'Funk & Soul', '12/8', { K: 'x.....x..x.x', S: '...X.....X..', H: 'xooxooxooxoo', Q: '...x.....x..' }, { note: 'Feel four groups of three. Clap with the tambourine on two and four and catch the last eighth before the bar turns.' }),
  // ── hip-hop & r&b ──
  G('boombap', 'Boom bap', 'Hip-hop & R&B', '4/4', { K: 'x......x..x.....', S: '....X.......X..g', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.48, swingUnit: 16, ext: { 'S:4': { n: 10 }, 'S:12': { n: 10 }, 'S:15': { c: 60 } }, note: 'MPC-style swung sixteenths (about 58%) and a snare that lands late. 85–95 bpm' }),
  G('trap', 'Trap hats', 'Hip-hop & R&B', '4/4', { K: 'x......x..x.....', S: '........X.......', L: '........x.......', H: 'x.x.x.xxx.x.x.xx' }, { ext: { 'H:6': { r: 3 }, 'H:14': { r: 4 } }, note: 'Half-time snare, rolled hats. 130–150 bpm' }),
  G('lofi', 'Lo-fi', 'Hip-hop & R&B', '4/4', { K: 'x.......x.x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.42, ext: { 'S:4': { n: 8 }, 'S:12': { n: 8 } }, note: 'Lazy swung eighths and a late snare. 70–90 bpm' }),
  G('slowjam', 'Slow jam', 'Hip-hop & R&B', '4/4', { K: 'x.......x..x....', S: '....X.......X...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { ext: { 'S:4': { n: 6 }, 'S:12': { n: 6 } }, note: 'Let each chord ring until the snare and clap cut it short. Add a quiet pickup on the last sixteenth of three.' }),
  G('newjack', 'New jack swing', 'Hip-hop & R&B', '4/4', { K: 'x.....x...x.x...', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo' }, { swing: 0.85, swingUnit: 16, note: 'Hard-swung sixteenths on the hat, clap and snare together. 100–115 bpm' }),
  G('drill', 'Drill', 'Hip-hop & R&B', '4/4', { K: 'x.....x...x.....', S: '........X.....g.', H: 'x.x.x.xxx.x..xx.' }, { ext: { 'H:6': { r: 3 } }, note: 'Half-time with a snare that pulls late in the bar. 140–145 bpm' }),
  // ── electronic ──
  G('house', 'House', 'Electronic', '4/4', { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' }, { note: '120–128 bpm' }),
  G('techno', 'Techno', 'Electronic', '4/4', { K: 'x...x...x...x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx' }, { note: '125–140 bpm' }),
  G('garage', 'UK garage 2-step', 'Electronic', '4/4', { K: 'x.........x.....', S: '....X.......X...', H: 'xxx.xxx.xxx.xxx.' }, { swing: 0.6, swingUnit: 16, note: 'Swung sixteenths and a kick that skips the third beat. 130–138 bpm' }),
  G('dnb', 'Drum & bass', 'Electronic', '4/4', { K: 'x.........x.....', S: '....X..g....X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Play it near 170' }),
  G('breakbeat', 'Breakbeat', 'Electronic', '4/4', { K: 'x.x.......xx....', S: '....X..x.x..X..x', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Start with the strong snares on two and four. Listen for the two close kicks leading into four before adding the lighter snare replies.' }),
  G('dubstep', 'Half-time wobble', 'Electronic', '4/4', { K: 'x......x........', S: '........X.......', H: 'x...x...x...x...' }, { note: 'Near 140, felt at 70' }),
  G('synthwave', 'Synthwave', 'Electronic', '4/4', { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Hold a bass note against four even kicks. Change chords every other bar and play a shorter answer on the snare hits, two and four.' }),
  G('electro', 'Electro', 'Electronic', '4/4', { K: 'x.....x...x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Leave two and four to the clap. Play the bass on one, the and of two and the and of three.' }),
  // ── jazz ──
  G('swingride', 'Swing ride', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o...o...o...o...', S: '......g.......g.' }, { swing: 1, ext: { 'S:6': { c: 35 }, 'S:14': { c: 35 } }, note: 'Ding, ding-a ding, hi-hat on two and four, and a snare that comps now and then. 120–200 bpm' }),
  G('bebop', 'Bebop comping', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', S: '......g...g...x.', K: '..........x.....' }, { swing: 1, ext: { 'S:10': { c: 60 }, 'K:10': { c: 60 } }, note: 'Sing the long and short ride notes, then comp between them. Listen for the quiet snare behind the ride.' }),
  G('brushes', 'Brush ballad', 'Jazz', '4/4', { Z: 'x.x.x.x.x.x.x.x.', K: 'x.......x.......', X: '....o.......o...' }, { swing: 1, note: 'Brush sweeps, a feathered kick, a soft two and four. 60–90 bpm' }),
  G('jazzwaltz', 'Jazz waltz', 'Jazz', '3/4', { R: 'x...x.x.x...', P: '....x...x...', K: 'o...........' }, { swing: 1, note: 'Follow the pedal hat on two and three. Slip a chord onto the swung and of two and release it on three.' }),
  G('takefive', 'Five, 3 + 2', 'Jazz', '5/4', { R: 'x...x.x.x...x.x.x...', K: 'x...........x.......', X: '........x.......x...' }, { swing: 0.72, note: 'The jazz five, in the spirit of the famous one' }),
  // ── blues ──
  G('shuffle', 'Blues shuffle', 'Blues', '4/4', { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 1, note: 'Long-short triplet eighths. 80–130 bpm' }),
  G('texas', 'Texas shuffle', 'Blues', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { swing: 1, note: 'Count each beat in three. Play the first and third triplets with the kick and ride. Accent two and four with the snare while the offbeats stay light.' }),
  G('slowblues', 'Slow blues', 'Blues', '12/8', { K: 'x.....x..x..', S: '...X.....X..', H: 'xxxxxxxxxxxx' }, { note: '50–70 bpm, four big beats of three' }),
  // ── country & folk ──
  G('twostep', 'Two-step', 'Country & Folk', '4/4', { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Alternate root and fifth on the kicks. Answer each bass note with a short chord on the side stick.' }),
  G('train', 'Train beat', 'Country & Folk', '4/4', { K: 'x.......x.......', S: 'ooooXoooooooXooo' }, { note: 'Sixteenths on the snare, soft inside, accents on two and four. Lovely with the brush kit. 100–160 bpm' }),
  G('bluegrass', 'Bluegrass', 'Country & Folk', '4/4', { K: 'x.......x.......', S: '....x.......x...', Z: 'xxxxxxxxxxxxxxxx' }, { note: 'Play bass on one and three and chop a chord on two and four. Let the brushes carry the sixteenths between them.' }),
  G('waltz', 'Waltz', 'Country & Folk', '3/4', { K: 'x...........', X: '....x...x...', H: 'x.x.x.x.x.x.' }, { note: 'Play a single bass note on one. Two shorter chords with the side stick complete the bar.' }),
  G('jig', 'Jig', 'Country & Folk', '6/8', { K: 'x.....x.....', M: 'x.o.o.x.o.o.', Y: 'x.x.x.x.x.x.' }, { note: 'Bodhrán-style, two lilting groups of three' }),
  G('sixeight', 'Six-eight ballad', 'Country & Folk', '6/8', { K: 'x...........', S: '......x.....', H: 'x.x.x.x.x.x.' }, { note: 'Rock between the kick on one and the snare on four. Pick three even notes into each landing.' }),
  // ── latin ──
  G('son32', 'Son clave 3–2', 'Latin', '4/4', { X: 'x..x..x...x.x...', K: '...x.......x....', H: 'o.o.o.o.o.o.o.o.' }, { note: 'The whole clave in one bar (cut time): count it in two' }),
  G('rumbaclave', 'Rumba clave', 'Latin', '4/4', { X: 'x..x...x..x.x...', K: 'x..x....x..x....' }, { note: 'Like son clave with the third note pushed late' }),
  G('salsa', 'Salsa cáscara', 'Latin', '4/4', { X: '..x.x...x..x..x.', B: '.x.xx.x.x.x.xx.x', K: '...x.......x....', M: '......x.......x.' }, { note: '2–3 clave on the side stick, cáscara on the bell (a timbalero plays it on the shell), tumbao on the tom' }),
  G('songo', 'Songo', 'Latin', '4/4', { K: '...x.......x..x.', S: '..g.x..g..g.x..g', B: 'x.x.x.x.x.x.x.x.' }, { note: 'Keep time with the bell. Let the bass anticipate two and four by a sixteenth, then add the pickup after four.' }),
  G('mambo', 'Mambo bell', 'Latin', '4/4', { B: 'x.x.x.xxx.x.x.xx', K: '...x.......x....', X: '..x.x...x..x..x.' }, { note: 'Tap quarters under the bell, then follow the kick just before two and four. Keep those anticipations short.' }),
  G('cumbia', 'Cumbia', 'Latin', '4/4', { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.' }, { note: 'The güiro\'s long-short-short and an off-beat bell. 85–100 bpm' }),
  G('tango', 'Habanera', 'Latin', '4/4', { K: 'x..xx.x.x..xx.x.', X: '....x.......x...' }, { note: 'The tango and habanera bass rhythm' }),
  G('rumbaflamenca', 'Rumba flamenca', 'Latin', '4/4', { L: '..x.x...x.x.x...', K: 'x.....x...x.....', X: '....x.......x...' }, { note: 'Palmas on two, three and four, with extra claps on the and of one and the and of three, around a rumba strum' }),
  // ── brazilian ──
  G('samba', 'Samba', 'Brazilian', '4/4', { K: 'x..xx..xx..xx..x', X: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo' }, { note: 'Felt in two, the surdo answering itself' }),
  G('bossa', 'Bossa nova', 'Brazilian', '4/4', { X: 'x..x..x...x..x..', K: 'x..xx..xx..xx..x', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The bossa clave on the rim. 120–140 bpm, felt in two' }),
  G('baiao', 'Baião', 'Brazilian', '4/4', { K: 'x..x....x..x....', Q: 'xoxoxoxoxoxoxoxo', X: '....x.......x...' }, { note: 'The zabumba plays low on one and three, then again a sixteenth before two and four. From north-east Brazil' }),
  // ── caribbean ──
  G('onedrop', 'One drop', 'Caribbean', '4/4', { K: '........X.......', X: '........x.......', H: 'o.x.o.x.o.x.o.x.' }, { swing: 0.3, note: 'Kick and rim together on three, nothing on one. 70–85 bpm' }),
  G('rockers', 'Rockers', 'Caribbean', '4/4', { K: 'x...x...x...x...', X: '........x.......', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The kick walks through all four beats. Catch the side stick on three and play clipped chords on the offbeats.' }),
  G('steppers', 'Steppers', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '........x.......', H: '..x...x...x...x.' }, { note: 'Play short upstrokes with the hat between the four kicks. Leave the snare on three exposed.' }),
  G('ska', 'Ska', 'Caribbean', '4/4', { K: 'x.......x.......', S: '....x.......x...', H: '..x...x...x...x.' }, { note: 'Fast, with the band on every off-beat' }),
  G('dembow', 'Dembow', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '...x..x....x..x.' }, { note: 'The reggaeton riddim. 90–100 bpm' }),
  G('soca', 'Soca', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '....x.......x...', B: '..x...x...x...x.', Y: 'xxxxxxxxxxxxxxxx' }, { note: 'Play the spaces between the kicks with the bell. Keep the shaker running in your head when you drop a chord.' }),
  G('bachata', 'Bachata derecho', 'Caribbean', '4/4', { T: 'X.o.o.o.X.o...o.', M: '............X...', Y: 'x.x.x.x.x.x.x.x.' }, { note: 'Bongos on all eight eighths, accents on one and three and the low drum on four; the güira scrapes evenly. 120–135 bpm' }),
  G('bachatamajao', 'Bachata majao', 'Caribbean', '4/4', { T: 'x...x...x.......', M: '............X...', Y: 'X...X...X...X...' }, { note: 'The chorus feel: everyone drops to the downbeats' }),
  // ── african ──
  G('afrobeat', 'Afrobeat', 'African', '4/4', { K: 'x.....x...x...x.', S: '....x..g.g..x...', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x' }, { swing: 0.24, swingUnit: 16, ext: { 'S:7': { c: 80 }, 'S:9': { c: 70 } }, note: 'In the spirit of Tony Allen: busy hats, loose ghost notes. 100–115 bpm' }),
  G('afrobeats', 'Afrobeats', 'African', '4/4', { K: 'x..x....x..x....', L: '....x.......x...', Y: 'x.xxx.xxx.xxx.xx' }, { note: 'Mute a low string and double the kick just before each clap. Answer high on the next offbeat.' }),
  G('highlife', 'Highlife', 'African', '4/4', { B: 'x.x.xx.x.x.xx.x.', K: 'x.......x.......', X: '....x.......x...' }, { note: 'Hold a steady bass on one and three. Sing the bell part before picking its accents on two high strings.' }),
  G('bembe', 'Six-eight bell', 'African', '12/8', { B: 'x.x.xx.x.x.x', K: 'x.....x.....', Y: 'xoxxoxxoxxox' }, { note: 'The standard bell pattern, seven strokes over twelve' }),
  // ── middle eastern ──
  G('maqsum', 'Maqsum', 'Middle Eastern', '4/4', { K: 'x.......x.......', X: '..x...x.....x...' }, { note: 'Dum tek – tek dum – tek' }),
  G('baladi', 'Baladi', 'Middle Eastern', '4/4', { K: 'x.x.....x.......', X: '......x.....x...' }, { note: 'Dum dum – tek dum – tek: maqsum with a doubled dum' }),
  G('saidi', 'Saidi', 'Middle Eastern', '4/4', { K: 'x.....x.x.......', X: '..x.........x...' }, { note: 'Dum tek – dum dum – tek: the stick-dance rhythm of Upper Egypt' }),
  G('ayyoub', 'Ayyoub', 'Middle Eastern', '4/4', { K: 'x...x...x...x...', X: '...o..x....o..x.' }, { note: 'A 2/4 rhythm played twice a bar: dum – – ka dum – tek –. Hypnotic in zār, fast for dance entrances' }),
  G('malfuf', 'Malfuf', 'Middle Eastern', '4/4', { K: 'x.......x.......', X: '...x..x....x..x.' }, { note: 'A fast 2/4 played twice a bar: dum – – tek – – tek –, a rolling three-three-two' }),
  // ── balkan & anatolian ──
  G('seven223', 'Ruchenitsa, 2 + 2 + 3', 'Balkan & Anatolian', '7/8', { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' }, { note: 'Bulgaria\'s seven: short, short, long' }),
  G('seven322', 'Chetvorno, 3 + 2 + 2', 'Balkan & Anatolian', '7/8', { K: 'x.....x.......', S: '..........x...', H: 'x.x.x.x.x.x.x.' }, { note: 'Long, short, short: Bulgarian chetvorno, Greek kalamatianos' }),
  G('nine', 'Karşılama, 2 + 2 + 2 + 3', 'Balkan & Anatolian', '9/8', { K: 'x...........x.....', S: '....x...x.......x.', H: 'x.x.x.x.x.x.x.x.x.' }, { note: 'The Turkish nine; in Bulgaria the same count is daichovo' }),
  G('kopanitsa', 'Kopanitsa, 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '11/8', { K: 'X.............x.......', S: '........x.........x...', H: 'X.o.X.o.X.o.o.X.o.X.o.' }, { note: 'Quick, quick, slow, quick, quick: the Bulgarian eleven' }),
  G('paidushko', 'Pajduško, 2 + 3', 'Balkan & Anatolian', '5/8', { K: 'X.........', S: '....x.....', H: 'X.o.X.o.o.' }, { note: 'Quick, slow: the Bulgarian "limping" five' }),
  // ── odd time ──
  G('five', 'Five, 3 + 2', 'Odd time', '5/4', { K: 'x.....x.....x.......', S: '........x.......x...', H: 'x.x.x.x.x.x.x.x.x.x.' }, { note: 'Count three beats and then two. The snare closes each group on beats three and five.' }),
  G('sevenfour', 'Seven, 4 + 3', 'Odd time', '7/4', { K: 'x.....x.........x.......x...', S: '........x...........x.......', H: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.' }, { note: 'Play a four-beat phrase, then a three-beat answer. The second group starts with the kick on five.' }),
  G('five8', 'Five-eight, 3 + 2', 'Odd time', '5/8', { K: 'x.........', S: '......x...', H: 'x.x.x.x.x.' }, { note: 'Long, short: the math-rock five' }),
  G('eleven', 'Eleven-eight, 3 + 3 + 3 + 2', 'Odd time', '11/8', { K: 'x...........x.........', S: '......x...........x...', H: 'x.x.x.x.x.x.x.x.x.x.x.' }, { note: 'Count three, three, three, two in eighths. Alternate low and high notes at each group start and let the last pair turn the bar.' }),
  // ── polyrhythm ──
  G('hemiola', 'Two against three', 'Polyrhythm', '6/8', { K: 'x.....x.....', B: 'x...x...x...', H: 'x.o.o.x.o.o.' }, { note: 'The kick walks in two, the bell in three: the hemiola at the heart of 6/8 music from West Africa to the Andes' }),
  G('dotted', 'Dotted eighths over four', 'Polyrhythm', '4/4', { K: 'x.......x.......', S: '....x.......x...', R: 'x..x..x..x..x..x' }, { note: 'The ride plays in threes against a backbeat in fours, and resets every bar' }),
  G('sevens', 'Sevens over four', 'Polyrhythm', '4/4', { K: { s: 'x.xx...', len: 7 }, S: '........X.......', H: 'x...x...x...x...' }, { note: 'A seven-sixteenth kick cell against a steady four, the polymetric chug of djent. It comes back round every seven bars' }),
  G('threeoverfour', 'Three over four', 'Polyrhythm', '4/4', { K: 'x.......x.......', S: '....x.......x...', R: { s: 'X...o...o...', len: 12 } }, { note: 'The ride\'s accent repeats every three beats, lands somewhere new each bar, and realigns every three bars' }),
];

// ── more grooves (drum machine v2, 28 Nov 2026) ──
// Variations players reach for within each genre, phrases longer than a bar (`bars`: every lane is that many
// bars long), counting for the odd metres (`groups`, which the Jam page sets as the track's grouping), and a
// Practice shelf of clicks and gap exercises. Same notation as above.
const rep = (s, n) => s.repeat(n);
const dots = (n) => '.'.repeat(n);
// eighths with each group's first accented: [3, 3, 2] -> 'X.x.x.X.x.x.X.x.'
const acc8 = (groups) => groups.map((n) => 'X.' + 'x.'.repeat(n - 1)).join('');
// a hit at each listed step of an n-step bar
const at = (n, steps, c = 'x') => { const a = Array(n).fill('.'); for (const s of steps) a[s] = c; return a.join(''); };

const RHYTHMS_MORE = [
  // ── rock ──
  G('rockcrash', 'Rock, crash on one', 'Rock', '4/4', { C: 'x...............', H: '..x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x.......x.x.....' }, { note: 'The crash marks every downbeat: a chorus that keeps announcing itself' }),
  G('rockphrase', 'Rock, four bars with a fill', 'Rock', '4/4', { C: 'x...............' + dots(48), H: '..x.x.x.x.x.x.x.' + rep('x.x.x.x.x.x.x.x.', 2) + 'x.x.x.x.x.x.....', S: rep('....x.......x...', 3) + '....x.......xx..', T: dots(48) + '..............x.', F: dots(48) + '...............x', K: rep('x.......x.x.....', 3) + 'x.......x.......' }, { bars: 4, note: 'Three bars of time, then two snares and two toms down into the crash' }),
  G('rockpush', 'Rock, kick push', 'Rock', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: rep('....x.......x...', 2), K: 'x.......x.x.....' + 'x.......x.x...x.' }, { bars: 2, note: 'The second bar pushes the kick into the next on the "and" of four' }),
  G('bigchorus', 'Big chorus, crash eighths', 'Rock', '4/4', { C: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x.x.x.....' }, { note: 'Riding the crash instead of the hat: the wall-of-sound chorus' }),
  G('stomp', 'Stomp, stomp, clap', 'Rock', '4/4', { L: '....X.......X...', K: 'x.x.....x.x.....' }, { note: 'Two stomps and a clap: the stadium chant' }),
  G('surf', 'Surf toms', 'Rock', '4/4', { S: '....X.......X...', F: 'xoxoxoxoxoxoxoxo', K: 'x.......x.......' }, { note: 'Rolling floor-tom sixteenths under the backbeat' }),
  G('rockhalf2', 'Half-time, two bars', 'Rock', '4/4', { O: dots(16) + '..............x.', H: 'x.x.x.x.x.x.x.x.' + 'x.x.x.x.x.x.x...', S: rep('........X.......', 2), K: 'x.........x.....' + 'x.....x...x.....' }, { bars: 2, note: 'Snare on three, the open hat lifting the turn' }),
  // ── pop ──
  G('disco', 'Disco', 'Pop', '4/4', { O: '..x...x...x...x.', H: 'x...x...x...x...', S: '....x.......x...', K: 'x...x...x...x...' }, { note: 'Open hats on every off-beat. 110–125 bpm' }),
  G('doowop', 'Doo-wop triplets', 'Pop', '12/8', { R: 'XxxXxxXxxXxx', S: '...x.....x..', K: 'x.....x.....' }, { note: 'The fifties ballad: triplets on the ride, backbeat on two and four. 50–70 bpm' }),
  G('popballadfill', 'Ballad, two bars with a fill', 'Pop', '4/4', { H: 'x.x.x.x.x.x.x.x.' + 'x.x.x.x.x.x.....', X: '....x.......x...' + '....x...........', S: dots(16) + '............x.xx', K: rep('x.........x.....', 2) }, { bars: 2, note: 'Side-stick verse; the second bar ends on a little snare fill' }),
  G('clappop', 'Clap pop', 'Pop', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), L: rep('....x.......x...', 2), K: 'x..x..x...x.....' + 'x..x..x...x...x.' }, { bars: 2, note: 'A three-three-two kick under claps' }),
  // ── metal & punk ──
  G('revgallop', 'Reverse gallop', 'Metal & Punk', '4/4', { R: 'x...x...x...x...', S: '....X.......X...', K: 'xxx.xxx.xxx.xxx.' }, { note: 'Two sixteenths, then an eighth: the gallop turned around' }),
  G('altgallop', 'Alternating gallops', 'Metal & Punk', '4/4', { R: rep('x...x...x...x...', 2), S: rep('....X.......X...', 2), K: 'x.xxx.xxx.xxx.xx' + 'xxx.xxx.xxx.xxx.' }, { bars: 2, note: 'A bar of forward gallop, a bar reversed' }),
  G('dkmissing', 'Double kick, missing downbeats', 'Metal & Punk', '4/4', { C: dots(16) + 'x...x...x...x...', R: 'x...x...x...x...' + dots(16), S: rep('....X.......X...', 2), K: 'xxxxxxxxxxxxxxxx' + '.xxx.xxx.xxx.xxx' }, { bars: 2, note: 'Sixteenths on the kicks, then a bar that leaves every downbeat to the crash and snare' }),
  G('movingsnare', 'Moving snare, four-bar return', 'Metal & Punk', '4/4', { R: rep('x...x...x...x...', 4), S: '....X.......X...' + '.....X.......X..' + '......X.......X.' + '....X.......X.X.', K: rep('x.x.x.x.x.x.x.x.', 4) }, { bars: 4, note: 'The backbeat slides a sixteenth later each bar and snaps home on the fourth. Count through it' }),
  G('dktriplets', 'Double kick, triplets', 'Metal & Punk', '12/8', { R: 'x..x..x..x..', S: '...X.....X..', K: 'xxxxxxxxxxxx' }, { note: 'Triplet double kick under a heavy two and four' }),
  G('hammerblast', 'Hammer blast', 'Metal & Punk', '4/4', { C: 'x.x.x.x.x.x.x.x.', S: 'x.x.x.x.x.x.x.x.', K: 'x.x.x.x.x.x.x.x.' }, { note: 'Kick, snare and cymbal together on every eighth' }),
  G('bombblast', 'Bomb blast', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: 'x.x.x.x.x.x.x.x.', K: 'xxxxxxxxxxxxxxxx' }, { note: 'Sixteenth kicks under an eighth-note snare' }),
  G('breakdown', 'Breakdown', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: 'x..x..x...x..x..' }, { note: 'Half-time snare on three, the kick locking to the riff. Slow it right down' }),
  G('doom', 'Doom', 'Metal & Punk', '4/4', { C: 'x.......x.......', S: '........X.......', K: 'x.......x.x.....' }, { note: 'Half-time and heavy. 60–75 bpm' }),
  G('groovemetal', 'Groove metal bounce', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '....X.......X...', K: 'x..x..x.x..x..x.' }, { note: 'Follow the three kick attacks in each half bar. Let the cymbal mark the steady quarters while your picking hand plays the gaps.' }),
  G('poppunk', 'Pop punk', 'Metal & Punk', '4/4', { O: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.x...x.x.x...x.' }, { note: 'Washy open hats and a busy kick. 160–200 bpm' }),
  G('thrash', 'Thrash', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '..X...X...X...X.', K: 'x.x.x.x.x.x.x.x.' }, { note: 'Kick eighths, snare on every off-beat: the skank beat with the double bass' }),
  // ── funk & soul ──
  G('ghostfunk', 'Ghost-note funk', 'Funk & Soul', '4/4', { O: '.......x.....x..', H: 'xxxxxxx.xxxxx.xx', S: '....X..g.g.gX..g', K: 'x.x...x...x..x..' }, { note: 'A sixteenth hat that opens twice a bar, ghost notes all round the backbeat' }),
  G('nolafunk', 'New Orleans funk', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X..g..g.X...', K: 'x..x..x...x..x..' }, { swing: 0.24, swingUnit: 16, note: 'Funk with a little second-line lilt' }),
  G('discofunk', 'Disco funk', 'Funk & Soul', '4/4', { O: '..x...x...x...x.', H: 'xx.xxx.xxx.xxx.x', S: '....X.......X...', K: 'x...x...x...x...' }, { note: 'Sixteenth hats that open on every off-beat' }),
  G('stax', 'Memphis soul', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...', S: '....X.......X...', K: 'x.....x.x.......' }, { note: 'Tambourine with the backbeat, the Stax way' }),
  G('funk2', 'Two-bar funk', 'Funk & Soul', '4/4', { H: rep('xoxoxoxoxoxoxoxo', 2), S: '....X..g.g..X..g' + '.g..X..g.g..X...', K: 'x..x..x...x.....' + 'x.x...x...x..x.x' }, { bars: 2, note: 'Question and answer over two bars' }),
  G('fatback', 'Fatback', 'Funk & Soul', '4/4', { H: 'XoxoXoxoXoxoXoxo', S: '....X.......X...', K: 'x.x...x.x.....x.' }, { note: 'Sixteenth hats leaning on each beat' }),
  G('neosoul', 'Neo-soul pocket', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x......x.x....x.' }, { swing: 0.48, swingUnit: 16, ext: { 'S:4': { n: 12 }, 'S:12': { n: 12 }, 'K:7': { n: -8 } }, note: 'The snare behind the beat, the kick a touch early: the drunk pocket' }),
  // ── hip-hop & r&b ──
  G('boombap2', 'Boom bap, two bars', 'Hip-hop & R&B', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: '....X.......X...' + '....X.......X..g', K: 'x......x..x.....' + 'x.x....x..x..x..' }, { bars: 2, swing: 0.48, swingUnit: 16, ext: { 'S:31': { c: 60 } }, note: 'The second bar answers with a busier kick' }),
  G('gfunk', 'G-funk', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', K: 'x......x..x.....' }, { swing: 0.36, swingUnit: 16, note: 'Laid back and bouncing. 85–95 bpm' }),
  G('trap3', 'Trap, triplet rolls', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '........X.......', K: 'x.....x...x.....' }, { ext: { 'H:4': { r: 3 }, 'H:12': { r: 3 }, 'H:14': { r: 2 } }, note: 'Hats that roll in threes. 135–145 bpm' }),
  G('dilla', 'Drunk swing', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x..x..x...' }, { swing: 0.6, swingUnit: 16, ext: { 'K:6': { n: -12 }, 'S:12': { n: 10 } }, note: 'In the spirit of J Dilla: kick early, snare late, sixteenths swung hard' }),
  G('rnb90', 'Nineties R&B', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', S: '....X.......X...', K: 'x..x....x.x.....' }, { swing: 0.36, swingUnit: 16, note: 'Catch the late sixteenth before two. Answer with the kick on the and of three while the clap stays steady.' }),
  // ── electronic ──
  G('deephouse', 'Deep house', 'Electronic', '4/4', { O: '..x...x...x...x.', H: 'xo.oxo.oxo.oxo.o', L: '....x.......x...', K: 'x...x...x...x...' }, { swing: 0.24, swingUnit: 16, note: 'Swung sixteenths, open hats on the off-beats. 118–124 bpm' }),
  G('minimaltechno', 'Minimal techno', 'Electronic', '4/4', { O: '..x...x...x...x.', X: '...x..x....x..x.', K: 'x...x...x...x...' }, { note: 'Kick, rim and an off-beat hat, nothing else. 124–130 bpm' }),
  G('triphop', 'Trip-hop', 'Electronic', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x......x.x......' }, { swing: 0.36, note: 'Slow, heavy and dusty. 80–95 bpm' }),
  G('synthpop', 'Eighties synth-pop', 'Electronic', '4/4', { H: 'xoxoxoxoxoxoxoxo', L: '............x...', S: '....X.......X...', K: 'x.....x.x.......' }, { note: 'Tap the eighths and let the lighter sixteenths pass between them. Notice how the clap singles out beat four.' }),
  G('jungle', 'Chopped break', 'Electronic', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: '....X..x.x..X..x' + '.x..X..x.x....X.', K: 'x.x.......xx....' + '..xx......x.....' }, { bars: 2, note: 'A two-bar break, chopped the jungle way. 165–175 bpm' }),
  G('liquid', 'Liquid drum & bass', 'Electronic', '4/4', { R: 'x.x.x.x.x.x.x.x.', Y: 'xoxoxoxoxoxoxoxo', S: '....X..g....X...', K: 'x.........x.....' }, { note: 'Ride and shaker over the two-step. 170–176 bpm' }),
  G('afrohouse', 'Afro house', 'Electronic', '4/4', { O: '..x...x...x...x.', Y: 'xoxoxoxoxoxoxoxo', L: '....x.......x...', M: '...x..x....x..x.', K: 'x...x...x...x...' }, { note: 'Congas and shakers over four on the floor. 120–124 bpm' }),
  // ── jazz ──
  G('twofeel', 'Two-feel', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o.......o.......' }, { swing: 1, note: 'The bass in half notes, the ride swinging over it' }),
  G('fastswing', 'Up-tempo swing', 'Jazz', '4/4', { R: 'x...x...x...x...', P: '....x.......x...', S: '..........g.....' }, { swing: 1, ext: { 'S:10': { c: 40 } }, note: 'Quarter-note ride for tempos past 240' }),
  G('brushswing', 'Brush swing', 'Jazz', '4/4', { Z: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o...o...o...o...' }, { swing: 1, note: 'Brushes on the snare, swinging like a ride' }),
  G('afrocuban', 'Afro-Cuban six-eight', 'Jazz', '12/8', { B: 'x.x.xx.x.x.x', P: '...x.....x..', K: 'x.....x.....' }, { note: 'The six-eight bell under jazz, as in the Afro-Cuban big bands' }),
  G('jazzwaltzbrush', 'Jazz waltz, brushes', 'Jazz', '3/4', { Z: 'x...x.x.x...', P: '....x...x...', K: 'o...........' }, { swing: 1, note: 'Play a soft chord on one and answer on the swung and of two. Listen for the pedal hat under the brush.' }),
  G('kansascity', 'Kansas City four', 'Jazz', '4/4', { R: 'x...x...x...x...', P: '....x.......x...', K: 'o...o...o...o...' }, { swing: 1, note: 'Four on the floor, feathered: the Basie band’s pulse' }),
  // ── blues ──
  G('doubleshuffle', 'Double shuffle', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: 'o.o.X.o.o.o.X.o.', K: 'x...x...x...x...' }, { swing: 1, note: 'Snare and hat both shuffling, the backbeat cracking through' }),
  G('jumpblues', 'Jump blues', 'Blues', '4/4', { R: 'x...x.x.x...x.x.', S: '....X.......X...', K: 'x...x...x...x...' }, { swing: 1, note: 'Walk with the four kicks. Add a short chord to the swung offbeat after two, then answer after four.' }),
  G('straight8blues', 'Straight-eight blues', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Rock-and-roll eighths under a twelve-bar' }),
  G('boogie', 'Boogie', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x...x...x...x...' }, { swing: 1, note: 'A kick on every beat under the shuffle' }),
  G('slowblues2', 'Slow blues, with a pickup', 'Blues', '12/8', { R: 'xxxxxxxxxxxx' + 'xxxxxxxxx...', S: '...X.....X..' + '...X.....Xx.', F: dots(12) + '...........x', K: rep('x.....x..x..', 2) }, { bars: 2, note: 'Every second bar ends with a snare and floor-tom pickup into the next' }),
  // ── country & folk ──
  G('polka', 'Polka', 'Country & Folk', '2/4', { S: '..x...x.', K: 'x...x...' }, { note: 'Oom-pah: kick on the beat, snare on the off-beat. Fast' }),
  G('countryshuffle', 'Country shuffle, brushes', 'Country & Folk', '4/4', { Z: 'x.x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x.......x.......' }, { swing: 1, note: 'Alternate a low root and fifth with the kick. Keep the strum light enough to hear the shuffled brushes.' }),
  G('folkstomp', 'Folk stomp', 'Country & Folk', '4/4', { Q: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', K: 'x...x...x...x...' }, { note: 'Kick drum and tambourine, everyone clapping on two and four' }),
  G('reel', 'Reel', 'Country & Folk', '4/4', { M: 'X.x.x.x.X.x.x.x.', K: 'x.......x.......' }, { note: 'Bodhrán-style eighths felt in two, for reels and hornpipes' }),
  G('slipjig', 'Slip jig, 3 + 3 + 3', 'Country & Folk', '9/8', { M: 'X.o.o.x.o.o.x.o.o.', K: 'x.....x.....x.....' }, { groups: [3, 3, 3], note: 'Three groups of three: the slip jig’s lilt' }),
  G('waltzbrush', 'Waltz, brushes', 'Country & Folk', '3/4', { Z: 'x...x...x...', X: '....o...o...', K: 'x...........' }, { note: 'Oom-pah-pah, softly' }),
  G('americana', 'Floor-tom Americana', 'Country & Folk', '4/4', { F: 'x...x...x...x...', X: '....x.......x...', K: 'x.......x.......' }, { note: 'Floor tom on the beat under a cross-stick backbeat' }),
  // ── latin ──
  G('chacha', 'Cha-cha-chá', 'Latin', '4/4', { B: 'x...x...x...x...', X: '....x.......x...', M: '............x.x.', K: 'x.......x.......' }, { note: 'The "cha-cha" on four-and, landing on one. 110–125 bpm' }),
  G('tresillo', 'Tresillo, 3 + 3 + 2', 'Latin', '4/4', { H: 'x.x.x.x.x.x.x.x.', X: '....x.......x...', K: 'x..x..x.x..x..x.' }, { note: 'The Cuban three-three-two under half the world’s pop' }),
  G('latinrock', 'Latin rock', 'Latin', '4/4', { B: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', M: '......x.......xx', K: 'x..x..x...x..x..' }, { note: 'Cowbell eighths and congas, Santana-style' }),
  G('tangomarcato', 'Tango marcato', 'Latin', '4/4', { X: '....x.......x...', K: 'X...x...X...x...' }, { note: 'Four heavy beats, the first and third heaviest' }),
  G('clave23', 'Son clave 2–3', 'Latin', '4/4', { H: 'o.o.o.o.o.o.o.o.', X: '..x.x...x..x..x.', K: '...x.......x....' }, { note: 'The clave turned around: the two side first' }),
  // ── brazilian ──
  G('bossabrush', 'Bossa nova, brushes', 'Brazilian', '4/4', { Z: 'xoxoxoxoxoxoxoxo', X: 'x..x..x...x..x..', K: 'x..xx..xx..xx..x' }, { note: 'Brushes swirling under the rim clave' }),
  G('frevo', 'Frevo', 'Brazilian', '4/4', { S: 'XoxoxoxoXoxoxoxo', K: 'x.......x.......' }, { note: 'Recife’s carnival march: snare sixteenths at full tilt. 150 bpm and up' }),
  // ── caribbean ──
  G('onedrop2', 'One drop, two bars with a fill', 'Caribbean', '4/4', { H: rep('o.x.o.x.o.x.o.x.', 2), X: rep('........x.......', 2), S: dots(16) + '............xx.x', K: rep('........X.......', 2) }, { bars: 2, swing: 0.3, note: 'The second bar turns round with a little snare fill' }),
  G('ska2', 'Ska, two bars with a pickup', 'Caribbean', '4/4', { H: rep('..x...x...x...x.', 2), S: '....x.......x...' + '....x.......x.xx', K: rep('x.......x.......', 2) }, { bars: 2, note: 'Off-beat hats and a snare pickup into the top' }),
  // ── african ──
  G('amapiano', 'Amapiano', 'African', '4/4', { Y: 'xoxoxoxoxoxoxoxo', L: '....x.......x...', K: 'x...x...x...x...' }, { swing: 0.3, swingUnit: 16, note: 'Johannesburg’s slow house: shakers and claps, with room for the log drum. 110–115 bpm' }),
  G('afrobeat2', 'Afrobeat, two bars', 'African', '4/4', { O: rep('.......x.......x', 2), H: rep('x.xx.xx.x.xx.xx.', 2), S: '....x..g.g..x...' + '..g.x..g.g..x..g', K: 'x.....x...x...x.' + 'x..x..x...x.....' }, { bars: 2, swing: 0.24, swingUnit: 16, note: 'Two bars that answer each other, Lagos-style' }),
  // ── middle eastern ──
  G('samai', 'Samai thaqil, 3 + 2 + 2 + 3', 'Middle Eastern', '10/8', { X: at(20, [6, 14]), K: at(20, [0, 10, 12]) }, { groups: [3, 2, 2, 3], note: 'The ten-beat rhythm of Ottoman and Arab classical music: dum – – tek – dum dum tek – –' }),
  // ── balkan & anatolian ──
  G('buchimish', 'Buchimish, 2 + 2 + 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '15/8', { H: acc8([2, 2, 2, 2, 3, 2, 2]), S: at(30, [4, 12, 22, 26]), K: at(30, [0, 8, 16]) }, { groups: [2, 2, 2, 2, 3, 2, 2], note: 'A Bulgarian fifteen: four quick, one slow, two quick' }),
  G('krivo', 'Krivo sadovsko, 2 + 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '13/8', { H: acc8([2, 2, 2, 3, 2, 2]), S: at(26, [4, 8, 18, 22]), K: at(26, [0, 12]) }, { groups: [2, 2, 2, 3, 2, 2], note: 'The "crooked" thirteen, with its one long step in the middle' }),
  // ── odd time ──
  G('threethreetwo', 'Eight-eight, 3 + 3 + 2', 'Odd time', '8/8', { H: acc8([3, 3, 2]), S: at(16, [12]), K: at(16, [0, 6]) }, { groups: [3, 3, 2], note: 'Long, long, short: the 3+3+2 of Balkan music and prog rock' }),
  G('teneight', 'Ten-eight, 3 + 3 + 2 + 2', 'Odd time', '10/8', { H: acc8([3, 3, 2, 2]), S: at(20, [12, 16]), K: at(20, [0, 6]) }, { groups: [3, 3, 2, 2], note: 'Count two groups of three, then two groups of two. The kick leads the long groups and the snare leads the short ones.' }),
  G('thirteen', 'Thirteen-eight, 3 + 3 + 3 + 2 + 2', 'Odd time', '13/8', { H: acc8([3, 3, 3, 2, 2]), S: at(26, [18, 22]), K: at(26, [0, 6, 12]) }, { groups: [3, 3, 3, 2, 2], note: 'Play three long groups with the kick and two short ones with the snare. Keep each eighth the same length through the change.' }),
  G('fifteen', 'Fifteen-eight, 4 + 4 + 4 + 3', 'Odd time', '15/8', { H: acc8([4, 4, 4, 3]), S: at(30, [8, 24]), K: at(30, [0, 16]) }, { groups: [4, 4, 4, 3], note: 'Three bars of four eighths and one of three, as one long bar' }),
  G('five23', 'Five, 2 + 3', 'Odd time', '5/4', { H: 'x.x.x.x.x.x.x.x.x.x.', S: at(20, [4, 16]), K: at(20, [0, 8, 10]) }, { groups: [2, 3], note: 'Count two beats and then three. The second kick starts the long group on three, with a pickup on the and.' }),
  G('seven223q', 'Seven-four, 2 + 2 + 3', 'Odd time', '7/4', { H: rep('x.', 14), S: at(28, [4, 12, 24]), K: at(28, [0, 8, 16, 18]) }, { groups: [2, 2, 3], note: 'Count two, two, three. Play low notes on one, three and five. The snare closes each group.' }),
  G('sixfour', 'Six-four, 3 + 3', 'Odd time', '6/4', { H: rep('x.', 12), S: at(24, [8, 20]), K: at(24, [0, 12, 14]) }, { groups: [3, 3], note: 'Two bars of three-four felt as one long bar' }),
  G('five8b', 'Five-eight, 2 + 3', 'Odd time', '5/8', { H: 'X.x.X.x.x.', S: at(10, [4]), K: at(10, [0]) }, { groups: [2, 3], note: 'Short, long' }),
  // ── polyrhythm ──
  G('fourthree', 'Four against three', 'Polyrhythm', '3/4', { R: 'x..x..x..x..', K: 'x...x...x...' }, { note: 'The ride splits the bar in four, the kick in three' }),
  G('fives', 'Fives over four', 'Polyrhythm', '4/4', { H: 'x...x...x...x...', S: '........X.......', K: { s: 'x.xx.', len: 5 } }, { note: 'A five-sixteenth kick cell against a steady four; it realigns every five bars' }),
  G('threetwo', 'Three over two', 'Polyrhythm', '12/8', { B: 'x.x.x.x.x.x.', K: 'x..x..x..x..' }, { note: 'Six against four: the bell in twos, the kick in threes' }),
  G('threesfives', 'Threes and fives', 'Polyrhythm', '4/4', { H: { s: 'x..', len: 3 }, S: '....X.......X...', K: { s: 'x....', len: 5 } }, { note: 'Hat in threes, kick in fives, the backbeat holding it together' }),
  // ── practice ──
  G('pulse4', 'Quarter-note pulse', 'Practice', '4/4', { X: 'X...x...x...x...' }, { note: 'A rim on every beat, the first a little louder' }),
  G('twoandfour', 'Two and four', 'Practice', '4/4', { L: '....x.......x...' }, { note: 'Claps on the backbeat only: you find the one' }),
  G('pulse8', 'Eighth-note pulse', 'Practice', '4/4', { H: 'X.x.x.x.x.x.x.x.' }, { note: 'Play the numbered beats, then switch to the ands without changing tempo. Find one again by the accent.' }),
  G('pulse16', 'Sixteenth-note pulse', 'Practice', '4/4', { H: 'Xoooxoooxoooxooo' }, { note: 'Count one e and a. Mute the string and pick four even strokes, making only the first one loud.' }),
  G('pulse3', 'Triplet pulse', 'Practice', '12/8', { H: 'Xooxooxooxoo' }, { note: 'Fit three even notes into each pulse. Drop the middle note of each group to hear a shuffle.' }),
  G('offbeats', 'Off-beats only', 'Practice', '4/4', { H: '..x...x...x...x.' }, { note: 'Nothing on the beat: you supply it' }),
  G('downbeat', 'One per bar', 'Practice', '4/4', { K: 'X...............' }, { note: 'Only the one: the hardest metronome there is' }),
  G('gap22', 'Gap click: two on, two off', 'Practice', '4/4', { X: rep('X...x...x...x...', 2) + dots(32) }, { bars: 4, note: 'Two bars of click, two of silence. Keep time through the gap' }),
  G('gap31', 'Gap click: three on, one off', 'Practice', '4/4', { X: rep('X...x...x...x...', 3) + dots(16) }, { bars: 4, note: 'Count through the silent fourth bar. Land on the next accent and check whether your last beat rushed or dragged.' }),
  G('gap13', 'Gap click: one on, three off', 'Practice', '4/4', { X: 'X...x...x...x...' + dots(48) }, { bars: 4, note: 'One bar to set the time, three to hold it' }),
  // ── heavy library v1 (1 Dec 2026) ──
  G('dbeat2', 'D-beat, fast count', 'Metal & Punk', '4/4', { O: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x...x.....' }, { note: 'Kick on one, the and of two and the and of three. 180–220 bpm' }),
  G('hctwostep', 'Hardcore two-step', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Kick, snare, two kicks, snare. 160–190 bpm' }),
  G('punkfloor', 'Floor-tom punk', 'Metal & Punk', '4/4', { F: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Eighths on the floor tom instead of the hats: the verse before the chorus opens up' }),
  G('bellgallop', 'Classic metal, ride bell', 'Metal & Punk', '4/4', { B: 'x...x...x...x...', S: '....X.......X...', K: 'x.....x.x.....x.' }, { note: 'Quarter notes on the bell and a plain backbeat while the guitars gallop' }),
  G('metalshuffle', 'Metal shuffle', 'Metal & Punk', '12/8', { R: 'x..x..x..x..', S: '...X.....X..', K: 'x.xx.xx.xx.x' }, { note: 'The gallop in triplets: long, short, long, short on the kick' }),
  G('blasthalf', 'Blast into half-time', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.' + dots(16), C: dots(16) + 'x...x...x...x...', S: '.x.x.x.x.x.x.x.x' + '........X.......', K: 'x.x.x.x.x.x.x.x.' + 'x.xx......x.....' }, { bars: 2, note: 'A bar of blast beat, a bar at half speed. The contrast is the point' }),
  G('doomtoms', 'Tribal doom', 'Metal & Punk', '4/4', { F: 'x..x..x...x.x...', S: '........X.......', K: 'x.......x.......' }, { note: 'The floor tom carries the riff under a half-time snare. 60–80 bpm' }),
  G('stonerswing', 'Stoner swing', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x..x..x...x.x...' }, { swing: 0.16, swingUnit: 16, note: 'A fuzz-rock groove with the sixteenths leaning back. 90–110 bpm' }),
  G('djent3334', 'Djent 3+3+3+3+4', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: 'x..x..x..x..x...' }, { note: 'A kick every three sixteenths, squared off at the end of the bar, under half-time hands' }),
  G('breakdownstops', 'Breakdown with stops', 'Metal & Punk', '4/4', { C: 'x.......x.......' + 'x.......x...x...', S: rep('........X.......', 2), K: 'x..x..x.....x.x.' + 'x..x..x.........' }, { bars: 2, note: 'The second bar leaves a hole where the riff stops dead' }),
  G('fivesoverfour', 'Fives over four', 'Polyrhythm', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: { s: 'x.x..', len: 5 } }, { note: 'A five-sixteenth kick cell under a half-time four. They line up again after five bars' }),
  G('nine2223', 'Nine-eight, 2+2+2+3', 'Odd time', '9/8', { H: 'x.x.x.x.x.x.x.x.x.', S: '....X.......X.....', K: 'x.......x.....x...' }, { groups: [2, 2, 2, 3], note: 'Four beats, the last one stretched by an eighth' }),
];
RHYTHMS.push(...RHYTHMS_MORE);
// the counting the names of the first edition's odd-time grooves give, so choosing one sets it on the track
for (const [id, g] of Object.entries({ seven223: [2, 2, 3], seven322: [3, 2, 2], nine: [2, 2, 2, 3], kopanitsa: [2, 2, 3, 2, 2], paidushko: [2, 3], five: [3, 2], sevenfour: [4, 3], five8: [3, 2], eleven: [3, 3, 3, 2], takefive: [3, 2] })) {
  const r = RHYTHMS.find((x) => x.id === id);
  if (r && !r.groups) r.groups = g;
}
if (!RHYTHM_GENRES.includes('Practice')) RHYTHM_GENRES.push('Practice');

const rhythmById = (id) => RHYTHMS.find((r) => r.id === id) || null;

return { RHYTHM_GENRES, RHYTHMS, rhythmById };
})();
__mods["rhythm"] = (() => {
// app audit v2: the drum machine itself (mountRhythm) is rhythm.js, loaded when Jam's Drums tab opens
// (IntervalBand.loadRhythm); what the Band sheet draws without it (kit names, notes and icons) stays here.
// the kit chooser (Jam › Build › Band): each kit drawn on one 56 x 40 grid in a 1.75 stroke, and described by its sound
const KIT_ABOUT = { punch: 'Deep kick, warm snare, short decay', metal: 'Close and hard, two kick drums: built for speed', drs: 'Balanced, close and clear', rock: 'Big, with the room ringing', tight: 'Dry and punchy', vintage: 'Warm and woolly, seventies', jazz: 'Brushes: soft and swishy',
  virtuosity: 'Natural and detailed, every stroke its own', lofi: 'One old mic over the kit: dusty and boxy',
  e808: 'Booming kick, snappy snare, cowbell', e909: 'Punchy kick and clap, bright hats', e80s: 'Gated snare and falling toms', rbox: 'Small and woody, the first boxes', chip: 'A game console’s noise channel' };
const KIT_NAME = { punch: 'Punch', metal: 'Metal', drs: 'Studio', rock: 'Rock room', tight: 'Tight', vintage: 'Vintage', jazz: 'Brush', virtuosity: 'Virtuosity', lofi: 'Lo-fi', e808: '808', e909: '909', e80s: '80s machine', rbox: 'Rhythm box', chip: '8-bit' };
function kitIcon(id) {
  // one front view on a 56 x 40 grid: hi-hat left, snare, kick, rack tom, cymbal right; each kit changes what tells
  const hat = '<path d="M2 10h10M3 7h8M7 10v27"/>';
  const snare = (y = 22) => `<path d="M9 ${y}h12v4.5H9zM15 ${y + 4.5}V37"/>`;
  const kick = (r = 9, cx = 31) => `<circle cx="${cx}" cy="${37.5 - r}" r="${r}"/>`;
  const tom = (x = 26, w = 10, y = 11) => `<path d="M${x} ${y}h${w}v5.5h-${w}z"/>`;
  const cym = (w = 12, y = 6, x = 48) => `<path d="M${x - w / 2} ${y + 2}q${w / 2}-4.4 ${w} 0M${x} ${y - .2}V38"/>`;
  const art = {
    drs: hat + snare() + kick() + tom() + cym(),
    punch: hat + snare(21) + kick(11) + tom(26, 11, 9) + cym(11),
    rock: hat + snare() + kick(10.5) + tom(22, 8.5, 9) + tom(32, 8.5, 9) + cym(14, 4, 47),
    tight: hat + snare(24) + kick(7, 31) + '<circle class="t" cx="31" cy="31.5" r="2.6"/>' + cym(9, 9),
    // two kick drums side by side
    metal: hat + snare(24) + kick(7.5, 28) + kick(7.5, 43) + tom(30.5, 10, 12) + cym(8, 4, 50),
    vintage: hat + snare() + kick(9.5) + '<path class="t" d="M21.6 29h18.8"/>' + tom(26, 10, 10) + cym(11, 6),
    // a wide kit (two cymbals, a tom either side) and a single old microphone in front of a small kit
    virtuosity: hat + snare() + kick(10) + tom(22, 8.5, 10) + tom(32, 8.5, 10) + cym(12, 5) + cym(9, 9, 42),
    lofi: hat + snare() + kick(8.5) + tom(26, 10, 11) + '<circle class="t" cx="46" cy="20" r="3"/><path class="t" d="M46 23v15"/>',
    jazz: snare(23) + kick(7.5, 31) + cym(14, 5, 47) + '<path d="M12 21L5.5 11.5M18 21l6.5-9.5"/><path class="t" d="M5.5 11.5L2.6 8M5.5 11.5L4.4 7M5.5 11.5L6.6 7.2M24.5 11.5l-1.1-4.5M24.5 11.5l1.1-4.3M24.5 11.5l2.9-3.5"/>',
    // the machines: a box each, told apart by what is on its panel
    e808: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><path d="M10 23h7v7h-7zM19.7 23h7v7h-7zM29.4 23h7v7h-7zM39 23h7v7h-7z"/><circle class="f" cx="11.5" cy="15.5" r="1.7"/><path d="M27 15.5h18"/>',
    e909: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><path d="M9 26h4v5H9zM15.5 26h4v5h-4zM22 26h4v5h-4zM28.5 26h4v5h-4zM35 26h4v5h-4zM41.5 26h4v5h-4z"/><path d="M10 14v6M18 14v6M26 14v6M34 14v6"/><circle class="f" cx="45" cy="16" r="1.7"/>',
    e80s: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><rect class="t" x="9" y="13.5" width="16" height="6" rx="1"/><path d="M31 13v8M36 13v8M41 13v8M46 13v8"/><path d="M9 26h7v5H9zM19 26h7v5h-7zM29 26h7v5h-7zM39 26h7v5h-7z"/>',
    rbox: '<rect x="8" y="12" width="40" height="22" rx="2"/><circle cx="18" cy="23" r="5"/><path d="M18 23l2.8-2.8"/><path d="M28 19h5v4h-5zM36 19h5v4h-5zM28 27h5v4h-5zM36 27h5v4h-5z"/>',
    chip: '<rect x="8" y="11" width="40" height="24" rx="2"/><path d="M14 11V7M20 11V7M26 11V7M32 11V7M38 11V7M44 11V7M14 39v-4M20 39v-4M26 39v-4M32 39v-4M38 39v-4M44 39v-4"/><path class="t" d="M15 27h4v-6h4v6h4v-6h4v6h4v-6h4v6h1"/>',
  }[id] || (/^e|^rbox|^chip/.test(id) ? '<rect x="4" y="9" width="48" height="27" rx="3.5"/>' : '');
  return `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true" focusable="false" class="ivdr-kiticon">${art}</svg>`;
}

let rhythmP = null;
function loadRhythm() {
  if (window.IntervalBand && window.IntervalBand.mountRhythm) return Promise.resolve();
  if (rhythmP) return rhythmP;
  let tries = 0;
  return (rhythmP = new Promise((res, rej) => {
    const go = () => {
      const sc = document.createElement('script');
      sc.src = 'rhythm.js?v=@@HASH:rhythm.js@@';
      sc.onload = () => (window.IntervalBand && window.IntervalBand.mountRhythm ? res() : again(sc));
      sc.onerror = () => again(sc);
      document.head.appendChild(sc);
    };
    const again = (sc) => { sc.remove(); ++tries < 3 ? setTimeout(go, 700 * tries) : (rhythmP = null, rej(new Error('rhythm.js did not load'))); };
    go();
  }));
}
return { kitIcon, KIT_ABOUT, KIT_NAME, loadRhythm };
})();

__mods["interval-bridge"] = (() => {
// The band inside Interval. Exposes window.IntervalBand: the recorded-instrument engine, the arranger,
// the progression library, and a few small calls Interval's own audio layer uses so every note in the
// app (auditions, examples, metronomes, the jam) sounds through the same recorded instruments.
const { Transport, configMessage, studioConfig, clickVoice } = __mods["transport"];
const { beatFromStyle } = __mods["arranger"];
const { kitIcon, KIT_ABOUT, KIT_NAME, loadRhythm } = __mods["rhythm"];
const { STYLES, GTR_VOICES, BASS_VOICES, KEYS_VOICES, KITS, KIT_ALIAS, GTR_PARTS, STRUM_PRESETS, KEYS_PARTS, SYNTH_VOICES, SYNTH_PARTS, SYNTHS, MACHINES, VOICE_GROUPS, VOICE_HIDDEN, VOICE_ALIAS, synthRole, VEL, METERS } = __mods["styles"];
const kitId = (k) => (KITS[k] ? k : KIT_ALIAS[k] || 'drs');
const { STYLE_GENRE } = __mods["genres"];
const { RHYTHMS, RHYTHM_GENRES } = __mods["rhythms"];
const { rn, section, song: makeSong, normalizeSong, TEMPLATES, TEMPLATE_GENRE, defaultBand } = __mods["songs"];
const { renderWav, renderWavAmped, midiBlob, saveFiles } = __mods["exporters"];
const { PROGRESSIONS_LIB, GENRES, RARITY, progById, searchProgressions, hydrateCatalogue } = __mods["progressions"];
const { loadKit, dropKit, kitMessage, RECORDED_KITS, REC_FOR, instMessage } = __mods["kits"];
const { TONICS, chordName, MODES, mod12, tonicPc } = __mods["theory"];
const workletUrl = URL.createObjectURL(new Blob([window.__ENGINE_SRC], { type: 'text/javascript' }));
const transport = new Transport(workletUrl, window.__ENGINE_SRC);

// ── keys and modes: Interval's context ↔ the band's song key ──
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const TONIC_BY_PC = TONICS;
// trust 2 A2: Phrygian dominant is a mode the band plays (SCALES, KEY_SCALE); a spec may name it (a preview, the partner)
const MODE_FROM_SCALE = { major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant', majorPentatonic: 'major', minorPentatonic: 'minor' };
/** Interval scale id for a library mode (Interval has no Phrygian dominant: its home chord reads as a raised third in Phrygian). */
const SCALE_FROM_MODE = { major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant' };
const tonicName = (t) => TONIC_BY_PC[mod12(LETTER_PC[t.letter] + (t.acc || 0))];

// ── the band a jam plays with (persisted) ──
const STORE = 'interval.band.v1';
const DEFAULTS = {
  style: 'pop', energy: 3, countIn: true,
  players: {
    drums: { on: true, kit: 'drs', vol: 0.8 },
    bass: { on: true, voice: 'finger', vol: 0.8 },
    gtr: { on: true, voice: 'acoustic', part: null, vol: 0.75 },
    keys: { on: true, voice: 'piano', part: null, vol: 0.65 },
    synth: { on: false, voice: 'p_air', part: null, vol: 0.6 },
  },
  room: 0.35, followStyle: true,
  songs: {}, songId: null, // songs written here (the band's own format, chords relative to the tonic)
  beats: {}, beatId: null, // the Rhythm Station's own beats; null = the style's groove
  bleed: 0.075, // Brain v2.8 Studio Bleed Matrix (2 ms HPF drum/amp room cross-bleed, persisted via IntervalStore)
  arc: 'flat', // Brain v2.8 EnergyConductor arc ('flat' | 'live' | 'swell' | 'verse-chorus')
  engine: 'v2', // Default unified band engine ('v2' VocabEngine v2 + Partner v2; reversible 'classic' fallback)
};
let pendingWrite = null, withinLock = false;
let writeConflict = null, lastWriteOK = true;
const originals = new WeakMap();
function loadPrefs() {
  if (pendingWrite && !withinLock) return structuredClone(pendingWrite.next);
  const disk = readBand();
  if (globalThis.navigator?.locks || globalThis.IntervalStore?.setJSON) originals.set(disk,JSON.parse(JSON.stringify(disk)));
  return disk;
}
function readBand() {
  try {
    const s = JSON.parse((typeof IntervalStore !== 'undefined' ? IntervalStore.get(STORE) : null) || '{}');
    const out = { ...DEFAULTS, ...s, songs:{...s.songs}, beats:{...s.beats}, players: Object.fromEntries(Object.entries(DEFAULTS.players).map(([k, v]) => [k, { ...v, ...((s.players || {})[k] || {}) }])) };
    // the old synth voices are synth presets now
    for (const k of ['bass', 'keys', 'synth']) if (VOICE_ALIAS[out.players[k].voice]) out.players[k].voice = VOICE_ALIAS[out.players[k].voice];
    if (KIT_ALIAS[out.players.drums.kit]) out.players.drums.kit = KIT_ALIAS[out.players.drums.kit];
    return out;
  } catch { return structuredClone(DEFAULTS); }
}
let prefs = loadPrefs();
// The selected editor belongs to this tab. A different tab can change the
// next startup selection but must never change the destination of an edit.
const drafts = new Map();
const journal = new Map();
const recovered = new Map();
for (const key of globalThis.IntervalStore?.recoveryKeys?.() || []) {
  const entry = IntervalStore.getJSON(key);
  if (entry?.version === 1 && typeof entry.id === 'string' && Array.isArray(entry.song?.sections)
      && !barIssue(entry.song)) recovered.set(key, { ...entry, key, recovered:true, conflict:true });
}
function journalEdit(id, song, base) {
  const key = journal.get(id) || 'iv.songDraft.v1.' + newSongId();
  const record = { version:1, id, song, base, at:Date.now(), revision:newSongId() };
  if (!globalThis.IntervalStore?.setJSON?.(key,record)) return false;
  journal.set(id,key);
  return true;
}
function clearEdit(id) {
  if (journal.has(id)) IntervalStore.remove(journal.get(id));
  journal.delete(id);
}
let activeBase = JSON.stringify(prefs.songs[prefs.songId]);
let activeRevision = prefs._songRev?.[prefs.songId];
function warnDraft(ev) { ev.preventDefault(); ev.returnValue = ''; }
function setDraft(id, draft) {
  const hadDrafts = drafts.size > 0;
  if (draft) {
    draft.recoverable = journalEdit(id, draft.song, draft.base);
    drafts.set(id, draft);
  }
  else drafts.delete(id);
  if (!hadDrafts && drafts.size) globalThis.addEventListener?.('beforeunload', warnDraft);
  if (hadDrafts && !drafts.size) globalThis.removeEventListener?.('beforeunload', warnDraft);
}
function adoptLibrary(next, selected = prefs.songId, refresh = false) {
  const songs = { ...next.songs };
  if (!refresh && selected && prefs.songs[selected]) songs[selected] = prefs.songs[selected];
  else {
    activeBase = JSON.stringify(songs[selected]);
    activeRevision = next._songRev?.[selected];
  }
  for (const [id, draft] of drafts) songs[id] = draft.song;
  prefs = { ...next, songId: selected, songs };
}
function persistBand(next) {
  next._rev = (typeof next._rev === 'number' ? next._rev : 0) + 1;
  try { return IntervalStore.setJSON(STORE, next); } catch { return false; }
}
// Keep synchronous editor reads, but serialize the read/compare/write itself.
// Only the properties changed by this task may replace the latest disk version.
// Song changes compare both content and revision (including delete/recreate).
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function changedKeys(a,b) {
  return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!same(a[k],b[k]));
}
// The editor builds these maps before requesting the lock. Apply only the
// changed beat IDs and mixer controls to the version read inside the lock.
// A changed beat has its own identity. Never combine its steps with another
// edit or let an old deletion remove the new performance.
function mergeSettings(before, next, latest, merged) {
  const issues = [];
  const beatIds = changedKeys(before.beats, next.beats);
  if (beatIds.length) {
    merged.beats = { ...latest.beats };
    for (const id of beatIds) {
      const beat = next.beats[id], live = latest.beats[id];
      if (same(live, beat)) continue;
      if (same(live, before.beats[id])) {
        if (beat) merged.beats[id] = beat;
        else delete merged.beats[id];
      } else if (beat) {
        const key = 'beat-' + newSongId();
        const name = (beat.name || 'Beat') + ' copy';
        merged.beats[key] = { ...beat, name };
        if (next.beatId === id) merged.beatId = key;
        issues.push('This beat changed in another tab. Your edit is saved as “' + name + '”.');
      } else {
        if (latest.beatId === id) merged.beatId = id;
        issues.push('Another tab edited this beat. The newer beat was kept.');
      }
    }
  }
  const players = changedKeys(before.players, next.players);
  if (players.length) {
    merged.players = { ...latest.players };
    for (const part of players) {
      const prev = before.players[part] || {}, patch = next.players[part] || {};
      const player = merged.players[part] = { ...latest.players[part] };
      const conflicts = [];
      for (const field of changedKeys(prev, patch)) {
        if (same(player[field], patch[field])) continue;
        if (!same(player[field], prev[field])) conflicts.push(field);
        else if (Object.hasOwn(patch, field)) player[field] = patch[field];
        else delete player[field];
      }
      if (conflicts.length) {
        const label = ({ gtr:'guitar', keys:'keyboard' })[part] || part;
        issues.push('Another tab changed the ' + label + ' mix. Check its settings and try again.');
      }
    }
  }
  return issues.join(' ');
}
function writeResult(ok, issue) {
  lastWriteOK = ok && !issue;
  if (issue) {
    writeConflict = ok ? issue : 'Couldn’t save the beat or mix. Keep this tab open and try again.';
    emit();
  }
  return lastWriteOK;
}
const locks = globalThis.navigator?.locks;
function exclusive(action) {
  const run = () => {
    withinLock = true;
    try { return action(); } finally { withinLock = false; }
  };
  return locks ? locks.request(STORE,run) : Promise.resolve(run());
}
function finishWrite(batch, refused = false) {
  const { before, next } = batch;
  pendingWrite = null;
  const latest = readBand();
  const ids = changedKeys(before.songs,next.songs);
  const conflicts = ids.filter(id=>!same(latest.songs[id],before.songs[id]) ||
    latest._songRev?.[id] !== before._songRev?.[id]);
  const merged = { ...latest, songs:{...latest.songs}, _songRev:{...latest._songRev} };
  for (const k of changedKeys(before,next)) {
    if (!['songs','beats','players','_rev','_songRev'].includes(k)) merged[k] = next[k];
  }
  const issue = mergeSettings(before, next, latest, merged);
  for (const id of ids) {
    if (next.songs[id]) merged.songs[id] = next.songs[id];
    else delete merged.songs[id];
    merged._songRev[id] = newSongId();
  }
  const ok = !refused && !conflicts.length && persistBand(merged);
  for (const id of batch.touched) {
    if (!ok && ids.includes(id) && next.songs[id]) {
      setDraft(id,{id,song:next.songs[id],base:JSON.stringify(before.songs[id]),revision:before._songRev?.[id],conflict:conflicts.includes(id)});
    } else if (!drafts.has(id)) clearEdit(id);
  }
  if (ok) {
    prefs._songRev = merged._songRev;
    if (ids.includes(prefs.songId)) activeRevision = merged._songRev[prefs.songId];
    if (!same(before.players, next.players)) prefs.players = merged.players;
    if (!same(before.beats, next.beats)) {
      prefs.beats = merged.beats;
      if (merged.beatId !== next.beatId) prefs.beatId = merged.beatId;
    }
  }
  else if (batch.touched.size) emit();
  return writeResult(ok, issue);
}
function writeBand(next) {
  if (!locks || withinLock) {
    const before = originals.get(next);
    if (before) for (const id of changedKeys(before.songs,next.songs))
      next._songRev = {...next._songRev,[id]:newSongId()};
    // Without Web Locks keep the same comparisons for a stale editor. The
    // synchronous fallback cannot make separate processes transactional.
    const issue = before && (!same(before.beats, next.beats) || !same(before.players, next.players))
      ? mergeSettings(before, { ...next }, readBand(), next) : '';
    const ok = persistBand(next);
    writeResult(ok, issue);
    return ok;
  }
  if (!pendingWrite) {
    const before = originals.get(next);
    if (!before) return false;
    const batch = pendingWrite = {before,touched:new Set()};
    batch.done = Promise.resolve().then(()=>exclusive(()=>finishWrite(batch))).catch(()=>pendingWrite === batch && finishWrite(batch,true));
  }
  const batch = pendingWrite;
  for (const id of changedKeys(batch.next?.songs || batch.before.songs,next.songs)) {
    batch.touched.add(id);
    if (next.songs[id]) journalEdit(id,next.songs[id],JSON.stringify(batch.before.songs[id]));
  }
  batch.next = structuredClone(next);
  return true;
}
function settled() {
  if (beatSaveT) { clearTimeout(beatSaveT); flushBeat(); }
  return pendingWrite?.done || Promise.resolve(lastWriteOK);
}
function updatePrefs(mutator, capture) {
  const base = loadPrefs();
  // A delayed beat edit was made against the copy the player saw, which
  // may already predate this read. An existing batch keeps its own base.
  const before = originals.get(base);
  if (before && capture) capture(before);
  const next = mutator(base) || base;
  writeBand(next);
  adoptLibrary(next);
  return prefs;
}
try {
  addEventListener('storage', (ev) => {
    if (ev?.key !== STORE) return;
    const disk = loadPrefs();
    adoptLibrary({ ...prefs, songs: disk.songs, beats: disk.beats });
    emit();
  });
} catch {}

/** A style's usual line-up (an organ for reggae, a nylon guitar for bossa, a drum machine and a synth for synthwave),
 *  keeping which players are on; the synth plays when the style has one. */
function lineup(id, players) {
  const d = defaultBand(STYLES[id] ? id : 'pop');
  const p = structuredClone(players);
  p.gtr.voice = d.gtr.voice; p.gtr.part = null;
  p.keys.voice = d.keys.voice; p.keys.part = null;
  p.bass.voice = d.bass.voice;
  p.drums.kit = d.drums.kit;
  p.synth = { ...(p.synth || DEFAULTS.players.synth), on: d.synth.on, voice: d.synth.voice, part: null };
  return p;
}
/** Take a track's band (who plays, which sounds, how loud) as the band that plays. */
function usePlayers(band) {
  if (!band) return;
  const p = structuredClone(prefs.players);
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const b = band[k];
    if (!b) continue;
    p[k] = { ...p[k], on: b.on !== false, vol: b.vol ?? p[k].vol };
    if (k === 'drums') p[k].kit = kitId(b.kit);
    else { p[k].voice = b.voice || p[k].voice; p[k].part = b.part || null; }
  }
  updatePrefs((b) => { b.players = p; return b; }); emit();
  prefetchPlayers();
}
/** A chosen preset or player starts loading its recordings at once, so Play rarely has to wait. */
function prefetchPlayers() {
  if (samplePolicy !== 'preload' && !transport.playing) return;
  const p = prefs.players;
  setTimeout(() => { try { ensureInsts(p); ensureKits({ drums: { on: p.drums.on, kit: kitId(p.drums.kit) } }); } catch {} }, 0);
}
/** Seconds in a bar of a metre at a tempo (eighth metres count quarter-note tempo). */
function barSeconds(meter, tempo) {
  const m = METERS[meter] || METERS['4/4'];
  return (m.beats * (m.scale || 1) * 60) / tempo;
}
function applyStyle(id) {
  if (!STYLES[id]) return;
  updatePrefs((b) => { b.style = id; if (b.followStyle) b.players = lineup(id, b.players); return b; });
}



/** A one-section song that loops `bars` (Roman numerals, one token per bar). spec.style/players override the saved band. */
function loopSong(spec) {
  const { tonic, scale, tempo, meter, bars, title = 'Jam', style, players } = spec;
  const sid = style || prefs.style;
  const st = STYLES[sid] || STYLES.pop;
  const pl = players || prefs.players;
  const want = meter ? `${meter.n}/${meter.d}` : '4/4';
  const m = st.meters.includes(want) || METERS[want] ? want : st.meters[0];
  const n = bars.length;
  const sec = section('Jam', { bars: rn(bars.join(' ')) }, n >= 4 ? n : n * Math.ceil(4 / n), prefs.energy);
  const s = normalizeSong(makeSong(title, tonicName(tonic), MODE_FROM_SCALE[scale] || 'major', sid, m, [sec], { tempo }));
  if (spec.spice != null) s.spice = spec.spice;
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const p = pl[k], b = s.band[k];
    if (!p) continue;
    b.on = !!p.on; b.vol = p.vol;
    if (k === 'drums') b.kit = kitId(p.kit);
    else { b.voice = p.voice; if (p.part) b.part = p.part; if (p.strum) b.strum = p.strum; }
  }
  if (spec.strum && s.band.gtr) s.band.gtr.strum = spec.strum;
  if (spec.gtrPart && s.band.gtr) s.band.gtr.part = spec.gtrPart;
  s.room = prefs.room;
  s.master = 1.6;
  // band director v1: who shapes each pass of the loop (a function of the pass number; see arrange's `direct`)
  if (typeof spec.director === 'function') s.direct = spec.director;
  // the Rhythm Station's beat, fitted to the style's grid (a triplet style reads a 16th beat in triplets)
  const bid = spec.beatId !== undefined ? spec.beatId : prefs.beatId;
  const beat = bid && prefs.beats[bid];
  if (beat && !spec.preview) {
    const steps = gridFor(sid, m).steps;
    s.patterns = { [bid]: fitBeat(beat, steps) };
    s.sections[0].beat = bid;
  }
  return s;
}

/** Steps per bar for a style in a metre. */
function gridFor(style, meter = '4/4') {
  const s = makeSong('x', 'C', 'major', style, meter, [section('x', { bars: [[{ root: 0, q: 'maj' }]] }, 1, 3)], {});
  const b = beatFromStyle(s, 3, 0);
  const beats = (METERS[meter] || METERS['4/4']).beats;
  return { steps: b.steps, beats, sub: b.steps / beats };
}
/** Re-grid a beat (hits keep their place in time; per-step extras move with them). A coarser grid cannot hold every
 *  hit of a finer one: two hits that land in one cell keep the first, and a pickup that rounds past the end of the
 *  loop takes the last cell if it is free. What that loses is not lost for good: see fitBeat. */
function regrid(beat, steps) {
  const bars = beat.bars || 1, from = beat.steps, n = steps * bars;
  const lanes = {}, ext = {};
  for (const [lane, row] of Object.entries(beat.lanes || {})) {
    const out = new Array(n).fill('.');
    const str = row.s || '';
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '.') continue;
      const j = Math.min(n - 1, Math.round((i / from) * steps));
      if (out[j] === '.') { out[j] = str[i]; const x = (beat.ext || {})[lane + ':' + i]; if (x) ext[lane + ':' + j] = x; }
    }
    lanes[lane] = { ...row, s: out.join(''), len: row.len ? Math.max(1, Math.round((row.len / from) * steps)) : undefined };
  }
  return { ...beat, steps, lanes, ext };
}
// keep the work v1 (trust phase, 4 Dec 2026): a beat that is shown on another grid remembers how it was written.
// `keep` holds the written steps, lanes and extras, and the signature of the converted beat. While the converted beat
// is untouched, going back to the written grid gives back exactly what was written (16 to 8 to 16 loses nothing), and
// a third grid is fitted from the written beat, not from the copy. Once the player edits the converted beat it is
// their newest work: the signature no longer matches and the memory is dropped at the next conversion.
const beatSig = (b) => JSON.stringify([b.steps, b.bars || 1,
  Object.keys(b.lanes || {}).sort().map((k) => [k, b.lanes[k].s || '', b.lanes[k].len || 0, !!b.lanes[k].mute]),
  Object.keys(b.ext || {}).sort().map((k) => [k, b.ext[k]])]);
const beatBare = (b) => { const { keep, ...rest } = b; return rest; };
/** The beat as it was written, if this one is an untouched conversion of it; otherwise the beat itself. */
function beatOrigin(beat) {
  const k = beat && beat.keep;
  if (!k || !k.src || k.sig !== beatSig(beat)) return beat;
  return { ...beatBare(beat), steps: k.src.steps, lanes: k.src.lanes, ext: k.src.ext || {}, meter: k.src.meter || beat.meter };
}
/** `out`, a conversion of `src`, remembering `src` (nothing is kept when the conversion changed nothing). */
function beatKept(src, out) {
  const o = beatBare(out);
  if (beatSig(src) === beatSig(o)) return o;
  return { ...o, keep: { src: { steps: src.steps, lanes: src.lanes, ext: src.ext || {}, meter: src.meter || null }, sig: beatSig(o) } };
}
function fitBeat(beat, steps) {
  if (!beat.steps || beat.steps === steps) return { ...beat, steps: beat.steps || steps };
  const src = beatOrigin(beat);
  if (src !== beat && src.steps === steps) return src;      // back on the grid it was written on: exactly as written
  const bare = beatBare(src), out = regrid(bare, steps);
  // a conversion that comes back the same lost nothing, and needs no memory (quarter notes read in eighths)
  return beatSig(regrid(out, bare.steps)) === beatSig(bare) ? out : beatKept(bare, out);
}

// recorded instruments and kits load when first needed; playback waits for them (no stand-in synth)
const instState = {}, instWait = {}, instOrder = [];
const INST_KEEP = 6; // decoded melodic/rhythm instrument sets held at once before LRU eviction
function touchInst(id) {
  const idx = instOrder.indexOf(id);
  if (idx >= 0) instOrder.splice(idx, 1);
  instOrder.push(id);
}
function dropInstEntry(id) {
  const idx = instOrder.indexOf(id);
  if (idx >= 0) instOrder.splice(idx, 1);
  delete instState[id];
  delete instWait[id];
  delete instHd[id];
  delete hdWait[id];
  transport.dropInst(id);
  transport.post({ type: 'dropInst', id });
}
function evictInsts(protectedIds) {
  while (instOrder.length > INST_KEEP) {
    const idx = instOrder.findIndex((id) => !protectedIds.has(id));
    if (idx < 0) break;
    dropInstEntry(instOrder[idx]);
  }
}
// quality v2 (studio sound): instruments with a studio set, in which every fret of every string has its own recording
// (the standard set stretches one recording over about four frets). The standard set loads first and plays at once;
// the studio set (about 25 MB, 160 MB once decoded) is fetched and decoded behind it and takes its place in the engine.
// quality v3: the DI electric too. Its studio set is all 19 notes the source recorded (the standard one keeps 10 and
// derives the top octave with a pitch shifter), every take of each (four of most, where the standard set has two),
// at 48 kHz with up to 6 s of ring (11 MB, 67 MB once decoded). Same level into the amps, measured.
// quality v4: the bass, the piano and the electric piano. Bass: Black And Blue Basses (every note B0 to E4, four
// dynamics, up to four takes; the standard set has 9 notes). Piano: Salamander's 48 kHz masters, six dynamics (the
// standard set has three). Electric piano: jRhodes3d at full length, five dynamics (the standard set has one, looped).
// Each is level-matched to its standard set by key and velocity (dev/tools/make_hd_set.py.txt).
const HD_INSTS = { acoustic: 'acoustic-hd', nylon: 'nylon-hd', electric: 'electric-hd', bass: 'bass-hd', piano: 'piano-hd', ep: 'ep-hd' };
const instHd = {}, hdWait = {};
const wantHd = (id) => !!(HD_INSTS[id] && window.IntervalQuality && window.IntervalQuality.is('audio', 'studio'));
function upgradeInst(id) {
  if (!wantHd(id) || instHd[id]) return;
  instHd[id] = 'loading';
  // fetched and decoded before the engine's own copy is touched: a failure leaves the standard set playing
  hdWait[id] = instMessage(id, HD_INSTS[id]).then((m) => transport.postInst(id, () => Promise.resolve(m), () => instMessage(id, HD_INSTS[id])))
    .then(() => { instHd[id] = 'ready'; emit(); }, (e) => { instHd[id] = 'missing'; try { console.warn('[interval] studio ' + id + ' not loaded; the standard set plays:', e && e.message); } catch {} });
}
// quality v5 (studio sound): the upright voice gets a real double bass (D. Smolken's, CC0; inst/upright-hd, built by
// dev/tools/make_hd_set.py.txt upright). In Standard the upright voice plays the bass recordings through a modelled
// body, as before; in Studio the double bass loads behind them and the engine knows it as its own instrument
// (`upright`), for that voice only, at the standard upright's level through the engine (tests/quality.py).
let wantUpright = false; // a song has asked for the upright voice in this session
function upgradeUpright() {
  if (!wantHd('bass') || instHd.upright || instState.bass !== 'ready') return;
  instHd.upright = 'loading';
  touchInst('upright');
  transport.postInst('upright', () => instMessage('upright', 'upright-hd'))
    .then(() => { instHd.upright = 'ready'; emit(); }, (e) => { instHd.upright = 'missing'; try { console.warn('[interval] studio upright bass not loaded; the standard upright plays:', e && e.message); } catch {} });
}
try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && e.detail.tier !== 'studio' && instHd.upright) { dropInstEntry('upright'); } }); } catch (e) {}
// band glue v1 (studio sound): the pick voice gets a bass of its own too (Growlybass by Karoryfer Samples, CC0: a Jazz
// Bass with roundwounds, recorded direct; inst/pick-hd, built by dev/tools/make_hd_set.py.txt pick). In Standard the pick
// voice plays the fingered recordings through the engine's pick stage, as before; in Studio this loads behind them
// and the engine knows it as `pick`, for that voice only, level with the standard pick voice (tests/pick_bass.py).
let wantPick = false; // a song has asked for the pick voice in this session
function upgradePick() {
  if (!wantHd('bass') || instHd.pick || instState.bass !== 'ready') return;
  instHd.pick = 'loading';
  touchInst('pick');
  transport.postInst('pick', () => instMessage('pick', 'pick-hd'))
    .then(() => { instHd.pick = 'ready'; emit(); }, (e) => { instHd.pick = 'missing'; try { console.warn('[interval] studio pick bass not loaded; the standard pick bass plays:', e && e.message); } catch {} });
}
try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && e.detail.tier !== 'studio' && instHd.pick) { dropInstEntry('pick'); } }); } catch (e) {}
// Extra rhythm recordings follow the same loading, retry and fallback
// rules as the base instruments. Offline export uses this list too.
function rhythmSets({gtr, bass}) {
  const ids = [], heavy = gtr?.voice === 'heavy';
  if (gtr?.on && (heavy || gtr.voice === 'crunch')) ids.push('chug');
  if (heavy && gtr.on) {
    ids.push('lowgtr', 'strokes');
  }
  if (gtr?.on && (heavy && gtr.duet || gtr.singing)) ids.push('lead-takes');
  if (heavy && bass?.on && bass.voice === 'pick') ids.push('lowpick');
  return ids;
}
const samplePolicy = globalThis.IntervalStore?.get?.('interval.quality.samples') || 'demand';
function ensureInsts(band, waitForHd = false) {
  if (samplePolicy === 'model') return [];
  const out = [];
  const protectedIds = new Set();
  for (const k of ['keys', 'gtr', 'bass', 'synth']) {
    const id = band[k] && REC_FOR[k][band[k].voice];
    if (id && band[k].on) protectedIds.add(id);
  }
  if (band.bass?.on && band.bass.voice === 'upright') protectedIds.add('upright');
  if (band.bass?.on && band.bass.voice === 'pick') protectedIds.add('pick');
  const rhythm = rhythmSets(band);
  for (const id of rhythm) protectedIds.add(id);

  const load = id => {
    touchInst(id);
    // trust 2 A2 (F-062): a recording that failed is tried again by a later start (it stayed missing for the session)
    if (!instState[id] || (instState[id] === 'missing' && (failAt[id] || 0) < startN)) {
      // Only one of the two optional piano banks stays decoded. Retain its
      // compressed bytes so switching back does not make another request.
      const other = id === 'moonlight' ? 'meta' : id === 'meta' ? 'moonlight' : null;
      if (other && instWait[other]) {
        dropInstEntry(other);
      }
      instState[id] = 'loading';
      const job = instWait[id] = transport.postInst(id, () => instMessage(id)).then(() => {
        if (instWait[id] !== job) return; // discarded or reselected during decode
        instState[id] = 'ready'; emit(); upgradeInst(id); if (wantUpright) upgradeUpright(); if (wantPick) upgradePick();
      }, () => {
        if (instWait[id] !== job) return;
        instState[id] = 'missing'; failAt[id] = startN; emit();
      });
    }
    return instWait[id];
  };
  for (const k of ['keys', 'gtr', 'bass', 'synth']) {
    const id = band[k] && REC_FOR[k][band[k].voice];
    if (!id || !band[k].on) continue;
    load(id);
    if (k === 'bass' && band.bass.voice === 'upright') { wantUpright = true; upgradeUpright(); }
    if (k === 'bass' && band.bass.voice === 'pick') { wantPick = true; upgradePick(); }
    // Studio export and the matching rehearsal use the same bank from
    // the first attack. The normal start deadline and fallback still apply.
    out.push(waitForHd && wantHd(id) ? instWait[id].then(() => {
      if (instState[id] === 'ready') { upgradeInst(id); return hdWait[id]; }
    }) : instWait[id]);
  }
  for (const id of rhythm) out.push(load(id));
  evictInsts(protectedIds);
  return out;
}
const kitState = {}, kitWait = {}, kitOrder = [];
// trust 2 A2: the start in which a recording or kit last failed to load; a later start (Play, a preview, the partner)
// tries it again. Not a timer: one start that is still waiting does not fetch it over and over.
const failAt = {};
let startN = 1;
const KIT_KEEP = 2; // recorded kits held decoded at once (plus the percussion pack)
function ensureKit(id) {
  if (samplePolicy === 'model') return Promise.resolve();
  if (!RECORDED_KITS[id]) return Promise.resolve();
  const retry = kitState[id] === 'missing' && (failAt['kit:' + id] || 0) < startN;
  if (kitWait[id] && !retry) { kitOrder.splice(kitOrder.indexOf(id), 1); kitOrder.push(id); return kitWait[id]; }
  if (retry) kitOrder.splice(kitOrder.indexOf(id), 1);
  kitState[id] = 'loading';
  if (!RECORDED_KITS[id].shared) {
    kitOrder.push(id);
    while (kitOrder.length > KIT_KEEP) {
      const old = kitOrder.shift();
      delete kitWait[old]; delete kitState[old];
      dropKit(old); transport.dropInst('kit:' + old); transport.post({ type: 'kitDrop', id: old });
    }
  }
  // kit-bytes v1: sent like a recorded instrument (PCM transferred; a rebuilt engine decodes again from the bytes)
  kitWait[id] = transport.postInst('kit:' + id, () => loadKit(id).then(kitMessage)).then(() => { if (kitWait[id]) kitState[id] = 'ready'; emit(); }).catch(() => { kitState[id] = 'missing'; failAt['kit:' + id] = startN; emit(); });
  return kitWait[id];
}
function ensureKits(band) {
  if (!band.drums || !band.drums.on || !RECORDED_KITS[band.drums.kit]) return [];
  return [ensureKit(band.drums.kit), ensureKit('perc')];
}
/** Everything a band needs, loaded (or failed). Resolves within `ms` either way, so Play never hangs. */
// ── the synth engine (synth engine v1) ──
// synth.js loads into the band's audio thread the first time a song needs one of its sounds (a synth preset on the
// keys, the bass or the synth player, a drum machine, or a stand-in for a keyboard recording that would not load), so a
// first visit does not carry it. Play waits for it as it waits for recordings.
const SYNTH_URL = 'synth.js?v=@@HASH:synth.js@@';
let synthText = null, synthFetch = null, synthJob = null, synthCtx = null;
const isMachine = (k) => !!MACHINES[k] || k === 'electronic';
function needsSynth(band, strings = true) {
  if (!band) return false;
  const sy = (k) => band[k] && band[k].on && !band[k].pack && !!(SYNTHS[band[k].voice] || VOICE_ALIAS[band[k].voice]);
  return (strings && window.IntervalBrain?.physicalStrings && band.gtr?.on && band.gtr.voice === 'heavy' && !band.gtr.pack) || sy('keys') || sy('bass') || sy('synth') || !!(band.drums && band.drums.on && !band.drums.pack && isMachine(band.drums.kit))
    || !!(band.keys && band.keys.on && (band.keys.voice === 'ep' || band.keys.voice === 'strings') && instState[band.keys.voice] === 'missing');
}
/** synth.js as text (for the audio thread and the WAV-export worker); fetched once. */
function fetchSynth() {
  if (!synthFetch) { synthFetch = fetch(SYNTH_URL).then((r) => { if (!r.ok) throw new Error('synth.js ' + r.status); return r.text(); }).then((t) => (synthText = t)); synthFetch.catch(() => { synthFetch = null; }); }
  return synthFetch;
}
const synthLoaded = () => (transport.fallback ? !!window.__makeIVSynth : synthCtx === transport.ctx);
/** The synth engine in the band's audio thread (or beside the main-thread fallback); then the latest settings again, so the
 *  engine takes up the sounds it could not play before. */
function ensureSynth() {
  if (transport.node && synthLoaded()) return Promise.resolve(true);
  if (synthJob) return synthJob;
  synthJob = (async () => {
    const text = await fetchSynth();
    if (!transport.ready) transport.ensure().catch(() => {});
    await transport.ready;
    if (transport.fallback) {
      if (!window.__makeIVSynth) await new Promise((res, rej) => { const el = document.createElement('script'); el.src = SYNTH_URL; el.onload = res; el.onerror = () => rej(new Error('synth.js')); document.head.appendChild(el); });
    } else if (synthCtx !== transport.ctx) { await transport.addModuleText(text); synthCtx = transport.ctx; }
    if (transport.pendingConfig && transport.node) transport.node.port.postMessage(transport.pendingConfig);
    return true;
  })().finally(() => { synthJob = null; });
  return synthJob;
}
function ensureSounds(band, ms = 9000, rigId = null, { offline = false, studioStart = false } = {}) {
  const amp = !offline && window.IntervalAmp && band.gtr && band.gtr.on ? [window.IntervalAmp.prepare(band.gtr.voice, rigId)] : [];
  const all = [...ensureInsts(band, offline || studioStart), ...ensureKits(band), ...amp, ...(needsSynth(band) ? [(offline ? fetchSynth() : ensureSynth()).catch(() => {})] : []), __mods["styles"].ensureTurns()];
  return Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, ms))]);
}
function soundsReady(band, rigId = null) {
  ensureInsts(band); ensureKits(band); __mods["styles"].ensureTurns(); // band polish v1: the fourth-bar turns come with the first play
  const ids = ['keys', 'gtr', 'bass', 'synth'].map((k) => band[k] && band[k].on && REC_FOR[k][band[k].voice]).filter(Boolean).map((id) => instState[id]);
  for (const id of rhythmSets(band)) ids.push(instState[id]);
  if (band.drums.on && RECORDED_KITS[band.drums.kit]) ids.push(kitState[band.drums.kit], kitState.perc);
  if (needsSynth(band) && !(transport.node && synthLoaded())) { fetchSynth().catch(() => {}); return false; }
  if (band.gtr && band.gtr.on && window.IntervalAmp && window.IntervalAmp.needsLoad && window.IntervalAmp.needsLoad(band.gtr.voice, rigId)) return false;
  return __mods["styles"].turnsReady() && (samplePolicy === 'model' || ids.every((x) => x === 'ready' || x === 'missing'));
}
/** Inside the tap: wake audio now, because awaiting the sounds first would lose the user gesture. */
function wake() { try { transport.unlock(); transport.iosMediaChannel(true); transport.ensure().catch(() => {}); } catch {} }
// Ordinary navigation and reading stay silent and fetch no recordings.
let warmedGtr = false, warmedBand = false;
// pc-uke-5: the guitar warmed is the one the instrument in the player's hands sounds (the nylon guitar, the uke), not
// always the steel acoustic: a uke's notes played the modelled string until a voice change happened to load its set
function warmGuitar() { if (warmedGtr) return; warmedGtr = true; let v = 'acoustic'; try { v = singleVoice(); } catch {} ensureInsts({ gtr: { on: true, voice: v }, keys: { on: false }, bass: { on: false } }); }
function warmBand() {
  if (warmedBand) return; warmedBand = true; warmGuitar();
  const p = prefs.players;
  try { ensureInsts({ gtr: p.gtr, keys: p.keys, bass: p.bass }); } catch {}
  ensureKit(kitId(p.drums.kit)); ensureKit('perc');
  // synth.js waits for the first touch or key on Jam, which keeps it out of the first load (Play waits for it as it waits
  // for a recording, and a local 53 KB script is in hand long before a count-in ends)
  const warmSynth = () => { removeEventListener('pointerdown', warmSynth, true); removeEventListener('keydown', warmSynth, true); try { if (needsSynth(prefs.players)) fetchSynth().catch(() => {}); } catch {} };
  addEventListener('pointerdown', warmSynth, { capture: true, passive: true });
  addEventListener('keydown', warmSynth, { capture: true, passive: true });
}
const neckRoute = () => { const h = location.hash; return h === '' || h === '#' || h === '#/' || /^#\/(fretboard|jam|library\/(?!chords\b|terms\b))/.test(h); };
const routeWarm = () => { if (/^#\/jam/.test(location.hash)) warmBand(); else if (neckRoute()) warmGuitar(); };
if (samplePolicy === 'preload') {
  addEventListener('hashchange', routeWarm);
  setTimeout(routeWarm, 600);
}
const listeners = new Set();
const emit = () => listeners.forEach((f) => { try { f(); } catch {} });
// band text v1: the page's copy of this block carries no prose. The build (dev/tools/page.py.txt, band_text) blanks each
// progression's `why` and each groove's `note` and writes them to bandtext.json, about 29 KB that only a sheet or a
// title shows; this fetches it after the first tap and puts it back on the library and the grooves.
// Read from source (the Node tests, a readable build) the rows are whole and nothing is fetched.
let bandTextWait = null, bandCatWait = null, bandCatDone = false, bandTextWhy = null;
function ensureCatalogue() {
  if (bandCatWait) return bandCatWait;
  if (typeof fetch !== 'function' || bandCatDone || PROGRESSIONS_LIB.length >= 160) { bandCatDone = true; return (bandCatWait = Promise.resolve(PROGRESSIONS_LIB.length)); }
  bandCatWait = fetch('band-catalogue.json?v=@@HASH:band-catalogue.json@@').then((r) => { if (!r.ok) throw new Error('band catalogue ' + r.status); return r.json(); }).then((C) => {
    hydrateCatalogue(C);
    if (bandTextWhy) for (const p of PROGRESSIONS_LIB) if (bandTextWhy[p.id]) p.why = bandTextWhy[p.id];
    bandCatDone = true;
    emit();
    return PROGRESSIONS_LIB.length;
  }).catch(() => { bandCatWait = null; return PROGRESSIONS_LIB.length; });
  return bandCatWait;
}
function ensureBandText() {
  if (bandTextWait) return bandTextWait;
  if (typeof fetch !== 'function' || (bandCatDone && PROGRESSIONS_LIB.some((p) => p.why))) return (bandTextWait = Promise.resolve());
  const catP = ensureCatalogue();
  const txtP = fetch('bandtext.json?v=@@HASH:bandtext.json@@').then((r) => { if (!r.ok) throw new Error('band text ' + r.status); return r.json(); }).then((T) => {
    bandTextWhy = T.why || null;
    for (const p of PROGRESSIONS_LIB) if (T.why && T.why[p.id]) p.why = T.why[p.id]; // the library everything reads
    for (const r of RHYTHMS) if (T.note && T.note[r.id]) r.note = T.note[r.id];
    if (T.use) bandUse = Object.assign({}, T.use, { clear: new Set(T.use.clear) });
    emit();
  });
  bandTextWait = Promise.all([catP, txtP]).then(() => {
    if (bandTextWhy) for (const p of PROGRESSIONS_LIB) if (bandTextWhy[p.id] && !p.why) p.why = bandTextWhy[p.id];
    emit();
  }).catch(() => { bandTextWait = null; });
  return bandTextWait;
}
try { for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { ensureBandText(); }, { once: true, capture: true, passive: true }); } catch (e) {}
// band data v1: how often a progression is played, counted in Chordonomicon's 676,000 chord sheets (dev/tools/
// chordonomicon.py.txt writes dev/src/band/use.json; the build folds it into bandtext.json). `useOf` is songs per
// thousand in the band's own genre, or -1 where there is no clear count: a two-chord loop is the same shape as other
// loops in other keys, so only loops of three chords or more are counted (`clear`). The progression sheet orders by it
// and prints it (`useText`). Which of the data set's genres stands for a band comes with the counts (`groups` by the style's
// preset group, `styles` for the styles the data set counts on their own).
let bandUse = null;
const useGenre = (style) => bandUse.styles[style] || bandUse.groups[STYLE_GENRE[style] || (STYLES[style] || {}).genre] || 'all';
function useOf(p, style) {
  if (!bandUse || !p || p.meter || p.countVariant || !bandUse.clear.has(p.id) || !bandUse.use[p.id]) return -1;
  return bandUse.use[p.id][Math.max(0, bandUse.genres.indexOf(useGenre(style)))];
}
function useText(p, style) {
  const u = useOf(p, style), g = u >= 5 && bandUse.genres.indexOf(useGenre(style));
  return u >= 5 ? `Similar changes in about 1 in ${Math.round(1000 / u)} ${g > 0 ? bandUse.genres[g] + ' ' : ''}songs` : '';
}
transport.on(() => emit());

// ── the jam loop ──
let cur = null; // { song, changes: [{bar, half}], bars }
function changesOf(bars) {
  const out = [];
  bars.forEach((tok, b) => { const n = String(tok).split(',').length; for (let h = 0; h < n; h++) out.push({ bar: b, half: h, of: n }); });
  return out;
}

// ── Browser Take Recorder (band mix + optional MiniFuse/mic into 16-bit 48 kHz WAV for REAPER) ──
function encodeTakeWav(chunksL, chunksR, sampleRate = 48000) {
  const totalFrames = chunksL.reduce((s, c) => s + (c ? c.length : 0), 0);
  const dataBytes = totalFrames * 4;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, Math.round(sampleRate), true);
  view.setUint32(28, Math.round(sampleRate) * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);
  let pos = 44;
  for (let ci = 0; ci < chunksL.length; ci++) {
    const l = chunksL[ci], r = chunksR[ci] || l;
    if (!l) continue;
    for (let i = 0; i < l.length; i++) {
      const vl = Math.max(-1, Math.min(1, l[i]));
      const vr = Math.max(-1, Math.min(1, r[i] ?? vl));
      view.setInt16(pos, vl < 0 ? Math.round(vl * 32768) : Math.round(vl * 32767), true);
      view.setInt16(pos + 2, vr < 0 ? Math.round(vr * 32768) : Math.round(vr * 32767), true);
      pos += 4;
    }
  }
  return new Uint8Array(buf);
}

const RECORDER_WORKLET_SRC = `
class IvTakeRecProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.cap = 4096;
    this.pos = 0;
    this.bufL = new Float32Array(this.cap);
    this.bufR = new Float32Array(this.cap);
    this.stopped = false;
    this.port.onmessage = (e) => {
      if (e.data && e.data.flush) {
        this.flush();
        this.stopped = true;
        this.port.postMessage({ flushed: true });
      }
    };
  }
  flush() {
    if (!this.pos) return;
    const l = this.bufL.slice(0, this.pos);
    const r = this.bufR.slice(0, this.pos);
    this.pos = 0;
    this.port.postMessage({ l, r }, [l.buffer, r.buffer]);
  }
  process(inputs) {
    if (this.stopped) return false;
    const inp = inputs[0];
    if (!inp || !inp.length) return true;
    const inL = inp[0];
    const inR = inp[1] || inp[0];
    if (!inL) return true;
    for (let i = 0; i < inL.length; i++) {
      this.bufL[this.pos] = inL[i];
      this.bufR[this.pos] = inR[i];
      this.pos++;
      if (this.pos >= this.cap) this.flush();
    }
    return true;
  }
}
registerProcessor('iv-take-rec', IvTakeRecProcessor);
`;

const recorder = (() => {
  const subs = new Set();
  const loadedCtxs = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  let recording = false, startedAt = 0, sampleRate = 48000, peak = 0;
  let chunksL = [], chunksR = [];
  let mixNode = null, recNode = null, bandTap = null, micStream = null, micSource = null, tickTimer = 0;
  let latest = null, lastError = '';

  const notify = () => {
    const st = getState();
    subs.forEach((f) => { try { f(st); } catch {} });
    try { window.dispatchEvent(new CustomEvent('iv-take', { detail: st })); } catch {}
  };

  function getState() {
    const sec = recording ? Math.max(0, (performance.now() - startedAt) / 1000) : (latest ? latest.seconds : 0);
    return {
      recording,
      seconds: +sec.toFixed(1),
      peak: +peak.toFixed(3),
      hasTake: !!latest,
      error: lastError,
      withMic: !!micStream,
    };
  }

  function clear() {
    if (latest?.url) { try { URL.revokeObjectURL(latest.url); } catch {} }
    latest = null;
    chunksL = [];
    chunksR = [];
    peak = 0;
    lastError = '';
    notify();
  }

  async function ensureWorklet(ctx) {
    if (loadedCtxs && loadedCtxs.has(ctx)) return;
    const blobUrl = URL.createObjectURL(new Blob([RECORDER_WORKLET_SRC], { type: 'application/javascript' }));
    try {
      await ctx.audioWorklet.addModule(blobUrl);
      if (loadedCtxs) loadedCtxs.add(ctx);
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  }

  async function start({ includeMic = true } = {}) {
    if (recording) return getState();
    lastError = '';
    try {
      transport.unlock();
      await transport.ensure();
      const ctx = transport.ctx;
      if (!ctx || !ctx.audioWorklet) throw new Error('AudioWorklet recorder is unavailable in this browser');
      sampleRate = ctx.sampleRate || 48000;
      await ensureWorklet(ctx);

      chunksL = [];
      chunksR = [];
      peak = 0;

      mixNode = ctx.createGain();
      mixNode.gain.value = 1;
      recNode = new AudioWorkletNode(ctx, 'iv-take-rec', {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: 2,
        channelCountMode: 'explicit',
      });
      recNode.port.onmessage = (e) => {
        const d = e.data || {};
        if (d.l && d.r) {
          chunksL.push(d.l);
          chunksR.push(d.r);
          for (let i = 0; i < d.l.length; i += 8) {
            const p = Math.max(Math.abs(d.l[i]), Math.abs(d.r[i]));
            if (p > peak) peak = p;
          }
        }
      };

      bandTap = transport.outputGate || transport.node;
      if (bandTap) bandTap.connect(mixNode);

      if (includeMic && navigator.mediaDevices?.getUserMedia) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          });
          micSource = ctx.createMediaStreamSource(micStream);
          // Connect live input strictly into the capture mixer (never ctx.destination, avoiding feedback)
          micSource.connect(mixNode);
        } catch {
          micStream = null;
          micSource = null;
        }
      }

      mixNode.connect(recNode);
      recording = true;
      startedAt = performance.now();
      tickTimer = setInterval(() => { if (recording) notify(); }, 500);
      notify();
      return getState();
    } catch (err) {
      lastError = (err && err.message) || String(err || 'Recorder failed');
      await stop();
      return getState();
    }
  }

  async function stop() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = 0; }
    if (recNode) {
      await new Promise((resolve) => {
        const prev = recNode.port.onmessage;
        const t = setTimeout(resolve, 180);
        recNode.port.onmessage = (e) => {
          prev && prev(e);
          if (e.data && e.data.flushed) { clearTimeout(t); resolve(); }
        };
        try { recNode.port.postMessage({ flush: true }); } catch { clearTimeout(t); resolve(); }
      });
    }
    try { if (bandTap && mixNode) bandTap.disconnect(mixNode); } catch {}
    try { if (micSource) micSource.disconnect(); } catch {}
    try { if (mixNode) mixNode.disconnect(); } catch {}
    try { if (recNode) recNode.disconnect(); } catch {}
    try { if (micStream) micStream.getTracks().forEach((tr) => tr.stop()); } catch {}
    bandTap = null; micSource = null; mixNode = null; recNode = null; micStream = null;

    const wasRecording = recording;
    recording = false;
    if (wasRecording && chunksL.length) {
      if (latest?.url) { try { URL.revokeObjectURL(latest.url); } catch {} }
      const bytes = encodeTakeWav(chunksL, chunksR, sampleRate);
      const frames = Math.max(0, (bytes.byteLength - 44) / 4);
      const blob = typeof Blob !== 'undefined' ? new Blob([bytes], { type: 'audio/wav' }) : null;
      latest = {
        bytes,
        blob,
        url: blob && typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(blob) : '',
        sampleRate,
        seconds: +(frames / sampleRate).toFixed(2),
        peak: +peak.toFixed(3),
        createdAt: new Date().toISOString(),
      };
    }
    chunksL = [];
    chunksR = [];
    notify();
    return latest;
  }

  function download(name) {
    if (!latest?.blob) return false;
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    const fname = name || `interval-take-${stamp}.wav`;
    if (globalThis.IntervalStore?.saveBlob) {
      globalThis.IntervalStore.saveBlob(latest.blob, fname);
      return true;
    }
    if (typeof document !== 'undefined' && latest.url) {
      const a = document.createElement('a');
      a.href = latest.url;
      a.download = fname;
      document.body.appendChild(a);
      try { a.click(); } finally { setTimeout(() => a.remove(), 500); }
      return true;
    }
    return false;
  }

  return {
    start,
    stop,
    clear,
    download,
    state: getState,
    lastTake: () => latest,
    subscribe: (fn) => { if (typeof fn !== 'function') return () => {}; subs.add(fn); return () => subs.delete(fn); },
    _encodeWav: encodeTakeWav,
  };
})();

