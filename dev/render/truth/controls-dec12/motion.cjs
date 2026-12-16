// Observe the actual tap, then sample the neck at fixed times from that strike.
// The audio clock and the rest of the page continue normally.
const { run, settle, checkLight, hash, refresh } = require('./probe.cjs');
const assert = require('node:assert/strict');
const key = name => '[data-k="'+name+'"]';

async function prepareJam(p) {
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, B=IntervalBand;
    const song=structuredClone(j.song());
    song.sections[0].chords=['I','IV','V','I'].map(r=>[B.chordOf(r)]);
    song.sections[0].bars=4;
    B.saveSong(B.songId,song);
    j.selectSection(0);
  });
  await p.click(key('jam-mode:write'));
  await settle(p);
  assert.deepEqual(await p.evaluate(()=>IVJam.snapshot().song.sections[0].chords.map(c=>c[0].root)),[0,5,7,0]);
  await p.evaluate(()=>{
    const audio=document.querySelector('.iv-jam').__jam.api.audio, play=audio.audition.bind(audio);
    study.calls=[];
    audio.audition=(notes,opts)=>{ study.calls.push(notes); return play(notes,opts); };
  });
}

async function sample(p, name, save, jam, theme) {
  await p.evaluate(()=>{ study.frames=[]; study.strikes=[]; });
  if (jam) {
    if (name==='Fm') await p.click(key('ivs-qual-min'));
    else await p.click(key('jam-bar-1'));
  } else {
    const point = await p.locator('.iv-at-neck g.k-tonic[data-id="4:1"]').evaluate(e=>{
      const r=e.querySelector('.udf-n-shape').getBoundingClientRect();
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    });
    await p.mouse.click(point.x,point.y);
    await p.mouse.move(1,1);
  }
  await p.waitForFunction(()=>{
    const start=study.strikes.at(-1)?.[0].at;
    return study.frames.some(f=>f.at>=start && f.notes.some(n=>n.I>0));
  },null,{timeout:7000});
  await settle(p);
  const input=await p.evaluate(()=>{
    const s=study.board;
    return {strike:study.strikes.at(-1),calls:study.calls?.at(-1),count:study.strikes.length,
      frames:study.frames.filter(f=>f.at>=study.strikes.at(-1)[0].at && f.notes.some(n=>n.I>0)).slice(0,5),
      strings:Array.from(s.host.querySelectorAll('.udf-string'),e=>e.getBoundingClientRect().y)};
  });
  if (jam) {
    // fitRange can pan the board after the CSS entry animation finishes.
    // Pin the comparison to the nut after observing the unmodified event.
    await p.waitForFunction(()=>{
      const s=study.board, x=s.area.getBoundingClientRect().left;
      if (x!==study.lastX) { study.lastX=x; study.moved=performance.now(); }
      return performance.now()-study.moved>450;
    });
    const camera=await p.evaluate(()=>{
      const j=document.querySelector('.iv-jam').__jam, b=j.board;
      const pos=j.position(), before=[b.fw,b.geometry.length,b.scroller.scrollLeft];
      // camPut skips the final adjustment when the remaining change is
      // smaller than .01. zoomBy applies the exact fitted width.
      b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
      b.scroller.scrollTo({left:0,behavior:'instant'});
      return {before,after:[b.fw,b.geometry.length,b.scroller.scrollLeft],range:[pos.lo,pos.hi]};
    });
    input.camera=camera;
    await settle(p);
  }
  await refresh(p);
  assert.equal(input.count,1);
  assert(input.frames.length && input.frames.every(checkLight));
  assert.equal(input.strings.length,6);
  if (jam) {
    assert.deepEqual([...new Set(input.calls.map(m=>m%12))].sort((a,b)=>a-b),[0,5,name==='F'?9:8]);
    assert(input.strike.some(n=>n.midi%12===(name==='F'?9:8)));
  } else assert.deepEqual(input.strike.map(n=>n.id),['4:1']);
  // Re-play just this event on the same settled geometry. Preserve the emitted
  // per-string offsets. Each pluck rings out with its own exponential decay.
  const geom = await p.evaluate(strike=>{
    const s=study.board;
    const lights=s.lights;
    s.hand=s.hov=null;
    s.t0.clear(); s.tOff.clear(); s.amp.clear(); s.tau.clear();
    s.lights=function(){return lights.call(this,study.time);};
    study.unfreeze=()=>{s.lights=lights; s.t0.clear(); s.amp.clear(); s.tau.clear();};
    study.origin=strike[0].at;
    study.time=study.origin-1;
    const box=s.box.getBoundingClientRect();
    return strike.map(({id})=>{
      const k=s.marks.find(k=>k.id===id),r=k.shapeEl.getBoundingClientRect();
      return {id,label:k.el.dataset.label,x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,
        visible:r.left>=box.left && r.right<=box.right && r.top>=0 && r.bottom<=innerHeight};
    });
  },input.strike);
  const target=geom.find((g,i)=>g.visible && (!jam || input.strike[i].midi%12===(name==='F'?9:8)));
  assert(target,'The sounding change must be on screen');
  if (jam) assert(Math.abs(geom[0].x-266.3)<0.01,'Jam camera changed '+geom[0].x+' '+JSON.stringify(input.camera));
  assert.equal(target.label,name==='F'?'A':name==='Fm'?'A♭':'C');
  const offset=input.strike.find(n=>n.id===target.id).at-input.strike[0].at;
  const clip={x:jam?90:Math.round(target.x)-110,y:Math.round(target.y)-64,width:220,height:128};
  const prefix=theme+'-'+name+'-';
  const frames=[];
  for (const ms of [-1,24,180,600,1400,6500]) {
    await p.evaluate(({ms,strike,offset})=>{
      const s=study.board;
      if (ms===24) for (const {id,at,amp,tau} of strike) {
        s.t0.set(id,at); s.amp.set(id,amp); s.tau.set(id,tau); s.tapIds.add(id);
      }
      study.time=study.origin+ms+(ms<0?0:offset);
      study.frames=[];
      s.valid=null;
      s.schedule(false);
    },{ms,strike:input.strike,offset});
    await p.waitForFunction(()=>study.frames.length>0);
    const frame = await p.evaluate(()=>study.frames.at(-1));
    assert(checkLight(frame));
    if(jam) assert.deepEqual(frame.vp,[64,192,412,749]);
    assert.equal(frame.notes.some(n=>n.I>0),ms>=0 && ms<6500);
    if(ms===180) {
      const note=frame.notes.find(n=>n.id===target.id);
      const event=input.strike.find(n=>n.id===target.id);
      assert(Math.abs(note.lift-8*event.amp*(1-Math.exp(-.18/.04))*Math.exp(-.18/(event.tau*1.2)))<1e-5);
      console.log(theme,name,target.label,offset,note.lift);
      const full=await p.screenshot();
      frame.full={file:prefix+'full.png',hash:save(prefix+'full.png',full)};
    }
    const file=prefix+(ms<0?'rest':ms)+'.png';
    const png=await p.screenshot({clip});
    frames.push({...frame,ms,file,hash:save(file,png)});
    if(ms===180) assert.equal(hash(await p.screenshot({clip})),hash(png),'fixed-time repeat');
  }
  assert.equal(frames[0].hash,frames.at(-1).hash,'settled rest');
  assert.notEqual(frames[0].hash,frames[2].hash);
  await p.evaluate(()=>study.unfreeze());
  return {name,clip,input,geom,target:target.id,offset,frames};
}

run(async (open,save)=>{
  const cases=[];
  for(const jam of [true,false]) for(const theme of ['light','dark']) {
    const p=await open({jam,theme});
    if(jam) await prepareJam(p);
    const scenes=[];
    for(const name of jam?['F','Fm']:['C']) {
      scenes.push(await sample(p,name,save,jam,theme));
    }
    cases.push({theme,viewport:p.viewportSize(),dpr:await p.evaluate(()=>devicePixelRatio),
      tier:await p.evaluate(()=>IntervalQuality.tier('visual')),scenes});
    await p.close();
  }
  return cases;
}).catch(e=>{console.error(e);process.exitCode=1;});
