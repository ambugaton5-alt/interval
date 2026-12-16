// A one-frame paper lag can look like a second attack. Inject it at WebGL
// upload time and compare actual submitted uniforms, independent of JS caches.
'use strict';
const assert=require('node:assert/strict');
const {open}=require('./signals.cjs');

function sameFrame({card,paper,source}) {
  for (const actual of [card,paper]) {
    assert.equal(actual.length,4);
    assert(actual.every((value,i)=>Math.abs(value-source[i])<.001),
      'Stale lamp '+JSON.stringify({actual,source}));
  }
}

module.exports=async function lamp(browser,base,theme) {
  const p=await open(browser,base,theme,'fretboard/intervals');
  try {
    await p.evaluate(async()=>{
      const b=signalProbe.board;
      const folio=IntervalFolioLit, cards=folio.cards;
      let context, programs;
      folio.cards=function(gl,P,s,...args) {
        if(s===b) {context=gl;programs=P;}
        return cards.call(this,gl,P,s,...args);
      };
      b.valid=null;
      b.schedule(false);
      await new Promise(requestAnimationFrame);
      folio.cards=cards;
      if(!context || !programs) throw Error('No card pass to instrument');
      const gl=context, sheet=programs.under, face=programs.cards;
      const submit=gl.uniform4fv, frame=b.frame;
      const seen=signalProbe.uniforms=[];
      const read=program=>Array.from(gl.getUniform(program.p,program.u.u_L)).slice(0,4);
      let current=false, previous, injected=false;
      gl.uniform4fv=function(location,value,...args){
        if(current && location===sheet.u.u_L && value[2]>.01){
          const stale=previous;
          previous=value.slice();
          if(seen.length===1 && !injected) {
            injected=true;
            return submit.call(this,location,stale,...args);
          }
        }
        return submit.call(this,location,value,...args);
      };
      b.frame=function(...args){
        current=true;
        try {frame.apply(this,args);} finally {current=false;}
        const first=b.faces.find(a=>a.I>.01);
        if(!first)return;
        const point=b.clay?.positions?.get(first.k) || first.k;
        const source=[point.x,b.H-point.y,first.I,first.lift];
        const paper=read(sheet),card=read(face);
        paper[0]/=b.unit;paper[1]/=b.unit;
        seen.push({source,paper,card,injected:injected && seen.length===1});
        if(seen.length===3) {b.frame=frame;gl.uniform4fv=submit;}
      };
    });
    await p.locator('[data-k="ig-hear"]:visible').first().tap();
    await p.waitForFunction(()=>signalProbe.uniforms.length===3,null,{timeout:8000});
    const samples=await p.evaluate(()=>signalProbe.uniforms);
    sameFrame(samples[0]);
    assert.equal(samples[1].injected,true);
    assert.deepEqual(samples[1].paper,samples[0].paper);
    assert.throws(()=>sameFrame(samples[1]),/Stale lamp/);
    sameFrame(samples[2]);
    assert.deepEqual(p.errors,[]);
    return {samples,lateLampRejected:true};
  } finally {await p.close();}
};

