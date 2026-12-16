// Isolate run-to-run variation before importing the material into the app.
// Save the decoded repeats as compressed signed RGB differences against the
// untouched reference. Reconstitution and pixel checks require no browser.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {deflateSync,inflateSync}=require('node:zlib');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {inputs,hash,rig,delta}=require('./replay.cjs');
const poses=['day-lit','day-reverse-rest'];
const shots=poses.flatMap(n=>Array.from({length:6},(_,i)=>n+'-'+i));
const source=name=>PNG.sync.read(fs.readFileSync(path.join(rig,'frames',name+'.png')));
function capture(folder){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-repeat-'));
  try{
    const before=inputs();
    execFileSync(process.execPath,[path.join(rig,'render.cjs'),tmp,...shots],
      {stdio:'inherit',windowsHide:true,timeout:480000});
    assert.deepEqual(before,inputs());
    const study=JSON.parse(fs.readFileSync(path.join(tmp,'report.json')));
    assert.equal(study.shader,before.scene);assert.equal(study.plate,before.plate);
    const info={source:before,chrome:study.chrome,shots:{}};
    for(const name of poses){
      const original=source(name);
      for(const id of shots.filter(n=>n.startsWith(name))){
        const current=study.renders[id];
        const file=fs.readFileSync(path.join(tmp,id+'.png'));
        assert.equal(hash(file),current.sha256);
        const decoded=PNG.sync.read(file);
        assert.equal(decoded.data.length,original.data.length);
        const diff=Buffer.alloc(decoded.data.length);
        for(let i=0;i<diff.length;i++)diff[i]=decoded.data[i]-original.data[i];
        const compressed=deflateSync(diff);
        fs.writeFileSync(path.join(folder,id+'.bin'),compressed,{flag:'wx'});
        info.shots[id]={...current,rgba:hash(decoded.data),residual:hash(compressed)};
      }
    }
    fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(info,null,2)+'\n',{flag:'wx'});
  }finally{
    for(const file of [...shots.map(n=>n+'.png'),'report.json'])fs.rmSync(path.join(tmp,file),{force:true});
    fs.rmdirSync(tmp);
  }
}
function verify(folder){
  const read=file=>fs.readFileSync(path.join(folder,file));
  const report=JSON.parse(read('report.json'));
  assert.deepEqual(report.source,inputs());
  const original=require(path.join(rig,'frames/report.json'));
  for(const n of poses){
    const base=source(n),replays=[];
    for(const id of shots.filter(nm=>nm.startsWith(n))){
      const meta=report.shots[id],packed=read(id+'.bin');
      assert.equal(hash(packed),meta.residual);
      for(const key of Object.keys(original.renders[n])){
        if(['sha256','firstMs','elapsedMs','gpu'].includes(key))continue;
        assert.deepEqual(meta[key],original.renders[n][key],key);
      }
      const data=inflateSync(packed,{maxOutputLength:base.data.length});
      assert.equal(data.length,base.data.length);
      for(let i=0;i<data.length;i++)data[i]+=base.data[i];
      assert.equal(hash(data),meta.rgba);
      replays.push({...base,data});
    }
    const diffs=replays.flatMap((a,i)=>replays.slice(i+1).map(b=>delta(a,b)));
    const reference=replays.map(a=>delta(base,a));
    const summary=arr=>({peak:Math.max(...arr.map(d=>d.peak)),maxMAE:Math.max(...arr.map(d=>d.mean)),
      aboveHistoricalRest:arr.filter(d=>d.peak>3).length,pairs:arr.length});
    console.log(n,{withinRun:summary(diffs),againstArchive:summary(reference)});
  }
}
const name=process.argv[2]||'repeat';
assert(/^[a-z0-9-]+$/.test(name));
const folder=path.join(__dirname,name);
if(!process.argv.includes('--verify')){fs.mkdirSync(folder);capture(folder)}
verify(folder);
