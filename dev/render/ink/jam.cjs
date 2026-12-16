// Jam Write through its real edit controls. Only the visual replay uses a held clock.
const assert = require('node:assert/strict');
const {join} = require('node:path');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const {profile, chart, route, phoneSize} = require('../truth/set-1121/jam/preview.cjs');
const {observe} = require('../truth/set-1121/jam/check.cjs');
const {hash} = require('../truth/set-1121/jam/build.cjs');

const phases = {rest:-1, attack:24, strike:180, hold:640, release:6500};

async function audition(p, lit, key, pc) {
  await p.evaluate(() => { study.calls = []; study.strikes = []; study.frames = []; });
  await p.click('[data-k="' + key + '"]');
  await p.waitForFunction(lit => study.calls.length && (!lit || study.strikes.length), lit);
  const input = await p.evaluate(() => {
    const s = study.board;
    return {calls:study.calls, strikes:study.strikes.map(group => group.map(({id, midi, at}) =>
      ({id, midi, offset:at-group[0].at, amp:s.amp.get(id), tau:s.tau.get(id)})))};
  });
  assert.equal(input.calls.length, 1);
  const midi = input.calls[0];
  assert.deepEqual([...new Set(midi.map(m => m % 12))].sort((a,b) => a-b), [0,5,pc]);
  assert.equal(input.strikes.length, lit ? 1 : 0);
  const strike = input.strikes[0];
  if (lit) {
    for (const hit of strike) assert(midi.includes(hit.midi) && hit.amp > 0 && hit.tau > 0);
    const hit = strike.find(e => e.midi % 12 === pc);
    assert(hit, 'Missing third in actual strike');
    await p.waitForFunction(id => study.frames.some(f => f.painted?.includes(id)), hit.id);
  }
  return {midi, strike};
}

async function camera(p, id) {
  // Let the live fit and morph finish before pinning both renderers to the same view.
  await p.waitForFunction(() => {
    const b = document.querySelector('.iv-jam').__jam.board;
    const key = [b.fw, b.scroller.scrollLeft].join(',');
    if (key !== study.pose) { study.pose = key; study.since = performance.now(); }
    return performance.now() - study.since > 450;
  });
  await p.evaluate(() => {
    const b = document.querySelector('.iv-jam').__jam.board;
    // Clicking the edit controls can scroll the outer page by 5px.
    document.querySelector('.iv-main').scrollTo({top:0,behavior:'instant'});
    b.zoomBy(b.fitFw({from:2,to:6}) / b.fw);
    b.scroller.scrollTo({left:0, behavior:'instant'});
    study.pose = null;
  });
  await p.waitForFunction(() => !document.querySelector('.iv-jam-neck').getAnimations({subtree:true})
    .some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity));
  return p.evaluate(async id => {
    await document.fonts.ready;
    for (let i=0; i<4; i++) await new Promise(requestAnimationFrame);
    const host = document.querySelector('.iv-jam-neck .udf-board');
    const b = host.getBoundingClientRect(), scroller = host.querySelector('.udf-scroller').getBoundingClientRect();
    const el = host.querySelector('.udf-n[data-id="' + id + '"]');
    const r = el.querySelector('.udf-n-shape').getBoundingClientRect();
    const x = Math.floor(b.x), y = Math.floor(b.y);
    // The E below A stays on the sheet when the third moves left.
    const quiet = Array.from(host.querySelectorAll('.udf-n[data-label="E"]'), e => {
      const q = e.querySelector('.udf-n-shape').getBoundingClientRect();
      return {id:e.dataset.id, x:q.x+q.width/2-x, y:q.y+q.height/2-y};
    }).find(q => q.x+x >= scroller.left && q.x+x <= scroller.right && q.y+y > r.bottom);
    return {
      loaded: host.classList.contains('ivl-lit'), spacing:host.closest('.iv-jam').__jam._ssDrawn,
      clip:{x, y, width:Math.ceil(b.right)-x, height:Math.ceil(b.bottom)-y},
      id, label:el.dataset.label, title:el.getAttribute('aria-label'), width:r.width, quiet,
      x:r.x+r.width/2-x, y:r.y+r.height/2-y,
      visible:r.left>=scroller.left && r.right<=scroller.right && r.top>=scroller.top && r.bottom<=scroller.bottom
    };
  }, id);
}

