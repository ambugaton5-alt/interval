import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {at,tempo,frames,out,rate} from './clock.mjs';
import {db,lu,sha} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {room} from '../connected/studio.mjs';
import {print} from './print.mjs';
import {sections} from './form.mjs';

const read=k=>{
  const b=readFileSync(out+k+'.f32');
  assert.equal(b.length,frames*4);
  return new Float32Array(b.buffer,b.byteOffset,frames);
};
const pair=k=>[read(k+'L'),read(k+'R')];
const fresh=()=>new Float32Array(frames);
const tag=process.argv.includes('--alt')?'B':'A',alt=tag==='B';
const tide=process.argv.includes('--low-tide');
assert.ok(!tide||!alt,'Use track one as the source for Low Tide');
const gain=alt||tide?JSON.parse(readFileSync(out+'gain.json')):{};
const lowTide=tide?JSON.parse(readFileSync(out+'low-tide/band.json')):undefined;
function replacement(name,target,keys){
  const channels=keys.map(key=>{
    const x=read('low-tide/'+key);
    assert.equal(sha(Buffer.from(x.buffer,x.byteOffset,x.byteLength)),lowTide[key]);
    return x;
  });
  const level=lu(channels.length===2?channels:[channels[0],channels[0]]);
  const scale=db(target-level)/gain[name];
  lowTide[name+'Trim']=scale;
  return channels.map(x=>x.map(v=>v*scale));
}
// Retain the first performance faders, including the lead. Bring in
// new bass and drums before the first pick and fade their tails across
// the quiet returns. Preserve the original rhythm section elsewhere.
function splice(current,fresh){
  for(const [first,after] of [[29,101],[113,133]]){
    const start=at(first,0,-66),end=at(after);
    for(let i=start;i<end;i++){
      const w=Math.min(1,(i-start)/(rate*.04),(end-i)/(rate*.13));
      current[i]+=(fresh[i]-current[i])*w;
    }
  }
}
const sum=[fresh(),fresh()],send=fresh();
function add(name,pcm,target,amount){
  const volume=gain[name]??=db(target-lu(pcm));
  console.log(name,(20*Math.log10(volume)).toFixed(2));
  for(let c=0;c<2;c++)for(let i=0;i<frames;i++){
    const v=pcm[c][i]*volume;
    sum[c][i]+=v;
    send[i]+=v*amount*.5;
  }
}
function stereo(x,bias,wet,delay=[.75,.5]){
  const filtered=eq(x,['hp',330,.72],['lp',3400,.7]);
  return [-1,1].map((side,c)=>{
    const t=Math.round(rate*delay[c]*60/tempo),ch=fresh();
    for(let j=0;j<frames;j++){
      const tail=j<t?0:filtered[j-t]+(j<2*t?0:.31*filtered[j-2*t]);
      ch[j]=x[j]*Math.sqrt(1+side*bias)+tail*wet*(1-side*.15);
    }
    return ch;
  });
}
const wall=tide?replacement('wall',-21.5,['guitarL','guitarR']):pair('wall2').map((x,side)=>eq(x,['peak',side?163:144,.87,2.6],
  ['peak',side?2400:1900,1.32,-1.7],['high',4100,.71,-1.28]));
for (const x of wall)for(let i=0;i<frames;i++){
  // Let the upper voices carry the tune through the lift. Abrupt changes
  // happen only inside a written rest.
  if(i>=at(65,-.5)&&i<at(101,-.5))x[i]*=.757;
  else if(i>=at(113,-.5))x[i]*=1.086;
}
add('wall',wall,-23.1,tide?.46:.3);
const kit=pair('kit').map(x=>eq(x,['high',5300,.78,-1.3],['peak',277,.81,-.95]));
if(tide)replacement('kit',-24.95,['kitL','kitR']).forEach((x,c)=>splice(kit[c],x));
add('kit',kit,-25.2,.36);
const bass=read('bassL');
// Keep a separate, centred bass foundation. Catch the upper wound
// string in the band where a telephone can still carry the riff.
const edge=eq(bass,['hp',245,.73],['peak',690,.82,2.75],['lp',2700,.8]);
for(let i=0;i<frames;i++)edge[i]=Math.tanh(edge[i]*27);
const grit=eq(edge,['hp',162,.73],['lp',1700,.77]);
for(const [a,b] of [[29,101],[113,133]]){
  const start=at(a,-.1),end=at(b,-.1);
  for(let i=start;i<end;i++)bass[i]=1.13*bass[i]+.067*grit[i];
}
if(tide)splice(bass,replacement('bass',-25.4,['bassL'])[0]);
add('bass',[bass,bass],-25.6,.092);
const clean=stereo(read('clean'+tag),-.22,.206);
add('clean',clean,-26.6,.77);
const lead=stereo(read('lead'+tag),.16,.143);
add('lead',lead,-25.1,.56);
const twin=stereo(read('twin'+tag),-.45,.122);
add('twin',twin,-26.6,.49);
const keys=pair('piano'+tag).map(x=>eq(x,['hp',58,.76],['peak',336,.91,-1.22],['high',4600,.71,-.74]));
add('keys',keys,-26.3,.67);
add('ep',pair('ep'),-27.1,.54);
const signature=sha(Buffer.from(send.buffer)).slice(0,16);
const cache='room-'+signature;
if(!existsSync(out+cache+'R.f32')){
  const wet=await room(eq(send,['hp',152,.75],['lp',6800,.74]));
  for (const [j,x] of wet.entries())writeFileSync(out+cache+['L','R'][j]+'.f32',Buffer.from(x.buffer,x.byteOffset,x.byteLength));
}
add('room',pair(cache),-33.6,0);
const master=gain.master??=db(-20.2-lu(sum));
if(!alt&&!tide)writeFileSync(out+'gain.json',JSON.stringify(gain));
let peaks=0;
for(let i=0;i<frames;i++){
  const peak=Math.max(Math.abs(sum[0][i]),Math.abs(sum[1][i]))*master;
  const g=master*(peak<.64?1:(.64+.118*Math.tanh((peak-.64)/.118))/peak);
  if(peak>=.64)peaks++;
  for(const x of sum)x[i]*=g*Math.min(1,(frames-i-1)/18000);
}
console.log('Affected',peaks);
assert.ok(peaks<frames*.001);
const levels=sections.map(([bar,section],i)=>{
  const end=sections[i+1]?.[0]??141;
  return [section,+lu(sum.map(x=>x.subarray(at(bar),at(end)))).toFixed(2)];
});
console.log(levels);
print(sum,tide?4:alt?2:1,'The Weight of Water'+(tide?' - Low Tide':alt?' - Interrupted':''),
  {gain,peaks,levels,signature,lowTide});
