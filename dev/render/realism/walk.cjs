// Record the page compositor, never the desktop. Save the original frame
// times, then encode at 30 fps with last-frame holds at the recorded cadence.
// Run once per finish, then node walk.cjs --encode <frames-dir> <ffmpeg>.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const output=path.resolve(__dirname,'../../design/one-print/realism/walk');
function encode(dir,ffmpeg){
  const log=JSON.parse(fs.readFileSync(path.join(dir,'frames.json')));
  const name=log.theme+'-'+log.finish;
  assert(/^(light|dark)-(control|satin|soft)$/.test(name));
  fs.mkdirSync(output,{recursive:true});
  const file=path.join(output,name+'.mp4');
  const times=log.times;
  const manifest=times.map((t,i)=>"file '"+i+".jpg'\nduration "+((times[i+1]??(t+120))-t)/1000).join('\n');
  fs.writeFileSync(path.join(dir,'capture.txt'),manifest+'\n');
  const proc=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-n','-f','concat','-safe','1','-i','capture.txt',
    '-an','-vf','fps=30,format=yuv420p','-c:v','libx264','-threads','4','-crf','15','-movflags','+faststart',file],
    {cwd:dir,windowsHide:true,stdio:'inherit'});
  assert.equal(proc.status,0,proc.error?.message);
  const check=spawnSync(ffmpeg,['-v','error','-xerror','-i',file,'-f','null','-'],{windowsHide:true,stdio:'inherit'});
  assert.equal(check.status,0);
  fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(log,null,2)+'\n');
}
async function record(finish,theme){
  const {run}=require('../truth/set-1121/afterlight/session.cjs');
  const {site,open,read,hash}=require('./capture.cjs');
  await run(site,async(browser,url)=>{
    const c=await open(browser,url,theme,finish),p=c.page;
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'iv-walk-'));
    console.log(dir);
    // Atlas doubles (context tempo minus six) for the walk.
    await p.evaluate(()=>interval.context.set({tempo:94},{silent:true}));
    await p.waitForFunction(()=>interval.context.get().tempo===94 && window.neck?.marks.length===84);
    const button=p.locator('[data-k="at-hear"]:visible').first();
    await button.waitFor();
    await p.evaluate(()=>{
      const s=neck,prev=s.lights;
      window.events=[];
      let last='';
      s.lights=function(...args){
        const out=prev.apply(this,args);
        const now=this.faces.map(v=>v.k.id).join(' ');
        if(now!==last)events.push([Math.round(performance.now()),last=now]);
        return out;
      };
    });
    const session=await p.context().newCDPSession(p);
    const times=[];
    session.on('Page.screencastFrame',f=>{
      fs.writeFileSync(path.join(dir,times.length+'.jpg'),Buffer.from(f.data,'base64'));
      times.push(f.metadata.timestamp*1000);
      session.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
    });
    await session.send('Page.startScreencast',{format:'jpeg',quality:96,everyNthFrame:1});
    await p.waitForTimeout(300);
    const start=await p.evaluate(()=>performance.now());
    await button.click();
    await p.mouse.move(0,0);
    await p.waitForTimeout(8200);
    await session.send('Page.stopScreencast');
    const audit=await p.evaluate(()=>({events,fw:neck.host.__udf.fw,faces:neck.host.querySelectorAll('[data-glaze]').length,
      governor:IntervalLitMeter.gave,room:afterlightStats.sha256}));
    const log={finish,theme,chrome:browser.version(),index:hash(read('index.html')),studio:c.meta.studio,
      start,bpm:176,times:times.map(t=>Math.round(t-times[0])),...audit};
    console.log(theme,finish,times.length,'frames,',audit.events.length,'voice changes,',audit.faces,'glazed');
    fs.writeFileSync(path.join(dir,'frames.json'),JSON.stringify(log));
    await c.close();
    assert(times.length>30 && audit.events.length>=12 && audit.faces===84);
  });
}
if(process.argv[2]==='--encode')encode(process.argv[3],process.argv[4]);
else record(process.argv[2]||'control',process.argv[3]||'light').catch(e=>{console.error(e);process.exitCode=1});
