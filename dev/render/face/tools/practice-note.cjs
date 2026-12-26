'use strict';
// Start serve.mjs first. Use the public chart and a disposable browser profile.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const address = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&song=v2:four-chords-g';

async function check(p) {
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const key = k => p.keyboard.press(k);
  const box = p.locator('dialog#say-it'), input = box.locator('input');
  const close = () => box.waitFor({state:'hidden'});
  const speed = () => p.locator('[data-k="isp-"] + .num').innerText();
  const paused = () => p.evaluate(() => !stage.ex.busy && !stage.rhythm.on && !stage.band.turning());

  // Sample the sounding plan at N, before the page consumes the key. A
  // restarted round could sound fine yet lose the place where the player was.
  await p.addInitScript(() => {
    window.addEventListener('keydown', e => {
      if (!window.arm || e.key !== 'n') return;
      window.arm = false;
      const {rhythm, band} = stage, {turn, at} = rhythm, {plan, beat} = at;
      const {ctx, outputGate} = band.raw().transport;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 8192;
      const samples = new Float32Array(analyser.fftSize);
      outputGate.connect(analyser);
      const live = window.live = {counting:!!plan.counting, tempo:Math.round(60/plan.secPerBeat),
        bar:1+Math.floor(((plan.L?.from || 0)+beat)/plan.beatsPerBar), peak:0, stopped:false};
      const off = band.on(() => { if (!band.turning()) live.stopped = true; });
      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        for (const x of samples) live.peak = Math.max(live.peak,Math.abs(x));
      }, 40);
      window.finish = () => {
        clearInterval(timer); off(); outputGate.disconnect(analyser);
        return {...live, continuous:rhythm.turn === turn && stage.ex.busy && rhythm.at?.heard > at.heard};
      };
    }, true);
  });
  await p.goto(address);
  await p.waitForFunction(() => window.stage?.library && stage.catalogue && stage.glossary && stage.band.ready());
  const home = await p.evaluate(() => [stage.song.id,stage.song.title,stage.state.tempo]);
  assert.equal(home[0],'v2:four-chords-g');

  async function mark(text, id) {
    await p.evaluate(() => stage.ex.play());
    // Target the second of the two selected bars, away from the rest at the end.
    await p.waitForFunction(id => {
      const q = stage.rhythm.at;
      return stage.rhythm.on === id && q && !q.plan.counting &&
        (id !== 'bars' || (q.beat >= 4 && q.beat < 5));
    }, id).catch(async error => {
      console.error('Waiting for practice', await p.evaluate(() => {
        const {on,at} = stage.rhythm;
        return {on, status:stage.band.status(), busy:stage.ex?.busy, beat:at?.beat,
          counting:at?.plan.counting, audio:stage.band.raw()?.transport.ctx?.state};
      }), errors);
      throw error;
    });
    await p.evaluate(() => { window.arm = true; });
    await key('n'); await input.waitFor();
    await p.keyboard.type(text);
    await p.waitForFunction(() => live.peak > .001);
    await key('Enter'); await close();
    const live = await p.evaluate(() => window.finish());
    assert.ok(live.continuous && !live.stopped && !live.counting, JSON.stringify(live));
    const notes = await p.evaluate(() => Object.entries(localStorage)
      .filter(([k]) => k.startsWith('interval-note:')).map(([,v]) => JSON.parse(v)));
    const note = notes.find(n => n.text === text);
    assert.ok(note && note.playing && !note.counting);
    assert.deepEqual([note.bar,note.tempo],[live.bar,live.tempo]);
    console.log(id,'bar',live.bar,'bpm',live.tempo,'peak',live.peak.toFixed(3));
    // Escape once stops the round. Escape again closes its page.
    await key('Escape'); await key('Escape');
    assert.ok(await p.evaluate(() => !stage.ex && !stage.rhythm.on));
    return note;
  }
  async function recall(note) {
    await key('n'); await input.waitFor();
    await box.locator('[data-k=notes]').click();
    await box.getByText(note.text).click(); await close();
    assert.ok(await paused(), 'practice restarted on return');
    // Notes must still open without an active plan.
    await key('n'); await input.waitFor(); await key('Escape'); await close();
    assert.ok(await paused());
  }

  await p.evaluate(() => stage.songBars({at:1,size:2,step:'play',bpm:64}));
  const bars = await mark('The second bar needs work.', 'bars');
  assert.deepEqual([bars.bars.at,bars.bars.size,bars.bars.step,bars.bar,bars.tempo],[1,2,'play',3,64]);
  await recall(bars);
  assert.deepEqual(await p.evaluate(() => {
    const {id,first,size,step,ease} = stage.ex;
    return [id,first,size,step,ease.bpm];
  }), ['bars',1,2,'play',64]);
  await key('Escape');
  if (await p.evaluate(() => !!stage.visit)) await key('Escape');
  assert.deepEqual(await p.evaluate(() => [stage.song.id,stage.song.title,stage.state.tempo]),home);

  await p.evaluate(() => stage.showIdea('r:old-faithful',{seen:true,step:'memory'}));
  assert.equal(await speed(),'84');
  await p.click('[data-k="isp-"]');
  assert.equal(await speed(),'80');
  const rhythm = await mark('Keep that silent downstroke.', 'r:old-faithful');
  assert.deepEqual([rhythm.title,rhythm.tempo,rhythm.bar,rhythm.idea.step],['Old faithful',80,1,'memory']);
  assert.notEqual(rhythm.title,home[1]);
  assert.notEqual(rhythm.tempo,home[2]);
  await recall(rhythm);
  assert.deepEqual(await p.evaluate(() => [stage.ex.id,stage.ex.selection.step]),['r:old-faithful','memory']);
  assert.equal(await p.getAttribute('[data-k=stmemory]','aria-pressed'),'true');
  assert.equal(await speed(),'80');
  assert.deepEqual(errors,[]);
  console.log('Both practice pages returned paused at the selected speed and step');
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,
    args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
  try {
    await check(await browser.newPage({viewport:{width:1720,height:960}}));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
