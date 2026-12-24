'use strict';
const {run,open,settle,modes}=require('./session.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {hash}=require('./build.cjs');
async function render(p,{id,I}){
  return p.evaluate(async({id,I})=>{
    const s=study.board;
    const k=s.marks.find(k=>k.id===id);
    s.lights=function(){return this.faces=I?[{k,I,lift:4.3,swell:1}]:[]};
    s.valid=null;s.inval=true;s.cvSig='';s.schedule(false);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
    const encode=c=>c.toDataURL().split(',')[1];
    return {sheet:encode(s.under),cards:encode(s.cv),x:k.x,y:k.y,dpr:s.dpr,W:s.W,H:s.H};
  },{id,I});
}
function change(a,b,layer){
  const img=data=>PNG.sync.read(Buffer.from(data[layer],'base64'));
  const u=img(a),v=img(b);
  const stats={peak:0,pixels:0,core:0,far:0};
  assert.equal(u.width,v.width);
  for(let i=0;i<u.data.length;i+=4){
    const delta=Math.max(...[0,1,2,3].map(j=>Math.abs(u.data[i+j]-v.data[i+j])));
    if(!delta)continue;
    const dx=(i/4%u.width+.5)/a.dpr-a.x,dy=(Math.floor(i/4/u.width)+.5)/a.dpr-a.y;
    stats.pixels++;stats.peak=Math.max(stats.peak,delta);
    if(Math.abs(dy)<1.3 && Math.abs(dx)<24)stats.core++;
    if(layer==='sheet'?Math.abs(dy)>3.5||Math.abs(dx)>25:Math.hypot(dx,dy)>60)stats.far++;
  }
  return stats;
}
async function main(dir,out){
  fs.mkdirSync(out);
  const build=JSON.parse(fs.readFileSync(path.join(dir,'proof.json')));
  const result={trial:build.trial,modules:build.modules,bytes:build.bytes};
  for(const theme of ['light','dark'])await run(dir,async(browser,url)=>{
    const pairs=[];
      const p=await open(browser,url,theme,modes.candidate.replace('filter=1','filter=0')+'&inkLight=1',{size:[412,749]});
      await p.click('[data-k="jam-mode:write"]');await settle(p);
      await p.evaluate(()=>{
        const b=document.querySelector('.iv-jam').__jam.board;
        b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
        b.scroller.scrollTo({left:100,behavior:'instant'});
      });
      await settle(p);
      assert(await p.evaluate(()=>afterlightStats.switches.inkLight));
      // Toggle only the two emission uniforms on one registered sheet.
      // Separate pages can differ by a scissor column outside the viewport.
      await p.evaluate(()=>{
        const gl=testContext,draw=gl.drawArrays;
        gl.drawArrays=function(...args){
          const pr=gl.getParameter(gl.CURRENT_PROGRAM);
          const u=gl.getUniformLocation(pr,'u_room'),v=gl.getUniformLocation(pr,'u_inkLight');
          if(u){const [a,b]=gl.getUniform(pr,u);gl.uniform3f(u,a,b,study.stroke)}
          if(v)gl.uniform1f(v,study.stroke);
          draw.apply(gl,args);
        };
      });
    for(const ink of [0,1]){
      await p.evaluate(i=>{study.stroke=i},ink);
      const frames=[];
      for(const [id,I] of [['3:5',0],['3:5',.35],['3:5',1],['4:5',1],['3:5',0]]){
        const f=await render(p,{id,I});frames.push(f);
        if(I===1 && id==='3:5'){
          const clip=await p.locator('.iv-jam-neck .udf-scroller').first().boundingBox();
          await p.screenshot({clip,path:path.join(out,theme+'-'+ink+'.png')});
        }
      }
      for(const layer of ['sheet','cards'])assert.equal(hash(frames[0][layer]),hash(frames[4][layer]),'release '+layer);
      pairs.push(frames);assert.deepEqual(p.issues,[]);
    }
    await p.close();
    const changes=pairs[0].map((a,i)=>Object.fromEntries(['sheet','cards'].map(layer=>[layer,change(a,pairs[1][i],layer)])));
    console.log(pairs.map(([{x,y,dpr,W,H}])=>({x,y,dpr,W,H})));
    console.log(theme,changes);
    result[theme]=changes;fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2));
    for(const [i,{sheet,cards}] of changes.entries()){
      if(i===0||i===4){assert.equal(sheet.pixels+cards.pixels,0);continue}
      assert(sheet.core>0);assert.equal(sheet.far,0);assert.equal(cards.core+cards.far,0);
    }
    assert(changes[2].sheet.peak>changes[1].sheet.peak);
  });
}
main(process.argv[2],path.resolve(__dirname,process.argv[3]||'stroke')).catch(e=>{console.error(e);process.exitCode=1});
