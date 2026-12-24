// Action names in the preview predate the shared pen set.
const glyphs = {
  options:'sliders', right:'next', left:'prev', beat:'metronome', note:'jam',
  drum:'drums', string:'guitar', swap:'changes'
};
const playerIcons=['keys','string','bass','drum'];
const accentMark='<svg class="articulation" aria-hidden="true" viewBox="0 0 20 14" width="19" height="14"><path fill="currentColor" d="M2 1 18 6.3v1.4L2 13v-2.7L14 7 2 3.7Z"/></svg>';
// Lane symbols belong to the beat grid. Keep closed and open hats distinct.
const drumIcons={
  K:'M3 19l2-3m16 3-2-3M20 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 15v6m-3 0h6',
  S:'M3 10Q12 14 21 10v7q-9 4-18 0zM3 10Q12 6 21 10M8 12v6m8-6v6M4 3l7 5m8-5-4 4',
  H:'M12 3v17M3 9Q12 5 21 9M3 12h18M8 20h8',
  O:'M12 3v17M3 7Q12 3 21 7M3 14q9 4 18 0M8 20h8',
  T:'M5 6q7-4 14 0v10q-7 4-14 0zM5 6q7 4 14 0M9 8v9m6-9v9',
  F:'M4 6q8-4 16 0v10q-8 4-16 0zM4 6q8 4 16 0M6 17v4m12-4v4',
  C:'M12 4v16M3 12Q10 7 18 6l3 1Q13 11 3 12zM8 20h8'
};
function ico(k,w=18) {
  if (!drumIcons[k]) return window.IntervalIcons.render(glyphs[k] || k,w,'icon');
  return `<svg class="icon" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${drumIcons[k]}"/></svg>`;
}
