// Verify matched app frames and assemble one self-contained review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tracer}=require('../porcelain/model.cjs');
const transfer=process.argv.includes('--transfer');
const evening=process.argv.includes('--evening');
const [prior,current]=transfer?['evening','transfer']:evening?['studio','evening']:['radiance','studio'];
const file=name=>path.join(__dirname,'..',current,name);
const read=name=>fs.readFileSync(file(name),'utf8');
const photos={};
const before=JSON.parse(read('paired/'+prior+'/report.json'));
const after=JSON.parse(read('paired/'+current+'/report.json'));
assert.deepEqual(before.build,after.build);
assert.deepEqual(before.cases.porcelain,after.cases.porcelain);
assert(before.cases[prior]&&after.cases[current]);
for(const [i,scene] of after.cases.cases.entries()){
  const ref=before.cases.cases[i];
  assert.deepEqual(ref.data,scene.data);
  assert.deepEqual(ref.frames.map(f=>f.frame.notes),scene.frames.map(f=>f.frame.notes));
}
for(const variant of ['new','old']){
  const run=variant==='new'?after:before;
  for(const scene of run.cases.cases)for(const f of scene.frames){
    const bytes=fs.readFileSync(file('paired/'+(variant==='new'?current:prior)+'/'+f.file));
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),f.hash);
    photos[variant+'-'+f.file]=bytes.toString('base64');
  }
  for(const theme of ['dark','light'])for(const note of ['rest','C','G','E','Bb','chord','peak',...(transfer?['duet']:[])]){
    const name=variant+'-'+theme+'-'+note+'.png';
    const src=variant==='new'?'frames/'+current+'-' :note==='duet'?'frames/evening-':'../'+prior+'/frames/'+prior+'-';
    photos[name]=fs.readFileSync(file(src+theme+'-'+note+'.png')).toString('base64');
  }
}
assert.equal(Object.keys(photos).length,transfer?56:52);
const sample=read('../refine/sample.js');
// Reuse the close-up label masks and grid for the interactive exposure control.
const setup=sample.slice(0,sample.indexOf('const scenes='));
const draw=sample.slice(sample.indexOf('function canvas()'),sample.indexOf('function render()'))
  +'function prepare(){\n'+sample.slice(sample.indexOf('  s.night='),sample.indexOf('  s.faces='))
  .replace("    buttons[i].setAttribute('aria-pressed',String(i===lit));",'')+'}';
assert(draw.includes('fillText')&&draw.includes('s.print1121='));
let template=read('../studio/review.html.in');
if(transfer)template=require('../transfer/review.cjs')(template);
else if(evening)template=require('../evening/review.cjs')(template);
const page=template
  .replace('/*TRACER*/',()=>tracer('pillow','jade',true,true,true,true,evening,transfer))
  .replace('/*PREPARE*/',()=>setup+draw)
  .replace('/*PHOTOS*/',()=>JSON.stringify(photos));
fs.writeFileSync(file('compare.html'),page);
console.log('Matched both builds, marker positions, rings, note envelopes and 24 app image hashes.');
