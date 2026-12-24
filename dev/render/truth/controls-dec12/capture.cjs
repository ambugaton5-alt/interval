// Run from the checkout root with Chrome and Node Playwright. Output goes to a fresh folder.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

const out = process.argv[2];
assert(out, 'Pass a new output directory');
mkdirSync(out);
const hash = data => createHash('sha256').update(data).digest('hex');
const hashes = () => Object.fromEntries(['index.html', 'folio-lit.js', 'folio.css', 'dev/src/folio/page-light.json']
  .map(file => [file, hash(readFileSync(file))]));
const build = hashes();

// Record what is sent to WebGL, including the page-relative origin of the neck.
function initialise({ theme, tier }) {
  localStorage.setItem('interval.tour.v1', 'done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
  localStorage.setItem('interval.quality.visual', tier);
  const names = new WeakMap();
  window.lightValues = {};
  const gl = WebGLRenderingContext.prototype, locate = gl.getUniformLocation;
  gl.getUniformLocation = function(program, name) {
    const location = locate.call(this, program, name);
    if (location && /^u_(vp|lp|ko|expo|night|vnight|unit|nL)$/.test(name)) names.set(location, name);
    return location;
  };
  for (const key of ['uniform1i', 'uniform1f', 'uniform2f', 'uniform4f', 'uniform4fv']) {
    const original = gl[key];
    gl[key] = function(loc, ...args) {
      const name = names.get(loc);
      if (name) window.lightValues[name] = key === 'uniform4fv' ? Array.from(args[0]) : args;
      return original.call(this, loc, ...args);
    };
  }
}

async function capture(browser, base, theme, mode, height, target) {
  const desk = mode === 'desk';
  const viewport = { width: desk ? 1366 : 412, height };
  const page = await browser.newPage({ viewport, deviceScaleFactor: desk ? 1 : 2, isMobile: !desk, hasTouch: !desk });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const tier = desk ? 'high' : 'standard';
  await page.addInitScript(initialise, { theme, tier });
  const selector = (desk ? '.iv-at-neck' : '.iv-jam-neck') + ' .udf-board';
  const route = desk ? '#/fretboard/shapes?box=all' : '#/jam';
  await page.goto(base + 'index.html' + route);
  if (mode === 'write') await page.locator('[data-k="jam-mode:write"]').click();
  const board = page.locator(selector).first();
  await board.locator('g.udf-n.fo-lit').first().waitFor({state:'attached'});
  await page.waitForFunction(s => {
    const b = document.querySelector(s), c = b?.querySelector('.fo-cards');
    return window.IntervalLit?.state === 'on' && document.fonts.status === 'loaded' &&
      c?.width > 0 && c.width === c.clientWidth * 2 &&
      !b.getAnimations({subtree:true}).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity);
  }, selector);
  async function settle() {
    await page.evaluate(() => IntervalLit.rebuild());
    await page.evaluate(async () => {
      for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame);
    });
  }
  // Jam's camera can keep moving after the entry animation has finished.
  await page.waitForFunction(s => {
    const sh = document.querySelector(s + ' .udf-n-shape');
    const x = sh?.getBoundingClientRect().x;
    if (x == null || x !== window.lastMarkerX) {
      window.lastMarkerX = x;
      window.steadyAt = performance.now();
    }
    return performance.now() - window.steadyAt > 450;
  }, selector);
  await settle();
  const data = await board.evaluate(b => {
    const rect = e => e.getBoundingClientRect();
    const {left, top, right, bottom} = rect(b);
    const clip = {x:Math.floor(left), y:Math.floor(top), width:Math.ceil(right)-Math.floor(left), height:Math.ceil(bottom)-Math.floor(top)};
    const strings = Array.from(b.querySelectorAll('.udf-string'), e => rect(e).y - clip.y).sort((a,b) => a-b);
    const markers = [];
    const sc = rect(b.querySelector('.udf-scroller'));
    for (const g of b.querySelectorAll('g.udf-n')) {
      const r = rect(g.querySelector('.udf-n-shape'));
      if (!r.width || r.right <= sc.left || r.left >= sc.right) continue;
      markers.push({ id:g.dataset.id, label:g.dataset.label, classes:g.getAttribute('class'),
        x:r.left+r.width/2-clip.x, y:r.top+r.height/2-clip.y, width:r.width, height:r.height });
    }
    return {clip, strings, markers, uniforms:window.lightValues, theme:document.documentElement.style.colorScheme,
      dpr:devicePixelRatio, tier:IntervalQuality.tier('visual'), lighting:IntervalLit.state};
  });
  const spacing = (data.strings.at(-1) - data.strings[0])/5;
  const widths = [...new Set(data.markers.map(m => +m.width.toFixed(2)))];
  console.log(mode, theme, spacing, widths, data.uniforms);
  assert.equal(data.strings.length, 6);
  assert.equal(data.theme, theme);
  assert.equal(data.tier, tier);
  assert(data.uniforms.u_vp && data.uniforms.u_lp);
  if (desk) assert(data.markers.some(m => m.classes.includes('k-tonic') && m.width === 27));
  else assert(Math.abs(spacing - target) < 0.05);
  const id = mode + '-' + theme;
  const save = async suffix => {
    const name = id + suffix + '.png';
    const png = await page.screenshot({clip:data.clip, path:join(out,name)});
    return {name, sha256:hash(png)};
  };
  const control = await save('');
  // Diagnostic background only. Keep the same printed neck and rebuild without the pieces or their shadows.
  await board.evaluate(b => {
    window.placed = Array.from(b.querySelectorAll('g.udf-n'), g => {
      const slot = document.createComment('marker');
      g.replaceWith(slot);
      return {slot,g};
    });
  });
  await settle();
  assert.equal(await board.locator('g.udf-n').count(),0);
  const paper = await save('-paper');
  assert.notEqual(control.sha256, paper.sha256);
  await page.evaluate(() => window.placed.forEach(({slot,g}) => slot.replaceWith(g)));
  await settle();
  const restored = await page.evaluate(() => window.lightValues);
  if (theme === 'dark') assert(restored.u_lp[3] > 0);
  const check = hash(await page.screenshot({clip:data.clip}));
  const redraw = check === control.sha256 ? null : await save('-redrawn');
  console.log(id, 'after replacing pieces', restored.u_lp, redraw?.name || 'same pixels');
  assert.deepEqual(errors, []);
  await page.close();
  return {mode,route,viewport,spacing,control,paper,restored,redraw,...data};
}

(async () => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], {windowsHide:true});
  let browser;
  try {
    const [line] = await once(server.stdout,'data');
    const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    const cases = [];
    for (const [mode,height,target] of [['write',749,22],['play',550,27],['desk',768]])
      for (const theme of ['light','dark']) cases.push(await capture(browser,base,theme,mode,height,target));
    assert.deepEqual(hashes(),build);
    const pageLight = JSON.parse(readFileSync('dev/src/folio/page-light.json','utf8'));
    writeFileSync(join(out,'controls.json'),JSON.stringify({build,chrome:browser.version(),pageLight,cases},null,2)+'\n');
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch(e => {console.error(e); process.exitCode = 1;});
