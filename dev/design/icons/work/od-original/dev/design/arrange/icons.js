const icons={
  open:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  options:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  list:'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v1',
  redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v1',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  moon:'M21 14.2A9.4 9.4 0 0 1 9.8 3 9 9 0 1 0 21 14.2Z',
  save:'M4 3h13l4 4v14H3V3h1Zm3 0v7h9V3M7 21v-7h10v7',plus:'M5 12h14M12 5v14',
  minus:'M5 12h14',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
  close:'m6 6 12 12m0-12L6 18',up:'m6 15 6-6 6 6',
  trash:'M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  copy:'M8 8h12v13H8zM4 16V3h11',play:'M6 4 20 12 6 20Z',stop:'M5 5h14v14H5z',
  start:'M6 5v14m13-14L9 12l10 7Z',loop:'M3 11V8q0-3 3-3h12m-3-3 3 3-3 3M21 13v3q0 3-3 3H6m3-3-3 3 3 3',
  sound:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6',
  beat:'M4 20h16l-5-17H9L4 20ZM12 16l7-11M7 16h10',
  note:'M9 17V5l11-2v12m-11-6 11-2M9 17a3 2.4 0 1 1-6 0 3 2.4 0 1 1 6 0m11-2a3 2.4 0 1 1-6 0 3 2.4 0 1 1 6 0',
  grid:'M3 5h18v14H3zM3 12h18M9 5v14m6-14v14',
  write:'m5 15 12-12 4 4L9 19l-6 2 2-6Zm10-10 4 4',
  folder:'M2 19V5h7l3 3h10v11z',check:'m4 12 5 5L20 6',
  split:'M4 4h16v16H4zM12 4v16',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  mix:'M6 3v7m0 4v7m12-18v12m0 4v2M12 3v2m0 4v12M3 10h6m0-3h6m0 10h6',
  drum:'M3 10q9-4 18 0v8q-9 4-18 0zM3 10q9 5 18 0M4 3l9 6m7-7-6 5M7 12v7m10-7v7',
  band:'M3 9v6m4-9v12m5-15v18m5-15v12m4-9v6',
  keys:'M3 5h18v14H3zM8 5v8m4-8v8m4-8v8M6 14v5m4-5v5m4-5v5m4-5v5',
  string:'M12 9q-4-2-5 2l-1 1q-4 0-4 4 0 5 5 5 4 0 5-4l1-1q4-1 1-5zm1 1 7-7m0 0 2 2-3 2m-9 6-1 1',
  bass:'M6 18 18 6m-4-1 4 1 1 4M7 12c-8 4 1 13 5 5l4-5m-8 0q-2-6 4-5',
  swap:'M4 8h16l-4-4M20 16H4l4 4',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.2'
};
const ico = (k,w=18)=>`<svg class="icon" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${['play','stop'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const playerIcons=['keys','string','bass','drum'];
const accentMark='<svg class="articulation" aria-hidden="true" viewBox="0 0 20 14" width="19" height="14"><path fill="currentColor" d="M2 1 18 6.3v1.4L2 13v-2.7L14 7 2 3.7Z"/></svg>';
const drumIcons={
  K:'M3 19l2-3m16 3-2-3M20 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 15v6m-3 0h6',
  S:'M3 10Q12 13 21 10v7q-9 3-18 0zM3 10Q12 7 21 10M6 11v6m12-6v6M4 3l8 5m7-5-4 4',
  H:'M12 3v18M3 10Q12 6 21 10M3 12q9-1 18 0M8 20h8',
  O:'M12 3v18M3 8Q12 4 21 8M3 13q9 3 18 0M8 20h8',
  T:'M5 6q7-3 14 0v10q-7 4-14 0zM5 6q7 4 14 0M8 8v9m8-9v9',
  F:'M4 6q8-4 16 0v11q-8 3-16 0zM4 6q8 4 16 0M6 18v3m12-3v3',
  C:'M12 4v17M3 11Q10 7 18 6l3 1Q13 11 3 12zM8 20h8'
};
Object.assign(icons,drumIcons);
