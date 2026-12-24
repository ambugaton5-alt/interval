// Synthetic clock, real transport and worker messages, no device or persistent store.
import {setup} from './session.mjs';
import {readFileSync} from 'node:fs';
import {choice} from './charts.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root=process.argv[2]||'.';
const fingerprint=a=>createHash('sha256').update(JSON.stringify(a)).digest('hex').slice(0,12);
const theme=process.argv.includes('--theme');
const modes=theme?['theme']:process.argv.includes('--warm')?['warm']:['hold','exchange'];
for(const groove of [false,true])for(const style of ['funk','neosoul','jazz'])for(const direction of modes){
  const {B,song,renders}=setup(root,direction,groove);
  const s=song(style,4),count=theme?2:8;
  const spec={preview:true,loopExport:{section:0,passes:count},responseState:{choice}};
  const before=JSON.stringify([s,B.prefs]);
  await B.exportWav(s,spec);
  const worker=renders[0],t=B.transport,queue=[];
  t.ctx={sampleRate:48000,state:'running',currentTime:0};
  t.ready=Promise.resolve();
  t.node={port:{postMessage(m){if(m.type==='events')queue.push(...structuredClone(m.list))}}};
  const live=B.buildSong(s,spec);
  assert.equal(live.style,style);
  assert.equal(live.band.gtr.on,!theme&&style==='jazz');
  await t.play(live,{from:0,loop:true});
  const start=t.startFrame,frames=Math.round(t.arr.length*48000);
  let found=false;
  while(t.cycle<count){
    if(t.arr.brain.response?.parts)found=true;
    t.ctx.currentTime+=.09;
    assert.ok(t.ctx.currentTime<130);
    t.tick();
  }
  t.stop();
  assert.equal(found,direction!=='hold','bypassed player');
  const scheduled=queue.filter(e=>e.f<start+frames*count).map(e=>({...e,f:e.f-start+256}));
  const read=({f,inst,k,n,p,v,s,art,mute,lv,relMs,fast})=>[f,inst,k,n,p,v,s,art,mute,lv,relMs,fast];
  const a=worker.events.map(read),b=scheduled.map(read);
  const diff=a.findIndex((e,j)=>JSON.stringify(e)!==JSON.stringify(b[j]));
  if(diff>=0)console.log('difference',diff,a[diff],b[diff]);
  assert.equal(diff,-1);
  assert.equal(a.length,b.length);
  assert.equal(JSON.stringify([s,B.prefs]),before);
  if(!groove&&process.argv.includes('--prints')){
    const saved=JSON.parse(readFileSync('dev/sound-lab/out/musicians/'+style+'-'+direction+'.json','utf8'));
    const rows=saved.events.map(e=>read({...e,f:256+Math.round(e.t*48000)}));
    assert.equal(rows.length,a.length);
    assert.equal(a.findIndex((e,i)=>JSON.stringify(e)!==JSON.stringify(rows[i])),-1,'print drift');
  }
  console.log(groove?'groove':'cold',style,direction,a.length,'scheduled and exported events match',fingerprint(a));
}
