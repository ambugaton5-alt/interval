'use strict';
const assert = require('node:assert/strict');
const {join} = require('node:path');
const {good} = require('./damage.cjs');
const {select,disk} = require('./page.cjs');
const {intact,opened} = require('./check.cjs');

module.exports = async (browser,url,folder) => {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const errors = [];
  context.on('page',p => p.on('pageerror',e => errors.push(e.message)));
  try {
    const witness = await context.newPage();
    await witness.goto(new URL('/release.json',url).href);
    const original = structuredClone(good);
    original.title = 'Split bar';
    original.sections[0].chords[0].unshift({root:2,q:'min',bass:5});
    const take = structuredClone(original);
    take.sections[0].chords[1][0].q = 'maj7';
    await witness.evaluate(([form,alt]) => {
      localStorage['interval-stage'] = JSON.stringify({mine:[
        {id:'a',form,at:1},{id:'me:a~2',form:alt,at:2,takeOf:'me:a',take:2}
      ]});
    },[original,take]);
    const before = await witness.evaluate(disk);
    const p = await context.newPage();
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.band.ready());
    const test = {id:'me:a',inst:'guitar',form:original,draft:false};
    opened(test,await p.evaluate(select,test));
    for (const [width,height] of [[3440,1440],[1720,900]]) for (const night of [false,true]) {
      await p.setViewportSize({width,height});
      await p.evaluate(night => {
        stage.open(null);
        stage.change({night});
        if (night) stage.open({id:'songs'});
      },night);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(600);
      const name = width + '-' + (night ? 'night' : 'day') + '.jpg';
      await p.screenshot({path:join(folder,name),quality:87});
      assert.deepEqual(await p.evaluate(() => [stage.state.night,document.documentElement.scrollWidth]),[night,width]);
      if (night) {
        const copies = heading => p.getByRole('heading',{name:heading, exact:true})
          .locator('..').locator('ul.list button').filter({hasText:'Split bar'});
        assert.equal(await copies('Yours').count(),2);
        assert.equal(await copies('Recent').count(),1);
        assert.match(await copies('Yours').last().textContent(),/Take 2/);
      }
      intact(before,await witness.evaluate(disk));
      console.log(name,'saved bytes unchanged');
    }
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
};
