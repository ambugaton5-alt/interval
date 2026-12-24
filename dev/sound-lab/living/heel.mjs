// Alternative performance, leaving the original form and lead intact.
// A sample owns its approach, contact, decay and hand release. The
// amplifier sees a single continuous pickup on each side of the band.
import assert from 'node:assert/strict';
import {recorded,bank} from '../pressure/pickup.mjs';
import {rate,rms,ff,input,sha} from '../pressure/common.mjs';
import {eq,filter} from '../pressure/amp.mjs';
import {at,frames} from './clock.mjs';
import {contact as touch,travel} from '../connected/contact.mjs';

const ms=rate/1000;
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
const active=new Set(['weight','drift','rise','flight','fault']);
const takes=new Map();
const feel=[-.21,1.3,.26,-.55,.32,-1.39,1.8,-.4,-1.2,.23,1.34,-.84,.66];
const measured=[-10,-18,-17,-13,-9,-1,-4,-3,0,3];

function take(key){
  if(takes.has(key))return takes.get(key);
  let src,root,tune;
  if(key==='sg'){
    const path='dev/sound-lab/out/06/eg/6-0-palm.wav';
    assert.equal(sha(input(path)),'59b786f269782962e8ee7f64e8dbbe0a8f8e6dfc25d1b55bb27cdb2064a92943');
    const bytes=ff(['-i',path,'-ar',String(rate),'-ac','1','-f','f32le','-']);
    src=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    root=40;tune=2;
  }else{
    const palm=key.startsWith('p/');
    const name=palm?'lead':'electric-hd';
    const z=bank(name).zones.find(z=>palm?z.str===0&&z.pm&&z.root===Number(key.slice(2)):z.take===key);
    assert.ok(z,key);
    assert.equal(bank(name).sr,rate);
    src=recorded(name,z).src;
    root=z.root;
    tune=palm?measured[root-40]:z.tune;
  }
  const probe=Array.from({length:90},(_,j)=>rms(src,j*ms,3*ms));
  const peak=Math.max(...probe);
  const contact=(1+probe.findIndex((v,i)=>v>.44*peak&&rms(src,i*ms,13*ms)>.34*peak))*ms;
  const body=rms(src,contact+6*ms,70*ms);
  assert.ok(contact&&body>.0001&&Number.isFinite(tune));
  const row={src,root,tune,contact,body};
  takes.set(key,row);
  return row;
}

const group=new Map();
function full(n,turn,side){
  if(!group.has(n)){
    const hard=bank('electric-hd').zones.filter(z=>z.v>.7);
    const root=hard.reduce((r,z)=>Math.abs(z.root-n)<Math.abs(r-n)?z.root:r,hard[0].root);
    assert.ok(Math.abs(root-n)<=2);
    group.set(n,hard.filter(z=>z.root===root));
  }
  return group.get(n)[(side?[2,0,3,1,3,1,0,2]:[0,1,2,3,1,2,3,0])[turn%8]].take;
}
function muted(n,turn,side){
  const shift=Math.max(0,Math.min(6,n-40));
  const j=(turn+shift)%8;
  const k=(side?[2,1,0,3,0,1,2,3]:[0,3,1,2,3,2,0,1])[j];
  if(n<=40&&k===3)return 'sg';
  return 'p/'+(40+shift+k);
}

// Hand the gallop to the other side when the written run starts. Let
// the freed hand sustain a power chord and answer on a different pickup.
function part({bar,section,riff},side){
  if(!active.has(section))return [];
  if(bar>=89&&bar<=96){
    if(side===(bar<93?1:0)){
      const shape=[[0,8],[0,6,12],[0,10],[0,6,8,12]][(bar-89)%4];
      return shape.map((i,k)=>({bar,section,n:riff[0].n,i,v:k?.81:.96,
        d:(shape[k+1]??16)-i-.19,art:'chord',held:true}));
    }
    return riff.map(e=>({...e,bar,section,
      // The fretting hand can reach across an open low C in the walk
      // down from B flat through A flat. Leave the G dominant unclouded.
      n:(bar===90||bar===91)&&e.i%4?36:e.n,
      art:e.i%8===0?'chord':e.art}));
  }
  return riff.map(e=>({...e,bar,section}));
}
export function hands(bars,side){
  assert.ok(side===0||side===1);
  const hits=bars.flatMap(row=>part(row,side));
  const counts=new Map();
  const peer=new Map();
  // Once the players split the figure, a per-pitch rotation alone
  // cannot prevent them meeting on the same take at the next unison.
  if(side)for(const h of hands(bars,0))peer.set(h.bar*16+h.i,h);
  return hits.map(({i,n,bar,d,v,art,section,held},j)=>{
    const next=hits[j+1],before=hits[j-1];
    const clock=at(bar,i);
    const gap=next?at(next.bar,next.i)-clock:rate*3;
    const turn=counts.get(n)??0;
    counts.set(n,turn+1);
    const short=gap<ms*195;
    const prev=before?clock-at(before.bar,before.i):rate;
    const up=art==='pickup'||prev<ms*172&&i%2===1;
    const feelAt=k=>feel[(j+k+side*5)%feel.length];
    const lag=(side?4.85:-1.8)+(v<.72?2.2:0)+feelAt(0)*1.64+feel[(bar+side)%13];
    const other=peer.get(bar*16+i);
    const start=other?Math.min(at(bar,i,lag),other.start+11*ms):at(bar,i,lag);
    const punch=art==='chord';
    const palm=art==='pickup'||art==='palm';
    const link=next&&gap<.58*rate&&n>37&&next.n>36&&next.n!==n&&Math.abs(n-next.n)<=3&&
      (i===12&&next.i===14||n===39&&next.n===38&&(bar+side)%3!==0);
    const nominal=at(bar,i+d)-clock;
    const span=held?gap*.96:short?gap*.81:palm?Math.min(gap*.86,nominal*(v>.85?1.23:.9)):
      link?gap:Math.min(gap*.957,nominal+(gap-nominal)*(section==='fault'?.12:section==='rise'?.77:.48));
    const release=start+Math.round(Math.min(span+feelAt(3)*12*ms,gap-13*ms,nominal+ms*125));
    const end=Math.min(start+gap-Math.round(9*ms),release+Math.round((palm?44:69)*ms));
    const stop=[48,64,80,100,112,132].includes(bar)?at(bar,8,-25):frames;
    assert.ok(n>=36&&n<=47&&Number.isInteger(n));
    const strings=[{pitch:n,id:palm?muted(n,turn,side):full(n,turn,side),level:1}];
    if(punch&&!short){
      strings.push({pitch:n+7,id:full(n+7,turn+2,side),level:section==='rise'?.66:.45});
      if(d>4&&section==='rise')strings.push({pitch:n+12,id:full(n+12,turn+3,side),level:.32});
    }
    if(palm){
      strings.push({pitch:n,id:full(n,turn,side),level:1.10+.2*feelAt(1),edge:true});
      if(v>.65&&!up&&!short)strings.push({pitch:n+7,id:full(n+7,turn+2,side),level:.31,brush:true});
    }
    if(other)for(const s of strings){
      const pm=s.id==='sg'||s.id.startsWith('p/');
      for(let k=1;other.strings.some(p=>p.id===s.id);k++){
        assert.ok(k<=8,'No independent take');
        s.id=(pm?muted:full)(s.pitch,turn+k,side);
      }
    }
    return {i,bar,section,art,start,release:Math.min(release,stop-ms*19),end:Math.min(stop,end),
      brake:gap>span+ms*91&&!link&&!short,held:!!held,
      v,up,palm,strings,slide:link?next.n-n:0,side,j,cents:(side?3.3:-3.1)+feelAt(2)*1.45};
  });
}

