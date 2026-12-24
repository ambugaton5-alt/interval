// Guitar amps for finished tracks on a PC that has the captures. The live band has one clean amp and one driven one for most styles.
// These add what lies between: a blues amp on the edge of breaking up, two different cleans, a seventies stack. `drive` is how hard the guitar pushes the amp.
// Loudness is matched to the amp each one replaces (studio-rig-level.mjs).
const low = [['hp', 70]], open = [['hp', 85], ['lp', 9500]], cut = [['hp', 90], ['pk', 330, .9, -1.6], ['lp', 8200]];
// The same playing through these amps and through a real miked one (Guitar-TECHS, player 2) differed most at 2 kHz, where ours had about 10 dB too much, and around
// 650 Hz, where the cleans had 7 to 10 dB too little. Together that is a nasal honk. These go a little over half of the way: one reference amp is not the only right answer.
const VOICE = { twin: [['pk', 640, .8, 4], ['pk', 1850, .9, -6], ['pk', 4200, 1, -2.5]], jazz: [['pk', 700, .7, 5.5], ['pk', 2000, 1, -4.5], ['hs', 3200, .7, 3]], texas: [['pk', 1900, .8, -5]], texas2: [['pk', 1950, .8, -5.5]], dumble: [['pk', 1900, .8, -5]] };
const R = (alt, drive, o = {}) => { const { post = open, ...rest } = o; return { alt, drive, pre: low, ...rest, post: [...post, ...(VOICE[alt] || [])] }; };
export const GTR_RIG = {
  shuffle: { gtr: R('texas', 1), gtr2: R('texas2', 1), lead: R('texas2', 1.7, { post: cut }) },
  slowblues: { gtr: R('twin', .8), lead: R('dumble', 1.2, { post: cut }) },
  funk: { gtr: R('jazz', 1), gtr2: R('twin', 1), lead: R('texas2', 1.2) },
  soul68: { gtr: R('twin', .8), gtr2: R('texas', 1), lead: R('texas', 1.9) },
  neosoul: { gtr: R('jazz', .8), gtr2: R('twin', .9), lead: R('dumble', .7) },
  rock: { gtr: R('stack', 1.2, { post: cut }), gtr2: R('texas2', 1.5), lead: R('stack', 2.6, { post: cut }) },
  grunge: { gtr: R('jvm3', 1, { post: cut }), gtr2: R('jazz', .9), lead: R('jvm4', 1, { post: cut }) },
};
