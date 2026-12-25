// The upper window reads in time, left to right for either hand. The lower
// window follows the instrument. Both point to the same physical keys.
import { keyOf } from '../kit.js';
import { has, same, grow, voices } from './music.js';
const role = (m, p) => (p.pc === m.key.tpc ? 'root' : m.order.indexOf(p.pc) < 3 ? 'tone' : 'colour');
export const place = (m, p) => 'String ' + (m.inst.n - p.s) + ' · ' + (p.f ? 'fret ' + p.f : 'open');

export function neck({ m, count, phase, step, pair, line }) {
  if (!m || step === 'alone') return [];
  const open = phase === 'out',
    guess = phase === 'ask',
    memory = step === 'memory';
  const pool = memory
    ? m.grip
    : step === 'play'
      ? [...m.grip, ...line.filter((p, i) => !has(m.grip, p) && !has(line.slice(0, i), p))]
      : open
        ? [...grow(m, count), ...m.away.filter((p) => !has(m.home, p) && !has(m.grip, p))]
        : grow(m, count);
  return pool.map((p) => {
    const fixed = has(m.grip, p),
      bridge =
        open && !memory && (step === 'play' ? [pair.out, pair.back].some((r) => same(r?.notes[1], p)) : has(m.shared, p));
    const on = phase === 'out' ? has(line, p) : !guess && voices(m, count).some((q) => same(p, q));
    const solid = fixed || on;
    return {
      ...p,
      role: solid ? role(m, p) : bridge ? 'passing' : 'rest',
      solid,
      label: solid || bridge ? p.name : '',
      sub: null,
      dim: false,
      ring: bridge ? 'shared' : null,
      homeCue: false,
      finger: null,
      hue: null
    };
  });
}

