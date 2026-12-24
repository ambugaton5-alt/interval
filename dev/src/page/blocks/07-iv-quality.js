/* Interval · quality v1 (1 Dec 2026). Owner: "I'd like it to be a setting, or a menu of settings: audio quality and
   visual quality", for powerful PCs and laptops, plus "any other processor/ram/GPU heavy improvements ... 'smart'
   features such as the improv partner".

   One owner for "how hard may this device work": Settings › Quality. Three dials, each Auto or a fixed choice:
     audio    standard | studio   full-size amp captures, a 48 kHz engine (the rate the captures were trained at)
     visual   standard | high     the lit paper drawn at 1.5x the screen's own pixels (at least 2x, at most 3x)
     partner  quick | deep        the improv partner plans many answers to a phrase and keeps the one that fits best
   Auto picks the heavy side only on a desktop-class machine (a mouse, a wide screen, 8+ cores, 8+ GB where the browser
   says), and steps back for the visit if the device shows it cannot keep up (audio: the output running dry, where the
   browser reports it; lighting keeps its own governor). Nothing a learner reads differs between the tiers: same marks, same
   words, same mix balance (the captures are level-matched, tests/quality.py).

   window.IntervalQuality:
     pref(kind)            what the person chose: 'auto' or a tier
     tier(kind)            what is in force now
     is(kind, tier)        tier(kind) === tier
     set(kind, value)      choose; fires 'iv-quality' on window with { kind, tier, pref }
     probe()               { cores, mem, desk, save, strong } (what Auto goes by)
     note(kind)            one line for Settings: what is in force, and why if Auto held back
     contextOptions()      options for `new AudioContext(...)`: latencyHint, and sampleRate 48000 in studio
     newContext(AC)        the one place an AudioContext is made (falls back if the browser refuses the rate)
     watch(ctx)            studio audio on Auto: step back to standard if the output keeps running dry
     litDpr(devicePixelRatio) / litCap()   the lit paper's pixel ratio and its megapixel ceiling */
