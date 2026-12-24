// Standard MIDI File (Type-1) Writer & Corpus Phrase Reader for VocabEngine v2

const DRUM_GM = {
  K: 36, S: 38, X: 37, H: 42, O: 46, P: 44,
  R: 51, B: 53, C: 49, T: 50, M: 47, F: 43,
  L: 39, Z: 40, Q: 54, Y: 70,
};

function vlq(n) {
  let v = Math.max(0, Math.round(n));
  const out = [v & 0x7f];
  while ((v >>= 7)) out.unshift((v & 0x7f) | 0x80);
  return out;
}

function u32(v) {
  return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
}
function u16(v) {
  return [(v >>> 8) & 255, v & 255];
}

function buildTrack(name, rawEvs) {
  rawEvs.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const bytes = [];
  const nb = Buffer.from(name, 'utf8');
  bytes.push(0, 0xff, 0x03, ...vlq(nb.length), ...nb);
  let last = 0;
  for (const e of rawEvs) {
    const dt = Math.max(0, e.tick - last);
    bytes.push(...vlq(dt), ...e.data);
    last = Math.max(last, e.tick);
  }
  bytes.push(0, 0xff, 0x2f, 0);
  return Buffer.concat([Buffer.from('MTrk'), Buffer.from(u32(bytes.length)), Buffer.from(bytes)]);
}

/**
 * Write Interval canonical/BandProcessor events into a clean multi-track Type-1 .mid buffer.
 */
export function writeMidi(events, tempo = 120, meter = [4, 4], title = 'VocabEngine') {
  const PPQ = 480;
  const secToTick = (t) => Math.max(0, Math.round((t * tempo * PPQ) / 60));
  const usPerQuarter = Math.round(60000000 / tempo);

  const meta = [
    { tick: 0, order: 0, data: [0xff, 0x51, 0x03, (usPerQuarter >> 16) & 255, (usPerQuarter >> 8) & 255, usPerQuarter & 255] },
    { tick: 0, order: 1, data: [0xff, 0x58, 0x04, meter[0], Math.round(Math.log2(meter[1] || 4)), 24, 8] },
  ];

  const buckets = {
    drums: [],
    bass:  [{ tick: 0, order: 0, data: [0xc1, 33] }],
    keys:  [{ tick: 0, order: 0, data: [0xc2, 0] }],
    gtr:   [{ tick: 0, order: 0, data: [0xc3, 27] }],
    gtr2:  [{ tick: 0, order: 0, data: [0xc4, 30] }],
    synth: [{ tick: 0, order: 0, data: [0xc5, 11] }],
  };

  const openGtr = { gtr: new Map(), gtr2: new Map() };

  for (const e of events) {
    if (!Number.isFinite(e.t) || e.t < 0) continue;
    const tick = secToTick(e.t);
    if (e.inst === 'drums' && e.k === 'hit') {
      const note = DRUM_GM[e.p] ?? 36;
      const vel = Math.max(1, Math.min(127, Math.round((e.v || 0.8) * 127)));
      buckets.drums.push({ tick, order: 2, data: [0x99, note, vel] });
      buckets.drums.push({ tick: tick + Math.round(PPQ * 0.15), order: 1, data: [0x89, note, 0] });
    } else if (e.inst === 'bass' && (e.k === 'on' || e.k === 'off')) {
      const note = Math.max(0, Math.min(127, Math.round(e.n)));
      if (e.k === 'on') buckets.bass.push({ tick, order: 2, data: [0x91, note, Math.max(1, Math.min(127, Math.round((e.v || 0.8) * 127)))] });
      else buckets.bass.push({ tick, order: 1, data: [0x81, note, 0] });
    } else if (e.inst === 'keys' && (e.k === 'on' || e.k === 'off')) {
      const note = Math.max(0, Math.min(127, Math.round(e.n)));
      if (e.k === 'on') buckets.keys.push({ tick, order: 2, data: [0x92, note, Math.max(1, Math.min(127, Math.round((e.v || 0.8) * 127)))] });
      else buckets.keys.push({ tick, order: 1, data: [0x82, note, 0] });
    } else if (e.inst === 'synth' && (e.k === 'on' || e.k === 'off') && e.n >= 0) {
      const note = Math.max(0, Math.min(127, Math.round(e.n)));
      if (e.k === 'on') buckets.synth.push({ tick, order: 2, data: [0x95, note, Math.max(1, Math.min(127, Math.round((e.v || 0.8) * 127)))] });
      else buckets.synth.push({ tick, order: 1, data: [0x85, note, 0] });
    } else if ((e.inst === 'gtr' || e.inst === 'gtr2')) {
      const ch = e.inst === 'gtr' ? 3 : 4;
      const b = buckets[e.inst];
      const map = openGtr[e.inst];
      if (e.k === 'pluck') {
        const note = Math.max(0, Math.min(127, Math.round(e.n)));
        const vel = Math.max(1, Math.min(127, Math.round((e.v || 0.8) * 127)));
        if (map.has(e.s)) {
          b.push({ tick: Math.max(0, tick - 2), order: 1, data: [0x80 | ch, map.get(e.s), 0] });
        }
        map.set(e.s, note);
        b.push({ tick, order: 2, data: [0x90 | ch, note, vel] });
      } else if (e.k === 'damp') {
        const list = e.s < 0 ? [...map.keys()] : [e.s];
        for (const s of list) {
          if (map.has(s)) {
            b.push({ tick, order: 1, data: [0x80 | ch, map.get(s), 0] });
            map.delete(s);
          }
        }
      }
    }
  }

  const tracks = [buildTrack(title, meta)];
  for (const [k, evs] of Object.entries(buckets)) {
    if (evs.length > 1 || (k === 'drums' && evs.length > 0)) tracks.push(buildTrack(k, evs));
  }

  const hdr = Buffer.concat([Buffer.from('MThd'), Buffer.from(u32(6)), Buffer.from(u16(1)), Buffer.from(u16(tracks.length)), Buffer.from(u16(PPQ))]);
  return Buffer.concat([hdr, ...tracks]);
}

