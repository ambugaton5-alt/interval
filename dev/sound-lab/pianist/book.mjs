import {makeChart} from '../brain/return-chart.mjs';

export const titles=['Paper Boats','Turn of Three','Late Ferry','After Hours','Half Light'];
export function study(band,i){
  if(i===4)return {song:makeChart(band)};
  const id=['piano-ballad','jazz-waltz','regional-bossa','blues-shuffle'][i];
  const s=band.buildTrackV2Song(band.resolveTrack('v2:'+id).track);
  delete s.trackV2Id; delete s.trackVersion; delete s.preset;
  Object.assign(s,{seed:86,title:titles[i],tempo:[76,138,112,110][i]});
  for(const k of ['gtr','gtr2','synth'])if(s.band[k])s.band[k].on=false;
  Object.assign(s.band.keys,{on:true,voice:'piano',part:i?'comp':'ballad'});
  const chord=name=>band.mods.theory.parseChord(name,s.key);
  let topNotes;
  if(i===0){
    // A written four-bar contour. The second statement changes course
    // halfway through, then recalls the opening in a thinner texture.
    const stanza=(name,energy,symbols)=>({name,energy,bars:4,fill:false,
      chords:symbols.split(' ').map(symbol=>[chord(symbol)])});
    s.sections=[
      stanza('Opening',2,'Fmaj9 Dm7 Am7 Bbmaj9'),
      stanza('Answer',2,'F/A Gm9 Dm7 C7sus4'),
      stanza('High water',4,'Bbmaj9 C13 Am7 Dm9'),
      stanza('Home',2,'Gm9 Bbm6 F/C F6/9')
    ];
    topNotes=[72,74,72,70,69,67,69,67,74,76,76,77,74,73,72,69];
    s.band.drums.on=s.band.bass.on=false;
  } else if(i===1){
    topNotes=[72,72,74,70,67,69,70,72,74,73,72,69,70,67,69,65];
  } else if(i===2){
    s.sections.at(-1).chords[7]=[chord('F6/9')];
    topNotes=[72,69,71,74,74,70,69,72,74,75,72,69,70,67,69,65];
  } else {
    s.sections.at(-1).chords[11]=[chord('A7')];
  }
  return {song:s,topNotes};
}

export function arrange(band,i){
  const {song,topNotes}=study(band,i);
  return band.mods.arranger.arrange(song,{ensemble:{memory:true,topNotes},ending:true});
}
