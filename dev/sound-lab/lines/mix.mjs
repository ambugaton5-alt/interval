// Rebuild the previous mix from its saved decisions. Check the entire
// reference print before replacing the two foreground performances.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {arrange,out} from '../dialogue/band.mjs';
import {piano} from '../trio/piano.mjs';
import {tines} from '../tidal/tines.mjs';
import {playBass,instrument} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {drive} from '../gain/drive.mjs';
import {clean} from '../connected/studio.mjs';
import {mono,pan,level,mix} from '../dialogue/studio.mjs';
import {credits} from '../tidal/credits.mjs';
import {sha,lu,db} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';

export const dir=out+'lines/';
const hash=part=>part.map(ch=>sha(Buffer.from(ch.buffer,ch.byteOffset,ch.byteLength)));

export async function desk(style){
  mkdirSync(dir,{recursive:true});
  const {trim,master,score}=JSON.parse(readFileSync(out+style+'/band.json'));
  const base=arrange(style);
  assert.deepEqual(JSON.parse(JSON.stringify(base)),score);
  const {frames,title,tempo}=base,soul=style==='soul',prog=style==='prog';
  const bed=base.events.filter(e=>e.role!=='lead'&&!e.phrase);
  const tracks=[
    [level(renderKit(base.drums,frames),0,trim,'kit'),.32],
    [level(mono(playBass(base).pcm),0,trim,'bass'),.11]
  ];
  if(!soul){
    const rhythm=instrument(base,'rhythm');
    const y=prog?await drive(rhythm.di,'rock',-9):await clean(rhythm.di);
    const tone=eq(y,['hp',86,.75],['peak',345,.85,-1.4],['high',3600,.7,.9]);
    tracks.push([level(pan(tone,-.33,[.5,.75],tempo),0,trim,'comp'),.5]);
  }
  const pianoBus=(s,render=piano)=>{
    const {pcm}=render(s);
    return pcm.map((ch,c)=>eq(ch.map((v,i)=>.77*v+.23*pcm[1-c][i]),
      ['hp',76,.75],['peak',313,.8,-1.45],['high',3280,.7,-1.3]));
  };
  const epBus=s=>tines(s).pcm.map((ch,c)=>eq(ch,['hp',92,.74],['peak',366,.72,-1.8],
    ['high',2400,.7,1]).map(v=>v*(c?1.12:.86)));
  const fixedKeys=soul?pianoBus:epBus;
  const fixed=level(fixedKeys({...base,events:bed}),0,trim,soul?'grand':'keys');
  const stems=()=>[...tracks.map(([p])=>hash(p)),hash(fixed)];
  const locked=stems();
  const leadBus=async(di,revision=false)=>{
    const amp=prog?await drive(di,'lead',revision?-5.4:-10.5):await drive(di,'blues',soul?-4.5:-3.2);
    const old=eq(amp,['hp',103,.72],['peak',2200,.85,-1.27],['high',3400,.74,-1.8]);
    if(!revision)return pan(old,.08,[.75,1],tempo);
    // Let sustained notes speak without turning up the pick. The
    // rhythm guitar keeps its original repeats, the solo leaves gaps.
    const tone=eq(old,['peak',prog?1100:1500,.91,prog?-1.4:soul?-2.5:-1.1],
      ['high',2700,.7,prog?1.45:soul?-1.32:-.36]);
    let state=0;
    const dry=tone.map(v=>{
      state+=(v*v-state)*(v*v>state?.0032:.00029);
      return v*(.38+state/.0036)**(-.13);
    });
    const wet=prog?.78:soul?.31:.56;
    return pan(dry,.08,[.75,1],tempo).map((ch,c)=>
      ch.map((v,i)=>wet*v+(1-wet)*dry[i]*Math.sqrt(c?1.08:.92)));
  };
  async function print(lead,answer){
    return mix([...tracks,[soul?fixed:answer,.75],[soul?answer:fixed,.59],[lead,.82]],trim);
  }
  const voice=soul?epBus:pianoBus;
  const original=await print(level(await leadBus(instrument(base,'lead').di),0,trim,'lead'),
    level(voice(base),0,trim,soul?'keys':'grand'));
  const reference=sha(wav(original,title,credits.replace('07B. Tidal Lock.','08. '+title+'.')));
  assert.equal(reference,master.sha,'The reference mix must null before revising the lead');
  console.log(style,'Verified original WAV',reference.slice(0,16));
  return {base,reference,locked,async take(di,events,renderGrand){
    const lead=await leadBus(di,true);
    const answer=renderGrand&&!soul?pianoBus({...base,events},renderGrand):voice({...base,events});
    // The two players change how long they speak. Keep the keyboard
    // below the guitar and trim the foreground together to match the
    // full mix. The rhythm section and room gain never move.
    const guitar=level(lead,-23.65,{},'lead');
    const reply=level(answer,soul?-25.4:-26.25,{},'reply');
    const scale=(p,g)=>p.map(ch=>ch.map(v=>v*g));
    let gain=1,pcm;
    for(let i=0;i<4;i++){
      pcm=await print(scale(guitar,gain),scale(reply,gain));
      const difference=master.integratedLUFS-lu(pcm);
      if(Math.abs(difference)<.055||i===3)break;
      gain*=db(1.9*difference);
    }
    assert.deepEqual(stems(),locked);
    console.log('Foreground trim',20*Math.log10(gain),'LUFS',lu(pcm));
    assert.ok(Math.abs(lu(pcm)-master.integratedLUFS)<.2);
    return {pcm,gain};
  }};
}
