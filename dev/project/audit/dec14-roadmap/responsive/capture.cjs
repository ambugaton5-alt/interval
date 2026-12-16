// PC2 review only. These changes to a disposable page never enter the app build.
// Run from the checkout root. Pass an empty directory to capture a fresh set.
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const hash = () => require('node:crypto').createHash('sha256').update(fs.readFileSync('index.html')).digest('hex');
const out = process.argv[2];
assert.ok(out, 'Supply an empty output directory');
fs.mkdirSync(out,{recursive:true});
assert.equal(fs.readdirSync(out).length,0);
const report = {page:hash(),views:[]};

function compose(mode) {
  const $ = selector => document.querySelector(selector);
  if (mode === 'read') {
    const page = $('.iv-article');
    const contents = document.createElement('aside');
    contents.className = 'study-index';
    const title = document.createElement('strong');
    title.className = 'iv-kicker';
    title.textContent = 'Contents';
    contents.append(title);
    for (const h of page.querySelectorAll('h2')) {
      const line = document.createElement('div');
      line.textContent = h.textContent;
      contents.append(line);
    }
    page.prepend(contents);
    page.append($('.iv-prose .iv-fig'));
  } else {
    const centre = $('.ivj-centre');
    const dock = $('.iv-dock');
    const cue = $('.iv-jg');
    const neck = $('.iv-jam-neck');
    const editor = $('.ivj-insp');
    centre.replaceChildren($('.iv-jam-rail'),neck,dock,editor || cue);
    if (editor) {
      neck.after(cue);
      centre.classList.add('editing');
    } else if (innerHeight >= 900) {
      cue.querySelector('.iv-jg-detail').open = true;
    }
  }
}
function measure() {
  const box = sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    const {x,y,width,height} = el.getBoundingClientRect();
    return [x,y,width,height].map(Math.round);
  };
  return {layout:[innerWidth,innerHeight],zoom:IntervalScale.z(),board:box('.iv-main .udf-board'),
    play:box('[data-k=jam-play], [data-k=listen-em]'),chart:box('.iv-jam-rail'),
    editor:box('.ivj-insp'),figure:box('.iv-fig-stage'),answer:box('.iv-check')};
}
async function run(){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    report.chrome=browser.version();
    for(const [id,width,height] of [['laptop',1366,768],['desktop',1920,1080],['wide',3440,1440],['side',808,325],['small',320,600]]) {
      const phone=width<1100;
      for(const mode of phone?['play']:['play','write','read']) {
        const p=await browser.newPage({viewport:{width,height},hasTouch:phone,permissions:[],serviceWorkers:'block'});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
        await p.addInitScript(()=>{
          localStorage.setItem('interval.tour.v1','done');
          localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light',motion:'reduce'}));
        });
        await p.goto(base+(mode==='read'?'#/library/B03':'#/jam'),{waitUntil:'domcontentloaded'});
        await p.waitForSelector('.iv-main .udf-board');
        if(mode==='write'){
          await p.click('[data-k="jam-mode:write"]');
          await p.click('[data-k="jam-bar-3"]');
          await p.waitForSelector('.ivj-insp .ivs-chords');
        }
        const view={id,width,height,mode};
        for(const step of phone?['current']:['current','study']){
          if(step==='study'){
            await p.addStyleTag({path:path.join(__dirname,'study.css')});
            await p.evaluate(compose,mode);
          }
          await p.evaluate(async()=>{
            await document.fonts.ready;
            document.querySelector('.iv-main').scrollTop=0;
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          });
          await p.waitForTimeout(350);
          view[step]=await p.evaluate(measure);
          const {layout,board,play,editor}=view[step];
          const fits=([x,y,w,h])=>x>=0 && y>=0 && x+w<=layout[0]+1 && y+h<=layout[1]+1;
          if(step==='study') {
            assert.ok(fits(board) && fits(play) && (!editor || fits(editor)),id+' '+mode+' first view');
            if(mode==='read') assert.equal(await p.locator('.iv-check').first().getAttribute('open'),null);
            if(mode==='play') assert.equal(await p.locator('.iv-mpop[open]').count(),0);
          }
          await p.screenshot({path:path.join(out,[id,mode,step].join('-')+'.jpg'),quality:86,animations:'disabled'});
        }
        assert.deepEqual(errors,[]);
        report.views.push(view);
        console.log(id,mode,JSON.stringify(view.study || view.current));
        await p.close();
      }
    }
    assert.equal(hash(),report.page);
    fs.writeFileSync(path.join(out,'measurements.js'),'window.measurements = '+JSON.stringify(report,null,2)+';\n');
  } finally { await browser?.close(); server.kill(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
