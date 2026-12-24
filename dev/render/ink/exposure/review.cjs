// Build a portable comparison from the four recorded evidence directories.
// Use the original frames. Never retouch, recolour or interpolate a capture.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {hash}=require('../../truth/set-1121/jam/build.cjs');
const [a,b,familyA,familyB]=process.argv.slice(2);
const images={}, bank=new Map(), rows=[];
const stats=[];
for(const [i,dir] of [a,b].entries()){
  const report=JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
  assert(!report.error && Object.keys(report.results).length===10);
  function include(key,bytes){
    const id=hash(bytes);
    if(!bank.has(id))bank.set(id,bytes.toString('base64'));
    images[key]=id;
    return id;
  }
  const statsFor={assets:report.assets,chrome:report.chrome,identical:0,releasePeak:0};
  for(const [prefix,item] of Object.entries(report.results)){
    for(const chord of ['Bb','F']){
      for(const [phase,shot] of Object.entries(item[chord].frames)){
        const data=fs.readFileSync(path.join(dir,shot.file));
        assert.equal(hash(data),shot.sha256);
        if(prefix.endsWith('normal'))include([i,prefix,chord,phase].join('-'),data);
        if(phase==='release'){
          if(shot.return.max===0)statsFor.identical++;
          statsFor.releasePeak=Math.max(statsFor.releasePeak,shot.return.max);
          assert(shot.return.max<=1);
        }
        if(!['attack','decay'].includes(phase))continue;
        const lit=shot.readings.filter(x=>x.active);
        const quiet=shot.readings.filter(x=>!x.active);
        assert.equal(lit.length,chord==='Bb'?5:3);
        const root=lit.find(m=>m.label===(chord==='Bb'?'B♭':'F'));
        rows.push({version:i,prefix,chord,phase,ms:shot.ms,notes:lit.length,
          root:root.contrast,minContrast:Math.min(...lit.map(m=>m.contrast)),
          maxReflection:Math.max(...quiet.map(m=>m.rimPeak)),
          quietLetter:Math.max(...quiet.map(m=>Math.abs(m.letter)))});
      }
    }
  }
  stats.push(statsFor);
  const family=i?familyB:familyA;
  for(const mode of ['light','dark']){
    for(const key of ['rest','play','release']){
      const data=fs.readFileSync(path.join(family,key+'-'+mode+'.png'));
      include([i,'family',mode,key].join('-'),data);
    }
  }
}
for(const row of rows.filter(x=>x.version===1)){
  assert(row.minContrast>=3 && row.quietLetter<1,JSON.stringify(row));
}
const table={stats,rows,units:'Contrast uses the mean linear luminance of high-coverage lettering and local face. Reflection is peak change in 8-bit luma at a quiet rim. Quiet letter is absolute mean change in luma. The mask excludes printed guides.'};
fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(table,null,2)+'\n');
const template=fs.readFileSync(path.join(__dirname,'review.html.in'),'utf8');
const out=template.replace('/*@frames*/null',()=>JSON.stringify({images,bank:Object.fromEntries(bank)}));
fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('Verified matched samples',rows.length,'review bytes',Buffer.byteLength(out));
