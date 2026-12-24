
/* audio-lean v1: amps fed only while their guitars sound */
/* Interval · captured amp & Neural-DSP-class Rig Chain (audio pass v2, Dec 2026)
   The electric guitars (clean, crunch, high-gain) play recorded DI takes. Where the device can run it, their amp,
   pre-pedals, cabinet, and post-FX chain run in dedicated AudioWorklets:
     band engine output 2 (DI) -> pre-FX worklet (Gate/Comp/TubeBoost) -> NAM worklet -> post-FX worklet (Cab/Sag/9-Band EQ/Chorus/Delay/Plate) -> one-block delay -> band engine input
   Anything that fails (no WebAssembly, no worklet, a model that will not load, a processor error) leaves the
   modelled amp playing; nothing goes silent. Force the modelled amp: IntervalStore.get('interval.amp') === 'modelled'. */
(() => {
  const BASE = 'rig/';
  const DEFAULT_RIG_FOR_VOICE = {
    clean: 'clean_studio_funk',
    crunch: 'british_crunch',
    heavy: 'modern_high_gain',
  };
  // Fallback voice specs if rigs.json has not loaded yet (K-weighted calibrated for F-052)
  const VOICES = {
    clean: { model: 'riffsmith-clean.json', namIn: 0.62, makeupDb: 3.6 },
    crunch: { model: 'riffsmith-distorted.json', namIn: 0.24, makeupDb: 0.2 },
    heavy: { model: 'riffsmith-distorted.json', namIn: 1.35, makeupDb: 0.6 },
  };
  const slimWanted = () => { try { return window.IntervalQuality ? window.IntervalQuality.ampSlim() : 0; } catch (e) { return 0; } };
  let slim = null, modelB = null;
  // Both guitar takes already have a NAM node. A rig can voice the second
  // performance with a complementary capture at no extra processing cost.
  const second = spec => spec.rig?.namModelB || spec.model;
  const matches = spec => model === spec.model && modelB === second(spec);
  const models = spec => Promise.all([modelText(spec.model), modelText(second(spec))]);
  let tr = null, node = null, ctx = null, eng = null, graph = null, model = null, want = null;
  let rigsData = null, rigSchema = null, rigBanks = null, rigsPromise = null, activeRigId = null, liveRig = null, currentBpm = 120, fxReady = false;
  const USER_RIGS_KEY = 'iv.userRigs.v1';
  let _memUserRigs = {};
  function _loadUserRigs() { try { return typeof IntervalStore !== 'undefined' && IntervalStore.getJSON ? (IntervalStore.getJSON(USER_RIGS_KEY, {}) || {}) : _memUserRigs; } catch (e) { return {}; } }
  function _saveUserRigs(obj) {
    try {
      if (!window.IntervalStore?.setJSON(USER_RIGS_KEY, obj)) return false;
      _memUserRigs = obj;
      return true;
    } catch { return false; }
  }
  function _clone(o) { return JSON.parse(JSON.stringify(o)); }
  function _allRigs() { return Object.assign({}, rigsData || {}, _loadUserRigs()); }
  // Play, tempo changes and edits can all configure the same rig again.
  function selectRig(id) {
    activeRigId = id || null;
    if (liveRig && liveRig._baseId !== activeRigId) liveRig = null;
  }
  // The rack can open before the first voice or graph is attached. Read
  // and edit the same preset without activating audio just to inspect it.
  function editRigId(all) {
    const saved = !activeRigId && window.IntervalBand?.prefs?.rig;
    if (saved && all[saved]) return saved;
    const id = activeRigId || DEFAULT_RIG_FOR_VOICE[want] || 'clean_studio_funk';
    return all[id] ? id : Object.keys(all)[0];
  }
  let state = 'idle', why = '', busy = null, idleT = 0, dead = false;
  const json = new Map();
  const forced = () => { try { return IntervalStore.get('interval.amp') === 'modelled'; } catch (e) { return false; } };
  const send = (on, namIn) => { if (tr) tr.post({ type: 'config', extAmp: !!on, ...(namIn != null ? { namIn } : {}) }); };
  const url = (f) => new URL(BASE + f, document.baseURI).href;

  function loadRigs() {
    if (!rigsPromise) {
      rigsPromise = fetch(url('rigs.json'))
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d && d.rigs) { rigsData = d.rigs; rigSchema = d.schema || null; rigBanks = d.banks || null; } return rigsData; })
        .catch(() => null)
        // a failed load is forgotten, so the next ask fetches again instead of reusing the empty answer
        .then((v) => { if (!v) rigsPromise = null; return v; });
    }
    return rigsPromise;
  }
  function resolveSpec(v, rigOverride) {
    if (!v || !DEFAULT_RIG_FOR_VOICE[v]) return null;
    const rid = rigOverride || activeRigId || DEFAULT_RIG_FOR_VOICE[v];
    const all = _allRigs();
    const rig = (liveRig && liveRig._baseId === rid) ? liveRig : (rid && all[rid] ? all[rid] : null);
    if (rig && rig.namModel && rig.voice !== 'bass') return { model: rig.namModel, namIn: rig.namIn, rig, rigId: rid };
    const fb = VOICES[v];
    const fbId = DEFAULT_RIG_FOR_VOICE[v];
    const fbRig = fbId && all[fbId] ? all[fbId] : null;
    return fb ? { model: fb.model, namIn: fb.namIn, rig: fbRig, rigId: fbRig ? fbId : v } : null;
  }
  function engine(context = ctx) {
    if (!eng || eng.context !== context) {
      const task = (async () => {
        if (typeof WebAssembly === 'undefined') throw new Error('no WebAssembly');
        const m = await import(url('index.js'));
        return m.NamEngine.attach(context, { assetBaseUrl: url('') });
      })();
      eng = { context, task };
      task.catch(() => { if (eng?.task === task) eng = null; });
    }
    return eng.task;
  }
  function modelText(file) {
    if (!json.has(file)) {
      const p = fetch(url(file)).then((r) => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.text(); });
      json.set(file, p); p.catch(() => json.delete(file));
    }
    return json.get(file);
  }
  async function attachFxWorklet() {
    if (fxReady || !ctx || !ctx.audioWorklet) return fxReady;
    try {
      await ctx.audioWorklet.addModule(url('fx-worklet.js'));
      fxReady = true;
    } catch (e) {
      fxReady = false;
    }
    return fxReady;
  }
  function pushRigToGraph(rig) {
    if (!graph || !rig) return;
    for (const fx of [graph.preA, graph.preB, graph.postA, graph.postB]) {
      if (fx && fx.port) {
        fx.port.postMessage({ type: 'rig', rig });
        fx.port.postMessage({ type: 'bpm', bpm: currentBpm });
      }
    }
  }
  async function build() {
    const [E, hasFx] = await Promise.all([engine(), attachFxWorklet()]);
    const a = await E.createNode(), b = await E.createNode();
    const split = ctx.createChannelSplitter(2), delayA = ctx.createDelay(0.05), delayB = ctx.createDelay(0.05);
    delayA.delayTime.value = delayB.delayTime.value = 128 / ctx.sampleRate;
    node.connect(split, 1);

    let preA = null, preB = null, postA = null, postB = null;
    if (hasFx && typeof AudioWorkletNode !== 'undefined') {
      try {
        preA = new AudioWorkletNode(ctx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { mode: 'pre' } });
        preB = new AudioWorkletNode(ctx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { mode: 'pre' } });
        postA = new AudioWorkletNode(ctx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { mode: 'post' } });
        postB = new AudioWorkletNode(ctx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { mode: 'post' } });
        preA.connect(a); a.connect(postA); postA.connect(delayA);
        preB.connect(b); b.connect(postB); postB.connect(delayB);
      } catch (e) {
        preA = preB = postA = postB = null;
        a.connect(delayA); b.connect(delayB);
      }
    } else {
      a.connect(delayA); b.connect(delayB);
    }

    delayA.connect(node, 0, 0); delayB.connect(node, 0, 2);
    for (const x of [a, b]) x.onprocessorerror = () => fail('the captured amp stopped on this device');
    return { a, b, preA, preB, postA, postB, split, delayA, delayB, owner: node, fed: [false, false], until: [0, 0] };
  }
  let feedT = 0;
  function feed(i, on) {
    const g = graph; if (!g || g.fed[i] === on) return;
    const dst = i ? (g.preB || g.b) : (g.preA || g.a);
    try { if (on) g.split.connect(dst, i); else g.split.disconnect(dst, i); g.fed[i] = on; } catch (e) { g.fed[i] = true; }
  }
  function feedCheck() {
    clearTimeout(feedT); feedT = 0;
    const g = graph; if (!g || !ctx) return;
    const now = ctx.currentTime, playing = !!(tr && tr.playing && g.loop);
    for (let i = 0; i < 2; i++) if (g.fed[i] && !(playing && g.loop[i]) && now > g.until[i]) feed(i, false);
    if (g.fed[0] || g.fed[1]) feedT = setTimeout(feedCheck, 2000);
  }
  function activity(list, t) {
    const g = graph; if (!g || state !== 'on' || !list) return;
    const sr = ctx.sampleRate;
    for (const e of list) {
      const i = e.inst === 'gtr' ? 0 : e.inst === 'gtr2' ? 1 : -1;
      if (i < 0) continue;
      g.until[i] = Math.max(g.until[i], (e.f || 0) / sr + 10);
      feed(i, true);
    }
    if (t && t.playing && t.events) g.loop = [t.events.some((e) => e.inst === 'gtr'), t.events.some((e) => e.inst === 'gtr2')];
    if (!feedT) feedT = setTimeout(feedCheck, 2000);
  }
  function teardown() {
    clearTimeout(idleT); clearTimeout(feedT); feedT = 0;
    const g = graph; graph = null; model = modelB = null; slim = null;
    if (!g) return;
    for (const x of [g.delayA, g.delayB, g.delay, g.merge, g.split, g.preA, g.preB, g.postA, g.postB]) { try { if (x) x.disconnect(); } catch (e) {} }
    try { g.owner.disconnect(g.split); } catch (e) {}
    for (const x of [g.a, g.b]) { try { x.dispose(); } catch (e) {} }
  }
  function fail(msg) {
    dead = true; state = 'modelled'; why = msg || 'unavailable';
    send(false); teardown();
    try { console.warn('[interval amp] modelled amp in use:', why); } catch (e) {}
  }
  let again = false;
  async function run() {
    for (;;) {
      await loadRigs();
      const v = want, spec = resolveSpec(v);
      if (!spec || dead || forced() || !node || !ctx) {
        if (spec && (dead || forced())) state = 'modelled';
        else if (!spec) state = graph ? 'standby' : 'idle';
        send(false);
        clearTimeout(idleT);
        if (graph) { feed(0, false); feed(1, false); idleT = setTimeout(() => { if (!resolveSpec(want)) teardown(); }, 20000); }
        return;
      }
      clearTimeout(idleT);
      const size = slimWanted();
      if (!matches(spec) || slim !== size || !graph) {
        send(false); state = 'loading';
        if (!graph) graph = await build();
        const g = graph, [left, right] = await models(spec);
        if (graph !== g) continue;
        await Promise.all([g.a.loadModel(left, { slimSize: size }), g.b.loadModel(right, { slimSize: size })]);
        if (graph !== g) continue;
        model = spec.model; modelB = second(spec); slim = size;
      }
      if (want !== v || resolveSpec(v)?.rigId !== spec.rigId) continue;
      if (spec.rig) pushRigToGraph(spec.rig);
      send(true, spec.namIn); state = 'on'; why = '';
      if (graph && ctx) { graph.until[0] = ctx.currentTime + 10; feed(0, true); if (!feedT) feedT = setTimeout(feedCheck, 2000); }
      return;
    }
  }
  function apply() {
    if (busy) { again = true; return busy; }
    busy = Promise.resolve().then(run).catch((e) => fail(e && e.message ? e.message : String(e))).finally(() => {
      busy = null; try { if (typeof inject === 'function') inject(); } catch (e) {}
      if (again) { again = false; apply(); }
    });
    return busy;
  }
  async function settle() { await apply(); for (let i = 0; i < 4 && busy; i++) await busy; }

  const offlineSpec = (v, rigOverride, bpm = currentBpm) => {
    const spec = resolveSpec(v, rigOverride);
    if (!spec || dead || forced() || typeof WebAssembly === 'undefined') return null;
    const rid = rigOverride || activeRigId || DEFAULT_RIG_FOR_VOICE[v];
    const rigPromise = spec.rig
      ? Promise.resolve({ rig: spec.rig, namIn: spec.namIn, model: spec.model })
      : loadRigs().then((d) => {
          const r = d && rid && d[rid] ? d[rid] : null;
          return r ? { rig: r, namIn: r.namIn || spec.namIn, model: r.namModel || spec.model } : { rig: null, namIn: spec.namIn, model: spec.model };
        });
    return { namIn: spec.namIn, slim: slimWanted(), text: modelText(spec.model), models, rig: url(''), rigPreset: spec.rig || null, rigPromise, bpm };
  };
  const api = window.IntervalAmp = {
    offlineSpec,
    activity(list, t) { try { activity(list, t); } catch (e) {} },
    attach(t, n) {
      if (node !== n) { teardown(); node = n; fxReady = false; }
      tr = t; ctx = t.ctx;
      send(false);
      if (want) apply();
    },
    detach() { teardown(); node = null; state = dead ? 'modelled' : 'idle'; },
    voice(v) {
      if (v === want) return;
      const spec = resolveSpec(v);
      if (!spec || !matches(spec) || state !== 'on') send(false); else { if (spec.rig) pushRigToGraph(spec.rig); send(true, spec.namIn); }
      want = v; if (node) apply();
    },
    setRig(rigId) {
      selectRig(rigId);
      const spec = resolveSpec(want);
      if (spec && spec.rig && graph) pushRigToGraph(spec.rig);
      if (node && want) apply();
    },
    tweakRig(pathStr, value) {
      const all = _allRigs();
      const rid = editRigId(all);
      if (!liveRig || liveRig._baseId !== rid) {
        if (!all[rid]) return null;
        liveRig = _clone(all[rid]);
        liveRig._baseId = rid;
      }
      const parts = String(pathStr || '').split('.');
      if (!parts.length) return null;
      let cur = liveRig;
      for (let i = 0; i < parts.length - 1; i++) {
        if (cur[parts[i]] == null) cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      const leaf = parts[parts.length - 1];
      cur[Array.isArray(cur) ? Number(leaf) : leaf] = value;
      if (liveRig.voice !== 'bass') {
        if (graph) pushRigToGraph(liveRig);
        if (pathStr === 'namIn' && state === 'on') send(true, Number(value));
      }
      return liveRig;
    },
    resetRig() {
      liveRig = null;
      const rig = api.getRigState();
      if (rig?.voice === 'bass') return rig;
      const spec = resolveSpec(want);
      if (spec && spec.rig && graph) pushRigToGraph(spec.rig);
      if (spec && state === 'on') send(true, spec.namIn);
      return rig;
    },
    getRigDefaults() {
      const all = _allRigs();
      return _clone(all[editRigId(all)] || null);
    },
    getRigState() {
      const all = _allRigs();
      const rid = editRigId(all);
      return liveRig && liveRig._baseId === rid ? liveRig : all[rid] || null;
    },
    getRigSchema() { return { banks: rigBanks || [], schema: rigSchema || [] }; },
    saveUserRig(name) {
      const base = api.getRigState();
      if (!base) return null;
      const cleanName = String(name || 'Custom Rig').trim() || 'Custom Rig';
      const id = 'user_' + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const copy = _clone(base);
      delete copy._baseId;
      copy.name = cleanName;
      copy.bank = 'User Presets';
      copy.userPreset = true;
      if (!_saveUserRigs({ ..._loadUserRigs(), [id]: copy })) return null;
      activeRigId = id;
      liveRig = null;
      return { id, rig: copy };
    },
    deleteUserRig(id) {
      const store = { ..._loadUserRigs() };
      if (!store[id]) return false;
      delete store[id];
      if (!_saveUserRigs(store)) return false;
      if (activeRigId === id) { activeRigId = null; liveRig = null; }
      return true;
    },
    setBpm(bpm) {
      currentBpm = Math.max(40, Math.min(260, Number(bpm) || 120));
      if (graph) {
        for (const fx of [graph.postA, graph.postB]) {
          if (fx && fx.port) fx.port.postMessage({ type: 'bpm', bpm: currentBpm });
        }
      }
    },
    getRigs() { const all = _allRigs(); return Object.keys(all).map((id) => ({ id, name: all[id].name, family: all[id].family, bank: all[id].bank || 'Other', era: all[id].era || '', tags: all[id].tags || [], voice: all[id].voice, userPreset: !!all[id].userPreset })); },
    ensureRigs() { return loadRigs(); },
    // A Play gesture has opened this context, but the band node may
    // still be loading. Share the module and model downloads with build()
    // without selecting a rig, connecting nodes or touching another voice.
    async prefetch(context, voice, rigId) {
      if (!context?.audioWorklet || typeof AudioWorkletNode === 'undefined' || typeof WebAssembly === 'undefined' ||
          dead || forced() || !DEFAULT_RIG_FOR_VOICE[voice]) return;
      try {
        await Promise.all([engine(context), loadRigs().then(() => {
          const spec = resolveSpec(voice, rigId);
          if (spec) return models(spec);
        })]);
      } catch {} // The normal preparation can retry or use its existing fallback.
    },
    needsLoad(v, rigId) {
      if (!node || dead || forced()) return false;
      const spec = resolveSpec(v, rigId);
      if (!spec) return false;
      const size = slimWanted();
      return !graph || !matches(spec) || slim !== size || state !== 'on';
    },
    prepare(v, rigId) {
      if (rigId) selectRig(rigId);
      api.voice(v);
      return node && resolveSpec(v, rigId) ? Promise.race([settle(), new Promise((r) => setTimeout(r, 6000))]).catch(() => {}) : Promise.resolve();
    },
    status() { return { state, why, model, modelB, voice: want, rig: activeRigId || DEFAULT_RIG_FOR_VOICE[want] || null, fxChain: !!(graph && graph.preA && graph.postA), slim, full: slim != null && slim < 0 }; },
    useModelled(on) { try { on ? IntervalStore.set('interval.amp', 'modelled') : IntervalStore.remove('interval.amp'); } catch (e) {} dead = false; if (on) { send(false); teardown(); state = 'modelled'; } else if (node) apply(); },
  };

  window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && node && resolveSpec(want)) apply(); });
})();
