// Beat numbers are local to the selected section on screen. Each exercise
// receives [a,z) counted from the first bar of the loop, including any lead.
import { timeline } from './line/play.js';

export function bounds(form, tempo, section) {
  const marks = timeline(form, tempo).filter(m => m.section === section);
  const beats = [];
  let first = 0;
  for (const m of marks) {
    if (!m.i) first = m.a;
    for (let t = Math.ceil(m.a - 1e-6); t < m.z - 1e-6; t++)
      beats.push({ bar: m.bar, beat: Math.round(t - first), seg: m.i });
  }
  return beats;
}

export function validWindow(win, length) {
  return win && Number.isInteger(win.a) && Number.isInteger(win.z) &&
    win.a >= 0 && win.a < win.z && win.z <= length;
}

export function passagePanel(el, song, p, play) {
  const { beats, section } = p;
  const part = song.sections[section], name = part.name;
  const describe = row => {
    const chord = part.bars[row.bar]?.[row.seg];
    return `Bar ${row.bar + 1} · Beat ${row.beat + 1} · ${chord?.name || ''}`;
  };
  const list = (k, label, offset, value) => {
    const select = el('select', { 'data-k': k }, beats.map((b, i) =>
      el('option', { value: i + offset, selected: i + offset === value }, describe(b))));
    const field = el('label.beat-field', {}, label, select);
    return { select, field };
  };
  const a = list('first-beat','First beat',0,p.a);
  const z = list('last-beat','Last beat',1,p.z);
  const count = el('p.note', {role:'status'});
  const update = e => {
    p.a = +a.select.value;
    p.z = +z.select.value;
    if (p.a >= p.z) {
      if (e.target === a.select) z.select.value = p.z = p.a + 1;
      else a.select.value = p.a = p.z - 1;
    }
    const len = p.z - p.a;
    count.textContent = len === 1 ? 'One beat' : len + ' beats';
  };
  for (const field of [a,z]) field.select.addEventListener('change', update);
  update();
  return ['Loop beats', [
    el('p', {}, song.title, ' · ', name), a.field, z.field, count,
    el('div.chips', {}, el('button.chip', { 'data-k':'play-beats', on:() => {
      const x = beats[p.a], y = beats[p.z - 1];
      const offset = p.a - x.beat;
      const win = { a:x.beat, z:p.z-offset };
      play(x.bar, y.bar, !win.a && beats[p.z]?.bar !== y.bar ? null : win);
    }},'Play loop')),
    el('p.note', {}, song.over ? 'Practise the loop in Rhythm, Lines or One note.' : 'Practise the loop in Rhythm, Lines, One note or Hard bars.', ' Esc returns to the song.')
  ]];
}
