// One player on a processor core of their own: their recordings, their amp and nothing else. The room and the master belong to everybody, so they are not here.
import { parentPort, workerData } from 'node:worker_threads';
process.env.IV_STUDIO ??= '1'; process.env.IV_AMPS ??= 'full';
const { amp } = await import('../host.mjs'), { bassRig, guitarRig, here } = await import('../studio.mjs'), { index } = await import('../../src/ensemble/dsp/bank.mjs'), { neighbours } = await import('../studio.mjs'), { Stage } = await import('../../src/ensemble/dsp/stage.mjs'), { BLOCK } = await import('../../src/ensemble/dsp/fx.mjs');
const { name, c, banks: B, turn, known } = workerData, banks = {}, BLOCKS = 16, N = BLOCK * BLOCKS, four = c.kind === 'drums'; let st = null, spent = 0, made = 0;
for (const [k, b] of Object.entries(B)) { const i = index({ ...b, shared: false }); if (b.shared) neighbours(i, b.top); i.turn = turn; banks[k] = i; }
const amps = {}; if (c.kind === 'gtr' || c.kind === 'keys' && c.rig && here) amps[name] = c.rig.alt && here ? await guitarRig(c.rig, amp, banks[c.bank], known) : await amp(c.rig.model); else if (c.kind === 'bass' && c.rig && here) amps[name] = await bassRig(c.rig, amp, banks[c.bank], known);
st = new Stage({ banks, amps, ir: null, sheet: { ch: { [name]: c } } }); for (const b of Object.values(banks)) b.rr.clear();
parentPort.on('message', m => {
  if (m.k === 'go') { // the notes that start in this stretch have always arrived before it
    const t = performance.now(); st.frame = m.f; if (m.list) st.post(m.list); const o = new Float32Array(N * (four ? 4 : 2)); for (let p = 0; p < N; p += BLOCK) { if (m.stopAt != null && p + BLOCK > m.stopAt) { st.stop(160); m.stopAt = null; } st.play(); o.set(st.sL, p); o.set(st.sR, p + N); if (four) { o.set(st.rL, p + 2 * N); o.set(st.rR, p + 3 * N); } }
    spent += performance.now() - t; made += N; parentPort.postMessage({ k: 'made', run: m.run, f: m.f, x: o, load: spent / (made / 48) }, [o.buffer]); if (made > 48000 * 4) { spent /= 2; made /= 2; }
  } else if (m.k === 'stop') st.stop(m.rel || 90); else if (m.k === 'cancel') st.cancel(m); else if (m.k === 'bye') { for (const a of Object.values(amps)) a.free?.(); parentPort.close(); } // what is already on its way still arrives
});
parentPort.postMessage({ k: 'ready', level: amps[name]?.level ?? null });
