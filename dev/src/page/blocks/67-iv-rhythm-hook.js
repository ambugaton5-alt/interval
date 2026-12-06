/* Interval · rhythm engine v1 (5 Dec 2026): the switch, the pulse and the chip. Canon: dev/design/RHYTHM.md.
   Plan: "Interval Rhythm Engine — Research and Development Plan" (Chris, 5 Dec 2026): one clock, one score, many lenses.
   Off by default and invisible off (no fetch, no element, the click still the synthesized tick). Settings › Rhythm
   turns it on for this device (localStorage interval.rhythm = on; ?rhythm=on or ?rhythm=off does the same and is
   remembered). On: a pulse chip sits in the bar beside the key chip, the click speaks in a recorded voice, and the
   chip opens the metronome (pulse.js, loaded on first use with the score, groove.js).
   The pulse is app-wide context like the key: interval.pulse.v1 holds the player's own tempo, metre and click. A
   song or preset that is playing keeps its own tempo; the chip shows it and changes it while it plays, and the
   player's own tempo is back when it stops. */
(() => {
  let on = false;
  try {
    const q = new URLSearchParams(location.search).get('rhythm');
    if (q === 'on') localStorage.setItem('interval.rhythm', 'on');
    if (q === 'off') localStorage.removeItem('interval.rhythm');
    on = localStorage.getItem('interval.rhythm') === 'on';
  } catch (e) {}
  const KEY = 'interval.pulse.v1';
  const DEF = { bpm: 90, meter: '4/4', groups: null, accents: null, sub: 1, voice: 'W', vol: 0.7, thin: { kind: 'none' }, trainer: null, haptic: false, view: 'rail' };
  let pulse = { ...DEF };
  try { pulse = { ...DEF, ...(JSON.parse(localStorage.getItem(KEY) || '{}') || {}) }; } catch (e) {}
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
    set(v) { try { v ? localStorage.setItem('interval.rhythm', 'on') : localStorage.removeItem('interval.rhythm'); } catch (e) {} location.reload(); },
    get pulse() { return pulse; },
    setPulse(patch) { pulse = { ...pulse, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(pulse)); } catch (e) {} emit(); },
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
  if (!on) return;
  document.documentElement.dataset.rhythm = 'on';
  // rhythm slice 1: the band drummer's measured feel (feel.json, Groove MIDI Dataset) loads with the score as the page
  // starts, so both are here before the band's first arrangement; until feel.json is there Natural plays as Tight.
  window.IntervalRhythm.feelReady = Promise.all([window.IntervalRhythm.score(), fetch('feel.json?v=@@HASH:feel.json@@').then((r) => (r.ok ? r.json() : null))])
    .then(([G, j]) => G.setFeel(j)).catch(() => null);
  // the chip: tempo and metre, in the bar beside the key, reachable from every place
  const chip = () => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'iv-pulsechip'; b.dataset.k = 'pulse-chip'; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = '<span class="iv-pulsechip-dot" aria-hidden="true"></span><span class="iv-pulsechip-bpm"></span><span class="iv-pulsechip-m"></span>';
    b.addEventListener('click', () => window.IntervalRhythm.open());
    return b;
  };
  let el = null;
  const paint = () => {
    if (!el) return;
    const t = window.IntervalRhythm.tempo();
    el.querySelector('.iv-pulsechip-bpm').textContent = String(t.bpm);
    el.querySelector('.iv-pulsechip-m').textContent = t.meter;
    el.classList.toggle('is-song', !!t.song);
    el.setAttribute('aria-label', `Tempo ${t.bpm}, ${t.meter}${t.owner ? ', the backing track' : t.song ? ', the song playing' : ''}. Open the metronome`);
    el.title = t.owner ? 'The backing track’s tempo' : t.song ? 'The song’s tempo while it plays' : 'Tempo and metre: open the metronome';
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
  const css = document.createElement('style');
  css.textContent = '.iv .iv-pulsechip{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 10px;border:0;border-radius:999px;background:var(--iv-sunken);color:var(--iv-ink);font:inherit;font-size:var(--iv-t-s);font-variant-numeric:tabular-nums;cursor:pointer}'
    + '.iv .iv-pulsechip-bpm{font-family:var(--fw-num);font-weight:650}.iv .iv-pulsechip-m{color:var(--iv-ink-3)}'
    + '.iv .iv-pulsechip-dot{width:7px;height:7px;border-radius:50%;background:var(--iv-ink-3)}.iv .iv-pulsechip.is-song .iv-pulsechip-dot{background:var(--fw-live)}'
    + '.iv .iv-pulsechip.is-beat .iv-pulsechip-dot{background:var(--fw-live)}';
  document.head.appendChild(css);
})();
