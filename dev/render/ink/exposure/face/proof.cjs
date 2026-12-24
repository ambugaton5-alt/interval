// Assemble the same A/E crop from two actual app builds and a map sweep.
// node proof.cjs <physical-light> <old-sweep> <new-sweep> <take>
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const [pair,oldSweep,sweep,take]=process.argv.slice(2);
const earlier=path.join(__dirname,'../../physical');
const read=(dir,name)=>fs.readFileSync(path.join(dir,name));
const json=(dir,name)=>JSON.parse(read(dir,name));
const write=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data);
const before=json(earlier,'after.json'),after=json(pair,'capture.json');
const reference=json(oldSweep,'exposure.json'),revised=json(sweep,'exposure.json');
assert.equal(reference.app['optics/folio.js'],before.app['optics/folio.js']);
for(const report of [revised,json(take,'passage.json')])
  assert.equal(report.app['optics/folio.js'],after.app['optics/folio.js']);
for(const theme of ['dark','light'])for(const mode of ['path-traced','precomputed']){
  const key=theme+'-'+mode,frame=after.rooms[theme][mode];
  assert.deepEqual(frame.crop,before.rooms[theme][mode].crop);
  const [x,y,w,h]=frame.crop,states=['rest','attack','held','fade','release'];
  const old=PNG.sync.read(read(earlier,key+'.png'));
  const sheet=new PNG({width:w*states.length,height:2*h});
  for(const [i,state] of states.entries()){
    const image=PNG.sync.read(read(pair,key+'-'+state+'.png'));
    PNG.bitblt(old,sheet,i*w,h,w,h,i*w,0);
    PNG.bitblt(image,sheet,x,y,w,h,i*w,h);
  }
  write(key+'.png',PNG.sync.write(sheet));
  write(key+'-faces.png',read(sweep,key+'.png'));
  if(mode==='path-traced')write(theme+'-chord.png',read(pair,key+'-chord.png'));
}
write('baseline.json',read(oldSweep,'exposure.json'));
write('revised.json',read(sweep,'exposure.json'));
write('pair.json',read(pair,'capture.json'));
for(const file of ['passage.webm','passage.json'])write(file,read(take,file));
