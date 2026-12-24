
/* Interval · neck touch: the neck is an instrument
   A finger on the neck sounds its note on contact; nothing waits to see whether it becomes a swipe.
   What the finger does next decides the rest (Feel layer, Phase 3, see the gesture section):
   along at once = move the neck, hold then along = slide, swipe across = strum, hold then push across = bend
   (neck-pan v1). Two fingers, the fret numbers and string names, or the strip under the neck move along it too. Reading figures and practice boards scroll the page and stay quiet.
   A touch that lands on a neck still coasting from a fling only stops it.
   Where the fret you touched has no marker of its own, a visiting marker names the note for a moment. */
(() => {
  const SLOP = 8, GATE = 0, VISIT = 1500;
  const read = (k) => { try { return JSON.parse(IntervalStore.get(k) || '{}') || {}; } catch (e) { return {}; } };
  const context = () => { try { const c = window.interval && window.interval.context; if (c && c.get) return c.get() || {}; } catch (e) {} return read('interval.context.v1'); };
  const prefs = () => { try { const c = window.interval && window.interval.context; if (c && c.prefs) return c.prefs() || {}; } catch (e) {} return read('interval.prefs.v1'); };
  const mod = (a, n) => ((a % n) + n) % n;

  // the pitch under a cell: the board's own tuning if it says, else the app's
  function openStrings(scroller) {
    const u = scroller.parentElement && scroller.parentElement.__udf;
    if (u?.instrument?.midi) return u.instrument.midi;
    const t = u && u.scene && u.scene.inst && u.scene.inst.tuning;
    if (Array.isArray(t) && t.every((m) => typeof m === 'number')) return t;
    if (Array.isArray(t) && t.every((m) => m && typeof m.midi === 'number')) return t.map((m) => m.midi);
    // room v1: the instruments registry (05-iv-instruments.js) is on the page before this script; the nine-tuning table kept
    // here for a page without it is gone. A tuning name it does not know reads as the player's own.
    const R = window.IntervalInstruments;
    return (typeof t === 'string' && t && R.table(t)) || R.current().midi;
  }

  // ------------------------------------------------------------------ spelling, from the key
  // chromatic notes take the letter of the major-scale degree they sit on (♭2 ♭3 ♯4 ♭6 ♭7), so a
  // visiting note in C is E♭, never D♯, and in F the fourth's sharp is B natural
  const LET = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11], OFF = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], DEG = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
  const ACC = { 0: '', 1: '♯', 2: '𝄪', 11: '♭', 10: '𝄫' };
  function tonic(t = context().tonic || {}) {
    let L = typeof t.letter === 'number' ? t.letter : Math.max(0, LET.indexOf(String(t.letter || 'C').toUpperCase()));
    L = mod(L, 7);
    return { L, pc: mod(NAT[L] + (+t.acc || 0), 12) };
  }
  function spell(midi,key) {
    const k = tonic(key), pc = mod(midi, 12), i = mod(pc - k.pc, 12), L = mod(k.L + OFF[i], 7);
    const a = ACC[mod(pc - NAT[L], 12)];
    return { name: LET[L] + (a === undefined ? '' : a), degree: DEG[i] };
  }

  // ------------------------------------------------------------------ the visiting marker
  const NS = 'http://www.w3.org/2000/svg';
  let visitId = 0;
  function labelled(g) { const t = g && g.querySelector('.udf-n-label'); return !!(t && t.textContent.trim()); }
  function hiddenByGame(host) {
    // a find-it or guess-first exercise must not be answered by the board
    if (host.closest('[data-question], .iv-place-practice, .iv-practice, [data-place="practice"]')) return true;
    const page = host.closest('.iv-page, .udf, .iv-tool') || document;
    return !!page.querySelector('[data-k$="guess"][aria-pressed="true"], .udf-predict');
  }
  function visit(scroller, s, f, midi, o) {
    if (hiddenByGame(scroller)) return;
    const svg = scroller.querySelector('svg.udf-neck'); if (!svg) return;
    if (!(o && o.keep)) for (const old of svg.querySelectorAll('.fw-visit')) old.remove();
    const atCell = () => svg.querySelector(`g.udf-n:not(.m-was)[data-s="${s}"][data-f="${f}"]`);
    const own = atCell();
    // A printed stop is already a playable mark, even when the box
    // leaves its name off. A visiting stone would cover its ink.
    const printed=own?.querySelector('.udf-n-shape[data-sheet-ink]') || own?.matches('.is-small');
    if (own && (labelled(own) || printed) && getComputedStyle(own).opacity !== '0') {
      if(printed && !labelled(own)){
        const sr=scroller.parentElement.querySelector('.udf-sr');
        if(sr){
          const note=spell(midi,scroller.parentElement.__udf?.scene?.labelTonic);
          sr.textContent='';
          requestAnimationFrame(()=>{
            if(own.isConnected && !hiddenByGame(scroller))sr.textContent=`${note.name}, ${f?'fret '+f:'open'}`;
          });
        }
      }
      // The flat board has no lamp pass. Only flash the touched cell when
      // the audition actually fired. Keep this separate from score playback.
      if (!scroller.closest('.ivl-lit')) {
        const hit = window.IntervalFeel?.bus?.recent().at(-1);
        if (hit?.source === 'touch' && hit.string === s && hit.fret === f &&
            hit.midi === midi && performance.now() - hit.firedAt < 100) {
          setTimeout(() => {
            const mark = atCell();
            if (!mark || mark !== own || hiddenByGame(scroller)) return;
            mark.dataset.fwHit = hit.id;
            setTimeout(() => { if (+mark.dataset.fwHit === hit.id) delete mark.dataset.fwHit; }, 560);
          }, Math.max(0, hit.heardAt - performance.now()));
        }
      }
      return own;
    }
    const cell = scroller.querySelector(`.udf-cell[data-s="${s}"][data-f="${f}"]`); if (!cell) return;
    const board = scroller.parentElement.__udf;
    const p = prefs(), sp = spell(midi,board?.scene?.labelTonic);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'fw-visit');
    g.setAttribute('aria-hidden', 'true');
    Object.assign(g.dataset, { s, f, lit: '0', id:'visit:' + ++visitId });
    const inner = document.createElementNS(NS, 'g'); inner.setAttribute('class', 'fw-visit-in');
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'fw-visit-disc');
    const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'fw-visit-t'); t.setAttribute('text-anchor', 'middle');
    // Keep the temporary face on its stop across zoom, rotation and hand changes.
    g.__place = () => {
      const current = atCell();
      if (!svg.contains(cell) || hiddenByGame(scroller) || openStrings(scroller)[s] + f !== midi ||
          (current !== own && labelled(current))) return g.remove();
      const width=cell.width.baseVal.value, height=cell.height.baseVal.value;
      const x=cell.x.baseVal.value, y=cell.y.baseVal.value, span=Math.min(width,height);
      const r = Math.min(board?.geometry?.r || span*.36, span*.48);
      const label = spell(midi,board?.scene?.labelTonic);
      const text = (board?.scene?.labelMode ?? p.labels) === 'degrees' ? label.degree : label.name;
      if(t.textContent!==text)t.textContent=text;
      const size = Math.max(8, Math.min(17, r*(text.length>1?.87:1.02)));
      g.setAttribute('transform', `translate(${x + width/2} ${y + height/2})`);
      c.setAttribute('r',r.toFixed(1));
      t.setAttribute('y',(size*.36).toFixed(2));
      t.style.fontSize = size.toFixed(1)+'px';
    };
    inner.append(c, t); g.append(inner);
    const layer = svg.querySelector('g.udf-l-cells');
    layer ? svg.insertBefore(g, layer) : svg.appendChild(g);
    g.__place();
    if (!g.parentNode) return;
    // Slide events arrive just after visit(). All four inputs use actual
    // audition timing. A silent visit is still a solid, readable piece.
    queueMicrotask(() => {
      const hit = window.IntervalFeel?.bus?.recent().at(-1);
      const played = o?.hit || (hit?.midi === midi && performance.now() - hit.firedAt < 100 &&
        ((hit.source === 'touch' && hit.string === s && hit.fret === f) || hit.source === 'slide' || hit.source === 'strum'));
      const delay = played ? Math.max(0, o?.delay ?? (hit ? hit.heardAt - performance.now() : 0)) : 0;
      const duration = played ? (hit?.dur || 1.2)*1000 : VISIT;
      if (played && p.sound !== false) setTimeout(() => {
        if (!g.isConnected || hiddenByGame(scroller)) return;
        g.dataset.lit = '1';
        g.dispatchEvent(new Event('fw-moved', { bubbles: true }));
      }, delay);
      setTimeout(() => g.classList.add('is-leaving'), delay + duration);
      setTimeout(() => g.remove(), delay + duration + 420);
    });
    const sr = scroller.parentElement && scroller.parentElement.querySelector('.udf-sr');
    if (sr && !(own && labelled(own))) { sr.textContent = ''; requestAnimationFrame(() => { if (!g.isConnected || hiddenByGame(scroller)) return; sr.textContent = `${sp.name}, ${f ? 'fret ' + f : 'open'}`; }); }
    return g;
  }

  window.__fwTouch = { openStrings, spell, visit, hiddenByGame, SLOP, GATE };
  // ------------------------------------------------------------------ the gesture: superseded by gesture.js (Feel layer, Phase 3)
  /* the 40 ms gate, kept for reference until Phase 3 is proven on device
  let press = null;
  const lastFling = new WeakMap();
  function instrument(scroller) { return !!scroller.closest('.iv-jam.is-playing'); }
  function commit(p) {
    if (p.done || p.dead) return;
    p.done = true;
    clearTimeout(p.timer);
    const A = window.IntervalAudio, F = window.IntervalFeel;
    const quiet = p.scroller.closest('.iv-practice, [data-place="practice"]');
    if (p.midi !== null && A && F && !quiet) {
      F.clearPress(); if (F.lastTouch) F.lastTouch({ s: p.s, f: p.f, midi: p.midi, t: p.t }); A.audition(p.midi); F.press([p.midi]);
    }
    if (F && F.haptic) F.haptic('snap');
    if (p.midi !== null && !hiddenByGame(p.scroller)) visit(p.scroller, p.s, p.f, p.midi);
  }
  function kill(p) { if (!p.done) { p.dead = true; clearTimeout(p.timer); } }

  document.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0 || !ev.isPrimary) { if (press) kill(press); return; }
    const scroller = ev.target && ev.target.closest && ev.target.closest('.udf-scroller');
    if (!scroller) return;
    const cell = ev.target.closest('[data-s][data-f]');
    if (!cell) return;
    const s = +cell.dataset.s, f = +cell.dataset.f;
    if (isNaN(s) || isNaN(f)) return;
    const T = openStrings(scroller), midi = T[s] !== undefined ? T[s] + f : null;
    const now = performance.now();
    const udf = scroller.parentElement && scroller.parentElement.__udf;
    const p = press = { scroller, s, f, midi, x: ev.clientX, y: ev.clientY, t: now, id: ev.pointerId, done: false, dead: false, moved: 0 };
    if (ev.pointerType === 'mouse' || instrument(scroller)) { commit(p); return; }
    // a touch on a neck that is still coasting from your fling catches it; it is not a note
    const lf = lastFling.get(scroller) || -1e9;
    if (now - lf < 90 && !(udf && udf.moving)) { p.dead = true; ev.ivCatch = true; return; }
    const tick = () => {
      if (p.done || p.dead) return;
      const held = performance.now() - p.t;
      if ((p.moved <= STILL && held >= GATE) || held >= MAXWAIT) commit(p);
      else p.timer = setTimeout(tick, 12);
    };
    p.timer = setTimeout(tick, GATE);
  }, { capture: true, passive: true });

  addEventListener('pointermove', (ev) => {
    const p = press; if (!p || p.id !== ev.pointerId || p.done || p.dead) return;
    p.moved = Math.max(p.moved, Math.hypot(ev.clientX - p.x, ev.clientY - p.y));
    if (p.moved > SLOP) kill(p);
  }, { capture: true, passive: true });
  addEventListener('pointerup', (ev) => {
    const p = press; if (!p || p.id !== ev.pointerId) return;
    if (!p.done && !p.dead && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) <= SLOP) commit(p);
    press = null;
  }, { capture: true, passive: true });
  addEventListener('pointercancel', (ev) => { const p = press; if (p && p.id === ev.pointerId) { kill(p); press = null; } }, { capture: true, passive: true });
  // the neck's own coasting, not the camera's glide (a glide is never a reason to swallow a note)
  document.addEventListener('scroll', (ev) => {
    const sc = ev.target;
    if (!sc || !sc.classList || !sc.classList.contains('udf-scroller')) return;
    const u = sc.parentElement && sc.parentElement.__udf;
    if (u && u.moving) return;
    if (press && press.scroller === sc && !press.done) kill(press);
    lastFling.set(sc, performance.now());
  }, { capture: true, passive: true });

  window.IntervalTouch = { GATE, SLOP, spell, get pending() { return press && !press.done && !press.dead ? { s: press.s, f: press.f } : null; } };
  */
})();

