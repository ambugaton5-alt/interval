// Run against a disposable regenerated candidate only. The local receiver validates
// the original request and saves factory prints for jam-check. No live input or DAW.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=path.resolve(process.argv[2]);
assert.equal(path.dirname(dir),path.resolve(os.tmpdir()));
assert.match(path.basename(dir),/^interval-candidate-\w+$/);
const desk=path.join(dir,'dev/sound-lab/live-guitar');
const out=path.resolve(__dirname,'../out/live-guitar');
const quote=s=>JSON.stringify(s);
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(desk,{recursive:true});
for(const f of ['live-ui.mjs','stems.mjs'])fs.copyFileSync(path.join(__dirname,f),path.join(desk,f));
const bridge=pathToFileURL(path.join(__dirname,'from-jam.mjs')).href;
fs.writeFileSync(path.join(desk,'from-jam.mjs'),[
  "import {receive,result} from "+quote(bridge),
  "import {writeFileSync} from 'node:fs'",
  "const data=[]; for await(const chunk of process.stdin)data.push(chunk);",
  "const song=await receive(data);",
  "writeFileSync("+quote(path.join(out,'test-'))+"+(song.alongside?'second':'first')+'.bin', Buffer.concat(data));",
  "console.log(JSON.stringify(result(song,song.buffer,4,song.alongside)));"
].join('\n'));
async function host(){
  const harness=path.join(dir,'Loopback.exe');
  execFileSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
    ['/nologo','/out:'+harness,'dev\\render\\realism\\desktop\\Loopback.cs'],{windowsHide:true});
  const proc=spawn(harness,[path.resolve('Interval.exe'),dir],{windowsHide:true,stdio:['pipe','pipe','inherit']});
  const url=(await once(proc.stdout,'data'))[0].toString().trim();
  return {url,stop(){proc.stdin.end()}};
}
(async()=>{
  const {url,stop}=await host();
  let browser,p;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    p=await browser.newPage({viewport:{width:1440,height:940},permissions:[],serviceWorkers:'block'});
    const errors=[];
    let sends=0;
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,190))});
    p.on('response',r=>{if(r.url().includes('/__interval/')){
      if(r.request().method()==='POST')sends++;
      console.log(r.request().method(),r.status());
    }});
    await p.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark',motion:'reduce'}));
    });
    const key=k=>p.locator('[data-k="'+k+'"]').first();
    const click=k=>key(k).click({timeout:10000});
    const shot=name=>p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
    const dialog=p.locator('dialog.iv-live');
    const press=name=>dialog.getByRole('button',{name}).click({timeout:8000});
    const send=async()=>{
      await press('Open desk');
      await p.waitForFunction(()=>/Done|Try again/.test(document.querySelector('dialog.iv-live')?.innerText),null,{timeout:140000});
      console.log(await dialog.innerText());
      assert.match(await dialog.innerText(),/LUFS/);
    };
    await p.goto(url+'#/jam',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await click('jam-mode:studio');
    if(process.argv.includes('--long')){
      await click('ivs-song');
      await p.locator('[data-k^="ivj-pre-"]').filter({hasText:'Modern Anthemic Pop'}).first().click();
      await p.waitForFunction(()=>IntervalBand.jamSpec()?.title==='Modern Anthemic Pop');
      if(!await key('studio-live').isVisible())await click('jam-mode:studio');
    }
    await click('studio-rig');
    await p.waitForSelector('.iv-amp.loaded');
    await key('studio-live').waitFor({timeout:9000});
    await shot('Jam');
    await click('studio-live');
    await shot('Choose');
    await p.setViewportSize({width:390,height:844});
    await shot('Narrow');
    assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.setViewportSize({width:1440,height:940});
    await press('Open desk');
    await press('Cancel');
    await dialog.waitFor({state:'detached'});
    await click('studio-live');
    await send();
    await shot('Loaded');
    await press('Done');
    await click('ivs-song');
    const picks=p.locator('[data-k^="ivj-pre-"]:visible');
    await picks.first().waitFor({timeout:9000});
    const titles=await picks.allTextContents();
    assert(titles.length>=2);
    const before=await p.evaluate(()=>IntervalBand.jamSpec().title);
    const pick=titles.findIndex(t=>t.includes('7/8')&&!t.includes(before));
    assert(pick>=0);
    await picks.nth(pick).click();
    await p.waitForFunction(name=>IntervalBand.jamSpec()?.title!==name,before,{timeout:12000});
    if(!await key('studio-live').isVisible())await click('jam-mode:studio');
    await click('studio-live');
    await press('Play alongside');
    await dialog.locator('select').first().selectOption('0');
    await send();
    await press('Done');
    assert.equal(sends,2,'Cancelled render must not arrive at the host');
    assert.deepEqual(errors,[]);
  }catch(e){
    if(p)await p.screenshot({path:path.join(out,'Check-error.png')}).catch(()=>{});
    throw e;
  }finally{await browser?.close();stop()}
})().catch(e=>{console.error(e);process.exitCode=1})
