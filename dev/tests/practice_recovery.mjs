import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';

const read = file => readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const part = (src,a,b) => {
  const start=src.indexOf(a), end=src.indexOf(b,start);
  assert.ok(start>=0 && end>start, 'missing source fragment '+a);
  return src.slice(start,end);
};
const shell=read('dev/src/page/module/07-library-stand-practice.js');
const practice=read('practice.js'), play=read('play.js');
const lens=read('dev/src/lenses/src/practice.js');
import {validateHref} from '../corpus/theory.mjs';

function profile(intent='new') {
  const state = {now:new Date(2026,11,14,18).getTime(), instrument:'guitar', tuning:'standard', data:new Map([['interval.start.v1',intent]])};
  const store=state.store={
    get:k=>state.data.get(k) ?? null,
    getJSON:k=>JSON.parse(store.get(k) || 'null'),
    set(k,v) {
      if (state.reject?.(k,v)) return false;
      state.data.set(k,v); return true;
    },
    setJSON:(k,v)=>store.set(k,JSON.stringify(v)),
  };
  return state;
}
// Exercise evidence is legacy data. No Tool may create an assignment or replay a pending grade.
const scope = {window:{}, URLSearchParams};
runInNewContext(part(read('dev/src/page/module/01-core-dom-theory.js'),'var B =','function ma(') +
  read('dev/src/page/module/04b-studies.js') +
  part(shell,'const ivTools =','window.IVTools = ivTools;') + '\nivTools;',scope);
const tools = runInNewContext('ivTools',scope);

test('all ordered pairs keep spelled degrees, MIDI identity and exact bookmark round trips',()=>{
  const sizes = {maj:[0,4,7],min:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7]};
  let pairs = 0;
  for(const root of tools.roots) for(const from in sizes) for(const to in sizes) {
    if (from === to) continue;
    const {left,right,label,href}=tools.compare({root,from,to});
    assert.equal(tools.destination(href).label,label);
    assert.equal(tools.destination(href).href,href);
    assert.equal(validateHref(href,{actions:new Set()}).ok,true);
    for(const [side,q] of [[left,from],[right,to]]) {
      const n = Array.from(side.notes,n=>n.midi);
      assert.deepEqual(n.map(x=>x-n[0]),sizes[q]);
      assert.ok(side.notes.every(x=>x.name && x.degree));
    }
    pairs++;
  }
  assert.equal(pairs,420);
  assert.equal(tools.compare({root:'F'}).right.notes[1].name,'A♭');
  assert.equal(tools.compare({root:'C#'}).left.notes[1].name,'E♯');
});

