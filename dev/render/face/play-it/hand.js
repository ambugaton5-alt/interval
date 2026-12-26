// One home, its third, and one sound to try against them. The scale engine
// supplies the pitches AND their spelling (B in D Dorian, C flat in E flat minor).
import { makeKey, mod, nameOf } from '../kit.js';
import { instrument } from '../model.js';

const colours = {
  major: ['7','major seventh'], minor: ['♭6','flat sixth'], dorian: ['6','bright sixth'],
  phrygian: ['♭2','flat second'], lydian: ['♯4','sharp fourth'], mixolydian: ['♭7','flat seventh'],
  locrian: ['♭5','flat fifth'], harmonicMinor: ['7','major seventh'],
  melodicMinor: ['6','natural sixth'], phrygianDominant: ['♭2','flat second'],
  lydianDominant: ['♯4','sharp fourth'], mixolydianFlat6: ['♭6','flat sixth'],
  majorPentatonic: ['6','sixth'], minorPentatonic: ['5','fifth']
};
export const supports = scale => Object.hasOwn(colours, scale);
export const colour = scale => colours[scale][1];

export function position(st) {
  if (!supports(st.scale) || !st.inst.startsWith('guitar')) return null;
  const it = instrument(st), k = makeKey(st.tonic, st.scale);
  const options = [k.degrees[0], k.degrees.find(d => /3$/.test(d.label)),
    k.degrees.find(d => d.label === colours[st.scale][0])].map(({pc,label}) => {
    const choices = [];
    it.midi.forEach((open,s) => {
      for (let f = Math.max(st.capo || 0,it.starts[s]) + 1; f <= it.frets; f++) {
        const midi = open + f;
        if (mod(midi,12) === pc) choices.push({s,f,midi,name:nameOf(k,pc),degree:label});
      }
    });
    return choices;
  });
  // Prefer three adjacent treble strings, no more than four frets wide.
  // On altered tunings two notes can share a string. Play them separately.
  let best = Infinity, hand = null;
  for (const root of options[0]) for (const third of options[1]) for (const note of options[2]) {
    const three = [root,third,note], strings = three.map(n=>n.s), frets = three.map(n=>n.f);
    const width = Math.max(...frets) - Math.min(...frets), span = Math.max(...strings) - Math.min(...strings);
    if (width > 3 || span > 3) continue;
    const cost = (3-new Set(strings).size)*10 + span*3 + width*2 +
      (it.midi.length-1-Math.max(...strings))*2 + Math.abs(7-root.f)*.6 +
      (root.midi > third.midi ? 3 : 0) + (note.midi < root.midi ? 1 : 0);
    if (cost < best) { hand = three; best = cost; }
  }
  return hand;
}

export function view(hand, turn) {
  if (turn === 2) return [];
  return hand.map((n,i) => {
    const waits = turn === 1 && i !== 0;
    return { ...n, role: ['home','tone','colour'][i], label:n.name, solid:!waits, waits,
      sub:null, finger:null, hue:null, dim:false, homeCue:false, ring:null };
  });
}
