// Below Zero. Sixteenth positions, with the kick slightly ahead of both
// picks. Let selected bass notes run across the short guitar strokes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {metal} from './range.mjs';
import {decode} from '../live/decode.mjs';

const rate=48000;
const phrase=metal();
export const step=rate*60/phrase.bpm/4;
export const frames=Math.round(64*step)+2*rate;
const roots=new Map();
for(const e of phrase.events)if(!roots.has(e.beat*4))roots.set(e.beat*4,e.n);
const library=JSON.parse(readFileSync('inst/bass-hd.json'));
const line=[
  [0,2.66],[3,1.53],[5,.85],[6,1.47],[8,1.53],[10,2.24],[13,1.72],[15,.72],
  [16,1.51],[18,.78],[19,2.46],[23,.68],[24,2.19],[27,1.64],[29,1.65],
  [32,2.31],[35,1.5],[37,.74],[38,1.35],[40,1.25],[42,1.22],[44,1.04],[46,1.39],
  [48,1.87],[51,1.82],[54,1.11],[56,9.28]
];
export function score(){
  const count=new Map();
  const bass=line.map(([slot,len])=>{
    const root=roots.get(slot);
    const palm=root===30&&![0,19,32,56].includes(slot);
    const dynamic=palm?.925:1;
    const takes=library.zones.filter(z=>z.root===root&&z.v===dynamic);
    const turn=count.get(root)??0;
    count.set(root,turn+1);
    const zone=takes[turn%takes.length];
    assert.ok(zone,'No recorded root at '+slot);
    return {slot,root,zone,len,level:palm?.76+.09*Math.cos(slot):1};
  });
  const kit=[];
  function hit(slot,lane,v,ms=0){kit.push({slot,lane,v,ms});}
  for(const {slot,level} of bass)hit(slot,'K',level,slot%4===0?0:1.35);
  for(const t of [11,30])hit(t,'K',.78);
  for(const t of [4,12,20,28,40,48,51,54])hit(t,'S',t===40?1:.93,5.2);
  for(const t of [10,18,27,37])hit(t,'S',.31,4);
  for(const t of [2,4,6,8,10,12,14,16,18,20,22,24,26,28,34,36,38,40,42])
    hit(t,'H',t%4===0?.87:.59,2+1.7*Math.cos(t));
  for(const [t,lane,v] of [[0,'C1',.89],[16,'C0',.69],[30,'O',.68],[32,'C1',.92],
    [44,'T',.72],[45,'T',.56],[46,'M',.78],[47,'F',.81],[56,'C0',1]])
    hit(t,lane,v);
  return {bass,kit};
}

function drums(notes){
  const bank=JSON.parse(readFileSync('dev/sound-lab/out/06/bank.json'));
  assert.equal(bank.rate,rate);
  const {samples}=decode({room:[],samples:bank.samples.filter(s=>s.kit==='tight'&&s.lane)});
  const volumes={K:1,S:1,H:.17,O:.21,T:.75,M:.77,F:.85,C0:.27,C1:.26};
  const out=[new Float32Array(frames),new Float32Array(frames)];
  const last={};
  for(const {slot,lane,v,ms} of notes){
    const takes=samples.filter(s=>s.lane===lane);
    const options=takes.filter(s=>s!==last[lane]||takes.length===1);
    const s=options.sort((a,b)=>Math.abs(a.layer-v)-Math.abs(b.layer-v))[0];
    assert.ok(s,lane);
    last[lane]=s;
    const at=Math.round(slot*step+ms*48);
    const end=lane==='O'?Math.round(32*step):frames;
    const rms=Math.sqrt(s.left.subarray(0,4800).reduce((p,x)=>p+x*x,0)/4800);
    const trim=volumes[lane]*v*.12/rms;
    for(const [c,ch] of [s.left,s.right].entries()){
      const len=Math.min(ch.length,end-at);
      for(let j=0;j<len;j++)out[c][at+j]+=ch[j]*trim*Math.min(1,(len-1-j)/480);
    }
  }
  return out;
}
function finger(notes){
  const out=new Float32Array(frames);
  const cache=new Map();
  for(const {zone:z,slot,len,level} of notes){
    if(!cache.has(z.part)){
      const file='inst/'+library.parts[z.part].file;
      const ff=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',file,'-f','f32le','-'],
        {maxBuffer:40000000,windowsHide:true});
      if(ff.error)throw ff.error;
      assert.equal(ff.status,0,ff.stderr.toString());
      const pcm=new Float32Array(ff.stdout.buffer,ff.stdout.byteOffset,ff.stdout.length/4);
      assert.ok(Math.abs(pcm.length-library.parts[z.part].frames)<1200);
      cache.set(z.part,pcm);
    }
    const src=cache.get(z.part).subarray(z.start,z.start+z.len);
    const max=src.subarray(0,6400).reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    const from=Math.max(0,src.findIndex(x=>Math.abs(x)>.12*max)-64);
    const at=Math.round(slot*step+48*(2.8+Math.sin(slot)));
    const speed=library.sr/rate*2**(z.tune/1200);
    const n=Math.round(step*len);
    const tail=Math.min(.38*n,slot===56?13500:1728);
    assert.ok(from+n*speed+1<src.length&&at+n<=frames);
    const rms=Math.sqrt(src.subarray(from,from+3200).reduce((p,x)=>p+x*x,0)/3200);
    let low=0;
    for(let j=0;j<n;j++){
      const t=from+j*speed,i=Math.floor(t);
      const x=(src[i]+(src[i+1]-src[i])*(t-i))*.135*level/rms;
      low+=.043*(x-low);
      const color=low+.22*Math.tanh(6*(x-low));
      const release=.5-.5*Math.cos(Math.PI*Math.min(1,(n-1-j)/tail));
      const dip=1-.32*Math.exp(-j/1300);
      out[at+j]+=color*release*Math.min(1,j/72)*dip;
    }
  }
  return [out,out];
}
export function backing(){
  const {kit,bass}=score();
  return {kit:drums(kit),bass:finger(bass)};
}
