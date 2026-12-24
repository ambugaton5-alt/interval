// Check the archived study or compare another capture against it, without overwriting either.
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const report = dir => JSON.parse(readFileSync(join(dir,'report.json'),'utf8'));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const original = report(join(__dirname,'motion'));
const shadows = report(join(__dirname,'shadows'));
assert.deepEqual(original.build,shadows.build);
assert.equal(shadows.cases.length,5);
for (const c of shadows.cases) {
  const {cold,redraw,cards,ink,move,back,high} = c.stages;
  if (c.mode!=='both') {
    assert(move.mismatches>0,'negative control failed to exercise stale lighting');
    continue;
  }
  for (const f of Object.values(c.stages)) assert.equal(f.mismatches,0);
  assert.equal(redraw.sha256,cold.sha256);
  assert.equal(cards.layers.under,redraw.layers.under);
  assert.equal(ink.layers.cv,cards.layers.cv);
  assert.equal(ink.sha256,back.sha256);
  assert.equal(ink.sha256,high.sha256);
  for(const k of ['cold','ink','move']) assert.equal(hash(join(__dirname,'shadows',c.theme+'-'+k+'.png')),c.stages[k].sha256);
}
function images(r) {
  const result={};
  for (const c of r.cases) for (const s of c.scenes) {
    assert.equal(s.input.count,1);
    assert(s.input.frames[0].at >= s.input.strike[0].at);
    assert.deepEqual(s.frames.map(f=>f.ms),[-1,24,180,600,1400,6500]);
    assert.equal(s.frames[0].hash,s.frames.at(-1).hash);
    for (const f of s.frames) {
      result[f.file]=f.hash;
      if(f.full) result[f.full.file]=f.full.hash;
    }
  }
  assert.equal(Object.keys(result).length,42);
  return result;
}
const expected=images(original);
for(const dir of [join(__dirname,'motion'),...process.argv.slice(2)]) {
  const r=report(dir), actual=images(r);
  assert.deepEqual(r.build,original.build);
  for(const [name,digest] of Object.entries(actual)) assert.equal(hash(join(dir,name)),digest,name);
  const changed=Object.keys(expected).filter(k=>actual[k]!==expected[k]);
  assert.deepEqual(changed,[],'Compare viewport, unit, marker coordinates and browser version before judging image differences in '+changed.join(', '));
  console.log(dir,'42 motion images matched');
}
console.log('Five shadow cases and six archived neck plates verified.');

const movement=join(__dirname,'travel'), travel=report(movement);
assert.deepEqual(travel.build,original.build);
assert.equal(travel.cases.length,8);
function checkFrame(frame) {
  assert.equal(hash(join(movement,frame.file)),frame.sha256,frame.file);
}
for(const theme of ['light','dark']){
  const group=travel.cases.filter(c=>c.theme===theme);
  for(const mode of ['baseline','early','finish']){
    const c=group.find(c=>c.mode===mode);
    checkFrame(c.cold);
    checkFrame(c.full);
    if(mode!=='finish')continue;
    assert.equal(c.cold.sha256,c.full.sha256);
    assert.equal(c.cold.counts.finish,1);
    const {point,steps,end}=c.gesture;
    assert.deepEqual(steps.map(s=>s.dy),[-16,-36]);
    for (const step of steps){
      checkFrame(step);
      assert(Math.abs(step.data.y-step.data.glassY)<1 && Math.abs(step.data.y-step.data.shadowY)<.5);
    }
    assert(Math.abs(point.y-end.y)<.5);
  }
  const {pan}=group.find(c=>c.pan);
  assert.deepEqual(pan.map(s=>s.dx),[0,64,128,64,0]);
  for(const [i,item] of pan.entries()){
    checkFrame(item);
    assert.equal(item.sha256,pan[4-i].sha256);
    assert.equal(item.counts.mask,pan[0].counts.mask);
    assert.equal(item.counts.ink,pan[0].counts.ink);
  }
}
console.log('26 entry, movement and bend images verified.');
