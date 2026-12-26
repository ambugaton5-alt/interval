// The one place where the trial asks the app's engines a musical question. Everything else asks here, so every view agrees. No page code: it runs in Node too (tools/engines.cjs loads the engines there).
const G = globalThis, IL = G.IL, T = IL.T, F = IL.F;
export const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), keyOf = (s, f) => s * 32 + f, once = f => { const m = new Map(); return (...a) => { const k = JSON.stringify(a); if (!m.has(k)) { if (m.size > 400) m.clear(); m.set(k, f(...a)); } return m.get(k); }; };
export { T, F, IL };
export const INSTRUMENTS = ['guitar', 'guitar7', 'guitar8', 'bass', 'ukulele', 'banjo'];
// Scales in the app's own order and groups. Blues is ours: the app understands the word but has no such scale to give.
export const SCALES = [['major', 'Major', 'Major and minor'], ['minor', 'Natural minor', 'Major and minor'], ['dorian', 'Dorian', 'Modes'], ['phrygian', 'Phrygian', 'Modes'], ['lydian', 'Lydian', 'Modes'], ['mixolydian', 'Mixolydian', 'Modes'], ['locrian', 'Locrian', 'Modes'], ['harmonicMinor', 'Harmonic minor', 'Minor variants'], ['melodicMinor', 'Melodic minor', 'Minor variants'], ['phrygianDominant', 'Phrygian dominant', 'Minor variants'], ['majorPentatonic', 'Major pentatonic', 'Five and six notes'], ['minorPentatonic', 'Minor pentatonic', 'Five and six notes'], ['blues', 'Blues', 'Five and six notes']].map(([id, name, group]) => ({ id, name, group }));
const BLUES = { id: 'blues', name: 'Blues', steps: [0, 3, 5, 6, 7, 10], letters: [0, 2, 3, 4, 4, 6], family: 'blues', quality: 'min' }, NAT = [0, 2, 4, 5, 7, 9, 11], MAJOR = NAT;
// The app's Mode ruler turns four parent scales round, each begun on every one of its seven notes: 28 modes. Ten of them are in the list above. The other eighteen are here, and are reached from Compare. words is the name in a running sentence.
export const FAMILIES = [['major', MAJOR, ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'locrian']], ['melodicMinor', [0, 2, 3, 5, 7, 9, 11], ['melodicMinor', 'dorianFlat2', 'lydianAugmented', 'lydianDominant', 'mixolydianFlat6', 'locrianNatural2', 'altered']], ['harmonicMinor', [0, 2, 3, 5, 7, 8, 11], ['harmonicMinor', 'locrianNatural6', 'ionianSharp5', 'dorianSharp4', 'phrygianDominant', 'lydianSharp2', 'alteredFlatFlat7']], ['harmonicMajor', [0, 2, 4, 5, 7, 8, 11], ['harmonicMajor', 'dorianFlat5', 'phrygianFlat4', 'lydianFlat3', 'mixolydianFlat2', 'lydianAugmentedSharp2', 'locrianFlatFlat7']]].map(([id, steps, modes]) => ({ id, steps, modes }));
export const MODES = [['dorianFlat2', 'Dorian ♭2'], ['lydianAugmented', 'Lydian augmented'], ['lydianDominant', 'Lydian dominant'], ['mixolydianFlat6', 'Mixolydian ♭6'], ['locrianNatural2', 'Locrian natural 2'], ['altered', 'Altered'], ['locrianNatural6', 'Locrian natural 6'], ['ionianSharp5', 'Ionian ♯5'], ['dorianSharp4', 'Dorian ♯4'], ['lydianSharp2', 'Lydian ♯2'], ['alteredFlatFlat7', 'Altered ♭♭7'], ['harmonicMajor', 'Harmonic major'], ['dorianFlat5', 'Dorian ♭5'], ['phrygianFlat4', 'Phrygian ♭4'], ['lydianFlat3', 'Lydian ♭3'], ['mixolydianFlat2', 'Mixolydian ♭2'], ['lydianAugmentedSharp2', 'Lydian augmented ♯2'], ['locrianFlatFlat7', 'Locrian ♭♭7']].map(([id, name]) => ({ id, name }));
const MINE = { blues: BLUES }; for (const f of FAMILIES) f.modes.forEach((id, i) => { const m = MODES.find(x => x.id === id), steps = f.steps.map((_, k) => mod(f.steps[(i + k) % 7] - f.steps[i], 12)); if (m) MINE[id] = { id, name: m.name, steps, letters: [0, 1, 2, 3, 4, 5, 6], family: f.id, quality: steps[2] === 3 ? 'min' : 'maj' }; });
const WORDS = Object.fromEntries([...SCALES, ...MODES].map(({ id, name }) => [id, id === 'minor' ? 'minor' : /^(Dorian|Phrygian|Lydian|Mixolydian|Locrian|Ionian)/.test(name) ? name : name.toLowerCase()]));
export const scaleWords = id => WORDS[id], keyWords = key => show(key.tonic) + ' ' + WORDS[key.scale.id];      // 'C major', 'A melodic minor', 'B Locrian natural 2'

