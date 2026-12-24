// Exercise native Jam against a generated checkout. No profile, microphone or external requests.
// node dev/design/arrange/native-check.cjs [--capture] [--root path-to-staged-checkout]
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const {chromium} = require(require.resolve('playwright', {paths:[
  __dirname, path.join(require('os').homedir(), '.cache','codex-runtimes','codex-primary-runtime','dependencies','node')
]}));

(async()=>{
  const which = process.argv.indexOf('--root');
  const cwd = which < 0 ? path.resolve(__dirname,'../../..') : path.resolve(process.argv[which+1]);
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd,windowsHide:true});
  let browser;
  try {
    const base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p = await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',permissions:[]});
    p.setDefaultTimeout(16000);
    p.setDefaultNavigationTimeout(45000);
    const errors = [];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
    await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    const key = k=>p.locator('[data-k="'+k+'"]:visible').first();
    const click = k=>key(k).click();
    const shot = async name=>{
      if (!process.argv.includes('--capture')) return;
      await p.mouse.move(1,1);
      await p.waitForTimeout(450);
      await p.screenshot({path:path.resolve(__dirname,'Native'+name+'.png')});
    };
    const song = ()=>p.evaluate(()=>IntervalBand.songs[IntervalBand.songId]);
    const chord = i=>key('jam-bar-'+i).locator('.iv-jam-sym').innerText();
    const beat = ()=>p.evaluate(()=>{const b=IntervalBand.prefs;return b.beats[b.beatId]?.lanes.K.s || null});
    const fit = async selector=>{
      const boxes = await p.locator(selector).evaluateAll(elements=>elements.map(el=>{
        const r=el.getBoundingClientRect(), dock=document.querySelector('.iv-dock.is-jam').getBoundingClientRect();
        return r.width>0 && r.top>=0 && r.bottom<=dock.top+1 && r.left>=0 && r.right<=innerWidth+1;
      }));
      assert.ok(boxes.length && boxes.every(Boolean),'fit '+selector+' '+JSON.stringify(boxes));
    };
    const ctx = async tonic=>{
      await click('ctx-chip'); await click('ctx-t-'+tonic);
      if (await key('ctx-close').isVisible()) await click('ctx-close');
    };
    await p.goto(base+'#/jam/write',{waitUntil:'domcontentloaded'});
    await key('ivs-root').waitFor();
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await p.locator('.ivj-writing-strip .iv-jam-rail .fw-chart-svg').count(),4);
    assert.equal(await p.locator('.iv-jam-neck:visible').count(),0);
    if(process.argv.includes('--live')) {
      await require('./live-check.cjs')({p, key, click, song, chord, shot, fit, errors});
      return;
    }
    await click('jam-write-neck');
    await p.locator('.iv-jam-neck:visible').first().waitFor();
    await click('jam-write-neck');
    await click('jam-bar-1');
    await click('ivs-root'); await click('ivs-root:5');
    assert.equal(await chord(1),'F');
    await click('ivs-qual-min'); assert.equal(await chord(1),'Fm');
    const allKeys = new Set();
    for (let pc=0;pc<12;pc++) {
      await ctx(pc);
      const data = await p.evaluate(()=>{
        const b=IntervalBand, t=b.mods.theory, s=b.songs[b.songId], c=s.sections[0].chords[1][0];
        const legacy=s.key.tonic.replace('♭','b').replace('♯','#');
        return {name:t.chordName(c,s.key), tonic:t.tonicPc(s.key), old:t.tonicPc({tonic:legacy}),
          charts:document.querySelectorAll('.iv-jam-rail svg.fw-chart-svg').length};
      });
      assert.equal(data.tonic,pc);
      assert.equal(data.old,pc);
      assert.equal(data.charts,4);
      assert.equal(await chord(1),data.name);
      allKeys.add(data.name);
    }
    assert.equal(allKeys.size,12);
    await ctx(0);
    const mode = async scale=>{
      await click('ctx-chip'); await click('ctx-s-'+scale);
      if (await key('ctx-close').isVisible()) await click('ctx-close');
      await p.waitForTimeout(150);
    };
    await mode('minor');
    for (let pc=0;pc<12;pc++) {
      await ctx(pc);
      const s=await song();
      assert.equal(s.key.mode,'minor');
      assert.equal(await chord(1),[...allKeys][pc]);
    }
    await ctx(0);
    await mode('major');
    console.log('PASS Twelve major and minor tonics, old ASCII keys and four guitar charts');
    await click('ivs-bass'); await click('ivs-bass:0'); assert.equal(await chord(1),'Fm/C');
    await ctx(7); assert.equal(await chord(1),'Cm/G');
    await ctx(0); assert.equal(await chord(1),'Fm/C');
    if (await key('receipt-close').isVisible()) await click('receipt-close');
    await click('jam-undo'); assert.equal(await chord(1),'Fm');
    await click('ivs-split'); assert.equal(await p.locator('.iv-jam-bar').count(),5);
    await click('ivs-split'); await click('ivs-split'); await click('ivs-page-next');
    await p.waitForTimeout(650);
    const paging = await p.locator('.iv-jam-rail').evaluate(rail=>{
      const boxes = Array.from(rail.children,li=>li.getBoundingClientRect());
      return [boxes.length, new Set(boxes.map(b=>Math.round(b.y))).size,
        boxes.filter(b=>b.left>=rail.getBoundingClientRect().left-1 && b.right<=rail.getBoundingClientRect().right+2).length];
    });
    assert.deepEqual(paging,[7,1,4]);
    await click('jam-undo'); await click('jam-undo');
    await click('jam-undo'); assert.equal(await p.locator('.iv-jam-bar').count(),4);
    await click('ivs-add-here');
    await click('jam-bar-0'); await click('ivs-pal-3');
    await click('jam-bar-1'); await click('ivs-pal-4');
    await click('jam-bar-3'); await click('ivs-pal-0');
    assert.equal((await song()).sections.length,2);
    await click('ivs-sec-0'); await click('jam-bar-1'); assert.equal(await chord(1),'Fm');
    console.log('PASS Neck, F to Fm, slash bass, transpose, split, undo, independent sections');
    await click('jam-fill-3');
    await click('jam-fill-pickup');
    const fill = async()=> (await song()).sections[0].barFills?.[3];
    assert.equal((await fill()).span,1);
    await click('jam-fill-toms');
    assert.equal((await fill()).span,2);
    await click('ivf-K-9');
    assert.equal((await fill()).lanes.K,'.x......');
    await click('jam-undo');
    assert.equal((await fill()).lanes.K,undefined);
    await click('jam-fill-remove');
    assert.equal(await fill(),undefined);
    await click('jam-undo');
    await fit('.ivj-fill-hit');
    await shot('Fill');
    const events = await p.evaluate(()=>{
      const b = IntervalBand, A = b.mods.arranger, song = structuredClone(b.songs[b.songId]);
      const checks = [];
      for (const classic of [true,false]) {
        const arrange = s=>A.arrange(s,{_v2Inner:classic, countIn:0, seed:17});
        const tail = r=>r.events.filter(e=>e.inst==='drums' && e.t>r.countIn+3.48*r.barSec && e.t<r.countIn+3.98*r.barSec).map(e=>e.p);
        const muted = structuredClone(song); muted.sections[0].mute.drums = true;
        checks.push([tail(arrange(song)),tail(arrange(muted))]);
      }
      const fill = song.sections[0].barFills[3];
      const orig = JSON.stringify(fill);
      for (const meter of ['4/4','6/8','3/4','5/4','7/8']) {
        const g = b.gridFor(song.style,meter);
        const fit = A.barFill(fill,g.sub,g.beats);
        if (Object.values(fit.lanes).some(l=>l.length!==fit.span*g.sub)) throw Error('meter '+meter);
      }
      if (JSON.stringify(fill)!==orig || A.barFill({sub:4,span:2,lanes:{K:'bad'}})!==null) throw Error('fill validation');
      return checks;
    });
    for (const [hits,muted] of events) {
      assert.equal(hits.join(''),'SSTTMMFF');
      assert.deepEqual(muted,[]);
    }
    console.log('PASS Preset and written fills, both arranger paths, mute, meter conversion and undo');
    await click('jam-tray:chords'); await click('jam-bar-1');
    await fit('.iv-jam-rail .fw-chart-svg'); await fit('.ivs-chords > button');
    await shot('Write');
    await click('jam-tray:band');
    await fit('.ivst-inst:not(.ivst-room) .ivst-vol'); await shot('Band');
    await click('jam-tray:drums'); await click('jam-pattern:beat');
    const pad = n=>p.locator('.ivdr-cell[data-l=K][data-c="'+n+'"]');
    await pad(1).waitFor();
    await p.waitForTimeout(500);
    assert.equal(await p.locator('.ivdr-ct').allTextContents().then(x=>x.join('')),'1e&a2e&a3e&a4e&a');
    await fit('.ivdr-cell');
    await pad(1).click({modifiers:['Shift']});
    assert.equal((await beat())[1],'X');
    const before=await beat();
    const center=async el=>{const r=await el.boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
    await p.mouse.move(...await center(pad(2)));await p.mouse.down();
    await p.mouse.move(...await center(pad(5)),{steps:1});await p.mouse.up();
    assert.equal((await beat()).slice(2,6),'xxxx');
    await click('jam-undo'); assert.equal(await beat(),before);
    await shot('Beat');
    await click('ivr-lib-open');
    await p.locator('.ivdr-libl .ivdr-li').first().waitFor();
    await shot('Grooves');
    await click('ivdr-libdone');
    console.log('PASS Beat grid, accent, fast sweep, single undo, groove library and instrument mixer');
    await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(540);
    await fit('.ivdr-cell');await fit('.ivdr-write');
    await click('jam-fill-3'); await fit('.ivj-fill-hit');
    await click('jam-tray:chords');await fit('.ivs-chords > button');await fit('.iv-jam-rail .fw-chart-svg');
    await p.reload({waitUntil:'domcontentloaded'});await key('jam-play').waitFor();
    assert.equal((await fill()).lanes.T,'..xx....');
    assert.equal(await beat(),before);
    await click('jam-mode:write');
    await key('jam-bar-1').waitFor();
    await click('jam-bar-0'); await click('jam-tray:drums');
    if (await key('jam-pattern:beat').isVisible()) await click('jam-pattern:beat');
    await click('jam-play');
    await p.waitForFunction(()=>{
      const pos=IntervalBand.position(), dock=document.querySelector('.ivj-count-cell.is-now');
      const pulse=document.querySelector('.iv-jam-bar.is-now .ivj-pulses .is-on');
      return pos && !pos.counting && pos.beat===1 && Number(dock?.textContent)===2 && pulse?.dataset.beat==='1';
    },null,{timeout:25000});
    await shot('Playing');
    await click('jam-play');
    await p.setViewportSize({width:390,height:844});
    await p.waitForTimeout(650);
    await click('jam-tray:drums');
    await click('jam-pattern:fill');
    await key('jam-fill-build').click();
    await p.locator('.ivj-fill-grid button').first().click();
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await shot('Phone');
    await p.setViewportSize({width:320,height:700});
    await p.waitForTimeout(350);
    assert.ok(await p.locator('.ivj-fill-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.setViewportSize({width:1440,height:900});
    await p.emulateMedia({colorScheme:'dark'});
    await p.reload({waitUntil:'domcontentloaded'});
    await key('jam-play').waitFor();
    await click('jam-mode:write');
    await click('jam-fill-3');
    await key('jam-fill-toms').click();
    assert.equal(await p.locator('.iv').first().getAttribute('data-theme'),'dark');
    await shot('Night');
    console.log('PASS Laptop fit, reload, clock and chart agreement during playback and phone editing');
    assert.deepEqual(errors,[]);
  } finally { await browser?.close(); server.kill(); }
})().catch(e=>{console.error(e);process.exitCode=1});
