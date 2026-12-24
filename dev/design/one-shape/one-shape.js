/* One Shape · the neck you can take hold of.
   OneShape.mount(element, { sound: 'sound/', start: 0, tuning, frets, lefty }) → { state, scene, load, set, play, on, destroy }
   Needs theory.js, scene.js, words.js, sound.js and one-shape.css. No other dependencies, no globals but OneShape. */
(function (G) {
  'use strict';
  const { Tuned, Q, PENTA, note, nameOf, pcOf, mod, isRun, spell, label } = G.OneShape.theory, W = G.OneShape.words;
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const KEEPS = [['shape', 'Shape'], ['notes', 'Notes'], ['key', 'Key'], ['hand', 'Hand'], ['rest', 'All but one']], HOLDS = [['chord', 'Chord'], ['triad', 'Triad'], ['seventh', 'Seventh'], ['penta', 'Pentatonic'], ['scale', 'Scale']];
  const LOOPS = [['I', 'V', 'vi', 'IV'], ['I', 'IV', 'V', 'I'], ['ii', 'V', 'I', 'I']], DEG = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 }, BPM = 84;
  const TICK = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7', '1'];

  /* the four marker shapes, unchanged: circle a note, diamond the root, square home, hexagon the note that changed */
  function outline(kind, r) {
    if (kind === 'tone') return `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
    const [n, k, turn, soft] = { root: [4, 1.2, 0, .26], home: [4, 1.24, 45, .3], diff: [6, 1.08, 0, .24] }[kind], pt = i => { const a = (turn + i * 360 / n) * Math.PI / 180; return [Math.cos(a) * r * k, Math.sin(a) * r * k]; };
    let d = ''; for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), z = pt(i + 2), p = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], q = p(1 - soft), s = [lerp(b[0], z[0], soft), lerp(b[1], z[1], soft)]; d += (i ? 'L' : 'M') + q.map(v => v.toFixed(2)).join(' ') + `Q${b.map(v => v.toFixed(2)).join(' ')} ${s.map(v => v.toFixed(2)).join(' ')}`; } return d + 'Z';
  }

  const air = s => String(s).replace(/[&<>]/g, '').replace(/♯/g, '<span class="os-sharp">♯</span>').replace(/♭/g, '<span class="os-flat">♭</span>');
  let uid = 0;
  class View {
    constructor(host, o = {}) {
      this.o = o; this.T = new Tuned(o.tuning, o.frets); this.id = 'os' + (++uid); this.on = {}; this.pieces = new Map(); this.S = 0; this.cam = null; this.calm = matchMedia('(prefers-reduced-motion: reduce)');
      this.guitar = new G.OneShape.Guitar(o.sound); this.letters = false; this.cover = false; this.seen = new Set(); this.loopKind = 0; this.root = host; host.classList.add('os'); this.frame(); this.wire(); this.start(o.start || 0, true);
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.box);
    }

    set text(s) { this.said = s; if (!this.guided) this.line.innerHTML = air(s); }                 // in an exercise the guide does the talking

    /* ── the page around the neck ── */
    frame() {
      const b = (cls, t, x = '') => `<button type="button" class="${cls}" ${x}>${t}</button>`;
      this.root.innerHTML = `
        <div class="os-top">
          <div class="os-say"><p class="os-line" aria-live="polite"></p><p class="os-called"></p><div class="os-bars" hidden></div></div>
          <div class="os-cross" role="group" aria-label="Move the shape">
            ${b('os-go up', '<b></b><i></i>', 'data-x="0" data-y="1"')}${b('os-go left', '<b></b><i></i>', 'data-x="-1" data-y="0"')}
            <h2 class="os-name"><b></b><i></i></h2>
            ${b('os-go right', '<b></b><i></i>', 'data-x="1" data-y="0"')}${b('os-go down', '<b></b><i></i>', 'data-x="0" data-y="-1"')}
          </div>
          <div class="os-rule" role="group" aria-label="Distance from the root, in frets"></div>
        </div>
        <div class="os-neck" tabindex="0" role="group" aria-label="The neck. Arrow keys move the shape, space plays it."><svg></svg></div>
        <div class="os-sets">
          <div class="os-set os-keep" role="radiogroup" aria-label="Keep the same"><span>Keep</span>${KEEPS.map(([k, t]) => b('os-pick', t, `role="radio" data-keep="${k}"`)).join('')}</div>
          <div class="os-set os-hold" role="radiogroup" aria-label="Hold"><span>Hold</span>${HOLDS.map(([k, t]) => b('os-pick', t, `role="radio" data-hold="${k}"`)).join('')}</div>
          <div class="os-tools">${b('os-play', 'Play')}${b('os-tool', 'Loop', 'data-tool="loop" aria-pressed="false"')}${b('os-tool', 'Straighten', 'data-tool="straight" aria-pressed="false"')}${b('os-tool', 'Cover', 'data-tool="cover" aria-pressed="false"')}${b('os-tool', 'Letters', 'data-tool="letters" aria-pressed="false"')}</div>
        </div>
        <details class="os-ask"><summary>Questions</summary><ol>${W.START.map((s, i) => `<li>${b('os-q', s.q, `data-q="${i}"`)}</li>`).join('')}</ol></details>`;
      const $ = s => this.root.querySelector(s); Object.assign(this, { line: $('.os-line'), calledEl: $('.os-called'), nameEl: $('.os-name'), box: $('.os-neck'), svg: $('.os-neck svg'), rule: $('.os-rule'), bars: $('.os-bars'), playEl: $('.os-play'), askEl: $('.os-ask') });
      this.gos = [...this.root.querySelectorAll('.os-go')];
      this.rule.innerHTML = `<div class="os-ticks">${TICK.map(t => `<i>${t}</i>`).join('')}</div><div class="os-beads"></div>`; this.beadBox = $('.os-beads');
    }

    /* ── the neck itself: paper, strings and frets, in one sheet per run of evenly tuned strings ── */
    size() {
      const w = this.box.clientWidth; if (!w) return; const h = this.box.clientHeight || 260, n = this.T.N, tight = w < 600;
      const L = this.L = { w, h, left: tight ? 24 : 40, cells: Math.min(this.T.top + 1, Math.max(tight ? 10.4 : w < 1000 ? 14.5 : this.T.top + 1, this.span || 0)) }; L.cw = Math.min((w - L.left - 4) / L.cells, 150); L.x0 = L.left + L.cw;
      if (L.cells >= this.T.top) L.left = Math.max(L.left, (w - L.cw * (this.T.top + 1)) / 2); L.x0 = L.left + L.cw;
      const foot = tight ? 24 : 30; L.rh = (h - foot - 4) / (n + .1); L.y0 = L.rh * .55 + 2; L.r = Math.min(L.rh * .41, L.cw * .42, 30); L.foot = h - (tight ? 7 : 9);
      this.sheet(); for (const p of this.pieces.values()) p.g.remove(); this.pieces.clear(); this.use(this.used); this.sync(null, true); this.camera(true); this.draw(0);
    }
    y(s) { return this.L.y0 + (this.T.N - 1 - s) * this.L.rh; }
    slipAt(s) { const S = this.T.slip, a = clamp(Math.floor(s), 0, S.length - 1), b = clamp(a + 1, 0, S.length - 1); return lerp(S[a], S[b], clamp(s - a, 0, 1)); }
    x(u, s) { const v = this.L.x0 + (u + this.slipAt(s) * (1 - this.S) - .5) * this.L.cw; return v; }
    sheet() {
      const { w, h, cw, rh, x0, r } = this.L, T = this.T, N = T.N, id = this.id, svg = this.svg; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('width', w); svg.setAttribute('height', h); svg.replaceChildren();
      const defs = el('defs', {}, svg), grad = (n, stops, a = {}) => { const g = el('radialGradient', Object.assign({ id: `${id}-${n}`, cx: .38, cy: .3, r: .82 }, a), defs); stops.forEach(([o, c, op]) => el('stop', { offset: o, class: c, 'stop-opacity': op ?? 1 }, g)); };
      for (const k of ['tone', 'root', 'home', 'diff']) { grad(k, [[0, `s-${k}-hi`], [.55, `s-${k}`], [1, `s-${k}-lo`]]); grad(k + '-lit', [[0, 's-core'], [.5, `s-${k}-lit`], [1, `s-${k}-rim`]], { cx: .5, cy: .46, r: .62 }); grad(k + '-halo', [[0, `s-${k}-lit`, .62], [.36, `s-${k}-lit`, .36], [.7, `s-${k}-lit`, .08], [1, `s-${k}-lit`, 0]], { cx: .5, cy: .5, r: .5 }); }
      grad('drop', [[0, 's-drop', .62], [.62, 's-drop', .36], [1, 's-drop', 0]], { cx: .5, cy: .5, r: .5 }); grad('gloss', [[0, 's-gloss', .75], [1, 's-gloss', 0]], { cx: .5, cy: .5, r: .5 });
      const clip = el('clipPath', { id: id + '-clip' }, defs); el('rect', { x: 0, y: 0, width: w, height: h }, clip);
      const all = el('g', { 'clip-path': `url(#${id}-clip)` }, svg); this.pan = el('g', {}, all); const end = x0 + T.top * cw;
      this.lines = []; this.groups = []; for (let s = 0; s < N; s++) { const g = this.groups[this.groups.length - 1]; if (g && g.slip === T.slip[s]) g.hi = s; else this.groups.push({ slip: T.slip[s], lo: s, hi: s }); }
      for (const g of this.groups) {
        const top = this.y(g.hi) - rh * .5, hgt = (g.hi - g.lo + 1) * rh, e = g.e = el('g', {}, this.pan);
        el('rect', { x: x0, y: top, width: T.top * cw, height: hgt, class: 'os-paper' }, e);
        for (let f = 1; f <= T.top; f++) el('line', { x1: x0 + f * cw, x2: x0 + f * cw, y1: top, y2: top + hgt, class: 'os-fret' }, e);
        for (let s = g.lo; s <= g.hi; s++) this.lines[s] = el('line', { x1: x0 - cw * .06, x2: end, y1: this.y(s), y2: this.y(s), class: 'os-string', 'stroke-width': (.8 + (N - 1 - s) * .32).toFixed(2) }, e);
        el('rect', { x: x0 - 4, y: top, width: 5, height: hgt, class: 'os-nut' }, e);
      }
      if (this.groups.length > 1) this.seam = this.groups.slice(1).map(g => el('line', { x1: x0, x2: end, y1: this.y(g.lo) + rh * .5, y2: this.y(g.lo) + rh * .5, class: 'os-seam' }, this.pan)); else this.seam = [];
      this.nums = el('g', { class: 'os-nums' }, this.pan); for (let f = 1; f <= T.top; f++) { const t = el('text', { x: x0 + (f - .5) * cw, y: this.L.foot, class: [3, 5, 7, 9, 12, 15, 17].includes(f) ? 'mark' : '' }, this.nums); t.textContent = f; }
      this.ink = el('g', { class: 'os-ink' }, this.pan); this.halos = el('g', {}, this.pan); this.bits = el('g', {}, this.pan); this.flash = el('g', { class: 'os-flash' }, this.pan);
      const names = el('g', { class: 'os-strings' }, all); el('rect', { x: 0, y: 0, width: Math.max(0, this.L.left - 2), height: h, class: 'os-edge' }, names);
      for (let s = 0; s < N; s++) { const t = el('text', { x: this.L.left - (w < 600 ? 12 : 18), y: this.y(s) + 4.5 }, names); t.textContent = nameOf(note(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][mod(T.open[s], 12)])); if (this.guided) t.innerHTML = `<tspan class="os-sn">${N - s}</tspan><tspan dx="3">${t.textContent}</tspan>`; }
    }
    use(set) { this.used = set; (this.lines || []).forEach((l, s) => l.classList.toggle('os-idle', !!set && !set.has(s))); }             // the strings a grip doesn't touch step back
    piece(id) {
      const g = el('g', { class: 'os-piece' }), halo = el('circle', { r: this.L.r * 2.5, opacity: 0 }, this.halos); this.bits.append(g);
      const p = { id, g, halo, q: 0, s: 0, vq: 0, vs: 0, o: 0, to: 0, up: 0, tup: 0, glow: 0, kind: '', txt: '' };
      p.ring = el('path', { class: 'os-printed' }, g); p.pt = el('text', { class: 'os-ptext', y: this.L.r * .3 }, g); p.lift = el('g', {}, g); p.drop = el('ellipse', { rx: this.L.r * 1.3, ry: this.L.r * 1.2, fill: `url(#${this.id}-drop)` }, p.lift);
      p.body = el('g', {}, p.lift); p.face = el('path', { class: 'os-face' }, p.body); p.lit = el('path', { opacity: 0 }, p.body); p.shine = el('ellipse', { cx: -this.L.r * .28, cy: -this.L.r * .44, rx: this.L.r * .46, ry: this.L.r * .24, fill: `url(#${this.id}-gloss)`, transform: 'rotate(-24)' }, p.body);
      p.t = el('text', { y: this.L.r * .3 }, p.body); p.held = el('circle', { r: this.L.r * 1.24, class: 'os-held', opacity: 0 }, g);
      this.pieces.set(id, p); return p;
    }
    dress(p, kind, text, resting) {
      if (p.kind !== kind) { p.kind = kind; const d = outline(kind, this.L.r); p.face.setAttribute('d', d); p.lit.setAttribute('d', d); p.face.setAttribute('fill', `url(#${this.id}-${kind})`); p.lit.setAttribute('fill', `url(#${this.id}-${kind}-lit)`); p.halo.setAttribute('fill', `url(#${this.id}-${kind}-halo)`); p.ring.setAttribute('d', outline(kind === 'root' || kind === 'diff' ? 'tone' : kind, this.L.r * .92)); p.g.setAttribute('data-kind', kind); p.g.style.setProperty('--fs', (this.L.r * (kind === 'root' ? .86 : .9)).toFixed(1) + 'px'); }
      if (p.txt !== text) { p.txt = text; p.t.textContent = p.pt.textContent = text; const n = [...text].length; p.t.style.fontSize = p.pt.style.fontSize = n > 2 ? '.78em' : ''; }
      p.tup = resting ? 0 : 1;
    }

    /* ── which piece becomes which ── each note is followed from the old place to the new one */
    ident(x) { return G.OneShape.ident(this.st, x); }
    sync(how, still) {
      const st = this.st, T = this.T, run = isRun(st.hold), now = T.notes(st), byId = new Map(now.map(x => [this.ident(x), x])), across = how && how.ds && how.keep !== 'hand' ? how.ds : 0;
      const old = this.pieces, next = new Map(), prev = this.was;
      for (const [id, x] of byId) {
        const from = run ? `${x.s - across}:${id.split(':')[1]}` : `s${x.s - across}`; let p = old.get(from); if (p && !next.has(id)) old.delete(from); else p = null;
        if (!p) { p = this.piece('new' + id); this.pieces.delete('new' + id); const a = prev && prev.get(from), at = a || x; p.q = still ? x.u : at.u; p.s = still ? x.s : at.s; p.o = still ? 1 : 0; }
        p.id = id; p.n = x; p.tq = x.u; p.ts = x.s; p.to = x.ok ? 1 : 0; p.gone = false; if (still) { p.q = x.u; p.s = x.s; p.o = p.to; p.up = -1; } next.set(id, p);
      }
      for (const p of old.values()) { p.to = 0; p.gone = true; if (!(this.leaving ||= new Set()).has(p)) this.leaving.add(p); }
      this.pieces = next; this.was = byId; this.look();
    }
    look() {                                                                // kind, letter, covered or not
      const st = this.st, now = new Map(this.T.notes(st).map(x => [this.ident(x), x]));
      for (const p of this.pieces.values()) {
        const x = now.get(p.id); if (!x) continue; const n = G.OneShape.dress(this.T, st, x, this.marks, { letters: this.letters, cover: this.cover, seen: this.seen }), hid = n.hidden, off = !x.ok && !(this.straight && isRun(st.hold) && (x.s === -1 || x.s === this.T.N));
        const kind = { root: 'root', colour: 'diff', home: 'home' }[n.role] || 'tone'; p.stay = n.ring || (this.selId === p.id); this.dress(p, kind, n.label, !n.solid || !x.ok); if (p.up < 0) p.up = p.tup;
        p.to = off || hid ? 0 : x.ok ? 1 : .32; p.hid = hid;
      }
      this.wakeUp();
    }

    /* ── motion ── everything settles; nothing loops, nothing grows */
    wakeUp() { if (!this.raf && this.L) { this.t0 = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } }
    tick(t) { this.raf = 0; const dt = Math.min(.032, (t - this.t0) / 1000) || .016; this.t0 = t; if (this.draw(dt)) this.raf = requestAnimationFrame(q => this.tick(q)); }
    draw(dt) {
      const L = this.L; if (!L) return false; let busy = false; const calm = this.calm.matches || !dt, K = 260, D = 2 * Math.sqrt(K) * .92;
      const ease = (v, to, rate) => { if (calm || Math.abs(to - v) < .004) return to; busy = true; return v + (to - v) * (1 - Math.exp(-rate * dt)); };
      this.S = ease(this.S, this.straight ? 1 : 0, 7); this.cam = ease(this.cam ?? this.tcam ?? 0, this.tcam ?? 0, 8);
      this.pan.setAttribute('transform', `translate(${(-this.cam * L.cw).toFixed(2)} 0)`); for (const g of this.groups) g.e.setAttribute('transform', `translate(${(-this.S * g.slip * L.cw).toFixed(2)} 0)`); this.nums.style.opacity = 1 - .75 * this.S; for (const s of this.seam) s.style.opacity = .35 + .65 * this.S;
      const pull = this.grabbed, ex = pull ? pull.ex : 0, ey = pull ? pull.ey : 0; this.ex = ease(this.ex || 0, ex, 18); this.ey = ease(this.ey || 0, ey, 18);
      const one = p => {
        if (calm) { p.q = p.tq; p.s = p.ts; p.vq = p.vs = 0; } else for (const [k, v, to] of [['q', 'vq', p.tq], ['s', 'vs', p.ts]]) { const a = (to - p[k]) * K - p[v] * D; p[v] += a * dt; p[k] += p[v] * dt; if (Math.abs(to - p[k]) > .002 || Math.abs(p[v]) > .02) busy = true; else { p[k] = to; p[v] = 0; } }
        p.o = ease(p.o, p.to, p.to ? 12 : 16); p.up = ease(p.up, p.tup, 12); p.glow = p.glow > .01 ? (busy = true, p.glow * Math.exp(-dt * (p.glow > .5 ? 1.1 : 1.9))) : 0;
        const mine = pull && (!pull.only || pull.only === p.id), x = this.x(p.q, p.s) + (p.n && p.n.drone ? this.cam * L.cw : 0) + (mine || !pull ? this.ex : 0), y = this.y(p.s) + (mine || !pull ? this.ey : 0), hi = (mine && pull.moved ? 1 : 0); p.hi = ease(p.hi || 0, hi, 14);
        p.X = x; p.Y = y; p.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); p.g.style.opacity = p.o.toFixed(3); p.lift.style.opacity = p.up.toFixed(3); p.pt.style.opacity = p.ring.style.opacity = (1 - p.up).toFixed(3);
        const z = p.hi * L.r * .16; p.body.setAttribute('transform', `translate(0 ${(-z).toFixed(2)})`); p.drop.setAttribute('transform', `translate(${(L.r * .16 + z * .9).toFixed(2)} ${(L.r * .24 + z * 1.5).toFixed(2)})`); p.drop.style.opacity = 1 - p.hi * .25;
        p.lit.setAttribute('opacity', p.glow.toFixed(3)); p.halo.setAttribute('opacity', (p.glow * p.o * p.up).toFixed(3)); p.halo.setAttribute('cx', x.toFixed(2)); p.halo.setAttribute('cy', y.toFixed(2)); p.ho = ease(p.ho || 0, p.stay ? .9 : 0, 10); p.held.setAttribute('opacity', p.ho.toFixed(3));
      };
      for (const p of this.pieces.values()) one(p);
      if (this.leaving) for (const p of this.leaving) { one(p); if (p.o <= .005) { p.g.remove(); p.halo.remove(); this.leaving.delete(p); } }
      return busy;
    }
    camera(now) {                                                           // keep the shape in view, moving the neck as little as possible
      const L = this.L; if (!L) return; const f = this.fix || this.T.lay(this.st).filter(x => x.ok && !x.drone).map(x => this.straight ? x.u : x.f), lo = Math.min(...f), hi = Math.max(...f), max = Math.max(0, this.T.top + 1 - L.cells); let c = this.tcam ?? 0;
      if (max < .6) c = 0; else { const room = Math.min(1.4, Math.max(0, (L.cells - (hi - lo + 1)) / 2)); if (hi + 1 + room > c + L.cells) c = hi + 1 + room - L.cells; if (lo - room < c) c = lo - room; c = clamp(c, 0, max); if (c < .8) c = 0; }
      if (this.straight && c < 1 && lo < 1) c = L.cells >= this.T.top ? 0 : Math.min(0, lo); this.tcam = c; if (now) this.cam = c; this.wakeUp();
    }

    /* ── going somewhere ── */
    go(next, how = {}) {
      if (!next) return false; const a = this.st, T = this.T, keep = next.keep; if (how.user) this.stopLoop();
      const run = isRun(next.hold); this.st = next; const from = how.from || a; let ds = how.ds ?? 0; if (keep === 'hand' || run && keep !== 'shape') ds = 0;
      this.selId = null; this.marks = G.OneShape.marks(T, from, next, { ds, straight: this.straight, back: from === next || how.bare }); const whole = this.marks.pairs; this.seen.clear(); this.sync({ ds: how.step ?? ds, keep }); this.mark(); if (!how.quiet) this.text = W.tell(T, from, next, { du: how.du ?? 0, ds, by: how.by, pairs: whole, moved: how.moved && whole.find(p => p.b.p !== p.a.p) || whole.find(p => p.a.p !== p.b.p), straight: this.straight });
      if (!how.hold) this.camera(); this.panel(); this.look(); if (how.sound !== false) this.sing(how.at, how.moved && this.guitar.ringing() ? whole.filter(p => p.a.p !== p.b.p).map(p => p.b) : null, how.vel); this.emit(); return true;
    }
    mark() {                                                                // printed ink: where a note came from, and the line to where it is
      this.ink.replaceChildren(); const L = this.L; if (!L || !this.marks) return;
      for (const m of this.marks.from) { const x1 = L.x0 + (m.f - .5) * L.cw, x2 = L.x0 + (m.to.f - .5) * L.cw, y = this.y(m.s), dir = Math.sign(x2 - x1) || 1; if (!m.taken) el('circle', { cx: x1, cy: y, r: L.r * .82, class: 'os-ghost' }, this.ink); if (Math.abs(x2 - x1) > L.r * 1.9) el('path', { d: `M${x1 + dir * L.r * .82} ${y}H${x2 - dir * L.r * 1.05}`, class: 'os-path' }, this.ink); }
      this.ink.classList.remove('in'); void this.svg.clientWidth; this.ink.classList.add('in');
    }
    ahead(next, roots) {                                                    // the last beat of a bar: a dot of ink where each moving note goes next
      const L = this.L, here = new Set(this.T.lay(this.st).filter(x => x.ok).map(x => x.s + ':' + x.f)); if (!L) return;
      for (const x of this.T.notes(next)) if (x.ok && (roots || next.light ? x.role === 'root' : true) && (next.light || !here.has(x.s + ':' + x.f))) el('circle', { cx: L.x0 + (x.f - .5) * L.cw, cy: this.y(x.s), r: L.r * .24, class: 'os-dot' }, this.ink);
    }
    start(i, first) { this.load(W.START[i].st); if (!first) this.text = W.ask(this.T, this.st); this.askEl.open = false; }
    load(s) {                                                               // a full state, or a short description of one
      this.stopLoop(); const T = this.T; let st = s;
      if (!s.tones) {
        const run = isRun(s.hold), minor = /^m(?!aj)/.test(s.sfx || ''), q = run ? s.hold === 'penta' ? PENTA[minor ? 'min' : 'maj'] : { tones: minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], degs: [1, 2, 3, 4, 5, 6, 7] } : Q.find(x => x.sfx === (s.sfx || ''));
        const b = T.build({ hold: s.hold, keep: s.keep || 'shape', tones: q.tones, degs: q.degs, note: note(s.root) }), l = T.places(b, pcOf(b.note)), grip = c => { const r = Array(T.N).fill('x'); T.lay(c).forEach(x => { if (x.ok) r[x.s] = x.f.toString(36); }); return r.join(''); };
        st = l.find(c => run ? c.start === 0 && T.lay(c).find(x => x.s === 0).f === s.fret : grip(c) === s.grip) || l.sort((x, y) => Math.abs(T.mean(x).f - 5) - Math.abs(T.mean(y).f - 5))[0]; st = T.rekeep(st, b.keep);
      }
      this.marks = null; this.selId = null; this.st = st; this.sel = null; this.seen.clear(); if (this.ink) this.ink.replaceChildren(); if (this.L) { this.sync(null); this.camera(); } this.panel(); this.text = W.ask(T, st); this.emit();
    }
    set(what, v) {                                                          // 'keep' | 'hold' | 'straight' | 'cover' | 'letters' | 'loop'
      const T = this.T, c = () => { this.marks = null; this.selId = null; if (this.ink) this.ink.replaceChildren(); };
      if (what === 'keep' || what === 'hold') { const loop = this.looping; this.stopLoop(); const a = this.st; if (what === 'hold') { const b = T.reset(a, v), swap = isRun(a.hold) !== isRun(b.hold) || a.hold !== b.hold; c(); this.st = b; this.sel = null; this.seen.clear(); if (swap && this.L) { for (const p of this.pieces.values()) { p.to = 0; (this.leaving ||= new Set()).add(p); } this.pieces = new Map(); this.was = null; } } else { c(); this.st = T.rekeep(a, v); this.sel = null; } if (this.L) { this.sync(null); this.camera(); } this.panel(); this.text = W.ask(T, this.st); if (what === 'hold') this.sing(); if (loop) this.startLoop(); }
      else if (what === 'loop') v ? this.startLoop() : this.stopLoop();
      else { this[what] = v; if (what === 'cover') { this.seen.clear(); this.text = v ? 'Only the roots are left. Tap where you think the others are.' : W.ask(T, this.st); } if (what === 'straight') { c(); this.camera(); this.text = v ? 'The two thinnest strings are tuned a fret low. Slide them over by one, and no shape ever bends.' : 'The real neck again. Watch what happens when a shape crosses the dotted line.'; } this.look(); this.tools(); }
      this.emit();
    }

    /* ── the words and numbers round the neck ── */
    glyph(e, a, b = '') { const [x, y] = e.children; e.classList.toggle('long', e !== this.nameEl && [...a].length > 8); x.innerHTML = air(a); y.innerHTML = air(b); }
    panel() {
      const st = this.st, T = this.T, t = T.title(st), bass = T.bass(st); this.glyph(this.nameEl, t.root + (t.sfx === '?' ? '' : t.sfx), t.over ? 'in ' + t.over : t.word ? t.word : t.odd ? st.tones.map((x, i) => label(st.degs[i], x)).join(' ') : t.say + (bass && st.hold !== 'chord' ? `, ${bass} lowest` : '')); this.calledEl.textContent = `Players call this ${W.called(st)}.`;
      this.root.classList.toggle('run', isRun(st.hold)); const long = [...t.root + t.sfx].length; this.nameEl.classList.toggle('long', long > 5);
      for (const b of this.root.querySelectorAll('.os-pick')) { const on = b.dataset.keep === st.keep || b.dataset.hold === st.hold; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
      if (!this.guided) for (const b of this.gos) {
        const x = +b.dataset.x, y = +b.dataset.y, c = this.next(x, y); b.disabled = !c; if (!c) { this.glyph(b, ''); continue; }
        if (st.keep === 'rest') { if (y) { this.glyph(b, c.lab, y > 0 ? 'string above' : 'string below'); continue; } const q = T.title(c); this.glyph(b, q.odd ? 'no name' : isRun(st.hold) ? q.word.replace(' pentatonic', '') : q.root + q.sfx, x > 0 ? 'a fret up' : 'a fret down'); continue; }
        const q = T.title(c), nm = q.word && !(q.over) ? q.root + (st.keep === 'key' && st.hold === 'penta' && c.tones.includes(3) ? 'm' : '') : q.root + q.sfx, d = st.keep === 'key' ? T.degreeOf(c) : st.keep === 'hand' ? c.deg : -1;
        this.glyph(b, st.keep === 'notes' ? (nameOf(spell(c.note, c.degs[this.lowTone(c)], c.tones[this.lowTone(c)]))) : nm, st.keep === 'notes' ? (y ? (y > 0 ? 'thinner strings' : 'thicker strings') : 'at the bottom') : d >= 0 ? T.roman(c, d) : y ? (y > 0 ? 'string up' : 'string down') : (x > 0 ? 'fret up' : 'fret down'));
      }
      this.beads(); this.tools(); this.barRow();
    }
    lowTone(c) { const x = this.T.lay(c).filter(q => q.ok)[0]; return x ? x.j : 0; }
    tools() { for (const b of this.root.querySelectorAll('.os-tool')) { const k = b.dataset.tool; b.setAttribute('aria-pressed', !!(k === 'loop' ? this.looping : k === 'straight' ? this.straight : this[k])); } }
    held() { const l = this.T.notes(this.st).filter(x => x.ok); return l.find(x => x.slot === this.sel) || l.find(x => x.num.endsWith('3') && x.j) || l.find(x => x.j) || l[0]; }
    next(x, y) {
      const st = this.st, T = this.T; if (st.keep !== 'rest') return T.move(st, [x, y]);
      const h = this.held(); if (!h) return null; if (x) return T.pull(st, h.slot, x); const l = T.notes(st).filter(q => q.ok).sort((a, b) => a.p - b.p || a.s - b.s), n = l[l.indexOf(l.find(q => q.slot === h.slot)) + y]; return n ? { pick: n.slot, lab: n.num } : null;
    }
    step(x, y) {
      if (this.guided && !this.guided.open) return; if (this.guided) this.guided.grab();
      const st = this.st, h = st.keep === 'rest' && this.held(), c = this.next(x, y); if (!c) return; this.guitar.wake();
      if (c.pick != null) { this.sel = c.pick; this.stopLoop(); this.panel(); this.ringSel(); const n = this.held(); this.sound(n); return; }
      if (h) { this.go(c, { by: x, moved: true, user: true }); this.sel = this.nearSlot(h.s, h.f + x); this.panel(); this.ringSel(); if (this.guided) this.guided.settled(); return; }
      this.go(c, { du: c.du, ds: Math.abs(c.ds || 0) >= 1 ? c.ds : 0, user: true }); if (this.guided) this.guided.settled();
    }
    nearSlot(s, f) { const x = this.T.lay(this.st).find(q => q.s === s && q.f === f && q.ok); return x ? x.slot : null; }
    ringSel() { const h = this.held(); this.selId = h ? this.ident(h) : null; this.look(); }

    /* ── the ruler ── how far each note is from the root, whatever string it's on */
    beads() {
      const st = this.st, T = this.T, box = this.beadBox, pc = mod(st.root, 12), hold = this.ruler, anchor = hold ? hold.anchor : pc, ch = st.hold === 'scale' && st.chord != null ? T.inKey(st.key, st.chord, [1, 3, 5]) : null, lit = ch && ch.tones.map(t => mod(ch.pc + t, 12)); while (box.children.length < st.tones.length) { const b = document.createElement('button'); b.type = 'button'; b.className = 'os-bead'; b.setAttribute('role', 'slider'); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 11); b.innerHTML = '<svg viewBox="-14 -14 28 28" aria-hidden="true"><path/></svg><span></span>'; box.append(b); } while (box.children.length > st.tones.length) box.lastChild.remove();
      const a0 = ch ? ch.pc : anchor, changed = new Set([...this.pieces.values()].filter(p => this.marks && this.marks.changed.has(p.id) && p.n).map(p => p.n.pc)); const order = st.tones.map((t, j) => ({ j, pc: mod(pc + t, 12) })); if (hold) order.sort((x, y) => (x.pc === hold.pc) - (y.pc === hold.pc)); else order.sort((x, y) => mod(x.pc - a0, 12) - mod(y.pc - a0, 12));
      order.forEach(({ j, pc: v }, i) => { const b = box.children[i], k = lit ? lit.indexOf(v) : j ? 1 : 0, kind = k === 0 ? 'root' : changed.has(v) ? 'diff' : 'tone', at = mod(v - a0, 12), nm = nameOf(spell(st.note, st.degs[j], st.tones[j])); b.style.left = at / 12 * 100 + '%'; b.dataset.pc = v; b.className = `os-bead ${kind}${lit && k < 0 ? ' faint' : ''}`; b.querySelector('path').setAttribute('d', outline(kind, 10.5)); b.lastChild.innerHTML = air(nm); b.setAttribute('aria-valuenow', at); b.setAttribute('aria-valuetext', `${nm}, ${label(st.degs[j], st.tones[j])}`); b.setAttribute('aria-label', 'Note'); });
      box.parentNode.classList.toggle('free', st.keep === 'rest');
    }
    bendBead(pc, by) {                                                      // one step; returns the note's new pitch class
      if (this.st.keep !== 'rest') { this.stopLoop(); this.st = this.T.rekeep(this.st, 'rest'); }
      const st = this.st, j = st.tones.findIndex(t => mod(st.root + t, 12) === pc), c = j >= 0 && this.T.bend(st, j, by); if (!c) return null; this.go(c, { by, moved: true, user: true }); return mod(pc + by, 12);
    }

    /* ── hands on ── */
    wire() {
      const on = (e, t, f, o) => e.addEventListener(t, f, o), root = this.root; let d = null;
      on(root, 'click', e => {
        const b = e.target.closest('button'); if (!b || !root.contains(b)) return; const s = b.dataset;
        if (b.classList.contains('os-go')) this.step(+s.x, +s.y); else if (s.keep) this.set('keep', s.keep); else if (s.hold) this.set('hold', s.hold); else if (s.q) { this.guitar.wake(); this.start(+s.q); this.sing(); this.root.scrollIntoView({ block: 'start', behavior: this.calm.matches ? 'auto' : 'smooth' }); } else if (b === this.playEl) this.play(); else if (s.tool) { this.guitar.wake(); this.set(s.tool === 'straight' ? 'straight' : s.tool, b.getAttribute('aria-pressed') !== 'true'); } else if (s.bar) this.toBar(+s.bar, true); else if (s.loops) { this.loopKind = (this.loopKind + 1) % LOOPS.length; this.barAt = -1; this.barRow(); }
      });
      on(root, 'keydown', e => { const r = e.target.closest('[role=radio]'); if (r && /^Arrow/.test(e.key)) { const l = [...r.parentNode.querySelectorAll('[role=radio]')], n = l[mod(l.indexOf(r) + (/Right|Down/.test(e.key) ? 1 : -1), l.length)]; n.focus(); n.click(); e.preventDefault(); } });
      on(this.box, 'keydown', e => { const k = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (k) { e.preventDefault(); this.step(...k); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (this.guided) this.guided.again(); else this.play(); } });
      const at = e => { const r = d ? d.rect : this.box.getBoundingClientRect(), z = this.L.w / r.width; return { x: (e.clientX - r.left) * z, y: (e.clientY - r.top) * z }; };
      const near = p => { let best = null, m = 1e9; for (const q of this.pieces.values()) if (q.n && q.n.ok) { const k = Math.hypot(q.X - (p.x + this.cam * this.L.cw), q.Y - p.y); if (k < m) { m = k; best = q; } } return m < this.L.rh * .9 ? best : null; };
      on(this.box, 'pointerdown', e => { if (d || e.button) return; this.guitar.wake(); if (this.guided && this.guided.open) this.guided.grab(); const p = at(e), hit = near(p); d = { id: e.pointerId, rect: this.box.getBoundingClientRect(), p, st: this.st, hit, opts: this.guided || this.st.keep === 'rest' ? null : this.T.options(this.st), moved: false, k: 0 }; try { this.box.setPointerCapture(e.pointerId); } catch (x) {} });
      on(this.box, 'pointermove', e => {
        if (!d || e.pointerId !== d.id || this.guided && !this.guided.open) return; const p = at(e), L = this.L, dx = (p.x - d.p.x) / L.cw, dy = (d.p.y - p.y) / L.rh; if (!d.moved && Math.hypot(p.x - d.p.x, p.y - d.p.y) < 7) return; if (this.cover && !d.moved) this.set('cover', false); d.moved = true; e.preventDefault(); this.box.classList.add('drag');
        if (!d.opts) { if (!d.hit) return; const lim = this.guided ? 1 : 4, want = clamp(Math.round(dx), -lim, lim); let c = d.st, slot = d.hit.n.slot, s = d.hit.n.s, f = d.hit.n.f, k = 0; while (k !== want) { const n = this.T.pull(c, slot, Math.sign(want)); if (!n) break; k += Math.sign(want); c = n; f += Math.sign(want); const q = this.T.lay(c).find(z => z.s === s && z.f === f && z.ok); if (!q) break; slot = q.slot; } if (k !== d.k) { d.k = k; if (k) this.go(c, { from: d.st, by: k, moved: true, user: true, hold: true }); else { this.go(d.st, { quiet: true, hold: true, user: true }); this.text = 'Back where it started.'; } this.sel = slot; this.panel(); } const id = [...this.pieces.values()].find(q => q.n && q.n.slot === slot); this.grabbed = { only: id && id.id, moved: true, ex: clamp(dx - k, -1.2, 1.2) * L.cw * .3, ey: 0 }; this.wakeUp(); return; }
        const hand = d.st.keep === 'hand', cost = c => (c.du - dx) ** 2 * (c.du === 0 && c.ds === 0 ? 1.05 : 1) + ((c.ds - dy) * 1.05) ** 2; let best = { du: 0, ds: 0, self: 1 }, m = cost(best); for (const c of d.opts) { const v = cost(c); if (v < m - 1e-6) { m = v; best = c; } }
        const id = best.self ? 'self' : [best.root, best.base, best.start, best.form, best.chord, best.du, best.ds].join(); if (id !== d.at && !(best.self && !d.at)) { const prevDs = d.ds || 0; d.at = id; d.ds = best.self ? 0 : best.ds; const whole = Math.abs(d.ds) >= 1 ? d.ds : 0, back = Math.abs(prevDs) >= 1 ? prevDs : 0; if (best.self) { this.go(d.st, { quiet: true, hold: true, user: true, step: hand ? 0 : -back, ds: 0 }); this.text = 'Back where it started.'; } else this.go(best, { from: d.st, du: best.du, ds: hand ? 0 : whole, step: hand ? 0 : whole - back, user: true, hold: true }); }
        const g = hand ? .1 : .34; this.grabbed = { moved: true, ex: clamp(dx - best.du, -1.4, 1.4) * L.cw * g, ey: -clamp(dy - best.ds, -1.4, 1.4) * L.rh * g }; this.wakeUp();
      });
      const up = e => { if (!d || e.pointerId !== d.id) return; this.guitar.wake(); const o = d; d = null; this.box.classList.remove('drag'); this.grabbed = null; if (!o.moved && e.type === 'pointerup') this.tap(o.p, o.hit); else { if (o.k) this.ringSel(); this.camera(); if (this.guided && o.moved) this.guided.settled(); } this.wakeUp(); };
      on(this.box, 'pointerup', up); on(this.box, 'pointercancel', up);
      let r = null; on(this.beadBox, 'pointerdown', e => { const b = e.target.closest('.os-bead'); if (!b || r) return; this.guitar.wake(); const pc = +b.dataset.pc, ch = this.st.chord != null && this.st.hold === 'scale'; r = { id: e.pointerId, x: e.clientX, pc, k: 0, w: this.beadBox.getBoundingClientRect().width / 12, moved: false, ch }; b.setPointerCapture(e.pointerId); e.preventDefault(); b.focus({ preventScroll: true }); });
      on(this.beadBox, 'pointermove', e => { if (!r || e.pointerId !== r.id) return; const want = clamp(Math.round((e.clientX - r.x) / r.w), -6, 6); while (r.k !== want) { if (!this.ruler) this.ruler = { anchor: mod(this.st.root, 12), pc: r.pc }; const s = Math.sign(want - r.k), n = this.bendBead(this.ruler.pc, s); if (n == null) break; this.ruler.pc = n; r.k += s; r.moved = true; this.beads(); } });
      const off = e => { if (!r || e.pointerId !== r.id) return; if (!r.moved && e.type === 'pointerup') for (const p of this.pieces.values()) if (p.n && p.n.ok && p.n.pc === r.pc) { this.sound(p.n); break; } r = null; this.ruler = null; this.beads(); }; on(this.beadBox, 'pointerup', off); on(this.beadBox, 'pointercancel', off);
      on(this.beadBox, 'keydown', e => { const b = e.target.closest('.os-bead'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!b || !k) return; e.preventDefault(); const n = this.bendBead(+b.dataset.pc, k); if (n != null) { const t = [...this.beadBox.children].find(q => +q.dataset.pc === n); if (t) t.focus(); } });
      on(document, 'visibilitychange', this.hide = () => { if (document.hidden) { this.stopLoop(); if (this.guided) this.guided.stop(); this.guitar.quiet(); } });
    }
    tap(p, hit) {                                                           // touch any spot and hear it; the answer is printed, never marked
      const L = this.L, T = this.T, px = p.x + this.cam * L.cw; let s = clamp(Math.round(T.N - 1 - (p.y - L.y0) / L.rh), 0, T.N - 1), f = Math.floor((px - L.x0) / L.cw + this.S * T.slip[s] + 1); if (hit && hit.n.drone) { s = hit.n.s; f = 0; } if (f < 0 || f > T.top) return;
      const pitch = T.open[s] + f, x = T.notes(this.st).find(q => q.ok && q.s === s && q.f === f);
      if (x) { const id = this.ident(x), q = this.pieces.get(id); if (q && q.hid) { this.seen.add(id); this.look(); const left = [...this.pieces.values()].filter(z => z.hid && z.n.ok).length; this.text = left ? `Yes, that’s ${this.letters ? x.name : 'the ' + x.num}. ${W.num(left)[0].toUpperCase() + W.num(left).slice(1)} to go.` : 'That’s the whole shape.'; } this.sound(x); if (this.st.keep === 'rest' && !this.guided) { this.stopLoop(); this.sel = x.slot; this.panel(); this.ringSel(); } return; }
      const d = mod(pitch - this.st.root, 12), t = el('text', { x: L.x0 + (f - this.S * T.slip[s] - .5) * L.cw, y: this.y(s) + L.r * .3, style: `font-size:${(L.r * .9).toFixed(1)}px` }, this.flash); t.textContent = this.letters ? nameOf(spell(this.st.note, +TICK[d].slice(-1), d)) : TICK[d]; t.addEventListener('animationend', () => t.remove()); setTimeout(() => t.remove(), 2400);
      this.guitar.pluck('s' + s, pitch, 0, .6); if (this.cover) this.text = `Not in this shape. That one’s ${this.letters ? '' : 'the '}${t.textContent}, counted from the root.`;
    }

    /* ── sound ── */
    sound(x, at, vel = .75, long) { if (!this.guitar.on) { this.light(this.ident(x), 0); this.guitar.later(() => this.sound(x, 0, vel)); return; } const t = this.guitar.pluck('s' + x.s, x.p, at, vel, long), c = this.guitar.ctx; this.light(this.ident(x), c ? Math.max(0, t - c.currentTime) : 0); }
    hint() { for (const [id, p] of this.pieces) if (p.n && p.n.ok && p.n.role !== 'rest') this.light(id, 0); }          // the bar has begun: light it without a sound
    light(id, wait) { const f = () => { const p = this.pieces.get(id); if (p && !p.hid) { p.glow = 1; this.wakeUp(); } }; if (wait > .012) { const h = setTimeout(() => { this.timers.delete(h); f(); }, wait * 1000); (this.timers ||= new Set()).add(h); } else { this.timers ||= new Set(); f(); } }
    clearSing() { if (this.timers) { for (const h of this.timers) clearTimeout(h); this.timers.clear(); } }
    sing(at, only, vel = .72) {                                             // a chord is strummed, a scale is played up, a changed note is plucked on its own
      const g = this.guitar; if (!g.ctx) return; if (!g.on) { for (const x of this.T.notes(this.st)) if (x.ok && !isRun(this.st.hold)) this.light(this.ident(x), 0); g.later(() => this.sing(0, only, vel)); return; } const st = this.st, run = isRun(st.hold), l = this.T.notes(st).filter(x => x.ok).sort((a, b) => a.p - b.p || a.s - b.s), t = Math.max(at || 0, g.ctx.currentTime + .01); this.clearSing();
      if (only && !run) { only.forEach((x, i) => this.sound(this.T.notes(st).find(q => q.s === x.s && q.p === x.p) || x, t + i * .02, .85)); return; }
      if (!run) { for (let s = 0; s < this.T.N; s++) if (!l.some(x => x.s === s)) g.hush('s' + s); l.forEach((x, i) => this.sound(x, t + i * .018, vel)); return; }
      if (st.hold === 'scale' && st.chord != null) { const c = l.filter(x => x.role === 'root' || x.role === 'tone'), b = Math.max(0, c.findIndex(x => x.role === 'root')); for (let s = 0; s < this.T.N; s++) g.hush('s' + s); const one = new Map(); c.slice(b).forEach(x => { if (!one.has(x.s)) one.set(x.s, x); }); [...one.values()].slice(0, 5).forEach((x, i) => this.sound(x, t + i * .02, vel)); return; }
      const root = l.findIndex(x => x.role === 'root'), up = l.slice(root), end = up.findIndex((x, i) => i && x.role === 'root'); up.slice(0, end > 0 ? end + 1 : up.length).forEach((x, i) => this.sound(x, t + i * .17, .62));
    }
    play() { const g = this.guitar; if (!g.wake()) return; if (!g.on) { g.later(() => this.play()); return; } this.stopLoop(); const l = this.T.notes(this.st).filter(x => x.ok).sort((a, b) => a.p - b.p); if (isRun(this.st.hold) && this.st.chord == null) { this.clearSing(); const t = g.ctx.currentTime + .02; l.forEach((x, i) => this.sound(x, t + i * .16, .64)); } else this.sing(0, null, .8); }

    /* ── the loop ── the same four bars, kept four different ways */
    barRow() {
      const st = this.st, show = this.looping && (st.keep === 'key' || st.keep === 'hand' || st.keep === 'shape'); this.bars.hidden = !show; this.line.hidden = this.calledEl.hidden = show; if (!show) return;
      const key = this.loopKey, d = LOOPS[this.loopKind].map(r => DEG[r.toLowerCase()]); this.bars.innerHTML = d.map((x, i) => `<button type="button" data-bar="${i}" aria-pressed="${i === this.barAt}"><b></b><i></i></button>`).join('') + '<button type="button" class="os-loops" data-loops="1">Other bars</button>';
      d.forEach((x, i) => { const b = this.bars.children[i]; if (st.keep === 'shape') this.glyph(b, nameOf(spell(key.note, x + 1, this.T.scaleOf(key).tones[x])) + (isRun(st.hold) ? '' : this.T.title(st).sfx), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][x]); else this.glyph(b, this.T.chordName(Object.assign({}, st, { key }), x), this.T.roman(Object.assign({}, st, { key }), x)); });
    }
    startLoop() {
      const g = this.guitar; if (!g.wake()) return; if (!g.on) { g.later(() => this.startLoop()); return; } this.loopKey = this.st.key || this.T.home(this.st); this.looping = true; this.barAt = -1; this.loopHome = this.st; this.way = 1; this.nextAt = g.ctx.currentTime + .12; this.tools(); this.barRow(); this.pulse();
    }
    stopLoop() { if (!this.looping) return; this.looping = false; clearTimeout(this.loopT); this.tools(); this.barRow(); }
    pulse() {                                                               // one bar at a time, booked just ahead of the clock
      if (!this.looping) return; const g = this.guitar, beat = 60 / BPM, len = beat * 4, lead = this.nextAt - g.ctx.currentTime;
      this.loopT = setTimeout(() => {
        if (!this.looping) return; const t = Math.max(this.nextAt, g.ctx.currentTime + .02); this.barTime = t; this.toBar(this.barAt + 1, false, t); const st = this.st;
        if (!isRun(st.hold) || st.chord != null) for (const [b, v] of [[1.5, .4], [2, .55], [3, .5], [3.5, .4]]) { const h = setTimeout(() => { this.timers.delete(h); if (this.looping && this.st === st) this.again(t + b * beat, v); }, Math.max(0, (t + b * beat - g.ctx.currentTime - .06) * 1000)); this.timers.add(h); }
        this.nextAt = t + len; this.pulse();
      }, Math.max(0, (lead - .07) * 1000));
    }
    again(t, v) { const l = this.T.notes(this.st).filter(x => x.ok && x.role !== 'rest' && x.role !== 'home').sort((a, b) => a.p - b.p), one = new Map(); l.forEach(x => { if (!one.has(x.s)) one.set(x.s, x); }); const k = [...one.values()].slice(-4); k.forEach((x, i) => this.sound(x, t + i * .012, v)); }
    toBar(i, tapped, at) {
      const T = this.T, st = this.st, keep = st.keep; if (tapped) { this.barAt = i; this.nextAt = this.guitar.ctx.currentTime + .05; clearTimeout(this.loopT); this.barAt = i - 1; this.clearSing(); this.pulse(); return; }
      if (keep === 'rest') { const c = this.barAt < 0 ? null : T.fall(st); this.barAt++; if (c) this.go(c, { by: -1, moved: true, at }); else if (this.barAt > 0) { this.go(this.loopHome, { quiet: true, at }); this.barAt = 0; this.text = 'And from the top.'; } else this.sing(at); return; }
      if (keep === 'notes') { this.barAt++; if (this.barAt === 0) { this.sing(at); return; } let c = T.move(st, [this.way, 0]); if (!c) { this.way = -this.way; c = T.move(st, [this.way, 0]); } if (c) this.go(c, { du: c.du, at }); return; }
      const d = LOOPS[this.loopKind].map(r => DEG[r.toLowerCase()]); i = mod(i, d.length); this.barAt = i; const want = d[i];
      if (keep === 'shape') { const pc = mod(pcOf(this.loopKey.note) + T.scaleOf(this.loopKey).tones[want], 12), c = T.options(st).filter(q => mod(q.root, 12) === pc).sort((a, b) => Math.abs(a.du) * 1 + Math.abs(a.ds) * .8 - Math.abs(b.du) - Math.abs(b.ds) * .8 || Math.abs(T.mean(a).f - T.mean(this.loopHome).f) - Math.abs(T.mean(b).f - T.mean(this.loopHome).f))[0]; if (c && (c.du || c.ds)) this.go(c, { du: c.du, ds: c.ds, at }); else { this.sing(at); this.barRow(); } return; }
      const now = T.handDeg(st), c = now === want && keep === 'hand' ? null : keep === 'key' && T.degreeOf(st) === want ? null : T.toChord(st, want); if (c) this.go(c, { du: c.du, ds: Math.abs(c.ds || 0) >= 1 && keep === 'key' ? c.ds : 0, at }); else { this.sing(at); this.barRow(); }
    }

    get scene() { return G.OneShape.scene(this.T, this.st, this.marks, { letters: this.letters, cover: this.cover, seen: this.seen, straight: this.straight, caption: this.said }); }
    get state() { return JSON.parse(JSON.stringify(this.st)); }
    emit() { if (this.on.change) this.on.change(this.st); }
    destroy() { this.stopLoop(); this.ro.disconnect(); cancelAnimationFrame(this.raf); document.removeEventListener('visibilitychange', this.hide); if (this.guitar.ctx) this.guitar.ctx.close(); this.root.replaceChildren(); this.root.classList.remove('os'); }
  }
  G.OneShape.mount = (host, o) => new View(host, o); G.OneShape.air = air; G.OneShape.outline = outline;
})(globalThis);
