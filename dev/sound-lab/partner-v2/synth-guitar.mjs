// Deterministic Clean Plucked Electric Guitar Audio Synthesizer for End-to-End ListenDSP Testing
import { clamp } from '../vocab-engine/ir.mjs';

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/**
 * Render an array of guitar note events [{ startBeat, durBeats, midi, vel, bendSemis, vibHz }]
 * to a 48 kHz mono Float32Array waveform suitable for direct ListenDSP ingestion.
 */
export function renderGuitarTakeToPcm(notes, opts = {}) {
  const tempo = opts.tempo || 120;
  const totalBeats = opts.totalBeats || 16;
  const sr = opts.sr || 48000;
  const spb = 60 / tempo;
  const totalSamples = Math.ceil(totalBeats * spb * sr);
  const pcm = new Float32Array(totalSamples);

  for (const n of notes) {
    const t0 = n.startBeat * spb;
    const dur = Math.max(0.08, (n.durBeats || 0.45) * spb);
    const s0 = Math.max(0, Math.floor(t0 * sr));
    const sEnd = Math.min(totalSamples, Math.floor((t0 + dur) * sr));
    const amp = clamp(n.vel ?? 0.80, 0.25, 1.0) * 0.22;
    const attackSamples = Math.max(1, Math.floor(0.004 * sr));
    const releaseSamples = Math.max(1, Math.floor(0.018 * sr));

    let phase = 0;
    for (let i = s0; i < sEnd; i++) {
      const localT = (i - s0) / sr;
      const frac = localT / dur;

      // Smooth optional pitch bend + delayed vibrato
      const bend = (n.bendSemis || 0) * Math.min(1, frac * 2.2);
      const vib = (n.vibHz && localT > 0.14) ? Math.sin(2 * Math.PI * n.vibHz * localT) * 0.22 : 0;
      const hz = midiToHz(n.midi + bend + vib);
      phase += (2 * Math.PI * hz) / sr;

      // Harmonic-rich electric guitar tone (strong fundamental for accurate YIN tracking + natural overtones)
      const hDecay2 = Math.exp(-localT * 2.2);
      const hDecay3 = Math.exp(-localT * 3.8);
      const sig = 0.72 * Math.sin(phase)
        + 0.22 * hDecay2 * Math.sin(2 * phase)
        + 0.10 * hDecay3 * Math.sin(3 * phase)
        + 0.04 * hDecay3 * Math.sin(4 * phase);

      const relDist = sEnd - i;
      const envAtk = (i - s0) < attackSamples ? (i - s0) / attackSamples : 1.0;
      const envRel = relDist < releaseSamples ? relDist / releaseSamples : 1.0;
      const envDec = Math.exp(-localT * 1.15);
      pcm[i] += sig * amp * envAtk * envRel * envDec;
    }
  }

  return pcm;
}
