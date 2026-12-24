// node --test dev/tests/icons.cjs · no player profile, server or network required
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const source = path => readFileSync(resolve(__dirname,'../..',path),'utf8');

test('both rails share the place drawings and each control keeps its own meaning',()=>{
  const win = {};
  new Function('window',source('dev/src/page/blocks/15-fw-icons.js'))(win);
  const {all,rail,udf,render} = win.IntervalIcons;
  const routes = {stand:'home',fretboard:'fretboard',library:'library',practice:'tools',jam:'jam'};
  for (const [route,key] of Object.entries(routes)) {
    assert.ok(all[key],key);
    assert.equal(rail['#/'+route],all[key]);
  }
  assert.equal(rail.settings,all.gear);
  assert.equal(udf.gear,all.sliders);
  assert.equal(all.settings,all.sliders);
  assert.equal(all.chevron,all.down);
  assert.equal(render('toString'), '');
  for (const name of ['practice','metronome','tuner','ear','chord-book','improvise','guitar','rig-cab']) {
    assert.match(render(name,18,'sample'),/width="18" height="18"[^>]* class="sample[ "]/,name);
  }
});

test('the complete sheet fits a phone and paints distinct, unclipped controls',async t=>{
  const browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:320,height:568},offline:true});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
  await page.goto(pathToFileURL(resolve(__dirname,'../design/icons/index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  const sourceBand = source('dev/src/page/band/05-transport-io.js');
  const kitSource = sourceBand.slice(sourceBand.indexOf('const KIT_NAME ='),sourceBand.indexOf('let rhythmP'));
  const kits = new Function(kitSource+'; return Object.entries(KIT_NAME).map(([id,name])=>[name,kitIcon(id)])')();
  assert.ok(kits.length>=14);
  for (const theme of ['Paper','Night']) {
    await page.getByRole('button',{name:theme,exact:true}).click();
    for (const size of [18,24,48]) {
      await page.getByRole('button',{name:String(size),exact:true}).click();
      const issues = await page.evaluate(async({size,kits})=>{
        const failed = [], seen = new Map();
        const required = new Set(Object.keys(window.IntervalIcons.all));
        required.delete('chevron');
        required.delete('settings');
        if (document.documentElement.scrollWidth > innerWidth) failed.push('horizontal overflow');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d',{willReadFrequently:true});
        async function paint(id,node,selected=false,kit=false) {
          if (!node || node.getAttribute('aria-hidden')!=='true' || node.getAttribute('focusable')!=='false') {
            failed.push(id+' missing or exposed to assistive technology');
            return;
          }
          const svg = node.cloneNode(true);
          const [w,h] = kit ? [56,40] : [size,size];
          if (svg.getAttribute('viewBox')!==(kit?'0 0 56 40':'0 0 24 24')) failed.push(id+' viewBox');
          if (!kit && node.getBoundingClientRect().width!==size) failed.push(id+' size');
          svg.setAttribute('width',w);
          svg.setAttribute('height',h);
          svg.style.color = getComputedStyle(document.body).color;
          if (kit) svg.style.cssText += ';stroke:currentColor;stroke-width:1.6;fill:none';
          if (selected) {
            for (const token of ['--g-fill','--g-cut','--g-door','--star-fill']) {
              svg.style.setProperty(token,getComputedStyle(node).getPropertyValue(token));
            }
            svg.querySelector('.iv-pin-head')?.setAttribute('fill','currentColor');
          }
          const img = new Image();
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
          await img.decode();
          canvas.width=w;
          canvas.height=h;
          ctx.drawImage(img,0,0);
          let ink=0, edge=false;
          const pixels=ctx.getImageData(0,0,w,h).data;
          for (let i=0;i<w*h;i++) {
            if (pixels[i*4+3]<40) continue;
            ink++;
            if (!kit && size===48 && (i<w || i>=w*(h-1) || i%w===0 || i%w===w-1)) edge=true;
          }
          if (!ink || edge) failed.push(id+(edge?' touches the edge':' empty'));
          const image=canvas.toDataURL();
          if (seen.has(image)) failed.push(id+' duplicates '+seen.get(image));
          seen.set(image,id);
        }
        for (const item of document.querySelectorAll('li[data-icon]')) {
          const key = item.dataset.icon;
          const selected = item.parentElement.classList.contains('selected');
          if (!selected) required.delete(key);
          await paint((selected?'selected ':'')+key,item.querySelector('svg'),selected);
        }
        for (const [name,markup] of kits) {
          const holder = document.createElement('div');
          holder.innerHTML=markup;
          await paint(name,holder.querySelector('svg'),false,true);
        }
        return [...failed,...[...required].map(k=>'absent '+k)];
      },{size,kits});
      assert.deepEqual(issues,[],theme+' at '+size+' px · '+issues.join(', '));
    }
  }
  assert.deepEqual(errors,[]);
});
