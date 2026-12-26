import { parse, show, mod } from '../kit.js';

// This is the bass written on the chart. It is independent of which three
// strings the player chooses or how the rhythm section embellishes them.
export function bassLine(cols) {
  if (cols.length < 2) return null;
  const pc = n => mod([0,2,4,5,7,9,11][n.letter]+n.acc,12);
  let different = false;
  const line = [];
  for (const {symbol,bass} of cols) {
    const root = /^[A-G][#♯♭b]*/.exec(symbol)?.[0];
    if (!root) return null;
    const written = bass || /\/([A-G][#♯♭b]*)$/.exec(symbol)?.[1];
    const low = parse(written || root), pitch = pc(low);
    if (written && pitch !== pc(parse(root))) different = true;
    const last = line.at(-1);
    const height = last ? last.height + mod(pitch-last.pc+6,12)-6 : 0;
    line.push({ name:show(low), pc:pitch, height });
  }
  return different ? line : null;
}
