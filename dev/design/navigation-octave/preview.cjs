// Run locally with Node, Playwright and Chrome. No saved profile, service
// worker or external network. The live app in the checkout stays unchanged.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const option=(k,fallback)=>{const i=process.argv.indexOf(k);return i<0?fallback:process.argv[i+1]};
const home=path.resolve(option('--root',process.cwd()));
const output=option('--capture',null);
const first=process.argv.includes('--first');
const previous=process.argv.includes('--revised');
const live=process.argv.includes('--live');
assert.ok([first,previous,live].filter(Boolean).length<=1,'Choose just one menu');
const edition=live?'live':first?'first':previous?'revised':'tonic';
const cloth=process.argv.includes('--cloth');
assert.ok(!cloth||edition==='tonic');
const verify=process.argv.includes('--check') || !!output || process.argv.includes('--details');
const sizes=[
  ['laptop',1366,768,1],['desktop',1920,1080,1],['wide',3440,1440,2],
  ['small',320,600,1],['phone',390,780,1],['side',808,325,1],
  ['short',1280,720,1],['minimum',1100,720,1],['qhd',2560,1440,1.5],['uhd',3840,2160,2.25]
];
if(live)sizes.push(['tablet',768,1024,1],['rail',960,800,1],['turn',860,500,1]);
const hash=()=>createHash('sha256').update(fs.readFileSync(path.join(home,'index.html'))).digest('hex');
const report={page:hash(),menu:edition,views:[],failed:[]};
const key=(p,k)=>p.locator('[data-k="'+k+'"]:visible').first();
const settle=async p=>{
  await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
  await p.waitForTimeout(310);
  // A cold first frame can still be between two poses at 310 ms.
  await p.waitForFunction(()=>!document.querySelector('.iv-jam-neck .udf-board')?.__udf?.moving);
};
function inspect(){
  const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const rect=e=>e.getBoundingClientRect();
  const missed=[];
  const check=(ok,what)=>{if(!ok)missed.push(what)};
  const inView=r=>r.width>0 && r.height>0 && r.left>=-1 && r.right<=innerWidth+1 && r.top>=-1 && r.bottom<=innerHeight+1;
  const hit=(e,x=.5,y=.5)=>{
    const r=rect(e);
    return inView(r)&&e.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y));
  };
  const vis=e=>rect(e).width>0 && rect(e).height>0;
  const places=all('.iv-nav a'),active=places.filter(e=>e.getAttribute('aria-current')==='page');
  const root=q('.iv'),live=root.hasAttribute('data-placebar');
  const mode=root.dataset.placebar||root.dataset.octave;
  const glyph=live?'svg.iv-place-cut':'svg.cut';
  const edition=live?'tonic':root.dataset.menu;
  const revised=edition!=='first';
  const tray=rect(q('.iv-nav'));
  check(places.map(e=>e.dataset.k.slice(4)).join(',')==='fretboard,library,stand,practice,jam','route order');
  check(active.length===1 && active[0].dataset.k==='nav-'+q('.iv').dataset.place,'current link');
  if(live){
    const [first,,stand]=places,box=rect(first);
    check(places.every(e=>Math.abs(rect(e).width-box.width)<1&&Math.abs(rect(e).height-box.height)<1),'equal targets');
    check(stand.getAttribute('href')==='#/stand'&&stand.querySelector('.iv-navitem-t').textContent.trim()==='Home','Home link');
    check(Math.abs(rect(stand.querySelector(glyph)).width/rect(first.querySelector(glyph)).width-1.18)<.01,'stand size');
  }
  for(const el of places){
    const r=rect(el),l=el.querySelector('.iv-navitem-t');
    if(revised){
      check(r.top>=tray.top-1 && r.bottom<=tray.bottom+1 && r.left>=tray.left-1 && r.right<=tray.right+1,'outside tray '+el.dataset.k);
      check(!el.querySelector('.octave-line') && !getComputedStyle(l).fontFamily.includes('Newsreader'),'decoration '+el.dataset.k);
    }
    if(edition==='tonic'){
      const svg=el.querySelector(glyph),ref=svg?.querySelector('use')?.getAttribute('href');
      check(ref===(live?'#iv-place-glyph-':'#menu-')+el.dataset.k.slice(4)&&svg.getAttribute('aria-hidden')==='true','symbol '+el.dataset.k);
      if(ref){
        const b=svg.getBBox();
        check(b.width>18&&b.height>18&&b.x>=0&&b.y>=0&&b.x+b.width<=32&&b.y+b.height<=32,'drawing '+ref);
      }
    }
    check(el.querySelector(glyph) && r.width>=44 && r.height>=44 && hit(el) && hit(el,.15,.2) && hit(el,.85,.8),el.dataset.k);
    if(mode!=='side'){
      const t=rect(l);
      check(t.width>5 && t.left>=r.left-1 && t.right<=r.right+1 && t.bottom<=r.bottom+1 && t.top>=r.top-1,'text '+el.dataset.k);
    }
  }
  const keys=all('[data-k=settings],[data-k=settings-rail]').filter(vis);
  check(keys.length===1 && hit(keys[0]),'one Settings key');
  const info={layout:[innerWidth,innerHeight],zoom:IntervalScale.z(),active:active[0]?.dataset.k,missed,
    tray:[tray.x,tray.y,tray.width,tray.height].map(Math.round)};
  if(edition==='tonic'&&!matchMedia('(forced-colors:active)').matches){
    const ink=getComputedStyle(active[0].querySelector(glyph)).color;
    const face=getComputedStyle(active[0]).backgroundColor;
    const sample=document.createElement('span');
    const dark=root.dataset.theme==='dark';
    sample.style.color=live?'var(--places-accent)':dark?'var(--press-red)':'var(--udf-tonic)';root.append(sample);
    const tonic=getComputedStyle(sample).color;sample.remove();
    if(live)check(tonic===(dark?'rgb(255, 84, 42)':'rgb(255, 64, 21)'),'vermilion '+tonic);
    const mark=q('.iv-ctxchip-mark:not(.is-mode)');
    if(live&&mark)check(getComputedStyle(mark).backgroundColor===tonic,'key indicator');
    const cloth=q('.iv').hasAttribute('data-cloth');
    info.accent=cloth?face:ink;
    check(info.accent===tonic,'tonic '+info.accent+' expected '+tonic);
    const paper=getComputedStyle(q('.iv'));
    check(paper.backgroundBlendMode.startsWith('color, multiply,'),'neutral paper');
    const base=paper.backgroundColor.match(/\d+/g);
    check(base[0]===base[1]&&base[1]===base[2],'paper base');
    if(!cloth){
      const rgb=face.match(/\d+/g);
      check(rgb[0]===rgb[1]&&rgb[1]===rgb[2],'key base '+face);
    }
    if(info.active==='nav-fretboard'){
      const square=all('.udf-board .udf-n.s-sq:not(.is-dim,.k-ghost,.is-small,.is-available) > .udf-n-shape').find(vis);
      if(square)info.square=getComputedStyle(square).fill;
      check(info.square===tonic,'home square '+info.square);
      if(live&&square){
        const legend=all('.mk-sym.is-home .mk-shape').find(vis);
        if(legend)check(getComputedStyle(legend).fill===tonic,'home legend');
        const lum=rgb=>rgb.match(/\d+/g).slice(0,3).reduce((sum,n,i)=>{
          const v=n/255;
          return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
        },0);
        const label=getComputedStyle(square.parentElement.querySelector('.udf-n-label')).fill;
        info.inkContrast=+((lum(info.square)+.05)/(lum(label)+.05)).toFixed(2);
        check(info.inkContrast>=4.5,'tonic lettering '+label+' on '+info.square);
      }
    }
    check(places.filter(el=>getComputedStyle(el.querySelector(glyph)).color===tonic).length===(cloth?0:1),'active colour '+ink);
  }
  const board=q('.iv-jam-neck .udf-board');
  if(info.active!=='nav-jam' || !board)return info;
  const b=board.__udf,s=rect(b.scroller);
  const dock=rect(q('.iv-dock')),r=rect(q('.iv-jam-neck'));
  info.neckWidth=Math.round(r.width);
  info.editorGap=q('.ivj-insp')?Math.round(dock.top-rect(q('.ivj-insp')).bottom):null;
  for(const k of ['jam-play','jam-bar-0','jam-bar-1','jam-bar-2','jam-bar-3','dock-listen']){
    const e=all('[data-k="'+k+'"]').find(vis);
    check(e&&hit(e),k);
  }
  if(mode!=='desk')return info;
  const num=[...board.querySelectorAll('.udf-fretnum')];
  const full=e=>{if(!e)return false;const t=rect(e);return t.left>=s.left-.5&&t.right<=s.right+.5&&t.top>=s.top-.5&&t.bottom<=s.bottom+.5&&inView(t)};
  const frets=[];
  for(let f=0;f<=12;f++){
    const nodes=[...board.querySelectorAll('.udf-cell[data-f="'+f+'"]')];
    const label=num.find(el=>el.textContent.trim()===String(f));
    if(nodes.length===6&&nodes.every(full)&&full(label))frets.push(f);
    else missed.push('fret '+f);
  }
  info.frets=frets;
  const wire=rect(board.querySelector('.udf-l-frets .is-octave'));
  info.margin=Math.round((s.right-wire.x)*10)/10;
  check(info.margin>=2 && s.top>=rect(q('.iv-rail')).bottom && s.bottom<=dock.top+1,'board edges');
  const last=board.querySelector('.udf-cell[data-f="12"][data-s="0"]');
  const box=rect(last);
  const aim=document.elementFromPoint(box.left+box.width*.5,box.top+box.height*.5);
  check(board.contains(aim) && aim.closest('[data-f]')?.dataset.f==='12','fret 12 hit');
  if(info.editorGap!==null){
    const minor=q('[data-k=ivs-qual-min]');
    check(minor&&hit(minor),'minor');
    check(info.editorGap>=-1,'editor bottom '+info.editorGap);
  }
  check(hit(q('[data-k=ivs-song]')),'song');
  check(rect(q('.iv-bar-tools')).left>=rect(q('.iv-nav')).right-1,'tools overlap');
  return info;
}
async function run(){
  if(output){fs.mkdirSync(output,{recursive:true});assert.equal(fs.readdirSync(output).length,0,'Use an empty folder')}
  const detail=option('--details',null);
  if(detail){
    const prior=JSON.parse(fs.readFileSync(path.join(detail,'measurements.json'),'utf8'));
    assert.equal(prior.page,report.page);
    assert.equal(prior.menu||'first',report.menu);
  }
  const srv=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:home,windowsHide:true});
  let b;
  try{
    const base=(await once(srv.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    b=await chromium.launch({channel:'chrome',headless:verify,args:['--mute-audio','--disable-webgl']});
    report.chrome=b.version();
    for(const [name,width,height,z] of sizes){
      if(detail && !['laptop','phone'].includes(name))continue;
      if(!verify && name!==option('--size','laptop'))continue;
      if(option('--only','')&&!option('--only','').split(',').includes(name))continue;
      const pc=width>=1100;
      const themes=verify?(['laptop','desktop','wide','phone'].includes(name)?['light','dark']:['light']):[process.argv.includes('--dark')?'dark':'light'];
      for(const theme of themes){
        const p=await b.newPage({viewport:{width,height},deviceScaleFactor:detail?4:1,hasTouch:!pc,permissions:[],serviceWorkers:'block'});
        p.setDefaultTimeout(12000);
        const failures=[];
        p.on('pageerror',e=>failures.push(e.message));
        await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
        await p.addInitScript(({theme,verify})=>{
          localStorage.setItem('interval.tour.v1','done');
          localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,...verify?{motion:'reduce'}:{}}));
        },{theme,verify});
        await p.goto(base+(live?'':'?menu=classic')+'#/jam',{waitUntil:'domcontentloaded'});
        await key(p,'jam-play').waitFor();
        if(!live){
          for(const f of ['study.css','jam.css'])await p.addStyleTag({path:path.join(__dirname,f)});
          if(!first)await p.addStyleTag({path:path.join(__dirname,'menu.css')});
          if(edition==='tonic'){
            await p.addStyleTag({path:path.join(__dirname,'root.css')});
            await p.evaluate(source=>document.querySelector('.iv-rail').insertAdjacentHTML('beforeend',source),
              fs.readFileSync(path.join(__dirname,'icons.svg'),'utf8'));
          }
          await p.evaluate(({edition,cloth})=>{
            const root=document.querySelector('.iv');
            root.dataset.menu=edition;
            root.toggleAttribute('data-cloth',cloth);
          },{edition,cloth});
          await p.addScriptTag({path:path.join(__dirname,'study.js')});
        }
        const press=async k=>{const btn=key(p,k);if(pc)await btn.click();else await btn.tap()};
        const snapshot=async (view,save=true)=>{
          await p.mouse.move(1,1);
          await settle(p);
          const id=[name,theme,view].join('-'),m=await p.evaluate(inspect);
          if(edition==='tonic'){
            const swap=()=>p.evaluate(async()=>{
              document.querySelector('.iv').toggleAttribute('data-cloth');
              const nav=document.querySelector('.iv-nav');
              await Promise.allSettled(nav.getAnimations({subtree:true}).filter(a=>
                Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished));
            });
            await swap();
            const other=await p.evaluate(inspect);
            m.missed.push(...other.missed.map(msg=>'alternate '+msg));
            if(other.accent!==m.accent || String(other.tray)!==String(m.tray))m.missed.push('alternate differs');
            await swap();
          }
          if(Math.abs(m.zoom-z)>.01)m.missed.push('Auto '+m.zoom);
          if(m.missed.length){report.failed.push(id);console.error(id,JSON.stringify(m))}
          else console.log(id,m.margin??m.active,m.editorGap??'');
          report.views.push({id,...m});
          if(output && (save||m.missed.length))await p.screenshot({path:path.join(output,id+'.png'),animations:'disabled'});
        };
        if(!verify){console.log('Close the preview window to finish.');await p.waitForEvent('close',{timeout:0});return}
        if(detail&&(live||edition==='tonic')){
          // Start the same way as the full run. Opening Whole neck while
          // the first fit is still queued can measure an intermediate pose.
          await settle(p);
          for(const dest of ['jam','stand','library','practice','fretboard']){
            if(!live)await p.evaluate(()=>document.querySelector('.iv').removeAttribute('data-cloth'));
            if(dest!=='jam')await press('nav-'+dest);
            else if(pc)await p.evaluate(()=>{const j=document.querySelector('.iv-jam').__jam;j.st.system='neck';j.renderGuide();j.renderBoard(true)});
            await p.waitForFunction(d=>document.querySelector('.iv').dataset.place===d,dest);
            const view=dest==='jam'?(pc?'whole':'play'):dest;
            await snapshot(view,false);
            assert.deepEqual(report.failed,[]);
            const filename=[name,theme,view].join('-');
            for(const fabric of live?[false]:[false,true]){
              if(!live)await p.evaluate(c=>document.querySelector('.iv').toggleAttribute('data-cloth',c),fabric);
              await settle(p);
              assert.deepEqual((await p.evaluate(inspect)).missed,[]);
              const clip=pc?{x:0,y:0,width,height:66}:{x:0,y:height-64,width,height:64};
              await p.screenshot({clip,path:path.join(detail,filename+(fabric?'-cloth':'-key')+'.png'),animations:'disabled'});
            }
          }
          assert.deepEqual(failures,[]);
          await p.close();continue;
        }
        if(detail){
          const dest=pc?(theme==='light'?'stand':'jam'):(theme==='light'?'library':'practice');
          if(dest!=='jam')await press('nav-'+dest);
          else await p.evaluate(()=>{const j=document.querySelector('.iv-jam').__jam;j.st.system='neck';j.renderGuide();j.renderBoard(true)});
          await p.waitForFunction(d=>document.querySelector('.iv').dataset.place===d,dest);
          const view=dest==='jam'?'whole':dest;
          await snapshot(view,false);
          assert.equal(report.failed.length,0);
          assert.deepEqual(failures,[]);
          await p.screenshot({path:path.join(detail,[name,theme,view,'detail'].join('-')+'.png'),animations:'disabled'});
          await p.close();continue;
        }
        await snapshot('play');
        if(pc){
          await p.evaluate(()=>{const j=document.querySelector('.iv-jam').__jam;j.st.system='neck';j.renderGuide();j.renderBoard(true)});
          await snapshot('whole');
          await press('jam-mode:write');await press('jam-bar-3');
          await snapshot('write');
          await key(p,'ivs-qual-min').press('Space');
          const chord=key(p,'jam-bar-3').locator('.iv-jam-sym');
          assert.equal(await chord.innerText(),'Fm');
          await snapshot('minor',false);
          await key(p,'jam-undo').press('Enter');
          assert.equal(await chord.innerText(),'F');
          await snapshot('undo',false);
          await press('jam-mode:play');
          await snapshot('return',false);
          if((live||edition==='tonic')&&name==='laptop'){
            for(const [index,note] of [[7,'G'],[2,'D'],[0,'C']]){
              await press('ctx-chip');await press('ctx-t-'+index);await press('ctx-close');
              await p.waitForFunction(note=>document.querySelector('.iv-ctxchip-key').textContent.startsWith(note)
                &&document.querySelector('.iv-jam-sym').textContent.trim()===note,note);
              await snapshot('key'+note,false);
            }
            if(live && await key(p,'receipt-close').isVisible()){
              await press('receipt-close');
              await key(p,'receipt-close').waitFor({state:'hidden'});
            }
          }
        }
        if(['laptop','phone','small','side','tablet','rail','turn'].includes(name)){
          for(const dest of ['library','stand','practice','fretboard','jam']){
            await press('nav-'+dest);
            await p.waitForFunction(d=>document.querySelector('.iv').dataset.place===d,dest);
            await snapshot(dest,dest!=='jam');
          }
        }
        if(name==='laptop'&&theme==='light'){
          // Both gesture and cell handlers request a note. Count the emitted
          // event after IntervalFeel suppresses the second request.
          await p.evaluate(()=>{
            window.pitches=[];
            window.hear=e=>{if(e.detail.src==='audition')pitches.push(...e.detail.midis)};
            window.addEventListener('ivl-notes',hear);
          });
          const E=await p.locator('.iv-jam-neck .udf-cell[data-f="12"][data-s="0"]').boundingBox();
          await p.mouse.click(E.x+E.width/2,E.y+E.height/2);
          await settle(p);
          const pitches=await p.evaluate(()=>{
            window.removeEventListener('ivl-notes',hear);
            return window.pitches;
          });
          console.log('12th fret audition',pitches);
          assert.deepEqual(pitches,[52]);
          await press('jam-play');
          await p.getByRole('button',{name:'Stop band',exact:true}).waitFor({timeout:20000});
          await snapshot('band');
          await press('nav-stand');
          await key(p,'dock-go').waitFor();
          if(live)await p.waitForFunction(()=>/^[A-G](?!ount)/.test(document.querySelector('.iv-away-chord')?.textContent.trim()||''));
          await snapshot('away');
          assert.ok(await key(p,'away-chord').innerText());
          await press('dock-stop');
          await key(p,'dock-stop').waitFor({state:'hidden'});
          await press('nav-jam');await key(p,'jam-play').waitFor();
          for(const [w,h] of [[1280,720],[1536,864],[1366,768]]){
            await p.setViewportSize({width:w,height:h});await snapshot('resize'+w,false);
          }
          await key(p,'settings-rail').press('Enter');
          await p.locator('dialog[open]').first().waitFor();
          await p.keyboard.press('Escape');
          await key(p,'nav-library').press('Enter');
          await p.waitForFunction(()=>document.querySelector('.iv').dataset.place==='library');
          await p.goBack();await key(p,'jam-play').waitFor();
          await snapshot('back',false);
          if(live){
            await key(p,'ctx-chip').focus();
            for(const [w,h,mode] of [[1099,768,'rail'],[899,768,'phone'],[808,325,'side'],[390,780,'phone'],[900,800,'rail'],[1100,720,'desk'],[1366,768,'desk']]){
              await p.setViewportSize({width:w,height:h});
              await p.waitForSelector('.iv[data-placebar="'+mode+'"]');
              await snapshot('cross'+w,false);
              assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'ctx-chip','focus after resizing to '+w);
            }
          }
          await p.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
          await snapshot('contrast',false);
        }
        assert.deepEqual(failures,[]);await p.close();
      }
    }
    assert.equal(hash(),report.page,'Changed page during run');
    if(output)fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(report,null,2)+'\n');
    console.log(report.views.length+' views, '+report.failed.length+' failed');
    assert.deepEqual(report.failed,[]);
  }finally{await b?.close();srv.kill()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
