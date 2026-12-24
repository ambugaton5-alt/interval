// Synthetic mono input isolates the electric piano's stereo motion. Run
// against a source checkout or generated candidate. No recorded samples.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=name=>readFileSync(resolve(process.argv[2]||'.','dev/src/audio',name+'.js'),'utf8');
const engine=read('band-engine').replace('/*@@ROOM_DSP@@*/',read('room-dsp'));
const make=vm.runInNewContext(engine+'\nwindow.__makeBandProcessor',{window:{}});
for(const sr of [44100,48000]){
  const Processor=make(sr);
  for(const lead of [256,4077,79127]){
    const p=new Processor(),out=[[new Float32Array(128),new Float32Array(128)]];
    const pcm=new Int16Array(4096).fill(1920);
    p.onMessage({type:'inst',id:'ep',sr,pcm,zones:[{lo:48,hi:72,start:0,root:60,len:pcm.length,v:.8}]});
    p.onMessage({type:'config',voices:{keys:'ep'}});
    const run=until=>{while(p.frame<until)p.process([],out)};
    const play=(gen,f)=>p.onMessage({type:'events',gen,list:[
      {f,inst:'keys',k:'on',v:.8,n:60},{f:f+3200,inst:'keys',k:'off',n:60}]});
    let origin=lead,points=0;
    const fx=p.keysFx,process=fx.process;
    fx.process=function(l,r,n,mode){
      process.call(this,l,r,n,mode);
      for(let i=0;i<n;i++)if(l[i]+r[i]>.01){
        const pan=(l[i]-r[i])/(l[i]+r[i]);
        const expected=.3*Math.sin(2*Math.PI*(p.frame+i-origin+1)*4.6/sr);
        assert.ok(Math.abs(pan-expected)<1e-6,'phase drift at '+(p.frame+i)+' with '+lead+' frames of preroll');
        points++;
      }
    };
    play(0,lead);
    run(lead+1000);
    p.onMessage({type:'drop',gen:1});
    // Pass through the bus sleep timeout before the next entry.
    play(1,lead+69377);
    run(lead+75000);
    assert.ok(points>7000);
    p.onMessage({type:'retire',gen:2});
    origin=p.frame+1411;
    points=0;
    play(2,origin);
    run(origin+4200);
    assert.ok(points>3500);
  }
}
console.log('EP stereo motion verified across preroll, edits, rests and restart at 44.1 and 48 kHz');
