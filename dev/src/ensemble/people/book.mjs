// Everything the band has learned from people, in one file: who plays when in a few thousand short scenes, and what was learned from them.
// The file is made on this computer, from scores that may not be passed on (dev/ensemble/written/learn.mjs). It is never part of the app or the repository.
import { Taste, Heard } from './taste.mjs'; import { about, turned, heldOn, sticks } from './pick.mjs';
const MARK = 0x444e4142, VERSION = 1;
/** @param x { scenes, tastes, judges, match, times, forms }, as they were learned */
export function pack({ scenes, tastes, judges, match, times, forms }) {
  let size = 0; for (const s of scenes) for (const p of s.parts) size += p.n.length * 4; const notes = new Int16Array(size); let at = 0;
  const L = scenes.map(turned).map(heldOn).map(sticks).map(s => ({ ...s, how: about(s), parts: s.parts.map(({ n, ...p }) => { const a = at; for (const x of n) { notes.set(x, at); at += 4; } return { ...p, a, z: at }; }) })), head = new TextEncoder().encode(JSON.stringify({ scenes: L, tastes, judges, match, times, forms }));
  const from = 12 + head.length + (head.length % 2), out = new Uint8Array(from + notes.byteLength), v = new DataView(out.buffer); v.setUint32(0, MARK, true); v.setUint32(4, VERSION, true); v.setUint32(8, head.length, true); out.set(head, 12); for (let i = 0; i < notes.length; i++) v.setInt16(from + i * 2, notes[i], true); return out;
}
/** Notes are read when somebody asks for them: a song uses a dozen scenes out of three thousand. */
export function open(data) {
  const u = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength), v = new DataView(u.buffer, u.byteOffset, u.byteLength); if (u.length < 12 || v.getUint32(0, true) !== MARK) throw Error('This isn’t the band’s book.'); if (v.getUint32(4, true) !== VERSION) throw Error('The band’s book was made by another version. Make it again with: node dev/ensemble/written/learn.mjs');
  const n = v.getUint32(8, true), x = JSON.parse(new TextDecoder().decode(u.subarray(12, 12 + n))), from = 12 + n + (n % 2), read = (a, z) => { const out = []; for (let i = a; i < z; i += 4) out.push([v.getInt16(from + i * 2, true), v.getInt16(from + i * 2 + 2, true), v.getInt16(from + i * 2 + 4, true), v.getInt16(from + i * 2 + 6, true)]); return out; };
  for (const s of x.scenes) for (const p of s.parts) { const { a, z } = p; delete p.a; delete p.z; Object.defineProperty(p, 'n', { configurable: true, enumerable: true, get() { const L = read(a, z); Object.defineProperty(p, 'n', { value: L, enumerable: true, writable: true, configurable: true }); return L; } }); }
  const all = (C, o) => Object.fromEntries(Object.entries(o).map(([k, m]) => [k, new C(m)])); return { scenes: x.scenes, tastes: all(Taste, x.tastes), judges: all(Heard, x.judges), match: new Heard(x.match), times: x.times && all(Heard, x.times), forms: x.forms || null };
}
