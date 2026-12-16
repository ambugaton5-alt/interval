// Verify matched app frames and assemble one self-contained review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tracer}=require('../porcelain/model.cjs');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8');
const photos={};
const before=JSON.parse(read('../porcelain/jam/report.json'));
const after=JSON.parse(read('jam/report.json'));
assert.deepEqual(before.build,after.build);
assert.deepEqual(before.cases.porcelain,after.cases.porcelain);
assert(after.cases.optics);
for(const [i,scene] of after.cases.cases.entries()){
  const ref=before.cases.cases[i];
  assert.deepEqual(ref.data,scene.data);
  assert.deepEqual(ref.frames.map(f=>f.frame.notes),scene.frames.map(f=>f.frame.notes));
}
for(const variant of ['new','old']){
  const run=variant==='new'?after:before;
  for(const scene of run.cases.cases)for(const f of scene.frames){
    const bytes=fs.readFileSync(file((variant==='new'?'':'../porcelain/')+'jam/'+f.file));
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),f.hash);
    photos[variant+'-'+f.file]=bytes.toString('base64');
  }
  for(const theme of ['dark','light'])for(const note of ['rest','C','G','E','Bb','chord']){
    const name=variant+'-'+theme+'-'+note+'.png';
    photos[name]=fs.readFileSync(file('frames/'+name)).toString('base64');
  }
}
assert.equal(Object.keys(photos).length,48);
const sample=read('../refine/sample.js');
// Reuse the close-up label masks and grid for the interactive density control.
const setup=sample.slice(0,sample.indexOf('const scenes='));
const draw=sample.slice(sample.indexOf('function canvas()'),sample.indexOf('function render()'))
  +'function prepare(){\n'+sample.slice(sample.indexOf('  s.night='),sample.indexOf('  s.faces='))
  .replace("    buttons[i].setAttribute('aria-pressed',String(i===lit));",'')+'}';
assert(draw.includes('fillText')&&draw.includes('s.print1121='));
const page=read('review.html.in')
  .replace('/*TRACER*/',()=>tracer('pillow','jade',true))
  .replace('/*PREPARE*/',()=>setup+draw)
  .replace('/*PHOTOS*/',()=>JSON.stringify(photos));
fs.writeFileSync(file('compare.html'),page);
console.log('Matched both builds, marker positions, rings, note envelopes and 24 app image hashes.');
