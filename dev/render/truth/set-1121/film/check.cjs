const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs'),{pathToFileURL}=require('node:url');
const png=f=>PNG.sync.read(fs.readFileSync(path.join(__dirname,f+'.png')));
const sample=(img,x,y,r=5)=>{
  const sum=[0,0,0];
  for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++)
    for(let k=0;k<3;k++)sum[k]+=img.data[(j*img.width+i)*4+k];
  return sum.map(v=>Math.round(v/(2*r+1)**2));
};
const rest=png('frames/film-dark-rest');
const peak=png('frames/film-dark-peak');
const old=png('frames/baseline-dark-peak');
const oldRest=png('../optics/frames/new-dark-rest');
const energy=(img,base)=>{
  let sum=0,n=0;
  for(const y of [32,440])for(let x=60;x<=1380;x+=16){
    const quiet=sample(base,x,y);
    sample(img,x,y).forEach((v,i)=>{sum+=Math.abs(v-quiet[i]);n++});
  }
  return sum/n;
};
const previous=energy(old,oldRest),current=energy(peak,rest);
console.log('Paper away from pieces (mean absolute change)',previous,current);
assert(current<previous*.5);
for(const [x,channel] of [[180,0],[540,1],[900,0],[1260,2]]){
  const q=sample(rest,x,89),lit=sample(peak,x,89),diff=lit.map((v,i)=>v-q[i]);
  console.log('Local paper',x,diff);
  assert(diff[channel]>6&&diff[channel]===Math.max(...diff));
}
const clipped=img=>{
  let n=0;
  for(let i=0;i<img.data.length;i+=4)
    if(img.data[i]===255 && img.data[i+1]===255 && img.data[i+2]===255)n++;
  return n;
};
for(const theme of ['dark','light']){
  const shot=png('frames/film-'+theme+'-peak');
  console.log('Pure white pixels',theme,clipped(shot));
  assert(clipped(shot)<shot.width*shot.height*.001);
}
for(const name of ['light','dark'])for(const kind of ['pc','phone']){
  const get=ms=>png('paired/film/'+name+'-'+kind+'-'+ms).data;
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
    for(const amount of [-1,1]){
      await p.locator('#exposure').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input'))},amount);
      await ready();
      const data=await p.evaluate(()=>stage.querySelector('canvas').toDataURL().split(',')[1]);
      measurements.push(sample(PNG.sync.read(Buffer.from(data,'base64')),540,158));
    }
    console.log('Jade at minus/plus one stop',measurements);
    assert(measurements[0][1]<measurements[1][1]);
    await choose('version','old');
    assert(await p.isDisabled('#exposure'));
    await choose('version','new');await ready();
    await p.click('#reset');
    for(const width of [1366,390]){
      await p.setViewportSize({width,height:850});
      for(const theme of ['light','dark']){
        await choose('theme',theme);
        for(const btn of await p.locator('#keys button, #rest, #all, #peak').all())await btn.click();
        for(const kind of ['phone','pc']){
          await choose('renderer',kind);
          for(const time of ['-1','180','6500'])await choose('time',time);
        }
        await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Offline review and live exposure passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
