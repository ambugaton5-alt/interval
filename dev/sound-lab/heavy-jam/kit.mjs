// Rebuild the recorded Punch kit from the three DRSKit stereo prints
// already in Interval. No raw session, downloads or extra live layers.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {source} from '../ensemble-heavy/source.mjs';
import {eq} from '../pressure/amp.mjs';
import {db,rate,ff,sha,rms} from '../pressure/common.mjs';

const meta=JSON.parse(fs.readFileSync('kits/drs.json'));
const [studio,room,close]=['drs','rock','tight'].map(k=>{
  const pool=source(k);
  return Object.values(pool).flat().sort((a,b)=>a.id-b.id);
});
const bands={
  K:[['hp',39,.71],['peak',76,1.1,3.1],['peak',221,1.02,-4.2],['peak',3380,.85,4.8],['high',7100,.7,-1.8]],
  S:[['hp',84,.71],['peak',190,.94,2.2],['peak',595,1.4,-2.4],['high',5500,.72,-1.2]],
  T:[['hp',45,.7],['peak',123,.9,1.2],['high',6400,.7,-2.3]],
  H:[['hp',285,.72],['peak',4200,.92,-2.9],['high',9200,.71,-.7]]
};
// Duration, initial hold, Gaussian release and fader dB. Leave the
// first kick cycles full. Stop the late reflections between chugs.
const spec={K:[240,43,46,5.6],S:[345,42,122,1.35],X:[350,48,120,0],
  T:[455,62,145,.35],M:[480,62,154,.45],F:[525,65,168,.4],
  H:[205,47,79,-.3],P:[194,35,80,0],O:[570,92,209,-1.1],
  C:[1640,156,670,1],B:[795,70,300,-.9],R:[880,92,364,-.7]};
const corr=(a,b)=>{
  let aa=0,bb=0,ab=0;
  for(const c of [0,1])for(let i=0;i<3072;i++){
    const x=a.x[c][i],y=b.x[c][i];
    aa+=x*x;bb+=y*y;ab+=x*y;
  }
  return ab/Math.sqrt(aa*bb);
};
const peak=x=>x.reduce((p,ch)=>ch.reduce((p,v)=>Math.max(p,Math.abs(v)),p),0);
const contacts=[];
function print(s,i){
  const l=s.lane,kick=l==='K',snare=l==='S',shell=kick||snare||'TMF'.includes(l);
  const [duration,hold,fall,trim]=spec[l];
  const pitch=kick?.86:snare?.98:1;
  const perspectives=shell?[s,room[i],close[i]]:[s];
  const attack=kick?(1-pitch)*384:0;
  const n=Math.min(duration*48,...perspectives.map(z=>Math.floor((z.x[0].length-2-attack)/pitch)));
  const r=room[i],d=close[i];
  assert.ok(perspectives.every(z=>z.lane===l&&z.side===s.side&&z.accent===s.accent));
  const weight=kick?[.04,.73]:snare?[.22,.32]:[.16,.2];
  if(shell){
    const similarity=Math.min(corr(s,r),corr(s,d));
    assert.ok(similarity>.60,'Check microphone alignment '+i+' '+similarity);
    contacts.push(similarity);
  }
  const y=s.x.map((x,c)=>{
    const a=Float32Array.from({length:n},(_,j)=>{
      // Preserve the beater's attack at its recorded speed, settling
      // smoothly into the lower tuning of the head over the first cycle.
      const t=j/48;
      const p=j*pitch+attack*(1-Math.exp(-t/8));
      const f=Math.floor(p),u=p-f;
      const read=z=>z.x[c][f]*(1-u)+z.x[c][f+1]*u;
      if(!shell)return read(s);
      // Same stroke, same position. Fade the room perspective after impact.
      const w=weight[0]*Math.exp(-((t/74)**2)),v=weight[1];
      return (1-v-w)*read(s)+w*read(r)*s.power/r.power+v*read(d)*s.power/d.power;
    });
    const b=eq(a,...bands[kick?'K':snare?'S':shell||l==='X'?'T':'H']);
    const low=shell?eq(b,['hp',46,.71],['lp',2350,.74]):null;
    return b.map((v,j)=>{
      const t=j/48,env=Math.exp(-.9*(Math.max(0,t-hold)/fall)**2);
      const hit=shell?1+(kick?.36:.15)*Math.exp(-t/12):1;
      const thick=low?.[j]??0;
      return (v+(kick?.042:.061)*Math.tanh(5*thick))*hit*env*Math.min(1,(j+1)/17,(n-1-j)/600);
    });
  });
  // Maintain the velocity curve and some individual variation. Leave
  // the engine's own stereo drum bus and its clipping margin intact.
  const body=Math.hypot(...y.map(ch=>rms(ch,0,4800)))/Math.SQRT2;
  const g=s.power*db(trim-2.5)/body;
  return y.map(ch=>ch.map(v=>.95*Math.tanh(g*v/.95)));
}
const map=[],takes=studio.map(print);
let frames=8192;
for(const [i,x] of takes.entries()){
  map.push({...meta.zones[i],start:frames,len:x[0].length});
  frames+=x[0].length+2048;
}
const pcm=new Float32Array(2*frames);
pcm[2*meta.mark]=pcm[2*meta.mark+1]=.88;
for(const [i,x] of takes.entries())for(const c of [0,1])for(let j=0;j<x[c].length;j++)pcm[(map[i].start+j)*2+c]=x[c][j];
const out='dev/sound-lab/out/heavy-jam/';
fs.mkdirSync(out,{recursive:true});
const path=out+'punch';
fs.writeFileSync(path+'.f32',pcm);
ff(['-y','-f','f32le','-ar',String(rate),'-ac','2','-i',path+'.f32','-codec:a','libmp3lame','-b:a','320k',path+'.mp3']);
const b=ff(['-i',path+'.mp3','-f','f32le','-']);
assert.equal(b.length,pcm.byteLength);
const audio=new Float32Array(b.buffer,b.byteOffset,b.length/4);
assert.ok(peak([audio])<1);
assert.equal(map.length,140);
const attrs={...meta,frames,sr:rate,zones:map,name:'Punch kit (recorded)',rev:.62,sref:-17.6,
  attribution:'DRSKit by the DrumGizmo team (Lars Muldjord, Bent Bisballe Nyeng) and Jes Eiler of DRSDrums. Interval combined the studio, close and room mixes of each stroke, preserved beater speed, tuned the shells, shaped decay and adjusted dynamics and EQ. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/'};
fs.writeFileSync(path+'.json',JSON.stringify(attrs));
console.log(frames,peak([audio]),Math.min(...contacts),sha(fs.readFileSync(path+'.mp3')));
if(process.argv.includes('--install'))for(const ext of ['json','mp3'])fs.copyFileSync(path+'.'+ext,'kits/punch.'+ext);
