// Physical transfer on the real Map. Freeze the spring and vary just the
// envelope. The real pointer test below exercises the normal voice clock.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
const baseline=process.argv.includes('--baseline'),wide=process.argv.includes('--wide');
const viewport=wide?{width:3440,height:1440}:{width:1366,height:768};
const route='#/fretboard/shapes?box=all&seams=map';
const report={route,viewport,baseline,app:snapshot(app,['index.html','optics/folio.js','optics/crown.bin']),rooms:{},errors:[]};

function sample(save){
  const t=porcelain,s=t.board,canvas=s.under.nextElementSibling,gl=canvas.getContext('webgl2');
  const find=id=>s.marks.find(k=>k.id===id);
  const a=find('5:5'),e=find('4:5'),r=a.M;
  if(a.lab.textContent!=='A'||e.lab.textContent!=='E'||a.y>=e.y||a.x!==e.x)throw Error('A must be above E');
  const traced=t.mode==='path-traced',fb=gl.createFramebuffer(),voices=s.voices;
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL||gl.RENDERER);
  const frames={},results={},order=[];
  const [w,h]=traced?t.traceSize:[canvas.width,canvas.height];
  const sx=w/s.W,sy=h/s.H,left=Math.floor((a.x-2.7*r)*sx),bottom=Math.floor(h-(e.y+1.5*r)*sy);
  const width=Math.ceil(5.4*r*sx),height=Math.ceil((e.y-a.y+3.45*r)*sy);
  // A very wide display can exceed the trace pixel budget. Register
  // developed samples by pixel centres in the two different grids.
  const dx=canvas.width/w,dy=canvas.height/h,X=Math.floor(left*dx),Y=Math.floor(bottom*dy);
  const W=Math.ceil((left+width)*dx)-X,H=Math.ceil((bottom+height)*dy)-Y;
  const zones={core:[],contact:[],cast:[],tail:[],gap:[],edge:[],far:[],letter:[],string:[],flank:[],between:[]};
  const other=find('4:6'),mx=(other.x-a.x)/(2*r),my=(other.y-a.y)/(2*r);
  for(let i=0;i<width*height;i++){
    const x=((left+i%width+.5)/sx-a.x)/r,y=((h-bottom-Math.floor(i/width)-.5)/sy-a.y)/r;
    const v=y-(e.y-a.y)/r,d=Math.hypot(x,y),q=Math.hypot(x,v)*r/e.M;
    const put=k=>zones[k].push(4*i);
    if(d<.58)put('core');
    if(d>1.04&&d<1.11&&y>.36)put('contact');
    if(d>1.2&&d<1.47&&Math.abs(y)>.24)put('cast');
    if(d>1.68&&d<1.85&&Math.abs(y)>.24&&q>1.25)put('tail');
    if(Math.abs(x)<.34&&y>1.32&&v< -1.3)put('gap');
    if(q>.73&&q<(traced?1.02:.94)&&Math.abs(x)<.58)put(v<0?'edge':'far');
    if(Math.hypot(x-mx,y-my)<.22)put('between');
    if(q<.49)put('letter');
    if(Math.abs(x)>1.27&&Math.abs(x)<1.84){
      if(Math.abs(y)<.045)put('string');
      if(Math.abs(y)>.11&&Math.abs(y)<.19)put('flank');
    }
  }
  function render(name,I,lift,ids=['5:5'],fixed=[]){
    const act=ids.map(id=>({k:find(id),I,lift}));
    s.voices=new Map(fixed.map(id=>[find(id),{I:0,lift}]));
    for(const v of act)s.voices.set(v.k,v);
    if(!t.frame(s,act)||t.traceError||traced!==(t.mode==='path-traced')||
       t.lamps.includes(e.id)||t.active.some(m=>m.id===e.id))throw Error('Invalid passive E');
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE),old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
    const data=new Float32Array(width*height*4);
    const film=new Uint8Array(data.length);
    if(dx===1&&dy===1)gl.readPixels(left,bottom,width,height,gl.RGBA,gl.UNSIGNED_BYTE,film);
    else{
      const pixels=new Uint8Array(4*W*H);
      gl.readPixels(X,Y,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      for(let i=0;i<width*height;i++){
        const x=Math.floor((left+i%width+.5)*dx)-X;
        const y=Math.floor((bottom+Math.floor(i/width)+.5)*dy)-Y;
        const j=4*(y*W+x);
        for(let k=0;k<4;k++)film[i*4+k]=pixels[j+k];
      }
    }
    try{
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(left,bottom,width,height,gl.RGBA,gl.FLOAT,data);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed');
    }finally{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);gl.activeTexture(unit)}
    if(save&&name)frames[name]=canvas.toDataURL('image/png').split(',')[1];
    if(name)order.push([name,I,lift,t.lamps.slice(),t.motionSpp]);
    return {data,film};
  }
  function compare(name,before,after){
    const result=results[name]={};
    for(const [key,area] of Object.entries(zones)){
      // Exclude all paper and even partly occupied silhouette pixels
      // from the reflection, independent of their developed brightness.
      const pure=traced&&['edge','far','letter'].includes(key);
      const region=pure?area.filter(i=>before.data[i+3]===0&&after.data[i+3]===0):area;
      const avg=arr=>[0,1,2].map(c=>region.reduce((sum,i)=>sum+arr[i+c],0)/region.length);
      const diff=(a,b)=>avg(b).map((v,i)=>v-avg(a)[i]);
      const film=diff(before.film,after.film),linear=diff(before.data,after.data);
      const gains=region.map(i=>Math.max(...[0,1,2].map(c=>after.film[i+c]-before.film[i+c]))).sort((a,b)=>a-b);
      const Y=([r,g,b])=>.2126*r+.7152*g+.0722*b;
      result[key]={n:region.length,linear,film,p95:gains[Math.floor(.95*gains.length)],
        unlit:Y(avg(before.film)),lit:Y(avg(after.film))};
    }
  }
  try{
    const rest=render('rest',0,0,[]),pressed=render('pressed-off',0,-.6);
    const attack=render('attack',1,-.6);
    compare('attack',pressed,attack);
    for(const [name,I] of [['held',.52],['fade',.16]]){
      compare(name,pressed,render(name,I,-.6));
    }
    compare('lift',render('lift-off',0,1.5),render('lift',1,1.5));
    // A second note and the pair, holding both poses fixed. Even a weak
    // single contribution should survive adding the nearer lamp.
    const ids=['5:5','4:6'];
    const quiet=render(null,0,-.6,ids);
    const gain=key=>{
      const data=render(null,1,-.6,key,ids).data;
      return zones.between.reduce((sum,i)=>sum+data[i+1]-quiet.data[i+1],0)/zones.between.length;
    };
    const overlap=[gain([ids[0]]),gain([ids[1]]),gain(ids)];
    const chord=[...ids,'3:5','2:5','1:5','0:5'];
    render('chord-off',0,-.6,[],chord);
    render('chord',1,-.6,chord);
    const release=render('release',0,0,[]);
    const delta=(a,b)=>a.reduce((p,x,i)=>Math.max(p,Math.abs(b[i]-x)),0);
    return {frames,order,results,overlap,mode:t.mode,spp:t.spp,link:t.traceLinkMs,gpu,
      size:[canvas.width,canvas.height],grid:[w,h],crop:[X,canvas.height-Y-H,W,H],
      delta:delta(rest.data,release.data),codes:delta(rest.film,release.film)};
  }finally{gl.deleteFramebuffer(fb);s.voices=voices;t.frame(s,[])}
}
function verify(d){
  const {attack,held,fade,lift}=d.results;
  assert.equal(d.order.find(row=>row[0]==='chord')[3].length,6);
  assert.equal(d.delta,0);
  for(const k of ['edge','far','letter','cast','tail','gap','core','string','between']){
    assert(attack[k].n>=8,'Not enough '+k+' samples');
  }
  if(baseline)return; // Document even one-code changes in the prior film.
  assert.equal(d.codes,0);
  for(const k of d.family)for(let i=0;i<2;i++){
    assert(k.on[i]>k.half[i]&&k.half[i]>0&&k.back[i]===0,'Family response '+JSON.stringify(k));
  }
  const peak=x=>Math.max(...x.linear);
  assert(peak(attack.cast)>peak(attack.tail)&&peak(attack.gap)>0,'Missing falloff on paper');
  assert(peak(attack.edge)>peak(attack.letter)&&peak(attack.edge)>peak(attack.far),'Reflection missed the facing edge');
  // Compare reflected and emitted power before the camera. The split
  // pitch is printed dark in one room and very near white in the other.
  assert(attack.edge.p95>0&&peak(attack.edge)<peak(attack.core)/3,'Check passive pickup');
  assert(peak(attack.letter)<.1*peak(attack.edge)&&attack.letter.p95<5,'E lit as a voice');
  assert(attack.edge.linear[1]>attack.edge.linear[0],'Missing reflected dye');
  const sign=Math.sign(attack.string.unlit-attack.flank.unlit);
  assert(sign*(attack.string.unlit-attack.flank.unlit)>10,'Missing unlit rule');
  for(const step of [attack,held,fade])
    assert(sign*(step.string.lit-step.flank.lit)>8&&step.string.lit>step.string.unlit,'Lost illuminated string');
  assert(peak(attack.contact)<.72*peak(attack.cast),'Contact disappeared');
  const [a,b,both]=d.overlap;
  assert(a>0&&b>0&&both>Math.max(a,b),'Overlap lost a source '+d.overlap);
  assert(Math.abs(both-a-b)<(a+b)*.12,'Unexpected chord power '+d.overlap);
  assert(Math.abs(peak(lift.cast)-peak(attack.cast))>.0001,'Cast ignored height');
  for(const k of ['core','cast','gap','edge']){
    assert(peak(attack[k])>peak(held[k])&&peak(held[k])>peak(fade[k])&&peak(fade[k])>0,'Stale '+k);
  }
}
// Relight each finish on a blank plate. Detached copies keep the
// production material resolver, radius, lamp and draw path. Omit the
// lettering so a bright glyph alone cannot pass for a luminous body.
function family(){
  const t=porcelain,s=t.board,mode=t.mode,canvas=s.under.nextElementSibling,gl=canvas.getContext('webgl2');
  const cases=[[0,1],[0,0],[0,2],[0,1.25],[1,1,'is-small'],[2,1,'p-b'],
    [3,1,'fw-visit'],[4,1],[5,1],[6,1,'is-available'],[7,1,'k-target']];
  const m=s.marks.find(k=>k.id==='5:5'),r=m.M,selected=new Map(),positions=new Map();
  const marks=cases.map(([kind,type,flag],i)=>{
    const el=m.el.cloneNode(false);
    el.setAttribute('class',flag||'');
    const k={...m,type,el,glass:true,splitInk:kind===5?m.splitInk:null,id:'die'+i,
      x:s.W*.5+(i-5)*6*r,y:s.H*.5,M:kind===1?r*.58:r};
    selected.set(k,{...s.clay.selected.get(m),id:kind===4?9:1});
    positions.set(k,k);
    return k;
  });
  const q={...s,marks,clay:{...s.clay,selected,positions},voices:new Map(),sheetInk:{entries:[]}};
  const empty=document.createElement('canvas');
  empty.width=s.cw;empty.height=s.ch;
  t.mask(q,empty);t.print(q,empty,copy=>{copy.printedIndices=[]});
  function read(k,I){
    const action={k,I,lift:-.6};
    q.voices=new Map([[k,action]]);
    if(!t.frame(q,[action])||t.mode!==mode||t.traceError)throw Error('Lost renderer in family');
    const sx=canvas.width/s.W,sy=canvas.height/s.H;
    const w=Math.floor(3.8*k.M*sx),h=Math.floor(3.8*k.M*sy);
    const data=new Uint8Array(w*h*4);
    gl.readPixels(Math.round(k.x*sx-w/2),Math.round(canvas.height-k.y*sy-h/2),w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Bad family readback');
    const sums=[0,0];
    for(let i=0;i<w*h;i++){
      const d=Math.hypot((i%w+.5-w/2)/sx,(Math.floor(i/w)+.5-h/2)/sy)/k.M;
      const rgb=data[4*i]+data[4*i+1]+data[4*i+2];
      if(d<.55)sums[0]+=rgb;
      if(d>1.16&&d<1.64)sums[1]+=rgb;
    }
    return sums;
  }
  try{
    return marks.map((k,i)=>{
      const off=read(k,0),on=read(k,1),half=read(k,.5),back=read(k,0);
      const kind=t.material(q,k).kind;
      if(kind!==cases[i][0])throw Error('Wrong finish '+i+' '+kind);
      const difference=values=>values.map((x,j)=>x-off[j]);
      return {kind,type:k.type,on:difference(on),half:difference(half),back:difference(back)};
    });
  }finally{t.leave(q);t.frame(s,[])}
}
async function room(browser,url,theme){
  const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  p.on('pageerror',e=>report.errors.push(e.message));
  const record=report.rooms[theme]={};
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await p.route('**/optics/crown.bin*',async r=>{await gate;await r.continue()});
  try{
    await p.goto(url+'index.html'+route,{waitUntil:'domcontentloaded'});
    for(const mode of ['precomputed','path-traced']){
      await p.waitForFunction(mode=>{
        const t=window.porcelain,s=t?.board;
        if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
        return t?.ready&&t.mode===mode&&t.count===84&&!t.active.length&&s?.under.isConnected&&
          !s.inkMotion&&document.fonts.status==='loaded'&&(mode==='precomputed'||t.spp===256);
      },mode,{timeout:165000});
      const {frames,...d}=await p.evaluate(sample,!!out);
      record[mode]=d;
      console.log(theme,mode,d.link,d.delta,d.codes,JSON.stringify(Object.fromEntries(
        Object.entries(d.results.attack).map(([k,v])=>[k,[+Math.max(...v.linear).toFixed(5),v.p95]]))));
      if(out)for(const [name,bytes] of Object.entries(frames))
        fs.writeFileSync(path.join(out,[theme,mode,name].join('-')+'.png'),Buffer.from(bytes,'base64'));
      if(!baseline)d.family=await p.evaluate(family);
      if(mode==='precomputed')release();
    }
    const [x,y]=await p.evaluate(()=>{
      const s=porcelain.board,m=s.marks.find(k=>k.id==='5:5'),b=s.under.getBoundingClientRect();
      return [(b.left+m.x)*IntervalScale.z(),(b.top+m.y)*IntervalScale.z()];
    });
    await p.mouse.move(x,y);await p.mouse.down();
    await p.waitForFunction(()=>porcelain.lamps.includes('5:5')&&!porcelain.lamps.includes('4:5'));
    await p.mouse.up();await p.mouse.move(2,2);
    await p.waitForFunction(()=>!porcelain.active.length&&porcelain.spp===256);
    assert.deepEqual(await p.evaluate(()=>porcelain.lamps),[]);
  }finally{release();await p.close()}
}
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['dark','light'])await room(browser,server.url,theme);
    assert.deepEqual(report.errors,[]);
    for(const r of Object.values(report.rooms))Object.values(r).forEach(verify);
    // Read the developed night image too. A single hot pixel can pass
    // the peak test while leaving a silent neighbour visually unlit.
    if(!baseline&&!wide)for(const d of Object.values(report.rooms.dark)){
      for(const [name,cast,tail,edge] of [['attack',55,12,19],['held',32,6,12]]){
        const v=d.results[name],gain=k=>v[k].lit-v[k].unlit;
        assert(gain('cast')>cast&&gain('tail')>tail,'Weak night cast '+name);
        assert(gain('edge')>edge&&gain('letter')<1&&gain('far')<1,'Check facing rim '+name);
      }
    }
  }finally{
    if(out)fs.writeFileSync(path.join(out,'capture.json'),JSON.stringify(report,null,2)+'\n');
    await browser?.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
