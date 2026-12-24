import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rate,rms} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {dir,verified} from './sources.mjs';

// Body tuning in cents measured around 57–104 ms, after the initial
// sharp excursion. Leave the pitch and noise of the attack intact.
const tuning={33:[-28,-15,-17],36:[4,-8,-1],39:[-21,-21,-37],51:[-40,-34,-40]};

function prepare(row,n){
  const {art,id,rr,n:root}=row;
  const rel=art==='rel',b=readFileSync(dir+id);
  assert.equal(b.readUInt16LE(20),1);
  assert.equal(b.readUInt16LE(22),1);
  assert.equal(b.readUInt32LE(24),44100);
  assert.equal(b.readUInt16LE(34),24);
  assert.equal(b.toString('ascii',36,40),'data');
  const count=b.readUInt32LE(40)/3;
  const input=Float32Array.from({length:count},(_,i)=>b.readIntLE(44+i*3,3)/8388608);
  const ratio=44100/rate*2**(rel?0:(n-root+tuning[root][rr-1]/100)/12);
  const raw=Float32Array.from({length:Math.floor((count-1)/ratio)},(_,i)=>{
    const k=i*ratio,j=Math.floor(k);
    return (input[j]+(k-j)*(input[j+1]-input[j]))*Math.min(1,i/(rel?140:32));
  });
  // Release noise has no phase relationship to the sounding string.
  const left=rel?eq(raw,['hp',196,.73],['lp',3900,.74]):
    eq(raw,['hp',36,.73],['high',1450,.72,-2.6],['lp',4900,.74]);
  const trim=(rel?.0033:.091)/rms(left,0,rel?3360:4512);
  assert.ok(Number.isFinite(trim)&&trim<2);
  return {left,trim,contact:0,id,rr,root};
}

export function pickedTouches(){
  const rows=verified().files,cache=new Map(),turns=new Map();
  return (n,art)=>{
    // Use a neighbouring take only within a semitone, never a shifted
    // scrape as an attack. Keep an independent rotation for every root.
    const choices=rows.filter(f=>f.art===art&&Math.abs(f.n-n)<=1);
    if(!choices.length)return;
    const key=art+'/'+choices[0].n,index=turns.get(key)??0;
    turns.set(key,index+1);
    const row=choices[index%choices.length],id=n+'/'+row.id;
    if(!cache.has(id))cache.set(id,prepare(row,n));
    return cache.get(id);
  };
}
