// Short mechanical sounds made by the same strings. A touch excites a
// lossy set of partials at each string, then the palm arrests the motion.
import {filter} from '../pressure/amp.mjs';
import {rate,rms} from '../pressure/common.mjs';
const rad=2*Math.PI/rate;
const frame=t=>Math.round(rate*t);
function random(seed){
  let s=(seed|0)||1;
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/2147483648-1};
}

function scatter(x,offset,level,out){
  // A long slide starts almost silently. Match the strongest stretch
  // of friction so a slow start never turns into a burst of noise.
  let peak=0;
  const span=frame(.012);
  for(let i=0;i<=x.length-span;i+=span/4)peak=Math.max(peak,rms(x,i,span));
  const gain=peak?level/peak:0;
  for(let k=0;k<x.length&&k+offset<out.length;k++){
    if(k+offset>=0)out[k+offset]+=gain*x[k]*Math.min(1,k/14,(x.length-1-k)/244);
  }
}

function struck(x,f,offset,loss,gain,r){
  // Partial frequency and damping vary along the length of the string.
  const point=.11+.072*r();
  for(let h=1;h<=Math.min(30,6600/f);h++){
    const freq=f*h*Math.sqrt(1+.00012*h*h)*(1+.018*r());
    const decay=Math.exp(-(1+.055*h*h)/(rate*loss));
    const a=2*Math.cos(rad*freq)*decay;
    const b=-decay*decay;
    let y1=0,y2=0;
    const v=gain*Math.sin(h*point*Math.PI)*(1+r()*.33)/Math.sqrt(h);
    for(let k=offset;k<x.length;k++){
      const hammer=k-offset;
      const drive=hammer<20?(1-hammer/20)*(.17+r()):0;
      const y=a*y1+b*y2+drive;
      x[k]+=(y-y1)*v;
      y2=y1;
      y1=y;
    }
  }
}

export function contact({at,type,v,ring},out){
  const r=random(frame(at)+43);
  const hard=type==='slap';
  const x=new Float32Array(frame(hard?.18:.125));
  for(const [j,f] of [82.4,110,146.8,196,247,330].entries()){
    struck(x,f,Math.floor((j*.0012+.0007*(1+r()))*rate),
      (hard?.042:.026)*(1+.2*r()),j<3?1:.72,r);
  }
  const hp=filter('hp',63,.8),lp=filter('lp',hard?5200:3100,.65);
  for(let k=0;k<x.length;k++)x[k]=hp(lp(x[k]+r()*3.4*Math.exp(-k/(.009*rate))));
  scatter(x,frame(at),v*(hard?.235:.029),out);
  if(ring!==undefined){
    const tail=new Float32Array(frame(.155));
    struck(tail,[82.4,110,146.8,196,247,330][ring],0,.13,1,r);
    scatter(tail,frame(at+.036),.025*v,out);
  }
}

// Friction only while a finger is moving. Wound strings excite the
// pickup in short bursts as the fingertip crosses each fret crown.
export function travel(e,m,from,out){
  const distance=Math.abs(m.to-from);
  if(!distance)return;
  const n=frame(m.end-m.at);
  const r=random(frame(m.at)+e.s);
  const x=new Float32Array(n+frame(.025));
  const hp=filter('hp',780,.67),lp=filter('lp',3950,.7);
  let state=0,phase=0;
  for(let k=0;k<n;k++){
    const u=k/n,speed=6*u*(1-u);
    const drive=(.65+.35*r())*speed;
    phase+=rad*(790+790*speed+350*r());
    state=.93*state+.07*r();
    x[k]=drive*(r()+Math.sin(phase)*(.32+.4*state));
  }
  for(let j=0;j<distance;j++){
    const offset=Math.round(n*(j+.47)/distance);
    struck(x,e.hz*(1+.12*r()),offset,.007,.22,r);
  }
  for(let i=0;i<x.length;i++)x[i]=lp(hp(x[i]));
  scatter(x,frame(m.at),(e.s<3?.0033:.00053)*e.v*(.74+.26*r())*
    Math.min(1,.065*rate/n),out);
}
