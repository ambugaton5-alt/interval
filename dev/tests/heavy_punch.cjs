// Run with node --test dev/tests/heavy_punch.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.env.INK_DIR||path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const meta=JSON.parse(read('kits/punch.json'));
const engine=read('dev/src/page/blocks/08-iv-band-engine.js');
function make(rate){
  const ctx={window:{},Int16Array};vm.runInNewContext(engine,ctx);
  const Engine=ctx.window.__makeBandProcessor(rate);
  const e=new Engine();
  const send=data=>e.port.onmessage({data});
  send({type:'config',voices:{kit:'punch',bass:'pick',gtr:'heavy'}});
  return {ctx,e,send};
}
test('Jam catalogue and kit picker retain the old kit beside the new default',()=>{
  assert.equal(meta.license,'CC-BY-4.0');
  const tracks=JSON.parse(read('tracks-v2.json')).tracks.filter(t=>t.parts?.drums?.kit==='punch');
  assert.equal(tracks.length,9);
  assert.ok(tracks.some(t=>t.id==='v2:crimson-seven-prog'));
  assert.ok(tracks.every(t=>t.parts.gtr.voice==='heavy'));
  const band=read('dev/src/page/blocks/09-iv-band.js');
  for(const k of ['metal','punch']){
    assert.ok(band.includes("file: 'kits/"+k+"'"));
    assert.ok(fs.statSync(path.join(root,'kits',k+'.mp3')).size>100000);
  }
  assert.equal(meta.zones.length,140);
  let end=meta.mark;
  for(const z of meta.zones){
    assert.ok(z.start>end&&z.v>0&&z.len>1000);
    end=z.start+z.len;
  }
  assert.ok(end<meta.frames);
});
test('Repeated kicks change recording on each strike and leave no ducking after Stop or a kit change',()=>{
  const {e,send}=make(48000);
  send({...meta,type:'kit',id:'punch',pcm:new Int16Array(0)});
  for(const p of ['K','S']){
    const ids=[];
    for(let i=0;i<30;i++){
      e.trigger({inst:'drums',p,v:.88});
      const id=e.lastKitZone[p].start;
      assert.notEqual(id,ids.at(-1));ids.push(id);
    }
    assert.ok(new Set(ids).size>=3);
  }
  assert.ok(e.kickDuck>0);
  e.silence(5);
  assert.equal(e.kickDuck,0);
  e.trigger({inst:'drums',p:'K',v:.9});
  e.setVoices({kit:'metal'});
  assert.equal(e.kickDuck,0);
  send({type:'config',voices:{kit:'punch'},mix:{drums:{vol:0}}});
  e.trigger({inst:'drums',p:'K',v:.9});
  assert.equal(e.kickDuck,0);
});
test('Punch avoids the previous three strong recordings at both ends of a run',()=>{
  const {e,send}=make(48000);
  send({...meta,type:'kit',id:'punch',pcm:new Int16Array(0)});
  for(const p of ['K','S'])for(const v of [.72,.91,1]){
    const hits=[];
    for(let i=0;i<60;i++){
      e.trigger({inst:'drums',p,v});
      const z=e.lastKitZone[p];
      assert.ok(!hits.slice(-3).includes(z.start));
      assert.ok(Math.abs(z.v-v)<.25);
      hits.push(z.start);
    }
    assert.equal(new Set(hits).size,5);
    e.trigger({inst:'drums',p,v:.21});
    assert.ok(e.lastKitZone[p].v<.4);
    e.silence(5);
    assert.equal(e.rr[p],null);
  }
});
for(const sr of [44100,48000])test('Punch clears fast doubles without cutting the ride or isolated kicks at '+sr,()=>{
  const {e,send}=make(sr);
  // Flat test tape exercises the envelope separately from sample decay.
  send({...meta,type:'kit',id:'punch',pcm:new Int16Array(2*meta.frames).fill(8000)});
  function hit(p){
    e.trigger({inst:'drums',p,v:.93});
    return e.kitVoices.find(k=>k.active && k.lane===p && k.start0===e.lastKitZone[p].start);
  }
  function advance(seconds){
    const n=Math.round(seconds*sr),L=new Float32Array(n),R=new Float32Array(n);
    for(const v of e.kitVoices)if(v.active)v.render(L,R,0,n);
    e.frame+=n;
  }
  const ride=hit('R'),down=hit('K');
  advance(60/154/4);
  assert.equal(down.fadeStep,0);
  const rebound=hit('K');
  assert.ok(down.fadeStep>0 && rebound.fadeStep>0);
  advance(.009);
  assert.ok(!down.active && rebound.active && rebound.fade>.88);
  advance(.125);
  assert.ok(!rebound.active && ride.active && !ride.fadeStep);
  advance(.08);
  assert.equal(hit('K').fadeStep,0);
  e.silence(5);
  advance(.01);
  assert.equal(hit('K').fadeStep,0);
});

for(const sr of [44100,48000])test('Punch plays through the engine without the bank at '+sr,()=>{
  const {ctx,e,send}=make(sr),x=[new Float32Array(128),new Float32Array(128)];
  send({type:'events',gen:0,list:[{inst:'drums',k:'hit',p:'K',v:.82,f:256}]});
  let peak=0;
  for(let i=0;i<sr/2;i+=128){
    ctx.currentFrame=i;
    for(const c of x)c.fill(0);
    e.process([],[x]);
    for(const c of x)for(const v of c)peak=Math.max(peak,Math.abs(v));
  }
  assert.ok(peak>.01&&peak<1);
});
