// Build an offline comparison. Check pairing before including a single frame.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const report=dir=>JSON.parse(read(dir+'/report.json'));
const photos={};
function add(key,name,hash){
  const bytes=read(name);
  if(hash)assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),hash);
  photos[key]='data:image/png;base64,'+bytes.toString('base64');
}
function compare({surface,clip,marks,v,ids,tier,frames}){
  return {surface,clip,v,ids,tier,marks:marks.map(({trial,...k})=>k),sequence:frames.map(f=>[f.ms,f.frame.notes])};
}
const reference=report('../traced');
for(const folder of ['traced','fast','../traced','../fast']){
  const run=report(folder);
  assert.deepEqual(run.build,reference.build);
  for(const ref of reference.cases.cases){
    const prefix=ref.prefix.replace(/traced$/,folder.endsWith('fast')?'phone':'traced');
    const scene=run.cases.cases.find(x=>x.prefix===prefix);
    assert.deepEqual(compare(scene),compare(ref));
    for(const f of scene.frames){
      if(f.ms===6500)continue;
      add((folder.startsWith('.')?'old-':'new-')+prefix+'-'+f.ms,folder+'/'+f.file,f.hash);
    }
  }
}
const edit=report('motion');
// The edit is its own run on a newer app shell. Only compare within this run.
for(const file of ['folio-lit.js','folio.css','dev/src/folio/page-light.json'])
  assert.equal(edit.build[file],reference.build[file]);
for(const name of ['F','Fm']){
  const group=edit.cases.filter(x=>x.file?.endsWith('-'+name+'.png'));
  assert.equal(group.length,4);
  const key=({target:{id,x,y,width,label},pitches,clip})=>({id,x,y,width,label,pitches,clip});
  for(const f of group)assert.deepEqual(key(f),key(group[0]));
}
for(const f of edit.cases.filter(x=>x.file))add(f.file,'motion/'+f.file,f.hash);
assert.equal(Object.keys(photos).length,72);
add('light','day.png');add('dark','night.png');
const shader=dir=>read(dir+'pc.js').toString().replace('/*PT_FRAGMENT*/',()=>JSON.stringify(read(dir+'pc.glsl').toString()));
const code=shader('../')+'\nwindow.firstTrace1121=window.trace1121;\n'+shader('');
const page=read('review.html.in').toString().replace('/*SCENE*/',()=>code).replace('/*SAMPLE*/',()=>read('sample.js').toString()).replace('/*FRAMES*/',()=>JSON.stringify(photos));
fs.writeFileSync(path.join(__dirname,'compare.html'),page);
