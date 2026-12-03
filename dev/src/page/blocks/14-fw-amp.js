
/* audio-lean v1: amps fed only while their guitars sound */
/* Interval · captured amp (audio pass v1)
   The electric guitars (clean, crunch, high-gain) play recorded DI takes. Where the device can run it, their amp
   and cabinet are real neural captures (Neural Amp Modeler, RiffSmith captures by Matt Hartman, MIT) instead of
   the band engine's modelled amp:
     band engine output 2 (each guitar's DI) -> one NAM node per guitar -> one-block delay -> band engine input
   The engine mixes the amped return exactly where its own amp's output would go (pan, tone, room).
   Anything that fails (no WebAssembly, no worklet, a model that will not load, a processor error) leaves the
   modelled amp playing; nothing goes silent. Force the modelled amp: localStorage 'interval.amp' = 'modelled'. */
(() => {
  const BASE = 'rig/';
  // drive per voice: the clean capture at a real DI level; the high-gain capture held back for crunch, pushed for high gain
  const VOICES = {
    clean: { model: 'riffsmith-clean.json', namIn: 0.55 },
    crunch: { model: 'riffsmith-distorted.json', namIn: 0.2 },
    heavy: { model: 'riffsmith-distorted.json', namIn: 1.4 },
  };
  // quality v1: Standard runs each capture's lighter submodel (about a sixth of the work; it nulls against the whole
  // capture at -27 dB clean, -21 dB crunch, -16 dB high gain); Studio runs the whole capture. Levels agree within 0.2 dB.
  const slimWanted = () => { try { return window.IntervalQuality ? window.IntervalQuality.ampSlim() : 0; } catch (e) { return 0; } };
  let slim = null; // the size the loaded captures run at
  let tr = null, node = null, ctx = null, eng = null, graph = null, model = null, want = null;
  let state = 'idle', why = '', busy = null, idleT = 0, dead = false;
  const json = new Map();
  const forced = () => { try { return localStorage.getItem('interval.amp') === 'modelled'; } catch (e) { return false; } };
  const send = (on, namIn) => { if (tr) tr.post({ type: 'config', extAmp: !!on, ...(namIn != null ? { namIn } : {}) }); };
  const url = (f) => new URL(BASE + f, document.baseURI).href;

  function engine() {
    if (!eng) {
      eng = (async () => {
        if (typeof WebAssembly === 'undefined') throw new Error('no WebAssembly');
        const m = await import(url('index.js'));
        return m.NamEngine.attach(ctx, { assetBaseUrl: url('') });
      })();
      eng.catch(() => { eng = null; });
    }
    return eng;
  }
  function modelText(file) {
    if (!json.has(file)) {
      const p = fetch(url(file)).then((r) => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.text(); });
      json.set(file, p); p.catch(() => json.delete(file));
    }
    return json.get(file);
  }
  async function build() {
    const E = await engine();
    const a = await E.createNode(), b = await E.createNode();
    const split = ctx.createChannelSplitter(2), merge = ctx.createChannelMerger(2), delay = ctx.createDelay(0.05);
    delay.delayTime.value = 128 / ctx.sampleRate; // a cycle in the graph needs one block of delay
    node.connect(split, 1);
    // audio-lean v1: an amp is fed only while its guitar sounds (see feed())
    a.connect(merge, 0, 0); b.connect(merge, 0, 1);
    merge.connect(delay); delay.connect(node);
    for (const x of [a, b]) x.onprocessorerror = () => fail('the captured amp stopped on this device');
    return { a, b, split, merge, delay, owner: node, fed: [false, false], until: [0, 0] };
  }
  // audio-lean v1: connect an amp's input while its guitar has notes, and 10 s past the last one (a ringing chord is
  // never cut); unfed, the worklet sees no input and returns silence without running the model
  let feedT = 0;
  function feed(i, on) {
    const g = graph; if (!g || g.fed[i] === on) return;
    try { if (on) g.split.connect(i ? g.b : g.a, i); else g.split.disconnect(i ? g.b : g.a, i); g.fed[i] = on; } catch (e) { g.fed[i] = true; }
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
    // a looping arrangement with a guitar part keeps its amp fed for as long as it plays
    if (t && t.playing && t.events) g.loop = [t.events.some((e) => e.inst === 'gtr'), t.events.some((e) => e.inst === 'gtr2')];
    if (!feedT) feedT = setTimeout(feedCheck, 2000);
  }
  function teardown() {
    clearTimeout(idleT); clearTimeout(feedT); feedT = 0;
    const g = graph; graph = null; model = null; slim = null;
    if (!g) return;
    for (const x of [g.delay, g.merge, g.split]) { try { x.disconnect(); } catch (e) {} }
    try { g.owner.disconnect(g.split); } catch (e) {}
    for (const x of [g.a, g.b]) { try { x.dispose(); } catch (e) {} }
  }
  function fail(msg) {
    dead = true; state = 'modelled'; why = msg || 'unavailable';
    send(false); teardown();
    try { console.warn('[interval amp] modelled amp in use:', why); } catch (e) {}
  }
  // bring the graph in line with the wanted voice. One run at a time; a request during a run queues one more run.
  let again = false;
  async function run() {
    for (;;) {
      const v = want, spec = VOICES[v];
      if (!spec || dead || forced() || !node || !ctx) {
        if (spec && (dead || forced())) state = 'modelled';
        else if (!spec) state = graph ? 'standby' : 'idle';
        send(false);
        clearTimeout(idleT);
        if (graph) { feed(0, false); feed(1, false); idleT = setTimeout(() => { if (!VOICES[want]) teardown(); }, 20000); } // free the work when no electric plays
        return;
      }
      clearTimeout(idleT);
      const size = slimWanted();
      if (model !== spec.model || slim !== size || !graph) {
        send(false); state = 'loading';
        if (!graph) graph = await build();
        const text = await modelText(spec.model);
        await Promise.all([graph.a.loadModel(text, { slimSize: size }), graph.b.loadModel(text, { slimSize: size })]);
        model = spec.model; slim = size;
      }
      if (want !== v) continue;
      send(true, spec.namIn); state = 'on'; why = '';
      // audio-lean v1: whatever was played while the amp loaded may still ring: feed both for 10 s, then follow the notes
      if (graph && ctx) { graph.until = [ctx.currentTime + 10, ctx.currentTime + 10]; feed(0, true); feed(1, true); if (!feedT) feedT = setTimeout(feedCheck, 2000); }
      return;
    }
  }
  function apply() {
    if (busy) { again = true; return busy; }
    busy = Promise.resolve().then(run).catch((e) => fail(e && e.message ? e.message : String(e))).finally(() => {
      busy = null; try { inject(); } catch (e) {}
      if (again) { again = false; apply(); }
    });
    return busy;
  }
  async function settle() { await apply(); for (let i = 0; i < 4 && busy; i++) await busy; }

  /** quality v3: what an offline render needs to put a voice through its capture (studio-export.js does the wiring,
   *  as build() does it live): null where the live amp is not on the captures (no amp for the voice, forced modelled,
   *  a failure), and the caller then renders as it always has. */
  const offlineSpec = (v) => { const spec = VOICES[v]; return !spec || dead || forced() || typeof WebAssembly === 'undefined' ? null : { namIn: spec.namIn, slim: slimWanted(), text: modelText(spec.model), rig: url('') }; };
  const api = window.IntervalAmp = {
    offlineSpec,
    /** audio-lean v1: the transport reports each batch of note events; the amps follow their guitars. */
    activity(list, t) { try { activity(list, t); } catch (e) {} },
    attach(t, n) {
      if (node !== n) { teardown(); node = n; }
      tr = t; ctx = t.ctx;
      send(false); // a new engine starts on its own amp until the captures are wired to it
      if (want) apply();
    },
    detach() { teardown(); node = null; state = dead ? 'modelled' : 'idle'; },
    voice(v) {
      if (v === want) return;
      const spec = VOICES[v];
      // the engine must not run the old capture for a new voice, even for a block: switch to the modelled amp now
      if (!spec || spec.model !== model || state !== 'on') send(false); else send(true, spec.namIn);
      want = v; if (node) apply();
    },
    /** Resolves when the amp for this voice is ready (or the modelled amp is in use). Never rejects. */
    prepare(v) { api.voice(v); return node && VOICES[v] ? Promise.race([settle(), new Promise((r) => setTimeout(r, 6000))]).catch(() => {}) : Promise.resolve(); },
    status() { return { state, why, model, voice: want, slim, full: slim != null && slim < 0 }; },
    useModelled(on) { try { on ? localStorage.setItem('interval.amp', 'modelled') : localStorage.removeItem('interval.amp'); } catch (e) {} dead = false; if (on) { send(false); teardown(); state = 'modelled'; } else if (node) apply(); },
  };

  // app audit v2: Settings › Sound quality owns the choice (Light is the modelled amp; blocks/16-module.js), so the
  // Guitar amp field this block used to inject, and the page-wide observer that kept it there, are gone
  // quality v1: a new sound quality reloads the captures at their new size (the modelled amp covers the swap)
  window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && node && VOICES[want]) apply(); });
})();

