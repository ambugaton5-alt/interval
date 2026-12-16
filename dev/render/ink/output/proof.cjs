// Run from the checkout with capture directories in the order below.
// Keep the actual app pixels and register both builds to the same stop.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {PNG}=require('pngjs');
const [pair,sweep,materials,take,wide]=process.argv.slice(2);
assert(wide,'Expected physical_light, marker_exposure, opal --materials, take, physical_light --wide');
const read=(dir,file)=>fs.readFileSync(path.join(dir,file));
const json=(dir,file)=>JSON.parse(read(dir,file));
const write=(file,data)=>fs.writeFileSync(path.join(__dirname,file),data);
const prior=path.join(__dirname,'../camera');
const earlier=json(prior,'pair.json'),after=json(pair,'capture.json');
const map=json(sweep,'exposure.json'),large=json(wide,'capture.json');
for(const report of [large,map,json(take,'passage.json')])
  assert.equal(report.app['optics/folio.js'],after.app['optics/folio.js']);
const states=['rest','attack','held','fade','release'];
const summary=new PNG({width:486,height:384});
for(const room of ['dark','light']){
  for(const pass of ['path-traced','precomputed']){
    const frame=after.rooms[room][pass],prefix=room+'-'+pass;
    const [x,y,w,h]=frame.crop;
    assert.deepEqual(frame.crop,earlier.rooms[room][pass].crop);
    assert.deepEqual([w,h],[162,192]);
    const plate=new PNG({width:w*states.length,height:2*h});
    const reference=PNG.sync.read(read(prior,prefix+'.png'));
    PNG.bitblt(reference,plate,0,2*h,plate.width,h,0,0);
    for(const [i,state] of states.entries()){
      const shot=PNG.sync.read(read(pair,prefix+'-'+state+'.png'));
      PNG.bitblt(shot,plate,x,y,w,h,w*i,h);
    }
    write(prefix+'.png',PNG.sync.write(plate));
    if(pass==='path-traced'){
      const y=room==='dark'?0:h;
      PNG.bitblt(plate,summary,0,h,w,h,0,y);
      PNG.bitblt(plate,summary,2*w,0,w,h,w,y);
      PNG.bitblt(plate,summary,2*w,h,w,h,2*w,y);
    }
    for(const app of [after,large]){
      const {codes,delta}=app.rooms[room][pass];
      assert.equal(codes,0);assert.equal(delta,0);
    }
  }
  const finishes=['note','red','jade','cobalt'];
  const gallery=new PNG({width:1200,height:360});
  PNG.bitblt(PNG.sync.read(read(prior,room+'-materials.png')),gallery,0,180,1200,180,0,0);
  for(const [i,name] of finishes.entries()){
    const image=PNG.sync.read(read(materials,room+'-'+name+'-held.png'));
    PNG.bitblt(image,gallery,0,0,300,180,300*i,180);
  }
  write(room+'-materials.png',PNG.sync.write(gallery));
  write(room+'-chord.png',read(pair,room+'-path-traced-chord.png'));
}
write('held.png',PNG.sync.write(summary));
write('pair.json',read(pair,'capture.json'));
write('wide.json',read(wide,'capture.json'));
write('exposure.json',read(sweep,'exposure.json'));
for(const name of ['passage.json','passage.webm'])write(name,read(take,name));
