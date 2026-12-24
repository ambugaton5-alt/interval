// Rebuild the portable review from strictly paired runs.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const report=folder=>JSON.parse(read(folder+'/report.json'));
const fast=report('fast'), pc=report('traced');
assert.deepEqual(fast.build,pc.build);
assert.equal(fast.cases.source,pc.cases.source);
function compare({surface,clip,marks,v,ids,tier,frames}){
  return {surface,clip,v,ids,tier,marks:marks.map(({trial,...k})=>k),sequence:frames.map(f=>[f.ms,f.frame.notes])};
}
const photos={};
for(const ref of pc.cases.cases){
  const prefix=ref.prefix.replace(/traced$/,'');
  for(const version of ['original','phone','traced']){
    const trace=version==='traced';
    const set=(trace?pc:fast).cases.cases.find(s=>s.prefix===prefix+version);
    assert.deepEqual(compare(set),compare(ref));
    for(const f of set.frames){
      const bytes=read((trace?'traced/':'fast/')+f.file);
      assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),f.hash);
      if(f.ms!==6500)photos[set.prefix+'-'+f.ms]='data:image/png;base64,'+bytes.toString('base64');
    }
  }
}
const code=read('pc.js').toString().replace('/*PT_FRAGMENT*/',()=>JSON.stringify(read('pc.glsl').toString()));
const page=read('review.html.in').toString().replace('/*SCENE*/',()=>code).replace('/*FRAMES*/',()=>JSON.stringify(photos));
fs.writeFileSync(path.join(__dirname,'compare.html'),page);
