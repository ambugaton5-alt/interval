import {build as compile} from '../song/build.mjs';
import {takes as exact,inspect as inspectContact} from '../electric/takes.mjs';
import {bars,sections,electric} from './score.mjs';
import {rhythm} from './rhythm.mjs';

function takes(e,select,runs,bends){
  if(e.duration>5){
    const result=select(e,'ring');
    if(!result.ok||result.zone.len<3.46*48000)throw Error('Missing final chord sustain');
    return [result.zone];
  }
  if(e.art!=='bend')return exact(e,select,runs);
  // A recorded excursion, including its actual descent. The cutter did
  // not retain a string number. Keep the suggested fingering separate.
  const cut=runs.zones.find(z=>z.kind==='bend'&&z.root===e.n&&z.part===6&&z.rise===.497&&z.rel===1.05);
  if(!cut||cut.step!==1||Math.abs(cut.size-1)>.06||!cut.rel||cut.rel>e.duration*60/124)
    throw Error('Missing D bend and return');
  if(!bends.has(cut))bends.set(cut,{...cut,str:e.str,fret:e.fr});
  const assigned=bends.get(cut);
  if(assigned.str!==e.str||assigned.fret!==e.fr)throw Error('Inconsistent suggested position');
  return [assigned];
}
function inspect(s,z,seconds){
  // One low G taken from a scale has a 27 ms lead-in. The general
  // cutter removes at most 10 ms. Keep 2 ms of pick noise here so
  // a G5 cannot sound its fifth before the root on a later pass.
  if(z.kind==='run' && s.contact>96){
    const shift=s.contact-96;
    s.left=s.left.slice(shift);
    for(let i=0;i<48;i++)s.left[i]*=i/48;
    s.skip+=shift;
    s.contact-=shift;
  }
  inspectContact(s,z,Math.min(3.44,seconds));
  if(z.kind==='bend'){
    s.position='suggested';
    s.bend={rise:z.rise,rel:z.rel,size:z.size};
  }
}
export async function build(loader){
  const song=(_,pass=0)=>({bpm:100,bars,sections,events:rhythm(pass)});
  const bends=new Map();
  const bank=await compile(loader,{versions:2,song,electric,chart:x=>x,inspect,room:.37,
    takes:(e,select,runs)=>takes(e,select,runs,bends)});
  return {...bank,amplified:true,tab:electric().tab};
}
