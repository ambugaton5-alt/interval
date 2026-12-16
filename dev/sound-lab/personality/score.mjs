import {common} from '../ensemble/common.mjs';
import {Exchange} from '../ensemble/players.mjs';
import {quartet} from '../pocket/quartet.mjs';
import {interpretGuitar} from './guitar.mjs';

// The shared lead sheet. Roots and guide tones in D minor. The piano
// chooses an inversion and how many fingers to use at each entrance.
const symbols={
  Dm9:[38,53,57,60,64],Em7b5:[40,52,55,58,62],A7:[33,55,57,61,64],
  Asus:[33,52,55,57,62],Gm9:[31,53,57,58,62],G13:[31,53,57,59,64],
  C13:[36,52,58,62,69],Fmaj9:[41,53,57,60,64],Bbmaj9:[34,53,57,60,62],
  Am7:[33,52,55,57,60],Csus:[36,53,55,58,62]
};
const exchange=['Dm9','G13','Gm9','Asus A7'];
const first=['Dm9','Em7b5 A7','Dm9','Gm9 C13','Fmaj9 A7','Dm9 Bbmaj9','Asus A7','Dm9'];
const last=['Dm9','G13','Bbmaj9 Gm9','C13','Fmaj9 Am7','Bbmaj9 Csus','Asus A7','Dm9'];
const sections={
  opening:[exchange,[.42,.51,.49,.46]],
  verse:[first,[.48,.53,.57,.63,.71,.61,.54,.46]],
  middle:[exchange,[.52,.55,.61,.57]],
  lift:[exchange,[.65,.73,.78,.61]],
  bridge:[['Bbmaj9','Am7','Gm9','Asus A7'],[.53,.63,.72,.67]],
  return:[last,[.72,.66,.69,.72,.63,.57,.48,.4]]
};

export function leadSheet(id='common'){
  if(!['common','moving'].includes(id))throw RangeError('Unknown score');
  const original=id==='common'?common().piece:quartet();
  const form=id==='common'?['opening','verse','middle','lift','return']:['verse','bridge','return'];
  const bars=form.flatMap(section=>{
    const [chart,level]=sections[section];
    return chart.map((symbol,i)=>({section,symbol,energy:level[i],transition:i===chart.length-1,
      theme:chart!==exchange}));
  });
  const melody=original.events.filter(e=>e.part==='guitar');
  return {id,title:original.title,bpm:original.bpm,bars,melody};
}

function harmony(bars,i,t){
  const [first,last]=bars[i].symbol.split(' ');
  const split=first==='Asus'?7:8;
  const name=last&&t>=split?last:first;
  const upcoming=last&&t<split?last:bars[i+1]?.symbol.split(' ')[0]??'Dm9';
  const [root,...tones]=symbols[name];
  const next=symbols[upcoming][0];
  const carry=name==='G13'&&upcoming==='Gm9'&&t===10?[53,57]:[];
  return {name,root,tones,next,dominant:name==='A7',carry};
}

export function interpret(score,players,{mute=()=>[]}={}){
  const {id,bpm,bars,title,melody}=score;
  const line=interpretGuitar(melody,players.guitar,bpm);
  const slots=new Map(melody.map((e,i)=>[Math.round(e.b*4),line[i]]));
  if(slots.size!==melody.length||line.length!==melody.length)throw Error('Ambiguous melody');
  const events=[],trace=[];
  for(let bar=0;bar<bars.length;bar+=4){
    const at=bar*4;
    const history=events.filter(e=>e.b>at-12).map(e=>({...e,b:e.b-at,slot:e.slot-at*4}));
    const group=new Exchange({key:2,third:3,bpm,resolve:false,history,players,score:s=>{
      const i=bar+(s>>4);
      const note=slots.get(at*4+s);
      return {...bars[i],end:i===bars.length-1,harmony:harmony(bars,i,s%16),
        guitar:note&&{...note,b:note.b-at}};
    }});
    for(let s=0;s<64;s++){
      const slot=at*4+s;
      // A group reacts to played notes, with the same short preparation
      // time in both takes. No later slots are exposed to the players.
      const played=group.play(s,s/4-.075,mute(slot));
      events.push(...played.map(e=>({...e,b:at+e.b,slot})));
    }
    trace.push({at,section:bars[bar].section,decisions:group.trace});
  }
  events.sort((x,y)=>x.b-y.b);
  return {piece:{id,title:title+' - '+players.name,bpm,bars:bars.length,meter:4,events},trace};
}