(() => {
  const TIERS = { audio: ['standard', 'studio'], visual: ['standard', 'high'], partner: ['quick', 'deep'] };
  const key = (k) => 'interval.quality.' + k;
  const held = {}; // kind -> why Auto stepped back for this visit
  let battery = null;

  const mm = (q) => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  function probe() {
    const n = navigator, cores = n.hardwareConcurrency || 0, mem = n.deviceMemory || 0;
    const wide = Math.max((screen && screen.width) || 0, (screen && screen.height) || 0) >= 1200;
    const desk = mm('(hover: hover) and (pointer: fine)') && wide;
    const save = !!(n.connection && n.connection.saveData);
    return { cores, mem, desk, save, strong: desk && cores >= 8 && (!mem || mem >= 8) && !save };
  }
  function pref(kind) {
    let v = null;
    try { v = IntervalStore.get(key(kind)); } catch (e) {}
    return TIERS[kind] && TIERS[kind].includes(v) ? v : 'auto';
  }
  function tier(kind) {
    const t = TIERS[kind]; if (!t) return null;
    const p = pref(kind);
    if (p !== 'auto') return p;
    if (held[kind]) return t[0];
    const P = probe();
    if (kind === 'partner') return P.desk && P.cores >= 4 && !P.save ? t[1] : t[0]; // thinking is cheap next to sound
    if (!P.strong) return t[0];
    // more pixels are the one dial that costs a laptop its battery: on Auto, only on mains (where the browser can tell)
    if (kind === 'visual' && battery && battery.charging === false) return t[0];
    return t[1];
  }
  function fire(kind) {
    try { window.dispatchEvent(new CustomEvent('iv-quality', { detail: { kind, tier: tier(kind), pref: pref(kind) } })); } catch (e) {}
    // the lit paper sizes itself when its surfaces are laid out again
    if (kind === 'visual') { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
  }
  function set(kind, v) {
    if (!TIERS[kind]) return;
    const was = tier(kind);
    try { v === 'auto' || !TIERS[kind].includes(v) ? IntervalStore.remove(key(kind)) : IntervalStore.set(key(kind), v); } catch (e) {}
    delete held[kind];
    fire(kind); // also when the tier did not move: Settings repaints its note
  }
  function hold(kind, why) {
    if (pref(kind) !== 'auto' || held[kind]) return;
    const was = tier(kind);
    held[kind] = why || 'this device could not keep up';
    if (tier(kind) !== was) fire(kind);
  }
  const NAMES = { standard: 'Standard', studio: 'Studio', high: 'High', quick: 'Quick', deep: 'Deep' };
  function note(kind) {
    const p = pref(kind), t = tier(kind), P = probe();
    if (p !== 'auto') return '';
    if (held[kind]) return 'Auto: ' + NAMES[t] + ' for this visit (' + held[kind] + ').';
    if (t === TIERS[kind][1]) return 'Auto: ' + NAMES[t] + ' on this machine.';
    if (kind === 'visual' && P.strong && battery && battery.charging === false) return 'Auto: Standard while on battery.';
    return 'Auto: ' + NAMES[t] + ' on this device.';
  }

  // studio audio on Auto: where the browser keeps playback statistics (AudioContext.playbackStats: how long the output
  // ran dry), a machine that underruns gets the standard engine back for the visit, and Settings says so
  const watched = new WeakSet();
  function watch(ctx) {
    try {
      const st = ctx && (ctx.playbackStats || ctx.playoutStats);
      if (!st || watched.has(ctx)) return;
      watched.add(ctx);
      let dry = st.underrunDuration || 0, total = st.totalDuration || 0, bad = 0;
      const t = setInterval(() => {
        if (ctx.state === 'closed') { clearInterval(t); return; }
        const d = (st.underrunDuration || 0) - dry, n = (st.totalDuration || 0) - total;
        dry += d; total += n;
        if (pref('audio') !== 'auto' || tier('audio') !== 'studio' || n <= 0) { bad = 0; return; }
        bad = d / n > 0.02 ? bad + 1 : 0;
        if (bad >= 2) hold('audio', 'the sound was breaking up');
      }, 4000);
    } catch (e) {}
  }

  window.IntervalQuality = {
    TIERS, NAMES, pref, tier, set, hold, probe, note, watch,
    is: (kind, t) => tier(kind) === t,
    contextOptions() {
      // the amp captures were trained at 48 kHz; the studio engine runs there whatever the sound card prefers
      return tier('audio') === 'studio' ? { latencyHint: 'interactive', sampleRate: 48000 } : { latencyHint: 'interactive' };
    },
    /** Every AudioContext in the app is made here, so they all agree on the rate; a browser that refuses 48 kHz gets its own. */
    newContext(AC) {
      AC = AC || window.AudioContext || window.webkitAudioContext;
      let ctx;
      try { ctx = new AC(this.contextOptions()); } catch (e) { try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e2) { ctx = new AC(); } }
      watch(ctx);
      return ctx;
    },
    /** The NAM "slim" size for a capture: -1 is the whole network, 0 its lightest submodel (about a quarter of the work). */
    ampSlim: () => (tier('audio') === 'studio' ? -1 : 0),
    litDpr(d) { d = d || 1; return tier('visual') === 'high' ? Math.min(3, Math.max(2, d * 1.5)) : Math.min(2, d); },
    litCap: () => (tier('visual') === 'high' ? 16e6 : 6e6),
    /** How many answers the partner weighs before it plays one. */
    partnerCandidates: () => (tier('partner') === 'deep' ? 64 : 1),
  };
  document.documentElement.dataset.qAudio = tier('audio');
  document.documentElement.dataset.qVisual = tier('visual');
  window.addEventListener('iv-quality', ({ detail }) => {
    if (detail?.kind === 'audio') document.documentElement.dataset.qAudio = detail.tier;
    if (detail?.kind === 'visual') document.documentElement.dataset.qVisual = detail.tier;
  });
  try {
    if (navigator.getBattery) navigator.getBattery().then((b) => {
      const was = tier('visual');
      battery = b;
      b.addEventListener('chargingchange', () => fire('visual'));
      if (tier('visual') !== was) fire('visual');
    }).catch(() => {});
  } catch (e) {}
})();