async function sample(p, strike, id, quietId, ms) {
  return p.evaluate(async ({strike, id, quietId, ms}) => {
    const s = study.board;
    if (ms < 0) {
      const lights = s.lights;
      s.hand = s.hov = null;
      s.t0.clear(); s.amp.clear(); s.tau.clear(); s.tOff.clear();
      s.lights = function() { return lights.call(this, study.time); };
      study.resume = () => { s.lights = lights; };
    } else if (ms === 24) {
      // Restore every pluck at its measured offset from the first. No new audio event.
      for (const e of strike) {
        s.t0.set(e.id, e.offset); s.amp.set(e.id, e.amp); s.tau.set(e.id, e.tau);
        s.tapIds.add(e.id);
      }
    }
    study.time = ms < 0 ? ms : ms + strike.find(e => e.id === id).offset;
    study.frames = [];
    s.valid = null;
    s.schedule(false);
    for (let i=0; i<3; i++) await new Promise(requestAnimationFrame);
    const frame = study.frames.at(-1);
    const third = frame.faces.find(([key]) => key === id);
    const quietLit=study.frames.some(f=>f.lamps.includes(quietId)||f.faces.some(([key])=>key===quietId));
    return {level:third?.[1] || 0, lift:third?.[2] || 0, painted:!!frame.painted?.includes(id), quietLit};
  }, {strike, id, quietId, ms});
}

// Read the actual forecast after release, including the gaps on close rules.
async function forecast(page) {
  const rings=await page.evaluate(()=>Array.from(document.querySelectorAll(
    '.iv-jam-neck .udf-n.r-next .udf-n-ring > :is(path[data-r],circle)'
  ),e=>({height:e.getBBox().height,ink:e.hasAttribute('data-sheet-ink'),
    solid:getComputedStyle(e).strokeDasharray==='none'})));
  assert(rings.length && rings.every(r=>r.ink && r.solid && r.height>0 && r.height<=26), JSON.stringify(rings));
  return rings.length;
}

// Read actual composite pixels inside the lettering, away from the luminous rim.
function centre({width, height, data}, clip, point) {
  const sx = width / clip.width, sy = height / clip.height;
  const readings = [];
  for (let y=Math.floor((point.y-6)*sy); y<(point.y+6)*sy; y++) {
    for (let x=Math.floor((point.x-6)*sx); x<(point.x+6)*sx; x++) {
      if (Math.hypot((x+.5)/sx-point.x, (y+.5)/sy-point.y) > 6) continue;
      const i = 4*(y*width+x);
      readings.push((data[i]+data[i+1]+data[i+2])/3);
    }
  }
  return readings;
}

