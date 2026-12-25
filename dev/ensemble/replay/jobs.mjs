// Writes the job list for replay.py.   node jobs.mjs <folder of wav + notes.json> <out folder> <jobs.json> <plan> style style ...
import fs from 'node:fs'; import path from 'node:path';
export const SOUND = {
  shuffle: 'Texas blues shuffle, instrumental backing track, live band in a small room, punchy acoustic drum kit with a swinging shuffle, warm electric bass, crunchy tube-amp rhythm guitar, piano, tight and driving, natural dynamics, polished studio recording',
  slowblues: 'slow minor blues in 12/8, instrumental, live band, acoustic drum kit with soft ride cymbal, deep warm electric bass, clean tube-amp electric guitar, Hammond organ, expressive, spacious, natural dynamics, polished studio recording',
  funk: 'tight 1970s funk instrumental, crisp acoustic drum kit with ghost notes, syncopated fingerstyle electric bass, clean scratchy rhythm guitar, electric piano, dry punchy studio recording, deep pocket',
  neosoul: 'neo-soul instrumental, laid-back live drums, round warm electric bass, lush Rhodes electric piano, clean jazzy electric guitar, smooth, intimate, high-quality studio recording',
  rock: 'classic rock instrumental, live band, big natural drum kit, driving electric bass, two crunchy electric guitars, organ, energetic, open, polished studio recording',
  grunge: '1990s alternative rock instrumental, live band, big room drums, thick distorted electric guitars, melodic bass, quiet to loud dynamics, raw but polished studio recording',
  soul68: '1960s soul ballad in 6/8, instrumental, live band, warm drums, round bass, clean tremolo guitar, piano and organ, tender, vintage studio recording',
  swing: 'swing jazz combo, instrumental, acoustic drum kit with ride cymbal, walking upright double bass, acoustic piano, archtop guitar, live room, natural, high-fidelity recording',
  gallop: 'classic heavy metal instrumental, galloping palm-muted twin electric guitars, driving bass guitar, powerful live drums, energetic, clear and punchy modern mix',
  lowriff: 'progressive metal instrumental, tight down-tuned palm-muted electric guitars, growling bass guitar, powerful precise live drums with bright cymbals, polyrhythmic riffs, clear, punchy, modern professional mix',
};
const G = (mode, L, o = {}) => L.flatMap(noise => (o.seeds || [11, 12]).map(seed => ({ id: `${o.tag || mode}-${Math.round(noise * 100)}-${seed}`, mode, noise, seed, steps: 20, ...(o.strength != null ? { strength: o.strength } : {}) })));
export const PLANS = {
  // From close to free. 'words' gives the model only the description and the track's own sound as a starting point.
  sweep: [...G('cover', [.1, .2, .3, .4]), ...G('full', [.3], { tag: 'words', strength: 0 }), ...G('full', [.4], { tag: 'words', strength: 0 }), ...G('full', [.5], { tag: 'words', strength: 0 }), ...G('full', [.6], { tag: 'words', strength: 0 }), ...G('cover', [.2], { tag: 'half', strength: .5 }), ...G('cover', [.35], { tag: 'half', strength: .5 })],
  first: [['cover', 0], ['full', 0], ['cover', .4], ['full', .4], ['full', .65]].map(([mode, noise]) => ({ id: `${mode}-${noise * 100}`, mode, noise, seed: 11, steps: 8 })),
};
if (process.argv[1]?.endsWith('jobs.mjs')) { const [, , IN, OUT, file, plan, ...ids] = process.argv, jobs = ids.map(id => { const j = JSON.parse(fs.readFileSync(path.join(IN, id + '.notes.json'))), six = /soul68|slowblues/.test(id); return { src: path.join(IN, id + '.wav').replaceAll('\\', '/'), out: OUT, name: id, caption: SOUND[id.split('-')[0]], bpm: Math.round(j.bpm), key: j.key || 'N/A', meter: six ? '6' : '4', check: true, takes: PLANS[plan] }; }); fs.writeFileSync(file, JSON.stringify({ model: process.env.MODEL || 'acestep-v15-turbo', jobs }, null, 1)); console.log(jobs.length, 'jobs', jobs.map(j => `${j.name} ${j.key} ${j.bpm}`).join(' | ')); }
