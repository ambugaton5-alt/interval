// Encode only the final Studio render. Keep each projected dial in the same reference frame.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const path = require('node:path');
const sharp = require('sharp');
const folder = path.join(__dirname, 'build/studio');
const root = path.resolve(__dirname, '../../..');
(async () => {
  const portraits=[];
  for (const head of ['alder','regent','strata']) {
    const source = path.join(folder,head);
    const map = JSON.parse(fs.readFileSync(source+'.json','utf8'));
    const plate = sharp(source+'.png');
    const {width,height} = await plate.metadata();
    assert.deepEqual([width,height],[3600,1035]);
    const rect = {left:495,top:0,width:2610,height};
    assert.equal(map.dials.length,6);
    const points = map.dials.map(([x,y,r],i) => {
      const centre = (x*width-rect.left)/rect.width;
      assert(Math.abs(x-(.5+(i-2.5)*.0690793))<.00001);
      assert(Math.abs(y-.6501736)<.00001);
      return [centre,y,r*width/rect.width].map(n=>+n.toFixed(6));
    });
    const data = await plate.extract(rect).resize(2175).webp({quality:91,effort:5,smartSubsample:true}).toBuffer();
    const hash = createHash('sha256').update(data).digest('hex').slice(0,10);
    fs.writeFileSync(path.join(root,'rig','amp-'+head+'.webp'),data);
    console.log(head,hash,data.length,JSON.stringify(points));
    const input=await sharp(source+'-portrait.png').extract({left:124,top:8,width:400,height:178})
      .resize(240,108).png().toBuffer();
    portraits.push({input,left:0,top:108*portraits.length});
  }
  const atlas=await sharp({create:{width:240,height:324,channels:4,background:'#00000000'}})
    .composite(portraits).webp({quality:88,effort:5}).toBuffer();
  fs.writeFileSync(path.join(root,'rig','amp-picker.webp'),atlas);
  console.log('picker',createHash('sha256').update(atlas).digest('hex').slice(0,10),atlas.length);
})().catch(e=>{ console.error(e); process.exitCode=1; });

