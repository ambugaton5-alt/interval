import {readFileSync,writeFileSync} from 'node:fs';
import {studio} from '../human/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {mono} from '../dialogue/studio.mjs';
import {playBank} from './kits.mjs';
import {performBass} from './bass.mjs';
import {song} from './song.mjs';

export const album='Interval Sessions 18',out='dev/sound-lab/out/after-hours/';
export const settings={low:{voice:'finger',kit:'virtuosity'},high:{voice:'pick',kit:'rock'}};

export function credits(kits,voices,quartet=true){
  const byBass={
    finger:'Black And Blue Basses by Karoryfer Samples, CC0. Finger sustains, ghosts, releases and short notes.',
    pick:'Growlybass by Karoryfer Samples, CC0. Picked Jazz Bass. https://github.com/sfzinstruments/karoryfer.growlybass'+(quartet?' Staccato notes and releases from 4f483268.':''),
    upright:'Double bass by D. Smolken, CC0. Pizzicato.'
  };
  const kitText=[...new Set(kits)].map(id=>{
    const b=JSON.parse(readFileSync('kits/'+id+'.json'));
    return b.name+'. '+b.attribution+' '+b.license+' '+b.source+'.';
  });
  return ['Original music and programming by Interval.',...new Set(voices.map(v=>byBass[v])),...kitText,
    ...(!quartet?[]:['FreePats FSBS Electric Guitar Direct, CC0. Guitar-TECHS by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133, CC BY 4.0. RiffSmith Clean by Matt Hartman, MIT.',
      'Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano (CC BY 3.0 https://creativecommons.org/licenses/by/3.0/).']),
    'Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, CC BY 4.0.',
    'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Recordings selected, trimmed, tuned, articulated, amplified and mixed. String positions and slides modelled.'
  ].join(' ');
}

export function kitTone(pcm){
  return pcm.map(x=>eq(x,['hp',34,.72],['peak',245,.87,-1.65],['high',6400,.71,1.5]));
}

function seat([guitar,keys,bass,kit]){
  const lead=eq(guitar[0],['hp',111,.71],['peak',2490,.94,-1.92]);
  const piano=keys.map((x,c)=>eq(x,['hp',137,.71],['peak',397,.8,-1.1],
    ['high',4230,.7,-1.15]).map(v=>v*(c?1.12:.88)));
  return [[lead.map(v=>v*1.11),lead.map(v=>v*.89)],piano,mono(bass[0]),kitTone(kit)];
}

export async function record(id){
  const {piece,trace}=song(id);
  const {voice,kit}=settings[id];
  piece.sources=credits([kit],[voice]);
  const strokes=[];
  const report=await studio(piece,{out,album,place:seat,playLow:score=>performBass(score,voice,{gestures:true}),
    playKit:(notes,frames)=>playBank(kit,notes,frames,e=>strokes.push(e)),
    levels:[-23.85,-26,-22.85,-22.45],sends:[.52,.64,.12,id==='high'?.24:.47]});
  writeFileSync(out+piece.title+'.events.json',JSON.stringify({...piece,trace,voice,kit},null,2));
  writeFileSync(out+piece.title+'.kit.json',JSON.stringify(strokes,null,2));
  return report;
}
if(import.meta.main){
  const args=process.argv.slice(2);
  for(const id of args.length?args:['low','high'])await record(id);
}
