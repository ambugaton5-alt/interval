// Run from the checkout root. The experiment exists only in a fresh Playwright context.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const hash = b => require('node:crypto').createHash('sha256').update(b).digest('hex');
const build = () => Object.fromEntries(['index.html','folio-lit.js','folio.css','dev/src/folio/page-light.json']
  .map(f => [f,hash(readFileSync(f))]));

function observe({theme, tier, mode, selector}) {
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  localStorage.setItem('interval.quality.visual',tier);
  const study = window.study = { shadows:0, frames:[], strikes:[] };
  Object.defineProperty(window,'IntervalFolioLit',{ configurable:true, set(fl) {
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,writable:true,value:fl});
    const {liveStep,sheetStep,live,cards} = fl;
    const early = new WeakSet(), keys = new WeakMap(), lamps = new WeakMap();
    const target = s => s.host.matches(selector);
    fl.liveStep = function(...args) {
      if (target(this)) {
        study.board = this;
        if (!Object.hasOwn(this,'strike')) {
          const strike = this.strike;
          this.strike = function(ids,opts) {
            strike.call(this,ids,opts);
            if (ids.length) study.strikes.push(ids.map(id => ({id, midi:this.pitchOf(id),
              at:this.t0.get(id),amp:this.amp.get(id),tau:this.tau.get(id)})));
          };
        }
        if ((mode === 'order' || mode === 'both') && this.sheetWant) {
          sheetStep.call(this);
          early.add(this);
        }
        if (mode === 'key' || mode === 'both') {
          const key = [this.unit,Math.min(2,this.dpr),this.night && this.sheet ? this.vpSig : '-'].join('|');
          if (key !== keys.get(this)) this.liveSig = '';
          keys.set(this,key);
        }
      }
      return liveStep.apply(this,args);
    };
    fl.sheetStep = function() {
      if (!early.delete(this)) sheetStep.call(this);
    };
    fl.live = function(gl,P,tex,setp,s,...rest) {
      live.call(this,gl,P,tex,setp,s,...rest);
      if (!target(s)) return;
      study.shadows++;
      lamps.set(s,Array.from(gl.getUniform(P.live.p,P.live.u.u_lp)));
    };
    fl.cards = function(gl,P,s,canvas,sy,night,act) {
      cards.call(this,gl,P,s,canvas,sy,night,act);
      if (!target(s)) return;
      study.frames.push({vp:s.sheet && s.vp, lamp:lamps.get(s), unit:s.unit, size:[s.W,s.H],
        dpr:s.dpr, night:s.night, shadows:study.shadows, at:performance.now(),
        notes:act.map(a => ({id:a.k.id,label:a.k.el?.dataset.label,I:a.I,lift:a.lift,swell:a.swell}))});
    };
  }});
}

async function settle(p) {
  await p.waitForFunction(() => {
    const s = study.board;
    return s?.ready && s.host.isConnected && s.cv?.width && document.fonts.status === 'loaded' &&
      !s.host.getAnimations({subtree:true}).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity);
  });
  await p.evaluate(async () => {
    for (let i=0;i<5;i++) await new Promise(requestAnimationFrame);
  });
}

async function run(task) {
  const out = process.argv[2];
  assert(out,'Pass a fresh output folder');
  mkdirSync(out);
  const save = (file,bytes) => { writeFileSync(join(out,file),bytes); return hash(bytes); };
  const start = build();
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  const errors = [];
  try {
    const [line] = await once(server.stdout,'data');
    const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    async function open({theme='dark', mode='both', jam=false, tier=jam?'standard':'high', beforeLoad}) {
      const viewport = jam ? {width:412,height:749} : {width:1366,height:768};
      const p = await browser.newPage({viewport,deviceScaleFactor:jam?2:1,isMobile:jam,hasTouch:jam,permissions:[]});
      p.on('pageerror', e => errors.push(e.message));
      p.on('console', m => {if (/\[interval lit\].*off/.test(m.text())) errors.push(m.text());});
      const selector = (jam?'.iv-jam-neck':'.iv-at-neck')+' .udf-board';
      await p.addInitScript(observe,{theme,tier,mode,selector});
      if (beforeLoad) await beforeLoad(p,selector);
      await p.goto(base+'index.html'+(jam?'#/jam':'#/fretboard/shapes?box=all'));
      await settle(p);
      assert.deepEqual(await p.evaluate(() => [IntervalLit.state,document.documentElement.style.colorScheme,
        IntervalQuality.tier('visual'),devicePixelRatio]),['on',theme,tier,jam?2:1]);
      return p;
    }
    const cases = await task(open,save);
    assert.deepEqual(errors,[]);
    assert.deepEqual(build(),start);
    save('report.json',JSON.stringify({build:start,chrome:browser.version(),cases},null,2)+'\n');
  } finally {
    await browser?.close();
    server.kill();
  }
}

function checkLight({vp,lamp,unit,size:[,h],night}) {
  assert(vp && lamp);
  const [x,y,w,height] = vp;
  const expected = night ? [(w*.24-x)*unit,(h-height*.16+y)*unit,150*unit,70*unit] : [0,0,1,0];
  return expected.every((v,i)=>Math.abs(v-lamp[i])<.001);
}
async function refresh(p) {
  // Rebuild both the flat label mask and its dependent faces after font and
  // entry animation changes. Reprint the sheet without resizing the board.
  await p.evaluate(()=>{
    const s=study.board;
    s.cvSig=s.geoSig='';
    s.inkKey=s.sdPrev=null;
    s.schedule(true);
  });
  await settle(p);
}

module.exports = {run,settle,checkLight,hash,refresh};
