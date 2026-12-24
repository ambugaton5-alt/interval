'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const {chromium} = require('playwright');
const {stepDiff, FIFTHS} = require('../src/fretboard/circle.js');

test('Each fifth moves a single voice one semitone in the matching direction', () => {
  const changes = ['F F♯','C C♯','G G♯','D D♯','A A♯','E E♯','B C','G♭ G','D♭ D','A♭ A','E♭ E','B♭ B'];
  for (const [key, pair] of changes.entries()) {
    const up = stepDiff(key, 1);
    const down = stepDiff(up.toIdx, -1);
    assert.deepEqual([up.departingName, up.enteringName], pair.split(' '));
    assert.deepEqual([down.enteringName, down.departingName], pair.split(' '));
    assert.equal(down.toIdx, key);
    assert.equal(up.midis[1] - up.midis[0], 1);
    assert.deepEqual(up.midis.map(m => m % 12), [up.departingPc, up.enteringPc]);
    assert.deepEqual(down.midis, [...up.midis].reverse());
  }
  assert.deepEqual(stepDiff(6, 1).midis, [71, 72]);
});

test('Circle steps keep focus, wheel taps and drags play chords, and sketches explain when to save', async t => {
  const root = path.resolve(__dirname, '../..');
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], {cwd:root, windowsHide:true});
  t.after(() => server.kill());
  const base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const b = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(() => b.close());
  const p = await b.newPage({viewport:{width:412,height:749},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  await p.addInitScript(() => localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/fretboard/keys');
  const circle = p.locator('.iv-cf:visible').first();
  const step = d => circle.locator('[data-cf-step="'+d+'"]');
  const wheel = circle.locator('svg.iv-cf-wheel');
  await wheel.waitFor();
  await p.evaluate(() => {
    // Inspect each score submitted by the running tool before playback timing.
    window.scores = [];
    interval.api.audio.playScore = score => scores.push(score.flatMap(n => n.midis || [n.midi]));
  });
  const last = () => p.evaluate(() => scores.at(-1));
  await step(1).focus();
  let key = 0;
  for (const dir of [1,-1]) {
    for (let i=0; i<12; i++) {
      const diff = stepDiff(key,dir);
      key = diff.toIdx;
      assert.ok((await step(dir).textContent()).includes(FIFTHS[key].maj));
      await p.keyboard.press(i || dir === 1 ? 'Enter' : 'ArrowLeft');
      assert.deepEqual(await last(), diff.midis);
      assert.equal(await step(dir).evaluate(el => el === document.activeElement), true);
      const text = await circle.locator('.iv-cf-diff').textContent();
      const [,string,a,z] = text.match(/String (\d+) · Frets (\d+) → (\d+)/);
      const open = [0,64,59,55,50,45,40][+string];
      assert.deepEqual([open + +a,open + +z],diff.midis);
    }
  }
  const bounds = await wheel.boundingBox();
  const at = i => [bounds.x+bounds.width*(.5+.355*Math.sin(i*Math.PI/6)),
    bounds.y+bounds.height*(.5-.355*Math.cos(i*Math.PI/6))];
  await p.touchscreen.tap(...at(1));
  assert.deepEqual(await last(),[67,71,62]);
  await p.mouse.move(...at(1));
  await p.mouse.down();
  await p.mouse.move(...at(0),{steps:10});
  await p.mouse.up();
  assert.deepEqual(await last(),[60,64,67]);
  assert.equal((await wheel.boundingBox()).x, bounds.x, 'neck pan should not move the wheel');
  await p.mouse.click(...at(1));
  assert.deepEqual(await last(),[67,71,62]);
  await step(-1).tap();
  await circle.locator('[data-cf-lock="1"]').tap();
  for (const i of [0,11,1,0]) await p.touchscreen.tap(...at(i));
  assert.equal(await circle.locator('[data-cf-sk-idx]').count(),4);
  assert.match(await circle.locator('.iv-cf-sketch').textContent(), /Reload clears.*Keep as new/);
  await p.reload();
  await wheel.waitFor();
  assert.equal(await circle.locator('[data-cf-sk-idx]').count(),0);
  // Reload removed the score stub. A real short preview raises the transport.
  const fits = () => wheel.evaluate(el => {
    const r = el.getBoundingClientRect();
    return [r.top+2,r.bottom-2].every(y => el.contains(document.elementFromPoint(r.x+r.width/2,y)));
  });
  const dock = p.locator('.iv-dock:visible');
  for (const [width,height] of [[412,749],[808,325],[360,640],[320,600],[1366,768]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.ok(await fits(),'Wheel obscured at '+width+' × '+height);
    await step(1).tap();
    await dock.waitFor();
    assert.ok(await fits(),'Preview covers wheel at '+width+' × '+height);
    await dock.waitFor({state:'hidden'});
  }
  assert.deepEqual(errors,[]);
});
