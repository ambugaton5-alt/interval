// Jeff Learman, jRhodes3d (1977 Mark I Stage 73). CC BY 4.0 samples.
// https://github.com/sfzinstruments/jlearman.jRhodes3d
// Original local derivative for a listening study at the Studio clock.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ff,input,rate,rms} from '../../pressure/common.mjs';
import {eq,oversample} from '../../pressure/amp.mjs';

const frame=t=>Math.round(t*rate)+256;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const db=x=>10**(x/20);
export const bank=JSON.parse(input('inst/ep-hd.json'));
const root='dev/sound-lab/out/relay/ffmpeg.exe';
if(!process.env.FFMPEG&&existsSync(root))process.env.FFMPEG=root;
assert.equal(bank.channels,1);
const decodes=new Map(),layers=new Map();

// Interpolate between real velocity centres, including the wide gap in
// the upper register. Do not fabricate a middle layer by changing pitch.
export function pair(n,touch){
  const zones=bank.zones.filter(z=>z.lo<=n&&n<=z.hi).sort((a,b)=>a.vlo-b.vlo);
  assert.ok(zones.length&&Number.isFinite(touch));
  const centre=z=>(z.vlo+z.vhi)/2;
  const b=zones.find(z=>centre(z)>=touch)??zones.at(-1);
  const a=zones[Math.max(0,zones.indexOf(b)-1)];
  const w=a===b?0:clamp((touch-centre(a))/(centre(b)-centre(a)),0,1);
  return {a,b,w};
}

// On this bank the builder preserves the onset phase across dynamics.
// Check the correlation *after* individual tuning, over the first 180 ms.
// Each recording has already been levelled independently in the HD bank.
function source(z,n){
  const key=z.part+'/'+z.start+'/'+n;
  if(layers.has(key))return layers.get(key);
  if(!decodes.has(z.part)){
    const part=bank.parts[z.part];
    const path='inst/'+part.file;
    input(path);
    const bytes=ff(['-i',path,'-f','f32le','-']);
    const audio=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    assert.equal(audio.length,part.frames);
    decodes.set(z.part,audio);
  }
  const data=decodes.get(z.part).subarray(z.start,z.start+z.len);
  const increment=bank.sr/rate*2**((n-z.root+z.tune/100)/12);
  const samples=new Float32Array(Math.floor((z.len-3)/increment));
  for(let i=0;i<samples.length;i++){
    const q=i*increment,k=Math.floor(q),f=q-k;
    const a=data[k?k-1:0],b=data[k],c=data[k+1],d=data[k+2];
    samples[i]=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
  }
  const level=rms(samples,0,.18*rate);
  assert.ok(level>.001);
  const take={samples,level};
  layers.set(key,take);
  return take;
}

function strike(mono,row){
  const {n,start,stop,damp,v,touch,gain}=row;
  const {a,b,w}=pair(n,touch);
  const low=source(a,n),high=source(b,n);
  const x=low.samples,y=high.samples;
  assert.ok(Math.min(x.length,y.length)>=stop-start,'Short recording at '+n);
  let dot=0;
  const count=.18*rate;
  for(let i=0;i<count;i++)dot+=x[i]*y[i];
  const rho=dot/(count*low.level*high.level);
  const weight=1/Math.sqrt((1-w)**2+w*w+2*rho*w*(1-w));
  assert.ok(Number.isFinite(weight)&&weight<1.6,'Check sample phase');
  const energy=.091*v**1.49*gain*weight;
  const gl=energy*(1-w)/low.level,gh=energy*w/high.level;
  // The damper initially touches the tine gently, then stops its motion.
  // A re-strike on a ringing tine shortens the previous decay.
  const release=1/(stop-damp);
  for(let j=0;j<stop-start;j++){
    const i=start+j;
    const envelope=i<=damp?1:Math.exp(-7*((i-damp)*release)**1.4);
    const edge=Math.min(1,j/11,(stop-i-1)/72);
    mono[i]+=(gl*x[j]+gh*y[j])*envelope*edge;
  }
  return {root:a.root,lo:a.vlo,hi:b.vlo,blend:w,correlation:rho};
}

// One active damper per physical key. Resolve ownership before rendering,
// including an early pedal catch followed by a re-strike on that key.
export function plan(notes,pedals,frames){
  const previous=new Map(),rows=[];
  for(const e of notes.toSorted((a,b)=>a.t-b.t)){
    const {n,t,v,d}=e;
    assert.ok(Number.isInteger(n)&&d>0&&Number.isFinite(t)&&v>0&&v<=1);
    const start=frame(t),keyUp=frame(t+d);
    const pedal=pedals.find(p=>p.start<=keyUp&&keyUp<p.end);
    const damp=pedal?.end??keyUp;
    const stop=Math.min(frames,damp+Math.round(rate*(.235-.00176*(n-48))));
    assert.ok(start>=256&&start<keyUp&&stop>damp);
    const old=previous.get(n);
    if(old){
      assert.ok(old.start<start,'Simultaneous strikes of the same key');
      old.damp=Math.min(old.damp,start);
      old.stop=Math.min(old.stop,start+Math.round(.032*rate));
    }
    const touch=clamp(.24+(v-.416)*2.91,.10,.96);
    // Balance the direct pickup under the upper bell, where the hit on
    // B4 can otherwise leap out ahead of its neighbours.
    const gain=db(n>=69&&n<74?-.47:n>=74?.12:n===52?-.73:0);
    const row={n,t,v,start,keyUp,damp,stop,touch,gain};
    previous.set(n,row);
    rows.push(row);
  }
  return rows;
}

export function render(notes,pedals,frames){
  const rows=plan(notes,pedals,frames);
  const mono=new Float32Array(frames);
  for(const row of rows)row.recording=strike(mono,row);
  return {rows,mono};
}

export function stage(mono){
  // Let the upper partials speak into a low-gain preamp. Keep one clean
  // fundamental in the centre. Opposed gain changes fold to exactly mono.
  const pre=eq(mono,['hp',85,.74],['peak',285,.82,-1.8],['high',1370,.707,3.4]);
  let memory=0;
  const amp=oversample(pre,x=>{
    memory+=(Math.abs(x)-memory)*(Math.abs(x)>memory?.0018:.00014);
    const drive=3.46/(1+memory*.61),bias=.19;
    return (Math.tanh(bias+drive*x)-Math.tanh(bias))/3.18;
  });
  const tone=eq(amp,['hp',60,.6],['peak',1030,1.07,-2.75],
    ['peak',1950,.91,.7],['lp',6800,.76],['high',5330,.71,-2.1]);
  // A quiet pair of opposing tape voices. Retain only the difference
  // between them to avoid a comb on mono playback. Their source is the
  // amplified pickup itself and there is no room or extra feedback.
  const motion=eq(tone,['hp',275,.7],['lp',4300,.7]);
  function tap(i){
    if(i<0)return 0;
    const j=Math.floor(i);
    return motion[j]+(i-j)*(motion[j+1]-motion[j]);
  }
  const l=new Float32Array(mono.length),r=new Float32Array(mono.length);
  for(let i=256;i<mono.length;i++){
    const t=(i-256)/rate;
    const pan=Math.sin(t*2*Math.PI*3.92);
    const depth=.00135*rate*Math.sin(t*2*Math.PI*.52);
    const head=i-.014*rate;
    const side=.127*pan*tone[i]+.084*(tap(head-depth)-tap(head+depth));
    const centre=tone[i]*(1+.043*pan);
    l[i]=centre-side;
    r[i]=centre+side;
  }
  return [l,r];
}
