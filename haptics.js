/* Interval · Haptics v2 (29 Nov 2026). Source of record: dev/src/haptics/haptics.js, applied by 99zz_haptics.
   One grammar, honest on every platform. Every module calls IntervalFeel.haptic(kind, v); nothing else touches a motor.

   The grammar: five kinds, one meaning each (the WICG Web Haptics effect each maps to, in brackets)
     detent    crossing a notch: a fret in a slide, a slider step, a tempo notch, a stepper      [tick]
     snap      a choice lands: a chip, a segment, an answer, a block set into its slot             [align]
     boundary  a limit: the end of a range, the nut or the last fret under a driving hand, the top
               of a bend                                                                            [edge]
     strike    a hit with a strength (v 0..1): a drum pad, the rhythm pad, writing a drum hit        [align · v]
     lift      a long press picks something up                                                      [hint]

   The rules
     1. Haptics answer the finger. A request with no hand on the glass (a timer running out, a loop repeating, the
        band, a result arriving later) is dropped: a phone on a music stand never buzzes.
     2. Notes are sound's job. A press on the neck sounds and lights; it does not buzz. Slides (a detent per fret)
        and bends (the edge at a whole step) are textures of a gesture, so they keep theirs.
     3. The finger first. A haptic fires at contact or at the state change it confirms. It never waits for the audio
        clock: people tolerate touch-before-sound far better than sound-before-touch.
     4. One pulse per moment. Requests made while handling one event, or within 30 ms, coalesce to the strongest
        (boundary > snap > strike, lift > detent); a tap on what is already chosen changes nothing and stays silent.
     5. Trains thin out. Detents closer than 40 ms are dropped and close ones get shorter, so a fast drag reads as a
        texture, never a buzz. Long sliders tick on even divisions, not on every value.

   Backends, best first
     native    a wrapper app's bridge: window.IntervalNativeHaptics.play(effect, intensity, kind)
     standard  navigator.playHaptics(effect, intensity) (WICG Web Haptics), once a browser ships it and this frame
               is allowed to use it ("haptics" permissions policy)
     vibrate   Android Chrome and WebView: pulse lengths tuned for linear resonant actuators
     tap       iPhone and iPad: since iOS 26.5 the only haptic a web page can play is the system tick of a switch
               control toggled by the user's own tap (a click from script stays silent). Taps on haptic controls land
               on an invisible label wired to a hidden switch; the switch is enabled only while a tap asks for a
               haptic, so a tap that changes nothing is silent. One tick per tap: drags, strikes and patterns
               cannot be felt there.
     none
   Settings: Haptics On / Light (taps only: no detent trains, no strikes) / Off (html[data-haptics]); on Android, Strength
   Soft / Normal / Firm (v2.1).
   Diagnostics: "Feel diagnostics" › Haptics shows the backend, lets you feel each kind, and logs every request. */
