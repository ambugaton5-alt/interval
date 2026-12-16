'use strict';
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const {execFileSync,spawn}=require('node:child_process');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../..');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const sha=file=>hash(fs.readFileSync(file));

function start(processes,cmd,args) {
  const server=spawn(cmd,args,{windowsHide:true,stdio:['pipe','pipe','inherit']});
  processes.push(server);
  return new Promise((resolve,reject)=>{
    const deadline=setTimeout(()=>reject(Error('No loopback server address')),15000);
    server.once('error',reject);
    let output='';
    server.stdout.on('data',chunk=>{
      output+=chunk;
      const url=output.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
      if(url){
        clearTimeout(deadline);
        assert(Number(url[1])!==41731,'Avoid the normal launcher origin');
        resolve(url[0]);
      }
    });
    server.once('exit',code=>{clearTimeout(deadline);reject(Error('Server exited '+code))});
  });
}

async function withServers(test) {
  const csc=['Framework64','Framework'].map(dir=>path.join(process.env.SystemRoot,'Microsoft.NET',dir,
    'v4.0.30319','csc.exe')).find(file=>fs.existsSync(file));
  assert(csc,'Install .NET Framework 4 with csc.exe on Windows');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-neck-proof-')), processes=[];
  const site=path.join(temp,'site'), handler=path.join(temp,'Loopback.exe');
  const generated=process.env.INK_DIR||root;
  const copy=(name,from=root)=>fs.cpSync(path.join(from,name),path.join(site,name),{recursive:true,force:false,errorOnExist:true});
  try {
    // One frozen site for both servers. Keep the rest of the checkout out of HTTP reach.
    for(const file of fs.readdirSync(generated).filter(n=>/^[a-z0-9-]+\.(html|js|json|css|svg|webmanifest)$/.test(n)&&n!=='ready.html'))copy(file,generated);
    for(const dir of ['fonts','paper','inst','kits','rooms','rig'])
      copy(dir,fs.existsSync(path.join(generated,dir))?generated:root);
    if(fs.existsSync(path.join(generated,'optics')))copy('optics',generated);
    const launcher=path.join(temp,'Interval.exe');
    fs.copyFileSync(path.join(root,'Interval.exe'),launcher);
    const sha256=sha(launcher);
    assert.equal(sha256,'e6f2e8dd85d700762632d1efbb976cea5758fd0eb6f6e52b8e6503367f277018',
      'Review the changed launcher, private entry point and profile flags before updating this pin');
    execFileSync(csc,['/nologo','/out:'+handler,path.join(__dirname,'Loopback.cs')],{stdio:'inherit',windowsHide:true});
    // Run the ordinary dev server against that same fixture using its normal relative root.
    copy('dev/tools/serve.mjs');
    fs.writeFileSync(path.join(site,'ready.html'),'<!doctype html><title>Interval comparison</title>');
    const browser=await start(processes,process.execPath,[path.join(site,'dev/tools/serve.mjs'),'0']);
    const desktop=await start(processes,handler,[launcher,site]);
    const sourceFiles=['dev/tools/desktop/IntervalLauncher.cs','dev/tools/serve.mjs','dev/src/page/blocks/68-iv-scale.js','dev/src/folio/folio-lit.js',
      'dev/src/folio/folio-studio.js','dev/src/page/blocks/07-iv-quality.js','dev/src/page/blocks/19-fw-script.js',
      'dev/src/lenses/src/atlas.js','dev/src/page/module/03-neck-board.js'];
    const sources=Object.fromEntries(sourceFiles.map(f=>[f,sha(path.join(root,f))]));
    const outputs=Object.fromEntries(['index.html','sw.js','folio-lit.js','folio-studio.js','folio.css','lenses.js','fb.js']
      .map(f=>[f,sha(path.join(site,f))]));
    const fixture={site,browser,desktop,manifest:{launcher:sha256,sources:generated===root?sources:null,outputs}};
    await test(fixture);
  } finally {
    await Promise.all(processes.map(child=>new Promise(done=>{
      if(!child.pid||child.exitCode!==null)return done();
      child.once('exit',done);
      if(child.spawnfile===process.execPath)child.kill();
      else child.stdin.end();
    })));
    assert.equal(path.dirname(temp),path.resolve(os.tmpdir()));
    assert(path.basename(temp).startsWith('interval-neck-proof-'));
    fs.rmSync(temp,{recursive:true,maxRetries:4});
  }
}
module.exports={withServers,sha,hash};
