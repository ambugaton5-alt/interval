import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bank,pair,plan,render,stage} from './stage.mjs';
import {rate,rms} from '../../pressure/common.mjs';

test('all mapped layers meet continuously, including missing middle strikes',()=>{
  for(let n=52;n<=76;n++){
    const layers=bank.zones.filter(z=>z.lo<=n&&n<=z.hi);
    for(const zone of layers){
      const centre=(zone.vlo+zone.vhi)/2;
      for(const delta of [-1e-6,0,1e-6]){
        const {a,b,w}=pair(n,centre+delta);
        assert.ok(w>=0&&w<=1);
        const part=(a===zone?1-w:0)+(b===zone?w:0);
        assert.ok(part>.99998);
      }
    }
  }
  for(const n of [69,71,74,76]){
    const {a,b,w}=pair(n,.615);
    assert.equal(a.vlo,.335);
    assert.equal(b.vlo,.74);
    assert.ok(w>.4&&w<.6);
    assert.equal(a.root,b.root);
  }
});

test('pedal down then repeated key retires only the original tine',()=>{
  const pedals=[{start:100,end:18000}];
  const first={n:60,t:0,d:.24,v:.46},next={n:60,t:.3,d:.24,v:.57};
  const [a,b]=plan([next,first],pedals,rate);
  assert.equal(a.start,256);
  assert.equal(a.damp,b.start);
  assert.equal(a.stop,b.start+Math.round(.032*rate));
  assert.equal(b.damp,b.keyUp);
  assert.ok(a.stop<b.damp);
  assert.throws(()=>plan([first,first],[],rate),/Simultaneous/);
  assert.throws(()=>plan([{...first,d:-1}],[],rate));
});

test('the same pitch responds to the key with smooth attack energy and changed tone',()=>{
  for(const n of [52,60,65,71,76]){
    let previous=0;
    const tones=[];
    for(const v of [.416,.447,.47,.51,.55,.59,.61]){
      const {rows,mono}=render([{n,t:0,d:.29,v}],[],rate);
      const attack=mono.subarray(256,256+Math.round(rate*.18));
      const r=rms(attack);
      assert.ok(r>previous&&(!previous||r/previous<1.15));
      assert.ok(rows[0].recording.correlation>.6);
      previous=r;
      tones.push(attack.map(x=>x/r));
    }
    // A louder copy of a single waveform would cancel completely here.
    const delta=tones.at(-1).map((x,i)=>x-tones[0][i]);
    assert.ok(rms(delta)>.07,'no colour change for '+n);
  }
});

test('both shoulders stay near the centre and produce identical repeat prints',()=>{
  const {mono}=render([{n:52,t:0,d:.7,v:.44},{n:76,t:.04,d:.66,v:.61}],[],rate);
  const [l,r]=stage(mono);
  const sum=l.map((x,i)=>(x+r[i])*.5);
  const difference=l.map((x,i)=>(x-r[i])*.5);
  assert.ok(rms(difference)/rms(sum)<.2&&rms(difference)>0);
  assert.ok(Math.abs(20*Math.log10(rms(l)/rms(r)))<.7);
  assert.ok(l.slice(0,256).every(x=>x===0));
  assert.ok(r.slice(0,256).every(x=>x===0));
  assert.deepEqual(stage(mono),[l,r]);
});
