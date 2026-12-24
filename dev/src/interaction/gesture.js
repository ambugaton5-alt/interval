/* Interval · gesture arbiter for the neck (Feel layer, Phase 3). Built from tools/gesture.src.js. */
(() => {
  const T = window.__fwTouch; if (!T) return;
  const { openStrings, spell, visit, hiddenByGame, SLOP, GATE } = T;

  // ------------------------------------------------------------------ the gesture (Feel layer, Phase 3)
  // One finger on the neck means one of six things. The arbiter decides on the first clear movement:
  //   tap or press            → the note sounds on contact (no waiting to see if it becomes a swipe)
  //   along the neck, at once → the neck moves (neck-pan v1): 1:1, momentum, a give at either end, a fret on the edge;
  //                             the note the touch sounded is choked and its light put out
  //   hold, then along        → a slide: the sounding note glides fret by fret, a detent at each fret; near the
  //                             edge of the view the neck scrolls to follow the hand
  //   swipe across strings    → a strum: each string sounds as the finger crosses it, harder when faster
  //   hold, then push across  → a bend: up to a whole step, stiffer as it goes, springing back on release
  // The fret numbers and string names are a silent handle. Two fingers move along the neck too, and so does the
  // strip under it. Reading figures and practice boards keep the page's own scrolling and are not strummed.
  const HOLD = 140, SMART_GATE = 24, BEND_MAX = 2, MAX_SLIDE = 12, HAND_MS = 4000, SNAP_PAD = 12;
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = sc => RMQ.matches || sc.closest('.udf-reduced,[data-motion="reduce"]');
  let press = null;
  const lastFling = new WeakMap();
  const downs = new Set();
  const FE = () => window.IntervalFeel || {};
  const IB = () => window.IntervalBand || null;
  function instrument(scroller) { return !!scroller.closest('.iv-jam.is-playing'); }
  function quietBoard(scroller) { return !!scroller.closest('.iv-practice, [data-place="practice"]'); }
  function playable(scroller) { return !quietBoard(scroller) && !scroller.closest('figure, .udf-inset, .iv-cf-paper'); }
  const vertical = (scroller) => { const b = scroller.closest('.udf-board'); return !!(b && b.dataset.orient === 'v'); };
  const along = (p, x, y) => (p.vert ? y - p.y : x - p.x);
  const across = (p, x, y) => (p.vert ? x - p.x : y - p.y);
  function cellAt(x, y) {
    const e = document.elementFromPoint(x, y);
    const c = e && e.closest && e.closest('.udf-scroller [data-s][data-f]');
    if (!c) return null;
    const s = +c.dataset.s, f = +c.dataset.f;
    return isNaN(s) || isNaN(f) ? null : { s, f, el: c };
  }
  function slotNow() { try { const b = IB(); return b && b.lastSlot ? b.lastSlot() : -1; } catch (e) { return -1; } }
  function bend(p, semi, glide, contact) {
    if (p.slot == null || p.slot < 0) return;
    try { const b = IB(); if (b && b.bend) return b.bend(p.slot, semi, glide, contact); } catch (e) {}
  }
  // a note played by a gesture (a strum string): velocity from the gesture, light and bus through ivl-notes
  function pluck(midi, vel, delay, src, contact) {
    let ok = false;
    try { const b = IB(); ok = !!(b && b.note && b.note(midi, delay || 0, { vel, contact })); } catch (e) {}
    if (!ok) { try { const F = FE(); F.clearPress && F.clearPress(); window.IntervalAudio && window.IntervalAudio.audition(midi, { src, contact }); return; } catch (e) {} }
    const fire = () => dispatchEvent(new CustomEvent('ivl-notes', { detail: { midis: [midi], vel, dur: 1.4, src } }));
    delay ? setTimeout(fire, delay * 1000) : fire();
  }
  // the lit paper re-measures a marker only when told: every frame a marker is displaced, tell it
  const moved = (el) => { try { el.dispatchEvent(new Event('fw-moved', { bubbles: true })); } catch (e) {} };

  // press v1: the card under the finger answers the touch itself, on the next frame. down: it dips into the paper
  // until its note is heard; carry: a slide picks it up and it rides a little higher; up: it springs back. The
  // attribute is depth only (CSS scale, and the lit layer sinks or lifts its shadow); it is not watched, so it costs
  // no re-measure. A visiting marker already pops in under the finger, so it is only ever carried, never dipped.
  function setPress(el, state) {
    if (!el || !el.dataset || !el.isConnected) return;
    if (state === 'down' && !(el.classList && el.classList.contains('udf-n'))) return;
    const was = el.dataset.press;
    if (state === 'up') {
      if (!was || was === 'up') return;
      el.dataset.press = 'up';
      clearTimeout(el.__fwPressT); el.__fwPressT = setTimeout(() => { if (el.dataset.press === 'up') delete el.dataset.press; }, 260);
    } else {
      if (was === state) return;
      clearTimeout(el.__fwPressT); el.dataset.press = state;
    }
    try { el.dispatchEvent(new CustomEvent('fw-press', { bubbles: true, detail: { state } })); } catch (e) {}
  }
  function marker(p, s, f, midi, keep) {
    if (hiddenByGame(p.scroller)) return null;
    return visit(p.scroller, s, f, midi, { keep }) || null;
  }

  function commit(p) {
    if (p.done || p.dead) return;
    clearTimeout(p.gateT); p.gateT = 0;
    p.done = true;
    const A = window.IntervalAudio, F = FE();
    if (p.midi !== null && A && F && !quietBoard(p.scroller)) {
      const before = slotNow();
      F.clearPress && F.clearPress();
      if (F.lastTouch) F.lastTouch({ s: p.s, f: p.f, midi: p.midi, t: p.t });
      A.audition(p.midi, { contact: { board: p.scroller, s: p.s, f: p.f } });
      F.press && F.press([p.midi]);
      const after = slotNow();
      p.slot = after !== before ? after : -1;
    }
    // haptics v2: a note is sound and light; the press does not buzz
    p.mark = p.midi !== null ? marker(p, p.s, p.f, p.midi, false) : null;
    setPress(p.mark, p.held ? 'armed' : 'down'); // press v2
  }
  // Replace one real string for the duration
  // of the bend. The same geometry goes to the sheet printer and SVG fallback.
  const bending = new WeakMap();
  function drawBend(p) {
    const svg = p.mark?.ownerSVGElement;
    if (!svg || !p.mark.isConnected) return;
    // The finger and pitch track continuously. Hold the drawn ink until
    // the next shared exposure, including the final move before a pause.
    const frame=window.IntervalNib?.frame();
    if (p.deflection && frame!=null && frame===p.inkFrame) {
      if (!p.inkRAF) p.inkRAF=requestAnimationFrame(()=>{
        p.inkRAF=0;
        if (p.deflection) drawBend(p);
      });
      return;
    }
    if (p.inkRAF) cancelAnimationFrame(p.inkRAF);
    p.inkRAF=0;
    p.inkFrame=frame;
    const line = svg.querySelectorAll('.udf-l-strings line.udf-string')[p.s];
    const sheet = svg.getScreenCTM(), marker = p.mark.getScreenCTM();
    if (!line || !sheet || !marker) return;
    if (!p.deflection) {
      const group = document.createElementNS(svg.namespaceURI, 'g');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      const cue = document.createElementNS(svg.namespaceURI, 'text');
      const previous = bending.get(line);
      if (previous) {
        previous.mark.classList.remove('fw-spring');
        removeBend(previous);
      }
      const ink = getComputedStyle(line);
      group.setAttribute('class', 'fw-bend-ink');
      group.setAttribute('aria-hidden', 'true');
      group.style.pointerEvents = 'none';
      path.setAttribute('class', 'fw-bend-str');
      path.style.stroke = ink.stroke;
      path.style.strokeWidth = ink.strokeWidth;
      path.style.strokeOpacity = ink.strokeOpacity;
      path.style.opacity = ink.opacity;
      path.style.strokeLinejoin = 'round';
      cue.setAttribute('class', 'fw-bend-cue');
      group.append(path, cue);
      line.parentElement.after(group);
      p.deflection = { line, group, path, cue, visibility: line.style.visibility };
      bending.set(line, p);
      line.style.visibility = 'hidden';
    }
    const { path, cue } = p.deflection;
    const local = sheet.inverse();
    const point = local.multiply(marker);
    const fromLine = local.multiply(line.getScreenCTM());
    const a = new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value).matrixTransform(fromLine);
    const b = new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value).matrixTransform(fromLine);
    // Resolve the actual transformed centre, including vertical layout, zoom,
    // the returning spring and visiting markers that have no __xy.
    const x = point.e, y = point.f;
    path.setAttribute('d', 'M' + a.x + ',' + a.y + ' L' + x + ',' + y + ' L' + b.x + ',' + b.y);
    const value = p.semi >= 1.85 ? '1' : p.semi >= .85 ? '½' : p.semi >= .35 ? '¼' : '';
    // A rise in pitch can involve a push in either direction.
    const label = value && '+' + value;
    if (cue.textContent !== label) cue.textContent = label;
    cue.setAttribute('x', x + (p.vert ? 6 : 18));
    cue.setAttribute('y', y - (p.vert ? 18 : 10));
  }
  function removeBend(p) {
    const d = p.deflection;
    if (!d) return;
    p.deflection = null;
    if (p.inkRAF) cancelAnimationFrame(p.inkRAF);
    p.inkRAF=0;
    bending.delete(d.line);
    d.line.style.visibility = d.visibility;
    d.group.remove();
    moved(d.line);
  }
  function releaseBend(p) {
    const mark = p.mark;
    if (!mark) return;
    p.semi = 0;
    mark.classList.add('fw-spring');
    mark.style.translate = '';
    const until = performance.now() + (RMQ.matches ? 0 : 320);
    function settle() {
      if (!p.deflection) return;
      if (performance.now() >= until || !mark.isConnected || !p.deflection.line.isConnected) {
        mark.classList.remove('fw-spring');
        removeBend(p);
      } else {
        drawBend(p);
        requestAnimationFrame(settle);
      }
      moved(mark);
    }
    if (p.deflection) settle();
    else mark.classList.remove('fw-spring');
  }

  function finish(p, how) {
    if (!p) return;
    clearTimeout(p.gateT); p.gateT = 0;
    setPress(p.mark, 'up'); // press v2
    if (p.mode === 'bend') {
      bend(p, 0, 70);
      releaseBend(p);
    }
    if (how === 'cancel' && !p.done) p.dead = true;
    if (p.pan) panEnd(p, true); // a second finger took over
    if (p.edgeRaf) { cancelAnimationFrame(p.edgeRaf); p.edgeRaf = 0; }
    clearTimeout(p.timer);
  }

  document.addEventListener('pointerdown', (ev) => {
    if (ev.isPrimary) downs.clear();
    downs.add(ev.pointerId);
    if (ev.button > 0 || !ev.isPrimary || downs.size > 1) { if (press) { finish(press, 'cancel'); press = null; } return; }
    const scroller = ev.target && ev.target.closest && ev.target.closest('.udf-scroller');
    const cell = scroller && ev.target.closest('[data-s][data-f]');
    if (!cell) { grab(ev, scroller); return; }
    // The Calliper owns a measuring tap or a modifier-drag on the Fretboard place: no pan, slide or second audition here.
    // (It registers later than this file, so stopPropagation on its side cannot reach this listener.)
    if (window.IVFbCalliper && ev.target.closest('.iv-place-fretboard .udf-scroller') && (ev.altKey || ev.shiftKey || (() => { try { return !!(window.IntervalFretboardState && window.IntervalFretboardState.get().calliper); } catch (e) { return false; } })())) return;
    const s = +cell.dataset.s, f = +cell.dataset.f;
    if (isNaN(s) || isNaN(f)) return;
    const T = openStrings(scroller), midi = T[s] !== undefined ? T[s] + f : null;
    const now = performance.now();
    const udf = scroller.parentElement && scroller.parentElement.__udf;
    const r = cell.getBoundingClientRect ? cell.getBoundingClientRect() : null;
    const vert = vertical(scroller);
    const p = press = { scroller, s, f, midi, T, x: ev.clientX, y: ev.clientY, t: now, id: ev.pointerId, done: false, dead: false, moved: 0,
      vert, play: playable(scroller), mode: 'tap', held: false, cur: f, lastS: s, lastAt: now, lastAcross: 0, semi: 0,
      gap: r ? (vert ? r.width : r.height) : 30, t0: ev.timeStamp };
    // a touch on a neck that is still coasting from your fling catches it; it is not a note
    const lf = lastFling.get(scroller) || -1e9;
    if (ev.pointerType !== 'mouse' && !instrument(scroller) && now - lf < 90 && !(udf && udf.moving)) { p.dead = true; ev.ivCatch = true; return; }
    // a reading figure is part of the page: a swipe there scrolls the page, so its note waits until the finger is still
    if (!p.play && ev.pointerType !== 'mouse' && !instrument(scroller)) {
      const tick = () => {
        if (p.done || p.dead) return;
        const held = performance.now() - p.t;
        if ((p.moved <= 4 && held >= 40) || held >= 160) commit(p);
        else p.timer = setTimeout(tick, 12);
      };
      p.timer = setTimeout(tick, 40);
      return;
    }
    // Folio Instrument v2: zero-blip 24 ms smart intent gate — card dips immediately at t=0 ms for instant tactile feel,
    // while audio waits 24 ms so quick horizontal pan drags never fire an accidental staccato blip
    const preMark = scroller.querySelector(`.udf-n[data-s="${s}"][data-f="${f}"]`);
    if (preMark) { p.mark = preMark; setPress(preMark, 'down'); }
    if (instrument(scroller)) commit(p);
    else p.gateT = setTimeout(() => { if (press === p && !p.dead && p.mode === 'tap') commit(p); }, SMART_GATE);
    if (p.play) p.timer = setTimeout(() => {
      if (press === p && p.mode === 'tap' && p.moved <= SLOP) {
        p.held = true;
        if (!p.done) commit(p);
        setPress(p.mark, 'armed');
        const F = FE(); F.haptic && F.haptic('detent');
      }
    }, HOLD);
  }, { capture: true, passive: true });

  addEventListener('pointermove', (ev) => {
    const p = press; if (!p || p.id !== ev.pointerId || p.dead) return;
    const x = ev.clientX, y = ev.clientY, now = performance.now();
    p.moved = Math.max(p.moved, Math.hypot(x - p.x, y - p.y));
    if (!p.play) { if (p.moved > SLOP && !p.done) { p.dead = true; clearTimeout(p.timer); } return; }
    const da = along(p, x, y), dc = across(p, x, y);
    if (p.mode === 'grab') {
      if (p.moved <= SLOP) return;
      if (Math.abs(da) >= Math.abs(dc)) startPan(p, x, y); else p.dead = true;
      return;
    }
    if (p.mode === 'tap') {
      if (!p.done && Math.abs(da) > 6 && Math.abs(da) > Math.abs(dc) * 1.15) {
        clearTimeout(p.gateT); p.gateT = 0; clearTimeout(p.timer);
        setPress(p.mark, 'up'); p.mark = null;
        startPan(p, x, y); panHint(p.scroller); return;
      }
      if (p.moved <= SLOP) return;
      // held is read from the events' own clocks: a busy main thread can run the hold timer after this move
      if (!p.held && p.play && p.t0 != null && ev.timeStamp - p.t0 >= HOLD) p.held = true;
      if (!p.held && Math.abs(dc) > Math.abs(da)) { if (!p.done) commit(p); p.mode = 'strum'; }
      else if (p.held) { if (!p.done) commit(p); p.mode = Math.abs(da) >= Math.abs(dc) ? 'slide' : 'bend'; }
      else { clearTimeout(p.gateT); choke(p); startPan(p, x, y); panHint(p.scroller); return; } // neck-pan v1: along the neck at once moves it
      clearTimeout(p.timer);
      if (p.mode === 'slide') setPress(p.mark, 'carry'); else if (p.mode === 'strum') setPress(p.mark, 'up'); // press v2
    }
    if (p.mode === 'pan') { panMove(p, x, y); return; }
    if (p.mode === 'strum') {
      const c = cellAt(x, y);
      if (!c || c.s === p.lastS) return;
      const dt = Math.max(4, now - p.lastAt), speed = Math.abs(dc - p.lastAcross) / dt; // px per ms
      const vel = Math.max(0.35, Math.min(1, 0.35 + speed * 0.45));
      const dir = c.s > p.lastS ? 1 : -1, crossed = [];
      for (let k = p.lastS + dir; dir > 0 ? k <= c.s : k >= c.s; k += dir) crossed.push(k);
      const step = Math.min(0.03, Math.max(0.008, dt / 1000 / crossed.length));
      crossed.forEach((sk, i) => {
        const m = p.T[sk] !== undefined ? p.T[sk] + c.f : null; if (m === null) return;
        pluck(m, vel * (1 - i * 0.03), i ? i * step : 0, 'strum', { board: p.scroller, s: sk, f: c.f, dir });
        if (!hiddenByGame(p.scroller)) setTimeout(() => visit(p.scroller, sk, c.f, m, { keep: true }), i * step * 1000);
      });
      p.lastS = c.s; p.lastAt = now; p.lastAcross = dc;
      return;
    }
    if (p.mode === 'slide') { p.last = { x, y }; slideAt(p, x, y); edgeFollow(p); return; }
    if (p.mode === 'bend') {
      bendAt(p, dc);
    }
  }, { capture: true, passive: true });

  function slideAt(p, x, y) {
    {
      const c = p.vert ? cellAt(p.x, y) : cellAt(x, p.y);
      if (!c || c.s !== p.s || c.f === p.cur) return;
      const delta = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, c.f - p.f));
      p.cur = p.f + delta;
      bend(p, delta, 16, { board: p.scroller, s: p.s, f: p.cur });
      const F = FE(); F.haptic && F.haptic('detent');
      if (p.midi !== null) {
        const before = p.mark;
        p.mark = marker(p, p.s, p.cur, p.midi + delta, false);
        if (before !== p.mark) setPress(before, 'up'); setPress(p.mark, 'carry'); // press v1
        dispatchEvent(new CustomEvent('ivl-notes', { detail: { midis: [p.midi + delta], vel: 0.5, dur: 0.8, src: 'slide' } }));
      }
    }
  }
  function bendAt(p, dc) {
    {
      const d = Math.abs(dc), gap = Math.max(12, p.gap);
      const semi = Math.round(BEND_MAX * Math.min(1, d / gap) * 20) / 20;
      if (semi !== p.semi) {
        if ((semi >= 1 && p.semi < 1) || (semi >= BEND_MAX && p.semi < BEND_MAX)) { const F = FE(); F.haptic && F.haptic(semi >= BEND_MAX ? 'boundary' : 'detent'); }
        p.semi = semi; bend(p, semi, 25);
      }
      // stiffer as it goes: the marker travels less than the finger, and less still near the top
      const maxV = gap * 0.5, v = maxV * (1 - Math.exp(-d / maxV)) * Math.sign(dc);
      if (p.mark) {
        p.mark.style.translate = p.vert ? `${v.toFixed(1)}px 0px` : `0px ${v.toFixed(1)}px`;
        moved(p.mark);
        drawBend(p);
      }
    }
  }

  // ------------------------------------------------------------------ neck-pan v1: one finger moves the neck
  const hand = (sc) => { if (sc) sc.__fwHandAt = performance.now(); };
  function handHeld(host) {
    const sc = !host ? null : host.classList && host.classList.contains('udf-scroller') ? host : host.querySelector && host.querySelector('.udf-scroller');
    if (!sc) return false;
    if ((press && press.scroller === sc && press.mode === 'pan') || (pan && pan.sc === sc)) return true;
    return !!sc.__fwHandAt && performance.now() - sc.__fwHandAt < HAND_MS;
  }
  // the note a touch sounded on its way to becoming a pan: choke it (~30 ms) and put out its light. The press stays
  // marked, so the click that may follow cannot sound it again.
  function choke(p) {
    if (!p.done || p.midi === null) return;
    try {
      const b = IB();
      if (b && b.damp) {
        let bass = false; try { const I = window.IntervalInstruments && window.IntervalInstruments.current(); bass = !!(I && I.voice === 'bass'); } catch (e) {}
        if (bass) b.damp('bass'); else if (p.slot != null && p.slot >= 0) b.damp(p.slot);
      }
    } catch (e) {}
    setPress(p.mark, 'up'); // press v1
    for (const v of p.scroller.querySelectorAll('g.fw-visit')) v.remove();
    p.mark = null;
    try { dispatchEvent(new CustomEvent('ivl-choke', { detail: { board: p.scroller.closest('.udf-board') } })); } catch (e) {}
  }
  // a touch off the notes (fret numbers, string names, the margin) only ever moves the neck
  function grab(ev, scroller) {
    const board = ev.target && ev.target.closest && ev.target.closest('.udf-board');
    const sc = scroller || (board && board.querySelector('.udf-scroller'));
    if (!sc || !playable(sc) || ev.target.closest('button, a, input, select, .fw-neckmap')) return;
    stopGlide(sc);
    const lf = lastFling.get(sc) || -1e9, now = performance.now();
    press = { scroller: sc, s: -1, f: -1, midi: null, x: ev.clientX, y: ev.clientY, t: now, id: ev.pointerId, done: true, dead: false,
      moved: 0, vert: vertical(sc), play: true, mode: 'grab', held: false, caught: now - lf < 90 };
  }
  const RUB = 44; // the most the neck gives past either end, in px
  const rubber = (o) => Math.sign(o) * RUB * (1 - 1 / (Math.abs(o) * 0.55 / RUB + 1));
  const maxOf = (sc, vert) => Math.max(0, vert ? sc.scrollHeight - sc.clientHeight : sc.scrollWidth - sc.clientWidth);
  const setPos = (sc, vert, v) => { if (vert) sc.scrollTop = v; else sc.scrollLeft = v; };
  function give(board, vert, v) {
    if (!board) return;
    board.classList.remove('fw-rubber');
    board.style.translate = Math.abs(v) < 0.3 ? '' : vert ? `0px ${v.toFixed(1)}px` : `${v.toFixed(1)}px 0px`;
  }
  function startPan(p, x, y) {
    const sc = p.scroller;
    stopGlide(sc); clearTimeout(p.timer);
    p.mode = 'pan';
    // the finger travelled SLOP before the arbiter knew: the neck catches up to it
    p.pan = { pos: p.vert ? sc.scrollTop : sc.scrollLeft, last: p.vert ? p.y : p.x, trail: [], board: sc.closest('.udf-board') };
    hand(sc);
    panMove(p, x, y);
  }
  function panMove(p, x, y) {
    if (!p.pan) { startPan(p, x, y); return; }
    const sc = p.scroller, P = p.pan, at = p.vert ? y : x, d = at - P.last;
    if (!d) return;
    P.last = at; P.pos -= d;
    const max = maxOf(sc, p.vert), cl = Math.max(0, Math.min(max, P.pos));
    setPos(sc, p.vert, cl);
    const over = P.pos - cl;
    // haptics v2: the nut and the last fret are an edge under a driving hand, once per arrival
    const hit = max > 4 && (cl <= 0 || cl >= max), into = (cl <= 0 && d > 0) || (cl >= max && d < 0);
    if (hit && into && !P.hit) { const F = FE(); F.haptic && F.haptic('boundary'); }
    P.hit = hit;
    give(P.board, p.vert, over ? -rubber(over) : 0);
    const now = performance.now(); P.trail.push([now, d]);
    while (P.trail.length > 2 && now - P.trail[0][0] > 160) P.trail.shift();
    hand(sc);
  }
  function panEnd(p, cancelled) {
    const P = p.pan; if (!P) return;
    p.pan = null;
    const sc = p.scroller;
    swallowClick();
    hand(sc);
    if (P.board && P.board.style.translate) {
      // past the end: spring back, no coasting
      if (!reduced(sc)) {
        P.board.classList.add('fw-rubber');
        setTimeout(() => P.board.classList.remove('fw-rubber'), 420);
      }
      P.board.style.translate = '';
      return;
    }
    if (cancelled) return;
    // velocity over the last ~100 ms of movement; a finger that rested before it lifted leaves no momentum
    const now = performance.now(), tr = P.trail, lastT = tr.length ? tr[tr.length - 1][0] : 0;
    const recent = tr.filter((t) => lastT - t[0] <= 100);
    let v = 0;
    if (recent.length >= 2 && now - lastT < 120) v = recent.reduce((a, t) => a + t[1], 0) / Math.max(16, lastT - recent[0][0] + 12);
    if (Math.abs(v) > 0.05) coast(sc, p.vert, v); else snap(sc, p.vert);
  }
  // after a pan the click (mouse) must not sound a note or isolate a string
  function swallowClick() {
    const k = (e) => { e.stopPropagation(); e.preventDefault(); };
    addEventListener('click', k, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', k, { capture: true }), 350);
  }
  // Settle the same way as a drag on the miniature.
  const glides = new WeakMap();
  function stopGlide(sc) {
    const id = glides.get(sc);
    if (id !== undefined) { cancelAnimationFrame(id); glides.delete(sc); }
  }
  function findFretLanding(sc, vert, targetPos) {
    const max = maxOf(sc, vert), cur = vert ? sc.scrollTop : sc.scrollLeft;
    if (max <= 2) return targetPos;
    const board = sc.closest('.udf-board')?.__udf;
    if (board?.landing) return board.landing(targetPos);
    const clamped = Math.max(0, Math.min(max, targetPos));
    if (clamped <= 16) return 0;
    if (clamped >= max - 12) return max;
    const r = sc.getBoundingClientRect(), edge = vert ? r.top : r.left;
    const shift = clamped - cur;
    let best = null;
    for (const ln of sc.querySelectorAll('svg.udf-neck .udf-l-frets > line:not(.is-octave-sub):not(.udf-warp-seam)')) {
      const b = ln.getBoundingClientRect(), c = (vert ? b.top + b.height / 2 : b.left + b.width / 2) - edge + cur;
      const d = c - clamped;
      if (best === null || Math.abs(d) < Math.abs(best.d)) best = { d, wirePos: c };
    }
    if (!best) return clamped;
    const landing = best.wirePos <= 20 ? 0 : Math.max(0, Math.min(max, best.wirePos - SNAP_PAD));
    return landing;
  }
  function glideTo(sc, vert, to, dur) {
    stopGlide(sc);
    const cur = vert ? sc.scrollTop : sc.scrollLeft;
    if (Math.abs(to - cur) < 0.75) return;
    if (reduced(sc)) { setPos(sc, vert, to); return; }
    const t0 = performance.now(), D = Math.max(220, Math.min(640, dur || 260));
    const step = (t) => {
      if (!sc.isConnected || document.hidden || vertical(sc) !== vert || reduced(sc)) {
        glides.delete(sc);
        return;
      }
      const k = Math.max(0, Math.min(1, (t - t0) / D));
      // Smooth quintic ease-out approximating critically damped inertial landing
      const e = 1 - Math.pow(1 - k, 3.6);
      setPos(sc, vert, cur + (to - cur) * e);
      if (k < 1) glides.set(sc, requestAnimationFrame(step)); else glides.delete(sc);
    };
    glides.set(sc, requestAnimationFrame(step));
  }
  function snap(sc, vert) {
    const cur = vert ? sc.scrollTop : sc.scrollLeft, max = maxOf(sc, vert);
    if (max <= 2 || cur <= 1 || cur >= max - 1) return;
    glideTo(sc, vert, findFretLanding(sc, vert, cur), 240);
  }
  // a slide that reaches the edge of the view: the neck scrolls to follow the hand, faster the closer it gets
  function edgeFollow(p) {
    if (p.edgeRaf) return;
    const tick = () => {
      p.edgeRaf = 0;
      if (press !== p || p.mode !== 'slide' || !p.last) return;
      const sc = p.scroller, r = sc.getBoundingClientRect(), at = p.vert ? p.last.y : p.last.x;
      const lo = p.vert ? r.top : r.left, hi = p.vert ? r.bottom : r.right, Z = 44;
      let v = at < lo + Z ? -(lo + Z - at) / Z : at > hi - Z ? (at - (hi - Z)) / Z : 0;
      if (!v) return;
      v = Math.max(-1, Math.min(1, v)) * 9;
      const before = p.vert ? sc.scrollTop : sc.scrollLeft;
      setPos(sc, p.vert, before + v);
      if ((p.vert ? sc.scrollTop : sc.scrollLeft) === before) return;
      hand(sc);
      slideAt(p, p.last.x, p.last.y);
      p.edgeRaf = requestAnimationFrame(tick);
    };
    p.edgeRaf = requestAnimationFrame(tick);
  }

  const up = (ev) => {
    downs.delete(ev.pointerId);
    const p = press; if (!p || p.id !== ev.pointerId) return;
    if (ev.type === 'pointerup' && !p.done && !p.dead && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) <= SLOP) commit(p);
    if (p.pan) panEnd(p, ev.type === 'pointercancel');
    finish(p, ev.type === 'pointercancel' ? 'cancel' : 'up');
    press = null;
  };
  addEventListener('pointerup', up, { capture: true, passive: true });
  addEventListener('pointercancel', up, { capture: true, passive: true });
  addEventListener('blur', () => {
    if (press?.mode === 'bend') { finish(press, 'cancel'); press = null; downs.clear(); }
  });

  // once a hold has turned into a slide or a bend, the neck must not scroll under the finger
  const blocking = new WeakSet();
  const block = (ev) => { const p = press; if (p && (p.held || p.mode === 'strum' || p.mode === 'slide' || p.mode === 'bend') && p.mode !== 'pan' && ev.cancelable) ev.preventDefault(); };
  function arm() { for (const sc of document.querySelectorAll('.udf-scroller')) if (!blocking.has(sc)) { blocking.add(sc); sc.addEventListener('touchmove', block, { passive: false }); } }
  let armQueued = false;
  new MutationObserver(() => { if (!armQueued) { armQueued = true; setTimeout(() => { armQueued = false; arm(); }, 150); } }).observe(document.documentElement, { childList: true, subtree: true });
  arm();

  // ------------------------------------------------------------------ neck-instrument v1: two fingers move the neck
  const pts = new Map(); let pan = null;
  const mid = (a) => ({ x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 });
  function coast(sc, vert, v) {
    // Keep the nearest clear fret edge without projecting a fling in reduced motion.
    if (reduced(sc)) return snap(sc, vert);
    // Folio Instrument v2: single-motion predictive inertial landing (no two-stage stop-and-snap)
    const cur = vert ? sc.scrollTop : sc.scrollLeft;
    const predicted = cur - v * 300;
    const to = findFretLanding(sc, vert, predicted);
    const dist = Math.abs(to - cur);
    const dur = Math.min(640, Math.max(240, 220 + dist * 0.55));
    glideTo(sc, vert, to, dur);
  }
  document.addEventListener('pointerdown', (ev) => {
    const sc = ev.target && ev.target.closest && ev.target.closest('.udf-scroller');
    if (!sc || !playable(sc)) return;
    stopGlide(sc);
    if (ev.pointerType === 'mouse') return;
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, sc });
    const same = [...pts.values()].filter((q) => q.sc === sc);
    if (same.length === 2) pan = { sc, vert: vertical(sc), at: mid(same), d0: Math.hypot(same[0].x - same[1].x, same[0].y - same[1].y), pinching: false, trail: [] };
  }, { capture: true, passive: true });
  addEventListener('pointermove', (ev) => {
    const q = pts.get(ev.pointerId); if (!q) return;
    q.x = ev.clientX; q.y = ev.clientY;
    if (!pan || q.sc !== pan.sc) return;
    const same = [...pts.values()].filter((r) => r.sc === pan.sc); if (same.length < 2) return;
    const dNow = Math.hypot(same[0].x - same[1].x, same[0].y - same[1].y);
    if (Math.abs(dNow - pan.d0) > 8) pan.pinching = true;
    if (pan.pinching) return;
    const m = mid(same), d = pan.vert ? m.y - pan.at.y : m.x - pan.at.x;
    if (pan.vert) pan.sc.scrollTop -= d; else pan.sc.scrollLeft -= d;
    hand(pan.sc);
    pan.at = m; const now = performance.now(); pan.trail.push([now, d]);
    while (pan.trail.length && now - pan.trail[0][0] > 90) pan.trail.shift();
  }, { capture: true, passive: true });
  const lift = (ev) => {
    const q = pts.get(ev.pointerId); if (!q) return;
    pts.delete(ev.pointerId);
    if (!pan || q.sc !== pan.sc) return;
    const p0 = pan; pan = null;
    if (p0.pinching || ev.type === 'pointercancel' || p0.trail.length < 2) return;
    const span = Math.max(16, p0.trail[p0.trail.length - 1][0] - p0.trail[0][0]);
    const v = p0.trail.reduce((a, t) => a + t[1], 0) / span; // px per ms
    hand(p0.sc);
    if (Math.abs(v) > 0.05) coast(p0.sc, p0.vert, v); else snap(p0.sc, p0.vert);
  };
  addEventListener('pointerup', lift, { capture: true, passive: true });
  addEventListener('pointercancel', lift, { capture: true, passive: true });
  // the first slide on a neck that runs off screen says how to move along it, once
  function panHint(sc) {
    try {
      if (IntervalStore.get('interval.hint.neckpan2')) return;
      if (sc.scrollWidth <= sc.clientWidth + 4 && sc.scrollHeight <= sc.clientHeight + 4) return;
      IntervalStore.set('interval.hint.neckpan2', '1');
    } catch (e) { return; }
    const board = sc.closest('.udf-board'); if (!board) return;
    const tip = document.createElement('div');
    tip.className = 'fw-panhint'; tip.setAttribute('role', 'status');
    tip.textContent = 'Drag to move along the neck. To slide a note, hold it a moment, then slide.';
    board.after(tip);
    setTimeout(() => tip.classList.add('is-out'), 4200); setTimeout(() => tip.remove(), 4800);
  }

  // the neck claims its own touches where it is an instrument: a swipe across it is a strum, not a page scroll
  const style = document.createElement('style');
  style.id = 'fw-gesture';
  style.textContent = `
.iv .udf-board .udf-scroller { touch-action: none; } /* the neck reads its own touches: play, pan, slide, strum, bend (neck-pan v1) */
.iv .udf-board.fw-rubber { transition: translate .38s cubic-bezier(.2, .9, .3, 1); }
@media (prefers-reduced-motion: reduce) { .iv .udf-board.fw-rubber { transition: none; } }
.fw-panhint { margin: 6px auto; max-width: 32em; color: var(--iv-ink-2);
  font: 550 13px/1.35 var(--iv-sans, system-ui, sans-serif); text-align:center;
  pointer-events:none; transition: opacity .35s; }
.fw-panhint.is-out { opacity: 0; }
:is(figure, .udf-inset, .iv-practice, [data-place="practice"]) .udf-board .udf-scroller:not(#x) { touch-action: pan-x pan-y; }
.fw-spring { transition: translate .3s cubic-bezier(.2, .9, .3, 1.15); }
.fw-bend-str { fill:none; stroke-linecap:round; }
.fw-bend-cue { font:700 13px var(--fw-glyph,system-ui);fill:var(--udf-ink);paint-order:stroke;stroke:var(--udf-board);stroke-width:2.6;stroke-linejoin:round; }
@media (prefers-reduced-motion: reduce) { .fw-spring { transition: none; } }`;
  document.head.appendChild(style);

  // the neck's own coasting, not the camera's glide (a glide is never a reason to swallow a note)
  document.addEventListener('scroll', (ev) => {
    const sc = ev.target;
    if (!sc || !sc.classList || !sc.classList.contains('udf-scroller')) return;
    const u = sc.parentElement && sc.parentElement.__udf;
    if (u && u.moving) return;
    if (press && press.scroller === sc && (press.mode === 'tap' || press.mode === 'pan')) { press.mode = 'pan'; clearTimeout(press.timer); }
    lastFling.set(sc, performance.now());
  }, { capture: true, passive: true });

  window.IntervalTouch = { GATE, SLOP, HOLD, HAND_MS, spell, handHeld, stopGlide, get pending() { return null; }, get mode() { return press ? press.mode : null; } };
})();
