// Local comparison of the actual Jam prints. No source recordings or network.
import {matchedTake,writeRoom} from './room.mjs';
import {study,chart} from './charts.mjs';
const out='dev/sound-lab/out/musicians/215/';
const trials=[
  [study('jazz','theme'),'Swing','Moonlight grand','Listen for the piano leaving the last beat clear for the upright.'],
  [study('funk','theme'),'Funk','Meta upright','Follow the shared stop in bar four. The pedal hi-hat keeps the beat.'],
  [study('neosoul','theme'),'Neo-soul','Electric piano','Listen for A, A♭ and G across bars seven to nine.'],
  [chart('jazz',8),'Pianos','Solo piano','The same 75 notes on each instrument. Follow the top note through the repeated chords.']
].map(([song,tab,voice,hint],i)=>{
  const options=i===3?[['piano','Grand'],['moonlight','Moonlight'],['meta','Meta']]:[['reply','Short replies'],['twos','Trade twos']];
  const takes=options.map(([id,name])=>{
    const base=out+song.style+'-'+id;
    return matchedTake(base,song.title,id,name);
  });
  return {title:song.title,key:song.key,tempo:song.tempo,bars:song.changes,tab,voice,hint,takes};
});
writeRoom(out+'Jam 21.5.html',trials,'21.5');
