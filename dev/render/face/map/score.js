// A word's own example, including its rests, its kit and the pause between comparisons.
import { T, keyOf } from '../kit.js';
import * as strings from '../sound.js';

const DRUM = { k: 'kick', s: 'snare', h: 'hat', c: 'click', C: 'accent' };
const CENTRE = keyOf(15, 0);

export function score(card, family) {
  const own = card.H?.[family], line = own || card.h;
  if (!line) return [];
  const tokens = line.trim().split(/\s+/);
  const bpm = tokens[0].startsWith('@') ? Number(tokens.shift().slice(1)) : 132;
  const beat = 60 / bpm;
  const shift = family === 'bass' && !own ? -12 : 0, events = [];
  let t = 0;
  for (const token of tokens) {
    if (token === '|') { t += .75 * beat; continue; }
    const [group, length = '1'] = token.split(':'), d = beat * Number(length);
    const notes = [], drums = [];
    for (const name of group.split('+')) {
      if (DRUM[name]) drums.push(DRUM[name]);
      else if (name !== '.') notes.push(T.parseNote(name).midi + shift);
    }
    events.push({ t, d, notes, drums });
    t += d;
  }
  return events;
}

// Keep just five strikes, from the same recordings as rhythm/play.js.
// A decoder may trim MP3 padding differently. Find the band's alignment mark first.
const kits = new Map();
const lane = { kick: 'K', snare: 'S', hat: 'H', click: 'W', accent: 'W' };
async function cuts(file) {
  const get = async ext => {
    const r = await fetch('kits/' + file + '.' + ext);
    if (!r.ok) throw Error('Missing kit ' + file);
    return ext === 'json' ? r.json() : r.arrayBuffer();
  };
  const [meta, bytes] = await Promise.all([get('json'), get('mp3')]);
  const bank = await new OfflineAudioContext(2, 128, meta.sr).decodeAudioData(bytes);
  const left = bank.getChannelData(0);
  let peak = meta.mark;
  for (let i = meta.mark - 3000; i < meta.mark + 3000; i++) {
    if (Math.abs(left[i]) > Math.abs(left[peak])) peak = i;
  }
  const clips = {};
  for (const name of file === 'click' ? ['click', 'accent'] : ['kick', 'snare', 'hat']) {
    const v = name === 'accent' ? .9 : .75;
    const choices = meta.zones.filter(z => z.lane === lane[name] && !!z.accent === (name === 'accent'));
    const z = choices.reduce((a, b) => Math.abs(a.v - v) < Math.abs(b.v - v) ? a : b);
    const start = z.start + peak - meta.mark;
    const buffer = new AudioBuffer({ length: z.len, sampleRate: meta.sr, numberOfChannels: bank.numberOfChannels });
    for (let i = 0; i < bank.numberOfChannels; i++) buffer.copyToChannel(bank.getChannelData(i).subarray(start, start + z.len), i);
    // Keep rhythm/play.js's balance between the hat and the drums. A click
    // at preview level measured 18 dB below the mixed pickup example (RMS).
    const level = 1.12 * (name === 'hat' ? 1.8 : 1) * v / z.v;
    clips[name] = { buffer, level };
  }
  return clips;
}
function clip(name) {
  const file = lane[name] === 'W' ? 'click' : 'tight';
  if (!kits.has(file)) kits.set(file, cuts(file).catch(e => { kits.delete(file); throw e; }));
  return kits.get(file).then(clips => clips[name]);
}

// Pick the closest string recording, even if the score lies beyond this neck.
// sound.play damps the previous note on the same string. As in stage.soundOne,
// string IDs also work as separate voices, so six notes survive on a four-string bass.
function plucks({ t, d, notes }, inst) {
  const used = new Set();
  return notes.map((midi, i) => {
    if (i === inst.n) used.clear();
    const cost = s => {
      const fret = midi - inst.midi[s], first = Math.max(inst.starts?.[s] || 0, inst.capo || 0);
      return 100 * Math.max(0, first - fret, fret - inst.frets) + Math.abs(fret - first);
    };
    const choices = Array.from({ length: inst.n }, (_, s) => s).filter(s => !used.has(s));
    const s = choices.reduce((a, b) => cost(a) < cost(b) ? a : b);
    used.add(s);
    return { s: i < inst.n ? String(s) : s, midi, f: midi - inst.midi[s],
      t: t + i * .022, d: Math.max(.4, d * 1.1), v: .7 - i * .03 };
  });
}

export function player(P, sound = strings) {
  let run = null, error = '';
  function stop() {
    if (!run) return;
    clearInterval(run.timer);
    for (const voice of run.voices) sound.stop(voice);
    const now = sound.context().currentTime;
    for (const { source, gain, t } of run.hits) {
      gain.gain.setTargetAtTime(0, now, .003);
      source.stop(t > now ? now : now + .018);
    }
    run = null;
    P.playing();
  }
  async function play(events) {
    stop();
    error = '';
    if (!events.length) return;
    P.open_();
    const mine = run = { voices: [], hits: [] };
    P.playing();
    try {
      const ctx = sound.context(), inst = P.instrument();
      const plucked = events.flatMap(e => plucks(e, inst));
      const struck = events.flatMap(e => e.drums.map(async name => ({ t: e.t, ...await clip(name) })));
      const [drums] = await Promise.all([Promise.all(struck), sound.ready(plucked)]);
      if (run !== mine) return;
      const start = ctx.currentTime + .07;
      let end = start + events.at(-1).t + events.at(-1).d;
      for (const hit of drums) {
        const source = ctx.createBufferSource(), gain = ctx.createGain(), t = start + hit.t;
        source.buffer = hit.buffer;
        gain.gain.value = hit.level;
        source.connect(gain).connect(sound.desk());
        source.start(t);
        mine.hits.push({ source, gain, t });
        end = Math.max(end, t + hit.buffer.duration);
      }
      await Promise.all(plucked.map(async n => {
        const v = await sound.play(CENTRE, n.s, n.f, n.midi, start + n.t, n.v, n.d);
        if (run === mine) mine.voices.push(v);
        else sound.stop(v);
        end = Math.max(end, start + n.t + n.d + .2);
      }));
      if (run !== mine) return;
      P.board().wake();
      mine.timer = setInterval(() => {
        if (run !== mine) return;
        P.board().wake();
        if (sound.heard() >= end) stop();
      }, 30);
    } catch {
      if (run === mine) { error = 'The recording didn’t load.'; stop(); }
    }
  }
  // String light comes from sound.levels. Use the recorded attack for each drum.
  function echo(into) {
    if (!run?.hits.length) return;
    const now = sound.heard();
    for (const { source: { buffer }, t } of run.hits) {
      const i = Math.floor((now - t) * buffer.sampleRate);
      if (i < 0 || i >= buffer.length) continue;
      const samples = buffer.getChannelData(0);
      let peak = 0;
      for (let j = Math.max(0, i - Math.round(.05 * buffer.sampleRate)); j <= i; j++) peak = Math.max(peak, Math.abs(samples[j]));
      into[CENTRE] = Math.max(into[CENTRE], Math.min(1, 2 * peak));
    }
  }
  return { play, stop, echo, get busy() { return !!run; }, get error() { return error; } };
}
