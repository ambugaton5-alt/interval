const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {createHash}=require('node:crypto');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const report=JSON.parse(read('frames/report.json'));
const img=k=>PNG.sync.read(read('frames/'+k+'.png'));
const radiance=p=>(.2126*p[0]+.7152*p[1]+.0722*p[2]);
function sample(frame,x,y,w,h){
  const {width,data}=frame, sum=[0,0,0];
  for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
    const i=(v*width+u)*4;
    for(let k=0;k<3;k++)sum[k]+=data[i+k];
  }
  return sum.map(x=>+(x/(w*h)).toFixed(2));
}
function compare(a,b,label,x,y,w,h){
  const base=sample(a,x,y,w,h),lit=sample(b,x,y,w,h);
  const delta=lit.map((v,i)=>+(v-base[i]).toFixed(2));
  console.log(label,base,lit,delta);
  return delta;
}
async function main(){
  assert.equal(report.shader,hash(require('./scene.cjs')()));
  assert.equal(report.plate,hash(read('plate.js')));
  for(const [name,r] of Object.entries(report.renders)){
    const b=read('frames/'+name+'.png');
    assert.equal(hash(b),r.sha256);
    assert.equal(r.spp,256);
    assert.equal(r.done,true);
    assert.equal(b.readUInt32BE(16),r.cw);assert.equal(b.readUInt32BE(20),r.ch);
  }
  console.log(Object.keys(report.renders).length,'complete frames');
  for(const theme of ['day','night']){
    const frame=key=>img(theme+'-'+key);
    const first=frame('rest'),last=frame('release');
    let maximum=0,changed=0,total=0;
    const columns=new Array(12).fill(0);
    for(let i=0;i<first.data.length;i++){
      const d=Math.abs(first.data[i]-last.data[i]);
      total+=d;maximum=Math.max(maximum,d);
      if(d){changed++;columns[Math.floor(((i>>2)%first.width)*12/first.width)]++}
    }
    console.log(theme,'return',{changed,maximum,mean:total/(first.width*first.height*3),columns});
    // Separate repeated resting captures also vary at low order. Check for
    // an actual residual note using the lit frame as the signal reference.
    const active=frame('lit');
    let signal=0;
    for(let i=0;i<first.data.length;i++)signal+=Math.abs(first.data[i]-active.data[i]);
    assert(total*100<signal,'a visible part of the sounding state survived the return');
    assert(maximum<=5,'a pixel exceeded the observed resting variation');
    const a=frame('closed'), b=active;
    const diff=(label,...box)=>compare(a,b,theme+' '+label,...box);
    const letter=diff('E stem',710,308,16,100);
    const rim=diff('Rim',940,342,13,40);
    const face=diff('Core',648,367,16,28);
    const left=diff('G lip',501,361,13,45);
    const right=diff('B flat lip',1019,369,11,44);
    const floor=diff('Paper near foot',734,586,68,18);
    const remote=diff('Distant paper',734,732,68,18);
    const glyph=diff('Silent G',217,334,24,60);
    assert(radiance(letter)>30&&radiance(rim)>25,'both cuts must brighten');
    assert(radiance(face)<20,'dark body flooded');
    assert(left[0]>5&&right[0]>5&&Math.abs(radiance(glyph))<2,'reflections must stay on the facing edges');
    assert(floor[0]>remote[0]+25,'light must fall away from the foot');
  }
  const left=img('day-rest'),right=img('day-reverse-rest');
  const shadow=compare(left,right,'Reversed window, lower right paper',940,560,18,18);
  const west=compare(left,right,'Reversed window, lower left paper',566,560,18,18);
  assert(shadow[0]>12&&west[0]<-12);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
    for(const width of [360,412,1366]){
      await page.setViewportSize({width,height:800});
      const n=await page.evaluate(async()=>{
        const seen=new Set();
        for(const subject of document.querySelectorAll('[data-scene]')){
          subject.click();
          for(const light of document.querySelectorAll('[data-light]')){
            light.click();
            for(const state of document.querySelectorAll('[data-state]')){
              if(state.hidden)continue;
              state.click();
              for(const img of document.images){
                if(!img.clientWidth)continue;
                await img.decode();
                if(img.naturalWidth<1000)throw Error('missing final frame');
                seen.add(img.src);
              }
              if(document.documentElement.scrollWidth>innerWidth)throw Error('horizontal overflow');
            }
          }
        }
        return seen.size;
      });
      console.log('Offline',width,n,'review images');
      assert.equal(n,21);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
