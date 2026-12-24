/* Interval · rhythm engine v1 (5 Dec 2026): the switch, the pulse and the chip. Canon: dev/design/RHYTHM.md.
   Plan: "Interval Rhythm Engine — Research and Development Plan" (Owner, 5 Dec 2026): one clock, one score, many lenses.
   Always on since integrate-1 (6 Dec 2026; Owner: "without having the settings option to select them"): a pulse chip
   sits in the bar beside the key chip, the click speaks in a recorded voice, and the chip opens the metronome (pulse.js,
   loaded on first use with the score, groove.js).
   The pulse is app-wide context like the key: interval.pulse.v1 holds the player's own tempo, metre and click. A
   song or preset that is playing keeps its own tempo; the chip shows it and changes it while it plays, and the
   player's own tempo is back when it stops. */
(() => {
  const on = true;
  try { IntervalStore.remove('interval.rhythm'); } catch (e) {} // the old switch's record
  const KEY = 'interval.pulse.v1';
  const DEF = { meter: '4/4', groups: null, accents: null, sub: 1, voice: 'W', vol: 0.7, thin: { kind: 'none' }, trainer: null, haptic: false, view: 'rail' };
  let pulse = { ...DEF, ...IntervalStore.getJSON(KEY) };
  const subs = new Set();
  const emit = () => { for (const f of subs) { try { f(pulse); } catch (e) {} } };
  const loads = {};
  const script = (src, name) => loads[name] || (loads[name] = new Promise((ok, no) => {
    if (window[name]) return ok(window[name]);
    const s = document.createElement('script'); s.src = src;
    s.onload = () => (window[name] ? ok(window[name]) : no(new Error(name + ' missing')));
    s.onerror = (e) => { delete loads[name]; no(e); };
    document.head.appendChild(s);
  }));
  /** A band loop or song that is playing (not the metronome): its tempo is the one the chip shows and changes. */
  const songPlaying = () => { try { const B = window.IntervalBand, t = B && B.transport; return B && B.playing && t && t.song && !(t.opts && t.opts.plan) ? t.song : null; } catch (e) { return null; } };
  window.IntervalRhythm = {
    on,
    get pulse() { return pulse; },
    // Bind before the first route runs. The context owns the default and older
    // context-only saves. A saved metronome tempo takes precedence at startup.
    bindContext(ctx) {
      const bpm = Number.isFinite(pulse.bpm) ? Math.round(pulse.bpm) : null;
      if (bpm >= 30 && bpm <= 300) {
        pulse.bpm = bpm;
        if (ctx.get().tempo !== bpm) ctx.set({ tempo: bpm }, { silent: true });
      } else {
        pulse.bpm = ctx.get().tempo;
      }
      let lastTempo = ctx.get().tempo;
      ctx.subscribe(() => {
        const tp = Math.round(ctx.get().tempo);
        if (tp === lastTempo) return;
        lastTempo = tp;
        // The metronome reaches 300. Neither a clamp in the shared context
        // nor a lower Jam limit should erase a metronome-only setting.
        if (pulse.bpm > 260 && (tp === 260 || /^#\/jam(?:$|[/?])/.test(location.hash))) return;
        if (tp >= 30 && tp <= 260 && tp !== pulse.bpm && !songPlaying()) {
          pulse = { ...pulse, bpm: tp };
          IntervalStore.setJSON(KEY, pulse);
          emit();
        }
      });
      emit();
    },
    setPulse(patch) {
      pulse = { ...pulse, ...patch };
      IntervalStore.setJSON(KEY, pulse);
      if (patch && typeof patch.bpm === 'number' && !songPlaying()) {
        try {
          const ctx = window.interval && window.interval.context;
          if (ctx && ctx.get && ctx.set && Math.round(ctx.get().tempo || 0) !== Math.round(patch.bpm)) {
            ctx.set({ tempo: Math.round(patch.bpm) }, { silent: true });
          }
        } catch (e) {}
      }
      emit();
    },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    clickVoice: () => pulse.voice || 'W',
    songPlaying,
    /** The tempo in force: a playing song's own, otherwise the player's. */
    /** The place on screen that owns the tempo (Jam registers itself), if any: the chip shows and changes its tempo. */
    owner: null,
    tempo: () => {
      const o = window.IntervalRhythm.owner; let a = null; try { a = o && o.active() ? o.tempo() : null; } catch (e) {}
      if (a) return { bpm: Math.round(a.bpm), meter: a.meter || '4/4', song: true, owner: o.name };
      const s = songPlaying(); return s ? { bpm: Math.round(s.tempo), meter: s.meter || '4/4', song: true } : { bpm: pulse.bpm, meter: pulse.meter, song: false };
    },
    score: () => script('groove.js?v=@@HASH:groove.js@@', 'IntervalGroove'),
    // the score first, then the metronome that reads it: fetched together, the smaller file could run before the score existed
    load: () => script('groove.js?v=@@HASH:groove.js@@', 'IntervalGroove').then(() => script('pulse.js?v=@@HASH:pulse.js@@', 'IntervalPulse')),
    open: (o) => window.IntervalRhythm.load().then((P) => P.open(o)).catch((e) => console.warn('Interval: the metronome did not load', e)),
  };
  document.documentElement.dataset.rhythm = 'on';
  // rhythm slice 1: the band drummer's measured feel (feel.json, Groove MIDI Dataset) loads with the score. integrate-1
  // (6 Dec 2026): on the first tap or key, as stand.js does, so the first paint carries neither (72 KB); a first tap is
  // almost never Play, and until both are here Natural plays as Tight.
  let fed = null;
  const feed = () => fed || (fed = window.IntervalRhythm.feelReady = Promise.all([window.IntervalRhythm.score(), fetch('feel.json?v=@@HASH:feel.json@@').then((r) => (r.ok ? r.json() : null))])
    .then(([G, j]) => G.setFeel(j)).catch(() => null));
  const first = () => { removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true); feed(); };
  addEventListener('pointerdown', first, true); addEventListener('keydown', first, true);
  // the chip: Pulse metronome glyph, tempo and metre, in the bar beside the key, reachable from every place (M / ADR-071)
  const metroSvg = () => (window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all.metronome) || '';
  const chip = () => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'iv-pulsechip'; b.dataset.k = 'pulse-chip'; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = `<span class="iv-pulsechip-ico" aria-hidden="true">${metroSvg()}</span><span class="iv-pulsechip-bpm"></span><span class="iv-pulsechip-m"></span>`;
    b.addEventListener('click', () => window.IntervalRhythm.open());
    return b;
  };
  let el = null, swingRaf = 0, beatFlashT = 0, lastBeatKey = '', swingSide = 'r';
  const stopSwing = () => {
    if (swingRaf) { cancelAnimationFrame(swingRaf); swingRaf = 0; }
    if (beatFlashT) { clearTimeout(beatFlashT); beatFlashT = 0; }
    lastBeatKey = '';
    delete document.documentElement.dataset.beatFlash;
    if (el) { delete el.dataset.swing; el.classList.remove('is-beat', 'is-downbeat', 'is-live'); }
  };
  const stepSwing = () => {
    swingRaf = 0;
    const B = window.IntervalBand;
    if (!el || !el.isConnected || !B || !B.playing) { stopSwing(); return; }
    el.classList.add('is-live');
    let pos = null; try { pos = B.clock && B.clock.position && B.clock.position(); } catch (e) {}
    const t = window.IntervalRhythm.tempo();
    const spb = (pos && pos.arr && pos.arr.secPerBeat > 0) ? pos.arr.secPerBeat : (60 / Math.max(30, t.bpm));
    let key = '', beatInBar = -1;
    if (pos && pos.arr && Number.isFinite(pos.sec)) {
      beatInBar = Math.floor(Math.max(0, pos.sec) / spb);
      key = `${pos.bar || 0}:${beatInBar}`;
    } else {
      const idx = Math.floor(performance.now() / (spb * 1000));
      const beatsPerBar = parseInt(String(t.meter || '4/4').split('/')[0], 10) || 4;
      beatInBar = idx % beatsPerBar;
      key = `t:${idx}`;
    }
    if (key !== lastBeatKey) {
      lastBeatKey = key;
      swingSide = swingSide === 'l' ? 'r' : 'l';
      el.dataset.swing = swingSide;
      el.style.setProperty('--iv-pulse-dur', `${Math.round(Math.min(420, Math.max(90, spb * 620)))}ms`);
      el.classList.toggle('is-downbeat', beatInBar === 0);
      el.classList.add('is-beat');
      document.documentElement.dataset.beatFlash = '1';
      clearTimeout(beatFlashT);
      beatFlashT = setTimeout(() => {
        if (el) el.classList.remove('is-beat', 'is-downbeat');
        delete document.documentElement.dataset.beatFlash;
      }, Math.round(Math.min(150, Math.max(60, spb * 320))));
    }
    swingRaf = requestAnimationFrame(stepSwing);
  };
  const syncSwing = () => {
    const B = window.IntervalBand;
    if (B && B.playing && el && el.isConnected) {
      if (!swingRaf) swingRaf = requestAnimationFrame(stepSwing);
    } else {
      stopSwing();
    }
  };
  const paint = () => {
    if (!el) return;
    const ico = el.querySelector('.iv-pulsechip-ico');
    if (ico && !ico.firstChild) ico.innerHTML = metroSvg();
    const t = window.IntervalRhythm.tempo(), th = pulse.thin && pulse.thin.kind;
    const thTag = { 'two-four': ' · 2 & 4', bars: ' · Silent bars', one: ' · One a bar', off: ' · Off-beats', ramp: ' · Fade out' }[th] || '';
    const trTag = pulse.trainer && pulse.trainer.on ? ' · Trainer' : '';
    el.querySelector('.iv-pulsechip-bpm').textContent = String(t.bpm);
    el.querySelector('.iv-pulsechip-m').textContent = t.meter;
    el.classList.toggle('is-song', !!t.song);
    el.setAttribute('aria-label', `Pulse: ${t.bpm} bpm, ${t.meter}${thTag}${trTag}${t.owner ? ', the backing track' : t.song ? ', the song playing' : ''}. Open the metronome`);
    el.title = t.owner ? 'Pulse · The backing track’s tempo' : t.song ? 'Pulse · The song’s tempo while it plays' : `Pulse · Tempo and metre${thTag}${trTag}`;
    syncSwing();
  };
  const mount = () => {
    const tools = document.querySelector('.iv-bar-tools'), key = tools && tools.querySelector('[data-k="ctx-chip"]');
    if (!key) return false;
    if (!el || !el.isConnected) { el = chip(); key.after(el); }
    paint();
    return true;
  };
  const tryMount = () => { if (!mount()) setTimeout(tryMount, 250); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', tryMount); else tryMount();
  subs.add(paint);
  window.IntervalRhythm.repaint = paint;
  // a song starting or stopping changes what the chip shows; the band says so when it plays or stops
  const watch = () => { try { if (window.IntervalBand) { window.IntervalBand.subscribe(paint); window.IntervalBand.transport.on(paint); return; } } catch (e) {} setTimeout(watch, 800); };
  watch();
  // the chip may be rebuilt with the bar (a place change): put it back
  addEventListener('hashchange', () => setTimeout(mount, 60));
  // #/pulse?... deep links open the metronome sheet cleanly without losing the room underneath
  const parseP = (h) => {
    const q = String(h || '').split('?')[1];
    if (!q) return;
    const sp = new URLSearchParams(q), o = {};
    if (sp.has('bpm')) o.bpm = +sp.get('bpm');
    if (sp.has('meter')) o.meter = sp.get('meter');
    if (sp.has('view')) o.view = sp.get('view');
    if (sp.has('swing')) o.swing = +sp.get('swing');
    return Object.keys(o).length ? o : undefined;
  };
  document.addEventListener('click', (e) => {
    const a = e.target?.closest?.('a[href^="#/pulse"]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    window.IntervalRhythm.open(parseP(a.getAttribute('href')));
  }, true);
  let prevH = '#/stand';
  const openWhenReady = (o) => {
    if (window.IVHost && document.querySelector('.iv')) {
      window.IntervalRhythm.open(o);
      return;
    }
    setTimeout(() => openWhenReady(o), 60);
  };
  const deepP = () => {
    if (!/^#\/pulse\b/.test(location.hash)) { if (location.hash) prevH = location.hash; return; }
    const o = parseP(location.hash);
    history.replaceState(null, '', prevH || '#/stand');
    openWhenReady(o);
  };
  deepP();
  addEventListener('hashchange', deepP);
  // keyboard shortcut M: open the Pulse metronome from any room
  addEventListener('keydown', (e) => {
    if ((e.key !== 'm' && e.key !== 'M') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    const openDlg = document.querySelector('dialog[open]');
    if (openDlg) {
      if (openDlg.classList.contains('ivp-sheet')) { e.preventDefault(); openDlg.close(); }
      return;
    }
    e.preventDefault();
    window.IntervalRhythm.open();
  });
  const css = document.createElement('style');
  css.textContent = '@layer components {'
    + '.iv .iv-pulsechip{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 11px 0 9px;border:0;border-radius:999px;background:var(--iv-sunken);color:var(--iv-ink);font:inherit;font-size:var(--iv-t-s);font-variant-numeric:tabular-nums;cursor:pointer}'
    + '.iv .iv-pulsechip-bpm{font-family:var(--fw-num);font-weight:650}.iv .iv-pulsechip-m{color:var(--iv-ink-3)}'
    + '.iv .iv-pulsechip-ico{display:inline-grid;width:18px;height:18px;flex:none;color:var(--iv-ink-2);--ico-accent:var(--iv-ink)}'
    + '.iv .iv-pulsechip-ico svg{width:18px;height:18px;display:block}'
    + '.iv .iv-pulsechip.is-song .iv-pulsechip-ico,.iv .iv-pulsechip.is-live .iv-pulsechip-ico{color:var(--iv-ink);--ico-accent:var(--fw-live,var(--iv-accent))}'
    + '.iv .iv-pulsechip.is-downbeat.is-beat .iv-pulsechip-ico{--ico-accent:var(--iv-accent)}'
    + '.iv .iv-pulsechip-ico .iv-metro-arm{transform-box:view-box;transform-origin:12px 17.6px;transform:rotate(14deg);transition:transform var(--iv-pulse-dur,180ms) cubic-bezier(.24,.82,.32,1)}'
    + '.iv .iv-pulsechip[data-swing=l] .iv-pulsechip-ico .iv-metro-arm{transform:rotate(-16deg)}'
    + '.iv .iv-pulsechip[data-swing=r] .iv-pulsechip-ico .iv-metro-arm{transform:rotate(16deg)}'
    + '@media (prefers-reduced-motion:reduce){.iv .iv-pulsechip .iv-pulsechip-ico .iv-metro-arm{transform:rotate(14deg);transition:none}.iv .iv-pulsechip.is-beat .iv-pulsechip-ico rect.iv-metro-tip{fill:var(--fw-live)}}'
    + '.iv[data-motion=reduce] .iv-pulsechip .iv-pulsechip-ico .iv-metro-arm{transform:rotate(14deg);transition:none}.iv[data-motion=reduce] .iv-pulsechip.is-beat .iv-pulsechip-ico rect.iv-metro-tip{fill:var(--fw-live)}'
    + '}';
  document.head.appendChild(css);
})();
