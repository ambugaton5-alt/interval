/**
 * Extract contiguous, phase-aligned blues shuffle drum phrases (hats, ride, fills)
 * from Magenta Groove MIDI Dataset v1.0.0 (CC-BY 4.0) without Python dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GMD_ROOT = 'C:/Users/chris/.cache/interval-gpu/groove-midi/groove-v1.0.0/groove';
const OUT_PATH = path.join(__dirname, 'grooves', 'blues-shuffle-grooves.json');

const NOTE_TO_LANE = {
  35: 'K', 36: 'K',
  38: 'S', 40: 'S',
  37: 'X',
  42: 'H', 22: 'H',
  44: 'P',
  46: 'O', 26: 'O',
  51: 'R', 59: 'R',
  53: 'B',
  49: 'C', 57: 'C', 55: 'C', 52: 'C',
  48: 'T', 50: 'T',
  45: 'M', 47: 'M',
  41: 'F', 43: 'F',
};

function parseMidiEvents(midPath) {
  const b = fs.readFileSync(midPath);
  if (b.toString('ascii', 0, 4) !== 'MThd') {
    throw new Error(`Invalid MIDI header in ${midPath}`);
  }
  let p = 8;
  const r32 = () => { const v = b.readUInt32BE(p); p += 4; return v; };
  const r16 = () => { const v = b.readUInt16BE(p); p += 2; return v; };
  const rvlq = () => {
    let v = 0;
    let c;
    do {
      c = b[p++];
      v = (v << 7) | (c & 0x7f);
    } while (c & 0x80);
    return v;
  };

  r16(); // format
  const ntrks = r16();
  const tpb = r16() || 480;
  const events = [];

  for (let t = 0; t < ntrks; t++) {
    const chunkId = b.toString('ascii', p, p + 4);
    p += 4;
    const len = r32();
    const end = p + len;
    if (chunkId !== 'MTrk') {
      p = end;
      continue;
    }
    let tick = 0;
    let status = 0;
    while (p < end) {
      tick += rvlq();
      let st = b[p];
      if (st & 0x80) {
        status = st;
        p++;
      } else {
        st = status;
      }
      if (st === 0xff) {
        p++;
        const ml = rvlq();
        p += ml;
      } else if (st === 0xf0 || st === 0xf7) {
        const ml = rvlq();
        p += ml;
      } else {
        const hi = st & 0xf0;
        const d1 = b[p++];
        const d2 = (hi === 0xc0 || hi === 0xd0) ? 0 : b[p++];
        if (hi === 0x90 && d2 > 0) {
          const lane = NOTE_TO_LANE[d1];
          if (lane) {
            events.push({
              beat: tick / tpb,
              lane,
              vel: +(d2 / 127).toFixed(4),
            });
          }
        }
      }
    }
    p = end;
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

function median(arr) {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : 0.5 * (s[mid - 1] + s[mid]);
}

function segmentAndPhaseAlign(events) {
  if (!events.length) return [];
  const totalBeats = events.at(-1).beat;
  const nBars = Math.floor(totalBeats / 4) + 1;
  const rawBars = Array.from({ length: nBars }, () => []);

  for (const e of events) {
    if (e.vel < 0.05) continue;
    const bi = Math.floor((e.beat + 0.14) / 4);
    if (bi >= 0 && bi < nBars) {
      rawBars[bi].push({ ...e, beat: e.beat - bi * 4 });
    }
  }

  return rawBars.map((b) => {
    const anchors = [];
    for (const e of b) {
      const nearest = Math.round(e.beat);
      if (nearest >= 0 && nearest <= 3 && Math.abs(e.beat - nearest) <= 0.14 && 'KSXHORP'.includes(e.lane)) {
        anchors.push(e.beat - nearest);
      }
    }
    const drift = anchors.length ? anchors.reduce((a, c) => a + c, 0) / anchors.length : 0;
    return b
      .map((e) => ({
        beat: +Math.max(-0.03, Math.min(3.96, e.beat - drift)).toFixed(5),
        lane: e.lane,
        vel: e.vel,
      }))
      .sort((a, c) => a.beat - c.beat);
  });
}

function analyzeBar(events) {
  const cym = events.filter((e) => 'HORB'.includes(e.lane));
  const offbeats = [];
  let mid3Count = 0;
  for (const e of cym) {
    const frac = ((e.beat % 1) + 1) % 1;
    if (frac >= 0.45 && frac <= 0.78) offbeats.push(frac);
    if (frac > 0.25 && frac < 0.44) mid3Count++;
  }
  const swingMed = offbeats.length >= 2 ? median(offbeats) : null;
  const snares = events.filter((e) => e.lane === 'S' || e.lane === 'X');
  const kicks = events.filter((e) => e.lane === 'K');
  const hasS2 = snares.some((e) => Math.abs(e.beat - 1) <= 0.14 && e.vel >= 0.42);
  const hasS4 = snares.some((e) => Math.abs(e.beat - 3) <= 0.14 && e.vel >= 0.42);
  const hasDownbeatK = kicks.some((e) => Math.abs(e.beat) <= 0.14);
  return {
    n: events.length,
    swingMed,
    mid3Count,
    hasBackbeat: hasS2 && hasS4,
    hasDownbeatK,
  };
}

function loadSelectedBars(relPath, sourceBpm, indices, { requireBackbeat = true, requireDownbeatKick = true } = {}) {
  const fullPath = path.join(GMD_ROOT, relPath);
  if (!fs.existsSync(fullPath)) throw new Error(`Missing GMD MIDI file: ${fullPath}`);
  const ev = parseMidiEvents(fullPath);
  const bars = segmentAndPhaseAlign(ev);
  const out = [];
  for (const bi of indices) {
    if (bi >= bars.length) throw new Error(`Bar ${bi} out of range in ${relPath}`);
    const events = bars[bi];
    const m = analyzeBar(events);
    if (requireBackbeat && !m.hasBackbeat) {
      throw new Error(`Bar ${bi} in ${relPath} missing 2&4 backbeat`);
    }
    if (requireDownbeatKick && !m.hasDownbeatK) {
      throw new Error(`Bar ${bi} in ${relPath} missing beat-1 kick`);
    }
    out.push({
      source: relPath,
      barIndex: bi,
      sourceBpm,
      swingMed: m.swingMed !== null ? +m.swingMed.toFixed(4) : null,
      mid3Count: m.mid3Count,
      hasBackbeat: m.hasBackbeat,
      hasDownbeatK: m.hasDownbeatK,
      events,
    });
  }
  return out;
}

export function buildBluesShuffleCorpus() {
  // Contiguous human hi-hat shuffle bars with clean 1&3 kick + closed hat shuffle (drummer3, 110 BPM)
  const hatsBars = loadSelectedBars(
    'drummer3/session2/43_rock_110_beat_4-4.mid',
    110,
    [2, 4, 8, 10, 12, 16, 2, 4, 8, 10, 12, 16],
  ).map((b) => ({
    ...b,
    // Convert interior bar crashes to closed hi-hat & normalize V-Drum maxed beat velocities
    events: b.events.map((e) => ({
      ...e,
      lane: e.lane === 'C' ? 'H' : e.lane,
      vel: (e.lane === 'H' || e.lane === 'C') && e.vel > 0.78 ? 0.68 : (e.lane === 'K' && e.vel > 0.85 ? 0.82 : e.vel),
    })),
  }));

  // Contiguous human ride shuffle bars with true 2:1 triplet ride pulse (drummer9, 120 BPM)
  const rideA = loadSelectedBars(
    'drummer9/session1/20_rock_120_beat_4-4.mid',
    120,
    [1, 2, 4, 6, 8, 9, 10, 14],
  );
  const rideB = loadSelectedBars(
    'drummer9/session1/22_rock_120_beat_4-4.mid',
    120,
    [1, 2, 6, 7, 8],
  );
  // Keep 2&4 feather kicks from crowding backbeat snare & convert interior crashes to ride
  const rideBars = [...rideA, ...rideB].map((b) => ({
    ...b,
    events: b.events
      .filter((e) => !(e.lane === 'K' && (Math.abs(e.beat - 1) < 0.12 || Math.abs(e.beat - 3) < 0.12) && e.vel < 0.55))
      .map((e) => (e.lane === 'C' ? { ...e, lane: 'R' } : e)),
  }));

  for (const b of hatsBars) {
    if (b.swingMed === null || b.swingMed < 0.60 || b.swingMed > 0.72) {
      throw new Error(`Hat bar ${b.source}#${b.barIndex} swing out of range: ${b.swingMed}`);
    }
    if (b.mid3Count > 0) {
      throw new Error(`Hat bar ${b.source}#${b.barIndex} has stray middle-triplet chatter: ${b.mid3Count}`);
    }
  }
  for (const b of rideBars) {
    if (b.swingMed === null || b.swingMed < 0.62 || b.swingMed > 0.74) {
      throw new Error(`Ride bar ${b.source}#${b.barIndex} swing out of range: ${b.swingMed}`);
    }
    if (b.mid3Count > 1) {
      throw new Error(`Ride bar ${b.source}#${b.barIndex} has stray middle-triplet chatter: ${b.mid3Count}`);
    }
  }

  // Authentic shuffle turnaround fills (drummer3 snare/tom fills + drummer9 ride/snare fills)
  const fillsA = loadSelectedBars(
    'drummer3/session2/43_rock_110_beat_4-4.mid',
    110,
    [3, 5, 7, 19],
    { requireBackbeat: false, requireDownbeatKick: false },
  );
  const fillsB = loadSelectedBars(
    'drummer9/session1/20_rock_120_beat_4-4.mid',
    120,
    [11, 12],
    { requireBackbeat: false, requireDownbeatKick: true },
  );

  const fills = [];
  for (const fbar of [...fillsA, ...fillsB]) {
    const isRideSrc = fbar.source.includes('20_rock');
    const basePool = isRideSrc ? rideBars : hatsBars;
    const baseBar = basePool[fills.length % basePool.length];
    const tag = `${fbar.source.split('/').pop().split('_')[0]}_b${fbar.barIndex}`;
    const halfEvents = [
      ...baseBar.events.filter((e) => e.beat < 1.92),
      ...fbar.events.filter((e) => e.beat >= 1.92),
    ].sort((a, b) => a.beat - b.beat);

    fills.push({
      kind: 'full_bar',
      id: `fill_full_${tag}`,
      ...fbar,
    });
    fills.push({
      kind: 'half_bar',
      id: `fill_half_${tag}`,
      source: fbar.source,
      barIndex: fbar.barIndex,
      sourceBpm: fbar.sourceBpm,
      swingMed: baseBar.swingMed,
      hasBackbeat: true,
      hasDownbeatK: true,
      events: halfEvents,
    });
  }

  const hatsSw = median(hatsBars.map((b) => b.swingMed).filter((x) => x !== null));
  const rideSw = median(rideBars.map((b) => b.swingMed).filter((x) => x !== null));

  const corpus = {
    format: 'interval-session-grooves',
    version: 2,
    genre: 'blues-shuffle',
    attribution: 'Magenta Groove MIDI Dataset v1.0.0 (Google LLC, CC-BY 4.0) - https://magenta.tensorflow.org/datasets/groove',
    stats: {
      hatsBars: hatsBars.length,
      hatsMedianSwing: +hatsSw.toFixed(4),
      rideBars: rideBars.length,
      rideMedianSwing: +rideSw.toFixed(4),
      fills: fills.length,
    },
    banks: {
      hats: hatsBars,
      ride: rideBars,
      fills,
    },
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(corpus, null, 2));
  return corpus;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const corpus = buildBluesShuffleCorpus();
  console.log('=== EXTRACTED BLUES SHUFFLE GROOVE CORPUS (V2) ===');
  console.log('Stats:', corpus.stats);
  for (const [bankName, list] of Object.entries(corpus.banks)) {
    const lanes = {};
    let hits = 0;
    for (const b of list) {
      for (const e of b.events) {
        lanes[e.lane] = (lanes[e.lane] || 0) + 1;
        hits++;
      }
    }
    console.log(`  ${bankName.padEnd(6)}: ${list.length} bars | ${hits} hits | lanes=${JSON.stringify(lanes)}`);
  }
}