async function inspect(browser, url, out, theme, lit, reference) {
  const p = await browser.newPage({...phoneSize, serviceWorkers:'block'});
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  try {
    await p.addInitScript(profile, {theme,phone:true});
    await p.addInitScript(observe);
    const response = await p.goto(url+route(true), {waitUntil:'domcontentloaded'});
    const page = hash(await response.body()).slice(0,12);
    await chart(p);
    await p.click('[data-k="jam-mode:write"]', {noWaitAfter:true});
    if (lit) await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards');
    await p.evaluate(() => {
      const audio = document.querySelector('.iv-jam').__jam.api.audio, play = audio.audition;
      audio.audition = function(notes, ...args) {
        study.calls.push([...notes]);
        return play.call(this, notes, ...args);
      };
    });
    const result = {page, theme, lit};
    assert.equal(await p.evaluate(() => document.documentElement.style.colorScheme), theme);
    const prefix = 'jam-' + (theme==='light'?'day':'night') + (lit?'-lit-':'-flat-');
    for (const [chord, key, pc, name] of [['F','jam-bar-1',9,'A'], ['Fm','ivs-qual-min',8,'A♭']]) {
      const {midi, strike} = await audition(p, lit, key, pc);
      const id = lit ? strike.find(e => e.midi % 12 === pc).id : reference[chord].scene.id;
      const scene = await camera(p, id);
      assert.equal(scene.loaded, lit);
      assert.equal(scene.spacing, 28);
      assert(scene.visible && Math.abs(scene.width-21.86)<.1,JSON.stringify(scene));
      assert(scene.quiet && !strike?.some(hit => hit.id === scene.quiet.id));
      assert.equal(scene.label, name);
      assert(scene.title.startsWith(name+' ') && scene.title.includes('of '+chord));
      const frames = {};
      let baseline, quiet;
      for (const [phase, ms] of Object.entries(phases)) {
        const state = lit ? await sample(p, strike, id, scene.quiet.id, ms) : {};
        const file = prefix+chord+'-'+phase+'.png';
        const png = await p.screenshot({clip:scene.clip, ...(out && {path:join(out,file)})});
        const image = PNG.sync.read(png);
        const ink = centre(image, scene.clip, scene);
        const e = centre(image, scene.clip, scene.quiet);
        baseline ??= ink;
        quiet ??= e;
        const gain = Math.round(Math.max(...ink.map((v,i) => v-baseline[i])));
        const quietDelta = Math.max(...e.map((v,i) => Math.abs(v-quiet[i])));
        frames[phase] = {file:out ? file : undefined, hash:hash(png).slice(0,12), gain, quietDelta, ...state};
        assert(Math.max(...ink)-Math.min(...ink)>30, 'Missing visible inscription in '+file);
        if (!lit) break;
        // E can reflect the neighbouring stone, but it must never be an emitter.
        assert(!state.quietLit, 'Silent E emitted light in '+file);
        assert(quietDelta < 10 && quietDelta<=Math.max(1,gain*.1), 'Unexpected spill on E in '+file+' '+quietDelta);
        const active = ms>0 && ms<phases.release;
        assert.equal(state.level>0, active);
        assert.equal(state.painted, active);
        if (active) assert(gain>10, 'No luminous inscription in '+file);
      }
      if (lit) {
        assert.equal(frames.rest.hash, frames.release.hash, 'Residual light in '+prefix+chord);
        if(chord==='Fm')result.forecasts=await forecast(p);
        await p.evaluate(() => study.resume());
      }
      result[chord] = {midi, strike, scene, frames};
    }
    assert.deepEqual(result.F.midi.map(m=>m%12===9 ? m-1 : m), result.Fm.midi);
    assert(result.Fm.scene.x < result.F.scene.x && result.Fm.scene.y === result.F.scene.y);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await p.close();
  }
}

async function run(url, out) {
  const cases = [];
  for (const lit of [true, false]) {
    const browser = await chromium.launch({channel:'chrome',args:['--mute-audio',lit?'--enable-unsafe-swiftshader':'--disable-webgl']});
    try {
      // Keep only one active GPU context for the pixel identity check.
      const reference=cases[0];
      for(const theme of ['light','dark']) cases.push(await inspect(browser,url,out,theme,lit,reference));
    } finally {
      await browser.close();
    }
  }
  for (const scene of cases.slice(1)) {
    assert.equal(scene.page, cases[0].page);
    for (const chord of ['F','Fm']) {
      assert.deepEqual(scene[chord].midi, cases[0][chord].midi);
      assert.deepEqual({...scene[chord].scene,loaded:true}, cases[0][chord].scene);
    }
  }
  return cases;
}

module.exports = {run};