/**
 * Lightweight Standard MIDI File parser for ingesting local .mid performance corpora
 * (e.g., Jazz Trio DB, Groove MIDI, GuitarSet, Weimar, DadaGP exports).
 */
export function parseMidi(buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (b.toString('ascii', 0, 4) !== 'MThd') throw new Error('Not a MIDI file');
  const format = b.readUInt16BE(8);
  const nTracks = b.readUInt16BE(10);
  const ppq = b.readUInt16BE(12);
  let off = 8 + b.readUInt32BE(4);

  const notes = [];
  const tempos = [];
  for (let tr = 0; tr < nTracks && off < b.length; tr++) {
    if (b.toString('ascii', off, off + 4) !== 'MTrk') break;
    const len = b.readUInt32BE(off + 4);
    let p = off + 8;
    const end = p + len;
    let tick = 0, run = 0;
    const open = new Map();

    const readVlq = () => {
      let val = 0;
      while (p < end) {
        const c = b[p++];
        val = (val << 7) | (c & 0x7f);
        if ((c & 0x80) === 0) break;
      }
      return val;
    };

    while (p < end) {
      tick += readVlq();
      let st = b[p];
      if (st < 0x80) st = run;
      else { p++; if (st < 0xf0) run = st; }

      if (st === 0xff) {
        const type = b[p++];
        const mlen = readVlq();
        if (type === 0x51 && mlen === 3) {
          const us = (b[p] << 16) | (b[p + 1] << 8) | b[p + 2];
          tempos.push({ tick, bpm: 60000000 / us });
        }
        p += mlen;
      } else if (st === 0xf0 || st === 0xf7) {
        p += readVlq();
      } else {
        const type = st & 0xf0;
        const ch = st & 0x0f;
        const d1 = b[p++];
        const d2 = (type === 0xc0 || type === 0xd0) ? 0 : b[p++];
        if (type === 0x90 && d2 > 0) {
          open.set(`${ch}:${d1}`, { tick, midi: d1, vel: d2 / 127, ch, tr });
        } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
          const k = `${ch}:${d1}`;
          const prev = open.get(k);
          if (prev) {
            notes.push({
              beat: prev.tick / ppq,
              dur: Math.max(0.05, (tick - prev.tick) / ppq),
              midi: prev.midi,
              vel: prev.vel,
              ch: prev.ch,
              track: prev.tr,
            });
            open.delete(k);
          }
        }
      }
    }
    off = end;
  }

  notes.sort((a, b) => a.beat - b.beat || a.midi - b.midi);
  return { format, ppq, tempos, notes };
}
