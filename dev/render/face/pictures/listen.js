// Preview only. Face numbers the thickest string 0, guitarists call it 6.
// Decode the whole example first so no note can start while another loads.
import * as face from '../sound.js';

const guitar = { family: 'guitar', n: 6, frets: 22, midi: [40, 45, 50, 55, 59, 64] };

function place({ string, fret, midi, t, d }) {
  const s = guitar.n - string;
  if (!Number.isInteger(s) || s < 0 || s >= guitar.n ||
      !Number.isInteger(fret) || fret < 0 || fret > guitar.frets ||
      guitar.midi[s] + fret !== midi || !Number.isFinite(t) || t < 0 ||
      !Number.isFinite(d) || d <= 0) throw RangeError('Invalid guitar note');
  return { s, f: fret, midi, t, d };
}

export function createPlayer(frame, sound = face) {
  const levels = new Float32Array(guitar.n * 32);
  let current, tuned = false;
  function stop() {
    if (!current) return;
    cancelAnimationFrame(current.request);
    sound.silence();
    current = null;
    frame(null);
  }
  async function play(plate) {
    const notes = plate.play.map(place).sort((a,b) => a.t - b.t);
    stop();
    const turn = current = {};
    try {
      const open = sound.open(false);
      if (!tuned) { sound.use(guitar); tuned = true; }
      await Promise.all([open, sound.ready(notes)]);
      if (current !== turn) return;
      const start = sound.clock().currentTime + .08;
      const end = Math.max(0, ...notes.map(n => n.t + n.d));
      await Promise.all(notes.map(({ s, f, midi, t, d }) =>
        sound.play(s * 32 + f, s, f, midi, start + t, .68, d)));
      function paint() {
        if (current !== turn) return;
        const t = sound.heard() - start;
        sound.levels(levels); // lets Face retire finished voices
        if (t >= end) { current = null; frame(null); return; }
        turn.request = requestAnimationFrame(paint);
        if (t >= 0) frame(t);
      }
      paint();
    } catch (error) {
      if (current !== turn) return; // Stop while the recordings were loading
      stop();
      throw error;
    }
  }
  return { play, stop };
}
