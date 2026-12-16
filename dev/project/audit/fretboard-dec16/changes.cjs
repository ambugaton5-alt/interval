// Supplement jam_frames.cjs --report for the fixed 120 bpm C F G C probe.
// The audio clock locates the callback. The reported gap is a frame interval.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const files=process.argv.slice(2);
assert(files.length,'Supply one or more full-length JAM_FRAMES JSON files');
let reference;
const reports=files.map(file=>{
  const d=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(d.marks.slice(0,4),['C','F','G','C']);
  assert.equal(d.config.seconds,8.25);
  assert(!d.config.detail,'Do not mix traced runs into the comparison');
  const setup=[d.gpu,d.chrome,d.dpr,d.view,d.sr,d.config.audio,d.config.visual,d.config.theme,d.queue];
  reference??=setup;
  assert.deepEqual(setup,reference,'Hardware, settings or score changed');
  const events=new Set(d.lit.map(row=>row.slice(0,3).join('/')));
  const missing=d.queue.filter(row=>!events.has(row.join('/')));
  const bars=['Opening C','F','G','Return C'].map((chord,index)=>{
    const at=index*2000;
    // Match the phase boundaries of the original report. Split its three changes.
    const samples=d.ticks.filter(([ms])=>index ? ms>=at-100 && ms<at+250 : ms>=0 && ms<1000);
    assert(samples.length,'No callbacks for '+chord);
    const gaps=samples.map(t=>t[1]).sort((a,b)=>a-b);
    return {chord,at,frames:gaps.length,p95:gaps[Math.ceil(gaps.length*.95)-1],max:gaps.at(-1),
      late:samples.filter(t=>t[1]>16.7).map(([ms,gap])=>[+(ms-at).toFixed(2),gap])};
  });
  return {page:d.app['index.html'],warm:!!d.config.warm,attacks:d.queue.length,missing,
    duplicateObservations:d.lit.length-events.size,changesOverTarget:bars.slice(1).filter(b=>b.late.length).length,bars};
});
console.log(JSON.stringify(reports,null,2));
