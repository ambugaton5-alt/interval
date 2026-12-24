// The session: one idea through Library, Compare, Practice, Jam and back.
// One clock (Band), one state (S). The page is painted in small regions so a bar change never moves a key.
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const KEY = 'iv.practice-dec16';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const S = {
  route: 'library/f-minor', from: null, sheet: null, stage: 'compare', jamSong: 'minor', jamSeen: false,
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day', lefty: false,
  bar: 2, beat: -1, who: null, count: false, minor: true, info: null, loading: false, busy: false,
  bpm: {minor: 76, morning: 92}, time: {compare: 0, repeat: 0, improvise: 0, transfer: 0}, saved: false,
  part: 'line', pos: 3, size: 4, rest: false, loop: 'all', guide: true, mode: 'trade', scale: true,
  call: 0, pickCall: null, last: 'Fm', mix: {keys: true, guitar: false, bass: true, drums: true},
  alone: false, addC: false, again: false, chord: 'F', artAlone: false
};
const KEEP = ['theme', 'bpm', 'time', 'saved', 'jamSong', 'jamSeen', 'stage', 'part', 'pos', 'size', 'rest', 'loop', 'guide', 'mode', 'scale', 'call', 'last', 'lefty', 'mix', 'addC', 'bar'];
try { const old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old) for (const k of KEEP) if (k in old) S[k] = old[k]; } catch { /* a private window keeps nothing */ }
let saveDelay;
const keep = () => { clearTimeout(saveDelay); saveDelay = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map(k => [k, S[k]])))); } catch { /* same */ } }, 150); };

