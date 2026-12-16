'use strict';
// Wire the optical pass into a disposable source tree, before normal generation.
// The ordinary renderer stays current beneath it for A/B, fallback and recovery.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
module.exports=function integrate(dir){
  assert.notEqual(path.resolve(dir),path.resolve(__dirname,'../../../..'));
  const file=path.join(dir,'dev/src/page/blocks/19-fw-script.js');
  let js=fs.readFileSync(file,'utf8');
  function after(token,line){
    assert.equal(js.split(token).length,2,'recheck integration at '+token);
    js=js.replace(token,()=>token+'\n      '+line);
  }
  after('function upload(s, maskCanvas, sdf, inkCanvas) {','window.porcelain?.mask(s,maskCanvas);');
  after('function inkTex(s, inkCanvas) {','window.porcelain?.print(s,inkCanvas,printSheet);');
  after('Engine.render(this, act, [vr[0], 0, vr[1] - vr[0], this.ch]);','window.porcelain?.frame(this,act);');
  after('function release(s) {','window.porcelain?.leave(s);');
  fs.writeFileSync(file,js);
};
