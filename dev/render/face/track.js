import { atSectionSpeed } from './write.js';
import { shelfWarning } from './keep.js';
// Playing over a scale, on the page: the row above the chords, the three lists that open from it, the band beside the neck, and where tracks are kept.
// over.js knows the music and ensemble.js plays it. This file only draws, and turns a press into a changed document. Every change goes through one function, so Ctrl Z takes any of them back.
import * as over from './over.js'; import { show, parse, clamp } from './kit.js';
const NAMES = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', gtr2: 'Second guitar', keys: 'Keys', keys2: 'Second keys' }, KEPT = 12;
// The new band arranges from the chords. It does not read the first band's written parts.
function writtenParts(f) {
  if (!f || f.page) return [];
  const sections = f.sections || [], parts = [];
  if (sections.some(s => s.riff?.steps?.length)) parts.push('riff');
  if (f.beatId || sections.some(s => s.beat && f.patterns?.[s.beat])) parts.push('drum pattern');
  const strum = f.band?.gtr?.strum || f.strum;
  if (typeof strum === 'string' && /^[DdUumACP=.\-]+$/.test(strum)) parts.push('strum');
  return parts;
}
/** P is the page: its small tools, and what it is showing now. */
export function tracks(P) {
  const { el, arrow, PLAY, ui, band, store, keep, row } = P, { ours } = band, song = () => P.song(), form = () => song().form, is = () => !!song()?.over, doc = () => is() ? form() : ours.docOf(P.whole()), opt = (id, name, value, on) => el('button.opt', { 'data-k': id, 'aria-expanded': String(on), on: () => P.sheet(id.slice(1)) }, name ? el('span.n', {}, name) : null, value, arrow('down'));
  const pick = (k, name, on, act, title) => el('button.pick', { 'data-k': k, 'aria-pressed': String(on), title, on: act }, name);

  // ---- Keeping them ----  The last dozen stay by themselves, and one you keep stays until you say otherwise.
  const all = () => store.over || [], entry = id => all().find(x => x.id === id), put = L => keep({ over: L.filter((x, i) => x.kept || L.slice(0, i).filter(y => !y.kept).length < KEPT) });
  const track = x => { const h = over.home(x.form), m = over.MODE[h.scale]; return { id: x.id, over: true, kept: !!x.kept, title: over.name(x.form) + (x.take ? ' · Take ' + x.take : ''), form: x.form, genreGroup: 'Over a scale', key: { tonic: h.tonic, mode: /inor|dorian|phrygian$|locrian/.test(m) ? 'minor' : 'major' }, tempo: x.form.bpm, words_: over.name(x.form).toLowerCase() }; };
  const save = (id, f) => put(all().map(x => x.id === id ? { ...x, form: f } : x)), list = () => all().map(track), get = id => { const x = entry(id); return x && track(x); };
  const rounds = () => ({ faster: 0, turn: '', every: 4, gaps: '', ...store.rounds }), order = () => ours.round(is() ? rounds() : null);

  // ---- Starting one ----
  /** Whatever scale the neck shows, with the style and the players you used last. */
  function begin(tonic, scale, style, visit) {
    const last = is() ? form() : all()[0]?.form, use = style || store.style || over.FIRST[scale], same = last?.style === use, from = last ? { controls: last.controls, soloist: last.soloist, ...(same ? { quiet: last.quiet, fader: last.fader, sound: last.sound } : {}) } : {}; const f = over.make({ tonic, scale, style: use, from, tempo: same ? last.bpm : 0 }), id = 'over:' + Date.now().toString(36); if (style) keep({ style });
    put([{ id, form: f, at: Date.now() }, ...all()]); if (visit) return visit(get(id)); P.halt(); P.openSong(get(id)); P.begun(); P.start(0);
  }
  const here = (s = P.state()) => { return over.can(s.scale) ? { name: over.keyWords(s.tonic, s.scale), go: () => begin(s.tonic, s.scale), visit: show => begin(s.tonic, s.scale, undefined, show) } : null; };
  const button = () => { const h = here(), s = is() && over.home(form()), st = P.state(); return !h || s && s.tonic === st.tonic && s.scale === st.scale ? null : el('button.over', { 'data-k': 'over', title: 'The band starts, and the neck stays where it is', on: h.go }, PLAY(), `Play over ${h.name}`); };

  // ---- Changing one ----
  const set = f => song().originalBand ? preview(f) : P.reform(f); let turn = 1, who = null;
  const rekey = (tonic, scale) => { if (!over.can(scale)) return; turn = 1; set(over.rekey(form(), tonic, scale)); }, more = part => is() ? set({ ...form(), ...part }) : set({ ...P.whole(), next: { ...P.whole().next, ...part } });
  const restyle = id => { keep({ style: id }); if (is()) return set(over.restyle(form(), id)); more({ style: id, sound: {}, locks: {}, quiet: {} }); };

  // ---- Over the chords ----
  const head = () => el('span.secs.ways', {}, opt('ostyle', 'Style', over.styleName(form().style), ui.sheet === 'style'), opt('oroads', '', 'Other chords', ui.sheet === 'roads'), opt('oround', 'Each time round', over.round(rounds()), ui.sheet === 'round'));
  const why = () => { const { why, used } = form().page, t = [why, used ? used + '.' : ''].filter(Boolean).join(' '); return t ? el('p.why.q', {}, t) : null; };
  const sheets = {
    style: () => { const now = doc().style, n = P.choices('Style', over.SHELF.map(([name, ids]) => ({ name, items: ids.map(id => ({ id, name: over.styleBrief(id), on: id === now, act: () => { restyle(id); } })) })), { hint: is() ? 'The chords stay. Each style brings its own players, sounds and tempo.' : 'The song keeps its chords, key and tempo.' }); n.classList.add('dense'); return n; },
    roads: () => {
      const f = form(), h = over.home(f), rich = f.page.rich ?? null, R = over.roads(h.tonic, h.scale, f.style, { rich, turn }), flat = t => t.replace(/\[\w\] /g, ''), next = over.RICH[(over.RICH.findIndex(r => r[0] === rich) + 1) % over.RICH.length][0];
      return P.choices('Chords', R.filter(c => c.items.length).map(c => ({ name: c.name, items: c.items.map((p, i) => ({ id: c.moving + i, ...(p.moving === 'blues' ? { name: p.pace[0].toUpperCase() + p.pace.slice(1) } : { name: over.brief(p), small: p.pace }), words: over.say(p), on: flat(p.text) === flat(f.text), act: () => set(over.take(f, p)) })) })), { hint: over.say(f.page) || `Chords that keep ${over.keyWords(h.tonic, h.scale)} sounding like itself.`, foot: [el('button.opt', { 'data-k': 'rich', on: () => { const g = { ...f, page: { ...f.page, rich: next } }, p = over.roads(h.tonic, h.scale, f.style, { rich: next, turn }).flatMap(c => c.items).find(p => p.road?.join() === f.page.road?.join() && p.moving === f.page.moving); set(p ? over.take(g, p) : g); } }, el('span.n', {}, 'Chords'), over.RICH.find(r => r[0] === rich)[1]), el('button.opt', { 'data-k': 'others', on: () => { turn = turn % 6 + 1; P.under(); } }, 'Show me others')] });
    },
    round: () => {
      const r = rounds(), to = part => () => { const q = { ...r, ...part }; if (q.faster && !(q.top > form().bpm)) q.top = Math.min(240, Math.ceil((form().bpm + 30) / 10) * 10); keep({ rounds: q }); order(); P.under(); }, h = over.home(form()), g = (name, L, k) => ({ name, items: L.map(([v, n, off]) => ({ id: k + v, name: n, on: r[k] === v, off, act: to({ [k]: v }) })) }), ladder = over.ladder(h.scale), n = r.every;
      const top = d => () => to({ top: clamp(Math.round((r.top + d) / 4) * 4, Math.min(240, form().bpm + 4), 240) })(); return P.choices('Each time round', [g('Speed', over.SPEED, 'faster'), g('Key', over.TURN.map(([v, t]) => [v, t, /darker|brighter/.test(v) && !ladder ? 'This scale isn’t on the ladder from bright to dark' : null]), 'turn'), g('How often', over.EVERY.map(v => [v, v === 1 ? 'Every time' : `Every ${{ 2: 'second', 4: 'fourth', 8: 'eighth', 16: 'sixteenth' }[v]} time`]), 'every'), g('Bars left to you', over.GAPS, 'gaps')], { hint: !r.faster && !r.turn ? 'The chords go round the same way until you stop.' : `After ${n === 1 ? 'every time' : n + ' times'} round: ${over.round(r)}.`, foot: r.faster ? [el('span.set', {}, el('button.pm', { 'aria-label': 'Lower top speed', 'data-k': 'top-', on: top(-4) }, '−'), el('span', {}, el('span.q', {}, 'up to '), el('span.num', {}, String(r.top))), el('button.pm', { 'aria-label': 'Higher top speed', 'data-k': 'top+', on: top(4) }, '+'))] : [] });
    }
  };

  // ---- The band ----
  const LEVEL = db => clamp(Math.round(8 * 10 ** ((db || 0) / 20)), 1, 12), DB = n => Math.round(200 * Math.log10(n / 8)) / 10, THREE = [['space', 'Room for you', ['Little', 'Some', 'Plenty'], [.3, .5, .75]], ['energy', 'Energy', ['Easy', 'Steady', 'Full'], [.3, .5, .8]], ['variation', 'Changes', ['Few', 'Some', 'Many'], [.15, .45, .8]]];
  const level = (d, w, name) => { const n = LEVEL(d.fader?.[w]), to = k => () => { const m = clamp(n + k, 1, 12), f = { ...d.fader }; if (m === 8) f[w] = 0; else f[w] = DB(m); more({ fader: f }); }; return el('span.set', {}, el('button.pm', { 'aria-label': `${name} quieter`, 'data-k': 'q' + w, on: to(-1) }, '−'), el('span.num', { style: 'min-width:2.2em;text-align:center' }, String(n)), el('button.pm', { 'aria-label': `${name} louder`, 'data-k': 'l' + w, on: to(1) }, '+')); };
  function player(d, w) {
    const name = NAMES[w] || w, out = !!d.quiet[w], open = who === w && !out, parts = ours.forms().face?.learned ? [] : over.parts(d, w), sounds = Object.entries(over.soundsOf(w)), swap = (k, v) => { const m = { ...d[k] }; if (v) m[w] = v; else delete m[w]; more({ [k]: m }); };
    return [el('div.rowset', {}, el('span', {}, name), el('span.w', {}, pick('p' + w, out ? w === 'gtr' ? 'Yours to play' : 'Sitting out' : 'Playing', !out, () => more({ quiet: { ...d.quiet, [w]: !out } })), out ? null : level(d, w, name), !out && (sounds.length || parts.length > 1) ? el('button.pick', { 'data-k': 'm' + w, 'aria-expanded': String(open), on: () => { who = open ? null : w; P.panel(); } }, 'Sound', arrow('down')) : null)),
      open ? el('div.inside', {}, sounds.length ? el('div.kin', {}, el('span.q.s', {}, 'Sound'), el('div', {}, pick('s' + w, 'As the style has it', !d.sound[w], () => swap('sound', null)), sounds.map(([id, n]) => pick('s' + w + id, n, d.sound[w] === id, () => swap('sound', id))))) : null, parts.length > 1 ? el('div.kin', {}, el('span.q.s', {}, 'Part'), el('div', {}, pick('c' + w, 'They choose', typeof d.locks[w] !== 'string', () => swap('locks', null)), parts.map(([id, n]) => pick('c' + w + id, n, d.locks[w] === id, () => swap('locks', id))))) : null) : null];
  }
  const which = () => {
    const parts = writtenParts(P.whole()), special = parts.length > 0, on = isNew();
    const row = el('div.rowset.which', {}, el('span', {}, 'Played by'), el('span.w', {},
      pick('oldband', special ? 'Original' : 'The first band', !on, () => hand(false)),
      pick('newband', special ? 'Preview new band' : 'The new band', on, () => hand(true))));
    if (!special) return row;
    const what = new Intl.ListFormat('en').format(parts);
    return [el('p.q.note', { 'data-k': 'written-parts' }, 'The new band replaces your written ' + what + ' in this preview. Your original stays saved.'), row];
  };
  // Keep the preview and its mix local to this visit. Neither belongs on the shelf or in undo.
  function preview(f) {
    const s = song();
    if (f.next) s.originalBand ??= s.form;
    else delete s.originalBand;
    s.form = f;
    band.edit(f);
    P.waitForBand();
    P.draw();
  }
  function hand(on) {
    const current = P.whole(), { next, spare, ...f } = current;
    if (writtenParts(current).length) {
      if (on === isNew()) return;
      return preview(on ? { ...f, next: spare || {} } : song().originalBand);
    }
    keep({ newband: on });
    P.reform(on ? { ...f, next: next || spare || {} } : { ...f, ...(next && Object.keys(next).length ? { spare: next } : spare ? { spare } : {}) });
  }
  const wear = (form, next) => {
    const f = atSectionSpeed(form);
    if (writtenParts(f).length) {
      if (!f.next) return f;
      const { next: mix, ...original } = f;
      return { ...original, spare: mix };
    }
    return !f || f.page || !store.newband || f.next ? f : { ...f, next: next || f.spare || {} };
  };
  function panel() {
    if (!ours.ready()) { if (!ours.reason()) ours.open(); return ['Band', [el('p.q', {}, ours.reason() ? 'The new band could not be loaded here. ' + ours.reason() : 'Fetching the players…'), is() ? null : which()]]; }
    const d = doc(), S = d.soloist, crew = over.crew(d).filter(w => d.cast?.[w] !== false), near = (L, v) => L.reduce((a, x, i) => Math.abs(x - v) < Math.abs(L[a] - v) ? i : a, 0);
    return ['Band', [is() ? null : el('div.rowset', {}, el('span', {}, 'Style'), el('span.w', {}, el('button.pick', { 'data-k': 'ostyle', 'aria-pressed': 'true', on: () => P.sheet('style') }, over.styleName(d.style), arrow('down')))), crew.map(w => player(d, w)),
      el('div.rowset', {}, el('span', {}, 'Soloist'), el('span.w', {}, pick('solo', 'Sitting out', !S, () => more({ soloist: null })), pick('solotrade', 'Trades fours', S === 'trade', () => more({ soloist: 'trade' })), pick('solowhole', 'Plays throughout', S === 'whole', () => more({ soloist: 'whole' })))), S ? el('div.rowset', {}, el('span', {}, 'How loud'), el('span.w', {}, level(d, 'lead', 'Soloist'))) : null,
      S ? el('p.q.note', {}, S === 'trade' ? 'They play four bars and leave you four. The neck lights their notes, so you can see what you are answering.' : 'The neck lights their notes instead of the guitarist’s.') : null,
      THREE.map(([k, name, words, at]) => el('div.rowset', {}, el('span', {}, name), el('span.w', {}, words.map((t, i) => pick(k + i, t, near(at, d.controls[k]) === i, () => more({ controls: { ...d.controls, [k]: at[i] } })))))),
      el('ul.list.deeds', {}, row('Play it another way', 'The same chords and style, worked out again', () => is() ? set(over.again(form())) : more({ seed: ((d.seed || 1) + 101) % 9973 }))), is() ? null : which()]];
  }

  /** Whose song is open. An exercise can have the other band for a while, so this asks the song and not the band. */
  // Catalogue songs may still be waiting for the band to build their full form.
  const initial = raw => store.newband && !writtenParts(raw).length ? { next: {} } : {};
  const isNew = () => !!song() && (is() || !!(form() ?? initial(song().raw)).next);
  const hold = () => { if (song()) band.use(form() ?? initial(song().raw)); };
  // ---- Writing ----  The bars of a track, in the same words as the bars of a song.
  function builder() {
    const e = song().events[ui.edit], one = song().sections[0].bars[e.bar].length === 1, n = song().sections[0].bars.length, act = (k, name, what, go) => el('button.pick', { 'data-k': k, on: () => { try { const f = over.bar(form(), what, e.bar); set(f); ui.edit = Math.max(0, song().at(0, go, 0)); P.draw(); } catch (x) { P.tell(x.message); } } }, name);
    return [el('div.kin', {}, el('span.q.s', {}, 'This bar'), el('div', {}, act('addbar', 'Add one after', 'add', e.bar + 1), one ? act('split', 'Split it', 'split', e.bar) : act('join', 'One chord', 'join', e.bar), n > 1 ? act('nobar', 'Take it out', 'drop', Math.max(0, e.bar - 1)) : null))];
  }
  const styleRow = () => el('button.pick', { 'data-k': 'bstyle', on: () => P.sheet('style') }, el('span.q', {}, 'Style '), over.styleName(doc().style), arrow('down')), keeping = () => { const k = !!entry(song().id)?.kept; return [k ? 'Kept' : 'Keep it', () => { put(all().map(x => x.id === song().id ? { ...x, kept: !x.kept } : x)); P.panel(); }, k ? 'Press to let it go' : `The last ${KEPT} stay by themselves. This one stays until you say otherwise.`]; };
  /** Beside the exercises and the progressions: the scale on the neck, with a band under it. */
  const invite = long => { const h = here(), s = is() && over.home(form()), st = P.state(); if (!h || s && s.tonic === st.tonic && s.scale === st.scale) return null; const chip = el('div.chips', {}, el('button.chip', { 'data-k': 'invite', title: 'The band finds chords that keep this scale sounding like itself', on: () => { P.open(null); h.go(); } }, `Play over ${h.name}`)); return long ? [el('h3', {}, 'Over a scale'), el('p.q', {}, 'The scale on the neck, with a band that picks chords to suit it. Any style, any speed, and it can move on to the next key by itself.'), chip] : chip; };

  // ---- What is happening now ----  Written by the Play button, where the count is.
  const doing = () => { const m = ours.moment(); if (!m) return null; if (m.waiting) return 'The change is coming in'; if (m.alone) return 'These bars are yours'; if (m.coming && m.coming.left <= 1 && is()) return `Next time: ${[m.coming.key && over.keyWords(m.coming.key.split(' ')[0], over.pageScale(m.coming.key.split(' ')[1])), m.coming.bpm && `${m.coming.bpm} bpm`].filter(Boolean).join(', ')}`; if (m.turn) return m.turn === 'them' ? 'The soloist has it' : 'Your turn'; return m.part; };

  // ---- Finding one ----
  function shelf(line) {
    const h = here(), L = list(), warning = shelfWarning(store);
    return [
      warning && el('p.q', { role: 'alert' }, warning),
      el('section', {}, el('h3', {}, 'Over a scale'), el('ul.list', {}, h ? el('li', {}, el('button.new', { 'data-k': 'newover', on: () => { h.go(); } }, el('span', {}, PLAY(), `Play over ${h.name}`), el('span.q.s', {}, 'new'))) : null, L.map(line)))
    ];
  }
  const find = q => { const a = over.ask(q); if (!a) return []; const s = a.style || store.style || over.FIRST[a.scale]; return [{ name: `${over.keyWords(a.tonic, a.scale)}, ${over.styleWords(s)}`, kind: 'Play over it', act: () => { P.open(null); begin(a.tonic, a.scale, a.style || undefined); }, score: a.style ? 120 : 89 }]; };
  /** In the top bar the scale stands beside it already, unless there is no room for that. */
  const name = () => is() ? [el('span.brief', {}, over.styleName((song().waiting?.sounding || form()).style)), el('span.full', {}, song().title)] : null;
  return { is, isNew, initial, hold, invite, keeping, builder, styleRow, name, begin, here, button, head, why, sheet: id => sheets[id] && (id === 'style' || is()) ? sheets[id]() : null, panel, which, wear, doing, shelf, find, list, get, save, order, rekey, can: over.can, own: over.own, some: over.some, landed: d => over.landed(d, form()), home: over.home, tempo: v => { if (is() && form().bpm !== v) { song().form = over.tempo(form(), v); save(song().id, song().form); } } };
}
