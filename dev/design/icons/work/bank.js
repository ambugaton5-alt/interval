/* Interval · Folio pen. 24 units, 20 live. Keep the counters open at 18 px.
   The five places take their fill from the selected tab. Other controls inherit
   their ink, including in forced colours. Markers on the music belong to IntervalMarks. */
(() => {
  const pen = 'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const ink = 'stroke="none" fill="currentColor"';
  const accent = 'stroke="none" fill="var(--ico-accent,currentColor)"';
  const face = 'fill="var(--g-fill,none)"', cut = 'stroke="var(--g-cut,currentColor)"';
  const svg = (body, cls = '') => `<svg viewBox="0 0 24 24" ${pen} aria-hidden="true" focusable="false"${cls ? ' class="' + cls + '"' : ''}>${body}</svg>`;
  const path = (d, a = '') => `<path d="${d}" ${a}/>`;
  const circle = (x,y,r,a='') => `<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
  const dot = (x,y,r=2.25) => circle(x,y,r,ink);
  const note = (x,y,r=2.5) => circle(x,y,r,accent);
  const box = (x,y,w,h,r=1.75,a='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
  const stroke = d => svg(path(d));
  const solid = d => svg(path(d,ink));
  const diamond = (x,y,r=2.7) => box(x-r,y-r,2*r,2*r,.8,accent+' transform="rotate(45 '+x+' '+y+')"');
  const head = (x,y) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.6" transform="rotate(-16 ${x} ${y})" ${face}/>`;
  const loop = path('M3.5 11V9a3 3 0 0 1 3-3H20m-3-3 3 3-3 3M20.5 13v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3');
  const speaker = path('M3 9h4l5-4v14l-5-4H3Z');
  const grid = box(3,4.5,18,15) + path('M9 5v14M15 5v14M3 12h18','stroke-width="1.5"');
  const i = {
    // Places. Tools is the directory, Practice is the repeat sign inside Library.
    fretboard: svg(box(3,5,18,14,2,face)+path('M8 5.5v13M8 12h12.5',cut)+circle(14.5,12,2.7,'fill="var(--g-cut,currentColor)" stroke="none"')),
    library: svg(path('M12 6.5Q8.5 4 3 5v13q5.5-1 9 1.5 3.5-2.5 9-1.5V5q-5.5-1-9 1.5Z',face)+path('M12 6.5v13',cut)),
    home: svg(path('M3.5 10 12 3l8.5 7v8.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2Z',face)+path('M9.5 20v-5a2.5 2.5 0 0 1 5 0v5',cut+' fill="var(--g-door,none)"')+path('M9.5 20.5h5','stroke="var(--g-door,none)" stroke-width="2"')),
    tools: svg(box(3.5,3.5,6.5,6.5,1.5,face)+circle(17.25,6.75,3.3,face)+box(3.5,14,6.5,6.5,1.5,face)+box(14,14,6.5,6.5,1.5,face)),
    jam: svg(path('M9.5 16.5V6l10-2v10.5')+path('M9.5 6l10-2v3l-10 2Z',ink)+head(6.4,17.2)+head(16.4,15.2)),
    practice: svg(box(4.5,3,3.75,18,.85,ink)+path('M11.25 4v16')+circle(17.5,8.75,2.2,'class="iv-rep-dot" '+ink)+circle(17.5,15.25,2.2,'class="iv-rep-dot" '+ink),'iv-ico-practice'),
    stand: svg(path('M4 4h16l-1.5 9h-13ZM3.5 13h17M12 13v5l-5 3m5-3 5 3M9 8.5h6')),
    // Global utilities. A cog for Settings and faders for local options.
    gear: svg(path('M10 3h4l.6 2.3 1.8.8 2.1-1.2 2.6 2.6-1.2 2.1.8 1.8L23 12v4l-2.3.6-.8 1.8 1.2 2.1-2.6 2.6-2.1-1.2-1.8.8L14 25h-4l-.6-2.3-1.8-.8-2.1 1.2-2.6-2.6 1.2-2.1-.8-1.8L1 16v-4l2.3-.6.8-1.8-1.2-2.1 2.6-2.6 2.1 1.2 1.8-.8Z','transform="translate(2.16 .52) scale(.82)" stroke-width="2"')+circle(12,12,3.25)),
    sliders: svg(path('M3 7h9m5.5 0H21M3 17h3.5m5.5 0h9')+circle(14.75,7,2.75)+circle(9.25,17,2.75)),
    search: svg(circle(10.5,10.5,7)+path('M15.5 15.5 21 21')),
    pin: svg(path('M7.5 4h9l-1 6 3 3v1H5.5v-1l3-3Z','class="iv-pin-head"')+path('M12 14v7')),
    star: svg(path('m12 3 2.8 5.7 6.3.9-4.55 4.45 1.08 6.25L12 17.35 6.37 20.3l1.08-6.25L2.9 9.6l6.3-.9Z','fill="var(--star-fill,none)"')),
    // Sound. Keep the pendulum pivot in sync with the Pulse chip.
    play: solid('M6.5 5.4A1.2 1.2 0 0 1 8.3 4.36l11.4 6.6a1.2 1.2 0 0 1 0 2.08l-11.4 6.6a1.2 1.2 0 0 1-1.8-1.04Z'),
    pause: svg(box(6,4.5,4.25,15,1,ink)+box(13.75,4.5,4.25,15,1,ink)),
    stop: svg(box(5.25,5.25,13.5,13.5,2,ink)),
    start: svg(path('M5 5v14')+path('M18 5 8 12l10 7Z',ink)),
    loop: svg(loop),
    'loop-one': svg(loop+path('M10.5 10.5 12.5 9v6')),
    'loop-song': svg(loop+path('M13.5 12.5V9l2 1')+dot(12,13.25,1.85)),
    once: stroke('M3 12h13m-5-5 5 5-5 5M20 5v14'),
    hold: svg(path('M3 16a9 9 0 0 1 18 0')+note(12,15,2.3)),
    metronome: svg(path('M9 3.5h6L20.5 20H3.5ZM5 16.75h14')+
      '<g class="iv-metro-arm" transform="rotate(14 12 17.6)">'+path('M12 16.75V5.5')+box(10.15,9,3.7,2.8,.6,'class="iv-metro-tip" '+accent)+'</g>','iv-ico-metro'),
    tuner: svg(path('M7.5 3v7a4.5 4.5 0 0 0 9 0V3M12 14.5v5')+note(12,19.75,2.1)),
    sound: svg(speaker+path('M15.5 9a4.25 4.25 0 0 1 0 6M18.5 6a8.5 8.5 0 0 1 0 12')),
    mute: svg(speaker+path('M16 9.5l5 5m0-5-5 5')),
    listen: svg(box(8.75,3,6.5,10,3.25)+path('M5.5 10a6.5 6.5 0 0 0 13 0M12 16.5V21M9 21h6')),
    ear: stroke('M5 10a7 7 0 1 1 12.8 3.9c-1.5 2-3.1 2.1-4.1 4.7-1.3 3.5-6.2 3.1-7-.6M9 10a3 3 0 1 1 5 2.25L12 14'),
    // Motion and editing. An arrow leaves the view. A chevron steps inside it.
    back: stroke('M21 12H4m7-7-7 7 7 7'),
    arrow: stroke('M3 12h17m-7-7 7 7-7 7'),
    external: stroke('M5 19 18.5 5.5M7 5.5h11.5V17'),
    prev: stroke('m15 5.5-6.5 6.5 6.5 6.5'),
    next: stroke('m9 5.5 6.5 6.5L9 18.5'),
    down: stroke('M5.5 9 12 15.5 18.5 9'),
    up: stroke('M5.5 15 12 8.5 18.5 15'),
    close: stroke('M5.5 5.5l13 13m0-13-13 13'),
    carry: stroke('M3 7h8a5 5 0 0 1 5 5v8m-5-5 5 5 5-5'),
    shuffle: stroke('M3 6h5q3 0 5 3l3 4q2 3 5 3m-3-3 3 3-3 3M3 18h5q2 0 3-2m4-9q1-1 3-1h3m-3-3 3 3-3 3'),
    undo: stroke('M9 4 3.5 9.5 9 15m-5.5-5.5H15a5.5 5.5 0 0 1 0 11h-3'),
    redo: stroke('M15 4l5.5 5.5L15 15m5.5-5.5H9a5.5 5.5 0 0 0 0 11h3'),
    reset: stroke('M4 4v6h6M4 10a8.5 8.5 0 1 1 .75 6'),
    check: stroke('m4 12 5 5L20 6'),
    plus: stroke('M12 4.5v15M4.5 12h15'),
    minus: stroke('M4.5 12h15'),
    more: svg(dot(5,12,1.9)+dot(12,12,1.9)+dot(19,12,1.9)),
    fit: stroke('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5'),
    collapse: stroke('M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3'),
    download: stroke('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'),
    open: stroke('M12 15V3M7 8l5-5 5 5M4 16v4h16v-4'),
    save: stroke('M4 4h12l4 4v12H4ZM8 4v6h7V4M8 20v-6h8v6'),
    trash: stroke('M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'),
    copy: svg(box(8,8,12,13)+path('M4 16V5a2 2 0 0 1 2-2h10')),
    write: stroke('M5 15 17 3l4 4L9 19l-6 2ZM14 6l4 4'),
    folder: stroke('M3 5h7l2 3h9v11H3Z'),
    split: svg(box(3,4.5,18,15)+path('M12 5v14')),
    list: svg(path('M9 6h12M9 12h12M9 18h12')+dot(4,6,1.35)+dot(4,12,1.35)+dot(4,18,1.35)),
    present: svg(box(3,4,18,12.5)+path('M12 16.5V20M8 20.5h8')),
    eye: svg(path('M2.8 12Q12-.5 21.2 12 12 24.5 2.8 12Z')+note(12,12,2.75)),
    sun: svg(circle(12,12,4.5)+path('M12 2.75v2m0 14.5v2M2.75 12h2m14.5 0h2M5.5 5.5 7 7m10 10 1.5 1.5m0-13L17 7M7 17l-1.5 1.5')),
    moon: stroke('M20.7 14.3A9.1 9.1 0 0 1 9.7 3.3a9 9 0 1 0 11 11Z'),
    read: stroke('M4 5h16M4 10h16M4 15h16M4 20h9'),
    info: svg(circle(12,12,9)+path('M11 11.5h1v5')+dot(12,7.75,1.15)),
    key: svg(path('M9 5v16M15 3v16')+path('M5 10l14-3M5 17l14-3','stroke-width="2.5"')),
