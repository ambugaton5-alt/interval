import {mkdirSync,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {pcm} from '../fault-motion/render.mjs';
import {wav} from '../song/wave.mjs';
import {rate,db,lu,rms,normalize} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {at} from '../groove/score.mjs';
import {stem,master,leadTrack,room,space,tags,json} from '../ensemble-heavy/mix.mjs';
import {out as prior,gain,mix} from '../ensemble-heavy/source.mjs';
import {render} from './production.mjs';
import {measure} from '../../tools/loudness.mjs';

export const out='dev/sound-lab/out/drum-production/';
mkdirSync(out,{recursive:true});
export const credits=tags+' Original Interval music. Alternate drum prints use studio and close mixes of DRSKit, with tuning, timing, decay and dynamics changes.';
export const titles={dead:'01 Dead Stop',feels:'02 Three feels'};
export const modes=['Room','Punch','Close'];
const ratio=(a,b)=>20*Math.log10(a/b);
const median=x=>x.sort((a,b)=>a-b)[Math.floor(x.length/2)];
function stats({foot,kit,events},offset){
  const kicks=events.filter(e=>e.lane==='K'),backs=events.filter(e=>e.lane==='S'&&e.v>.7);
  const shell=(x,e,ms,dur)=>Math.hypot(...x.map(ch=>rms(ch,e.frame+48*ms,48*dur)));
  const level=(f,g)=>Math.hypot(...kit.map(ch=>rms(eq(ch,['hp',f,.707],['lp',g,.707]))));
  return {
    takes:new Set(kicks.map(e=>e.id)).size,
    snareLag:median(backs.map(e=>(e.frame+offset-at(e.bar,e.i))/48)),
    kickTail:median(kicks.map(e=>ratio(shell(foot,e,100,60),shell(foot,e,0,60)))),
    snareTail:median(backs.filter(e=>e.i!==15).map(e=>ratio(shell(kit,e,95,35),shell(kit,e,0,35)))),
    warmth:ratio(level(100,270),level(4500,12500)),
    kitLU:lu(kit)
  };
}
function make(name){
  const lead=name==='dead'?leadTrack():null;
  const offset=lead?0:at(3)-7200;
  const [send]=stem(name+'Drums','send',1);
  const old={kit:stem(name+'Drums','kit'),foot:stem(name+'Drums','foot'),events:json(name+'Drums').ledger};
  const other=[stem(name,'floor'),space(stem(name,'guitar')),...(lead?[lead]:[])];
  const leadSend=send.map((_,i)=>lead ? .31*(lead[0][i]+lead[1][i]) : 0);
  const wet=room(send.map((v,i)=>v+leadSend[i]),null);
  const trim=-34.15-lu(wet);
  const archive=pcm(prior+titles[name]+'.wav');
  const report={};
  for(const mode of modes){
    const ref=mode==='Room';
    const kit=ref?old:render(name,send.length,mode);
    const details=stats({...kit,events:kit.ledger??kit.events},offset);
    // Preserve lead ambience and its return gain independently from the drum send.
    const air=ref?gain(wet,trim):gain(room(leadSend.map((v,i)=>v+kit.send[i]*db(mode==='Punch'?-6:-16)),null),trim);
    const band=master(mix([kit.kit,...other.slice(0,2),air,...other.slice(2)]));
    if(ref){
      let error=0;
      for(const c of [0,1])for(let j=0;j<send.length;j++)error=Math.max(error,Math.abs(band[c][j]-archive[c][j]));
      console.log(name,'20.6 peak error',error);
      assert.ok(error<3e-7);
    }
    const prefix=out+name+'-'+mode;
    const m=measure(band,rate);
    console.log(name,mode,details,m.truePeakDBTP,m.monoDeltaLU);
    report[mode]={...details,peak:m.truePeakDBTP,mono:m.monoDeltaLU,events:kit.ledger??kit.events};
    write(prefix+'-band.wav',wav(band,name,credits));
    write(prefix+'-kit.wav',wav(normalize(kit.kit,-23),name,credits));
  }
  write(out+name+'.json',JSON.stringify(report,null,2));
}
if(import.meta.main)for(const name of Object.keys(titles))make(name);
