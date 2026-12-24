// Verify matched app frames and assemble one self-contained review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tracer}=require('../porcelain/model.cjs');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8');
const photos={};
const before=JSON.parse(read('paired/optics/report.json'));
const after=JSON.parse(read('paired/film/report.json'));
assert.deepEqual(before.build,after.build);
assert.deepEqual(before.cases.porcelain,after.cases.porcelain);
assert(before.cases.optics&&after.cases.film);
for(const [i,scene] of after.cases.cases.entries()){
  const ref=before.cases.cases[i];
  assert.deepEqual(ref.data,scene.data);
  assert.deepEqual(ref.frames.map(f=>f.frame.notes),scene.frames.map(f=>f.frame.notes));
}
for(const variant of ['new','old']){
  const run=variant==='new'?after:before;
  for(const scene of run.cases.cases)for(const f of scene.frames){
    const bytes=fs.readFileSync(file((variant==='new'?'paired/film/':'paired/optics/')+f.file));
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),f.hash);
    photos[variant+'-'+f.file]=bytes.toString('base64');
  }
  for(const theme of ['dark','light'])for(const note of ['rest','C','G','E','Bb','chord','peak']){
    const name=variant+'-'+theme+'-'+note+'.png';
    const src=variant==='new'?'frames/film-':note==='peak'?'frames/baseline-':'../optics/frames/new-';
    photos[name]=fs.readFileSync(file(src+theme+'-'+note+'.png')).toString('base64');
  }
}
assert.equal(Object.keys(photos).length,52);
const sample=read('../refine/sample.js');
// Reuse the close-up label masks and grid for the interactive exposure control.
const setup=sample.slice(0,sample.indexOf('const scenes='));
const draw=sample.slice(sample.indexOf('function canvas()'),sample.indexOf('function render()'))
  +'function prepare(){\n'+sample.slice(sample.indexOf('  s.night='),sample.indexOf('  s.faces='))
  .replace("    buttons[i].setAttribute('aria-pressed',String(i===lit));",'')+'}';
assert(draw.includes('fillText')&&draw.includes('s.print1121='));
const page=read('review.html.in')
  .replace('/*TRACER*/',()=>tracer('pillow','jade',true,true))
  .replace('/*PREPARE*/',()=>setup+draw)
  .replace('/*PHOTOS*/',()=>JSON.stringify(photos));
fs.writeFileSync(file('compare.html'),page);
console.log('Matched both builds, marker positions, rings, note envelopes and 24 app image hashes.');