export function picture(g, K, { m, count, phase, pair, line, step, tip, title }) {
  const { x, y, w, h } = g.pic,
    ink = [],
    at = [],
    loose = [],
    point = (a, b) => [g.back(a), g.up(b)];
  const write = (id, s, X, Y, size = 'label', tone = 'ink', a = 1) =>
    ink.push({ id, t: 'text', p: point(X, Y), text: s, size, tone, a, face: 'serif' });
  const lineAt = (id, A, B, tone = 'ink', a = 0.42) => ink.push({ id, t: 'line', at: [A, B], tone, a, w: 'fine' });
  const caption = (s) => write('caption', s, x + w * 0.5, y + h * 0.5, 'title');
  const put = (p, X, Y, ring = false) => {
    const j = at.length,
      pos = point(X, Y);
    at.push({ note: p, x: X, y: Y, key: keyOf(p.s, p.f) });
    loose.push(K.piece(j, pos, role(m, p), p.name, { midi: p.midi, ring: ring ? 'shared' : null }));
    return pos;
  };
  if (step === 'alone') return { ink, at, loose };
  if (!m || !m.grip.length) caption(title);
  else if (phase === 'grow' || phase === 'ask' || step === 'memory') {
    const l = step === 'memory' ? voices(m, 3) : voices(m, count);
    const center = x + w / 2,
      gap = Math.min(w / 7.6, 32 * g.k),
      Y = y + h * 0.51;
    const slots = m.order.length,
      Xof = (i) => center + (i - (slots - 1) / 2) * gap;
    const heading = step === 'memory' ? 'Home' : phase === 'ask' ? 'Where can your hand move?' : title;
    write('heading', heading, center, y + 0.19 * h, 'head');
    const dots = l.map((p, i) => {
      const X = Xof(i);
      const pos = put(p, X, Y);
      write('degree' + i, p.degree, X, Y - 7.7 * g.k, 'label', i > 2 ? 'colour' : 'ink');
      write('where' + i, 'String ' + (m.inst.n - p.s), X, Y + 8.2 * g.k, 'text');
      write('fret' + i, p.f ? 'Fret ' + p.f : 'Open', X, Y + 12.5 * g.k, 'text', 'ink', 0.8);
      return pos;
    });
    for (let i = 1; i < dots.length; i++) {
      const tone = i === 3 || i === 5 ? 'colour' : 'ink';
      lineAt('join' + i, dots[i - 1], dots[i], tone);
    }
    if (step !== 'memory')
      for (let i = l.length; i < slots; i++) {
        const X = Xof(i);
        ink.push({ id: 'space' + i, t: 'ring', p: point(X, Y), r: 3.7, tone: 'ink', a: 0.28 });
      }
    if (tip) {
      const i = l.findIndex((p) => same(p, tip.note)),
        j = l.findIndex((p) => same(p, tip.end));
      if (i >= 0 && j >= 0 && i !== j) {
        const [a, b] = [dots[i], dots[j]],
          dx = (b[0] - a[0]) * 0.22;
        ink.push({
          id: 'resolve',
          t: 'line',
          at: [a, [a[0] + dx, a[1] - 16], [b[0] - dx, b[1] - 16], b],
          smooth: true,
          arrow: true,
          tone: 'colour',
          ends: [tip.note, tip.end].map((p) => [p.s, p.f])
        });
      }
    }
  } else {
    const rows = [line.slice(0, 3), line.slice(3)];
    rows.forEach((row, r) => {
      if (!row.length) return;
      const route = r ? (pair.back ?? pair.out) : pair.out,
        Y = y + h * (r ? 0.72 : 0.26),
        X = x + w * 0.12;
      write('dir' + r, r ? 'Back' : 'Out', X, Y - 2.5 * g.k, 'head');
      write('kind' + r, route.kind === 'slide' ? 'Slide' : 'Two strings', X, Y + 3.5 * g.k, 'text', 'ink', 0.8);
      const points = row.map((p, i) => {
        const px = x + w * (0.3 + i * (row.length === 3 ? 0.25 : 0.2)),
          pos = put(p, px, Y, i === 1);
        if (p.length) {
          const unit = Math.min(w * 0.07, 19 * g.k);
          lineAt(
            'hold' + r + i,
            point(px - 0.5 * p.length * unit, Y - 7 * g.k),
            point(px + 0.5 * p.length * unit, Y - 7 * g.k),
            r ? 'ink' : 'colour',
            0.8
          );
        }
        write('where' + r + i, place(m, p), px, Y + 8 * g.k, 'label');
        return pos;
      });
      const ends = row.map((p) => [p.s, p.f]);
      ink.push({ id: 'row' + r, t: 'route', at: points, ends: [ends[0], ends.at(-1)], tone: r ? 'ink' : 'colour', plan: 0.85 });
      ink.push({
        id: 'neck' + r,
        t: 'route',
        at: row.map((p) => [g.mm(p.f), g.row(p.s)]),
        pts: ends,
        ends: [ends[0], ends.at(-1)],
        tone: r ? 'ink' : 'colour',
        plan: 0.72
      });
    });
    lineAt('between', point(x + w * 0.06, y + h * 0.5), point(x + w * 0.94, y + h * 0.5), 'ink', 0.2);
  }
  return { ink, at, loose };
}

// Only the transparent hit targets are SVG. Every visible mark is on the sheet.
export function targets(svg, g, at, m, press) {
  svg.replaceChildren();
  svg.onpointerdown = svg.onpointerup = svg.onpointermove = svg.onpointercancel = svg.onkeydown = null;
  at.forEach(({ note, x, y }, i) => {
    const make = (t) => document.createElementNS('http://www.w3.org/2000/svg', t),
      group = make('g'),
      hit = make('circle');
    group.setAttribute('class', 'row');
    group.setAttribute('role', 'button');
    group.setAttribute('tabindex', '0');
    group.setAttribute('aria-label', note.name + ' · ' + place(m, note));
    group.dataset.i = i;
    for (const [k, v] of Object.entries({ class: 'hit', cx: x, cy: y, r: 5.6 * g.k })) hit.setAttribute(k, v);
    group.append(hit);
    svg.append(group);
    group.onclick = () => press(note);
    group.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        press(note);
      }
    };
  });
}
