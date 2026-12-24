// Stage 73 alternate for Half Past. Same pianist, earlier research
// pickup and damper model. Preserve the Jam recorder's 256-frame lead.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {rate,lu,normalize} from '../pressure/common.mjs';
import {render,stage} from '../musicians/rhodes/stage.mjs';
import {out} from './trial.mjs';
const mode=process.argv[2]||'song';
const path=out+'half-';
const input=n=>readFileSync(path+n);
const target=input('keys.wav'), band=input('rhythm.wav');
const frames=(target.length-44)/4;
const pcm=b=>[0,1].map(c=>Float32Array.from({length:frames},(_,i)=>b.readInt16LE(44+i*4+c*2)/32768));
assert.equal(target.length,band.length);
const {events,song}=JSON.parse(input(mode+'.json'));
const notes=events.filter(e=>e.k==='on'&&e.inst==='keys').map(({n,t,v})=>{
 const off=events.find(e=>e.inst==='keys'&&e.k==='off'&&e.t0===t&&e.n===n);
 return {n,t,v,d:off.t-t};
});
const tick=step=>Math.round(256+step*rate*15/song.tempo);
const pedals=[];
for(const [b,row] of song.sections.flatMap(s=>s.chords).entries()){
 const slots=row.length===2?[[1,7.8],[9,15.74]]:b===23?[[1,5.8],[7,10.47]]:
    [[1,6.92],[7.4,10.7],[11.5,15.87]];
 for(const [a,z] of slots)pedals.push({start:tick(b*16+a),end:tick(b*16+z)});
}
const {rows,mono}=render(notes,pedals,frames);
const level=lu(pcm(target));
const keys=normalize(stage(mono),level);
const rhythm=pcm(band);
const audio=Buffer.from(band);
for(let c=0;c<2;c++)for(let i=0;i<frames;i++){
 const tap=i=>keys[c][i]??0;
 const value=.93*(rhythm[c][i]+keys[c][i]+.082*tap(i-2688)+.052*tap(i-4550)+.036*tap(i-6233));
 assert.ok(Math.abs(value)<.999);
 audio.writeInt16LE(Math.round(value*32767),44+i*4+2*c);
}
console.log(rows.length,rows.filter(x=>x.damp>x.keyUp).length,level);
writeFileSync(path+mode+'-stage.wav',audio);
