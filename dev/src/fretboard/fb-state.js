/* Interval · Fretboard Canonical State (fb.v1) — Slices FB1 + FB2 (10 Dec 2026)
 * Single versioned state schema shared by Stand Pins, Practice/Jam bridges, Modes/Circle Harmony, Undo/Redo, and URL snapshots.
 * Zero direct localStorage calls (routes strictly through window.IntervalStore per C2/F-075).
 */
(() => {
  'use strict';
  const STORE_KEY = 'interval.fb.v1';
  const DEFAULTS = {
    v: 1,
    orient: 'horizontal',     // 'horizontal' | 'vertical' (Portrait Vertical Neck)
    stringOrder: 'tab',       // 'tab' (high string top) | 'player' (low string top)
    warpLine: true,           // 1px dashed B-string warp hairline (standard 6-string)
    zen: false,               // Stand Focus (Zen) mode
    posWindow: null,          // { from, to } or null (All)
    boxSys: 'caged',          // 'caged' | '3nps' | 'rectstack'
    rectColour: false,        // FB2: +2 Colour Notes -> Mode toggle on Rectangle & Stack
    warpShear: false,         // FB2: Toggle B-String Warp (All-Fourths <-> Standard) shear preview
    chunks3nps: false,        // FB2: Pillitiere 3NPS 3-Chunk Outlines (X/Y/Z + shift tags)
    compareMode: false,       // FB2: Layer-2 Compare mode (parallel/relative single-note modal flip)
    compareKind: 'parallel',  // 'parallel' | 'relative'
    compareTarget: null,      // optional target scale id (e.g. from SR1 Open on Neck)
    harmonySub: 'modes',      // CF1/SR1: persistent Fretboard > Harmony sub-view ('modes' | 'circle')
    labels: 'notes',          // 'notes' | 'degrees' | 'both' | 'blank'
    overlays: [],             // active overlay ids (e.g. ['ghost', 'ribbon', 'octaves', 'triads', 'campanella'])
    ghostScale: false,        // FB3: Show > Ghost scale (hollow dashed parent-scale rings under chord tones/triads)
    ribbon: false,            // FB3: Show > Formula ribbon (12-semitone chromatic degree strip)
    compoundLabels: false,    // FB3: 2/9 · 4/11 · 6/13 compound extension toggle on Formula ribbon
    customDegrees: null,      // FB3: optional array of custom semitone steps [0..11] toggled on Formula ribbon
    octaves: false,           // FB3: Show > Octaves (root-to-root & CAGED/FDCAG octave sightlines)
    triadsInBox: false,       // FB3: "Show Triads Inside This Box" 1-tap toggle (sentiment research #1 unlock)
    campanella: false,        // U1: Campanella View for High-G / D-tuning re-entrant ukulele
    inversion: 'all',         // FB3: inline Chord inversion filter ('all' | 'root' | '1st' | '2nd')
    voicingFamily: 'triads',  // FB3: Voicing family selector ('triads' | 'shell' | 'drop2' | 'power')
    progXray: false,          // FB3: Live Progression X-Ray strip
    progId: 'ii-V-I',         // FB3: starter vamp id or 'jam'
    morphQual: null,          // FB3: AUG Chord-Quality Morph stepper override ('maj'|'min'|'dim'|'aug'|'maj7'|'7'|'m7'|'m7b5'|'dim7')
    calliper: false,          // FB4: Disambiguated Interval Calliper active mode
    listenSrc: 'mic',         // FB4: Preferred live Listen input ('mic' | 'midi')
  };

  let mem = Object.assign({}, DEFAULTS);
  const subs = new Set();

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    subs.add(fn);
    return () => subs.delete(fn);
  }

  function load() {
    try {
      if (typeof window !== 'undefined' && window.IntervalStore && window.IntervalStore.getJSON) {
        const saved = window.IntervalStore.getJSON(STORE_KEY, null);
        if (saved && typeof saved === 'object') mem = Object.assign({}, DEFAULTS, saved, {
          // A study guide belongs to this visit. Explicit pin/URL restores
          // still set it through save(), even if an older install saved it.
          v: 1, triadsInBox: mem.triadsInBox, octaves: mem.octaves
        });
      }
    } catch (e) {}
    return Object.assign({}, mem);
  }

  function save(patch) {
    mem = Object.assign({}, load(), patch || {}, { v: 1 });
    try {
      if (typeof window !== 'undefined' && window.IntervalStore && window.IntervalStore.setJSON) {
        const saved = { ...mem };
        delete saved.triadsInBox;
        delete saved.octaves;
        window.IntervalStore.setJSON(STORE_KEY, saved);
      }
    } catch (e) {}
    try {
      if (typeof document !== 'undefined') applyBodyAttrs(mem);
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('iv:fb-state', { detail: Object.assign({}, mem) }));
      }
      for (const fn of subs) {
        try { fn(Object.assign({}, mem)); } catch (e) {}
      }
    } catch (e) {}
    return Object.assign({}, mem);
  }

  function applyBodyAttrs(st) {
    const s = st || load();
    const root = document.documentElement;
    if (!root) return;
    root.dataset.fbOrient = s.orient === 'vertical' ? 'vertical' : 'horizontal';
    root.dataset.fbStrorder = s.stringOrder === 'player' ? 'player' : 'tab';
    root.dataset.fbWarp = s.warpLine ? '1' : '0';
    root.dataset.fbZen = s.zen ? '1' : '0';
    root.dataset.fbBoxsys = s.boxSys || 'caged';
    root.dataset.fbRectcolour = s.rectColour ? '1' : '0';
    root.dataset.fbWarpshear = s.warpShear ? '1' : '0';
    root.dataset.fbChunks = s.chunks3nps ? '1' : '0';
    root.dataset.fbCompare = s.compareMode ? '1' : '0';
    root.dataset.fbGhost = s.ghostScale ? '1' : '0';
    root.dataset.fbRibbon = s.ribbon ? '1' : '0';
    root.dataset.fbOctaves = s.octaves ? '1' : '0';
    root.dataset.fbTriadsbox = s.triadsInBox ? '1' : '0';
    root.dataset.fbCampanella = s.campanella ? '1' : '0';
    root.dataset.fbCalliper = s.calliper ? '1' : '0';
    syncZenExitBtn(!!s.zen);
  }

  let zenBound = false;
  function syncZenExitBtn(zenOn) {
    if (typeof document === 'undefined' || !document.body) return;
    if (!zenBound && typeof window !== 'undefined' && window.addEventListener) {
      zenBound = true;
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && load().zen) {
          e.preventDefault();
          save({ zen: false });
        }
      });
    }
    let btn = document.querySelector('.iv-fb-zen-exit');
    if (zenOn) {
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'iv-fb-zen-exit';
        btn.dataset.k = 'fb-zen-exit';
        btn.title = 'Exit Stand Focus (Esc)';
        btn.textContent = 'Exit Focus · Esc';
        btn.onclick = () => save({ zen: false });
        const host = document.querySelector('.iv') || document.body;
        host.appendChild(btn);
      }
    } else if (btn) {
      btn.remove();
    }
  }

  /** Capture full canonical fb.v1 snapshot combining music context + fretboard prefs. */
  function capture(ctx) {
    const s = load();
    const c = ctx || (typeof window !== 'undefined' && ((window.interval && window.interval.context && window.interval.context.get) ? window.interval.context.get() : (window.IVContext && window.IVContext.get ? window.IVContext.get() : null)));
    return {
      v: 1,
      key: c ? c.tonic : null,
      scale: c ? c.scale : null,
      tun: c ? c.tuning : null,
      capo: c ? (c.capo || 0) : 0,
      hand: c ? (c.hand || 'right') : 'right',
      hash: typeof location !== 'undefined' ? location.hash : '',
      orient: s.orient,
      stringOrder: s.stringOrder,
      warpLine: !!s.warpLine,
      zen: !!s.zen,
      posWindow: s.posWindow,
      boxSys: s.boxSys,
      rectColour: !!s.rectColour,
      warpShear: !!s.warpShear,
      chunks3nps: !!s.chunks3nps,
      compareMode: !!s.compareMode,
      compareKind: s.compareKind || 'parallel',
      compareTarget: s.compareTarget || null,
      harmonySub: s.harmonySub === 'circle' ? 'circle' : 'modes',
      labels: s.labels,
      overlays: Array.isArray(s.overlays) ? s.overlays.slice() : [],
      ghostScale: !!s.ghostScale,
      ribbon: !!s.ribbon,
      compoundLabels: !!s.compoundLabels,
      customDegrees: Array.isArray(s.customDegrees) ? s.customDegrees.slice() : null,
      octaves: !!s.octaves,
      triadsInBox: !!s.triadsInBox,
      campanella: !!s.campanella,
      inversion: s.inversion || 'all',
      voicingFamily: s.voicingFamily || 'triads',
      progXray: !!s.progXray,
      progId: s.progId || 'ii-V-I',
      morphQual: s.morphQual || null,
      calliper: !!s.calliper,
      listenSrc: s.listenSrc === 'midi' ? 'midi' : 'mic',
    };
  }

  function encode(snapshot) {
    const obj = snapshot || capture();
    try {
      const json = JSON.stringify(obj);
      return typeof btoa === 'function'
        ? btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
        : Buffer.from(json, 'utf8').toString('base64url');
    } catch (e) { return ''; }
  }

  function decode(str) {
    if (!str || typeof str !== 'string') return null;
    try {
      const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      const json = typeof atob === 'function'
        ? decodeURIComponent(escape(atob(b64)))
        : Buffer.from(b64, 'base64').toString('utf8');
      const obj = JSON.parse(json);
      return obj && obj.v === 1 ? Object.assign({}, DEFAULTS, obj) : null;
    } catch (e) { return null; }
  }

  function reset() {
    return save(Object.assign({}, DEFAULTS));
  }

  const api = {
    VERSION: 1,
    STORE_KEY,
    DEFAULTS: Object.freeze(Object.assign({}, DEFAULTS)),
    get: load,
    set: save,
    reset,
    subscribe,
    applyBodyAttrs,
    capture,
    encode,
    decode,
  };

  if (typeof window !== 'undefined') {
    window.IntervalFretboardState = api;
    if (typeof document !== 'undefined') applyBodyAttrs(load());
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
