
/* =====================================================================
   Interval · Studio — the backing-track builder, restored.
   This is the original Interval Band builder (song map, section editor, chord chart, chord keys,
   band panel), carried over function for function and re-homed inside Jam:
   - its song is Jam's song: every change goes through Jam's editSong (one undo, one save, live update);
   - its sound is Jam's band engine (IntervalBand), so there is still one transport and one clock;
   - its drums are the Rhythm Station in the Drums tab, reached from the section's beat row;
   - key and tempo stay Interval's own (the chips open Interval's key panel).
   The look keeps Band's identity (energy-height section blocks in section colours, a ruled chord
   chart tinted by harmonic role, numbered chord keys) built from Fieldwork's paper and key materials.
   ===================================================================== */
(function () {
  'use strict';
  const B = () => window.IntervalBand;
  const M = () => B().mods;

  // ------------------------------------------------------------------ tiny DOM helper (as in Band)
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    const add = (c) => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); };
    kids.forEach(add);
    return el;
  }
  const ICONS = {
    drums: '<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v7c0 1.7 3.6 3 8 3s8-1.3 8-3V9"/><path d="M6 3.5l4.5 4.5M18 3.5l-4.5 4.5"/>',
    bass: '<circle cx="7" cy="17" r="4"/><path d="M9.8 14.2L20 4"/><path d="M18 2.5l3.5 3.5"/>',
    gtr: '<circle cx="8" cy="16.5" r="4.5"/><circle cx="11" cy="12" r="2.8"/><path d="M12.8 10.2L20 3"/>',
    synth: '<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M5.5 15l3.5-6v6l3.5-6v6l3.5-6v6l2.5-4"/>',
    keys: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><path d="M7.5 6v7M12 6v7M16.5 6v7"/>',
    more: '<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    loop: '<path d="M17 4l3 3-3 3"/><path d="M20 7H8a4 4 0 0 0-4 4v1M7 20l-3-3 3-3"/><path d="M4 17h12a4 4 0 0 0 4-4v-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };
  function icon(name, cls = 'ivst-ic') {
    const d = document.createElement('div');
    d.innerHTML = `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
    return d.firstChild;
  }
  const INST_NAMES = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', keys: 'Keys', synth: 'Synth' };
  const ENERGY = ['', 'Sparse', 'Light', 'Groove', 'Big', 'Full'];
  const SECTION_NAMES = ['Intro', 'Verse', 'Pre-chorus', 'Chorus', 'Bridge', 'Solo', 'Breakdown', 'Outro'];
  const ENERGY_FOR = { Intro: 2, Verse: 3, 'Pre-chorus': 3, Chorus: 4, Bridge: 3, Solo: 4, Breakdown: 2, Outro: 2 };
  const ROLE_LABEL = { home: 'Home', away: 'Away', tension: 'Tension' };
  const REVERB_NAMES = { room: 'Room', plate: 'Plate', hall: 'Hall' };

  const ENDING_NAMES = { hold: 'Hold', button: 'Button', tag: 'Tag' };
  const TRANS_OPTS = [
    ['', 'Auto'],
    ['fill', 'Fill'],
    ['push', 'Push'],
    ['break', 'Break'],
    ['none', 'No fill'],
  ];
  const RIFF_DEGREES = [
    { f: 0, lbl: 'R' },
    { f: 1, lbl: '♭2' },
    { f: 3, lbl: '♭3' },
    { f: 5, lbl: '4' },
    { f: 6, lbl: '♭5' },
    { f: 7, lbl: '5' },
    { f: 8, lbl: '♭6' },
    { f: -1, lbl: '·' },
  ];
  const RIFF_PRESETS = [
    {
      id: 'djent7', label: 'Djent 7/16', len: 7,
      steps: [
        { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 0, m: 1, power: false },
        { f: 1, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 3, m: 0, power: true },
        { f: 0, m: 1, power: false },
      ],
    },
    {
      id: 'thrash5', label: 'Thrash 5/16', len: 5,
      steps: [
        { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 0, m: 1, power: false },
        { f: 1, m: 0, power: true }, { f: -1, m: 0, power: false },
      ],
    },
    {
      id: 'gallop8', label: 'Gallop 8/16', len: 8,
      steps: [
        { f: 0, m: 0, power: true }, { f: -1, m: 0, power: false }, { f: 0, m: 1, power: false },
        { f: 0, m: 1, power: false }, { f: 3, m: 0, power: true }, { f: -1, m: 0, power: false },
        { f: 1, m: 1, power: false }, { f: 0, m: 1, power: false },
      ],
    },
    {
      id: 'prog9', label: 'Prog 9/16', len: 9,
      steps: [
        { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 0, m: 1, power: false },
        { f: -1, m: 0, power: false }, { f: 1, m: 0, power: true }, { f: 0, m: 1, power: false },
        { f: 6, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: -1, m: 0, power: false },
      ],
    },
    {
      id: 'break16', label: 'Breakdown 16/16', len: 16,
      steps: [
        { f: 0, m: 0, power: true }, { f: -1, m: 0, power: false }, { f: 0, m: 1, power: false }, { f: 0, m: 1, power: false },
        { f: -1, m: 0, power: false }, { f: -1, m: 0, power: false }, { f: 1, m: 0, power: true }, { f: -1, m: 0, power: false },
        { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: -1, m: 0, power: false }, { f: 0, m: 1, power: false },
        { f: 3, m: 0, power: true }, { f: -1, m: 0, power: false }, { f: 1, m: 0, power: true }, { f: -1, m: 0, power: false },
      ],
    },
  ];
  const riffDegLabel = (f) => {
    const hit = RIFF_DEGREES.find((d) => d.f === f);
    return hit ? hit.lbl : (f < 0 ? '·' : `+${f}`);
  };

  // ------------------------------------------------------------------ the bridge to Jam
  // ui state lives on the Jam view, so it survives its re-renders
  const U = (jam) => jam.__studio || (jam.__studio = { bar: 0, half: 0, sevenths: false, more: false, riffOpen: false, coWriteOpen: false, drag: { justDragged: false } });
  const songOf = (jam) => jam.song && jam.song();
  const selOf = (jam, song) => Math.max(0, Math.min((song.sections.length || 1) - 1, jam.songSec | 0));
  function commit(jam, fn, msg) {
    const u = U(jam);
    jam.editSong((s) => { fn(s); }, msg);
    const s = songOf(jam);
    if (s) { const sec = s.sections[selOf(jam, s)]; u.bar = Math.max(0, Math.min(sec.bars - 1, u.bar)); }
  }
  const audition = (song, ch) => { try { B().transport.audition(song, ch); } catch (e) {} };
  const select = (jam, i) => { const u = U(jam); u.bar = 0; u.half = 0; if (jam.selectSection) jam.selectSection(i); else { jam.songSec = i; jam.render(); } };

  // ------------------------------------------------------------------ helpers (as in Band)
  const secType = (name) => {
    const n = String(name || '').toLowerCase();
    if (n.includes('chorus') && !n.includes('pre')) return 't-chorus';
    if (n.includes('verse') || n.includes('pre')) return 't-verse';
    if (n.includes('bridge') || n.includes('solo') || n.includes('break')) return 't-bridge';
    if (n.includes('intro') || n.includes('outro')) return 't-intro';
    return 't-other';
  };
  function chordAt(song, sec, bar, half = 0) {
    for (let b = bar; b >= 0; b--) {
      const cell = sec.chords[b];
      if (cell && cell.length) { const c = b === bar ? cell[Math.min(half, cell.length - 1)] || cell[0] : cell[cell.length - 1]; if (c) return c; }
    }
    const si = song.sections.indexOf(sec);
    if (si > 0) { const p = song.sections[si - 1]; return chordAt(song, p, p.bars - 1, 1); }
    return { root: 0, q: 'maj' };
  }
  const isMinorKey = (song) => M().theory.MODES[song.key.mode].steps[2] === 3;
  function chordRole(song, c) {
    if (!c) return '';
    if (c.q === 'dim' || c.q === 'm7b5') return 'tension';
    const r = ((c.root % 12) + 12) % 12;
    if (r === 0 || r === 4 || r === 9 || (r === 3 && isMinorKey(song))) return 'home';
    if (r === 7 || r === 11 || r === 1 || r === 6) return 'tension';
    return 'away';
  }
  function isBorrowed(song, c) {
    if (!c) return false;
    const Q = M().theory.QUALITIES;
    const fam = (q) => (q === 'dim' || q === 'm7b5' ? 'd' : (Q[q] || Q.maj).minor ? 'm' : 'M');
    return !M().theory.diatonicChords(song.key).some((d) => d.root === c.root && (fam(d.q) === fam(c.q) || ['5', 'sus2', 'sus4'].includes(c.q)));
  }
  function songSeconds(song) {
    const m = B().METERS[song.meter] || B().METERS['4/4'];
    return (song.sections.reduce((a, s) => a + s.bars, 0) * m.beats * (m.scale || 1) * 60) / song.tempo;
  }
  const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

  // ------------------------------------------------------------------ sheets: small dialogs in Fieldwork paper
  function sheet(title, body, opts = {}) {
    document.querySelectorAll('dialog.ivst-sheet').forEach((d) => d.remove());
    const d = h('dialog', { class: 'ivst-sheet', 'aria-label': title },
      h('div', { class: 'ivst-sheet-in' }, h('h3', null, title), body,
        h('div', { class: 'ivst-sheet-actions' }, h('button', { type: 'button', class: 'ivst-btn is-primary', onclick: () => d.close() }, opts.doneLabel || 'Done'))));
    d.addEventListener('close', () => { d.remove(); if (opts.onClose) opts.onClose(); });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    (document.querySelector('.iv') || document.body).appendChild(d);
    d.showModal();
    return d;
  }

  // ------------------------------------------------------------------ head: the song's settings and its map
  function settings(jam, song) {
    const st = B().STYLES[song.style] || B().STYLES.pop;
    const timing = { tight: 'Tight', natural: 'Natural', loose: 'Loose' }[timingOpts(song).on || song.feel] || 'Natural'; // slice 3: the default it resolves to
    const ending = ENDING_NAMES[song.endingStyle] || 'Hold';
    // iv-nav v1 (audit set 3): the song's own settings only. The key is the key chip's and the tempo the transport's.
    return h('div', { class: 'ivst-settings', role: 'group', 'aria-label': 'Song settings' },
      h('button', { type: 'button', class: 'ivst-chip', 'data-k': 'ivst-style', onclick: () => openStyle(jam) }, h('b', null, st.name), h('span', null, 'style')),
      h('button', { type: 'button', class: 'ivst-chip', 'data-k': 'ivst-meter', onclick: () => openMeter(jam) }, h('b', null, song.meter), h('span', null, 'time')),
      h('button', { type: 'button', class: 'ivst-chip', 'data-k': 'ivst-timing', onclick: () => openTiming(jam) }, h('b', null, timing), h('span', null, 'timing')),
      h('button', { type: 'button', class: 'ivst-chip', 'data-k': 'ivst-ending', onclick: () => openEnding(jam) }, h('b', null, ending), h('span', null, 'ending')));
  }
  function songMap(jam, song) {
    const u = U(jam), sel = selOf(jam, song);
    const total = song.sections.reduce((a, s) => a + s.bars, 0);
    const playing = !!(jam.playing && B().songPlaying);
    const nowSec = playing && jam.secIdx ? jam.secIdx() : -1;
    const map = h('div', { class: 'ivst-map', role: 'listbox', 'aria-label': 'Song sections' },
      song.sections.map((s, i) => {
        const w = Math.max(58, Math.round((s.bars / Math.max(16, total)) * 900));
        const hgt = 40 + (s.energy || 3) * 13;
        const allMuted = s.mute && s.mute.drums && s.mute.bass && s.mute.gtr && s.mute.keys && (s.mute.synth || !(song.band.synth && song.band.synth.on));
        return h('button', {
          type: 'button',
          class: `ivst-blk ${secType(s.name)}${i === sel ? ' is-sel' : ''}${allMuted ? ' is-muted' : ''}${i === nowSec ? ' is-now' : ''}`, style: `width:${w}px;height:${hgt}px`, role: 'option', 'aria-selected': i === sel ? 'true' : 'false',
          'data-si': i, title: `${s.name}, ${s.bars} bars, ${(ENERGY[s.energy] || '').toLowerCase()}`,
          onclick: () => { if (u.drag.justDragged) return; select(jam, i); },
          onpointerdown: (e) => dragStart(jam, e, i),
        }, h('span', { class: 'ivst-nm' }, s.name), h('span', { class: 'ivst-ct' }, `${s.bars} bars`));
      }),
      h('button', { type: 'button', class: 'ivst-add', onclick: () => openAddSection(jam), 'aria-label': 'Add a section' }, icon('plus')),
      h('i', { class: 'ivst-drop', 'aria-hidden': 'true' }));
    return h('div', { class: 'ivst-mapwrap' }, map,
      h('p', { class: 'ivst-legend' }, `${song.sections.length} section${song.sections.length > 1 ? 's' : ''}, ${total} bars, about ${formatTime(songSeconds(song))}. `, h('span', { class: 'ivst-hide-xs' }, 'Height shows energy. Drag to reorder.')));
  }
  // drag to reorder: mouse drags after a few pixels; touch needs a short press first so the strip still scrolls
  function dragStart(jam, e, i) {
    if (e.button > 0) return;
    const u = U(jam), blk = e.currentTarget, map = blk.parentElement;
    const st = { i, x0: e.clientX, active: false, to: i, id: e.pointerId };
    const touch = e.pointerType !== 'mouse';
    const begin = () => { st.active = true; blk.classList.add('is-lift'); try { blk.setPointerCapture(st.id); } catch (er) {} try { window.IntervalFeel && window.IntervalFeel.haptic('lift'); } catch (er) {} }; // haptics v2: picked up
    const timer = touch ? setTimeout(begin, 320) : 0;
    const blockScroll = (ev) => { if (st.active) ev.preventDefault(); };
    map.addEventListener('touchmove', blockScroll, { passive: false });
    const mark = map.querySelector('.ivst-drop');
    const move = (ev) => {
      const dx = ev.clientX - st.x0;
      if (!st.active) { if (touch) { if (Math.abs(dx) > 8) { clearTimeout(timer); cleanup(); } return; } if (Math.abs(dx) < 6) return; begin(); }
      blk.style.transform = `translateX(${dx}px)`;
      const blocks = [...map.querySelectorAll('.ivst-blk')];
      let to = blocks.length;
      for (let k = 0; k < blocks.length; k++) { const r = blocks[k].getBoundingClientRect(); if (blocks[k] !== blk && ev.clientX < r.left + r.width / 2) { to = k; break; } }
      const nt = to > st.i ? to - 1 : to;
      if (nt !== st.to) { try { window.IntervalFeel && window.IntervalFeel.haptic('detent'); } catch (er) {} } // haptics v2: a slot crossed
      st.to = nt;
      const ref = blocks[to] || map.querySelector('.ivst-add');
      if (mark && ref) { mark.style.left = `${ref.offsetLeft - 3}px`; mark.style.display = 'block'; }
    };
    const up = () => {
      clearTimeout(timer);
      const was = st.active; cleanup();
      if (!was) return;
      u.drag.justDragged = true; setTimeout(() => (u.drag.justDragged = false), 50);
      if (st.to !== st.i) { try { window.IntervalFeel && window.IntervalFeel.haptic('snap'); } catch (er) {} const to = st.to; commit(jam, (s) => { const [x] = s.sections.splice(st.i, 1); s.sections.splice(to, 0, x); }, 'Section moved'); select(jam, to); }
    };
    function cleanup() {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      map.removeEventListener('touchmove', blockScroll);
      blk.classList.remove('is-lift'); blk.style.transform = '';
      if (mark) mark.style.display = 'none';
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }

  // ------------------------------------------------------------------ the section editor
  // audit set 4: the Build sheet is Song · Chords · Band · Drums. Song holds the form (style, time, timing, the
  // sections and the selected one's length, energy, beat and overrides); Chords holds the selected section's chords.
  function loopPill(jam) {
    const looping = jam.playing && jam.repeat && jam.repeat() === 'section';
    return h('button', { type: 'button', class: `ivst-pill${looping ? ' is-on' : ''}`, 'data-k': 'ivst-loop', 'aria-label': looping ? 'Stop looping this section' : 'Loop this section',
      onclick: () => { if (looping) { jam.api.audio.stopAll(); return; } if (jam.repeat && jam.repeat() !== 'section' && jam.setRepeat) jam.setRepeat('section'); if (!jam.playing) { jam.songCell = null; jam.start && jam.start(); } } }, icon('loop'), looping ? 'Looping' : 'Loop');
  }
  function sectionStrip(jam, song) {
    const sel = selOf(jam, song);
    return h('div', { class: 'ivst-secbar' },
      h('div', { class: 'ivst-secstrip', role: 'tablist', 'aria-label': 'Sections' },
        song.sections.map((x, i) => h('button', { type: 'button', role: 'tab', class: `ivst-secchip${i === sel ? ' is-on' : ''}`, 'aria-selected': String(i === sel), 'data-si': i, title: `${x.name}, ${x.bars} bars`, onclick: () => select(jam, i) }, x.name))),
      loopPill(jam));
  }
  function sectionChords(jam, song) {
    const i = selOf(jam, song), sec = song.sections[i];
    return h('section', { class: `ivst-panel ivst-sec ivst-secchords ${secType(sec.name)}`, 'aria-label': `${sec.name}: chords` },
      sectionStrip(jam, song),
      chordChart(jam, song, sec),
      chordKeys(jam, song, sec, i),
      chordMods(jam, song, sec, i));
  }
  function sectionPanel(jam, song) {
    const u = U(jam), i = selOf(jam, song), sec = song.sections[i];
    return h('section', { class: `ivst-panel ivst-sec ${secType(sec.name)}`, 'aria-label': `${sec.name}: section editor` },
      h('div', { class: 'ivst-sechead' },
        h('input', { class: 'ivst-secname', value: sec.name, list: 'ivst-secnames', 'aria-label': 'Section name', size: Math.max(6, sec.name.length + 1),
          onchange: (e) => commit(jam, (s) => (s.sections[i].name = e.target.value.trim() || 'Section'), `Now called ${e.target.value}`) }),
        h('datalist', { id: 'ivst-secnames' }, SECTION_NAMES.map((n) => h('option', { value: n }))),
        h('div', { class: 'ivst-row' },
          loopPill(jam),
          h('button', { type: 'button', class: 'ivst-pill ivst-hide-xs', onclick: () => duplicateSection(jam, i) }, 'Duplicate'),
          h('button', { type: 'button', class: 'ivst-round', 'aria-label': 'More section actions', onclick: () => openSectionMenu(jam, i) }, icon('more')))),
      h('div', { class: 'ivst-seccontrols' },
        h('div', { class: 'ivst-stepper', role: 'group', 'aria-label': 'Bars' },
          h('button', { type: 'button', 'aria-label': 'Fewer bars', onclick: () => commit(jam, (s) => { const x = s.sections[i]; x.bars = Math.max(1, x.bars - 1); x.chords.splice(x.bars); }) }, '−'),
          h('output', null, `${sec.bars} bars`),
          h('button', { type: 'button', 'aria-label': 'More bars', onclick: () => commit(jam, (s) => { const x = s.sections[i]; x.bars = Math.min(32, x.bars + 1); }) }, '+')),
        h('div', { class: 'ivst-energywrap', role: 'group', 'aria-label': 'Energy' },
          h('div', { class: 'ivst-energy' }, [1, 2, 3, 4, 5].map((e) => h('button', { type: 'button', class: e <= sec.energy ? 'is-on' : '', style: `height:${10 + e * 4.8}px`, 'aria-label': `Energy ${e}: ${ENERGY[e]}`, 'aria-pressed': e === sec.energy ? 'true' : 'false',
            onclick: () => commit(jam, (s) => (s.sections[i].energy = e), `${sec.name}: ${ENERGY[e].toLowerCase()}`) }))),
          h('span', { class: 'ivst-energylabel' }, ENERGY[sec.energy])),
        h('div', { class: 'ivst-stepper', role: 'group', 'aria-label': 'Section tempo' },
          h('button', { type: 'button', 'data-k': 'ivs-sec-tempo-prev', 'aria-label': 'Slower section tempo', onclick: () => commit(jam, (s) => { const x = s.sections[i]; const next = Math.max(40, (Number.isFinite(x.tempo) ? x.tempo : s.tempo) - 4); if (next === s.tempo) delete x.tempo; else x.tempo = next; }) }, '−'),
          h('output', null, Number.isFinite(sec.tempo) ? `${sec.tempo} bpm` : `${song.tempo} bpm`),
          h('button', { type: 'button', 'data-k': 'ivs-sec-tempo-next', 'aria-label': 'Faster section tempo', onclick: () => commit(jam, (s) => { const x = s.sections[i]; const next = Math.min(240, (Number.isFinite(x.tempo) ? x.tempo : s.tempo) + 4); if (next === s.tempo) delete x.tempo; else x.tempo = next; }) }, '+')),
        h('select', {
          class: 'ivst-pill',
          'data-k': 'ivs-sec-meter',
          'aria-label': 'Section meter',
          onchange: (ev) => { const m = ev.target.value; commit(jam, (s) => { if (!m) delete s.sections[i].meter; else s.sections[i].meter = m; }); },
        }, [
          h('option', { value: '', selected: !sec.meter }, `Same (${song.meter || '4/4'})`),
          ...['4/4', '3/4', '6/8', '5/4', '7/8'].map((m) => h('option', { value: m, selected: sec.meter === m }, m)),
        ]),
        h('select', {
          class: 'ivst-pill',
          'data-k': 'ivs-sec-trans',
          'aria-label': 'Section transition',
          onchange: (ev) => {
            const tr = ev.target.value;
            commit(jam, (s) => {
              if (!tr) delete s.sections[i].transition;
              else s.sections[i].transition = tr;
            }, tr ? `Transition: ${tr}` : 'Transition: auto');
          },
        }, TRANS_OPTS.map(([val, lbl]) => h('option', { value: val, selected: (sec.transition || '') === val }, lbl)))),
      beatRow(jam, song),
      sitsOut(jam, song, sec, i),
      h('p', { class: 'ivst-tochords' }, h('button', { type: 'button', class: 'ivst-link', 'data-k': 'ivst-tochords', onclick: () => { const d = jam.songHost && jam.songHost.querySelector('.ivst-chords-fold'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } } }, `${sec.name}’s chords: ${chordLine(song, sec)}`)));
  }
  // the section's chords in one line, as the chart would name them ("D G D G")
  function chordLine(song, sec) {
    try {
      const T = M().theory, out = [];
      let b = 0;
      for (; b < sec.bars && out.length < 6; b++) { const c = chordAt(song, sec, b); const nm = c ? T.chordName(c, song.key) : ''; if (nm && out[out.length - 1] !== nm) out.push(nm); }
      return (out.join(' ') || 'none yet') + (b < sec.bars ? ' …' : '');
    } catch (e) { return 'edit'; }
  }
  // the beat: the style's own groove, or one written in the Drums tab (the band's drummer plays it)
  // iv-nav v1 (audit set 3): Drums owns the groove; the section shows which one and opens Drums to change it
  function beatRow(jam, song) {
    const beats = (B().prefs && B().prefs.beats) || {};
    const st = B().STYLES[song.style] || B().STYLES.pop;
    const name = !song.beatId ? `${st.name} groove` : (beats[song.beatId] || {}).name || ((B().RHYTHMS || []).find((r) => r.id === song.beatId || 'new:' + r.id === song.beatId || 'lib-' + r.id === song.beatId) || {}).name || 'Your beat';
    return h('div', { class: 'ivst-beatrow' },
      h('span', { class: 'ivst-beatlbl' }, icon('drums'), 'Beat'),
      h('span', { class: 'ivst-beatname' }, name, song.beatId ? null : h('small', null, ' follows the energy')),
      h('button', { type: 'button', class: 'ivst-pill', 'data-k': 'ivst-beat', onclick: () => jam.openTray && jam.openTray('drums') }, 'Change in Drums'));
  }
  function chordChart(jam, song, sec) {
    const u = U(jam), T = M().theory;
    const m = B().METERS[song.meter] || B().METERS['4/4'];
    const playing = jam.playing && B().songPlaying;
    const nowBar = playing && jam.secIdx && jam.secIdx() === song.sections.indexOf(sec) && jam.pos ? jam.pos.bar : -1;
    const cells = [];
    for (let b = 0; b < sec.bars; b++) {
      const cell = sec.chords[b];
      const explicit = cell && cell.length && cell[0];
      const split = cell && cell.length > 1;
      cells.push(h('div', { class: `ivst-bar${explicit ? '' : ' is-cont'}${b === nowBar ? ' is-now' : ''}`, 'data-bar': b },
        h('span', { class: 'ivst-bno', 'aria-hidden': 'true' }, b + 1),
        (split ? [0, 1] : [0]).map((hf) => {
          const c = explicit ? cell[hf] || cell[0] : chordAt(song, sec, b);
          const sel = u.bar === b && (split ? u.half === hf : true);
          return h('button', {
            type: 'button',
            class: `ivst-half r-${chordRole(song, c)}${isBorrowed(song, c) ? ' is-borrowed' : ''}${split ? ' is-split' : ''}${sel ? ' is-sel' : ''}`,
            'aria-label': `Bar ${b + 1}${split ? (hf ? ' second half' : ' first half') : ''}: ${T.chordName(c, song.key)}${explicit ? '' : ' (held)'}`,
            'aria-pressed': sel ? 'true' : 'false',
            onclick: () => { u.bar = b; u.half = hf; jam.render(); audition(song, c); },
          }, h('span', { class: 'ivst-cn' }, explicit ? T.chordName(c, song.key) : '–'), h('span', { class: 'ivst-rn' }, explicit ? T.romanName(c) : 'hold'));
        }),
        h('span', { class: 'ivst-beats', 'aria-hidden': 'true' }, Array.from({ length: m.beats }, () => h('i')))));
    }
    return h('div', null,
      h('div', { class: 'ivst-chart', role: 'group', 'aria-label': 'Chord chart' }, cells),
      h('div', { class: 'ivst-rolelegend', 'aria-hidden': 'true' },
        ['home', 'away', 'tension'].map((r) => h('span', { class: `r-${r}` }, h('i'), ROLE_LABEL[r])),
        h('span', { class: 'is-borrowed' }, h('i'), 'Borrowed')));
  }
  function currentChord(jam, sec) {
    const u = U(jam), cell = sec.chords[u.bar];
    if (cell && cell.length && cell[0]) return cell[Math.min(u.half, cell.length - 1)] || cell[0];
    return null;
  }
  // set a chord in the selected bar of section i of the (cloned) song s, then move on as Band does
  function setChord(jam, s, i, ch, advance = true) {
    const u = U(jam), sec = s.sections[i];
    while (sec.chords.length < sec.bars) sec.chords.push([null]);
    const cell = sec.chords[u.bar];
    if (cell && cell.length > 1) {
      cell[u.half] = ch;
      if (advance) { if (u.half === 0) u.half = 1; else { u.half = 0; u.bar = Math.min(sec.bars - 1, u.bar + 1); } }
    } else {
      sec.chords[u.bar] = [ch];
      if (advance) u.bar = Math.min(sec.bars - 1, u.bar + 1);
    }
  }
  function chordKeys(jam, song, sec, i) {
    const u = U(jam), T = M().theory;
    const cur = currentChord(jam, sec);
    const dia = T.diatonicChords(song.key, u.sevenths);
    const same = (a, b) => a && b && a.root === b.root && a.q === b.q;
    const pick = (c) => { const ch = { root: c.root, q: c.q }; const bar = u.bar; commit(jam, (s) => setChord(jam, s, i, ch), `Bar ${bar + 1}: ${T.chordName(ch, song.key)}`); audition(song, ch); };
    const chordBtn = (c, k) => h('button', { type: 'button', class: `ivst-pc r-${chordRole(song, c)}${same(c, cur) ? ' is-cur' : ''}`, onclick: () => pick(c), 'aria-label': `${T.chordName(c, song.key)} (${T.romanName(c)})` },
      h('span', { class: 'ivst-cn' }, T.chordName(c, song.key)), h('span', { class: 'ivst-rn' }, T.romanName(c)), k ? h('kbd', { 'aria-hidden': 'true' }, k) : null);
    const cell = sec.chords[u.bar], isSplit = cell && cell.length > 1;
    return h('div', { class: 'ivst-keys' },
      h('div', { class: 'ivst-trayhead' },
        h('span', { class: 'ivst-where' }, h('b', null, `Bar ${u.bar + 1}`), isSplit ? (u.half ? ', 2nd half' : ', 1st half') : '', h('span', { class: 'ivst-muted ivst-hide-xs' }, '. Tap a chord to fill it.')),
        h('div', { class: 'ivst-row' },
          h('button', { type: 'button', class: 'ivst-tog is-plain is-small', 'aria-pressed': u.sevenths ? 'true' : 'false', onclick: () => { u.sevenths = !u.sevenths; jam.render(); } }, '7ths'),
          h('button', { type: 'button', class: 'ivst-tog is-plain is-small', 'aria-pressed': u.more ? 'true' : 'false', onclick: () => { u.more = !u.more; jam.render(); } }, 'Borrowed'))),
      h('div', { class: 'ivst-palette' }, dia.map((c, k) => chordBtn(c, String(k + 1)))),
      u.more ? h('div', { class: 'ivst-palette is-borrowed' }, T.borrowedChords(song.key).slice(0, 7).map((c) => chordBtn(c))) : null);
  }
  function chordMods(jam, song, sec, i) {
    const u = U(jam), T = M().theory, Q = T.QUALITIES;
    const cur = currentChord(jam, sec);
    const base = cur || chordAt(song, sec, u.bar, u.half);
    const minor = (Q[base.q] || Q.maj).minor;
    const apply = (ch) => { commit(jam, (s) => setChord(jam, s, i, ch, false), T.chordName(ch, song.key)); audition(song, ch); };
    const qualityBtn = (label, q) => h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': base.q === q ? 'true' : 'false', onclick: () => apply({ ...base, q }) }, label);
    const triad = base.q === 'dim' || base.q === 'm7b5' ? 'dim' : minor ? 'min' : 'maj';
    const cell = sec.chords[u.bar], isSplit = cell && cell.length > 1;
    const canRepeat = u.bar >= 1 && u.bar < sec.bars;
    const prog = sec.prog && B().progById ? B().progById(sec.prog) : null;
    const colourQuals = (minor ? ['m6', 'm9', 'm11', 'mmaj7', 'm7b5', 'dim', 'dim7'] : ['6', '69', '9', 'maj9', '13', '7sus4', '7b9', '7#9', 'aug', 'aug7', 'maj7s11']).filter((q) => Q[q]);
    const hostMenu = window.IVHost && window.IVHost.menu;
    const moreColoursCtl = hostMenu ? hostMenu({
      k: 'ivst-more-colours',
      title: 'More chord colours',
      value: colourQuals.includes(base.q) ? base.q : null,
      show: colourQuals.includes(base.q) ? T.chordName({ ...base, bass: undefined }, song.key) : 'More colours…',
      options: colourQuals.map((q) => ({ value: q, label: T.chordName({ ...base, q, bass: undefined }, song.key) })),
      onChange: (q) => { if (q) apply({ ...base, q }); },
    }) : null;
    const bassCtl = hostMenu ? hostMenu({
      k: 'ivst-bass-note',
      title: 'Bass note',
      value: base.bass == null ? '' : String(base.bass),
      show: base.bass == null ? 'Bass: root' : `Bass: ${T.spellDegree(base.bass, song.key)}`,
      options: [
        { value: '', label: 'Bass: root' },
        ...Array.from({ length: 12 }, (_, k) => ({ value: String(k), label: `Bass: ${T.spellDegree(k, song.key)}` })),
      ],
      onChange: (v) => { const ch = { ...base }; if (v === '') delete ch.bass; else ch.bass = Number(v); apply(ch); },
    }) : null;
    return h('div', { class: 'ivst-modswrap' },
      h('p', { class: 'ivst-subh' }, `Change ${T.chordName(base, song.key)}`),
      h('div', { class: 'ivst-mods', role: 'group', 'aria-label': 'Change the selected chord' },
        qualityBtn(minor ? 'm' : triad === 'dim' ? '°' : 'Major', triad),
        qualityBtn(minor ? 'm7' : '7', minor ? 'm7' : '7'),
        minor ? null : qualityBtn('maj7', 'maj7'),
        qualityBtn('sus2', 'sus2'), qualityBtn('sus4', 'sus4'),
        qualityBtn('add9', minor ? 'madd9' : 'add9'),
        qualityBtn('5', '5'),
        moreColoursCtl,
        bassCtl),
      h('div', { class: 'ivst-mods' },
        h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': isSplit ? 'true' : 'false', onclick: () => commit(jam, (s) => {
          const x = s.sections[i];
          while (x.chords.length < x.bars) x.chords.push([null]);
          const c = x.chords[u.bar];
          const now = c && c[0] ? c[0] : { ...chordAt(s, x, u.bar) };
          x.chords[u.bar] = isSplit ? [now] : [now, { ...now }];
          u.half = isSplit ? 0 : 1;
        }, isSplit ? 'One chord in the bar' : 'Two chords in the bar') }, 'Two chords in bar'),
        h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': 'false', onclick: () => commit(jam, (s) => { const x = s.sections[i]; while (x.chords.length < x.bars) x.chords.push([null]); x.chords[u.bar] = [null]; u.bar = Math.min(x.bars - 1, u.bar + 1); u.half = 0; }, 'Held') }, 'Hold previous'),
        canRepeat ? h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': 'false', title: 'Copies the bars before the selected one over the rest of the section', onclick: () => commit(jam, (s) => {
          const x = s.sections[i];
          while (x.chords.length < x.bars) x.chords.push([null]);
          const n = u.bar;
          for (let b = n; b < x.bars; b++) x.chords[b] = JSON.parse(JSON.stringify(x.chords[(b - n) % n] || [null]));
        }, `Repeated bars 1–${u.bar} to the end`) }, `Repeat bars 1–${u.bar} to the end`) : null),
      // the library is the Chords tab's own door ("Choose chords for Verse"), so no second button here
      prog ? h('p', { class: 'ivst-muted ivst-librow' }, `Based on ${prog.name}`) : null);
  }
  // the section's own overrides, read back in one line so nothing is hidden: "Bass and keys sit out · no fill"
  function sitsOut(jam, song, sec, i) {
    const mute = sec.mute || {}, band = song.band || {};
    const out = ['drums', 'bass', 'gtr', 'keys', 'synth'].filter((k) => mute[k] && !(band[k] && band[k].on === false) && (k !== 'synth' || (band.synth && band.synth.on)));
    const parts = Object.keys(sec.parts || {});
    const bits = [];
    if (out.length) bits.push(`${out.map((k, j) => (j ? INST_NAMES[k].toLowerCase() : INST_NAMES[k])).join(out.length > 2 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1')} sit${out.length > 1 ? '' : 's'} out`);
    if (parts.length) bits.push(`${parts.length === 1 ? 'one part' : `${parts.length} parts`} changed here`);
    if (sec.fill === false) bits.push('no fill');
    if (sec.transition) bits.push(`${sec.transition} transition`);
    if (sec.riff?.steps?.length) bits.push(`${sec.riff.len || sec.riff.steps.length}/16 riff`);
    if (sec.neural?.notes?.length) bits.push(`Co-Write: ${(sec.neural.parts || ['keys']).join(', ')}`);
    if (!bits.length) return null;
    return h('p', { class: 'ivst-overrides' }, h('button', { type: 'button', class: 'ivst-link', onclick: () => openSectionMenu(jam, i) }, bits.join(' · ').replace(/^./, (c) => c.toUpperCase())));
  }
  function duplicateSection(jam, i) {
    const S = M().songs;
    commit(jam, (s) => { s.sections.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(s.sections[i])), id: S.newId() }); }, 'Duplicated');
    select(jam, i + 1);
  }
  function partOverride(jam, i, inst, label, parts) {
    const song = songOf(jam), sec = song.sections[i];
    const cur = (sec.parts || {})[inst] || '';
    const hostMenu = window.IVHost && window.IVHost.menu;
    const defLabel = `Same as the song (${parts[(song.band[inst] || {}).part] || '–'})`;
    const opts = [
      { value: '', label: defLabel },
      ...Object.entries(parts).filter(([k]) => k !== 'none').map(([k, v]) => ({ value: k, label: v })),
    ];
    return h('div', { class: 'ivst-fieldrow' }, h('span', null, label),
      hostMenu ? hostMenu({
        k: `ivst-secpart-${inst}`,
        title: `${label} part in ${sec.name}`,
        value: cur,
        show: cur ? (parts[cur] || cur) : defLabel,
        options: opts,
        onChange: (v) => {
          commit(jam, (s) => {
            const x = s.sections[i];
            const p = { ...(x.parts || {}) };
            if (v) p[inst] = v; else delete p[inst];
            if (Object.keys(p).length) x.parts = p; else delete x.parts;
          });
        },
      }) : h('span', null, cur ? parts[cur] : defLabel));
  }
  function openSectionMenu(jam, i) {
    const song = songOf(jam), sec = song.sections[i], ST = M().styles;
    const item = (label, fn, dis) => h('button', { type: 'button', disabled: !!dis, onclick: () => { d.close(); fn(); } }, label);
    const band = song.band || {};
    const who = () => {
      const x = songOf(jam).sections[i], mute = x.mute || {};
      const tog = (k) => h('button', {
        type: 'button', class: 'ivst-tog ivst-insttog', 'aria-pressed': mute[k] ? 'false' : 'true', 'aria-label': `${INST_NAMES[k]} ${mute[k] ? 'sits out' : 'plays'} in this section`,
        disabled: band[k] && band[k].on === false, title: band[k] && band[k].on === false ? `${INST_NAMES[k]} is off for the whole song` : '',
        onclick: () => { commit(jam, (s) => { const y = s.sections[i]; y.mute = { ...(y.mute || {}), [k]: !mute[k] }; }, `${INST_NAMES[k]} ${mute[k] ? 'plays' : 'sits out'} in ${x.name}`); paint(); },
      }, icon(k), INST_NAMES[k]);
      return h('div', { class: 'ivst-who' },
        h('div', { class: 'ivst-toggles', role: 'group', 'aria-label': 'Who plays in this section' },
          tog('drums'), tog('bass'), tog('gtr'), tog('keys'), band.synth && band.synth.on ? tog('synth') : null,
          h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': x.fill === false ? 'false' : 'true', onclick: () => { commit(jam, (s) => (s.sections[i].fill = x.fill === false)); paint(); } }, x.fill === false ? 'No fill' : 'Fill at end')));
    };
    const whoHost = h('div', { class: 'ivst-whohost' }, who());
    const paint = () => whoHost.replaceChildren(who());
    const d = sheet(sec.name, h('div', { class: 'ivst-menu' },
      h('p', { class: 'ivst-menu-h' }, 'Who plays here'),
      whoHost,
      h('p', { class: 'ivst-menu-h' }, 'Parts in this section'),
      h('div', { class: 'ivst-parts' }, partOverride(jam, i, 'gtr', 'Guitar', ST.GTR_PARTS), partOverride(jam, i, 'keys', 'Keys', ST.KEYS_PARTS),
        song.band.synth && song.band.synth.on ? partOverride(jam, i, 'synth', 'Synth', ST.SYNTH_PARTS) : null),
      h('hr'),
      item('Duplicate', () => duplicateSection(jam, i)),
      item('Move earlier', () => { commit(jam, (s) => { [s.sections[i - 1], s.sections[i]] = [s.sections[i], s.sections[i - 1]]; }); select(jam, i - 1); }, i === 0),
      item('Move later', () => { commit(jam, (s) => { [s.sections[i + 1], s.sections[i]] = [s.sections[i], s.sections[i + 1]]; }); select(jam, i + 1); }, i === song.sections.length - 1),
      item('Clear chords (hold one chord)', () => commit(jam, (s) => { const x = s.sections[i]; const c0 = chordAt(s, x, 0); x.chords = Array.from({ length: x.bars }, (_, b) => (b === 0 ? [c0] : [null])); }, 'Cleared')),
      h('hr'),
      item(`Delete ${sec.name}`, () => { commit(jam, (s) => s.sections.splice(i, 1), `Deleted ${sec.name}`); select(jam, Math.max(0, i - 1)); }, song.sections.length < 2)));
  }
  function openAddSection(jam) {
    const song = songOf(jam), S = M().songs, i = selOf(jam, song);
    const d = sheet('Add a section', h('div', { class: 'ivst-opts' }, SECTION_NAMES.map((n) => h('button', { type: 'button', class: 'ivst-opt', onclick: () => {
      commit(jam, (s) => {
        const same = s.sections.find((x) => x.name === n);
        const prog = isMinorKey(s) ? 'aeolian' : n === 'Chorus' ? 'lift' : n === 'Bridge' ? 'punk' : 'axis';
        const sec = same ? { ...JSON.parse(JSON.stringify(same)), id: S.newId() } : S.section(n, prog, n === 'Intro' || n === 'Outro' || n === 'Breakdown' ? 4 : 8, ENERGY_FOR[n] || 3);
        s.sections.splice(i + 1, 0, sec);
      }, `Added ${n}`);
      d.close();
      select(jam, i + 1);
    } }, h('b', null, n), h('span', null, song.sections.some((x) => x.name === n) ? 'Copies your existing one' : `${ENERGY[ENERGY_FOR[n]]} by default`)))));
  }
  function openMeter(jam) {
    const song = songOf(jam), ME = B().METERS, st = B().STYLES[song.style] || B().STYLES.pop;
    const d = sheet('Time signature', h('div', null,
      h('div', { class: 'ivst-opts' }, Object.entries(ME).map(([k, m]) => h('button', { type: 'button', class: 'ivst-opt', 'aria-pressed': song.meter === k ? 'true' : 'false', onclick: () => { d.close(); if (jam.setMeter) jam.setMeter(k); else commit(jam, (s) => (s.meter = k)); } }, h('b', null, m.label || k), h('span', null, `${m.beats} beats of a ${m.unit || 'quarter'}`)))),
      h('p', { class: 'ivst-muted' }, `${st.name} is written for ${(st.meters || ['4/4']).join(', ')}. Other metres use a general groove.`)));
  }
  function openStyle(jam) {
    const song = songOf(jam), STY = B().STYLES;
    const d = sheet('Style', h('div', null,
      h('div', { class: 'ivst-opts' }, Object.entries(STY).map(([k, s]) => h('button', { type: 'button', class: 'ivst-opt', 'aria-pressed': song.style === k ? 'true' : 'false', onclick: () => {
        let nb = null;
        commit(jam, (x) => {
          const keep = x.band || {};
          nb = B().defaultBand(k);
          for (const i of ['drums', 'bass', 'gtr', 'keys', 'synth']) { if (keep[i]) { nb[i].vol = keep[i].vol; if (keep[i].pack) nb[i].pack = keep[i].pack; } }
          if (keep.gtr) nb.gtr.on = keep.gtr.on && nb.gtr.on; if (keep.keys) nb.keys.on = nb.keys.on && keep.keys.on !== false;
          x.style = k; x.band = nb; x.swing = null;
          if (s.meters && !s.meters.includes(x.meter)) x.meter = s.meters[0];
        }, `${s.name}: sounds and parts updated`);
        try { B().setPrefs({ style: k }); if (nb) B().usePlayers(nb); } catch (e) {}
        d.close();
      } }, h('b', null, s.name), h('span', null, s.desc || '')))),
      h('p', { class: 'ivst-muted' }, 'A style sets the grooves, bass lines and guitar parts. Your chords and sections stay as they are.')));
  }
  const SWING_NAMES = [[0, 'Straight'], [0.24, 'Light'], [0.48, 'Medium'], [0.72, 'Heavy'], [1, 'Triplet']];
  /** rhythm slice 1: the score words Natural and Loose (a measured drummer, or none); until groove.js arrives, plain words. */
  const timingOpts = (song) => { const G = window.IntervalGroove; return G && G.timingWords ? G.timingWords(song) : [['tight', 'Tight', 'On the grid, for practice'], ['natural', 'Natural', 'Small human drift'], ['loose', 'Loose', 'Laid back, more push and pull']]; };
  function openTiming(jam) {
    const body = () => {
      const song = songOf(jam), st = B().STYLES[song.style] || B().STYLES.pop;
      const sw = song.swing ?? st.swing ?? 0;
      const swName = SWING_NAMES.reduce((a, x) => (Math.abs(x[0] - sw) < Math.abs(a[0] - sw) ? x : a))[1];
      return h('div', null,
        h('div', { class: 'ivst-opts' }, timingOpts(song).map(([k, n, dsc], i, o) =>
          h('button', { type: 'button', class: 'ivst-opt', 'aria-pressed': (o.on || song.feel || 'natural') === k ? 'true' : 'false', onclick: () => { commit(jam, (s) => (s.feel = k), `${n} timing`); refresh(); } }, h('b', null, n), h('span', null, dsc)))),
        h('p', { class: 'ivst-muted' }, st.sub === 4 ? `Swing: ${swName.toLowerCase()}. ` : 'This style swings in triplets. ',
          st.sub === 4 ? h('button', { type: 'button', class: 'ivst-link', onclick: () => { d.close(); jam.openTray && jam.openTray('drums'); } }, 'Change it in Drums') : null));
    };
    const d = sheet('Timing', body());
    const refresh = () => { const inner = d.querySelector('.ivst-sheet-in'); inner.replaceChild(body(), inner.children[1]); };
  }
  function openEnding(jam) {
    const song = songOf(jam);
    const cur = song.endingStyle || 'hold';
    const opts = [
      ['hold', 'Hold', 'Final chord rings out'],
      ['button', 'Button', 'Short, tight band stop'],
      ['tag', 'Tag', 'Cadence pickup into tonic ring'],
    ];
    const d = sheet('Ending', h('div', { class: 'ivst-opts' }, opts.map(([k, n, desc]) =>
      h('button', {
        type: 'button',
        class: 'ivst-opt',
        'data-k': `ivst-ending-${k}`,
        'aria-pressed': cur === k ? 'true' : 'false',
        onclick: () => {
          commit(jam, (s) => {
            if (k === 'hold') delete s.endingStyle;
            else s.endingStyle = k;
          }, `Ending: ${n}`);
          d.close();
        },
      }, h('b', null, n), h('span', null, desc)))));
  }

  // ------------------------------------------------------------------ the band
  function voiceLabel(inst, k, v) {
    const b = B();
    if (inst === 'drums') { const ks = b.kitState || {}; return b.RECORDED_KITS && b.RECORDED_KITS[k] && ks[k] && ks[k] !== 'ready' ? `${v} (${ks[k] === 'missing' ? 'unavailable here' : 'loading…'})` : v; }
    return v;
  }
  function bandPanel(jam, song) {
    const b0 = B(), ST = M().styles;
    // songs saved before the synth player joined have none: show the style's own until it is changed
    const b = song.band.synth ? song.band : { ...song.band, synth: b0.defaultBand(song.style).synth };
    const setBand = (fn, msg, coalesce) => { commit(jam, (s) => { if (!s.band.synth) s.band.synth = b0.defaultBand(s.style).synth; fn(s.band); }, msg); try { b0.usePlayers(songOf(jam).band); } catch (e) {} };
    const hostMenu = window.IVHost && window.IVHost.menu;
    // synth engine v1 + Rule 7: sounds in groups via canonical Folio menu (zero native <select>)
    const soundSel = (inst, voices, current) => {
      const opts = [];
      if (b0.VOICE_GROUPS && b0.VOICE_GROUPS[inst]) {
        for (const [g, ids] of b0.VOICE_GROUPS[inst]) {
          const valid = ids.filter((k) => voices[k] && (k === current || !(b0.VOICE_HIDDEN && b0.VOICE_HIDDEN.has(k))));
          if (!valid.length) continue;
          opts.push({ sep: g });
          for (const k of valid) opts.push({ value: k, label: voiceLabel(inst, k, voices[k]) });
        }
      } else {
        for (const [k, v] of Object.entries(voices)) opts.push({ value: k, label: voiceLabel(inst, k, v) });
      }
      return hostMenu ? hostMenu({
        k: `ivst-sound-${inst}`,
        title: `${INST_NAMES[inst]} sound`,
        value: current,
        show: voiceLabel(inst, current, voices[current] || current),
        options: opts,
        onChange: (val) => setBand((x) => { if (inst === 'drums') x.drums.kit = val; else x[inst].voice = val; }, `${INST_NAMES[inst]}: ${voices[val]}`),
      }) : h('span', null, voices[current] || current);
    };
    const partSel = (inst, parts) => {
      const cur = b[inst].part;
      const opts = Object.entries(parts).filter(([k]) => k !== 'none').map(([k, v]) => ({ value: k, label: v }));
      return hostMenu ? hostMenu({
        k: `ivst-part-${inst}`,
        title: `${INST_NAMES[inst]} part`,
        value: cur,
        show: parts[cur] || cur,
        options: opts,
        onChange: (val) => setBand((x) => (x[inst].part = val), `${INST_NAMES[inst]}: ${parts[val]}`),
      }) : h('span', null, parts[cur] || cur);
    };
    const level = (inst) => h('label', { class: 'ivst-vol' }, 'Level', h('input', {
      type: 'range', min: 0, max: 1.4, step: 0.01, value: b[inst].vol ?? 0.8,
      oninput: (e) => {
        const val = Number(e.target.value);
        const cur = songOf(jam);
        if (cur && cur.band && cur.band[inst]) cur.band[inst].vol = val;
        try { b0.setPlayer ? b0.setPlayer(inst, { vol: val }) : b0.usePlayers(cur ? cur.band : b); } catch (err) {}
      },
      onchange: (e) => setBand((x) => (x[inst].vol = Number(e.target.value)), `${INST_NAMES[inst]} level`),
    }));
    const row = (inst, ctl) => h('div', { class: `ivst-inst${b[inst].on ? '' : ' is-off'}` },
      h('span', { class: 'ivst-nm' }, icon(inst), INST_NAMES[inst]),
      h('button', { type: 'button', role: 'switch', class: 'ivst-tog is-plain', 'aria-checked': b[inst].on ? 'true' : 'false', 'aria-pressed': b[inst].on ? 'true' : 'false', 'aria-label': `${INST_NAMES[inst]} ${b[inst].on ? 'on' : 'off'}`, onclick: () => setBand((x) => (x[inst].on = !x[inst].on), `${INST_NAMES[inst]} ${b[inst].on ? 'out' : 'in'}`) }, b[inst].on ? 'On' : 'Off'),
      h('div', { class: 'ivst-ctl' }, ctl), level(inst));
    const I = window.IntervalInstruments ? window.IntervalInstruments.current() : null;
    const yours = I ? (I.family === 'bass' ? 'bass' : I.family === 'guitar' || I.family === 'banjo' || I.family === 'ukulele' ? 'gtr' : null) : 'gtr';
    return h('section', { class: 'ivst-panel ivst-band', 'aria-label': 'The band' },
      h('div', { class: 'ivst-spread' }, h('h2', null, 'The band'),
        yours && b[yours] && b[yours].on ? h('button', { type: 'button', class: 'ivst-link', onclick: () => setBand((x) => (x[yours].on = false), `${INST_NAMES[yours]} out: the part is yours`) }, `Switch off the ${INST_NAMES[yours].toLowerCase()}: you play it`) : h('span', { class: 'ivst-muted' }, 'Switch off the part you play')),
      enginePanel(jam),
      row('drums', b0.kitIcon ? kitKey(jam, b0, b.drums.kit, setBand) : soundSel('drums', b0.KITS, b.drums.kit)),
      row('bass', soundSel('bass', b0.BASS_VOICES, b.bass.voice)),
      row('gtr', [soundSel('gtr', b0.GTR_VOICES, b.gtr.voice), partSel('gtr', ST.GTR_PARTS)]),
      row('keys', [soundSel('keys', b0.KEYS_VOICES, b.keys.voice), partSel('keys', ST.KEYS_PARTS)]),
      b0.SYNTH_VOICES ? row('synth', [soundSel('synth', b0.SYNTH_VOICES, b.synth.voice), partSel('synth', ST.SYNTH_PARTS)]) : null,
      h('div', { class: 'ivst-inst ivst-room' },
        h('span', { class: 'ivst-nm' }, 'Room and master'),
        h('span', null),
        h('div', { class: 'ivst-ctl' }, h('div', { class: 'ivst-seg', role: 'group', 'aria-label': 'Reverb' }, Object.entries(REVERB_NAMES).map(([k, v]) => h('button', { type: 'button', 'aria-pressed': (song.reverb || 'room') === k ? 'true' : 'false', onclick: () => commit(jam, (s) => (s.reverb = k), `${v} reverb`) }, v)))),
        h('label', { class: 'ivst-vol' }, 'Space', h('input', {
          type: 'range', min: 0, max: 1, step: 0.01, value: song.room ?? 0.35,
          oninput: (e) => {
            const val = Number(e.target.value);
            const cur = songOf(jam);
            try { b0.setRoom && b0.setRoom(cur ? cur.reverb || 'room' : 'room', val); } catch (err) {}
          },
          onchange: (e) => commit(jam, (s) => (s.room = Number(e.target.value)), 'Space set'),
        })),
        h('div', { class: 'ivst-ctl' },
          h('button', { type: 'button', class: 'ivst-tog is-plain', 'data-k': 'band-bleed', 'aria-pressed': ((b0.getBleed ? b0.getBleed() : 0.075) > 0.001) ? 'true' : 'false', title: 'Let the drums and amps share a little room sound', onclick: () => { const on = !((b0.getBleed ? b0.getBleed() : 0.075) > 0.001); b0.setBleed && b0.setBleed(on ? 0.075 : 0); jam.render(); } }, 'Studio Bleed'),
          h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': song.phoneBass ? 'true' : 'false', title: 'Adds harmonics so bass lines are audible on small speakers', onclick: () => commit(jam, (s) => (s.phoneBass = !s.phoneBass)) }, 'Phone speaker bass'),
          h('button', { type: 'button', class: 'ivst-tog is-plain', 'aria-pressed': 'false', title: 'Same parts, new human variations', onclick: () => commit(jam, (s) => (s.seed = 1 + Math.floor(Math.random() * 1e6)), 'A new take') }, 'New take'))),
      jam.wmode === 'studio' ? null : rigSection(jam));
  }

  // ------------------------------------------------------------------ Reversible Band Engine Toggle (Classic | Vocab v2)
  function enginePanel(jam) {
    const b0 = B();
    const cur = (b0 && b0.getEngine ? b0.getEngine() : 'classic') || 'classic';
    const readyV2 = !!(window.IntervalBandV2 && window.IntervalBandV2.arrange);
    const hint = cur === 'v2'
      ? (readyV2 ? 'Viterbi voicing, pocket clock & Partner v2' : 'Loading Vocab v2…')
      : 'Standard arranger';
    const opts = [
      { value: 'classic', label: 'Classic' },
      { value: 'v2', label: 'Vocab v2' },
    ];
    return h('div', { class: 'ivj-arcbox', role: 'group', 'aria-label': 'Band engine' },
      h('div', { class: 'ivj-arcbox-head' },
        h('span', { class: 'iv-label' }, 'Band engine'),
        h('small', null, hint)),
      h('div', { class: 'iv-seg is-small', style: 'width:fit-content', role: 'radiogroup', 'aria-label': 'Band engine', 'data-k': 'jam-band-engine' },
        opts.map((opt) => h('button', {
          type: 'button',
          role: 'radio',
          class: opt.value === cur ? 'is-on' : '',
          'aria-checked': String(opt.value === cur),
          'data-k': `jam-engine-${opt.value}`,
          onclick: () => {
            if (!b0 || !b0.setEngine) return;
            const p = b0.setEngine(opt.value);
            jam && jam.api && jam.api.announce && jam.api.announce(`Band engine: ${opt.label}`);
            jam && jam.render && jam.render();
            if (p && p.then) p.then(() => { jam && jam.render && jam.render(); });
          },
        }, opt.label))));
  }

  // ------------------------------------------------------------------ Brain v2.8 · EnergyConductor Arc (Build > Arrangement)
  const ARC_OPTS = [
    { value: 'flat', label: 'Off', hint: 'Steady arrangement energy', bars: [2, 2, 2, 2] },
    { value: 'swell', label: 'Swell', hint: 'Builds from quiet to loud', bars: [1, 2, 3, 4] },
    { value: 'verse-chorus', label: 'Verse-Chorus', hint: 'Quieter verses, bigger choruses', bars: [1, 1, 3, 4] },
    { value: 'breakdown', label: 'Breakdown', hint: 'Pulls back before a heavy drop', bars: [3, 1, 1, 4] },
    { value: 'peak-release', label: 'Peak-Release', hint: 'Rises to a climax then eases back down', bars: [1, 3, 4, 2] },
  ];
  function brandSpan(iconId) {
    const svg = window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all[iconId];
    if (!svg) return null;
    const s = h('span', { class: 'iv-ico ivj-brand-ico', 'aria-hidden': 'true' });
    s.innerHTML = svg;
    return s;
  }
  function energyArcBox(jam) {
    const b0 = B();
    const cur = (b0 && b0.getArc ? b0.getArc() : 'flat') || 'flat';
    const meta = ARC_OPTS.find((x) => x.value === cur) || ARC_OPTS[0];
    return h('div', { class: 'ivj-arcbox', role: 'group', 'aria-label': 'Band Arc arrangement energy' },
      h('div', { class: 'ivj-arcbox-head' },
        h('span', { class: 'iv-label ivj-brand-h' }, brandSpan('band-arc'), 'Band Arc'),
        h('div', { class: 'ivj-arcvis', 'aria-hidden': 'true', title: meta.hint },
          (meta.bars || [2, 2, 2, 2]).map((lvl) => h('i', { style: `height:${5 + lvl * 3.5}px` }))),
        h('small', null, meta.hint)),
      h('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': 'Song energy', 'data-k': 'jam-energy-arc' },
        ARC_OPTS.map((opt) => h('button', {
          type: 'button',
          role: 'radio',
          class: opt.value === cur ? 'is-on' : '',
          'aria-checked': String(opt.value === cur),
          'data-k': `jam-arc-${opt.value}`,
          title: opt.hint,
          onclick: () => {
            if (b0 && b0.setArc) b0.setArc(opt.value);
            if (jam && jam.bandOn && jam.bandOn() && b0 && b0.updateLoop) b0.updateLoop({});
            jam && jam.api && jam.api.announce && jam.api.announce(`Energy arc: ${opt.label}`);
            jam && jam.render && jam.render();
          },
        }, opt.label))));
  }

  // ------------------------------------------------------------------ Stage 5 · Interactive Polymetric Riff Grid (Jam → Write → Arrangement)
  function riffGridFold(jam, song) {
    const u = U(jam), i = selOf(jam, song), sec = song.sections[i];
    const b0 = B();
    const curEngine = (b0 && b0.getEngine ? b0.getEngine() : 'classic') || 'classic';
    const riff = sec.riff && Array.isArray(sec.riff.steps) && sec.riff.steps.length ? sec.riff : null;
    const len = riff ? (riff.len || riff.steps.length) : 0;
    const summaryText = riff ? `Polymetric riff grid · ${len}/16` : 'Polymetric riff grid';

    const applyPreset = (p) => {
      u.riffOpen = true;
      commit(jam, (s) => {
        s.sections[i].riff = { name: p.label, len: p.len, steps: p.steps.map((x) => ({ ...x })) };
      }, `${sec.name}: ${p.label}`);
    };
    const clearRiff = () => {
      u.riffOpen = true;
      commit(jam, (s) => { delete s.sections[i].riff; }, `${sec.name}: riff cleared`);
    };
    const resizeRiff = (nextLen) => {
      u.riffOpen = true;
      commit(jam, (s) => {
        const cur = s.sections[i].riff?.steps || RIFF_PRESETS[0].steps;
        const steps = Array.from({ length: nextLen }, (_, k) => cur[k] ? { ...cur[k] } : { f: k % 2 ? 0 : -1, m: k % 2 ? 1 : 0, power: false });
        s.sections[i].riff = { len: nextLen, steps };
      }, `Riff cycle: ${nextLen}/16`);
    };
    const cycleStepPitch = (stepIdx) => {
      u.riffOpen = true;
      commit(jam, (s) => {
        const cur = s.sections[i].riff;
        if (!cur || !cur.steps[stepIdx]) return;
        const st = cur.steps[stepIdx];
        const idx = RIFF_DEGREES.findIndex((d) => d.f === st.f);
        const next = RIFF_DEGREES[(idx + 1) % RIFF_DEGREES.length];
        st.f = next.f;
        if (next.f < 0) { st.m = 0; st.power = false; }
      });
    };
    const toggleStepArt = (stepIdx) => {
      u.riffOpen = true;
      commit(jam, (s) => {
        const cur = s.sections[i].riff;
        if (!cur || !cur.steps[stepIdx] || cur.steps[stepIdx].f < 0) return;
        const st = cur.steps[stepIdx];
        if (st.m) { st.m = 0; st.power = true; }
        else { st.m = 1; st.power = false; }
      });
    };

    const meterStr = sec.meter || song.meter || '4/4';
    const alignText = riff
      ? (len === 16 ? `16/16 over ${meterStr} · 1-bar groove` : `${len}/16 over ${meterStr} · resets bar 4`)
      : 'Choose a preset or cycle length to author a locked dual-guitar & kick riff for this section.';

    const body = h('div', { class: 'ivst-riffbox' },
      h('div', { class: 'ivst-riff-row', 'data-k': 'ivs-riff-presets' },
        RIFF_PRESETS.map((p) => h('button', {
          type: 'button',
          class: 'ivst-tog is-plain is-small',
          'data-k': `ivs-riff-preset-${p.id}`,
          'aria-pressed': String(riff && riff.name === p.label),
          onclick: () => applyPreset(p),
        }, p.label)),
        riff ? h('button', {
          type: 'button',
          class: 'ivst-tog is-plain is-small',
          'data-k': 'ivs-riff-clear',
          onclick: clearRiff,
        }, 'Off') : null),
      riff ? h('div', { class: 'ivst-riff-row' },
        h('span', { class: 'ivcw-lbl' }, 'Cycle'),
        h('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': 'Riff cycle length' },
          [5, 7, 8, 9, 16].map((n) => h('button', {
            type: 'button',
            role: 'radio',
            class: len === n ? 'is-on' : '',
            'aria-checked': String(len === n),
            onclick: () => resizeRiff(n),
          }, `${n}/16`)))) : null,
      riff ? h('div', { class: 'ivst-riff-steps', 'data-k': 'ivs-riff-grid', style: `--riff-cols:${Math.min(len, 8)}` },
        riff.steps.slice(0, len).map((st, idx) => {
          const isRest = st.f < 0;
          const isPm = !isRest && !!st.m;
          return h('div', { class: `ivst-riff-cell${isRest ? ' is-rest' : (isPm ? ' is-pm' : ' is-open')}` },
            h('button', {
              type: 'button',
              class: 'ivst-riff-hit',
              'data-k': `ivs-riff-step-${idx}`,
              'aria-label': `Step ${idx + 1}: ${isRest ? 'rest' : riffDegLabel(st.f)}`,
              onclick: () => cycleStepPitch(idx),
            }, h('small', null, String(idx + 1)), h('b', null, riffDegLabel(st.f))),
            h('button', {
              type: 'button',
              class: 'ivst-riff-art',
              disabled: isRest,
              'aria-label': `Step ${idx + 1} articulation: ${isPm ? 'palm mute' : 'power chord'}`,
              onclick: () => toggleStepArt(idx),
            }, isRest ? '–' : (isPm ? 'PM' : '5')));
        })) : null,
      h('div', { class: 'ivst-riff-foot' },
        h('span', { class: 'ivst-muted' }, alignText),
        curEngine !== 'v2' ? h('button', {
          type: 'button',
          class: 'ivst-link',
          'data-k': 'ivs-riff-enable-v2',
          onclick: () => {
            if (!b0 || !b0.setEngine) return;
            const p = b0.setEngine('v2');
            jam && jam.render && jam.render();
            if (p && p.then) p.then(() => { jam && jam.render && jam.render(); });
          },
        }, 'Use Vocab v2 to hear riff') : null));

    const fold = h('details', { class: 'iv-jam-formgroup ivb-studies ivst-riff-fold', 'data-k': 'ivs-riff-fold', open: u.riffOpen || null },
      h('summary', { class: 'iv-label' }, summaryText),
      body);
    fold.addEventListener('toggle', () => { u.riffOpen = fold.open; });
    return fold;
  }

  // ------------------------------------------------------------------ Stage 5 · Lazy Local GPU Co-Composer (Co-Write)
  let coCompWait = null;
  function loadCoComposer() {
    if (window.IVCoComposer) return Promise.resolve(window.IVCoComposer);
    if (!coCompWait) {
      coCompWait = new Promise((res, rej) => {
        const sc = document.createElement('script');
        sc.src = new URL('co-composer.js?v=@@HASH:co-composer.js@@', document.baseURI).href;
        sc.onload = () => (window.IVCoComposer ? res(window.IVCoComposer) : rej(new Error('co-composer')));
        sc.onerror = rej;
        document.head.appendChild(sc);
      }).catch((e) => { coCompWait = null; throw e; });
    }
    return coCompWait;
  }
  function coWriteFold(jam, song) {
    const u = U(jam), i = selOf(jam, song), sec = song.sections[i];
    const hasNeural = !!(sec?.neural?.notes?.length);
    const body = h('div', { class: 'ivcw-host', 'data-k': 'ivcw-host' });
    const mountNow = () => {
      if (window.IVCoComposer) {
        window.IVCoComposer.mount(body, jam);
      } else {
        body.textContent = 'Loading Co-Write…';
        loadCoComposer().then((cc) => {
          if (body.isConnected) cc.mount(body, jam);
        }, () => {
          if (body.isConnected) body.textContent = 'Could not load co-composer.js';
        });
      }
    };
    const fold = h('details', { class: 'iv-jam-formgroup ivb-studies ivst-cowrite-fold', 'data-k': 'ivs-cowrite-fold', open: u.coWriteOpen || null },
      h('summary', { class: 'iv-label' }, hasNeural ? `Co-Write · Local GPU · active (${sec.neural.parts.join(', ')})` : 'Co-Write · Local GPU'),
      body);
    fold.addEventListener('toggle', () => {
      u.coWriteOpen = fold.open;
      if (fold.open) mountNow();
    });
    if (u.coWriteOpen) mountNow();
    return fold;
  }

  // ------------------------------------------------------------------ Brain v2.8 · 24-Rig 6-Bank Selector & Progressive Tweak Rack (Lazy-loaded rig-ui.js)
  let rigUiWait = null;
  function loadRigUi() {
    if (window.IVRigUI) return Promise.resolve(window.IVRigUI);
    if (!rigUiWait) {
      rigUiWait = new Promise((res, rej) => {
        const sc = document.createElement('script');
        sc.src = new URL('rig-ui.js?v=@@HASH:rig-ui.js@@', document.baseURI).href;
        sc.onload = () => (window.IVRigUI ? res(window.IVRigUI) : rej(new Error('rig-ui')));
        sc.onerror = rej;
        document.head.appendChild(sc);
      }).catch((e) => { rigUiWait = null; throw e; });
    }
    return rigUiWait;
  }
  function rigSection(jam, studio) {
    const b0 = B();
    if (!b0 || !b0.getRigs) return null;
    const host = h('div', { class: 'ivj-rigbox', 'data-k': 'jam-rig-section' });
    const mount = ui => ui.mount(host, jam, studio && (() => ready(jam) && songOf(jam)?.band
      ? h('div', { class: 'ivst' }, bandPanel(jam, songOf(jam))) : null));
    if (window.IVRigUI) {
      mount(window.IVRigUI);
    } else {
      host.textContent = studio ? 'Loading…' : 'Tone Rack';
      loadRigUi().then(ui => { if (host.isConnected) mount(ui); }, () => {
        if (host.isConnected) host.replaceChildren(h('button', { type: 'button', class: 'iv-btn', onclick: () => jam.render() }, 'Retry'));
      });
    }
    return host;
  }

  // the drum kit: one owner (Band). A key that prints the kit; tap it for the drawn chooser, each kit heard as you pick it
  const kitName = (b0, k) => (b0.KIT_NAME && b0.KIT_NAME[k]) || String((b0.KITS || {})[k] || 'Kit').replace(/ kit$/i, '');
  function kitKey(jam, b0, cur, setBand) {
    const pic = h('span', { class: 'ivst-kit-i' }); pic.innerHTML = b0.kitIcon(cur);
    return h('button', { type: 'button', class: 'ivst-kitkey', 'data-k': 'ivst-kit', 'aria-haspopup': 'dialog', 'aria-label': `Drum kit: ${kitName(b0, cur)}. Change`, onclick: () => openKits(jam, setBand) },
      pic, h('b', null, kitName(b0, cur)), h('span', { class: 'ivst-caret', 'aria-hidden': 'true' }));
  }
  let auditionT = [];
  function openKits(jam, setBand) {
    const b0 = B();
    const audition = () => {
      if (jam.playing) return;
      auditionT.forEach(clearTimeout);
      auditionT = [['K', 0.85, 0], ['H', 0.6, 160], ['S', 0.85, 320], ['H', 0.55, 480]].map(([k, v, t]) => setTimeout(() => { try { b0.hit(k, v); } catch (e) {} }, t + 120));
    };
    const body = () => {
      const cur = (songOf(jam).band.drums || {}).kit, st = (id) => (b0.kitState && b0.kitState[id]) || '';
      return h('div', { class: 'ivst-kits', role: 'radiogroup', 'aria-label': 'Drum kit' },
        Object.keys(b0.KITS || {}).map((id) => {
          const pic = h('span', { class: 'ivst-kit-i' }); pic.innerHTML = b0.kitIcon(id);
          return h('button', { type: 'button', role: 'radio', class: `ivst-kit${id === cur ? ' is-on' : ''}`, 'aria-checked': String(id === cur), 'data-k': `ivst-kit-${id}`,
            onclick: () => {
              if (id !== cur) { setBand((x) => (x.drums.kit = id), `Drums: ${kitName(b0, id)}`); try { b0.setPrefs({ followStyle: false }); } catch (e) {} }
              refresh();
              (b0.refreshVoice ? b0.refreshVoice() : Promise.resolve()).then(() => { audition(); refresh(); });
            } },
            pic, h('span', { class: 'ivst-kit-t' }, h('b', null, kitName(b0, id)), h('small', null, st(id) === 'loading' ? 'Loading…' : st(id) === 'missing' ? 'Unavailable here' : (b0.KIT_ABOUT || {})[id] || '')));
        }));
    };
    const d = sheet('Drum kit', body(), { onClose: () => auditionT.forEach(clearTimeout) });
    const refresh = () => { if (!d.isConnected) return; const inner = d.querySelector('.ivst-sheet-in'); inner.replaceChild(body(), inner.children[1]); };
  }

  // ------------------------------------------------------------------ what Jam calls
  function ready(jam) { const b = B(); return !!(b && b.mods && b.mods.theory && jam && jam.song && songOf(jam) && songOf(jam).sections && songOf(jam).sections.length); }
  window.IntervalStudio = {
    version: 1,
    // above the tabs: the song's settings and its map, so form, harmony, band and drums share one picture
    head(jam) {
      if (!ready(jam)) return null;
      const song = songOf(jam);
      return h('div', { class: 'ivst ivst-head' }, settings(jam, song), songMap(jam, song));
    },
    openMeter(jam) { if (ready(jam)) openMeter(jam); },
    // S3: 3 permanent Build tabs — 'arrangement' holds Song settings, map, section editor, EnergyConductor arc & chords fold
    section(jam, part = 'arrangement') {
      if (!ready(jam)) return false;
      const song = songOf(jam);
      if (part === 'chords') {
        jam.songHost.replaceChildren(h('div', { class: 'ivst' }, sectionChords(jam, song)));
        return true;
      }
      const fold = h('details', { class: 'iv-jam-formgroup ivb-studies ivst-chords-fold' },
        h('summary', { class: 'iv-label' }, 'Section chord chart & voicings'),
        sectionChords(jam, song));
      jam.songHost.replaceChildren(
        h('div', { class: 'ivst' }, settings(jam, song), songMap(jam, song), sectionPanel(jam, song), energyArcBox(jam), fold, riffGridFold(jam, song), coWriteFold(jam, song)),
      );
      return true;
    },
    energyArcPanel(jam) { return energyArcBox(jam); },
    enginePanel(jam) { return enginePanel(jam); },
    rigPanel: rigSection,
    band(jam) {
      if (!ready(jam)) return false;
      const song = songOf(jam);
      if (!song.band) return false;
      jam.bandHost.replaceChildren(h('div', { class: 'ivst' }, bandPanel(jam, song)));
      return true;
    },
  };
})();

