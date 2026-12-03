
/* =====================================================================
   Interval · Design Doctrine layer — Satisfying × Legible
   One mechanism at two speeds: the eye gets the answer before the mind asks
   (legible), the hand gets an answer before it expects one (satisfying).
   This script owns the feel that is not drawing:
   - decided defaults (one-time migration): compressed frets, haptics on
   - the two-stage press: the key moves in the touch's own frame (:active
     fires on touchstart), light waits for sound (audioLatency below)
   - haptics: haptics.js (haptics v2) owns the grammar (detent · snap · boundary · strike · lift),
     the backends and where each haptic belongs
   - colour check: preview the app as greyscale, deutan or protan vision
   ===================================================================== */
(() => {
  const PREFS = 'interval.prefs.v1', UDF = 'udf.state.v1', root = document.documentElement;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // ---------------------------------------------------------------- decided defaults, applied once
  let prefs = read(PREFS) || {};
  if (!prefs.doctrine) {
    prefs = { ...prefs, spacing: 'compressed', haptics: prefs.haptics || 'on', doctrine: 1 };
    write(PREFS, prefs);
    const u = read(UDF);
    if (u && (!u.fretSpacing || u.fretSpacing === 'even')) write(UDF, { ...u, fretSpacing: 'compressed' });
  }
  // colour check v2: a visit-only tool (Find › Colour check); a reload always starts in full colour
  if (prefs.check && prefs.check !== 'off') { prefs = { ...prefs, check: 'off' }; write(PREFS, prefs); }
  root.dataset.check = 'off';
  root.dataset.haptics = prefs.haptics || 'on';

  // ---------------------------------------------------------------- stage one: the key moves now
  // iOS only paints :active on touch if a touchstart listener exists; a passive one costs nothing.
  document.addEventListener('touchstart', () => {}, { passive: true });

  // ---------------------------------------------------------------- stage two: light waits for sound
  const seen = new WeakMap();
  const lat = (c) => (c && c.state !== 'closed' ? Math.min(0.3, Math.max(0, (c.outputLatency || 0) || (c.baseLatency || 0))) : 0);
  function audioLatency(ctx) {
    // the band engine makes most of the sound; prefer its clock when it is running
    let band = null;
    try { band = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx; } catch (e) {}
    const c = band && band.state === 'running' ? band : ctx;
    const v = lat(c);
    if (c) seen.set(c, v);
    IntervalFeel.lastLatency = Math.max(v, IntervalFeel.lastLatency * 0.9);
    return v;
  }

  // ---------------------------------------------------------------- haptics: haptics.js (haptics v2)
  const haptic = (kind, v) => (window.IntervalHaptics ? window.IntervalHaptics.play(kind, v) : false);

  // a press is a note: the finger sounds it on the way down; the click that follows must not sound it again
  let pressedNotes = null;
  const pcKey = (m) => [].concat(m).map((x) => (((+x) % 12) + 12) % 12).sort((a, b) => a - b).join(',');
  const press = (midis) => { pressedNotes = { k: pcKey(midis), t: performance.now() }; };
  const clearPress = () => { pressedNotes = null; };
  const lift = () => { if (pressedNotes && !pressedNotes.up) pressedNotes.up = performance.now(); };
  addEventListener('pointerup', lift, { capture: true, passive: true });
  addEventListener('pointercancel', lift, { capture: true, passive: true });
  const pressed = (midis) => {
    const p = pressedNotes;
    // the gate lasts while the finger is down and briefly after it lifts, however long it was held
    if (!p || p.k !== pcKey(midis)) return false;
    const now = performance.now();
    return p.up ? now - p.up <= 500 : now - p.t <= 15000;
  };

  window.IntervalFeel = { haptic, audioLatency, latency: audioLatency, lastLatency: 0, press, pressed, clearPress };

  // where each haptic belongs lives in haptics.js (haptics v2): choices on the click, pads on the press,
  // ranges per step; the neck's edges in gesture.js
})();
