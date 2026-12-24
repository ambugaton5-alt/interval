import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ctx=vm.createContext({});
ctx.window=ctx;
for (const file of ['music-brain.js','partner.js']) vm.runInContext(readFileSync(file,'utf8'),ctx);
export const B=ctx.IVPartner.Brain;
export const Brain=ctx.IntervalBrain;

// The test host knows the score. The musician receives just the edges
// observed at this instant. No future durations or list of coming notes.
export function exchange({chart,tempo,book,call,from,until,style='prog',per='rock',voice='lead',
  seed=911,returning=false,register='mid',sub=4,quantum=1/32}){
  const p=B.Partner({chart,tempo,style,seed,per:B.PERSONAS[per],inst:B.INSTRUMENTS[voice],
    roles:'answer',turnBars:2,conversation:true,bandStyle:{sub},
    set:{busy:3,complexity:4,register,dynamics:'expressive',feel:'natural',swing:'match'}});
  const floor=p.openFloor({from,until,book,returning});
  const inputs=call.flatMap(({b,d,midi,vel},id)=>[
    {b,edge:{id,k:'on',midi,vel}},{b:b+d,edge:{id,k:'off'}}]).sort((a,b)=>a.b-b.b);
  const times=new Map();
  for(const {b,edge} of inputs) {
    if (b>until) continue;
    if (!times.has(b)) times.set(b,[]);
    times.get(b).push(edge);
  }
  const events=[];
  let clock=inputs[0].b;
  for(const t of [...new Set([...times.keys(),until])]){
    while(clock+quantum<t){
      clock+=quantum;
      events.push(...floor.advance(clock));
    }
    events.push(...floor.advance(t,times.get(t)));
    clock=t;
  }
  const line=[];
  let note=null;
  for(const e of events) {
    if(e.k==='on'){
      assert.ok(!note);
      note={...e};
    } else {
      assert.equal(note.id,e.id);
      line.push({...note,d:e.b-note.b,interrupted:!!e.interrupted});
      note=null;
    }
  }
  assert.ok(!note);
  for(const n of line)for(const c of call)
    assert.ok(n.b+n.d<=c.b+1e-6||n.b>=c.b+c.d-1e-6,'Overlapped call');
  return {line,events};
}
