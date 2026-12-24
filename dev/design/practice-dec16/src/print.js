// Ink and pieces. Diagrams and neck share one light (upper left), one set of inks and one token.
'use strict';
const Print = (() => {
  const HOME = 'C';
  const txt = (x, y, t, size, cls = '', attrs = '') => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}" ${attrs}>${t}</text>`;
  const ln = (x, y, u, v, w, cls = '') => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke-width="${w}" class="${cls}"/>`;
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="rim" x1=".1" y1="0" x2=".75" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#120a00" stop-opacity=".6"/></linearGradient>
    <linearGradient id="satin" x1=".1" y1="0" x2=".7" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".34" stop-color="#fff" stop-opacity=".05"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d0800" stop-opacity=".2"/></linearGradient>
    <radialGradient id="cast"><stop stop-color="#1a0f04" stop-opacity=".66"/><stop offset=".66" stop-color="#1a0f04" stop-opacity=".42"/><stop offset="1" stop-color="#1a0f04" stop-opacity="0"/></radialGradient>
    <radialGradient id="lamp"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".58" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".62"/></radialGradient>
    <radialGradient id="spill"><stop stop-color="currentColor" stop-opacity=".5"/><stop offset=".5" stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
  </defs></svg>`;
  const outline = (kind, attrs) => ({
    root: `<rect x="-8.35" y="-8.35" width="16.7" height="16.7" rx="2.4" transform="rotate(45)" ${attrs}/>`,
    home: `<rect x="-9.1" y="-9.1" width="18.2" height="18.2" rx="3.1" ${attrs}/>`,
    colour: `<path d="M-5.2 -9.2H5.2Q6 -9.2 6.4 -8.5L10.9 -.7Q11.3 0 10.9 .7L6.4 8.5Q6 9.2 5.2 9.2H-5.2Q-6 9.2 -6.4 8.5L-10.9 .7Q-11.3 0 -10.9 -.7L-6.4 -8.5Q-6 -9.2 -5.2 -9.2Z" ${attrs}/>`,
    tone: `<circle r="9.7" ${attrs}/>`, scale: `<circle r="9.2" ${attrs}/>`
  })[kind];
  function role(note, ch) {
    const c = Score.chords[ch];
    if (note === c.root) return 'root';
    if (note === c.colour) return 'colour';
    if (note === HOME) return 'home';
    return c.tones.includes(note) ? 'tone' : 'scale';
  }
  // solid: a satin piece. printed: an outline in ink. next: one solid ring, the coming place.
  function token(x, y, size, o) {
    const k = o.role, wide = o.label.length > 1, both = o.home && k === 'root';
    const fs = (o.small ? 12.9 : 11.8) * (wide ? .86 : 1);
    let g = '';
    if (o.as === 'solid') {
      g += `<circle class="spill" r="27" fill="url(#spill)"/><ellipse class="cast" cx="1.3" cy="2.3" rx="13" ry="12.2" fill="url(#cast)"/><g class="body">`
        + `<g transform="translate(.15 .95)">${outline(k, 'fill="currentColor"')}${outline(k, 'fill="#000" opacity=".42"')}</g>`
        + outline(k, 'fill="currentColor"') + outline(k, 'fill="url(#satin)"') + outline(k, 'class="lamp" fill="url(#lamp)"')
        + outline(k, 'fill="none" stroke="url(#rim)" stroke-width="1.05"')
        + txt(0, .15, o.label, fs, 'cut') + '</g>';
    } else {
      const w = o.as === 'open' ? 2.1 : k === 'scale' ? .95 : 1.45;
      g += outline(k, `fill="${o.as === 'open' ? 'none' : 'var(--stock)'}" fill-opacity=".72" stroke="currentColor" stroke-width="${w}"`);
      if (o.as !== 'open') g += txt(0, .15, o.label, fs * .98, 'inked');
    }
    if (both) g += '<path d="M-5.5 14.6h11" class="homeline"/>';
    if (o.next) g += '<circle r="13.9" class="ring"/>';
    return `<g class="piece r-${k} a-${o.as}${o.lit ? ' lit' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.attrs || ''} transform="translate(${x} ${y}) scale(${size / 20})"><g class="in">${g}</g></g>`;
  }
  // A chord diagram. Strings 6 to 1, left to right. `size` is how many strings the player has chosen.
  function grip(ch, {size = 4, focus = null, lefty = false, label = 'finger', mini = false} = {}) {
    const c = Score.chords[ch], used = new Set(Score.contacts(ch, size).map(([s]) => s)), X = s => lefty ? 12 + (s - 1) * 17.2 : 12 + (6 - s) * 17.2;
    let ink = '', bar = '', pieces = '';
    for (let r = 0; r <= 4; r++) ink += ln(12, 22 + r * 19, 98, 22 + r * 19, r ? .9 : 2.7, r ? 'fret' : 'nut');
    for (let s = 1; s <= 6; s++) ink += ln(X(s), 22, X(s), 98, .7 + s * .12, 'wire');
    if (c.barre && size > 1) {
      const top = Math.min(c.barre[0], size === 3 ? 3 : 6), low = size === 3 ? 2 : c.barre[1];
      if (top > low) { const a = Math.min(X(top), X(low)), b = Math.max(X(top), X(low)); bar = focus ? `<rect class="barre" x="${a}" y="26.6" width="${b - a}" height="9" rx="4.5" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/>` : `<g class="barre"><rect x="${a + .6}" y="27.5" width="${b - a}" height="9.4" rx="4.7" fill="url(#cast)"/><rect x="${a}" y="26.6" width="${b - a}" height="9" rx="4.5" fill="currentColor"/><rect x="${a}" y="26.6" width="${b - a}" height="9" rx="4.5" fill="url(#satin)"/></g>`; }
    }
    [...c.frets].forEach((f, i) => {
      const s = 6 - i, x = X(s);
      if (!used.has(s)) { ink += `<path class="mute" d="M${x - 3.1} 7.4l6.2 6.2m-6.2 0l6.2-6.2"/>`; return; }
      const note = Score.name(Score.at(s, +f)), k = role(note, ch), dim = focus && focus !== s;
      const open = f === '0', o = {role: k, label: label === 'finger' ? c.fingers[i].replace('x', '') : note, small: true, home: note === HOME, as: dim && !open ? 'printed' : open ? 'open' : 'solid', cls: dim ? 'dim' : '', attrs: `data-s="${s}"`};
      pieces += token(x, open ? 10.4 : 22 + (+f - .5) * 19, open ? 9.4 : 16.4, o);
      ink += txt(x, 109.5, note, 11.6, `under r-${k}${dim ? ' dim' : ''}`);
    });
    return `<svg class="grip" viewBox="0 0 110 117" aria-hidden="true">${ink}${bar}${pieces}</svg>`;
  }
  const speak = ch => `${Score.chords[ch].say}. ` + [...Score.chords[ch].frets].map((f, i) => `string ${6 - i} ${f === 'x' ? 'muted' : f === '0' ? 'open' : 'fret ' + f}`).join(', ');

  // The neck. Margins are printed and fixed. Every mark is a piece or ink.
  function neck(w, h, frets, marks, {lefty = false} = {}) {
    const ml = w > 620 ? 46 : 33, mb = h > 190 ? 24 : 20, open = Math.max(40, Math.min(w > 1500 ? 96 : 62, w * .085)), cell = (w - ml - open - 7) / frets;
    const dy = (h - mb - 6) / 6, size = Math.min(w > 1500 ? 58 : 36, dy * .86, cell * .62), num = Math.max(12.5, Math.min(18, size * .36));
    const fx = f => ml + open + cell * f, cx = f => f ? fx(f) - cell / 2 : ml + open / 2, cy = s => 4 + (s - .5) * dy, mx = x => lefty ? w - x : x;
    let ink = `<rect x="${lefty ? w - ml : 0}" y="0" width="${ml}" height="${h - mb}" class="margin"/>` + ln(mx(ml), 0, mx(ml), h - mb, .8, 'rule') + ln(0, h - mb, w, h - mb, .8, 'rule');
    for (const f of [3, 5, 7, 9, 12]) if (f <= frets) for (const s of f === 12 ? [2, 4] : [3]) ink += `<circle cx="${mx(cx(f))}" cy="${cy(s) + dy / 2}" r="${Math.min(3, dy * .09)}" class="inlay"/>`;
    for (let f = 0; f <= frets; f++) ink += f ? ln(mx(fx(f)), 5, mx(fx(f)), h - mb - 5, .95, 'fret') : ln(mx(fx(0)), 5, mx(fx(0)), h - mb - 5, 3, 'nut');
    for (let f = 0; f <= frets; f++) ink += txt(mx(cx(f)), h - mb / 2 + .5, f, num, 'num');
    for (let s = 1; s <= 6; s++) {
      ink += `<path class="wire string" data-string="${s}" stroke-width="${(.75 + s * .19).toFixed(2)}" d="M${mx(ml)} ${cy(s)}H${mx(w - 2)}"/>`;
      ink += txt(mx(ml * .28), cy(s), s, num, 'num strong') + txt(mx(ml * .7), cy(s), Score.name(Score.OPEN[s]), num, 'num');
    }
    const seam = cy(2) + dy / 2;
    ink += `<path class="seam" d="M${mx(fx(0) + 4)} ${seam}H${mx(w - 4)}"/>`;
    const order = {printed: 0, open: 0, solid: 1};
    const pieces = marks.slice().sort((a, b) => order[a.as] - order[b.as] || b.s - a.s).map(m => token(mx(cx(m.f)), cy(m.s), m.as === 'solid' ? size : size * .9, {...m, attrs: `data-at="${m.s}-${m.f}"`})).join('');
    const hits = []; for (let s = 1; s <= 6; s++) for (let f = 0; f <= frets; f++) hits.push(`<rect class="hit" data-hit="${s}-${f}" x="${mx(cx(f)) - (f ? cell : open) / 2}" y="${cy(s) - dy / 2}" width="${f ? cell : open}" height="${dy}"/>`);
    return {svg: `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${ink}<g class="pieces">${pieces}</g>${hits.join('')}</svg>`, geo: {cx: f => mx(cx(f)), cy, end: mx(w - 2), from: mx(ml), dy, size}};
  }
  return {defs, token, grip, neck, role, speak, outline, HOME};
})();
