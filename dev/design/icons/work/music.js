    // Compare two chords, follow one voice, or see the common pitch.
    changes: stroke('M3.5 8H20l-4.5-4.5M20.5 16H4l4.5 4.5'),
    common: svg(circle(8,12,5.25)+circle(16,12,5.25)+note(12,12,2.25)),
    'note-map': svg(path('M3 6h18M3 12h18M3 18h18','stroke-width="1.5"')+dot(7,6)+note(16,12)+dot(11,18)),
    'chord-book': svg(box(5,3,14,18,1.6)+path('M5 9h14M5 15h14M12 3v18','stroke-width="1.35"')+note(12,12,2.35)),
    'compare-scales': svg(box(3,5,11,14,2)+path('M17.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1.5M10 6v12')),
    octaves: svg(circle(6,18,3)+path('m8.25 15.75 7.5-7.5')+note(18,6,3.15)),
    strum: stroke('M7.5 4v16L4 16.5m3.5 3.5 3.5-3.5M16.5 20V4L13 7.5M16.5 4 20 7.5'),
    echo: svg(note(4.5,7,1.8)+dot(9.5,7,1.8)+dot(14.5,7,1.8)+dot(19.5,7,1.8)+path('M20 12v1a4 4 0 0 1-4 4H5l3-3m-3 3 3 3')),
    answer: svg(path('M3 4h12v7H9l-4 3v-3H3ZM19 10h2v8h-2v3l-4-3H9v-3')),
    spot: svg(path('M3 12h3m12 0h3')+circle(12,12,6)+note(12,12,2.4)),
    build: svg(path('M8 16 16 8')+box(3,15,6,6,1,accent)+dot(12,12,2.3)+circle(18,6,2.65)),
    arpeggio: svg(path('M6 16Q11 1 19 13')+diamond(5.5,17,2.35)+dot(12,8.3,2.45)+circle(19,15.5,2.25)),
    triad: svg(path('M3 6h18M3 12h18M3 18h18','stroke-width="1.4"')+dot(16,6)+dot(9,12)+diamond(13,18,2.2)),
    caged: svg(box(3,6,7,12)+box(14,6,7,12)+box(8.5,9,7,6,1,accent)),
    shape: svg(box(3.5,4,17,16,2.25)+box(7,12,4.5,4.5,.8,accent)+dot(14.75,9.25,2.25)),
    interval: svg(path('M5 12a8 8 0 0 1 13-5l-4 1M18 7V3')+note(5.5,17.5,2.9)+circle(18.5,13,2.6)),
    chords: svg(circle(12,5.25,2.3)+circle(12,12,2.3)+diamond(12,19,2.25)),
    phrase: svg(path('m4.5 16 5-7 5 5 5-7')+note(4.5,16,2)+dot(9.5,9,2)+dot(14.5,14,2)+dot(19.5,7,2)),
    target: svg(path('M3.5 3.5 10 10V5m0 5H5')+diamond(15.5,15.5,4.1)),
    // Improvise shows the handoff between two phrases.
    improvise: svg(path('M3 8h3l2-4 3.5 8 2-4h3M7 16h4l2-3 2.5 7 2.5-4h3')),
    'tone-rack': svg(box(3,4.5,18,15)+path('M3 12h18M12 8h5m-5 8h5')+dot(7.5,8,1.4)+note(7.5,16,1.4)),
    'spice-dial': svg(circle(12,13.5,7)+path('m12 13.5 4.8-5M4 5l1 1m7-3v.75M19 6l1-1')),
    'band-arc': svg(path('M3 18c11 0 11-12 18-12M3 21h18')+note(15.5,9,2.5)),
    'pocket-grid': svg(box(3,4.5,18,15)+path('M3 12h18M12 5v14')+note(7.5,8.25,2)),
    'fifths-compass': svg(circle(12,12,9)+path('m16.5 6.5-2.1 7.1-6.9 3.9L10 10Z',accent)),
    'area-geo': svg(circle(12,12,7.5)+path('M12 3v4m0 10v4M3 12h4m10 0h4')+box(9.75,9.75,4.5,4.5,.8,accent)),
    'area-scales': svg(path('M3 19h6v-6h6V7h6')+note(19,7,2.25)),
    'area-chords': svg(dot(6,5)+dot(6,12)+dot(6,19)+path('M11 5h5m-5 7h5m-5 7h5')+path('M20 4v16')),
    'area-rhythm': svg(path('M4 18V7l16-3v11M9 6v11m6-12v11')+dot(4.3,18.5,2)+note(19.5,15.5,2)),
    'area-ears': svg(path('M4 5a10 10 0 0 1 0 14M8 8a6 6 0 0 1 0 8m2-4h6')+box(15.5,9.25,5.5,5.5,1,accent)),
    'area-improv': svg(path('M3 16Q7 5 16 10m-2-4 3 4-4 2')+note(18.5,17)),
    'chord-xray': svg(circle(12,12,9,'stroke-dasharray="3.3 2.35"')+dot(10,9,1.9)+dot(15.75,12,1.9)+diamond(9.5,15,1.95)),
    'mode-rule': svg(box(3,6,18,12)+path('M7.5 6v4M12 6v6m4.5-6v4')+box(9.5,14.5,5,4,.75,accent)),
    'formula-ribbon': svg(box(3,7,18,10)+path('M9 7v10m6-10v10')+note(6,12,1.6)),
    'fade-carry': svg(box(3,5,4,14,1,accent)+box(10.25,5,3.5,14,1)+path('M19 5v14','stroke-dasharray="2 3"')),
    picking: svg(path('M3 17h18M6 6h12l-6 8Z')+note(12,17,2)),
    gravity: svg(circle(6,6,2.75)+path('M7 9q2 8 9 8')+diamond(18,17,2.7)),
    campanella: svg(path('M3 5h18M3 10h18M3 15h18M3 20h18','stroke-width="1.35"')+note(6,5,2.25)+dot(18,10,2)+dot(10,15,2)+dot(15,20,2)),
    'behind-song': svg(path('M3 6h10M3 11h9M3 16h5M17.5 16V4l3.5 2')+note(14.75,17.25,3.25)),
    unfold: svg(path('M5 6h12a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h14')+box(3,3.5,5,5,.9,accent)),
    'prog-xray': svg(box(3,6.5,18,11)+path('M9 6.5v11m6-11v11')+diamond(12,12,1.55)),
    calliper: svg(circle(12,5.3,2.3)+path('M11 7.5 5 20m8-12.5L19 20M7 12a8 8 0 0 0 10 0')+note(5,19.5,2.2)),
    // Studio and Arrange use the same instruments.
    drums: svg(path('M4 9v8c0 4 16 4 16 0V9M5 3l5 5m9-5-5 5M9 12v7m6-7v7')+'<ellipse cx="12" cy="9" rx="8" ry="3"/>'),
    bass: svg(path('M10 13 19 4m-1-1 3 3M9 9c-4-1-7 4-5 8s7 5 10 1l2-4-4 1')+dot(8.5,15.5,1.75)),
    guitar: svg(path('M13 11 20 4m-2 0 1-1 2 2-1 1M13 10c-1.9-2-5-1.2-5.8 1.3-.5 1.5-2.6.9-3.6 3.3-1.6 4 1.8 7.4 5.8 5.8 2.4-1 1.8-3.1 3.3-3.6C15.2 16 16 13 14 11Z')+dot(9,15,1.65)),
    synth: svg(box(3,5,18,14)+path('m6 14 4-5v6l4-6v6l4-5')),
    keys: svg(box(3,5.5,18,13)+path('M9 12v6m6-6v6')+box(7.5,6,3,7,.5,ink)+box(13.5,6,3,7,.5,ink)),
    mix: stroke('M5 3v11m0 4v3M12 3v3m0 4v11M19 3v9m0 4v5M3 16h4m3-8h4m3 6h4'),
    band: stroke('M3 9v6M7.5 6v12M12 3v18m4.5-15v12M21 9v6'),
    grid: svg(grid),
    // The nine stages on the Studio signal strip.
    'rig-gate': stroke('M3 16h5l6-8h7M7 4v16M17 4v16'),
    'rig-comp': stroke('M4 3.5v17h17M4 20l10-11 7-2.5'),
    'rig-drive': svg(box(5,3,14,18)+dot(9.5,7,1.4)+dot(14.5,7,1.4)+box(8.5,12,7,5,.8,ink)),
    'rig-amp': svg(box(3,6,18,14)+path('M8 6V3h8v3M3 13h18')+dot(7,9.5,1.1)+dot(11,9.5,1.1)+dot(15,9.5,1.1)),
    'rig-cab': svg(box(4,3,16,18)+circle(12,12,5.25)+dot(12,12,1.7)),
    'rig-eq': stroke('M5 3v18M12 3v18M19 3v18M3 9h4m3 6h4m3-9h4'),
    'rig-chorus': stroke('M3 8q4.5-7 9 0t9 0M3 16q4.5-7 9 0t9 0'),
    'rig-delay': stroke('M3 3v18M9 6v12M15 8v8M21 10v4'),
    'rig-reverb': stroke('M3 9v6m3.6-10v14m3.6-16v18m3.6-14v10m3.6-12v14m3.6-10v6'),
  };

  // Historical API spellings. Only local instrument options use the fader alias.
  i.settings = i.sliders;
  i.chevron = i.down;
  const udf = {...i, gear:i.sliders};
  const rail = {'#/stand':i.home,'#/fretboard':i.fretboard,'#/library':i.library,'#/practice':i.tools,'#/jam':i.jam,settings:i.gear};
  // Fixed class names and dimensions are supplied by the calling controls.
  const render = (name, size, cls = '') => {
    const drawing = Object.hasOwn(i,name) && i[name];
    if (!drawing) return '';
    const dims = size ? ' width="' + Number(size) + '" height="' + Number(size) + '"' : '';
    const classes = cls && /^[a-z0-9 _-]+$/i.test(cls) ? ' class="' + cls + '"' : '';
    if (classes && /^<svg [^>]+ class=/.test(drawing)) {
      return drawing.replace('<svg', '<svg' + dims).replace(' class="', ' class="' + cls + ' ');
    }
    return drawing.replace('<svg', '<svg' + dims + classes);
  };
  window.IntervalIcons = {all:i, app:i, udf, rail, render};
})();
