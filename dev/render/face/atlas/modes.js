// These are views of the ruler. Keep the scale ids (engine) distinct from
// the words (glossary). The current key belongs to the player.
import { makeKey, show } from '../kit.js';

export const modes = {
  'harmonic-minor': 'harmonicMinor', 'melodic-minor': 'melodicMinor',
  'phrygian-dominant': 'phrygianDominant', 'lydian-dominant': 'lydianDominant',
  'altered-scale': 'altered', 'parent-scale': 'dorian', 'colour-note': 'dorian',
  'scale-degree': 'major', 'degree-names': 'minor'
};

export function study(term, tonic, row) {
  const active = modes[term] === row.id ? term : null;
  if (!active && !row.near?.steps) return null;
  const of = scale => makeKey(tonic, scale).degrees;
  const target = of(row.id), note = d => show(d.sp), home = note(target[0]);
  const names = target.map(note);
  const single = (k, question, answer) => ({
    question, answer, names, keys: [k], same: true, parent: k === 6 && active === 'parent-scale'
  });
  if (active === 'parent-scale') return single(6,
    'Keep these seven notes. Which one could be home for a major scale?',
    `Rest on ${names[6]} and you have ${names[6]} major, the parent. Rest on its second note, ${home}, and you have ${home} Dorian. Only the place you come to rest has changed.`);
  if (active === 'scale-degree') return single(4,
    `Count ${home} as one. Which note is five steps into the scale, counting home?`,
    `${names.slice(0,5).join(' · ')}. The fifth degree is ${names[4]}, seven frets from home. Change key and try singing the same five steps.`);
  if (active === 'degree-names') return single(6,
    'Which degree sits a whole step below home in natural minor?',
    `${names[6]} is the subtonic. Raise it one fret to ${note(of('harmonicMinor')[6])} and it becomes the leading tone. Listen for the pull up to ${home}.`);

  const ref = active === 'colour-note' ? 'minor' : row.near.id;
  const before = of(ref), moves = [];
  target.forEach((d, k) => {
    if (before[k].step === d.step) return;
    moves.push({ k, from: before[k].step, to: d.step, d: d.step - before[k].step,
      old: note(before[k]), now: note(d), label: before[k].label });
  });
  if (!moves.length) return null;
  const key = moves[0], changed = moves.map(m => m.old + ' → ' + m.now).join('   ·   ');
  const [question, answer] = ({
    harmonicMinor: ['Which note of natural minor climbs to pull you home?',
      `From ${names[5]} to ${names[6]} is a stretch of three frets. Now there’s only one more to ${home}. Try singing just those last two steps.`],
    melodicMinor: ['Which single note of major has to fall to make melodic minor?',
      `The third falls to ${names[2]}. The sixth and seventh stay high. Hear the minor chord at the bottom and the major scale’s run home at the top. This is the jazz form in both directions.`],
    phrygianDominant: ['Keep Phrygian’s low second. Which note rises to make the home chord major?',
      `Keep the low second, ${names[1]}. The new third, ${names[2]}, makes a major chord with ${home} and ${names[4]}. That leaves three frets between the second and third.`],
    lydianDominant: ['Keep Lydian’s high fourth. Which note drops to give the home chord a dominant seventh?',
      `Hold on to ${names[3]} above the chord. ${names[6]} now sits two frets below home. Play ${home}7 and sing that high fourth over it.`],
    altered: ['Which note of Locrian drops one fret to give the sound of a major third?',
      `The ruler spells the lowered fourth ${names[3]}. On ${home}7 that very fret is ${note(of('major')[2])}, the chord’s third. Hear it against ${names[6]}, the flat seventh.`],
    dorian: ['Which note gives Dorian its colour over a minor chord?',
      `Hold ${home}, ${names[2]} and ${names[4]}. Moving the sixth up to ${names[5]} changes the colour without changing that minor chord.`]
  })[row.id] ?? [
    `Compared with ${row.near.name}, which ${moves.length > 1 ? 'two notes move' : 'note moves'}? Press ${moves.length > 1 ? 'both' : 'it'} on the raised row.`,
    moves.map(m => `The ${m.label} ${m.d > 0 ? 'rises' : 'falls'} one fret to ${target[m.k].label}.`).join(' ')
  ];
  return { question, answer, names, keys: moves.map(m => m.k), moves, changed, key };
}
