// A controlled change of destination. Each stanza gives the player
// the same tempo, energy, first two harmonies and four written notes.
import {study,titles} from '../pianist/book.mjs';
export const names=[...titles,'Three Ways Home'];
export function threeWays(band) {
  const {song}=study(band,0);
  song.title=names[5];
  const stanza=(name,target,tail)=>({name,energy:3,bars:4,fill:false,
    chords:['Gm9','C13',target,tail].map(c=>[band.mods.theory.parseChord(c,song.key)])});
  song.sections=[
    stanza('Away','Dm9','Dm9/C'),
    stanza('Passing','Fmaj9/A','F7/A'),
    stanza('Home','Fmaj9','F6/9')
  ];
  const topNotes=Array(3).fill([70,67,69,72]).flat();
  return band.mods.arranger.arrange(song,{ensemble:{memory:true,topNotes},ending:true});
}
