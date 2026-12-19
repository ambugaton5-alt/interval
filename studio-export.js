/* Interval · quality v3 (1 Dec 2026): a song saved through the captured amps (Settings › Quality › Sound = Studio).
   quality v5: and in the recorded room or hall it is heard in (studio-room.js).

   Save to WAV renders the band engine alone in a worker, so an electric guitar came out through the engine's modelled
   amp whatever the band was playing through, and every song in the engine's own room. This renders the live graph
   instead, on an OfflineAudioContext:

     band engine output 2 (each guitar's DI) -> one NAM capture per guitar -> one block of delay -> band engine input 1
     band engine output 3 (the room send) -> the recorded room -> one block of delay -> band engine input 2

   Resolves to { blob, amp, room } (which of the two it went through). This is blocks/14-fw-amp.js's build() and studio-room.js's graph, on a context of their own; either may be absent
   (`amp` null: no electric guitar on the captures; `room` null: the plate, or no recorded room). The engine is asked
   to confirm it holds everything (config, recordings, the song's events) before the render starts. Loaded for captured
   guitars in either tier and for recorded rooms in Studio (renderWavAmped). Resolves to null
   where the browser cannot do it; throws on a failure part-way; either way the caller falls back to the worker render. */
export async function render({ engineSource, config, zones, events, frames, sr, amp, room, onProgress, wavBlob }) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC || typeof AudioWorkletNode === 'undefined') return null;
  const octx = new OAC(2, frames, sr);
  if (!octx.audioWorklet) return null;
  const url = URL.createObjectURL(new Blob([engineSource], { type: 'text/javascript' }));
  const caps = [];
  try {
    await octx.audioWorklet.addModule(url);
    const node = new AudioWorkletNode(octx, 'band-engine', { numberOfInputs: 3, numberOfOutputs: 3, outputChannelCount: [2, 2, 2] });
    let effNamIn = amp ? amp.namIn : undefined;
    if (amp) {
      const resolved = amp.rigPromise ? await amp.rigPromise : { rig: amp.rigPreset || null, namIn: amp.namIn };
      if (resolved && resolved.namIn != null) effNamIn = resolved.namIn;
      const preset = (resolved && resolved.rig) || amp.rigPreset || null;
      const { NamEngine } = await import(amp.rig + 'index.js');
      const E = await NamEngine.attach(octx, { assetBaseUrl: amp.rig });
      const a = await E.createNode(), b = await E.createNode();
      caps.push(a, b);
      // Reuse live model resolution, including the second guitar of a
      // paired rig. Older single-model callers still provide only text.
      const [left, right] = amp.models && resolved?.model
        ? await amp.models(resolved)
        : await Promise.all([amp.text, amp.text]);
      await Promise.all([a.loadModel(left, { slimSize: amp.slim }), b.loadModel(right, { slimSize: amp.slim })]);
      const split = octx.createChannelSplitter(2), delayA = octx.createDelay(0.05), delayB = octx.createDelay(0.05);
      delayA.delayTime.value = delayB.delayTime.value = 128 / sr; // a cycle in the graph needs one block of delay, as live
      node.connect(split, 1);
      let wiredFx = false;
      if (preset) {
        try {
          await octx.audioWorklet.addModule(amp.rig + 'fx-worklet.js');
          const bpm = amp.bpm || 120;
          const preA = new AudioWorkletNode(octx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { mode: 'pre', rig: preset, bpm } });
          const preB = new AudioWorkletNode(octx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { mode: 'pre', rig: preset, bpm } });
          const postA = new AudioWorkletNode(octx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { mode: 'post', rig: preset, bpm } });
          const postB = new AudioWorkletNode(octx, 'interval-rig-fx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { mode: 'post', rig: preset, bpm } });
          split.connect(preA, 0); preA.connect(a); a.connect(postA); postA.connect(delayA);
          split.connect(preB, 1); preB.connect(b); b.connect(postB); postB.connect(delayB);
          wiredFx = true;
        } catch (_) { wiredFx = false; }
      }
      if (!wiredFx) {
        split.connect(a, 0); split.connect(b, 1);
        a.connect(delayA); b.connect(delayB);
      }
      delayA.connect(node, 0, 0); delayB.connect(node, 0, 2);
    }
    // quality v5: the recorded room (studio-room.js wires it; [] where it cannot, and the engine's room is saved)
    const extRev = room ? await room.mod.offline(octx, node, room.type, room.amount) : [];
    if (!amp && !extRev.length) return null;
    node.connect(octx.destination, 0);
    let failed = null;
    node.onprocessorerror = () => { failed = new Error('engine error in the render'); };
    for (const x of caps) x.onprocessorerror = () => { failed = new Error('the captured amp stopped in the render'); };
    node.port.postMessage({ ...config, extAmp: !!amp, ...(amp ? { namIn: effNamIn } : {}), extRev });
    for (const z of zones || []) node.port.postMessage(z);
    node.port.postMessage({ type: 'events', gen: 0, list: events });
    // the render must not start before the engine has all of it
    await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('the render engine did not answer')), 15000);
      node.port.onmessage = (m) => { if (m.data && m.data.type === 'pong') { clearTimeout(t); res(); } };
      node.port.postMessage({ type: 'ping', id: 1 });
    });
    // progress: the frame the engine reports as it goes
    node.port.onmessage = (m) => { if (m.data && m.data.type === 'pos' && onProgress) onProgress(Math.min(0.99, m.data.frame / frames)); };
    const buf = await octx.startRendering();
    if (failed) throw failed;
    if (onProgress) onProgress(1);
    return { blob: wavBlob(buf.getChannelData(0), buf.getChannelData(1), sr), amp: !!amp, room: extRev.length > 0 };
  } finally {
    URL.revokeObjectURL(url);
    for (const x of caps) { try { x.dispose(); } catch (e) {} }
  }
}
