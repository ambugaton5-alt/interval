'use strict';
// Start node dev/render/face/serve.mjs first. CHROME and PW as in takes-page.cjs.
const {chromium} = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const check = require('./saves/check.cjs'), {disk,select,play} = require('./saves/page.cjs');
const fixtures = require('./saves/fixtures.cjs');
const host = 'http://127.0.0.1:' + (process.env.PORT || 41760);
const url = host + '/stage.html?flat&light';
async function batch(browser,start,count,part) {
  const context = await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:0.5,reducedMotion:'reduce',serviceWorkers:'block'});
  context.setDefaultTimeout(120000);
  const errors = [];
  if (process.env.TRACE) context.on('response',r => { if (r.status() > 399) console.log(r.status(),r.url()); });
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  try {
    const old = await context.newPage();
    await old.goto(url);
    await old.waitForFunction(() => window.stage?.band.ready());
    const tracks = await old.evaluate(async ({start,count}) => {
      const over = await import('/dev/render/face/over.js');
      return Array.from({length:count}, (_,i) => {
        const n = start+i, tonic = 'C Db D Eb E F F# G Ab A Bb B'.split(' ')[n%12];
        return over.make({tonic,scale:'major',style:'pop',tempo:214+n%27});
      });
    }, {start,count});
    await old.goto(host + '/index.html');
    await old.waitForFunction(() => window.IntervalBand);
    const {tests,storage} = await old.evaluate(fixtures,{start,count,tracks,next:part === 'next'});
    await old.close();
    const witness = await context.newPage();
    await witness.goto(host + '/release.json');
    await witness.evaluate(data => { localStorage.clear(); Object.assign(localStorage,data); },storage);
    const before = await witness.evaluate(disk);
    // Compare inside the witness to avoid serialising the whole shelf over
    // Playwright twice per song. Fall back to detailed deltas on any change.
    await witness.evaluate(({stage,old}) => {
      const raw = JSON.parse(stage);
      const fields = ['mine','over','drafts','revisions'].map(k => JSON.stringify(k) + ':' + JSON.stringify(raw[k]));
      window.matches = () => {
        const keys = Object.keys(localStorage).filter(k => /^(interval|iv)\./.test(k));
        return keys.length === Object.keys(old).length && keys.every(k => localStorage[k] === old[k])
          && localStorage['interval-stage'] === stage && fields.every(s => localStorage['interval-stage'].includes(s));
      };
    },before);
    const unchanged = async () => {
      if (!await witness.evaluate(() => window.matches())) check.intact(before,await witness.evaluate(disk));
    };
    const p = await context.newPage();
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.band.ready());
    check.intact(before,await witness.evaluate(disk));
    let chords = 0, notes = 0;
    const cases = tests.filter(x => part === 'tracks' ? x.k === 5 : part === 'next' ? x.k === 2 : x.k !== 5);
    for (const test of cases) {
      try {
        if (process.env.TRACE) console.log(Date.now(),test.form.title,test.id);
        const seen = await p.evaluate(select,test);
        check.opened(test,seen);
        await unchanged();
        check.played(test,await p.evaluate(play));
        await unchanged();
        assert.deepEqual(errors,[]);
        chords += seen.events.length;
        notes += seen.notes.length;
      } catch (e) { console.error('At',test.id,test.form.title,errors); throw e; }
    }
    await p.close();
    check.intact(before,await witness.evaluate(disk));
    console.log('Batch',start,count,cases.length,'opened and played',chords,'chords',notes,'notes');
    return {songs:cases.length,chords,notes};
  } finally { await context.close(); }
}
async function sweep(browser,part,first,total,jobs) {
  const size = part === 'next' ? 36 : part === 'tracks' ? 24 : 12, results = [];
  let cursor = 0;
  const failures = [];
  async function worker() {
    while (cursor < total) {
      const start = cursor;
      cursor += size;
      try {
        results.push(await batch(browser,start+first,Math.min(size,total-start),part));
      } catch (error) {
        failures.push(error);
        console.error('Failed batch',start+first,part,error);
      }
    }
  }
  await Promise.all(Array.from({length:jobs},worker));
  if (failures.length) throw new AggregateError(failures,part);
  const sum = key => results.reduce((a,b) => a + b[key],0);
  assert.equal(sum('songs'),(part === 'songs' ? 5 : 1)*total);
  console.log('Total',sum('songs'),'opened and played',sum('chords'),'chords',sum('notes'),'notes');
}

(async () => {
  check.faults();
  const {PART:part='all',SHOTS,PROPOSAL} = process.env;
  const number = (name,otherwise,min) => {
    const n = Number(process.env[name] ?? otherwise);
    assert(Number.isSafeInteger(n) && n >= min, name);
    return n;
  };
  const first = number('FIRST',0,0), total = number('CASES',500,1), jobs = number('JOBS',2,1);
  const suite = ['songs','tracks','next','copies','damage','windows','track-windows','risks'];
  assert([...suite,'pictures','all'].includes(part),'unknown PART');
  if (part === 'pictures') assert(SHOTS,'supply SHOTS for the output folder');
  const browser = await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
  try {
    if (PROPOSAL === '1') await require('./saves/proposal.cjs')(browser);
    // Run both safety gates even if one fails. Keep a nonzero process
    // result and the full error for every failed part.
    const failed = [];
    for (const test of part === 'all' ? suite : [part]) {
      try {
        if (test === 'songs' || test === 'tracks' || test === 'next') await sweep(browser,test,first,total,jobs);
        else if (test === 'copies') await require('./saves/copies.cjs')(browser,url,first,total);
        else if (test === 'pictures') await require('./saves/pictures.cjs')(browser,url,SHOTS);
        else if (test === 'damage') await require('./saves/damage.cjs').damage(browser,url);
        else if (test === 'windows') await require('./saves/windows.cjs')(browser,url);
        else if (test === 'track-windows') await require('./saves/track-windows.cjs')(browser,url);
        else await require('./saves/risks.cjs')(browser,url);
      } catch (error) {
        if (part !== 'all') throw error;
        console.error(test,error);
        failed.push(test);
      }
    }
    if (failed.length) throw Error('Failed: ' + failed.join(', '));
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode = 1;});
