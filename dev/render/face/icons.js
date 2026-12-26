// The original's drawn icons (dev/src/page/blocks/15-fw-icons.js), those the new page has a use for. They stand beside a word and never in place of one, and they take the ink of the word, because on this page a colour always means something about the music. 24 units, 20 of them live.
const pen = 'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"', ink = 'stroke="none" fill="currentColor"', face = 'class="face"', cut = 'class="cut"';
const p = (d, a = '') => `<path d="${d}" ${a}/>`, c = (x, y, r, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`, dot = (x, y, r = 2.25) => c(x, y, r, ink), box = (x, y, w, h, r = 1.75, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`, diamond = (x, y, r = 2.7) => box(x - r, y - r, 2 * r, 2 * r, .8, `${ink} transform="rotate(45 ${x} ${y})"`), head = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.6" transform="rotate(-16 ${x} ${y})" ${face}/>`;
export const ICONS = {
  // Places. The one that is open is filled.
  play: p('M9.5 16.5V6l10-2v10.5') + p('M9.5 6l10-2v3l-10 2Z', ink) + head(6.4, 17.2) + head(16.4, 15.2),
  practice: box(4.5, 3, 3.75, 18, .85, ink) + p('M11.25 4v16') + dot(17.5, 8.75, 2.2) + dot(17.5, 15.25, 2.2),
  library: p('M12 6.5Q8.5 4 3 5v13q5.5-1 9 1.5 3.5-2.5 9-1.5V5q-5.5-1-9 1.5Z', face) + p('M12 6.5v13', cut),
  tools: box(3.5, 3.5, 6.5, 6.5, 1.5, face) + c(17.25, 6.75, 3.3, face) + box(3.5, 14, 6.5, 6.5, 1.5, face) + box(14, 14, 6.5, 6.5, 1.5, face),
  find: c(10.5, 10.5, 7) + p('M15.5 15.5 21 21'), settings: p('M3 7h9m5.5 0H21M3 17h3.5m5.5 0h9') + c(14.75, 7, 2.75, face) + c(9.25, 17, 2.75, face),
  // Tools
  tuner: p('M7.5 3v7a4.5 4.5 0 0 0 9 0V3M12 14.5v5') + dot(12, 19.75, 2.1), metronome: p('M9 3.5h6L20.5 20H3.5ZM5 16.75h14') + `<g transform="rotate(14 12 17.6)">${p('M12 16.75V5.5')}${box(10.15, 9, 3.7, 2.8, .6, ink)}</g>`,
  circle: c(12, 12, 9) + p('M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21') + dot(16.5, 4.2, 2.7), modes: box(3, 6, 18, 12) + p('M7.5 6v4M12 6v6m4.5-6v4') + box(9.5, 14.5, 5, 4, .75, ink), picture: p('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'), print: p('M7 8V3.5h10V8M7 17H4.5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 4.5 8h15A1.5 1.5 0 0 1 21 9.5v6a1.5 1.5 0 0 1-1.5 1.5H17') + p('M7 14h10v6.5H7Z', face),
  // The foot of the page
  loop: p('M3.5 11V9a3 3 0 0 1 3-3H20m-3-3 3 3-3 3M20.5 13v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3'), count: dot(4.2, 12, 1.9) + dot(9.4, 12, 1.9) + dot(14.6, 12, 1.9) + p('M20 5.5v13'), band: p('M4 9v8c0 4 16 4 16 0V9M5 3l5 5m9-5-5 5M9 12v7m6-7v7') + '<ellipse cx="12" cy="9" rx="8" ry="3"/>', listen: box(8.75, 3, 6.5, 10, 3.25, face) + p('M5.5 10a6.5 6.5 0 0 0 13 0M12 16.5V21M9 21h6'),
  // Over the chords
  grips: p('M4.5 4.5h15', 'stroke-width="3"') + p('M4.5 5v15.5M12 5v15.5M19.5 5v15.5M4.5 13h15', 'stroke-width="1.4"') + dot(4.5, 17, 2.4) + dot(12, 9.2, 2.4), rhythm: p('M4 18V7l16-3v11M9 6v11m6-12v11') + dot(4.3, 18.5, 2) + dot(19.5, 15.5, 2), lines: p('M5.5 6.5h13M5.5 12c5 0 8 5.5 13 5.5M5.5 17.5c5 0 8-5.5 13-5.5') + dot(4.6, 6.5, 1.7) + dot(4.6, 12, 1.7) + dot(4.6, 17.5, 1.7), hard: p('M3 7.5V4.5h3M21 7.5V4.5h-3M3 16.5v3h3M21 16.5v3h-3') + diamond(8, 12, 2.1) + dot(12.6, 12, 1.9) + dot(16.9, 12, 1.9), edit: p('M5 15 17 3l4 4L9 19l-6 2ZM14 6l4 4'),
};
export const icon = name => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" ${pen} aria-hidden="true" focusable="false" class="ico">${ICONS[name]}</svg>`; return t.content.firstChild; };
