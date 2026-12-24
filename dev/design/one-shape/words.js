/* One Shape · what it says. Every line is worked out from the move just made: what happened, then why.
   globalThis.OneShape.words */
(function (G) {
  'use strict';
  const { spell, nameOf, note, mod, isRun, label, Q } = G.OneShape.theory;
  const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const NTH = ['', 'root', '2nd', '3rd', '4th', '5th', '6th', '7th'], STEP = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
  const cap = s => s[0].toUpperCase() + s.slice(1), num = n => COUNT[n] || String(n), frets = n => `${num(n)} fret${n === 1 ? '' : 's'}`;
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const uniq = a => [...new Set(a)];

  const full = (T, st) => { const t = T.title(st); return t.over ? t.over : t.word ? `${t.root} ${t.word}` : t.odd ? `${t.root} with ${st.tones.slice(1).map((x, i) => label(st.degs[i + 1], x)).join(', ')}` : `${t.root}${t.say === 'major' && st.tones.length === 3 ? '' : t.sfx.length < 3 && st.tones.length === 3 ? ' ' + t.say : t.sfx}`; };
  const short = (T, st) => { const t = T.title(st); return t.word ? `${t.root} ${t.word}` : t.root + t.sfx; };
  const keyName = k => `${nameOf(k.note)} ${k.minor ? 'minor' : 'major'}`;
  const tones = st => st.tones.map((t, i) => nameOf(spell(st.note, st.degs[i], t)));
  const triad = (T, st, d) => { const c = T.inKey(st.key, d, [1, 3, 5]); return c.degs.map((g, i) => nameOf(spell(c.note, g, c.tones[i]))); };

  /* the question a choice opens with */
  function ask(T, st) {
    const me = short(T, st);
    if (st.keep === 'shape') return isRun(st.hold) ? 'Drag it across the strings. Every place it bends, a string is to blame. Which one?' : 'Drag it up one string. What’s the chord called now?';
    if (st.keep === 'notes') return isRun(st.hold) ? `Slide along the neck. Where does ${me} go next?` : `Slide along the neck. Where else is ${me} hiding?`;
    if (st.keep === 'key') return isRun(st.hold) ? `Slide to the next note of ${keyName(st.key)} and start from there. What changes?` : `Slide up to the next chord in ${keyName(st.key)}. Which note has to bend?`;
    if (st.keep === 'hand') return st.hold === 'scale' ? 'Change the chord and watch the scale. Which notes light up?' : `Change chord and leave your hand where it is. How little can you move?`;
    return 'Pull any note one fret, up or down. What did it turn into?';
  }
  /* what players call this way of moving */
  const CALLED = {
    shape: { chord: 'movable chords', triad: 'movable shapes', seventh: 'movable chords', penta: 'boxes', scale: 'patterns' },
    notes: { chord: 'CAGED', triad: 'inversions', seventh: 'CAGED', penta: 'the five boxes', scale: 'the seven positions' },
    key: { chord: 'harmonizing the scale', triad: 'harmonizing the scale', seventh: 'harmonizing the scale', penta: 'relative pentatonics', scale: 'modes, three notes a string' },
    hand: { chord: 'staying in position', triad: 'voice leading', seventh: 'staying in position', penta: 'following the changes', scale: 'targeting chord tones' },
    rest: { chord: 'altering a chord', triad: 'altering a chord', seventh: 'altering a chord', penta: 'altering a scale', scale: 'parallel modes' },
  };
  const called = st => CALLED[st.keep][st.hold];

  const bentRun = (a, b) => { const l = b.tones.map((t, j) => [b.degs[j], t - a.tones[j]]).filter(x => x[1]), by = l.length && l[0][1]; return !l.length || l.length > 3 || l.some(x => x[1] !== by) ? '' : ` The ${list(l.map(x => NTH[x[0]]))} ${by < 0 ? 'dropped' : 'rose'} ${Math.abs(by) === 1 ? 'a fret' : frets(Math.abs(by))}.`; };

  /* what just happened, and why */
  function tell(T, a, b, how) {                                             // how: { du, ds, pairs, straight }
    const A = short(T, a), B = full(T, b), pairs = how.pairs, run = isRun(b.hold);
    if (b.keep === 'shape') {
      const n = Math.abs(how.du), dir = how.du > 0 ? 'up' : 'down';
      if (how.ds) {
        const s = Math.abs(how.ds), way = how.ds > 0 ? 'up' : 'down', bent = pairs.filter(p => T.slip[p.b.s] !== T.slip[p.a.s]).length;
        if (how.straight) return `Straightened out, the shape never changes: ${B} is ${A}, moved ${way} ${s === 1 ? 'one string' : num(s) + ' strings'}.`;
        const also = n ? ` and ${frets(n)} ${dir}` : '';
        if (!bent) return `Same shape, ${s === 1 ? 'one string' : num(s) + ' strings'} ${way}${also}: ${B}.${n ? '' : s === 1 ? ` These strings are a fourth apart, so the ${run ? 'scale' : 'chord'} moved a fourth.` : ''}`;
        const many = bent === 1 ? 'One note' : cap(num(bent)) + ' notes';
        return how.ds > 0 ? `Still the same shape: ${B}. ${many} went a fret further, because the two thinnest strings are tuned a fret low.` : `Still the same shape: ${B}. ${many} came back a fret, now that ${bent === 1 ? 'it’s' : 'they’re'} off the thin strings.`;
      }
      if (n === 12) return `${cap(num(12))} frets ${dir}, and it’s ${B} again. The whole neck repeats from fret 12.`;
      return `${cap(frets(n))} ${dir}: ${B}. Every note moved alike, so only the root is new.`;
    }
    if (b.keep === 'notes') {
      const stay = pairs.filter(p => p.a.p === p.b.p && p.a.s === p.b.s).length, all = T.lay(b).filter(x => x.ok), low = nameOf(spell(b.note, b.degs[all[0].j], b.tones[all[0].j]));
      const join = stay ? ` ${cap(num(stay))} note${stay === 1 ? ' is' : 's are'} in both places. That’s where they join.` : '';
      return run ? `Still ${B}, now starting from ${low}.${join}` : `Still ${B}: ${list(tones(b))}, with ${low} at the bottom.${join}`;
    }
    if (b.keep === 'key') {
      const key = keyName(b.key), d = T.degreeOf(b);
      if (b.hold === 'scale') return d === 0 ? `Home again: ${B}.` : `${B}: the same seven notes as ${key}, starting from ${nameOf(b.note)}.${bentRun(a, b)}`;
      const flex = b.tones.map((t, j) => ({ j, by: t - a.tones[j] })).filter(x => x.by && a.tones.length === b.tones.length), place = `${B}, the ${STEP[d]} chord in ${key}.`;
      if (b.hold === 'penta') return flex.length ? `${B}. It changed shape because the ${STEP[d]} chord in ${key} is ${b.tones.includes(4) ? 'major' : 'minor'}.` : `${B}. Same shape, because both chords are ${b.tones.includes(4) ? 'major' : 'minor'}.`;
      if (!flex.length) return `${place} Nothing had to bend: every note landed inside the key.`;
      const f = flex[0], is = nameOf(spell(b.note, b.degs[f.j], b.tones[f.j])), not = nameOf(spell(b.note, b.degs[f.j], a.tones[f.j])), ord = NTH[b.degs[f.j]];
      return flex.length === 1 ? `${place} The ${ord} ${f.by < 0 ? 'dropped' : 'rose'} a fret, because this key has ${is}, not ${not}.` : `${place} The ${list(flex.map(x => NTH[b.degs[x.j]]))} moved, to stay inside the key.`;
    }
    if (b.keep === 'hand') {
      if (b.hold === 'scale') { const c = T.title(b), n = triad(T, b, b.chord); return `The scale hasn’t moved. ${c.root}${c.sfx} is ${list(n)}, and it was in there all along.`; }
      const pc = (st, w) => uniq(w.map(p => mod(p.p, 12))), from = pc(a, T.lay(a).filter(x => x.ok)), to = pc(b, T.lay(b).filter(x => x.ok)), nm = (st, p) => { const j = st.tones.findIndex(t => mod(st.root + t, 12) === p); return nameOf(spell(st.note, st.degs[j], st.tones[j])); };
      const same = to.filter(p => from.includes(p)).map(p => nm(b, p)), out = from.filter(p => !to.includes(p)), inn = to.filter(p => !from.includes(p)), S = short(T, b);
      if (!inn.length) return `${B}: the very same notes, with a new root.`;
      const near = out.map(o => { const i = inn.slice().sort((x, y) => Math.abs(mod(x - o + 6, 12) - 6) - Math.abs(mod(y - o + 6, 12) - 6))[0]; return { o: nm(a, o), i: nm(b, i) }; }), stay = same.length ? `${list(same)} ${same.length > 1 ? 'stay' : 'stays'}` : '';
      if (inn.length === 1 && out.length === 1) return `Only one note changes: ${near[0].o} becomes ${near[0].i}, and ${A} is ${run ? 'now ' : ''}${S}.${run ? '' : ` ${stay}.`}`;
      if (b.hold === 'triad') return `${A} to ${S}: ${stay ? stay + ', ' : ''}${list(pairs.filter(p => p.a.p !== p.b.p).map(p => `${p.a.name} goes to ${p.b.name}`))}.`;
      return same.length ? `${A} to ${S}. They share ${list(same)}, and everything else is close by.` : `${A} to ${S}. No notes in common, so this one is all hand.`;
    }
    const p = how.moved, by = how.by, up = by > 0, was = p ? NTH[a.degs[p.a.j]] : 'note', same = mod(a.root, 12) === mod(b.root, 12), also = T.also(b);
    const what = `The ${was} ${up ? 'rose' : 'dropped'} ${Math.abs(by) === 1 ? 'a fret' : frets(Math.abs(by))} and everything else stayed: ${full(T, b)}.`;
    if (T.title(b).odd) return `The ${was} ${up ? 'rose' : 'dropped'} ${Math.abs(by) === 1 ? 'a fret' : frets(Math.abs(by))}. There’s no common name for this one, so trust your ear.`;
    if (!same) return `${what} The root is somewhere else now: ${nameOf(b.note)}.`;
    return also.length ? `${what} The same notes also spell ${list(also.slice(0, 3))}.` : what;
  }

  /* places to start, each one a question worth playing with */
  const START = [
    { q: 'How many shapes are the open chords?', st: { hold: 'chord', keep: 'shape', root: 'E', sfx: '', grip: '022100' } },
    { q: 'Why doesn’t D look like A?', st: { hold: 'chord', keep: 'shape', root: 'A', sfx: '', grip: 'x02220' } },
    { q: 'Where are all the C chords?', st: { hold: 'chord', keep: 'notes', root: 'C', sfx: '', grip: 'x32010' } },
    { q: 'Which chords belong together?', st: { hold: 'triad', keep: 'key', root: 'C', sfx: '', grip: '875xxx' } },
    { q: 'How little can your hand move?', st: { hold: 'triad', keep: 'hand', root: 'C', sfx: '', grip: 'xxx553' } },
    { q: 'What can one fret do?', st: { hold: 'triad', keep: 'rest', root: 'C', sfx: '', grip: 'xx555x', any: 1 } },
    { q: 'Why are there seven scale patterns?', st: { hold: 'scale', keep: 'key', root: 'G', fret: 3 } },
    { q: 'Which notes fit the chord right now?', st: { hold: 'scale', keep: 'hand', root: 'C', fret: 8 } },
  ];
  G.OneShape.words = { ask, called, tell, full, short, keyName, tones, START, NTH, list, num };
})(globalThis);
