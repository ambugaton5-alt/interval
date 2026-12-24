import {db,rate} from './common.mjs';

// RBJ sections. The shelf slope parameter is fixed at unity.
export function filter(kind,hz,q=.707,gain=0,sr=rate){
  const w=2*Math.PI*hz/sr,c=Math.cos(w),s=Math.sin(w),a=s/(2*q),A=db(gain/2);
  const t=Math.sqrt(2*A)*s,b=A+1,d=A-1;
  const [b0,b1,b2,a0,a1,a2]={
    hp:[(1+c)/2,-(1+c),(1+c)/2,1+a,-2*c,1-a],
    lp:[(1-c)/2,1-c,(1-c)/2,1+a,-2*c,1-a],
    peak:[1+a*A,-2*c,1-a*A,1+a/A,-2*c,1-a/A],
    low:[A*(b-d*c+t),2*A*(d-b*c),A*(b-d*c-t),b+d*c+t,-2*(d+b*c),b+d*c-t],
    high:[A*(b+d*c+t),-2*A*(d+b*c),A*(b+d*c-t),b-d*c+t,2*(d-b*c),b-d*c-t]
  }[kind];
  let v=0,u=0;
  return x=>{
    const y=x*b0/a0+v;
    v=x*b1/a0-y*a1/a0+u;
    u=x*b2/a0-y*a2/a0;
    return y;
  };
}
export function eq(x,...bands){
  const y=x.slice();
  for(const band of bands){
    const f=filter(...band);
    for(let i=0;i<y.length;i++)y[i]=f(y[i]);
  }
  return y;
}

// Four-phase interpolation and a matched decimator. Keep the stages
// between the two anti-alias filters at 192 kHz, including feedback.
const half=48;
const kernel=Float64Array.from({length:half*2+1},(_,i)=>{
  const n=i-half,p=Math.PI*n;
  return (n?Math.sin(.221*p)/p:.221)*(.42+.5*Math.cos(p/half)+.08*Math.cos(2*p/half));
});
export function oversample(x,step){
  const y=new Float32Array(x.length);
  const padded=new Float32Array(x.length+48);
  padded.set(x,24);
  const ring=new Float64Array(256);
  for(let j=0;j<x.length+24;j++){
    for(let k=0;k<4;k++){
      let u=0;
      for(let i=k,a=j+24;i<kernel.length;i+=4)u+=kernel[i]*padded[a--];
      const h=(j*4+k)&127;
      ring[h]=ring[h+128]=step(4*u);
    }
    if(j>=24){
      let v=0;
      for(let i=0,h=(j*4&127)+128;i<kernel.length;i++)v+=kernel[i]*ring[h-i];
      y[j-24]=v;
    }
  }
  return y;
}
export const voices=['Flint','Cinder'];
function triodes(voicing,side){
  const dark=voicing===1;
  let charge=0,cathode=0,feedback=0;
  const coupling=filter('hp',dark?68:93,.65,0,4*rate);
  const grid=filter('lp',dark?4200:5900,.61,0,4*rate);
  const lift=filter('low',480,.707,dark?-1.5:-4,4*rate);
  const dc=filter('hp',44,.67,0,4*rate);
  const output=filter('lp',9300,.72,0,4*rate);
  const drive=(side?.91:1)*(dark?14:23);
  return x=>{
    charge+=(Math.abs(x)-charge)*(Math.abs(x)>charge?.00135:.000072);
    const a=Math.tanh(x*drive+.16-.72*charge);
    cathode+=(a-cathode)*.00039;
    const b=grid(lift(coupling(a-cathode)));
    const c=dc(Math.tanh((b-.058)*(dark?2.7:3.55)+.19*cathode));
    const power=Math.tanh((c-.18*feedback)*(dark?1.98:2.35)/(1+1.52*charge));
    feedback+=.083*(power-feedback);
    return output(power);
  };
}

// A separate modelled speaker and close mic for each side. Early
// reflections mix at low level, before the shared room.
function cabinet(x,side,dark){
  const z=eq(x,['hp',dark?68:74,.82],['peak',side?108:96,1.5,dark?3.2:2.8],
    ['peak',side?186:201,1.23,-3.1],['peak',355,1.34,dark?-.85:-3.1],
    ['peak',side?524:608,2.05,-1.6],['peak',side?889:795,1.08,dark?-2.9:-5.2],
    ['peak',side?1200:1150,3,-1.65],['peak',side?1610:1480,1.4,1.7],
    ['peak',side?2360:2010,2.83,-2.2],['peak',side?3150:2850,2.3,dark?1.6:2.4],
    ['peak',side?3730:3470,3.1,-2.4],['peak',side?4250:4070,3,2.45],
    ['high',1900,.707,dark?4.7:5],['lp',side?5360:5770,.82],['lp',dark?6100:6630,.71]);
  const d=side?11:8,e=side?23:29;
  return z.map((v,i)=>v+(z[i-d]||0)*.16-(z[i-e]||0)*.096+(z[i-76]||0)*.053);
}
export function heavy(pick,side,voice=0){
  const {di,hand,palm}=pick,dark=voice===1;
  const ped=eq(di,['hp',dark?50:64,.78],['low',dark?225:275,.707,dark?-4.3:-7.8],
    ['peak',dark?1030:1550,.8,dark?1.4:2.4],['high',1980,.707,2.3],['lp',7800,.72]);
  const amp=oversample(ped,triodes(voice,side));
  const low=eq(di,['hp',36,.68],['lp',112,.8],['lp',164,.69]);
  const smooth=filter('lp',dark?1250:1360,.62);
  const gate=filter('lp',172,.61);
  const speaker=cabinet(amp,side,dark);
  return speaker.map((x,i)=>{
    const m=palm[i],lp=smooth(x),g=gate(hand[i]);
    const dry=Math.tanh(8.2*low[i]);
    return g*(x-(x-lp)*m*(dark?.21:.42)+dry*(dark?.65:.78)*(1+m*1.43));
  });
}
export function seat(pair,width=.8){
  const a=Math.cos((1-width)*Math.PI/4),b=Math.sin((1-width)*Math.PI/4);
  return pair.map((x,c)=>x.map((s,i)=>s*a+pair[1-c][i]*b));
}
