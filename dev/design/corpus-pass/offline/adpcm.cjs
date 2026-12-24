// IMA ADPCM, 4 bits a sample, mono: about a quarter of the size of 16-bit audio and fine for listening on a phone.
// encode(Int16Array) -> Buffer. The page decodes with the same tables (see make.mjs).
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const INDEX = [-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8];
function encode(x) {
  const out = Buffer.alloc(4 + Math.ceil(x.length / 2));
  out.writeUInt32LE(x.length, 0);
  let pred = 0, idx = 0;
  for (let i = 0; i < x.length; i++) {
    const step = STEP[idx];
    let diff = x[i] - pred, code = 0;
    if (diff < 0) { code = 8; diff = -diff; }
    let delta = step >> 3;
    if (diff >= step) { code |= 4; diff -= step; delta += step; }
    if (diff >= step >> 1) { code |= 2; diff -= step >> 1; delta += step >> 1; }
    if (diff >= step >> 2) { code |= 1; delta += step >> 2; }
    pred = code & 8 ? pred - delta : pred + delta;
    pred = Math.max(-32768, Math.min(32767, pred));
    idx = Math.max(0, Math.min(88, idx + INDEX[code]));
    out[4 + (i >> 1)] |= i & 1 ? code << 4 : code;
  }
  return out;
}
module.exports = { encode, STEP, INDEX };
