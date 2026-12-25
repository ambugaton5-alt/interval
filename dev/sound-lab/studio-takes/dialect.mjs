// A strict reader for the small two-voice ABC dialect YuE2 is trained on.
// Written from the published format notes (YuE repo, skills/yue2-music/references/abc-editing.md).
// It is not a general ABC parser. Anything outside the dialect is refused, never guessed at.
//
// Times are integers: 1024 ticks to a quarter note, so nothing drifts over a long chart.

export const QUARTER = 1024;
const WHOLE = 4 * QUARTER;
export const LENGTHS = [48, 32, 24, 16, 12, 8, 6, 4, 3, 2, 1];
export const QUALITIES = ['', 'm', 'dim', 'aug', '7', 'maj7', 'm7', 'dim7', 'm7b5', 'sus4', 'sus2', '6', 'm6', '7sus4', 'm(maj7)'];
export const KEYS = new Set([
  'Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#',
  'Abm', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm', 'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'A#m',
]);
export const HEAD = ['V: Vocal clef=treble name="Vocal Melody" snm="Vocal"', 'V: Ins clef=treble name="Ins Melody" snm="Inst."'];

const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAME = '[A-G](?:bb|##|b|#)?';
const esc = s => s.replace(/[()]/g, '\\$&');
const CHORD = new RegExp(`^(${NAME})(${QUALITIES.map(esc).sort((a, b) => b.length - a.length).join('|')})(?:/(${NAME}))?$`);
const TOKEN = /"([^"\n]*)"|\[K:([^\]\n]+)\]|(\^\^|__|\^|_|=)?([A-Ga-gz])([,']*)(\d*)(-?)/y;

export const pcOf = name => (((LETTER[name[0]] + (name.match(/#/g)?.length ?? 0) - (name.slice(1).match(/b/g)?.length ?? 0)) % 12) + 12) % 12;

export function readChord(symbol) {
  const m = CHORD.exec(symbol);
  return m && { symbol, root: pcOf(m[1]), q: m[2], bass: m[3] == null ? null : pcOf(m[3]) };
}

const need = (ok, message) => { if (!ok) throw new SyntaxError(message); };
function meterOf(text) {
  const m = /^([1-9]\d*)\/([1-9]\d*)$/.exec(text);
  need(m, `Meter ${text}`);
  const [n, d] = [+m[1], +m[2]];
  need(d <= 1024 && (d & (d - 1)) === 0, `Meter ${text}`);
  return { n, d, length: WHOLE * n / d };
}

function readBar(body, meter, unit, at, where) {
  const out = { chords: [], notes: 0, keys: [] };
  if (body === 'Z') return out;
  let offset = 0;
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < body.length) {
    const from = TOKEN.lastIndex;
    const m = TOKEN.exec(body);
    need(m, `${where}: cannot read ${JSON.stringify(body.slice(from, from + 16))}`);
    need(offset < meter.length, `${where}: something sits after the end of the bar`);
    if (m[1] != null) {
      const chord = readChord(m[1]);
      need(chord, `${where}: chord ${m[1]} is outside the dialect`);
      out.chords.push({ at: at + offset, ...chord });
    } else if (m[2] != null) {
      need(KEYS.has(m[2]), `${where}: key ${m[2]}`);
      out.keys.push(m[2]);
    } else {
      const units = m[6] === '' ? 1 : +m[6];
      need(LENGTHS.includes(units), `${where}: length ${units} has to be split`);
      if (m[4] === 'z') need(!m[3] && !m[5] && !m[7], `${where}: a rest cannot carry an accidental, an octave mark or a tie`);
      else out.notes++;
      offset += units * unit;
      need(offset <= meter.length, `${where}: too long for the bar`);
    }
  }
  need(offset === meter.length, `${where}: ${offset / QUARTER} quarter notes in a bar of ${meter.length / QUARTER}`);
  return out;
}

/** Read a whole score. Throws a SyntaxError naming the group, voice and bar when anything is off. */
export function read(text) {
  const lines = text.replace(/\n+$/, '').split('\n');
  need(lines.length >= 12, 'The score is incomplete');
  need(lines[0] === 'X:1' && lines[1].trim() === 'T:', 'Expected X:1 and an empty title');
  need(lines[2].startsWith('M:'), 'Expected a meter on line 3');
  const first = meterOf(lines[2].slice(2));
  const l = /^L:1\/([1-9]\d*)$/.exec(lines[3]);
  need(l && +l[1] <= 1024 && (+l[1] & (+l[1] - 1)) === 0, 'Expected L:1/<power of two> on line 4');
  const unit = WHOLE / +l[1];
  const q = /^Q:1\/4=([1-9]\d*)$/.exec(lines[4]);
  need(q, 'Expected a whole quarter-note tempo on line 5');
  need(lines[5] === HEAD[0] && lines[6] === HEAD[1], 'The two voice lines have to stay as the model writes them');
  need(lines[7].startsWith('K:') && KEYS.has(lines[7].slice(2)), `Key ${lines[7]}`);

  const score = { bpm: +q[1], key: lines[7].slice(2), bars: [], chords: [], notes: { Vocal: 0, Ins: 0 }, length: 0 };
  const state = { Vocal: { meter: first, at: 0 }, Ins: { meter: first, at: 0 } };
  let i = 8, group = 0, section = '';
  while (i < lines.length) {
    while (i < lines.length && lines[i].startsWith('% ')) section = lines[i++].slice(2).trim();
    need(i < lines.length, 'A section name with no music under it');
    group++;
    const grids = [];
    for (const name of ['Vocal', 'Ins']) {
      const where = `group ${group}, ${name}`;
      need(lines[i] === `V: ${name}`, `${where}: expected V: ${name}`);
      i++;
      const voice = state[name];
      while (/^[MK]:/.test(lines[i] ?? '')) {
        if (lines[i][0] === 'M') voice.meter = meterOf(lines[i].slice(2));
        else need(KEYS.has(lines[i].slice(2)), `${where}: key ${lines[i]}`);
        i++;
      }
      const line = lines[i++] ?? '';
      need(line.endsWith('|'), `${where}: the music line has to end with a barline`);
      const bars = line.slice(0, -1).split('|').flatMap(cell => {
        const rest = /^Z([2-4])?$/.exec(cell.trim());
        return rest ? Array(+(rest[1] ?? 1)).fill('Z') : [cell.trim()];
      });
      need(bars.length >= 1 && bars.length <= 4 && bars.every(Boolean), `${where}: one to four bars to a line`);
      grids.push(bars.map((body, k) => {
        const got = readBar(body, voice.meter, unit, voice.at, `${where}, bar ${k + 1}`);
        need(name === 'Vocal' || !got.chords.length, `${where}: chord names belong to Vocal`);
        score.notes[name] += got.notes;
        if (name === 'Vocal') score.chords.push(...got.chords);
        const bar = { at: voice.at, length: voice.meter.length, meter: `${voice.meter.n}/${voice.meter.d}`, section };
        voice.at += voice.meter.length;
        return bar;
      }));
    }
    need(grids[0].length === grids[1].length && grids[0].every((b, k) => b.meter === grids[1][k].meter), `group ${group}: the two voices do not line up`);
    score.bars.push(...grids[0]);
  }
  score.length = state.Vocal.at;
  score.seconds = score.length / QUARTER * 60 / score.bpm;
  return score;
}
