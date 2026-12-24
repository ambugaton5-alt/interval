const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs'),{pathToFileURL}=require('node:url');
const png=f=>PNG.sync.read(fs.readFileSync(path.join(__dirname,f+'.png')));
const sample=(img,x,y,r=5)=>{
  const sum=[0,0,0];
  for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++)
    for(let k=0;k<3;k++)sum[k]+=img.data[(j*img.width+i)*4+k];
  return sum.map(v=>Math.round(v/(2*r+1)**2));
};
const rest=png('frames/new-dark-rest');
function delta(note,x,y){
  const rgb=sample(png('frames/new-dark-'+note),x,y),base=sample(rest,x,y);
  return rgb.map((v,i)=>v-base[i]);
}
for(const [note,x,channel] of [['C',180,0],['G',540,1],['E',900,0],['Bb',1260,2]]){
  const diff=delta(note,x,62);
  console.log('Paper',note,diff);
  assert(diff[channel]>10&&diff[channel]===Math.max(...diff));
}
const left=delta('G',783,245),right=delta('Bb',1017,245);
console.log('Quiet E edges',left,right);
assert(left[1]>left[0]&&left[1]>left[2]&&right[2]>right[0]&&right[2]>right[1]);
for(const name of ['light','dark'])for(const kind of ['pc','phone']){
  const get=ms=>png('jam/'+name+'-'+kind+'-'+ms).data;
  const a=get(-1),b=get(6500);
  let max=0,n=0;
  for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);n+=d;max=Math.max(max,d)}
  console.log('Release',name,kind,max,n/(.75*a.length));
  assert(kind==='pc'?n/(.75*a.length)<.002:max===0);
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({viewport:{width:1366,height:910}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
    await p.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
    const choose=async(group,v)=>p.locator('input[name='+group+'][value="'+v+'"]+span').click();
    await p.evaluate(()=>Promise.all(Object.values(photos).map(s=>{const i=new Image();i.src='data:image/png;base64,'+s;return i.decode()})));
    const ready=async()=>{
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
      assert.equal(await p.evaluate(()=>window.traceError),undefined);
      assert.equal(await p.evaluate(()=>s.traceReport.spp),96);
    };
    await p.locator('#keys button').nth(1).click();
    const measurements=[];
    for(const amount of [65,145]){
      await p.locator('#density').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input'))},amount);
      await ready();
      const data=await p.evaluate(()=>stage.querySelector('canvas').toDataURL().split(',')[1]);
      measurements.push(sample(PNG.sync.read(Buffer.from(data,'base64')),540,158));
    }
    console.log('Jade at 65 and 145 percent',measurements);
    assert(measurements[0][1]>measurements[1][1]);
    await choose('version','old');
    assert(await p.isDisabled('#density'));
    await choose('version','new');await ready();
    await p.click('#reset');
    for(const width of [1366,390]){
      await p.setViewportSize({width,height:850});
      for(const theme of ['light','dark']){
        await choose('theme',theme);
        for(const btn of await p.locator('#keys button, #rest, #all').all())await btn.click();
        for(const kind of ['phone','pc']){
          await choose('renderer',kind);
          for(const time of ['-1','180','6500'])await choose('time',time);
        }
        await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Offline review and live density passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
