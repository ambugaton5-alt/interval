// Accelerated planning only. This does not play or capture device audio.
import {setup} from './session.mjs';
import assert from 'node:assert/strict';
const root=process.argv[2]||'.';
for(const style of ['funk','neosoul','jazz']){
  for(const direction of ['hold','exchange']){
    const {plan,song}=setup(root,direction);
    const s=song(style,4),keys=[],timings=[];
    let seconds=0;
    while(seconds<600){
      const start=performance.now(),p=plan(s,keys.length);
      timings.push(performance.now()-start);
      assert.ok(Number.isFinite(p.length)&&p.length>0);
      seconds+=p.length;
      keys.push(p.hash);
    }
    const period=[...keys.keys()].find(n=>n>0&&n*3<=keys.length&&
      keys.slice(2+n).every((v,i)=>v===keys[2+i]));
    timings.sort((a,b)=>a-b);
    console.log(style,direction,'passes',keys.length,'unique',new Set(keys).size,
      'cycle after intro',period??'over one third of run',
      'p95 planning ms',timings[Math.floor(.95*timings.length)].toFixed(2));
  }
}
