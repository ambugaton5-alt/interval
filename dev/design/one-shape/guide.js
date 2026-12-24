/* One Shape · exercises played on the same neck, with a bass and a small kit behind them.
   new OneShape.Guide(neck) adds two tabs, Neck and Exercises. Each exercise has four turns: hear it, play it, twist it, keep it.
   The question comes first. Its answer waits until the music has been round twice, or until it's asked for. Nothing is scored, timed or locked. */
(function (G) {
  'use strict';
  const O = G.OneShape, { Q, mod, note, nameOf, pcOf, isRun, rootNote } = O.theory, { EX, PATHS, ROADS } = O.exercises, air = O.air;
  const TURNS = ['Hear it', 'Play it', 'Twist it', 'Keep it'], KEEP = { shape: 'Same shape', notes: 'Same notes', key: 'Same key', hand: 'Hand stays put', rest: 'All but one note' }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const GTR = { on: 'on', trade: 'taking turns', off: 'off' }, SHOWN = { all: 'all', roots: 'roots', none: 'nothing' };

  /* ── how a bar goes ── beats, then how hard. `pick` counts up the notes of the grip, thickest string first */
  const eighth = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], trip = [0, 1 / 3, 2 / 3, 1, 4 / 3, 5 / 3, 2, 7 / 3, 8 / 3, 3, 10 / 3, 11 / 3], swing = [0, 2 / 3, 1, 5 / 3, 2, 8 / 3, 3, 11 / 3];
  const FEEL = {
    drive: { K: [[0, .9], [1.5, .55], [2, .8]], S: [[1, .8], [3, .85]], H: eighth.map((b, i) => [b, i % 2 ? .45 : .8]), bass: [[0, 0, .95, 1.4], [1.5, 0, .7, .4], [2, 0, .85, 1.3], [3.5, 0, .6, .4]], strum: [[0, .82], [1, .5], [1.5, .4], [2.5, .5], [3, .58], [3.5, .4]] },
    soft: { K: [[0, .7], [2.5, .45]], X: [[1, .7], [3, .75]], H: eighth.map((b, i) => [b, i % 2 ? .25 : .45]), bass: [[0, 0, .85, 2.3], [2.5, 0, .55, 1.3]], pick: [[0, 0, .74], [.5, 1, .5], [1, 2, .6], [1.5, 1, .46], [2, 0, .58], [2.5, 1, .46], [3, 2, .56], [3.5, 1, .44]] },
    fall: { K: [[0, .6], [2.5, .4]], X: [[3, .6]], H: [[1, .35], [2, .3], [3, .35]], bass: [[0, 0, .7, 3.6]], pick: [[0, 0, .74], [0, 1, .66], [.5, 2, .46], [1.5, 2, .42], [2, 0, .5], [2, 1, .5], [2.5, 2, .44], [3.5, 2, .4]] },
    still: { K: [[0, .5]], H: [[2, .3]], bass: [[0, 0, .75, 3.8]], ring: [[0, .5], [2, .36]] },
    sway: { K: [[0, .7], [2, .6]], X: [[1, .7], [3, .7]], H: trip.map((b, i) => [b, i % 3 ? .22 : .42]), bass: [[0, 0, .85, 1.8], [2, 7, .6, 1.5]], pick: [[0, 0, .72], [1 / 3, 1, .46], [2 / 3, 2, .5], [1, 1, .5], [4 / 3, 0, .44], [5 / 3, 1, .44], [2, 2, .56], [7 / 3, 1, .44], [8 / 3, 0, .44], [3, 1, .48], [10 / 3, 2, .46], [11 / 3, 1, .4]] },
    walk: { K: [[0, .75], [1.5, .4], [2.5, .55]], S: [[1, .45], [3, .5]], H: eighth.map((b, i) => [b, i % 2 ? .35 : .6]), bass: [[0, 0, .9, 1.3], [1.5, 0, .55, .4], [2, 7, .7, .9], [3, 0, .6, .8]], strum: [[0, .8], [1.5, .45], [2, .55], [3, .5]], back: [[0, .34, 1.6], [2.5, .24, 1.2]] },
    shuffle: { K: [[0, .85], [2, .75]], S: [[1, .7], [3, .75]], H: swing.map((b, i) => [b, i % 2 ? .3 : .65]), bass: [[0, 0, .9, .9], [1, 4, .75, .9], [2, 7, .8, .9], [3, 9, .75, .9]], strum: [[0, .74, .34], [5 / 3, .6, .22], [2, .5, .3]] },
  };
  const LOUD = { K: .62, S: .3, X: .34, H: .13 };

  class Guide {
    constructor(v) {
      this.v = v; this.T = v.T; v.guide = this; this.q = []; this.saved = this.read(); this.path = [...PATHS.map(p => p.id), 'teach'].includes(this.saved.path) ? this.saved.path : 'neck'; this.frame(); this.wire(); this.show(this.saved.at === 'neck' ? 'neck' : 'list');
    }
    read() { try { return JSON.parse(localStorage.getItem('one-shape') || '{}') || {}; } catch (e) { return {}; } }
    write(o) { Object.assign(this.saved, o); try { localStorage.setItem('one-shape', JSON.stringify(this.saved)); } catch (e) {} }

    kept(id) {                                                              // your four bars, if they still mean what they meant when you left them
      const y = (this.saved.yours || {})[id], s = EX[id].stages[3].swap; try { return y && s && Number.isInteger(y.k) && y.bpm >= 40 && y.bpm <= 160 && y.pick.length && y.pick.every((j, i) => this.bar(id, s[j], y.k).name === y.names[i]) ? y : null; } catch (e) { return null; }
    }

    /* ── the furniture ── */
    frame() {
      const b = (cls, t, x = '') => `<button type="button" class="${cls}" ${x}>${t}</button>`, make = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, r = this.v.root;
      this.tabs = make('nav', 'os-tabs', b('', 'Neck', 'data-g="neck"') + b('', 'Exercises', 'data-g="list"'));
      this.list = make('section', 'os-list', '');
      this.ex = make('section', 'os-ex', `<div class="os-exhead">${b('os-back', 'Exercises', 'data-g="list"')}<span class="os-exkeep"></span></div><div class="os-extell"><h2 class="os-exname"></h2><p class="os-exsay" aria-live="polite"></p><div class="os-picks" role="group" hidden></div></div><div class="os-chips" role="group" aria-label="The bars"></div>`);
      this.run = make('section', 'os-run', `<div class="os-turns" role="radiogroup" aria-label="Turns">${TURNS.map((t, i) => b('os-turn', t, `role="radio" data-g="turn" data-i="${i}"`)).join('')}</div>
        <div class="os-dials">${b('os-go2', 'Play', 'data-g="play"')}<div class="os-tempo">${b('', '−', 'data-g="slower" aria-label="Slower"')}<span><b></b><i>Tempo</i></span>${b('', '+', 'data-g="faster" aria-label="Faster"')}</div>${b('os-dial', '<b></b><i>Guitar</i>', 'data-g="guitar"')}${b('os-dial', '<b></b><i>Shown</i>', 'data-g="shown"')}${b('os-dial', '<b></b><i>Key</i>', 'data-g="key"')}</div>
        <div class="os-onward">${b('os-tellme', 'Tell me', 'data-g="tell"')}${b('os-copy', 'Copy', 'data-g="copy" aria-live="polite"')}${b('os-next', '', 'data-g="next"')}</div><p class="os-small"></p>`);
      r.prepend(this.tabs, this.list, this.ex); this.v.box.after(this.run); const $ = s => r.querySelector(s);
      Object.assign(this, { nameEl: $('.os-exname'), keepEl: $('.os-exkeep'), sayEl: $('.os-exsay'), chips: $('.os-chips'), playEl: $('.os-go2'), tempoEl: $('.os-tempo b'), nextEl: $('.os-next'), tellEl: $('.os-tellme'), copyEl: $('.os-copy'), picksEl: $('.os-picks'), smallEl: $('.os-small') });
      this.dial = k => this.run.querySelector(`[data-g=${k}]`);
    }
    wire() {
      this.v.root.addEventListener('click', e => {
        const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g, i = +b.dataset.i;
        ({ neck: () => this.show('neck'), list: () => this.show('list'), path: () => { this.path = b.dataset.p; this.write({ path: this.path }); this.draw(); this.list.querySelector(`[data-p=${this.path}]`).focus(); }, open: () => { this.begin(b.dataset.x); this.play(); }, road: () => this.road(b.dataset.x), turn: () => this.to(i), play: () => this.playing || this.waiting ? this.stop() : this.play(), slower: () => this.tempo(-4), faster: () => this.tempo(4), guitar: () => this.cycle('guitar', GTR), shown: () => this.cycle('shown', SHOWN), key: () => this.up(), tell: () => this.reveal(), copy: () => this.copy(), next: () => this.onward(), chip: () => this.chip(i), choice: () => this.choice(i), chosen: () => this.choosing(null, true), take: () => this.take() })[g]();
      });
      this.ex.addEventListener('keydown', e => { if (e.key === 'Escape' && this.choose != null) this.choosing(null, true); });
    }
    show(at) {
      const v = this.v, r = v.root; this.stop(); this.open = false; clearTimeout(this.back); v.stopLoop(); v.clearSing(); v.guitar.quiet(); this.at = at; r.classList.toggle('at-list', at === 'list'); r.classList.toggle('at-ex', at === 'ex'); for (const b of this.tabs.children) b.setAttribute('aria-current', b.dataset.g === at ? 'page' : 'false');
      if (at !== 'ex') { const was = v.guided; v.guided = null; if (was) { v.span = 0; v.fix = null; v.use(null); v.cover = false; v.letters = this.had.letters; if (this.mine) v.load(this.mine); this.mine = null; if (this.had.straight) v.set('straight', true); } this.write({ at }); }
      if (at === 'list') this.draw(); if (at === 'neck') { v.size(); v.text = O.words.ask(this.T, v.st); }
      if (r.getBoundingClientRect().top < 0) r.scrollIntoView({ block: 'start' }); const a = document.activeElement; if (r.contains(a) && !a.offsetParent) (at === 'ex' ? this.playEl : at === 'list' ? this.list.querySelector('[data-g]') : this.tabs.firstChild).focus({ preventScroll: true });
    }

    /* ── the ways through ── */
    thumb(st) {                                                             // six strings, five frets, the four marker shapes
      const l = this.T.notes(st).filter(x => x.ok && x.s >= 0 && x.s < this.T.N), f = l.filter(x => !x.drone).map(x => x.f), lo = Math.min(...f), hi = Math.max(...f), a = lo < 2 && hi < 6 ? 0 : lo - 1, n = Math.max(5, hi - a), W = 104, H = 58, cw = (W - 12) / n, y = s => 6 + (this.T.N - 1 - s) * 9.2, KIND = { root: 'root', home: 'home' };
      let d = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">`; for (let s = 0; s < this.T.N; s++) d += `<path class="os-tl" d="M8 ${y(s).toFixed(1)}H${W - 4}"/>`; for (let i = 0; i <= n; i++) d += `<path class="${i || a ? 'os-tl' : 'os-tn'}" d="M${(8 + i * cw).toFixed(1)} 6V52"/>`;
      for (const x of l) { const X = 8 + (x.drone || !x.f ? -.02 : x.f - a - .5) * cw, k = KIND[x.role] || 'tone'; if (x.role === 'rest') d += `<circle class="os-tq" cx="${X.toFixed(1)}" cy="${y(x.s).toFixed(1)}" r="3"/>`; else d += `<path class="os-t${k}" transform="translate(${X.toFixed(1)} ${y(x.s).toFixed(1)})" d="${O.outline(k, 4.6)}"/>`; } return d + '</svg>';
    }
    draw() {
      const p = PATHS.find(x => x.id === this.path), last = this.saved.last, first = p ? (last && p.stops.includes(last) ? last : p.stops[0]) : null, tabs = [...PATHS, { id: 'teach', name: 'Teaching' }];
      const pick = `<div class="os-paths" role="group" aria-label="Paths">${tabs.map(x => `<button type="button" data-g="path" data-p="${x.id}" aria-pressed="${x.id === this.path}">${x.name}</button>`).join('')}</div>`;
      if (!p) { this.teach(pick); return; }
      this.list.innerHTML = pick + `<p class="os-lede">${p.line}</p><button type="button" class="os-start" data-g="open" data-x="${first}">${last && p.stops.includes(last) ? 'Carry on: ' : 'Start: '}${air(EX[first].name)}</button><ol class="os-stops">${p.stops.map(id => { const x = EX[id], y = this.kept(id); return `<li><button type="button" data-g="open" data-x="${id}">${this.thumb(this.bar(id, this.stages(id)[0].bars[0]).st)}<span><b>${air(x.name)}</b><i>${air(y ? 'Yours: ' + y.names.join('  ') : x.line)}</i></span></button></li>`; }).join('')}</ol><p class="os-foot">About five minutes to meet one, longer to own it. Skip, or come back in a month. Nothing’s counting.</p>`;
    }
    teach(pick) {
      const v = this.v, T = this.T, st = !isRun(v.st.hold) ? v.st : T.held('C 5-5-5 @4'), me = T.title(st), nm = me.root + (me.sfx === '?' ? '' : me.sfx);
      const to = k => { const a = T.rekeep(Object.assign({}, st, { hand: null }), k); return k === 'rest' ? T.pull(a, (T.notes(a).find(x => x.ok && x.num.endsWith('3')) || T.notes(a).find(x => x.ok)).slot, -1) || a : T.move(a, k === 'shape' ? [0, 1] : [1, 0]) || T.move(a, k === 'shape' ? [0, -1] : [-1, 0]) || a; };
      this.list.innerHTML = pick + `<p class="os-lede">One chord in the middle, five ways out. This one is ${air(nm)}, because that’s what’s on the neck. Ask the question, wait, then let the neck answer.</p><ol class="os-stops">${ROADS.map(([k, t, q]) => `<li><button type="button" data-g="road" data-x="${k}">${this.thumb(to(k))}<span><b>Keep: ${t}</b><i>${q}</i></span></button></li>`).join('')}</ol><p class="os-foot">Half an hour: one exercise, slowly. Then its hardest change on its own, two bars round and round. Then a song they brought that uses it.</p><p class="os-foot">To send it home, build four bars together in Keep it and press Copy. Next week: “Show me what you did with it.”</p>`;
    }
    road(k) { const v = this.v; this.show('neck'); if (isRun(v.st.hold)) v.load(this.T.held('C 5-5-5 @4')); v.set('keep', k); v.guitar.wake(); v.sing(); }

    /* ── one exercise ── */
    stages(id) { let last = null; return EX[id].stages.map((s, i) => { const o = Object.assign({ guitar: ['on', 'trade', 'on', 'off'][i], shown: i === 3 ? 'roots' : 'all', band: 'all' }, s); o.bars = s.bars || (i === 3 && s.swap && s.bars !== 0 ? EX[id].stages[0].bars : i === 3 ? EX[id].stages[0].bars : last); if (s.line) o.bars = o.bars.map((b, k) => Object.assign({}, b, { line: s.line[k] })); last = o.bars; return o; }); }
    bar(id, b, k = 0, keep) {                                               // from the written bar to what the neck, the bass and the lead need
      const x = EX[id], T = this.T, o = typeof b === 'string' ? { grip: b } : b, key = { note: note(x.key), minor: !!x.minor }, mv = T.mover(k, key), st = T.shift(o.run ? T.run(o.run) : T.held(o.grip, x.hold ? { hold: x.hold } : {}), k, key); st.keep = keep || x.keep;
      const nm = o.chord || o.grip.split(' ')[0], [, r, sfx] = nm.match(/^([A-G][♯♭]?)(.*)$/), root = mv(note(r)), q = Q.find(y => y.sfx === sfx) || { tones: [0, 7] };
      return { st, name: o.name || nameOf(root) + sfx, root: pcOf(root), pad: o.chord ? q.tones : null, line: o.line ? o.line.split(',').map(t => { const [a, at] = t.trim().split(' '), [s, f] = at.split(':').map(Number); return { b: +a, s: T.N - s, f: f + k }; }) : null, bare: o.bare || x.bare, src: b };
    }
    begin(id) {
      const v = this.v; if (!v.guided) { this.mine = v.state; this.had = { letters: v.letters, straight: v.straight }; v.stopLoop(); v.set('straight', false); v.letters = false; } v.guided = this; v.guitar.wake(); v.guitar.band(); this.id = id; const x = this.x = EX[id], S = this.S = this.stages(id);
      this.nudged = false; this.k = 0; this.nameEl.innerHTML = air(x.name); this.keepEl.textContent = KEEP[x.keep]; this.write({ last: id });
      const reach = l => { const f = l.flatMap(s => [...s.bars, ...(s.swap || [])]).flatMap(b => this.T.lay(this.bar(id, b).st).filter(y => y.ok && !y.drone).map(y => y.f)); return [Math.min(...f), Math.max(...f)]; }, all = reach(S), each = S.map(s => reach([s])); this.reach = all[1] - all[0] < 9 ? S.map(() => all) : each; [this.lo, this.hi] = each[3]; this.still = this.lo === 0 || S[3].bars.some(b => this.bar(id, b).st.drone);
      v.fix = this.reach[0]; v.span = Math.max(...this.reach.map(([lo, hi]) => hi - lo < 9 ? 0 : Math.min(15.4, lo < 2 ? hi + 1.2 : hi - lo + 2))); v.S = 0; this.show('ex'); this.chips.classList.toggle('many', Math.max(...S.map(s => s.bars.length)) > 8); v.size(); this.to(0);
    }
    to(i) {
      if (this.S[i].open) this.stop();
      const s = this.s = this.S[i]; this.turn = i; this.guitar = s.guitar; this.shown = s.shown; this.found = []; this.told = false; this.count = 0; this.fresh = new Set(); this.pair = null; clearTimeout(this.back); if (this.turn !== 3) this.k = 0;
      const y = i === 3 ? this.kept(this.id) : null; if (!this.nudged) this.bpm = y ? y.bpm : i && this.x.slow || this.x.bpm; this.pick = null; if (s.swap) { const key = b => b.run ? b.chord : b.grip || b, all = s.swap.map(key); this.pick = y ? y.pick.slice() : s.bars.map(b => all.indexOf(key(b))); if (y) { this.k = y.k; } }
      this.make(); this.choosing(null); this.say(s.ask); this.open = !!s.open; for (const b of this.run.querySelectorAll('.os-turn')) { const on = +b.dataset.i === i; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
      if (s.open) { this.home = this.bar(this.id, s.open, 0, 'rest').st; this.v.cover = false; this.v.go(this.home, { quiet: true, sound: false, bare: true }); this.v.use(new Set(this.T.lay(this.home).filter(z => z.ok).map(z => z.s))); this.v.sing(); }
      else if (this.playing) this.due = true; else { this.i = -1; this.face(0, true); }
      this.dials(); this.row();
    }
    make() { const s = this.s, [lo, hi] = this.reach[this.turn]; this.v.fix = [lo + this.k, hi + this.k]; this.bars = (this.pick ? this.pick.map(j => s.swap[j]) : s.bars).map(b => this.bar(this.id, b, this.k, s.keep)); }
    say(t) { this.sayEl.innerHTML = air(t); this.sayEl.classList.remove('in'); void this.sayEl.clientWidth; this.sayEl.classList.add('in'); }
    reveal() { if (!this.s.tell || this.told) return; this.told = true; this.say(this.s.tell); this.dials(); }
    row() {                                                                 // the bars, or in a free turn the chords found so far
      const s = this.s, doors = s.open && s.doors, l = doors ? s.doors.map((d, i) => this.found[i] || '') : this.bars.map(b => b.name), lit = this.playing && !this.due ? this.i : -1; const at = [...this.chips.children].indexOf(document.activeElement), twin = this.pair == null ? null : [this.pair, (this.pair + 1) % l.length]; this.chips.dataset.n = l.length;
      this.chips.innerHTML = l.map((n, i) => `<button type="button" data-g="chip" data-i="${i}" aria-pressed="${!doors && i === lit}"${n ? doors ? '' : ` aria-label="Bar ${i + 1}, ${n}${s.swap ? ', tap to change it' : ''}"` : ' aria-label="Not found yet"'} class="${n ? '' : 'blank'}${twin ? twin.includes(i) ? ' twin' : ' away' : ''}${this.choose === i ? ' choose' : ''}"><b>${air(n) || '&nbsp;'}</b><i><u></u><u></u><u></u><u></u></i></button>`).join(''); this.chips.classList.toggle('swap', !!s.swap); this.chips.classList.toggle('doors', !!doors); if (at >= 0 && this.chips.children[at]) this.chips.children[at].focus({ preventScroll: true });
    }
    dials() {
      const s = this.s, set = (k, t, on) => { const d = this.dial(k); d.hidden = !on; d.querySelector('b').innerHTML = air(t); }, trade = this.guitar === 'trade' && !!this.playing && !this.lead;
      this.playEl.textContent = this.playing || this.waiting ? 'Stop' : 'Play'; this.tempoEl.textContent = this.bpm; set('guitar', trade ? (this.round % 2 ? 'your turn' : 'its turn') : GTR[this.guitar], !this.open); set('shown', SHOWN[this.shown], !this.open); set('key', nameOf(rootNote(pcOf(note(this.x.key)) + this.k, this.x.minor ? [0, 3, 7] : [0, 4, 7])) + (this.x.minor ? 'm' : ''), this.turn === 3 && !this.still);
      this.dial('guitar').classList.toggle('mine', trade && this.round % 2 === 1);
      this.tellEl.hidden = !s.tell || this.told; this.copyEl.hidden = !(this.turn === 3 && s.swap); const p = PATHS.find(q => q.id === this.path), n = p && p.stops[p.stops.indexOf(this.id) + 1]; this.nextEl.innerHTML = this.turn < 3 ? `Next<span>: ${TURNS[this.turn + 1]}</span>` : n && p.stops.includes(this.id) ? `Next<span>: ${air(EX[n].name)}</span>` : '<span>Take it </span>to the neck'; this.hint(); this.onto = this.turn < 3 ? null : n && p.stops.includes(this.id) ? n : 'neck';
    }
    hint() {                                                                // one line of small print, only where there's something to say
      const s = this.s, src = this.pick && this.pick.map(j => this.bar(this.id, s.swap[j]).name).join(' '); this.smallEl.innerHTML = air(s.small && (!s.when || s.when === src) ? s.small : this.turn === 0 ? this.x.small || '' : this.turn === 1 ? 'One change tripping you? While it plays, tap its bar. That one and the next go round until you tap again.' : this.turn === 3 && s.swap && this.shown !== 'all' ? 'Some notes are hidden on purpose. Tap Shown to bring them back.' : '');
    }
    onward() { if (this.turn < 3) this.to(this.turn + 1); else if (this.onto === 'neck') this.take(); else { this.begin(this.onto); this.play(); } }
    take() { const st = Object.assign({}, this.v.state, { cells: undefined, drone: undefined, only: undefined, light: undefined }); this.mine = this.v.st.cells || !isRun(st.hold) && (!st.idx || st.idx.length < 3) ? this.mine : this.T.rekeep(st, this.x.keep); this.show('neck'); }
    cycle(k, o) { let l = Object.keys(o); if (k === 'shown' && !this.bars.some(b => this.T.notes(b.st).some(x => x.ok && x.role === 'root'))) l = ['all', 'none']; this[k] = l[(l.indexOf(this[k]) + 1) % l.length]; this.cover(); this.v.look(); this.dials(); }
    tempo(by) { this.nudged = true; this.bpm = clamp(this.bpm + by, 40, 160); this.dials(); this.keep(); }
    up() { const max = this.T.top - this.hi, min = 1 - this.lo; this.k = this.k + 1 > max ? min : this.k + 1; this.make(); this.choosing(null); this.row(); this.dials(); this.keep(); if (!this.playing) { this.face(Math.max(0, this.i), true); this.ring(); } }

    /* ── the four bars that are yours ── */
    chip(i) {
      const s = this.s, v = this.v; if (s.open && s.doors) { const n = this.found[i]; if (n && !this.playing) { v.guitar.wake(); clearTimeout(this.back); v.go(this.ways.get(n), { quiet: true, sound: false }); v.sing(); this.homeward(); } return; }
      if (s.swap) { if (this.choose === i) { this.choosing(null); return; } this.choosing(i); if (this.playing) return; }
      else if (this.playing) { this.pair = this.pair === i ? null : i; this.row(); return; }
      v.guitar.wake(); this.i = i; this.face(i, true); this.ring(); this.mark(i, -1);
    }
    choosing(i, back) {                                                     // the chords this bar could be, where the words were
      const was = this.choose, s = this.s; this.choose = i; this.picksEl.hidden = i == null; this.sayEl.hidden = i != null; if (i == null) { if (was != null) { this.row(); if (back) this.chips.children[was].focus({ preventScroll: true }); } return; }
      this.picksEl.setAttribute('aria-label', `Chords for bar ${i + 1}`); this.picksEl.innerHTML = s.swap.map((b, j) => `<button type="button" data-g="choice" data-i="${j}" aria-pressed="${j === this.pick[i]}">${air(this.bar(this.id, b, this.k).name)}</button>`).join('') + '<button type="button" class="os-done" data-g="chosen">Done</button>'; this.row();
    }
    choice(j) {
      const i = this.choose; if (i == null) return; this.pick[i] = j; this.make(); this.fresh.add(i); [...this.picksEl.children].forEach((b, n) => b.classList.contains('os-done') || b.setAttribute('aria-pressed', n === j)); this.row(); this.keep(); this.hint(); if (this.playing) return;
      this.v.guitar.wake(); this.i = i; this.face(i, true); this.ring(); this.mark(i, -1);
    }
    ring() { const v = this.v, b = this.bars[Math.max(0, this.i)]; if (!b) return; if (b.line) { const a = b.line[0], x = this.T.notes(b.st).find(n => n.ok && n.s === a.s && n.f === a.f); if (x) v.sound(x, 0, .8); } else v.sing(0, null, .74); }
    keep() { if (this.turn !== 3 || !this.pick) return; const y = Object.assign({}, this.saved.yours); y[this.id] = { pick: this.pick, k: this.k, bpm: this.bpm, names: this.bars.map(b => b.name) }; this.write({ yours: y }); }
    written() {
      const T = this.T, one = b => { const l = T.lay(b.st).filter(x => x.ok).sort((a, z) => a.s - z.s); return isRun(b.st.hold) ? `${b.name}: over the box at fret ${T.lay(b.st).find(x => x.s === 0).f}` : `${b.name}: ` + l.map(x => `string ${T.N - x.s} ${x.f ? 'fret ' + x.f : 'open'}`).join(', '); };
      return `${this.x.name}\n${this.bars.map((b, i) => `${i + 1}. ${one(b)}`).join('\n')}\nRound and round, ${this.bpm} beats a minute.\nShow me what you did with it.`;
    }
    async copy() {
      const t = this.written(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); this.copyEl.focus({ preventScroll: true }); }
      this.copyEl.textContent = ok ? 'Copied' : 'Couldn’t copy here'; clearTimeout(this.copyT); this.copyT = setTimeout(() => { this.copyEl.textContent = 'Copy'; }, 1800);
    }

    /* ── a free turn ── the neck lets go of one note, and says what it became */
    grab() { clearTimeout(this.back); const l = JSON.stringify(this.T.lay(this.v.st)); if (l !== JSON.stringify(this.T.lay(this.home))) this.v.go(this.home, { quiet: true, sound: false, bare: true }); }
    settled() {
      if (!this.open) return; const v = this.v, s = this.s, t = this.T.title(v.st), n = t.odd ? null : t.root + t.sfx, p = this.T.lay(this.home).filter(x => x.ok), q = this.T.lay(v.st).filter(x => x.ok); if (p.every((x, i) => q[i] && q[i].p === x.p)) return;
      v.sing(0, null, .76);
      if (s.find) {
        if (n === s.find) { this.open = false; this.told = true; this.say(s.tell); this.dials(); this.back = setTimeout(() => { if (this.s === s && !this.playing) { this.i = -1; this.play(); } }, 1700); return; }
        this.say(n ? `That made ${n}. Worth remembering, but not the one we’re after. Try another note.` : 'No common name for that one. Try another note.');
      } else {
        const d = s.doors.find(x => x === n) || n; (this.ways ||= new Map()).set(d, v.state); const isNew = d && !this.found.includes(d); if (isNew) this.found.push(d); this.row(); const left = s.doors.length - this.found.length, minor = /m$/.test(n || '');
        if (!left || this.told) { this.told = true; this.say(s.tell); } else this.say(`${n}: ${minor ? 'a minor chord, from a note pushed up' : 'a major chord, from a note let down'}. ${isNew ? ['', 'One door left.', 'Two doors left.', 'Three doors left.', 'Four doors left.', 'Five doors left.'][left] : 'You’ve been through that one.'}`); this.dials();
      }
      this.homeward();
    }
    homeward() { clearTimeout(this.back); this.back = setTimeout(() => { if (this.at === 'ex' && !this.playing && this.home) this.v.go(this.home, { quiet: true, sound: false, bare: true }); if (this.at === 'ex' && this.open) this.v.sing(0, null, .5); }, 2100); }
    again() { if (this.playing || this.waiting) this.stop(); else this.play(); }

    /* ── time ── everything is booked a breath ahead of the clock, a bar at a time */
    play() {
      const g = this.v.guitar; if (!g.wake()) return; clearTimeout(this.back); if (!g.on) { this.waiting = true; this.dials(); g.ctx.addEventListener('statechange', () => { if (this.waiting && g.on) this.play(); }, { once: true }); return; }
      const s = this.s; if (s.open) { this.open = false; const mk = b => this.bar(this.id, b, 0, 'rest'); if (s.doors) { const l = this.found.slice(-3); this.bars = (l.length ? l : ['Am']).flatMap(n => [mk(s.open), Object.assign(mk(s.open), { st: Object.assign({}, l.length ? this.ways.get(n) : this.T.held('Am 5-5-5 @3'), { keep: 'rest' }), name: n })]); this.bars.forEach(b => { b.root = mod(b.st.root, 12); }); } }
      this.waiting = false; this.playing = true; this.lead = true; this.due = false; this.i = -1; this.round = 0; this.count = 0; this.q = []; const spb = 60 / this.bpm, t = g.ctx.currentTime + .15; for (let b = 0; b < 4; b++) this.q.push({ t: t + b * spb, f: at => { g.drum('X', at, b ? .3 : .42); if (!g.kit) g.pluck('low', 76, at, .3, .05); this.mark(0, b); } });
      this.start = t + 4 * spb; clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 25); this.face(0, true); this.dials(); this.row();
    }
    stop() { clearTimeout(this.back); this.waiting = false; if (!this.playing) { if (this.playEl) this.playEl.textContent = 'Play'; if (this.open) this.grab(); return; } clearInterval(this.clock); this.playing = false; this.lead = false; this.q = []; this.v.clearSing(); this.v.guitar.quiet(); if (this.s) { if (this.s.open) { this.open = true; this.shown = 'all'; this.v.cover = false; this.grab(); this.v.look(); } this.dials(); this.row(); } }
    tick() {
      const now = this.v.guitar.ctx.currentTime, ahead = now + .1, late = now - .25; if (this.q.length && this.q[0].t < late) this.q = this.q.filter(e => e.t >= late); if (this.start < late) this.start = now + .05;   // after a stall, carry on from here
      while (this.q.length && this.q[0].t < ahead) { const e = this.q.shift(); e.f(Math.max(e.t, now + .004)); } if (this.playing && this.start < ahead) this.enter(this.start);
    }
    cover() { const f = this.fresh.has(this.i), h = f ? 'all' : this.shown; this.v.cover = h === 'all' ? false : h === 'roots' ? 'roots' : 'nothing'; }
    face(i, still) {                                                        // put a bar on the neck
      const v = this.v, b = this.bars[i], T = this.T; if (!b) return; this.i = still && this.i < 0 ? -1 : i; const key = s => JSON.stringify([T.lay(s).filter(x => x.ok).map(x => [x.s, x.f]), s.light]), same = key(v.st) === key(b.st); this.cover();
      const ds = b.st.keep === 'shape' && v.st.base != null ? b.st.base - v.st.base : 0; if (still) v.selId = null;
      if (!same || still) v.go(b.st, { quiet: true, sound: false, ds, step: ds, bare: still || b.bare }); else { v.marks = null; v.ink.replaceChildren(); v.st = b.st; v.look(); }
      if (b.st.keep === 'notes' && isRun(b.st.hold)) { const o = this.bars.slice(i + 1).concat(this.bars.slice(0, i)).find(z => key(z.st) !== key(b.st)); if (o) { v.marks = O.marks(T, o.st, b.st); v.look(); } }   // two boxes: ring what they share, the whole time
      v.use(new Set(T.lay(b.st).filter(x => x.ok).map(x => x.s)));
    }
    mark(i, beat) {
      if (this.s.open && this.s.doors) i = this.found.indexOf((this.bars[i] || {}).name);
      [...this.chips.children].forEach((c, k) => { const on = k === i; c.setAttribute('aria-pressed', on); [...c.lastChild.children].forEach((u, j) => u.classList.toggle('on', on && j <= beat)); });
    }
    after(i) { const n = this.bars.length, p = this.pair; return p == null ? (i + 1) % n : i === p ? (p + 1) % n : p; }
    enter(t) {
      const v = this.v, g = v.guitar, spb = 60 / this.bpm; if (this.lead) { this.lead = false; } if (this.due) { this.due = false; this.i = -1; this.round = 0; this.count = 0; this.row(); }
      const n = this.bars.length, i = this.after(this.i); if (this.i >= 0 && i === (this.pair ?? 0)) this.round++; if (this.count === (this.s.after || (n > 7 || n * 4 * spb > 15 ? n : 2 * n))) this.reveal(); this.count++; this.i = i; const fresh = this.fresh.has(i);
      const bar = this.bars[i], F = FEEL[this.x.feel], mine = this.guitar === 'off' || this.guitar === 'trade' && this.round % 2, T = this.T, q = [], at = (b, f) => q.push({ t: t + b * spb, f }); this.face(i); this.mark(i, 0); this.dials();
      for (let b = 1; b < 4; b++) at(b, () => this.due || this.mark(i, b)); for (const [l, k] of Object.entries(LOUD)) for (const [b, w] of F[l] || []) at(b, x => g.drum(l, x, w * k));
      const full = this.s.band === 'all', low = 33 + mod(bar.root - 33, 12); if (full) for (const [b, fifth, w, long] of F.bass) { const up = fifth === 7 && /[+°]/.test(bar.name) ? 0 : fifth; at(b, x => g.bass(low + (bar.pad && bar.pad[1] === 3 && up === 4 ? 3 : up) - (up > 5 && low + up > 45 ? 12 : 0), x, w, long * spb)); }
      const on = T.notes(bar.st).filter(x => x.ok), notes = on.filter(x => !x.drone).sort((a, b) => a.s - b.s), drones = on.filter(x => x.drone), hear = (x, when, w, long) => v.sound(x, when, w, long);
      if (F.ring) for (const [b, w] of F.ring) for (const d of drones) at(b, x => hear(d, x, w));
      if (bar.pad && full && !drones.length) { const p = this.voice(bar); for (const [b, w, long] of F.back || [[0, .34, 1.8], [2, .24, 1.6]]) at(b, x => p.forEach((m, j) => g.pluck('p' + j, m, x + j * .014, w, long * spb))); }
      if (mine) at(0, () => { if (!bar.line) v.hint(); else { const a = bar.line[0], x = on.find(z => z.s === a.s && z.f === a.f); if (x && this.guitar !== 'off') v.light(v.ident(x), 0); } });
      else if (bar.line) bar.line.forEach((a, j) => { const x = on.find(z => z.s === a.s && z.f === a.f), end = (bar.line[j + 1] || { b: 4.4 }).b; if (x) at(a.b, w => hear(x, w, a.b ? .74 : .9, (end - a.b) * spb)); });
      else if (F.pick) { const l = notes.concat(drones); for (const [b, k, w] of F.pick) { const x = l[Math.min(l.length - 1, l.length > 3 && k ? k + (b % 2 >= 1 && k === 2 ? 1 : 0) : k)]; at(b, z => hear(x, z, w)); } }
      else for (const [b, w, long] of F.strum || []) { const l = b && b % 1 && !long && notes.length > 2 && !drones.length ? notes.slice(-2) : notes.concat(drones).sort((a, z) => a.s - z.s); at(b, z => l.forEach((x, j) => hear(x, z + j * .014, w, long && long * spb))); }
      at(3, () => { const next = this.bars[this.after(i)]; if (next && !this.due && this.playing && v.cover !== 'nothing') v.ahead(next.st, !!v.cover); });
      if (fresh) at(3.9, () => this.fresh.delete(i)); q.sort((a, b) => a.t - b.t); this.q = this.q.concat(q).sort((a, b) => a.t - b.t); this.start = t + 4 * spb; this.tick2();
    }
    tick2() { const now = this.v.guitar.ctx.currentTime; while (this.q.length && this.q[0].t < now + .1) { const e = this.q.shift(); e.f(Math.max(e.t, now + .004)); } }
    voice(bar) {                                                            // the second guitar: the chord, as near as it can be to the last one
      const was = this.pad || [57, 60, 64], opts = []; for (let i = 0; i < bar.pad.length; i++) for (const o of [48, 60]) { const p = bar.pad.map((t, j) => mod(bar.root + t, 12)), r = p.slice(i).concat(p.slice(0, i)); let x = o + r[0]; const l = r.map((c, j) => { if (j) x += mod(c - mod(x, 12), 12) || 12; return x; }); if (l[0] >= 50 && l[l.length - 1] <= 69) opts.push(l); }
      const far = l => l.reduce((t, m) => t + Math.min(...was.map(w => Math.abs(w - m))), 0); return this.pad = opts.sort((a, b) => far(a) - far(b))[0] || was;
    }
  }
  O.Guide = Guide; O.FEEL = FEEL;
})(globalThis);
