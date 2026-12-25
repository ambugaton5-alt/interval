// Keyboards for finished tracks on a PC that has the recordings: the full grand, the electric piano through a Fender amp, and organ drawbars by style.
// `touch` is how hard the keys are struck, which changes the colour and not the loudness. Drawbars run from the lowest pipe to the highest, 0 to 8.
const EP = (drive, o = {}) => ({ rig: { alt: 'twin', drive, was: 'dry', pre: [['hp', 60]], post: [['hp', 80], ['lp', 7500]] }, touch: 1.4, eq: [['hp', 110], ['pk', 300, .7, -3]], ...o });
const GRAND = { bank: 'piano+', eq: [['hp', 150], ['pk', 430, .5, -6], ['pk', 1900, .7, 2.5], ['hs', 3600, .7, 5]], lift: -2 };
export const KEYS = {
  piano: { ...GRAND, touch: 1.15 }, ep: EP(1), organ: { bars: [8, 8, 8, 0, 0, 0, 0, 0, 5], push: 1.8 },
  by: { shuffle: { piano: { ...GRAND, touch: 1.45 } }, swing: { piano: { ...GRAND, touch: 1.2 } }, funk: { ep: EP(1.8, { touch: 1.6 }) }, neosoul: { ep: EP(.9, { touch: 1.35 }) },
    slowblues: { organ: { bars: [8, 8, 8, 6, 0, 0, 0, 0, 4], push: 2.4 } }, rock: { organ: { bars: [8, 8, 8, 8, 4, 0, 0, 0, 3], push: 3.2 } }, gospel: { organ: { bars: [8, 8, 8, 0, 0, 0, 0, 4, 8], push: 2 } } },
};
