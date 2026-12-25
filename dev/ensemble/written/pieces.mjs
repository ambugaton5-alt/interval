// Music written by people for whole bands, and who plays what. The scores themselves stay outside the repository.
//   node dev/ensemble/sounds/fetch.mjs --only data-bands,data-written
import path from 'node:path'; import { ROOT } from '../sounds/fetch.mjs';
const IN = process.env.IV_WRITTEN || ROOT, pro = n => path.join(IN, 'data-bands/source/01_annotations_preprocessed/MIDI_aligned/RWC-G', `RWC_G${n}.mid`), free = n => path.join(IN, 'data-written/source/musics', `d_${n}.mid`);
const STRINGS = { kind: 'keys', bank: 'strings', gain: -7, pan: .1, er: .2, room: .8, width: 1.1, eq: [['hp', 220], ['pk', 560, .6, -6], ['pk', 2800, .8, -2], ['lp', 8000]] };
export const PIECES = {
  metal: { file: pro('010'), title: 'Lost in My Dreams', credit: 'RWC Music Database: Music Genre (AIST), CC BY-NC 4.0', style: 'gallop', cast: { bass: [1], gtr: [0], gtrR: [2], gtr2: [4], gtr3: [5] }, skip: [3, 6], play: [[1, 9], [18, 33]], gain: { gtr2: -2, gtr3: -2.5 } }, // 3 and 6 are the singers
  prog: { file: free('map27'), title: 'Dreamcatcher (Black and Blue)', credit: 'Kevin Martins and Jonathan Martins, Freedoom, BSD 3-Clause', style: 'gallop', cast: { bass: [0], gtr: [4], gtrR: [4], gtr2: [1], keys: [3], lead: [5] }, skip: [2, 7], play: [[55, 64]], sound: { gtr2: 'CLEAN' }, desk: { keys: STRINGS }, gain: { gtr2: 8, lead: -4, keys: 4, drums: -1.5, gtr: 1, gtrR: 1 } },
  jazz: { file: pro('033'), title: 'The Ramp', credit: 'RWC Music Database: Music Genre (AIST), CC BY-NC 4.0', style: 'swing', cast: { bass: [1], keys: [0] }, played: true, play: [[0, 26]], gain: { bass: -2 } },
};
