const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},acceptDownloads:true});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected network request')});
  await p.addInitScript(()=>{
    const Real=window.AudioContext;
    window.AudioContext=class Probe extends Real{
      constructor(...args){
        super(...args);
        const fn=this.createDynamicsCompressor.bind(this);
        this.createDynamicsCompressor=()=>{
          const node=fn(),analyzer=this.createAnalyser();node.connect(analyzer);
          window.level=()=>{const d=new Float32Array(2048);analyzer.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))};
          return node;
        }
      }
    };
  });
  p.setDefaultTimeout(3500);
  const field=k=>p.locator('[data-input="'+k+'"]').first();
  const btn=k=>p.locator('[data-do="'+k+'"]').first();
  const act=k=>btn(k).click();
  const select=(k,v)=>field(k).selectOption(v);
  const submit=()=>p.locator('dialog [type=submit]').click();
  const eq=async (expression,result)=>assert.deepEqual(await p.evaluate(expression),result,expression);
  const hit=async k=>{
    const error=await btn(k).evaluate(b=>{
      const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(!b.contains(top))return {width:innerWidth,height:innerHeight,mode:ui.mode,tab:ui.tab,rect:r.toJSON(),coveredBy:top?.className};
    });
    assert(!error,'unreachable '+k+' '+JSON.stringify(error));
  };
  const resize=async(width,height)=>{
    await p.setViewportSize({width,height});
    // Let the responsive layout replace its controls before measuring their centres.
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  };
  await p.goto(url);
  await eq('label(song,active())','F');
  await act('pad:7');await eq('[ui.bi,label(song,active()),undo.length]',[1,'Fm',1]);
  await eq('toneNames(song,active())',['F','Ab','C']);
  await p.waitForFunction(()=>window.level&&level()>.001);
  await act('pad:7');await eq('undo.length',1);await act('compare');
  await act('undo');await eq('label(song,active())','F');
  await act('redo');await eq('label(song,active())','Fm');
  await act('pad:3');await select('quality','m');await eq('[ui.bi,label(song,active())]',[1,'Fm']);
  console.log('Stay, F to Fm by both paths, audible signal, no-op, compare, undo, redo');
  await act('chord:0:0:0');await act('advance');
  for(const j of [0,5,1,4])await act('pad:'+j);
  await eq('[ui.bi,current().bars.map(b=>symbol(song,b.chords[0]))]',[3,['C','Am','Dm','G']]);
  await act('advance');
  await act('split');await act('split');await act('split');await eq('selected().chords.length',4);
  await act('tab:Section');await eq('document.querySelectorAll(".bar-option b")[3].textContent','G · G · G · G');
  await act('tab:Chords');await act('type');await p.fill('textarea','Dblah');await submit();
  await eq('sheet.open&&selected().chords.length===4',true);await p.fill('textarea','F#m7/C#');await submit();
  await act('key');await act('tonic:2');await submit();
  await eq('[song.key,symbol(song,active())]',[2,'G#m7/D#']);
  await act('undo');await eq('symbol(song,active())','F#m7/C#');
  await act('progs');await act('review:6');await eq('sheet.querySelector("select").value','insert');
  await submit();await eq('[ui.si,current().bars.length,song.sections.length]',[1,12,4]);await act('undo');
  console.log('Auto-advance boundary, split parity, invalid input, slash chord, key, safe progression');
  await act('copy:0');await act('move:1');await eq('ui.si',2);
  await act('renameSection');await p.fill('dialog input','Lift');await submit();
  await act('newBar');await act('removeBar');await act('saveProgression');await submit();
  await act('chord:2:0:0');await act('pad:1');await eq('song.sections[0].bars[0].chords[0].r',0);
  await act('beat:2');await select('drumPreset','Half time');await act('hit:K:0');await act('accent');await act('hit:S:2');
  await eq('current().beat.rows.S[2]',2);await act('saveBeat');await submit();
  await act('rhythm:2:2');await select('drumPreset','Down the toms');await act('hit:T:4');await act('saveBeat');await submit();
  await eq('selected().fill.rows.T[4]',2);await act('lastFill');await act('noFill');
  await eq('current().bars[3].fill.rows.T[4]',2);
  await act('meter');await select('meter','6/8');await submit();
  await eq('validate(song).sections[2].bars[3].fill.rows.T.length',6);await act('undo');
  await act('tab:Band');await select('voice:0','strings');await act('localMute:1');await act('part:2');
  await act('paint:3');await act('partStep:1');await act('savePart');await submit();
  await eq('current().parts[2].steps[1]',4);
  await act('mode:Studio');await act('solo:1');await act('mute:2');await act('mode:Play');
  await eq('audio.soloIndex',-1);
  console.log('Section copy, reorder, edits, custom beat, fill, meter undo, parts, mix');
  await act('loop');await act('loopMode:bar');await act('play');
  await p.waitForFunction(()=>audio.head?.step>=1&&level()>.001);await eq('audio.head.si',2);
  await act('mode:Write');await eq('audio.running',true);await act('play');await eq('audio.running',false);
  await act('file');await act('save');await submit();await p.reload();
  await eq('[versions.length,shelf.length,song.sections[2].name,song.band[0].voice]',[1,4,'Lift','strings']);
  await act('file');await act('new');await act('blank');await eq('active()',null);
  await act('file');await act('versions');await act('open:0');await eq('song.sections[2].name','Lift');
  async function exportFile(k){
    await act('file');const [download]=await Promise.all([p.waitForEvent('download'),act(k)]);
    return fs.readFileSync(await download.path());
  }
  const midi=await exportFile('exportMidi');
  assert.equal(midi.toString('ascii',0,4),'MThd');
  const json=await exportFile('exportSong');assert.equal(JSON.parse(json).song.sections[2].name,'Lift');
  await act('file');await field('upload').setInputFiles({name:'song.json',mimeType:'application/json',buffer:json});
  await p.waitForFunction(()=>!sheet.open);
  console.log('Loop position, live mode switch, stop, reload, versions, MIDI and song roundtrip');
  await act('tab:Band');await act('design:0');
  await select('shape','glass');
  await p.locator('.synth [data-input="brightness"]').press('ArrowRight');
  await act('patchHear');await p.waitForFunction(()=>level()>.002);
  await p.fill('dialog input[name=patch]','Copper bell');await submit();
  await eq('[song.band[0].voice,song.band[0].patch.brightness,song.band[0].patch.name,shelf.length]',['custom',69,'Copper bell',5]);
  await p.reload();
  await eq('validate(song).band[0].patch.name','Copper bell');
  await act('tab:Band');
  await select('voice:1',await p.evaluate(()=> 'sound'+shelf[0].id));
  await eq('song.band[1].patch.shape','glass');
  await act('play');await p.waitForFunction(()=>audio.head?.step>=1&&level()>.001);await act('play');
  await act('mode:Studio');await eq('midiFile(song).length>100',true);
  console.log('Waveform, attack, preset save, reuse and playback after reload');
  console.log(await p.evaluate(()=>{
    let cases=0;
    for(const meter of Object.keys(meters)){
      for(let n=1;n<=4;n++){
        const s=initial();changeMeter(s,meter);
        const sec=s.sections[0];
        const bar=sec.bars[0];bar.chords=sequence(s,'C G/B Fm Dm7').flat().slice(0,n);
        const starts=bar.chords.map((_,i)=>startOf(s,n,i));
        if(new Set(starts).size!==n||starts.at(-1)>=lengthOf(s))throw Error('Timing');
        const reference=planBar(s,sec,bar);
        for(let key=0;key<12;key++){
          s.key=key;
          const events=planBar(s,sec,bar);
          if(events.length!==reference.length)throw Error('Event count');
          for(const [i,e] of events.entries()){
            const prev=reference[i];
            if(!(e.duration>0&&e.step<lengthOf(s)))throw Error('Duration');
            if(e.track===3&&JSON.stringify(e)!==JSON.stringify(prev))throw Error('Drum changed');
            if(e.track===2&&mod(e.note-prev.note)!==key)throw Error('Bass pitch');
          }
          for(const [index,c] of bar.chords.entries()){
            for(const tr of [0,1,2]){
              const eventSet=events.filter(e=>e.track===tr&&e.step>=starts[index]&&e.step<(starts[index+1]??lengthOf(s)));
              const legal=tr===2&&c.b!==null?[...qualities[c.q].map(d=>mod(key+c.r+d)),mod(key+c.b)]:qualities[c.q].map(d=>mod(key+c.r+d));
              if(eventSet.some(e=>!legal.includes(mod(e.note))))throw Error('Pitched note '+key+' '+tr);
            }
          }
          cases++;
        }
      }
    }
    return cases+' meter × split × key event checks';
  }));
  await p.evaluate(()=>install(initial()));
  for(const [width,height] of [[320,568],[390,844],[412,749],[808,325],[820,1180],[1024,768],[1366,768],[1440,900],[1920,1080],[2560,1080],[3440,1440]]){
    await resize(width,height);
    for(const action of ['tab:Chords','tab:Section','tab:Band','part:0','tab:Drums','mode:Play','mode:Studio']){
      const issues=await p.evaluate(act=>{
        dispatch(act);
        const items=[document.documentElement,...document.querySelectorAll('#top,#page,.inspector,.drum-grid,.bar,#dock,.pads,.field')];
        return items.filter(el=>el.scrollWidth-el.clientWidth>2).map(el=>[el.className||el.id,el.scrollWidth,el.clientWidth]);
      },action);
      if(issues.length)errors.push([width,height,action,issues]);
      await hit('play');
    }
  }
  for(const [width,height] of [[320,568],[390,844],[412,749],[808,325],[1366,768]]){
    await resize(width,height);
    await p.evaluate(()=>{window.scrollTo(0,0);dispatch('tab:Chords')});
    for(let j=0;j<8;j++)await hit('pad:'+j);
  }
  await p.setViewportSize({width:1366,height:768});
  for(const route of ['Section','Band','Drums','Play','Studio','Chords']){
    await p.goto(url+'#'+route);await p.waitForFunction(r=>ui.mode===r||ui.mode==='Write'&&ui.tab===r,route);
  }
  const wav=await exportFile('exportWav');
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert.equal(wav.readUInt32LE(24),44100);
  assert.equal(wav.length,44+32*44100*4);
  let peak=0;for(let i=44;i<wav.length;i+=2)peak=Math.max(peak,Math.abs(wav.readInt16LE(i)));
  assert(peak>1000&&peak<32767);
  console.log('Five pad layouts, six menu routes, stereo WAV, peak '+(peak/32768).toFixed(3));
  assert.deepEqual(errors,[]);
  console.log('11 viewports × 7 panels, Play hit targets, no page errors or remote requests');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