function string(out,from,e,s,k){
  const {src,contact,tune,body,root}=take(s.id);
  const offset=s.edge?0:Math.round(k*ms*(e.side?3.3:2.2));
  const start=e.start+offset,end=e.end;
  const ratio=2**((s.pitch-root+(tune+e.cents)*.01)/12);
  const before=Math.floor(contact/ratio);
  let pos=contact-before*ratio;
  const force=e.v**1.56*(e.up?.83:1)*(e.palm?1.62:.84);
  const level=.081*force*s.level/body;
  // Different winding noise on the same pitch. Preserve the recorded
  // palm's low string motion, with the native fret supplying only bite.
  const edge=filter('hp',390,.81);
  const loosen=Math.round(ms*(e.art==='pickup'?26:e.palm?46:65));
  const release=Math.min(e.release-Math.round(k*ms*7),end-loosen);
  const slide=e.slide&&!s.edge?e.slide:0;
  const shift=ms*(e.side?99:88);
  if(slide&&!k&&end-from>shift)
    travel({s:0,v:e.v,hz:440*2**((s.pitch-69)/12)},
      {at:(end-from-shift)/rate,end:(end-from)/rate,to:s.pitch-36+slide},s.pitch-36,out);
  let damped=0;
  for(let f=start-before;f<end;f++){
    const i=Math.floor(pos),a=pos-i;
    assert.ok(i>=0&&i+2<src.length,s.id);
    const b=src[i],c=src[i+1],l=src[i-1]??b,r=src[i+2];
    let x=b+.5*a*(c-l+a*(2*l-5*b+4*c-r+a*(3*(b-c)+r-l)));
    const t=Math.max(0,f-start)/rate;
    if(s.edge)x=edge(x)*Math.exp(-t*(e.up?21:13));
    if(s.brush)x*=Math.exp(-t*20);
    const loss=ease((f-release)/(end-release));
    const tone=1-Math.exp(-2*Math.PI*(290+(1-loss)**2*11900)/rate);
    damped+=(x-damped)*tone;
    const lift=ease((f-start+before)/33);
    const fade=(1-loss)*(e.palm?Math.exp(-t*3.6):.72+.28*Math.exp(-t*13));
    if(f>=from&&f<from+out.length)out[f-from]+=level*damped*lift*fade;
    const move=slide*ease(1-(end-f)/shift);
    const pull=(e.palm?2:14)*e.v*Math.exp(-t/.063);
    const squeeze=s.pitch>36&&!e.palm?ease((t-.095)/.23)*
      (3+Math.sin(t*(25+(e.j%6))+(e.side?.3:1.4))*(e.held?7:4)):0;
    pos+=ratio*2**((move-.07*Math.sin(2*Math.PI*move)+(squeeze+pull)/100)/12);
  }
}
export function pickup(bars,side,{from=0,to=frames}={}){
  const notes=hands(bars,side).filter(e=>e.end>from&&e.start<to+rate*.03);
  return playHand(notes,from,to);
}
export function playHand(notes,from,to){
  const di=new Float32Array(to-from);
  for(const e of notes){
    e.strings.forEach((s,k)=>string(di,from,e,s,k));
    if(e.brake)touch({at:(e.end-from)/rate-.019,v:e.palm?.036:.066,type:'heel'},di);
  }
  return {di:eq(di,['hp',39,.7]),notes};
}