test('all previous activity families resolve without loading a scheduler or writing history',()=>{
  const names = 'find-note build shapes caged arpeggios changes triads fade-carry strum keep-time picking hear-degree hear-interval hear-chords hear-rhythm play-back land call-answer'.split(' ');
  for(const id of names) {
    const result = tools.destination('#/practice/'+id+'?level=4&today=1');
    assert.ok(result.label);
    assert.match(result.href,/^#\/(fretboard|library|jam|practice\/compare)/, id);
    assert.equal(tools.destination('#/practice/exercises/'+id).href,result.href);
  }
  for(const id of ['today','constructor','__proto__','not-a-tool'])
    assert.equal(tools.destination('#/practice/'+id).href,'#/practice');
  assert.doesNotMatch(shell,/ivDaily|ivSrsEngine|IVPlay|IVPR3|interval\.practice\.v3|interval\.srs\.v1/);
  assert.equal(tools.destination('#/practice/compare?root=bad&from=toString&to=__proto__').label,'F → Fm');
  assert.equal(validateHref('#/practice/compare?root=Z',{actions:new Set()}).ok,false);
});

test('a retained tool view cannot erase a review created in a second tab',()=>{
  const p=profile();
  const open=()=>runInNewContext(part(read('dev/src/lenses/engine/content.js'),"const KEY = 'interval.lenses.v1'",'IL.Content =')+'\nStore',{IntervalStore:p.store});
  const a=open(),b=open(),view=b.data;
  a.addAttempt({independent:true,exId:'E01',conditions:{pc:0}});
  view.last={tool:'other'};
  b.save();
  assert.equal(a.data.review.length,1);
  assert.equal(a.data.attempts.length,1);
  assert.equal(a.data.last.tool,'other');
});

test('Stop and Resume preserve first attempts and never submit a partial Wait round',()=>{
  for(const n of [0,1,5,6,7,8]){
    const bars=Array.from({length:n},(_,i)=>i);
    const grades=[];
    let progress;
    const PR={round:{st:{picked:[]},host:{checkpoint:p=>progress=p},task:{prog:[{symbol:'C'}],bars:8}},
      jam:{bar:Math.max(0,n-1),wait:true,hits:n,landed:new Set(bars),taps:bars.map(bar=>({bar,good:true}))}};
    const run=runInNewContext([
      part(lens,'function checkpointRound(','function stopRound('),
      part(lens,'function startWaitJam(','function startJam('),
      part(lens,'function endJam(api, early)','\n}\n')+'\n}',
      '({endJam,startWaitJam})',
    ].join('\n'),{PR,window:{},clearTimeout,performance,bindJamLiveListeners(){},drawRound(){},resolve(){},record:(api,r,result)=>grades.push(result)});
    run.endJam({},true);
    assert.equal(grades.length,0);
    assert.equal(PR.round.st.checked,undefined);
    assert.equal(progress.jam.landed.length,n);
    run.startWaitJam({});
    if(n<8){
      assert.equal(PR.jam.bar,n);
      assert.equal(grades.length,0);
      PR.jam.hits=8;
      PR.jam.landed=new Set([0,1,2,3,4,5,6,7]);
      PR.jam.taps.push({bar:7,good:false});
      run.endJam({},false);
    }
    assert.equal(grades.length,1);
    assert.equal(grades[0].got,n===8?8:7);
  }
});

test('a delayed rhythm prompt has a single owner and uses the shared pulse',async()=>{
  const ticks=[],strums=[],queue=[];
  let now=0, release;
  const Clock={unlock(){},ready:()=>new Promise(r=>{release=r}),now:()=>now,tick:t=>ticks.push(t),strum:(m,t)=>strums.push(t)};
  const st={api:{context:{get:()=>({tempo:117})}},run:{kind:'hear',stop(){this.prompt=null;}}};
  const fn=runInNewContext(part(play,'async function hrPlay(','function hrStart(')+'\nhrPlay',{
    st,window:{},document:{},Clock,smChords:()=>[],HR_CELLS:{q:[1],ee:[1,1]},setTimeout:(fn,ms)=>queue.push([fn,ms]),
  });
  const ask=()=>fn(['q','ee','q','ee'],{tempo:84});
  const first=ask();
  st.run.stop(); release('band');
  await first;
  assert.equal(queue.length,0);
  const next=ask();
  release('band'); await next;
  while(queue.length) {
    const [fn,ms]=queue.shift();
    now+=ms/1000; fn();
  }
  assert.equal(ticks.length,8);
  assert.equal(strums.length,6);
  assert.ok(Math.abs(ticks[1]-ticks[0]-60/117)<1e-8);
});

test('rhythm checkpoints recreate the questions and start at the next unanswered beat',()=>{
  const round=runInNewContext(part(play,'const HR_CELLS','/** A rhythm drawn')+'\n'+part(play,'function hrRound(','function hrAsk(')+'\nhrRound');
  const a=round(), b=round({level:a.level,seed:a.seed,answers:[true,false]});
  assert.equal(b.i,2);
  assert.deepEqual(a.qs,b.qs);
});

test('mic setup failure releases granted input and cancellation invalidates late grants',async()=>{
  const track={stops:0,stop(){this.stops++;}}, stream={getTracks:()=>[track]};
  const navigator={mediaDevices:{getUserMedia:async()=>stream}};
  const ctx={state:'running',createMediaStreamSource(){throw Error('graph failed');}};
  const window={IntervalBand:{transport:{ctx},unlock(){}},IntervalTunerCore:{}};
  const mic=runInNewContext(part(practice,'const Listen = (()','window.IVListen =')+'\nListen',
    {window,navigator,document:{},ivLate:async()=>{},clearInterval});
  assert.equal(await mic.start(),'error');
  assert.equal(track.stops,1);
  let grant;
  navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{grant=r});
  const pending=mic.start();
  await new Promise(r=>setImmediate(r));
  mic.stop(); grant(stream);
  assert.equal(await pending,'off');
  assert.equal(track.stops,2);
});

test('start-only landmarks never label an answer across four real instrument families',()=>{
  const sb={IL:{}}; sb.window=sb;
  runInNewContext(['dev/src/page/blocks/05-iv-instruments.js',...['theory','fingering','lenses','exercises'].map(k=>'dev/src/lenses/engine/'+k+'.js')].map(read).join('\n'),sb);
  const {T,F,Ex}=sb.IL;
  const core=read('dev/src/lenses/src/core.js'), atlas=read('dev/src/lenses/src/atlas.js');
  for(const [instrument,tuning,n] of [['guitar','standard',6],['bass','bassStandard',4],['ukulele','ukuleleHighG',4],['banjo','banjoOpenG',5]]){
    const raw=sb.IntervalInstruments.current({instrument,tuning});
    const tun=T.tuningFromApp({...raw,tuning:raw.midi,openSpellings:raw.tuning.notes.map(n=>T.parseNote(n).sp)});
    assert.equal(tun.n,n);
    const key=T.makeKey({letter:0,acc:0},'major');
    const m={key,tun,scope:'fingering',labels:'notes',dir:1,inst:{frets:tun.frets,openSpellings:tun.open.map(n=>T.spellPc(key,n)),strings:tun.n,midiAt:(s,f)=>T.midiAt(tun,s,f)}};
    m.atlas=F.atlas(m);
    m.fg=runInNewContext([part(atlas,'function atShapes(','function atChord('),
      part(core,'function resolveFg(','const harmonyKey'),
      part(core,'if (m.atlas.supported && !m.atlas.anchored)','m.fg = resolveFg('),
      'resolveFg(m)'].join('\n'),{m,FG:F,T});
    for(let seed=1;seed<=1000;seed++){
      const task=Ex.byId.E01.make(m,{support:2,seed,vary:0});
      const scene=task.scene(m,{picked:[]});
      assert.ok(!scene.notes.some(mark=>task.answers.some(a=>a.s===mark.s&&a.f===mark.f)),instrument+' '+seed);
    }
    assert.equal(Ex.byId.E14.make(m,{support:3,vary:0}).scene(m,{}).notes.length,0);
  }
});
