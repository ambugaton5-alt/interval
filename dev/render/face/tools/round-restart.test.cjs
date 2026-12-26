'use strict';
// Force the previous frame to arrive while the same exercise is loading again.
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const test = require('node:test'), assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname,'../stage.js'),'utf8');
const body = source.slice(source.indexOf('const rhythm = {'), source.indexOf('const knock ='));
const tick = () => new Promise(resolve=>setImmediate(resolve));
for (const pending of [false,true]) test(pending ? 'late load cannot cancel Alone' : 'late frame cannot cancel Alone', async()=>{
  let release, starts=0, status='ready';
  const frames = [], band = {
    open:async()=>true, volume(){}, stop(){status='ready';}, status:()=>status,
    turning:()=>status==='round'?{}:null,
    async round(){
      status='loading';
      if (++starts===(pending?1:2)) await new Promise(r=>release=r);
      if (pending && starts===2 && status==='round') return false;
      status='round';
      return true;
    }
  };
  const rhythm = vm.runInNewContext(body+'\nrhythm', {
    band, ex:null, heads(){}, board:{wake(){}}, sound:{heard(){}}, muted:true, requestAnimationFrame:f=>frames.push(f)
  });
  const old = rhythm.play('bars').then(ok=>{ if(!ok && rhythm.on==='bars') rhythm.stop(); });
  await tick();
  rhythm.stop();
  const alone = rhythm.play('bars');
  await tick();
  if (!pending) frames.shift()();
  release();
  await old;
  assert.equal(await alone,true);
  assert.equal(rhythm.on,'bars');
  assert.equal(frames.length,1);
});
