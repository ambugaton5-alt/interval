'use strict';
// const { kit } = await require('./engines.cjs').load()   the app's engines and this trial's modules, in Node, unchanged and read only
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.resolve(__dirname, '../../../..'), { pathToFileURL } = require('url');
const FILES = ['dev/src/page/blocks/05-iv-instruments.js', 'dev/src/page/blocks/56-iv-marks.js', 'dev/src/lenses/engine/theory.js', 'dev/src/lenses/engine/fingering.js', 'dev/src/lenses/engine/lenses.js', 'dev/src/fretboard/chords.js', 'dev/src/fretboard/fb-calliper.js', 'dev/src/fretboard/fb-ribbon.js'];
let done; exports.load = async (...mods) => {
  if (!done) { globalThis.window ??= globalThis; globalThis.IL ??= {}; globalThis.localStorage ??= { getItem: () => null, setItem() { throw new Error('the trial must not save into the app'); }, removeItem() {} }; for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); done = true; }
  const out = {}; for (const m of ['kit', ...mods]) out[m] = await import(pathToFileURL(path.join(__dirname, '..', m + '.js')).href); return out;
};
if (require.main === module) exports.load().then(({ kit }) => {
  const k = kit.makeKey('C', 'major'), t = kit.tuningFor('banjo', 'banjoOpenG'); console.log(kit.chordsOf(k, true).map(c => c.roman + ' ' + c.name + ' ' + c.tones.map(x => x.role).join('')).join(' | ')); console.log(kit.chordsOf(kit.makeKey('A', 'harmonicMinor'), true).map(c => c.name).join(' ')); console.log(kit.makeKey('A', 'blues').degrees.map(d => kit.show(d.sp) + ':' + d.label).join(' ')); console.log(t.open.join(), t.starts.join(), t.widths.map(w => w.toFixed(2)).join(), kit.places(t).filter(p => p.s === 0).slice(0, 2)); console.log([1, 3, 6, 8, 10].map(p => kit.nameOf(k, p)).join(' '), '|', [1, 6, 8].map(p => kit.nameOf(kit.makeKey('D', 'minor'), p)).join(' '), '|', globalThis.IntervalChords.voicings('G7', globalThis.IntervalInstruments.current({ instrument: 'guitar', tuning: 'standard' })).length, 'G7 voicings');
});
