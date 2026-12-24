import {test} from 'node:test';
import assert from 'node:assert/strict';
import {env} from '../../project/library/lib.mjs';
import {write,tunes} from './score.mjs';
const {band:{mods:{theory:T}}}=await env();
const bandOnly=p=>p.events.filter(e=>e.inst!=='keys');
const lead=p=>p.actions.filter(n=>n.role==='lead');
for(const [id,t] of Object.entries(tunes)){
  test(id+' • twelve keys and three speeds, both scores',()=>{
    for(let shift=-5;shift<=6;shift++)for(const tempo of [t.tempo-16,t.tempo,t.tempo+16]){
      const hook=write(T,id,'hook',shift,tempo);
      const pocket=write(T,id,'pocket',shift,tempo);
      assert.deepEqual(bandOnly(hook),bandOnly(pocket));
      assert.deepEqual(hook.strokes,pocket.strokes);
      assert.ok(lead(pocket).length<lead(hook).length*.6);
      assert.ok(pocket.actions.filter(n=>n.role==='lead').every(n=>
        !t.gaps.includes(Math.floor(n.on*tempo/240))));
      const bars=hook.sections.flatMap(s=>s.chords);
      const low=hook.actions.filter(n=>n.inst==='bass');
      for(const [i,row] of bars.entries())for(const [j,ch] of row.entries()){
        const at=(4*i+2*j)*60/tempo;
        const b=low.find(e=>e.on>=at-.0001);
        assert.ok(b && Math.abs(b.on-at)<.013,'late or missing anchor at '+[i,j]);
        assert.equal(b.n%12,(T.tonicPc(hook.key)+(ch.bass??ch.root))%12);
      }
      for(const s of hook.strokes){
        const chord=bars[Math.floor(s.start/16)];
        const pcs=T.chordPcs(chord[s.start%16>=8&&chord.length>1?1:0],hook.key);
        assert.ok(s.notes.every(n=>pcs.includes((n+shift)%12)));
        assert.ok(s.notes.at(-1)-s.notes[0]<=11);
        assert.ok(s.notes.at(-1)<s.above-1);
      }
      for(const p of [hook,pocket]){
        let last=-1;
        const held=new Set();
        for(const e of p.events){
          assert.ok(Number.isFinite(e.t)&&last<=e.t&&e.t>=0&&e.t<p.length);
          last=e.t;
          if(e.k!=='off')assert.ok(e.v>0&&e.v<=1);
          if(e.k==='hit')continue;
          assert.ok(e.n>=28&&e.n<=90);
          const key=e.inst==='bass'?'bass':e.inst+e.n;
          if(e.k==='on'){assert.ok(!held.has(key));held.add(key)}
          else assert.ok(held.delete(key));
        }
        assert.equal(held.size,0);
      }
    }
  });
  test(id+' • reproducible and recognizable after contrast',()=>{
    const a=write(T,id);
    assert.deepEqual(a.events,write(T,id).events);
    const at=id==='change'?2:0,bar=240/t.tempo;
    const part=i=>lead(a).filter(n=>n.on>=i*bar&&n.on<(i+1)*bar).map(n=>[n.n,Math.round((n.on-i*bar)*1000)]);
    assert.ok(part(at).length>=3);
    assert.deepEqual(part(at),part(t.back));
    assert.notDeepEqual(part(at),part(t.contrast));
    const bass=a.actions.filter(n=>n.inst==='bass');
    for(const [i,n] of bass.entries())if(i)assert.ok(Math.abs(n.n-bass[i-1].n)<=12);
  });
}
