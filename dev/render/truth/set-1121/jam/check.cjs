// Compare the unmodified app, the historical fast Transfer and a clean source build.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');
const {build, serve, root, hash, snapshot, artifacts} = require('./build.cjs');
const {chart, profile, phoneSize, route} = require('./preview.cjs');
const {install} = require('../variant.cjs');
const {settle, refresh} = require('../../controls-dec12/probe.cjs');
const ref = require('../fast/report.json').cases.cases[0];

// Observe both draws without changing their return values or the order of the passes.
function observe() {
  const study = window.study = {frames:[], strikes:[]};
  let current;
  Object.defineProperty(window,'IntervalFolioLit',{configurable:true,get(){return current},set(fl) {
    current=fl; // Keep observing when a touch device loads the studio on demand.
    const {liveStep,cards} = fl;
    fl.liveStep = function(...args) {
      if (this.host.matches('.iv-jam-neck .udf-board') && this !== study.board) {
        study.board = this;
        const strike = this.strike;
        this.strike = function(ids, opts) {
          const result = strike.call(this,ids,opts);
          study.strikes.push(ids.map(id=>({id,midi:this.pitchOf(id),at:this.t0.get(id)})));
          return result;
        };
      }
      return liveStep.apply(this,args);
    };
    fl.cards = function(gl,P,s,canvas,sy,night,act) {
      const result = cards.apply(this,arguments);
      if (s === study.board) {
        study.frames.push({lamps:act.map(a=>a.k.id),faces:s.faces.map(a=>[a.k.id,a.I,a.lift,a.swell]),
          painted:result && s.faces.filter(a=>result.has(a.k)).map(a=>a.k.id)});
      }
      return result;
    };
  }});
}
async function setup(p, mode, url, theme) {
  await p.addInitScript(profile,{theme,phone:true});
  await p.addInitScript(observe);
  if (mode === 'transfer') await install(p,{transfer:true});
  await p.goto(url + route(mode === 'trial'));
  await chart(p);
  await settle(p);
  const play = await p.evaluate(() => {
    const host = document.querySelector('.iv-jam-neck');
    const key = cls => getComputedStyle(host.querySelector('.mk-sym.is-'+cls+' .mk-shape')).fill;
    return {key:[key('root'),key('tone')], enabled:host.hasAttribute('data-porcelain'),finish:host.dataset.porcelain,
      text:host.querySelector('.iv-mk-legend').innerText, tier:IntervalQuality.tier('visual'),
      dpr:devicePixelRatio, viewport:[innerWidth,innerHeight], fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).sort()};
  });
  assert.equal(play.enabled,mode === 'trial');
  assert.match(play.text,/C root/);
  if (play.finish==='mixed') assert.deepEqual(play.key,['rgb(38, 92, 55)','rgb(31, 25, 22)']);
  else if (play.enabled) assert.match(play.key[0],/^rgb\(\d+, 1\d\d, /);
  return play;
}
async function write(p, repeats) {
  await p.click('[data-k="jam-mode:write"]');
  await settle(p);
  await p.evaluate(x=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
    b.scroller.scrollTo({left:b.scroller.scrollLeft+study.board.area.getBoundingClientRect().x-x,behavior:'instant'});
  },ref.v[0]);
  await settle(p);
  // Keep the natural cold result and tier round trip. The old renderer can
  // leave the shadow field at an earlier camera, even after a mask refresh.
  if (repeats) {
    const still = async () => (await p.evaluate(()=>{
      const s=study.board;
      return [s.cv,s.under].map(c=>c.toDataURL().split(',')[1]);
    })).map(b=>Buffer.from(b,'base64'));
    const cold = await still();
    for (const tier of ['high','standard']) {
      await p.evaluate(t=>IntervalQuality.set('visual',t),tier);
      await p.waitForFunction(dpr=>study.board.dpr===dpr,tier==='high'?3:2);
      await settle(p);
    }
    const returned = await still();
    repeats.cold = cold.map(hash);
    repeats.returned = returned.map(hash);
    repeats.delta = cold.map((img,i)=>diff(img,returned[i]));
  }
  // Match the settled camera and force a fresh field on all four paths.
  await p.evaluate(()=>{study.board.liveSig=''});
  await refresh(p);
  return p.evaluate(() => {
    const s=study.board, j=document.querySelector('.iv-jam').__jam;
    const marks=s.marks.map(k=>({id:k.id,x:k.x,y:k.y,width:k.M*2,type:k.type,label:k.el.dataset.label,
      title:k.el.getAttribute('aria-label'),rings:k.rings||[]}));
    const gl=document.createElement('canvas').getContext('webgl'), ext=gl.getExtension('WEBGL_debug_renderer_info');
    const gpu=ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
    const r=s.host.getBoundingClientRect();
    return {gpu,marks,spacing:j._ssDrawn,room:s.vp,dpr:s.dpr,camera:[s.W,s.H,s.unit,s.area.getBoundingClientRect().x],
      clip:{x:Math.floor(r.x),y:Math.floor(r.y),width:Math.ceil(r.right)-Math.floor(r.x),height:Math.ceil(r.bottom)-Math.floor(r.y)}};
  });
}
// Pin only the replay clock. Exercise the real strike, release and cache paths.
async function replay(p,ms) {
  return p.evaluate(async ({ids,ms})=>{
    const s=study.board;
    if (!study.resume) {
      const lights=s.lights;
      s.hand=s.hov=null;
      s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();
      s.strike(ids,{amp:.88,tau:.65,gap:0,tap:true});
      study.origin=s.t0.get(ids[0]);
      s.lights=function(){return lights.call(this,study.origin+study.ms)};
      study.resume=()=>{s.lights=lights; s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear()};
    }
    study.ms=ms;
    if(ms>=800)for(const id of ids)s.tOff.set(id,study.origin+800);
    const count=study.frames.length;
    s.schedule(false);
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const layers=[s.cv,s.under,s.over,s.glass].map(c=>c.toDataURL().split(',')[1]);
    return {layers,frame:study.frames.at(-1),updated:study.frames.length>count};
  },{ids:ref.ids,ms});
}
function diff(a,b) {
  if (a.equals(b)) return {max:0,changed:0};
  const x=PNG.sync.read(a),y=PNG.sync.read(b);
  assert.equal(x.width,y.width);
  assert.equal(x.height,y.height);
  let max=0,changed=0;
  for(let i=0;i<x.data.length;i++){
    const d=Math.abs(x.data[i]-y.data[i]);
    if(d)changed++;
    max=Math.max(max,d);
  }
  return {max,changed};
}
async function edit(p, save) {
  await p.evaluate(()=>study.resume());
  const result=[];
  for(const [key,note,pc] of [['jam-bar-1','A',9],['ivs-qual-min','A♭',8]]){
    await p.evaluate(()=>{study.frames=[];study.strikes=[]});
    await p.click('[data-k="'+key+'"]');
    await p.waitForFunction(()=>study.strikes.length && study.frames.some(f=>f.faces.length));
    await settle(p);
    const hit=await p.evaluate(pc=>{
      const s=study.board, host=s.host.getBoundingClientRect();
      const ids=study.strikes.flat().filter(a=>a.midi%12===pc).map(a=>a.id);
      const k=s.marks.find(k=>{
        const r=k.shapeEl.getBoundingClientRect();
        return ids.includes(k.id)&&r.left>=host.left&&r.right<=host.right;
      });
      if(!k)throw Error('changing third outside board: '+ids);
      return {id:k.id,label:k.el.dataset.label,title:k.el.getAttribute('aria-label'),
        painted:study.frames.some(f=>f.painted?.includes(k.id)),width:k.M*2,
        pitches:[...new Set(study.strikes.flat().map(a=>a.midi%12))].sort((a,b)=>a-b)};
    },pc);
    assert.equal(hit.label,note);
    assert.equal(hit.painted,true);
    assert.deepEqual(hit.pitches,[0,5,pc]);
    result.push(hit);
    await save(pc===9?'F':'Fm');
  }
  return result;
}
async function check(out) {
  fs.mkdirSync(out);
  const {dir,...record}=build();
  const control=await serve(root), test=await serve(dir);
  let browser;
  const errors=[];
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    record.chrome=browser.version();
    record.cases={};
    for(const theme of ['light','dark']){
      const paired={};
      for(const mode of ['production','off','transfer','trial']){
        const label=theme+'-'+mode;
        const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
        p.on('pageerror',e=>errors.push(e.message));
        p.on('console',m=>{if(/\[interval lit\].*(failed|off|unavailable)/.test(m.text()))errors.push(m.text())});
        const save=async name=>p.screenshot({path:path.join(out,label+'-'+name+'.png')});
        const play=await setup(p,mode,['off','trial'].includes(mode)?test.url:control.url,theme);
        if(mode!=='off')await save('play');
        const repeats={};
        const scene=await write(p,repeats);
        assert.equal(scene.spacing,22);
        const item=record.cases[label]={play,scene,repeats,frames:[]};
        const oracle=mode==='trial'?'transfer':mode==='off'?'production':null;
        if(oracle)assert.deepEqual(scene,record.cases[theme+'-'+oracle].scene,'camera, roles or rings differ');
        const actual=paired[mode]=[];
        for(const ms of [-1,12,180,640,920,6500]){
          const {frame,layers}=await replay(p,ms);
          const images=layers.map(b=>Buffer.from(b,'base64'));
          actual.push(images);
          assert.equal(frame.faces.length,ms<0||ms===6500?0:2);
          if(mode==='trial')assert.deepEqual(frame.painted,frame.lamps);
          const report={ms,...frame,hashes:images.map(hash)};
          if(oracle) {
            const i=actual.length-1;
            const match=paired[oracle][i];
            assert.deepEqual(frame.faces,record.cases[theme+'-'+oracle].frames[i].faces);
            report.delta=images.map((img,j)=>diff(img,match[j]));
          }
          if((ms===180||ms===-1)&&mode!=='off')await save(ms===180?'strike':'rest');
          item.frames.push(report);
        }
        item.return=actual[0].map((img,i)=>diff(img,actual.at(-1)[i]));
        console.log(label,JSON.stringify({deltas:item.frames.map(f=>f.delta?.map(d=>d.max)),return:item.return}));
        if(mode==='trial') {
          item.edit=await edit(p,save);
          console.log(item.edit);
        }
        await p.close();
      }
    }
    assert.deepEqual(snapshot(root,artifacts),record.original);
    assert.deepEqual(errors,[]);
    for(const item of Object.values(record.cases)){
      for(const f of item.frames) if(f.delta)assert.deepEqual(f.delta.map(d=>d.max),[0,0,0,0],'matched layers');
      assert.deepEqual(item.return.map(d=>d.max),[0,0,0,0],'residual light');
    }
    console.log('PASS');
  }finally{
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({...record,errors},null,2)+'\n');
    await browser?.close();
    control.close();test.close();
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}
module.exports = {setup,write,replay,edit,observe,diff};
if (require.main === module) check(path.resolve(process.argv[2]||path.join(__dirname,'captures'))).catch(e=>{console.error(e);process.exitCode=1});
