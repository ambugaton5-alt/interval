// Two silent blockers in the single-die study rig. INK_DIR selects a built copy.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {root,run,open,settle}=require('../render/truth/set-1121/afterlight/session.cjs');
const dir=process.env.INK_DIR||root, out=path.join(root,'dev/design/one-print/shadows');
const hash=file=>createHash('sha256').update(fs.readFileSync(path.join(dir,file))).digest('hex').slice(0,12);

function probe(){
  const s=study.board, gl=testContext, fl=IntervalFolioLit;
  const b=s.box.getBoundingClientRect(), a=s.area.getBoundingClientRect();
  const x=Math.round(b.left+b.width/2-a.left), y=Math.round(s.H/2), d=s.dpr;
  const r=16, half=60, n=2*half*d, x0=(x-half)*d, y0=(y-half)*d;
  if(s.marks.length!==2 || s.marks.some(k=>k.type!==1) || ![1,2].includes(d) ||
     Math.min(x,s.W-x,y,s.H-y)<half)throw Error('Unexpected two-die rig');
  const [A,B]=s.marks, left=x-12, top=y+16;
  s.t0.clear();s.tOff.clear();s.hov=s.hand=null;
  s.study=[x,y,180,140,1,0];
  s.lights=function(){
    this.faces=[];
    return [{k:A,lift:7*s.unit,I:0,swell:1}];
  };
  // Restrict only the records reaching the production shadow pass. Every
  // isolated draw keeps both dies on the same camera and uses the same light.
  const live=fl.live, fb=gl.createFramebuffer(), white=gl.createTexture();
  const bound=gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D,white);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4).fill(255));
  gl.bindTexture(gl.TEXTURE_2D,bound);
  const paper=()=>s.uctx.getImageData(x0,s.ch-y0-n,n,n).data;
  function noCast(){
    const original=s.tSun;
    try{
      s.tSun=white;
      s.valid=null;s.frame();
      if(s.tSun!==white)throw Error('Shadow control changed');
      return paper();
    }finally{s.tSun=original}
  }
  let mode;
  fl.live=function(g,P,tex,setp,board,cards,count){
    if(board!==s)return live.apply(this,arguments);
    if(count!==2)throw Error('Missing caster');
    const V=mode==='a'?cards.slice(0,10):mode==='b'?cards.slice(10,20):
      mode==='ba'?new Float32Array([...cards.slice(10,20),...cards.slice(0,10)]):cards;
    return live.call(this,g,P,tex,setp,s,V,V.length/10);
  };
  function draw(which){
    // Only an instrumented change of caster list needs a forced redraw.
    // A return from outside the cutout uses the ordinary pose cache.
    if(mode!==which){s.liveSig='';s.valid=null}
    mode=which;
    s.frame();
    if(!s.ready || !s.study || s.tSunZ!==s.cw+'x'+s.ch)throw Error('Lost shadow map');
    const mask=new Uint8Array(n*n*4), old=gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,s.tSun,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cannot read shadow');
    gl.readPixels(x0,y0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,mask);
    gl.bindFramebuffer(gl.FRAMEBUFFER,old);
    return {mask,paper:paper()};
  }
  const delta=(a,b)=>a.reduce((v,c,i)=>Math.max(v,Math.abs(c-b[i])),0);
  const diff=(a,b)=>Math.max(delta(a.mask,b.mask),delta(a.paper,b.paper));
  function place(k,cx,cy){
    const yy=s.H-cy;
    k.m=new DOMMatrix().translate(cx,yy).scale(r/k.M).translate(-k.x,-k.y).multiply(k.m);
    Object.assign(k,{x:cx,y:yy,M:r,rings:[],w0:0});
  }
  place(A,left,top);
  const move=gap=>place(B,left+.6*gap,top-.8*gap);
  const Y=(p,i)=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
  function pair(gap){
    move(gap);
    const a=draw('a'), b=draw('b'), both=draw('ab'), reverse=draw('ba');
    const lit=noCast();
    let overlap=0,core=0,maxError=0,partial=0,extra=0,area=0,weight=0,loss=0;
    for(let i=0;i<a.mask.length;i+=4){
      let u=0,v=0,w=0;
      for(let j=i;j<i+4;j++){
        const m=a.mask[j], n=b.mask[j];
        maxError=Math.max(maxError,Math.abs(both.mask[j]-Math.min(m,n)));
        u+=(255-m)/1020;v+=(255-n)/1020;
        overlap+=(255-Math.max(m,n))/1020;
        w+=(255-both.mask[j])/1020;
      }
      area+=w;
      const row=Math.floor(i/4/n), col=i/4%n, j=4*((n-1-row)*n+col);
      const X=x-half+(col+.5)/d, Yup=y-half+(row+.5)/d;
      if(w>.35 && [A,B].every(k=>Math.hypot(X-k.x,Yup-(s.H-k.y))>r+1)){
        weight+=w;loss+=w*(Y(lit,j)-Y(both.paper,j));
      }
      if(Math.min(u,v)>.5)core++;
      if(Math.min(u,v)>.01)partial++;
      // A renderer combining averaged visibility instead of individual
      // rays would miss this fraction of the shadow around the junction.
      extra+=Math.max(u,v);
    }
    return {gap,core:core/d/d,partial:partial/d/d,overlap:overlap/d/d,
      total:area/d/d,rayGain:(area-extra)/d/d,paperLoss:loss/weight,maxError,reverse:diff(both,reverse)};
  }
  try{
    move(52);
    const first=draw('ab');
    const cases=[32.5,40.5,41,52].map(pair);
    move(s.H);
    const outside=draw('ab');
    move(52);
    const back=draw('ab');
    move(s.H);
    return {d,cases,away:diff(outside,draw('a')),reset:diff(first,back)};
  }finally{fl.live=live;gl.deleteFramebuffer(fb);gl.deleteTexture(white)}
}

run(dir,async(browser,base)=>{
  const report={page:hash('index.html'),light:hash('folio-lit.js'),chrome:browser.version()};
  for(const tier of ['standard','high']){
    const p=await open(browser,base,'light','',{tier,size:[1180,780],motion:'reduce'});
    try{
      await p.evaluate(()=>{
        const b=document.querySelector('.iv-jam').__jam.board;
        b.update({...b.scene,notes:[{id:'2:5',s:2,f:5,kind:'note',label:'G'},
          {id:'3:5',s:3,f:5,kind:'note',label:'C'}],links:[],ribbons:[],regions:[],hulls:[],activeString:null});
      });
      await settle(p);
      const result=report[tier]=await p.evaluate(probe);
      console.log(tier,result);
      assert.deepEqual(p.issues,[]);
      assert.equal(result.reset,0);
      assert.equal(result.away,0);
      const [overlap,boundary,adjacent,separate]=result.cases;
      for(const c of result.cases){
        assert.equal(c.maxError,0);
        assert.equal(c.reverse,0);
        assert(c.paperLoss>5);
      }
      assert(overlap.core>10 && overlap.rayGain>0);
      assert(boundary.overlap>adjacent.overlap && boundary.core<1);
      assert(adjacent.core===0 && adjacent.partial>0);
      assert(separate.partial===0 && separate.overlap===0);
      assert(separate.total>2*760);
    }finally{await p.close()}
  }
  assert.equal(hash('index.html'),report.page,'Page changed during measurement');
  assert.equal(hash('folio-lit.js'),report.light,'Lighting changed during measurement');
  if(process.argv.includes('--save')){
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(4):v,2)+'\n');
  }
}).catch(e=>{console.error(e);process.exitCode=1});