(() => {
  'use strict';
  if (window.IntervalHaptics) return;
  const root = document.documentElement;
  const now = () => performance.now();
  const clamp01 = (v) => Math.max(0, Math.min(1, Number.isFinite(+v) ? +v : 0.7));

  // ------------------------------------------------------------------ the grammar
  const KINDS = {
    detent: { effect: 'tick', pri: 1, train: true },
    strike: { effect: 'align', pri: 2, train: true },
    lift: { effect: 'hint', pri: 2 },
    snap: { effect: 'align', pri: 3 },
    boundary: { effect: 'edge', pri: 4 },
  };
  const ALIAS = { tick: 'detent', select: 'snap', align: 'snap', edge: 'boundary', hint: 'lift' };
  // Android: one-shot lengths at the motor's default amplitude. A browser cannot overdrive the motor the way the
  // system's own clicks do, so a pulse needs more time to reach strength than Android's primitives (tick ~5 ms,
  // click ~12 ms): v2.1 (Chris, on a Samsung: "faint") lengthens them and adds a strength setting.
  // `close` = another pulse in the last 90 ms, so a train stays a texture.
  const PULSE = {
    detent: (v, close) => (close ? 7 : 10) + (v >= 1 ? 4 : 0),
    strike: (v) => Math.round(10 + 16 * clamp01(v)),
    lift: () => [10, 40, 14],
    snap: () => 18,
    boundary: () => 28,
  };
  const STRENGTH = { soft: 0.7, normal: 1, firm: 1.6 };
  let strength = (() => { try { const s = localStorage.getItem('interval.haptics.strength'); return STRENGTH[s] ? s : 'normal'; } catch (e) { return 'normal'; } })();
  const scale = (p) => { const k = STRENGTH[strength] || 1; return Array.isArray(p) ? p.map((x, i) => (i % 2 ? x : Math.max(4, Math.round(x * k)))) : Math.max(4, Math.round(p * k)); };
  const INTENSITY = { detent: (v) => (v >= 1 ? 0.8 : 0.5), strike: (v) => clamp01(v), lift: () => 0.5, snap: () => 0.8, boundary: () => 1 };
  const GAP = 30, DETENT_GAP = 40, CLOSE = 90, HAND_MS = 450;

  // ------------------------------------------------------------------ the backend
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const hasSwitch = (() => { try { const i = document.createElement('input'); i.type = 'checkbox'; return 'switch' in i || isIOS; } catch (e) { return isIOS; } })();
  const policy = () => {
    try { const pp = document.permissionsPolicy || document.featurePolicy; if (pp && pp.allowsFeature) return pp.allowsFeature('haptics'); } catch (e) {}
    try { return window.top === window; } catch (e) { return false; }
  };
  const forced = (() => { try { return new URLSearchParams(location.search).get('haptics') || localStorage.getItem('interval.haptics.backend'); } catch (e) { return null; } })();
  let backend = null;
  function pick() {
    if (forced && /^(native|standard|vibrate|tap|none)$/.test(forced)) return forced;
    if (window.IntervalNativeHaptics && typeof window.IntervalNativeHaptics.play === 'function') return 'native';
    if (typeof navigator.playHaptics === 'function' && policy()) return 'standard';
    if (typeof navigator.vibrate === 'function' && !isIOS) return 'vibrate';
    if (hasSwitch && navigator.maxTouchPoints > 0) return 'tap';
    return 'none';
  }
  const current = () => {
    if (!backend || (backend !== 'native' && !forced && window.IntervalNativeHaptics)) backend = pick();
    return backend;
  };

  // ------------------------------------------------------------------ the hand (rule 1)
  const fingers = new Set();
  let lastPointer = -1e9, lastKey = -1e9;
  const handOn = () => fingers.size > 0 || now() - lastPointer < HAND_MS;
  const keyLed = () => lastKey > lastPointer;
  addEventListener('keydown', () => { lastKey = now(); }, { capture: true, passive: true });
  for (const type of ['pointermove', 'pointerup', 'pointercancel']) {
    addEventListener(type, (ev) => {
      lastPointer = now();
      if (type !== 'pointermove') fingers.delete(ev.pointerId);
    }, { capture: true, passive: true });
  }
  addEventListener('blur', () => fingers.clear());

  // ------------------------------------------------------------------ the log (Feel diagnostics)
  const log = [];
  const note = (kind, v, outcome, detail) => {
    log.push({ t: now(), kind, v: v == null ? null : +(+v).toFixed(2), outcome, detail: detail || '' });
    if (log.length > 40) log.splice(0, log.length - 40);
    for (const f of watchers) { try { f(); } catch (e) {} }
    return outcome === 'played' || outcome === 'tap';
  };
  const watchers = new Set();

  // ------------------------------------------------------------------ play
  let lastPulse = -1e9, lastPri = 0, lastDetent = -1e9;
  // a moment is one task: every request made while handling one event (a click and the redraw it causes, however
  // slow) shares it, so a choice confirmed by both the delegate and its own handler pulses once
  let moment = 0, momentOpen = false, lastMoment = -1;
  const curMoment = () => { if (!momentOpen) { momentOpen = true; moment++; setTimeout(() => { momentOpen = false; }, 0); } return moment; };
  let clicking = false; // inside a click dispatch (a tap or a click), where Light still allows detents and strikes
  let owed = null; // tap backend: the label the user's own tap landed on, during that tap's click dispatch
  function play(kind, v) {
    kind = ALIAS[kind] || kind;
    const K = KINDS[kind];
    if (!K) return false;
    const lvl = root.dataset.haptics || 'on';
    if (lvl === 'off') return note(kind, v, 'off');
    if (lvl === 'light' && K.train && !clicking) return note(kind, v, 'light');
    if (document.hidden) return note(kind, v, 'hidden');
    try { if (window.IntervalFeel && window.IntervalFeel.micListening) return note(kind, v, 'mic'); } catch (e) {}
    if (!handOn() || (keyLed() && !fingers.size)) return note(kind, v, 'no hand');
    const be = current();
    if (be === 'none') return note(kind, v, 'unsupported');
    if (be === 'tap') {
      if (!owed) return note(kind, v, 'no tap', 'iOS plays a tick only for a tap on a haptic control');
      if (owed.on) return note(kind, v, 'coalesced', 'one tick per tap');
      owed.on = kind; owed.sw.disabled = false;
      return note(kind, v, 'tap', 'system tick');
    }
    const t = now(), m = curMoment();
    if ((m === lastMoment || t - lastPulse < GAP) && K.pri <= lastPri) return note(kind, v, 'coalesced');
    if (kind === 'detent' && t - lastDetent < DETENT_GAP) return note(kind, v, 'too close');
    const close = t - lastPulse < CLOSE;
    let detail = '';
    try {
      if (be === 'vibrate') { const p = scale(PULSE[kind](v, close)); navigator.vibrate(p); detail = Array.isArray(p) ? p.join('/') + ' ms' : p + ' ms'; }
      else if (be === 'standard') { const i = Math.min(1, INTENSITY[kind](v) * (close && K.train ? 0.7 : 1) * Math.min(1.25, STRENGTH[strength])); navigator.playHaptics(K.effect, i); detail = `${K.effect} ${i.toFixed(2)}`; }
      else if (be === 'native') { const i = INTENSITY[kind](v); window.IntervalNativeHaptics.play(K.effect, i, kind); detail = `${K.effect} ${i.toFixed(2)}`; }
    } catch (e) { return note(kind, v, 'error', String(e && e.message || e).slice(0, 60)); }
    lastPulse = t; lastPri = K.pri; lastMoment = m;
    if (kind === 'detent') lastDetent = t;
    return note(kind, v, 'played', detail);
  }

  // ------------------------------------------------------------------ iPhone: the user's own tap toggles a switch
  // A real tap on a <label> forwards a trusted click to its switch, which plays the system tick (iOS 17.4+; since
  // 26.5 only for trusted clicks). The label covers its control (inset 0, last child, transparent); its switch stays
  // disabled unless something asks for a haptic during that tap's click, so silent taps stay silent.
  const TAP = [
    // choices (snap)
    '.udf-tonic', '.iv-tonic', '.udf-scale', '.udf-chip', '.iv-choice', '.iv-chordchip', '.iv-ig-chip', '.iv-seg [role="radio"]',
    '.iv-seg button', '.iv-chip', '.ivdr-opt', '.iv-jam-bar button', '.iv-ln-choice', '.iv-at-tab', '.ivdr-kit', '.ivdr-sbtn',
    '[data-k="ivdr-inspect"]', '[data-k="px-clean"]', '[data-k="px-omc-save"]', '.fx-hap', '.px-chip', '[data-haptic]',
    // notches (detent)
    '.iv-stepper .iv-btn', '[title="Faster"]', '[title="Slower"]', '[data-k$="-prev"]', '[data-k$="-next"]',
  ].join(',');
  const XHTML = 'http://www.w3.org/1999/xhtml';
  function eligible(el) {
    if (!el || el.nodeType !== 1 || el.namespaceURI !== XHTML) return false;
    if (el.tagName === 'A' || el.tagName === 'SUMMARY' || el.tagName === 'LABEL') return false;
    if (el.tagName !== 'BUTTON' && !/^(radio|tab|checkbox|switch|button)$/.test(el.getAttribute('role') || '')) return false;
    return !el.closest('svg, .udf-scroller');
  }
  function ensure(el) {
    if (!eligible(el)) return;
    const have = el.__ivhLab;
    if (have && have.parentNode === el) { if (el.lastElementChild !== have) el.append(have); return; }
    const lab = document.createElement('label');
    lab.className = 'ivh-tap';
    lab.setAttribute('aria-hidden', 'true');
    const sw = document.createElement('input');
    sw.type = 'checkbox';
    sw.setAttribute('switch', '');
    sw.tabIndex = -1;
    sw.disabled = true;
    sw.setAttribute('aria-hidden', 'true');
    sw.__ivhSwitch = true;
    lab.__ivhLabel = true;
    lab.__ivhInput = sw;
    lab.append(sw);
    el.append(lab);
    el.__ivhLab = lab;
    try { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; } catch (e) {}
  }
  let tapOn = false, pen = null;
  function startTap() {
    if (tapOn) return;
    tapOn = true;
    const css = document.createElement('style');
    css.id = 'ivh-css';
    css.textContent = `
.ivh-tap{position:absolute!important;inset:0!important;display:block!important;margin:0!important;padding:0!important;border:0!important;
  background:transparent!important;border-radius:inherit;pointer-events:auto!important;-webkit-tap-highlight-color:transparent;
  -webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:inherit;opacity:1;min-width:0;min-height:0;box-shadow:none!important;
  touch-action:manipulation}
.ivh-tap>input{position:absolute!important;left:0;top:0;width:1px!important;height:1px!important;margin:0!important;opacity:0!important;
  pointer-events:none!important}`;
    document.head.append(css);
    // the pen: when a tap's own handler redraws the control it landed on, its label leaves the page before the label
    // can pass the tap to its switch. The last listener of the tap (window, bubbling) parks that label here, after every
    // other listener has seen the event where it landed, so the label is in the page when it passes the tap on.
    addEventListener('click', (ev) => { if (owed && ev.target === owed.lab && !owed.lab.isConnected) pen.append(owed.lab); });
    pen = document.createElement('div');
    pen.className = 'ivh-pen';
    pen.setAttribute('aria-hidden', 'true');
    pen.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:visible;opacity:0;pointer-events:none;z-index:-1';
    document.body.append(pen);
    const queue = new Set();
    let queued = false;
    const flush = () => { queued = false; for (const el of queue) ensure(el); queue.clear(); };
    const scan = (n) => {
      if (n.nodeType !== 1 || n.namespaceURI !== XHTML || n.__ivhLabel || n === pen) return;
      if (n.matches(TAP)) queue.add(n);
      if (n.firstElementChild) for (const el of n.querySelectorAll(TAP)) queue.add(el);
    };
    new MutationObserver((recs) => {
      for (const r of recs) {
        for (const n of r.addedNodes) scan(n);
        // a control that redrew its own children lost its label: put it back
        if (r.removedNodes.length && r.target.__ivhLab && r.target.__ivhLab.parentNode !== r.target) queue.add(r.target);
      }
      if (queue.size && !queued) { queued = true; queueMicrotask(flush); }
    }).observe(root, { childList: true, subtree: true });
    if (document.body) scan(document.body);
    flush();
  }
  const settle = () => {
    const o = owed;
    owed = null;
    if (!o) return;
    o.sw.disabled = true;
    if (document.activeElement === o.sw) { try { o.sw.blur(); } catch (e) {} }
    if (pen && o.lab.parentNode === pen) o.lab.remove();
  };

  // ------------------------------------------------------------------ where each haptic belongs (moved from the doctrine layer)
  // Choices confirm when they land (the click), so a press that turns into a scroll never ticks.
  const SNAP = [
    '.udf-tonic', '.iv-tonic', '.udf-scale', '.udf-chip', '.iv-choice', '.iv-chordchip', '.iv-ig-chip',
    '.iv-seg [role="radio"]', '.iv-seg button', '.iv-chip', '.ivdr-opt', '.iv-coc-cell', '.iv-jam-bar button', '.px-chip',
  ].join(',');
  const DETENT = '.iv-stepper .iv-btn, [title="Faster"], [title="Slower"], [data-k$="-prev"], [data-k$="-next"]';
  const chosen = (el) => !!el && /^(radio|tab|option)$/.test(el.getAttribute('role') || '') && (el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true');
  let down = null; // what was under the finger at the press, and whether it was already chosen then
  const rangeAt = new WeakMap();
  function rangeBand(r) {
    const min = r.min === '' ? 0 : +r.min, max = r.max === '' ? 100 : +r.max;
    const step = r.step === 'any' || !(+r.step > 0) ? (max - min) / 100 : +r.step;
    const n = Math.max(1, Math.round((max - min) / step)), every = n > 24 ? Math.ceil(n / 12) : 1;
    const v = +r.value, idx = Math.round((v - min) / step);
    return { band: Math.floor(idx / every), major: idx % (every * 4) === 0, edge: v <= min || v >= max };
  }

  // the hidden switches' own events are nobody else's business (registered first: this runs before any other listener)
  for (const type of ['click', 'input', 'change']) {
    addEventListener(type, (ev) => { if (ev.target && ev.target.__ivhSwitch) ev.stopImmediatePropagation(); }, true);
  }
  addEventListener('pointerdown', (ev) => {
    lastPointer = now();
    fingers.add(ev.pointerId);
    const t = ev.target && ev.target.closest ? ev.target : null;
    down = null;
    if (!t || ev.button > 0) return;
    if (t.type === 'range') rangeAt.set(t, rangeBand(t).band);
    const pad = t.closest('.ivdr-pad:not(.is-add)');
    if (pad) { play('strike', ev.pressure && ev.pressure !== 0.5 ? ev.pressure : 0.75); return; }
    const el = t.closest(SNAP);
    if (el) down = { el, k: el.getAttribute('data-k'), was: chosen(el) };
  }, { capture: true, passive: true });
  addEventListener('click', (ev) => {
    const t = ev.target && ev.target.closest ? ev.target : null;
    if (!t) return;
    clicking = true;
    setTimeout(() => { clicking = false; }, 0);
    if (t.__ivhLabel && ev.isTrusted) {
      const host = t.parentElement, r = host && host.getBoundingClientRect();
      // a label that lost its control's box (the control was restyled) must never steal a neighbour's tap
      if (r && ev.clientX + ev.clientY > 0 && (ev.clientX < r.left - 2 || ev.clientX > r.right + 2 || ev.clientY < r.top - 2 || ev.clientY > r.bottom + 2)) {
        ev.preventDefault(); ev.stopImmediatePropagation();
        t.style.pointerEvents = 'none';
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        t.style.pointerEvents = '';
        if (host) host.style.position = 'relative';
        if (under && under.click) under.click();
        return;
      }
      owed = { lab: t, sw: t.__ivhInput, on: null };
      setTimeout(settle, 0);
    }
    if (t.closest('[disabled], [aria-disabled="true"]')) return;
    if (t.closest(DETENT)) { play('detent', 0.6); return; }
    const el = t.closest(SNAP);
    if (!el) return;
    const d = down && (down.el === el || (down.k && down.k === el.getAttribute('data-k'))) ? down : null;
    if (d ? d.was : chosen(el)) return; // a tap on what is already chosen changes nothing
    play('snap');
  }, true);
  // ranges: a detent per step (or per even division on long ones), the edge at either end
  addEventListener('input', (ev) => {
    const r = ev.target;
    if (!r || r.type !== 'range') return;
    const b = rangeBand(r), prev = rangeAt.get(r);
    rangeAt.set(r, b.band);
    if (prev === undefined || prev === b.band) return;
    play(b.edge ? 'boundary' : 'detent', b.major ? 1 : 0.5);
  }, { capture: true, passive: true });

  const api = {
    version: 2,
    play,
    kinds: Object.keys(KINDS),
    effects: Object.fromEntries(Object.entries(KINDS).map(([k, x]) => [k, x.effect])),
    backend: current,
    level: () => root.dataset.haptics || 'on',
    strength: () => strength,
    // a new strength is felt at once: the next request is not merged into the tap that chose it
    setStrength(s) { if (!STRENGTH[s]) return; strength = s; try { localStorage.setItem('interval.haptics.strength', s); } catch (e) {} lastMoment = -1; lastPri = 0; lastPulse = -1e9; },
    log: () => log.slice(),
    watch(fn) { watchers.add(fn); return () => watchers.delete(fn); },
    describe() {
      const be = current();
      return {
        native: 'App bridge: the full grammar, as the platform plays it.',
        standard: 'Web Haptics (the browser’s own effects): the full grammar.',
        vibrate: 'Vibration motor: the full grammar as short pulses (Settings › Haptics sets the strength). Android silences a web page’s vibration while the phone is on Mute: switch to Vibrate or Sound to feel it.',
        tap: 'iPhone: one system tick per tap on a choice or a stepper. Since iOS 26.5 a web page can play nothing else, so slides, sliders, drum pads and edges are silent here.',
        none: 'This device gives a web page no haptics.',
      }[be];
    },
  };
  window.IntervalHaptics = api;
  if (current() === 'tap') {
    if (document.body) startTap();
    else document.addEventListener('DOMContentLoaded', startTap, { once: true });
  }
})();
