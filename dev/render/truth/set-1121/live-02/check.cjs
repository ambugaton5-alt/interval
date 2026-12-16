const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {build,serve,hash,root,artifacts,snapshot}=require('../jam/build.cjs');
const {setup,write,replay,edit,diff,observe}=require('../jam/check.cjs');
const {profile,phoneSize,chart,route}=require('../jam/preview.cjs');
const {settle}=require('../../controls-dec12/probe.cjs');
const {place,frame}=require('./fixture.cjs');
const out=path.resolve(process.argv[2]||path.join(__dirname,'frames'));
const file=name=>path.join(out,name+'.png');
const rgb=([r,g,b])=>.2126*r+.7152*g+.0722*b;
function gain(a,b,cx,cy,R,test,channel=rgb){
  let sum=0,n=0;
  for(let v=Math.floor(cy-R*1.2);v<cy+R*1.2;v++){
    for(let u=Math.floor(cx-R*1.2);u<cx+R*1.2;u++){
      const x=(u+.5-cx)/R,y=(v+.5-cy)/R;
      if(!test(x,y,Math.hypot(x,y)))continue;
      const k=(v*a.width+u)*4;
      sum+=channel(b.data.subarray(k,k+3))-channel(a.data.subarray(k,k+3));n++;
    }
  }
  assert(n>0);
  return +(sum/n).toFixed(2);
}
function blackSignal(a,b,cx,cy,R){
  const small=R<40;
  const stem=gain(a,b,cx,cy,R,(x,y)=>x>-.22&&x<-.135&&Math.abs(y)<.29);
  const rim=gain(a,b,cx,cy,R,(_,y,r)=>r>(small?.842:.88)&&r<(small?.955:.92)&&Math.abs(y)<.55);
  const black=gain(a,b,cx,cy,R,(x,y)=>x>.39&&x<.57&&Math.abs(y)<.21);
  console.log({stem,rim,black,R});
  assert(stem>30&&rim>25&&Math.abs(black)<20,'both apertures and black body');
  return {stem,rim,black};
}
async function check(){
  fs.mkdirSync(out,{recursive:true});
  const {dir,...record}=build('v2');
  let browser,app,base;
  const errors=[];
  try{
    app=await serve(dir);base=await serve(root);
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    Object.assign(record,{chrome:browser.version(),cases:{},bytes:{}});
    for(const f of ['index.html','folio-lit.js']){
      record.bytes[f]=fs.statSync(path.join(dir,f)).size-fs.statSync(path.join(root,f)).size;
    }
    const texture=fs.readdirSync(dir).find(f=>/^glaze-.*webp$/.test(f));
    record.bytes[texture]=fs.statSync(path.join(dir,texture)).size;
    async function open(){
      const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/\[interval lit\].*(off|failed|unavailable)/.test(m.text()))errors.push(m.text())});
      return p;
    }
    for(const theme of ['light','dark']){
      const name=theme==='light'?'day':'night';
      const rec=record.cases[name]={};
      const paired={};
      for(const mode of ['production','off','trial']){
        const p=await open();
        const save=id=>p.screenshot({path:file(name+'-'+id)});
        const play=await setup(p,mode,mode==='production'?base.url:app.url,theme);
        if(mode==='trial'){rec.play=play;await save('play')}
        const repeats={};
        const scene=await write(p,repeats);
        (rec.cold??={})[mode]=repeats;
        assert.equal(scene.spacing,22);
        if(mode==='production')rec.scene=scene;
        else assert.deepEqual(scene,rec.scene,'unchanged spelling, title, role and relationship paths');
        const series=paired[mode]=[];
        for(const ms of [-1,12,180,640,920,6500]){
          const {layers,frame}=await replay(p,ms);
          const png=layers.map(x=>Buffer.from(x,'base64'));
          assert.equal(frame.faces.length,ms<0||ms===6500?0:2);
          if(mode==='trial'){
            assert.deepEqual(frame.painted,frame.lamps);
            if(ms===-1||ms===180)await save(ms===180?'strike':'rest');
          }
          if(mode!=='production'){
            const control=paired.production[series.length];
            assert.deepEqual(frame.faces,control.frame.faces);
            if(mode==='off'){
              const delta=png.map((b,i)=>diff(b,control.png[i]));
              if(delta.some(d=>d.max))console.log(name,ms,delta,rec.cold);
              assert.deepEqual(delta.map(d=>d.max),[0,0,0,0]);
            }
          }
          series.push({ms,frame,png});
        }
        const residual=series[0].png.map((b,i)=>diff(b,series.at(-1).png[i]).max);
        assert.deepEqual(residual,[0,0,0,0],'return to rest');
        if(mode==='trial'){
          rec.timeline=series.map(({ms,frame,png})=>({ms,...frame,layers:png.map(hash)}));
          const {x,y,width}=scene.marks.find(k=>k.id==='2:2');
          rec.phone=blackSignal(...[0,2].map(i=>PNG.sync.read(series[i].png[0])),x*scene.dpr,y*scene.dpr,width*scene.dpr/2);
          const origin=await p.evaluate(()=>{
            const r=study.board.cv.getBoundingClientRect();
            return [r.left,r.top,devicePixelRatio];
          });
          const [left,top,scale]=origin;
          const screens=['rest','strike'].map(id=>PNG.sync.read(fs.readFileSync(file(name+'-'+id))));
          rec.composite=blackSignal(...screens,(x+left)*scale,(y+top)*scale,width*scale/2);
          rec.edit=await edit(p,save);
        }
        console.log(name,mode,residual);
        await p.close();
      }
      // Synthetic positions, unchanged application shaders and font masks.
      const p=await open();
      await p.setViewportSize({width:1200,height:860});
      await setup(p,'trial',app.url,theme);
      const labels=['C','G','E','B♭'];
      const {M,dpr,clip}=await place(p,labels);
      const draw=(suffix,hits)=>frame(p,hits,file(name+'-detail-'+suffix),clip);
      const first=await draw('rest',[]);
      const cold=await frame(p,[[2,0,1.91]]);
      const lit=await draw('lit',[[2,.82,1.91]]);
      const all=[0,1,2,3].map(i=>[i,.82,1.91]);
      const chord=await draw('all',all);
      const end=await frame(p,[]);
      assert.deepEqual(end.map(hash),first.map(hash),'detail return');
      const R=M*dpr,c=PNG.sync.read(first[2]).width/2;
      rec.detail=blackSignal(PNG.sync.read(cold[2]),PNG.sync.read(lit[2]),c,c,R);
      for(const [i,sign] of [[1,1],[3,-1]]){
        const before=PNG.sync.read(cold[i]),active=PNG.sync.read(lit[i]);
        const edge=gain(before,active,c,c,R,(x,y)=>x*sign>1.02&&x*sign<1.095&&Math.abs(y)<.10,v=>v[0]);
        const centre=gain(before,active,c,c,R,(_,__,r)=>r<.39);
        console.log(name,labels[i],{edge,centre});
        assert(edge>5&&Math.abs(centre)<2);
        rec.detail[labels[i]]={edge,centre};
      }
      for(let i=0;i<4;i++)assert(diff(chord[i],first[i]).max>35);
      await p.close();
      for(const finish of ['black','ivory']){
        const p=await open();
        await p.setViewportSize({width:1200,height:860});
        await p.addInitScript(profile,{theme,phone:true});
        await p.addInitScript(observe);
        await p.goto(app.url+route().replace('#','&finish='+finish+'#'));
        await chart(p);await settle(p);
        const box=await place(p,finish==='black'?['1','5','3','♭7']:['C♯','D♭','E','B♭']);
        const off=await frame(p,[]);
        const on=await frame(p,all,file(name+'-detail-'+finish),box.clip);
        const state=await p.evaluate(()=>Array.from(study.board.clay.selected.values(),paint=>!!paint.black));
        assert.deepEqual(state,Array(4).fill(finish==='black'));
        for(let i=0;i<4;i++)assert(diff(off[i],on[i]).max>35);
        await p.close();
      }
    }
    assert.deepEqual(snapshot(root,artifacts),record.original);
    assert.deepEqual(errors,[]);
    console.log(record.bytes,'PASS');
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(record,null,2)+'\n');
  }finally{
    await browser?.close();app?.close();base?.close();
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