export const parse = name => T.parseNote(String(name).replace(/s$/, '#')).sp;                                   // 'Fs', 'F#', 'F♯', 'Bb'
export const ascii = sp => 'CDEFGAB'[sp.letter] + (sp.acc > 0 ? 's'.repeat(sp.acc) : 'b'.repeat(-sp.acc));      // for addresses and state.tonic
export const show = sp => T.spName(sp);                                                                        // for eyes: 'F♯'
export const pcOf = sp => T.pcOf(sp);

// { tonic, scale, tpc, degrees: [{ i, sp, pc, step, family, label }], byPc, has(pc) }
export const makeKey = once((tonic, scale) => {
  const sp = parse(tonic), own = MINE[scale]; if (!own) return T.makeKey(sp, scale); const tpc = pcOf(sp);
  const degrees = own.steps.map((step, i) => { const family = own.letters[i], letter = mod(sp.letter + family, 7), pc = mod(tpc + step, 12), diff = step - MAJOR[family]; return { i, sp: { letter, acc: mod(pc - NAT[letter] + 6, 12) - 6 }, pc, step, family, label: (diff < 0 ? '♭'.repeat(-diff) : '♯'.repeat(diff)) + (family + 1) }; }), byPc = new Map(degrees.map(d => [d.pc, d]));
  return { tonic: sp, scale: own, tpc, degrees, byPc, flatKey: own === BLUES || degrees.some(d => d.sp.acc < 0), has: pc => byPc.has(mod(pc, 12)) };
});
// One spelling rule everywhere, the app's own core rule: a note outside the key keeps the letter its distance from home asks for.
const OUT = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], OUTNAME = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
export function spell(key, pc) { pc = mod(pc, 12); const d = key.byPc.get(pc); if (d) return d.sp; const letter = mod(key.tonic.letter + OUT[mod(pc - key.tpc, 12)], 7); return { letter, acc: mod(pc - NAT[letter] + 6, 12) - 6 }; }
export const nameOf = (key, pc) => show(spell(key, pc)), degreeOf = (key, pc) => key.byPc.get(mod(pc, 12))?.label ?? OUTNAME[mod(pc - key.tpc, 12)];
export const octaveOf = (midi, sp) => Math.floor((midi - NAT[sp.letter] - sp.acc) / 12) - 1;

