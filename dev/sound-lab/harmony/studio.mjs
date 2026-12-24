import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {follow} from '../recognition/follow.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {studio} from '../human/studio.mjs';
import {pan} from '../dialogue/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {sha} from '../pressure/common.mjs';

const out='dev/sound-lab/out/harmony/';
function read(prefix,kind){
  const bytes=readFileSync(prefix+'-'+kind+'.f32');
  return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
}

// One clean amplifier, with a dark, short stereo repeat behind it.
// Give the grand a little space opposite the dry guitar. Use the kit's
// own microphone perspective and one measured room across all four.
function place([guitar,grand,bass,kit]){
  const clean=eq(guitar[0],['hp',76,.71],['peak',2850,1.1,-1.4]);
  const piano=grand.map((x,c)=>eq(x,['hp',91,.71],['high',4300,.71,-1.1]).map(v=>v*(c?1.06:.94)));
  return [pan(clean,-.12,[.75,.5],120),piano,bass,kit];
}

const trim={};
const album='Interval Sessions 14';
const levels=[-20.4,-23.4,-25.2,-27.1];
const sends=[.52,.68,.14,.48];
const prints=[
  ['auto','The Turn'],
  ['support','Close to Home'],
  ['open','Left Open'],
  ['auto','Room to Breathe - Reprise','dev/sound-lab/out/anticipation/turn']
];
const reports=[];
for(const [harmony,title,prefix=out+'take'] of prints){
  const dry=read(prefix,'dry'),amp=read(prefix,'amp');
  const session=new Rehearsal(rehearsalBook(),{timing:'harmony',bpm:108,style:'soul',harmony});
  const {actions,log}=follow(dry,session);
  const answer=actions.at(-1);
  assert.equal(answer.type,'reply');
  assert.ok(actions.slice(0,-1).every(a=>a.type==='groove'));
  const events=actions.flatMap(a=>a.events.map(e=>({...e,b:a.at+e.b*60/a.bpm,d:e.d*60/a.bpm})));
  // Reject a pickup that lands on silence or a different note.
  for(const a of actions.slice(0,-1)){
    for(const e of a.events.filter(e=>e.part!=='drums')){
      const t=a.at+e.b*60/a.bpm;
      const last=log.findLast(n=>n.t<=t);
      assert.ok(last?.k==='on'&&last.confidence>=.8&&last.midi%12===2,'Check support at '+t);
    }
  }
  const piece={id:'harmony',title,bpm:60,bars:1,meter:answer.end,events,amp};
  const report=await studio(piece,{out,album,levels,trim,place,sends});
  writeFileSync(out+title+'.events.json',JSON.stringify({dry:sha(dry),amp:sha(amp),log,actions},null,2));
  reports.push(report.check.integratedLUFS);
}
const paired=reports.slice(0,3);
assert.ok(Math.max(...paired)-Math.min(...paired)<.5,'Check comparison loudness');
