// What a note is to the chord and to the scale, as a word and as a color. The colors are the page's own and mean what they mean on the neck:
// red is the root of the chord, blue is home, green is the note that makes the scale what it is. Everything else in the chord is plain, and the rest of the scale is quiet.
import { chord, parseKey, mod } from '../../src/ensemble/theory.mjs'; import { ABOUT } from '../../src/ensemble/modes.mjs';
export const ROLE = { root: 'root of the chord', home: 'home', own: 'the note that makes the scale', tone: 'in the chord', scale: 'in the scale', out: 'outside both', drum: 'a drum' };
/** Light that a note gives off, 0 to 1 for each of red, green and blue. */
export const LIGHT = { root: [1, .30, .10], home: [.25, .47, 1], own: [.16, .86, .47], tone: [1, .80, .52], scale: [.62, .55, .46], out: [.70, .32, .78], drum: [.93, .88, .80] };
const chords = new Map(), keys = new Map(), keep = (M, k, f) => { if (!M.has(k)) { let v = null; try { v = f(); } catch { /* a word nobody knows */ } M.set(k, v); } return M.get(k); };
/** @returns one of ROLE. In a mode whose own note is the seventh or the fourth of everything, the chord still comes first. */
export function roleOf(m, sym, key) {
  if (m == null || typeof m === 'string') return 'drum'; const c = keep(chords, sym, () => chord(sym)), k = keep(keys, key, () => parseKey(key)), pc = mod(m); if (!k) return 'tone'; const own = (ABOUT[k.mode]?.own || []).includes(mod(pc - k.pc)); if (own) return 'own'; if (c && !c.nc && pc === c.root) return pc === k.pc ? 'home' : 'root'; if (pc === k.pc) return 'home'; if (c?.tones?.some(t => t.pc === pc)) return 'tone'; return k.scale.some(s => s.pc === pc) ? 'scale' : 'out';
}
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export function nameOf(m, key) { const k = keep(keys, key, () => parseKey(key)), pc = mod(m), s = k?.scale.find(x => x.pc === pc); if (!s) return NAMES[pc]; const L = 'CDEFGAB'[s.l], d = mod(pc - [0, 2, 4, 5, 7, 9, 11][s.l] + 6) - 6; return L + (d > 0 ? '♯'.repeat(d) : '♭'.repeat(-d)); }
export const pretty = s => String(s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(\d)/g, '♭$1');
/** What to listen for in this scale, in words. */
export const listenFor = key => { const k = keep(keys, key, () => parseKey(key)); return k ? ABOUT[k.mode]?.listen || '' : ''; };
export const ownNote = key => { const k = keep(keys, key, () => parseKey(key)), o = k && ABOUT[k.mode]?.own?.[0]; return o == null || !k ? null : nameOf(k.pc + o, key); };
