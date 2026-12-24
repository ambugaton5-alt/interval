import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Use the same chord dictionary, low-to-high tuning and player as Jam.
// The isolated VM supplies no browser, user preferences or saved songs.
const source=name=>readFileSync(new URL('../../src/page/band/'+name,import.meta.url),'utf8');
const theory=source('01-harmony-voicings.js').split('__mods["genres"]')[0];
export const T=vm.runInNewContext(theory+'\nreturn __mods.theory;})();');
const brain=readFileSync(new URL('../../../music-brain.js',import.meta.url),'utf8');
export const electric=vm.runInNewContext(brain+'\nIntervalBrain;').electricGuitar(T.STANDARD_TUNING);

export const bpm=101,beat=60/bpm,seconds=65*beat+2;
export const changes=['Dmaj9','F#7','Bm7','E9','Em9','A13','Dmaj9','Em7 A7',
  'Gmaj7','Gm6','D/F#','B7','Em9','A13','Dmaj9 A7','Dmaj9'];

export function chart(tonic='D'){
  const key={tonic:'D',mode:'major'};
  return changes.flatMap((measure,bar)=>{
    const chords=measure.split(' ');
    return chords.map((name,j)=>{
      const chord=T.parseChord(name,key);
      if(!chord)throw Error(name);
      return {name,position:bar+j/chords.length,width:1/chords.length,
        energy:[3,3,4,3][Math.floor(bar/4)],guitar:true,bass:true,
        bassPc:T.mod12(T.tonicPc({tonic})+(chord.bass??chord.root)),
        pcs:T.chordPcs(chord,{...key,tonic})};
    });
  });
}
