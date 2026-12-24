// Disposable Chrome profiles only. Recover edits through real controls and reloads.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
let browser,server,base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl','--autoplay-policy=no-user-gesture-required']});
});
after(async()=>{await browser?.close();server?.kill();});
const key=(p,k)=>p.locator('[data-k="'+k+'"]');
const ready=p=>p.waitForFunction(()=>!!window.IVJam?.snapshot()?.song);
const reload=async p=>{await p.evaluate(()=>IntervalBand.settled());await p.reload({waitUntil:'domcontentloaded'});await ready(p);};
async function fresh(t){
  const ctx=await browser.newContext({permissions:[]}), p=await ctx.newPage(), errors=[];
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[]);});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await ready(p);
  await p.evaluate(async()=>{
    const j=document.querySelector('.iv-jam').__jam, B=IntervalBand;
    const song=structuredClone(j.song());
    song.title='Verse';
    song.edited=true;
    song.sections=[{...song.sections[0],bars:4,chords:['I','IV','V','I'].map(t=>[B.chordOf(t)])}];
    B.saveSong(B.songId,song);
    j.selectSection(0);
    await B.settled();
  });
  return p;
}
test('old pin preserves live edits and Undo, explicit recovery keeps both after restart',async t=>{
  const p=await fresh(t);
  await p.evaluate(()=>location.hash='#/stand');
  await key(p,'stand-guide').waitFor();
  await p.evaluate(()=>location.hash='#/jam');
  await p.locator('.iv-place:not([hidden]) .iv-st-pinbtn:visible').first().click();
  const id=await p.evaluate(async()=>{
    const j=document.querySelector('.iv-jam').__jam;
    j.editSong(s=>{s.title='Edited';s.sections[0].chords[1][0].q='min';});
    await IntervalBand.settled();
    location.hash='#/stand';
    return IntervalBand.songId;
  });
  await p.locator('.iv-sth-pins [data-pin]:not([data-pin=""]):visible').first().click();
  await key(p,'jam-pin-copy').waitFor();
  assert.deepEqual(await p.evaluate(()=>[IVJam.snapshot().song.title,document.querySelector('.iv-jam').__jam.songUndo.length,IntervalBand.playing]),['Edited',1,false]);
  await key(p,'jam-pin-copy').click();
  await p.waitForFunction(id=>IntervalBand.songId!==id,id);
  await reload(p);
  assert.deepEqual(await p.evaluate(id=>[IVJam.snapshot().song.title,IntervalBand.songs[id].title,IntervalBand.songs[id].sections[0].chords[1][0].q],id),['Verse','Edited','min']);
});
test('version of B from A opens a copy with its beat, Undo reselects A without rewriting B',async t=>{
  const p=await fresh(t);
  const state=await p.evaluate(async()=>{
    const B=IntervalBand,j=document.querySelector('.iv-jam').__jam, b=B.songId;
    const rhythm={name:'Foot',meter:'4/4',bars:1,steps:16,lanes:{K:{s:'x...x...x...x...'}}};
    B.saveBeat('beatB',rhythm); B.useBeat('beatB');
    j.editSong(s=>{s.beatId='beatB';s.sections[0].beat='beatB';s.patterns={beatB:{...rhythm,lanes:{K:{s:'x...............'}}}};});
    await B.settled();
    const snap=IVJam.snapshot();
    j.editSong(s=>{s.title='Revised';s.sections[0].chords[1][0].q='min';});
    B.deleteBeat('beatB');
    await B.settled();
    const a=await B.commitPreview({...snap.song,title:'Another',beatId:null});
    j.openSong(a);
    await B.settled();
    if(!await j.openVersion(snap)) throw Error('Could not open the saved version');
    await B.settled();
    const copy=B.songId, k=B.prefs.beatId, song=B.buildSong(j.song(),{});
    const pattern=song.patterns[song.sections[0].beat].lanes.K.s;
    j.undoAny();
    return {a,b,copy,k,pattern};
  });
  assert.notEqual(state.copy,state.b);
  assert.notEqual(state.k,'beatB');
  assert.equal(state.pattern,'x...x...x...x...');
  await reload(p);
  assert.deepEqual(await p.evaluate(({b,copy,k})=>[IntervalBand.songId,IntervalBand.songs[b].title,IntervalBand.songs[b].sections[0].chords[1][0].q,IntervalBand.songs[copy].title,IntervalBand.prefs.beats[k].name],state),[state.a,'Revised','min','Verse','Foot']);
});
test('chord Undo preserves a subsequent transposition, meter Undo synchronizes the stored and displayed meter',async t=>{
  const p=await fresh(t);
  const check=()=>p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, c=j.api.context.get(),s=j.song();
    return [s.key.tonic,j.tonicName(c.tonic),s.tempo,c.tempo,s.meter,c.meter.n,s.sections[0].chords[1][0].q];
  });
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    j.editSong(s=>s.sections[0].chords[1][0].q='min');
    j.api.context.set({tonic:{letter:1,acc:0},tempo:137});
    j.undoAny();j.setMeter('3/4');j.undoAny();
  });
  const expected=['D','D',137,137,'4/4',4,'maj'];
  assert.deepEqual(await check(),expected);
  await reload(p);
  assert.deepEqual(await check(),expected);
});
test('draft file survives a lost tab, rejects invalid imports, saves independently of the working song',async t=>{
  const source=await fresh(t);
  await key(source,'ivs-song').click();
  await source.evaluate(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k==='interval.trackBrowser.v1')throw new DOMException('Test','QuotaExceededError');
      return write.call(this,k,v);
    };
  });
  await key(source,'ivtb-save-ver').click();
  const [download]=await Promise.all([source.waitForEvent('download'),key(source,'ivtb-export-draft').click()]);
  const buffer=fs.readFileSync(await download.path());
  await source.close();
  const p=await fresh(t), id=await p.evaluate(()=>IntervalBand.songId);
  await key(p,'ivs-song').click();
  await key(p,'ivtb-qtab-versions').click();
  const upload=buffer=>key(p,'ivtb-import').setInputFiles({name:'saved.json',mimeType:'application/json',buffer});
  const bad=JSON.parse(buffer);
  bad.draft.snap.song.sections[0].chords[0]=[null,null,null,null,null];
  await upload(Buffer.from(JSON.stringify(bad)));
  await key(p,'ivtb-import-status').filter({hasText:/more than four chords/i}).waitFor();
  assert.equal(await p.locator('[data-k^="ivtb-ver-ver-"]').count(),0);
  await upload(buffer);
  await p.locator('[data-k^="ivtb-ver-ver-"]').first().click();
  await p.waitForFunction(id=>IntervalBand.songId!==id,id);
  await reload(p);
  assert.deepEqual(await p.evaluate(()=>IVJam.snapshot().song),JSON.parse(buffer).draft.snap.song);
  assert.equal(await p.evaluate(id=>IntervalBand.songs[id].title,id),'Verse');
});
test('reject unsupported nested versions, checkpoints, saved handoffs and incomplete practice levels before staging',async t=>{
  const p=await fresh(t);
  assert.deepEqual(await p.evaluate(()=>{
    const S=IntervalStore, song={sections:[{roman:'I V/7,vi,IV,ii,V'}]}, before=S.exportAll().keys;
    const cases=[['trackBrowser.v1',{versions:[{snap:{song}}]}],['stand.v1',{checkpoint:{jam:{song}}}],
      ['stand.v1',{pins:[{jam:{song}}]}],['jam.v1',{keptFrom:{snap:{song}}}],['practice.v3',{x:{a:{lv:1}}}]];
    const errors=cases.filter(([key,obj])=>{
      const b={app:'interval',format:1,keys:{['interval.'+key]:JSON.stringify(obj)}};
      return S.read(JSON.stringify(b)).ok||S.stage(b);
    });
    return [errors.length,JSON.stringify(before)===JSON.stringify(S.exportAll().keys)];
  }),[0,true]);
});
test('both halves and later bars stay addressable, and performed cues cross section boundaries',async t=>{
  const p=await fresh(t);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    j.editSong(s=>{const sec=s.sections[0]; sec.chords[1].push(IntervalBand.chordOf('iv'));sec.bars=12;
      while(sec.chords.length<12)sec.chords.push([IntervalBand.chordOf('I')]);});
    j.openCirclePopover();
  });
  assert.match(await key(p,'jam-cf-bar-2').innerText(),/3 · V/);
  assert.match(await key(p,'jam-cf-bar-11').innerText(),/12 · I/);
  await key(p,'jam-cf-bar-1-1').click();
  await key(p,'jam-cf-sub-bVII').click();
  await key(p,'jam-circle-apply').click();
  assert.deepEqual(await p.evaluate(()=>document.querySelector('.iv-jam').__jam.form().full.slice(0,4)),['I','IV','bVII','V']);
  await p.addScriptTag({url:base+'music-brain.js'});
  const result=await p.evaluate(()=>{
    const B=IntervalBand,j=document.querySelector('.iv-jam').__jam;
    j.editSong(s=>{
      const section=(name,list)=>({...s.sections[0],name,bars:list.length,chords:list.map(t=>[B.chordOf(t)])});
      s.sections=[section('A',['I','IV','V','I']),section('B',['vi','ii'])];
    });
    j.setRepeat('song'); B.setSpice(2); j.render();
    const tokens=B.soundingTokens(j.song(),0),ctx=j.api.context.get();
    return {written:j.form().full,actual:j.names(),expected:B.changeNames(tokens,ctx.tonic,ctx.scale),
      next:j.nextReading(3,j.nextChange(3))?.chord.symbol,end:B.changeNames(B.soundingTokens(j.song(),1),ctx.tonic,ctx.scale)[0]};
  });
  assert.deepEqual(result.written,['I','IV','V','I']);
  assert.deepEqual(result.actual,result.expected);
  assert.equal(result.next,result.end);
});
test('a quality edit explains the changed third separately from the next chord',async t=>{
  const p=await fresh(t);
  await key(p,'jam-mode:write').click();
  await key(p,'jam-bar-1').click();
  await key(p,'ivs-qual-min').click();
  await p.getByText(/A sinks to A♭/).first().waitFor();
  assert.equal(await p.evaluate(()=>IVJam.snapshot().song.sections[0].chords[1][0].q),'min');
});
test('a successful score strum never flashes a second attack on the occupied melody string',async t=>{
  const p=await fresh(t);
  const result=await p.evaluate(async()=>{
    const j=document.querySelector('.iv-jam').__jam,B=IntervalBand,steps=[],notes=[],played=[];
    const saved=B.strum;
    B.strum=midis=>{played.push(...midis);return true;};
    addEventListener('ivl-notes',e=>{if(e.detail.src==='score')notes.push(...e.detail.midis);});
    const events=[{str:2,midi:55,at:0,len:1},...[45,50,54].map((midi,str)=>({str,midi,at:0.5,len:0.25}))];
    await new Promise(resolve=>j.api.audio.playScore(events,{tempo:120,onStep:(v,dur)=>steps.push([v.midi,dur]),onDone:resolve}));
    B.strum=saved;
    return {steps,notes,played};
  });
  assert.deepEqual(result.played,[45,50]);
  assert.deepEqual(result.notes.sort(),[45,50,55]);
  assert.deepEqual(result.steps.sort(),[[45,0.25],[50,0.25],[55,0.55]]);
});
