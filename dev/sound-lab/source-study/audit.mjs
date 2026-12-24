// Run after room.mjs and band.mjs. Reads only ignored local outputs and
// checked-in guitar metadata. The lab unit tests need neither render.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rms,rate,sha,frames} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {out,pair,json} from './listen.mjs';
import {plan} from './native.mjs';
import {decodeWav,measure} from '../../tools/loudness.mjs';

const pairs=json('pairs');
assert.equal(pairs.length,12);
for(const [j,row] of pairs.entries()){
  assert.equal(row.tag,String(j+1).padStart(2,'0'));
  assert.ok(row.lag>0&&row.lag<rate*.005);
  const {x,y}=pair(row);
  assert.equal(x.length,Math.min(row.frames,row.micFrames-row.lag));
  assert.equal(y.length,x.length);
  assert.ok(x.every(Number.isFinite)&&y.every(Number.isFinite));
}

const room=json('room');
const page=readFileSync(out+'Interval-Guitar-Room.html','utf8');
assert.equal(sha(page),room.hash);
const {clips}=JSON.parse(page.split('id="data">')[1].split('</script>')[0]);
assert.equal(clips.length,4);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function center(a){
  const offset=mean(a);
  return a.map(v=>v-offset);
}
const product=(a,b)=>mean(a.map((v,i)=>v*b[i]));
function envelope({pcm,scale},frames){
  const b=Buffer.from(pcm,'base64');
  assert.equal(b.length,frames*2);
  const x=Float32Array.from(new Int16Array(b.buffer,b.byteOffset,frames),v=>v*scale);
  // Reject very low frequency drift equally on all paths. Keep only
  // complete non-overlapping 50 ms windows for the comparison.
  const y=eq(x,['hp',65,.71],['hp',65,.71]);
  const step=rate/20;
  return Array.from({length:Math.floor(frames/step)},(_,j)=>
    20*Math.log10(Math.max(1e-6,rms(y,j*step,step))));
}
const table=[];
for(const [j,{name,seconds,tracks}] of clips.entries()){
  const [tag,,duration,title]=room.choices[j];
  assert.equal(seconds,duration);
  assert.equal(name,title);
  assert.equal(tracks.length,4);
  const levels=room.levels.filter(row=>row.tag===tag);
  assert.deepEqual(levels.map(row=>row.path),[0,1,2,3]);
  assert.ok(levels.every(row=>row.peak< -1&&Math.abs(row.lufs-levels[0].lufs)<.05));
  const lines=tracks.map(track=>envelope(track,Math.round(seconds*rate)));
  const floor=Math.max(...lines[0])-25;
  const active=lines.map(curve=>center(curve.filter((_,i)=>lines[0][i]>floor)));
  const [d]=active;
  const correlation=active.map(c=>product(c,d)/Math.sqrt(product(d,d)*product(c,c)));
  const slope=product(active[3],d)/product(d,d);
  table.push({name,mic:correlation[1],open:correlation[2],high:correlation[3],slope});
  assert.ok(correlation.slice(1).every(r=>r>.85)&&slope>.6&&slope<1.1,name);
}
console.table(table);

const printed=json('notes'),band=json('band');
const expected=plan();
assert.equal(printed.length,expected.length);
assert.equal(printed.length,band.contacts);
const ends=new Map();
for(const [i,e] of printed.entries()){
  assert.deepEqual(Object.fromEntries(Object.keys(expected[i]).map(k=>[k,e[k]])),expected[i]);
  assert.ok(e.size>0&&e.frame+e.size<=frames&&e.frame>=(ends.get(e.str)??0));
  ends.set(e.str,e.frame+e.size);
  assert.equal(e.root,e.n);
}
assert.equal(band.backing,sha(readFileSync('dev/sound-lab/out/06/pressure/Interval-Pressure-Backing.wav')));
for(const key of ['Pressure-Six','Six-DI','Six-Guitar','phone']){
  const record=band[key];
  const file=key==='phone'?'Pressure-Six.mp3':key+'.wav';
  assert.equal(sha(readFileSync(out+file)),record.sha);
  const m=record.stats??record.m;
  assert.equal(m.frames,frames);
  assert.ok(m.truePeakDBTP< -1&&m.monoDeltaLU> -1.5);
}
const {channels}=decodeWav(readFileSync(out+'Playing.wav'));
assert.ok(channels.length===2&&channels.every(x=>x.length===44*rate));
for(let i=0;i<4;i++){
  const segment=channels.map(x=>x.slice(i*11*rate,(i+1)*11*rate));
  const metrics=measure(segment,rate);
  assert.ok(Math.abs(metrics.integratedLUFS+22)<.05&&metrics.truePeakDBTP< -1);
}
console.log('Verified local pairs, player, native positions, string lifetimes, prints and four matched passes.');