// The app's tuning object, for all 32 tunings (IL.T.makeTuning knows only nine).
export const tuningFor = once((instrument, tuning, capo = 0) => {
  const i = G.IntervalInstruments.current({ instrument, tuning, capo }), t = i.tuning, openSp = t.notes.map(x => T.parseNote(x.replace(/\d/, '')).sp), a = sp => T.spName(sp).replace('♯', '#').replace('♭', 'b');
  return { id: t.id, name: t.name, family: i.family, reentrant: !!t.reentrant, n: t.midi.length, frets: i.frets, capo, starts: t.starts.slice(), open: t.midi.slice(), sounding: t.open.slice(), openSp, notes: t.midi.map((m, s) => a(openSp[s]) + T.octaveOf(m, openSp[s])), widths: i.widths.slice(), gauges: i.tuning, raw: i };
});
export const low = (tun, s) => Math.max(tun.capo || 0, tun.starts[s] || 0), midiAt = (tun, s, f) => tun.open[s] + f, playable = (tun, s, f) => s >= 0 && s < tun.n && f >= low(tun, s) && f <= tun.frets;
export const places = tun => { const out = []; for (let s = 0; s < tun.n; s++) for (let f = low(tun, s); f <= tun.frets; f++) out.push({ s, f, midi: midiAt(tun, s, f), pc: mod(midiAt(tun, s, f), 12) }); return out; };

// The seven chords of the key. Five and six note keys borrow the parent major or minor.
const Q3 = { '4,7': 'maj', '3,7': 'min', '3,6': 'dim', '4,8': 'aug' }, S3 = { maj: '', min: 'm', dim: '°', aug: '+' }, S7 = { 'maj+11': 'maj7', 'maj+10': '7', 'min+10': 'm7', 'min+11': 'm(maj7)', 'dim+10': 'm7♭5', 'dim+9': '°7', 'aug+11': '+maj7', 'aug+10': '+7' }, R7 = { maj7: 'maj7', 7: '7', m7: '7', 'm(maj7)': '(maj7)', 'm7♭5': 'ø7', '°7': '°7', '+maj7': '+maj7', '+7': '+7' }, ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const ROLE = { 0: 'R', 3: '♭3', 4: '3', 6: '♭5', 7: '5', 8: '♯5', 9: '♭♭7', 10: '♭7', 11: '7' };
export const parent = key => key.degrees.length === 7 ? key : T.makeKey(key.tonic, key.scale.quality === 'min' ? 'minor' : 'major');
// { deg, root: sp, pc, name: 'G7', roman: 'V7', quality, symbol: '7', tones: [{ pc, sp, name, semis, role: 'R' }] }
export const chordOf = (key, deg, sevenths = false) => {
  const k = parent(key), at = n => k.degrees[mod(deg + n, 7)], root = at(0), semis = n => mod(at(n).pc - root.pc, 12), quality = Q3[semis(2) + ',' + semis(4)] || 'maj', symbol = sevenths ? S7[quality + '+' + semis(6)] : S3[quality], upper = quality === 'maj' || quality === 'aug';
  const roman = (upper ? ROMAN[deg] : ROMAN[deg].toLowerCase()) + (sevenths ? R7[symbol] : quality === 'dim' ? '°' : quality === 'aug' ? '+' : '');
  return { deg, root: root.sp, pc: root.pc, name: show(root.sp) + symbol, roman, quality, symbol, tones: [0, 2, 4, ...(sevenths ? [6] : [])].map(n => ({ pc: at(n).pc, sp: at(n).sp, name: show(at(n).sp), semis: semis(n), role: ROLE[semis(n)] ?? '?' })) };
};
export const chordsOf = (key, sevenths) => ROMAN.map((_, d) => chordOf(key, d, sevenths));
// Is the scale its five-note core plus exactly two colour notes? Only then can the core be marked inside it.
export function core(key) { const steps = key.scale.quality === 'min' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], pcs = new Set(steps.map(s => mod(key.tpc + s, 12))), two = [...pcs].every(p => key.has(p)) && key.degrees.length === pcs.size + 2; return { pcs, two }; }
// Which of the seven step colours goes with 3, ♭3, ♯4 or a 9th.
export const hueOf = degree => { const n = +(/\d+/.exec(degree)?.[0] ?? 0); return Math.max(2, (n - 1) % 7 + 1); };
