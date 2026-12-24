// How much light a note gives. a: how loud it is now, 1 at the loudest moment of a hard pluck. t: seconds since the pluck.
// First, is it sounding at all: a steady base for as long as it can be heard, which goes in the last 16 dB. Then how loud: the rest follows loudness. The pluck itself flares for a moment.
export const BASE = .34, EXP = .60, FLARE = .30;
export const heardAt = a => { const x = Math.min(1, Math.max(0, (20 * Math.log10(Math.max(a, 1e-6)) + 50) / 16)); return x * x * (3 - 2 * x); };
export const light = (a, t = 9) => a <= 0 ? 0 : (BASE * heardAt(a) + (1 - BASE) * a ** EXP) * (1 + FLARE * Math.exp(-Math.max(0, t) / .08));
