// Sixteen bars for the live rhythm section. Count the sixteenths from zero.
// Each bass entry gives slot, MIDI note, touch out of 100 and length in slots.
// Omitting the length gives a ghost with a short gate.
const bpm = 100;
const bars = [];
const events = [];

// A light drag on the backbeat and a little lift into it. Keep the kick and
// bass together through the syncopations. Offsets are fractions of a beat.
const feel = [0, .017, .004, .012, .002, .019, -.004, .012,
              0, .014, .006, .019, .004, .018, -.003, .008];

function bar(name, bass, kicks, snares, hats, colour = []) {
  const start = 4 * bars.length;
  bars.push({ name });
  const pulse = slot => start + slot / 4 + feel[slot];
  for (const [slot, n, touch, length] of bass) {
    const art = length == null ? 'ghost' : 'pluck';
    events.push({
      beat: pulse(slot) + (slot ? .006 : 0), inst: 'bass', k: 'on',
      n, v: touch / 100, art, duration: (length ?? .23) / 4,
    });
  }
  function hit(p, slot, touch) {
    const layback = p === 'S' || p === 'X' ? .015 : 0;
    events.push({ beat: pulse(slot) + layback, inst: 'drums', k: 'hit', p, v: touch / 100 });
  }
  for (const [slot, touch] of kicks) hit('K', slot, touch);
  for (const [slot, touch] of snares) hit('S', slot, touch);
  // Eight closed-hat strokes per bar, leaving holes for open hats and fills.
  hats.forEach((touch, i) => { if (touch) hit('H', i * 2, touch); });
  for (const stroke of colour) hit(...stroke);
}

// Call. Low E jumps an octave just before 2. D and C sharp tumble onto B
// with the kick on 3. Leave beat 4 for a guitar answer.
const call = [
  [0,28,84,1.47], [2,28,33], [3,40,78,1.48],
  [6,38,72,.72], [7,37,61,.76], [8,35,81,2.02],
];
bar('Em7', call,
    [[0,86],[3,69],[8,82]], [[4,80],[9,26],[12,85]],
    [68,39,56,42,65,34,55,44]);

bar('A7', [[0,33,82,3.1],[5,33,34],[6,40,75,1.2],[9,37,64,.86],
           [10,33,77,1.4],[14,31,69,.76],[15,30,60,.68]],
    [[0,84],[6,76],[10,79],[14,57]], [[4,78],[7,32],[12,84]],
    [65,36,52,46,60,42,52,0], [['O',14,45]]);

bar('Em7', [...call.slice(0,3),[6,38,74,1.46],[8,35,78,1.2],
            [10,28,73,1.06],[13,28,32],[14,31,68,1.34]],
    [[0,85],[3,66],[8,81],[10,64]], [[1,24],[4,81],[12,84]],
    [69,43,53,40,63,35,58,45], [['H',11,26]]);

bar('A7', [[0,33,80,1.38],[3,45,74,1.5],[6,43,70,.72],
           [7,42,62,.76],[8,40,79,1.05],[14,35,67,.72],[15,38,74,.62]],
    [[0,84],[3,67],[8,83],[14,65]], [[4,81],[12,82],[13,34]],
    [63,34,54,47,67,0,54,45]);

// Second pass. Keep the bass hook and let the drummer pick up its descent.
bar('Em7', [...call,[11,35,32],[14,28,72,1.25]],
    [[0,88],[3,72],[6,61],[8,84],[14,69]], [[4,83],[9,26],[12,86]],
    [69,42,55,50,65,37,54,49], [['H',13,28]]);

bar('A7', [[0,33,84,2.46],[4,33,32],[6,40,76,1.24],[9,43,73,.76],
           [10,45,81,1.52],[13,43,67,.76],[14,40,72,1.22]],
    [[0,86],[6,79],[10,81]], [[4,82],[7,36],[12,85],[15,29]],
    [66,45,52,44,63,0,59,46], [['O',10,50]]);

bar('Em7', [[0,28,87,1.58],[2,28,39],[3,40,79,1.31],[6,43,75,.76],
            [7,42,67,.74],[8,40,83,1.57],[11,38,71,1.3],[14,35,69,1.18]],
    [[0,89],[3,74],[8,84],[11,71]], [[4,84],[10,26],[12,86]],
    [70,42,58,48,66,38,58,46], [['H',15,24]]);

// Two short punches together. The bassist gets out of the way of the fill.
bar('A7', [[0,33,85,1.22],[3,33,76,1.04],[6,40,78,.81],[8,33,82,1.16]],
    [[0,88],[3,75],[6,77],[8,86]], [[4,81],[12,74],[13,40]],
    [66,39,56,47,64,0,0,0], [['T',14,63],['F',15,68]]);

// The middle opens out into longer notes and a side stick on 2 and 4.
bar('Gmaj7', [[0,31,78,5.7],[7,38,62,1.7],[10,42,70,3.54]],
    [[0,79],[7,57],[10,70]], [],
    [57,0,44,32,52,36,42,0], [['X',4,63],['X',12,68]]);

bar('F#m7', [[0,30,76,4.72],[6,37,66,1.12],[8,40,71,2.14],[14,33,63,1.24]],
    [[0,78],[6,67],[8,73]], [],
    [54,35,45,0,53,34,43,38], [['X',4,60],['X',12,67]]);

bar('Em7', [[0,28,79,5.49],[6,35,68,.85],[7,38,66,.76],[8,40,74,4.45]],
    [[0,80],[6,64],[8,76]], [],
    [59,36,48,33,56,0,46,41], [['X',4,65],['X',12,71]]);

bar('Bm7', [[0,35,80,3.48],[5,35,32],[6,42,70,1.2],[8,38,74,1.18],
            [10,35,73,1.1],[14,38,66,.77],[15,30,67,.64]],
    [[0,81],[6,71],[10,73],[14,66]], [[12,78],[13,42]],
    [62,38,48,44,60,43,52,0], [['X',4,67],['M',14,61],['F',15,71]]);

// Return. Leave the original reply space intact, then climb above the hook.
bar('Em7', call,
    [[0,90],[3,75],[6,64],[8,85]], [[4,86],[9,32],[12,88]],
    [0,43,56,50,69,41,56,47], [['C',0,55]]);

bar('A7', [[0,33,85,2.93],[5,33,36],[6,40,78,1.15],[9,43,70,.72],
           [10,45,82,1.28],[14,49,74,.71],[15,50,70,.63]],
    [[0,87],[6,80],[10,82],[14,68]], [[4,84],[7,34],[12,88]],
    [69,41,55,48,68,46,52,0], [['O',14,51]]);

bar('Em7', [[0,47,82,1.35],[3,43,76,1.58],[6,42,70,.76],[7,40,65,.78],
            [8,28,88,1.58],[10,28,39],[11,35,74,1.37],[14,31,68,1.14]],
    [[0,88],[3,72],[8,89],[11,68]], [[4,86],[9,31],[12,88]],
    [70,45,58,48,68,38,61,45], [['H',13,29]]);

// G to F sharp sets up the low E on the next pass. Stop short of the barline.
bar('A7', [[0,33,84,2.15],[3,45,76,1.38],[6,40,74,.91],
           [8,33,81,1.28],[13,31,65,.71],[14,30,71,.96]],
    [[0,86],[3,72],[6,70],[8,83],[14,68]], [[4,84],[12,82]],
    [67,41,58,45,68,0,51,44]);

events.sort((a, b) => a.beat - b.beat);
export const pocket = { bpm, bars, events };
