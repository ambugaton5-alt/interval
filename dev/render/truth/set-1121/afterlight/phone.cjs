'use strict';
// Portrait layout of the existing matched frames. No network or upload.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),sharp=require('sharp');
const m=require('./comparison/manifest.json');
const out=path.resolve(process.argv[2]),ffmpeg=process.env.FFMPEG;
const join=(...names)=>path.join(__dirname,...names);
const hash=b=>createHash('sha256').update(b).digest('hex');
const check=(file,digest)=>{assert.equal(hash(fs.readFileSync(file)),digest);return file};
const sound=check(join('comparison','studio.wav'),m.sound.hash);
const fonts=join('../../../../../fonts');
const font=file=>'data:font/woff2;base64,'+fs.readFileSync(path.join(fonts,file)).toString('base64');
const textFace=font('folio-instrument-normal-2ee17598a9.woff2');
const headline=font('folio-newsreader-normal-6e4f2958c3.woff2');
const width=864;
async function layout(page,theme,title,category,labels,h,footer){
  const dark=theme==='dark',height=166+labels.length*(h+68)+92;
  const top=i=>166+i*(h+68)+54;
  await page.setViewportSize({width,height});
  await page.setContent(`<style>
    @font-face{font-family:News;src:url(${headline})}
    @font-face{font-family:Instrument;src:url(${textFace})}
    *{box-sizing:border-box}
    body{margin:0;background:${dark?'#1c1b19':'#f5f2ea'};color:${dark?'#fff6e5':'#292721'};font:500 30px Instrument}
    header,footer,b{position:absolute;left:20px;right:20px;display:flex;align-items:center;justify-content:space-between}
    header{top:23px;text-transform:uppercase;font-weight:620;font-size:24px;letter-spacing:.12em}
    h1{position:absolute;left:18px;top:76px;margin:0;font:530 72px/1 News;letter-spacing:-.03em}
    b{font-weight:620;border-top:1px solid ${dark?'#564d41':'#c7c0b3'};padding-top:7px;font-size:29px}
    b span,header span{color:${dark?'#f2b788':'#883e18'}}
    footer{bottom:28px;font-size:29px}
  </style>
  <header>Interval &nbsp; / &nbsp; Afterlight <span>${category}</span></header>
  <h1>${title}</h1>
  ${labels.map(([left,right],i)=>'<b style="top:'+(top(i)-54)+'px">'+left+'<span>'+right+'</span></b>').join('')}
  <footer>${footer}</footer>`);
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert(await page.evaluate(()=>[...document.querySelectorAll('header,h1,b,footer')].every(e=>e.getBoundingClientRect().right<=innerWidth&&e.scrollWidth<=e.clientWidth)));
  const background=await page.screenshot();
  return inputs=>sharp(background).composite(inputs.map((input,i)=>({input,top:top(i),left:20}))).png({compressionLevel:2}).toBuffer();
}
function shot(kind,mode,theme,bar,j){
  const row=m.scenes[[kind,mode,theme].join('-')][bar],f=row.frames[j];
  assert.equal(f.ms,m.times[j]);
  return check(join('comparison',f.file),f.hash);
}
async function jam(page,theme,mode,number){
  const room=theme==='light'?'Day':'Night',place=mode==='play'?'Play':'Write',h=mode==='play'?768:504;
  const name=place+' - '+room;
  const base=await layout(page,theme,'C  ·  F  ·  Fm  ·  C',place+'  /  '+room,
    [['A','Control'],['B','Afterlight']],h,'Follow A down to A♭ as F changes to Fm.');
  const files=[];
  for(let i=0;i<4;i++){
    for(let j=0;j<m.times.length;j++){
      const ms=m.times[j];
      if(ms===6500&&i!==3)continue;
      const t=2000*i+(ms===6500?2000:Math.max(0,ms));
      if(!ffmpeg && !(ms===180&&i===2))continue;
      const inputs=['control','candidate'].map(k=>shot(k,mode,theme,i,j));
      const frame=await base(inputs);
      if(ms===180&&i===2)fs.writeFileSync(path.join(out,(number+4).toString().padStart(2,'0')+' - '+name+'.png'),frame);
      if(ffmpeg){
        const file=mode+theme+t+'.png';
        fs.writeFileSync(path.join(out,'frames',file),frame);
        files.push({file,t});
      }
    }
  }
  if(!ffmpeg)return;
  // Sample and hold like the local viewer. All cuts on the same Studio clock.
  const lines=['ffconcat version 1.0'];
  for(const [i,f] of files.entries()){
    const dt=(files[i+1]?.t??10000)-f.t;
    lines.push('file '+f.file,'option framerate 1000','duration '+(dt/1000).toFixed(3));
  }
  lines.push('file '+files.at(-1).file,'option framerate 1000');
  const list=path.join(out,'frames',mode+theme+'.txt');
  fs.writeFileSync(list,lines.join('\n')+'\n');
  const video=path.join(out,String(number).padStart(2,'0')+' - '+name+'.mp4');
  const exec=args=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-nostdin',...args],{windowsHide:true});
  exec(['-f','concat','-safe','0','-i',list,'-i',sound,'-t','10','-vf','fps=30,format=yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-g','30','-c:a','aac','-b:a','192k','-af','afade=t=out:st=9.85:d=0.15','-movflags','+faststart',video]);
  exec(['-xerror','-i',video,'-map','0:v:0','-map','0:a:0','-f','null','-']);
  console.log('Decoded',name);
}
async function shapes(page,theme,i){
  const room=theme==='dark'?'Night':'Day';
  const panel=await layout(page,theme,'Measuring a fifth','Shapes  /  '+room,
    [['Lit paper','E to B'],['Without WebGL','E to B']],548,'P5 marks the perfect fifth from E to B.');
  const pageImages=await Promise.all(['lit','flat'].map(k=>sharp(join('ink-check',k+'-'+theme+'-measurement.png')).extract({left:0,top:0,width:492,height:327}).resize(824,548).png().toBuffer()));
  fs.writeFileSync(path.join(out,('0'+i).slice(-2)+' - Calliper - '+room+'.png'),await panel(pageImages));
  const crossing=await layout(page,theme,'The line under G','Shapes  /  '+room,
    [['Before','01'],['Covered','02'],['After','03']],338,'Watch the red stroke disappear under the moving G.');
  const states=await Promise.all(['before','covered','after'].map(k=>sharp(join('ink-check','crossing-lit-'+theme+'-'+k+'.png')).extract({left:22,top:188,width:338,height:139}).resize(824,338).png().toBuffer()));
  fs.writeFileSync(path.join(out,(i+2)+' - Crossing - '+room+'.png'),await crossing(states));
  for(const key of ['measurement','octaves'])fs.copyFileSync(join('ink-check','lit-'+theme+'-'+key+'.png'),path.join(out,(i+(key==='measurement'?4:6))+' - Full neck - '+key+' - '+room+'.png'));
}
async function main(){
  fs.mkdirSync(out);fs.mkdirSync(path.join(out,'frames'));
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage();
    for(const [i,theme] of ['dark','light'].entries())await shapes(p,theme,i+9);
    for(const [i,[room,mode]] of [['dark','play'],['light','play'],['dark','write'],['light','write']].entries())await jam(p,room,mode,i+1);
  }finally{await browser.close()}
  const files=fs.readdirSync(out).filter(f=>/\.(mp4|png)$/.test(f));
  const record={};
  for(const file of files){
    const b=fs.readFileSync(path.join(out,file));
    if(file.endsWith('.png'))await sharp(b).stats();
    record[file]={bytes:b.length,hash:hash(b)};
  }
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(record,null,2));
  console.log(files.length,'files ready in',out);
}
// Pack only verified media. The viewer has no client requests or dependencies.
function deliver(source,dest){
  const record=JSON.parse(fs.readFileSync(path.join(source,'checks.json'),'utf8'));
  assert.equal(Object.keys(record).length,16,'Prepare the complete phone set with FFMPEG first');
  fs.mkdirSync(dest);
  const clips=[];
  for(const name of Object.keys(record).sort()){
    assert(/^\d{2} - [A-Za-z -]+\.(?:mp4|png)$/.test(name));
    const file=check(path.join(source,name),record[name].hash);
    const copy=path.join(dest,name);
    fs.copyFileSync(file,copy,fs.constants.COPYFILE_EXCL);
    check(copy,record[name].hash);
    if(name.endsWith('.mp4') || /Calliper|Crossing|octaves/.test(name))
      clips.push('data:'+(name.endsWith('.mp4')?'video/mp4':'image/png')+';base64,'+fs.readFileSync(copy).toString('base64'));
  }
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
  <title>Afterlight · Interval</title><style>
  *{box-sizing:border-box}body{margin:0;background:#1c1b19;color:#fff6e5;font:17px system-ui;--panel:#312f2b;--edge:#555047;color-scheme:dark}
  body.light{background:#f5f2ea;color:#292721;--panel:#fffdf8;--edge:#b7afa3;color-scheme:light}
  nav{padding:8px;display:flex;gap:8px;justify-content:center}
  button,select{font:inherit;color:inherit;background:var(--panel);border:1px solid var(--edge);padding:8px;border-radius:8px;min-height:46px}
  main{margin:auto;text-align:center;max-width:680px}img,video{width:100%;height:auto;display:block}
  video{height:calc(100vh - 65px);height:calc(100dvh - 65px);object-fit:contain}
  [hidden]{display:none}p{font-size:15px;margin:16px auto;max-width:34em;padding:0 12px 20px;line-height:1.5}
  </style></head><body><main>
  <nav aria-label="Comparison"><select aria-label="View" id="view">
  <option>Jam Play</option><option>Jam Write</option><option>Calliper</option><option>Crossing</option><option>Octaves</option></select>
  <button id="light">Day</button><button id="change">F → Fm</button></nav>
  <video controls playsinline loop preload="auto" aria-label="Jam comparison"></video><img hidden alt="">
  <p id="note"></p></main>
  <script>
  const clips=${JSON.stringify(clips)}, get=id=>document.querySelector(id);
  const video=get('video'),photo=get('img'),view=get('#view'),light=get('#light'),change=get('#change');
  let day=false;
  function show(preserve){
    const index=view.selectedIndex,film=index<2,t=preserve&&video.currentTime||0;
    video.pause();
    const src=clips[2*index+Number(day)];
    light.textContent=day?'Night':'Day';
    document.body.classList.toggle('light',day);
    video.hidden=change.hidden=!film;photo.hidden=film;
    if(film){
      video.src=src;
      if(t)video.currentTime=t;
    }else{
      photo.alt=view.value+(day?' by day':' at night');
      photo.src=src;
    }
    get('#note').textContent=film?'Press play to hear the four bars. A is the control and B is Afterlight. Tap F → Fm to replay the change.':
      index===4?'Turn your phone sideways or pinch to see the full octave guides.':'Pinch to inspect the printed line.';
  }
  light.onclick=()=>{day=!day;show(true)};
  view.onchange=()=>show(false);
  change.onclick=()=>{video.currentTime=3.35;video.play().catch(()=>{})};
  show(false);
  </script></body></html>`;
  fs.writeFileSync(path.join(dest,'Afterlight.html'),html,{flag:'wx'});
  console.log('Verified 16 local media files and created standalone viewer.');
}
if(process.argv[3])deliver(out,path.resolve(process.argv[3]));
else main().catch(e=>{console.error(e);process.exitCode=1});
