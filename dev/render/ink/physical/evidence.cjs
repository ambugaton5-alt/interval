// Pack the original canvas readbacks without smoothing, grading or recompression loss.
// node evidence.cjs <baseline shots> <current shots> <passage directory>
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const [original,current,take]=process.argv.slice(2);
assert(original&&current&&take,'Expected three capture directories');
const read=(dir,name)=>fs.readFileSync(path.join(dir,name));
const write=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data);
const reports=[original,current].map(dir=>JSON.parse(read(dir,'capture.json')));
assert(reports[0].baseline&&!reports[1].baseline);
assert.deepEqual(reports[0].viewport,reports[1].viewport);
const stages=['rest','attack','held','fade','release','lift','chord'];
for(const room of ['dark','light'])for(const mode of ['precomputed','path-traced']){
  const prefix=room+'-'+mode;
  const [before,after]=reports.map(r=>r.rooms[room][mode]);
  assert.deepEqual(before.crop,after.crop);
  assert.deepEqual(before.size,after.size);
  assert.equal(after.codes,0);
  assert.equal(after.delta,0);
  const [x,y,w,h]=after.crop;
  const pair=new PNG({width:w*stages.length,height:h*2});
  const gain=new PNG({width:pair.width,height:pair.height});
  for(const [j,dir] of [original,current].entries())for(const [i,stage] of stages.entries()){
    const bytes=read(dir,prefix+'-'+stage+'.png');
    const screen=PNG.sync.read(bytes);
    assert.deepEqual([screen.width,screen.height],after.size);
    PNG.bitblt(screen,pair,x,y,w,h,i*w,j*h);
    // Diagnostic only. Keep the spring identical. Read the developed
    // difference so print, scattering and halation are all included.
    const pose=stage==='lift'||stage==='chord'?stage+'-off':
      stage==='rest'||stage==='release'?'rest':'pressed-off';
    const off=PNG.sync.read(read(dir,prefix+'-'+pose+'.png'));
    for(let a=0;a<h;a++)for(let b=0;b<w;b++){
      const p=4*((y+a)*screen.width+x+b);
      const q=4*((j*h+a)*gain.width+i*w+b);
      for(let k=0;k<3;k++)gain.data[q+k]=Math.min(255,Math.max(0,5*(screen.data[p+k]-off.data[p+k])));
      gain.data[q+3]=255;
    }
    if(stage==='chord'&&j===1&&mode==='path-traced')write(room+'-chord.png',bytes);
  }
  write(prefix+'.png',PNG.sync.write(pair));
  write(prefix+'-gain.png',PNG.sync.write(gain));
}
const video=JSON.parse(read(take,'passage.json'));
assert.equal(video.app['optics/folio.js'],reports[1].app['optics/folio.js']);
for(const name of ['passage.json','passage.webm'])write(name,read(take,name));
for(const [i,report] of reports.entries())write(i?'after.json':'before.json',JSON.stringify(report,null,2)+'\n');
