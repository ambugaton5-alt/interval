const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs'),{pathToFileURL}=require('node:url');
const png=f=>PNG.sync.read(fs.readFileSync(path.join(__dirname,f+'.png')));
const sample=(img,x,y,r=5)=>{
  const sum=[0,0,0];
  for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++)
    for(let k=0;k<3;k++)sum[k]+=img.data[(j*img.width+i)*4+k];
  return sum.map(v=>Math.round(v/(2*r+1)**2));
};
const energy=(img,base)=>{
  let sum=0,n=0;
  for(const y of [32,440])for(let x=60;x<=1380;x+=16){
    const quiet=sample(base,x,y);
    sample(img,x,y).forEach((v,i)=>{sum+=Math.abs(v-quiet[i]);n++});
  }
  return sum/n;
};
const clipped=img=>{
  let n=0;
  for(let i=0;i<img.data.length;i+=4)
    if(img.data[i]===255 && img.data[i+1]===255 && img.data[i+2]===255)n++;
  return n;
};
// Linear relative luminance of a fixed inscribed region, including the engraving.
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
function disk(img,cx,cy,r){
  let sum=0,n=0;
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r){
    const i=4*((cy+y)*img.width+cx+x);
    sum+=.2126*linear[img.data[i]]+.7152*linear[img.data[i+1]]+.0722*linear[img.data[i+2]];
    n++;
  }
  return sum/n;
}
for(const theme of ['dark','light']){
  const capture=(mode,t)=>png((mode==='film'?'../film/':'')+'frames/'+mode+'-'+theme+'-'+t);
  const peak=capture('radiance','peak'),rest=capture('radiance','rest');
  const old=capture('film','peak'),base=capture('film','rest');
  console.log(theme,'Distant paper (mean abs change)',energy(old,base),energy(peak,rest),'pure white',clipped(peak));
  assert(energy(peak,rest)<3);
  assert(clipped(peak)<peak.width*peak.height*.001);
  for(const [x,channel] of [[180,0],[540,1],[900,0],[1260,2]]){
    const read=img=>disk(img,x,240,96);
    const prior=read(old)-read(base),delta=read(peak)-read(rest);
    const q=sample(rest,x,89),lit=sample(peak,x,89),diff=lit.map((v,i)=>v-q[i]);
    console.log(theme,x,'previous delta, new delta, ratio, local spill',prior,delta,delta/prior,diff);
    assert(delta>=prior*2&&prior>0);
    assert(diff[channel]>6&&diff[channel]===Math.max(...diff));
  }
}
for(const theme of ['light','dark'])for(const kind of ['pc','phone']){
  const get=(mode,ms)=>png('paired/'+mode+'/'+theme+'-'+kind+'-'+ms);
  for(const [x,y] of [[302,218],[176,174]]){
    const delta=mode=>disk(get(mode,180),x,y,14)-disk(get(mode,-1),x,y,14);
    const a=delta('film'),b=delta('radiance');
    console.log('Jam',theme,kind,x,'gain ratio',b/a);
    assert(b>=1.8*a&&a>0);
  }
  const a=get('radiance',-1).data,b=get('radiance',6500).data;
  let max=0,n=0;
  for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);n+=d;max=Math.max(max,d)}
  console.log('Release',theme,kind,max,n/(.75*a.length));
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
    const measurements=[],quiet=[];
    for(const amount of [0,3]){
      await p.locator('#exposure').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input'))},amount);
      await ready();
      const data=await p.evaluate(()=>stage.querySelector('canvas').toDataURL().split(',')[1]);
      const frame=PNG.sync.read(Buffer.from(data,'base64'));
      measurements.push(sample(frame,540,158));
      quiet.push(sample(frame,175,140));
    }
    console.log('Jade at 0 and +3 stops',measurements);
    console.log('Other piece',quiet);
    assert(quiet[0].every((v,i)=>Math.abs(quiet[1][i]-v)<3));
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
    console.log('Offline review and note light control passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