// ---------------------------------------------------------------- small parts
const I = {
  play: '<path d="M7 4.6Q7 3 8.4 3.8L20 10.8Q21.4 12 20 13.2L8.4 20.2Q7 21 7 19.4Z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="1.8" fill="currentColor" stroke="none"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="M9 5l7 7-7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  more: '<path d="M4 7h9m5 0h2M4 17h3m5 0h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
  moon: '<path d="M20 14.4A8.6 8.6 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4Z"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2m0 14.6v2.2M2.5 12h2.2m14.6 0h2.2M5.3 5.3l1.5 1.5m10.4 10.4l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9q2.8 3 0 6m2.7-8.5q5 5.5 0 11"/>',
  fretboard: '<path d="M4 6h16M4 12h16M4 18h16M8 3v18M16 3v18"/>',
  library: '<path d="M12 6.5C9.5 4.7 6.5 4.5 3 5v13.5c3.5-.5 6.5-.3 9 1.5 2.5-1.8 5.5-2 9-1.5V5c-3.5-.5-6.5-.3-9 1.5zm0 0V20"/>',
  home: '<path d="M4 5h16v9H4zM12 14v7m-4 0 4-5 4 5M12 3v2"/>', tools: '<path d="M9 4h6l3 16H6zM7 16h10M12 15l6-9"/>',
  jam: '<path d="M9 18V6l11-2.5v12M9 10l11-2.5"/><ellipse cx="6.5" cy="18" rx="2.7" ry="2.2"/><ellipse cx="17.5" cy="15.5" rx="2.7" ry="2.2"/>'
};
const icon = (k, n = 21) => `<svg class="i" width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const logo = '<svg viewBox="0 0 48 36" width="30" aria-hidden="true"><rect x="3" y="24" width="42" height="4.4" rx="2.2" fill="currentColor"/><rect x="8.3" y="18.6" width="13" height="13" rx="2.6" transform="rotate(45 14.8 25.1)" fill="var(--root)"/><circle cx="32.4" cy="12.7" r="8.4" fill="var(--home)"/></svg>';
const seg = (id, label, items, now) => `<div class="seg" role="group" aria-label="${label}">${items.map(([v, t, say]) => `<button data-set="${id}" data-v="${v}" aria-pressed="${String(v) === String(now)}"${say ? ` aria-label="${say}"` : ''}>${t}</button>`).join('')}</div>`;
const tog = (id, label, on) => `<button class="tog" data-flip="${id}" aria-pressed="${!!on}"><i></i>${label}</button>`;
const cap = k => k[0].toUpperCase() + k.slice(1);
// Replace a region only when it changed, and leave the keyboard where it was.
function swap(el, html) {
  if (!el || el._h === html) return;
  const at = el.contains(document.activeElement) ? $$('button', el).indexOf(document.activeElement) : -1;
  el.innerHTML = html; el._h = html;
  if (at >= 0) $$('button', el)[at]?.focus({preventScroll: true});
}

const wide = () => innerWidth >= 1000 && innerHeight >= 560;
const stepOf = id => Copy.steps.find(s => s.id === id);
const inPractice = () => S.route.startsWith('practice/'), inJam = () => S.route === 'jam';
const onPaper = () => inPractice() || inJam() || S.route === 'compare';
const stage = () => S.route === 'compare' ? 'compare' : inJam() ? 'jam' : S.stage;
const place = r => r === 'jam' || r === 'home' ? r : r === 'compare' ? 'tools' : 'library';
const song = () => inJam() ? S.jamSong : stage() === 'transfer' ? 'morning' : 'minor';
const trading = () => S.mode === 'trade' && song() === 'minor' && (stage() === 'improvise' || stage() === 'jam');

// ---------------------------------------------------------------- where you are, and the way back
const NAMES = {library: 'Library', 'library/f-minor': 'F minor in C major', practice: 'Practice', compare: 'Compare chords', jam: 'Jam', home: 'Home'};
const where = r => NAMES[r] || stepOf(r.split('/')[1]).name;
const known = r => r in NAMES || /^practice\/(compare|repeat|improvise|transfer)$/.test(r);
const scrolls = {}, trail = [];
let local = false, opener = null, repaint = false;
function go(route, {replace = false, sheet = null} = {}) {
  const moving = route !== S.route;
  // Steps replace one another, so Back always leaves Practice. A sheet is closed by the place that follows it.
  const st = {route, sheet, from: sheet || (replace && moving) ? S.from : S.route};
  const over = replace || (S.sheet && moving);
  if (moving) scrolls[S.route] = $('#page').scrollTop;
  if (!local) { try { history[over ? 'replaceState' : 'pushState'](st, '', '#/' + route); } catch { local = true; } }
  if (local && !over) trail.push({route: S.route, sheet: S.sheet, from: S.from});
  arrive(st);
}
function back() {
  if (local) return arrive(trail.pop() || {route: 'library'});
  if (history.state && (history.state.from || history.state.sheet)) history.back();
  else { S.from = null; go('library', {replace: true}); }
}
function arrive(st) {
  const route = known(st.route) ? st.route : 'library/f-minor', moved = route !== S.route, sheetWas = S.sheet, was = onPaper() ? song() : null;
  S.route = route; S.from = st.from || null; S.sheet = st.sheet || null;
  if (inPractice()) S.stage = route.split('/')[1];
  if (inJam()) S.jamSeen = true;
  if (moved || repaint) {
    repaint = false;
    if (S.busy) quiet();
    if (Band.playing && onPaper()) {
      // The same piece carries on through a change of view. A different piece waits to be started.
      if (stage() === 'compare' || song() !== owner.song) Band.stop();
      else { owner.route = route; replan(); applyMix(); }
    }
    if (!Band.playing && onPaper()) { if (was !== song()) S.bar = stage() === 'improvise' || stage() === 'jam' ? 0 : 2; S.who = null; S.minor = minorNow(); }
    render(); $('#page').scrollTop = scrolls[route] || 0;
  } else {
    paintSheet();
    if (!S.sheet && sheetWas) (opener?.isConnected ? opener : $(`[data-sheet="${sheetWas}"]`))?.focus({preventScroll: true});
  }
  keep();
}
addEventListener('popstate', e => arrive(e.state || {route: location.hash.slice(2) || 'library/f-minor'}));

// ---------------------------------------------------------------- what the band plays next
const owner = {route: null, song: 'minor'};
const T = {seq: [], i: 0, pass: -1, prev: null, call: 0};
const minorNow = () => song() === 'minor' || S.last === 'Fm' || (S.last === 'both' && S.minor);
function sequence() {
  const on = owner.route === 'jam' ? 'jam' : owner.route?.split('/')[1], four = x => [0, 1, 2, 3].map(bar => ({bar, ...x}));
  if (owner.song === 'morning') return S.last === 'both' ? [...four({minor: false}), ...four({minor: true})] : four({minor: S.last === 'Fm'});
  if ((on === 'improvise' || on === 'jam') && S.mode === 'trade') return [...four({who: 'keys'}), ...four({who: 'player'})];
  if (on === 'repeat' && S.loop === 'turn') return [{bar: 2}, {bar: 3}, {bar: 0}, {bar: 0, held: true}];
  return four({});
}
// Leaving a trade takes effect at the next bar. Entering one waits for the top, so a call is never cut in half.
function replan() {
  if (!T.i) return;
  const bar = T.seq[T.i].bar, seq = sequence();
  if (seq[0].who) return;
  const i = seq.findIndex(x => x.bar === bar);
  T.seq = seq; T.i = Math.max(0, i);
}
function nextBar() {
  if (T.i === 0) {
    T.seq = sequence(); T.pass++;
    if (T.seq[0].who) {
      if (S.pickCall != null) { S.call = S.pickCall; S.pickCall = null; } else if (T.pass > 0) S.call = (S.call + 1) % Score.calls.length;
      T.call = S.call;
    }
  }
  const it = T.seq[T.i], sg = Score.songs[owner.song], form = sg.form(it), ev = sg.band(it.bar, T.pass, it).slice();
  const led = owner.route === 'practice/repeat' || owner.route === 'practice/transfer', fell = T.prev && T.prev.bar === 3;
  const add = (t, d, n, v) => ev.push(Score.E('guide', t, d, n, v)), notes = it.who ? Score.calls[T.call].notes : [];
  for (const [t, d, n, v] of notes) {
    if (it.who === 'keys' && Math.floor(t / 4) === it.bar) add(t - it.bar * 4, d, n, v);
    if (it.who === 'player' && it.bar === 0 && t >= 16) add(t - 16, d, n, v);
  }
  if (!it.who && led) {
    if (it.bar === 2) add(0, 3.9, 69, .7);
    if (it.bar === 3) add(0, S.rest && owner.song === 'minor' ? 1.9 : 3.9, form[3] === 'Fm' ? 68 : 69, .72);
    if (it.bar === 0 && fell) add(0, 2.4, 67, .68);
  }
  const nx = T.seq[(T.i + 1) % T.seq.length];
  const info = {...it, i: T.i, call: T.call, chord: form[it.bar], next: sg.form(nx)[nx.bar]};
  T.prev = it; T.i = (T.i + 1) % T.seq.length;
  return {events: ev, swing: sg.swing, info};
}
function applyMix() {
  for (const k of Object.keys(S.mix)) Band.set(k, S.mix[k]);
  Band.set('guide', trading() || S.guide);
}
async function start(bar = null) {
  if (stage() === 'compare') return hear();
  quiet(); applyMix();
  owner.route = S.route; owner.song = song();
  Object.assign(T, {pass: -1, i: 0, prev: null, call: S.call});
  T.seq = sequence();
  const at = bar == null ? 0 : Math.max(0, T.seq.findIndex(x => x.bar === bar));
  if (at) { T.pass = 0; T.i = at; }
  Object.assign(S, {count: true, beat: -1, who: T.seq[at].who || null, bar: T.seq[at].bar, minor: owner.song === 'minor' || !!T.seq[at].minor, loading: true});
  paint();
  try { awake(true); await Band.play({next: nextBar, bpm: () => S.bpm[owner.song], count: 1}); live = true; }
  catch (e) { console.error(e); Band.stop(); say('Sound couldn’t start. Try Play again.'); }
  S.loading = false; paint(); follow();
}
Band.onstop = () => { S.count = false; S.beat = -1; awake(false); paint(); };
let lock = null;
async function awake(on) { try { if (on) lock ??= await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { lock = null; } }

// ---------------------------------------------------------------- written examples on the guitar
let marks = [], againDelay, pending = null, live = false, tail = 0;
const strummed = (ch, size, t, d, v) => Score.contacts(ch, size).sort((a, b) => b[0] - a[0]).map(([s, f], k) => ({t, d, s, f, v, roll: k * .017}));
async function hear(order = null, {alone = S.alone} = {}) {
  if (Band.playing) return ask(() => hear(order, {alone}));
  clearTimeout(againDelay);
  order ??= ['F', 'Fm', ...(S.addC ? ['C'] : [])];
  const span = 1.9, ev = order.flatMap((ch, i) => strummed(ch, alone ? 1 : S.size === 1 ? 4 : S.size, i * span, i === order.length - 1 ? 2.6 : span - .03, alone ? .72 : .62));
  S.busy = true; paintTransport();
  try {
    const t0 = await Band.example(ev); live = true;
    if (!S.busy) return Band.hush();
    marks = [...order.map((ch, i) => ({t: t0 + i * span, ch})), {t: t0 + order.length * span + .7, end: true}]; follow();
  } catch (e) { console.error(e); quiet(); say('Sound couldn’t start. Try again.'); }
}
function quiet() { clearTimeout(againDelay); if (S.busy) Band.hush(); S.busy = false; marks = []; paintTransport(); paintArticle(); }
async function idea(id) {
  if (Band.playing) { S.pickCall = Score.calls.findIndex(c => c.id === id); say(Score.calls[S.pickCall].name + ' is the next call.'); return paintSheet(); }
  quiet(); S.busy = true; paintTransport();
  const sp = 60 / S.bpm.minor, t0 = await Band.example(Score.ideas[id].map(([t, d, s, f]) => ({t, d, s, f, v: .68})), sp);
  live = true; if (!S.busy) return Band.hush();
  marks = [{t: t0, bar: 2}, {t: t0 + 4 * sp, bar: 3}, {t: t0 + 8 * sp, bar: 0}, {t: t0 + 10.5 * sp, end: true}]; follow();
}
// Over a running band a strum simply joins in.
async function strum(ch) {
  const over = Band.playing; if (!over) { quiet(); S.busy = true; paintTransport(); }
  const t0 = await Band.example(strummed(ch, S.alone && stage() === 'compare' ? 1 : S.size, 0, 2.4, .62)); live = true;
  if (over) { tail = performance.now() + 900; return follow(); }
  if (!S.busy) return Band.hush();
  marks = [{t: t0 + 2.3, end: true}]; follow();
}
async function tap(s, f) { try { await Band.example([{t: 0, d: 2.2, s, f, v: .68}]); live = true; tail = performance.now() + 900; follow(); } catch (e) { console.error(e); } }
function ask(then) { pending = then; opener = document.activeElement; go(S.route, {sheet: 'ask'}); }

// ---------------------------------------------------------------- follow the clock
let raf = 0, lastT = 0;
function follow() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0; const dt = Math.min(.5, Math.max(0, (now - lastT) / 1000)); lastT = now;
  for (const p of Band.takePlucks()) strike(p.s, p.f);
  if (marks.length && Band.heard() >= marks[0].t) {
    const m = marks.shift();
    if (m.end) { S.busy = false; marks = []; if (S.again && stage() === 'compare' && onPaper()) againDelay = setTimeout(hear, 500); paintTransport(); paintArticle(); }
    else { if (m.ch) S.chord = m.ch; else S.bar = m.bar; if (onPaper()) paintMusic(); else paintArticle(); }
  }
  const p = Band.position();
  if (p && !p.wait) {
    const n = p.info;
    if (n.count) { if (S.beat !== p.beat) { S.beat = p.beat; paintBeat(); } }
    else if (S.count || S.info !== n) {
      Object.assign(S, {count: false, info: n, bar: n.bar, who: n.who || null, minor: owner.song === 'minor' || !!n.minor, beat: p.beat});
      if (onPaper()) paintMusic(); paintStrip(); keep();
    } else if (S.beat !== p.beat) { S.beat = p.beat; paintBeat(); }
  }
  if ((Band.playing || S.busy) && inPractice()) { const was = Math.floor(S.time[S.stage]); S.time[S.stage] += dt; if (Math.floor(S.time[S.stage]) !== was) { paintTimes(); if (was % 5 === 0) keep(); } }
  if (Band.playing || S.busy || marks.length || now < tail) raf = requestAnimationFrame(frame);
}
// A string moves only where a real contact was played.
const waves = new Map(); let geo = null, waving = 0;
function strike(s, f) {
  const piece = $(`.neck [data-at="${s}-${f}"]`);
  if (piece) { piece.classList.add('lit'); clearTimeout(piece._off); piece._off = setTimeout(() => piece.classList.remove('lit'), 900); }
  if (!geo || still.matches) return;
  waves.set(s, {f, t: performance.now()}); waving ||= requestAnimationFrame(wave);
}
function wave(now) {
  waving = 0;
  for (const [s, w] of waves) {
    const el = $(`.neck [data-string="${s}"]`), k = Math.max(0, now - w.t) / 1000;
    if (!el || !geo) { waves.delete(s); continue; }
    const y = geo.cy(s), x0 = geo.from, x1 = w.f ? geo.cx(w.f) : x0, x2 = geo.end;
    if (k > .75) { el.setAttribute('d', `M${x0} ${y}H${x2}`); waves.delete(s); continue; }
    const a = geo.dy * .3 * Math.exp(-k * 5.2) * Math.sin(k * 2 * Math.PI * 17 + .9);
    el.setAttribute('d', `M${x0} ${y}L${x1} ${y}Q${(x1 + x2) / 2} ${(y + a).toFixed(2)} ${x2} ${y}`);
  }
  if (waves.size) waving = requestAnimationFrame(wave);
}

// ---------------------------------------------------------------- the sheet of music
function render() {
  document.documentElement.dataset.theme = S.theme;
  const page = $('#page'), st = stage();
  page.className = onPaper() ? 'sheet ' + st : 'read';
  document.body.classList.toggle('paper', onPaper());
  $('#brand').innerHTML = logo + '<span>interval</span>';
  swap($('#dock'), ['fretboard', 'library', 'home', 'tools', 'jam'].map(k => `<button data-place="${k}"${place(S.route) === k ? ' aria-current="page"' : ''}>${icon(k, 23)}<span>${cap(k)}</span></button>`).join(''));
  page.innerHTML = onPaper() ? paper() : ({library: libraryPage, 'library/f-minor': articlePage, practice: routinePage, home: homePage})[S.route]();
  document.title = (S.route === 'compare' ? 'Compare chords' : inJam() ? Score.songs[S.jamSong].title : inPractice() ? `${where(S.route)} · Major to minor` : S.route === 'practice' ? 'Major to minor' : where(S.route)) + ' · Interval';
  moverAt = null; paintTheme(); paintSheet(); paint();
  const neck = $('.neck'); sizer.disconnect(); if (neck) sizer.observe(neck);
}
const sizer = new ResizeObserver(() => paintNeck());
const backKey = () => `<button class="back" data-back aria-label="Back to ${esc(where(S.from || 'library'))}">${icon('back', 20)}<span>${esc(where(S.from || 'library'))}</span></button>`;
function paper() {
  const title = inJam() ? Score.songs[S.jamSong].title : S.route === 'compare' ? 'Compare chords' : 'Major to minor';
  return `<header class="top">${backKey()}<h1 tabindex="-1">${title}</h1><div class="tools">${inJam() ? '<button class="text" data-sheet="music">Choose music</button>' : '<button class="text" data-sheet="explain" data-short="Explanation">Explanation</button>'}<button class="sq" data-theme-key></button></div></header>
  ${inPractice() ? `<nav class="steps" aria-label="Steps">${Copy.steps.map(s => `<button data-step="${s.id}"${s.id === S.stage ? ' aria-current="step"' : ''}><b>${s.name}</b><small data-time="${s.id}"></small><em>${s.line}</em></button>`).join('')}</nav>` : inJam() ? `<nav class="steps songs" aria-label="Music">${['minor', 'morning'].map(id => `<button data-song="${id}"${id === S.jamSong ? ' aria-current="true"' : ''}><b>${Score.songs[id].title}</b><small></small><em>${songLine(id)}</em></button>`).join('')}</nav>` : ''}
  <section class="music" aria-label="${title}">
    <div class="cue"><div><p class="now"></p><p class="sub"></p></div><div class="count" aria-hidden="true"><i>1</i><i>2</i><i>3</i><i>4</i></div></div>
    <div class="form" role="group" aria-label="Chords. Choose a bar to start there."></div>
    <div class="grips"></div><div class="neck" role="img"></div><div class="legend"></div>
  </section>
  <div class="controls"></div><div class="transport"></div>`;
}
const songLine = id => id === 'minor' ? 'C, Am, F, Fm' : S.saved ? 'C, G, Am, F, and your version with Fm' : 'C, G, Am, F';
const running = () => Band.playing && S.info && !S.count;
function cur() {
  const f = Score.songs[song()].form({minor: S.minor}), nb = stage() === 'repeat' && S.loop === 'turn' ? ({2: 3, 3: 0, 0: 0, 1: 2})[S.bar] : (S.bar + 1) % 4;
  return {form: f, chord: f[S.bar], next: running() ? S.info.next : f[nb]};
}
const lineNote = ch => ({Fm: 'A♭', F: 'A', C: 'G', Am: song() === 'morning' ? 'A' : null})[ch] ?? null;
const spot = (str, n) => Score.LINE[str][n] ? `String ${str}, fret ${Score.LINE[str][n]}` : `String ${str}, open`;
function cueText() {
  const st = stage(), {chord, next} = cur(), str = S.part === 'line' && st === 'repeat' ? S.pos : 3, n = lineNote(chord);
  if (st === 'compare') return {F: ['F has A', 'String 3, fret 2, under your second finger'], Fm: ['Fm has A♭', 'Lift the second finger. Fret 1 is waiting.'], C: ['C has G', 'String 3, open. The line lands.']}[S.chord];
  if (S.count) return ['Count in', `${Score.songs[song()].title} starts on ${chord}`];
  if (st === 'improvise' || st === 'jam') {
    if (trading()) {
      if (S.who === 'player') return [S.bar === 3 ? 'Player · G is next' : 'Player', ['Four bars are yours', 'Space is fine', 'A is on string 3, fret 2', 'String 3 open, or string 1 fret 3'][S.bar]];
      const c = Score.calls[running() ? S.info.call : S.call]; return ['Keys · ' + c.name, running() && S.bar === 3 ? 'Player next' : c.hint];
    }
    if (chord === 'Fm') return ['A♭, then G', 'G belongs to the next chord'];
    return [Score.chords[chord].say, chord === 'F' || (n && song() === 'morning') ? `${n}. ${spot(3, n)}` : 'Next, ' + next];
  }
  if (st === 'repeat' && S.part === 'grips') return {C: ['C · G rings inside', 'String 3, open'], Am: ['Am · A inside', 'String 3, fret 2'], F: ['F · hold A', 'String 3, fret 2, second finger'], Fm: ['Fm · lift finger 2', 'String 3, fret 1 is waiting']}[chord];
  if (!n) return [chord === 'Am' ? 'Get ready for A' : 'Rest', 'Next, ' + (next === 'F' ? spot(str, 'A') : next)];
  if (chord === 'C') return [S.minor ? 'Land on G' : 'G', spot(str, n)];
  if (chord === 'Fm') return [st === 'repeat' && S.rest ? 'A♭, then rest' : 'Lower to A♭', spot(str, n)];
  return [chord === 'Am' ? 'Find A' : 'Hold A', spot(str, n)];
}
function neckMarks(frets) {
  const st = stage(), out = new Map(), {chord, next} = st === 'compare' ? {chord: S.chord, next: null} : cur();
  const put = (s, f, as, x = {}) => { if (f > frets) return; const note = Score.name(Score.at(s, f)); out.set(s + '-' + f, {s, f, label: note, role: Print.role(note, chord), home: note === Print.HOME, as, ...x}); };
  if (st === 'compare') { for (const [s, f] of Score.contacts(chord, 4)) put(s, f, S.alone && s !== 3 ? 'printed' : 'solid', {cls: s === 3 ? 'mover' : S.alone ? 'quiet' : ''}); return [...out.values()]; }
  if (st === 'improvise' || st === 'jam') {
    const tones = Score.chords[chord].tones, sc = Score.scale(chord);
    for (let s = 1; s <= 6; s++) for (let f = 0; f <= frets; f++) { const n = Score.name(Score.at(s, f)); if (tones.includes(n)) put(s, f, 'solid'); else if (S.scale && sc.includes(n)) put(s, f, 'printed'); }
    if (next === 'C' && S.bar === 3) for (const [s, f] of [[3, 0], [1, 3]]) { if (!out.has(s + '-' + f)) put(s, f, 'printed'); out.get(s + '-' + f).next = true; }
    return [...out.values()];
  }
  const line = st === 'transfer' || S.part === 'line' || S.size === 1, str = st === 'transfer' || !line || S.part === 'grips' ? 3 : S.pos, L = Score.LINE[str], now = lineNote(chord), nx = lineNote(next);
  for (const [s, f] of Score.contacts(chord, S.size === 1 ? 4 : S.size)) put(s, f, line ? 'printed' : 'solid', {cls: line ? 'quiet' : s === 3 ? 'mover' : ''});
  if (line && now) put(str, L[now], 'solid', {cls: 'mover'});
  if (nx && nx !== now) { const k = str + '-' + L[nx]; if (!out.has(k) || line) put(str, L[nx], 'printed'); Object.assign(out.get(k), {next: true}, nx === 'A♭' ? {role: 'colour'} : {}); }
  return [...out.values()];
}

// ---------------------------------------------------------------- painting, smallest region first
function paint() { if (!onPaper()) { paintStrip(); paintArticle(); return; } paintStrip(); paintControls(); paintTransport(); paintTimes(); paintMusic(); }
function paintTheme() { $$('[data-theme-key]').forEach(b => { b.innerHTML = icon(S.theme === 'night' ? 'sun' : 'moon', 21); b.setAttribute('aria-label', S.theme === 'night' ? 'Daylight' : 'Night'); }); }
function paintMusic() {
  const st = stage(), [now, sub] = cueText(), opts = {size: S.size === 1 ? 4 : S.size, lefty: S.lefty};
  $('.cue .now').textContent = now; $('.cue .sub').textContent = sub;
  if (st === 'compare') {
    const shown = ['F', 'Fm', ...(S.addC ? ['C'] : [])];
    $('.grips').className = 'grips pair n' + shown.length;
    swap($('.grips'), shown.map(ch => `<button class="grip-key" data-chord="${ch}" aria-pressed="${S.chord === ch}" aria-label="Hear ${esc(Print.speak(ch))}"><span class="sym">${ch}</span>${Print.grip(ch, {...opts, size: 4, focus: S.alone ? 3 : null})}</button>`).join(''));
  } else {
    const {form, chord, next} = cur(), list = st === 'repeat' && S.loop === 'turn' ? [2, 3, 0, 0] : [0, 1, 2, 3], at = running() ? S.info.i % 4 : list.indexOf(S.bar), big = wide();
    const focus = (st === 'repeat' && S.part === 'line' && S.pos === 3) || st === 'transfer' ? 3 : null;
    $('.form').dataset.who = trading() ? S.who || 'keys' : '';
    swap($('.form'), list.map((b, i) => `<button data-bar="${b}" aria-current="${i === at}" aria-label="Bar ${i + 1}, ${Score.chords[form[b]].say}">${big && i === at ? '<small class="tag">Now</small>' : big && i === (at + 1) % 4 ? '<small class="tag">Next</small>' : ''}<span class="sym">${form[b]}</span><span class="fn">${Score.chords[form[b]].fn}</span>${big ? Print.grip(form[b], {...opts, focus}) : ''}<span class="ticks"><i></i><i></i><i></i><i></i></span></button>`).join('')
      + (trading() ? `<div class="turn">${S.who === 'player' ? 'Player' : 'Keys'}</div>` : ''));
    $('.grips').className = 'grips';
    swap($('.grips'), [['Now', chord], ['Next', next]].map(([w, ch]) => `<button class="grip-key ${w.toLowerCase()}" data-chord="${ch}" aria-label="${w}. ${esc(Print.speak(ch))}"><span class="head"><small>${w}</small><span class="sym">${ch}</span><span class="fn">${Score.chords[ch].fn}</span></span>${Print.grip(ch, {...opts, focus})}</button>`).join(''));
  }
  paintNeck(); paintLegend(); paintBeat();
}
let moverAt = null, neckWas = '';
function paintNeck() {
  const box = $('.neck'); if (!box) return;
  const w = Math.floor(box.clientWidth), h = Math.floor(box.clientHeight); if (w < 60 || h < 60) return;
  const frets = w >= 690 ? 12 : w >= 500 ? 7 : 5, m = neckMarks(frets), id = JSON.stringify([w, h, m, S.lefty]);
  if (box.firstChild && id === neckWas) return; neckWas = id;
  const n = Print.neck(w, h, frets, m, {lefty: S.lefty}); box.innerHTML = n.svg; geo = n.geo;
  box.setAttribute('aria-label', `Neck, frets 0 to ${frets}. ` + m.filter(x => x.as === 'solid').map(x => `${x.label}, string ${x.s} ${x.f ? 'fret ' + x.f : 'open'}`).join('. '));
  // The piece slides to its next place: the fall, seen as well as heard.
  const mv = m.find(x => x.cls === 'mover');
  if (mv && moverAt && moverAt.s === mv.s && moverAt.f !== mv.f && !still.matches) {
    const dx = (geo.cx(moverAt.f) - geo.cx(mv.f)) * 20 / geo.size;
    $(`.neck [data-at="${mv.s}-${mv.f}"] .in`)?.animate([{transform: `translate(${dx}px,0)`}, {transform: 'translate(0,0)'}], {duration: 170, easing: 'cubic-bezier(.3,.7,.2,1)'});
  }
  moverAt = mv ? {s: mv.s, f: mv.f} : null;
}
function paintLegend() {
  const c = Score.chords[stage() === 'compare' ? S.chord : cur().chord], it = [];
  const dot = (k, solid = true) => `<svg viewBox="-13 -13 26 26" class="r-${k}" aria-hidden="true">${Print.outline(k, solid ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2"')}</svg>`;
  it.push(`<span>${dot('root')}${c.root === 'C' ? 'C home and root' : c.root + ' root'}</span>`);
  if (c.root !== 'C') it.push(`<span>${dot('home', c.tones.includes('C'))}C home</span>`);
  if (c.colour) it.push(`<span>${dot('colour')}${c.colour} colour</span>`);
  if ($('.neck .ring')) it.push('<span><svg viewBox="-13 -13 26 26" aria-hidden="true"><circle r="10.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>Next note</span>');
  swap($('.legend'), it.join(''));
}
function paintBeat() {
  const c = $('.count'); if (!c) return;
  $$('i', c).forEach((e, i) => e.classList.toggle('on', i === S.beat)); c.classList.toggle('in', S.count);
  $$('.form > button').forEach(b => $$('.ticks i', b).forEach((e, i) => e.classList.toggle('on', !S.count && b.getAttribute('aria-current') === 'true' && i <= S.beat)));
}
function paintTimes() { for (const s of Copy.steps) { const e = $(`[data-time="${s.id}"]`), t = Math.floor(S.time[s.id]); if (e) e.innerHTML = t ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}<span> / ${s.min} min</span>` : s.min + ' min'; } }
const SIZES = [[4, '4 strings'], [3, '3 strings'], [1, '1 note']], MODES = [['trade', 'Trade'], ['open', 'Open']], ENDS = [['F', 'F'], ['Fm', 'Fm'], ['both', 'Both', 'Both endings in turn']];
function paintControls() {
  const st = stage();
  swap($('.controls'), {
    compare: () => tog('alone', 'Isolate A → A♭', S.alone) + tog('addC', 'Add C', S.addC) + tog('again', 'Repeat', S.again),
    repeat: () => seg('part', 'Play', [['line', 'Line'], ['grips', 'Grips']], S.part) + tog('guide', 'Guide', S.guide) + tog('rest', 'Rest before G', S.rest),
    improvise: () => seg('mode', 'Band', MODES, S.mode) + '<button class="key" data-sheet="ideas">Ideas</button>' + tog('scale', 'Scale', S.scale),
    transfer: () => '<span class="lab">Last bar</span>' + seg('last', 'Last bar', ENDS, S.last) + tog('guide', 'Guide', S.guide) + `<button class="key" data-do="save">${S.saved ? icon('check', 18) + 'Saved' : 'Save'}</button>`,
    jam: () => (S.jamSong === 'minor' ? seg('mode', 'Band', MODES, S.mode) : '<span class="lab">Last bar</span>' + seg('last', 'Last bar', ENDS, S.last)) + '<button class="key" data-sheet="mix">Band</button>' + tog('scale', 'Scale', S.scale)
  }[st]());
}
function paintTransport() {
  const st = stage(), on = Band.playing || S.busy || S.loading, nx = Copy.steps[Copy.steps.findIndex(s => s.id === st) + 1]; if (!$('.transport')) return;
  const main = st === 'compare' ? `<button class="go wide" data-do="${on ? 'stop' : 'play'}">${icon(on ? 'stop' : 'sound', 22)}<span>${on ? 'Stop' : S.alone ? 'Hear A → A♭' : 'Hear change'}</span></button>`
    : `<button class="go" data-do="${on ? 'stop' : 'play'}" aria-label="${on ? 'Stop' : 'Play'}">${icon(on ? 'stop' : 'play', 25)}</button><div class="tempo" role="group" aria-label="Tempo"><button data-bpm="-4" aria-label="Slower">−</button><output>${S.bpm[song()]}<small>bpm</small></output><button data-bpm="4" aria-label="Faster">+</button></div>`;
  const next = S.route === 'compare' ? ['data-go="practice/compare"', 'Practice'] : st === 'jam' ? [`data-go="practice/${S.jamSong === 'minor' ? 'repeat' : 'transfer'}"`, 'Practice'] : nx ? [`data-step="${nx.id}"`, nx.name] : ['data-do="jam" aria-label="Open in Jam"', '<span class="long">Open in&nbsp;</span>Jam'];
  swap($('.transport'), main + `<button class="sq" data-sheet="options" aria-label="Options">${icon('more', 23)}</button><button class="next" ${next[0]}>${next[1]}${icon('fwd', 18)}</button>`);
}
function paintStrip() {
  const s = $('#strip'); s.hidden = !(Band.playing && !onPaper()); if (s.hidden) return;
  swap(s, `<button class="strip-to" data-go="${owner.route}"><b>${Score.songs[owner.song].title}</b><span>${S.count ? '' : S.info?.chord || ''}</span><em>Return to ${where(owner.route)}</em></button><button class="go small" data-do="stop" aria-label="Stop">${icon('stop', 20)}</button>`);
}

// ---------------------------------------------------------------- reading pages
const row = (attr, t, d, i = 'fwd') => `<button class="row" ${attr}><span><b>${t}</b><small>${d}</small></span>${icon(i, 19)}</button>`;
const head = (isRoot, t) => `<header class="top">${isRoot ? '<span></span>' : backKey()}<div class="tools"><button class="sq" data-theme-key></button></div></header><h1 tabindex="-1">${t}</h1>`;
const libraryPage = () => head(true, 'Library') + '<h2>Reference</h2>' + row('data-go="library/f-minor"', 'F minor in C major', 'One note falls and the whole chord turns') + '<h2>Practice</h2>' + row('data-go="practice"', 'Major to minor', 'Guitar · about 10 minutes') + `<p class="foot">${Copy.about}</p>`;
function articlePage() {
  const A = Copy.article;
  return head(false, A.title) + `<p class="lead">${A.lead}</p>` + A.parts.map(([k, t]) => ({
    p: () => `<p>${rich(t)}</p>`, h: () => `<h2>${t}</h2>`,
    compare: () => `<figure class="duo"><div class="duo-grips"></div><figcaption><button class="key strong" data-do="hear">${icon('sound', 20)}Hear change</button><button class="key" data-do="hear-one">Isolate third</button><button class="key" data-go="compare">Compare chords</button></figcaption></figure>`,
    go: () => `<div class="go-on">${row('data-go="practice"', 'Practice', 'Major to minor, about 10 minutes')}${row('data-do="jam-minor"', 'Play with band', `C, Am, F, Fm at ${S.bpm.minor} bpm`)}</div>`
  })[k]()).join('');
}
function paintArticle() { const d = $('.duo-grips'); if (d) swap(d, ['F', 'Fm'].map(ch => `<button class="grip-key" data-chord="${ch}" aria-pressed="${S.busy && S.chord === ch}" aria-label="Hear ${esc(Print.speak(ch))}"><span class="sym">${ch}</span>${Print.grip(ch, {lefty: S.lefty, focus: S.artAlone && S.busy ? 3 : null})}</button>`).join('')); }
const routinePage = () => head(false, 'Major to minor') + `<p class="lead">Hear one note fall, play it, then take it somewhere new.</p><p class="facts">Guitar · Standard tuning · C major · about 10 minutes</p><ol class="plan">${Copy.steps.map(s => `<li><button data-go="practice/${s.id}"><span><b>${s.name}</b><small>${s.line}</small></span><em>${s.min} min</em>${icon('fwd', 19)}</button></li>`).join('')}</ol><p class="foot">Begin anywhere and stay as long as you like.</p>`;
const homePage = () => head(true, 'Home') + '<h2>Resume</h2>' + row(`data-go="practice/${S.stage}"`, 'Resume routine', `Major to minor · ${stepOf(S.stage).name}`) + (S.jamSeen ? row('data-go="jam"', 'Return to Jam', Score.songs[S.jamSong].title) : '') + '<h2>Saved</h2>' + row('data-go="library/f-minor"', 'F minor in C major', 'Reference') + (S.saved ? row('data-do="jam-morning"', 'Clear Morning', 'Your version, with Fm in the last bar') : '');

// ---------------------------------------------------------------- sheets
const players = () => `<dt>Band</dt><dd class="wrap">${Object.keys(S.mix).map(k => tog('mix.' + k, cap(k), S.mix[k])).join('')}</dd>`;
function explain() {
  const e = Copy.explain[S.stage === 'compare' || S.route === 'compare' ? 'compare' : S.stage], para = a => a.map(t => `<p>${rich(t)}</p>`).join('');
  return `<h2>${e.title}</h2>${para(e.body)}<details class="further"><summary>Go further</summary>${para(e.more)}</details><details class="hard"><summary>${Copy.hard.title}</summary>${para(Copy.hard.body)}${seg('size', 'Grip', SIZES, S.size)}</details>`;
}
const SHEETS = {
  explain,
  options: () => `<h2>Options</h2><dl><dt>Grip</dt><dd>${seg('size', 'Grip', SIZES, S.size)}</dd>${stage() === 'repeat' ? `<dt>Line on</dt><dd>${seg('pos', 'Line on', [[3, 'String 3'], [1, 'String 1']], S.pos)}</dd><dt>Loop</dt><dd>${seg('loop', 'Loop', [['all', 'Four bars'], ['turn', 'F to C']], S.loop)}</dd>` : ''}${stage() === 'compare' ? '' : players()}<dt>Neck</dt><dd>${tog('lefty', 'Left-handed', S.lefty)}</dd></dl>${['repeat', 'improvise'].includes(stage()) ? '<button class="key" data-do="jam">Play with band in Jam</button>' : ''}`,
  mix: () => `<h2>Band</h2><dl>${players()}</dl><p>The guitar chair starts empty. It’s yours.</p>`,
  ideas: () => `<h2>Six ways to G</h2><p>${Band.playing ? 'Choose one and the keys play it as their next call.' : 'Hear each one on the guitar. While the band plays, the keys will use it as a call.'}</p><div class="ideas">${Score.calls.map((c, i) => `<button class="row" data-idea="${c.id}" aria-pressed="${S.pickCall === i}"><span><b>${c.name}</b><small>${c.hint}</small></span>${icon(S.pickCall === i ? 'check' : Band.playing ? 'fwd' : 'sound', 20)}</button>`).join('')}</div>`,
  music: () => `<h2>Choose music</h2>${['minor', 'morning'].map(id => row(`data-song="${id}" aria-pressed="${S.jamSong === id}"`, Score.songs[id].title, `${songLine(id)} · ${S.bpm[id]} bpm`, S.jamSong === id ? 'check' : 'fwd')).join('')}`,
  ask: () => '<h2>The band is playing</h2><p>Stop it to hear the example. Your place is kept.</p><div class="two"><button class="key strong" data-do="yes">Stop band and hear</button><button class="key" data-close>Cancel</button></div>'
};
function refill(box, html) { const open = $$('details[open]', box).map(d => d.className); swap(box, html); $$('details', box).forEach(d => { d.open = open.includes(d.className); }); }
function paintSheet() {
  const box = $('#sheet'), side = $('#side'), beside = inPractice() && wide();
  side.hidden = !beside; document.body.classList.toggle('with-side', beside); if (beside) refill(side, explain());
  const name = S.sheet === 'explain' && beside ? null : S.sheet, body = SHEETS[name];
  box.hidden = !body; document.body.classList.toggle('sheeted', !!body);
  if (!body) { box.dataset.for = ''; return; }
  const fresh = box.dataset.for !== name;
  if (fresh) { box.dataset.for = name; box.innerHTML = `<button class="sq close" data-close aria-label="Close">${icon('close', 21)}</button><div class="in-sheet"></div>`; }
  refill($('.in-sheet', box), body()); box.setAttribute('aria-label', $('h2', box).textContent);
  if (fresh) $('.close', box).focus({preventScroll: true});
}
let sayDelay;
function say(t) { const n = $('#note'); n.textContent = t; n.classList.add('on'); clearTimeout(sayDelay); sayDelay = setTimeout(() => n.classList.remove('on'), 2600); }

// ---------------------------------------------------------------- input
function change(id, v) {
  if (id === 'size' || id === 'pos') v = +v;
  if (id.startsWith('mix.')) S.mix[id.slice(4)] = v; else S[id] = v;
  applyMix();
  if (['mode', 'loop', 'last'].includes(id)) {
    if (Band.playing) { if (id !== 'last') replan(); if (id === 'last' || (id === 'mode' && v === 'trade')) say(id === 'last' ? (v === 'both' ? 'Both endings' : v) + ' from the next time round.' : 'The keys call from the next C.'); }
    else { S.who = null; S.minor = song() === 'minor' || v === 'Fm' || (v === 'both' && S.minor); if (id === 'loop' && v === 'turn') S.bar = 2; if (id === 'last') S.bar = 3; }
  }
  if (id === 'addC' && !v && S.chord === 'C') S.chord = 'F';
  if (id === 'again' && !v) clearTimeout(againDelay);
  if (id === 'lefty') moverAt = null;
  keep(); paint(); paintSheet();
}
const acts = {
  play: () => start(), stop: () => { quiet(); if (Band.playing || S.loading) Band.stop(); },
  hear: () => { hear(['F', 'Fm'], {alone: false}); S.artAlone = false; }, 'hear-one': () => { hear(['F', 'Fm'], {alone: true}); S.artAlone = true; },
  yes: () => { const f = pending; pending = null; Band.stop(); back(); setTimeout(() => f?.(), 80); },
  save: () => { S.saved = !S.saved; keep(); paintControls(); say(S.saved ? 'Saved as your version. The original keeps its F.' : 'Version removed. The original is unchanged.'); },
  jam: () => { S.jamSong = song(); go('jam'); }, 'jam-minor': () => { S.jamSong = 'minor'; go('jam'); }, 'jam-morning': () => { S.jamSong = 'morning'; S.last = 'Fm'; go('jam'); }
};
document.addEventListener('click', e => {
  const hit = e.target.closest?.('[data-hit]'); if (hit) { if (!struck) tap(...hit.dataset.hit.split('-').map(Number)); struck = false; return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.set) return change(d.set, d.v);
  if (d.flip) return change(d.flip, b.getAttribute('aria-pressed') !== 'true');
  if ('close' in d || 'back' in d) return back();
  if ('themeKey' in d) { S.theme = S.theme === 'night' ? 'day' : 'night'; document.documentElement.dataset.theme = S.theme; paintTheme(); return keep(); }
  if (d.sheet) { opener = b; return S.sheet === d.sheet ? back() : go(S.route, {sheet: d.sheet, replace: !!S.sheet}); }
  if (d.step) return d.step === S.stage ? undefined : go('practice/' + d.step, {replace: true});
  if (d.go) return go(d.go);
  if (d.place) { const to = {library: 'library', home: 'home', tools: 'compare', jam: 'jam'}[d.place]; return !to ? say('Fretboard isn’t part of this prototype.') : to === S.route ? undefined : go(to); }
  if (d.bpm) { const k = song(); S.bpm[k] = Math.max(44, Math.min(132, S.bpm[k] + +d.bpm)); paintTransport(); return keep(); }
  if (d.song) { if (S.jamSong !== d.song) { Band.stop(); S.jamSong = d.song; S.bar = 0; repaint = true; } return S.sheet ? back() : arrive({route: S.route, from: S.from}); }
  if (d.idea) return idea(d.idea);
  if (d.chord) { if (!onPaper() && Band.playing) return ask(() => strum(d.chord)); if (stage() === 'compare' || !onPaper()) { S.artAlone = false; S.chord = d.chord; onPaper() ? paintMusic() : 0; } return strum(d.chord).then(paintArticle); }
  if (d.bar) { const n = +d.bar; if (Band.playing) return start(n); S.bar = n; paintMusic(); return strum(cur().chord); }
  if (d.do) return acts[d.do]();
});
// Once sound is open a string answers on contact. The very first tap waits for the click a phone requires.
let struck = false;
document.addEventListener('pointerdown', e => { struck = false; const h = e.target.closest?.('[data-hit]'); if (h && live) { struck = true; tap(...h.dataset.hit.split('-').map(Number)); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.sheet) { e.preventDefault(); return back(); }
  if (e.key === ' ' && onPaper() && !e.target.closest('button,summary')) { e.preventDefault(); Band.playing || S.busy ? acts.stop() : start(); }
});
let sized = 0;
addEventListener('resize', () => { cancelAnimationFrame(sized); sized = requestAnimationFrame(() => { paintSheet(); if (onPaper()) paintMusic(); }); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (Band.playing) awake(true); follow(); } });

// ---------------------------------------------------------------- begin, silent
document.body.insertAdjacentHTML('afterbegin', Print.defs);
{
  const r = location.hash.slice(2); S.route = known(r) ? r : 'library/f-minor';
  if (inPractice()) S.stage = S.route.split('/')[1];
  S.minor = S.last === 'Fm' || song() === 'minor';
  try { history.replaceState({route: S.route, sheet: null, from: null}, '', '#/' + S.route); } catch { local = true; }
}
render();
Band.ready().catch(e => { console.error(e); say('The sounds couldn’t be read.'); });
window.__iv = {S, T, Band, owner, Score};
