// Copy the checked local app to a self-contained review folder, away from Interval.exe storage.
// Usage: node dev/design/hardware/preview.cjs <private candidate directory>
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');

if (process.argv[2] === '--play') {
  const server = spawn(process.execPath,[path.join(__dirname,'tools/serve.mjs'),'0'],{
    windowsHide:true,stdio:['ignore','pipe','inherit']
  });
  server.stdout.once('data',data=>{
    const address = String(data).match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
    if (!address || new URL(address).port==='41731') {
      server.kill();
      throw Error('Could not open an isolated preview.');
    }
    const url = address+'#/jam/studio/rig';
    console.log('Studio is open at '+url+'\nKeep this window open while playing. Press Ctrl+C to stop.');
    if (!process.argv.includes('--no-open')) {
      const open=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'});
      open.on('error',()=>console.log('Open the address above in Chrome or Edge.'));
    }
  });
  if (process.argv.includes('--no-open')) {
    process.stdin.resume();
    process.stdin.once('end',()=>server.kill());
  }
  process.once('SIGINT',()=>server.kill());
  process.once('exit',()=>server.kill());
  server.once('exit',code=>process.exitCode=code||0);
} else {
  const root = path.resolve(process.argv[2]);
  const {files} = JSON.parse(fs.readFileSync(path.join(root,'dev/candidate.json'),'utf8'));
  const build = path.join(__dirname,'build');
  const folder = 'Studio-'+files['index.html'].slice(0,12);
  const output = path.join(build,folder);
  let count=0;
  for(const file of ['index.html','dev/tools/serve.mjs','rig-ui.js','studio.css','rig/amp-picker.webp']) assert(files[file],file);
  for (const [file,hash] of Object.entries(files)) {
    if (!/^(?:[\w.-]+\.(?:html|js|css|svg|webmanifest|json)|(?:fonts|paper|optics|rig|inst|kits|rooms)\/[^\\:]+|dev\/tools\/serve\.mjs)$/.test(file)) continue;
    assert(!file.split('/').includes('..'));
    const data=fs.readFileSync(path.resolve(root,file));
    assert.equal(createHash('sha256').update(data).digest('hex'),hash,file);
    const dest=path.join(output,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    if (!fs.existsSync(dest) || !data.equals(fs.readFileSync(dest))) fs.writeFileSync(dest,data);
    count++;
  }
  fs.copyFileSync(__filename,path.join(output,'dev/studio.cjs'));
  fs.writeFileSync(path.join(build,'Open Studio.cmd'),
    '@echo off\r\nnode "%~dp0'+folder+'\\dev\\studio.cjs" --play\r\nif errorlevel 1 pause\r\n');
  console.log(output,count+' verified local files');
}
