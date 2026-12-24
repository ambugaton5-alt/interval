// Lab-only selection for Guitar-TECHS lead and chug. The caller owns the PCM,
// gain, damping and release. This lookup never changes the score or draws RNG.
const tuning = [40, 45, 50, 55, 59, 64];
const position = (s, n, art) => s + '/' + n + '/' + art;
const valid = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;

function unsupported(articulation, reason) {
  return { ok: false, zone: null, articulation, takes: 0, singleTake: false, reason };
}

/** Build once from one original or decoded bank. Both maps use low E = 0.
 * Select an arranger pluck {n, s, fr?, mute?} or specify 'ring' / 'palm'
 * as the second argument when the musical articulation is known directly.
 */
export function createGuitarSelector(bank) {
  if (!Array.isArray(bank?.zones)) throw new TypeError('Expected guitar zones');
  const index = new Map();
  for (const zone of bank.zones) {
    const { str, root, fret, pm = 0 } = zone;
    if (!valid(str, 5) || !valid(root, 127) || !valid(fret, 127) ||
        root !== tuning[str] + fret || (pm !== 0 && pm !== 1)) {
      throw new Error('Invalid Guitar-TECHS position or articulation');
    }
    const articulation = pm ? 'palm' : 'ring';
    const key = position(str, root, articulation);
    // Both source banks have one performance per articulation at each position.
    // Additional layers or takes require a different policy before a comparison.
    if (index.has(key)) throw new Error('Ambiguous guitar recordings at ' + key);
    index.set(key, { ok: true, zone, articulation, takes: 1, singleTake: true, reason: null });
  }

  return function select(event, articulation) {
    const { n, fr, mute = 0 } = event;
    const s = event.str ?? event.s;
    if (articulation === undefined) {
      if (!Number.isFinite(mute) || mute < 0 || mute > 1) return unsupported(null, 'invalid-mute');
      // The arranger writes mute=1 for a dead scratch. Neither map has one.
      // Softer damping below chugZone's 0.7 threshold uses the ringing take.
      articulation = mute === 1 ? 'dead' : mute >= 0.7 ? 'palm' : 'ring';
    }
    if (articulation !== 'ring' && articulation !== 'palm') {
      return unsupported(articulation, 'unsupported-articulation');
    }
    if (!valid(s, 5) || !valid(n, 127)) return unsupported(articulation, 'invalid-position');
    if (fr != null && fr !== n - tuning[s]) return unsupported(articulation, 'fret-mismatch');
    const match = index.get(position(s, n, articulation));
    if (match) return match;
    const other = articulation === 'ring' ? 'palm' : 'ring';
    return unsupported(articulation, index.has(position(s, n, other)) ? 'missing-articulation' : 'missing-position');
  };
}
