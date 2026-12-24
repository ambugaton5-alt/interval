// Run after build.cjs and capture.cjs. All activity is local to a fresh Chrome context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=file=>pathToFileURL(path.join(__dirname,file)).href;
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const errors=[];
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(4000);
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    p.on('requestfailed',req=>{
      // Chrome ends the WAV read once preload=metadata is satisfied. Check decoded playback below.
      if(req.resourceType()==='media'&&req.failure()?.errorText==='net::ERR_ABORTED')return;
      errors.push([req.url().slice(0,155),req.failure()?.errorText]);
    });
    const act=k=>p.locator('[data-do="'+k+'"]').first().click();
    const key=k=>p.keyboard.press(k);
    const eq=async (s,r)=>assert.deepEqual(await p.evaluate(s),r,s);
    const size=(width,height)=>p.setViewportSize({width,height});
    await p.goto(url('Menu.html'));
    await p.evaluate(()=>document.fonts.ready);
    await p.locator('audio').evaluate(a=>a.play());
    await p.waitForFunction(()=>{const a=document.querySelector('audio');return !a.error&&a.duration===32&&a.currentTime>.08});
    await p.locator('audio').evaluate(a=>a.pause());
    const links=[];
    for(const [w,h,form] of [[1440,900,'desktop'],[320,568,'phone']]){
      await size(w,h);await p.locator('#'+form).click();
      const buttons=p.locator('#tree button');
      assert.equal(await buttons.count(),9);
      for(const b of await buttons.all()){
        await b.click();
        const link=await p.locator('#direct').getAttribute('href');
        await p.locator('#capture').evaluate(img=>img.decode());
        await eq('document.documentElement.scrollWidth<=innerWidth',true);
        await eq('capture.naturalWidth>800',form==='desktop');
        if(form==='desktop')links.push(link);
        if(link.endsWith('#Beat')){
          await p.locator('#fill').click();
          await p.locator('#capture').evaluate(img=>img.decode());
          await eq('capture.naturalWidth>800',form==='desktop');
          if(form==='desktop')links.push(await p.locator('#direct').getAttribute('href'));
          await p.locator('#beat').click();
        }
      }
    }
    assert.equal(new Set(links).size,10);
    for(const link of links){
      const route=link.split('#')[1];
      await p.goto(url(link.split('#')[0])+'#'+route);
      await p.waitForFunction(r=>sheet.open?sheet.querySelector('h2').textContent===r:
        ui.mode===r||ui.mode==='Write'&&(ui.tab===r||ui.tab==='Drums'&&r===(ui.fill?'Fill':'Beat')),route);
    }
    console.log('Menu map · all 20 screen previews and 10 live links');
    await size(1440,900);await p.goto(url('index.html'));await p.reload();
    await p.evaluate(()=>document.fonts.ready);
    const original=await p.evaluate(()=>JSON.stringify(song));
    await act('file');await act('rename');
    await eq('document.activeElement.name','name');
    await p.locator('dialog [data-do=file]').click();
    await eq('sheet.dataset.view','file');
    await key('Escape');await eq('document.activeElement.dataset.do','file');
    await act('options');await act('paper:night');await act('pref:advance');await act('pref:roles');
    await act('about');await p.locator('dialog [data-do=options]').click();await key('Escape');
    await p.reload();
    await eq('[document.body.dataset.theme,ui.advance,ui.roles,getComputedStyle(document.querySelector(".function")).visibility]',['night',true,false,'hidden']);
    await act('options');await act('paper:auto');await p.emulateMedia({colorScheme:'light'});
    await p.waitForFunction(()=>document.body.dataset.theme==='day');
    await p.emulateMedia({colorScheme:'dark'});
    await p.waitForFunction(()=>document.body.dataset.theme==='night');
    await act('paper:day');await act('pref:advance');await act('pref:roles');await act('close');
    await eq('JSON.stringify(song)',original);
    console.log('Song and Options · Back, Escape, preferences, OS theme and draft preservation');
    await key('/');await eq('document.activeElement.type','search');
    const search=p.locator('.finder input');
    await search.fill('Bar 2');await eq('matches.map(x=>x.name)',['F','G','G7']);
    await key('ArrowDown');await key('ArrowDown');await key('Enter');
    await eq('[ui.si,ui.bi,ui.tab]',[1,1,'Chords']);
    await key('Control+k');await search.fill('Fm');await key('Enter');
    await eq('[ui.si,ui.bi,label(song,active())]',[2,2,'Fm']);
    await act('mode:Studio');await act('find');await search.fill('Verse Bar 2');await key('Enter');
    await eq('[ui.mode,ui.tab,ui.si,ui.bi]',['Write','Chords',0,1]);
    await key('/');await search.fill('---xyz');await key('Enter');
    await eq('sheet.open&&matches.length===0',true);await key('Escape');
    await eq('sheet.open',false);
    await act('find');await search.fill('fill');await key('Enter');
    await eq('[ui.tab,ui.fill]',['Drums',true]);
    await key('/');await search.fill('transpose');await key('Enter');
    await eq('sheet.querySelector("h2").textContent','Song key');await key('Escape');
    await eq('JSON.stringify(song)',original);
    await act('play');await p.waitForFunction(()=>audio.head);
    await act('bpm:1');await eq('[song.tempo,audio.running]',[97,true]);
    await act('bpm:-1');await eq('[song.tempo,audio.running]',[96,true]);
    await act('options');await act('stopMenu');await eq('[sheet.open,audio.running]',[true,false]);await key('Escape');
    await act('tempo');await p.fill('dialog input','220');await key('Enter');
    await eq('document.querySelector("[data-do=\'bpm:1\']").disabled',true);
    await act('undo');await eq('song.tempo',96);
    console.log('Find · / and Ctrl+K, arrows, no results, chord, section, tool, live tempo, stop and undo');
    await act('chord:0:1:0');
    const frets=()=>p.locator('.bar.chosen .fw-chart').getAttribute('data-frets');
    assert.equal(await frets(),',,3,2,1,1');
    await act('pad:7');assert.equal(await frets(),',,3,1,1,1');
    await act('undo');assert.equal(await frets(),',,3,2,1,1');
    const shapes=await p.evaluate(()=>{
      const k=song.key;let n=0;
      for(let i=0;i<12;i++){
        song.key=i;
        for(const q of Object.keys(qualities)){
          const v=grip(chord(0,q));
          if(!v||v.simplified)throw Error('Missing chart for '+i+' '+q);
          n++;
        }
      }
      song.key=k;return n;
    });
    console.log('Matched F and Fm shapes,',shapes,'root and quality charts');
    await act('beat:0');await act('clearDrums');
    const before=await p.evaluate(()=>undo.length);
    const point=async n=>{
      const a=await p.locator('[data-do="hit:S:'+n+'"]').boundingBox();
      return [a.x+a.width/2,a.y+a.height/2];
    };
    await p.mouse.move(...await point(0));await p.mouse.down();
    await p.mouse.move(...await point(10),{steps:6});await p.mouse.up();
    await eq('[undo.length,current().beat.rows.S.join("")]',[before+1,'1111111111100000']);
    await act('undo');await eq('current().beat.rows.S.join("")','0000000000000000');
    await act('hit:K:1');await key('ArrowDown');await key('Shift+Space');
    await eq('[document.activeElement.dataset.do,current().beat.rows.S[1]]',['hit:S:1',2]);
    assert.equal(await p.locator('.drum-grid button.step[tabindex="0"]').count(),1);
    await key('End');await key('ArrowUp');await eq('document.activeElement.dataset.do','hit:K:15');
    await key('Home');await eq('document.activeElement.dataset.do','hit:K:0');
    await act('undo');await act('undo');await act('undo');
    await eq('JSON.stringify(song)',original);
    console.log('Drum stroke, undo, arrow keys, Home, End and Shift+Space');
    const metersChecked=await p.evaluate(()=>{
      const orig=copy(song);let n=0;
      for(const [m,info] of Object.entries(meters)){
        changeMeter(song,m);ui.bi=3;ui.si=0;ui.fill=true;render();
        if($$('.ivj-count-cell').length!==info.beats)throw Error('Beat count '+m);
        const edited=$$('.bar.chosen .ivb-s i').map(e=>Number(e.className.slice(-1)));
        const actual=Array.from({length:lengthOf(song)},(_,step)=>Math.max(...Object.keys(lanes).map(k=>hit(current(),selected(),k,step))));
        if(edited.join()!==actual.join())throw Error('Rhythm '+m);
        for(let step=0;step<lengthOf(song);step++){
          paintTime({si:0,bi:3,step,time:0},0);
          const beat=Math.floor(step/info.unit);
          if($$('.bar.chosen .ivb-s').indexOf($('.ivb-s.is-now'))!==beat||
            $('.ivj-count-cell.is-now').textContent!==String(beat+1)||
            $('.count-step.lit').dataset.step!==String(step))throw Error('Beat mismatch '+m+' at '+step);
          n++;
        }
      }
      song=orig;ui.bi=1;render();return n;
    });
    console.log('All',metersChecked,'steps in four meters match fill, chord, counter and drum column');
    await p.evaluate(()=>{
      song.title='W'.repeat(44);song.key=6;song.minor=true;song.tempo=220;
      const sec=song.sections[0];sec.name=song.title;sec.beat.name=sec.name;sec.parts[1].name=sec.name;
      sec.bars[0].chords=[chord(1,'m7',11)];
      sec.bars[1].chords=[chord(6,'maj7'),chord(10,'sus4')];
      sec.bars[2].chords=[chord(1,'m',11),chord(7,'sus4')];
      sec.bars[3].chords=[chord(10,'m7',10),chord(8,'sus4',11),chord(10,'dim',10),chord(11,'maj7',6)];
      ui.loop='section';render();
    });
    for(const w of [320,360,375,390,412,600,601,761,808,820,900,901,920,1024,1161,1366,1440]){
      await size(w,w===320?568:w===808?325:768);
      const issues=await p.evaluate(()=>{
        const problems=[];
        const check=(act,query)=>{
          for(const node of $$(query))if(node.scrollWidth>node.clientWidth+2)
            problems.push([innerWidth,act,node.id||node.className,node.scrollWidth-node.clientWidth]);
        };
        for(const action of ['tab:Chords','tab:Band','part:1','tab:Section','tab:Drums','mode:Play','mode:Studio']){
          dispatch(action);
          check(action,'html,main,#dock,.bar,.inspector,#top,.part-link,.secname,.feel,#panel,#page,.drum-grid,.switch,.loop');
        }
        for(const action of ['file','options','find']){
          dispatch(action);
          check(action,'dialog,dialog .body');
          sheet.close();
        }
        return problems;
      });
      errors.push(...issues);
    }
    assert.deepEqual(errors,[]);
    console.log('Long names, split chords and menus at 17 widths · no horizontal overflow, page errors or network requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
