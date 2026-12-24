// Local physics-only cost and stability. Excludes amps, band, IO, GC guarantees.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import {join} from 'node:path';
const root=process.argv[2]||'.';
runInThisContext(readFileSync(join(root,'synth.js'),'utf8'));
for(const rate of [44100,48000,96000]){
  const {LowString,BridgeCircuit}=globalThis.__makeIVSynth(rate);
  const resonance=(hot,pf)=>{
    const pu=new BridgeCircuit(hot,pf*1e-12);
    const h=Float64Array.from({length:Math.round(rate*.02)},(_,i)=>pu.run(+!i));
    let peak=0,at;
    for(let f=500;f<6000;f+=10){
      let x=0,y=0;
      for(let j=0;j<h.length;j++){
        const angle=2*Math.PI*f*j/rate;
        x+=h[j]*Math.cos(angle);y+=h[j]*Math.sin(angle);
      }
      const g=Math.hypot(x,y);
      if(g>peak){peak=g;at=f;}
    }
    return at;
  };
  const strings=[new LowString(),new LowString(true)];
  const bus={gtr:new Float32Array(128),gtr2:new Float32Array(128)};
  const blocks=Math.round(rate/128),times=[];
  let peak=0;
  for(let sec=0;sec<8;sec++){
    let t0=performance.now();
    for(let j=0;j<blocks;++j){
      const i=j+blocks*sec;
      if(i%24===0)for(const w of strings){
        const fr=(i/24)%4===0?3:0;
        w.start({n:35+fr,fr,v:1,mute:.8,wire:i+1+(i/24)%2});
      }
      bus.gtr.fill(0);bus.gtr2.fill(0);
      for(const w of strings)w.render(bus,0,128);
      for(let n=0;n<128;n++)peak=Math.max(peak,Math.abs(bus.gtr[n]),Math.abs(bus.gtr2[n]));
    }
    times.push((performance.now()-t0)*rate/(blocks*128));
  }
  assert.ok(peak>0&&peak<4);
  const pitches=[];
  for(let n of [35,40,43]){
    const w=new LowString(),buf={gtr:new Float32Array(rate)};
    w.start({n,fr:Math.max(0,n-40),wire:150,v:.78,mute:0});
    w.render(buf,0,rate);
    let best=0,hz;
    const target=440*2**((n-69)/12);
    for(let cents=-40;cents<=40;cents++){
      const f=target*2**(cents/1200);
      let x=0,y=0;
      for(let j=Math.floor(.2*rate);j<rate;j+=4){
        const a=2*Math.PI*f*j/rate;
        x+=buf.gtr[j]*Math.cos(a);y+=buf.gtr[j]*Math.sin(a);
      }
      if(x*x+y*y>best){best=x*x+y*y;hz=f;}
    }
    pitches.push(+hz.toFixed(2));
    assert.ok(Math.abs(1200*Math.log2(hz/target))<12);
  }
  console.log(rate,'Clear / Hot Hz',[false,true].map(h=>[370,430].map(c=>resonance(h,c))),
    'B1 E2 G2',pitches,'peak',peak.toFixed(3),'ms/s',times.slice(1).map(Math.round));
}
