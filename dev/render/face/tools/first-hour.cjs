// Start serve.mjs first. PW points to Playwright, CHROME to a local Chromium if needed.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const checks = [
  ['D Dorian funk','D','dorian','funk'], ['A blues shuffle','A','blues','shuffle'],
  ['E Phrygian prog metal','E','phrygian','lowriff'], ['F Lydian symphonic prog','F','lydian','prog70s'],
  ['A harmonic minor classic metal','A','harmonicMinor','gallop']
];
(async()=>{
  const browser = await chromium.launch({ executablePath:process.env.CHROME || undefined, args:['--disable-gpu','--mute-audio','--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage({reducedMotion:'reduce',viewport:{width:3440,height:1440}});
    const errors = [], key = k=>p.locator('[data-k="'+k+'"]:visible').first().click();
    p.on('pageerror',e=>errors.push(e.message));
    const ready = ()=>p.waitForFunction(()=>window.stage?.band.ready() && stage.library && stage.glossary && stage.catalogue,null,{timeout:90000});
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41852)+'/stage.html?flat');
    await ready();
    console.log('Stage ready',await p.evaluate(()=>stage.ui.panel?.id));
    p.setDefaultTimeout(60000);
    const probe = async fault => p.evaluate(async ({queries,fault})=>{
      const {ask} = await import('/dev/render/face/over.js');
      return queries.map(q=>{const a=ask(q);return !a ? null : [a.tonic,a.scale,fault?'rock':a.style];});
    }, {queries:checks.map(x=>x[0]),fault});
    const expected = checks.map(x=>x.slice(1));
    const planted = await probe(true);
    assert.throws(()=>assert.deepEqual(planted,expected));
    assert.deepEqual(await probe(false),expected);
    const busy = ()=>p.waitForFunction(()=>stage.band.playing() && stage.band.where() && !stage.band.where().counting,null,{timeout:120000});
    assert.deepEqual(await p.evaluate(async ()=>{
      const { ask } = await import('/dev/render/face/over.js');
      return ['blues in E','A slow blues','A blues funk','A blues shuffle noise'].map(q=>ask(q)?.style ?? null);
    }), ['shuffle','slowblues','funk',null]);
    if (!process.argv.includes('--pictures')) {
      for (const [query,...want] of checks) {
        await key('find');
        await p.locator('#panel[data-id=find] input.find').fill(query);
        await p.locator('#panel .list button').filter({hasText:'Play over it'}).first().click();
        console.log('Starting', await p.evaluate(()=>[stage.song.title,stage.band.status(),stage.band.reason()]));
        await busy();
        assert.deepEqual(await p.evaluate(()=>[stage.state.tonic,stage.state.scale,stage.song.form.style]),want);
        await p.waitForTimeout(Number(process.env.PLAY_MS || 1800));
        console.log(query,await p.evaluate(()=>stage.band.where().beat));
        await p.evaluate(()=>stage.halt());
      }
      await p.evaluate(()=>stage.openSong(stage.list.find(s=>s.id==='v2:four-chords-g')));
      await key('players');
      for(const b of ['oldband','newband']) {
        await key(b);
        assert.ok(await p.locator('#panel [data-k=wav]').isVisible(),'Save as sound absent from Band');
        await p.evaluate(()=>stage.start(0));
        console.log('Starting', await p.evaluate(()=>[stage.song.title,stage.band.status(),stage.band.reason()]));
        await busy();
        assert.equal(await p.evaluate(()=>stage.band.isNew()),b==='newband');
        await p.evaluate(()=>stage.halt());
      }
      await p.keyboard.press('Escape');
    }
    for(const [title,id] of [['Four cadences','cadences'],['Borrowed chord','borrowed'],['Mode ruler','ruler']]) {
      if (!await p.locator('#panel[data-id=library]').isVisible()) await key('library');
      await p.locator('#panel button').filter({hasText:title}).first().click();
      assert.equal(await p.evaluate(()=>stage.ex?.id),id);
      console.log(title);
      if (id!=='ruler') { await key('iplay'); await p.waitForTimeout(700); await p.keyboard.press('Escape'); }
    }
    for(let i=0;i<4;i++) {
      await key('iplay');
      await p.waitForTimeout(700);
      if (await p.evaluate(()=>stage.state.scale==='dorian')) break;
      await key('iDarker');
    }
    console.log('Reached',await p.evaluate(()=>stage.state.scale));
    await key('iguess');
    const before = await p.evaluate(()=>[stage.state.tonic,stage.state.scale,stage.ex.id,stage.song.id]);
    assert.equal(before[1],'dorian');
    const action=p.locator('#idea [data-k=idea-over]');
    assert.ok(await action.isVisible(),'No Play over from Mode ruler');
    assert.match(await action.innerText(),/Play over .*Dorian/i);
    await action.click(); await busy();
    console.log('Idea track started');
    assert.deepEqual(await p.evaluate(()=>[stage.state.tonic,stage.state.scale]),before.slice(0,2));
    await key('leave');
    assert.deepEqual(await p.evaluate(()=>[stage.state.tonic,stage.state.scale,stage.ex.id,stage.song.id]),before);
    assert.ok(await p.evaluate(()=>!stage.band.playing()));
    await p.evaluate(()=>stage.showIdea('boxes',{tonic:'G',scale:'major'}));
    assert.match(await action.innerText(),/G major pentatonic/i);
    await p.evaluate(()=>stage.showIdea('boxes',{tonic:'D',scale:'dorian',set:'seven'}));
    assert.match(await action.innerText(),/D Dorian/);
    await p.evaluate(()=>stage.ex.slide(1,8));
    assert.match(await action.innerText(),/D minor/);
    assert.deepEqual(errors,[]);
    await p.evaluate(()=>{ stage.endPiece(); stage.open(null); stage.songBars(); });
    await p.waitForFunction(()=>stage.ex?.id==='bars');
    assert.match(await p.locator('#idea').innerText(),/bar 1 of [^,]+, going to G/);
    console.log('Three pictures, Dorian and back, Five boxes at five and seven');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
