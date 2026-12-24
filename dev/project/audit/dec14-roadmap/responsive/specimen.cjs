// Capture Folio controls as drawn, with the app's actual names and states.
// Only the async boundaries are held. No production CSS is added.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const output=process.argv[2];
assert.ok(output,'Choose an empty output directory');
fs.mkdirSync(output,{recursive:true});
assert.equal(fs.readdirSync(output).length,0);
const key=(p,k)=>p.locator('[data-k="'+k+'"]:visible').first();
const digest=()=>createHash('sha256').update(fs.readFileSync('index.html')).digest('hex');
const result={page:digest(),rows:[]};
async function collect(){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    for (const theme of ['light','dark','contrast']) {
      const p=await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:'block',permissions:[],
        forcedColors:theme==='contrast'?'active':'none'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      await p.addInitScript(theme=>{
        localStorage.setItem('interval.tour.v1','done');
        localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,motion:'reduce'}));
      },theme==='contrast'?'light':theme);
      await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
      const play=key(p,'jam-play');
      await play.waitFor();
      await p.evaluate(()=>document.fonts.ready);
      async function record(id,k){
        const target=key(p,k);
        await target.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'}));
        // Wait for Write's dock to settle before measuring the crop.
        await target.evaluate(async e=>{
          const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
          await frame();
          for(let i=0;i<60;i++){
            const a=e.getBoundingClientRect();
            await frame();
            const b=e.getBoundingClientRect();
            if(a.x===b.x && a.y===b.y && a.width===b.width && a.height===b.height) return;
          }
          throw Error('Control still moving');
        });
        const aria=await target.ariaSnapshot();
        const r=await target.boundingBox();
        const x=Math.max(0,Math.floor(r.x)-4),y=Math.max(0,Math.floor(r.y)-4);
        const width=Math.min(1366-x,Math.ceil(r.width)+8),height=Math.min(768-y,Math.ceil(r.height)+8);
        const file=theme+'-'+id+'.png';
        await p.screenshot({path:path.join(output,file),clip:{x,y,width,height},animations:'disabled'});
        assert.deepEqual(await target.boundingBox(),r,id+' moved during capture');
        result.rows.push({id,theme,file,aria,width:Math.round(r.width),height:Math.round(r.height)});
      }
      await record('play','jam-play');
      await record('settings','settings-rail');
      await record('options','jg-nb-more');
      await p.evaluate(()=>{
        window.startBand=IntervalBand.playSong;
        IntervalBand.playSong=()=>new Promise(done=>{window.releaseStart=done});
      });
      await play.press('Enter');
      await record('cancel','jam-play');
      await play.press('Space');
      await p.evaluate(()=>{releaseStart(false);IntervalBand.playSong=startBand});
      await play.press('Enter');
      await p.getByRole('button',{name:'Stop band',exact:true}).waitFor();
      await record('stop','jam-play');
      await play.press('Space');
      await key(p,'jam-repeat').click();
      await record('hold','jam-repeat');
      await key(p,'jam-mode:write').click();
      await record('unavailable','jam-undo');
      await key(p,'jam-mode:play').click();
      await p.evaluate(()=>{location.hash='#/jam?bars=I%20IV%20V%20I&from=circle&key=C'});
      const keep=key(p,'jam-keep');
      await keep.waitFor();
      await record('keep','jam-keep');
      await p.evaluate(()=>{
        window.commit=IntervalBand.commitPreview;
        IntervalBand.commitPreview=()=>new Promise(done=>{window.refuse=()=>done(null)});
      });
      await keep.press('Enter');
      await record('saving','jam-keep');
      await p.evaluate(()=>{refuse();IntervalBand.commitPreview=commit});
      await p.getByText('Couldn’t save this song',{exact:true}).waitFor();
      await record('retry','jam-keep');
      await keep.press('Enter');
      await keep.waitFor({state:'detached'});
      await record('undo','receipt-undo');
      await key(p,'receipt-undo').press('Enter');
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'jam-bar-0');
      assert.deepEqual(errors,[]);
      console.log(theme,result.rows.filter(r=>r.theme===theme).map(r=>r.aria.split('\n')[0]));
      await p.close();
    }
    assert.equal(digest(),result.page);
    fs.writeFileSync(path.join(output,'states.js'),'window.specimen = '+JSON.stringify(result,null,2)+';\n');
  } finally {await browser?.close();server.kill()}
}
collect().catch(e=>{console.error(e);process.exitCode=1});
