// MX9: keep a real band node and Partner bus. Delay just one pending start
// at each handoff, with no device input, real profile, or audible output.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs');

test('The old Call and answer link opens Jam. Partner keeps one band route across Stop, failure, restart and navigation', {timeout:120000}, async t => {
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  t.after(()=>server.kill());
  const [message] = await once(server.stdout,'data');
  const base = message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
  t.after(()=>browser.close());
  const page = await browser.newPage({serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror', error=>errors.push(error.message));
  // Expose the private controller to this disposable page only.
  const source = fs.readFileSync('partner.js','utf8');
  const point = 'H = helpers;';
  assert.equal(source.split(point).length,2);
  await page.route('**/partner.js*', route=>route.fulfill({contentType:'text/javascript',
    body:source.replace(point, point + ' window.mx = {Voices, H, S, start};')}));
  await page.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.audio','standard');
    const edges = new WeakMap();
    const {connect,disconnect} = AudioNode.prototype;
    AudioNode.prototype.connect = function(target, output=0, ...args) {
      const result = connect.call(this,target,output,...args);
      if (output === 0) {
        if (!edges.has(this)) edges.set(this,new Set());
        edges.get(this).add(target);
      }
      return result;
    };
    AudioNode.prototype.disconnect = function(...args) {
      const result = disconnect.apply(this,args);
      if (!args.length || args[0] === 0) edges.delete(this);
      else if (typeof args[0] !== 'number') edges.get(this)?.delete(args[0]);
      return result;
    };
    window.routes = () => {
      const tr = IntervalBand.transport;
      const engine = edges.get(tr.node);
      if (!engine?.has(tr.outputGate) || engine.has(tr.ctx.destination))
        throw Error("Band must always pass through the monitor gate");
      const to = edges.get(tr.outputGate);
      const direct = to?.has(tr.ctx.destination) || false;
      const through = [...(to || [])].filter(d=>d instanceof GainNode &&
        [...(edges.get(d) || [])].some(eq=>edges.get(eq)?.has(mx.Voices.graph.bus))).length;
      return {direct, through};
    };
  });
  await page.goto(base+'#/practice/call-answer',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.iv-dock.is-jam [data-k="jam-play"]');
  await page.waitForURL('**/#/jam');
  assert.equal(await page.locator('[data-k="pa-go"]').count(),0);
  assert.equal(await page.evaluate(()=>!!window.IVPX || !!window.mx),false);

  // Partner's transport remains independently testable. Only this disposable
  // host loads the old player. Leaving its host runs the actual pxStop hook.
  await page.evaluate(()=>{location.hash='#/practice/compare';});
  await page.waitForSelector('.iv-cmp [data-k="cmp-both"]');
  await page.addScriptTag({url:base+'play.js'});
  const mountPartner = async () => {
    await page.evaluate(()=>{
      const h=window.IVHost;
      const player=window.IVPX({...h,api:interval.api,l:h.el,be:h.setChildren,W:h.button,
        Ne:h.segmented,Be:h.icon,tt:h.neck,fe:h.scale,Ut:h.tuningOf,et:h.describeContext,F:h.spell});
      const host=document.createElement('div');
      document.getElementById('iv-main').prepend(host);
      addEventListener('hashchange',()=>{player.pxStop();host.remove();},{once:true});
      player.pxRoute(host,'play.answer',{});
    });
    await page.waitForSelector('[data-k="pa-go"]');
    await page.waitForFunction(()=>window.mx?.S.ui?.status);
  };
  await mountPartner();
  const result = await page.evaluate(async()=>{
    const {H,Voices,start,S} = mx;
    const B = IntervalBand;
    B.unlock();
    await B.transport.ensure();
    const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
    const stop = async()=>{ H.stopAll(); await wait(180); };
    const delayNext = (obj,key) => {
      let entered,release;
      const ready = new Promise(r=>{entered=r;});
      const hold = new Promise(r=>{release=r;});
      const original = obj[key];
      obj[key] = async function(...args) {
        obj[key] = original;
        const value = await original.apply(this,args);
        entered();
        await hold;
        return value;
      };
      return {release, ready};
    };
    const out = {initial:routes()};
    const voice = delayNext(Voices,'voice');
    const pending = start();
    await voice.ready;
    await stop();
    voice.release();
    await pending;
    out.cancelled = routes();

    const play = B.playLoop;
    B.playLoop = async()=>{throw Error('test: band failed to load');};
    await start();
    B.playLoop = play;
    await wait(180);
    out.failed = routes();
    out.errorShown = S.ui.status.textContent.includes('couldn’t start');

    const first = delayNext(B,'playLoop');
    const previous = start();
    await first.ready;
    out.during = routes();
    H.stopAll();
    await start();
    await wait(200);
    out.restarted = routes();
    out.before = B.playing;
    first.release();
    await previous;
    await wait(200);
    out.after = B.playing;
    out.current = routes();
    await stop();
    out.stopped = routes();
    return out;
  });
  t.diagnostic(JSON.stringify(result));
  const direct = {direct:true,through:0}, routed = {direct:false,through:1};
  for (const key of ['initial','cancelled','failed','stopped']) assert.deepEqual(result[key],direct,key);
  assert.ok(result.errorShown);
  assert.deepEqual(result.during,routed);
  assert.deepEqual(result.restarted,routed);
  assert.ok(result.before);
  assert.ok(result.after,'old start stopped the replacement');
  assert.deepEqual(result.current,routed);

  // Navigate within the same document. Reloading would hide a stranded bus.
  const visit = async (route, selector) => {
    await page.evaluate(r=>{ location.hash = '#/'+r; },route);
    await page.waitForSelector(selector);
  };
  const play = async (key, expected) => {
    await page.click('[data-k="'+key+'"]:visible');
    await page.waitForFunction(()=>IntervalBand.playing);
    assert.deepEqual(await page.evaluate(()=>routes()),expected,key);
  };
  await visit('jam','.iv-dock.is-jam [data-k="jam-play"]');
  await play('jam-play',direct);
  await visit('library/B03','.iv-place:not([hidden]) [data-k="listen-am"]');
  assert.equal(await page.locator('details.iv-check').count(),0);
  assert.deepEqual(await page.evaluate(()=>routes()),direct);
  await visit('practice/compare','.iv-cmp [data-k="cmp-both"]');
  await mountPartner();
  await play('pa-go',routed);
  await visit('jam','.iv-dock.is-jam [data-k="jam-play"]');
  await page.waitForFunction(()=>!IntervalBand.playing && routes().direct);
  await play('jam-play',direct);
  await page.evaluate(()=>IntervalBand.stop());
  assert.deepEqual(errors,[]);
});
