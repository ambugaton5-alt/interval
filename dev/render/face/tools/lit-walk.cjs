'use strict';
// Two local serve.mjs processes. The second is on codex/distance and only serves its own two pictures.
// node tools/lit-walk.cjs OUTSIDE_THE_CHECKOUT [flat|lit|check] [1500|3440] [page,...]

const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const flags = ['--enable-unsafe-webgpu','--enable-features=Vulkan,WebGPU','--use-vulkan=swiftshader',
  '--use-webgpu-adapter=swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader',
  '--disable-gpu-watchdog','--disable-hang-monitor','--autoplay-policy=no-user-gesture-required','--mute-audio'];
const all = ['ruler','cadences','borrowed','hand','moves','bars','heavy','homes','ear','circle','boxes','map',
  'memory','gap','light','drill','song','tuner','players','library','find','practice','track','ink','chord','distance'];
const wide = ['ruler','hand','moves','bars','circle','boxes'];
// SATURDAY=1 uses the first-hour scenes in fresh profiles instead of the older sheet.
const saturday=process.env.SATURDAY ? require('./walk-states.cjs') : null;
const source = id => saturday ? id : ['chord','distance'].includes(id) ? 'distance' : id==='ink'?'ink':'stage';
const [out,mode='lit',width='1500',pick] = process.argv.slice(2);
const selection = pick?.split(',') || (saturday ? [...saturday.map(s=>s.id),'ink'] : null) || (width==='3440'?wide:all), flat = mode==='flat';
const viewport = {width:+width,height:width==='3440'?1440:800};
const time = Date.now(), note = (...x)=>console.log(Math.round((Date.now()-time)/1000),...x);
function validate(s) {
  assert.equal(s.live,true,'plain fallback, device loss or frame for another scene');
  assert.ok(s.shown>=1,'the room is still empty');
  assert.equal(s.night,s.wanted,'wrong light');
}
function faults() {
  const ok = {live:true,shown:1,night:true,wanted:true};
  validate(ok);
  for (const change of [{live:false},{shown:0},{night:false}]) assert.throws(()=>validate({...ok,...change}));
}
function paper(d) {
  assert.deepEqual(d.viewport,[viewport.width,viewport.height]);
  assert.deepEqual(d.errors || [],[]);
  assert.deepEqual(d.metrics.missing,[]);
  const types=d.metrics.rows.filter(r=>r.source==='drawn' || r.source==='neck');
  for (const row of types) {
    assert.ok(row.clip<=.5, 'clipped '+row.text);
    if (width==='3440') assert.ok(row.cap>=18,'small '+row.text+' ('+row.cap+')');
  }
  return types.map(r=>[r.source,r.text,r.tone,...r.box]);
}
function twins(a,b) {
  validate(b);
  assert.equal(a.live,false);
  assert.ok(['plain','flat'].includes(a.metrics.renderer));
  assert.equal(b.metrics.renderer,'lit');
  assert.equal(b.adapter,'swiftshader');
  assert.equal(a.title,b.title);
  assert.equal(a.night,b.night);
  assert.equal(a.ex,b.ex);
  assert.equal(a.panel,b.panel);
  assert.deepEqual(paper(a),paper(b),'the page printed different words, colours or positions');
}
function check() {
  let passed=0;
  for (const id of selection) for (const theme of ['night','day']) try {
    const file=path.join(out,[id,width,theme].join('-'));
    const read=kind=>JSON.parse(fs.readFileSync(file+'-'+kind+'.json','utf8'));
    const a=read('flat'),b=read('lit');
    const marks=d=>d.metrics.rows.filter(r=>['drawn','neck'].includes(r.source));
    note(id,theme,'marks',marks(b).length,'passes',b.shown,'settled',b.settled,
      'same placement and inks',JSON.stringify(marks(a))===JSON.stringify(marks(b)));
    assert.equal(a.night,theme==='night');
    twins(a,b);
    const shot=kind=>fs.readFileSync(file+'-'+kind+'.png');
    assert.ok(!shot('flat').equals(shot('lit')),'identical pictures');
    passed++;
    if (id!=='ruler') continue;
    const plant=mutation=>{ const bad=structuredClone(b); mutation(bad); assert.throws(()=>twins(a,bad)); };
    const first=d=>d.metrics.rows.find(r=>r.source==='drawn');
    plant(d=>d.metrics.renderer='flat');
    plant(d=>d.adapter='other');
    plant(d=>d.errors=['Texture copy out of bounds']);
    plant(d=>d.viewport[0]--);
    plant(d=>d.metrics.rows=d.metrics.rows.filter(r=>r.source!=='neck'));
    plant(d=>d.metrics.missing.push({text:'3'}));
    plant(d=>first(d).clip=4);
    plant(d=>first(d).box[0]+=20);
    plant(d=>first(d).tone='test');
    if (width==='3440') plant(d=>first(d).cap=12);
  } catch(e) {
    note(id,theme,'EXCLUDED',e.message.slice(0,220));
    process.exitCode=1;
  }
  note(width,passed,'of',selection.length*2,'pairs. Inspect the PNGs separately for missing pixels and colour.');
}
async function enter(id) {
  if (id==='ink') return;
  const s=window.stage;
  const click = k=>document.querySelector('[data-k="'+k+'"]')?.click();
  s.halt(); s.endPiece(); s.open(null); s.go('play');
  if (s.visit) s.leave();
  if (s.lent) s.giveBack();
  const song = id==='heavy' ? 'v2:heavy-riff-pocket' : 'v2:four-chords-g';
  s.openSong(s.list.find(t=>t.id===song));
  const view = name=>s.view(s.menu.ITEMS.find(i=>i.id===name));
  view('schord'); s.change({box:null,yours:null,side:0,which:0});
  const idea = (name,options)=>s.showIdea(name,{tonic:'D',scale:'dorian',...options});
  switch(id) {
    case 'chord': case 'distance': idea(id,{tonic:'G',scale:'major',seen:true}); break;
    case 'song': view('schord'); break;
    case 'ruler': idea(id); break;
    case 'cadences': case 'borrowed': case 'map': case 'circle': s.showIdea(id,{tonic:'G',scale:'major',seen:true}); break;
    case 'hand': s.showIdea('r:old-faithful',{seen:true,step:'strokes'}); click('iShowme'); click('ststrokes'); break;
    case 'moves': s.songLines(); break;
    case 'bars': case 'heavy': s.songBars(); break;
    case 'homes': idea('homes'); break;
    case 'ear': s.goTo('#/practice/hear-chords'); break;
    case 'boxes': idea(id,{seen:true,view:'together',set:'seven'}); break;
    case 'memory': case 'gap':
      view('penta'); s.change({box:0,yours:'memory'});
      if (id==='gap') { view('parallel'); s.change({yours:'memory'}); }
      break;
    case 'light': s.startCourse({}); break;
    case 'drill': s.startDrill('string'); s.halt(); break;
    case 'tuner': case 'players': case 'library': case 'practice': case 'find': s.open({id}); break;
    case 'track': s.over.begin('D','dorian','funk'); s.halt(); s.open(null); break;
    default: throw Error(id);
  }
  const ex = ({hand:'r:old-faithful',heavy:'bars',ear:'homes'})[id] || id;
  if (['ruler','hand','moves','cadences','borrowed','bars','heavy','homes','ear','boxes','circle','map','chord','distance'].includes(id)) {
    for(let i=0;i<80 && s.ex?.id!==ex;i++) await new Promise(r=>setTimeout(r,100));
    if(s.ex?.id!==ex) throw Error('Expected '+ex+', opened '+s.ex?.id);
  }
  if (id==='gap' && !s.scene.gap) throw Error('Missing gap');
  if (id==='track' && !s.song.over) throw Error('Missing track');
  if (id==='memory' && !s.scene.notes.some(n=>n.waits && n.blank)) throw Error('No blank notes');
  if (['chord','distance'].includes(id) && !s.ex.selection.seen) throw Error('Unrevealed');
}
function setup() {
  // Allow twenty minutes for software startup on a slow machine. Never promote
  // a plain fallback to lit. No changes to any shader, scene or lighting.
  const interval=window.setInterval;
  window.setInterval=(fn,ms,...args)=>interval(fn, String(fn).includes('light did not arrive')?ms*20:ms,...args);
  const timer=interval(()=>{
    if(!window.face) return;
    clearInterval(timer);
    face.shown(b=>console.info('Traced',b.shown,b.night?'night':'day'));
    face.dev.lost.then(()=>window.lost=true);
    face.state.blind=true;
    // Stop after every tile has its first sample. Queue at most one
    // expensive tile at a time on SwiftShader and never trace a hidden page.
    face.state.budget=.01;
    face.state.after=()=>{ if((face.next || face.cur)?.shown) face.state.hold=true; };
  },10);
}
async function shot({night,flat}) {
  const a=window.stage||window.ink;
  if (a.state.night!==night) a.change({night});
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  await frame(); await frame();
  if (!flat) {
    if (!window.face || face!==a.board) throw Error('plain fallback');
    face.state.hold=!!(face.next || face.cur)?.shown; face.wake();
    const start=performance.now();
    do {
      await frame();
      if (window.lost || face!==a.board) throw Error('lost light');
      if (performance.now()-start>1200000) throw Error('no new frame');
    } while (!face.cur?.shown || face.next || face.cur.night!==night || face.state.swap<1);
    face.state.hold=true;
    await face.dev.queue.onSubmittedWorkDone();
    await new Promise(draw=>{
      const after=face.state.after;
      face.state.after=()=>{ face.state.blind=true; face.state.after=after; draw(); };
      face.state.blind=false;
      face.wake();
    });
    await face.dev.queue.onSubmittedWorkDone();
    await grab();
  } else { await new Promise(r=>setTimeout(r,300)); }
  const c=a.board.cur;
  return { live: !flat && !window.lost && document.body.dataset.ready==='lit' && a.board===window.face && !a.board.next,
    night:flat?a.state.night:c.night,wanted:night,shown:c?.shown,settled:a.board.settled,
    title: a.ex?.name || a.scene.title, ex:a.ex?.id, panel:a.ui?.panel?.id, scale:a.state.scale, viewport:[innerWidth,innerHeight],
    adapter:a.board.dev?.adapterInfo?.architecture, text:document.body.innerText.slice(0,3000) };
}
async function run() {
  faults();
  if(mode==='check') return check();
  const { chromium } = require(process.env.PW || 'playwright');
  assert.ok(['flat','lit'].includes(mode) && out && path.isAbsolute(out));
  assert.ok(!path.resolve(out).startsWith(path.resolve(__dirname,'../../../..')+path.sep));
  fs.mkdirSync(out,{recursive:true});
  const b = await chromium.launch({executablePath:process.env.CHROME||undefined,args:flat?['--disable-gpu','--mute-audio']:flags});
  try {
    for (const group of new Set(selection.map(source))) {
      const ids=selection.filter(id=>source(id)===group);
      const url='http://127.0.0.1:'+(group==='distance'?process.env.DISTANCE_PORT||41856:process.env.PORT||41855)+
        (saturday && group!=='ink'?'/stage.html?song=v2:four-chords-g&':group==='ink'?'/ink.html?on=triads&':'/stage.html?')+'mute'+(width==='3440'?'&keep=3':'')+(flat?'&flat':'');
      const p=await b.newPage({viewport,reducedMotion:'reduce'});
      p.setDefaultTimeout(1250000);
      const faults=[];
      p.on('pageerror',e=>faults.push(e.message));
      p.on('console',m=>{
        if (/Traced|GPU |Drawn flat/.test(m.text())) {
          const line=m.text().slice(0,300); note(line);
          if (/GPU |Texture copy/.test(line)) faults.push(line);
        }
      });
      if(!flat) { await p.addInitScript({path:path.join(__dirname,'nocanvas.js')}); await p.addInitScript(setup); }
      try {
        await p.goto(url,{waitUntil:'domcontentloaded'});
        await p.waitForFunction(()=>window.ink || (window.stage?.band.ready() && stage.library && stage.catalogue && stage.glossary),null,{polling:500});
        for (const id of ids) try {
          note('opening',id);
          if (saturday) {
            if (id!=='ink') {
              await p.evaluate(()=>stage.go('play'));
              await saturday.find(s=>s.id===id).run(p);
            }
          } else await p.evaluate(enter,id);
          if (!flat) {
            await p.waitForFunction(()=>document.body.dataset.ready!=='flat',null,{polling:500});
            assert.equal(await p.evaluate(()=>document.body.dataset.ready),'lit','plain fallback');
          }
          for (const night of [true,false]) {
            const file=path.join(out,[id,width,night?'night':'day',mode].join('-'));
            const data=await p.evaluate(shot,{night,flat});
            if (!flat) validate(data);
            assert.deepEqual(data.viewport,[viewport.width,viewport.height]);
            data.metrics=await p.evaluate('('+fs.readFileSync(path.join(__dirname,'print-geometry.js'),'utf8')+')()');
            await p.screenshot({path:file+'.png'});
            if (!flat) assert.ok(await p.evaluate(()=>!window.lost && (window.stage||window.ink).board===window.face));
            if (faults.length) data.errors=faults.splice(0);
            fs.writeFileSync(file+'.json',JSON.stringify(data));
            note(id,night?'night':'day',data.title,data.shown,data.errors||'');
          }
        } catch(e) { note(id,'EXCLUDED',e.message.slice(0,300)); process.exitCode=1; }
      } finally { await p.close(); }
    }
  } finally { await b.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
