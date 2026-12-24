const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await b.newPage({viewport:{width:1440,height:900}});
    p.on('pageerror',e=>console.log('ERR',e.message));
    p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,140))});
    await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    await p.evaluate(()=>document.fonts.ready);
    const act=x=>p.locator('[data-do="'+x+'"]').first().click({timeout:2000});
    const shot=async(name,width,height)=>{
      await p.setViewportSize({width,height});await p.mouse.move(1,1);
      await p.waitForTimeout(175);
      console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollHeight,...['#page','.inspector'].map(s=>{const a=document.querySelector(s);return [a.scrollHeight-a.clientHeight,a.scrollWidth-a.clientWidth]})]));
      await p.screenshot({path:path.join(__dirname,name+'.png')});
    };
    if(process.argv.includes('--audio')){
      const file=path.join(__dirname,'Copper Street.wav');
      const done=p.waitForEvent('download',{timeout:30000});
      await act('file');await act('exportWav');await (await done).saveAs(file);
      const buf=require('node:fs').readFileSync(file);
      const levels=[];
      for(let bar=0;bar<12;bar++){
        let peak=0,sq=0;
        const n=44100*2.5*2;
        for(let i=0;i<n;i++){
          const a=buf.readInt16LE(44+2*(bar*n+i))/32768;peak=Math.max(peak,Math.abs(a));sq+=a*a;
        }
        levels.push([peak,Math.sqrt(sq/n)].map(x=>(20*Math.log10(x)).toFixed(1)));
      }
      console.log('WAV dBFS peak and RMS, per bar',levels);await p.reload();await p.evaluate(()=>document.fonts.ready);
    }
    const pair=async(name,phone='Phone'+name,width=1440,height=900)=>{
      await shot(name,width,height);await shot(phone,390,844);
      await p.setViewportSize({width,height});
    };
    await pair('Chart','Phone');
    await act('options');await pair('Options');await act('close');
    await act('file');await pair('Song');await act('close');
    await act('find');await p.locator('.finder input').fill('Bar 2');await pair('Find');await act('close');
    await act('tab:Drums');await pair('Beat');
    await act('drum:0:3');
    await act('options');await act('paper:night');await act('close');
    await pair('Fill','Steps',1366,768);
    await act('options');await act('paper:day');await act('close');
    await act('tab:Band');await pair('Band');
    await act('tab:Section');await pair('Section');
    await act('mode:Play');await act('play');
    await p.waitForFunction(()=>audio.head?.step===4);
    await pair('Play');await act('play');
    await act('mode:Studio');await pair('Studio');
    await act('mode:Write');await act('chord:0:1:0');await act('pad:7');
    await shot('Fm',1366,768);
    await act('beat:0');await act('play');await p.waitForFunction(()=>audio.head?.step===4);
    await shot('Counting',1440,900);await act('play');
  }finally{await b.close()}
})();
