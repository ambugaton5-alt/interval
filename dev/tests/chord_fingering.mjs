// A grip keeps one fingering for a whole chart. The fingers a lesson wrote stand; the chord book's grips keep theirs or
// take the other taught fingering when that leaves the hand in place.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = file => fs.readFileSync(new URL('../../dev/src/'+file, import.meta.url), 'utf8');
const w = {console, document:{head:{appendChild(){}}, createElement:() => ({style:{}, setAttribute(){}})}};
w.window = w;
vm.runInNewContext(read('page/blocks/05-iv-instruments.js')+'\n'+read('fretboard/chords.js'), w);
const {IntervalChords:book, IntervalInstruments:instruments} = w;
const guitar = instruments.current({instrument:'guitar', tuning:'standard'});
const inHand = instruments.current.bind(instruments);
let held = guitar;
instruments.current = query => query ? inHand(query) : held;

const digits = g => g.fingers.join('');
const frets = g => g.frets.map(f => f ?? 'x').join('.');
const chart = (symbols, near) => book.optimizeFingering(symbols.map(s => book.fwVoice(s, near)), {loop:true});
const fingersOf = symbols => Object.fromEntries(chart(symbols).map((g, i) => [symbols[i], digits(g)]));
const loops = ['A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7','G D Em C','C G Am F','Am F C G','A D E','Em G D A','Dm7 G7 Cmaj7 A7',
  'E5 A5 B5 A5','F#m7 B7 Emaj7 C#m7','Bb Gm Eb F','C C/B Am C/G F','Bm7b5 E7 Am Am7'].map(s => s.split(' '));

test('the open chords keep the fingers lessons teach', () => {
  const taught = {C:'032010', D:'000132', Em:'012000', G:'210003', A:'001230', Am:'002310', E:'023100', A7:'002030', D7:'000213', E7:'020100'};
  for (const [symbol, want] of Object.entries(taught)) assert.equal(digits(book.fwVoice(symbol)), want, symbol);
  assert.deepEqual(fingersOf(loops[0]), {A7:'002030', D7:'000213', E7:'020100'});
  assert.deepEqual(fingersOf(loops[1]), {G:'210003', D:'000132', Em:'012000', C:'032010'});
});

test('a change that lifts or adds one finger leaves the others where they are', () => {
  for (const [from, to, before, after] of [
    ['Em','Em7','012000','010000'], ['D','D6','000132','000102'], ['C','Cadd9','032010','032040'], ['G','G6','210003','210000'],
    ['A','A7','001230','001030'], ['E','Em','023100','023000'], ['Am','Asus2','002310','002300'], ['A7sus4','Asus4','001030','001230'],
  ]) assert.deepEqual(fingersOf([from, to]), {[from]:before, [to]:after});
  // Fingers a lesson wrote are not the book's to change.
  const lesson = ['A','A7'].map(s => ({...book.fwVoice(s), other:undefined}));
  assert.equal(digits(book.optimizeFingering(lesson, {loop:true})[1]), '002030');
});

test('a chart prints one fingering for each grip, at the lowest cost', () => {
  let free = 0;
  for (const [instrument, tuning] of [['guitar','standard'],['guitar','dropD'],['ukulele','ukuleleHighG'],['banjo','banjoOpenG']]) {
    held = inHand({instrument, tuning});
    for (const near of [null,[5,9]]) for (const loop of loops) {
      const written = loop.map(s => book.fwVoice(s, near));
      if (written.some(g => !g)) continue;
      const out = book.optimizeFingering(written, {loop:true}), seen = new Map(), where = [tuning, near, loop].join(' ');
      out.forEach((g, i) => {
        assert.equal(seen.get(frets(g)) ?? digits(g), digits(g), where);
        seen.set(frets(g), digits(g));
        if (written[i].authored) assert.ok([digits(written[i]), written[i].other?.join('')].includes(digits(g)), where);
        else if (g.opt.changed) free++;
      });
      const cost = seq => seq.reduce((sum, g, i) => {
        const from = seq.at(i-1);
        return sum+book.transitionCost(from.frets, from.fingers, g.frets, g.fingers).cost;
      }, 0);
      // The default fingers are always allowed and cost nothing in comfort.
      const plain = written.map(g => ({...g, fingers:[...(written.find(h => h.authored && frets(h) === frets(g)) ?? g).fingers]}));
      assert.ok(cost(out) <= cost(plain)+1e-6, where);
    }
  }
  held = guitar;
  assert.ok(free, 'no computed grip was ever re-fingered');
});

test('a long song of different chords in an open tuning is fingered at once', () => {
  held = inHand({instrument:'guitar', tuning:'openD'});
  const song = Array.from({length:48}, (_, i) => ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][i*7%12]+['','m','7','m7','maj7','sus4','6','add9'][(i*5+(i/12|0))%8]);
  const written = song.map(s => book.fwVoice(s)).filter(Boolean);
  assert.ok(new Set(written.map(frets)).size > 30, 'not enough different grips');
  const start = performance.now();
  book.optimizeFingering(written, {loop:true});
  const took = performance.now()-start;
  held = guitar;
  assert.ok(took < 500, took.toFixed()+' ms');
});

test('the Chord book still re-fingers the grip in hand for the chord beside it', () => {
  const [g, c] = ['G','C'].map(s => book.fwVoice(s));
  assert.equal(digits(book.optimizeForContext(g, {next:c})), '320004');
});

test('a computed grip starts with the index on its lowest fret', () => {
  let count = 0;
  for (const symbol of ['A5','C','Dm','G7','Fmaj7']) {
    const all = book.voicings(book.parse(symbol), book.inst());
    for (const family of all.fams) for (const row of family.rows) for (const g of row.grips) {
      if (g.authored || !g.fingers.some(n => n > 0)) continue;
      const low = Math.min(...g.frets.filter(f => f > 0));
      assert.ok(g.frets.some((f, s) => f === low && g.fingers[s] === 1), symbol+' '+frets(g)+' '+digits(g));
      count++;
    }
  }
  assert.ok(count > 100);
});
