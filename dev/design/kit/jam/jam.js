/* Jam on the kit · prototype behaviour.
   Enough to try the layout by hand: switch Play and Write, pick a bar, change its chord, open the track list,
   press Play and watch the chart and the neck follow. It makes no sound and stores nothing. */
(() => {
  const I = (window.IntervalIcons && window.IntervalIcons.all) || {}
  const ico = n => I[n] || ''
  const $ = id => document.getElementById(id)
  const q = new URLSearchParams(location.search)
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))

  // ---- the music the prototype knows: C major, a hand at frets 2 to 6 ----
  const PC = {C: 0, 'D♭': 1, D: 2, 'E♭': 3, E: 4, F: 5, 'F♯': 6, G: 7, 'A♭': 8, A: 9, 'B♭': 10, B: 11}
  const NAME = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
  const DEG = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7']
  const SCALE = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 2, 4, 7, 9]
  const OPEN = [64, 59, 55, 50, 45, 40], STRING = ['E', 'B', 'G', 'D', 'A', 'E']   // string 1 is the thinnest
  const CH = {
    C: {n: 'I', f: 'home', t: ['C', 'E', 'G']}, Dm: {n: 'ii', f: 'away', t: ['D', 'F', 'A']}, Em: {n: 'iii', f: 'home', t: ['E', 'G', 'B']},
    F: {n: 'IV', f: 'away', t: ['F', 'A', 'C']}, G: {n: 'V', f: 'tension', t: ['G', 'B', 'D']}, Am: {n: 'vi', f: 'home', t: ['A', 'C', 'E']},
    'B°': {n: 'vii°', f: 'tension', t: ['B', 'D', 'F']},
    Cmaj7: {n: 'Imaj7', f: 'home', t: ['C', 'E', 'G', 'B']}, Dm7: {n: 'ii7', f: 'away', t: ['D', 'F', 'A', 'C']}, Fmaj7: {n: 'IVmaj7', f: 'away', t: ['F', 'A', 'C', 'E']},
    G7: {n: 'V7', f: 'tension', t: ['G', 'B', 'D', 'F']}, Am7: {n: 'vi7', f: 'home', t: ['A', 'C', 'E', 'G']},
    Fm: {n: 'iv', f: 'away', t: ['F', 'A♭', 'C'], from: 'C minor'}, 'B♭': {n: '♭VII', f: 'away', t: ['B♭', 'D', 'F'], from: 'C minor'},
    'A♭': {n: '♭VI', f: 'away', t: ['A♭', 'C', 'E♭'], from: 'C minor'}, 'E♭': {n: '♭III', f: 'away', t: ['E♭', 'G', 'B♭'], from: 'C minor'},
  }
  const IN_KEY = ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°'], SEVENTHS = ['Cmaj7', 'Dm7', 'Fmaj7', 'G7', 'Am7'], BORROWED = ['Fm', 'B♭', 'A♭', 'E♭']
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]
  // What stays and what moves between two chords, in the player's words.
  function moves(a, b) {
    const A = CH[a].t, B = CH[b].t
    const keep = A.filter(x => B.includes(x))
    const free = A.filter(x => !B.includes(x)), out = []
    for (const y of B.filter(y => !A.includes(y))) {
      let best = null
      for (const x of free) { let d = (PC[y] - PC[x] + 12) % 12; if (d > 6) d -= 12; if (Math.abs(d) <= 2 && (!best || Math.abs(d) < Math.abs(best.d))) best = {x, d} }
      if (best) { free.splice(free.indexOf(best.x), 1); out.push(`${best.x} ${best.d < 0 ? 'down' : 'up'} to ${y}`) }
    }
    return {keep, out}
  }
  function cueLine(a, b) {
    if (a === b) return `Stay on ${a}.`
    const m = moves(a, b)
    return [m.keep.length ? `Keep ${list(m.keep)}.` : '', m.out.length ? `Move ${list(m.out)}.` : ''].filter(Boolean).join(' ')
  }

  // ---- state ----
  const S = {
    mode: q.get('mode') === 'write' ? 'write' : 'play', theme: q.get('theme') === 'dark' ? 'dark' : '',
    side: ['open', 'tracks', 'tempo'].includes(q.get('side')) ? q.get('side') : '', tab: ['chords', 'section', 'band', 'drums'].includes(q.get('tab')) ? q.get('tab') : 'chords',
    bar: Math.max(0, Math.min(3, (+q.get('bar') || 1) - 1)), now: 0, playing: false, chart: ['C', 'G', 'Am', 'F'],
    show: 'scale', labels: 'notes', layout: 'five', reharm: 'written', energy: 3, bars: 4, arc: 'off', tempo: 92,
    meter: '4/4', hold: false, listen: false, follow: false, next: true, shapes: false, outside: true, countin: true,
    parts: {Drums: true, Bass: true, Guitar: true, Keys: true, Synth: false}, lo: 2, hi: 6, dirty: false, undo: null,
  }
  if (CH[q.get('chord')]) S.chart[S.bar] = q.get('chord')
  let timer = 0

  // ---- small builders, all kit primitives ----
  const btn = (k, label, cls = '', attrs = '') => `<button type="button" class="ik-btn ${cls}" data-k="${k}" ${attrs}>${label}</button>`
  const toggle = (k, label, on, cls = 'is-small', attrs = '') => btn(k, label, cls, `aria-pressed="${on ? 'true' : 'false'}" data-toggle="${k}" ${attrs}`)
  const filt = (k, label, on) => `<button type="button" class="ik-chip" data-k="${k}" data-toggle="${k}" aria-pressed="${on ? 'true' : 'false'}">${label}</button>`
  const seg = (k, label, value, opts, cls = '') => `<div class="ik-seg ${cls}" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}:${v}" data-set="${k}" data-v="${v}" aria-checked="${v === value ? 'true' : 'false'}">${t}</button>`).join('')}</div>`
  const group = (title, body, note = '') => `<section class="jp-group"><h3 class="ik-kicker">${title}</h3>${body}${note ? `<p class="ik-note">${note}</p>` : ''}</section>`

  // ---- regions ----
  function rail() {
    const places = [['fretboard', 'Fretboard'], ['library', 'Library'], ['stand', 'Stand'], ['practice', 'Practice'], ['jam', 'Jam']]
    $('rail').innerHTML = `<a class="jp-brand" href="#" data-k="brand" aria-label="Interval, home"><img src="../../../../icon.svg" alt="">interval</a>
      <div class="ik-seg is-rail">${places.map(([i, t]) => `<a href="#" data-k="place:${i}" ${i === 'jam' ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span></a>`).join('')}</div>
      <span class="jp-grow"></span>${btn('settings', ico('gear'), 'is-quiet is-icon jp-set', 'aria-label="Settings"')}`
  }
  function top() {
    $('top').innerHTML = `<h1>Jam</h1>
      ${btn('key', `<span>C major<span class="jp-only-desk"> · Guitar</span></span>${ico('down')}`, 'is-small', 'aria-label="Key and instrument: C major, guitar. Change"')}
      ${btn('tuner', ico('tuner'), 'is-quiet is-icon', 'aria-label="Tuner"')}${btn('find', ico('search'), 'is-quiet is-icon', 'aria-label="Find"')}
      ${btn('settings2', ico('gear'), 'is-quiet is-icon jp-only-phone', 'aria-label="Settings"')}`
  }
  function song() {
    $('song').innerHTML = `${btn('song', `<span><b>Four-chord loop</b><small>C major · ${S.tempo} bpm · 4/4 · ${S.bars} bars</small></span>${ico('down')}`, 'jp-songkey', `data-act="tracks" aria-expanded="${S.side === 'tracks'}" aria-label="Track: Four-chord loop. Choose another"`)}
      <span class="jp-grow jp-only-desk"></span>
      ${seg('mode', 'Play or write', S.mode, [['play', 'Play'], ['write', 'Write']])}
      ${btn('pin', ico('pin'), 'is-quiet is-icon jp-pin', 'aria-label="Pin this track to your Stand"')}`
  }
  const shown = () => S.playing && S.mode === 'play' ? S.now : S.bar
  function chart() {
    const sel = shown()
    $('chart').innerHTML = `${btn('section', `<b>Verse</b><small>${S.bars} bars</small>`, 'jp-section', `data-act="section" aria-label="Section: Verse, ${S.bars} bars${S.mode === 'write' ? '. Edit' : ''}"`)}
      <ol class="jp-bars">${S.chart.map((c, i) => `<li><button type="button" class="ik-card jp-bar" data-k="bar:${i}" data-bar="${i}" ${i === sel ? 'aria-current="true"' : ''} aria-label="Bar ${i + 1}: ${c}, ${CH[c].n}, ${CH[c].f}${S.mode === 'write' ? '. Edit' : '. Show on the neck'}">
        <span class="jp-num" aria-hidden="true">${i + 1}</span><span class="ik-figure">${c}</span><span class="ik-note">${CH[c].n}<span class="jp-fn"> · ${CH[c].f}</span></span>${S.playing && i === S.now && S.mode === 'write' ? '<span class="jp-now" aria-hidden="true"></span>' : ''}</button></li>`).join('')}</ol>
      ${S.mode === 'write' ? btn('addsection', ico('plus'), 'is-quiet is-icon', 'aria-label="Add a section"') : ''}`
  }
  function neck() {
    const el = $('board'), cur = S.chart[shown()], nxt = S.chart[(shown() + 1) % S.chart.length]
    const w = el.clientWidth, legendH = 44, h = Math.max(120, el.clientHeight - legendH)
    if (!w) return
    const gut = 34, foot = 22, top = 8, right = 8
    const room = Math.floor((w - gut - right - 30) / 56)
    let f0 = 0, f1 = Math.min(15, room)
    if (f1 < S.hi + 1) { f0 = Math.max(1, S.lo - 1); f1 = Math.max(S.hi, f0 + room - 1) }
    const openW = f0 === 0 ? 30 : 0, k0 = Math.max(f0, 1), x0 = gut + openW, fw = (w - x0 - right) / (f1 - k0 + 1)
    const gap = (h - top - foot) / 6, y = s => top + gap / 2 + s * gap
    const cx = f => f === 0 ? gut + openW / 2 : x0 + (f - k0 + 0.5) * fw
    const curT = CH[cur].t.map(n => PC[n]), nxtT = CH[nxt].t.map(n => PC[n]), root = curT[0]
    const pool = S.show === 'penta' ? PENTA : S.show === 'tones' ? [] : SCALE
    const spell = pc => { const i = curT.indexOf(pc); return i >= 0 ? CH[cur].t[i] : NAME[pc] }
    let g = ''
    if (S.lo >= k0) g += `<rect class="nk-hand" x="${x0 + (S.lo - k0) * fw}" y="${top}" width="${(Math.min(S.hi, f1) - S.lo + 1) * fw}" height="${h - top - foot}" rx="6"/>`
    for (let f = k0; f <= f1 + 1; f++) g += `<line class="nk-fret" x1="${x0 + (f - k0) * fw}" x2="${x0 + (f - k0) * fw}" y1="${top + 4}" y2="${h - foot - 4}"/>`
    if (f0 === 0) g += `<line class="nk-nut" x1="${x0}" x2="${x0}" y1="${top + 4}" y2="${h - foot - 4}"/>`
    for (let s = 0; s < 6; s++) g += `<line class="nk-string" x1="${gut}" x2="${w - right}" y1="${y(s)}" y2="${y(s)}" stroke-width="${1 + s * 0.28}"/><text class="nk-lab" x="${gut / 2}" y="${y(s)}">${STRING[s]}</text>`
    for (let f = f0; f <= f1; f++) g += `<text class="nk-lab${[3, 5, 7, 9, 12, 15].includes(f) ? ' is-mark' : ''}" x="${cx(f)}" y="${h - foot / 2}">${f}</text>`
    const r = Math.max(9, Math.min(15, gap * 0.36, fw * 0.3))
    for (let s = 0; s < 6; s++) for (let f = f0; f <= f1; f++) {
      const pc = (OPEN[s] + f) % 12, inChord = curT.includes(pc)
      if (!inChord && !pool.includes(pc)) continue
      if (inChord && !SCALE.includes(pc) && !S.outside) continue
      const X = cx(f), Y = y(s), inHand = f >= S.lo && f <= S.hi
      if (!inHand) { g += `<circle class="nk-far" cx="${X}" cy="${Y}" r="${inChord ? 3.5 : 2.2}"/>`; continue }
      const kind = pc === root ? 'root' : inChord ? (SCALE.includes(pc) ? 'tone' : 'out') : 'fits'
      if (S.next && nxtT.includes(pc) && kind !== 'root') g += `<circle class="nk-ring" cx="${X}" cy="${Y}" r="${r + 3.5}"/>`
      g += kind === 'root' ? `<rect class="nk-root" x="${X - r * 0.9}" y="${Y - r * 0.9}" width="${1.8 * r}" height="${1.8 * r}" rx="3" transform="rotate(45 ${X} ${Y})"/>` : `<circle class="nk-${kind}" cx="${X}" cy="${Y}" r="${r}"/>`
      const lab = S.labels === 'blank' ? '' : S.labels === 'degrees' ? DEG[pc] : S.labels === 'fingers' ? String(Math.max(1, Math.min(4, f - S.lo))) : S.labels === 'both' ? spell(pc) + DEG[pc] : spell(pc)
      if (lab) g += `<text ${kind === 'fits' ? '' : 'class="nk-on"'} x="${X}" y="${Y}">${lab}</text>`
    }
    const key = (cls, d = '<circle cx="7" cy="7" r="5.5"/>') => `<svg viewBox="0 0 14 14" aria-hidden="true" class="${cls}">${d}</svg>`
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${cur} on the neck, frets ${S.lo} to ${S.hi}">${g}</svg>
      <figcaption class="jp-legend"><a class="ik-link" href="#" data-k="lg:root">${key('nk-root', '<rect x="2.5" y="2.5" width="9" height="9" rx="1.5" transform="rotate(45 7 7)"/>')}<span class="jp-only-desk">${CH[cur].t[0]}&nbsp;</span>root</a><a class="ik-link" href="#" data-k="lg:tone">${key('nk-tone')}<span class="jp-only-desk">${cur}&nbsp;</span>tone</a><a class="ik-link jp-far-key" href="#" data-k="lg:fits">${key('nk-fits')}also fits</a>${S.next ? `<a class="ik-link" href="#" data-k="lg:next">${key('nk-ring', '<circle cx="7" cy="7" r="3.2" class="nk-fits"/><circle cx="7" cy="7" r="6"/>')}<span class="jp-only-desk">in ${nxt},&nbsp;</span>next</a>` : ''}<span class="jp-hand">${btn('prev', ico('prev'), 'is-quiet is-icon is-small', 'data-act="prev" aria-label="Previous position"')}<b aria-live="polite"><span class="jp-only-desk">Frets </span>${S.lo}–${S.hi}</b>${btn('nextpos', ico('next'), 'is-quiet is-icon is-small', 'data-act="nextpos" aria-label="Next position"')}</span></figcaption>`
  }
  function cue() {
    const i = shown(), cur = S.chart[i], nxt = S.chart[(i + 1) % S.chart.length], c = CH[cur]
    const outside = c.t.filter(n => !SCALE.includes(PC[n]))
    const borrowed = c.from ? ` ${list(outside)} ${outside.length > 1 ? 'are' : 'is'} borrowed from ${c.from}.` : ''
    $('cue').innerHTML = `<p class="ik-text"><b>${cur}:</b> land on ${list(c.t)}.${borrowed} <b>Next, ${nxt}.</b> ${cueLine(cur, nxt)}</p>
      <p class="ik-note jp-only-phone">The filled notes belong to the chord sounding now. A ring marks a note of the chord that comes next.</p>`
  }
  function transport() {
    $('transport').innerHTML = `${btn('play', `${ico(S.playing ? 'stop' : 'play')}<span class="jp-only-desk">${S.playing ? 'Stop' : 'Play'}</span>`, 'is-primary', `data-act="play" aria-label="${S.playing ? 'Stop' : 'Play'}"`)}
      <div class="jp-tempo" role="group" aria-label="Tempo">${btn('slower', ico('minus'), 'is-quiet is-icon', 'data-act="slower" aria-label="Slower"')}${btn('bpm', `<span>${S.tempo}<span class="jp-only-desk"> bpm</span></span>`, 'jp-bpm', `data-act="tempo" aria-expanded="${S.side === 'tempo'}" aria-label="Tempo ${S.tempo} beats a minute, 4/4. Change tempo and time"`)}${btn('faster', ico('plus'), 'is-quiet is-icon', 'data-act="faster" aria-label="Faster"')}</div>
      ${btn('meter', '4/4', 'jp-only-desk', 'data-act="tempo" aria-label="Time signature 4/4. Change"')}
      ${toggle('hold', `${ico('hold')}<span class="jp-only-desk">Hold this bar</span>`, S.hold, '', 'aria-label="Hold this bar"')}
      ${toggle('countin', 'Count-in', S.countin, 'is-quiet jp-only-desk')}
      <span class="jp-grow"></span>
      ${toggle('listen', `${ico('listen')}<span class="jp-only-desk">${S.listen ? 'Listening · mic' : 'Listen to me'}</span>`, S.listen, '', 'aria-label="Listen to my instrument"')}
      ${S.mode === 'write' ? '' : btn('more', ico('sliders'), 'is-icon jp-only-phone', `data-act="side" aria-expanded="${S.side === 'open'}" aria-label="Neck options"`)}`
  }

  // ---- the inspector: what to show (Play), what to change (Write), which track ----
  function sidePlay() {
    const cur = S.chart[shown()]
    return {title: 'On the neck', body:
      group('Notes shown', seg('show', 'Notes shown', S.show, [['scale', 'Scale'], ['mode', 'Chord’s mode'], ['tones', 'Chord tones'], ['penta', 'Pentatonic']], 'jp-two')) +
      group('Written on each note', seg('labels', 'Labels', S.labels, [['notes', 'Notes'], ['degrees', 'Degrees'], ['both', 'Both'], ['fingers', 'Fingers'], ['blank', 'Blank']], 'jp-fill')) +
      group('How the neck is divided', seg('layout', 'Layout', S.layout, [['five', 'Five positions'], ['three', 'Three per string'], ['boxes', 'Pentatonic boxes'], ['whole', 'Whole neck']], 'jp-two')) +
      group('Also show', `<div class="jp-row">${filt('next', 'Next chord', S.next)}${filt('shapes', 'Chord shapes', S.shapes)}${filt('follow', 'Follow the chords', S.follow)}${filt('outside', 'Outside notes', S.outside)}</div>`) +
      group('Why these notes', `<p class="ik-text">${S.show === 'tones' ? `Only ${list(CH[cur].t)}, the notes of ${cur}. Any of them sounds settled while ${cur} lasts.` : S.show === 'penta' ? 'Five notes of C major with F and B left out, so no two of them sit a half step apart.' : 'The seven notes of C major, where the hand sits now. Filled notes belong to the chord sounding. Ringed notes belong to the chord that comes next.'}</p>
        <div class="jp-links"><a class="ik-link" href="#" data-k="l1">This key on the circle</a><a class="ik-link" href="#" data-k="l3">The 7 in Intervals</a><a class="ik-link" href="#" data-k="l2">Why one note changes over each chord</a><a class="ik-link" href="#" data-k="l4">Compare C Ionian with Mixolydian</a></div>`)}
  }
  const chordKey = c => btn('ch:' + c, `<b>${c}</b><small>${CH[c].n}</small>`, '', `data-chord="${c}" aria-pressed="${S.chart[S.bar] === c}" aria-label="${c}, ${CH[c].n}"`)
  function sideWrite() {
    const c = S.chart[S.bar], prev = S.chart[(S.bar + S.chart.length - 1) % S.chart.length]
    const tabs = seg('tab', 'What to change', S.tab, [['chords', 'Chords'], ['section', 'Section'], ['band', 'Band'], ['drums', 'Drums']], 'is-tabs')
    let body = ''
    if (S.tab === 'chords') body =
      `<p class="ik-text"><b>Bar ${S.bar + 1} is ${c}.</b> Coming from ${prev}: ${cueLine(prev, c)}</p>` +
      group('In the key', `<div class="jp-keys">${IN_KEY.map(chordKey).join('')}</div>`) +
      group('With a seventh', `<div class="jp-keys">${SEVENTHS.map(chordKey).join('')}</div>`) +
      group('Borrowed from C minor', `<div class="jp-keys">${BORROWED.map(chordKey).join('')}</div>`) +
      group('This bar', `<div class="jp-row">${btn('split', 'Two chords in this bar', 'is-small')}${btn('holdprev', 'Hold the last chord', 'is-small')}${btn('bass', 'Bass note', 'is-small')}${btn('morechords', 'Other chords and colors', 'is-small')}</div>`) +
      group('The whole progression', seg('reharm', 'Reharmonize', S.reharm, [['written', 'As written'], ['colour', 'Added color'], ['subs', 'Substitutions']], 'jp-fill') +
        `<div class="jp-row">${btn('progs', 'Start from a progression', 'is-small')}${btn('circle', 'Sketch on the circle', 'is-small')}</div>`, 'Added color puts sevenths and ninths on the chords you wrote. Substitutions swaps some of them for borrowed or tritone chords.')
    if (S.tab === 'section') body =
      group('Verse', `<div class="jp-row">${btn('rename', 'Rename', 'is-small')}${btn('dup', 'Duplicate', 'is-small')}${toggle('loopsec', 'Loop this section', false)}${btn('delsec', 'Remove', 'is-quiet is-small')}</div><div class="jp-row">${btn('addsection2', ico('plus') + 'Add a section', 'is-small')}</div>`) +
      group('Length', `<div class="jp-row">${btn('fewer', ico('minus'), 'is-icon', 'data-act="fewer" aria-label="Fewer bars"')}<b class="jp-step">${S.bars} bars</b>${btn('morebars', ico('plus'), 'is-icon', 'data-act="morebars" aria-label="More bars"')}</div>`) +
      group('How hard the band plays', seg('energy', 'Energy', String(S.energy), [['1', 'Sparse'], ['2', 'Light'], ['3', 'Groove'], ['4', 'Big'], ['5', 'Full']], 'jp-fill')) +
      group('Shape of the whole track', seg('arc', 'Band arc', S.arc, [['off', 'Steady'], ['live', 'Live'], ['swell', 'Swell'], ['vc', 'Verse, chorus'], ['break', 'Breakdown'], ['peak', 'Peak, release']], 'jp-three')) +
      group('Feel', `<div class="jp-row">${btn('style', 'Pop Rock', 'is-small', 'aria-label="Style: Pop Rock. Change"')}${btn('timing', 'Natural timing', 'is-small', 'aria-label="Timing: natural. Change"')}${filt('moments', 'Band moments', true)}</div>`)
    if (S.tab === 'band') body =
      `<div class="jp-row">${btn('youplay', 'I’ll play the guitar part', 'is-small')}${btn('tone', 'Guitar sound', 'is-small')}</div>` +
      [['Drums', 'Studio kit', ''], ['Bass', 'Finger bass', ''], ['Guitar', 'Steel acoustic', 'Strum'], ['Keys', 'Warm pad', 'Sustained'], ['Synth', 'Air pad', '']].map(([p, voice, pat]) =>
        `<section class="jp-part"><div class="jp-row"><h3>${p}</h3><span class="jp-grow"></span>${toggle('part:' + p, S.parts[p] ? 'On' : 'Off', S.parts[p], 'is-small', `aria-label="${p}"`)}</div>
          <div class="jp-row">${btn('voice:' + p, voice + ico('down'), 'is-small', `aria-label="${p} sound: ${voice}. Change"`)}${pat ? btn('pat:' + p, pat + ico('down'), 'is-small', `aria-label="${p} pattern: ${pat}. Change"`) : ''}</div>
          <label class="jp-level"><span class="ik-note">Level</span><input type="range" min="0" max="100" value="${p === 'Keys' ? 70 : 80}" aria-label="${p} level" data-k="lvl:${p}"></label></section>`).join('')
    if (S.tab === 'drums') body =
      group('Beat', `<p class="ik-text">Pop Rock groove. It follows how hard the section plays.</p><div class="jp-row">${btn('kit', 'Studio kit' + ico('down'), 'is-small', 'aria-label="Drum kit: Studio. Change"')}${btn('beat', 'Write the beat', 'is-small')}${filt('backbeat', 'Backbeat on 2 and 4', true)}</div>`)
    return {title: 'Write', tabs, body, foot: `<span class="ik-note">Heard from the next bar.</span>${btn('undo', ico('undo') + 'Undo', 'is-small', S.dirty ? 'data-act="undo"' : 'disabled')}`}
  }
  function sideTracks() {
    const rows = [['Four-chord loop', 'C major · 92 bpm · 4/4', true], ['Four Chords in G', 'Pop and rock · G major · 92 bpm', false], ['Two-Chord Slow Warmup', 'Pop and rock · C major · 70 bpm', false], ['Modern Anthemic Pop', 'Pop and rock · A major · 118 bpm', false], ['Piano and Acoustic Ballad', 'Pop and rock · F major · 72 bpm', false]]
    return {title: 'Choose a track', body:
      `<input class="jp-field" type="search" placeholder="Search 67 tracks" aria-label="Search the backing tracks" data-k="search">
      <div class="jp-row">${filt('f:all', 'All', true)}${filt('f:yours', 'Yours', false)}${filt('f:fav', 'Favorites', false)}${filt('f:pop', 'Pop', false)}${filt('f:rock', 'Rock', false)}${filt('f:blues', 'Jazz and blues', false)}${filt('f:odd', 'Odd time', false)}${filt('f:keep', 'Keep my key', false)}</div>
      ${rows.map(([t, f, on], i) => `<div class="ik-card jp-track${on ? ' is-selected' : ''}"><b>${t}</b><span class="ik-note">${f}</span><div class="ik-card-foot">${btn('hear:' + i, ico('sound') + 'Hear', 'is-quiet is-small', `aria-label="Hear ${t}"`)}${on ? '<span class="ik-chip">Loaded</span>' + btn('pin2', ico('pin') + 'Pin', 'is-quiet is-small', 'aria-label="Pin this track to your Stand"') : btn('use:' + i, 'Use', 'is-small', `aria-label="Use ${t}"`)}</div></div>`).join('')}
      <div class="jp-row">${btn('newloop', 'Start an empty loop', 'is-small')}${btn('newsong', 'Start a song', 'is-small')}${btn('swap', 'Swap one part', 'is-small')}${btn('saved', 'Saved versions', 'is-quiet is-small')}</div>`}
  }
  function sideTempo() {
    return {title: 'Tempo and time', body:
      group('Tempo', `<div class="jp-row">${btn('slower2', ico('minus'), 'is-icon', 'data-act="slower" aria-label="Slower"')}<b class="jp-step">${S.tempo} bpm</b>${btn('faster2', ico('plus'), 'is-icon', 'data-act="faster" aria-label="Faster"')}${btn('tap', 'Tap', '')}</div>`) +
      group('Beats in a bar', seg('meter', 'Time signature', S.meter, [['4/4', '4/4'], ['3/4', '3/4'], ['6/8', '6/8'], ['12/8', '12/8'], ['5/4', '5/4'], ['7/8', '7/8']], 'jp-three') + `<div class="jp-row">${btn('moremeters', 'Other times', 'is-small')}</div>`) +
      group('Before the band comes in', `<div class="jp-row">${filt('countin', 'Count-in', S.countin)}</div>`) +
      group('Click on its own', `<div class="jp-row">${btn('metro', ico('metronome') + 'Open the metronome', 'is-small')}</div>`, 'The metronome keeps its own beats, sounds and tempo trainer. Jam’s tempo is set here.')}
  }
  function side() {
    const v = S.side === 'tempo' ? sideTempo() : S.side === 'tracks' ? sideTracks() : S.mode === 'write' ? sideWrite() : sidePlay()
    const closable = S.side === 'tracks' || S.side === 'tempo' || (S.mode === 'play' && S.side === 'open')
    $('side').setAttribute('aria-label', v.title)
    $('side').innerHTML = `<div class="ik-sheet-head"><h2 class="ik-title">${v.title}</h2>${closable ? btn('close', ico('close'), `is-quiet is-icon is-small${S.side === 'open' ? ' jp-close' : ''}`, 'data-act="close" aria-label="Close"') : ''}</div>
      ${v.tabs ? `<div class="jp-tabs">${v.tabs}</div>` : ''}<div class="ik-sheet-body">${v.body}</div>${v.foot ? `<div class="ik-sheet-foot">${v.foot}</div>` : ''}`
  }

  function paint(keep) {
    const k = keep || (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.k)
    document.body.dataset.mode = S.mode; document.body.dataset.side = S.side
    if (S.theme) document.body.dataset.theme = S.theme; else delete document.body.dataset.theme
    top(); song(); chart(); cue(); transport(); side(); neck()
    if (k) { const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) el.focus({preventScroll: true}) }
  }
  function tick() { if (!S.hold) S.now = (S.now + 1) % S.chart.length; chart(); if (S.mode === 'play') { cue(); neck(); side() } }
  function play(on) { clearInterval(timer); if (on) { S.now = S.bar; timer = setInterval(tick, 4 * 60000 / S.tempo) } else if (S.mode === 'play') S.bar = S.now; S.playing = on }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-k]'); if (!t) return
    if (t.tagName === 'A') e.preventDefault()
    const d = t.dataset
    if (d.set) { if (d.set === 'mode' && S.playing) S.bar = S.now; S[d.set] = d.set === 'energy' ? +d.v : d.v; if (d.set === 'mode') S.side = '' }
    else if (d.toggle) { if (d.toggle.startsWith('part:')) S.parts[d.toggle.slice(5)] = !S.parts[d.toggle.slice(5)]; else if (d.toggle in S) S[d.toggle] = !S[d.toggle]; else { t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true')); return } }
    else if (d.bar) { S.bar = +d.bar; if (S.playing && S.mode === 'play') S.now = S.bar; if (S.mode === 'write') { S.tab = 'chords'; S.side = '' } }
    else if (d.chord) { S.undo = S.chart.slice(); S.dirty = true; S.chart[S.bar] = d.chord }
    else if (d.act === 'play') play(!S.playing)
    else if (d.act === 'tracks') S.side = S.side === 'tracks' ? '' : 'tracks'
    else if (d.act === 'tempo') S.side = S.side === 'tempo' ? '' : 'tempo'
    else if (d.act === 'side') S.side = S.side === 'open' ? '' : 'open'
    else if (d.act === 'close') S.side = ''
    else if (d.act === 'section') { if (S.mode !== 'write') return; S.tab = 'section'; S.side = '' }
    else if (d.act === 'undo') { if (S.undo) S.chart = S.undo; S.undo = null; S.dirty = false }
    else if (d.act === 'slower' || d.act === 'faster') { S.tempo = Math.max(40, Math.min(240, S.tempo + (d.act === 'faster' ? 4 : -4))); if (S.playing) { const n = S.now; play(true); S.now = n } }
    else if (d.act === 'prev' || d.act === 'nextpos') { const step = d.act === 'prev' ? -2 : 2; if (S.lo + step < 0 || S.hi + step > 14) return; S.lo += step; S.hi += step }
    else if (d.act === 'fewer' || d.act === 'morebars') S.bars = Math.max(1, Math.min(16, S.bars + (d.act === 'fewer' ? -1 : 1)))
    else return
    paint(d.k)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.side) { S.side = ''; paint('song') }
    if (e.key === 'n' && e.altKey) { S.theme = S.theme ? '' : 'dark'; paint() }   // prototype only: Alt+N for night
  })
  new ResizeObserver(() => neck()).observe($('board'))
  rail(); paint()
  window.__jam = {state: S, cueLine, moves, chords: CH}
})()
